-- Listing moderation lifecycle for host-submitted preview listings.
-- Existing records remain approved to avoid changing current preview behavior.
ALTER TABLE preview_drafts ADD COLUMN publication_status TEXT NOT NULL DEFAULT 'approved' CHECK(publication_status IN ('draft','pending','approved','rejected'));
ALTER TABLE preview_drafts ADD COLUMN publication_admin_note TEXT NOT NULL DEFAULT '';
