# PUTOVIO — razvojni prototip v0.12

Tvoj smještaj. Tvoja cijena. Tvoja zarada. Bez provizije.

**Odvojeno od Cvjećare Magnolija:** ovaj projekt ima vlastite izvore, Worker `putovio-preview` i D1 bazu `putovio-dev-db` u EU jurisdikciji. Ne koristi postojeće projekte, domene, tajne ni podatke cvjećare.

Preview: https://putovio-preview.edddiiinnn.workers.dev/

## Pokretanje
- `node build.mjs` regeneriše Worker iz index.html i worker-template.mjs.
- `node test.mjs` provjerava osnovne HTTP rute i JS sintaksu.
- `node test-auth.mjs` provjerava registraciju, prijavu, sesije, uloge i izolaciju nacrta (Node 22+).
- `wrangler.example.toml` je primjer konfiguracije; kopirati ga u lokalni, ignorisani `wrangler.toml` i popuniti vlastiti D1 ID. Prije svake implementacije provjeriti ime i vezu baze.
- Migracija 0001_demo.sql stvara razvojnu tabelu i 8 izmišljenih oglasa. Nije namijenjena produkciji.

## Stanje
Oglasi iz D1 se čitaju putem /api/listings. Filteri, omiljeni, kalkulator i nacrt oglasa su funkcionalni. Favoriti i raniji anonimni nacrti žive u lokalnom pregledniku. Za nove privatne nacrte potreban je testni račun domaćina. Registrirani testni domaćini mogu spremiti privatne nacrte u D1, uređivati ih, pregledati iz perspektive gosta i ukloniti. Migracija 0003 dodaje uređenu listu do šest ilustrativnih fotografija iz fiksne testne galerije; prva je naslovna. Nema uploada stvarnih fotografija, novih plaćenih servisa niti javne objave. Migracija 0002 uvodi testne račune, sesije, ograničenje pokušaja prijave i privatne nacrte. Lozinke se obrađuju PBKDF2 sa solju, a sesije koriste HttpOnly/Secure/SameSite kolačiće. Ne koristiti stvarne ili ponovo korištene lozinke; nedostaju provjera emaila, oporavak računa i produkcijsko sigurnosno testiranje. Upit je simuliran i ne šalje poruke; datumi javnih demo oglasa nisu kontrolisani kalendarom. Fotografije su ilustrativne s Unsplash CDN-a, nisu provjerene fotografije konkretnih smještaja. Noindex je uključen ali nije zaštita pristupa. Nema stvarnih ličnih podataka ni plaćanja.

## Privatni kalendar (v0.4)
Migracija 0004 dodaje pojedinačna blokirana noćenja po nacrtu, izvoru i ključu izvora. Dostupnost je odsustvo bloka, a datum odlaska je isključiv. Domaćin može blokirati i osloboditi pojedinačni dan ili period od 1 do 366 noćenja; samo vlasnik nacrta pristupa kalendaru. Ručno oslobađanje briše isključivo ručne blokove, što priprema model za kasnije iCal izvore i rezervacije. U ovoj verziji nema stvarnih rezervacija ili javnih oglasa.

## Ručna iCal razmjena (v0.5)
U privatnom kalendaru domaćin može uvesti testnu .ics datoteku ili zalijepiti sadržaj i odabrati Airbnb ili Booking.com kao zaseban izvor. Uvoz podržava cjelodnevne VEVENT datume (DTSTART/DTEND, kraj isključiv), bez ponavljanja i složenih vremenskih zona. Ograničeno na 64 KB, 250 događaja, 1098 različitih noćenja. Ponovni uvoz atomskom D1 batch operacijom zamjenjuje samo isti izvor; prazan uvoz zahtijeva eksplicitnu potvrdu. Ne spremaju se imena gostiju, sažeci, opisi ili UID-ovi iz datoteke. Ručni blokovi i ostali izvori ostaju netaknuti. Autorizovani .ics izvoz sadrži ručne PUTOVIO blokove (i buduće vlastite rezervacije), ne uvezene termine, radi izbjegavanja povratnih petlji. Nema javnog pretplatničkog URL-a, preuzimanja vanjskih kalendarskih linkova, automatizovanog osvježavanja ni provjere na stvarnim Airbnb/Booking računima. Ne unositi stvarne iCal datoteke s ličnim podacima tokom razvoja. Nema dodatnih resursa/migracija; koristi postojeću preview_availability tabelu.
 
