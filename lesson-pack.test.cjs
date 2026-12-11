const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const api=require('./lesson-pack.js');
const read=f=>fs.readFileSync(path.join(__dirname,f),'utf8');
const ctx=vm.createContext({window:{}});
vm.runInContext(read('evidence.js'),ctx);
const evidence=ctx.window.IJIN_EVIDENCE;
const lessons=api.usableLessons(api.LESSONS,evidence);
const hub=read('teacher-hub.html');
const html=read('lesson-pack.html');
const modes=['teacher','student','answer'];
const countSheets=s=>(s.match(/class="sheet (?:teacher|student|answer)"/g)||[]).length;
test('eight reviewed themes with unique IDs and 45-minute plan',()=>{
 assert.equal(lessons.length,8);
 assert.equal(new Set(lessons.map(l=>l.id)).size,8);
 assert.equal(api.steps.reduce((s,x)=>s+x.min,0),45);
 for(const l of lessons){assert.equal(l.people.length,2);assert.notEqual(l.people[0].id,l.people[1].id);for(const p of l.people){assert(evidence[p.id].reviewed.includes(p.episodeId));assert(p.sources.length);assert(p.sources.every(s=>s.url.startsWith('https://')));}assert.equal(typeof l.claim.supported,'boolean');}
});
for(const l of lessons){
 test(l.id+' / four render modes and source links',()=>{
  assert.equal(countSheets(api.render(l,'all')),3);
  for(const mode of modes){const s=api.render(l,mode);assert.equal(countSheets(s),1);assert(s.includes('data-mode="'+mode+'"'));assert(s.includes('data-lesson="'+l.id+'"'));assert(!/\bundefined\b|\[object Object\]/.test(s));}
  const answer=api.render(l,'answer');assert(answer.includes('参考資料'));assert(answer.includes('rel="noopener noreferrer"'));assert(answer.includes('資料から判断しよう'));assert(api.render(l,'student').includes('根拠：'));
 });
 test(l.id+' / teacher hub links and URL round trip',()=>{
  assert(hub.includes('href="lesson-pack.html?lesson='+l.id+'"'));
  for(const mode of modes){assert(hub.includes('href="lesson-pack.html?lesson='+l.id+'&amp;mode='+mode+'"'));for(const mono of [false,true]){const state={lesson:l.id,mode,mono};assert.deepEqual(api.readSelection(new URLSearchParams(api.selectionQuery(state)),lessons),state);}}
 });
}
test('legacy links, invalid query parameters and no available lessons',()=>{
 const parse=s=>api.readSelection(new URLSearchParams(s),lessons);
 assert.deepEqual(parse('lesson=observation&mode=student&mono=1'),{lesson:'observe',mode:'student',mono:true});
 assert.equal(parse('lesson=research').lesson,'discover');
 for(const bad of ['x','__proto__','constructor','toString',''])assert.deepEqual(parse('lesson='+bad+'&mode='+bad+'&mono=true'),{lesson:lessons[0].id,mode:'all',mono:false});
 assert.deepEqual(api.readSelection(new URLSearchParams('lesson=records'),[]),{lesson:'',mode:'all',mono:false});
});
test('unreviewed story is excluded; missing evidence is not advertised as verified',()=>{
 const copy=JSON.parse(JSON.stringify(evidence));copy['032'].reviewed=[];
 assert(!api.usableLessons(api.LESSONS,copy).some(l=>l.people.some(p=>p.id==='032')));
 assert.equal(api.usableLessons(api.LESSONS,{}).length,0);
});
test('visual-source lesson uses concept diagram, not fabricated chronology',()=>{
 const l=lessons.find(x=>x.id==='visual-literacy');assert.equal(l.timeline.length,0);
 const s=api.render(l,'student');assert(s.includes('visual-compare'));assert(!s.includes('class="timeline"'));assert(s.includes('概念図'));assert(api.render(l,'teacher').includes('資料の手がかりを示す図'));
});
test('historical sensitive lesson includes guidance and context',()=>{
 const l=lessons.find(x=>x.id==='documents');assert(api.render(l,'teacher').includes('学習への配慮'));assert(api.render(l,'student').includes('historical-context'));assert(l.safeguard.includes('なりきる活動は求めない'));
});
test('all page and mode controls exist; print CSS hides shortcut controls',()=>{
 for(const id of ['topics','modes','mono','print','status','resources','sheets'])assert(html.includes('id="'+id+'"'));
 assert(hub.includes('@media print{.paper-modes{display:none!important}}'));assert.equal((hub.match(/class="paper-modes"/g)||[]).length,8);assert(html.includes('id="status" role="status" aria-live="polite"'));
});
