-- D1 de RÉCEPTION dédiée ; ni la D1 du relais familles ni le cache de pilotage.
CREATE TABLE IF NOT EXISTS reception (
  id TEXT PRIMARY KEY,
  type TEXT NOT NULL CHECK(type IN ('proposition','erreur','aide','stat','illus')),
  date INTEGER NOT NULL,
  statut TEXT NOT NULL CHECK(statut IN ('nouveau','refuse','publie','corrige','sans-erreur','classe','repondu','recu')),
  empreinte TEXT,
  donnees TEXT NOT NULL CHECK(json_valid(donnees)),
  correction TEXT NOT NULL DEFAULT '',
  message TEXT NOT NULL DEFAULT '',
  maj INTEGER
);
CREATE INDEX IF NOT EXISTS reception_doublon ON reception(type,empreinte,date);
CREATE UNIQUE INDEX IF NOT EXISTS reception_unique ON reception(type,empreinte) WHERE type IN ('proposition','erreur','aide');
CREATE INDEX IF NOT EXISTS reception_statut ON reception(type,statut,date);
CREATE INDEX IF NOT EXISTS reception_date ON reception(type,date,id);
-- Garde-fous indépendants des suppressions/classements des demandes.
CREATE TABLE IF NOT EXISTS reception_limites (
  id TEXT PRIMARY KEY,
  groupe TEXT NOT NULL CHECK(groupe IN ('envois','stats','illus')),
  date INTEGER NOT NULL,
  mail_hash TEXT
);
CREATE INDEX IF NOT EXISTS reception_limites_groupe ON reception_limites(groupe,date);
CREATE INDEX IF NOT EXISTS reception_limites_aide ON reception_limites(mail_hash,date) WHERE mail_hash IS NOT NULL;
CREATE INDEX IF NOT EXISTS reception_limites_date ON reception_limites(date);
-- Journal des seuls envois explicitement confirmés. Un état incertain interdit le renvoi.
CREATE TABLE IF NOT EXISTS reception_mails (
  id TEXT PRIMARY KEY, reception_id TEXT NOT NULL, date INTEGER NOT NULL,
  statut TEXT NOT NULL CHECK(statut IN ('en_cours','envoye','incertain')),
  FOREIGN KEY(reception_id) REFERENCES reception(id) ON DELETE CASCADE
);
CREATE INDEX IF NOT EXISTS reception_mails_date ON reception_mails(date);
CREATE UNIQUE INDEX IF NOT EXISTS reception_mails_demande ON reception_mails(reception_id);

-- Journal de publication : aucun texte de proposition ni identifiant famille.
CREATE TABLE IF NOT EXISTS bibliotheque_actions (
 id TEXT PRIMARY KEY, date INTEGER NOT NULL,
 statut TEXT NOT NULL CHECK(statut IN ('en_cours','pr','incertain')), pr INTEGER
);
-- Journal distinct des essais historiques. Identifiants = empreintes, pas d'adresse brute.
CREATE TABLE IF NOT EXISTS mails_v2 (
 id TEXT PRIMARY KEY, date INTEGER NOT NULL, reception_id TEXT, usage TEXT NOT NULL CHECK(usage IN ('aide','invitation','essai')),
 statut TEXT NOT NULL CHECK(statut IN ('en_cours','envoye','incertain'))
);
CREATE INDEX IF NOT EXISTS mails_v2_date ON mails_v2(date);
CREATE INDEX IF NOT EXISTS mails_v2_reception ON mails_v2(reception_id);

