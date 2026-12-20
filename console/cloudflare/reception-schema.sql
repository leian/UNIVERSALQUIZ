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
