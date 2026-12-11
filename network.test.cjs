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
 assert.equal(rows.length,17);
 const m=networkModel(rows,kinds,people,'W07');
 assert.equal(m.ids.length,28);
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
 assert.equal(validConnections([...raw,raw[0],{...raw[0],id:'unknown',to:'MISSING'}],kinds,people).length,17);
});
test('integration does not introduce persisted network state',()=>{
 new vm.Script(source);
 assert(source.includes("else if(view==='network'){content=networkHtml"));
 assert(source.includes("view=networkReturn?'network':'links'"));
 assert(source.includes('data-detail-network'));
 const clean=source.slice(source.indexOf('function clean(raw)'),source.indexOf('let state;'));
 assert(!clean.includes('networkFocus'));
});

test('new literary and art comparisons do not assert direct contact',()=>{
 for(const [person,id] of [['053','murasaki-sei'],['054','murasaki-sei'],['050','hokusai-hiroshige'],['051','hokusai-hiroshige']]){
  const m=networkModel(rows,kinds,people,person);assert(asIds(m.lanes.theme).includes(id));
 }
 const p=networkModel(rows,kinds,people,'055');assert.deepEqual(asIds(p.lanes.outgoing),['basho-buson']);
});
test('cultural patronage has a separate direction, not mentorship or research inheritance',()=>{
 const from=networkModel(rows,kinds,people,'J22'),to=networkModel(rows,kinds,people,'J23');
 assert.deepEqual(asIds(from.lanes.supportOut),['yoshimitsu-noh']);assert.deepEqual(asIds(to.lanes.supportIn),['yoshimitsu-noh']);
 assert.equal(from.lanes.outgoing.length,0);assert.equal(to.lanes.incoming.length,0);
 assert(networkHtml(rows,kinds,people,'J22',esc,portrait).includes('この人が活動を支えた人物'));
});
test('two Shoka Sonjuku students share a teacher without invented peer connection',()=>{
 const m=networkModel(rows,kinds,people,'033');assert.deepEqual(asIds(m.lanes.outgoing),['shoin-takasugi','shoin-kusaka']);
 assert(!rows.some(r=>[r.from,r.to].includes('N31')&&[r.from,r.to].includes('J69')));
});
test('new relationship records carry specific source dates and correct labels',()=>{
 const added=rows.filter(r=>r.reviewedAt==='2026-12-11');assert.equal(added.length,7);assert(added.every(r=>r.sources.length>=2));
 assert(source.includes("r.reviewedAt||'2026-12-10'"));
});

test('medical comparison is not mentorship or a claim of joint work',()=>{
 for(const id of ['001','003']){const m=networkModel(rows,kinds,people,id);assert(asIds(m.lanes.theme).includes('shiga-noguchi'));assert(networkHtml(rows,kinds,people,id,esc,portrait).includes('交流を示さない'));}
 assert.equal(rows.find(r=>r.id==='shiga-noguchi').kind,'theme');
});
