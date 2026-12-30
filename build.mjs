import { readFileSync, writeFileSync } from 'node:fs';
writeFileSync(new URL('./worker.mjs',import.meta.url),'const HTML='+JSON.stringify(readFileSync(new URL('./index.html',import.meta.url),'utf8'))+';\nconst ADMIN_HTML='+JSON.stringify(readFileSync(new URL('./admin.html',import.meta.url),'utf8'))+';\n'+readFileSync(new URL('./worker-template.mjs',import.meta.url),'utf8'));
