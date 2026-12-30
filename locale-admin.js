let adminLanguage='bs';try{adminLanguage=localStorage.getItem('pv-language')||'bs'}catch{}if(!['bs','en','de'].includes(adminLanguage))adminLanguage='bs';
const adminTexts=new WeakMap(),adminAttrs=new WeakMap();
function adminTranslate(){
 const place=document.querySelector('.top-actions')||document.querySelector('.login');
 if(place&&!document.querySelector('#adminLocale')){const field=document.createElement('select');field.id='adminLocale';field.setAttribute('aria-label','Jezik / Language / Sprache');field.style.cssText='padding:7px 10px;border:1px solid #bdccc2;border-radius:8px;background:white;color:#172d28';for(const l of ['bs','en','de'])field.add(new Option(l.toUpperCase(),l));field.value=adminLanguage;field.onchange=()=>{adminLanguage=field.value;try{localStorage.setItem('pv-language',adminLanguage)}catch{}adminTranslate()};place.append(field);}
 const pos=adminLanguage==='en'?0:1,local=s=>adminLanguage==='bs'?s:localizedCopy(s,pos)||s;
 for(const o of document.querySelectorAll('option:not([value])'))o.value=o.textContent;
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement?.closest('script,style,textarea,[data-no-translate]')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});let n;
 while(n=walker.nextNode()){const cur=n.nodeValue,old=adminTexts.get(n),src=old&&cur===old.last?old.src:cur,k=src.trim(),v=k?src.replace(k,local(k)):src;if(v!==cur)n.nodeValue=v;adminTexts.set(n,{src,last:v})}
 for(const e of document.querySelectorAll('[placeholder],[title],[aria-label]')){const old=adminAttrs.get(e)||{};for(const attr of ['placeholder','title','aria-label']){const cur=e.getAttribute(attr);if(cur===null)continue;const src=old[attr]&&cur===old[attr].last?old[attr].src:cur,v=local(src);if(v!==cur)e.setAttribute(attr,v);old[attr]={src,last:v}}adminAttrs.set(e,old)}
 document.documentElement.lang=adminLanguage;
}
for(const name of ['alert','confirm','prompt']){const original=window[name].bind(window);window[name]=(message,...args)=>original(adminLanguage==='bs'?message:localizedCopy(String(message),adminLanguage==='en'?0:1)||message,...args)}
let adminPending=false;new MutationObserver(()=>{if(adminPending)return;adminPending=true;queueMicrotask(()=>{adminPending=false;adminTranslate()})}).observe(document.body,{childList:true,subtree:true,characterData:true});adminTranslate();
