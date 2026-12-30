CREATE TABLE IF NOT EXISTS preview_host_verifications (
 account_id TEXT PRIMARY KEY REFERENCES preview_accounts(id) ON DELETE CASCADE,
 legal_name TEXT NOT NULL CHECK(length(legal_name) BETWEEN 2 AND 100),
 region TEXT NOT NULL CHECK(length(region) BETWEEN 2 AND 80),
 note TEXT NOT NULL DEFAULT '' CHECK(length(note)<=300),
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','verified','rejected')),
 submitted_at INTEGER NOT NULL,
 reviewed_at INTEGER,
 reviewer_id TEXT REFERENCES preview_accounts(id),
 admin_note TEXT NOT NULL DEFAULT '' CHECK(length(admin_note)<=300)
);
CREATE TABLE IF NOT EXISTS preview_listing_reports (
 id TEXT PRIMARY KEY,
 listing_id TEXT NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
 reporter_id TEXT NOT NULL REFERENCES preview_accounts(id) ON DELETE CASCADE,
 reason TEXT NOT NULL CHECK(reason IN ('fraudulent','inaccurate','inappropriate','unavailable','other')),
 details TEXT NOT NULL DEFAULT '' CHECK(length(details)<=500),
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','reviewed','dismissed')),
 created_at INTEGER NOT NULL,
 reviewed_at INTEGER,
 reviewer_id TEXT REFERENCES preview_accounts(id),
 admin_note TEXT NOT NULL DEFAULT '' CHECK(length(admin_note)<=300),
 UNIQUE(listing_id,reporter_id)
);
CREATE INDEX IF NOT EXISTS idx_preview_listing_reports_status_created ON preview_listing_reports(status,created_at);
CREATE INDEX IF NOT EXISTS idx_preview_host_verifications_status ON preview_host_verifications(status,submitted_at);
