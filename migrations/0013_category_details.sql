ALTER TABLE preview_drafts ADD COLUMN category_details TEXT NOT NULL DEFAULT '{}';
ALTER TABLE listings ADD COLUMN category_details TEXT NOT NULL DEFAULT '{}';
