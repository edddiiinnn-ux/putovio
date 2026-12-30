import { readFileSync, writeFileSync } from 'node:fs';
const read=name=>readFileSync(new URL('./'+name,import.meta.url),'utf8');
const html=read('index.html');
const locale=html.slice(html.indexOf('const UI_LANG='),html.indexOf("let language='bs'"));
if(!locale.includes('function localizedCopy'))throw Error('Missing locale dictionary');
const admin=read('admin.html')+'<script>'+locale+'\n'+read('locale-admin.js')+'</script>';
writeFileSync(new URL('./worker.mjs',import.meta.url),'const BIH_DIRECTORY_HTML='+JSON.stringify(read('bih-directory.html'))+';\nconst RESET_HTML='+JSON.stringify(read('reset.html'))+';\nconst PWA_MANIFEST='+JSON.stringify(read('manifest.webmanifest'))+';\nconst PWA_SW='+JSON.stringify(read('sw.js'))+';\nconst PWA_OFFLINE='+JSON.stringify(read('offline.html'))+';\nconst PWA_ICONS='+read('pwa-icons.json')+';\nconst LEGAL_HTML='+JSON.stringify(read('legal.html'))+';\nconst HTML='+JSON.stringify(html)+';\nconst ADMIN_HTML='+JSON.stringify(admin)+';\n'+read('qr-vendor.mjs')+'\n'+read('bih-directory.mjs')+'\n'+read('worker-template.mjs'));
