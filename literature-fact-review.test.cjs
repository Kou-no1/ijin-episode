const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const html=fs.readFileSync(__dirname+'/index.html','utf8'),ev=fs.readFileSync(__dirname+'/evidence.js','utf8'),archive=require('./archive/fact-review-literature-20261211.json');
const ctx=vm.createContext({window:{}});
vm.runInContext(html.match(/var EPISODES = \[[\s\S]*?\n\];/)[0],ctx);vm.runInContext(ev,ctx);
const map=new Map(ctx.EPISODES.map(e=>[e.id,e])),evidence=ctx.window.IJIN_EVIDENCE;
test('eight reviewed literary episodes keep identity, legacy lineage and tags',()=>{
 assert.equal(map.size,317);assert.equal(archive.episodes.length,8);
 for(const {before,reason,sources} of archive.episodes){
  const e=map.get(before.id);assert(e);assert.equal(e.personId,before.personId);assert.equal(e.source,before.source);assert.equal(e.sourceId,before.sourceId);assert.equal(JSON.stringify(e.tags),JSON.stringify(before.tags));assert.notEqual(e.body,before.body);assert(reason);assert(sources.length>=2);
  assert(evidence[e.personId].reviewed.includes(e.id));assert.equal(evidence[e.personId].reviewedAt,'2026-12-11');
  for(const [plain,marked] of [[e.title,e.titleHtml],[e.body,e.bodyHtml]]){assert.equal(marked.replace(/<ruby>([^<>]+)<rt>[^<>]+<\/rt><\/ruby>/g,'$1'),plain);assert(!/[\u3400-\u9fff々〆〇]/.test(marked.replace(/<ruby>[^<>]+<rt>[^<>]+<\/rt><\/ruby>/g,'')));}
 }
});
test('specific misleading statements removed and source distinctions made explicit',()=>{
 assert(map.get('050-01').body.includes('数え年で90歳'));assert(!map.get('050-02').body.includes('88歳'));
 assert(map.get('051-01').body.includes('55枚'));assert(map.get('051-02').body.includes('1887年'));
 assert(map.get('053-02').body.includes('鎌倉時代'));assert(!map.get('053-01').title.includes('世界最古'));
 assert(!map.get('054-02').body.includes('恋のライバル'));assert(map.get('054-02').body.includes('直接に会ったと判断することはできません'));
});
