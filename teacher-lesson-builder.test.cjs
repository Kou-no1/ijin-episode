'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {toggle,plan,LIMIT}=require('./teacher-lesson-builder.js');
const allowed=new Set(['014-01','014-02','015-01','N33-01']);
test('toggle accepts only reviewed IDs, deduplicates and caps three',()=>{
 assert.equal(LIMIT,3);
 assert.deepEqual(toggle([],'999-99',allowed),[]);
 assert.deepEqual(toggle(['014-01'],'014-01',allowed),[]);
 assert.deepEqual(toggle(['014-01','014-01','bad'],'014-02',allowed),['014-01','014-02']);
 assert.deepEqual(toggle(['014-01','014-02','015-01'],'N33-01',allowed),['014-01','014-02','015-01']);
 assert.deepEqual(toggle(['014-01','014-02','015-01'],'014-02',allowed),['014-01','015-01']);
 assert.deepEqual(toggle(null,'N33-01',allowed),['N33-01']);
});
test('all nine time and selection combinations allocate exactly the chosen time',()=>{
 for(const d of [15,30,45])for(const n of [1,2,3]){
  const rows=plan(d,n);
  assert.equal(rows.length,4);assert.equal(rows.reduce((a,r)=>a+r.minutes,0),d);
  assert(rows.every(r=>r.minutes>0&&r.prompt.length>0));
  assert.equal(rows[2].title,n===1?'根拠をもとに説明':'共通点・違いを考える');
 }
 for(const d of [0,20,60,'constructor','__proto__'])assert.equal(plan(d,1),null);
 for(const n of [0,4,1.5,'2',null])assert.equal(plan(45,n),null);
});
test('progressive enhancement is local and linked only from teacher guide',()=>{
 const html=fs.readFileSync('teacher-topic-guide.html','utf8'),js=fs.readFileSync('teacher-lesson-builder.js','utf8');
 assert.match(html,/<script defer src="teacher-lesson-builder\.js"><\/script>/);
 assert.match(html,/<link rel="stylesheet" href="teacher-lesson-builder\.css">/);
 assert(!/localStorage|sessionStorage|indexedDB|fetch\s*\(|XMLHttpRequest|sendBeacon/.test(js));
 assert(!fs.readFileSync('index.html','utf8').includes('teacher-lesson-builder.js'));
});
