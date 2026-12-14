/* 学年・発達段階別おすすめ。正式な学年配当ではない。 */
const IJIN_COURSES = [
  {
    "id": "g12",
    "label": "小1・小2",
    "description": "人のくふうや、やさしさを見つけよう",
    "units": [
      {
        "id": "invent",
        "label": "ものをつくる",
        "description": "何度もためして、つくり方を考えた人",
        "ids": [
          "014",
          "015",
          "N33"
        ]
      },
      {
        "id": "kind",
        "label": "人を助ける",
        "description": "まわりの人と力を合わせた人",
        "ids": [
          "061",
          "064",
          "001"
        ]
      }
    ]
  },
  {
    "id": "g34",
    "label": "小3・小4",
    "description": "くらしや地域を変えた人をさがそう",
    "units": [
      {
        "id": "map",
        "label": "地図とくらし",
        "description": "土地を調べ、くらしを支える人",
        "ids": [
          "032",
          "031",
          "030"
        ]
      },
      {
        "id": "expression",
        "label": "絵・音楽・物語",
        "description": "作品をつくって思いを伝えた人",
        "ids": [
          "050",
          "058",
          "048"
        ]
      }
    ]
  },
  {
    "id": "g5",
    "label": "小5",
    "description": "発見と発明が社会をどう変えたか考えよう",
    "units": [
      {
        "id": "discover",
        "label": "科学の発見",
        "description": "観察や研究から、新しいことを発見した人",
        "ids": [
          "006",
          "008",
          "002",
          "N18",
          "N13"
        ]
      },
      {
        "id": "industry",
        "label": "発明と産業",
        "description": "技術や仕事でくらしを変えた人",
        "ids": [
          "014",
          "N33",
          "030"
        ]
      }
    ]
  },
  {
    "id": "g6",
    "label": "小6",
    "description": "時代と人のつながりを調べよう",
    "units": [
      {
        "id": "old",
        "label": "古代・平安の文化",
        "description": "昔の政治や文化にかかわった人",
        "ids": [
          "022",
          "053",
          "054"
        ]
      },
      {
        "id": "warrior",
        "label": "武士から江戸へ",
        "description": "時代を変えた武将や文化人",
        "ids": [
          "J21",
          "J22",
          "023",
          "024",
          "025"
        ]
      },
      {
        "id": "edo",
        "label": "江戸の学問",
        "description": "地図や医学、新しい知識を調べる",
        "ids": [
          "032",
          "N20",
          "050"
        ]
      },
      {
        "id": "modern",
        "label": "明治から近代へ",
        "description": "教育や社会のしくみを考えた人",
        "ids": [
          "029",
          "030",
          "J71",
          "001"
        ]
      }
    ]
  },
  {
    "id": "junior",
    "label": "中学生以上",
    "description": "歴史や科学を、根拠と複数の視点から調べよう",
    "units": [
      {
        "id": "science",
        "label": "科学史を読み比べる",
        "description": "同じ時代や分野の研究を比べよう",
        "ids": [
          "006",
          "W01",
          "007",
          "008",
          "W06",
          "N05",
          "N14",
          "N17",
          "N03"
        ]
      },
      {
        "id": "society",
        "label": "社会と人権",
        "description": "社会の課題と人々の働きかけを考えよう",
        "ids": [
          "038",
          "061",
          "064",
          "029",
          "062",
          "066"
        ]
      },
      {
        "id": "culture",
        "label": "文化と表現",
        "description": "作品と時代の関係を考えよう",
        "ids": [
          "053",
          "050",
          "045",
          "048",
          "N35"
        ]
      }
    ]
  }
];
(function(){
'use strict';
const KEY='ijin-episode-learning-v1';
const esc=escapeHtml;
const byId=new Map(PEOPLE.map(p=>[p.id,p]));
const epByPerson=new Map();
EPISODES.forEach(e=>{if(!epByPerson.has(e.personId))epByPerson.set(e.personId,[]);epByPerson.get(e.personId).push(e);});
const validEpisode=new Set(EPISODES.map(e=>e.id));
const missionAPI=window.IJIN_MISSIONS;
const birthAPI=window.IJIN_BIRTH_GALLERY;
const startAPI=window.IJIN_LEARNING_START;
const backupAPI=window.IJIN_LEARNING_BACKUP?.create({people:PEOPLE,episodes:EPISODES,courses:IJIN_COURSES,missions:missionAPI?.missions||[]});
/* Comparison notebook: additive, local-only, independent from single-person notes. */
const COMPARISON_NOTE_LIMIT=30;
const COMPARISON_SUMMARY=[
 ['common','共通点','二人・三人の取り組みや工夫で、似ていることは？'],
 ['difference','違い','時代・目的・方法など、何が違う？'],
 ['transfer','自分の学び','自分の生活や学校で、何を生かせそう？']
];
function comparisonNoteIds(ids,people){
 if(!Array.isArray(ids))return [];
 const clean=[...new Set(ids.filter(id=>typeof id==='string'&&/^(?:\d{3}|[A-Z]\d{2})$/.test(id)&&people.has(id)))].sort();
 return clean.length>=2&&clean.length<=3?clean:[];
}
function comparisonNoteKey(ids,people){return comparisonNoteIds(ids,people).join('|');}
function comparisonText(v,max){return typeof v==='string'?v.slice(0,max):'';}
function comparisonNote(raw,ids,people,episodes){
 const valid=comparisonNoteIds(ids,people);
 if(!valid.length)return null;
 const o=raw&&typeof raw==='object'?raw:{},entries={};
 for(const id of valid){
  const x=o.entries&&Object.hasOwn(o.entries,id)&&o.entries[id]&&typeof o.entries[id]==='object'?o.entries[id]:{};
  const ep=(episodes.get(id)||[]).find(e=>e.id===x.episodeId);
  entries[id]={episodeId:ep?.id||'',fact:comparisonText(x.fact,180),evidence:comparisonText(x.evidence,180)};
 }
 return {ids:valid,entries,common:comparisonText(o.common,240),difference:comparisonText(o.difference,240),transfer:comparisonText(o.transfer,240)};
}
function normalizeComparisonNotes(raw,people,episodes){
 const out={};
 if(!raw||typeof raw!=='object'||Array.isArray(raw))return out;
 for(const [key,value] of Object.entries(raw)){
  if(Object.keys(out).length>=COMPARISON_NOTE_LIMIT)break;
  const ids=comparisonNoteIds(value?.ids,people);
  if(ids.length&&ids.join('|')===key)out[key]=comparisonNote(value,ids,people,episodes);
 }
 return out;
}
function comparisonNoteUpdate(note,id,field,value,people,episodes){
 if(!note)return null;
 const next=comparisonNote(note,note.ids,people,episodes);
 if(!next)return null;
 if(id){
  if(!next.ids.includes(id)||!['fact','evidence','episodeId'].includes(field))return null;
  if(field==='episodeId'){
   if(!(episodes.get(id)||[]).some(e=>e.id===value))return null;
   next.entries[id].episodeId=value;
  }else next.entries[id][field]=comparisonText(value,180);
 }else{
  if(!COMPARISON_SUMMARY.some(x=>x[0]===field))return null;
  next[field]=comparisonText(value,240);
 }
 return next;
}
function comparisonNoteSources(id,entry,evidence){
 const x=evidence&&Object.hasOwn(evidence,id)?evidence[id]:null;
 const reviewed=Boolean(entry?.episodeId&&Array.isArray(x?.reviewed)&&x.reviewed.includes(entry.episodeId));
 const sources=reviewed&&Array.isArray(x.sources)?x.sources.filter(s=>s&&typeof s.name==='string'&&typeof s.url==='string'&&/^https:\/\/[^/\s]+(?:\/|$)/.test(s.url)):[];
 return {reviewed,sources};
}
function comparisonNoteEqual(a,b){return Boolean(a&&b&&JSON.stringify(a)===JSON.stringify(b));}
function comparisonNotebookList(saved,drafts,compare,people,esc){
 const keys=[...new Set([...drafts.keys(),...Object.keys(saved)])].filter(k=>comparisonNoteKey(k.split('|'),people)===k);
 const items=keys.map(k=>{
  const d=drafts.get(k),s=saved[k],dirty=d&&!comparisonNoteEqual(d,s);
  return '<button type="button" class="ijin-notebook-list-card" data-notebook-open="'+esc(k)+'"><strong>'+k.split('|').map(id=>esc(people.get(id).name)).join(' × ')+'</strong><small>'+(dirty?'未保存の下書き':s?'端末に保存済み':'下書き')+'</small></button>';
 }).join('');
 const canStart=Boolean(comparisonNoteKey(compare,people));
 return '<h3>わたしの偉人探究ノート</h3><p>2〜3人の話を読み、事実と根拠、共通点・違い、自分の学びを一つのノートにまとめよう。</p><div class="ijin-notebook-guide"><span>① 読む</span><span>② 根拠を集める</span><span>③ 比べる</span><span>④ 自分の学び</span></div>'+
 (canStart?'<button type="button" class="ijin-network-entry" data-action="notebook-current"><strong>読み比べ中の人物でノートを開く</strong><small>'+compare.map(id=>esc(people.get(id).name)).join(' × ')+'</small></button>':'<button type="button" class="ijin-network-entry" data-action="compare"><strong>読み比べる人物を選ぶ</strong><small>人物のページから2〜3人を読み比べに追加</small></button>')+
 '<h4>保存済みのノート・下書き</h4><p class="ijin-note">保存 '+Object.keys(saved).length+' / '+COMPARISON_NOTE_LIMIT+'組。未保存の下書きはページを閉じると消えます。</p>'+(items||'<p>まだノートはありません。</p>')+'<p class="ijin-note">氏名などの個人情報は書かないでね。ノートは外部に送信しません。</p>';
}
function comparisonNotebookHtml(note,people,episodes,evidence,esc,portrait,status,saved){
 const key=note.ids.join('|');
 const field=(id,field,label,value,max)=>'<label>'+esc(label)+'<textarea rows="3" maxlength="'+max+'" data-notebook-field="'+field+'"'+(id?' data-notebook-person="'+esc(id)+'"':'')+'>'+esc(value)+'</textarea></label>';
 const cards=note.ids.map((id,i)=>{
  const p=people.get(id),entry=note.entries[id],eps=episodes.get(id)||[];
  const src=comparisonNoteSources(id,entry,evidence),selected=eps.find(e=>e.id===entry.episodeId);
  const options=eps.map(e=>'<button type="button" class="ijin-notebook-episode" data-notebook-episode="'+esc(e.id)+'" data-notebook-person="'+esc(id)+'" aria-pressed="'+(entry.episodeId===e.id)+'">'+esc(e.title)+(comparisonNoteSources(id,{episodeId:e.id},evidence).reviewed?'［資料確認］':'')+'</button>').join('');
  return '<article class="ijin-notebook-person"><div class="ijin-notebook-identity">'+portrait(p,68,true,'card')+'<div><small>人物 '+(i+1)+'</small><strong>'+esc(p.name)+'</strong><span>'+esc(p.years||'')+'</span></div></div><h4>参考にする話を選ぶ</h4><div class="ijin-notebook-episodes" role="group" aria-label="'+esc(p.name)+'の話">'+(options||'<p>本文準備中</p>')+'</div>'+
  (selected?'<button type="button" data-notebook-read="'+esc(id)+'" data-notebook-read-episode="'+esc(selected.id)+'">選んだ話を読む</button><p class="ijin-note">'+(src.reviewed?'この話には既存の資料照合記録があります。':'この話は出典の追加確認が必要です。')+'</p>':'<p class="ijin-note">話を選ぶと、その本文に移動できます。</p>')+
  (src.sources.length?'<details><summary>参考資料</summary><ul>'+src.sources.map(s=>'<li><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.name)+'</a></li>').join('')+'</ul></details>':'')+
  field(id,'fact','何に取り組んだ？（事実）',entry.fact,180)+field(id,'evidence','どの記述・資料が根拠？',entry.evidence,180)+'</article>';
 }).join('');
 return '<button type="button" class="ijin-secondary" data-action="notebook">← ノート一覧へ</button><h3>人物を読み比べる探究ノート</h3><p>'+note.ids.map(id=>esc(people.get(id).name)).join(' × ')+'</p><div class="ijin-notebook-guide"><span>① 話を読む</span><span>② 根拠を集める</span><span>③ 比べる</span><span>④ 自分の学び</span></div><h4>人物ごとの事実と根拠</h4><div class="ijin-notebook-grid">'+cards+'</div><h4>比べて考えよう</h4><div class="ijin-notebook-summary">'+COMPARISON_SUMMARY.map(([id,label,hint])=>'<section><h4>'+esc(label)+'</h4>'+field('',id,hint,note[id],240)+'</section>').join('')+'</div><p class="ijin-note">事実と自分の考えを区別しよう。似たテーマ・年代は交流の証拠ではありません。氏名などの個人情報は書かないでね。</p><div class="ijin-adult-actions"><button type="button" data-action="notebook-save">この端末に保存</button><button type="button" data-action="notebook-print">A4に印刷</button>'+(saved?'<button type="button" data-action="notebook-delete">このノートを削除</button>':'')+'</div><p class="ijin-note" role="status" data-notebook-status>'+esc(status||'保存を押すと端末に記録します。未保存でも印刷できます。')+'</p><span hidden data-notebook-key="'+esc(key)+'"></span>';
}
function comparisonNotebookPrint(note,people,episodes,evidence,esc){
 const write=(v,n)=>v.trim()?'<p class="ijin-print-response">'+esc(v)+'</p>':'<div class="ijin-print-lines">'+('<span></span>'.repeat(n))+'</div>';
 const head='<div class="ijin-print-header">まなびたね｜偉人エピソード図鑑　比較探究ノート</div>';
 const names=note.ids.map(id=>esc(people.get(id).name)).join(' × ');
 const columns=note.ids.map((id,i)=>{
  const p=people.get(id),e=note.entries[id],ep=(episodes.get(id)||[]).find(x=>x.id===e.episodeId),s=comparisonNoteSources(id,e,evidence);
  return '<article class="ijin-notebook-paper-person"><h2>人物 '+(i+1)+'｜'+esc(p.name)+'</h2><p>'+esc(p.years||'')+'</p><p><b>参考にした話：</b>'+esc(ep?.title||'＿＿＿＿')+(ep?'（'+esc(ep.id)+'）':'')+'</p><p class="ijin-notebook-paper-source">'+(s.reviewed?'既存資料照合記録あり':'出典の追加確認が必要')+'</p>'+(s.sources.length?'<p class="ijin-notebook-paper-source">参考資料：'+s.sources.map(x=>esc(x.name)).join('／')+'</p>':'')+'<h3>取り組み（事実）</h3>'+write(e.fact,4)+'<h3>記述・資料の根拠</h3>'+write(e.evidence,4)+'</article>';
 }).join('');
 return '<section class="ijin-notebook-paper">'+head+'<h1>事実と根拠を比べよう</h1><p>'+names+'</p><div class="ijin-print-flow"><span>話を読む</span><b>→</b><span>根拠を集める</span><b>→</b><span>比べる</span></div><div class="ijin-notebook-paper-grid" style="--note-cols:'+note.ids.length+'">'+columns+'</div><p class="ijin-print-footer">記録した事実を、本文や参考資料と照らし合わせよう。</p></section><section class="ijin-notebook-paper">'+head+'<h1>自分の考えをまとめよう</h1><p>'+names+'</p>'+COMPARISON_SUMMARY.map(([id,label,hint])=>'<section class="ijin-print-box"><h2>'+esc(label)+'</h2><p>'+esc(hint)+'</p>'+write(note[id],4)+'</section>').join('')+'<p class="ijin-print-footer">答えは一つではありません。事実と自分の考えを区別しよう。</p></section>';
}
/* End comparison notebook model. */

function clean(raw){
 const o=raw&&typeof raw==='object'?raw:{};
 const c=IJIN_COURSES.find(x=>x.id===o.grade);
 const u=c?.units.find(x=>x.id===o.unit);
 const ids=(list,valid)=>Array.isArray(list)?[...new Set(list.filter(x=>typeof x==='string'&&valid.has(x)))]:[];
 const notes={}; if(o.notes&&typeof o.notes==='object') for(const [id,n] of Object.entries(o.notes)){if(byId.has(id)&&Array.isArray(n))notes[id]=n.slice(0,3).map(x=>typeof x==='string'?x.slice(0,500):'');}
 return {grade:c?.id||'',unit:u?.id||'',last:byId.has(o.last)?o.last:'',read:ids(o.read,validEpisode),saved:ids(o.saved,byId),compare:ids(o.compare,byId).slice(0,3),missions:missionAPI?.normalize(o.missions)||{},notes,comparisonNotes:normalizeComparisonNotes(o.comparisonNotes,byId,epByPerson)};
}
let state,storageBaseline;try{storageBaseline=localStorage.getItem(KEY);state=clean(JSON.parse(storageBaseline||'null'));}catch{state=clean(null);}
let storageOK=true,storageConflict=false,view='course',lastFocus=null,lastY=0;
let activeMission='',timelineOrder=[],timelineFeedback='';
let activeSourcePair='';const sourcePairAnswers=new Map();
let sceneGroup='all';
let linkGroup='all',activeLink='',activeTrail='',networkFocus='',networkReturn=false,activeRelationCourse='';const linkAnswers=new Map();
let birthPeriod='',birthRegion='all',birthPage=1;
let historyGroup='all',historyCentury='all',historyDecade='all',historyQuizIndex=0,historyQuizChoice='';
let historyCompareIds=[],historyCompareOrigin='history',activeHistoryJourney='';const historyJourneyAnswers=new Map();
let collectionStatus='all',collectionRegion='all',collectionPageNumber=1,collectionQuery='';
let storyReview='reviewed',storyReading='all',storyScope='all',storyQuery='',storyPageNumber=1;
let notebookKey='',notebookStatus='';const notebookDrafts=new Map();
let backupParsed=null,backupReview=null,backupMode='merge',backupMessage='',backupBusy=false,backupFileName='',backupTicket=0,backupChangeLimit=40;
const birthPageSize=18;
function persist(){try{if(localStorage.getItem(KEY)!==storageBaseline){storageConflict=true;throw new Error('Record changed in another tab');}const serialized=JSON.stringify(state);localStorage.setItem(KEY,serialized);storageBaseline=serialized;storageOK=true;storageConflict=false;}catch{storageOK=false;} const s=document.getElementById('ijin-save-status');if(s)s.textContent=storageOK?'学習記録はこの端末だけに保存します。':storageConflict?'別の画面で記録が変わったため、上書きを止めました。保存したいメモを控えてから画面を開き直してください。':'端末に保存できません。記録はこの画面を閉じると消えることがあります。';}
const nav=document.createElement('section');nav.id='ijin-learning';nav.className='ijin-learning';nav.setAttribute('aria-label','学年と目的から学ぶ');
const listStart=document.getElementById('region-tabs');
listStart.before(nav);
const listing=[listStart,document.querySelector('.tag-cards'),document.querySelector('.toolbar'),grid].filter(Boolean);
function personButton(id,variant='thumb'){const p=byId.get(id);if(!p)return '';const eps=epByPerson.get(id)||[];return '<button type="button" class="ijin-person" data-open="'+esc(id)+'">'+renderPersonPortrait(p,variant==='card'?136:54,true,variant)+'<span><strong>'+p.nameHtml+'</strong><small>'+esc(eps[0]?.title||p.field)+'</small></span><span aria-hidden="true">›</span></button>';}
function personTopics(id){return [...new Set((epByPerson.get(id)||[]).flatMap(e=>e.tags))];}
function similarPeople(p){
 const common=new Set(personTopics(p.id));const generic=new Set(['努力','挑戦','科学','研究','継続','忍耐','勇気','志']);
 return PEOPLE.filter(x=>x.id!==p.id).map(x=>{const shared=personTopics(x.id).filter(t=>common.has(t)&&!generic.has(t));return {p:x,score:shared.length*3+(x.field===p.field?2:0),shared};}).filter(x=>x.score>0).sort((a,b)=>b.score-a.score||a.p.id.localeCompare(b.p.id)).slice(0,4);
}
function collectionSearchText(value){
 return String(value??'').normalize('NFKC').toLowerCase().replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60)).replace(/\s+/g,' ').trim();
}
function collectionModel(people,episodesByPerson,readIds,savedIds=[],evidence={}){
 const read=new Set(Array.isArray(readIds)?readIds:[]),saved=new Set(Array.isArray(savedIds)?savedIds:[]);
 return people.map(p=>{
  const eps=episodesByPerson.get(p.id)||[],readCount=eps.filter(e=>read.has(e.id)).length;
  const reviewedIds=evidence?.[p.id]?.reviewed;
  const reviewed=Array.isArray(reviewedIds)?eps.filter(e=>reviewedIds.includes(e.id)):[];
  const searchable=[p.id,p.name,p.reading,p.legacyName,p.legacyReading,p.field,p.country,p.years,...eps.flatMap(e=>[e.title,e.body,...(Array.isArray(e.tags)?e.tags:[])])].map(collectionSearchText).join(' ');
  return {person:p,total:eps.length,readCount,saved:saved.has(p.id),reviewed:reviewed.length,firstReviewed:reviewed[0]?.id||'',searchable,status:eps.length===0?'empty':readCount===0?'unread':readCount===eps.length?'complete':'reading',firstUnread:eps.find(e=>!read.has(e.id))?.id||'',firstRead:eps.find(e=>read.has(e.id))?.id||'',first:eps[0]?.id||''};
 });
}
function collectionFilter(rows,status,region,query=''){
 const terms=collectionSearchText(query).split(' ').filter(Boolean);
 return rows.filter(r=>(status==='all'||(status==='collected'?r.readCount>0:status==='saved'?r.saved:status==='reviewed'?r.reviewed>0:r.status===status))&&(region==='all'||(region==='japan'?r.person.country==='日本':r.person.country!=='日本'))&&terms.every(t=>r.searchable.includes(t)));
}
function collectionCounts(rows){
 return {total:rows.length,collected:rows.filter(r=>r.readCount>0).length,complete:rows.filter(r=>r.status==='complete').length,reading:rows.filter(r=>r.status==='reading').length,unread:rows.filter(r=>r.status==='unread').length,empty:rows.filter(r=>r.status==='empty').length,episodes:rows.reduce((n,r)=>n+r.total,0),read:rows.reduce((n,r)=>n+r.readCount,0)};
}
function collectionPage(rows,page,size=24){
 const n=Math.max(1,Math.ceil(rows.length/size));const current=Number.isInteger(page)?Math.min(n,Math.max(1,page)):1;
 return {page:current,pages:n,items:rows.slice((current-1)*size,current*size),first:rows.length?(current-1)*size+1:0,last:Math.min(rows.length,current*size)};
}

function currentCollection(){return collectionModel(PEOPLE,epByPerson,state.read,state.saved,window.IJIN_EVIDENCE||{});}
function collectionPortrait(p){
 const api=window.IJIN_PORTRAITS,registry=window.IJIN_PORTRAIT_ASSETS;
 const resolved=api?.resolve(registry,p.id,'card'),art=resolved&&api?.render(p,152,true,'card',registry);
 if(art)return '<div class="ijin-card-portrait">'+art+'<small>'+esc(api.label(resolved.likeness))+'</small></div>';
 return '<div class="ijin-card-portrait ijin-card-portrait--pending"><span aria-hidden="true">'+esc(Array.from(p.name||'?')[0]||'?')+'</span><small>肖像画は準備中</small></div>';
}
function collectionHtml(){
 const rows=currentCollection(),counts=collectionCounts(rows),scoped=collectionFilter(rows,collectionStatus,collectionRegion,collectionQuery),page=collectionPage(scoped,collectionPageNumber);
 const statuses=[['all','すべて',counts.total],['collected','読んだ人物',counts.collected],['reading','読みかけ',counts.reading],['complete','全話を読んだ',counts.complete],['unread','まだ読んでいない',counts.unread],['saved','気になる人物',rows.filter(r=>r.saved).length],['reviewed','資料を照合した話がある',rows.filter(r=>r.reviewed>0).length]];
 const regions=[['all','すべての地域'],['japan','日本'],['foreign','海外・その他']];
 const search='<form class="ijin-card-search" data-card-search role="search" aria-label="偉人カードを検索"><label for="ijin-card-query">名前・よみがな・分野・話の内容から探す</label><div><input id="ijin-card-query" name="query" type="search" maxlength="80" value="'+esc(collectionQuery)+'" placeholder="例：いのうただたか 測量" enterkeyhint="search"><button type="submit">探す</button><button type="button" data-action="card-clear-search">クリア</button></div></form>';
 const filters='<div class="ijin-card-filters" role="group" aria-label="人物カードの絞り込み">'+statuses.map(([id,label,n])=>'<button type="button" data-card-status="'+id+'" aria-pressed="'+(collectionStatus===id)+'"><strong>'+label+'</strong><small>'+n+'人</small></button>').join('')+'</div><div class="ijin-card-filters" role="group" aria-label="地域">'+regions.map(([id,label])=>'<button type="button" data-card-region="'+id+'" aria-pressed="'+(collectionRegion===id)+'">'+label+'</button>').join('')+'</div>';
 const summary='<div class="ijin-card-album-summary"><div><strong>'+counts.collected+' / '+counts.total+'人</strong><small>1話以上読んだ人物</small></div><div><strong>'+counts.read+' / '+counts.episodes+'話</strong><small>読んだよの記録</small></div><div><strong>'+counts.complete+'人</strong><small>全話を読んだ人物</small></div></div><progress class="ijin-card-progress" max="'+Math.max(1,counts.total)+'" value="'+counts.collected+'" aria-label="読んだ人物の記録"></progress><p class="ijin-note">カードは「読んだよ」の記録から自動で表示されます。読むだけで内容を理解したと判定するものではありません。まだ読んでいない人物も自由に開けます。</p>';
 const timelinePeople=new Set(currentHistoryRows().map(r=>r.personId));
 const cards=page.items.map(r=>{const p=r.person,record=r.status==='complete'?'全'+r.total+'話を読んだ':r.status==='reading'?r.readCount+' / '+r.total+'話 読んだ':r.status==='empty'?'本文準備中':'まだ読んでいない';const action=r.status==='complete'?'読み返す':r.status==='reading'?'続きを読む':'人物を読む';
  return '<article class="ijin-album-card" data-card-state="'+r.status+'"><div class="ijin-card-kicker"><span>人物 '+esc(p.id)+'</span><span>'+esc(record)+'</span></div>'+collectionPortrait(p)+'<div class="ijin-card-body"><h4>'+(p.nameHtml||esc(p.name))+'</h4><p>'+esc(p.field||'分野未分類')+'</p><p class="ijin-note">'+esc(p.years||'年代不詳')+'｜'+esc(p.country||'地域不詳')+'</p><progress max="'+Math.max(1,r.total)+'" value="'+r.readCount+'" aria-label="'+esc(p.name+'の読んだ話 '+r.readCount+'/'+r.total)+'"></progress><button type="button" data-card-open="'+esc(p.id)+'">'+action+' ›</button><div class="ijin-card-extras">'+(r.saved?'<p class="ijin-note">★ 気になる人物</p>':'')+(r.reviewed?'<button type="button" data-card-reviewed="'+esc(p.id)+'">資料を照合した話（'+r.reviewed+'話）</button>':'')+(["032","J59","064","062","066","N29","W07","W14","N05","N14","N17","N18","N03","N10","N16","N13","N07"].includes(p.id)&&r.reviewed?'<a class="ijin-worksheet-link" href="print-cards.html?person='+encodeURIComponent(p.id)+'" target="_blank" rel="noopener noreferrer">この人物の探究カード</a>':'')+'<a class="ijin-worksheet-link" href="print-cards.html?set=blank&amp;person='+encodeURIComponent(p.id)+'" target="_blank" rel="noopener noreferrer">自分で調べるカードを印刷</a>'+(timelinePeople.has(p.id)?'<button type="button" data-card-history="'+esc(p.id)+'">年表で比べる</button>':'')+'</div></div></article>';}).join('');
 const paging='<div class="ijin-card-paging"><button type="button" data-card-page="prev" '+(page.page===1?'disabled':'')+'>← 前のページ</button><span role="status">'+page.page+' / '+page.pages+'</span><button type="button" data-card-page="next" '+(page.page===page.pages?'disabled':'')+'>次のページ →</button></div>';
 return '<h3>わたしの偉人カード帳</h3><p>出会った人を並べて、読んだ話をもう一度見てみよう。</p>'+summary+'<a class="ijin-worksheet-link" href="print-cards.html" target="_blank" rel="noopener noreferrer">切り取って学ぶ 偉人探究カード（A4・資料付き17人／記入式232人）</a>'+search+filters+'<p class="ijin-note" role="status">'+(collectionQuery?'「'+esc(collectionQuery)+'」で検索｜':'')+scoped.length+'人が見つかりました。フィルターの人数は図鑑全体の集計です。</p><h4 data-card-results>人物カード '+page.first+'〜'+page.last+' / '+scoped.length+'人</h4>'+(cards?'<div class="ijin-album-grid">'+cards+'</div>'+paging:'<p>この条件の人物はまだいません。別の条件を選んでみよう。</p>')+'<p class="ijin-note">人物カードの番号は図鑑内のIDです。人物の順位や価値を示すものではありません。読了の記録は端末内だけに保存されます。</p>';
}

function birthGalleryHtml(){
 if(!birthAPI)return '<h3>時代別肖像ギャラリー</h3><p>準備中です。</p>';
 const pool=PEOPLE.filter(p=>birthRegion==='all'||(birthRegion==='japan'?p.country==='日本':p.country!=='日本'));
 const groups=birthAPI.groups(pool),current=groups.find(g=>g.id===birthPeriod);
 const filters=[['all','すべて'],['japan','日本'],['foreign','外国']];
 const header='<h3>時代別肖像ギャラリー</h3><p>生まれた年代から人物を見つけ、同じ頃の人を読み比べよう。</p><p class="ijin-note">既存図鑑の生年表記を使用しています。活躍した時代・生涯の全期間を示すものではありません。年代不詳・複数人物は別に表示します。肖像は史料写真ではありません。</p><div class="ijin-birth-filter" role="group" aria-label="地域">'+filters.map(([id,label])=>'<button type="button" data-birth-region="'+id+'" aria-pressed="'+(birthRegion===id)+'">'+label+'</button>').join('')+'</div>';
 const cards='<div class="ijin-era-grid" role="group" aria-label="生まれた年代">'+groups.map(g=>'<button type="button" data-birth-era="'+g.id+'" aria-pressed="'+(birthPeriod===g.id)+'"><strong>'+esc(g.label)+'</strong><small>'+esc(g.description)+'</small><span>'+g.people.length+'項目</span></button>').join('')+'</div>';
 if(!current)return header+cards;
 const n=current.people.length,limit=Math.min(n,birthPage*birthPageSize),items=current.people.slice(0,limit);
 return header+cards+'<h4>'+esc(current.label)+'｜'+n+'項目</h4><p class="ijin-note">生年が分かる人物は古い順です。</p>'+
 (items.length?'<div class="ijin-birth-grid">'+items.map(p=>'<article class="ijin-birth-person"><button type="button" data-open="'+esc(p.id)+'">'+renderPersonPortrait(p,136,true,'card')+'<strong>'+p.nameHtml+'</strong><small>'+esc(p.years)+'</small><small>'+esc(p.field)+'</small></button><button type="button" class="ijin-birth-compare" data-birth-compare="'+esc(p.id)+'" aria-pressed="'+state.compare.includes(p.id)+'" '+(!state.compare.includes(p.id)&&state.compare.length>=3?'disabled':'')+'>'+(state.compare.includes(p.id)?'✓ 比較に追加済み':'読み比べに追加')+'</button></article>').join('')+'</div>':'<p>この地域・年代の人物はありません。別の条件で探してね。</p>')+
 '<p class="ijin-note">表示 '+limit+' / '+n+'項目</p>'+(limit<n?'<button type="button" data-action="birth-more">続きを表示（最大18項目）</button>':'')+'<p class="ijin-note">読み比べ：'+state.compare.length+'/3人</p><button type="button" data-action="compare">選んだ人物を読み比べる</button>';
}
/* Existing evidence-reviewed episodes; dates retain the source's original precision. */
const HISTORY_ARCHIVE=[
  {
    "id": "archive-J59-01",
    "personId": "J59",
    "episodeId": "J59-01",
    "group": "科学と発見",
    "events": [
      {
        "id": "exhibition",
        "year": "1757年",
        "label": "平賀源内の提案を受け、江戸の湯島で薬品会を開く",
        "sourceIndex": 0
      }
    ]
  },
  {
    "id": "archive-J59-02",
    "personId": "J59",
    "episodeId": "J59-02",
    "group": "科学と発見",
    "events": [
      {
        "id": "book",
        "year": "1764年",
        "label": "国立国会図書館に残る『朝鮮人参耕作記』の本の年",
        "sourceIndex": 1
      }
    ]
  },
  {
    "id": "archive-032",
    "personId": "032",
    "episodeId": "032-01",
    "group": "記録と社会",
    "events": [
      {
        "id": "survey-start",
        "year": "1800年",
        "label": "測量を始める",
        "sourceIndex": 0
      },
      {
        "id": "survey-end",
        "year": "1816年",
        "label": "10回の測量を終える",
        "sourceIndex": 0
      },
      {
        "id": "map",
        "year": "1821年",
        "label": "忠敬の死後、仲間が引き継いだ伊能図が完成",
        "sourceIndex": 0
      }
    ]
  },
  {
    "id": "archive-W07",
    "personId": "W07",
    "episodeId": "W07-02",
    "group": "科学と発見",
    "events": [
      {
        "id": "induction",
        "year": "1831年",
        "label": "鉄の輪とコイルを使って電磁誘導を調べる",
        "sourceIndex": 0
      }
    ]
  },
  {
    "id": "archive-064",
    "personId": "064",
    "episodeId": "064-03",
    "group": "記録と社会",
    "events": [
      {
        "id": "hospital",
        "year": "1854年",
        "label": "仲間の看護師たちと傷病者のいる病院へ向かう"
      },
      {
        "id": "letter",
        "year": "1855年",
        "label": "人手の不足と看護を支えるしくみについて手紙を書く",
        "sourceIndex": 1
      }
    ]
  },
  {
    "id": "archive-N16",
    "personId": "N16",
    "episodeId": "N16-02",
    "group": "科学と発見",
    "events": [
      {
        "id": "battery",
        "year": "1985年",
        "label": "リチウムイオン電池の基本となる構造ができる",
        "sourceIndex": 0
      }
    ]
  },
  {
    "id": "archive-N07",
    "personId": "N07",
    "episodeId": "N07-02",
    "group": "科学と発見",
    "events": [
      {
        "id": "mouse",
        "year": "2006年",
        "label": "研究グループがマウスの細胞からiPS細胞を作ったことを報告",
        "sourceIndex": 0
      },
      {
        "id": "human",
        "year": "2007年",
        "label": "人の細胞からiPS細胞を作ったことを報告",
        "sourceIndex": 0
      }
    ]
  },
  {
    "id": "archive-N10",
    "personId": "N10",
    "episodeId": "N10-02",
    "group": "科学と発見",
    "events": [
      {
        "id": "material",
        "year": "1980年代",
        "label": "赤崎勇・天野浩らの窒化ガリウム研究で材料技術が進歩する",
        "sourceIndex": 0
      },
      {
        "id": "nobel",
        "year": "2014年",
        "label": "青色LEDの研究で赤崎勇・天野浩・中村修二がノーベル物理学賞を受賞",
        "sourceIndex": 0
      }
    ]
  },
  {
    "id": "archive-N27",
    "personId": "N27",
    "episodeId": "N27-02",
    "group": "文学と文化",
    "events": [
      {
        "id": "scroll",
        "year": "1778年",
        "label": "芭蕉の文章を書写し挿絵を添えた『奥之細道図』（京都国立博物館所蔵）の制作年",
        "sourceIndex": 0
      }
    ]
  },
  {
    "id": "archive-J23",
    "personId": "J23",
    "episodeId": "J23-02",
    "group": "文学と文化",
    "events": [
      {
        "id": "treatises",
        "year": "室町時代（年はこの教材では特定しない）",
        "label": "世阿弥は能の演技や稽古の心得を伝書に残した",
        "sourceIndex": 1
      }
    ]
  },
  {
    "id": "archive-J69",
    "personId": "J69",
    "episodeId": "J69-02",
    "group": "記録と社会",
    "events": [
      {
        "id": "letter",
        "year": "1858年",
        "label": "江戸へ学びに行く途中、吉田松陰に書簡を送る（安政5年）",
        "sourceIndex": 0
      }
    ]
  },
  {
    "id": "archive-N31",
    "personId": "N31",
    "episodeId": "N31-02",
    "group": "記録と社会",
    "events": [
      {
        "id": "shanghai",
        "year": "1862年",
        "label": "上海への視察に加わる。航海や滞在の記録は『遊清五録』に残る",
        "sourceIndex": 0
      }
    ]
  }
];
function timelineDate(raw){
 const s=typeof raw==='string'?raw.trim():'';
 let m=s.match(/^(\d{4})年$/);
 if(m&&Number(m[1])>=1000)return {kind:'exact',year:Number(m[1]),decade:Math.floor(Number(m[1])/10)*10};
 m=s.match(/^(\d{4})年代(前半|後半)?$/);
 if(m&&Number(m[1])>=1000&&Number(m[1])%10===0)return {kind:'period',year:null,decade:Number(m[1])};
 return {kind:'unplaced',year:null,decade:null};
}
function historySources(source){
 return Array.isArray(source?.sources)?source.sources.filter(s=>s&&typeof s.name==='string'&&s.name.trim()&&typeof s.url==='string'&&/^https:\/\//.test(s.url)):[];
}
function buildCrossTimeline(records,evidence,people,episodes){
 const rows=[],seen=new Set();
 for(const m of records||[]){
  if(!m||typeof m.id!=='string'||typeof m.personId!=='string'||typeof m.episodeId!=='string'||typeof m.group!=='string')continue;
  const source=evidence?.[m.personId],refs=historySources(source);
  if(!people.has(m.personId)||!episodes.get(m.personId)?.some(e=>e.id===m.episodeId)||!Array.isArray(source?.reviewed)||!source.reviewed.includes(m.episodeId)||!refs.length)continue;
  for(const event of Array.isArray(m.events)?m.events:[]){
   if(!event||typeof event.id!=='string'||!event.id.trim()||typeof event.label!=='string'||!event.label.trim()||typeof event.year!=='string'||!event.year.trim())continue;
   const id=m.id+'/'+event.id;if(seen.has(id))continue;
   const preferred=Number.isInteger(event.sourceIndex)?source.sources[event.sourceIndex]:null;
   if(Number.isInteger(event.sourceIndex)&&!refs.includes(preferred))continue;
   seen.add(id);
   rows.push({id,personId:m.personId,episodeId:m.episodeId,group:m.group,dateLabel:event.year,label:event.label,sources:preferred?[preferred]:refs,...timelineDate(event.year)});
  }
 }
 return rows.sort((a,b)=>(a.decade??Infinity)-(b.decade??Infinity)||(a.year??Infinity)-(b.year??Infinity)||a.id.localeCompare(b.id));
}
function filterCrossTimeline(rows,group,decade,century='all'){
 return rows.filter(r=>(group==='all'||r.group===group)&&(century==='all'||(century==='unplaced'?r.decade===null:r.decade!==null&&String(Math.floor(r.decade/100)*100)===century))&&(decade==='all'||(decade==='unplaced'?r.decade===null:String(r.decade)===decade)));
}
function buildHistoryQuiz(rows){
 const specs=[
 ['turning-N05/event-3','turning-N14/event-2'],
 ['turning-062/event-1','turning-066/event-2'],
 ['turning-N03/event-2','turning-N17/event-1'],
 ['turning-N18/event-3','turning-N13/event-4'],
 ['archive-032/survey-start','archive-J59-01/exhibition'],
 ['archive-W07/induction','archive-064/letter'],
 ['archive-N07/mouse','archive-N16/battery'],
 ['archive-N10/nobel','archive-N07/human']
 ];
 const lookup=new Map(rows.map(r=>[r.id,r]));
 return specs.map(ids=>ids.map(id=>lookup.get(id))).filter(p=>p.every(r=>r?.kind==='exact')&&p[0].year!==p[1].year&&p[0].personId!==p[1].personId).map(options=>({options,correct:options[0].year<options[1].year?options[0].id:options[1].id}));
}
const HISTORY_JOURNEYS=[
  {
    "id": "travel-record",
    "title": "旅の記録を読み継ぐ",
    "theme": "旅・文学・歴史",
    "prompt": "旅の出来事は、どんな形で後の人に伝わる？",
    "events": [
      "archive-N27/scroll",
      "archive-J69/letter",
      "archive-N31/shanghai"
    ],
    "question": "絵巻、手紙、日記を比べるときに大切なことは？",
    "choices": [
      "全部が同じ時代に作られたと考える",
      "それぞれの作者・記録したこと・資料の性質を確かめる",
      "絵や日記だけで当時のすべてが分かると考える"
    ],
    "correct": 1,
    "explain": "絵巻は先人の作品を受け継いだ表現、手紙は差出人と宛先のある記録、日記は書き手の観察や考えです。共通するテーマでも、直接の交流を示すわけではありません。",
    "reflection": "自分の見学や旅を伝えるなら、文章・絵・手紙のどれを使い、何を記録したい？"
  },
  {
    "id": "record-society",
    "title": "記録で社会に伝える",
    "theme": "地図・統計・手紙",
    "prompt": "記録は、ほかの人の学びや仕事にどう役立つ？",
    "events": [
      "archive-032/map",
      "archive-064/letter",
      "archive-J69/letter"
    ],
    "question": "これらの資料を比べて考えられることは？",
    "choices": [
      "目的が違っても、記録は情報を伝え、後の人が調べる手がかりになる",
      "全員が直接会って同じ仕事をした",
      "記録が残れば書き手の考えをすべて断定できる"
    ],
    "correct": 0,
    "explain": "伊能図は測量の成果、ナイチンゲールの手紙は必要な支援を伝えた記録、久坂玄瑞の書簡は旅を知る資料です。共通点と歴史上の交流は区別します。",
    "reflection": "学校で調べたことを、地図や表、手紙でほかの人に伝える方法を考えよう。"
  },
  {
    "id": "science-innovation",
    "title": "科学の学びから発明へ",
    "theme": "電気・材料・研究",
    "prompt": "異なる時代の研究は、どんな工夫で新しい技術を支える？",
    "events": [
      "archive-W07/induction",
      "archive-N16/battery",
      "archive-N10/nobel"
    ],
    "question": "ファラデーと吉野彰のつながりについて、相関図で確認できることは？",
    "choices": [
      "二人は同じ研究室で電池を作った",
      "三人は同じ年に一緒に実験した",
      "ファラデーの本が後の吉野の科学への関心に影響した"
    ],
    "correct": 2,
    "explain": "著作を通じた影響は既存の相関図で確認できます。電磁誘導、電池、青色LEDはそれぞれの研究成果であり、年表の並びだけで直接の因果関係を示すものではありません。",
    "reflection": "本や授業で学んだ知識を使って、次にどんなことを調べたい？",
    "requiredRelation": "candle"
  },
  {
    "id": "culture-inheritance",
    "title": "文化を形にして残す",
    "theme": "能・絵巻・旅の記録",
    "prompt": "実演、書物、絵は、何を次の世代に伝える？",
    "events": [
      "archive-J23/treatises",
      "archive-N27/scroll",
      "archive-N31/shanghai"
    ],
    "question": "年が特定できない伝書の記録はどう扱う？",
    "choices": [
      "適当な年を決めて年表に置く",
      "年を特定できない記録として扱い、資料の内容を比べる",
      "年が分からないので資料をすべて捨てる"
    ],
    "correct": 1,
    "explain": "この教材では世阿弥の伝書の特定年を定めていません。年が確定した記録と分け、書物や作品を通じた文化の伝わり方を考えます。",
    "reflection": "発表や作品を後の人に伝えるなら、実演のほかに何を残す？"
  }
];

/* Source-based thematic journeys: separate calendar order from documented relations. */
function historyJourneyModels(specs,rows,relations,people){
 const lookup=new Map(rows.map(r=>[r.id,r])),byRelation=new Map(relations.map(r=>[r.id,r])),seen=new Set();
 return (specs||[]).filter(s=>{
  if(!s||!/^[a-z][a-z0-9-]{0,50}$/.test(s.id)||seen.has(s.id)||![s.title,s.theme,s.prompt,s.question,s.explain,s.reflection].every(x=>typeof x==='string'&&x.trim())||!Array.isArray(s.events)||s.events.length<2||s.events.length>3||new Set(s.events).size!==s.events.length||!s.events.every(id=>lookup.has(id)&&people.has(lookup.get(id).personId))||!Array.isArray(s.choices)||s.choices.length!==3||new Set(s.choices).size!==3||!s.choices.every(x=>typeof x==='string'&&x.trim())||!Number.isInteger(s.correct)||s.correct<0||s.correct>=3)return false;
  const ids=s.events.map(id=>lookup.get(id).personId);if(new Set(ids).size!==ids.length)return false;
  const required=s.requiredRelation?byRelation.get(s.requiredRelation):null;
  if(s.requiredRelation&&(!required||!ids.includes(required.from)||!ids.includes(required.to)))return false;
  seen.add(s.id);return true;
 }).map(s=>{
  const events=s.events.map(id=>lookup.get(id)),ids=events.map(r=>r.personId);
  const exact=events.filter(r=>r.kind==='exact'&&Number.isInteger(r.year)).sort((a,b)=>a.year-b.year||a.id.localeCompare(b.id)),uncertain=events.filter(r=>r.kind!=='exact'||!Number.isInteger(r.year));
  const connections=relations.filter(r=>ids.includes(r.from)&&ids.includes(r.to));
  const gap=exact.length>=2?exact.at(-1).year-exact[0].year:null;
  return {...s,events,ids,exact,uncertain,connections,gap};
 });
}
function journeyAnswer(model,raw,answers){
 if(!model||!/^[012]$/.test(raw))return false;
 answers.set(model.id,Number(raw));return true;
}
function journeyYears(model,people,esc){
 if(!model.exact.length)return '<p>年が確定した記録はありません。</p>';
 const first=model.exact[0].year,last=model.exact.at(-1).year;
 const range=last-first;
 const markers=model.exact.map((r,i)=>'<span class="ijin-journey-dot" style="left:'+(range?((r.year-first)/range*100):50).toFixed(4)+'%"><span>'+(i+1)+'</span></span>').join('');
 return '<div class="ijin-journey-axis" aria-label="確定年の時間間隔"><div class="ijin-journey-endpoints"><span>'+first+'年</span><span>'+last+'年</span></div><div class="ijin-journey-track" aria-hidden="true">'+markers+'</div><ol class="ijin-journey-dates">'+model.exact.map(r=>'<li><b>'+r.year+'年</b>　'+esc(people.get(r.personId).name)+'</li>').join('')+'</ol><p class="ijin-note">'+(model.gap===null?'確定年は1件です。':'最も早い年と遅い年の差：'+model.gap+'年。')+'同じ年の中での前後は示しません。</p></div>';
}
function historyJourneyHtml(models,active,people,kinds,answers,esc,portrait){
 const back='<button type="button" class="ijin-secondary" data-action="journey-back">← ビジュアル年表へ</button>';
 const m=models.find(x=>x.id===active);
 if(!m)return back+'<h3>時代を越える偉人探究</h3><p>同じテーマの異なる時代の記録を比べ、資料から何が分かるか考えよう。</p><p class="ijin-note" role="status">このページで '+models.filter(x=>answers.get(x.id)===x.correct).length+' / '+models.length+' コースの問題を確認済み。</p><div class="ijin-course-grid">'+models.map(x=>'<button type="button" class="ijin-course-card" data-journey-open="'+esc(x.id)+'"><span class="ijin-course-tag">'+esc(x.theme)+'</span><strong>'+esc(x.title)+'</strong><small>'+esc(x.prompt)+'</small><span class="ijin-course-count">'+x.ids.length+'人・'+x.events.length+'記録'+(answers.get(x.id)===x.correct?'｜確認済み':'')+'</span></button>').join('')+'</div><p class="ijin-note">時代の前後やテーマの共通点だけでは、交流や因果関係があったとはいえません。回答はこのページ内だけで保持します。</p>';
 const eventCard=(r,number)=>{const p=people.get(r.personId);return '<article class="ijin-journey-event"><div class="ijin-journey-person">'+portrait(p,54,true,'card')+'<div><small>'+esc(r.dateLabel)+'</small><strong>'+esc(p.name)+'</strong></div></div><p>'+esc(r.label)+'</p><button type="button" data-history-event="'+esc(r.id)+'">本文を読む</button><details><summary>根拠資料を見る</summary><ul>'+r.sources.map(s=>'<li><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.name)+'</a></li>').join('')+'</ul></details></article>';};
 const selected=answers.get(m.id);
 const rel=m.connections.length?m.connections.map(r=>'<div class="ijin-journey-relation"><small>'+esc(kinds[r.kind].label)+'</small><strong>'+esc(people.get(r.from).name)+(r.kind==='theme'?' ┄ ':kinds[r.kind].direction?' → ':' ↔ ')+esc(people.get(r.to).name)+'</strong><p>'+esc(r.title)+'</p><details><summary>関係の根拠資料</summary><ul>'+r.sources.map(([label,url])=>'<li><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a></li>').join('')+'</ul></details></div>').join(''):'<p>この組み合わせの関係は現在の相関図には登録されていません。共通テーマを比べる学習です。</p>';
 return '<button type="button" class="ijin-secondary" data-action="journey-list">← 探究コース一覧</button><h3>'+esc(m.title)+'</h3><p><strong>'+esc(m.prompt)+'</strong></p><h4>確定年の記録を比べる</h4>'+journeyYears(m,people,esc)+'<div class="ijin-journey-events">'+m.exact.map(eventCard).join('')+'</div>'+
 (m.uncertain.length?'<h4>年を一つに決めない記録</h4><p class="ijin-note">確定年の軸には置きません。</p><div class="ijin-journey-events">'+m.uncertain.map(eventCard).join('')+'</div>':'')+
 '<h4>人物関係と共通テーマを区別する</h4>'+rel+'<p class="ijin-note">→ は資料上の影響などの向き、↔ は家族・共同研究、┄ は学習上の比較。時代の前後から関係を追加しません。</p><section class="ijin-mission-panel"><h4>資料を読んで考えよう</h4><p>'+esc(m.question)+'</p><div class="ijin-mission-choices">'+m.choices.map((c,i)=>'<button type="button" data-journey-answer="'+i+'" aria-pressed="'+(selected===i)+'">'+esc(c)+'</button>').join('')+'</div><p role="status" class="ijin-feedback">'+(selected===m.correct?'✓ 正解！ '+esc(m.explain):selected!==undefined?'資料と関係を読み返してみよう。':'答えを選んでね。')+'</p></section><section class="ijin-mission-panel"><h4>自分の考えをまとめる</h4><p>'+esc(m.reflection)+'</p><button type="button" class="ijin-network-entry" data-action="journey-compare"><strong>この3人を比較年表で見る</strong><small>他の出来事も同じ時間軸で比べる</small></button><button type="button" class="ijin-network-entry" data-action="journey-notebook"><strong>この人物たちの探究ノートを開く</strong><small>根拠・共通点・違い・自分の学びをまとめて印刷</small></button></section><p class="ijin-note">既存の読み比べ選択は変更しません。探究ノートには自分で記録し、保存を押すと端末内に保存されます。</p>';
}
function currentHistoryJourneys(){return historyJourneyModels(HISTORY_JOURNEYS,currentHistoryRows(),currentLinks(),byId);}

function currentHistoryRows(){return buildCrossTimeline([...(missionAPI?.missions||[]),...HISTORY_ARCHIVE],window.IJIN_EVIDENCE,byId,epByPerson);}
function historyEventHtml(r){
 const p=byId.get(r.personId);
 const date=r.kind==='exact'?'<time datetime="'+r.year+'">'+esc(r.dateLabel)+'</time>':'<span class="ijin-history-date">'+esc(r.dateLabel)+'</span>';
 const refs='<details class="ijin-history-sources"><summary>参考資料を見る（'+r.sources.length+'件）</summary><ul>'+r.sources.map(s=>'<li><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.name)+'</a></li>').join('')+'</ul><p class="ijin-note">既存エピソードの照合資料です。</p></details>';
 return '<article class="ijin-history-event"><div class="ijin-history-info">'+renderPersonPortrait(p,52,true)+'<div>'+date+'<strong>'+esc(p.name)+'</strong><p>'+esc(r.label)+'</p></div></div><button type="button" data-history-event="'+esc(r.id)+'" aria-label="'+esc(p.name+'：'+r.label+'の話を読む')+'">話を読む ›</button>'+refs+'</article>';
}
function historyQuizHtml(rows){
 const qs=buildHistoryQuiz(rows);if(!qs.length)return '';
 const q=qs[historyQuizIndex%qs.length];
 const selected=q.options.find(r=>r.id===historyQuizChoice),correct=selected?.id===q.correct;
 const option=q.options.map(r=>'<button type="button" data-history-answer="'+esc(r.id)+'" aria-pressed="'+(selected?.id===r.id)+'"><strong>'+esc(byId.get(r.personId).name)+'</strong><small>'+esc(r.label)+'</small></button>').join('');
 const result=correct?'✓ 正解！ '+q.options.slice().sort((a,b)=>a.year-b.year).map(r=>esc(r.dateLabel+'：'+r.label)).join(' → '):selected?'年表を見直して、もう一度考えよう。':'先に起きた出来事を選んでね。';
 return '<section class="ijin-history-quiz"><h4>時代をくらべるミッション '+(historyQuizIndex%qs.length+1)+' / '+qs.length+'</h4><p>年表全体から出題。どちらの出来事が先かな？</p><div class="ijin-history-quiz-options" role="group" aria-label="先に起きた出来事">'+option+'</div><p class="ijin-history-quiz-result" role="status">'+result+'</p>'+(correct?'<button type="button" data-action="history-quiz-next">次の問題へ</button>':'')+'<p class="ijin-note">年の前後だけを問います。出来事の因果関係や人物の交流を意味しません。回答は保存しません。</p></section>';
}
function historyHtml(){
 const rows=currentHistoryRows(),groups=['all',...new Set(rows.map(r=>r.group))],scoped=filterCrossTimeline(rows,historyGroup,'all',historyCentury);
 const centuries=[...new Set(rows.filter(r=>r.decade!==null).map(r=>Math.floor(r.decade/100)*100))].sort((a,b)=>a-b);
 const allDecades=[...new Set(rows.filter(r=>r.decade!==null&&(historyCentury==='all'||String(Math.floor(r.decade/100)*100)===historyCentury)).map(r=>r.decade))].sort((a,b)=>a-b);
 const visible=filterCrossTimeline(rows,historyGroup,historyDecade,historyCentury),unplaced=visible.filter(r=>r.kind==='unplaced');
 const bands=allDecades.map(d=>{const entries=visible.filter(r=>r.decade===d);if(!entries.length)return '';const exact=entries.filter(r=>r.kind==='exact'),period=entries.filter(r=>r.kind==='period');return '<section class="ijin-history-band"><h4>'+d+'年代</h4>'+exact.map(historyEventHtml).join('')+(period.length?'<p class="ijin-note">この年代の記録（特定の年・順序は示しません）</p>'+period.map(historyEventHtml).join(''):'')+'</section>';}).join('');
 const filters='<div class="ijin-history-filters" role="group" aria-label="分野">'+groups.map(g=>'<button type="button" data-history-group="'+esc(g)+'" aria-pressed="'+(historyGroup===g)+'">'+esc(g==='all'?'全分野':g)+'</button>').join('')+'</div>';
 const centuryButtons=['all',...centuries.map(String),'unplaced'].map(c=>'<button type="button" data-history-century="'+c+'" aria-pressed="'+(historyCentury===c)+'"><strong>'+(c==='all'?'すべての時代':c==='unplaced'?'年未確定':c+'〜'+(Number(c)+99)+'年')+'</strong><small>'+filterCrossTimeline(rows,historyGroup,'all',c).length+'件</small></button>').join('');
 const decades=['all',...allDecades.map(String),...(historyCentury==='all'?['unplaced']:[])].map(d=>'<button type="button" data-history-decade="'+d+'" aria-pressed="'+(historyDecade===d)+'"><strong>'+(d==='all'?'全年代':d==='unplaced'?'年未確定':d+'年代')+'</strong><small>'+filterCrossTimeline(scoped,'all',d).length+'件</small></button>').join('');
 return '<h3>時代を旅するビジュアル年表</h3><p>生まれた年ではなく、人物が関わる出来事を年代で読み比べよう。</p><button type="button" class="ijin-history-entry" data-action="journeys"><strong>時代を越える偉人探究</strong><small>旅・記録・発明・文化の4つのテーマ</small></button><button type="button" class="ijin-history-entry" data-action="hc-open"><strong>2〜3人を同じ年表で比べる</strong><small>時代の間隔とつながりを発見する</small></button><p class="ijin-note">既存の出典照合済みエピソードから '+new Set(rows.map(r=>r.personId)).size+'人・'+rows.length+'件を収録。掲載は一部です。年表は年代別の一覧で、時間間隔を縮尺どおりには示しません。同じ年の出来事の前後は未確認です。</p>'+filters+'<h4>100年ごとの時代を選ぶ</h4><div class="ijin-history-decades" role="group" aria-label="100年ごとの時代">'+centuryButtons+'</div>'+(historyCentury==='unplaced'?'':'<h4>年代でくわしく見る</h4><div class="ijin-history-decades" role="group" aria-label="年代">'+decades+'</div>')+'<p class="ijin-note" role="status">'+visible.length+'件を表示中</p>'+historyQuizHtml(rows)+(visible.length?bands+(unplaced.length?'<section class="ijin-history-unplaced"><h4>年を一つに決められない記録</h4><p class="ijin-note">「以降」「その後」など、年を特定できないため年表の位置に置いていません。</p>'+unplaced.map(historyEventHtml).join('')+'</section>':''):'<p>この分野・年代の記録はまだありません。別の条件を選んでね。</p>')+'<a class="ijin-worksheet-link" href="compare-worksheets.html" target="_blank" rel="noopener noreferrer">人物比較ワークで考える（A4）</a>';
}

function historyCompareSelection(ids,rows){
 const allowed=new Set(rows.map(r=>r.personId));
 return Array.isArray(ids)?[...new Set(ids.filter(id=>typeof id==='string'&&allowed.has(id)))].slice(0,3):[];
}
function historyCompareToggle(ids,id,rows){
 const selected=historyCompareSelection(ids,rows);
 if(selected.includes(id))return selected.filter(x=>x!==id);
 return selected.length<3&&rows.some(r=>r.personId===id)?[...selected,id]:selected;
}
function historyCompareModel(ids,rows,relations){
 const selected=historyCompareSelection(ids,rows);
 const chosen=rows.filter(r=>selected.includes(r.personId));
 const exact=chosen.filter(r=>r.kind==='exact'&&Number.isInteger(r.year));
 const years=[...new Set(exact.map(r=>r.year))].sort((a,b)=>a-b);
 const min=years.length?Math.floor(years[0]/10)*10:null;
 const max=years.length?Math.max(min+10,Math.ceil(years[years.length-1]/10)*10):null;
 const lanes=selected.map(personId=>({personId,exact:exact.filter(r=>r.personId===personId),uncertain:chosen.filter(r=>r.personId===personId&&r.kind!=='exact')}));
 const connections=(relations||[]).filter(r=>selected.includes(r.from)&&selected.includes(r.to));
 return {selected,years,min,max,lanes,connections};
}
function historyComparePosition(year,min,max){return Number.isFinite(year)&&Number.isFinite(min)&&Number.isFinite(max)&&max>min&&year>=min&&year<=max?100*(year-min)/(max-min):null;}

function startHistoryCompare(ids,origin){
 historyCompareIds=historyCompareSelection(ids,currentHistoryRows());historyCompareOrigin=origin;view='history-compare';renderNav();focusSourceHeading();
}
function historyCompareHtml(){
 const rows=currentHistoryRows(),model=historyCompareModel(historyCompareIds,rows,currentLinks());
 const choices=[...new Set(rows.map(r=>r.personId))],count=model.selected.length;
 const picker='<div class="ijin-hc-picks" role="group" aria-label="比較する人物を選ぶ">'+choices.map(id=>{const p=byId.get(id),selected=model.selected.includes(id);return '<button type="button" data-hc-person="'+esc(id)+'" aria-pressed="'+selected+'" '+(!selected&&count>=3?'disabled':'')+'>'+renderPersonPortrait(p,52,true)+'<span>'+esc(p.name)+(selected?' ✓':'')+'</span></button>';}).join('')+'</div>';
 const back=historyCompareOrigin==='history-journeys'?'時代を越える偉人探究':historyCompareOrigin==='relation-courses'?'探究コース':historyCompareOrigin==='links'?'人物相関図':historyCompareOrigin==='compare'?'人物読み比べ':historyCompareOrigin==='collection'?'偉人カード帳':'ビジュアル年表';
 const intro='<button type="button" class="ijin-secondary" data-action="hc-back">← '+back+'に戻る</button><h3>2〜3人の出来事を同じ年表で比べる</h3><p>年表に記録がある人物から選んで、いつ何が起きたのかを比べよう。選択はこの画面の間だけ保持し、既存の読み比べ記録は変更しません。</p>'+picker+'<p class="ijin-note" role="status">'+count+' / 3人を選択中</p>';
 if(count<2)return intro+'<p>あと'+(2-count)+'人選ぶと、比較年表が表示されます。</p>';
 const columns=' style="--hc-count:'+count+'"';
 const labels=model.lanes.map(l=>{const p=byId.get(l.personId);return '<div class="ijin-hc-label">'+renderPersonPortrait(p,52,true)+'<strong>'+esc(p.name)+'</strong></div>';}).join('');
 const graph=model.years.length?'<h4>時間の間隔を見てみよう</h4><p class="ijin-note">同じ長さは同じ年数です。点は年が確定した記録だけ。点が近いと重なる場合があります。内容は下の表で確認できます。</p><div class="ijin-hc-chart"><div class="ijin-hc-axis" aria-hidden="true"><span>'+model.min+'年</span><span>'+model.max+'年</span></div>'+model.lanes.map(l=>'<div class="ijin-hc-lane"><strong>'+esc(byId.get(l.personId).name)+'</strong><div class="ijin-hc-track" aria-hidden="true">'+[...new Set(l.exact.map(r=>r.year))].map(y=>'<span class="ijin-hc-dot" style="left:'+historyComparePosition(y,model.min,model.max)+'%"></span>').join('')+'</div></div>').join('')+'</div>':'<p>年が特定できる出来事はまだありません。</p>';
 const cells=records=>records.length?records.map(r=>'<button type="button" class="ijin-hc-event" data-history-event="'+esc(r.id)+'" aria-label="'+esc(byId.get(r.personId).name+' '+r.dateLabel+' '+r.label+'の話を読む')+'">'+esc(r.label)+'<small>本文・資料へ ›</small></button>').join(''):'<span class="ijin-hc-empty">—</span>';
 const table=model.years.length?'<h4>同じ年にどんなことがあった？</h4><div class="ijin-hc-table-wrap" tabindex="0" role="region" aria-label="年ごとの比較表"><table class="ijin-hc-table"><caption class="ijin-note">「—」はこの図鑑で未収録。何も起きなかったという意味ではありません。</caption><thead><tr><th scope="col">年</th>'+model.lanes.map(l=>'<th scope="col">'+esc(byId.get(l.personId).name)+'</th>').join('')+'</tr></thead><tbody>'+model.years.map(y=>'<tr><th scope="row">'+y+'年</th>'+model.lanes.map(l=>'<td>'+cells(l.exact.filter(r=>r.year===y))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':'';
 const uncertain=model.lanes.some(l=>l.uncertain.length)?'<h4>年が特定できない記録</h4><div class="ijin-hc-uncertain"'+columns+'>'+model.lanes.map(l=>'<section><strong>'+esc(byId.get(l.personId).name)+'</strong>'+(l.uncertain.length?l.uncertain.map(r=>'<p><span class="ijin-note">'+esc(r.dateLabel)+'</span><br>'+esc(r.label)+'</p><button type="button" class="ijin-secondary" data-history-event="'+esc(r.id)+'">本文・資料へ</button>').join(''):'<p class="ijin-note">未収録</p>')+'</section>').join('')+'</div>':'';
 const connections='<h4>人物のつながりも調べよう</h4>'+(model.connections.length?model.connections.map(r=>'<button type="button" class="ijin-hc-connection" data-hc-link="'+esc(r.id)+'"><small>'+esc(LINK_KINDS[r.kind].label)+'</small><strong>'+esc(r.title)+'</strong><small>'+esc(byId.get(r.from).name)+' '+(r.kind==='theme'?'┄':LINK_KINDS[r.kind].direction?'→':'↔')+' '+esc(byId.get(r.to).name)+'</small></button>').join(''):'<p>この組合せの関係は相関図に登録されていません。</p>')+'<p class="ijin-note">年が近いだけでは、交流や因果関係があったとはいえません。「学習上の比較」は実際の交流とは別です。</p>';
 return intro+'<div class="ijin-hc-labels"'+columns+'>'+labels+'</div>'+graph+table+uncertain+connections+'<a class="ijin-worksheet-link" href="compare-worksheets.html" target="_blank" rel="noopener noreferrer">固定4テーマの人物比較ワーク（A4）</a>';
}


function currentNotebook(){
 if(!notebookKey)return null;
 const ids=notebookKey.split('|');
 return notebookDrafts.get(notebookKey)||state.comparisonNotes[notebookKey]||comparisonNote(null,ids,byId,epByPerson);
}
function openComparisonNotebook(key){
 if(!key||comparisonNoteKey(key.split('|'),byId)!==key)return;
 notebookKey=key;notebookStatus='';view='notebook';renderNav();focusSourceHeading();
}
function notebookHtml(){
 const note=currentNotebook();
 return note?comparisonNotebookHtml(note,byId,epByPerson,window.IJIN_EVIDENCE||{},esc,renderPersonPortrait,notebookStatus,Boolean(state.comparisonNotes[notebookKey])):comparisonNotebookList(state.comparisonNotes,notebookDrafts,state.compare,byId,esc);
}
function updateNotebook(id,field,value){
 const next=comparisonNoteUpdate(currentNotebook(),id,field,value,byId,epByPerson);
 if(!next)return false;
 notebookDrafts.set(notebookKey,next);notebookStatus=comparisonNoteEqual(next,state.comparisonNotes[notebookKey])?'端末に保存済み':'未保存の下書きです。保存を押してください。';
 const target=nav.querySelector('[data-notebook-status]');if(target)target.textContent=notebookStatus;return true;
}
function saveNotebook(){
 const n=currentNotebook();if(!n)return;
 if(!state.comparisonNotes[notebookKey]&&Object.keys(state.comparisonNotes).length>=COMPARISON_NOTE_LIMIT){notebookStatus='保存できる組数は30組です。不要な保存済みノートを削除してから保存してください。';}
 else{
  const previous=state.comparisonNotes;
  state.comparisonNotes={...previous,[notebookKey]:n};persist();
  if(storageOK){notebookDrafts.delete(notebookKey);notebookStatus='この端末に保存しました。';}
  else{state.comparisonNotes=previous;notebookDrafts.set(notebookKey,n);notebookStatus='端末に保存できませんでした。印刷するか、ページを閉じる前に内容を控えてください。';}
 }
 renderNav();nav.querySelector('[data-action="notebook-save"]')?.focus({preventScroll:true});
}
function deleteNotebook(){
 if(!state.comparisonNotes[notebookKey]||!window.confirm('この組み合わせの探究ノートと下書きを削除しますか？'))return;
 const previous=state.comparisonNotes,next={...previous};delete next[notebookKey];state.comparisonNotes=next;persist();
 if(!storageOK){state.comparisonNotes=previous;notebookStatus='端末から削除できませんでした。';renderNav();return;}
 notebookDrafts.delete(notebookKey);notebookKey='';notebookStatus='';renderNav();focusSourceHeading();
}

function compareHtml(){
 const pp=state.compare.map(id=>byId.get(id)).filter(Boolean);
 const printLink=(pp.length>=2?'<button type="button" class="ijin-network-entry" data-action="notebook-current"><strong>この人物たちで探究ノートを作る</strong><small>事実・根拠・共通点・自分の学びをまとめる</small></button>':'')+'<button type="button" class="ijin-history-entry" data-action="hc-from-compare"><strong>選んだ人物を同じ年表で比べる</strong><small>年表に記録がある人物を比較できます</small></button><a class="ijin-worksheet-link" href="compare-worksheets.html" target="_blank" rel="noopener noreferrer">2人の資料を読み比べる 学習プリント（4テーマ・児童用／解答用）</a>';
 if(!pp.length)return '<h3>人物を読み比べる</h3><p>人物のページで「読み比べに追加」を押すと、3人まで並べられます。</p>'+printLink;
 return '<h3>人物を読み比べる（'+pp.length+'/3）</h3><p>時代、分野、話の題名を見比べて、共通点や違いを考えよう。生没年は既存資料の表記です。</p>'+printLink+'<div class="ijin-compare-grid">'+pp.map(p=>'<article class="ijin-compare-card">'+personButton(p.id,'card')+'<dl><dt>生きた時代</dt><dd>'+esc(p.years)+'</dd><dt>国・地域</dt><dd>'+esc(p.country)+'</dd><dt>分野</dt><dd>'+esc(p.field)+'</dd><dt>キーワード</dt><dd>'+esc(personTopics(p.id).slice(0,8).join('・'))+'</dd><dt>読める話</dt><dd>'+epByPerson.get(p.id).map(ep=>'<span class="ijin-compare-episode">'+esc(ep.title)+'</span>').join('')+'</dd></dl><button type="button" data-compare-remove="'+esc(p.id)+'">読み比べから外す</button></article>').join('')+'</div><p>考えるヒント：何を変えようとした？ どんな人と協力した？ 時代が違うと何が変わる？</p>';
}
function missionHtml(){
 if(!missionAPI)return '<h3>人生の転機</h3><p>準備中です。</p>';
 const m=missionAPI.get(activeMission);
 if(!m)return '<h3>人生の転機を読み解く</h3><p>資料を読んで、発見や工夫の理由を考えよう。本人になりきるゲームではなく、事実をもとに学ぶミッションです。</p><a class="ijin-worksheet-link" href="turning-worksheets.html" target="_blank" rel="noopener noreferrer">人生の転機 学習プリント（A4・児童用／解答用）</a><a class="ijin-worksheet-link" href="compare-worksheets.html" target="_blank" rel="noopener noreferrer">人物比較ワーク（2人の年表と資料を比べる）</a>'+['科学と発見','記録と社会'].map(group=>'<h4>'+group+'</h4><div class="ijin-mission-list">'+missionAPI.missions.filter(x=>x.group===group).map(x=>{const p=byId.get(x.personId),r=state.missions[x.id]||{};return '<button type="button" class="ijin-mission-card" data-mission="'+esc(x.id)+'">'+renderPersonPortrait(p,54,true)+'<span><strong>'+esc(p.name)+'｜'+esc(x.title)+'</strong><small>'+(r.completed&&r.timelineDone?'✓ 2つの活動を完了':r.completed?'根拠を確認済み':'転機を調べる')+'</small></span><span aria-hidden="true">›</span></button>';}).join('')+'</div>').join('');
 const p=byId.get(m.personId),r=state.missions[m.id]||{},answered=m.choices.find(c=>c.id===r.answer),correct=answered?.id===m.correct,chosen=timelineOrder.map(id=>m.events.find(e=>e.id===id)).filter(Boolean);
 const remaining=m.events.filter(e=>!timelineOrder.includes(e.id)).slice().reverse();
 const allDone=timelineOrder.length===m.events.length;
 return '<button type="button" data-action="mission-list" class="ijin-secondary">← ミッション一覧に戻る</button><h3>'+esc(p.name)+'｜'+esc(m.title)+'</h3><p class="ijin-note">資料に基づく学習問題。事実の順序や説明を考えます。</p><a class="ijin-worksheet-link" href="turning-worksheets.html?mission='+encodeURIComponent(m.id)+'" target="_blank" rel="noopener noreferrer">この人物の学習プリントを開く</a><div class="ijin-mission-panel"><h4>1. 何が起きたのかな？</h4><p>'+esc(m.scenario)+'</p><button type="button" data-mission-read="'+esc(m.id)+'">本文と資料を読む</button><h4>2. 根拠を考えよう</h4><p>'+esc(m.prompt)+'</p><div class="ijin-mission-choices">'+m.choices.map(c=>'<button type="button" data-mission-answer="'+c.id+'" aria-pressed="'+(r.answer===c.id)+'">'+esc(c.label)+'</button>').join('')+'</div>'+(answered?'<div class="ijin-feedback" role="status"><strong>'+(correct?'✓ 根拠に合っています':'もう一度、資料と照らし合わせてみよう')+'</strong><p>'+esc(m.explanation)+'</p></div>':'')+'</div><div class="ijin-mission-panel"><h4>3. 出来事を古い順に並べよう</h4><p>出来事を押すと順番が決まります。選んだカードを押すと戻せます。</p><ol class="ijin-timeline-chosen">'+chosen.map(e=>'<li><button type="button" data-timeline-remove="'+e.id+'">'+esc(e.label)+'（取り消す）</button></li>').join('')+'</ol><div class="ijin-mission-choices">'+remaining.map(e=>'<button type="button" data-timeline-add="'+e.id+'">'+esc(e.label)+'</button>').join('')+'</div><button type="button" data-action="timeline-check" '+(allDone?'':'disabled')+'>順番をたしかめる</button><p class="ijin-feedback" role="status">'+esc(timelineFeedback)+'</p>'+(timelineFeedback.startsWith('✓')?'<ol class="ijin-verified-events">'+m.events.map(e=>'<li><strong>'+esc(e.year)+'</strong> '+esc(e.label)+'</li>').join('')+'</ol>':'')+'</div><button type="button" data-action="mission-next">次の転機を読む</button>';
}
function startMission(id){if(!missionAPI?.get(id))return;activeMission=id;timelineOrder=[];timelineFeedback='';view='mission';renderNav();const h=nav.querySelector('.ijin-recs h3');if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true});h.scrollIntoView({block:'start',behavior:'auto'});}}
const SCENE_TOPICS = [
  {
    "id": "032-02",
    "personId": "032",
    "group": "history",
    "label": "測量隊の仕事"
  },
  {
    "id": "W07-02",
    "personId": "W07",
    "group": "science",
    "label": "電磁誘導の実験"
  },
  {
    "id": "W14-02",
    "personId": "W14",
    "group": "science",
    "label": "周期表と未知の元素"
  },
  {
    "id": "064-03",
    "personId": "064",
    "group": "history",
    "label": "統計で社会を変える"
  },
  {
    "id": "002-02",
    "personId": "002",
    "group": "science",
    "label": "医学研究と人材育成"
  },
  {
    "id": "N29-02",
    "personId": "N29",
    "group": "art",
    "label": "夜の光と影"
  },
  {
    "id": "N16-02",
    "personId": "N16",
    "group": "science",
    "label": "電池の発明を支える工夫"
  },
  {
    "id": "N27-02",
    "personId": "N27",
    "group": "art",
    "label": "文章と絵で旅を伝える"
  },
  {
    "id": "J23-02",
    "personId": "J23",
    "group": "art",
    "label": "舞台と伝書に残る芸"
  },
  {
    "id": "N31-02",
    "personId": "N31",
    "group": "history",
    "label": "海外視察の記録を読む"
  },
  {
    "id": "J69-02",
    "personId": "J69",
    "group": "history",
    "label": "手紙から学びの旅を調べる"
  }
];
function sceneCatalog(topics,people,episodes,registry,api){
 const out=[],seen=new Set();
 const epById=new Map(episodes.map(e=>[e.id,e]));
 const ids=[...topics,...Object.keys(registry||{}).filter(id=>!topics.some(t=>t.id===id)).map(id=>({id,personId:id.split('-')[0],group:'other',label:''}))];
 for(const t of ids){
  if(!/^(?:\d{3}|[A-Z]\d{2})-\d{2}$/.test(t.id)||seen.has(t.id))continue;
  const person=people.get(t.personId),ep=epById.get(t.id);
  if(!person||!ep||ep.personId!==person.id)continue;
  const scene=api?.resolve(registry,t.id)||null;
  // Unknown entries are shown only if they have passed the public resolver.
  if(!scene&&!topics.some(x=>x.id===t.id))continue;
  seen.add(t.id);out.push({...t,person,ep,scene});
 }
 return out;
}
function sceneCatalogHtml(rows,group,esc,portrait){
 const filters=[['all','すべて'],['science','科学と発明'],['history','歴史と社会'],['art','美術'],['other','その他']];
 const filtered=group==='all'?rows:rows.filter(r=>r.group===group);
 const approved=rows.filter(r=>r.scene).length;
 const filterHtml=filters.filter(([id])=>id==='all'||rows.some(r=>r.group===id)).map(([id,label])=>'<button type="button" data-scene-group="'+esc(id)+'" aria-pressed="'+(group===id)+'">'+esc(label)+'</button>').join('');
 const cards=filtered.map(r=>{
  const label=r.label||r.ep.title||r.person.name;
  const approved=!!r.scene;
  const thumb=approved?'<div class="ijin-scene-card-thumb"><img data-scene-thumb src="'+esc(r.scene.main.path)+'" alt="'+esc(r.scene.alt)+'" width="'+r.scene.main.width+'" height="'+r.scene.main.height+'" loading="lazy" decoding="async"><p hidden class="ijin-note ijin-scene-missing">画像を読み込めません。本文は読めます。</p></div>':'<div class="ijin-scene-card-preview">'+portrait(r.person,100,true,'card')+'<span>場面イラスト準備中</span></div>';
  return '<article class="ijin-compare-card ijin-scene-catalog-card">'+thumb+'<p class="ijin-scene-card-label">'+(approved?'AI再構成画・観察教材':'本文・資料')+'</p><h4>'+esc(r.person.name)+'</h4><p>'+esc(label)+'</p><button type="button" data-scene-episode="'+esc(r.id)+'" class="ijin-secondary">'+(approved?'場面を観察する':'手がかりを探究する')+'</button><a class="ijin-worksheet-link" href="scene-worksheets.html?scene='+encodeURIComponent(r.id)+'" target="_blank" rel="noopener noreferrer">観察ワークを印刷する</a></article>';
 }).join('');
 return '<h3>歴史の現場を探検する</h3><p>研究、発明、美術などの場面から、人々の工夫を見つけよう。</p><p class="ijin-note">公開できる観察イラスト '+approved+'件／学べる場面 '+rows.length+'件。イラストは史料写真ではありません。画像が準備中でも4つの手がかりと理解クイズで探究できます。</p><div class="ijin-scene-filters" role="group" aria-label="場面のテーマ">'+filterHtml+'</div><div class="ijin-compare-grid ijin-scene-catalog-grid">'+(cards||'<p>このテーマの教材は準備中です。</p>')+'</div>';
}
function currentSceneRows(){return sceneCatalog(SCENE_TOPICS,byId,EPISODES,window.IJIN_SCENE_ASSETS,window.IJIN_SCENE_GALLERY);}
/* Verified relationships: explicit type and source; thematic comparisons are not historical contact. */
const LINK_KINDS = {
  "mentor": {
    "label": "師弟関係",
    "connector": "師から弟子へ",
    "direction": true
  },
  "book": {
    "label": "本を通じた影響",
    "connector": "著作から学ぶ",
    "direction": true
  },
  "collaboration": {
    "label": "共同研究",
    "connector": "共同研究",
    "direction": false
  },
  "family": {
    "label": "家族と文化",
    "connector": "親子",
    "direction": false
  },
  "theme": {
    "label": "学習上の比較",
    "connector": "共通テーマ",
    "direction": false
  },
  "research": {
    "label": "研究成果の継承",
    "connector": "研究成果を受け継ぐ",
    "direction": true
  },
  "support": {
    "label": "文化・活動の後援",
    "connector": "活動を支える",
    "direction": true
  }
};
const LINK_ROWS = [
  {
    "id": "candle",
    "kind": "book",
    "from": "W07",
    "to": "N16",
    "title": "一冊の科学書が、未来の研究者へ",
    "story": "吉野彰は子どものころ、先生から薦められたファラデーの『ロウソクの科学』に影響を受けたと語っています。2020年には吉野自身がこの本を題材に高校生へ授業を行いました。二人は直接会ったわけではありません。",
    "sources": [
      [
        "科学技術振興機構：ファラデーに学ぶ科学",
        "https://scienceportal.jst.go.jp/stories/20191203_01/"
      ],
      [
        "東京工業大学：吉野彰さんの特別授業",
        "https://www.titech.ac.jp/news/2020/047705"
      ],
      [
        "吉野彰さんのインタビュー：教育出版 Educo 53号",
        "https://www.kyoiku-shuppan.co.jp/educo/files/Educo53_forHP.pdf#page=2"
      ]
    ],
    "q": "二人のつながりを最も正しく表すのは？",
    "choices": [
      "同じ研究室で電池を開発した",
      "本を通じて科学への関心が受け継がれた",
      "ファラデーが吉野に直接授業をした"
    ],
    "correct": 1,
    "why": "ファラデーの著作が、時代を超えて吉野の学びに影響しました。",
    "transfer": "自分が読んだ本の中で、もっと調べたくなったことを一つ考えよう。"
  },
  {
    "id": "koch-kitasato",
    "kind": "mentor",
    "from": "W29",
    "to": "002",
    "title": "国を越えて医学を学ぶ",
    "story": "北里柴三郎はドイツへ留学し、ローベルト・コッホに師事しました。帰国後も医学研究や研究者の育成に取り組みました。",
    "sources": [
      [
        "北里大学医学部：歴史",
        "https://www.kitasato-u.ac.jp/med/about/history.html"
      ],
      [
        "北里大学：北里とコッホの絆",
        "https://park.kitasato-u.ac.jp/article/Master_RobertKoch"
      ],
      [
        "国立国会図書館：北里柴三郎",
        "https://www.ndl.go.jp/portrait/datas/259"
      ]
    ],
    "q": "北里はどのようにコッホから学んだ？",
    "choices": [
      "ドイツに留学して研究を学んだ",
      "同じ学校の小学生として学んだ",
      "二人が生きた時代は全く重ならなかった"
    ],
    "correct": 0,
    "why": "北里はドイツでコッホに師事し、細菌学の研究に取り組みました。",
    "transfer": "別の国の研究者から学ぶと、どんなことが広がるかな？"
  },
  {
    "id": "ransui-genai",
    "kind": "mentor",
    "from": "J59",
    "to": "019",
    "title": "江戸時代の本草学を受け継ぐ",
    "story": "田村藍水の門下には平賀源内がいました。1757年には源内の提案を受け、藍水が江戸で薬品会を開きました。物産を集めて調べる学びが二人をつないでいます。",
    "sources": [
      [
        "国立国会図書館：本草学者の業績",
        "https://www.ndl.go.jp/jikihitsu/part1/s3_1/"
      ],
      [
        "国立国会図書館：人物紹介",
        "https://www.ndl.go.jp/nature/v1"
      ]
    ],
    "q": "薬品会を開くきっかけになったのは？",
    "choices": [
      "二人が外国に旅行したこと",
      "源内が藍水の師だったこと",
      "弟子の源内が提案したこと"
    ],
    "correct": 2,
    "why": "資料では、源内の発案を藍水が受け入れたと紹介されています。師と弟子の間でも提案や発見を共有できます。",
    "transfer": "身近な自然や道具を持ち寄って、みんなで特徴を比べる会を考えよう。"
  },
  {
    "id": "blue-led",
    "kind": "collaboration",
    "from": "N10",
    "to": "N11",
    "title": "材料の研究から新しい光へ",
    "story": "赤崎勇と天野浩は名古屋大学で青色LEDにつながる材料研究を進めました。2014年には中村修二とともにノーベル物理学賞を受賞しました。共同受賞したことだけで、三人全員が同じ研究室で共同研究したとは判断できません。",
    "sources": [
      [
        "名古屋大学：青色LEDのIEEE Milestone認定",
        "https://www.nagoya-u.ac.jp/info/press/ledieee_milestone.html"
      ],
      [
        "JST：青色LED研究特集",
        "https://www.jst.go.jp/topics/nobel/2014/index.html"
      ]
    ],
    "q": "二人の研究についていえることは？",
    "choices": [
      "すべての研究が一人で行われた",
      "材料を研究する必要がなかった",
      "共同研究によって青色LEDにつながる材料の研究が進んだ"
    ],
    "correct": 2,
    "why": "赤崎と天野は協力して材料の研究を進めました。発明を支えた研究者それぞれの役割も調べてみましょう。",
    "transfer": "身近なLEDを使った製品を一つ探し、材料を研究する意味を考えよう。"
  },
  {
    "id": "hokusai-oi",
    "kind": "family",
    "from": "050",
    "to": "N29",
    "title": "親子でも違う表現を生み出す",
    "story": "葛飾応為は葛飾北斎の娘で、自身も絵師として活動しました。応為の作品には光と影の対比が印象的なものがあります。親子であることと、個々の作品の作者が誰かということは別に考える必要があります。",
    "sources": [
      [
        "太田記念美術館：吉原格子先之図",
        "https://www.ukiyoe-ota-muse.jp/yoshiwarakoushi/"
      ]
    ],
    "q": "二人の作品を調べるときに大切なことは？",
    "choices": [
      "親子でも一人一人の作品の特徴や作者を資料で確かめる",
      "親子ならすべて同じ人の作品と考える",
      "二人の絵は必ず同じ表現だと考える"
    ],
    "correct": 0,
    "why": "応為は北斎とは異なる作風も持つ絵師です。家族関係だけで作品の作者を決めることはできません。",
    "transfer": "二つの絵を選び、色や光、構図の共通点と違いを説明しよう。"
  },
  {
    "id": "records",
    "kind": "theme",
    "from": "032",
    "to": "064",
    "title": "記録を見える形にして社会へ",
    "story": "伊能忠敬の測量は地図の作成に、ナイチンゲールの統計は病院の改善を求める活動に役立ちました。別々の時代・場所・目的の仕事ですが、集めた情報を整理して伝えるという学びの共通点があります。",
    "sources": [
      [
        "国土地理院：伊能図",
        "https://service.gsi.go.jp/kochizu/app/about/inoutaizu_saisyokuzu"
      ],
      [
        "総務省統計局：ナイチンゲールと統計",
        "https://www.stat.go.jp/naruhodo/15_episode/episode/nightingale.html"
      ]
    ],
    "q": "この二人の関係として、資料から確認できるのは？",
    "choices": [
      "直接会って調査を行った",
      "情報を記録して分かりやすく伝えるという共通点がある",
      "同じ地図を共同で完成させた"
    ],
    "correct": 1,
    "why": "これは学習上の比較です。二人の交流を確認したという意味ではありません。",
    "transfer": "学校の中で調べたことを、地図やグラフで伝える方法を考えよう。"
  },
  {
    "id": "davy-faraday",
    "kind": "mentor",
    "from": "W19",
    "to": "W07",
    "title": "講演のノートから研究の道へ",
    "story": "製本の仕事をしていたファラデーはデービーの科学講演を聞き、まとめたノートを送りました。1813年、英国王立研究所で助手となり、デービーのもとで研究の経験を積みました。",
    "sources": [
      [
        "英国王立研究所：Michael Faraday's research and work",
        "https://www.rigb.org/explore-science/explore/collection/michael-faradays-research-and-work"
      ],
      [
        "英国王立研究所：Humphry Davy",
        "https://www.rigb.org/explore-science/explore/person/sir-humphry-davy-1778-1829"
      ]
    ],
    "q": "ファラデーが研究の道に進む手がかりになったものは？",
    "choices": [
      "講演を聞き、自分でまとめたノート",
      "未来の電池の実物",
      "科学の勉強をすべてやめること"
    ],
    "correct": 0,
    "why": "講演から学び、ノートにまとめたことが研究の機会につながりました。",
    "transfer": "今日学んだことを一つ、あとで読み返せるように記録しよう。"
  },
  {
    "id": "kitasato-shiga",
    "kind": "mentor",
    "from": "002",
    "to": "003",
    "title": "新しい医学研究を担う人を育てる",
    "story": "北里柴三郎は帰国後に研究所を設立し、研究者の育成にも取り組みました。その門下生の一人、志賀潔は1897年に赤痢菌を発見しました。",
    "sources": [
      [
        "北里大学薬学部：学祖 北里柴三郎",
        "https://www.kitasato-u.ac.jp/pharm/faculty/kitasato/"
      ],
      [
        "北里柴三郎記念博物館：北里柴三郎の生涯",
        "https://www.kitasato.ac.jp/jp/kinen-shitsu/shibasaburo/lifetime.html"
      ]
    ],
    "q": "北里が研究者を育てたことは、何につながった？",
    "choices": [
      "研究はすべて同じ結果になった",
      "研究する人が減った",
      "門下生が新しい研究に取り組む機会が広がった"
    ],
    "correct": 2,
    "why": "研究者を育てることは、次の発見や社会への貢献を支えることにつながります。",
    "transfer": "自分が身につけた知識を、ほかの人に伝える方法を考えよう。"
  },
  {
    "id": "brahe-kepler",
    "kind": "research",
    "from": "W33",
    "to": "W34",
    "title": "観測の記録から惑星の法則へ",
    "story": "ティコ・ブラーエは望遠鏡が使われる前の時代に、精密な天体観測を続けました。助手となったケプラーは、ブラーエの残した観測記録を用いて惑星の運動を分析し、惑星の運動の法則を導きました。",
    "sources": [
      [
        "NASA：惑星運動の歴史",
        "https://science.nasa.gov/earth/earth-observatory/planetary-motion/"
      ]
    ],
    "q": "ケプラーが惑星の運動を考える手がかりにしたものは？",
    "choices": [
      "自分の予想だけ",
      "ブラーエが集めた天体観測の記録",
      "後世の宇宙探査機"
    ],
    "correct": 1,
    "why": "積み重ねた観測記録が、法則を見つけるための根拠になりました。",
    "transfer": "月の見える位置などを毎日記録すると、何を調べられそうかな？"
  },
  {
    "id": "kepler-newton",
    "kind": "research",
    "from": "W34",
    "to": "008",
    "title": "惑星の動きの規則から、その理由へ",
    "story": "ケプラーは惑星の運動を法則として表しました。ニュートンはその法則を手がかりに、万有引力と運動の法則によって惑星がどのように動くかを説明しました。二人が直接研究したことを示す関係ではありません。",
    "sources": [
      [
        "NASA：Orbits and Kepler’s Laws",
        "https://science.nasa.gov/solar-system/orbits-and-keplers-laws/"
      ],
      [
        "NASA：惑星運動の歴史",
        "https://science.nasa.gov/earth/earth-observatory/planetary-motion/"
      ]
    ],
    "q": "ケプラーとニュートンの研究の違いは？",
    "choices": [
      "ニュートンは惑星の運動を重力などの法則で説明した",
      "二人とも観測や数学を使わなかった",
      "ニュートンは惑星が動かないと証明した"
    ],
    "correct": 0,
    "why": "ケプラーが見いだした運動の規則を、ニュートンはさらに運動と重力の法則で説明しました。",
    "transfer": "観察して分かった規則と、その理由を説明することの違いを考えよう。"
  },
  {
    "id": "basho-buson",
    "kind": "book",
    "from": "055",
    "to": "N27",
    "title": "旅の文章が、時代を越えて絵巻になる",
    "story": "松尾芭蕉の『奥の細道』を、後の時代の俳人・画家である与謝蕪村が書き写し、旅の場面などを描いた絵を添えました。京都国立博物館には1778年の作品が残ります。二人は直接会ったのではなく、文章と作品を通じたつながりです。",
    "sources": [
      [
        "京都国立博物館：奥之細道図",
        "https://knmdb.kyohaku.go.jp/980.html"
      ],
      [
        "逸翁美術館：奥の細道画巻",
        "https://archives.hankyu-bunka.or.jp/digi-emaki/index.html"
      ]
    ],
    "q": "蕪村は芭蕉の作品をどのように受け継いだ？",
    "choices": [
      "芭蕉と一緒に旅をした",
      "文章を書き写し、自分の絵を添えた",
      "芭蕉の作品をすべて絵だけにした"
    ],
    "correct": 1,
    "why": "蕪村による絵巻では、芭蕉の文章と蕪村の挿絵を一緒に見ることができます。",
    "transfer": "好きな文章を一つ選び、その場面を絵にするなら何を描く？",
    "reviewedAt": "2026-12-11"
  },
  {
    "id": "hokusai-hiroshige",
    "kind": "theme",
    "from": "050",
    "to": "051",
    "title": "二人の浮世絵から旅と風景を読み取る",
    "story": "北斎の『冨嶽三十六景』は富士山を題材にし、広重の『東海道五十三次』は東海道の旅や暮らしを描いています。どちらも江戸時代の風景版画です。ここでは作品の題材と表現を比べ、二人が共同制作したとは考えません。",
    "sources": [
      [
        "MOA美術館：冨嶽三十六景と東海道五十三次",
        "https://www.moaart.or.jp/event/tennrannkai-2021-hokusai/"
      ],
      [
        "国土交通省関東地方整備局：浮世絵",
        "https://www.ktr.mlit.go.jp/chiiki/chiiki00000104.html"
      ]
    ],
    "q": "二人の作品を比べるとき、資料から分かるのは？",
    "choices": [
      "同じ工房で全部の作品を共同制作した",
      "すべて同じ場所から富士山を描いた",
      "異なる題材や構図で江戸時代の風景を表した"
    ],
    "correct": 2,
    "why": "二つのシリーズにはそれぞれ異なる題材や構図があります。共通の分野で活躍したことは、共同制作の証拠ではありません。",
    "transfer": "二つの風景画を選び、人物の大きさや見る場所の違いを調べよう。",
    "reviewedAt": "2026-12-11"
  },
  {
    "id": "murasaki-sei",
    "kind": "theme",
    "from": "053",
    "to": "054",
    "title": "宮廷での経験が、異なる文学作品へ",
    "story": "紫式部は一条天皇の中宮彰子に仕え、『紫式部日記』などを書きました。清少納言は同じ天皇の中宮定子に仕え、その生活を背景に『枕草子』を書きました。宮廷を題材とする作品を比べる学習であり、二人が直接会ったことを示す関係ではありません。",
    "sources": [
      [
        "五島美術館：紫式部日記絵巻",
        "https://www.gotoh-museum.or.jp/collection/shikibu/"
      ],
      [
        "国文学研究資料館：枕草子",
        "https://school.nijl.ac.jp/etenji/bungakushi/contents/detail/detail02-02_008.html"
      ],
      [
        "国立国会図書館レファレンス協同データベース：二人の面会について",
        "https://crd.ndl.go.jp/reference/entry/reference/show?id=1000346756&page=ref_view"
      ]
    ],
    "q": "二人の関係を説明するなら、どれが適切？",
    "choices": [
      "別々の后に仕え、それぞれの作品に宮廷の生活を記した",
      "同じ作品を二人で書いた",
      "いつも同じ場所で働いていた"
    ],
    "correct": 0,
    "why": "紫式部は彰子、清少納言は定子に仕えています。作品の共通点と、直接の交流が確認できるかは別の問題です。",
    "transfer": "日記と随筆にはどんな違いがあるか、文章を読んで比べよう。",
    "reviewedAt": "2026-12-11"
  },
  {
    "id": "shoin-takasugi",
    "kind": "mentor",
    "from": "033",
    "to": "N31",
    "title": "松下村塾で学んだ高杉晋作",
    "story": "幕末、吉田松陰が指導した松下村塾に高杉晋作が入門しました。塾では多くの若者が学び、後にそれぞれ異なる活動をしました。松陰が塾生の学びを支えたことと、塾生が後に行ったすべての行動を師が決めたということは別です。",
    "sources": [
      [
        "国立国会図書館：吉田松陰",
        "https://www.ndl.go.jp/portrait/datas/217"
      ],
      [
        "萩市観光協会：高杉晋作",
        "https://www.hagishi.com/oidemase/greatman/takasugishinsaku"
      ]
    ],
    "q": "松陰と高杉の関係を資料から説明すると？",
    "choices": [
      "同じ時代の絵師だった",
      "松陰が指導する塾で高杉が学んだ",
      "高杉が松陰の師だった"
    ],
    "correct": 1,
    "why": "松下村塾での師弟関係が資料から確認できます。後の政治や社会への関わり方は、個別の資料を調べましょう。",
    "transfer": "人から学んだことを自分の考えに生かすには、何が大切だろう？",
    "reviewedAt": "2026-12-11"
  },
  {
    "id": "shoin-kusaka",
    "kind": "mentor",
    "from": "033",
    "to": "J69",
    "title": "小さな学びの場から、多くの門弟へ",
    "story": "久坂玄瑞は吉田松陰が教えた松下村塾の門弟の一人です。山口県の文化財資料は、高杉晋作や久坂玄瑞などがこの塾で学んだことと、当時の塾の建物が保存されていることを紹介しています。学んだ場所と人物の関係を史料で調べる手がかりになります。",
    "sources": [
      [
        "山口県文化財：松下村塾",
        "https://bunkazai.pref.yamaguchi.lg.jp/sp/bunkazai/summary.asp?mid=10001"
      ],
      [
        "国立国会図書館：吉田松陰",
        "https://www.ndl.go.jp/portrait/datas/217"
      ]
    ],
    "q": "松下村塾の建物や資料を調べると、何を考える手がかりになる？",
    "choices": [
      "門弟のすべての考えを断定できる",
      "建物だけで全員の会話が分かる",
      "誰が学んだかや、学びの場の様子を考えられる"
    ],
    "correct": 2,
    "why": "残された建物と人物に関する記録を合わせると、学びの場を調べられます。ただし、すべての会話や心情が分かるわけではありません。",
    "transfer": "学校の学びの様子を後の人に伝えるには、どんな記録を残す？",
    "reviewedAt": "2026-12-11"
  },
  {
    "id": "yoshimitsu-noh",
    "kind": "support",
    "from": "J22",
    "to": "J23",
    "title": "舞台芸術を支えた将軍と能の担い手",
    "story": "室町幕府の将軍足利義満は、観阿弥と世阿弥の父子の猿楽能を見た後、二人の活動を後援しました。世阿弥はさまざまな芸能の表現を取り入れ、能の芸術性を高めました。後援した人物と、作品や芸能を作り上げた人物の役割は異なります。",
    "sources": [
      [
        "日本芸術文化振興会：能の大成・世阿弥の登場",
        "https://www2.ntj.jac.go.jp/dglib/contents/learn/edc12/rekishi/taisei/index.html"
      ],
      [
        "日本芸術文化振興会：能の大成の詳細",
        "https://www2.ntj.jac.go.jp/dglib/contents/learn/edc12/rekishi/taisei/r_taisei_detail.html"
      ]
    ],
    "q": "足利義満と観阿弥・世阿弥の役割はどう違う？",
    "choices": [
      "義満は活動を後援し、観阿弥・世阿弥は能を発展させた",
      "義満がすべての能を一人で作った",
      "観阿弥・世阿弥が将軍として義満を任命した"
    ],
    "correct": 0,
    "why": "資料では義満による後援と、観阿弥・世阿弥の芸能の活動が区別されています。文化の発展には表現者と支える人が関わります。",
    "transfer": "学校の発表会なら、発表する人と支える人にはどんな役割がある？",
    "reviewedAt": "2026-12-11"
  },
  {
    "id": "shiga-noguchi",
    "kind": "theme",
    "from": "003",
    "to": "001",
    "title": "病気の原因を調べる二つの研究",
    "story": "志賀潔は赤痢菌の発見を報告し、野口英世は黄熱病の原因を調べました。野口の黄熱病を細菌が起こすという仮説は後に否定されました。現在の医学では黄熱はウイルスによる病気とされています。二人の研究を比べる学習上のつながりであり、共同研究をしたという意味ではありません。",
    "sources": [
      [
        "山元町歴史民俗資料館：志賀潔博士の功績と年譜",
        "https://www.town.yamamoto.miyagi.jp/site/museum/163.html"
      ],
      [
        "医学史論文（1989年）：野口英世の黄熱研究（要旨）",
        "https://pubmed.ncbi.nlm.nih.gov/2671469/"
      ],
      [
        "厚生労働省：黄熱",
        "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000124572.html"
      ]
    ],
    "q": "新しい証拠が予想と合わなかったとき、研究では何が大切？",
    "choices": [
      "予想に合わない証拠を無視する",
      "結果や資料を比べ、必要なら考えを改める",
      "有名な人の考えなら必ず正しいとする"
    ],
    "correct": 1,
    "why": "研究者の努力や知名度と、考えが証拠によって確かめられているかは別のことです。",
    "transfer": "理科の実験で予想と違う結果が出たとき、次に何を確かめるか考えよう。",
    "reviewedAt": "2026-12-11"
  }
];
function validConnections(rows,kinds,people){
 const seen=new Set(),out=[];
 for(const r of rows){if(!r||!/^[a-z][a-z0-9-]{0,50}$/.test(r.id)||seen.has(r.id)||!Object.hasOwn(kinds,r.kind)||r.from===r.to||!people.has(r.from)||!people.has(r.to))continue;
 if(![r.title,r.story,r.q,r.why,r.transfer].every(v=>typeof v==="string"&&v.trim())||!Array.isArray(r.choices)||r.choices.length!==3||!r.choices.every(v=>typeof v==="string"&&v.trim())||new Set(r.choices).size!==3||!Number.isInteger(r.correct)||r.correct<0||r.correct>=3)continue;
 if(!Array.isArray(r.sources)||!r.sources.length||!r.sources.every(x=>Array.isArray(x)&&x.length===2&&typeof x[0]==="string"&&/^https:\/\/[^/\s]+(?:\/|$)/.test(x[1])))continue;
 seen.add(r.id);out.push(r);}
 return out;
}
function connectionsHtml(rows,kinds,people,group,active,answers,esc,portrait){
 const detail=rows.find(r=>r.id===active);
 if(!detail){const filters=[["all","すべて"],...Object.entries(kinds).map(([id,k])=>[id,k.label])];const filtered=rows.filter(r=>group==="all"||r.kind===group);
 return '<h3>時代をつなぐ人物相関図</h3><p>人はどう学び、協力し、知識を次の世代へつないだのかな？</p><p class="ijin-note">矢印は学び・著作・研究成果・後援の向きを示します。点線の共通テーマは実際の交流を意味しません。</p><div class="ijin-scene-filters" role="group" aria-label="つながりの種類">'+filters.map(([id,label])=>'<button type="button" data-link-group="'+esc(id)+'" aria-pressed="'+(id===group)+'">'+esc(label)+'</button>').join('')+'</div><p>このページで確認した問題 '+rows.filter(r=>answers.get(r.id)===r.correct).length+' / '+rows.length+'</p><div class="ijin-link-list">'+(filtered.map(r=>'<button type="button" class="ijin-link-card" data-link-open="'+esc(r.id)+'"><span class="ijin-link-kind">'+esc(kinds[r.kind].label)+'</span><span class="ijin-link-names">'+esc(people.get(r.from).name)+' '+(r.kind==='theme'?'┄':kinds[r.kind].direction?'→':'↔')+' '+esc(people.get(r.to).name)+'</span><strong>'+esc(r.title)+'</strong><small>'+(answers.get(r.id)===r.correct?'✓ 問題を確認済み':'つながりを調べる')+'</small></button>').join('')||'<p>この種類のつながりは準備中です。</p>')+'</div><p class="ijin-note">回答はページを開いている間だけ保持します。</p>';}
 const r=detail,k=kinds[r.kind],selected=answers.get(r.id);
 const pCard=id=>{const p=people.get(id);return '<div class="ijin-link-person">'+portrait(p,100,true,'card')+'<strong>'+esc(p.name)+'</strong><small>'+esc(p.years||'')+'</small><button type="button" data-link-person="'+esc(id)+'">人物を読む</button></div>';};
 return '<button type="button" class="ijin-secondary" data-action="link-list">← 人物相関図に戻る</button><h3>'+esc(r.title)+'</h3><div class="ijin-link-diagram">'+pCard(r.from)+'<div class="ijin-link-connector"><strong>'+esc(k.connector)+'</strong><span aria-hidden="true">'+(r.kind==='theme'?'┄':k.direction?'→':'↔')+'</span><small>'+esc(k.label)+'</small></div>'+pCard(r.to)+'</div><p>'+esc(r.story)+'</p>'+(historyCompareSelection([r.from,r.to],currentHistoryRows()).length===2?'<button type="button" class="ijin-history-entry" data-hc-from-link="'+esc(r.id)+'"><strong>2人の出来事を同じ年表で比べる</strong><small>実際の年の間隔を見てみよう</small></button>':'')+'<details class="ijin-link-sources"><summary>根拠となる資料</summary><ul>'+r.sources.map(([name,url])=>'<li><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(name)+'</a></li>').join('')+'</ul><p class="ijin-note">資料確認：'+esc(r.reviewedAt||'2026-12-10')+'。人物の全エピソードの確認を意味しません。</p></details><div class="ijin-mission-panel"><h4>つながりを確かめよう</h4><p>'+esc(r.q)+'</p><div class="ijin-mission-choices">'+r.choices.map((c,i)=>'<button type="button" data-link-answer="'+i+'" aria-pressed="'+(selected===i)+'">'+esc(c)+'</button>').join('')+'</div><p role="status" class="ijin-feedback">'+(selected===r.correct?'✓ 正解！ '+esc(r.why):selected!==undefined?'もう一度、関係の説明を読んで考えてみよう。':'答えを選んでね。')+'</p></div><div class="ijin-mission-panel"><h4>自分の学びにつなげよう</h4><p>'+esc(r.transfer)+'</p><p class="ijin-note">答えは一つではありません。</p></div>';
}

/* Focused relationship map. Only explicit, validated LINK_ROWS are traversable.
 * Thematic comparison is kept in its own lane; it does not imply contact. */
function networkModel(rows,kinds,people,requested){
 const ids=[...new Set(rows.flatMap(r=>[r.from,r.to]))].filter(id=>people.has(id));
 const degree=id=>rows.filter(r=>r.from===id||r.to===id).length;
 ids.sort((a,b)=>degree(b)-degree(a)||a.localeCompare(b));
 const focus=ids.includes(requested)?requested:ids[0]||'';
 const lanes={incoming:[],outgoing:[],supportIn:[],supportOut:[],shared:[],theme:[]};
 for(const r of rows){
  if(r.from!==focus&&r.to!==focus)continue;
  const other=r.from===focus?r.to:r.from,k=kinds[r.kind];
  if(!k||!people.has(other))continue;
  const lane=r.kind==='theme'?'theme':r.kind==='support'?(r.to===focus?'supportIn':'supportOut'):!k.direction?'shared':r.to===focus?'incoming':'outgoing';
  lanes[lane].push({edge:r,other,lane});
 }
 return {ids,focus,lanes,degree};
}
function networkHtml(rows,kinds,people,requested,esc,portrait){
 const m=networkModel(rows,kinds,people,requested);
 const back='<button type="button" class="ijin-secondary" data-action="network-back">← 人物相関図に戻る</button><button type="button" class="ijin-secondary" data-action="relation-courses">分野別の探究コースを選ぶ</button>';
 if(!m.focus)return back+'<h3>人物のつながりマップ</h3><p>資料の確認ができたつながりを準備中です。</p>';
 const p=people.get(m.focus),count=m.degree(m.focus);
 const picker='<details class="ijin-network-picker"><summary>中心の人物を選ぶ（'+m.ids.length+'人）</summary><div class="ijin-network-choices" role="group" aria-label="中心の人物">'+m.ids.map(id=>'<button type="button" data-network-focus="'+esc(id)+'" aria-pressed="'+(id===m.focus)+'">'+esc(people.get(id).name)+'<small>'+m.degree(id)+'件</small></button>').join('')+'</div></details>';
 const center='<div class="ijin-network-center">'+portrait(p,100,true,'card')+'<div><small>いま見ている人物</small><strong>'+esc(p.name)+'</strong><span>'+esc(p.years||'')+'</span><button type="button" data-network-read="'+esc(p.id)+'">人物の話を読む</button></div></div>';
 const labels={incoming:'この人が受け継いだ学び・研究',outgoing:'この人から受け継がれた学び・研究',supportIn:'この人の活動を支えた人物',supportOut:'この人が活動を支えた人物',shared:'家族・共同研究など',theme:'似たテーマを比べる（交流を示さない）'};
 const arrows={incoming:'→ 中心',outgoing:'中心 →',supportIn:'→ 中心',supportOut:'中心 →',shared:'中心 ↔',theme:'中心 ┄ 比較'};
 const sections=Object.entries(m.lanes).filter(([,list])=>list.length).map(([lane,list])=>'<section class="ijin-network-lane" data-network-lane="'+lane+'"><h4>'+esc(labels[lane])+'</h4>'+list.map(({edge:r,other})=>{
  const otherPerson=people.get(other),k=kinds[r.kind];
  const pair=esc(people.get(r.from).name)+(k.direction?' → ':r.kind==='theme'?' ┄ ':' ↔ ')+esc(people.get(r.to).name);
  return '<article class="ijin-network-edge"><div class="ijin-network-line"><span>'+esc(arrows[lane])+'</span><b>'+esc(k.label)+'</b></div><div class="ijin-network-node">'+portrait(otherPerson,68,true,'card')+'<div><strong>'+esc(otherPerson.name)+'</strong><small>'+pair+'</small><span>'+esc(r.title)+'</span></div></div><div class="ijin-network-actions"><button type="button" data-network-edge="'+esc(r.id)+'">関係の根拠を見る</button><button type="button" data-network-focus="'+esc(other)+'">この人を中心に</button></div></article>';
 }).join('')+'</section>').join('');
 return back+'<h3>人物のつながりマップ</h3><p>人物を中心に、学びや研究、文化を支えた人のつながりをたどろう。</p><p class="ijin-note">既存の資料確認記録から '+m.ids.length+'人・'+rows.length+'件のつながりを表示。すべての人物の関係を網羅するものではありません。</p>'+picker+center+'<a class="ijin-worksheet-link" href="network-worksheets.html?person='+encodeURIComponent(m.focus)+'" target="_blank" rel="noopener noreferrer">この人物の関係図ワークを印刷する</a><p role="status" class="ijin-note">'+esc(p.name)+'とつながる記録：'+count+'件</p><div class="ijin-network-lanes">'+sections+'</div><p class="ijin-note">→ は学び・著作・研究成果・後援の向き、↔ は家族や共同研究、┄ は学習上の比較です。矢印があっても直接会ったとは限りません。選択は学習記録に保存しません。</p>';
}

const RELATION_COURSES = [
  {
    "id": "electricity",
    "title": "科学・発明",
    "prompt": "学びが新しい発明につながるのはなぜ？",
    "description": "講演、本、材料の研究から、科学の学びと発明を支える工夫を考える。",
    "edges": [
      "davy-faraday",
      "candle",
      "blue-led"
    ],
    "reflection": "本や授業で学んだことを、次の発見につなげるにはどんな工夫ができる？"
  },
  {
    "id": "medicine-nature",
    "title": "医学・自然",
    "prompt": "研究する人は、どう学び合うのだろう？",
    "description": "細菌学と本草学の師弟関係、病気の原因を調べた二つの研究から、学びと証拠を考える。",
    "edges": [
      "koch-kitasato",
      "kitasato-shiga",
      "shiga-noguchi",
      "ransui-genai"
    ],
    "reflection": "自分が学んだことを、誰かに伝えるならどんな記録や説明を使う？"
  },
  {
    "id": "astronomy",
    "title": "宇宙・観測",
    "prompt": "記録は、どうして新しい法則につながる？",
    "description": "天体観測の記録、惑星の運動の法則、その理由を説明する研究をたどる。",
    "edges": [
      "brahe-kepler",
      "kepler-newton"
    ],
    "reflection": "観察したことと、そこから考えたことの違いを自分の言葉で説明しよう。"
  },
  {
    "id": "literature-art",
    "title": "文学・美術",
    "prompt": "作品は、時代や人を越えて何を伝える？",
    "description": "俳句と絵巻、宮廷文学、浮世絵の表現を比べ、資料で確認できる関係を区別する。",
    "edges": [
      "basho-buson",
      "murasaki-sei",
      "hokusai-oi",
      "hokusai-hiroshige"
    ],
    "reflection": "好きな作品を一つ選び、別の作品と比べるときに確かめたいことを書こう。"
  },
  {
    "id": "history-society",
    "title": "日本史・社会",
    "prompt": "学びや文化を支える人にはどんな役割がある？",
    "description": "松下村塾、能楽の後援、記録を使った社会への働きかけを別々の事例から考える。",
    "edges": [
      "shoin-takasugi",
      "shoin-kusaka",
      "yoshimitsu-noh",
      "records"
    ],
    "reflection": "自分の学校や地域の活動には、どんな役割を担う人がいる？"
  }
];

/* Curated routes are collections of cases, not a claim that all their people interacted. */
function relationCourseModels(courses,rows,people,answers){
 const byId=new Map(rows.map(r=>[r.id,r])),seen=new Set();
 return courses.filter(c=>c&&/^[a-z][a-z0-9-]{0,50}$/.test(c.id)&&!seen.has(c.id)&&[c.title,c.prompt,c.description,c.reflection].every(x=>typeof x==='string'&&x.trim())&&Array.isArray(c.edges)&&c.edges.length>=2&&new Set(c.edges).size===c.edges.length&&c.edges.every(id=>byId.has(id)&&people.has(byId.get(id).from)&&people.has(byId.get(id).to))&&(seen.add(c.id),true)).map(c=>{
  const cases=c.edges.map(id=>byId.get(id));
  const ids=[...new Set(cases.flatMap(r=>[r.from,r.to]))];
  const correct=cases.filter(r=>answers.get(r.id)===r.correct).length;
  return {...c,cases,ids,correct,next:cases.find(r=>answers.get(r.id)!==r.correct)?.id||'',complete:correct===cases.length};
 });
}
/* Theme signs are navigation symbols, not historical illustrations. */
const RELATION_COURSE_SIGNS=[
 ['electricity','⚡',['W07','N16','N10']],
 ['medicine-nature','🔬',['002','003','001']],
 ['astronomy','🔭',['W33','W34','008']],
 ['literature-art','🎨',['055','053','050']],
 ['history-society','📜',['033','J23','032']]
];
function relationCourseSign(model,people){
 const sign=RELATION_COURSE_SIGNS.find(x=>x[0]===model.id);
 const ids=[...new Set([...(sign?.[2]||[]),...model.ids])].filter(id=>model.ids.includes(id)&&people.has(id)).slice(0,3);
 return {icon:sign?.[1]||'📚',members:ids.map(id=>({id,name:people.get(id).name}))};
}
function relationCourseMarks(model,answers){
 return model.cases.map((r,i)=>'<span aria-hidden="true" class="ijin-course-mark" data-case-state="'+(answers.get(r.id)===r.correct?'done':'pending')+'">'+(answers.get(r.id)===r.correct?'✓':i+1)+'</span>').join('');
}
function relationCourseTiles(models,people,answers,esc){
 return models.map(m=>{
  const sign=relationCourseSign(m,people),label=m.correct+' / '+m.cases.length+' 問';
  return '<button type="button" class="ijin-course-card ijin-course-tile" data-relation-course="'+esc(m.id)+'" data-course-theme="'+esc(m.id)+'"><span class="ijin-course-sign" aria-hidden="true">'+esc(sign.icon)+'</span><span class="ijin-course-tile-main"><strong>'+esc(m.title)+'</strong><span class="ijin-course-prompt">'+esc(m.prompt)+'</span><span class="ijin-course-names">'+sign.members.map(p=>'<span data-course-member="'+esc(p.id)+'">'+esc(p.name)+'</span>').join('')+'</span><span class="ijin-course-tile-foot"><span class="ijin-course-marks" aria-hidden="true">'+relationCourseMarks(m,answers)+'</span><span class="ijin-course-count">'+label+(m.complete?'　完了':'')+'</span><span class="ijin-course-chevron" aria-hidden="true">›</span></span></span></button>';
 }).join('');
}
function relationCourseCards(models,kinds,people,active,answers,esc,portrait){
 const c=models.find(x=>x.id===active);
 const back='<button type="button" class="ijin-secondary" data-action="courses-back">← 人物相関図に戻る</button>';
 if(!c){
  const done=models.filter(x=>x.complete).length;
  return back+'<h3>分野別・偉人探究コース</h3><p>気になる世界をえらぼう！</p><p class="ijin-note" role="status">このページで '+done+' / '+models.length+' コースの問題を確認済み。回答は画面を閉じると消えます。</p><div class="ijin-course-grid">'+relationCourseTiles(models,people,answers,esc)+'</div><p class="ijin-note">各コースは学習上のテーマ別の集まりです。全員が直接交流したことを示しません。必修の学年配当でもありません。</p>';
 }

 const caseCards=c.cases.map((r,i)=>{
  const k=kinds[r.kind],checked=answers.get(r.id)===r.correct;
  const arrow=r.kind==='theme'?'┄':k.direction?'→':'↔';
  const person=id=>'<div class="ijin-course-person">'+portrait(people.get(id),56,true,'card')+'<strong>'+esc(people.get(id).name)+'</strong></div>';
  return '<article class="ijin-course-case"><h4>事例 '+(i+1)+'｜'+esc(r.title)+'</h4><div class="ijin-course-pair">'+person(r.from)+'<div class="ijin-course-arrow"><b>'+arrow+'</b><small>'+esc(k.label)+'</small></div>'+person(r.to)+'</div><button type="button" data-course-edge="'+esc(r.id)+'">'+(checked?'✓ もう一度調べる':'資料を読んで問題に挑戦')+'</button><p class="ijin-note">'+(checked?'このページで正解済み':'未確認')+'</p></article>';
 }).join('');
 const summary='<div class="ijin-course-progress" role="status"><strong>'+c.correct+' / '+c.cases.length+' 問を確認済み</strong><progress value="'+c.correct+'" max="'+c.cases.length+'" aria-label="正解した問題数"></progress></div>';
 const action=c.next?'<button type="button" class="ijin-network-entry" data-course-edge="'+esc(c.next)+'"><strong>次の未確認の事例へ</strong><small>資料から根拠を見つけよう</small></button>':'<p class="ijin-course-complete" role="status">全事例の問題を確認しました。最後に、自分の言葉で振り返ろう。</p>';
 const worksheets='<details class="ijin-network-picker"><summary>このコースの人物ワークを印刷する（'+c.ids.length+'人）</summary><div class="ijin-course-print">'+c.ids.map(id=>'<a href="network-worksheets.html?person='+encodeURIComponent(id)+'" target="_blank" rel="noopener noreferrer">'+esc(people.get(id).name)+'の関係図ワーク</a>').join('')+'</div><p class="ijin-note">人物ごとの関係図ワークです。コース外の関係を含むことがあります。</p></details>';
 return '<button type="button" class="ijin-secondary" data-action="courses-list">← コースを選び直す</button><h3>'+esc(c.title)+'</h3><h4 class="ijin-course-question">'+esc(c.prompt)+'</h4><p>'+esc(c.description)+'</p>'+summary+action+'<div class="ijin-course-cases">'+caseCards+'</div><section class="ijin-mission-panel"><h4>コースの振り返り</h4><p>'+esc(c.reflection)+'</p><p class="ijin-note">答えは一つではありません。資料を根拠に考えよう。</p></section>'+worksheets+'<p class="ijin-note">矢印は資料上の関係、点線は学習上の比較です。異なる事例を一つの歴史的な交流と考えないようにしましょう。</p>';
}
function currentRelationCourses(){return relationCourseModels(RELATION_COURSES,currentLinks(),byId,linkAnswers);}
function relationCourseView(courses,active,edge,rows,kinds,people,answers,esc,portrait,renderDetail){
 const c=courses.find(x=>x.id===active);
 if(!c||!c.edges.includes(edge))return relationCourseCards(courses,kinds,people,active,answers,esc,portrait);
 const r=c.cases.find(x=>x.id===edge),i=c.edges.indexOf(edge);
 const oldBack='<button type="button" class="ijin-secondary" data-action="link-list">← 人物相関図に戻る</button>';
 const detail=renderDetail(rows,kinds,people,'all',edge,answers,esc,portrait).replace(oldBack,'');
 return '<button type="button" class="ijin-secondary" data-action="course-detail-back">← '+esc(c.title)+'の事例一覧</button><p class="ijin-note">事例 '+(i+1)+' / '+c.cases.length+'｜正解 '+c.correct+' / '+c.cases.length+'</p>'+detail+'<div class="ijin-course-step">'+(i>0?'<button type="button" data-course-edge="'+esc(c.edges[i-1])+'">← 前の事例</button>':'')+(i<c.cases.length-1?'<button type="button" data-course-edge="'+esc(c.edges[i+1])+'">次の事例へ →</button>':'<button type="button" data-action="course-detail-back">事例一覧と振り返りへ</button>')+'</div>';
}

function setConnectionAnswer(rows,id,value,answers){const row=rows.find(r=>r.id===id);if(!row||!/^[012]$/.test(value))return false;answers.set(id,Number(value));return true;}
function currentLinks(){return validConnections(LINK_ROWS,LINK_KINDS,byId);}
const LINK_TRAILS = [
  {
    "id": "science-learning",
    "title": "科学を学び、次の世代へ",
    "description": "講演から学んだ研究者の本が、未来の発明家へ届く。",
    "steps": [
      "davy-faraday",
      "candle"
    ],
    "reflection": "学ぶ人が、今度は誰かに教える人になる。あなたなら何を伝えたい？"
  },
  {
    "id": "medicine",
    "title": "医学研究を受け継ぐ",
    "description": "国を越えた学びから、新しい研究者を育てるまで。",
    "steps": [
      "koch-kitasato",
      "kitasato-shiga"
    ],
    "reflection": "研究の成果だけでなく、研究する人を育てることにはどんな価値があるかな？"
  },
  {
    "id": "planetary",
    "title": "惑星の観測から重力の法則へ",
    "description": "観測記録、法則、理由の説明をつないで考えよう。",
    "steps": [
      "brahe-kepler",
      "kepler-newton"
    ],
    "reflection": "観察・規則・理由を、自分の理科の学習でも区別してみよう。"
  }
];
function validTrails(trails,rows){
 const byId=new Map(rows.map(r=>[r.id,r])),seen=new Set();
 return trails.filter(t=>{
  if(!t||!/^[a-z][a-z0-9-]{0,50}$/.test(t.id)||seen.has(t.id)||![t.title,t.description,t.reflection].every(x=>typeof x==='string'&&x.trim())||!Array.isArray(t.steps)||t.steps.length<2||t.steps.length>5||new Set(t.steps).size!==t.steps.length)return false;
  const edges=t.steps.map(id=>byId.get(id));if(edges.some(r=>!r||!['mentor','book','research'].includes(r.kind)))return false;
  if(edges.some((r,i)=>i>0&&edges[i-1].to!==r.from))return false;
  const persons=[edges[0].from,...edges.map(r=>r.to)];if(new Set(persons).size!==persons.length)return false;
  seen.add(t.id);return true;
 });
}
function trailCardsHtml(trails,rows,people,answers,esc){
 const byId=new Map(rows.map(r=>[r.id,r]));
 return '<section class="ijin-trail-hub"><h3>発見のリレー</h3><p>3人以上を順にたどって、知識が受け継がれた道筋を学ぼう。</p><a class="ijin-worksheet-link" href="worksheets.html" target="_blank" rel="noopener noreferrer">学習プリントを開く（A4・児童用／解答用）</a><div class="ijin-link-list">'+trails.map(t=>{
 const edges=t.steps.map(id=>byId.get(id)),names=[edges[0].from,...edges.map(r=>r.to)].map(id=>people.get(id)?.name||'');
 const n=edges.filter(r=>answers.get(r.id)===r.correct).length;
 return '<button type="button" class="ijin-link-card ijin-trail-card" data-trail-open="'+esc(t.id)+'"><strong>'+esc(t.title)+'</strong><span class="ijin-link-names">'+names.map(esc).join(' → ')+'</span><small>'+esc(t.description)+'</small><small>このページの正解 '+n+' / '+edges.length+'</small></button>';
 }).join('')+'</div><p class="ijin-note">矢印は資料で確認した学びや研究成果の継承を示します。全員が直接交流したという意味ではありません。回答はページを開いている間だけ保持します。</p></section>';
}
function trailStepHtml(t,rows,kinds,people,active,answers,esc,portrait,renderConnection){
 const byId=new Map(rows.map(r=>[r.id,r])),edges=t.steps.map(id=>byId.get(id)),i=t.steps.indexOf(active);
 if(i<0||edges.some(r=>!r))return '';
 const n=edges.filter(r=>answers.get(r.id)===r.correct).length;
 const peopleIds=[edges[0].from,...edges.map(r=>r.to)];
 const ribbon='<ol class="ijin-trail-path" aria-label="発見のリレーの流れ">'+peopleIds.map((id,j)=>'<li'+(j===i||j===i+1?' class="is-current"':'')+'><strong>'+esc(people.get(id).name)+'</strong>'+(j<edges.length?'<small>'+esc(kinds[edges[j].kind].connector)+'</small>':'')+'</li>').join('')+'</ol>';
 const steps='<div class="ijin-trail-steps" role="group" aria-label="リレーの区間">'+edges.map((r,j)=>'<button type="button" data-trail-step="'+j+'" aria-pressed="'+(i===j)+'">'+(j+1)+' '+esc(kinds[r.kind].label)+(answers.get(r.id)===r.correct?' ✓':'')+'</button>').join('')+'</div>';
 const header='<button type="button" class="ijin-secondary" data-action="trail-back">← 発見のリレー一覧</button><h3>'+esc(t.title)+'</h3><p>区間 '+(i+1)+' / '+edges.length+'　正解 '+n+' / '+edges.length+'</p>'+ribbon+steps+'<a class="ijin-worksheet-link" href="worksheets.html?course='+encodeURIComponent(t.id)+'" target="_blank" rel="noopener noreferrer">このコースの学習プリントを開く</a>';
 const body=renderConnection(rows,kinds,people,'all',active,answers,esc,portrait).replace('<button type="button" class="ijin-secondary" data-action="link-list">← 人物相関図に戻る</button>','');
 const footer='<div class="ijin-trail-steps">'+(i>0?'<button type="button" data-trail-step="'+(i-1)+'">前の区間</button>':'')+(i<edges.length-1?'<button type="button" data-trail-step="'+(i+1)+'">次の区間へ →</button>':'<button type="button" data-action="trail-back">リレー一覧へ</button>')+'</div>'+(i===edges.length-1?'<div class="ijin-mission-panel"><h4>リレーを振り返ろう</h4><p>'+esc(t.reflection)+'</p><p class="ijin-note">正解数は学習の途中経過です。答えが分からないときは資料を読み返してみよう。</p></div>':'');
 return header+body+footer;
}
function trailStepId(t,raw){return t&&/^[0-4]$/.test(raw)&&Number(raw)<t.steps.length?t.steps[Number(raw)]:null;}
function currentTrails(){return validTrails(LINK_TRAILS,currentLinks());}
function backupIssueList(items){
 return '<ul class="ijin-backup-issues">'+items.slice(0,40).map(x=>'<li><strong>'+esc(x.message)+'</strong><small>'+esc(x.path||'')+'</small></li>').join('')+'</ul>'+(items.length>40?'<p>ほか '+(items.length-40)+'件。全件の内容が解決するまで、置き換えは控えてください。</p>':'');
}
function backupPreviewHtml(){
 if(!backupAPI)return '';
 const review=backupReview,parsed=backupParsed;
 let preview='';
 if(parsed&&!parsed.ok)preview='<h4>このファイルは取り込めません</h4>'+backupIssueList(parsed.errors||[]);
 if(review?.ok){
  const labels={read:'読んだ話',saved:'気になる人物',compare:'読み比べ中',notes:'人物メモ',missions:'ミッション記録',comparisonNotes:'比較探究ノート'};
  preview='<h4>取り込む内容を確認</h4><p>'+esc(backupFileName)+'</p><div class="ijin-backup-modes" role="group" aria-label="取り込み方"><button type="button" data-backup-mode="merge" aria-pressed="'+(backupMode==='merge')+'">今の記録に追加</button><button type="button" data-backup-mode="replace" aria-pressed="'+(backupMode==='replace')+'">このファイルで置き換え</button></div><p>'+(backupMode==='merge'?'同じ場所に異なるメモや回答がある場合は、今の記録を残します。':'置き換えると、ファイルに含まれない今の記録は削除されます。先に現在の記録を保存してください。')+'</p><table class="ijin-backup-table"><caption>適用前と適用後の件数</caption><thead><tr><th scope="col">記録</th><th scope="col">今</th><th scope="col">追加</th><th scope="col">削除</th><th scope="col">適用後</th></tr></thead><tbody>'+Object.entries(labels).map(([key,label])=>'<tr><th scope="row">'+label+'</th><td>'+review.summary.before[key]+'</td><td>'+review.summary.added[key]+'</td><td>'+review.summary.removed[key]+'</td><td>'+review.summary.after[key]+'</td></tr>').join('')+'</tbody></table>'+
  (review.changes.length?'<details><summary>変更 '+review.changes.length+'件の内容を見る</summary><ul class="ijin-backup-changes">'+review.changes.slice(0,backupChangeLimit).map(x=>'<li><strong>'+esc(x.path)+'</strong><span>今：'+esc(JSON.stringify(x.before)??'なし')+'</span><span>適用後：'+esc(JSON.stringify(x.after)??'なし')+'</span></li>').join('')+'</ul>'+(review.changes.length>backupChangeLimit?'<button type="button" data-action="backup-more">次の変更を表示（あと'+(review.changes.length-backupChangeLimit)+'件）</button>':'')+'</details>':'<p>今の記録に追加・変更される内容はありません。</p>')+
  (review.conflicts.length?'<details open><summary>今の内容を残す競合 '+review.conflicts.length+'件</summary>'+backupIssueList(review.conflicts)+'</details>':'')+
  (review.exclusions.length?'<details open><summary>取り込まれない項目 '+review.exclusions.length+'件</summary>'+backupIssueList(review.exclusions)+'</details>':'')+
  '<div class="ijin-adult-actions"><button type="button" data-action="export">先に今の記録を保存</button><button type="button" class="ijin-primary" data-action="backup-apply"'+(!review.changed?' disabled':'')+'>'+(backupMode==='replace'?'確認して記録を置き換える':'確認した内容を追加する')+'</button></div>';
 }
 if(review&&!review.ok)preview='<h4>適用内容を確認できませんでした</h4>'+backupIssueList(review.errors||[]);
 return '<section class="ijin-backup" aria-labelledby="ijin-backup-title"><h4 id="ijin-backup-title">保存した記録を取り込む</h4><p>以前この図鑑から保存したJSONを選びます。ファイルは端末内で確認し、適用するまで今の記録は変わりません。</p><input type="file" id="ijin-backup-file" accept="application/json,.json" aria-label="学習記録のJSONファイル" hidden><div class="ijin-adult-actions"><button type="button" data-action="backup-choose"'+(backupBusy?' disabled':'')+'>'+(backupBusy?'ファイルを確認しています…':'JSONファイルを選ぶ')+'</button>'+((parsed||backupBusy)?'<button type="button" data-action="backup-cancel">取り込みを中止</button>':'')+'</div><p class="ijin-backup-status" role="status" tabindex="-1">'+esc(backupMessage)+'</p>'+preview+'</section>';
}
function renderBackup(focus){
 renderNav();const adults=nav.querySelector('.ijin-adults');if(adults)adults.open=true;
 if(focus)nav.querySelector(focus)?.focus({preventScroll:true});
}
async function readBackupFile(file){
 const ticket=++backupTicket;backupParsed=null;backupReview=null;backupMode='merge';backupChangeLimit=40;backupBusy=true;backupFileName=file?.name||'';backupMessage='ファイルの内容を確認しています。';renderBackup();
 try{
  if(!file||file.size>2*1024*1024)throw new Error('ファイルが大きすぎます。図鑑から保存した2MB以下のJSONを選んでください。');
  const text=await file.text();if(ticket!==backupTicket)return;
  backupParsed=backupAPI.parse(text);backupReview=backupParsed.ok?backupAPI.preview(state,backupParsed,{mode:backupMode}):null;
  backupMessage=backupParsed.ok?'まだ記録は変わっていません。件数と変更内容を確認してください。':'読み込めませんでした。今の記録はそのままです。';
 }catch(error){if(ticket!==backupTicket)return;backupMessage=error.message||'ファイルを読めませんでした。今の記録はそのままです。';}
 if(ticket!==backupTicket)return;backupBusy=false;renderBackup('.ijin-backup-status');
}
function applyBackup(){
 if(!backupReview?.ok||!backupReview.changed)return;
 if(backupAPI.signature(state)!==backupReview.baseSignature){backupMessage='確認後に今の記録が変わりました。最新の差分を作り直したので、もう一度確認してください。';backupReview=backupAPI.preview(state,backupParsed,{mode:backupMode});renderBackup('.ijin-backup-status');return;}
 if(backupMode==='replace'&&!window.confirm('ファイルに含まれない今の記録は削除されます。確認した内容で置き換えますか？')){backupMessage='置き換えを中止しました。今の記録はそのままです。';renderBackup('.ijin-backup-status');return;}
 const next=backupReview.state;
 try{if(localStorage.getItem(KEY)!==storageBaseline){storageConflict=true;storageOK=false;backupMessage='別の画面で記録が変わったため、取り込みを止めました。保存したいメモを控えてから画面を開き直し、最新の記録に取り込んでください。';renderBackup('.ijin-backup-status');return;}const serialized=JSON.stringify(next);localStorage.setItem(KEY,serialized);storageBaseline=serialized;storageConflict=false;}
 catch{backupMessage='保存できませんでした。今の記録と取り込み内容は保持しています。現在の記録を保存し、空き容量や端末の設定を確認してください。';storageOK=false;renderBackup('.ijin-backup-status');return;}
 state=next;storageOK=true;backupParsed=null;backupReview=null;backupFileName='';backupMessage='学習記録を取り込みました。未保存のノート下書きは、そのまま残しています。';renderBackup('.ijin-backup-status');renderGrid();
}
function startRecommendationHtml(unit){
 const r=startAPI?.recommend({people:PEOPLE,episodes:EPISODES,evidence:window.IJIN_EVIDENCE||{},read:state.read,unit});
 if(!r)return '<p>このテーマの話は準備中です。別のテーマや人物を選んでみよう。</p>';
 const p=byId.get(r.personId);
 return '<section class="ijin-next-step" aria-labelledby="ijin-next-title"><div class="ijin-next-copy"><p class="ijin-step-label">'+esc(r.unitLabel)+' · '+(r.read?'もう一度':'次の1話')+'</p><h3 id="ijin-next-title">'+esc(p.name)+'</h3><p class="ijin-next-story">'+esc(r.title)+'</p><p class="ijin-next-reason">'+esc(r.reason)+'</p><button type="button" class="ijin-primary" data-start-person="'+esc(r.personId)+'" data-start-episode="'+esc(r.episodeId)+'">'+esc(r.action)+' <span aria-hidden="true">→</span></button></div><div class="ijin-next-portrait">'+renderPersonPortrait(p,112,true,'card')+'</div><p class="ijin-next-goal">読み終えたら「どんな工夫をした？」を一つ見つけよう。</p></section>';
}
function startCourseHtml(c,u){
 const chooser=c?'<details class="ijin-topic-picker"><summary>テーマ：'+esc(u?.label||'選ぼう')+' <span>変更する</span></summary><p>'+esc(c.description)+'</p><div class="ijin-unit-grid">'+c.units.map(x=>'<button type="button" data-unit="'+x.id+'" aria-pressed="'+(u?.id===x.id)+'"><strong>'+esc(x.label)+'</strong><small>'+esc(x.description)+'</small></button>').join('')+'</div></details>':'<p class="ijin-note">学年を選ばなくても始められます。まずは、資料照合のある1話から。</p>';
 const more=u?'<details class="ijin-topic-people"><summary>このテーマのほかの人物を見る</summary>'+u.ids.map(id=>personButton(id)).join('')+'</details>':'';
 return chooser+startRecommendationHtml(u||null)+more;
}
function startEntriesHtml(){
 const entries=[
  ['free','人物の話を読む','名前や好きなことから探す','find','<span>伊能忠敬</span><span>紫式部</span>'],
  ['explore','時代・つながりをたどる','年表や人物の関係を調べる','time','<span>時代</span><i></i><span>人物</span>'],
  ['investigate','資料から考える','絵や文章から根拠を見つける','source','<span>気づいたこと</span><span>根拠はどこ？</span>'],
  ['notebook','比べてノートにする','共通点と違いを自分の言葉に','note','<span>人物A<br>事実・根拠</span><span>人物B<br>事実・根拠</span>']
 ];
 return '<section class="ijin-purpose-section" aria-labelledby="ijin-purpose-heading"><h3 id="ijin-purpose-heading">やってみたいことから</h3><div class="ijin-purpose-grid">'+entries.map(([id,title,sub,style,demo])=>'<button type="button" class="ijin-start-entry" data-action="'+id+'"><span class="ijin-entry-demo ijin-entry-demo--'+style+'" aria-hidden="true">'+demo+'</span><strong>'+title+'</strong><small>'+sub+'</small></button>').join('')+'</div></section>';
}
function startExploreHtml(){
 return '<h3>時代や人のつながりをたどろう</h3><p>同じころの出来事を比べたり、誰から何を受け継いだか調べたりできます。</p><div class="ijin-purpose-options"><button type="button" data-action="history"><strong>年表で時代を比べる</strong><small>出来事の順序や年の間隔を見る</small></button><button type="button" data-action="relation-courses"><strong>テーマ別の探究コースを開く</strong><small>科学・医学・宇宙・文学・日本史</small></button><button type="button" data-action="links"><strong>人物相関図を調べる</strong><small>交流・協力・研究の継承を区別する</small></button><button type="button" data-action="birth"><strong>同じころに生まれた人を探す</strong><small>時代別の肖像ギャラリー</small></button></div>';
}
function currentStoryRows(){
 return startAPI?.storyLibrary({people:PEOPLE,episodes:EPISODES,evidence:window.IJIN_EVIDENCE||{},read:state.read})||[];
}
function selectedStoryUnit(){
 const c=IJIN_COURSES.find(x=>x.id===state.grade);
 return c?.units.find(x=>x.id===state.unit)||c?.units.find(x=>x.id==='kind')||c?.units[0]||null;
}
function storyLibraryPage(rows=currentStoryRows()){
 const unit=selectedStoryUnit();
 return startAPI.storyPage(startAPI.filterStories(rows,{review:storyReview,reading:storyReading,query:storyQuery,personIds:storyScope==='unit'&&unit?unit.ids:null}),storyPageNumber);
}
function storyLibraryHtml(){
 const rows=currentStoryRows(),unit=selectedStoryUnit(),page=storyLibraryPage(rows);
 const buttons=(items,key,active,label)=>'<div class="ijin-story-filters" role="group" aria-label="'+esc(label)+'">'+items.map(([id,name])=>'<button type="button" data-story-'+key+'="'+id+'" aria-pressed="'+(active===id)+'">'+esc(name)+'</button>').join('')+'</div>';
 const reviewed=rows.filter(r=>r.reviewed).length;
 const intro='<h3>話の図書室</h3><p>話の題名や名前、分野から、調べたいエピソードを見つけよう。資料照合記録のある話から始めるのがおすすめです。</p><p class="ijin-note">全'+rows.length+'話・資料照合記録あり '+reviewed+'話・追加確認 '+(rows.length-reviewed)+'話。照合記録は正式な監修を意味しません。</p>';
 const scope=unit?buttons([['all','全テーマ'],['unit','今のテーマ：'+unit.label]],'scope',storyScope,'テーマの範囲'):'';
 const filters=buttons([['reviewed','資料照合記録あり'],['pending','追加確認が必要'],['all','すべての話']],'review',storyReview,'資料照合の状態')+buttons([['all','すべて'],['unread','未読'],['read','読んだ話']],'reading',storyReading,'読んだ記録');
 const form='<form class="ijin-story-search" data-story-search><label for="ijin-story-query">名前・話の題名・キーワード</label><div><input id="ijin-story-query" name="query" type="search" maxlength="80" value="'+esc(storyQuery)+'" placeholder="例：いのうただたか、地図"><button type="submit">さがす</button></div><button type="button" data-action="story-clear-search" class="ijin-secondary">検索をクリア</button></form>';
 const cards=page.items.map(r=>{
  const p=byId.get(r.personId);
  const sources=r.sources.length?'<details class="ijin-story-sources"><summary>人物の参考資料（'+r.sources.length+'件）</summary><ul>'+r.sources.map(s=>'<li><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.name)+'</a></li>').join('')+'</ul><p class="ijin-note">人物単位の資料です。この話の個々の記述を確かめるには、本文と資料を読み比べよう。</p></details>':'<p class="ijin-note">人物の参考資料は準備中です。</p>';
  return '<article class="ijin-story-card" data-story-id="'+esc(r.id)+'" data-story-checked="'+r.reviewed+'" data-story-read="'+r.read+'"><div class="ijin-story-person">'+renderPersonPortrait(p,60,true,'thumb')+'<div><strong>'+esc(r.name)+'</strong><small>'+esc([r.field,r.country].filter(Boolean).join('・'))+'</small></div></div><h4>'+esc(r.title)+'</h4><div class="ijin-story-labels"><span'+(r.reviewed?' class="ijin-story-verified"':'')+'>'+(r.reviewed?'資料照合記録あり':'追加確認が必要')+'</span><span>'+(r.read?'✓ 読んだ話':'未読')+'</span></div><p class="ijin-story-tags">'+r.tags.map(esc).join('・')+'</p><button type="button" class="ijin-primary" data-story-open="'+esc(r.id)+'">'+(r.read?'この話を読み返す':'この話を読む')+' →</button>'+sources+'</article>';
 }).join('');
 const pager='<div class="ijin-story-pager"><button type="button" data-story-page="prev"'+(page.page===1?' disabled':'')+'>← 前のページ</button><span>'+page.page+' / '+page.pages+'</span><button type="button" data-story-page="next"'+(page.page===page.pages?' disabled':'')+'>次のページ →</button></div>';
 return intro+'<section class="ijin-story-library" aria-label="エピソードの絞り込み">'+scope+filters+form+'<p class="ijin-story-results" data-story-results role="status">'+page.total+'話'+(page.total?'（'+((page.page-1)*12+1)+'〜'+Math.min(page.page*12,page.total)+'話目）':'')+'</p>'+(cards?'<div class="ijin-story-grid">'+cards+'</div>'+pager:'<p class="ijin-story-empty">条件に合う話が見つかりません。キーワードを短くするか、条件を変更してみよう。</p>')+'</section>';
}
function startInvestigateHtml(){
 return '<h3>見つけたことを、資料で確かめよう</h3><p>まず予想してから、資料を見直して説明しよう。答えが一つに決まらない問いもあります。</p><div class="ijin-purpose-options"><button type="button" data-action="story-library"><strong>話の図書室から調べる</strong><small>資料照合記録・未読・題名で話を選ぶ</small></button><button type="button" data-action="source"><strong>資料探偵ミッションを始める</strong><small>資料からいえること・いえないことを分ける</small></button><button type="button" data-action="scenes"><strong>歴史の場面を観察する</strong><small>研究室・測量・美術から手がかりを集める</small></button><button type="button" data-action="mission"><strong>人生の転機を読み解く</strong><small>理由を選び、出来事を並べる</small></button></div>';
}
function learningShortcutsHtml(){
 const shortcuts=[['history','ビジュアル年表'],['birth','時代別肖像ギャラリー'],['relation-courses','偉人探究コース'],['links','人物相関図'],['scenes','歴史の場面を観察'],['source','資料探偵ミッション'],['story-library','話の図書室'],['mission','人生の転機'],['compare','人物を読み比べる'],['notebook','わたしの探究ノート']];
 return '<details class="ijin-shortcuts"><summary>ほかの学び方を直接開く</summary><div class="ijin-shortcut-grid">'+shortcuts.map(([id,label])=>'<button type="button" data-home-action="'+id+'" data-action="'+id+'">'+label+'</button>').join('')+'</div></details><details class="ijin-shortcuts"><summary>自分の記録を見る <small>読んだ話 '+state.read.length+'件</small></summary><div class="ijin-shortcut-grid"><button type="button" data-action="saved"><strong>気になる人物</strong><small>'+state.saved.length+'人</small></button><button type="button" data-action="read"><strong>読んだ話</strong><small>'+state.read.length+' / '+EPISODES.length+'話</small></button><button type="button" data-action="collection"><strong>偉人カード帳</strong><small>読んだ人物 '+collectionCounts(currentCollection()).collected+'人</small></button><button type="button" data-action="today"><strong>今日の人物を読む</strong><small>自由な出会い</small></button></div></details>';
}
function renderNav(){
 const c=IJIN_COURSES.find(x=>x.id===state.grade);
 const u=c?.units.find(x=>x.id===state.unit)||c?.units.find(x=>x.id==='kind')||c?.units[0];
 let content='';
 if(view==='explore'){content=startExploreHtml();}
 else if(view==='investigate'){content=startInvestigateHtml();}
 else if(view==='story-library'){content=storyLibraryHtml();}
 else if(view==='links'){const rows=currentLinks(),trails=currentTrails(),t=trails.find(x=>x.id===activeTrail);content=t?trailStepHtml(t,rows,LINK_KINDS,byId,activeLink,linkAnswers,esc,renderPersonPortrait,connectionsHtml):(!activeLink?'<button type="button" class="ijin-network-entry" data-action="relation-courses"><strong>分野別・偉人探究コース</strong><small>科学・医学・宇宙・文学・日本史から選ぶ</small></button><button type="button" class="ijin-network-entry" data-action="network"><strong>人物を中心につながりを探す</strong><small>関係の向きを見ながら、別の人物へ旅しよう</small></button>'+trailCardsHtml(trails,rows,byId,linkAnswers,esc):'')+connectionsHtml(rows,LINK_KINDS,byId,linkGroup,activeLink,linkAnswers,esc,renderPersonPortrait);}
 else if(view==='relation-courses'){content=relationCourseView(currentRelationCourses(),activeRelationCourse,activeLink,currentLinks(),LINK_KINDS,byId,linkAnswers,esc,renderPersonPortrait,connectionsHtml);}
 else if(view==='network'){content=networkHtml(currentLinks(),LINK_KINDS,byId,networkFocus,esc,renderPersonPortrait);}
 else if(view==='scenes'){content=sceneCatalogHtml(currentSceneRows(),sceneGroup,esc,renderPersonPortrait);}
 else if(view==='source'){content=sourceHubHtml(SOURCE_LAB_CASES,SOURCE_PAIRS,byId,activeSourcePair,sourcePairAnswers,esc,renderPersonPortrait);}
 else if(view==='birth'){content=birthGalleryHtml();}
 else if(view==='history'){content=historyHtml();}
 else if(view==='history-journeys'){content=historyJourneyHtml(currentHistoryJourneys(),activeHistoryJourney,byId,LINK_KINDS,historyJourneyAnswers,esc,renderPersonPortrait);}
 else if(view==='history-compare'){content=historyCompareHtml();}
 else if(view==='mission'){content=missionHtml();}
 else if(view==='compare'){content=compareHtml();}
 else if(view==='notebook'){content=notebookHtml();}
 else if(view==='saved'){content='<h3>気になる人物</h3>'+(state.saved.length?state.saved.map(id=>personButton(id)).join(''):'<p>まだありません。人物のページで気になるボタンを押してね。</p>');}
 else if(view==='collection'){content=collectionHtml();}
 else if(view==='read'){const ids=[...new Set(EPISODES.filter(e=>state.read.includes(e.id)).map(e=>e.personId))];content='<h3>読んだ人物</h3>'+(ids.length?ids.map(id=>personButton(id)).join(''):'<p>読んだ話に「読んだよ」をつけてみよう。</p>');}
 else{content=startCourseHtml(c,u);}
 const home=view==='course';
 const heading=home?'<div class="ijin-eyebrow">読む → 根拠を見つける → 比べる</div><h2>学年やテーマから、学ぼう</h2><section class="ijin-grade-section" aria-labelledby="ijin-grade-title"><h3 id="ijin-grade-title">何年生？</h3><div class="ijin-grades">'+IJIN_COURSES.map(x=>'<button type="button" data-grade="'+x.id+'" aria-pressed="'+(c?.id===x.id)+'">'+esc(x.label)+'</button>').join('')+'</div><p class="ijin-grade-note">学年はおすすめの目安です。学校の進み方に合わせて変えられます。</p></section>'+(state.last?'<button type="button" class="ijin-resume" data-open="'+esc(state.last)+'"><span>続きの人物を読む</span><strong>'+esc(byId.get(state.last).name)+' →</strong></button>':''):'<div class="ijin-work-heading"><button type="button" data-action="home">← 学年・目的から選ぶ</button><button type="button" data-action="free">人物をさがす</button></div>';
 nav.innerHTML=heading+'<div class="ijin-recs">'+content+'</div>'+(home?startEntriesHtml()+'<button type="button" data-action="unknown" class="ijin-secondary ijin-unknown">何から始める？</button>':'')+learningShortcutsHtml()+
 '<details class="ijin-adults"><summary>先生・保護者の方／教材・学習記録の管理</summary><a class="ijin-worksheet-link" href="teacher-hub.html" target="_blank" rel="noopener noreferrer">先生・保護者の教材室（45分授業・学習プリント・探究カード）</a><p>人物の挑戦・工夫・協力者を読み比べ、根拠のある感想をまとめます。学年別はおすすめであり、学校の必修単元や正式な学習順序を示すものではありません。本文・人物像には出典の追加確認が必要な内容があります。</p><p>音声：VOICEVOX:四国めたん（ノーマル）。試聴承認済みの音声だけを再生します。未登録の話は準備中です。</p><p id="ijin-save-status">'+(storageOK?'学習記録はこの端末だけに保存します。':storageConflict?'別の画面の記録を保護するため保存を止めています。':'端末に保存できません。')+'</p><div class="ijin-adult-actions"><button type="button" data-action="export">記録を保存する（JSON）</button><button type="button" data-action="reset">この端末の記録を消す</button></div>'+backupPreviewHtml()+'</details>';
 if(view==='scenes')nav.querySelectorAll('img[data-scene-thumb]').forEach(img=>{const fallback=()=>{img.hidden=true;const note=img.nextElementSibling;if(note)note.hidden=false;};img.addEventListener('error',fallback,{once:true});if(img.complete&&!img.naturalWidth)fallback();});
}
function scrollToList(){listStart.scrollIntoView({block:'start',behavior:'auto'});const input=document.getElementById('search-input');input?.focus({preventScroll:true});}
nav.addEventListener('change',e=>{if(e.target.id==='ijin-backup-file'&&backupAPI&&e.target.files?.[0])readBackupFile(e.target.files[0]);});
nav.addEventListener('submit',e=>{const storyForm=e.target.closest('[data-story-search]');if(storyForm&&view==='story-library'){e.preventDefault();storyQuery=String(storyForm.querySelector('input[name="query"]')?.value||'').trim().slice(0,80);storyPageNumber=1;renderNav();nav.querySelector('#ijin-story-query')?.focus({preventScroll:true});return;}const form=e.target.closest('[data-card-search]');if(!form||view!=='collection')return;e.preventDefault();const input=form.querySelector('input[name="query"]');collectionQuery=String(input?.value||'').trim().slice(0,80);collectionPageNumber=1;renderNav();nav.querySelector('#ijin-card-query')?.focus({preventScroll:true});});
nav.addEventListener('input',e=>{const t=e.target.closest('textarea[data-notebook-field]');if(view==='notebook'&&t&&nav.contains(t))updateNotebook(t.dataset.notebookPerson||'',t.dataset.notebookField,t.value);});
nav.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||!nav.contains(b))return;
 if(b.dataset.storyReview&&view==='story-library'){
  if(!['all','reviewed','pending'].includes(b.dataset.storyReview))return;
  storyReview=b.dataset.storyReview;storyPageNumber=1;renderNav();nav.querySelector('[data-story-review="'+storyReview+'"]')?.focus({preventScroll:true});return;
 }
 if(b.dataset.storyReading&&view==='story-library'){
  if(!['all','read','unread'].includes(b.dataset.storyReading))return;
  storyReading=b.dataset.storyReading;storyPageNumber=1;renderNav();nav.querySelector('[data-story-reading="'+storyReading+'"]')?.focus({preventScroll:true});return;
 }
 if(b.dataset.storyScope&&view==='story-library'){
  if(!['all','unit'].includes(b.dataset.storyScope)||(b.dataset.storyScope==='unit'&&!selectedStoryUnit()))return;
  storyScope=b.dataset.storyScope;storyPageNumber=1;renderNav();nav.querySelector('[data-story-scope="'+storyScope+'"]')?.focus({preventScroll:true});return;
 }
 if(b.dataset.storyPage&&view==='story-library'){
  if(!['prev','next'].includes(b.dataset.storyPage))return;
  const p=storyLibraryPage();storyPageNumber=Math.min(p.pages,Math.max(1,p.page+(b.dataset.storyPage==='next'?1:-1)));renderNav();const result=nav.querySelector('[data-story-results]');if(result){result.tabIndex=-1;result.focus({preventScroll:true});result.scrollIntoView({block:'start'});}return;
 }
 if(b.dataset.storyOpen&&view==='story-library'){
  const r=storyLibraryPage().items.find(x=>x.id===b.dataset.storyOpen);if(r)openDetail(r.personId,r.id,{fromLink:true});return;
 }
 if(b.dataset.notebookOpen){if(view==='notebook'&&(state.comparisonNotes[b.dataset.notebookOpen]||notebookDrafts.has(b.dataset.notebookOpen)))openComparisonNotebook(b.dataset.notebookOpen);return;}
 if(b.dataset.notebookEpisode){if(view==='notebook'&&updateNotebook(b.dataset.notebookPerson,'episodeId',b.dataset.notebookEpisode)){renderNav();[...nav.querySelectorAll('[data-notebook-episode]')].find(x=>x.dataset.notebookEpisode===b.dataset.notebookEpisode)?.focus({preventScroll:true});}return;}
 if(b.dataset.notebookRead){const n=currentNotebook(),id=b.dataset.notebookRead,ep=b.dataset.notebookReadEpisode;if(view==='notebook'&&n?.entries[id]?.episodeId===ep&&epByPerson.get(id)?.some(x=>x.id===ep))openDetail(id,ep);return;}
 if(b.dataset.relationCourse){const c=currentRelationCourses().find(x=>x.id===b.dataset.relationCourse);if(view!=='relation-courses'||!c)return;activeRelationCourse=c.id;activeLink='';activeTrail='';renderNav();focusSourceHeading();return;}
 if(b.dataset.courseEdge){const c=currentRelationCourses().find(x=>x.id===activeRelationCourse);if(view!=='relation-courses'||!c?.edges.includes(b.dataset.courseEdge))return;activeLink=b.dataset.courseEdge;activeTrail='';renderNav();focusSourceHeading();return;}
 if(b.dataset.networkFocus){const id=b.dataset.networkFocus;if(!networkModel(currentLinks(),LINK_KINDS,byId,id).ids.includes(id))return;networkFocus=id;networkReturn=false;activeLink='';activeTrail='';view='network';renderNav();focusSourceHeading();return;}
 if(b.dataset.networkRead){const id=b.dataset.networkRead;if(view==='network'&&networkModel(currentLinks(),LINK_KINDS,byId,networkFocus).focus===id)openDetail(id);return;}
 if(b.dataset.networkEdge){const id=b.dataset.networkEdge,m=networkModel(currentLinks(),LINK_KINDS,byId,networkFocus);if(view!=='network'||!Object.values(m.lanes).flat().some(x=>x.edge.id===id))return;networkFocus=m.focus;networkReturn=true;activeLink=id;activeTrail='';view='links';renderNav();focusSourceHeading();return;}
 if(b.dataset.trailOpen){networkReturn=false;const t=currentTrails().find(x=>x.id===b.dataset.trailOpen);if(!t)return;activeTrail=t.id;activeLink=t.steps[0];view='links';renderNav();focusSourceHeading();return;}
 if(b.hasAttribute('data-trail-step')){const t=currentTrails().find(x=>x.id===activeTrail),id=trailStepId(t,b.dataset.trailStep);if(!id)return;activeLink=id;renderNav();focusSourceHeading();return;}
 if(b.dataset.linkGroup){networkReturn=false;if(b.dataset.linkGroup!=='all'&&!Object.hasOwn(LINK_KINDS,b.dataset.linkGroup))return;linkGroup=b.dataset.linkGroup;activeLink='';activeTrail='';view='links';renderNav();nav.querySelector('[data-link-group="'+linkGroup+'"]')?.focus({preventScroll:true});return;}
 if(b.dataset.linkOpen){networkReturn=false;if(!currentLinks().some(r=>r.id===b.dataset.linkOpen))return;activeTrail='';activeLink=b.dataset.linkOpen;view='links';renderNav();focusSourceHeading();return;}
 if(b.dataset.linkPerson){const r=currentLinks().find(x=>x.id===activeLink);if(r&&[r.from,r.to].includes(b.dataset.linkPerson))openDetail(b.dataset.linkPerson);return;}
 if(b.hasAttribute('data-link-answer')){if(setConnectionAnswer(currentLinks(),activeLink,b.dataset.linkAnswer,linkAnswers)){renderNav();nav.querySelector('[data-link-answer="'+b.dataset.linkAnswer+'"]')?.focus({preventScroll:true});}return;}
 if(b.dataset.sceneGroup){if(!['all','science','history','art','other'].includes(b.dataset.sceneGroup))return;sceneGroup=b.dataset.sceneGroup;view='scenes';renderNav();nav.querySelector('[data-scene-group="'+sceneGroup+'"]')?.focus({preventScroll:true});return;}
 if(b.dataset.sceneEpisode){const row=currentSceneRows().find(x=>x.id===b.dataset.sceneEpisode);if(!row)return;openDetail(row.person.id,row.id);const target=detailSection.querySelector('[data-scene-id="'+row.id+'"] h4,[data-text-scene-id="'+row.id+'"] h4');if(target)jumpDetailTarget(target);return;}
 if(b.dataset.cardStatus){if(!['all','collected','reading','complete','unread','saved','reviewed'].includes(b.dataset.cardStatus))return;collectionStatus=b.dataset.cardStatus;collectionPageNumber=1;view='collection';renderNav();nav.querySelector('[data-card-status="'+collectionStatus+'"]')?.focus({preventScroll:true});return;}
 if(b.dataset.cardRegion){if(!['all','japan','foreign'].includes(b.dataset.cardRegion))return;collectionRegion=b.dataset.cardRegion;collectionPageNumber=1;view='collection';renderNav();nav.querySelector('[data-card-region="'+collectionRegion+'"]')?.focus({preventScroll:true});return;}
 if(b.dataset.cardPage){if(!['prev','next'].includes(b.dataset.cardPage))return;const current=collectionPage(collectionFilter(currentCollection(),collectionStatus,collectionRegion,collectionQuery),collectionPageNumber);collectionPageNumber=Math.max(1,Math.min(current.pages,current.page+(b.dataset.cardPage==='next'?1:-1)));renderNav();const heading=nav.querySelector('[data-card-results]');if(heading){heading.setAttribute('tabindex','-1');heading.focus({preventScroll:true});heading.scrollIntoView({block:'start',behavior:'auto'});}return;}
 if(b.dataset.cardReviewed){if(view!=='collection')return;const r=currentCollection().find(x=>x.person.id===b.dataset.cardReviewed);if(r?.firstReviewed)openDetail(r.person.id,r.firstReviewed);return;}
 if(b.dataset.cardHistory){if(view!=='collection')return;if(currentHistoryRows().some(r=>r.personId===b.dataset.cardHistory))startHistoryCompare([b.dataset.cardHistory],'collection');return;}
 if(b.dataset.cardOpen){const r=currentCollection().find(x=>x.person.id===b.dataset.cardOpen);if(r)openDetail(r.person.id,r.firstUnread||r.firstRead||r.first);return;}
 if(b.dataset.journeyOpen){if(view!=='history-journeys'||!currentHistoryJourneys().some(x=>x.id===b.dataset.journeyOpen))return;activeHistoryJourney=b.dataset.journeyOpen;renderNav();focusSourceHeading();return;}
 if(b.hasAttribute('data-journey-answer')){const m=currentHistoryJourneys().find(x=>x.id===activeHistoryJourney);if(view==='history-journeys'&&journeyAnswer(m,b.dataset.journeyAnswer,historyJourneyAnswers)){renderNav();nav.querySelector('[data-journey-answer="'+b.dataset.journeyAnswer+'"]')?.focus({preventScroll:true});}return;}
 if(b.dataset.hcPerson){if(view!=='history-compare')return;historyCompareIds=historyCompareToggle(historyCompareIds,b.dataset.hcPerson,currentHistoryRows());renderNav();[...nav.querySelectorAll('[data-hc-person]')].find(x=>x.dataset.hcPerson===b.dataset.hcPerson)?.focus({preventScroll:true});return;}
 if(b.dataset.hcFromLink){const r=currentLinks().find(x=>x.id===b.dataset.hcFromLink);if(r&&historyCompareSelection([r.from,r.to],currentHistoryRows()).length===2)startHistoryCompare([r.from,r.to],view==='relation-courses'?'relation-courses':'links');return;}
 if(b.dataset.hcLink){networkReturn=false;const r=currentLinks().find(x=>x.id===b.dataset.hcLink);if(view==='history-compare'&&r&&historyCompareIds.includes(r.from)&&historyCompareIds.includes(r.to)){linkGroup='all';activeTrail='';activeLink=r.id;view='links';renderNav();focusSourceHeading();}return;}
 if(b.dataset.historyCentury){const valid=['all','unplaced',...currentHistoryRows().filter(r=>r.decade!==null).map(r=>String(Math.floor(r.decade/100)*100))];if(!valid.includes(b.dataset.historyCentury))return;historyCentury=b.dataset.historyCentury;historyDecade='all';view='history';renderNav();nav.querySelector('[data-history-century="'+historyCentury+'"]')?.focus({preventScroll:true});return;}
 if(b.dataset.historyGroup){const groups=['all',...new Set(currentHistoryRows().map(r=>r.group))];if(!groups.includes(b.dataset.historyGroup))return;historyGroup=b.dataset.historyGroup;historyDecade='all';view='history';renderNav();[...nav.querySelectorAll('[data-history-group]')].find(x=>x.dataset.historyGroup===historyGroup)?.focus({preventScroll:true});return;}
 if(b.dataset.historyDecade){const valid=['all','unplaced',...currentHistoryRows().filter(r=>r.decade!==null).map(r=>String(r.decade))];if(!valid.includes(b.dataset.historyDecade))return;historyDecade=b.dataset.historyDecade;view='history';renderNav();nav.querySelector('[data-history-decade="'+historyDecade+'"]')?.focus({preventScroll:true});return;}
 if(b.dataset.historyEvent){const row=currentHistoryRows().find(r=>r.id===b.dataset.historyEvent);if(row)openDetail(row.personId,row.episodeId);return;}
 if(b.dataset.historyAnswer){const qs=buildHistoryQuiz(currentHistoryRows());if(!qs.length)return;const q=qs[historyQuizIndex%qs.length];if(!q.options.some(r=>r.id===b.dataset.historyAnswer))return;historyQuizChoice=b.dataset.historyAnswer;renderNav();[...nav.querySelectorAll('[data-history-answer]')].find(x=>x.dataset.historyAnswer===historyQuizChoice)?.focus({preventScroll:true});return;}
 if(b.dataset.birthEra){birthPeriod=b.dataset.birthEra;birthPage=1;view='birth';renderNav();nav.querySelector('[data-birth-era="'+birthPeriod+'"]')?.focus({preventScroll:true});return;}
 if(b.dataset.birthRegion){birthRegion=b.dataset.birthRegion;birthPage=1;view='birth';renderNav();nav.querySelector('[data-birth-region="'+birthRegion+'"]')?.focus({preventScroll:true});return;}
 if(b.dataset.birthCompare){const id=b.dataset.birthCompare;if(!byId.has(id))return;if(state.compare.includes(id))state.compare=state.compare.filter(x=>x!==id);else if(state.compare.length<3)state.compare.push(id);persist();renderNav();nav.querySelector('[data-birth-compare="'+id+'"]')?.focus({preventScroll:true});return;}
 if(b.dataset.sourcePerson){const id=b.dataset.sourcePerson;if(!Object.hasOwn(SOURCE_LAB_CASES,id)||!byId.has(id))return;openDetail(id);const lab=detailSection.querySelector('.ijin-source-lab');const h=lab?.querySelector('h3');if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true});h.scrollIntoView({block:'start',behavior:'auto'});}return;}
 if(b.dataset.sourcePair){if(!SOURCE_PAIRS.some(p=>p.id===b.dataset.sourcePair))return;activeSourcePair=b.dataset.sourcePair;view='source';renderNav();focusSourceHeading();return;}
 if(b.hasAttribute('data-source-answer')){if(sourcePairAnswer(SOURCE_PAIRS,activeSourcePair,b.dataset.sourceAnswer,sourcePairAnswers)){renderNav();nav.querySelector('[data-source-answer="'+b.dataset.sourceAnswer+'"]')?.focus({preventScroll:true});}return;}
 if(b.dataset.mission){startMission(b.dataset.mission);return;}
 if(b.dataset.missionRead){const m=missionAPI?.get(b.dataset.missionRead);if(m)openDetail(m.personId,m.episodeId);return;}
 if(b.dataset.missionAnswer){const next=missionAPI?.answer(state.missions,activeMission,b.dataset.missionAnswer);if(next){state.missions=next;persist();renderNav();nav.querySelector('[data-mission-answer="'+b.dataset.missionAnswer+'"]')?.focus({preventScroll:true});}return;}
 if(b.dataset.timelineAdd){const m=missionAPI?.get(activeMission);if(m?.events.some(e=>e.id===b.dataset.timelineAdd)&&!timelineOrder.includes(b.dataset.timelineAdd)){timelineOrder.push(b.dataset.timelineAdd);timelineFeedback='';renderNav();(nav.querySelector('[data-timeline-add]')||nav.querySelector('[data-action="timeline-check"]'))?.focus({preventScroll:true});}return;}
 if(b.dataset.timelineRemove){timelineOrder=timelineOrder.filter(id=>id!==b.dataset.timelineRemove);timelineFeedback='';renderNav();nav.querySelector('[data-timeline-add="'+b.dataset.timelineRemove+'"]')?.focus({preventScroll:true});return;}
 if(b.dataset.backupMode&&backupParsed?.ok&&['merge','replace'].includes(b.dataset.backupMode)){backupMode=b.dataset.backupMode;backupChangeLimit=40;backupReview=backupAPI.preview(state,backupParsed,{mode:backupMode});backupMessage='まだ記録は変わっていません。件数と変更内容を確認してください。';renderBackup('[data-backup-mode="'+backupMode+'"]');return;}
 if(b.dataset.startPerson){const id=b.dataset.startPerson,ep=b.dataset.startEpisode;if(epByPerson.get(id)?.some(x=>x.id===ep))openDetail(id,ep);return;}
 if(b.dataset.open){openDetail(b.dataset.open);return;}
 if(b.dataset.compareRemove){state.compare=state.compare.filter(id=>id!==b.dataset.compareRemove);persist();renderNav();focusSourceHeading();return;}
 if(b.dataset.grade){state.grade=b.dataset.grade;state.unit='';view='course';persist();renderNav();nav.querySelector('[data-grade="'+state.grade+'"]')?.focus();return;}
 if(b.dataset.unit){const course=IJIN_COURSES.find(x=>x.id===state.grade);if(!course?.units.some(x=>x.id===b.dataset.unit))return;state.unit=b.dataset.unit;view='course';persist();renderNav();nav.querySelector('[data-start-person]')?.focus();return;}
 switch(b.dataset.action){
 case 'home':view='course';renderNav();nav.querySelector('h2')?.setAttribute('tabindex','-1');nav.querySelector('h2')?.focus();break;
 case 'explore':case 'investigate':view=b.dataset.action;renderNav();focusSourceHeading();break;
 case 'backup-more':{const previous=backupChangeLimit;backupChangeLimit+=40;renderBackup();const list=nav.querySelector('.ijin-backup-changes');if(list){list.closest('details').open=true;const item=list.children[previous];if(item){item.setAttribute('tabindex','-1');item.focus();}}break;}
 case 'backup-choose':nav.querySelector('#ijin-backup-file')?.click();break;
 case 'backup-cancel':backupTicket++;backupBusy=false;backupParsed=null;backupReview=null;backupFileName='';backupMessage='取り込みを中止しました。今の記録はそのままです。';renderBackup('[data-action="backup-choose"]');break;
 case 'backup-apply':applyBackup();break;
 case 'free':scrollToList();break;
 case 'story-library':storyReview='reviewed';storyReading='all';storyScope='all';storyQuery='';storyPageNumber=1;view='story-library';renderNav();focusSourceHeading();break;
 case 'story-clear-search':storyQuery='';storyPageNumber=1;renderNav();nav.querySelector('#ijin-story-query')?.focus();break;
 case 'relation-courses':case 'courses-list':networkReturn=false;activeRelationCourse='';activeLink='';activeTrail='';view='relation-courses';renderNav();focusSourceHeading();break;
 case 'course-detail-back':activeLink='';view='relation-courses';renderNav();focusSourceHeading();break;
 case 'courses-back':case 'links':case 'network-back':networkReturn=false;linkGroup='all';activeLink='';activeTrail='';view='links';renderNav();focusSourceHeading();break;
 case 'network':networkReturn=false;activeLink='';activeTrail='';view='network';renderNav();focusSourceHeading();break;
 case 'trail-back':case 'link-list':activeTrail='';activeLink='';view=networkReturn?'network':'links';networkReturn=false;renderNav();focusSourceHeading();break;
 case 'scenes':view='scenes';sceneGroup='all';renderNav();focusSourceHeading();break;
 case 'source':case 'source-list':activeSourcePair='';view='source';renderNav();focusSourceHeading();break;
 case 'hc-open':startHistoryCompare([],'history');break;
 case 'hc-from-compare':startHistoryCompare(state.compare,'compare');break;
 case 'hc-back':view=historyCompareOrigin==='history-journeys'?'history-journeys':historyCompareOrigin==='relation-courses'?'relation-courses':historyCompareOrigin==='links'?'links':historyCompareOrigin==='compare'?'compare':historyCompareOrigin==='collection'?'collection':'history';renderNav();focusSourceHeading();break;
 case 'journeys':case 'journey-list':activeHistoryJourney='';view='history-journeys';renderNav();focusSourceHeading();break;
 case 'journey-back':view='history';renderNav();focusSourceHeading();break;
 case 'journey-compare':{const m=currentHistoryJourneys().find(x=>x.id===activeHistoryJourney);if(view==='history-journeys'&&m)startHistoryCompare(m.ids,'history-journeys');break;}
 case 'journey-notebook':{const m=currentHistoryJourneys().find(x=>x.id===activeHistoryJourney);if(view==='history-journeys'&&m)openComparisonNotebook(comparisonNoteKey(m.ids,byId));break;}
 case 'history':historyGroup='all';historyCentury='all';historyDecade='all';historyQuizIndex=0;historyQuizChoice='';view='history';renderNav();focusSourceHeading();break;
 case 'history-quiz-next':{const qs=buildHistoryQuiz(currentHistoryRows());if(qs.length){historyQuizIndex=(historyQuizIndex+1)%qs.length;historyQuizChoice='';renderNav();nav.querySelector('[data-history-answer]')?.focus({preventScroll:true});}break;}
 case 'birth':view='birth';renderNav();nav.querySelector('[data-birth-era]')?.focus();break;
 case 'birth-more':{const before=birthPage*birthPageSize;birthPage++;renderNav();nav.querySelectorAll('.ijin-birth-person [data-open]')[before]?.focus();break;}
 case 'mission':case 'mission-list':activeMission='';timelineOrder=[];timelineFeedback='';view='mission';renderNav();(nav.querySelector('[data-mission]')||nav.querySelector('[data-action="mission"]'))?.focus();break;
 case 'timeline-check':{const next=missionAPI?.finishTimeline(state.missions,activeMission,timelineOrder);if(next){state.missions=next;persist();timelineFeedback='✓ 古い順に並びました！';}else timelineFeedback='順番がまだ違います。本文や資料を見直してみよう。';renderNav();nav.querySelector('[data-action="timeline-check"]')?.focus({preventScroll:true});break;}
 case 'mission-next':{const list=missionAPI?.missions||[],i=list.findIndex(m=>m.id===activeMission);if(i>=0&&list.length)startMission(list[(i+1)%list.length].id);break;}
 case 'today':{const unseen=PEOPLE.filter(p=>(epByPerson.get(p.id)||[]).some(ep=>!state.read.includes(ep.id)));const pool=unseen.length?unseen:PEOPLE;openDetail(pool[Math.floor(Math.random()*pool.length)].id);break;}
 case 'notebook':notebookKey='';notebookStatus='';view='notebook';renderNav();focusSourceHeading();break;
 case 'notebook-current':openComparisonNotebook(comparisonNoteKey(state.compare,byId));break;
 case 'notebook-save':if(view==='notebook')saveNotebook();break;
 case 'notebook-delete':if(view==='notebook')deleteNotebook();break;
 case 'notebook-print':{const n=currentNotebook();if(view==='notebook'&&n)printNoteHtml(comparisonNotebookPrint(n,byId,epByPerson,window.IJIN_EVIDENCE||{},esc));break;}
 case 'compare':view='compare';renderNav();focusSourceHeading();break;
 case 'saved':view='saved';renderNav();focusSourceHeading();break;
 case 'card-clear-search':collectionQuery='';collectionPageNumber=1;renderNav();nav.querySelector('#ijin-card-query')?.focus();break;
 case 'collection':collectionStatus='all';collectionRegion='all';collectionPageNumber=1;collectionQuery='';view='collection';renderNav();focusSourceHeading();break;
 case 'read':view='read';renderNav();focusSourceHeading();break;
 case 'unknown':{const r=startAPI?.recommend({people:PEOPLE,episodes:EPISODES,evidence:window.IJIN_EVIDENCE||{},read:state.read});if(r)openDetail(r.personId,r.episodeId);else scrollToList();break;}
 case 'export':{const blob=new Blob([JSON.stringify({app:'ijin-episode',schemaVersion:1,version:1,...state},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='ijin-learning.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);break;}
 case 'reset':if(window.confirm('この端末の学年・読んだ話・気になる人物・メモを消しますか？')){state=clean(null);notebookDrafts.clear();notebookKey='';notebookStatus='';sourcePairAnswers.clear();activeSourcePair='';linkAnswers.clear();activeLink='';activeTrail='';linkGroup='all';networkFocus='';networkReturn=false;activeRelationCourse='';historyGroup='all';historyCentury='all';historyDecade='all';historyQuizIndex=0;historyQuizChoice='';historyCompareIds=[];historyCompareOrigin='history';activeHistoryJourney='';historyJourneyAnswers.clear();collectionStatus='all';collectionRegion='all';collectionPageNumber=1;collectionQuery='';view='course';persist();renderNav();renderGrid();}break;
 }
});
/* Visual catalog: all filters combine with the existing region, keyword and field filters. */
function galleryModel(people,episodesByPerson,readIds,savedIds,evidence,scenes){
 const read=new Set(readIds||[]),saved=new Set(savedIds||[]),sceneIds=new Set((scenes||[]).map(r=>r.id));
 return people.map(p=>{const eps=episodesByPerson.get(p.id)||[],reviewed=evidence?.[p.id]?.reviewed;
  return {person:p,total:eps.length,read:eps.filter(e=>read.has(e.id)).length,saved:saved.has(p.id),reviewed:eps.filter(e=>Array.isArray(reviewed)&&reviewed.includes(e.id)).length,scenes:eps.filter(e=>sceneIds.has(e.id)).length};
 });
}
function galleryFilter(rows,mode){
 return rows.filter(r=>mode==='reviewed'?r.reviewed>0:mode==='scene'?r.scenes>0:mode==='saved'?r.saved:mode==='read'?r.read>0:true);
}
function galleryCounts(rows){return Object.fromEntries(['all','reviewed','scene','saved','read'].map(id=>[id,galleryFilter(rows,id).length]));}
function galleryCardHtml(r,mode,esc,portrait){
 const p=r.person,photo=portrait(p,mode==='portrait'?136:64);
 return '<button type="button" class="person-card ijin-visual-person" data-id="'+esc(p.id)+'"><div class="ijin-gallery-portrait">'+photo.html+'<small class="ijin-gallery-likeness">'+esc(photo.label)+'</small></div><div class="person-card-info"><p class="person-card-name">'+(p.nameHtml||esc(p.name))+'</p><p class="person-card-sub">'+esc(p.field||'')+'</p><p class="ijin-gallery-years">'+esc(p.years||'年代不詳')+'</p><span class="ijin-gallery-stats"><span>'+r.total+'話</span>'+(r.reviewed?'<span class="ijin-gallery-reviewed">資料照合 '+r.reviewed+'話</span>':'')+(r.scenes?'<span>観察 '+r.scenes+'件</span>':'')+'</span>'+(r.read||r.saved?'<small class="ijin-record">'+(r.saved?'★ 気になる　':'')+(r.read?'読んだ '+r.read+'話':'')+'</small>':'')+'<span class="ijin-gallery-open" aria-hidden="true">読む ›</span></div></button>';
}
function galleryPortrait(p,size){
 const api=window.IJIN_PORTRAITS,registry=window.IJIN_PORTRAIT_ASSETS,variant=size===136?'card':'thumb';
 const raster=api?.resolve(registry,p.id,variant),art=raster&&api.render(p,size,true,variant,registry);
 if(art)return {html:art,label:api.label(raster.likeness)};
 if(Object.hasOwn(PERSON_PORTRAITS,p.id))return {html:renderPersonPortrait(p,size,true,variant),label:Object.hasOwn(IMAGINED_PORTRAIT_REFERENCES,p.id)?'想像図':'従来のイラスト'};
 return {html:'<span class="ijin-gallery-initial" aria-hidden="true">'+esc(Array.from(p.name||'?')[0]||'?')+'</span>',label:'肖像画準備中'};
}
let galleryMode='portrait',galleryScope='all',galleryRows=new Map();
const galleryControls=document.createElement('section');
galleryControls.className='ijin-gallery-controls';galleryControls.setAttribute('aria-label','図鑑カードの表示と絞り込み');
galleryControls.innerHTML='<div class="ijin-gallery-heading"><h2>偉人を見つけよう</h2><span class="ijin-gallery-result" role="status"></span></div><div class="ijin-gallery-modes" role="group" aria-label="カードの表示形式"><button type="button" data-gallery-mode="portrait" aria-controls="grid" aria-pressed="true">▦ 図鑑カード</button><button type="button" data-gallery-mode="compact" aria-controls="grid" aria-pressed="false">☰ コンパクト</button></div><div class="ijin-gallery-filters" role="group" aria-label="教材・読書記録から絞り込む">'+[['all','すべて'],['reviewed','資料照合あり'],['scene','観察ワーク'],['saved','気になる'],['read','読んだ人物']].map(([id,label])=>'<button type="button" data-gallery-scope="'+id+'" aria-controls="grid" aria-pressed="'+(id==='all')+'"><strong>'+label+'</strong><small data-gallery-count="'+id+'">0人</small></button>').join('')+'</div><p class="ijin-note">肖像はイラスト・想像図であり、史料写真ではありません。資料照合は話単位の記録です。</p>';
grid.before(galleryControls);listing.splice(listing.indexOf(grid),0,galleryControls);grid.dataset.galleryMode=galleryMode;
galleryControls.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(['portrait','compact'].includes(b.dataset.galleryMode)){galleryMode=b.dataset.galleryMode;grid.dataset.galleryMode=galleryMode;for(const btn of galleryControls.querySelectorAll('[data-gallery-mode]'))btn.setAttribute('aria-pressed',String(btn===b));renderGrid();}
 else if(['all','reviewed','scene','saved','read'].includes(b.dataset.galleryScope)){galleryScope=b.dataset.galleryScope;for(const btn of galleryControls.querySelectorAll('[data-gallery-scope]'))btn.setAttribute('aria-pressed',String(btn===b));renderGrid();}
});
const oldRenderCard=renderCard;
renderCard=function(p){const r=galleryRows.get(p.id);return r?galleryCardHtml(r,galleryMode,esc,galleryPortrait):oldRenderCard(p);};
const oldFilter=getFilteredPeople;
getFilteredPeople=function(){
 const q=searchInput.value.trim(),f=fieldSelect.value;
 const base=!q?oldFilter():PEOPLE.filter(p=>matchesSelectedRegion(p)&&(f==='すべて'||p.field===f)&&(!selectedTag||getPersonTags(p.id).includes(selectedTag))&&[p.name,p.reading,p.legacyName,p.legacyReading,p.country,p.field,...(epByPerson.get(p.id)||[]).flatMap(e=>[e.title,...e.tags])].some(x=>typeof x==='string'&&x.includes(q)));
 const rows=galleryModel(base,epByPerson,state.read,state.saved,window.IJIN_EVIDENCE||{},currentSceneRows().filter(r=>SCENE_TOPICS.some(t=>t.id===r.id))),counts=galleryCounts(rows),visible=galleryFilter(rows,galleryScope);
 galleryRows=new Map(visible.map(r=>[r.person.id,r]));
 for(const [key,n] of Object.entries(counts))galleryControls.querySelector('[data-gallery-count="'+key+'"]').textContent=n+'人';
 galleryControls.querySelector('[role="status"]').textContent=visible.length+' / '+base.length+'人';
 randomBtn.disabled=visible.length===0;
 return visible.map(r=>r.person);
};
searchInput.placeholder='名前・国・分野・話の題名でさがす';searchInput.setAttribute('aria-label','人物や話を検索');
const oldOpen=openDetail,oldClose=closeDetail;
openDetail=function(id,episodeId,options={}){
 if(!byId.has(id))return;
 if(detailSection.hidden){lastFocus=document.activeElement;lastY=window.scrollY;}
 if(!options.fromLink){state.last=id;persist();}nav.hidden=true;listing.forEach(e=>e.hidden=true);
 oldOpen(id);
 const ep=epByPerson.get(id)?.find(e=>e.id===episodeId);const target=ep?detailSection.querySelector('[data-episode-id="'+ep.id+'"]')?.previousElementSibling:detailSection.querySelector('h2');if(target){target.setAttribute('tabindex','-1');target.focus({preventScroll:true});if(ep)target.scrollIntoView({block:'start',behavior:'auto'});}
};
closeDetail=function(){oldClose();nav.hidden=false;listing.forEach(e=>e.hidden=false);renderNav();renderGrid();window.scrollTo({top:lastY,behavior:'auto'});if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});else if(lastFocus?.classList?.contains('person-card')){const id=lastFocus.dataset.id;([...grid.querySelectorAll('.person-card')].find(b=>b.dataset.id===id)||galleryControls.querySelector('[data-gallery-scope="'+galleryScope+'"]'))?.focus({preventScroll:true});}else if(view==='story-library'){const id=lastFocus?.dataset?.storyOpen;const target=[...nav.querySelectorAll('[data-story-open]')].find(x=>x.dataset.storyOpen===id);const heading=nav.querySelector('[data-story-results]');if(heading)heading.tabIndex=-1;(target||heading)?.focus({preventScroll:true});}else if(view==='collection'){const key=lastFocus?.dataset?.cardReviewed?'cardReviewed':'cardOpen',id=lastFocus?.dataset?.[key];const target=[...nav.querySelectorAll(key==='cardReviewed'?'[data-card-reviewed]':'[data-card-open]')].find(x=>x.dataset[key]===id);(target||nav.querySelector('[data-action="collection"]'))?.focus({preventScroll:true});}else if(view==='history'||view==='history-compare'||view==='history-journeys'){const id=lastFocus?.dataset?.historyEvent;const target=[...nav.querySelectorAll('[data-history-event]')].find(x=>x.dataset.historyEvent===id);(target||nav.querySelector('[data-action="history"]'))?.focus({preventScroll:true});}else if(view==='notebook'){const id=lastFocus?.dataset?.notebookRead;const target=[...nav.querySelectorAll('[data-notebook-read]')].find(x=>x.dataset.notebookRead===id);(target||nav.querySelector('[data-action="notebook"]'))?.focus({preventScroll:true});}else if(view==='links'||view==='relation-courses'){const id=lastFocus?.dataset?.linkPerson;const target=id&&byId.has(id)?nav.querySelector('[data-link-person="'+esc(id)+'"]'):null;(target||nav.querySelector('[data-action="links"]'))?.focus({preventScroll:true});}else if(view==='scenes'){const id=lastFocus?.dataset?.sceneEpisode;const target=currentSceneRows().some(x=>x.id===id)?nav.querySelector('[data-scene-episode="'+id+'"]'):null;(target||nav.querySelector('[data-action="scenes"]'))?.focus({preventScroll:true});}else if(view==='source'){const id=lastFocus?.dataset?.sourcePerson;const target=id&&byId.has(id)?nav.querySelector('[data-source-person="'+esc(id)+'"]'):null;(target||nav.querySelector('[data-action="source"]'))?.focus({preventScroll:true});}else{const target=nav.querySelector('[data-start-person]')||nav.querySelector('[data-action="free"]');target?.focus({preventScroll:true});}if(!nav.contains(document.activeElement)&&!grid.contains(document.activeElement)){const h=nav.querySelector('.ijin-recs h3')||nav.querySelector('h2');if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true});}}};
function notePrintHtml(person,values,esc){
 const titles=['① 取り組んだこと','② くふう・協力・根拠','③ 自分の生活や社会とのつながり'];
 return '<div class="ijin-print-header">まなびたね｜偉人エピソード図鑑　探究メモ・v2.7</div><h1>'+esc(person.name)+'</h1><p>'+esc(person.years||'')+'　'+esc(person.country||'')+'</p><p>めあて：本文の事実をもとに、人物の工夫と自分の学びをつなげる。</p><div class="ijin-print-flow"><span>取り組み</span><b aria-hidden="true">→</b><span>工夫・根拠</span><b aria-hidden="true">→</b><span>自分の学び</span></div>'+titles.map((title,i)=>'<section class="ijin-print-box"><h2>'+title+'</h2>'+(typeof values[i]==='string'&&values[i].trim()?'<p class="ijin-print-response">'+esc(values[i])+'</p>':'<div class="ijin-print-lines">'+('<span></span>'.repeat(5))+'</div>')+'</section>').join('')+'<p class="ijin-print-footer">アプリの人物ページで本文・参考資料を確認しよう。氏名などの個人情報を入力する必要はありません。</p>';
}
function printInquiry(person,values){printNoteHtml(notePrintHtml(person,values,esc));}
function printNoteHtml(html){
 const id='ijin-print-note';const previous=document.getElementById(id);if(previous){previous.remove();document.body.classList.remove('ijin-printing-note');}
 const node=document.createElement('div');node.id=id;node.innerHTML=html;
 const clean=()=>{document.body.classList.remove('ijin-printing-note');node.remove();window.removeEventListener('afterprint',clean);};
 document.body.append(node);document.body.classList.add('ijin-printing-note');window.addEventListener('afterprint',clean,{once:true});
 try{window.print();}catch(error){clean();throw error;}
}
function trackFor(ep){
 const registry=window.IJIN_VOICEVOX_AUDIO;
 if(!ep||typeof ep.id!=='string'||!/^(?:\d{3}|[A-Z]\d{2})-\d{2}$/.test(ep.id)||!registry||!Object.hasOwn(registry,ep.id))return null;
 const m=registry[ep.id];
 if(!m||m.voice!=='VOICEVOX:四国めたん'||m.style!=='ノーマル'||m.review!=='approved'||typeof m.reviewedAt!=='string'||!Number.isFinite(Date.parse(m.reviewedAt))||typeof m.hash!=='string'||!/^[a-f0-9]{64}$/.test(m.hash)||typeof m.audioSha256!=='string'||!/^[a-f0-9]{64}$/.test(m.audioSha256)||!Number.isInteger(m.bytes)||m.bytes<=1000)return null;
 return m.file==='audio/'+ep.id+'-'+m.hash.slice(0,12)+'.mp3'?m:null;
}
/* 2026-12-10 v2.6: source literacy, hints and transfer; no storage schema change. */
const SOURCE_LAB_CASES = {
  "032": {
    "title": "地図はどう完成した？",
    "source": "国土地理院：伊能図",
    "url": "https://service.gsi.go.jp/kochizu/app/about/inoutaizu_saisyokuzu",
    "summary": "1800〜1816年に全国測量を行い、忠敬の死後の1821年に完成図がまとめられた。大図・中図・小図は縮尺が異なる。",
    "items": [
      {
        "claim": "地図の完成には忠敬の死後も続いた仕事が関わっている。",
        "supported": true,
        "hint": "測量と完成は同じ年かな？",
        "why": "完成は1821年で、忠敬の死後も作業が続いた。"
      },
      {
        "claim": "この資料で忠敬が測量中に仲間にかけた言葉まで正確に分かる。",
        "supported": false,
        "hint": "会話を記録した資料かな？",
        "why": "この要約には具体的な会話の記録がない。日記や手紙なども調べよう。"
      }
    ],
    "transfer": "地図を作るために、測る人以外にどんな役割が必要かな？"
  },
  "064": {
    "title": "数字で病院の課題を伝える",
    "source": "総務省統計局：ナイチンゲールと統計",
    "url": "https://www.stat.go.jp/naruhodo/15_episode/episode/nightingale.html",
    "summary": "傷病者のデータを分析し、死亡と病院の衛生状態などの関係を調べた。統計に詳しくない人にも伝わるよう図を使った。",
    "items": [
      {
        "claim": "図を使った目的の一つは、数字に詳しくない人にも問題を伝えることだった。",
        "supported": true,
        "hint": "誰に伝えるための工夫だった？",
        "why": "資料には分かりやすく伝える工夫が記されている。"
      },
      {
        "claim": "この資料だけで、どの病院でも同じ対策が必ず成功すると分かる。",
        "supported": false,
        "hint": "一つの時代の記録から、すべての場合を決められる？",
        "why": "他の病院や時代に当てはまるかは、条件と新しいデータを確かめる必要がある。"
      }
    ],
    "transfer": "学校で改善したいことを伝えるなら、どんな情報を集めて図にするとよいかな？"
  },
  "N10": {
    "title": "青色LEDを支えた材料研究",
    "source": "名古屋大学：青色LEDがIEEE Milestoneに認定",
    "url": "https://www.nagoya-u.ac.jp/info/press/ledieee_milestone.html",
    "summary": "青色LEDの開発には適した材料を作る難しさがあった。赤﨑勇・天野浩らは1985年に良質な窒化ガリウムの単結晶を作り、研究を進めた。",
    "items": [
      {
        "claim": "青色LEDには材料そのものの研究が重要だった。",
        "supported": true,
        "hint": "開発を難しくしていたのは何を作ること？",
        "why": "材料の作製が困難で、結晶の研究が行われた。"
      },
      {
        "claim": "赤﨑勇は研究のすべてを一人で行ったと分かる。",
        "supported": false,
        "hint": "資料には何人の研究者が出てくる？",
        "why": "天野浩らとの研究も記されている。共同研究の役割も調べよう。"
      }
    ],
    "transfer": "身近な製品を選び、材料・部品・完成品を研究する人について考えよう。"
  },
  "N29": {
    "title": "作品の光と作者を調べる",
    "source": "太田記念美術館：コレクション5",
    "url": "https://www.ukiyoe-ota-muse.jp/collection/list05/",
    "summary": "葛飾応為の作品『吉原格子先之図』は暗い夜と明るい室内の対比を工夫している。画中の提灯の文字も作者を確かめる手がかりとなる。",
    "items": [
      {
        "claim": "光と影の対比は、この作品を読み解く手がかりになる。",
        "supported": true,
        "hint": "明るいところと暗いところを比べよう。",
        "why": "美術館の解説は明暗の表現を作品の特徴としている。"
      },
      {
        "claim": "絵を見れば描かれた人が実際に話した言葉を正確に知ることができる。",
        "supported": false,
        "hint": "絵と会話の記録は同じかな？",
        "why": "絵は視覚表現の資料だが、実際の会話を正確に記録したものとは限らない。"
      }
    ],
    "transfer": "身近な絵や写真で、見える事実と自分の解釈を分けて説明しよう。"
  },
  "002": {
    "title": "研究の積み重ねと人材育成",
    "source": "北里大学薬学部：学祖 北里柴三郎",
    "url": "https://www.kitasato-u.ac.jp/pharm/faculty/kitasato/",
    "summary": "1889〜1890年に破傷風の研究で成果を上げ、1892年に研究所を設立した。自らの研究に加え、門下生の研究も支援した。",
    "items": [
      {
        "claim": "北里柴三郎は自分の研究だけでなく、研究する人を育てることにも関わった。",
        "supported": true,
        "hint": "本人以外にどんな人が登場する？",
        "why": "大学の資料には門下生の研究と北里による支援が記載されている。"
      },
      {
        "claim": "北里の研究で、すべての感染症が治るようになったと分かる。",
        "supported": false,
        "hint": "どんな病気に関する研究が紹介されている？",
        "why": "特定の研究成果から、すべての感染症が治るとは判断できない。"
      }
    ],
    "transfer": "一人で調べることと仲間と調べることのよさを考えよう。"
  }
};
/* Source-to-source comparison: uses existing source summaries, session only. */
const SOURCE_PAIRS = [
  {
    "id": "records",
    "title": "記録で伝える力",
    "ids": [
      "032",
      "064"
    ],
    "question": "二人の仕事に共通する工夫として、資料の要約から考えられるのはどれ？",
    "choices": [
      "記録を残し、地図や図で情報を伝える。",
      "他の人に知らせず、自分の感想だけで決める。",
      "同じ年に同じ方法で調査する。"
    ],
    "correct": 0,
    "hint": "測量の結果は何になった？ 病院のデータはどう伝えた？",
    "explanation": "地図も統計の図も、集めた情報を整理し、ほかの人が理解する手がかりになる。二人の時代や目的、方法が同じという意味ではない。",
    "transfer": "学校の中で調べたいことを一つ決め、地図とグラフのどちらで伝えるとよいか考えよう。"
  },
  {
    "id": "collaboration",
    "title": "一人の力と仲間の力",
    "ids": [
      "N10",
      "002"
    ],
    "question": "二人の資料を読み比べると、研究についてどんなことがいえる？",
    "choices": [
      "発見には必ず一人だけが関わっていた。",
      "研究は一人の成果だけでなく、協力や人材育成にも支えられる。",
      "研究が成功すれば、すべての社会問題を解決できる。"
    ],
    "correct": 1,
    "hint": "LEDの研究に登場する人たちと、北里の門下生に注目しよう。",
    "explanation": "赤崎の材料研究には共同研究者が関わり、北里は研究する人の育成にも力を注いだ。個人の働きと周囲の協力の両方を調べることが大切。",
    "transfer": "グループで調べ学習をするとき、役割をどう分ければ互いの力を生かせるか考えよう。"
  },
  {
    "id": "visual",
    "title": "絵や地図は何を教えてくれる？",
    "ids": [
      "N29",
      "032"
    ],
    "question": "絵や地図を歴史の資料として使うときに、どんなことに気をつける？",
    "choices": [
      "絵や地図から、その場のすべての会話が分かる。",
      "見たものの解釈はいつでも一つに決まる。",
      "表現や位置などの情報を読み取り、分からないことは別の資料で確かめる。"
    ],
    "correct": 2,
    "hint": "絵の明暗や地図の縮尺は調べられるね。会話まで分かるかな？",
    "explanation": "絵や地図からは視覚的な表現や位置に関する手がかりが得られるが、会話や心情を断定することはできない。別の資料と照らし合わせよう。",
    "transfer": "写真を一枚選び、写っている事実・自分の解釈・さらに知りたいことを一つずつ書こう。"
  }
];
function sourceHubHtml(cases,pairs,people,activeId,answers,esc,portrait){
 const list=Object.entries(cases).filter(([id])=>people.has(id));
 const available=pairs.filter(p=>p.ids.length===2&&p.ids[0]!==p.ids[1]&&p.ids.every(id=>Object.hasOwn(cases,id)&&people.has(id)));
 const m=available.find(p=>p.id===activeId);
 const note='<p class="ijin-note">資料の学習用要約を使う活動です。人物の全エピソードの史実確認を示すものではありません。</p>';
 if(!m){
  const cards=list.map(([id,c])=>{const p=people.get(id);return '<button type="button" class="ijin-mission-card" data-source-person="'+esc(id)+'">'+portrait(p,54,true)+'<span><strong>'+esc(p.name)+'</strong><small>'+esc(c.title)+'｜'+c.items.length+'問</small></span><span aria-hidden="true">›</span></button>';}).join('');
  const completed=available.filter(p=>answers.get(p.id)===p.correct).length;
  return '<h3>資料探偵ミッション</h3><p>資料から分かる事実を見つけ、別の人物の資料と読み比べよう。</p>'+note+'<h4>1. 一人の資料を調べる</h4><div class="ijin-mission-list">'+(cards||'<p>資料を準備しています。</p>')+'</div><h4>2. 二人の資料を読み比べる</h4><p>この画面での達成：'+completed+' / '+available.length+' ミッション</p><div class="ijin-unit-grid">'+available.map(p=>'<button type="button" data-source-pair="'+esc(p.id)+'"><strong>'+esc(p.title)+'</strong><small>'+p.ids.map(id=>esc(people.get(id).name)).join(' × ')+'</small><small>'+(answers.get(p.id)===p.correct?'✓ できた':'挑戦する')+'</small></button>').join('')+'</div><p class="ijin-note">読み比べの回答はこのページを開いている間だけ保持します。</p>';
 }
 const selected=answers.get(m.id);const done=selected===m.correct;
 return '<button type="button" class="ijin-secondary" data-action="source-list">← 資料探偵の一覧へ</button><h3>'+esc(m.title)+'</h3>'+note+'<div class="ijin-compare-grid">'+m.ids.map(id=>{const c=cases[id],p=people.get(id);return '<article class="ijin-compare-card"><h4>'+esc(p.name)+'</h4>'+portrait(p,100,true,'card')+'<p><strong>'+esc(c.title)+'</strong></p><p>'+esc(c.summary)+'</p><p><a href="'+esc(c.url)+'" target="_blank" rel="noopener noreferrer">'+esc(c.source)+'</a></p><button type="button" class="ijin-secondary" data-source-person="'+esc(id)+'">この人物の資料を調べる</button></article>';}).join('')+'</div><div class="ijin-mission-panel"><h4>共通点や違いを見つけよう</h4><p>'+esc(m.question)+'</p><div class="ijin-mission-choices">'+m.choices.map((c,i)=>'<button type="button" data-source-answer="'+i+'" aria-pressed="'+(selected===i)+'">'+esc(c)+'</button>').join('')+'</div><details><summary>考える手がかり</summary><p>'+esc(m.hint)+'</p></details><p class="ijin-feedback" role="status">'+(done?'✓ 正解！ '+esc(m.explanation):selected!==undefined?'もう一度、二つの要約を読み比べよう。':'答えを選んでね。')+'</p></div><div class="ijin-mission-panel"><h4>自分の生活につなげよう</h4><p>'+esc(m.transfer)+'</p><p class="ijin-note">答えは一つではありません。授業ノートや家庭での話し合いに使えます。</p></div><p class="ijin-note">この読み比べの回答は端末に保存しません。</p>';
}
function sourcePairAnswer(pairs,id,raw,answers){
 const m=pairs.find(p=>p.id===id);if(!m||!/^[0-2]$/.test(raw)||Number(raw)>=m.choices.length)return false;
 answers.set(id,Number(raw));return true;
}
function focusSourceHeading(){const h=nav.querySelector('.ijin-recs h3');if(h){h.setAttribute('tabindex','-1');h.focus({preventScroll:true});h.scrollIntoView({block:'start',behavior:'auto'});}}
function sourceLabItems(items,id){return ['064','N29'].includes(id)?items.slice().reverse():items.slice();}
function createSourceLab(personId,doc,data){
 const c=Object.hasOwn(data,personId)?data[personId]:null;if(!c)return null;
 const el=(tag,cls,value)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n;};
 const section=el('section','ijin-evidence ijin-source-lab');section.setAttribute('aria-label','資料探偵ミッション');
 section.append(el('h3','','資料探偵ミッション'),el('h4','',c.title),el('p','','資料から分かることと、この資料だけでは分からないことを見分けよう。'));
 const details=el('details','');details.open=true;details.append(el('summary','','資料の要約'),el('p','',c.summary));
 const link=el('a','',c.source);link.href=c.url;link.target='_blank';link.rel='noopener noreferrer';details.append(link,el('p','ijin-note','資料の確認日：2026-12-10。学習用の要約です。本文全体や生成画像の監修を示すものではありません。'));section.append(details);
 const correct=new Set();const status=el('p','ijin-note','');status.setAttribute('role','status');
 function update(){status.textContent=correct.size+' / '+c.items.length+' 問できた'+(correct.size===c.items.length?'！ 次は下の問いを自分の言葉で考えよう。':'。');}
 sourceLabItems(c.items,personId).forEach((item,i)=>{
  const box=el('section','ijin-scene-panel');box.append(el('h4','',(i+1)+'　'+item.claim));
  const group=el('div','ijin-unit-grid');group.setAttribute('role','group');group.setAttribute('aria-label','問題'+(i+1)+'の選択肢');
  const feedback=el('p','ijin-scene-feedback','選んでみよう。');feedback.setAttribute('role','status');
  const hint=el('details','');hint.append(el('summary','','考える手がかり'),el('p','',item.hint));
  const buttons=[];
  for(const [value,label] of [[true,'資料からいえる'],[false,'この資料だけではいえない']]){
   const b=el('button','ijin-secondary',label);b.type='button';b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{
    buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
    if(value===item.supported){correct.add(i);feedback.textContent='正解！ '+item.why;}
    else {correct.delete(i);feedback.textContent='もう一度、要約や手がかりを読んで考えよう。';}
    update();
   });buttons.push(b);group.append(b);
  }
  box.append(group,hint,feedback);section.append(box);
 });
 section.append(status);update();
 const transfer=el('div','ijin-scene-panel');transfer.append(el('h4','','別の場面でも考えてみよう'),el('p','',c.transfer),el('p','ijin-note','考えたことは下の探究メモや授業ノートに書こう。答えは一つではありません。'));section.append(transfer);
 section.append(el('p','ijin-note','このミッションの回答は保存しません。何度でも取り組めます。'));return section;
}
/* Detail discovery menu: only existing, actually rendered destinations are offered. */
function detailExploreItems(counts){
 const specs=[
  ['read','📖','エピソードを読む',counts.total+'話'],
  ['timeline','🗓','発見・年表',counts.timeline+'件の記録'],
  ['scene','🔎','場面を調べる',counts.scene+'件の観察ワーク'],
  ['source','📚','資料で確かめる','出典・考えるヒント'],
  ['network','↔','人物のつながり',counts.network+'件の関係・比較'],
  ['related','👥','似たテーマの人物','別の人物を調べる'],
  ['mission','💡','人生の転機','ミッションに挑戦'],
  ['note','✏','学んだことを残す','自分の言葉でまとめる']
 ];
 return specs.filter(([id])=>id==='read'?counts.total>0:!!counts[id]);
}
function jumpDetailTarget(target){
 const h=target?.matches('h2,h3,h4')?target:target?.querySelector('h3,h4');
 if(!h||!h.isConnected)return false;
 h.setAttribute('tabindex','-1');h.scrollIntoView({block:'start',behavior:'auto'});h.focus({preventScroll:true});return true;
}
function detailTimelineModel(rows){
 const groups=new Map(),uncertain=[],seen=new Set();
 for(const r of Array.isArray(rows)?rows:[]){
  if(!r||typeof r.id!=='string'||!r.id||seen.has(r.id))continue;
  seen.add(r.id);
  if(r.kind!=='exact'||!Number.isInteger(r.year)||r.year<1000||r.year>9999){uncertain.push(r);continue;}
  if(!groups.has(r.year))groups.set(r.year,[]);
  groups.get(r.year).push(r);
 }
 const years=[...groups.keys()].sort((a,b)=>a-b);
 const span=years.length>=2?years.at(-1)-years[0]:null;
 return {groups:years.map((year,i)=>{
  const gap=i?year-years[i-1]:null;
  return {year,events:groups.get(year),gap,position:span===null?50:(year-years[0])/span*100,gapPercent:gap===null||span===null?null:gap/span*100};
 }),uncertain,span};
}
function detailTimelineHtml(rows,esc){
 const model=detailTimelineModel(rows),{groups,uncertain,span}=model;
 const card=r=>'<article class="ijin-detail-event"><span class="ijin-detail-date">'+esc(r.dateLabel)+'</span><strong>'+esc(r.label)+'</strong>'+(r.kind==='exact'&&Number.isInteger(r.year)&&r.year>=1000&&r.year<=9999?'':'<small>年を一つに決めない記録</small>')+'<button type="button" class="ijin-secondary" data-detail-event-episode="'+esc(r.episodeId)+'">この話を読む</button><details><summary>参考資料</summary><ul>'+r.sources.map(x=>'<li><a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">'+esc(x.name)+'</a></li>').join('')+'</ul></details></article>';
 const axis=span===null?'':'<div class="ijin-life-axis"><div class="ijin-life-endpoints"><span>'+groups[0].year+'年</span><span>'+groups.at(-1).year+'年</span></div><div class="ijin-life-track" aria-hidden="true">'+groups.map(g=>'<span style="left:'+g.position.toFixed(4)+'%"></span>').join('')+'</div><p>最初と最後の記録は <strong data-life-span="'+span+'">'+span+'年</strong> 離れています。</p><p class="ijin-note">点の位置と下の間隔バーは年の差に比例します。生まれてから亡くなるまでの年数ではありません。</p></div>';
 const exact=groups.length?'<h4>年が分かっている出来事</h4>'+axis+'<ol class="ijin-life-years">'+groups.map(g=>'<li data-life-year="'+g.year+'">'+(g.gap===null?'':'<div class="ijin-life-gap"><span>前の記録から <strong data-life-gap="'+g.gap+'">'+g.gap+'年</strong></span><div class="ijin-life-gap-track" aria-hidden="true"><span style="width:'+g.gapPercent.toFixed(4)+'%"></span></div></div>')+'<h5>'+g.year+'年'+(g.events.length>1?'（'+g.events.length+'件・年内の順序は未指定）':'')+'</h5><div class="ijin-detail-events">'+g.events.map(card).join('')+'</div></li>').join('')+'</ol>':'<p>年を一つに確定した登録記録はありません。</p>';
 const extra=uncertain.length?'<h4>年を一つに決めない記録</h4><p class="ijin-note">年代・時期が分かる記録や年代不詳の記録を、確定年の軸に置かず表示します。</p><div class="ijin-detail-events" data-life-uncertain>'+uncertain.map(card).join('')+'</div>':'';
 const activity=span===null?'':'<details class="ijin-life-question"><summary>年表を使って考えよう</summary><p>最初の記録から最後の記録までは、何年の差があるかな？ 年表の年を使って説明しよう。</p><p>計算で確認：'+groups.at(-1).year+' − '+groups[0].year+' ＝ '+span+'年。年だけを比べた差で、月日までの正確な期間ではありません。</p><p>どんな工夫や協力があったのか、本文や参考資料を読んで確かめよう。</p></details>';
 return '<h3>発見・出来事の年表</h3><p class="ijin-note">資料と照合済みの登録記録です。生涯のすべての出来事ではありません。本人の死後に受け継がれた成果も含む場合があります。</p>'+exact+extra+activity;
}
function installDetailExplore(person,episodes,toc,note,evidence,connected,personMissions){
 const d=detailSection;
 const episodeHeading=id=>episodes.some(e=>e.id===id)?d.querySelector('[data-episode-id="'+id+'"]')?.previousElementSibling:null;
 const targets=new Map([['read',toc],['note',note]]);
 const timeline=currentHistoryRows().filter(r=>r.personId===person.id&&episodes.some(e=>e.id===r.episodeId));
 if(timeline.length){
  const section=document.createElement('section');section.className='ijin-detail-timeline ijin-evidence';
  section.innerHTML=detailTimelineHtml(timeline,esc);
  section.addEventListener('click',e=>{const b=e.target.closest('[data-detail-event-episode]');if(b)jumpDetailTarget(episodeHeading(b.dataset.detailEventEpisode));});note.before(section);targets.set('timeline',section);
 }
 const scenes=currentSceneRows().filter(r=>r.person.id===person.id&&SCENE_TOPICS.some(t=>t.id===r.id));
 if(scenes.length){
  const section=document.createElement('section');section.className='ijin-detail-scenes ijin-evidence';
  section.innerHTML='<h3>場面を調べる</h3><div class="ijin-detail-events">'+scenes.map(r=>{
   const actual=d.querySelector('[data-scene-id="'+r.id+'"] h4');
   return '<article class="ijin-detail-event"><strong>'+esc(r.label||r.ep.title)+'</strong><small>'+(!actual?'イラスト準備中・本文と資料で観察':'AI再構成画・観察教材')+'</small><button type="button" class="ijin-secondary" data-detail-scene-episode="'+esc(r.id)+'">'+(actual?'イラストを見る':'手がかりを探究する')+'</button><a class="ijin-worksheet-link" href="scene-worksheets.html?scene='+encodeURIComponent(r.id)+'" target="_blank" rel="noopener noreferrer">観察ワークを印刷する</a></article>';
  }).join('')+'</div>';
  section.addEventListener('click',e=>{const b=e.target.closest('[data-detail-scene-episode]');if(!b||!scenes.some(r=>r.id===b.dataset.detailSceneEpisode))return;const id=b.dataset.detailSceneEpisode;jumpDetailTarget(d.querySelector('[data-scene-id="'+id+'"] h4,[data-text-scene-id="'+id+'"] h4')||episodeHeading(id));});note.before(section);targets.set('scene',section);
 }
 const source=d.querySelector('section.ijin-evidence:not(.ijin-source-lab):not(.ijin-detail-timeline):not(.ijin-detail-scenes)')||d.querySelector('.ijin-source-lab');
 if(source)targets.set('source',source);
 const network=d.querySelector('[data-detail-network]')?.closest('section');
 if(network)targets.set('network',network);
 const similar=[...d.querySelectorAll('section.ijin-related')].find(s=>s!==network&&!s.classList.contains('ijin-birth-related'));
 if(similar&&!network)targets.set('related',similar);
 const mission=[...d.querySelectorAll('section.ijin-mission-panel')].find(s=>s.querySelector('h3')?.textContent==='この人物の転機を考える');
 if(mission)targets.set('mission',mission);
 const counts={total:episodes.length,timeline:timeline.length,scene:scenes.length,source:!!source,network:network?connected.length:0,related:!!similar&&!network,mission:!!mission&&personMissions.length>0,note:true};
 const items=detailExploreItems(counts).filter(([id])=>targets.has(id));
 const menu=document.createElement('section');menu.className='ijin-detail-explore';
 menu.setAttribute('aria-label','この人物を調べる');
 menu.innerHTML='<h3>どこから調べる？</h3><p class="ijin-detail-read-status" role="status"></p><div class="ijin-detail-tiles">'+items.map(([id,icon,label,caption])=>'<button type="button" class="ijin-detail-tile" data-detail-jump="'+id+'"><span class="ijin-detail-sign" aria-hidden="true">'+esc(icon)+'</span><span><strong>'+esc(label)+'</strong><small>'+esc(caption)+'</small></span><span aria-hidden="true" class="ijin-detail-chevron">›</span></button>').join('')+'</div>';
 function update(){const n=episodes.filter(e=>state.read.includes(e.id)).length;menu.querySelector('[role="status"]').textContent=n+' / '+episodes.length+'話を読んだ記録。';}
 menu.addEventListener('click',e=>{const b=e.target.closest('[data-detail-jump]');if(b)jumpDetailTarget(targets.get(b.dataset.detailJump));});
 d.querySelector('.person-meta').after(menu);update();return update;
}