## Testni zahtjevi (v0.6)
Migracija 0005 dodaje privatne pozivnice i testne zahtjeve. Domaćin generiše nasumičnu šifru za jedan nacrt (sprema se samo hash; nova šifra poništava prethodnu). Testni gost unosi šifru, datume i broj gostiju; server provjerava kapacitet i dostupnost i izračunava cijenu u EUR uz 0% provizije. Gost potvrđuje izračunatu cijenu; server ponovo provjerava cijenu i termine prilikom slanja. Samo vlasnik vidi i prihvata ili odbija dolazne zahtjeve, a gost vidi svoje. Prihvat ponovo provjerava preklapanje sa svim blokovima, a SQLite trigger u istoj transakciji blokira sva noćenja; drugi prihvat preklapajućeg zahtjeva se odbija. Odlazak nije blokirano noćenje. Ručno oslobađanje i iCal uvoz ne brišu rezervacijske blokove. Testni zahtjevi nisu stvarne rezervacije, nema javne objave, plaćanja, obavijesti ni otkazivanja. Uvoz iCal-a nije trenutno osvježen i ne može garantovati sprečavanje preklapanja s vanjskim platformama. Koristiti isključivo izmišljene podatke.

## Privatne testne poruke (v0.7)
Migracija 0006 dodaje razgovor po testnom zahtjevu. Samo njegov gost i vlasnik nacrta mogu slati i čitati poruke; server provjerava uloge i vlasništvo pri svakom pristupu. Poruke su običan tekst do 1000 znakova, prikazuju se bez interpretacije HTML-a, trajno su spremljene u D1 i mogu se osvježiti ručno. Broj nepročitanih poruka se prikazuje u listi zahtjeva; potvrda čitanja obuhvata samo učitane poruke drugog učesnika. Ograničenje je 12 poruka u minuti po učesniku i razgovoru, do 200 poruka po razgovoru. Nema datoteka, push/email obavijesti, WebSocket-a ili novih servisa. Nema end-to-end enkripcije; koristiti isključivo izmišljeni testni sadržaj, bez ličnih i platnih podataka.
 
## Kontrolne ploče (v0.8)
Odvojeni paneli domaćina i gosta s pregledom broja testnih zahtjeva, prihvaćenih, onih na čekanju i nepročitanih poruka (izračun iz D1, samo za prijavljeni račun). Domaćin ima privatne nacrte s pretragom po nazivu/gradu, uređivanjem, kalendarom i testnom šifrom. Gost pristupa svojim testnim zahtjevima, porukama i lokalno sačuvanim demo smještajima. Prikaz do pet nedavnih zahtjeva, filteri statusa i nepročitanih poruka (do 100 najnovijih po filteru), bez novih baza, servisa ili javnih oglasa.
 
## Privatne testne recenzije (v0.9)
Migracija 0007 dodaje jednu recenziju po testnom zahtjevu. Samo njegov gost može ocijeniti 1–5 cijelih zvjezdica uz tekst od 1–1000 znakova, nakon prihvaćenog testnog boravka kojem je datum odlaska prošao (strogo prije trenutnog UTC datuma). Vlasnik vidi recenzije svog nacrta, prosječnu ocjenu i broj recenzija te može ostaviti jedan testni odgovor po recenziji. Gost vidi svoju recenziju, odgovor i agregiranu ocjenu povezanog nacrta. Nema recenzija na javnim demo oglasima, objave, administratorske moderacije niti stvarnih boravaka. Tekst se prikazuje kao običan tekst, ne HTML. Koristiti samo izmišljene podatke.

