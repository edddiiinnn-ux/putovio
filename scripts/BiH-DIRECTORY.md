# BiH ODbL directory (v0.41 preview)

Source: [Geofabrik Bosnia and Herzegovina extract](https://download.geofabrik.de/europe/bosnia-herzegovina/) (PBF downloaded 2026-12-31 Sarajevo, data file last modified 2026-12-30 UTC). © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). The published database is available free as JSON at /api/bih-directory/export. Imported data live separately from user listings. Never import contacts, photos, reviews, prices, availability, contributor metadata, or personal identity documents. This is an unverified directory, not a live listing catalogue. A claim request does not grant ownership; verify outside the platform before the host creates or activates their own listing. Hide and restore are audited; keep suppression overlay separate when refreshing data. Locality may be approximate. No result or source is a guarantee of current operation.

## Reproduce import locally

Use GDAL with its OSM driver and Python 3; download the public country PBF from the above source into a scratch directory as bih.osm.pbf. Set CPL_TMPDIR to a writable scratch subdirectory. Copy osmconf-bih.ini and extract-bih-directory.py into that directory. Run:

```sh
TYPES="'hotel','motel','guest_house','hostel','apartment','chalet','camp_site','caravan_site','alpine_hut','wilderness_hut'"
ogr2ogr -f GeoJSON points.json bih.osm.pbf points -oo CONFIG_FILE=osmconf-bih.ini -where "name IS NOT NULL AND tourism IN ($TYPES)" -select 'osm_id,name,tourism,addr_city,addr_place,addr_country'
ogr2ogr -f GeoJSON polygons.json bih.osm.pbf multipolygons -oo CONFIG_FILE=osmconf-bih.ini -where "(name IS NOT NULL AND tourism IN ($TYPES)) OR (boundary='administrative' AND admin_level='2')" -select 'osm_id,osm_way_id,name,tourism,addr_city,addr_place,addr_country,admin_level,boundary'
ogr2ogr -f GeoJSON places.json bih.osm.pbf points -oo CONFIG_FILE=osmconf-bih.ini -where "name IS NOT NULL AND place IN ('city','town','village','hamlet')" -select 'name,place'
python extract-bih-directory.py
```

The extraction used OSM country relation 2528142 to validate locations, excluded names resembling direct contact data, and deduplicated same normalized names within 150 m; nearby settlements are approximate and may need correction. The 2026-12-30 snapshot yielded 1,663 unique records. Before refreshing, change the snapshot date in extraction metadata to the actual source snapshot, review the output and upsert by osm_id in batches with parameterized SQL against migration 0025. Do not overwrite requests, visibility, or original host listings. Raw PBF and import output are not committed; the public export provides the usable ODbL database, without hidden objects or user requests.

## Verification
`node build.mjs && node test.mjs && node test-auth.mjs`. Deployment is manual after applying migration 0025 to the preview DB. The export and directory are deliberately noindex in preview.
