const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=__dirname+'/',js=fs.readFileSync(root+'learning.js','utf8'),html=fs.readFileSync(root+'index.html','utf8');
const ctx=vm.createContext({window:{}});
for(const n of ['PEOPLE','EPISODES'])vm.runInContext(html.match(new RegExp('var '+n+' = \\[[\\s\\S]*?\\n\\];'))[0],ctx);
vm.runInContext(fs.readFileSync(root+'evidence.js','utf8'),ctx);
vm.runInContext(fs.readFileSync(root+'missions.js','utf8'),ctx);
const i=js.indexOf('const HISTORY_ARCHIVE='),j=js.indexOf('function currentHistoryRows',i);
vm.runInContext(js.slice(i,j)+'\nthis.history={HISTORY_ARCHIVE,HISTORY_JOURNEYS,buildCrossTimeline,historyJourneyModels,journeyAnswer,historyJourneyHtml,journeyYears};',ctx);
const a=ctx.history,people=new Map(ctx.PEOPLE.map(p=>[p.id,p])),eps=new Map();
for(const ep of ctx.EPISODES){if(!eps.has(ep.personId))eps.set(ep.personId,[]);eps.get(ep.personId).push(ep);}
const i2=js.indexOf('const LINK_KINDS = '),j2=js.indexOf('function validConnections',i2);
vm.runInContext(js.slice(i2,j2)+'\nthis.relations={LINK_KINDS,LINK_ROWS};',ctx);
const {LINK_ROWS:links,LINK_KINDS:kinds}=ctx.relations;
const rows=a.buildCrossTimeline([...ctx.window.IJIN_MISSIONS.missions,...a.HISTORY_ARCHIVE],ctx.window.IJIN_EVIDENCE,people,eps);
const models=a.historyJourneyModels(a.HISTORY_JOURNEYS,rows,links,people);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
test('new four records resolve reviewed episodes and dates without fabricating a year',()=>{
 const lookup=new Map(rows.map(r=>[r.id,r]));
 assert.equal(lookup.get('archive-N27/scroll').year,1778);
 assert.equal(lookup.get('archive-J69/letter').year,1858);
 assert.equal(lookup.get('archive-N31/shanghai').year,1862);
 const u=lookup.get('archive-J23/treatises');assert.equal(u.kind,'unplaced');assert.equal(u.year,null);assert.equal(u.decade,null);
 for(const id of ['archive-N27/scroll','archive-J69/letter','archive-N31/shanghai','archive-J23/treatises'])assert(lookup.get(id).sources.length);
});
test('four journeys with correct intervals and only explicit relations',()=>{
 assert.equal(models.length,4);
 const get=id=>models.find(m=>m.id===id);
 assert.equal(get('travel-record').gap,84);assert.equal(get('record-society').gap,37);assert.equal(get('science-innovation').gap,183);
 assert.equal(get('culture-inheritance').gap,84);assert.equal(get('culture-inheritance').uncertain.length,1);
 assert(get('science-innovation').connections.some(r=>r.id==='candle'));
 assert(get('record-society').connections.some(r=>r.id==='records'&&r.kind==='theme'));
 assert.equal(get('travel-record').connections.length,0);
 for(const m of models)assert.equal(new Set(m.ids).size,3);
});
test('missing required relation or reviewed record fails closed',()=>{
 const noCandle=links.filter(r=>r.id!=='candle');
 assert(!a.historyJourneyModels(a.HISTORY_JOURNEYS,rows,noCandle,people).some(m=>m.id==='science-innovation'));
 assert(!a.historyJourneyModels(a.HISTORY_JOURNEYS,rows.filter(r=>r.id!=='archive-J23/treatises'),links,people).some(m=>m.id==='culture-inheritance'));
});
test('rendered cases contain date, source and navigation with no fictitious year',()=>{
 const ans=new Map(),p=()=>'<span></span>';
 for(const m of models){
  const out=a.historyJourneyHtml(models,m.id,people,kinds,ans,esc,p);
  for(const r of m.events){assert(out.includes('data-history-event="'+r.id+'"'));assert(out.includes(esc(r.dateLabel)));assert(out.includes(esc(r.sources[0].url)));}
  assert(out.includes('data-action="journey-compare"'));assert(out.includes('data-action="journey-notebook"'));
  assert(!out.includes('✓ 正解！'));assert(a.journeyAnswer(m,String(m.correct),ans));
  assert(a.historyJourneyHtml(models,m.id,people,kinds,ans,esc,p).includes('✓ 正解！'));
  assert(!a.journeyAnswer(m,'9',ans));
 }
 assert(!a.journeyYears(models.find(m=>m.id==='culture-inheritance'),people,esc).includes('室町時代'));
 assert(a.historyJourneyHtml(models,'culture-inheritance',people,kinds,new Map(),esc,p).includes('年を一つに決めない記録'));
});
test('journeys use existing compare and notebook without new saved state',()=>{
 new vm.Script(js);assert(js.includes("startHistoryCompare(m.ids,'history-journeys')"));assert(js.includes('openComparisonNotebook(comparisonNoteKey(m.ids,byId))'));assert(js.includes("historyCompareOrigin==='history-journeys'?'history-journeys'"));assert(js.includes('historyJourneyAnswers.clear()'));
 assert(!js.slice(js.indexOf('function clean(raw)'),js.indexOf('let state')).includes('historyJourneyAnswers'));
});

