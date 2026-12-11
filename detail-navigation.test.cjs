const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(__dirname+'/learning.js','utf8'),start=source.indexOf('function detailExploreItems('),end=source.indexOf('function jumpDetailTarget(',start);
assert(start>=0&&end>start);
const ctx=vm.createContext({});vm.runInContext(source.slice(start,end)+';this.items=detailExploreItems;',ctx);
const keys=x=>Array.from(ctx.items(x),a=>a[0]);
test('detail menu shows only real destinations and preserves ordinary reading',()=>{
 assert.deepEqual(keys({total:1,note:true}),['read','note']);
 assert.deepEqual(keys({total:3,timeline:3,scene:1,source:true,network:1,mission:true,note:true}),['read','timeline','scene','source','network','mission','note']);
 assert.deepEqual(keys({total:2,related:true,note:true}),['read','related','note']);
});
test('detail discovery stays based on existing timeline, scene and section data',()=>{
 new vm.Script(source);
 assert(source.includes('currentHistoryRows().filter(r=>r.personId===person.id'));
 assert(source.includes('currentSceneRows().filter(r=>r.person.id===person.id'));
 assert(source.includes('SCENE_TOPICS.some(t=>t.id===r.id)'));
 assert(source.includes('targets.has(id)'));
 assert(source.includes('updateAlbumNotice();updateToc();updateDetailExplore();'));
 assert(!source.slice(start,source.indexOf('function bindMetanControls(',end)).includes('persist()'));
});
