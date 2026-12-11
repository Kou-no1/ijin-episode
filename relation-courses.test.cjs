const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(__dirname+'/learning.js','utf8');
const catalog=require('./print-card-catalog.js');
const start=source.indexOf('const LINK_KINDS = '),end=source.indexOf('function setConnectionAnswer',start);
assert(start>=0&&end>start);
const ctx=vm.createContext({});
vm.runInContext(source.slice(start,end)+'\nthis.api={LINK_KINDS,LINK_ROWS,RELATION_COURSES,validConnections,relationCourseModels,relationCourseCards,relationCourseView};',ctx);
const {LINK_KINDS:kinds,LINK_ROWS:raw,RELATION_COURSES:courses,validConnections,relationCourseModels,relationCourseCards,relationCourseView}=ctx.api;
const people=new Map(catalog.map(p=>[p.id,p])),rows=validConnections(raw,kinds,people),empty=new Map();
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const portrait=()=>'<span></span>';
const models=(a=empty)=>relationCourseModels(courses,rows,people,a);
test('five routes cover all seventeen explicit records exactly once',()=>{
 const m=models();assert.equal(m.length,5);
 const ids=m.flatMap(c=>Array.from(c.edges));assert.equal(ids.length,17);assert.equal(new Set(ids).size,17);
 assert.deepEqual(Array.from(ids).sort(),Array.from(rows,r=>r.id).sort());
 assert(m.every(c=>c.ids.length>=3&&c.cases.length>=2&&c.correct===0&&!c.complete));
});
test('progress uses correct answers only, is shared with existing relationship quizzes',()=>{
 const first=models()[0],a=new Map([[first.cases[0].id,first.cases[0].correct],[first.cases[1].id,(first.cases[1].correct+1)%3]]);
 const p=models(a)[0];assert.equal(p.correct,1);assert.equal(p.next,p.cases[1].id);assert(!p.complete);
 for(const r of first.cases)a.set(r.id,r.correct);
 const done=models(a)[0];assert.equal(done.correct,3);assert.equal(done.next,'');assert(done.complete);
 const html=relationCourseCards(models(a),kinds,people,done.id,a,esc,portrait);assert(html.includes('全事例の問題を確認しました'));assert(!html.includes('次の未確認の事例へ'));
});
test('every course and case has direct button, print links and actual relation labels',()=>{
 const m=models(),overview=relationCourseCards(m,kinds,people,'',empty,esc,portrait);
 assert(overview.includes('全員が直接交流したことを示しません'));
 for(const c of m){
  assert(overview.includes('data-relation-course="'+c.id+'"'));
  const page=relationCourseCards(m,kinds,people,c.id,empty,esc,portrait);
  assert(page.includes(c.prompt));assert(page.includes(c.reflection));assert(page.includes('次の未確認の事例へ'));
  for(const r of c.cases){assert(page.includes('data-course-edge="'+r.id+'"'));assert(page.includes(kinds[r.kind].label));}
  for(const id of c.ids)assert(page.includes('network-worksheets.html?person='+id));
 }
});
test('actual edge detail has scoped back/next and does not imply linear historical connections',()=>{
 const m=models(),fake=(_rows,_k,_p,_group,id)=>'<button type="button" class="ijin-secondary" data-action="link-list">← 人物相関図に戻る</button><h3>'+id+'</h3>';
 for(const c of m)for(const [i,r] of c.cases.entries()){
  const html=relationCourseView(m,c.id,r.id,rows,kinds,people,empty,esc,portrait,fake);
  assert(html.includes('data-action="course-detail-back"'));assert(!html.includes('data-action="link-list"'));assert(html.includes('<h3>'+r.id+'</h3>'));
  if(i<c.cases.length-1)assert(html.includes('data-course-edge="'+c.edges[i+1]+'"'));
 }
 const invalid=relationCourseView(m,m[0].id,'records',rows,kinds,people,empty,esc,portrait,fake);
 assert(!invalid.includes('<h3>records</h3>'));assert(invalid.includes(m[0].prompt));
});
test('missing, duplicate and malformed routes are filtered safely',()=>{
 const c=courses[0];
 assert.equal(relationCourseModels([...courses,c,{...c,id:'missing',edges:['no','other']},{...c,id:'repeat',edges:['candle','candle']}],rows,people,empty).length,5);
 assert.equal(relationCourseModels(courses,[],people,empty).length,0);
});
test('state remains ephemeral; history comparison returns to themed course',()=>{
 new vm.Script(source);assert(source.includes("else if(view==='relation-courses')"));
 assert(source.includes("historyCompareOrigin==='relation-courses'?'relation-courses'"));
 assert(source.includes("view==='relation-courses'?'relation-courses':'links'"));
 assert(source.includes("activeRelationCourse='';historyGroup"));
 assert(!source.slice(source.indexOf('function clean(raw)'),source.indexOf('let state;')).includes('activeRelationCourse'));
});

test('medical route includes evidence-based comparison',()=>{
 const m=models().find(c=>c.id==='medicine-nature');assert.equal(m.cases.length,4);assert(m.ids.includes('001'));assert(m.cases.some(r=>r.id==='shiga-noguchi'&&r.kind==='theme'));
});

test('visual theme cards show only course members, actual answer progress and accessible text',()=>{
 const m=models(),medical=m.find(c=>c.id==='medicine-nature');
 const a=new Map([[medical.cases[0].id,medical.cases[0].correct],[medical.cases[1].id,(medical.cases[1].correct+1)%3]]);
 const overview=relationCourseCards(models(a),kinds,people,'',a,esc,portrait);
 assert.equal((overview.match(/class="ijin-course-card ijin-course-tile"/g)||[]).length,5);
 assert.equal((overview.match(/data-case-state="done"/g)||[]).length,1);
 assert.equal((overview.match(/data-case-state="pending"/g)||[]).length,16);
 for(const c of m){const card=overview.split('data-relation-course="'+c.id+'"')[1].split('</button>')[0];assert(card.includes(c.title));assert(card.includes(c.prompt));assert(card.includes('class="ijin-course-sign" aria-hidden="true"'));assert(!card.includes(c.description));const members=[...card.matchAll(/data-course-member="([^"]+)">([^<]*)<\/span>/g)];assert(members.length<=3&&members.length>0);for(const [,id,name] of members){assert(c.ids.includes(id));assert.equal(name,esc(people.get(id).name));}}
 for(const id of ['002','003','001'])assert(overview.includes('data-course-member="'+id+'"'));
 assert(source.includes('class="ijin-course-entry" data-action="relation-courses"'));
});
