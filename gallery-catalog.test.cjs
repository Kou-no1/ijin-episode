const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const src=fs.readFileSync(__dirname+'/learning.js','utf8'),html=fs.readFileSync(__dirname+'/index.html','utf8');
const ctx=vm.createContext({window:{}});
for(const name of ['PEOPLE','EPISODES'])vm.runInContext(html.match(new RegExp('var '+name+' = \\[[\\s\\S]*?\\n\\];'))[0],ctx);
vm.runInContext(fs.readFileSync(__dirname+'/evidence.js','utf8'),ctx);
vm.runInContext(src.slice(src.indexOf('function galleryModel('),src.indexOf('function galleryPortrait('))+';this.api={galleryModel,galleryFilter,galleryCounts,galleryCardHtml};',ctx);
const {galleryModel,galleryFilter,galleryCounts,galleryCardHtml}=ctx.api,people=ctx.PEOPLE,ep=new Map(people.map(p=>[p.id,ctx.EPISODES.filter(e=>e.personId===p.id)])),ev=ctx.window.IJIN_EVIDENCE;
const sceneData=JSON.parse(src.slice(src.indexOf('const SCENE_TOPICS = ')+21,src.indexOf(';\nfunction sceneCatalog')));
const model=galleryModel(people,ep,['032-01'],['032'],ev,sceneData);
test('catalog metadata derives only from actual episodes and selected read/saved state',()=>{
 assert.equal(model.length,232);assert.equal(model.reduce((n,x)=>n+x.total,0),317);assert.equal(model.reduce((n,x)=>n+x.reviewed,0),ctx.EPISODES.filter(e=>ev[e.personId]?.reviewed?.includes(e.id)).length);assert(model.reduce((n,x)=>n+x.reviewed,0)>=59,'preserve the seven added review records');
 assert.equal(model.reduce((n,x)=>n+x.scenes,0),11);assert.equal(galleryCounts(model).all,232);
 assert.equal(galleryCounts(model).saved,1);assert.equal(galleryCounts(model).read,1);
 assert.equal(galleryFilter(model,'scene').every(r=>r.scenes>0),true);
 assert.equal(galleryFilter(model,'reviewed').every(r=>r.reviewed>0),true);
 assert.equal(galleryFilter(model.filter(r=>r.person.country!=='日本'),'saved').length,0);
});
test('large card and compact card show real person, counts, and supplied illustration label',()=>{
 const r=model.find(x=>x.person.id==='032'),esc=x=>String(x??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;');
 for(const [mode,expected] of [['portrait',136],['compact',64]]){
  const h=galleryCardHtml(r,mode,esc,(_p,size)=>{assert.equal(size,expected);return {html:'<span>preview</span>',label:'想像図'};});
  for(const v of ['data-id="032"','3話','資料照合 3話','観察 1件','想像図','読んだ 1話'])assert(h.includes(v),v);
 }
 assert(!galleryCardHtml(model.find(x=>x.person.id==='004'),'portrait',esc,()=>({html:'',label:'肖像画準備中'})).includes('観察 '));
});
test('catalog UI is page-only and source filters are combined',()=>{
 new vm.Script(src);
 assert(src.includes('galleryModel(base,epByPerson,state.read,state.saved'));
 assert(src.includes('randomBtn.disabled=visible.length===0'));
 assert(!src.slice(src.indexOf('function galleryModel('),src.indexOf('searchInput.placeholder=',src.indexOf('function galleryModel('))).includes('persist()'));
});
