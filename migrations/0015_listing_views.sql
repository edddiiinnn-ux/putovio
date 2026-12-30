-- One view per browser tab session, listing, and UTC day.
-- Visitor identifiers are random client-generated tokens; only SHA-256 hashes are stored.
CREATE TABLE IF NOT EXISTS preview_listing_views (
  listing_id TEXT NOT NULL REFERENCES preview_drafts(id) ON DELETE CASCADE,
  visitor_hash TEXT NOT NULL,
  viewed_on TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (listing_id, visitor_hash, viewed_on)
);
CREATE INDEX IF NOT EXISTS idx_preview_listing_views_listing_day
  ON preview_listing_views(listing_id, viewed_on);
