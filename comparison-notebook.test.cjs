const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(__dirname+'/learning.js','utf8');
const start=source.indexOf('/* Comparison notebook:'),end=source.indexOf('/* End comparison notebook model. */',start);
assert(start>=0&&end>start);
const ctx=vm.createContext({});
vm.runInContext(source.slice(start,end)+'\nthis.api={comparisonNoteIds,comparisonNoteKey,comparisonNote,normalizeComparisonNotes,comparisonNoteUpdate,comparisonNoteSources,comparisonNoteEqual,comparisonNotebookList,comparisonNotebookHtml,comparisonNotebookPrint,COMPARISON_NOTE_LIMIT};',ctx);
const a=ctx.api;
const people=new Map([['032',{id:'032',name:'伊能忠敬',years:'1745〜1818年'}],['064',{id:'064',name:'ナイチンゲール'}],['N10',{id:'N10',name:'赤崎勇'}],['N11',{id:'N11',name:'天野浩'}]]);
const eps=new Map([['032',[{id:'032-01',title:'測量の話'}]],['064',[{id:'064-03',title:'手紙の話'}]],['N10',[{id:'N10-02',title:'材料の話'}]],['N11',[{id:'N11-01',title:'光の話'}]]]);
const ev={'032':{reviewed:['032-01'],sources:[{name:'国土地理院',url:'https://www.gsi.go.jp/'},{name:'危険なURL',url:'javascript:alert(1)'}]}};
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const p=()=>'<span></span>',key='032|064',blank=()=>a.comparisonNote(null,['064','032'],people,eps);
test('canonical group keys; 2–3 valid people only',()=>{
 assert.equal(a.comparisonNoteKey(['064','032','064'],people),key);
 assert.equal(a.comparisonNoteKey(['032'],people),'');assert.equal(a.comparisonNoteKey([...people.keys()],people),'');assert.equal(a.comparisonNoteKey(['032','__proto__'],people),'');
 assert.equal(a.comparisonNote(null,['032'],people,eps),null);
});
test('normalization rejects foreign episode IDs and unsafe malformed group records',()=>{
 const n=a.comparisonNote({entries:{'032':{episodeId:'064-03',fact:'x'.repeat(300)},'064':{episodeId:'064-03'}},common:'y'.repeat(350)},['064','032'],people,eps);
 assert.equal(n.entries['032'].episodeId,'');assert.equal(n.entries['032'].fact.length,180);assert.equal(n.entries['064'].episodeId,'064-03');assert.equal(n.common.length,240);
 const x=a.normalizeComparisonNotes({[key]:n,'wrong':n,'__proto__':{},'032|N10':{ids:['032','064']}},people,eps);
 assert.deepEqual(Object.keys(x),[key]);
});
test('immutable edits, correct episode ownership, shared summary',()=>{
 const n=blank(),s=a.comparisonNoteUpdate(n,'032','episodeId','032-01',people,eps);
 assert.equal(n.entries['032'].episodeId,'');assert.equal(s.entries['032'].episodeId,'032-01');
 assert.equal(a.comparisonNoteUpdate(s,'032','episodeId','064-03',people,eps),null);
 assert.equal(a.comparisonNoteUpdate(s,'N11','fact','x',people,eps),null);
 const t=a.comparisonNoteUpdate(s,'','common','共通の工夫',people,eps);
 assert.equal(t.common,'共通の工夫');assert(!a.comparisonNoteEqual(s,t));assert(a.comparisonNoteEqual(t,a.comparisonNote(t,t.ids,people,eps)));
});
test('source indication requires selected reviewed episode and safe URL',()=>{
 const r=a.comparisonNoteSources('032',{episodeId:'032-01'},ev);
 assert(r.reviewed);assert.equal(r.sources.length,1);
 assert(!a.comparisonNoteSources('032',{episodeId:'064-03'},ev).reviewed);assert.equal(a.comparisonNoteSources('064',{episodeId:'064-03'},ev).sources.length,0);
});
test('editable comparison and print output escape all learner-entered text',()=>{
 let n=blank();n=a.comparisonNoteUpdate(n,'032','episodeId','032-01',people,eps);n=a.comparisonNoteUpdate(n,'032','fact','</textarea><script>alert(1)</script>',people,eps);n=a.comparisonNoteUpdate(n,'','common','<img src=x onerror=alert(1)>',people,eps);
 const h=a.comparisonNotebookHtml(n,people,eps,ev,esc,p,'保存済み',true),paper=a.comparisonNotebookPrint(n,people,eps,ev,esc);
 for(const s of [h,paper]){assert(!s.includes('<script>'));assert(!s.includes('<img src=x'));assert(s.includes('&lt;script&gt;'));assert(s.includes('&lt;img src=x'));}
 assert(h.includes('data-notebook-read-episode="032-01"'));assert(h.includes('国土地理院'));assert(!h.includes('javascript:'));assert(h.includes('data-action="notebook-delete"'));
 assert.equal((paper.match(/class="ijin-notebook-paper"/g)||[]).length,2);assert(paper.includes('032-01'));assert(paper.includes('共通点'));assert(paper.includes('自分の学び'));
});
test('three-person layout and blank paper preserve handwriting space',()=>{
 const n=a.comparisonNote(null,['032','064','N10'],people,eps),paper=a.comparisonNotebookPrint(n,people,eps,ev,esc);
 assert(paper.includes('--note-cols:3'));assert.equal((paper.match(/class="ijin-notebook-paper-person"/g)||[]).length,3);assert(paper.includes('ijin-print-lines'));
});
test('saved and unsaved status are distinct, existing selections do not change',()=>{
 const n=blank(),d=a.comparisonNoteUpdate(n,'','transfer','自分で考える',people,eps);
 assert(a.comparisonNotebookList({[key]:n},new Map([[key,d]]),['032','064'],people,esc).includes('未保存の下書き'));
 assert(a.comparisonNotebookList({[key]:n},new Map(),[],people,esc).includes('端末に保存済み'));
 assert(a.comparisonNotebookList({},new Map(),[],people,esc).includes('まだノートはありません'));
});
test('storage cap; legacy state schema still carries individual notes',()=>{
 const more=new Map(Array.from({length:10},(_,i)=>[String(i).padStart(3,'0'),{name:'p'+i}]));
 const input={};for(const i of more.keys())for(const j of more.keys())if(i<j){const ids=[i,j];input[ids.join('|')]=a.comparisonNote(null,ids,more,new Map());}
 assert.equal(Object.keys(a.normalizeComparisonNotes(input,more,new Map())).length,30);
 assert(source.includes("const KEY='ijin-episode-learning-v1'"));
 assert(source.includes('notes,comparisonNotes:normalizeComparisonNotes'));
 assert(source.includes('notebookDrafts.clear()'));assert(source.includes('state.comparisonNotes=previous;notebookDrafts.set'));
 assert(source.includes('function printInquiry(person,values){printNoteHtml(notePrintHtml(person,values,esc));}'));
 new vm.Script(source);
});
