'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const q=require('./scripts/source-review-queue.cjs');
const p=[{id:'001',name:'人物A',field:'科学',country:'日本'},{id:'002',name:'人物B'}];
const e=[{id:'001-01',personId:'001',title:'ある発見',body:'研究を続けた。'},{id:'001-02',personId:'001',title:'世界初の発見',body:'「発見した」と言った。1900年。'},{id:'002-01',personId:'002',title:'日記',body:'ある日の日記。'}];
const ev={'001':{reviewed:['001-01'],sources:[{name:'図書館',url:'https://example.org/a'},{name:'無効',url:'javascript:alert(1)'}]}};
test('only pending episodes are listed, priority is deterministic, sources are candidates',()=>{
 const r=q.buildQueue(p,e,ev,['002-01','001-02']);
 assert.deepEqual(r.map(x=>x.episodeId),['001-02','002-01']);
 assert.equal(r[0].priority,'重点');assert.equal(r[1].priority,'基本');assert.equal(r[0].sources.length,1);
 assert.equal(r[0].status,'未照合');assert(r[0].flags.includes('発言・引用候補'));assert.equal(r[0].decision,'');
});
test('invalid and already reviewed IDs fail rather than silently disappear',()=>{
 for(const ids of [['001-01'],['bad'],['001-02','001-02']])assert.throws(()=>q.buildQueue(p,e,ev,ids));
});
test('CSV escapes quotation marks, newlines and spreadsheet formulas',()=>{
 const r=q.buildQueue(p,e,ev,['001-02']);r[0].title=' =SUM(1,2)';r[0].body='本文"引用"\n次の行';
 const out=q.csv(r);assert(out.startsWith('\ufeff'));assert(out.includes('"\' =SUM(1,2)"'));assert(out.includes('"本文""引用""\n次の行"'));assert(out.endsWith('\r\n'));
 assert(q.summary(r).includes('誤りを示すものではありません'));
});
test('empty queue remains a valid header-only export',()=>{assert.equal(q.buildQueue(p,e,ev,[]).length,0);assert.equal(q.csv([]).split('\r\n').length,2);assert(q.summary([]).includes('未照合：0話'));});
