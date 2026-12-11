const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const root=__dirname+'/',html=fs.readFileSync(root+'index.html','utf8'),js=fs.readFileSync(root+'learning.js','utf8'),brief=JSON.parse(fs.readFileSync(root+'assets/scenes/planned-literature-history-20261211.json','utf8'));
const read=name=>{const c=vm.createContext({});vm.runInContext(html.match(new RegExp('var '+name+' = \\[[\\s\\S]*?\\n\\];'))[0],c);return Array.from(c[name]);};
const people=read('PEOPLE'),eps=read('EPISODES'),byId=new Map(eps.map(e=>[e.id,e]));
const ctx=vm.createContext({window:{}});vm.runInContext(fs.readFileSync(root+'evidence.js','utf8'),ctx);
const evidence=ctx.window.IJIN_EVIDENCE,topics=JSON.parse(js.slice(js.indexOf('const SCENE_TOPICS = ')+21,js.indexOf(';\nfunction sceneCatalog')));
const ids=['N27-02','J23-02','N31-02','J69-02'];
test('232 people, 317 unique episodes, four new reviewed records',()=>{
 assert.equal(people.length,232);assert.equal(eps.length,317);assert.equal(byId.size,317);
 assert.equal(eps.slice(-4).map(e=>e.id).join(','),ids.join(','));
 for(const id of ids){const e=byId.get(id);assert(e);assert.equal(e.personId,id.split('-')[0]);assert.equal(e.tags.length,3);assert(e.body.length>=250&&e.body.length<=420);
  assert(evidence[e.personId].reviewed.includes(id));if(['N31','J69'].includes(e.personId))assert(!evidence[e.personId].reviewed.includes(e.personId+'-01'));assert.equal(evidence[e.personId].reviewedAt,'2026-12-11');
  for(const s of evidence[e.personId].sources)assert(s.url.startsWith('https://'));
 }
});
test('all new title and body ruby reproduce the original text',()=>{
 const ruby=/<ruby>([^<>]+)<rt>([^<>]+)<\/rt><\/ruby>/g;
 for(const id of ids){const e=byId.get(id);for(const [plain,marked] of [[e.title,e.titleHtml],[e.body,e.bodyHtml]]){
  assert.equal(marked.replace(ruby,'$1'),plain);assert(!/[\u3400-\u9fff々〆〇]/.test(marked.replace(ruby,'')));
 }}
});
test('scene gallery links to new stories without publishing planned illustrations',()=>{
 assert.equal(topics.length,11);assert.equal(brief.entries.length,4);
 for(const e of brief.entries){assert(['planned_not_generated','generated_review_pending'].includes(e.status));assert(byId.has(e.episodeId));assert(topics.some(t=>t.id===e.episodeId&&t.personId===e.personId));assert(!Object.hasOwn(e,'original'));assert(!Object.hasOwn(e,'sha256'));if(e.status==='generated_review_pending'){assert(e.fixedPlan);assert.equal(e.repositoryAssetsPresent,false);const plan=JSON.parse(fs.readFileSync(root+e.fixedPlan,'utf8'));assert(plan.entries.some(x=>x.sceneId===e.episodeId&&x.status==='review_pending'));}}
 const registry=vm.createContext({window:{}});vm.runInContext(fs.readFileSync(root+'assets/scenes/manifest.js','utf8'),registry);
 for(const id of ids)assert(!Object.hasOwn(registry.window.IJIN_SCENE_ASSETS||{},id));
 assert(js.includes("evidence.reviewedAt||'2026-12-09'"));
});