## Prioriteti prije pravog lansiranja
1. GitHub repo ostaje javan po odluci vlasnika, bez tajni i privatne konfiguracije. Automatizovati testove/deploy samo na PUTOVIO dev resurse.
2. Testna registracija, prijava, uloge i autorizacija su uvedene. Dodati provjeru emaila, oporavak računa, produkcijsko sigurnosno testiranje i moderaciju.
3. Pravi oglasi s vlasništvom, R2 fotografije, potvrđivanje oglasa, lokacija i sadržaji.
4. Kalendar, cijene po terminima, upit i prihvat rezervacije. Spriječiti preklapanje atomskom provjerom; statusi pending/accepted/declined/cancelled.
5. Privatna komunikacija, prijava prevara, verifikacija domaćina, pravila otkazivanja i recenzije nakon boravka.
6. SEO, mape, više jezika, mobilna pristupačnost i iCal sinkronizacija.
7. Odvojeni staging/production Worker i D1, backup/restore, monitoring i ograničenja troška. Prije javnog lansiranja pravna provjera naziva, privatnosti, odgovornosti i lokalnih pravila iznajmljivanja.

Plaćanje: gost i domaćin dogovaraju direktno; Putovio ne obrađuje novac i ne uzima proviziju. Prije lansiranja jasno prikazati ko naplaćuje, uvjete i eventualne lokalne troškove; sigurnosni i sporni proces posebno definisati.

## Administracija testnog okruženja (v0.10)
Migracija 0008 uvodi zasebnu administratorsku autorizaciju, suspenziju računa uz opoziv sesija, pauziranje nacrta, skrivanje recenzija iz prosjeka i pregled aktivnosti moderacije. Akcije su reverzibilne i ne brišu podatke. Administratori nemaju pristup privatnim porukama putem panela; nema zadane dodjele prava niti mogućnosti samostalne dodjele kroz aplikaciju. Dodjela postojećem testnom računu zahtijeva zasebnu autorizaciju. Samo razvojno okruženje; nije spremno za produkciju.


## Verifikacija testnih domaćina i prijave demo oglasa (v0.11)
Migracija 0009 uvodi samopotvrdu domaćina s administrativnim pregledom (pending/verified/rejected) i prijave demo oglasa po testnom gostu. Administrator može odobriti/odbiti verifikaciju ili pregledati/odbaciti prijavu, uz audit zapis. Testna oznaka verificiranog domaćina nije službena provjera identiteta niti sigurnosna garancija. Ne učitavati dokumente, brojeve identifikacije ili stvarne lične podatke. Prijave se odnose samo na 8 demonstracijskih oglasa; jedna prijava po računu i demo oglasu. Sve ostaje razvojno i bez stvarnih rezervacija, naplate ili provizije.


## Napredna pretraga i filteri (v0.12)
Demo kataloška pretraga podržava lokaciju (grad/država/naziv), državu, vrstu smještaja, minimalni broj gostiju, min/max cijenu i tačan sadržaj (Wi-Fi, parking, kuhinja, klima, bazen, kamin), uz sortiranje po cijeni ili kapacitetu. API koristi parametrizirane upite. Datum dolaska/odlaska ostaje informativan za demo oglase: stvarna raspoloživost nije spojena sa statičkim demo listingom, pa se ne prikazuje tvrdnja o slobodnom terminu. Nema novih tabela, rezervacija, naplate ni provizije.

### v0.29 — lakši početak za domaćine i goste

- `/?start=host` i `/?start=guest` otvaraju odgovarajući tok registracije. Testni host ide direktno na unos smještaja i nakon spremanja može ga odmah poslati administratoru na odobrenje.
- Gosti prenose datume i broj gostiju sa pretrage na detalje oglasa. Odobreni oglasi imaju provjeru dostupnosti i cijene bez računa; stvarni testni upit i dalje zahtijeva autentificirani račun gosta.
- Nakon prijave s detalja oglasa klijent ponovno provjerava cijenu i dostupnost; korisnik eksplicitno potvrđuje slanje. Potvrda upita prikazuje status i vodi do razgovora ili pregleda upita.
- Nema novih D1 migracija ili produkcijske registracije / plaćanja.

