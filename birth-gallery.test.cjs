const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');
const api=require('./birth-gallery.js'),html=fs.readFileSync(__dirname+'/index.html','utf8');
const people=new Function(html.match(/var PEOPLE = \[[\s\S]*?\n\];/)[0]+';return PEOPLE;')();
test('dates are parsed conservatively including BCE, open-ended, malformed and joint entries',()=>{
 assert.deepEqual(api.parseYears('紀元前69〜紀元前30年'),{kind:'exact',birth:-69,death:-30,text:'紀元前69〜紀元前30年'});
 assert.equal(api.parseYears('1973年〜').birth,1973);assert.equal(api.parseYears('1973年〜').death,null);
 for(const x of ['生没年不詳（平安時代中期）','1867〜1912年・1871〜1948年','1333〜1384年 / 1363〜1443年','1700年代','1818〜1745年','0〜100年','紀元前30〜紀元前69年'])assert.equal(api.parseYears(x).kind,'unknown',x);
});
test('all 232 catalog entries appear exactly once and all period buckets are chronological',()=>{
 const groups=api.groups(people),all=groups.flatMap(g=>g.people);assert.equal(all.length,232);assert.equal(new Set(all.map(p=>p.id)).size,232);
 for(const g of groups){for(const p of g.people)assert.equal(api.eraFor(p.years),g.id);if(g.id!=='unknown')for(let i=1;i<g.people.length;i++)assert(api.parseYears(g.people[i-1].years).birth<=api.parseYears(g.people[i].years).birth);}
});
test('region partition preserves every item; comparable birth years never imply an encounter',()=>{
 const j=people.filter(p=>p.country==='日本'),f=people.filter(p=>p.country!=='日本');assert.equal(api.groups(j).flatMap(g=>g.people).length+api.groups(f).flatMap(g=>g.people).length,232);
 for(const p of people){const related=api.sameBirthPeriod(p,people);assert(related.length<=4);assert(related.every(x=>x.id!==p.id&&api.eraFor(x.years)===api.eraFor(p.years)));if(api.eraFor(p.years)==='unknown')assert.equal(related.length,0);}
});
test('learning gallery keeps card variants explicit when mapping saved IDs',()=>{const js=fs.readFileSync(__dirname+'/learning.js','utf8');assert(!js.includes('.map(personButton)'));assert(js.includes("renderPersonPortrait(p,136,true,'card')"));assert(html.includes('birth-gallery.js'));});
