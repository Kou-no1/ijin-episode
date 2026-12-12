'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const API=require('./learning-backup.js');
const people=Array.from({length:10},(_,i)=>({id:String(i+1).padStart(3,'0')}));
const episodes=people.flatMap(p=>[1,2].map(n=>({id:p.id+'-0'+n,personId:p.id})));
const courses=[{id:'g12',units:[{id:'invent'},{id:'kind'}]},{id:'g34',units:[{id:'map'}]}];
const missions=[{id:'turning-001',choices:[{id:'a'},{id:'b'},{id:'c'}],correct:'a'},{id:'turning-002',choices:[{id:'a'},{id:'b'}],correct:'b'}];
const catalog={people,episodes,courses,missions},backup=API.create(catalog);
const clone=x=>JSON.parse(JSON.stringify(x));
const empty=()=>({grade:'',unit:'',last:'',read:[],saved:[],compare:[],missions:{},notes:{},comparisonNotes:{}});
const state=overrides=>Object.assign(empty(),overrides);
const legacy=overrides=>({version:1,...state(overrides)});
const modern=overrides=>({app:'ijin-episode',schemaVersion:1,...legacy(overrides)});
const parse=value=>backup.parse(JSON.stringify(value));
const note=(ids=['001','002'],overrides={})=>({ids:ids.slice(),entries:Object.fromEntries(ids.map(id=>[id,{episodeId:id+'-01',fact:'合成の事実 '+id,evidence:'合成の根拠 '+id}])),common:'共通点',difference:'違い',transfer:'自分の学び',...overrides});
function frozen(value){if(value&&typeof value==='object'){Object.values(value).forEach(frozen);Object.freeze(value);}return value;}
function invalid(value,code){const result=parse(value);assert.equal(result.ok,false);assert.equal(result.state,null);assert(result.errors.some(e=>e.code===code),JSON.stringify(result.errors));return result;}

