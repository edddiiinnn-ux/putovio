# Putovio v0.40 — početna baza

Datum: 31.12.2026. Ova baza objedinjuje sve prethodne nadogradnje. Nije produkcijsko lansiranje.

## Izvori i okruženje

- Kanonska grana: `main`.
- Referentna grana za povratak: `putovio-baseline-v0.40` (ne mijenjati); prethodna `putovio-baseline-v0.39` ostaje sačuvana.
- Prethodna integrisana grana: `putovio-integrated-preview-2026-12-30` (sačuvana historija).
- Izvor modernizovanog admin panela: PR #32, head `b852b745f92e1ed431ec31f1393225a957f9e701`. Generisani `worker.mjs` ima Git blob SHA `af340b37811aa7c2fd83b5d24a4d4b243ce08fac`.
- Cloudflare Worker: `putovio-preview`, [preview](https://putovio-preview.edddiiinnn.workers.dev/); [pravni tekst](https://putovio-preview.edddiiinnn.workers.dev/uslovi); [obnova lozinke](https://putovio-preview.edddiiinnn.workers.dev/reset-password).
- D1 binding `DB` za Putovio razvojnu bazu; EU R2 binding `MEDIA` (`putovio-media-preview`), privatni EU R2 `BACKUP` (`putovio-backup-preview`), Workers AI binding `AI`. Cron: svakih 15 minuta. Runtime: compatibility date 2026-12-01, `nodejs_compat`.
- Funkcionalni rollback prethodne aktivne Cloudflare verzije: broj 65, ID `887d2f7d-60da-4dee-ace9-5dc7374bb31f` (v0.39). Pri povratku na stariju verziju ne vraćati D1 automatski.

## Šta je objedinjeno

- Javni pretraživač, odredišta i automatski prijedlozi, filteri, karta, galerija, omiljeni i poređenje.
- Testni računi gosta i domaćina, kontakt, oporavak lozinke, privatni paneli, čarobnjak oglasa, moderacija, upiti i poruke, kalendar i iCal, cijene, popusti, opcije za djecu i dugoročni najam, direktan dogovor u više valuta i KM kao prikaz po defaultu.
- Recenzije, profil domaćina, vodiči, alternativni smještaji, obavijesti, praćenje cijena, QR, AI alati, PWA, osnovni SEO i pravni tekstovi. Integracije koje zavise od vanjskih provajdera ostaju jasno označene kao neaktivne.
- Putovio ne naplaćuje plaćanja niti proviziju. Preview i testni podaci nisu stvarne rezervacije.

## Baza podataka i zaštita

- Svih 24 SQL migracija nalazi se u `migrations/`, od `0001_demo.sql` do `0024_password_reset.sql`.
- Lokalna rekonstrukcija i Cloudflare preview imaju 60 odgovarajućih objekata sheme; `PRAGMA foreign_key_check` vraća nula grešaka. D1 Time Travel bookmark je dostupan; nije rađen restore. R2 backup ima lifecycle od 30 dana za media kopije.
- GitHub je javni repozitorij izvornog koda. Podaci korisnika, stvarne lozinke, e-mail tajne, D1 dumpovi, R2 sadržaj i Cloudflare/GitHub tokeni ne smiju se pohranjivati u GitHub. Baza i fotografije ostaju u Cloudflareu.
- Ne koristiti migracije koje sadrže demo podatke za javnu produkcijsku bazu bez prilagođavanja.

## Svaka buduća objava

1. Počni od ažuriranog `main`; ne mijenjaj referentnu granu. Provjeri stvarni aktivni Cloudflare version i commit.
2. Koristi Node.js 24. `node build.mjs && node test.mjs && node test-auth.mjs`; nakon builda provjeri da je `worker.mjs` u skladu s izvornim datotekama.
3. Nove migracije numerisati nakon 0024; testirati na svježoj lokalnoj bazi i utvrditi šta je već izvršeno na Putovio previewu. Ne ponavljati stare migracije. Prije promjena evidentirati D1 Time Travel recovery tačku. Nikad ne mijenjati postojeće Magnolija resurse.
4. Commit i testovi na GitHubu, zatim kontrolirana objava generiranog `worker.mjs` sa tačnim bindingima i commit SHA oznakom. Provjeriti `/api/health`, početnu stranicu, prijavu, upite i povezane funkcije. Zadržati raniju verziju za rollback.
5. GitHub Actions pokreće regresiju, ali **ne objavljuje automatski** i ne izvršava udaljene SQL migracije. To je namjerno: svaka objava mora biti provjerena i vezana isključivo za Putovio.

## Blokatori javnog lansiranja

- Stvarna isporuka e-maila (uključujući reset), Google OAuth i SMS traže vlastitu konfiguraciju.
- Identitet domaćina: stvarni provider nije povezan. Lokalni test i mock nisu dokaz stvarne identifikacije.
- Dovršiti UI prevode i provjeriti kvalitet regionalnih i pravnih prevoda.
- Unijeti stvarne podatke operatera, pravno provjeriti uslove i privatnost, odrediti retention i postupak zahtjeva korisnika.
- Izvršiti nezavisnu sigurnosnu provjeru, produkcijske testove i pregled stvarne domene prije javnog lansiranja.

Magnolija webshop je zaseban projekt; ova baza ga ne uključuje.

## Revizija 30 ranije otvorenih PR-ova (31.12.2026)

- 26 head commitova su dokazano preci početnog `main` commita (`c94d033f00299ea45e309a2d93d5c55a0c86de43`), bez neintegrisanih commitova.
- PR #29, #30 i #31: SQL isti po sadržaju, osim SQL komentara u #31; migracije su renumerisane na 0018 i 0019. Testovi potvrđuju registraciju domaćina, privatnost, obavezne godine djece, izračun cijena i valute. D1 schema potvrđuje polja. Nema ponovnog izvršavanja migracija.
- PR #32: novih šest commitova mijenja admin.html; svi su uključeni putem fast-forward historije. Admin panel dobija savremen dizajn, pristupačno sortiranje tabela i proširenu administrativnu pretragu. Generated Worker je ponovo izgrađen; lokalni testovi prolaze.
- CI: jedan workflow za `main` i PR-ove prema `main`, Node 24, concurrency po ref-u i ručno pokretanje po potrebi; stari duplikat nije u aktivnoj `main` grani. Ne pokreće udaljene migracije niti automatski deploy.
