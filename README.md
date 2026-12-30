# PUTOVIO — razvojni prototip v0.1

Tvoj smještaj. Tvoja cijena. Tvoja zarada. Bez provizije.

**Odvojeno od Cvjećare Magnolija:** ovaj projekt ima vlastite izvore, Worker `putovio-preview` i D1 bazu `putovio-dev-db` u EU jurisdikciji. Ne koristi postojeće projekte, domene, tajne ni podatke cvjećare.

Preview: https://putovio-preview.edddiiinnn.workers.dev/

## Pokretanje
- `node build.mjs` regeneriše Worker iz index.html i worker-template.mjs.
- `node test.mjs` provjerava osnovne HTTP rute, zabranu POST-a i JS sintaksu.
- `wrangler.example.toml` je primjer konfiguracije (kopirati lokalno i unijeti vlastiti D1 ID) samo za razvojni Worker. Prije svake implementacije provjeriti ime i vezu baze.
- Migracija 0001_demo.sql stvara razvojnu tabelu i 8 izmišljenih oglasa. Nije namijenjena produkciji.

## Stanje
Oglasi iz D1 se čitaju putem /api/listings. Filteri, omiljeni, kalkulator i nacrt oglasa su funkcionalni. Nacrti i favoriti žive u lokalnom pregledniku. Upit je simuliran i ne šalje poruke; datumi nisu kontrolisani kalendarom. Fotografije su ilustrativne s Unsplash CDN-a, nisu provjerene fotografije konkretnih smještaja. Noindex je uključen ali nije zaštita pristupa. Nema stvarnih ličnih podataka ni plaćanja.

## Prioriteti prije pravog lansiranja
1. Privatni GitHub repo i automatizovani testovi/deploy samo na PUTOVIO dev resurse.
2. Registracija i prijava, provjera emaila, korisničke uloge, autorizacija i moderacija.
3. Pravi oglasi s vlasništvom, R2 fotografije, potvrđivanje oglasa, lokacija i sadržaji.
4. Kalendar, cijene po terminima, upit i prihvat rezervacije. Spriječiti preklapanje atomskom provjerom; statusi pending/accepted/declined/cancelled.
5. Privatna komunikacija, prijava prevara, verifikacija domaćina, pravila otkazivanja i recenzije nakon boravka.
6. SEO, mape, više jezika, mobilna pristupačnost i iCal sinkronizacija.
7. Odvojeni staging/production Worker i D1, backup/restore, monitoring i ograničenja troška. Prije javnog lansiranja pravna provjera naziva, privatnosti, odgovornosti i lokalnih pravila iznajmljivanja.

Plaćanje: gost i domaćin dogovaraju direktno; Putovio ne obrađuje novac i ne uzima proviziju. Prije lansiranja jasno prikazati ko naplaćuje, uvjete i eventualne lokalne troškove; sigurnosni i sporni proces posebno definisati.
