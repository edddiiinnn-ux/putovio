ALTER TABLE preview_drafts ADD COLUMN category_key TEXT NOT NULL DEFAULT 'stan-na-dan';
ALTER TABLE listings ADD COLUMN category_key TEXT NOT NULL DEFAULT 'stan-na-dan';
UPDATE listings SET category_key=CASE id
 WHEN 'zlatibor-kuca' THEN 'vikendica-na-dan'
 WHEN 'kotor-vila' THEN 'kuce-za-odmor'
 WHEN 'ohrid-kuca' THEN 'kuce-za-odmor'
 WHEN 'bled-kabina' THEN 'vikendica-na-dan'
 WHEN 'sarajevo-loft' THEN 'stan-na-dan'
 WHEN 'split-apartman' THEN 'stan-na-dan'
 WHEN 'mostar-studio' THEN 'stan-na-dan'
 WHEN 'tirana-studio' THEN 'stanovi-dugorocno'
 ELSE 'stan-na-dan' END;
