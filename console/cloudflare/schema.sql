-- Base dédiée à la console de recette, JAMAIS la base du relais familles.
CREATE TABLE IF NOT EXISTS pilotage_cache (
  id INTEGER PRIMARY KEY CHECK(id=1),
  contenu TEXT,
  tentative INTEGER NOT NULL DEFAULT 0,
  bail INTEGER NOT NULL DEFAULT 0,
  proprietaire TEXT
);
INSERT OR IGNORE INTO pilotage_cache(id) VALUES(1);
