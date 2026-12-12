'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs');
const {build,inputs,renderGuide}=require('./scripts/build-teacher-topic-guide.cjs');
test('teacher guide is regenerated from current catalogue and evidence',()=>{
 assert.equal(fs.readFileSync('teacher-topic-guide.html','utf8'),build());
});
test('every theme and episode is listed with source review status',()=>{
 const {rows,episodes,evidence}=inputs(),html=renderGuide(rows,episodes,evidence);
 assert.equal((html.match(/class="topic"/g)||[]).length,rows.length);
 assert.equal((html.match(/class="grade"/g)||[]).length,new Set(rows.map(r=>r.gradeId)).size);
 for(const row of rows){
  const part=html.split('id="'+row.gradeId+'-'+row.unitId+'"')[1].split('</article>')[0];
  assert(part.includes('資料照合記録あり '+row.reviewedCount+'話'));
  for(const m of row.members)for(const id of m.episodeIds)assert(part.includes('data-episode="'+id+'"'));
 }
 assert.equal((html.match(/<script\b/g)||[]).length,1);assert.match(html,/<script defer src="teacher-lesson-builder\.js"><\/script>/);assert(!/localStorage|fetch\(/.test(html));assert.match(html,/正式な単元配当ではありません/);
});
test('mislabelled source review is rejected',()=>{
 const {rows,episodes,evidence}=inputs(),copy=JSON.parse(JSON.stringify(rows));
 const m=copy[0].members[0],id=m.episodeIds[0];m.reviewedEpisodeIds=m.reviewedEpisodeIds.includes(id)?m.reviewedEpisodeIds.filter(x=>x!==id):[...m.reviewedEpisodeIds,id];
 assert.throws(()=>renderGuide(copy,episodes,evidence),/mismatch/);
});
test('teacher hub links to the guide',()=>{
 assert.match(fs.readFileSync('teacher-hub.html','utf8'),/href="teacher-topic-guide\.html"/);
});

test('every teacher story link targets the same person and episode',()=>{
 const html=build(),links=[...html.matchAll(/data-episode="([^"]+)"[\s\S]*?<a class="story-link" href="index\.html\?person=([^"&]+)&amp;episode=([^"]+)"/g)];
 assert.equal(links.length,(html.match(/data-episode="/g)||[]).length);
 for(const [,id,person,ep] of links){assert.equal(id,ep);assert.equal(person,id.split('-')[0]);}
});

test('invention and industry themes have reviewed entries and guide counts track live data',()=>{
 const {rows,evidence}=inputs(),stored=JSON.parse(fs.readFileSync('planning/grade-topic-coverage-v281.json','utf8'));
 assert.deepEqual(JSON.parse(JSON.stringify(rows)),stored.rows);
 for(const unitId of ['invent','industry']){
  const row=rows.find(r=>r.unitId===unitId);assert.equal(row.reviewedCount,5);assert.equal(row.pendingCount,0);
 }
 for(const id of ['014-01','014-02','015-01','015-02','N33-01','030-01','030-02'])assert(evidence[id.split('-')[0]].reviewed.includes(id));
});

test('science review batch retains seven verified episode identities',()=>{
 const {rows,evidence}=inputs();
 for(const id of ['006-01','006-02','W01-01','008-01','008-02','007-01','007-02'])assert(evidence[id.split('-')[0]].reviewed.includes(id));
 assert.equal(rows.find(r=>r.unitId==='discover').reviewedCount,10);
 assert.equal(rows.find(r=>r.unitId==='science').reviewedCount,16);
});

test('support, nursing and Edo studies use the revised five exact episodes',()=>{
 const {rows,episodes,evidence}=inputs();
 for(const id of ['061-01','061-02','064-01','064-02','N20-01']){
  const e=episodes.find(x=>x.id===id);
  assert(e,id);assert(evidence[e.personId].reviewed.includes(id));
  assert(evidence[e.personId].sources.length>=2);
  assert.equal(e.bodyHtml.replace(/<ruby>([^<>]+)<rt>[^<>]+<\/rt><\/ruby>/g,'$1'),e.body);
  assert.equal(e.titleHtml.replace(/<ruby>([^<>]+)<rt>[^<>]+<\/rt><\/ruby>/g,'$1'),e.title);
 }
 for(const id of ['kind','edo'])assert.equal(rows.find(r=>r.unitId===id).pendingCount,0);
 assert(rows.find(r=>r.unitId==='society').pendingCount<=6);
 assert.match(episodes.find(e=>e.id==='064-01').body,/下水を修理/);
 assert.match(episodes.find(e=>e.id==='061-01').body,/1歳7か月/);
});

test('medieval and early modern review preserves distinct chronology and evidence',()=>{
 const {rows,episodes,evidence}=inputs();
 for(const id of ['J21-01','023-01','023-02','025-01','025-02']){
  const e=episodes.find(x=>x.id===id);assert(e,id);assert(evidence[e.personId].reviewed.includes(id));
  assert.equal(e.bodyHtml.replace(/<ruby>([^<>]+)<rt>[^<>]+<\/rt><\/ruby>/g,'$1'),e.body);
  assert.equal(e.titleHtml.replace(/<ruby>([^<>]+)<rt>[^<>]+<\/rt><\/ruby>/g,'$1'),e.title);
  assert(evidence[e.personId].sources.length>=2);
 }
 const row=rows.find(r=>r.unitId==='warrior');assert(row.reviewedCount>=6);
 assert.match(episodes.find(e=>e.id==='J21-01').body,/1338年/);
 assert.match(episodes.find(e=>e.id==='023-02').body,/宿泊/);
 assert.match(episodes.find(e=>e.id==='025-02').body,/秀忠が大名たちに武家諸法度/);
});

test('ancient history and Hideyoshi review distinguishes documents, dates and social impacts',()=>{
 const {rows,episodes,evidence}=inputs();
 for(const id of ['022-01','022-02','024-01','024-02']){
  const e=episodes.find(x=>x.id===id);assert(e,id);assert(evidence[e.personId].reviewed.includes(id));assert(evidence[e.personId].sources.length>=2);
  for(const [plain,markup] of [[e.title,e.titleHtml],[e.body,e.bodyHtml]])assert.equal(markup.replace(/<ruby>([^<>]+)<rt>[^<>]+<\/rt><\/ruby>/g,'$1'),plain);
 }
 assert.match(episodes.find(e=>e.id==='022-01').body,/603年.*604年/);
 assert.match(episodes.find(e=>e.id==='022-02').body,/670年の焼失/);
 assert.match(episodes.find(e=>e.id==='024-01').body,/1589年.*検地帳/);
 assert.match(episodes.find(e=>e.id==='024-02').body,/朝鮮の人々に大きな被害/);
 assert.equal(rows.find(r=>r.unitId==='warrior').pendingCount,0);
});

test('rural recovery and science discovery review covers all four episodes and completes two themes',()=>{
 const {rows,episodes,evidence}=inputs();
 for(const id of ['031-01','031-02','N18-01','N13-01']){
  const e=episodes.find(x=>x.id===id);assert(e,id);assert(evidence[e.personId].reviewed.includes(id));assert(evidence[e.personId].sources.length>=2);
  for(const [plain,markup] of [[e.title,e.titleHtml],[e.body,e.bodyHtml]])assert.equal(markup.replace(/<ruby>([^<>]+)<rt>[^<>]+<\/rt><\/ruby>/g,'$1'),plain);
 }
 assert.match(episodes.find(e=>e.id==='031-02').body,/1831年.*用水路/);
 assert.match(episodes.find(e=>e.id==='N18-01').body,/1962年.*1979年/);
 assert.match(episodes.find(e=>e.id==='N13-01').body,/1979年.*1987年.*2015年/);
 for(const id of ['map','discover'])assert.equal(rows.find(r=>r.unitId===id).pendingCount,0);
 assert(evidence.N18.reviewed.includes('N18-02'));assert(evidence.N13.reviewed.includes('N13-02'));
});

test('modern education and politics review preserves authorship and multiple perspectives',()=>{
 const {rows,episodes,evidence}=inputs();
 for(const id of ['029-01','029-02','J71-01']){
  const e=episodes.find(x=>x.id===id);assert(e,id);assert(evidence[e.personId].reviewed.includes(id));assert(evidence[e.personId].sources.length>=3);
  for(const [plain,markup] of [[e.title,e.titleHtml],[e.body,e.bodyHtml]])assert.equal(markup.replace(/<ruby>([^<>]+)<rt>[^<>]+<\/rt><\/ruby>/g,'$1'),plain);
 }
 assert.match(episodes.find(e=>e.id==='029-01').body,/1872年.*小幡篤次郎.*1876年.*1880年/);
 assert.match(episodes.find(e=>e.id==='029-02').body,/1858年.*1868年/);
 assert.match(episodes.find(e=>e.id==='J71-01').body,/1885年.*1889年.*1905年.*外交権を奪い.*1907年/);
 assert.equal(rows.find(r=>r.unitId==='modern').pendingCount,0);
 assert(rows.find(r=>r.unitId==='society').pendingCount<=4);
});

test('literature and art themes have reviewed exact story IDs and distinguish sources, creators and supporters',()=>{
 const {rows,episodes,evidence}=inputs();
 for(const id of ['058-01','058-02','048-01','048-02','045-01','045-02','N35-01']){
  const e=episodes.find(x=>x.id===id);assert(e,id);assert(evidence[e.personId].reviewed.includes(id));assert(evidence[e.personId].sources.length>=1);
  for(const [plain,markup] of [[e.title,e.titleHtml],[e.body,e.bodyHtml]])assert.equal(markup.replace(/<ruby>([^<>]+)<rt>[^<>]+<\/rt><\/ruby>/g,'$1'),plain);
 }
 assert.match(episodes.find(e=>e.id==='045-02').body,/正確な枚数は不明.*複数の作品/);
 assert.match(episodes.find(e=>e.id==='048-01').body,/マリア・アンナ.*姉弟で演奏/);
 assert.match(episodes.find(e=>e.id==='058-01').body,/1924年.*春と修羅.*注文の多い料理店/);
 assert.match(episodes.find(e=>e.id==='N35-01').body,/1951年.*1961年.*1952年.*1963年/);
 for(const id of ['expression','culture'])assert.equal(rows.find(r=>r.unitId===id).pendingCount,0);
});

test('science history review covers theory, observation, model conditions and research collaboration',()=>{
 const {rows,episodes,evidence}=inputs();
 for(const id of ['W06-01','N05-01','N14-01','N17-01','N03-01']){
  const e=episodes.find(x=>x.id===id);assert(e,id);assert(evidence[e.personId].reviewed.includes(id));assert(evidence[e.personId].sources.length>=2);
  for(const [plain,markup] of [[e.title,e.titleHtml],[e.body,e.bodyHtml]])assert.equal(markup.replace(/<ruby>([^<>]+)<rt>[^<>]+<\/rt><\/ruby>/g,'$1'),plain);
 }
 assert.match(episodes.find(e=>e.id==='W06-01').body,/理論から導いた予測/);
 assert.match(episodes.find(e=>e.id==='N05-01').body,/1987年.*11個/);
 assert.match(episodes.find(e=>e.id==='N14-01').body,/1986年.*1996年.*1998年/);
 assert.match(episodes.find(e=>e.id==='N17-01').body,/相対湿度を一定.*2倍.*およそ2度/);
 assert.match(episodes.find(e=>e.id==='N03-01').body,/マクダイアミッド.*ヒーガー/);
 for(const id of ['N05','N14','N17','N03'])assert(evidence[id].reviewed.includes(id+'-02'));
 assert.equal(rows.find(r=>r.unitId==='science').pendingCount,0);
});
