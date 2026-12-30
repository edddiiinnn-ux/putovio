CREATE TABLE IF NOT EXISTS bih_osm_directory (
 osm_id TEXT PRIMARY KEY CHECK(osm_id GLOB 'node/*' OR osm_id GLOB 'way/*' OR osm_id GLOB 'relation/*'),
 name TEXT NOT NULL CHECK(length(name) BETWEEN 1 AND 180),
 category TEXT NOT NULL CHECK(category IN ('hotel','motel','guest_house','hostel','apartment','chalet','camp_site','caravan_site','alpine_hut','wilderness_hut')),
 locality TEXT NOT NULL DEFAULT '',
 locality_approx INTEGER NOT NULL DEFAULT 0 CHECK(locality_approx IN (0,1)),
 lat REAL NOT NULL CHECK(lat BETWEEN 42 AND 46),
 lon REAL NOT NULL CHECK(lon BETWEEN 15 AND 20),
 country TEXT NOT NULL DEFAULT 'BA' CHECK(country='BA'),
 source TEXT NOT NULL DEFAULT 'OpenStreetMap / Geofabrik',
 license TEXT NOT NULL DEFAULT 'ODbL-1.0' CHECK(license='ODbL-1.0'),
 snapshot TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS bih_osm_category ON bih_osm_directory(category,name);
CREATE TABLE IF NOT EXISTS bih_directory_visibility (
 osm_id TEXT PRIMARY KEY REFERENCES bih_osm_directory(osm_id),
 hidden INTEGER NOT NULL DEFAULT 0 CHECK(hidden IN (0,1)),
 updated_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS bih_directory_requests (
 id TEXT PRIMARY KEY,
 osm_id TEXT NOT NULL REFERENCES bih_osm_directory(osm_id),
 account_id TEXT NOT NULL REFERENCES preview_accounts(id),
 kind TEXT NOT NULL CHECK(kind IN ('claim','correction','removal')),
 note TEXT NOT NULL CHECK(length(note) BETWEEN 5 AND 600),
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','reviewed','rejected')),
 created_at INTEGER NOT NULL,
 reviewed_at INTEGER
);
CREATE UNIQUE INDEX IF NOT EXISTS bih_directory_pending ON bih_directory_requests(osm_id,account_id,kind) WHERE status='pending';