/* Four-panel public registry: empty until reviewed assets are installed. */
const FOUR_PANEL_REGISTRY=Object.freeze({});
function approvedFourPanels(entry,id,reviewed){
 if(!reviewed||!entry||entry.schemaVersion!==1||entry.episodeId!==id||!/^(?:\d{3}|[A-Z]\d{2})-\d{2}$/.test(id)||entry.status!=='approved'||entry.historicalConfirmed!==true||entry.rightsConfirmed!==true||typeof entry.reviewer!=='string'||!entry.reviewer.trim()||typeof entry.reviewedAt!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(entry.reviewedAt)||!Array.isArray(entry.panels)||entry.panels.length!==4)return null;
 return entry.panels.every((p,i)=>p&&p.index===i+1&&typeof p.caption==='string'&&p.caption.trim()&&typeof p.alt==='string'&&p.alt.trim()&&p.assetPath==='assets/comics/'+id+'/panel-'+(i+1)+'.webp'&&typeof p.sha256==='string'&&/^[a-f0-9]{64}$/.test(p.sha256)&&Array.isArray(p.sourceRefs)&&p.sourceRefs.length&&p.sourceRefs.every(u=>typeof u==='string'&&/^https:\/\/[^/\s"'<>\\]+(?:[/?#][^\s"'<>\\]*)?$/.test(u)))?entry.panels:null;
}
function fourPanelHtml(panels,esc){
 return '<details class="ijin-comic"><summary>4コマでわかる</summary><p class="ijin-note">資料をもとにしたAI再構成画です。史料写真ではありません。</p><ol class="ijin-comic-grid">'+panels.map(p=>'<li><figure><img loading="lazy" decoding="async" src="'+esc(p.assetPath)+'" alt="'+esc(p.alt)+'"><figcaption><strong>'+p.index+'　</strong>'+esc(p.caption)+'</figcaption></figure><details><summary>根拠資料</summary><ul>'+p.sourceRefs.map((u,i)=>'<li><a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">参考資料 '+(i+1)+'</a></li>').join('')+'</ul></details></li>').join('')+'</ol><p>どの絵からそう考えた？ 本文と資料を読んで確かめよう。</p></details>';
}
function bindMetanControls(person,episodes){
 const sizeMap={small:['16px','19px'],medium:['18px','22px'],large:['22px','26px']};
 const sizeButtons=detailSection.querySelectorAll('[data-size]');
 sizeButtons.forEach(b=>b.addEventListener('click',()=>{sizeButtons.forEach(x=>x.classList.toggle('is-active',x===b));document.documentElement.style.setProperty('--fs-body',sizeMap[b.dataset.size][0]);document.documentElement.style.setProperty('--fs-title',sizeMap[b.dataset.size][1]);}));
 document.getElementById('close-detail-btn').addEventListener('click',closeDetail);
 const saved=state.saved.includes(person.id);
 const fav=document.createElement('button');fav.type='button';fav.className='ijin-secondary';fav.setAttribute('aria-pressed',String(saved));fav.textContent=saved?'★ 気になるに登録済み':'☆ 気になる人物にする';
 detailSection.querySelector('.detail-top').prepend(fav);
 fav.addEventListener('click',()=>{const exists=state.saved.includes(person.id);state.saved=exists?state.saved.filter(x=>x!==person.id):[...state.saved,person.id];fav.setAttribute('aria-pressed',String(!exists));fav.textContent=exists?'☆ 気になる人物にする':'★ 気になるに登録済み';persist();});
 const compare=document.createElement('button');compare.type='button';compare.className='ijin-secondary';
 const compareStatus=document.createElement('p');compareStatus.className='ijin-note';compareStatus.setAttribute('role','status');
 function paintCompare(){const included=state.compare.includes(person.id);compare.setAttribute('aria-pressed',String(included));compare.textContent=included?'✓ 読み比べに登録済み':'読み比べに追加';compare.disabled=!included&&state.compare.length>=3;compareStatus.textContent=compare.disabled?'3人まで選べます。別の人物を外すと追加できます。':'読み比べ '+state.compare.length+'/3人';}
 paintCompare();detailSection.querySelector('.detail-top').prepend(compare);detailSection.querySelector('.detail-top').after(compareStatus);
 compare.addEventListener('click',()=>{state.compare=state.compare.includes(person.id)?state.compare.filter(id=>id!==person.id):[...state.compare,person.id].slice(0,3);persist();paintCompare();});
 const audioBox=detailSection.querySelector('.audio-compact');
 audioBox.classList.add('ijin-audio');
 audioBox.innerHTML='<div><strong>四国めたんの音声で聞く</strong><small class="ijin-voice-credit">VOICEVOX:四国めたん（ノーマル）</small></div><p id="ijin-track-name"></p><div class="ijin-audio-buttons"><button type="button" id="play-btn">再生</button><button type="button" id="pause-btn">一時停止</button><button type="button" id="stop-btn">停止</button></div><audio preload="none" hidden></audio><label>再生位置 <input type="range" id="ijin-progress" min="0" max="1" value="0" step="0.1" disabled></label><label>速さ <input type="range" id="rate-range" min="0.5" max="1.5" step="0.1" value="1.0"> <span id="rate-value">1.0</span>倍</label>';
 detailSection.querySelector('.speech-options')?.remove();
 const warning=document.getElementById('speech-warning'),status=document.getElementById('speech-status'),audio=audioBox.querySelector('audio'),play=document.getElementById('play-btn'),pause=document.getElementById('pause-btn'),stop=document.getElementById('stop-btn'),progress=document.getElementById('ijin-progress'),rate=document.getElementById('rate-range'),rateValue=document.getElementById('rate-value'),trackName=document.getElementById('ijin-track-name');
 let updateDetailExplore=()=>{};
 let selected=episodes.find(e=>trackFor(e))||null,loaded='',disposed=false,token=0,failed=false;
 function update(){play.disabled=!selected||failed;pause.disabled=!selected||audio.paused;stop.disabled=!selected||!loaded;progress.disabled=!Number.isFinite(audio.duration)||audio.duration<=0;trackName.textContent=selected?selected.title:'この人物の音声は準備中です。';}
 function choose(ep){const m=trackFor(ep);if(!m)return;token++;audio.pause();selected=ep;failed=false;audio.src=m.file;loaded=ep.id;audio.load();audio.playbackRate=Number(rate.value);progress.value=0;status.textContent='再生する話を選びました。';update();}
 async function start(){if(disposed||!selected)return;if(loaded!==selected.id)choose(selected);const t=++token;try{await audio.play();if(!disposed&&t===token)status.textContent='読み上げ中';}catch{if(!disposed&&t===token)status.textContent='再生できませんでした。通信や音声ファイルを確認してください。';}update();}
 play.addEventListener('click',start);pause.addEventListener('click',()=>{token++;audio.pause();status.textContent='一時停止中';update();});stop.addEventListener('click',()=>{token++;audio.pause();try{audio.currentTime=0;}catch{}progress.value=0;status.textContent='停止しました。';update();});
 rate.addEventListener('input',()=>{audio.playbackRate=Number(rate.value);rateValue.textContent=Number(rate.value).toFixed(1);});
 progress.addEventListener('input',()=>{if(Number.isFinite(audio.duration))audio.currentTime=Number(progress.value);});
 audio.addEventListener('loadedmetadata',()=>{if(Number.isFinite(audio.duration))progress.max=audio.duration;update();});
 audio.addEventListener('timeupdate',()=>{progress.value=audio.currentTime||0;});
 audio.addEventListener('play',update);audio.addEventListener('pause',update);
 audio.addEventListener('ended',()=>{status.textContent='読み上げが終わりました。';try{audio.currentTime=0;}catch{}update();});
 audio.addEventListener('error',()=>{if(disposed||!loaded)return;failed=true;status.textContent='音声ファイルを読み込めません。話を選び直すか、本文を読んでください。';update();});
 warning.hidden=!!selected;warning.textContent='音声は準備中です。端末の別の声には切り替えません。本文は読めます。';
 episodes.forEach(ep=>{const body=detailSection.querySelector('[data-episode-id="'+ep.id+'"]');if(!body)return;const actions=document.createElement('div');actions.className='ijin-episode-actions';const b=document.createElement('button');b.type='button';b.textContent=trackFor(ep)?'この話を聞く':'音声準備中';b.disabled=!trackFor(ep);b.addEventListener('click',()=>{choose(ep);start();});const read=document.createElement('button');read.type='button';function paint(){const done=state.read.includes(ep.id);read.textContent=done?'✓ 読んだよ':'読んだよをつける';read.setAttribute('aria-pressed',String(done));}paint();read.addEventListener('click',()=>{state.read=state.read.includes(ep.id)?state.read.filter(x=>x!==ep.id):[...state.read,ep.id];persist();paint();updateAlbumNotice();updateToc();updateDetailExplore();});actions.append(b,read);body.after(actions);const scene=window.IJIN_SCENE_GALLERY?.create(window.IJIN_SCENE_ASSETS,ep.id,{worksheets:window.IJIN_SCENE_WORKSHEETS})||window.IJIN_SCENE_GALLERY?.createText(window.IJIN_SCENE_WORKSHEETS,ep.id);if(scene)actions.after(scene);});
 const albumNotice=document.createElement('section');albumNotice.className='ijin-card-detail-note';albumNotice.innerHTML='<h3>偉人カード帳の記録</h3><p class="ijin-note" role="status"></p><button type="button" class="ijin-secondary">わたしの偉人カード帳を開く</button>';function updateAlbumNotice(){const n=episodes.filter(e=>state.read.includes(e.id)).length;albumNotice.querySelector('[role="status"]').textContent=episodes.length?n+' / '+episodes.length+'話を読んだ記録。読んだよをつけるとカード帳に反映されます。':'本文は準備中です。';}updateAlbumNotice();albumNotice.querySelector('button').addEventListener('click',()=>{collectionStatus='all';collectionRegion='all';collectionPageNumber=1;collectionQuery='';view='collection';closeDetail();focusSourceHeading();});detailSection.append(albumNotice);
 const evidence=window.IJIN_EVIDENCE?.[person.id];
 const toc=document.createElement('section');toc.className='ijin-contents';toc.innerHTML='<h3>読める話（'+episodes.length+'話）</h3><div class="ijin-toc"></div>';
 episodes.forEach(ep=>{const b=document.createElement('button');b.type='button';b.className='ijin-secondary ijin-detail-toc-item';b.dataset.detailToc=ep.id;const target=detailSection.querySelector('[data-episode-id="'+ep.id+'"]');const reviewed=evidence?.reviewed?.includes(ep.id);b.innerHTML='<strong>'+esc(ep.title)+'</strong><span class="ijin-detail-toc-meta"><span data-toc-read></span><small>'+(reviewed?'資料照合記録あり':'出典追加確認が必要')+'</small></span>';b.addEventListener('click',()=>jumpDetailTarget(target?.previousElementSibling));toc.querySelector('.ijin-toc').append(b);});
 function updateToc(){for(const b of toc.querySelectorAll('[data-detail-toc]')){const done=state.read.includes(b.dataset.detailToc);b.dataset.readState=done?'done':'pending';b.querySelector('[data-toc-read]').textContent=done?'✓ 読んだ':'未読';}}
 updateToc();
 const firstHeading=detailSection.querySelector('.episode-title');if(firstHeading)firstHeading.before(toc);
 episodes.forEach(ep=>{const body=detailSection.querySelector('[data-episode-id="'+ep.id+'"]');if(!body)return;const sourceStatus=document.createElement('p');sourceStatus.className='ijin-note ijin-source-status';const reviewed=evidence?.reviewed?.includes(ep.id);sourceStatus.textContent=reviewed?'この話は下の掲載資料と照合しています。':'この話は出典の追加確認が必要です。調べ学習ではほかの資料も参照しましょう。';body.after(sourceStatus);const panels=approvedFourPanels(FOUR_PANEL_REGISTRY[ep.id],ep.id,reviewed);if(panels){const host=document.createElement('div');host.innerHTML=fourPanelHtml(panels,esc);body.before(host);for(const img of host.querySelectorAll('img'))img.addEventListener('error',()=>{img.hidden=true;},{once:true});}});
 const contemporaries=birthAPI?.sameBirthPeriod(person,PEOPLE)||[];
 if(contemporaries.length){const section=document.createElement('section');section.className='ijin-related ijin-birth-related';section.innerHTML='<h3>近い年代に生まれた人物</h3><p>生年の近さを手がかりに選んでいます。会ったことや交流があることを示すものではありません。</p>'+contemporaries.map(p=>personButton(p.id)).join('');section.addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(b)openDetail(b.dataset.open);});detailSection.append(section);}
 const related=similarPeople(person);
 if(related.length){const sec=document.createElement('section');sec.className='ijin-related';sec.innerHTML='<h3>似たテーマの人物へ</h3><p>分野やキーワードの共通点から選んだ人物です。直接の交流を示すものではありません。</p>'+related.map(x=>personButton(x.p.id)+(x.shared.length?'<p class="ijin-note">共通のテーマ：'+esc(x.shared.join('・'))+'</p>':'')).join('');sec.addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(b)openDetail(b.dataset.open);});detailSection.append(sec);}
 if(evidence){const section=document.createElement('section');section.className='ijin-evidence';section.innerHTML='<h3>資料からたしかめよう</h3><h4>'+esc(evidence.title)+'</h4><p>'+esc(evidence.summary)+'</p><p><strong>考えてみよう：</strong>'+esc(evidence.question)+'</p><details><summary>考え方のヒントを見る</summary><p>'+esc(evidence.answer)+'</p></details><h4>調べるための資料</h4><ul>'+evidence.sources.map(s=>'<li><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.name)+'</a></li>').join('')+'</ul><p class="ijin-note">資料の確認日：'+esc(evidence.reviewedAt||'2026-12-09')+'。人物の全エピソードの史実確認を完了したという意味ではありません。</p>';detailSection.append(section);}
 const sourceLab=createSourceLab(person.id,document,SOURCE_LAB_CASES);if(sourceLab)detailSection.append(sourceLab);
 const connected=currentLinks().filter(r=>r.from===person.id||r.to===person.id);
 if(connected.length){const section=document.createElement('section');section.className='ijin-related';section.innerHTML='<h3>この人物からつながる学び</h3><p>資料に基づく関係と学習上の比較を区別しています。</p><button type="button" class="ijin-network-entry" data-detail-network="'+esc(person.id)+'"><strong>この人物を中心に探す</strong><small>人物のつながりマップへ</small></button><div class="ijin-link-list">'+connected.map(r=>'<button type="button" class="ijin-secondary" data-detail-link="'+esc(r.id)+'">'+esc(LINK_KINDS[r.kind].label)+'｜'+esc(byId.get(r.from===person.id?r.to:r.from).name)+'<small> '+esc(r.title)+'</small></button>').join('')+'</div>';section.addEventListener('click',e=>{const graphButton=e.target.closest('[data-detail-network]');if(graphButton&&graphButton.dataset.detailNetwork===person.id){networkFocus=person.id;networkReturn=false;activeLink='';activeTrail='';view='network';closeDetail();focusSourceHeading();return;}const b=e.target.closest('[data-detail-link]');if(!b||!connected.some(r=>r.id===b.dataset.detailLink))return;networkReturn=false;linkGroup='all';activeTrail='';activeLink=b.dataset.detailLink;view='links';closeDetail();focusSourceHeading();});detailSection.append(section);}
 const personMissions=missionAPI?.missions.filter(m=>m.personId===person.id)||[];
 if(personMissions.length){const section=document.createElement('section');section.className='ijin-mission-panel';section.innerHTML='<h3>この人物の転機を考える</h3>';personMissions.forEach(m=>{const b=document.createElement('button');b.type='button';b.className='ijin-secondary';b.textContent=m.title+' に挑戦';b.addEventListener('click',()=>{closeDetail();startMission(m.id);});section.append(b);});detailSection.append(section);}
 const note=document.createElement('section');note.className='ijin-inquiry';note.innerHTML='<h3>この人から学んだこと</h3><p>本文を根拠に、自分の言葉で考えてみよう。</p><label>① どんなことに取り組んだ？<textarea maxlength="500" rows="3"></textarea></label><label>② どんなくふうや協力があった？<textarea maxlength="500" rows="3"></textarea></label><label>③ 今の自分や社会につながることは？<textarea maxlength="500" rows="3"></textarea></label><p class="ijin-note">名前などの個人情報は書かないでね。メモは端末内にだけ保存します。</p><div class="ijin-adult-actions"><button type="button" data-note="save">メモを保存する</button><button type="button" data-note="print">印刷する</button></div><p role="status" class="ijin-note" data-note="status"></p>';
 const areas=[...note.querySelectorAll('textarea')];areas.forEach((x,i)=>x.value=state.notes[person.id]?.[i]||'');
 note.querySelector('[data-note="save"]').addEventListener('click',()=>{state.notes[person.id]=areas.map(x=>x.value);persist();note.querySelector('[data-note="status"]').textContent=storageOK?'メモを保存しました。':'この端末には保存できませんでした。';});
 note.querySelector('[data-note="print"]').addEventListener('click',()=>printInquiry(person,areas.map(x=>x.value)));
 detailSection.append(note);updateDetailExplore=installDetailExplore(person,episodes,toc,note,evidence,connected,personMissions);update();disposeSpeechControls=function(){disposed=true;token++;audio.pause();loaded='';audio.removeAttribute('src');audio.load();};
}
window.bindMetanControls=bindMetanControls;
renderNav();renderGrid();
// A shared lesson URL is a navigation action, not a read/save operation.
const entry=startAPI?.resolveEntry(window.location.search,PEOPLE,EPISODES);
if(entry?.kind==='compare'){
 // The private review's START page previews a comparison without writing a real learner's comparison set.
 if(window.IJIN_PRIVATE_REVIEW){state.compare=[...entry.ids];view='compare';renderNav();focusSourceHeading();}
}else if(entry){
 openDetail(entry.personId,entry.episodeId,{fromLink:true});
 if(entry.kind==='scene'){
  const heading=detailSection.querySelector('[data-scene-id="'+entry.episodeId+'"] h4,[data-text-scene-id="'+entry.episodeId+'"] h4');
  if(heading)jumpDetailTarget(heading);
 }
}
})();
