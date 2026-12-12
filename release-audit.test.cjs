const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),{spawnSync}=require('node:child_process');
const audit=require('./scripts/release-audit.cjs'),root=__dirname;
test('audit counts valid evidence records without treating all stories as reviewed',()=>{
 const errors=[],r=audit.reviewCoverage([{id:'001'},{id:'002'}],[{id:'001-01',personId:'001'},{id:'002-01',personId:'002'}],{'001':{reviewed:['001-01','002-01'],sources:[{name:'Library',url:'https://example.org/'}]}},errors);
 assert.equal(r.episodesWithReviewRecords,1);assert.deepEqual(r.unreviewedIds,['002-01']);assert.equal(errors.length,1);
});
test('missing content produces explicit blockers and no implied release approval',()=>{
 const r={content:{episodes:317,episodesWithReviewRecords:24},portraits:{planned:12,approved:0},scenes:{planned:11,approved:0},audio:{selected:317,approved:0}};
 assert.deepEqual(audit.blockersFor(r).map(b=>b.remaining),[293,12,11,317]);
});
test('runtime rejects pending, wrong-voice, invalid and unapproved audio',()=>{
 const s=fs.readFileSync(path.join(root,'learning.js'),'utf8'),start=s.indexOf('function trackFor(ep)'),end=s.indexOf('\n/* 2026-12-10 v2.6:',start),ctx=vm.createContext({window:{}});
 vm.runInContext(s.slice(start,end),ctx);
 const id='032-01',good={voice:'VOICEVOX:四国めたん',style:'ノーマル',review:'approved',reviewedAt:'2026-12-11T00:00:00Z',hash:'a'.repeat(64),audioSha256:'b'.repeat(64),bytes:2048,file:'audio/'+id+'-'+'a'.repeat(12)+'.mp3'};
 for(const patch of [{review:'pending'},{reviewedAt:'bad'},{reviewedAt:undefined},{audioSha256:'no'},{bytes:100},{voice:'other'},{file:'https://example.org/audio.mp3'}]){
  ctx.window.IJIN_VOICEVOX_AUDIO={[id]:{...good,...patch}};assert.equal(ctx.trackFor({id}),null);
 }
 ctx.window.IJIN_VOICEVOX_AUDIO={[id]:good};assert.equal(ctx.trackFor({id}),good);
});
test('audio release check cannot be bypassed by selecting only one episode',()=>{
 for(const args of [['--check-release','001-01'],['--check-release','--sample'],['--report-json','001-01']]){
  const r=spawnSync(process.execPath,['scripts/generate-metan.cjs',...args],{cwd:root,encoding:'utf8'});assert.notEqual(r.status,0);assert((r.stderr||'').includes('all episodes only'));
 }
});
test('actual repository audit returns consistent inventory without modifying source data',()=>{
 const r=audit.collect();assert.deepEqual(r.integrityErrors,[]);assert.equal(r.content.people,232);assert.equal(r.content.episodes,317);assert.equal(r.content.episodesWithReviewRecords+r.content.unreviewedIds.length,317);assert.equal(r.portraits.planned,12);assert.equal(r.scenes.planned,11);assert.equal(r.audio.selected,317);assert.equal(r.releaseApproved,false);assert(r.localLinksChecked>20);assert(audit.markdown(r).includes('人による確認が必要'));
});
