-- NAPRAWNIK Subscription Worker — ranking najczęściej klikanych modułów i narzędzi (Etap 2).
CREATE TABLE IF NOT EXISTS module_clicks (
  module_id TEXT PRIMARY KEY,
  label TEXT NOT NULL,
  clicks INTEGER NOT NULL DEFAULT 0 CHECK (clicks >= 0),
  last_clicked_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_module_clicks_ranking ON module_clicks (clicks DESC, last_clicked_at DESC);

