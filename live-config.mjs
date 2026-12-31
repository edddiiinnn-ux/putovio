// Public beta wording and safeguards; preview build remains unchanged.
const pairs=[
 ['Razvojni pregled · svi oglasi i cijene su primjeri, a rezervacije su simulirane.','Javna beta · Besplatno povezivanje gostiju i domaćina. Plaćanje direktno domaćinu.'],
 ['Razvojni pregled · svi oglasi i cene su primeri, a rezervacije su simulirane.','Javna beta · Besplatno povezivanje gostiju i domaćina. Plaćanje direktno domaćinu.'],
 ['Razvojni predogled · oglasi in cene so primeri, rezervacije pa simulirane.','Javna beta · Brezplačna povezava gostov in gostiteljev. Plačilo neposredno gostitelju.'],
 ['Развоен преглед · огласите и цените се примери, а резервациите се симулирани.','Јавна бета · Бесплатно поврзување гости и домаќини. Директно плаќање.'],
 ['Razvojni pregled · izmišljeni nadimak i jedinstvena testna lozinka. Ne unosi stvarne lične podatke.','Izaberi nadimak i jedinstvenu, sigurnu lozinku. Ne dijeli osjetljive podatke.'],
 ['Razvojni pregled: koristi samo izmišljene testne podatke.','Javna beta: ne unosi osjetljive podatke.'],
 ['Rezultati testnih boravaka; nisu potvrđene stvarne recenzije.','Ocjene korisnika nakon evidentiranih završenih boravaka.'],
 ['Ovo nije stvarna rezervacija niti obaveza plaćanja. Koristi samo izmišljene podatke i testnu šifru.','Putovio ne naplaćuje rezervacije. Uslove dogovaraš direktno s domaćinom.'],
 ['Samo učesnici ovog testnog zahtjeva imaju pristup razgovoru. Ne šalji stvarne lične podatke, kontakte ni podatke o plaćanju.','Samo učesnici zahtjeva imaju pristup razgovoru. Ne šalji osjetljive podatke ni podatke o kartici.'],
 ['Potvrđujem da su podaci testni i tačni.','Potvrđujem da su podaci tačni.'],
 ['Ime i prezime (testni podatak)','Ime i prezime'],
 ['Napiši izmišljenu testnu poruku…','Napiši poruku…'],
 ['Preview okruženje: nema online naplate.','Nema online naplate.'],
 ['Razvojni pregled','Javna beta'],['razvojnom pregledu','javnoj beta verziji'],['Putovio previewu','Putoviu'],
 ['Koristi izmišljene podatke.','Unesi samo potrebne podatke.'],['Koristi samo izmišljene podatke.','Unesi samo potrebne podatke.'],
 ['testnih recenzija','recenzija'],['testne recenzije','recenzije'],['testnih ocjena','ocjena'],['testnih boravaka','boravaka'],['testnog boravka','boravka'],
 ['testni račun','račun'],['testnom računu','računu'],['testnim računom','računom'],['testnog računa','računa'],['Testni račun','Račun'],
 ['testna lozinka','lozinka'],['Testna lozinka','Lozinka'],['testnu lozinku','lozinku'],
 ['testni nacrt','nacrt'],['testne zahtjeve','zahtjeve'],['Testni zahtjevi','Zahtjevi'],['testni zahtjev','zahtjev'],['testnog zahtjeva','zahtjeva'],
 ['testni kalendar','kalendar'],['testne poruke','poruke'],['testnih poruka','poruka'],['testnu poruku','poruku'],['testna prijava','prijava'],['Testna prijava','Prijava'],
 ['testnih fotografija','fotografija'],['Ilustrativna testna fotografija','Fotografija smještaja'],['testni iCal','iCal'],['demo oglas','oglas'],
 ['New test request','New request'],['No test reviews yet','No reviews yet'],['No test ratings yet','No ratings yet'],['Test requests','Requests'],
 ['Test stay results; not verified real reviews.','Ratings after recorded completed stays.'],
 ['Ergebnisse von Testaufenthalten; keine bestätigten echten Bewertungen.','Bewertungen nach erfassten abgeschlossenen Aufenthalten.'],
 ['Only participants in this test request can access the conversation. Do not send real personal, contact or payment data.','Only participants can access the conversation. Do not send sensitive or card data.'],
 ['I confirm the data are test data and correct.','I confirm the information is accurate.'],
 ['Ich bestätige, dass die Daten Testdaten und korrekt sind.','Ich bestätige, dass die Angaben korrekt sind.'],
 ['Development preview','Public beta'],['development preview','public beta'],['Entwicklungsvorschau','Öffentliche Beta'],
 ['all listings and prices are examples, and bookings are simulated.','Connect with hosts directly; no platform fees.'],
 ['all listings and prices are examples, bookings are simulated.','Connect with hosts directly; no platform fees.'],
 ['Testdaten','Angaben'],['Testbewertungen','Bewertungen'],['Testnachrichten','Nachrichten'],['Testanfragen','Anfragen'],['Testkonto','Konto'],
 ['putovio-preview','putovio-live'],['putovio-test.ics','putovio.ics']
];
export function publicCopy(s){for(const [a,b] of pairs)s=s.replaceAll(a,b);return s}
export function publicHome(s){s=publicCopy(s).replace('<meta name="robots" content="noindex,nofollow">','<meta name="robots" content="index,follow">').replace("...(x.publication_status==='approved'?[btn('Testna šifra',()=>testInvite(x))]:[]),","");return s.replace('</footer>','<p><a href="mailto:kontakt@putovio.com">kontakt@putovio.com</a> · <a href="mailto:podrska@putovio.com">podrska@putovio.com</a></p></footer>')}
export function publicWorker(s){s=publicCopy(s);s=s.replace("try {\n  if(m==='GET'||m==='HEAD'){","try {\n  if(u.hostname==='www.putovio.com')return Response.redirect('https://putovio.com'+u.pathname+u.search,301);\n  if(['/api/test-bookings/invite','/api/test-bookings/quote','/api/test-bookings/request'].includes(path))return fail('Ova opcija nije dostupna.',404);\n  if(m==='GET'||m==='HEAD'){");s=s.replace("User-agent: *\\nDisallow: /\\nSitemap: ","User-agent: *\\nAllow: /\\nDisallow: /admin\\nDisallow: /api/\\nDisallow: /reset-password\\nSitemap: ");s=s.replace("m==='HEAD'?null:HTML,{headers:{...HEADERS,'Content-Type'","m==='HEAD'?null:HTML,{headers:{...HEADERS,'X-Robots-Tag':'index, follow','Content-Type'");s=s.replace("m==='HEAD'?null:page,{headers:{...HEADERS,'Content-Type'","m==='HEAD'?null:page,{status:found?200:404,headers:{...HEADERS,'X-Robots-Tag':found?'index, follow':'noindex, nofollow','Content-Type'");s=s.replace("m==='HEAD'?null:LEGAL_HTML,{headers:{...HEADERS,'Content-Type'","m==='HEAD'?null:LEGAL_HTML,{headers:{...HEADERS,'X-Robots-Tag':'index, follow','Content-Type'");return s}
