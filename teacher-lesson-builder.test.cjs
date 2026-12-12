'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {toggle,plan,worksheetPages,LIMIT}=require('./teacher-lesson-builder.js');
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

test('worksheet creates one story sheet for each eligible unique ID, plus synthesis only for multiple',()=>{
 const data=new Map([
  ['014-01',{name:'エジソン',title:'第一話',sources:['資料A','資料A','資料B','資料C']}],
  ['014-02',{name:'エジソン',title:'第二話',sources:[]}],
  ['015-01',{name:'別の人物',title:'第三話',sources:['資料D']}],
  ['N33-01',{name:'別の人物',title:'第四話'}]
 ]);
 assert.deepEqual(worksheetPages(null,data),[]);
 assert.deepEqual(worksheetPages(['bad','999-99'],data),[]);
 const one=worksheetPages(['014-01','014-01'],data);
 assert.equal(one.length,1);assert.deepEqual(one[0].sources,['資料A','資料B']);
 const two=worksheetPages(['014-01','014-02'],data);
 assert.deepEqual(two.map(x=>x.kind),['story','story','compare']);
 assert.deepEqual(two[2].stories.map(x=>x.id),['014-01','014-02']);
 const three=worksheetPages(['014-01','014-02','015-01','N33-01'],data);
 assert.deepEqual(three.map(x=>x.kind),['story','story','story','compare']);
 assert.deepEqual(three[3].stories.map(x=>x.id),['014-01','014-02','015-01']);
 assert.equal(data.size,4);
});

const {lessonHash,parseLessonHash}=require('./teacher-lesson-builder.js');
test('teacher plan link round trips all lengths and durations in order',()=>{
 for(const d of [15,30,45])for(const ids of [['014-01'],['N33-01','014-01'],['015-01','N33-01','014-01']]){
  const hash=lessonHash(ids,d,allowed);
  assert.deepEqual(parseLessonHash(hash,allowed),{ids,duration:d,status:'valid'});
 }
});
test('teacher plan links reject unknown, duplicate, malformed, oversized or injected selections atomically',()=>{
 for(const h of ['#lesson=014-01,014-01&minutes=15','#lesson=999-01&minutes=45','#lesson=014-01&minutes=20','#lesson=014-01&minutes=45&name=x','#lesson=014-01,N33-01,015-01,014-02&minutes=45','#lesson=014-01&minutes=45\\n','#lesson=%30&minutes=45','#lesson=','#lesson='+'a'.repeat(100)])assert.deepEqual(parseLessonHash(h,allowed),{ids:[],duration:45,status:'invalid'});
 for(const h of ['', '#top','#grade-upper'])assert.deepEqual(parseLessonHash(h,allowed),{ids:[],duration:45,status:'none'});
 assert.equal(lessonHash(['014-01'], '45',allowed),'');assert.equal(lessonHash(['014-01'],45,null),'');assert.equal(lessonHash([],45,allowed),'');
});

const {normalizeSearch,searchStories}=require('./teacher-lesson-builder.js');
test('teacher finder searches only supplied reviewed catalogue, normalizes width and kana, and combines terms',()=>{
 const sample=new Map([['014-01',{name:'エジソン',title:'発明の始まり',topics:['発明と工夫','科学'],sources:['資料A']}],['014-02',{name:'エジソン',title:'次の実験',topics:['科学']}],['N33-01',{name:'別の人物',title:'記録',topics:['歴史']}],['bad',{name:'エジソン',title:'無効'}]]);
 for(const [q,expected] of [['えじそん',['014-01','014-02']],['エジソン　科学',['014-01','014-02']],['ｴｼﾞｿﾝ 発明',['014-01']],['資料Ａ',['014-01']],['n33-01',['N33-01']],['別の人物 記録',['N33-01']],['発明 歴史',[]],['',[]],['　',[]],['<script>',[]],['存在しない',[]]])assert.deepEqual(searchStories(sample,q).map(x=>x.id),expected);
 assert.deepEqual(searchStories(null,'発明'),[]);assert.equal(sample.size,4);assert.equal(normalizeSearch('  Ａ カタカナ '),'a かたかな');
});
