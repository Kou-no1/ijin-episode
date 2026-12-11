const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'learning.js'),'utf8');
const start=source.indexOf('const LINK_KINDS = ');
const end=source.indexOf('function setConnectionAnswer',start);
assert(start>=0&&end>start);
const context=vm.createContext({});
vm.runInContext(source.slice(start,end)+'\nthis.api={LINK_KINDS,LINK_ROWS,validConnections,networkModel,networkHtml};',context);
const {LINK_KINDS:kinds,LINK_ROWS:raw,validConnections,networkModel,networkHtml}=context.api;
const people=new Map(raw.flatMap(r=>[r.from,r.to]).map(id=>[id,{id,name:'Person '+id,years:'',portrait:''}]));
const rows=validConnections(raw,kinds,people);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const portrait=()=>'<span class="test-portrait"></span>';
const asIds=list=>Array.from(list,x=>x.edge.id);
test('all explicit reviewed rows, no invented or transitive links',()=>{
 assert.equal(rows.length,10);
 const m=networkModel(rows,kinds,people,'W07');
 assert.equal(m.ids.length,17);
 assert.equal(m.focus,'W07');
 assert.deepEqual(asIds(m.lanes.incoming),['davy-faraday']);
 assert.deepEqual(asIds(m.lanes.outgoing),['candle']);
 assert.equal(m.lanes.shared.length,0);
 assert.equal(m.lanes.theme.length,0);
});
test('direction stays stable when focus changes',()=>{
 const from=networkModel(rows,kinds,people,'W34'),to=networkModel(rows,kinds,people,'008');
 assert.deepEqual(asIds(from.lanes.incoming),['brahe-kepler']);
 assert.deepEqual(asIds(from.lanes.outgoing),['kepler-newton']);
 assert.deepEqual(asIds(to.lanes.incoming),['kepler-newton']);
});
test('thematic comparison is not direct historical contact',()=>{
 for(const id of ['032','064']){const m=networkModel(rows,kinds,people,id);assert.deepEqual(asIds(m.lanes.theme),['records']);assert.equal(m.lanes.shared.length,0);assert.equal(m.lanes.incoming.length,0);assert.equal(m.lanes.outgoing.length,0);}
 const s=networkHtml(rows,kinds,people,'032',esc,portrait);assert(s.includes('交流を示さない'));assert(s.includes('中心 ┄ 比較'));assert(!s.includes('中心 ↔'));
});
test('family and collaboration remain undirected at both endpoints',()=>{
 for(const [id,edge] of [['050','hokusai-oi'],['N29','hokusai-oi'],['N10','blue-led'],['N11','blue-led']]){
  const m=networkModel(rows,kinds,people,id);assert.deepEqual(asIds(m.lanes.shared),[edge]);assert.equal(m.lanes.outgoing.length,0);assert.equal(m.lanes.incoming.length,0);
 }
});
test('every edge accessible from both endpoints and rendered once per focus',()=>{
 for(const row of rows)for(const id of [row.from,row.to]){
  const m=networkModel(rows,kinds,people,id);
  assert.equal(Object.values(m.lanes).flat().filter(x=>x.edge.id===row.id).length,1);
  const html=networkHtml(rows,kinds,people,id,esc,portrait);
  assert(html.includes('data-network-edge="'+row.id+'"'));
  assert(html.includes('data-network-read="'+id+'"'));
  assert(html.includes('data-network-focus="'+(id===row.from?row.to:row.from)+'"'));
 }
});
test('missing and invalid focus; duplicate and unknown rows filtered before rendering',()=>{
 const m=networkModel(rows,kinds,people,'__proto__');
 assert(m.ids.includes(m.focus));assert.equal(m.degree(m.focus),2);
 assert.equal(networkModel([],kinds,people,'W07').focus,'');
 assert(networkHtml([],kinds,people,'W07',esc,portrait).includes('準備中'));
 assert.equal(validConnections([...raw,raw[0],{...raw[0],id:'unknown',to:'MISSING'}],kinds,people).length,10);
});
test('integration does not introduce persisted network state',()=>{
 new vm.Script(source);
 assert(source.includes("else if(view==='network'){content=networkHtml"));
 assert(source.includes("view=networkReturn?'network':'links'"));
 assert(source.includes('data-detail-network'));
 const clean=source.slice(source.indexOf('function clean(raw)'),source.indexOf('let state;'));
 assert(!clean.includes('networkFocus'));
});
