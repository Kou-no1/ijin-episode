'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const api=require('./learning-start.js');
const people=[{id:'001',name:'A'},{id:'002',name:'B'},{id:'003',name:'C'}];
const episodes=[{id:'001-01',personId:'001',title:'未照合'},{id:'002-01',personId:'002',title:'照合済1'},{id:'002-02',personId:'002',title:'照合済2'},{id:'003-01',personId:'003',title:'別テーマ'}];
const evidence={'002':{reviewed:['002-01','002-02']},'003':{reviewed:['003-01']}};
const unit={id:'u',label:'工夫',ids:['001','002']};
test('next step prefers reviewed unread stories and stays within selected topic',()=>{
 const context={people,episodes,evidence,unit,read:['002-01']},before=JSON.stringify(context);
 const r=api.recommend(context);assert.equal(r.episodeId,'002-02');assert.equal(r.reviewed,true);assert.equal(r.read,false);assert.equal(JSON.stringify(context),before);
});
test('all reviewed stories read means an explicit reread, not an unreviewed upgrade',()=>{
 const r=api.recommend({people,episodes,evidence,unit,read:['002-01','002-02']});assert.equal(r.episodeId,'002-01');assert.equal(r.action,'この話を読み返す');assert.match(r.reason,/読み返/);
});
test('unreviewed topics remain visibly unreviewed and unknown IDs are ignored',()=>{
 const r=api.recommend({people,episodes,evidence,unit:{id:'a',ids:['bad','001']}});assert.equal(r.reviewed,false);assert.match(r.reason,/追加確認/);
 assert.equal(api.recommend({people,episodes,evidence,unit:{ids:['bad']}}),null);
});
test('a source record for a different episode never verifies its sibling',()=>{
 const r=api.recommend({people,episodes,evidence:{'001':{reviewed:['001-99']}},unit:{ids:['001']}});assert.equal(r.reviewed,false);
});
test('real grade map preserves IDs and exposes review gaps without formal-curriculum claim',()=>{
 const html=fs.readFileSync('index.html','utf8'),js=fs.readFileSync('learning.js','utf8'),c=vm.createContext({window:{}});
 for(const n of ['PEOPLE','EPISODES'])vm.runInContext(html.match(new RegExp('var '+n+' = \\[[\\s\\S]*?\\n\\];'))[0],c);
 vm.runInContext(js.slice(0,js.indexOf('(function(){')),c);vm.runInContext(fs.readFileSync('evidence.js','utf8'),c);
 const courses=vm.runInContext('IJIN_COURSES',c),rows=api.coverage(courses,c.PEOPLE,c.EPISODES,c.window.IJIN_EVIDENCE);
 assert.equal(rows.length,courses.reduce((n,g)=>n+g.units.length,0));assert(rows.every(r=>r.status===(r.reviewedCount?'available-with-reviewed-entry':'source-review-needed')));assert(rows.filter(r=>['invent','industry'].includes(r.unitId)).every(r=>r.reviewedCount===5&&r.pendingCount===0));
 for(const row of rows){assert.equal(row.alignment,'developmental-recommendation');assert(row.members.length>=3);}
 const first=api.recommend({people:c.PEOPLE,episodes:c.EPISODES,evidence:c.window.IJIN_EVIDENCE});assert.equal(first.reviewed,true);
});

test('direct links validate real person and episode IDs and reject ambiguity',()=>{
 const read=q=>api.resolveEntry(q,people,episodes);
 assert.deepEqual(read('?person=002&episode=002-02'),{kind:'episode',personId:'002',episodeId:'002-02'});
 assert.deepEqual(read('?episode=003-01'),{kind:'episode',personId:'003',episodeId:'003-01'});
 assert.deepEqual(read('?person=002&scene=002-01&review=candidate'),{kind:'scene',personId:'002',episodeId:'002-01'});
 assert.deepEqual(read('?person=001'),{kind:'person',personId:'001'});
 assert.deepEqual(read('?compare=001,002,003'),{kind:'compare',ids:['001','002','003']});
 for(const q of ['','?person=999','?person=001&episode=002-01','?episode=002-99','?episode=002-01&episode=002-02','?person=002&person=002','?episode=002-01&scene=002-01','?compare=001,001','?compare=001,999','?compare=001,002&person=001','?person=%3Cscript%3E','?person='])assert.equal(read(q),null,q);
});

test('story library keeps episode-level review/read status, supports reading kana and multiple search words',()=>{
 const model=api.storyLibrary({people:[{id:'032',name:'伊能忠敬',reading:'いのうただたか',field:'測量',country:'日本'},{id:'064',name:'ナイチンゲール'}],episodes:[{id:'032-01',personId:'032',title:'地図を作る',tags:['地図','協力']},{id:'032-02',personId:'032',title:'測量の工夫',tags:['地図']},{id:'064-01',personId:'064',title:'記録'},{id:'032-03',personId:'064',title:'wrong person'}],evidence:{'032':{reviewed:['032-01','032-99'],sources:[{name:'資料',url:'https://example.org/'},{name:'bad',url:'javascript:alert(1)'}]}},read:['032-02']});
 assert.equal(model.length,3);
 assert.deepEqual(model.map(r=>[r.id,r.reviewed,r.read]),[['032-01',true,false],['032-02',false,true],['064-01',false,false]]);
 assert.equal(model[0].sources.length,1);
 assert.deepEqual(api.filterStories(model,{query:'イノウタダタカ　地図'}).map(r=>r.id),['032-01']);
 assert.deepEqual(api.filterStories(model,{review:'pending',reading:'read',personIds:['032']}).map(r=>r.id),['032-02']);
 assert.equal(api.filterStories(model,{review:'all',query:'not found'}).length,0);
 assert.equal(api.filterStories(model,{review:'all',personIds:[]}).length,0);
 assert.equal(api.storyPage(model,99,2).page,2);
 assert.equal(api.storyPage([],10).pages,1);
});
test('story library covers real catalogue exactly without changing any source data',()=>{
 const html=fs.readFileSync('index.html','utf8'),c=vm.createContext({window:{}});
 for(const n of ['PEOPLE','EPISODES'])vm.runInContext(html.match(new RegExp('var '+n+' = \\[[\\s\\S]*?\\n\\];'))[0],c);
 vm.runInContext(fs.readFileSync('evidence.js','utf8'),c);
 const evidence=c.window.IJIN_EVIDENCE,before=JSON.stringify([c.PEOPLE,c.EPISODES,evidence]);
 const rows=api.storyLibrary({people:c.PEOPLE,episodes:c.EPISODES,evidence});
 assert.equal(rows.length,c.EPISODES.length);
 assert.equal(new Set(rows.map(r=>r.id)).size,rows.length);
 assert.equal(rows.filter(r=>r.reviewed).length,c.EPISODES.filter(e=>evidence[e.personId]?.reviewed?.includes(e.id)).length);
 assert(rows.filter(r=>r.reviewed).every(r=>r.sources.length>0));
 assert.equal(api.filterStories(rows,{review:'all'}).length,rows.length);
 assert.equal(JSON.stringify([c.PEOPLE,c.EPISODES,evidence]),before);
});
