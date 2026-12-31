ALTER TABLE preview_booking_requests ADD COLUMN offer_total REAL;
ALTER TABLE preview_booking_requests ADD COLUMN offer_expires INTEGER;
ALTER TABLE preview_booking_requests ADD COLUMN offer_version INTEGER NOT NULL DEFAULT 0;
ALTER TABLE preview_booking_requests ADD COLUMN offer_accepted INTEGER NOT NULL DEFAULT 0;
ALTER TABLE preview_booking_requests ADD COLUMN offer_terms TEXT NOT NULL DEFAULT '';
CREATE TRIGGER preview_booking_offer_consent
BEFORE UPDATE OF status ON preview_booking_requests
WHEN NEW.status='accepted' AND OLD.status='pending'
 AND NEW.offer_total IS NOT NULL AND NEW.offer_accepted<>1
BEGIN
 SELECT RAISE(ABORT,'guest_offer_consent_required');
END;
