ALTER TABLE preview_drafts ADD COLUMN pricing_rules TEXT NOT NULL DEFAULT '{"seasons":[],"weekly":0,"monthly":0}';
CREATE TABLE preview_identities (
 account_id TEXT PRIMARY KEY REFERENCES preview_accounts(id) ON DELETE CASCADE,
 email TEXT NOT NULL UNIQUE COLLATE NOCASE,
 google_subject TEXT UNIQUE,
 created_at INTEGER NOT NULL
);
CREATE TABLE preview_auth_intents (
 token_hash TEXT PRIMARY KEY, kind TEXT NOT NULL CHECK(kind IN ('email','google')),
 email TEXT, role TEXT NOT NULL CHECK(role IN ('host','guest')),
 return_path TEXT NOT NULL, verifier TEXT, expires_at INTEGER NOT NULL
);
CREATE INDEX preview_auth_intents_expiry ON preview_auth_intents(expires_at);
CREATE TABLE preview_mail_queue (
 event_key TEXT PRIMARY KEY,
 account_id TEXT NOT NULL REFERENCES preview_accounts(id) ON DELETE CASCADE,
 booking_id TEXT NOT NULL REFERENCES preview_booking_requests(id) ON DELETE CASCADE,
 kind TEXT NOT NULL CHECK(kind IN ('request','response','message','reminder')),
 created_at INTEGER NOT NULL, attempts INTEGER NOT NULL DEFAULT 0,
 next_attempt INTEGER NOT NULL DEFAULT 0, sent_at INTEGER
);
CREATE INDEX preview_mail_due ON preview_mail_queue(sent_at,next_attempt,created_at);
CREATE TRIGGER preview_mail_request AFTER INSERT ON preview_booking_requests BEGIN
 INSERT OR IGNORE INTO preview_mail_queue(event_key,account_id,booking_id,kind,created_at)
 SELECT 'request:'||NEW.id,d.owner_id,NEW.id,'request',NEW.created_at FROM preview_drafts d JOIN preview_identities i ON i.account_id=d.owner_id WHERE d.id=NEW.draft_id;
END;
CREATE TRIGGER preview_mail_response AFTER UPDATE OF status ON preview_booking_requests WHEN OLD.status='pending' AND NEW.status IN ('accepted','declined') AND NEW.cancelled_at IS NULL BEGIN
 INSERT OR IGNORE INTO preview_mail_queue(event_key,account_id,booking_id,kind,created_at)
 SELECT 'response:'||NEW.id,NEW.guest_id,NEW.id,'response',COALESCE(NEW.decided_at,NEW.created_at) FROM preview_identities WHERE account_id=NEW.guest_id;
END;
CREATE TRIGGER preview_mail_message AFTER INSERT ON preview_booking_messages BEGIN
 INSERT OR IGNORE INTO preview_mail_queue(event_key,account_id,booking_id,kind,created_at)
 SELECT 'message:'||NEW.id,CASE WHEN NEW.sender_id=b.guest_id THEN d.owner_id ELSE b.guest_id END,b.id,'message',NEW.created_at
 FROM preview_booking_requests b JOIN preview_drafts d ON d.id=b.draft_id JOIN preview_identities i ON i.account_id=CASE WHEN NEW.sender_id=b.guest_id THEN d.owner_id ELSE b.guest_id END WHERE b.id=NEW.booking_id;
END;
