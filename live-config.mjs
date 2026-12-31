// Public beta wording and safeguards; preview build remains unchanged.
const pairs=[
 ['U pregledu koristi samo izmišljene podatke.','Unesi tačne podatke potrebne za svoj račun.'],
 ['In the preview use fictional data only.','Enter accurate details required for your account.'],
 ['Verwende in der Vorschau nur fiktive Daten.','Gib die für dein Konto erforderlichen korrekten Angaben ein.'],
 ['Interaktivna mapa demo smještaja','Interaktivna mapa smještaja'],

 ['Razvojni pregled · svi oglasi i cijene su primjeri, a rezervacije su simulirane.','Javna beta · Besplatno povezivanje gostiju i domaćina. Plaćanje direktno domaćinu.'],
 ['Razvojni pregled · svi oglasi i cene su primeri, a rezervacije su simulirane.','Javna beta · Besplatno povezivanje gostiju i domaćina. Plaćanje direktno domaćinu.'],
 ['Razvojni predogled · oglasi in cene so primeri, rezervacije pa simulirane.','Javna beta · Brezplačna povezava gostov in gostiteljev. Plačilo neposredno gostitelju.'],
 ['Развоен преглед · огласите и цените се примери, а резервациите се симулирани.','Јавна бета · Бесплатно поврзување гости и домаќини. Директно плаќање.'],
 ['Razvojni pregled · izmišljeno korisničko ime i jedinstvena testna lozinka. Ne unosi stvarne lične podatke.','Izaberi korisničko ime i jedinstvenu, sigurnu lozinku. Ne dijeli osjetljive podatke.'],
 ['Razvojni pregled: koristi samo izmišljene testne podatke.','Ne dijeli osjetljive podatke.'],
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
 ['Primjeri smještaja iz cijele regije.','Pronađi odobrene oglase domaćina iz regije.'],
 ['Example stays across the region.','Browse approved host listings across the region.'],
 ['Beispielunterkünfte aus der ganzen Region.','Entdecke freigegebene Inserate aus der Region.'],
 ['Datumi su informativni za demo oglase; stvarna dostupnost nije povezana.','Dostupnost se provjerava prema kalendaru domaćina; konačni termin potvrđuje domaćin.'],
 ['Dates are informational for demo listings; live availability is not connected.','Availability is checked against the host calendar; the host confirms the dates.'],
 ['Development preview · listings and prices are examples; bookings are simulated.','Public beta · Connect directly with hosts, without commission.'],
 ['Development preview: use fictional test data only.','Do not share sensitive information.'],
 ['Development preview · fictional username and unique test password. Do not enter real personal data.','Choose a username and a unique secure password. Do not share sensitive data.'],
 ['Prijava oglasa dostupna testnom računu gosta.','Prijava oglasa dostupna je gostu.'],
 ['putovio-preview','putovio-live'],['putovio-test.ics','putovio.ics']
];
export function publicCopy(s){for(const [a,b] of pairs)s=s.replaceAll(a,b);return s}
export function publicHome(s){s=publicCopy(s).replace('<meta name="robots" content="noindex,nofollow">','<meta name="robots" content="index,follow">').replace("...(x.publication_status==='approved'?[btn('Testna šifra',()=>testInvite(x))]:[]),","");s=s.replace("const invite=el('button','btn outline','Imam testnu šifru');invite.onclick=()=>guestRequest();tabs.append(fav,invite,","tabs.append(fav,");
 // Public listing reports route to the verified support alias rather than the demo-only database.
 s=s.replace(/if\(!x\.can_request&&!x\.id\.startsWith\('draft-'\)\)\{const report=.*?content\.append\(report,note\)\}/, "if(x.id){const report=el('a','btn outline','Prijavi oglas');report.href='mailto:podrska@putovio.com?subject='+encodeURIComponent('Prijava oglasa: '+x.title)+'&body='+encodeURIComponent(location.origin+'/smjestaj/'+x.id);content.append(report)}");
 s=s.replace(/if\(x\.id&&!x\.id\.startsWith\('draft-'\)\)\{const report=.*?left\.append\(report,reportNote\)\}/, "if(x.id){const report=el('a','btn outline','Prijavi oglas');report.href='mailto:podrska@putovio.com?subject='+encodeURIComponent('Prijava oglasa: '+x.title)+'&body='+encodeURIComponent(location.origin+'/smjestaj/'+x.id);left.append(report)}");
 return s.replace(/<a href="\/imenik-bih"[^>]*>[^<]*<\/a>/g,'').replace(/<div class="demo">[^<]*<\/div>/,'').replace('Razvojni prototip · ilustrativne fotografije · bez stvarnih transakcija','Bez provizije · direktan dogovor').replace('</footer>','<p><a href="mailto:podrska@putovio.com">Podrška</a></p></footer>')}
export function publicWorker(s){s=publicCopy(s).replace('demo:true','demo:false');s=s.replace("try {\n  if(m==='GET'||m==='HEAD'){","try {\n  if(u.hostname==='www.putovio.com')return Response.redirect('https://putovio.com'+u.pathname+u.search,301);\n  if(path==='/imenik-bih'||path.startsWith('/imenik-bih/')||path==='/api/bih-directory'||path.startsWith('/api/bih-directory/'))return fail('Nije pronađeno.',404);\n  if(['/api/test-bookings/invite','/api/test-bookings/quote','/api/test-bookings/request'].includes(path))return fail('Ova opcija nije dostupna.',404);\n  if(m==='GET'||m==='HEAD'){");s=s.replace("User-agent: *\\nDisallow: /\\nSitemap: ","User-agent: *\\nAllow: /\\nDisallow: /admin\\nDisallow: /api/\\nDisallow: /reset-password\\nSitemap: ");s=s.replace("m==='HEAD'?null:HTML,{headers:{...HEADERS,'Content-Type'","m==='HEAD'?null:HTML,{headers:{...HEADERS,'X-Robots-Tag':'index, follow','Content-Type'");s=s.replace("m==='HEAD'?null:page,{headers:{...HEADERS,'Content-Type'","m==='HEAD'?null:page,{status:found?200:404,headers:{...HEADERS,'X-Robots-Tag':found?'index, follow':'noindex, nofollow','Content-Type'");s=s.replace("m==='HEAD'?null:LEGAL_HTML,{headers:{...HEADERS,'Content-Type'","m==='HEAD'?null:LEGAL_HTML,{headers:{...HEADERS,'X-Robots-Tag':'index, follow','Content-Type'");return s}
