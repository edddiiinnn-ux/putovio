CREATE TABLE IF NOT EXISTS putovio_direct_contact (
 account_id TEXT PRIMARY KEY REFERENCES preview_accounts(id) ON DELETE CASCADE,
 email TEXT NOT NULL DEFAULT '',
 phone TEXT NOT NULL DEFAULT '',
 email_enabled INTEGER NOT NULL DEFAULT 0 CHECK(email_enabled IN (0,1)),
 call_enabled INTEGER NOT NULL DEFAULT 0 CHECK(call_enabled IN (0,1)),
 whatsapp INTEGER NOT NULL DEFAULT 0 CHECK(whatsapp IN (0,1)),
 viber INTEGER NOT NULL DEFAULT 0 CHECK(viber IN (0,1)),
 updated_at INTEGER NOT NULL,
 CHECK(length(email)<=254 AND length(phone)<=16),
 CHECK(email_enabled=0 OR length(email)>0),
 CHECK((call_enabled=0 AND whatsapp=0 AND viber=0) OR length(phone)>0)
);