### v0.30 — Growth, sezonske cijene, prijava i SEO

- D1 migracija `0016_growth.sql`: sezonske cijene (do šest nepreklapajućih perioda, završni datum nije uključen), sedmični i mjesečni popust (0–50%, 7/30 noći, ne sabiraju se), provjereni identiteti, jednokratni pristupni linkovi i red za transakcijske e-mailove. Obračun se radi na serveru, cijena se ponovo provjerava pri slanju upita; mjesečni najam zadržava raniji obračun. Postojeći testni računi ostaju dostupni.
- Čarobnjak za izradu oglasa: osnovni podaci, cijena i opis, fotografije i pregled.
- Jezik BS/EN/DE na javnom sučelju i glavnim korisničkim tokovima; sadržaj oglasa koji unese domaćin ostaje na izvornom jeziku. Administracija i dio detaljnih statusa/poruka još su na bosanskom.
- SEO: postojeće pojedinačne meta oznake i strukturirani podaci, /sitemap.xml samo s aktivnim odobrenim oglasima, 404 za nepostojeći ili neodobreni oglas. Preview namjerno ostaje noindex; tek na produkcijskoj domeni uključiti indeksiranje, ažurirati robots.txt i canonical, te dodati Search Console.
- E-mail: konfigurirati verificiranu Putovio domenu u Cloudflare Email Sending, dodati binding `EMAIL` (send_email), `EMAIL_FROM` i `APP_ORIGIN` (HTTPS origin bez završne kose crte). Prijava putem jednokratnog e-mail linka; token se čuva hashiran i ističe za 15 minuta. Bez bindinga forma jasno kaže da nije aktivna. Ne koristiti osobni Gmail za slanje korisničkih obavijesti.
- Google: napraviti OAuth Web client u Google Cloud Console, dodati točan redirect URI `APP_ORIGIN/api/auth/google/callback`, konfigurirati `GOOGLE_CLIENT_ID`, tajni `GOOGLE_CLIENT_SECRET` kao Worker secret i `APP_ORIGIN`. OAuth state, jednokratna provjera, PKCE i Google-verified email. Nema lažne prijave bez konfiguracije.
- Obavijesti: red se puni automatski za nove upite, odgovore i poruke; podsjetnik na jedan neodgovoreni upit nakon 24 sata. Scheduled handler obrađuje do 30 dospjelih e-mailova po izvršenju, s najviše 5 pokušaja. Preview ima cron svakih 15 minuta. Potrebno je konfigurirati email binding prije stvarne isporuke. Isporuka je testirana s mock bindingom, ne na stvarne adrese.

### v0.33 — Tražim smještaj

- Izvor za preview: grana `putovio-integrated-preview-2026-12-30`. Prije izmjena i objave uvijek provjeriti aktualni head i aktivnu verziju Workera.
- D1 migracija `0020_stay_wants.sql` dodaje dvije tablice bez izmjena postojećih podataka.
- Gost kreira zahtjev (1–90 noći), obavezan uzrast djece, ukupan budžet EUR i željeni sadržaji. Domaćini vide anonimizirane zahtjeve i šalju jednu ponudu po zahtjevu za svoj aktivan odobren oglas; provjera kapaciteta i kalendara na serveru. Ponuda je informativna, ne rezervacija.
- Pregled: `/?want=1` (gost), `/?want=host` (domaćin).
- Regresija prije svake objave: `node build.mjs && node test.mjs && node test-auth.mjs`. CI provjerava testove i generirani Worker; ne objavljuje automatski.

### v0.34 — kontakti, porodice, iCal, PWA i sigurnosne kopije

