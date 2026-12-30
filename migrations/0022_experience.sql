ALTER TABLE preview_booking_reviews ADD COLUMN cleanliness INTEGER CHECK(cleanliness BETWEEN 1 AND 5);
-- statement
ALTER TABLE preview_booking_reviews ADD COLUMN location_rating INTEGER CHECK(location_rating BETWEEN 1 AND 5);
-- statement
ALTER TABLE preview_booking_reviews ADD COLUMN communication INTEGER CHECK(communication BETWEEN 1 AND 5);
-- statement
ALTER TABLE preview_booking_reviews ADD COLUMN value_rating INTEGER CHECK(value_rating BETWEEN 1 AND 5);
-- statement
CREATE TABLE IF NOT EXISTS preview_listing_guides (
 draft_id TEXT PRIMARY KEY REFERENCES preview_drafts(id) ON DELETE CASCADE,
 content TEXT NOT NULL DEFAULT '{}', updated_at INTEGER NOT NULL
);
-- statement
CREATE TABLE IF NOT EXISTS preview_notifications (
 id TEXT PRIMARY KEY, account_id TEXT NOT NULL REFERENCES preview_accounts(id) ON DELETE CASCADE,
 kind TEXT NOT NULL, ref_id TEXT NOT NULL, listing_id TEXT,
 created_at INTEGER NOT NULL, read_at INTEGER
);
-- statement
CREATE INDEX IF NOT EXISTS preview_notify_account ON preview_notifications(account_id,created_at DESC);
-- statement
CREATE TABLE IF NOT EXISTS preview_price_watches (
 id TEXT PRIMARY KEY, guest_id TEXT NOT NULL REFERENCES preview_accounts(id) ON DELETE CASCADE,
 draft_id TEXT NOT NULL REFERENCES preview_drafts(id) ON DELETE CASCADE,
 start_date TEXT NOT NULL, end_date TEXT NOT NULL, adults INTEGER NOT NULL, children INTEGER NOT NULL,
 child_ages TEXT NOT NULL, budget INTEGER, last_available INTEGER NOT NULL, last_total INTEGER NOT NULL,
 next_at INTEGER NOT NULL, created_at INTEGER NOT NULL,
 UNIQUE(guest_id,draft_id,start_date,end_date,adults,children,child_ages)
);
-- statement
CREATE INDEX IF NOT EXISTS preview_watch_due ON preview_price_watches(next_at);
-- statement
CREATE TRIGGER IF NOT EXISTS preview_notice_request AFTER INSERT ON preview_booking_requests BEGIN
 INSERT OR IGNORE INTO preview_notifications(id,account_id,kind,ref_id,listing_id,created_at)
 SELECT 'request:'||NEW.id,d.owner_id,'request',NEW.id,NEW.draft_id,NEW.created_at FROM preview_drafts d WHERE d.id=NEW.draft_id;
END;
-- statement
CREATE TRIGGER IF NOT EXISTS preview_notice_decision AFTER UPDATE OF status ON preview_booking_requests WHEN OLD.status='pending' AND NEW.status IN ('accepted','declined') AND NEW.cancelled_at IS NULL BEGIN
 INSERT OR IGNORE INTO preview_notifications(id,account_id,kind,ref_id,listing_id,created_at) VALUES('decision:'||NEW.id,NEW.guest_id,NEW.status,NEW.id,NEW.draft_id,COALESCE(NEW.decided_at,NEW.created_at));
END;
-- statement
CREATE TRIGGER IF NOT EXISTS preview_notice_message AFTER INSERT ON preview_booking_messages BEGIN
 INSERT OR IGNORE INTO preview_notifications(id,account_id,kind,ref_id,listing_id,created_at)
 SELECT 'message:'||NEW.id,CASE WHEN NEW.sender_id=b.guest_id THEN d.owner_id ELSE b.guest_id END,'message',b.id,b.draft_id,NEW.created_at FROM preview_booking_requests b JOIN preview_drafts d ON d.id=b.draft_id WHERE b.id=NEW.booking_id;
END;
-- statement
CREATE TRIGGER IF NOT EXISTS preview_notice_offer AFTER INSERT ON preview_stay_offers BEGIN
 INSERT OR IGNORE INTO preview_notifications(id,account_id,kind,ref_id,listing_id,created_at)
 SELECT 'offer:'||NEW.id,w.guest_id,'offer',NEW.want_id,NEW.listing_id,NEW.created_at FROM preview_stay_wants w WHERE w.id=NEW.want_id;
END;
-- statement
CREATE TRIGGER IF NOT EXISTS preview_notice_moderation AFTER UPDATE OF publication_status ON preview_drafts WHEN OLD.publication_status='pending' AND NEW.publication_status IN ('approved','rejected') BEGIN
 INSERT OR IGNORE INTO preview_notifications(id,account_id,kind,ref_id,listing_id,created_at)
 VALUES('listing:'||NEW.id||':'||NEW.publication_status||':'||CAST(unixepoch('now') AS TEXT),NEW.owner_id,'listing_'||NEW.publication_status,NEW.id,NEW.id,unixepoch('now')*1000);
END;
