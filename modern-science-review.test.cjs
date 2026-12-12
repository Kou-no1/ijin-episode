const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const archive=require('./archive/fact-review-modern-science-20261211.json'),html=fs.readFileSync(__dirname+'/index.html','utf8'),ctx=vm.createContext({window:{}});
for(const n of ['PEOPLE','EPISODES'])vm.runInContext(html.match(new RegExp('var '+n+' = \\[[\\s\\S]*?\\n\\];'))[0],ctx);
vm.runInContext(fs.readFileSync(__dirname+'/evidence.js','utf8'),ctx);
const map=new Map(ctx.EPISODES.map(e=>[e.id,e])),evidence=ctx.window.IJIN_EVIDENCE,cards=require('./print-card-catalog.js');
test('three science stories retain IDs, origins, tags and full ruby',()=>{
 assert.equal(map.size,317);assert.equal(ctx.PEOPLE.length,232);assert.equal(archive.episodes.length,3);
 for(const {before,reason,sources} of archive.episodes){
  const e=map.get(before.id);assert(e);assert.equal(e.personId,before.personId);assert.equal(e.source,before.source);assert.equal(e.sourceId,before.sourceId);assert.equal(JSON.stringify(e.tags),JSON.stringify(before.tags));assert.notEqual(e.body,before.body);assert(reason);assert(sources.length>=2);assert(evidence[e.personId].reviewed.includes(e.id));assert(e.body.length>=250&&e.body.length<=420);
  for(const [plain,marked] of [[e.title,e.titleHtml],[e.body,e.bodyHtml]]){assert.equal(marked.replace(/<ruby>([^<>]+)<rt>[^<>]+<\/rt><\/ruby>/g,'$1'),plain);assert(!/[\u3400-\u9fff々〆〇]/.test(marked.replace(/<ruby>[^<>]+<rt>[^<>]+<\/rt><\/ruby>/g,'')));}
  for(const s of sources)assert(evidence[e.personId].sources.some(x=>x.url===s.url));
 }
});
test('corrected birth and death years match printed cards',()=>{
 for(const r of archive.people){assert.equal(ctx.PEOPLE.find(p=>p.id===r.id).years,r.afterYears);assert.equal(cards.find(p=>p.id===r.id).years,r.afterYears);}
 assert.equal(cards.find(p=>p.id==='N10').years,'1929〜2021年');assert.equal(cards.find(p=>p.id==='N16').years,'1948〜');
});
test('chronology and collaborative research are explicit',()=>{
 for(const [id,words] of [['N07-01',['2006年','2007年','ガードン','安全性']],['N10-01',['1989年','2014年','2021年','天野浩']],['N16-01',['1985年','1991年','2019年','グッドイナフ']]]) {
  for(const word of words)assert(map.get(id).body.includes(word),id+word);
  assert(evidence[map.get(id).personId].reviewed.includes(id.replace(/-01$/,'-02')));
 }
});
