CREATE TABLE IF NOT EXISTS preview_stay_wants (
 id TEXT PRIMARY KEY, guest_id TEXT NOT NULL REFERENCES preview_accounts(id) ON DELETE CASCADE,
 destination TEXT NOT NULL, country TEXT NOT NULL, start_date TEXT NOT NULL, end_date TEXT NOT NULL,
 adults INTEGER NOT NULL CHECK(adults BETWEEN 1 AND 20), children INTEGER NOT NULL CHECK(children BETWEEN 0 AND 19),
 child_ages TEXT NOT NULL, budget INTEGER NOT NULL CHECK(budget BETWEEN 1 AND 100000),
 wishes TEXT NOT NULL DEFAULT '[]', status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','closed')),
 created_at INTEGER NOT NULL, CHECK(adults+children<=20), CHECK(start_date<end_date)
);
CREATE INDEX IF NOT EXISTS preview_wants_owner ON preview_stay_wants(guest_id,created_at);
CREATE INDEX IF NOT EXISTS preview_wants_open ON preview_stay_wants(status,start_date,created_at);
CREATE TABLE IF NOT EXISTS preview_stay_offers (
 id TEXT PRIMARY KEY, want_id TEXT NOT NULL REFERENCES preview_stay_wants(id) ON DELETE CASCADE,
 host_id TEXT NOT NULL REFERENCES preview_accounts(id) ON DELETE CASCADE,
 listing_id TEXT NOT NULL REFERENCES preview_drafts(id) ON DELETE CASCADE,
 total_eur INTEGER NOT NULL CHECK(total_eur BETWEEN 1 AND 100000), created_at INTEGER NOT NULL,
 UNIQUE(want_id,host_id)
);
CREATE INDEX IF NOT EXISTS preview_offers_host ON preview_stay_offers(host_id,created_at);
