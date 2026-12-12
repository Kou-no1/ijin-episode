#!/usr/bin/env node
/* Rebuild/check only the public identity metadata used by the research cards. */
'use strict';
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const index=fs.readFileSync(path.join(root,'index.html'),'utf8');
const a=index.indexOf('var PEOPLE = ['),b=index.indexOf('\n];',a);
if(a<0||b<a)throw Error('PEOPLE array not found');
const people=vm.runInNewContext(index.slice(a,b+3)+'\nPEOPLE;',Object.create(null),{timeout:1000});
const fields=['id','name','reading','field','years','country'];
const rows=Array.from(people,p=>Object.fromEntries(fields.map(k=>[k,String(p[k]??'')])));
if(!rows.length||new Set(rows.map(p=>p.id)).size!==rows.length||rows.some(p=>!/^(?:\d{3}|[A-Z]\d{2})$/.test(p.id)||!p.name.trim()))throw Error('Invalid catalog IDs or names');
const content='/* Generated from index.html PEOPLE: identity metadata only, no unreviewed biography or quotations. */\n(function(root){\nconst people='+JSON.stringify(rows,null,2)+';\nif(typeof module===\'object\'&&module.exports)module.exports=people;else root.IJIN_CARD_CATALOG=people;\n})(typeof window===\'object\'?window:globalThis);\n';
const dest=path.join(root,'print-card-catalog.js');
if(process.argv.includes('--check')){if(fs.readFileSync(dest,'utf8')!==content)throw Error('Print card catalog is out of date');}
else fs.writeFileSync(dest,content,'utf8');
console.log('Print card catalog: '+rows.length+' figures');