- Migracija `0021_contact_calendar.sql` dodaje verifikaciju kontakata i iCal veze; postojeći podaci ostaju netaknuti. E-mail OTP zahtijeva postojeći `EMAIL`, `EMAIL_FROM`, `APP_ORIGIN`; SMS zahtijeva Twilio Verify secret `TWILIO_AUTH_TOKEN`, `TWILIO_ACCOUNT_SID`, `TWILIO_VERIFY_SERVICE_SID`. Bez konfiguracije dugmad su jasno neaktivna. Kontaktni e-mail nije automatski nova metoda prijave. Broj se dijeli s prijavljenim gostom samo nakon stvarne OTP provjere i odobrenja domaćina za WhatsApp/Viber.
- Dodatak po djetetu po noći, 0–5 / 6–12 / 13–17 godina, i porodični popust 0–50% na osnovnu cijenu nakon popusta za duži boravak. Dodatak nije dio popusta. Dugoročni najam je izuzet. Stare cijene se ne mijenjaju.
- Automatski iCal: samo službeni HTTPS Airbnb i Booking.com URL-ovi (bez preusmjeravanja), maksimalno 64 KB; 5 izvora po cron ciklusu, približno satno osvježavanje, neuspješan uvoz ne briše ranije termine. Podržani su cjelodnevni događaji. Izvoz tajnim, opozivim linkom ne uključuje uvezene termine ili podatke gostiju. Prekinuti link zadržava prethodne blokove; ručno osvježi izvor za njihovo uklanjanje.
- PWA: manifest, 192/512 ikone, servisni worker i offline stranica; nema keširanja prijavljenih stranica, API-ja ili podataka gostiju. Potreban internet za funkcionalnosti.
- Poređenje do 4 sačuvana javna smještaja; osnovne cijene i jedinice, bez lažne konverzije.
- Proširen BS/EN/DE rječnik za javne, administrativne i korisničke tokove. Tekst koji unesu korisnici ostaje izvoran, osim ručnih prevoda oglasa. Prevesti preostale dinamičke poruke ako se otkriju.
- D1 production Time Travel automatski štiti bazu (period prema planu). Privatni EU R2 `putovio-backup-preview` binding `BACKUP`: postepena sigurnosna kopija fotografija/profila svakih 15 min, 10 objekata po ciklusu, kopije se obnavljaju nakon 20 dana, R2 lifecycle uklanja kopije nakon 30 dana. Nema javne rute za backup. Kod je verzioniran na GitHubu i regresija ostaje obavezna prije objave.

### v0.35 — iskustvo gosta i domaćina

Migration `0022_experience.sql` is required before deploy. It adds four review dimensions, guides, notifications and private availability/price watches. The 365-day host reliability badge requires >=5 distinct reviewing guests, >=4.8 average, >=10 eligible inquiries and >=90% answered in 24 hours. Test data is explicitly labeled. Last-minute discount applies within 7 days of arrival; it does not stack with the duration discount. Price watches check hourly in bounded cron batches and deliver in-app alerts. AI is optional Workers AI binding `AI`, capped at 3 requests per host and 25 globally per day; output is editable and never automatically published. QR is generated locally using the included licensed vendor code. Payments remain direct to hosts, no commission.

### v0.36 — calendar, search and trust

Apply `0023_trust_tools.sql` before deployment. Daily price overrides are owner-only, win over seasonal prices, retain the existing availability and discount rules, are capped at 730 future dates, and do not unpublish an approved listing. Multi-amenity searches require all selected amenities. Admin risk scan evaluates up to 200 recent pending/approved listings when opened; signals are not fraud findings and never automatically suspend a listing. Identity request records only intent and date: official verification remains unavailable until an identity provider is configured. Test verifications are not identity proof. AI translation is initiated explicitly, preserves originals, requires consent for private test messages, uses the existing AI binding and shared daily cap, and never automatically publishes translations.

### v0.38 — regional preferences
Public display defaults to BAM (KM), using the CBBH fixed rate EUR 1 = BAM 1.95583. Other currencies use dated reference rates from Frankfurter with a sourced 30 December 2026 fallback snapshot (CBBH, ECB, Bank of Albania/NBRM). These inputs never change canonical EUR prices, host-defined payment rates, or booking quotes. Guest search prices and filters use the display preference. BS/HR/SR/ME/SL/MK/SQ/EN/DE are available; regional translations cover primary guest and host interface labels, and untranslated strings fall back to BS. Legal text remains BS/EN/DE with a disclosed fallback for other languages. Regional listing and message translation uses the existing optional AI service.

