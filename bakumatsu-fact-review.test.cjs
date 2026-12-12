const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const archive=require('./archive/fact-review-bakumatsu-20261211.json'),html=fs.readFileSync(__dirname+'/index.html','utf8'),ctx=vm.createContext({window:{}});
for(const n of ['PEOPLE','EPISODES'])vm.runInContext(html.match(new RegExp('var '+n+' = \\[[\\s\\S]*?\\n\\];'))[0],ctx);
vm.runInContext(fs.readFileSync(__dirname+'/evidence.js','utf8'),ctx);
const map=new Map(ctx.EPISODES.map(e=>[e.id,e])),evidence=ctx.window.IJIN_EVIDENCE;
test('four revised Bakumatsu episodes keep ids, provenance, tags and full ruby',()=>{
 assert.equal(map.size,317);assert.equal(ctx.PEOPLE.length,232);assert.equal(archive.episodes.length,4);
 for(const {before,reason,sources} of archive.episodes){
  const e=map.get(before.id);assert(e);assert.equal(e.personId,before.personId);assert.equal(e.source,before.source);assert.equal(e.sourceId,before.sourceId);assert.equal(JSON.stringify(e.tags),JSON.stringify(before.tags));assert.notEqual(e.body,before.body);assert(reason);assert(sources.length>=2);
  assert(evidence[e.personId].reviewed.includes(e.id));assert(e.body.length>=250&&e.body.length<=420);
  for(const [plain,marked] of [[e.title,e.titleHtml],[e.body,e.bodyHtml]]){assert.equal(marked.replace(/<ruby>([^<>]+)<rt>[^<>]+<\/rt><\/ruby>/g,'$1'),plain);assert(!/[\u3400-\u9fff々〆〇]/.test(marked.replace(/<ruby>[^<>]+<rt>[^<>]+<\/rt><\/ruby>/g,'')));}
 }
});
test('correct Kusaka birth year on catalog and research card',()=>{
 const p=ctx.PEOPLE.find(p=>p.id==='J69'),card=require('./print-card-catalog.js').find(p=>p.id==='J69');
 assert.equal(p.years,'1840〜1864年');assert.equal(card.years,p.years);assert.equal(archive.people[0].before.years,'1838〜1864年');
 assert(map.get('J69-01').body.includes('1840年'));assert(!map.get('J69-01').body.includes('自刃'));
});
test('creation and succession distinguished, factual scope and old source indexes preserved',()=>{
 const shoin=map.get('033-01').body;assert(shoin.includes('松陰ではなく'));assert(shoin.includes('1842年'));assert(shoin.includes('1856年'));assert(shoin.includes('1857年'));
 assert(map.get('033-02').body.includes('山県太華'));assert(map.get('033-02').body.includes('反論'));
 assert(map.get('N31-01').body.includes('講和の交渉'));assert(!map.get('N31-01').body.includes('辞世'));
 assert(evidence.N31.reviewed.includes('N31-02'));assert(evidence.J69.reviewed.includes('J69-02'));
 assert.equal(evidence.N31.sources[0].url,'https://crd.ndl.go.jp/reference/entry/index.php?id=1000001216&page=ref_view');
 assert.equal(evidence.J69.sources[0].url,'https://api.online.bunka.go.jp/heritages/detail/76122');
});
