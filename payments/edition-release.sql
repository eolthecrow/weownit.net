-- Additive. Existing sales and purchase history are unchanged.
CREATE TABLE IF NOT EXISTS edition_rc2_offers (
  parent TEXT NOT NULL REFERENCES live_products(id),
  edition TEXT NOT NULL CHECK(edition IN ('essential','professional','business')),
  title TEXT NOT NULL,
  price_id TEXT NOT NULL UNIQUE,
  stripe_product_id TEXT NOT NULL UNIQUE,
  object_key TEXT NOT NULL UNIQUE,
  size_bytes INTEGER NOT NULL CHECK(size_bytes BETWEEN 1 AND 16000000),
  ron INTEGER NOT NULL CHECK (ron>=200),
  eur INTEGER NOT NULL CHECK (eur>=200),
  usd INTEGER NOT NULL CHECK (usd>=200),
  PRIMARY KEY(parent,edition)
);
CREATE TABLE IF NOT EXISTS edition_rc2_switch(
  id INTEGER PRIMARY KEY CHECK(id=1),
  enabled INTEGER NOT NULL CHECK(enabled IN (0,1))
);
INSERT OR IGNORE INTO edition_rc2_switch(id,enabled) VALUES(1,0);
