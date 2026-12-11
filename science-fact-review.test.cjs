const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const archive=require('./archive/fact-review-science-20261211.json'),html=fs.readFileSync(__dirname+'/index.html','utf8'),ctx=vm.createContext({window:{}});
for(const n of ['PEOPLE','EPISODES'])vm.runInContext(html.match(new RegExp('var '+n+' = \\[[\\s\\S]*?\\n\\];'))[0],ctx);
vm.runInContext(fs.readFileSync(__dirname+'/evidence.js','utf8'),ctx);
const map=new Map(ctx.EPISODES.map(e=>[e.id,e])),evidence=ctx.window.IJIN_EVIDENCE;
test('four science stories keep IDs, origins, tags and full ruby',()=>{
 assert.equal(map.size,317);assert.equal(ctx.PEOPLE.length,232);assert.equal(archive.episodes.length,4);
 for(const {before,reason,sources} of archive.episodes){
  const e=map.get(before.id);assert(e);assert.equal(e.personId,before.personId);assert.equal(e.source,before.source);assert.equal(e.sourceId,before.sourceId);assert.equal(JSON.stringify(e.tags),JSON.stringify(before.tags));assert.notEqual(e.body,before.body);assert(reason);assert(sources.length>=2);assert(evidence[e.personId].reviewed.includes(e.id));assert(e.body.length>=250&&e.body.length<=420);
  for(const [plain,marked] of [[e.title,e.titleHtml],[e.body,e.bodyHtml]]){assert.equal(marked.replace(/<ruby>([^<>]+)<rt>[^<>]+<\\/rt><\\/ruby>/g,'$1'),plain);assert(!/[\\u3400-\\u9fff々〆〇]/.test(marked.replace(/<ruby>[^<>]+<rt>[^<>]+<\\/rt><\\/ruby>/g,'')));}
  for(const s of sources)assert(evidence[e.personId].sources.some(x=>x.url===s.url));
 }
});
test('research events are distinct and unsupported anecdotes removed',()=>{
 const k=map.get('002-01').body,lab=map.get('002-02').body,f=map.get('W07-01').body,m=map.get('W14-01').body;
 for(const x of ['1889年','翌年','抗毒素','共著論文'])assert(k.includes(x));
 for(const x of ['1892年','1914年','1917年','2024年7月3日'])assert(lab.includes(x));
 for(const x of ['1821年','1831年','1827年','モーター','発電機'])assert(f.includes(x));
 for(const x of ['1869年','マイヤー','モーズリー','原子番号'])assert(m.includes(x));
 assert(!f.includes('爵位'));assert(!m.includes('夢の中'));assert(!lab.includes('有力候補'));
 assert(evidence.W07.reviewed.includes('W07-02'));assert(evidence.W14.reviewed.includes('W14-02'));
});
