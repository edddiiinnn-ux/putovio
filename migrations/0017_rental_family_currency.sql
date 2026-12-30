CREATE TABLE _booking_mail_backup AS SELECT * FROM preview_mail_queue;
CREATE TABLE _booking_messages_backup AS SELECT * FROM preview_booking_messages;
CREATE TABLE _booking_reviews_backup AS SELECT * FROM preview_booking_reviews;

DROP TRIGGER preview_mail_request;
DROP TRIGGER preview_mail_response;
DROP TRIGGER preview_mail_message;
DROP TRIGGER preview_booking_accept_guard;
DROP TRIGGER preview_booking_accept_nights;
DROP TRIGGER preview_booking_remove_nights;

CREATE TABLE preview_booking_requests_new (
 id TEXT PRIMARY KEY,
 draft_id TEXT NOT NULL REFERENCES preview_drafts(id) ON DELETE CASCADE,
 guest_id TEXT NOT NULL REFERENCES preview_accounts(id) ON DELETE CASCADE,
 start_date TEXT NOT NULL,
 end_date TEXT NOT NULL,
 guests INTEGER NOT NULL CHECK(guests BETWEEN 1 AND 20),
 nightly_price INTEGER NOT NULL CHECK(nightly_price BETWEEN 0 AND 9999),
 nights INTEGER NOT NULL CHECK(nights BETWEEN 1 AND 731),
 total INTEGER NOT NULL CHECK(total>=0),
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','accepted','declined')),
 created_at INTEGER NOT NULL,
 decided_at INTEGER,
 cancelled_at INTEGER,
 adults INTEGER CHECK(adults IS NULL OR adults BETWEEN 1 AND 20),
 children INTEGER NOT NULL DEFAULT 0 CHECK(children BETWEEN 0 AND 19),
 payment_currency TEXT NOT NULL DEFAULT 'EUR' CHECK(payment_currency IN ('EUR','BAM','RSD','MKD','ALL','RON','TRY','USD')),
 payment_amount REAL,
 payment_rate REAL,
 rental_months INTEGER CHECK(rental_months IS NULL OR rental_months BETWEEN 1 AND 24),
 CHECK(adults IS NULL OR adults+children=guests),
 CHECK(start_date<end_date)
);

INSERT INTO preview_booking_requests_new(
 id,draft_id,guest_id,start_date,end_date,guests,nightly_price,nights,total,status,created_at,decided_at,cancelled_at,adults,payment_amount,payment_rate
)
SELECT id,draft_id,guest_id,start_date,end_date,guests,nightly_price,nights,total,status,created_at,decided_at,cancelled_at,guests,total,1
FROM preview_booking_requests;

DROP TABLE preview_booking_requests;
ALTER TABLE preview_booking_requests_new RENAME TO preview_booking_requests;

CREATE INDEX preview_booking_draft ON preview_booking_requests(draft_id,status);
CREATE INDEX preview_booking_guest ON preview_booking_requests(guest_id,created_at);

INSERT INTO preview_booking_messages SELECT * FROM _booking_messages_backup;
INSERT INTO preview_booking_reviews SELECT * FROM _booking_reviews_backup;
INSERT INTO preview_mail_queue SELECT * FROM _booking_mail_backup;
DROP TABLE _booking_mail_backup;
DROP TABLE _booking_messages_backup;
DROP TABLE _booking_reviews_backup;

CREATE TRIGGER preview_booking_accept_guard
BEFORE UPDATE OF status ON preview_booking_requests
WHEN NEW.status='accepted' AND OLD.status='pending'
BEGIN
 SELECT CASE WHEN EXISTS(
  SELECT 1 FROM preview_availability
  WHERE draft_id=NEW.draft_id AND night>=NEW.start_date AND night<NEW.end_date
 ) THEN RAISE(ABORT,'test_booking_overlap') END;
END;

CREATE TRIGGER preview_booking_accept_nights
AFTER UPDATE OF status ON preview_booking_requests
WHEN NEW.status='accepted' AND OLD.status='pending'
BEGIN
 INSERT INTO preview_availability(draft_id,night,source_type,source_key,created_at)
 SELECT NEW.draft_id,night,'reservation',NEW.id,NEW.decided_at
 FROM (
  WITH RECURSIVE days(night) AS (
   SELECT NEW.start_date UNION ALL
   SELECT date(night,'+1 day') FROM days WHERE date(night,'+1 day')<NEW.end_date
  ) SELECT night FROM days
 );
END;

CREATE TRIGGER preview_booking_remove_nights
AFTER DELETE ON preview_booking_requests
BEGIN
 DELETE FROM preview_availability
 WHERE draft_id=OLD.draft_id AND source_type='reservation' AND source_key=OLD.id;
END;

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

ALTER TABLE preview_drafts ADD COLUMN payment_options TEXT NOT NULL DEFAULT '{"EUR":1}';
ALTER TABLE preview_drafts ADD COLUMN translations TEXT NOT NULL DEFAULT '{}';
