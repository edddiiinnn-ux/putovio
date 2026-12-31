CREATE TABLE IF NOT EXISTS preview_shared_trips (
 token_hash TEXT PRIMARY KEY,
 owner_id TEXT NOT NULL REFERENCES preview_accounts(id) ON DELETE CASCADE,
 title TEXT NOT NULL,
 listing_ids TEXT NOT NULL,
 arrival TEXT NOT NULL DEFAULT '',
 departure TEXT NOT NULL DEFAULT '',
 expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS preview_shared_trip_votes (
 token_hash TEXT NOT NULL REFERENCES preview_shared_trips(token_hash) ON DELETE CASCADE,
 voter_hash TEXT NOT NULL,
 listing_id TEXT NOT NULL,
 PRIMARY KEY(token_hash,voter_hash,listing_id)
);
