import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import worker from './worker.mjs';
const bound=[],queries=[];const env={DB:{prepare:sql=>{queries.push(sql);const stmt={bind:(...params)=>{bound.push({sql,params});return stmt},first:async()=>({id:'test-demo'}),all:async()=>({results:[{id:'test-demo',title:'demo',price:50,photos:'[]'}]})};return stmt}}};
const call=(path,method='GET')=>worker.fetch(new Request('https://test.example'+path,{method}),env);
let r=await call('/');assert.equal(r.status,200);assert.match(await r.text(),/Tvoj smještaj/);assert.match(r.headers.get('X-Robots-Tag'),/noindex/);
r=await call('/smjestaj/test-demo');assert.equal(r.status,200);assert.match(await r.text(),/renderListingPage/);bound.length=queries.length=0;r=await call('/media/listing/not-a-valid-key');assert.equal(r.status,404);r=await call('/api/listings');assert.equal(r.status,200);const publicJson=await r.json();assert.equal(publicJson.listings.length,1);assert.deepEqual(publicJson.listings[0].photos,[]);assert.match(queries.at(-1),/FROM preview_drafts d WHERE d.publication_status='approved' AND d.paused=0/);assert.match(queries.at(-1),/UNION ALL/);assert.match(queries.at(-1),/LEFT JOIN preview_accounts a ON a.id=p.owner_id AND a.role='host'/);assert.match(queries.at(-1),/host_public_name/);assert.match(queries.at(-1),/host_avatar_url/);assert.match(queries.at(-1),/WHERE 1=1/);
r=await call('/api/listings?location=Sarajevo&country=Bosna%20i%20Hercegovina&type=Apartman&guests=2&min_price=20&max_price=80&amenity=Wi-Fi');assert.equal(r.status,200);const searchJson=await r.json();assert.equal(searchJson.demo,true);assert.equal(searchJson.filters.location,'Sarajevo');assert.equal(searchJson.filters.country,'Bosna i Hercegovina');assert.equal(searchJson.filters.type,'Apartman');assert.equal(searchJson.filters.guests,2);assert.equal(searchJson.filters.min_price,20);assert.equal(searchJson.filters.max_price,80);assert.equal(searchJson.filters.amenity,'Wi-Fi');assert.equal(bound.length,1);assert.equal(bound[0].params.length,9);assert.ok(bound[0].sql.includes('guests>=?'));assert.ok(bound[0].sql.includes('preview_drafts'));assert.ok(bound[0].sql.includes('price>=?'));assert.ok(bound[0].sql.includes('instr'));r=await call('/api/listings?location=Kotor&amenity=Bazen&max_price=200');assert.equal(r.status,200);const poolSearch=await r.json();assert.equal(poolSearch.filters.location,'Kotor');assert.equal(poolSearch.filters.amenity,'Bazen');assert.equal(poolSearch.filters.guests,null);assert.equal(poolSearch.filters.min_price,null);assert.equal(poolSearch.filters.max_price,200);assert.equal(bound.length,2);assert.equal(bound[1].params.length,5);
r=await call('/api/health');assert.equal((await r.json()).project,'putovio-preview');
r=await call('/api/listings','POST');assert.equal(r.status,405);
r=await call('/missing');assert.equal(r.status,404);
const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');const workerSource=readFileSync(new URL('./worker.mjs',import.meta.url),'utf8');assert.match(workerSource,/path==='\/api\/bookings\/quote'/);assert.match(workerSource,/path==='\/api\/bookings\/request'/);assert.match(workerSource,/other\.status='accepted'/);assert.match(workerSource,/path==='\/api\/bookings\/cancel'/);assert.match(workerSource,/cancelled_at/);assert.match(queries[0],/AS can_request/);assert.match(html,/Provjeri dostupnost/);assert.match(html,/Pošalji upit domaćinu/);assert.match(html,/api\/bookings\/request/);assert.match(html,/Povuci zahtjev/);assert.match(html,/Povučen od gosta/);new Function(html.match(/<script>([\s\S]*?)<\/script>/)[1]);const admin=readFileSync(new URL('./admin.html',import.meta.url),'utf8');new Function(admin.match(/<script>([\s\S]*?)<\/script>/)[1]);assert.match(admin,/Dobro došli u <em>Putovio/);assert.match(admin,/quickSearch/);assert.match(html,/Minimalni najam/);assert.match(html,/Depozit/);assert.match(html,/Kućni red i pravila/);assert.match(html,/details\.pool/);console.log('5 HTTP tests + public/admin JS syntax + category details + guest booking/availability assertions passed');
r=await call('/');const home=await r.text();assert.match(home,/id="demandOpen"/);assert.match(home,/id="homeChildAges"/);assert.match(home,/\/uslovi/);assert.match(home,/stanovi-dugorocno/);
r=await call('/uslovi');const legal=await r.text();assert.match(legal,/nekomercijalan projekat/);assert.match(legal,/oglasnoj ploči zahtjeva/);
r=await call('/manifest.webmanifest');assert.equal(r.status,200);const mf=await r.json();assert.equal(mf.display,'standalone');assert.equal(mf.icons.length,2);
r=await call('/sw.js');assert.equal(r.status,200);assert.match(await r.text(),/e.request.mode!=='navigate'/);
r=await call('/icon-192.png');assert.equal(r.status,200);assert.equal(r.headers.get('Content-Type'),'image/png');
r=await call('/offline.html');assert.equal(r.status,200);assert.match(await r.text(),/You’re offline/);
const localeHtml=readFileSync(new URL('./index.html',import.meta.url),'utf8'),localeFn=new Function(localeHtml.slice(localeHtml.indexOf('const UI_LANG='),localeHtml.indexOf("let language='bs'"))+';return localizedCopy')();
assert.equal(localeFn('Bled, Slovenija',0),'Bled, Slovenia');assert.equal(localeFn('Lokacija',1),'Standort');assert.equal(localeFn('€ 120 / noć',0),'€ 120 / night');assert.match(localeFn('Kamin,Parking,Wi-Fi',1),/Kamin|Parkplatz/);
const destinationCode=html.slice(html.indexOf('// BEGIN DESTINATION SUGGESTIONS'),html.indexOf('// END DESTINATION SUGGESTIONS'));
const normCode=html.slice(html.indexOf('const norm='),html.indexOf('// BEGIN DESTINATION SUGGESTIONS'));
const searchDestinations=new Function(normCode+destinationCode+';return destinationSuggestions;')();
assert.equal(searchDestinations('sara')[0].city,'Sarajevo');
assert.equal(searchDestinations('zablj')[0].city,'Žabljak');
assert.equal(searchDestinations('belgrade')[0].city,'Beograd');
assert.equal(searchDestinations('monte')[0].city,'Crna Gora');
assert.equal(searchDestinations('igrane',[{city:'Igrane',country:'Hrvatska'}])[0].city,'Igrane');
assert.deepEqual(searchDestinations('zzzzzz'),[]);
assert.match(html,/aria-controls="destinationOptions"/);
console.log('Destination suggestions: prefix, aliases, diacritics, dynamic destinations and ARIA passed.');
const regionalFn=new Function(localeHtml.slice(localeHtml.indexOf('const UI_LANG='),localeHtml.indexOf("let language='bs'"))+';return uiCopy')();
assert.equal(regionalFn('Gdje putuješ?','sl'),'Kam potuješ?');
assert.equal(regionalFn('Gdje putuješ?','mk'),'Каде патуваш?');
assert.equal(regionalFn('Gdje putuješ?','sq'),'Ku po udhëton?');
assert.equal(regionalFn('Djeca','sr'),'Deca');
assert.match(html,/pv-display-currency','BAM'/);
const savedFetch=globalThis.fetch;globalThis.fetch=async()=>new Response(JSON.stringify([{base:'EUR',quote:'USD',rate:1.05,date:'2026-12-30'},{base:'EUR',quote:'BAM',rate:2,date:'2026-12-30'}]),{headers:{'Content-Type':'application/json'}});
try{r=await call('/api/fx');const fx=await r.json();assert.equal(fx.rates.BAM,1.95583);assert.equal(fx.rates.EUR,1);assert.equal(fx.rates.USD,1.05);assert.equal(fx.indicative,true)}finally{globalThis.fetch=savedFetch}
console.log('Regional languages, fixed BAM and indicative FX rates passed.');

const adminRes=await call('/admin');assert.equal(adminRes.status,200);const adminHtml=await adminRes.text();assert.match(adminHtml,/sortAnnouncement/);assert.match(adminHtml,/aria-sort/);assert.match(adminHtml,/\['identity','Identitet'\]/);assert.match(adminHtml,/\['risk','Rizik oglasa'\]/);assert.match(adminHtml,/Administratorska prijava/);assert.equal((await (await call('/api/health')).json()).version,'0.48-terms');console.log('v0.40: modern admin UI, table sorting, identity and risk tools and version passed.');
// New UI helper checks: per-account/mode session draft isolation and completion score.
const util42=html.slice(html.indexOf('function draftSessionKey(mode)'),html.indexOf('function copyProperty(x)'));
const draft42=new Function('const memory=new Map(); const sessionStorage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v),removeItem:k=>memory.delete(k)};let account={id:"host-a",role:"host"};'+util42+';return {readUnfinished,writeUnfinished,listingCompleteness,account:v=>{account=v}}')();
draft42.writeUnfinished('short',{data:{title:'Draft A'}});assert.equal(draft42.readUnfinished('short').data.title,'Draft A');assert.equal(draft42.readUnfinished('long'),null);draft42.account({id:'host-b',role:'host'});assert.equal(draft42.readUnfinished('short'),null);draft42.account({id:'host-a',role:'host'});draft42.writeUnfinished('short',null);assert.equal(draft42.readUnfinished('short'),null);
assert.equal(draft42.listingCompleteness({title:'A',city:'B',guests:2,price:20,description:'D',amenities:'Wi-Fi',photos:['x']}),100);
assert.match(html,/function guestMultiInquiry\(/);assert.match(html,/expectedTotal:x.quote.total/);assert.match(html,/checked\.filter\(x=>x.cb.checked\)/);assert.match(html,/function replyTemplates\(/);assert.match(html,/Provjeri termine ±3 dana/);assert.match(html,/optimizeListingPhoto\(/);
console.log('v0.42 UI helpers, scoped temporary draft, completion, bulk inquiry and flexible dates code passed.');
const tripTest=new Function(html.slice(html.indexOf('function tripKey('),html.indexOf('function tripPlanner('))+';return tripDates')();
assert.equal(tripTest('2028-02-29','2028-03-01'),true);assert.equal(tripTest('2027-02-29','2027-03-01'),false);assert.equal(tripTest('2027-03-01','2027-03-01'),false);

const live48=(await import('./worker-live.mjs')).default;
for(const path of ['/imenik-bih','/api/bih-directory','/api/bih-directory/request']){const rr=await live48.fetch(new Request('https://putovio.com'+path),{});assert.equal(rr.status,404);}
const liveHome48=await (await live48.fetch(new Request('https://putovio.com/'),{})).text();
assert.doesNotMatch(liveHome48,/<a href="\/imenik-bih"/);assert.match(liveHome48,/accept_terms/);
const liveLegal48=await (await live48.fetch(new Request('https://putovio.com/uslovi'),{})).text();
assert.match(liveLegal48,/2026-12-31.v1/);
console.log('v0.48: live directory routes disabled, navigation removed, terms visible.');