### v0.41 — zaseban otvoreni imenik smještaja BiH
Migracija 0025 dodaje izoliranu ODbL bazu, zahtjeve za vlasništvo/ispravku/uklanjanje i reverzibilnu vidljivost. Imenik /imenik-bih nije dio aktivnih oglasa niti rezervacijskog toka. [Izvor, postupak uvoza i licenca](scripts/BiH-DIRECTORY.md).

### v0.45–0.46 — Ponude, poslovni centar i javna beta

- Migracije 0027 i 0028 dodaju verzionirane ponude uz pristanak gosta, vanjske rezervacije, pravila popusta, listu čekanja, ocjene gostiju, sporove i TOTP s jednokratnim rezervnim kodovima.
- Poslovni centar: izvoz procijenjenih prihoda i popunjenosti u XLSX/PDF, vanjske rezervacije, popusti za prazne termine i stalne goste, promotivne PNG grafike. Popusti se ne sabiraju; server računa cijenu. I dalje nema naplate kroz Putovio.
- `node build.mjs` izrađuje `worker.mjs` (preview, noindex) i `worker-live.mjs` (javna beta, indeksiranje javnih stranica). `node test.mjs && node test-auth.mjs` provjerava regresije. Produkcija koristi odvojenu D1 i odvojena R2 spremišta u EU. Ne kopirati testne oglase, rezervacije, recenzije ni privatne podatke drugih testnih računa. 
- Javni domen: putovio.com, www preusmjerava na glavni domen, zakazani poslovi jednom na sat. Cloudflare Email Routing prosljeđuje kontakt/podrska/info/privacy. Slanje transakcijskih poruka, obnova lozinke e-mailom, Google OAuth i SMS nisu aktivirani bez njihovih pružalaca. Owner treba dovršiti identitet operatora, politiku privatnosti i pravni pregled. 

### v0.47 — direktan kontakt i Cloudflare Free email

- `0029_mail_delivery.sql` uključuje samo verificirane identitete ili verificirane kontakte u red e-pošte i dodaje obavijest o povlačenju zahtjeva.
- `0030_direct_contact.sql` dodaje opcionalnu privatnu konfiguraciju telefona, WhatsAppa, Vibera i e-maila. Kontakt ide samo prijavljenom gostu za aktivan odobren oglas i samo uz izbor domaćina. Neprovjeren kontakt je označen kao takav; opt-out odmah prekida prikaz.
- Putovio koristi Cloudflare Free: `EMAIL_MODE=verified_only`, `EMAIL_ALLOWED_RECIPIENTS` se postavlja u tajnom Worker bindingu, uz `EMAIL_FROM` i `APP_ORIGIN`. Native `EMAIL` send_email binding ima i provider-side allowlist. Nije omogućeno slanje proizvoljnim primaocima; tajne i adrese se ne čuvaju u GitHubu. E-mail prijava za druge korisnike nije dostupna; korisničko ime/lozinka i interni upiti/poruke ostaju dostupni.

### v0.49 — Founders 200 / Stars
- D1 migration `0032_founders_stars.sql`: campaign, permanent member slots, promotion history.
- First approved, active listing for an eligible host with supplied unique contact details awards 1,000 non-monetary Stars atomically; no purchase, transfer or payout. The award is limited to 200 lifetime slots. Duplicate detection uses hashed normalized contact keys (phone suffix), not independent identity verification. Admin moderation remains required.
- Stars expire after 365 days. 3/7/14/30 days cost 100/250/500/1,000 points. One active promotion per host, no refunds, starts immediately. Server checks balance, ownership, visibility, eligibility and idempotency. Expired promotions automatically cease to be featured; revoked awards retain their slot and stop promotion.
- The default recommended view rotates eligible featured listings hourly; explicit sorting and all search filters remain respected. The Founding Host badge persists after spending or point expiry, unless revoked for abuse.
- Admin Founders 200 offers pause/resume, bounded manual grant, revocation with reason and audit, and statistics. No scheduled job or paid service required.