// Person-level timeline keeps exact dates, same-year groupings, and unknown dates distinct.
const lifeStart=js.indexOf('function detailTimelineModel('),lifeEnd=js.indexOf('function installDetailExplore(',lifeStart);
vm.runInContext(js.slice(lifeStart,lifeEnd)+';this.life={detailTimelineModel,detailTimelineHtml};',ctx);
const life=ctx.life;
test('person timeline uses reviewed existing events and actual year gaps',()=>{
 const ino=rows.filter(r=>r.personId==='032');const model=life.detailTimelineModel(ino);
 assert.equal(model.span,21);assert.deepEqual(Array.from(model.groups,g=>g.year),[1800,1816,1821]);assert.deepEqual(Array.from(model.groups,g=>g.gap),[null,16,5]);
 assert.equal(model.groups[0].position,0);assert.equal(model.groups[2].position,100);assert(Math.abs(model.groups[1].gapPercent+model.groups[2].gapPercent-100)<1e-10);
 const rendered=life.detailTimelineHtml(ino,esc);assert(rendered.includes('data-life-span="21"'));assert(rendered.includes('data-life-gap="16"'));assert(rendered.includes('死後'));assert.equal((rendered.match(/data-detail-event-episode=/g)||[]).length,3);
 for(const r of ino)assert(rendered.includes(esc(r.sources[0].url)));
});
test('person timeline groups identical years, deduplicates IDs, separates uncertain and never invents intervals',()=>{
 const r=rows.find(r=>r.id==='archive-032/survey-start'),u=rows.find(r=>r.id==='archive-J23/treatises');
 const duplicate={...r,id:'same-year'};const m=life.detailTimelineModel([r,duplicate,r,u]);assert.equal(m.span,null);assert.equal(m.groups.length,1);assert.equal(m.groups[0].events.length,2);assert.equal(m.uncertain.length,1);
 const html=life.detailTimelineHtml([r,duplicate,u],esc);assert(html.includes('年内の順序は未指定'));assert(html.includes('data-life-uncertain'));assert(!html.includes('ijin-life-track'));assert(!html.includes('data-life-span'));
 const only=life.detailTimelineHtml([u],esc);assert(only.includes('年を一つに確定した登録記録はありません'));assert(!only.includes('data-life-year='));
 assert(life.detailTimelineHtml([{...r,label:'<script>'}],esc).includes('&lt;script&gt;'));
 assert.equal(life.detailTimelineModel(null).span,null);
});
