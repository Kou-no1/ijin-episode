const test=require('node:test');const assert=require('node:assert/strict');const api=require('./scene-gallery.js');const plan=require('./assets/scenes/scene-pack-v01.json');const s=plan.entries[0],reg={[s.sceneId]:s};test('draft hidden by default; explicit preview only',()=>{assert.equal(api.resolve(reg,s.sceneId),null);assert.equal(api.resolve(reg,s.sceneId,true),s);});test('requires both approvals, fixed local asset paths and valid question',()=>{const a={...s,status:'approved',rightsStatus:'approved'};assert.equal(api.resolve({[s.sceneId]:a},s.sceneId),a);for(const bad of [{...a,rightsStatus:'pending_review'},{...a,main:{...a.main,path:'https://example.com/a.webp'}},{...a,question:{...a.question,correct:9}},{...a,points:[...a.points,a.points[0]]}])assert.equal(api.resolve({[s.sceneId]:bad},s.sceneId),null);});

const fs=require('node:fs'),path=require('node:path');
test('all fixed scene packs have valid draft metadata and no duplicate scene IDs',()=>{
 const dir=path.join(__dirname,'assets/scenes');
 const filenames=fs.readdirSync(dir).filter(x=>/^scene-pack-v\d{2,}\.json$/.test(x)).sort();
 const ids=new Set();
 for(const file of filenames){
  const p=JSON.parse(fs.readFileSync(path.join(dir,file),'utf8'));
  assert.equal(p.packageName,p.pack.replace('scene-pack-','ijin_scene_pack_')+'.zip');
  for(const e of p.entries){
   assert(!ids.has(e.sceneId));ids.add(e.sceneId);
   const reg={[e.sceneId]:e};
   assert.equal(api.resolve(reg,e.sceneId),null);
   assert.equal(api.resolve(reg,e.sceneId,true),e);
   for(const point of e.points){assert(api.pointBounds(e,point),e.sceneId+'/'+point.id);}
  }
 }
 assert.equal(ids.size,11);assert(ids.has('N27-02'));assert(ids.has('J23-02'));assert(ids.has('N31-02'));assert(ids.has('J69-02'));
});
test('all scene ZIP versions route through scene verifier and approval remains separate',()=>{
 const y=fs.readFileSync(path.join(__dirname,'.github/workflows/import-portrait-pack-v03.yml'),'utf8');
 assert(y.includes("- 'ijin_scene_pack_v*.zip'"));
 assert(y.includes("'ijin_portrait_pack_v*.zip' 'ijin_scene_pack_v*.zip'"));
 assert(y.includes('if [[ "$pack" == ijin_scene_pack_v*.zip ]]; then'));
 assert(y.includes('python scripts/import-scene-pack.py "$pack" --import'));
 assert(!y.includes('--approve'));
 assert(y.includes('refs/heads/rebuild/learning-metan-20261209'));
});

test('all four literature and history draft scenes have fixed plans without approval',()=>{
 const b=require('./assets/scenes/planned-literature-history-20261211.json');
 assert.equal(b.status,'all_generated_review_pending');assert.equal(b.entries.length,4);
 for(const e of b.entries){assert.equal(e.status,'generated_review_pending');assert.equal(e.repositoryAssetsPresent,false);const p=require('./'+e.fixedPlan);assert.equal(p.packageName,e.packageName);assert(p.entries.some(x=>x.sceneId===e.episodeId&&x.status==='review_pending'&&x.rightsStatus==='pending_review'));}
});

test('all eleven text alternatives use the corresponding worksheet without draft image paths',()=>{
 const rows=require('./scene-worksheet-data.js');
 assert.equal(rows.length,11);assert.equal(new Set(rows.map(r=>r.id)).size,11);
 for(const r of rows){
  assert.equal(api.resolveText(rows,r.id),r);
  assert.equal(r.clues.length,4);assert(!JSON.stringify(r).includes('assets/scenes/'));
  assert.equal(api.resolveText([r,r],r.id),null);
  assert.equal(api.resolveText([{...r,personId:'999'}],r.id),null);
  assert.equal(api.resolveText([{...r,clues:r.clues.slice(1)}],r.id),null);
  assert.equal(api.resolveText([{...r,question:{...r.question,correct:9}}],r.id),null);
  assert.equal(api.resolveText([{...r,limit:{...r.limit,supported:'false'}}],r.id),null);
  assert.equal(api.resolveText([{...r,sources:[{name:'bad',url:'javascript:alert(1)'}]}],r.id),null);
 }
 assert.equal(api.resolveText(rows,'999-99'),null);
 assert.equal(api.observationProgress(4,new Set([0,0,1,3,9])),3);
});
