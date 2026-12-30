CREATE TABLE IF NOT EXISTS preview_availability (
 draft_id TEXT NOT NULL REFERENCES preview_drafts(id) ON DELETE CASCADE,
 night TEXT NOT NULL CHECK(length(night)=10),
 source_type TEXT NOT NULL CHECK(source_type IN ('manual','ical','reservation')),
 source_key TEXT NOT NULL DEFAULT '',
 created_at INTEGER NOT NULL,
 PRIMARY KEY(draft_id,night,source_type,source_key)
);
