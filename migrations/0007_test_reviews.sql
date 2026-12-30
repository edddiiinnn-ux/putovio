CREATE TABLE IF NOT EXISTS preview_booking_reviews (
 booking_id TEXT PRIMARY KEY REFERENCES preview_booking_requests(id) ON DELETE CASCADE,
 rating INTEGER NOT NULL CHECK(typeof(rating)='integer' AND rating BETWEEN 1 AND 5),
 body TEXT NOT NULL CHECK(length(body) BETWEEN 1 AND 1000),
 created_at INTEGER NOT NULL,
 owner_reply TEXT CHECK(owner_reply IS NULL OR length(owner_reply) BETWEEN 1 AND 1000),
 replied_at INTEGER
);