test('legacy version:1 retains every saved field and never mutates its input',()=>{
 const n=note(),input=legacy({grade:'g12',unit:'invent',last:'002',read:['001-01'],saved:['001','002'],compare:['002','001'],missions:{'turning-001':{answer:'b',completed:true,timelineDone:true}},notes:{'001':['既存メモ','', '<b>自分の文章</b>']},comparisonNotes:{'001|002':n}}),before=JSON.stringify(input);
 const result=parse(input);assert(result.ok);const expected=clone(input);delete expected.version;
 assert.deepEqual(result.state,expected);assert.deepEqual(result.exclusions,[]);assert.equal(JSON.stringify(input),before);
 assert.equal(API.STORAGE_KEY,'ijin-episode-learning-v1');assert.equal(API.VERSION,1);
});
test('new app/schema metadata is checked while legacy optional records stay compatible',()=>{
 assert(parse(modern()).ok);const old=legacy();delete old.missions;delete old.comparisonNotes;
 assert.deepEqual(parse(old).state,empty());
 invalid({...modern(),app:'other-app'},'app');invalid({...modern(),schemaVersion:2},'schema_version');
 invalid({...modern(),schemaVersion:'1'},'schema_version');const half=legacy();half.app='ijin-episode';invalid(half,'schema_version');
});
test('wrong versions and incomplete or foreign envelopes are rejected without a candidate state',()=>{
 for(const version of [0,2,'1',null])invalid({...legacy(),version},'version');
 invalid({version:1},'missing_field');invalid({version:1,state:empty()},'unknown_field');
 for(const value of [null,[],5,'text'])invalid(value,'shape');
 assert.equal(backup.parse('{"broken":').errors[0].code,'json');assert.equal(backup.parse(new Uint8Array()).errors[0].code,'type');
});
test('duplicate JSON members including escaped spellings cannot silently replace records',()=>{
 const text=JSON.stringify(legacy()).replace('"read":[]','"read":[],"rea\\u0064":["001-01"]');
 assert.equal(backup.parse(text).errors[0].code,'duplicate_field');
 const nested=JSON.stringify(legacy()).replace('"notes":{}','"notes":{"001":["残す"],"001":["上書き"]}');
 assert.equal(backup.parse(nested).errors[0].code,'duplicate_field');
});
test('size is a UTF-8 byte limit and deeply nested input is refused',()=>{
 assert.equal(backup.parse(' '.repeat(API.LIMITS.bytes+1)).errors[0].code,'size');
 const multibyte=JSON.stringify({x:'漢'.repeat(Math.floor(API.LIMITS.bytes/3)+1)});assert(multibyte.length<API.LIMITS.bytes);
 assert.equal(backup.parse(multibyte).errors[0].code,'size');
 assert.equal(backup.parse('['.repeat(17)+'0'+']'.repeat(17)).errors[0].code,'depth');
 assert(backup.parse('\ufeff'+JSON.stringify(legacy())).ok);
});
test('unknown fields and prototype-shaped keys are never copied to saved state',()=>{
 invalid({...legacy(),unexpected:true},'unknown_field');
 const unsafe=JSON.stringify(legacy()).replace('"notes":{}','"notes":{"__proto__":["x"]}');
 assert.equal(backup.parse(unsafe).ok,false);assert.equal({}.polluted,undefined);
 const raw=JSON.parse(JSON.stringify(legacy()).replace('"notes":{}','"notes":{},"__proto__":{"polluted":true}'));
 invalid(raw,'unknown_field');assert.equal({}.polluted,undefined);
});
test('array/object/boolean shapes and duplicate IDs are validated rather than normalized away',()=>{
 invalid(legacy({read:'001-01'}),'shape');invalid(legacy({notes:[]}), 'shape');invalid(legacy({notes:{'001':'text'}}),'shape');
 invalid(legacy({read:['001-01','001-01']}),'duplicate_id');invalid(legacy({saved:[1]}),'type');
 invalid(legacy({compare:['001','002','003','004']}),'record_limit');
 invalid(legacy({missions:{'turning-001':{answer:'b',completed:'false',timelineDone:false}}}),'type');
});
test('all text limits are enforced without truncating accepted learner text',()=>{
 const n=note();n.entries['001'].fact='事'.repeat(180);n.entries['002'].evidence='根'.repeat(180);n.common='同'.repeat(240);
 assert(parse(legacy({notes:{'001':['文'.repeat(500)]},comparisonNotes:{'001|002':n}})).ok);
 invalid(legacy({notes:{'001':['文'.repeat(501)]}}),'text_limit');
 const longEntry=clone(n);longEntry.entries['001'].fact+='!';invalid(legacy({comparisonNotes:{'001|002':longEntry}}),'text_limit');
 const longSummary=clone(n);longSummary.common+='!';invalid(legacy({comparisonNotes:{'001|002':longSummary}}),'text_limit');
 invalid(legacy({notes:{'001':['a','b','c','d']}}),'shape');
});
test('well-formed unavailable IDs produce visible exclusions while malformed IDs fail',()=>{
 const result=parse(legacy({last:'999',read:['001-01','999-01'],saved:['001','999'],compare:['999'],notes:{'999':['保管しているメモ']}}));
 assert(result.ok);assert.deepEqual(result.state.read,['001-01']);assert.deepEqual(result.state.saved,['001']);assert.equal(result.state.last,'');
 assert.equal(result.exclusions.length,5);assert(result.exclusions.every(e=>e.path&&e.message.includes('999')));
 invalid(legacy({saved:['../001']}),'id_format');
});
test('unknown course choices are visible and known units cannot move to another grade',()=>{
 const unknown=parse(legacy({grade:'future',unit:'new-unit'}));assert(unknown.ok);assert.equal(unknown.exclusions.length,2);assert.equal(unknown.state.grade,'');
 const unit=parse(legacy({grade:'g12',unit:'future'}));assert(unit.ok);assert.equal(unit.state.grade,'g12');assert.equal(unit.state.unit,'');assert.equal(unit.exclusions[0].code,'unknown_unit');
 invalid(legacy({grade:'g12',unit:'map'}),'unit_owner');invalid(legacy({grade:'',unit:'invent'}),'unit_without_grade');
});
test('mission shapes, choice IDs and existing completion semantics are retained',()=>{
 const prior={answer:'b',completed:true,timelineDone:false};assert.deepEqual(parse(legacy({missions:{'turning-001':prior}})).state.missions['turning-001'],prior);
 invalid(legacy({missions:{'turning-001':{answer:'a',completed:false,timelineDone:false}}}),'mission_completion');
 invalid(legacy({missions:{'turning-001':{answer:'b'}}}),'missing_field');
 const unknown=parse(legacy({missions:{'turning-999':{answer:'b',completed:false,timelineDone:true},'turning-001':{answer:'old-choice',completed:false,timelineDone:false}}}));
 assert(unknown.ok);assert.deepEqual(unknown.state.missions,{});assert.deepEqual(unknown.exclusions.map(e=>e.code),['unknown_mission','unknown_choice']);
});
test('comparison groups are canonical, complete and tied to the correct episode owner',()=>{
 const three=note(['001','002','003']);assert(parse(legacy({comparisonNotes:{'001|002|003':three}})).ok);
 const foreign=note();foreign.entries['001'].episodeId='002-01';invalid(legacy({comparisonNotes:{'001|002':foreign}}),'episode_owner');
 invalid(legacy({comparisonNotes:{'002|001':note(['002','001'])}}),'group_ids');
 const missing=note();delete missing.entries['002'];invalid(legacy({comparisonNotes:{'001|002':missing}}),'missing_field');
 const extra=note();extra.entries['003']={episodeId:'003-01',fact:'',evidence:''};invalid(legacy({comparisonNotes:{'001|002':extra}}),'unknown_field');
});
test('an unavailable episode removes only its link, not the comparison writing',()=>{
 const n=note();n.entries['001'].episodeId='001-99';const result=parse(legacy({comparisonNotes:{'001|002':n}}));
 assert(result.ok);assert.equal(result.state.comparisonNotes['001|002'].entries['001'].episodeId,'');assert.equal(result.state.comparisonNotes['001|002'].entries['001'].fact,n.entries['001'].fact);
 assert.equal(result.exclusions[0].code,'unknown_episode');assert(result.exclusions[0].message.includes('文章は保持'));
 const unknown=parse(legacy({comparisonNotes:{'001|999':note(['001','999'])}}));assert(unknown.ok);assert.deepEqual(unknown.state.comparisonNotes,{});assert.equal(unknown.exclusions[0].code,'unknown_group');
});
test('merge unions read/saved data, fills blank notes and keeps different existing writing',()=>{
 const current=frozen(state({read:['001-01'],saved:['001'],notes:{'001':['手元の文','','残す']}}));
 const parsed=frozen(parse(legacy({read:['001-01','002-01'],saved:['002'],notes:{'001':['違う文','取り込む',''],'002':['新しい文']}})));
 const before=JSON.stringify(current),input=JSON.stringify(parsed),review=backup.preview(current,parsed);
 assert(review.ok);assert.equal(review.mode,'merge');assert.deepEqual(review.state.read,['001-01','002-01']);assert.deepEqual(review.state.saved,['001','002']);
 assert.deepEqual(review.state.notes['001'],['手元の文','取り込む','残す']);assert.deepEqual(review.state.notes['002'],['新しい文']);
 assert.equal(review.conflicts.length,1);assert.equal(review.conflicts[0].path,'$.notes.001[0]');
 assert.equal(JSON.stringify(current),before);assert.equal(JSON.stringify(parsed),input);assert.equal(review.baseSignature,backup.signature(current));
 assert.equal(review.summary.added.read,1);assert.equal(review.summary.added.notes,1);assert.equal(review.summary.removed.notes,0);
});
test('merge preserves the current grade/unit pair and recent person; blank selections can be filled',()=>{
 const current=state({grade:'g12',unit:'invent',last:'001'}),parsed=parse(legacy({grade:'g34',unit:'map',last:'002'}));
 const review=backup.merge(current,parsed);assert(review.ok);assert.equal(review.state.grade,'g12');assert.equal(review.state.unit,'invent');assert.equal(review.state.last,'001');assert.equal(review.conflicts.length,2);
 const blank=backup.merge(empty(),parsed);assert.equal(blank.state.grade,'g34');assert.equal(blank.state.unit,'map');
 const unit=backup.merge(state({grade:'g12'}),parse(legacy({grade:'g12',unit:'kind'})));assert.equal(unit.state.unit,'kind');
});
test('mission merge preserves achievements and reports different retained answers',()=>{
 const current=state({missions:{'turning-001':{answer:'b',completed:false,timelineDone:true}}});
 const incoming=parse(legacy({missions:{'turning-001':{answer:'a',completed:true,timelineDone:false},'turning-002':{answer:'b',completed:true,timelineDone:false}}}));
 const review=backup.merge(current,incoming);assert(review.ok);
 assert.deepEqual(review.state.missions['turning-001'],{answer:'b',completed:true,timelineDone:true});assert.equal(review.conflicts[0].path,'$.missions.turning-001.answer');assert.equal(review.summary.added.missions,1);
});
test('comparison notes merge atomically so facts cannot be attached to another episode',()=>{
 const existing=note(),incoming=note();incoming.entries['001']={episodeId:'001-02',fact:'別の話の事実',evidence:'別の根拠'};incoming.common='別の組合せ';
 const current=state({comparisonNotes:{'001|002':existing}}),review=backup.merge(current,parse(legacy({comparisonNotes:{'001|002':incoming}})));
 assert(review.ok);assert.deepEqual(review.state.comparisonNotes['001|002'],existing);assert.equal(review.conflicts.length,1);assert.equal(review.conflicts[0].path,'$.comparisonNotes.001|002');assert.equal(review.changed,false);
 const blank=note(['001','002'],{entries:{'001':{episodeId:'',fact:'',evidence:''},'002':{episodeId:'',fact:'',evidence:''}},common:'',difference:'',transfer:''});
 const filled=backup.merge(state({comparisonNotes:{'001|002':blank}}),parse(legacy({comparisonNotes:{'001|002':incoming}})));
 assert.deepEqual(filled.state.comparisonNotes['001|002'],incoming);
});
test('selection and notebook limits preserve current records and report skipped additions',()=>{
 const capped=backup.merge(state({compare:['001','002','003']}),parse(legacy({compare:['004']})));
 assert.deepEqual(capped.state.compare,['001','002','003']);assert.equal(capped.conflicts[0].code,'capacity');
 const pairs=[];for(let i=0;i<people.length;i++)for(let j=i+1;j<people.length;j++)pairs.push([people[i].id,people[j].id]);
 const existing=Object.fromEntries(pairs.slice(0,30).map(ids=>[ids.join('|'),note(ids)]));
 const more=Object.fromEntries(pairs.slice(29,32).map(ids=>[ids.join('|'),note(ids)]));
 const review=backup.merge(state({comparisonNotes:existing}),parse(legacy({comparisonNotes:more})));
 assert(review.ok);assert.deepEqual(review.state.comparisonNotes,existing);assert.equal(review.conflicts.filter(c=>c.code==='capacity').length,2);
 invalid(legacy({comparisonNotes:Object.fromEntries(pairs.slice(0,31).map(ids=>[ids.join('|'),note(ids)]))}),'record_limit');
});
test('replace is explicit and reports ID additions/removals even when total counts match',()=>{
 const current=state({read:['001-01'],saved:['001'],notes:{'001':['残してある文']}}),incoming=parse(modern({read:['002-01'],saved:['002'],notes:{'002':['取込文']}}));
 const review=backup.preview(current,incoming,{mode:'replace'});assert(review.ok);assert.equal(review.mode,'replace');assert.deepEqual(review.state,incoming.state);
 assert.equal(review.summary.added.read,1);assert.equal(review.summary.removed.read,1);assert.equal(review.summary.added.notes,1);assert.equal(review.summary.removed.notes,1);
 assert(review.changes.some(c=>c.path==='$.notes.001'&&c.kind==='removed'));assert(review.changes.some(c=>c.path==='$.notes.002'&&c.kind==='added'));
 assert.deepEqual(current.notes,{'001':['残してある文']});assert.equal(backup.preview(current,incoming,{mode:'unexpected'}).ok,false);
});
test('invalid parse, invalid current state, and changed input never yield an applicable candidate',()=>{
 const current=state({notes:{'001':['保護する']}}),before=JSON.stringify(current);
 const failed=backup.preview(current,backup.parse('invalid'));assert.equal(failed.ok,false);assert.equal(failed.state,null);
 const invalidCurrent=backup.preview(state({saved:['999']}),parse(legacy()));assert.equal(invalidCurrent.ok,false);assert.equal(invalidCurrent.errors[0].code,'current_state');
 const parsed=parse(legacy());parsed.state.saved.push('999');const changed=backup.preview(current,parsed);assert.equal(changed.ok,false);assert.equal(changed.state,null);
 assert.equal(JSON.stringify(current),before);
});
test('no-op previews, exclusions, and signatures support cancel/stale-preview protection',()=>{
 const current=state({notes:{'001':['そのまま']}}),review=backup.preview(current,parse(legacy({notes:{'001':['そのまま']},saved:['999']})));
 assert(review.ok);assert.equal(review.changed,false);assert.equal(review.changes.length,0);assert.equal(review.summary.exclusions,1);assert.equal(review.exclusions[0].code,'unknown_id');
 const baseline=review.baseSignature;current.notes['001'][0]='プレビュー後の編集';assert.notEqual(backup.signature(current),baseline);
});
test('HTML-like learner writing stays data and the browser module performs no I/O',()=>{
 const forbidden=()=>{throw new Error('Unexpected I/O');},surface={};
 for(const key of ['localStorage','document','fetch','XMLHttpRequest'])Object.defineProperty(surface,key,{get:forbidden});
 const context=vm.createContext({window:surface});vm.runInContext(fs.readFileSync(__dirname+'/learning-backup.js','utf8'),context);
 const browserBackup=surface.IJIN_LEARNING_BACKUP.create(catalog),text='</textarea><script>throw 1</script>';
 const parsed=browserBackup.parse(JSON.stringify(legacy({notes:{'001':[text]}}))),review=browserBackup.preview(empty(),parsed);
 assert(review.ok);assert.equal(review.state.notes['001'][0],text);assert.equal(surface.executed,undefined);
});
test('current app catalog and normalizers accept a synthetic full backup without losing fields',()=>{
 const html=fs.readFileSync(__dirname+'/index.html','utf8'),learning=fs.readFileSync(__dirname+'/learning.js','utf8');
 const load=name=>vm.runInNewContext(html.match(new RegExp('var '+name+' = \\[[\\s\\S]*?\\n\\];'))[0]+'\n'+name);
 const realPeople=load('PEOPLE'),realEpisodes=load('EPISODES');
 const realCourses=vm.runInNewContext(learning.slice(0,learning.indexOf('(function(){'))+'\nIJIN_COURSES');
 const missionAPI=require('./missions.js'),real=API.create({people:realPeople,episodes:realEpisodes,courses:realCourses,missions:missionAPI.missions});
 const ids=realPeople.slice(0,3).map(p=>p.id).sort(),epByPerson=new Map(realPeople.map(p=>[p.id,realEpisodes.filter(e=>e.personId===p.id)]));
 const synthetic=modern({grade:realCourses[0].id,unit:realCourses[0].units[0].id,last:realPeople[0].id,read:realEpisodes.map(e=>e.id),saved:realPeople.map(p=>p.id),compare:ids,
  notes:Object.fromEntries(realPeople.map(p=>[p.id,['合'.repeat(500),'成'.repeat(500),'記'.repeat(500)]])),
  missions:Object.fromEntries(missionAPI.missions.map(m=>[m.id,{answer:m.correct,completed:true,timelineDone:true}])),
  comparisonNotes:{[ids.join('|')]:{ids,entries:Object.fromEntries(ids.map(id=>[id,{episodeId:epByPerson.get(id)[0]?.id||'',fact:'事'.repeat(180),evidence:'根'.repeat(180)}])),common:'同'.repeat(240),difference:'違'.repeat(240),transfer:'学'.repeat(240)}}});
 const text=JSON.stringify(synthetic);assert(Buffer.byteLength(text,'utf8')<API.LIMITS.bytes);
 const parsed=real.parse(text);assert(parsed.ok,JSON.stringify(parsed.errors));assert.deepEqual(parsed.exclusions,[]);
 const start=learning.indexOf('/* Comparison notebook:'),end=learning.indexOf('/* End comparison notebook model. */',start);
 const cleanStart=learning.indexOf('function clean(raw){'),cleanEnd=learning.indexOf('\n}',cleanStart)+2;
 assert(start>=0&&end>start&&cleanStart>=0&&cleanEnd>cleanStart);
 const ctx=vm.createContext({IJIN_COURSES:realCourses,byId:new Map(realPeople.map(p=>[p.id,p])),epByPerson,validEpisode:new Set(realEpisodes.map(e=>e.id)),missionAPI});
 vm.runInContext(learning.slice(start,end)+'\n'+learning.slice(cleanStart,cleanEnd)+'\nthis.clean=clean;',ctx);
 assert.deepEqual(clone(ctx.clean(parsed.state)),parsed.state);
});
