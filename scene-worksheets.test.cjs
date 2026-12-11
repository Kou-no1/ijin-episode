const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const rows=require('./scene-worksheet-data.js'),api=require('./scene-worksheets.js'),gallery=require('./scene-gallery.js');
const valid=api.validated(rows),base=path.join(__dirname,'assets/scenes');
const plans=fs.readdirSync(base).filter(x=>/^scene-pack-v\d{2,}\.json$/.test(x)).flatMap(x=>JSON.parse(fs.readFileSync(path.join(base,x),'utf8')).entries);
test('eleven worksheets correspond to existing scene plans and source records',()=>{
 assert.equal(valid.length,11);assert.equal(new Set(valid.map(r=>r.id)).size,11);
 for(const r of valid){const p=plans.find(x=>x.sceneId===r.id);assert(p);assert.deepEqual(r.clues.map(c=>c.id),p.points.map(c=>c.id));assert.deepEqual(r.question,p.question);assert.deepEqual(r.sources,p.references);assert(!JSON.stringify(r).includes('assets/scenes/'));}
});
for(const r of valid)test(r.id+' / both sheets and approval gating',()=>{
 const p=plans.find(x=>x.sceneId===r.id),pending={[r.id]:p},approved={[r.id]:{...p,status:'approved',rightsStatus:'approved'}};
 const student=api.render(r,'student',pending,gallery),answer=api.render(r,'answer',pending,gallery),both=api.render(r,'both',pending,gallery);
 assert.equal((both.match(/class="sheet (student|answer)"/g)||[]).length,2);assert(!student.includes('<img'));assert(student.includes('資料版'));assert(!student.includes('class="solution"'));assert(answer.includes('参考資料'));
 assert.equal((student.match(/class="clue"/g)||[]).length,4);
 const image=api.render(r,'student',approved,gallery);assert(image.includes('class="image-stage"'));assert.equal((image.match(/class="pin"/g)||[]).length,4);assert(image.includes(p.main.path));assert(!api.render(r,'student',approved,gallery,true).includes('<img'));
 assert(!api.render(r,'student',{[r.id]:{...approved[r.id],rightsStatus:'pending_review'}},gallery).includes('<img'));
 for(const mode of ['student','answer','both'])for(const mono of [false,true]){const s={scene:r.id,mode,mono,text:true};assert.deepEqual(api.selection(new URLSearchParams(api.query(s)),valid),s);}
});
test('malformed data and unsupported query fail safely',()=>{
 const r=valid[0];assert.equal(api.validated([...rows,r,{...r,id:'999-01',personId:'999',clues:[]}]).length,11);
 assert.equal(api.selection(new URLSearchParams('scene=__proto__&mode=constructor'),valid).mode,'both');
 assert.equal(api.render(null,'both',{},gallery),'');
});
test('both main navigation surfaces link to the new worksheets',()=>{
 assert(fs.readFileSync('teacher-hub.html','utf8').includes('href="scene-worksheets.html"'));
 assert(fs.readFileSync('learning.js','utf8').includes('scene-worksheets.html?scene='));
});
