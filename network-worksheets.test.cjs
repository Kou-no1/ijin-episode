const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const data=require('./network-worksheet-data.js'),catalog=require('./print-card-catalog.js'),api=require('./network-worksheets.js'),portraits=require('./portraits.js');
const model=api.makeModel(data,catalog),learning=fs.readFileSync(__dirname+'/learning.js','utf8'),hub=fs.readFileSync(__dirname+'/teacher-hub.html','utf8');
test('worksheet relationship snapshot matches original rows exactly',()=>{
 const start=learning.indexOf('const LINK_KINDS = '),end=learning.indexOf(';\nfunction validConnections',start)+1;
 const ctx=vm.createContext({});vm.runInContext(learning.slice(start,end)+'\nthis.data={kinds:LINK_KINDS,rows:LINK_ROWS};',ctx);
 assert.deepEqual(data,JSON.parse(JSON.stringify(ctx.data)));assert.equal(model.rows.length,16);assert.equal(model.ids.length,27);
});
for(const id of model.ids)test(id+' / both printable modes, evidence and answer',()=>{
 const f=api.focusModel(model,id),student=api.render(f,'student'),answer=api.render(f,'answer'),both=api.render(f,'both');
 assert.equal((both.match(/class="sheet (student|answer)"/g)||[]).length,2);
 assert(student.includes('data-mode="student"'));assert(answer.includes('data-mode="answer"'));assert(!student.includes('class="solution"'));assert(!student.includes('参考資料'));
 assert(answer.includes('参考資料'));assert(!answer.includes('class="options"'));
 for(const link of f.links){assert(student.includes('data-edge="'+link.r.id+'"'));assert(answer.includes('data-edge="'+link.r.id+'"'));assert(answer.includes(link.r.choices[link.r.correct]));assert(answer.includes(link.r.sources[0][1].replaceAll('&','&amp;')));}
 assert(!/undefined|\[object Object\]/.test(both));
 for(const mode of ['student','answer','both'])for(const mono of [true,false]){const s={person:id,mode,mono};assert.deepEqual(api.selected(new URLSearchParams(api.query(s)),model),s);}
});
test('historical comparison never presented as a direct connection',()=>{
 const f=api.focusModel(model,'032');assert.equal(f.links[0].lane,'theme');
 const s=api.relationLine(f.links[0],'032',true);assert(s.includes('┄'));assert(!s.includes('↔'));assert(s.includes('学習上の比較'));
});
test('book and mentor directions are consistent',()=>{
 const f=api.focusModel(model,'W07');assert.equal(f.links.length,2);
 for(const l of f.links){const s=api.relationLine(l,'W07',true);assert(s.includes('→'));assert(s.indexOf(l.from.name)<s.indexOf(l.to.name));}
});
test('unapproved illustrations are omitted; no fake portraits',()=>{
 const f=api.focusModel(model,'032'),s=api.render(f,'student',portraits,{'032':{status:'pending'}});
 assert(!s.includes('<img'));assert(s.includes('伊能忠敬'));
});
test('invalid state, duplicate relations and missing catalog IDs handled',()=>{
 assert.equal(api.focusModel(model,'__proto__'),null);assert.equal(api.selected(new URLSearchParams('person=no&mode=constructor'),model).mode,'both');
 assert.equal(api.makeModel({...data,rows:[...data.rows,data.rows[0],{...data.rows[0],id:'no-person',to:'MISSING'}]},catalog).rows.length,16);
 assert.equal(api.render(null,'both'),'');
});
test('navigation and original integration exist',()=>{new vm.Script(learning);assert(learning.includes('network-worksheets.html?person='));assert(hub.includes('href="network-worksheets.html"'));assert.equal(Number(hub.match(/目的別の(\d+)種類/)[1]),(hub.match(/class="support"/g)||[]).length);});

test('patronage and comparison print distinct symbols and correct labels',()=>{
 const p=api.focusModel(model,'J22'),a=api.render(p,'answer');
 assert(a.includes('文化・活動の後援'));assert(a.includes('資料確認：2026-12-11'));
 assert(api.relationLine(p.links[0],'J22',true).includes('→'));
 for(const id of ['053','051']){const f=api.focusModel(model,id);assert(api.relationLine(f.links[0],id,true).includes('┄'));}
});
test('hub count matches data and maximum relations per printable person remains two',()=>{
 assert(hub.includes(model.ids.length+'人・児童用／解説'));
 assert(Math.max(...model.ids.map(id=>api.focusModel(model,id).links.length))<=2);
});
