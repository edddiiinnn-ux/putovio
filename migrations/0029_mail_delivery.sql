-- Verified addresses only, including password accounts with verified contact.
CREATE VIEW IF NOT EXISTS putovio_verified_mail AS
 SELECT i.account_id,lower(i.email) AS email FROM preview_identities i
 UNION ALL
 SELECT c.account_id,lower(c.value) FROM preview_verified_contacts c
 WHERE c.kind='email' AND NOT EXISTS(SELECT 1 FROM preview_identities i WHERE i.account_id=c.account_id);
DROP TRIGGER IF EXISTS preview_mail_request;
DROP TRIGGER IF EXISTS preview_mail_response;
DROP TRIGGER IF EXISTS preview_mail_message;
DROP TRIGGER IF EXISTS preview_mail_withdrawal;
CREATE TRIGGER preview_mail_request AFTER INSERT ON preview_booking_requests BEGIN
 INSERT OR IGNORE INTO preview_mail_queue(event_key,account_id,booking_id,kind,created_at)
 SELECT 'request:'||NEW.id,d.owner_id,NEW.id,'request',NEW.created_at FROM preview_drafts d JOIN putovio_verified_mail v ON v.account_id=d.owner_id WHERE d.id=NEW.draft_id;
END;
CREATE TRIGGER preview_mail_response AFTER UPDATE OF status ON preview_booking_requests WHEN OLD.status='pending' AND NEW.status IN ('accepted','declined') AND NEW.cancelled_at IS NULL BEGIN
 INSERT OR IGNORE INTO preview_mail_queue(event_key,account_id,booking_id,kind,created_at)
 SELECT 'response:'||NEW.id,NEW.guest_id,NEW.id,'response',COALESCE(NEW.decided_at,NEW.created_at) FROM putovio_verified_mail WHERE account_id=NEW.guest_id;
END;
CREATE TRIGGER preview_mail_message AFTER INSERT ON preview_booking_messages BEGIN
 INSERT OR IGNORE INTO preview_mail_queue(event_key,account_id,booking_id,kind,created_at)
 SELECT 'message:'||NEW.id,CASE WHEN NEW.sender_id=b.guest_id THEN d.owner_id ELSE b.guest_id END,b.id,'message',NEW.created_at
 FROM preview_booking_requests b JOIN preview_drafts d ON d.id=b.draft_id JOIN putovio_verified_mail v ON v.account_id=CASE WHEN NEW.sender_id=b.guest_id THEN d.owner_id ELSE b.guest_id END WHERE b.id=NEW.booking_id;
END;
CREATE TRIGGER preview_mail_withdrawal AFTER UPDATE OF cancelled_at ON preview_booking_requests WHEN OLD.cancelled_at IS NULL AND NEW.cancelled_at IS NOT NULL BEGIN
 INSERT OR IGNORE INTO preview_mail_queue(event_key,account_id,booking_id,kind,created_at)
 SELECT 'withdrawal:'||NEW.id,d.owner_id,NEW.id,'response',NEW.cancelled_at FROM preview_drafts d JOIN putovio_verified_mail v ON v.account_id=d.owner_id WHERE d.id=NEW.draft_id;
END;
