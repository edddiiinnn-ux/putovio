CREATE TABLE IF NOT EXISTS preview_external_bookings (
 id TEXT PRIMARY KEY, draft_id TEXT NOT NULL REFERENCES preview_drafts(id) ON DELETE CASCADE,
 start_date TEXT NOT NULL, end_date TEXT NOT NULL, source TEXT NOT NULL,
 total REAL NOT NULL CHECK(total>=0), note TEXT NOT NULL DEFAULT '',
 created_at INTEGER NOT NULL, cancelled_at INTEGER,
 CHECK(start_date<end_date)
);
CREATE INDEX IF NOT EXISTS pv_external_draft ON preview_external_bookings(draft_id,start_date,end_date);
CREATE TRIGGER IF NOT EXISTS pv_external_guard BEFORE INSERT ON preview_external_bookings BEGIN
 SELECT CASE WHEN EXISTS(SELECT 1 FROM preview_availability WHERE draft_id=NEW.draft_id AND night>=NEW.start_date AND night<NEW.end_date)
 OR EXISTS(SELECT 1 FROM preview_booking_requests WHERE draft_id=NEW.draft_id AND status='accepted' AND cancelled_at IS NULL AND start_date<NEW.end_date AND end_date>NEW.start_date)
 THEN RAISE(ABORT,'external_overlap') END;
END;
CREATE TRIGGER IF NOT EXISTS pv_external_block AFTER INSERT ON preview_external_bookings BEGIN
 INSERT INTO preview_availability(draft_id,night,source_type,source_key,created_at)
 SELECT NEW.draft_id,night,'reservation','external:'||NEW.id,NEW.created_at FROM
 (WITH RECURSIVE days(night) AS (SELECT NEW.start_date UNION ALL SELECT date(night,'+1 day') FROM days WHERE date(night,'+1 day')<NEW.end_date) SELECT night FROM days);
END;
CREATE TRIGGER IF NOT EXISTS pv_external_cancel AFTER UPDATE OF cancelled_at ON preview_external_bookings WHEN OLD.cancelled_at IS NULL AND NEW.cancelled_at IS NOT NULL BEGIN
 DELETE FROM preview_availability WHERE draft_id=NEW.draft_id AND source_type='reservation' AND source_key='external:'||NEW.id;
END;
CREATE TRIGGER IF NOT EXISTS pv_external_delete AFTER DELETE ON preview_external_bookings BEGIN
 DELETE FROM preview_availability WHERE draft_id=OLD.draft_id AND source_type='reservation' AND source_key='external:'||OLD.id;
END;
CREATE TABLE IF NOT EXISTS preview_host_promos (
 draft_id TEXT PRIMARY KEY REFERENCES preview_drafts(id) ON DELETE CASCADE,
 gap_percent INTEGER NOT NULL DEFAULT 0 CHECK(gap_percent BETWEEN 0 AND 50),
 gap_nights INTEGER NOT NULL DEFAULT 3 CHECK(gap_nights BETWEEN 1 AND 7),
 repeat_percent INTEGER NOT NULL DEFAULT 0 CHECK(repeat_percent BETWEEN 0 AND 50)
);
ALTER TABLE preview_price_watches ADD COLUMN waitlist INTEGER NOT NULL DEFAULT 0 CHECK(waitlist IN (0,1));
CREATE TABLE IF NOT EXISTS preview_guest_reviews (
 booking_id TEXT PRIMARY KEY REFERENCES preview_booking_requests(id) ON DELETE CASCADE,
 rating INTEGER NOT NULL CHECK(rating BETWEEN 1 AND 5), body TEXT NOT NULL, created_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS preview_disputes (
 id TEXT PRIMARY KEY, booking_id TEXT NOT NULL REFERENCES preview_booking_requests(id) ON DELETE CASCADE,
 account_id TEXT NOT NULL REFERENCES preview_accounts(id) ON DELETE CASCADE,
 category TEXT NOT NULL, body TEXT NOT NULL, created_at INTEGER NOT NULL,
 status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','resolved')),
 response TEXT NOT NULL DEFAULT '', resolved_at INTEGER, UNIQUE(booking_id,account_id)
);
CREATE TABLE IF NOT EXISTS preview_totp (
 account_id TEXT PRIMARY KEY REFERENCES preview_accounts(id) ON DELETE CASCADE,
 secret TEXT NOT NULL, enabled INTEGER NOT NULL DEFAULT 0, expires_at INTEGER NOT NULL, last_step INTEGER NOT NULL DEFAULT -1
);
CREATE TABLE IF NOT EXISTS preview_totp_recovery (
 account_id TEXT NOT NULL REFERENCES preview_totp(account_id) ON DELETE CASCADE,
 code_hash TEXT NOT NULL, PRIMARY KEY(account_id,code_hash)
);
