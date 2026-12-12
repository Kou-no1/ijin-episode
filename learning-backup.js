/* Local learning backups. Pure validation/planning only: no storage, DOM, or network.
 * create(catalog).parse(text) accepts the legacy flat version:1 export and the
 * app/schemaVersion envelope. preview(current, parsed, {mode:'merge'|'replace'})
 * returns a detached candidate plus changes/conflicts/exclusions. Only the UI may
 * commit it, after explicit review and a current-state/storage-baseline check.
 */
(function(root){
'use strict';
const VERSION=1, APP='ijin-episode', STORAGE_KEY='ijin-episode-learning-v1';
const LIMITS=Object.freeze({bytes:2*1024*1024,people:2000,episodes:10000,missions:500,comparisonNotes:30,note:500,entry:180,summary:240,depth:16});
const PERSON=/^(?:\d{3}|[A-Z]\d{2})$/, EPISODE=/^(?:\d{3}|[A-Z]\d{2})-\d{2}$/;
const TOKEN=/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,63}$/;
const FIELDS=['grade','unit','last','read','saved','compare','missions','notes','comparisonNotes'];
const REQUIRED=['grade','unit','last','read','saved','compare','notes'];
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const object=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
const copy=o=>JSON.parse(JSON.stringify(o));
const signature=o=>JSON.stringify(o);
const issue=(code,path,message)=>({code,path,message});
function empty(){return {grade:'',unit:'',last:'',read:[],saved:[],compare:[],missions:{},notes:{},comparisonNotes:{}};}
function bytes(text){let n=0;for(const ch of text){const c=ch.codePointAt(0);n+=c<=127?1:c<=2047?2:c<=65535?3:4;if(n>LIMITS.bytes)break;}return n;}
/* JSON.parse alone silently keeps the last duplicate key. Detect ambiguity before use. */
function inspectJSON(text){
 const stack=[];
 for(let i=0;i<text.length;i++){
  const c=text[i];
  if(c==='"'){
   const start=i++;for(;i<text.length;i++){if(text[i]==='\\')i++;else if(text[i]==='"')break;}
   const top=stack[stack.length-1];
   if(top?.keys&&top.key){
    const key=JSON.parse(text.slice(start,i+1));
    if(top.keys.has(key))return issue('duplicate_field','$','同じ項目が複数あります：'+key);
    top.keys.add(key);top.key=false;
   }
  }else if(c==='{'||c==='['){
   stack.push(c==='{'?{keys:new Set(),key:true}:{});
   if(stack.length>LIMITS.depth)return issue('depth','$','入れ子が深すぎるファイルです。');
  }else if(c==='}'||c===']')stack.pop();
  else if(c===','&&stack[stack.length-1]?.keys)stack[stack.length-1].key=true;
 }
 return null;
}
function create(catalog){
 if(!object(catalog)||!['people','episodes','courses','missions'].every(k=>Array.isArray(catalog[k])))throw new TypeError('Backup catalog requires people, episodes, courses, and missions arrays.');
 const people=new Set(),episodes=new Map(),courses=new Map(),units=new Set(),missions=new Map();
 for(const p of catalog.people){if(!p||!PERSON.test(p.id)||people.has(p.id))throw new TypeError('Invalid or duplicate person in backup catalog.');people.add(p.id);}
 for(const e of catalog.episodes){if(!e||!EPISODE.test(e.id)||!people.has(e.personId)||episodes.has(e.id))throw new TypeError('Invalid or duplicate episode in backup catalog.');episodes.set(e.id,e.personId);}
 for(const c of catalog.courses){
  if(!c||!TOKEN.test(c.id)||courses.has(c.id)||!Array.isArray(c.units))throw new TypeError('Invalid course in backup catalog.');
  const ids=new Set();for(const u of c.units){if(!u||!TOKEN.test(u.id)||ids.has(u.id))throw new TypeError('Invalid unit in backup catalog.');ids.add(u.id);units.add(u.id);}courses.set(c.id,ids);
 }
 for(const m of catalog.missions){
  if(!m||!TOKEN.test(m.id)||missions.has(m.id)||!Array.isArray(m.choices))throw new TypeError('Invalid mission in backup catalog.');
  const choices=new Set(m.choices.map(c=>c.id));
  if(choices.size!==m.choices.length||![...choices].every(c=>typeof c==='string'&&TOKEN.test(c))||!choices.has(m.correct))throw new TypeError('Invalid mission choices in backup catalog.');
  missions.set(m.id,{choices,correct:m.correct});
 }
 function validate(raw,requireVersion){
  const errors=[],exclusions=[],state=empty();
  const error=(code,path,message)=>errors.push(issue(code,path,message));
  const exclude=(code,path,message)=>exclusions.push(issue(code,path,message));
  function shape(value,path,allowed,required=[]){
   if(!object(value)){error('shape',path,'オブジェクト形式が必要です。');return false;}
   for(const k of Object.keys(value))if(!allowed.includes(k))error('unknown_field',path+'.'+k,'対応していない項目です。');
   for(const k of required)if(!own(value,k))error('missing_field',path+'.'+k,'必要な項目がありません。');
   return true;
  }
  function string(value,path,max){
   if(typeof value!=='string'){error('type',path,'文字列が必要です。');return false;}
   if(value.length>max){error('text_limit',path,'文字数の上限（'+max+'）を超えています。切り詰めずに読込を中止しました。');return false;}
   return true;
  }
  function id(value,path,pattern,allowEmpty=false){
   if(!string(value,path,64))return false;
   if((allowEmpty&&value==='')||pattern.test(value))return true;
   error('id_format',path,'IDの形式が正しくありません。');return false;
  }
  function list(value,path,pattern,known,max){
   if(!Array.isArray(value)){error('shape',path,'配列形式が必要です。');return [];}
   if(value.length>max){error('record_limit',path,'記録数の上限を超えています。');return [];}
   const seen=new Set(),out=[];
   value.forEach((v,i)=>{
    const p=path+'['+i+']';if(!id(v,p,pattern))return;
    if(seen.has(v)){error('duplicate_id',p,'同じIDが重複しています：'+v);return;}seen.add(v);
    if(!known.has(v)){exclude('unknown_id',p,'現在の図鑑にないIDのため、この記録を取り込みません：'+v);return;}out.push(v);
   });return out;
  }
  if(!shape(raw,'$',requireVersion?['app','schemaVersion','version',...FIELDS]:FIELDS,requireVersion?['version',...REQUIRED]:REQUIRED))return {ok:false,state:null,errors,exclusions};
  if(requireVersion&&raw.version!==VERSION)error('version','$.version','対応しているバックアップはversion: 1だけです。');
  if(requireVersion&&(own(raw,'app')||own(raw,'schemaVersion'))){
   if(raw.app!==APP)error('app','$.app','偉人エピソード図鑑のバックアップではありません。');
   if(raw.schemaVersion!==VERSION)error('schema_version','$.schemaVersion','対応しているschemaVersionは1だけです。');
  }
  const gradeOK=id(raw.grade,'$.grade',TOKEN,true),unitOK=id(raw.unit,'$.unit',TOKEN,true);
  if(gradeOK&&unitOK){
   if(raw.grade===''&&raw.unit!=='')error('unit_without_grade','$.unit','学年・段階が空のときは単元を指定できません。');
   else if(raw.grade!==''&&!courses.has(raw.grade)){
    exclude('unknown_grade','$.grade','現在のおすすめにない学年・段階を取り込みません：'+raw.grade);
    if(raw.unit)exclude('unknown_unit','$.unit','学年・段階が対応していないため単元を取り込みません：'+raw.unit);
   }else{
    state.grade=raw.grade;
    if(raw.unit&&courses.get(raw.grade)?.has(raw.unit))state.unit=raw.unit;
    else if(raw.unit&&units.has(raw.unit))error('unit_owner','$.unit','指定された学年・段階の単元ではありません。');
    else if(raw.unit)exclude('unknown_unit','$.unit','現在のおすすめにない単元を取り込みません：'+raw.unit);
   }
  }
  if(id(raw.last,'$.last',PERSON,true)){
   if(raw.last===''||people.has(raw.last))state.last=raw.last;
   else exclude('unknown_id','$.last','現在の図鑑にない続きの人物を取り込みません：'+raw.last);
  }
  state.read=list(raw.read,'$.read',EPISODE,episodes,LIMITS.episodes);
  state.saved=list(raw.saved,'$.saved',PERSON,people,LIMITS.people);
  state.compare=list(raw.compare,'$.compare',PERSON,people,3);
  if(object(raw.notes)){
   if(Object.keys(raw.notes).length>LIMITS.people)error('record_limit','$.notes','人物メモの数が上限を超えています。');
   else for(const [person,values] of Object.entries(raw.notes)){
    const path='$.notes.'+person;if(!id(person,path,PERSON))continue;
    if(!Array.isArray(values)||values.length>3){error('shape',path,'人物メモは3項目以内の配列が必要です。');continue;}
    const valid=values.map((v,i)=>string(v,path+'['+i+']',LIMITS.note)).every(Boolean);
    if(!people.has(person))exclude('unknown_id',path,'現在の図鑑にない人物のメモを取り込みません：'+person);
    else if(valid)state.notes[person]=values.slice();
   }
  }else error('shape','$.notes','人物メモはオブジェクト形式が必要です。');
  if(own(raw,'missions')){
   if(!object(raw.missions))error('shape','$.missions','ミッション記録はオブジェクト形式が必要です。');
   else if(Object.keys(raw.missions).length>LIMITS.missions)error('record_limit','$.missions','ミッション記録が多すぎます。');
   else for(const [key,value] of Object.entries(raw.missions)){
    const path='$.missions.'+key;if(!id(key,path,TOKEN)||!shape(value,path,['answer','completed','timelineDone'],['answer','completed','timelineDone']))continue;
    const valid=id(value.answer,path+'.answer',TOKEN,true);
    for(const k of ['completed','timelineDone'])if(typeof value[k]!=='boolean')error('type',path+'.'+k,'trueまたはfalseが必要です。');
    const m=missions.get(key);
    if(!m){exclude('unknown_mission',path,'現在の図鑑にないミッション記録を取り込みません：'+key);continue;}
    if(valid&&value.answer!==''&&!m.choices.has(value.answer)){exclude('unknown_choice',path,'対応しない回答IDがあるため、このミッション記録を取り込みません：'+value.answer);continue;}
    if(value.answer===m.correct&&value.completed===false)error('mission_completion',path,'正答の完了記録に矛盾があります。自動補正せずに読込を中止しました。');
    state.missions[key]={answer:value.answer,completed:value.completed,timelineDone:value.timelineDone};
   }
  }
  if(own(raw,'comparisonNotes')){
   if(!object(raw.comparisonNotes))error('shape','$.comparisonNotes','比較ノートはオブジェクト形式が必要です。');
   else if(Object.keys(raw.comparisonNotes).length>LIMITS.comparisonNotes)error('record_limit','$.comparisonNotes','比較ノートは30組以内で取り込んでください。');
   else for(const [key,value] of Object.entries(raw.comparisonNotes)){
    const path='$.comparisonNotes.'+key;
    if(!shape(value,path,['ids','entries','common','difference','transfer'],['ids','entries','common','difference','transfer']))continue;
    const ids=value.ids;
    if(!Array.isArray(ids)||ids.length<2||ids.length>3||!ids.every(v=>typeof v==='string'&&PERSON.test(v))||new Set(ids).size!==ids.length||ids.slice().sort().join('|')!==key||ids.join('|')!==key){error('group_ids',path,'比較ノートの人物IDと並び・組IDが一致しません。');continue;}
    const known=ids.every(v=>people.has(v)),entries={};
    for(const k of ['common','difference','transfer'])string(value[k],path+'.'+k,LIMITS.summary);
    if(shape(value.entries,path+'.entries',ids,ids))for(const person of ids){
     const entry=value.entries[person],p=path+'.entries.'+person;
     if(!shape(entry,p,['episodeId','fact','evidence'],['episodeId','fact','evidence']))continue;
     const valid=id(entry.episodeId,p+'.episodeId',EPISODE,true);
     string(entry.fact,p+'.fact',LIMITS.entry);string(entry.evidence,p+'.evidence',LIMITS.entry);
     let ep=entry.episodeId;
     if(valid&&ep){
      if(episodes.has(ep)&&episodes.get(ep)!==person)error('episode_owner',p+'.episodeId','別の人物の話を根拠として指定しています。');
      else if(!episodes.has(ep)){if(known)exclude('unknown_episode',p+'.episodeId','現在の図鑑にない話との関連付けだけを除外します。文章は保持します：'+ep);ep='';}
     }
     entries[person]={episodeId:ep,fact:entry.fact,evidence:entry.evidence};
    }
    if(!known)exclude('unknown_group',path,'現在の図鑑にない人物を含むため、比較ノート全体を取り込みません：'+key);
    else state.comparisonNotes[key]={ids:ids.slice(),entries,common:value.common,difference:value.difference,transfer:value.transfer};
   }
  }
  return {ok:errors.length===0,state:errors.length?null:state,errors,exclusions};
 }
 function parse(text){
  const fail=e=>({ok:false,state:null,errors:[e],exclusions:[]});
  if(typeof text!=='string')return fail(issue('type','$','JSONファイルの文字列が必要です。'));
  if(text.length>LIMITS.bytes||bytes(text)>LIMITS.bytes)return fail(issue('size','$','2 MiBを超えるバックアップは読み込めません。'));
  const source=text.charCodeAt(0)===0xfeff?text.slice(1):text;let raw;
  try{raw=JSON.parse(source);}catch{return fail(issue('json','$','JSONとして読み取れません。元のファイルを確認してください。'));}
  const ambiguity=inspectJSON(source);if(ambiguity)return fail(ambiguity);
  return validate(raw,true);
 }
 function count(s){return {read:s.read.length,saved:s.saved.length,compare:s.compare.length,notes:Object.keys(s.notes).length,missions:Object.keys(s.missions).length,comparisonNotes:Object.keys(s.comparisonNotes).length};}
 function delta(a,b){
  const out={};
  for(const k of ['read','saved','compare'])out[k]=b[k].filter(id=>!a[k].includes(id)).length;
  for(const k of ['notes','missions','comparisonNotes'])out[k]=Object.keys(b[k]).filter(id=>!own(a[k],id)).length;
  return out;
 }
 function differences(a,b,path='$',out=[]){
  if(signature(a)===signature(b))return out;
  if(object(a)&&object(b)){for(const k of new Set([...Object.keys(a),...Object.keys(b)]))differences(a[k],b[k],path+'.'+k,out);}
  else out.push({path,kind:a===undefined?'added':b===undefined?'removed':'updated',before:a===undefined?null:copy(a),after:b===undefined?null:copy(b)});
  return out;
 }
 function preview(current,parsed,options={}){
  const mode=options.mode===undefined?'merge':options.mode,baseSignature=signature(current);
  const fail=errors=>({ok:false,state:null,errors,exclusions:[],conflicts:[],changes:[],summary:null,baseSignature,mode});
  if(mode!=='merge'&&mode!=='replace')return fail([issue('mode','$','mergeまたはreplaceを指定してください。')]);
  if(!parsed?.ok||!object(parsed.state))return fail(parsed?.errors?.length?copy(parsed.errors):[issue('parse_required','$','有効なファイルを先に読み込んでください。')]);
  const before=validate(current,false),incoming=validate(parsed.state,false);
  if(!before.ok||before.exclusions.length)return fail([...before.errors,...before.exclusions.map(x=>issue('current_state',x.path,'現在の記録を安全に保持できないため適用しません。'+x.message))]);
  if(!incoming.ok||incoming.exclusions.length)return fail([...incoming.errors,...incoming.exclusions.map(x=>issue('changed_input',x.path,'検証後の入力が変更されています。ファイルを読み直してください。'))]);
  const old=before.state,other=incoming.state,next=mode==='replace'?copy(other):copy(old),conflicts=[];
  const conflict=(path,a,b,message,code='kept_current')=>conflicts.push({code,path,message,current:copy(a),incoming:copy(b)});
  function mergeText(a,b,path){if(a===''||a===undefined)return b===undefined?'':b;if(b!==''&&b!==undefined&&a!==b)conflict(path,a,b,'現在の文章・選択を保持します。');return a;}
  if(mode==='merge'){
   if(!old.grade){next.grade=other.grade;next.unit=other.unit;}
   else if(other.grade&&other.grade!==old.grade)conflict('$.grade',{grade:old.grade,unit:old.unit},{grade:other.grade,unit:other.unit},'現在の学年・段階と単元を保持します。');
   else if(other.grade===old.grade)next.unit=mergeText(old.unit,other.unit,'$.unit');
   next.last=mergeText(old.last,other.last,'$.last');
   for(const k of ['read','saved'])next[k]=[...new Set([...old[k],...other[k]])];
   for(const person of other.compare)if(!next.compare.includes(person)){
    if(next.compare.length<3)next.compare.push(person);
    else conflict('$.compare',old.compare,person,'読み比べは3人までのため、この人物は追加しません。','capacity');
   }
   for(const [person,values] of Object.entries(other.notes)){
    if(!own(next.notes,person))next.notes[person]=values.slice();
    else{const currentValues=next.notes[person];next.notes[person]=Array.from({length:Math.max(currentValues.length,values.length)},(_,i)=>mergeText(currentValues[i],values[i],'$.notes.'+person+'['+i+']'));}
   }
   for(const [key,value] of Object.entries(other.missions)){
    if(!own(next.missions,key))next.missions[key]=copy(value);
    else{const prior=next.missions[key];next.missions[key]={answer:mergeText(prior.answer,value.answer,'$.missions.'+key+'.answer'),completed:prior.completed||value.completed,timelineDone:prior.timelineDone||value.timelineDone};}
   }
   for(const [key,value] of Object.entries(other.comparisonNotes)){
    if(!own(next.comparisonNotes,key)){
     if(Object.keys(next.comparisonNotes).length<LIMITS.comparisonNotes)next.comparisonNotes[key]=copy(value);
     else conflict('$.comparisonNotes.'+key,null,value,'比較ノートは30組までのため、この組は追加しません。','capacity');
    }else if(signature(next.comparisonNotes[key])!==signature(value)){
     const blank=n=>['common','difference','transfer'].every(k=>n[k]==='')&&Object.values(n.entries).every(e=>e.episodeId===''&&e.fact===''&&e.evidence==='');
     if(blank(next.comparisonNotes[key]))next.comparisonNotes[key]=copy(value);
     else if(!blank(value))conflict('$.comparisonNotes.'+key,next.comparisonNotes[key],value,'事実と根拠の組合せを崩さないよう、現在の比較ノート全体を保持します。');
    }
   }
  }
  const final=validate(next,false);if(!final.ok||final.exclusions.length)return fail([...final.errors,...final.exclusions]);
  const changes=differences(old,next),beforeCount=count(old),afterCount=count(next),exclusions=Array.isArray(parsed.exclusions)?copy(parsed.exclusions):[];
  return {ok:true,state:next,errors:[],exclusions,conflicts,changes,baseSignature,mode,changed:changes.length>0,
   summary:{before:beforeCount,incoming:count(other),after:afterCount,added:delta(old,next),removed:delta(next,old),changes:changes.length,conflicts:conflicts.length,exclusions:exclusions.length}};
 }
 return Object.freeze({parse,preview,merge:(current,parsed)=>preview(current,parsed,{mode:'merge'}),signature});
}
const api=Object.freeze({VERSION,APP,STORAGE_KEY,LIMITS,create});
if(typeof module==='object'&&module.exports)module.exports=api;else root.IJIN_LEARNING_BACKUP=api;
})(typeof window==='object'?window:globalThis);