-- Compteurs agrégés par période, sans réécriture des événements ni scan intégral.
CREATE TABLE IF NOT EXISTS stats_cycle (id INTEGER PRIMARY KEY, ouvert INTEGER NOT NULL, ferme INTEGER);
INSERT OR IGNORE INTO stats_cycle(id,ouvert) VALUES(1,0);
CREATE UNIQUE INDEX IF NOT EXISTS stats_cycle_actif ON stats_cycle((1)) WHERE ferme IS NULL;
CREATE TABLE IF NOT EXISTS stats_affectation (
 reception_id TEXT PRIMARY KEY, cycle INTEGER NOT NULL REFERENCES stats_cycle(id)
);
CREATE TABLE IF NOT EXISTS stats_semaine (
 cycle INTEGER NOT NULL REFERENCES stats_cycle(id), semaine TEXT NOT NULL,
 installation INTEGER NOT NULL DEFAULT 0, suppression INTEGER NOT NULL DEFAULT 0,
 debut INTEGER NOT NULL, PRIMARY KEY(cycle,semaine)
);
CREATE TRIGGER IF NOT EXISTS stats_agreger AFTER INSERT ON reception
WHEN NEW.type='stat' AND COALESCE(json_extract(NEW.donnees,'$.archive'),'')=''
BEGIN
  SELECT CASE WHEN COALESCE(json_extract(NEW.donnees,'$.semaine'),'') NOT GLOB '????-??-??'
    THEN RAISE(ABORT,'semaine stat absente') END;
  INSERT INTO stats_affectation(reception_id,cycle)
    SELECT NEW.id,id FROM stats_cycle WHERE ferme IS NULL;
  INSERT INTO stats_semaine(cycle,semaine,installation,suppression,debut)
    SELECT a.cycle,json_extract(NEW.donnees,'$.semaine'),
      SUM(CASE WHEN json_extract(e.value,'$.e')='installation' THEN COALESCE(json_extract(e.value,'$.n'),1) ELSE 0 END),
      SUM(CASE WHEN json_extract(e.value,'$.e')='suppression' THEN COALESCE(json_extract(e.value,'$.n'),1) ELSE 0 END),NEW.date
    FROM stats_affectation a,json_each(NEW.donnees,'$.evts') e
    WHERE a.reception_id=NEW.id AND json_extract(e.value,'$.e') IN ('installation','suppression')
    GROUP BY a.cycle
    ON CONFLICT(cycle,semaine) DO UPDATE SET installation=installation+excluded.installation,
       suppression=suppression+excluded.suppression,debut=min(debut,excluded.debut);
END;
-- Association privée, jamais mentionnée dans la PR publique.
CREATE TABLE IF NOT EXISTS bibliotheque_propositions (
 proposition TEXT NOT NULL, action_id TEXT PRIMARY KEY REFERENCES bibliotheque_actions(id),
 attendu INTEGER NOT NULL, quiz TEXT NOT NULL, texte_hash TEXT NOT NULL,
 entree_hash TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS bibliotheque_propositions_id ON bibliotheque_propositions(proposition);

-- Lecture paginée des archives historiques, distinctes des cycles natifs.
CREATE INDEX IF NOT EXISTS stats_archive_importee ON reception(json_extract(donnees,'$.archive')) WHERE type='stat';

-- Compteur par fenêtre fixe : évite de relire toutes les empreintes à chaque requête.
CREATE TABLE IF NOT EXISTS reception_fenetres (
 groupe TEXT NOT NULL CHECK(groupe IN ('envois','stats','illus')),
 debut INTEGER NOT NULL, n INTEGER NOT NULL CHECK(n>=0), PRIMARY KEY(groupe,debut)
);
CREATE INDEX IF NOT EXISTS reception_fenetres_date ON reception_fenetres(debut);
-- À appliquer avant le déploiement, sans Worker public actif. Rejouable sans doubler.
INSERT OR IGNORE INTO reception_fenetres(groupe,debut,n)
 SELECT groupe,(date/600000)*600000,count(*) FROM reception_limites GROUP BY groupe,(date/600000)*600000;
CREATE TRIGGER IF NOT EXISTS reception_fenetres_compter AFTER INSERT ON reception_limites
BEGIN
 INSERT INTO reception_fenetres(groupe,debut,n) VALUES(NEW.groupe,(NEW.date/600000)*600000,1)
 ON CONFLICT(groupe,debut) DO UPDATE SET n=n+1;
 DELETE FROM reception_fenetres WHERE debut<=(NEW.date/600000)*600000-21600000;
END;
