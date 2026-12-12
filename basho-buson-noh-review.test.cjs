const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const archive=require('./archive/fact-review-basho-buson-noh-20261211.json'),html=fs.readFileSync(__dirname+'/index.html','utf8'),ctx=vm.createContext({window:{}});
for(const n of ['PEOPLE','EPISODES'])vm.runInContext(html.match(new RegExp('var '+n+' = \\[[\\s\\S]*?\\n\\];'))[0],ctx);
vm.runInContext(fs.readFileSync(__dirname+'/evidence.js','utf8'),ctx);
const map=new Map(ctx.EPISODES.map(e=>[e.id,e])),evidence=ctx.window.IJIN_EVIDENCE;
test('five existing stories revised, stable ids and legacy provenance',()=>{
 assert.equal(map.size,317);assert.equal(ctx.PEOPLE.length,232);assert.equal(archive.episodes.length,5);
 for(const {before,reason,sources} of archive.episodes){
  const e=map.get(before.id);assert(e);assert.equal(e.personId,before.personId);assert.equal(e.source,before.source);assert.equal(e.sourceId,before.sourceId);assert.equal(JSON.stringify(e.tags),JSON.stringify(before.tags));assert.notEqual(e.body,before.body);assert(reason);assert(sources.length>=2);
  assert(evidence[e.personId].reviewed.includes(e.id));assert(e.body.length>=250&&e.body.length<=420);
  for(const [plain,marked] of [[e.title,e.titleHtml],[e.body,e.bodyHtml]]){assert.equal(marked.replace(/<ruby>([^<>]+)<rt>[^<>]+<\/rt><\/ruby>/g,'$1'),plain);assert(!/[\u3400-\u9fff々〆〇]/.test(marked.replace(/<ruby>[^<>]+<rt>[^<>]+<\/rt><\/ruby>/g,'')));}
 }
});
test('date correction and card consistency; old calendar explicitly explained',()=>{
 const p=ctx.PEOPLE.find(p=>p.id==='N27'),card=require('./print-card-catalog.js').find(p=>p.id==='N27');
 assert.equal(p.years,'1716〜1784年');assert.equal(card.years,p.years);assert.equal(archive.people[0].before.years,'1716〜1783年');
 assert(map.get('N27-01').body.includes('天明3年12月25日'));assert(map.get('N27-01').body.includes('1783年と記す資料もあります'));
});
test('history, literary interpretation and later rebuilding are not conflated',()=>{
 assert(map.get('055-01').body.includes('曾良が残した旅の日記'));assert(map.get('055-02').body.includes('表記が異なる'));
 assert(map.get('J22-01').body.includes('1955年に再建'));assert(!map.get('J22-01').body.includes('1401年から'));
 assert(map.get('J23-01').body.includes('後の時代に手が加えられた'));
 for(const id of ['N27','J23']){assert(evidence[id].reviewed.includes(id+'-01'));assert(evidence[id].reviewed.includes(id+'-02'));}
 // Timeline sourceIndex values used by existing records remain stable.
 assert.equal(evidence.N27.sources[0].url,'https://knmdb.kyohaku.go.jp/980.html');
 assert.equal(evidence.J23.sources[1].url,'https://www2.ntj.jac.go.jp/dglib/contents/learn/edc9/zeami/auther/index.html');
});
