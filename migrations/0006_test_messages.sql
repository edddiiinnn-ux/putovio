CREATE TABLE IF NOT EXISTS preview_booking_messages (
 id TEXT PRIMARY KEY,
 booking_id TEXT NOT NULL REFERENCES preview_booking_requests(id) ON DELETE CASCADE,
 sender_id TEXT NOT NULL REFERENCES preview_accounts(id) ON DELETE CASCADE,
 body TEXT NOT NULL CHECK(length(body) BETWEEN 1 AND 1000),
 created_at INTEGER NOT NULL,
 read_at INTEGER
);
CREATE INDEX IF NOT EXISTS preview_message_booking ON preview_booking_messages(booking_id,created_at,id);
