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
function clean(raw){
 const o=raw&&typeof raw==='object'?raw:{};
 const c=IJIN_COURSES.find(x=>x.id===o.grade);
 const u=c?.units.find(x=>x.id===o.unit);
 const ids=(list,valid)=>Array.isArray(list)?[...new Set(list.filter(x=>typeof x==='string'&&valid.has(x)))]:[];
 const notes={}; if(o.notes&&typeof o.notes==='object') for(const [id,n] of Object.entries(o.notes)){if(byId.has(id)&&Array.isArray(n))notes[id]=n.slice(0,3).map(x=>typeof x==='string'?x.slice(0,500):'');}
 return {grade:c?.id||'',unit:u?.id||'',last:byId.has(o.last)?o.last:'',read:ids(o.read,validEpisode),saved:ids(o.saved,byId),compare:ids(o.compare,byId).slice(0,3),missions:missionAPI?.normalize(o.missions)||{},notes};
}
let state;try{state=clean(JSON.parse(localStorage.getItem(KEY)||'null'));}catch{state=clean(null);}
let storageOK=true,view='course',lastFocus=null,lastY=0;
let activeMission='',timelineOrder=[],timelineFeedback='';
let activeSourcePair='';const sourcePairAnswers=new Map();
let sceneGroup='all';
let birthPeriod='',birthRegion='all',birthPage=1;
const birthPageSize=18;
function persist(){try{localStorage.setItem(KEY,JSON.stringify(state));storageOK=true;}catch{storageOK=false;} const s=document.getElementById('ijin-save-status');if(s)s.textContent=storageOK?'学習記録はこの端末だけに保存します。':'端末に保存できません。記録はこの画面を閉じると消えることがあります。';}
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
function compareHtml(){
 const pp=state.compare.map(id=>byId.get(id)).filter(Boolean);
 if(!pp.length)return '<h3>人物を読み比べる</h3><p>人物のページで「読み比べに追加」を押すと、3人まで並べられます。</p>';
 return '<h3>人物を読み比べる（'+pp.length+'/3）</h3><p>時代、分野、話の題名を見比べて、共通点や違いを考えよう。生没年は既存資料の表記です。</p><div class="ijin-compare-grid">'+pp.map(p=>'<article class="ijin-compare-card">'+personButton(p.id,'card')+'<dl><dt>生きた時代</dt><dd>'+esc(p.years)+'</dd><dt>国・地域</dt><dd>'+esc(p.country)+'</dd><dt>分野</dt><dd>'+esc(p.field)+'</dd><dt>キーワード</dt><dd>'+esc(personTopics(p.id).slice(0,8).join('・'))+'</dd><dt>読める話</dt><dd>'+epByPerson.get(p.id).map(ep=>'<span class="ijin-compare-episode">'+esc(ep.title)+'</span>').join('')+'</dd></dl><button type="button" data-compare-remove="'+esc(p.id)+'">読み比べから外す</button></article>').join('')+'</div><p>考えるヒント：何を変えようとした？ どんな人と協力した？ 時代が違うと何が変わる？</p>';
}
function missionHtml(){
 if(!missionAPI)return '<h3>人生の転機</h3><p>準備中です。</p>';
 const m=missionAPI.get(activeMission);
 if(!m)return '<h3>人生の転機を読み解く</h3><p>資料を読んで、発見や工夫の理由を考えよう。本人になりきるゲームではなく、事実をもとに学ぶミッションです。</p>'+['科学と発見','記録と社会'].map(group=>'<h4>'+group+'</h4><div class="ijin-mission-list">'+missionAPI.missions.filter(x=>x.group===group).map(x=>{const p=byId.get(x.personId),r=state.missions[x.id]||{};return '<button type="button" class="ijin-mission-card" data-mission="'+esc(x.id)+'">'+renderPersonPortrait(p,54,true)+'<span><strong>'+esc(p.name)+'｜'+esc(x.title)+'</strong><small>'+(r.completed&&r.timelineDone?'✓ 2つの活動を完了':r.completed?'根拠を確認済み':'転機を調べる')+'</small></span><span aria-hidden="true">›</span></button>';}).join('')+'</div>').join('');
 const p=byId.get(m.personId),r=state.missions[m.id]||{},answered=m.choices.find(c=>c.id===r.answer),correct=answered?.id===m.correct,chosen=timelineOrder.map(id=>m.events.find(e=>e.id===id)).filter(Boolean);
 const remaining=m.events.filter(e=>!timelineOrder.includes(e.id)).slice().reverse();
 const allDone=timelineOrder.length===m.events.length;
 return '<button type="button" data-action="mission-list" class="ijin-secondary">← ミッション一覧に戻る</button><h3>'+esc(p.name)+'｜'+esc(m.title)+'</h3><p class="ijin-note">資料に基づく学習問題。事実の順序や説明を考えます。</p><div class="ijin-mission-panel"><h4>1. 何が起きたのかな？</h4><p>'+esc(m.scenario)+'</p><button type="button" data-mission-read="'+esc(m.id)+'">本文と資料を読む</button><h4>2. 根拠を考えよう</h4><p>'+esc(m.prompt)+'</p><div class="ijin-mission-choices">'+m.choices.map(c=>'<button type="button" data-mission-answer="'+c.id+'" aria-pressed="'+(r.answer===c.id)+'">'+esc(c.label)+'</button>').join('')+'</div>'+(answered?'<div class="ijin-feedback" role="status"><strong>'+(correct?'✓ 根拠に合っています':'もう一度、資料と照らし合わせてみよう')+'</strong><p>'+esc(m.explanation)+'</p></div>':'')+'</div><div class="ijin-mission-panel"><h4>3. 出来事を古い順に並べよう</h4><p>出来事を押すと順番が決まります。選んだカードを押すと戻せます。</p><ol class="ijin-timeline-chosen">'+chosen.map(e=>'<li><button type="button" data-timeline-remove="'+e.id+'">'+esc(e.label)+'（取り消す）</button></li>').join('')+'</ol><div class="ijin-mission-choices">'+remaining.map(e=>'<button type="button" data-timeline-add="'+e.id+'">'+esc(e.label)+'</button>').join('')+'</div><button type="button" data-action="timeline-check" '+(allDone?'':'disabled')+'>順番をたしかめる</button><p class="ijin-feedback" role="status">'+esc(timelineFeedback)+'</p>'+(timelineFeedback.startsWith('✓')?'<ol class="ijin-verified-events">'+m.events.map(e=>'<li><strong>'+esc(e.year)+'</strong> '+esc(e.label)+'</li>').join('')+'</ol>':'')+'</div><button type="button" data-action="mission-next">次の転機を読む</button>';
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
  return '<article class="ijin-compare-card ijin-scene-catalog-card">'+thumb+'<p class="ijin-scene-card-label">'+(approved?'AI再構成画・観察教材':'本文・資料')+'</p><h4>'+esc(r.person.name)+'</h4><p>'+esc(label)+'</p><button type="button" data-scene-episode="'+esc(r.id)+'" class="ijin-secondary">'+(approved?'場面を観察する':'エピソードを読む')+'</button></article>';
 }).join('');
 return '<h3>歴史の現場を探検する</h3><p>研究、発明、美術などの場面から、人々の工夫を見つけよう。</p><p class="ijin-note">公開できる観察イラスト '+approved+'件／学べる場面 '+rows.length+'件。イラストは史料写真ではありません。画像が準備中でも本文や資料を読めます。</p><div class="ijin-scene-filters" role="group" aria-label="場面のテーマ">'+filterHtml+'</div><div class="ijin-compare-grid ijin-scene-catalog-grid">'+(cards||'<p>このテーマの教材は準備中です。</p>')+'</div>';
}
function currentSceneRows(){return sceneCatalog(SCENE_TOPICS,byId,EPISODES,window.IJIN_SCENE_ASSETS,window.IJIN_SCENE_GALLERY);}
function renderNav(){
 const c=IJIN_COURSES.find(x=>x.id===state.grade);
 const u=c?.units.find(x=>x.id===state.unit)||c?.units[0];
 let content='';
 if(view==='scenes'){content=sceneCatalogHtml(currentSceneRows(),sceneGroup,esc,renderPersonPortrait);}
 else if(view==='source'){content=sourceHubHtml(SOURCE_LAB_CASES,SOURCE_PAIRS,byId,activeSourcePair,sourcePairAnswers,esc,renderPersonPortrait);}
 else if(view==='birth'){content=birthGalleryHtml();}
 else if(view==='mission'){content=missionHtml();}
 else if(view==='compare'){content=compareHtml();}
 else if(view==='saved'){content='<h3>気になる人物</h3>'+(state.saved.length?state.saved.map(id=>personButton(id)).join(''):'<p>まだありません。人物のページで気になるボタンを押してね。</p>');}
 else if(view==='read'){const ids=[...new Set(EPISODES.filter(e=>state.read.includes(e.id)).map(e=>e.personId))];content='<h3>読んだ人物</h3>'+(ids.length?ids.map(id=>personButton(id)).join(''):'<p>読んだ話に「読んだよ」をつけてみよう。</p>');}
 else if(c){content='<h3>'+esc(c.label)+'：何を学ぶ？</h3><p>'+esc(c.description)+'</p><div class="ijin-unit-grid">'+c.units.map(x=>'<button type="button" data-unit="'+x.id+'" aria-pressed="'+(u?.id===x.id)+'"><strong>'+esc(x.label)+'</strong><small>'+esc(x.description)+'</small></button>').join('')+'</div>'+(u?'<h3>まずはここから</h3><p>'+esc(u.description)+'</p>'+u.ids.map(id=>personButton(id)).join(''):'');}
 else{content='<p>学年を選ぶと、おすすめの人物と学び方が出てくるよ。学年を選ばず自由にさがしても大丈夫。</p>';}
 nav.innerHTML='<div class="ijin-eyebrow">読みものと探究の図鑑</div><h2>どんな人に出会いたい？</h2><p class="ijin-lead">学年や興味から選んで、人の挑戦やくふうを見つけよう。</p>'+
 '<div class="ijin-actions"><button type="button" data-action="free"><strong>自由に人物をさがす</strong><small>'+PEOPLE.length+'人の図鑑へ</small></button><button type="button" data-action="today"><strong>今日の人物を読む</strong><small>新しい出会い</small></button>'+
 (state.last?'<button type="button" data-open="'+esc(state.last)+'"><strong>つづきから</strong><small>'+esc(byId.get(state.last).name)+'</small></button>':'')+
 '<button type="button" data-action="saved"><strong>気になる人物</strong><small>'+state.saved.length+'人</small></button><button type="button" data-action="read"><strong>読んだ話</strong><small>'+state.read.length+' / '+EPISODES.length+'話</small></button><button type="button" data-action="compare"><strong>人物を読み比べる</strong><small>'+state.compare.length+' / 3人</small></button></div>'+
 '<h3>何年生？</h3><div class="ijin-grades">'+IJIN_COURSES.map(x=>'<button type="button" data-grade="'+x.id+'" aria-pressed="'+(c?.id===x.id&&view==='course')+'">'+esc(x.label)+'</button>').join('')+'</div>'+
 '<p class="ijin-note">学年別のおすすめです。学校の必修単元や学習順序を示すものではありません。</p>'+
 '<button type="button" data-action="unknown" class="ijin-secondary">何から学べばいい？</button>'+
 (birthAPI?'<button type="button" class="ijin-birth-entry" data-action="birth"><strong>時代別肖像ギャラリー</strong><small>同じ頃に生まれた人を見つける</small></button>':'')+
 '<button type="button" class="ijin-scene-entry" data-action="scenes"><strong>歴史の現場を探検する</strong><small>研究室・発明・美術を場面から学ぶ</small></button>'+
 '<button type="button" class="ijin-birth-entry" data-action="source"><strong>資料探偵ミッション</strong><small>根拠を見つける・二人を読み比べる</small></button>'+
 (missionAPI?'<button type="button" class="ijin-mission-entry" data-action="mission"><strong>人生の転機を読み解く</strong><small>発見の理由を選び、出来事を並べる｜'+missionAPI.missions.filter(m=>state.missions[m.id]?.completed&&state.missions[m.id]?.timelineDone).length+'/'+missionAPI.missions.length+' 完了</small></button>':'')+'<div class="ijin-recs">'+content+'</div>'+
 '<details class="ijin-adults"><summary>先生・保護者の方／学習記録の管理</summary><p>人物の挑戦・工夫・協力者を読み比べ、根拠のある感想をまとめます。既存の本文・人物像には出典の確認が必要な内容もあります。調べ学習では一次資料と照合してください。</p><p>音声：VOICEVOX:四国めたん（ノーマル）。準備済み音声だけを再生します。</p><p id="ijin-save-status">'+(storageOK?'学習記録はこの端末だけに保存します。':'端末に保存できません。')+'</p><div class="ijin-adult-actions"><button type="button" data-action="export">記録を保存する（JSON）</button><button type="button" data-action="reset">この端末の記録を消す</button></div></details>';
 if(view==='scenes')nav.querySelectorAll('img[data-scene-thumb]').forEach(img=>{const fallback=()=>{img.hidden=true;const note=img.nextElementSibling;if(note)note.hidden=false;};img.addEventListener('error',fallback,{once:true});if(img.complete&&!img.naturalWidth)fallback();});
}
function scrollToList(){listStart.scrollIntoView({block:'start',behavior:'auto'});const input=document.getElementById('search-input');input?.focus({preventScroll:true});}
nav.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||!nav.contains(b))return;
 if(b.dataset.sceneGroup){if(!['all','science','history','art','other'].includes(b.dataset.sceneGroup))return;sceneGroup=b.dataset.sceneGroup;view='scenes';renderNav();nav.querySelector('[data-scene-group="'+sceneGroup+'"]')?.focus({preventScroll:true});return;}
 if(b.dataset.sceneEpisode){const row=currentSceneRows().find(x=>x.id===b.dataset.sceneEpisode);if(!row)return;openDetail(row.person.id,row.id);if(row.scene){const target=detailSection.querySelector('[data-scene-id="'+row.id+'"] h4');if(target){target.setAttribute('tabindex','-1');target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'auto'});}}return;}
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
 if(b.dataset.open){openDetail(b.dataset.open);return;}
 if(b.dataset.compareRemove){state.compare=state.compare.filter(id=>id!==b.dataset.compareRemove);persist();renderNav();nav.querySelector('[data-action="compare"]')?.focus();return;}
 if(b.dataset.grade){state.grade=b.dataset.grade;state.unit='';view='course';persist();renderNav();nav.querySelector('[data-grade="'+state.grade+'"]')?.focus();return;}
 if(b.dataset.unit){state.unit=b.dataset.unit;view='course';persist();renderNav();nav.querySelector('[data-unit="'+state.unit+'"]')?.focus();return;}
 switch(b.dataset.action){
 case 'free':scrollToList();break;
 case 'scenes':view='scenes';sceneGroup='all';renderNav();focusSourceHeading();break;
 case 'source':case 'source-list':activeSourcePair='';view='source';renderNav();focusSourceHeading();break;
 case 'birth':view='birth';renderNav();nav.querySelector('[data-birth-era]')?.focus();break;
 case 'birth-more':{const before=birthPage*birthPageSize;birthPage++;renderNav();nav.querySelectorAll('.ijin-birth-person [data-open]')[before]?.focus();break;}
 case 'mission':case 'mission-list':activeMission='';timelineOrder=[];timelineFeedback='';view='mission';renderNav();(nav.querySelector('[data-mission]')||nav.querySelector('[data-action="mission"]'))?.focus();break;
 case 'timeline-check':{const next=missionAPI?.finishTimeline(state.missions,activeMission,timelineOrder);if(next){state.missions=next;persist();timelineFeedback='✓ 古い順に並びました！';}else timelineFeedback='順番がまだ違います。本文や資料を見直してみよう。';renderNav();nav.querySelector('[data-action="timeline-check"]')?.focus({preventScroll:true});break;}
 case 'mission-next':{const list=missionAPI?.missions||[],i=list.findIndex(m=>m.id===activeMission);if(i>=0&&list.length)startMission(list[(i+1)%list.length].id);break;}
 case 'today':{const unseen=PEOPLE.filter(p=>(epByPerson.get(p.id)||[]).some(ep=>!state.read.includes(ep.id)));const pool=unseen.length?unseen:PEOPLE;openDetail(pool[Math.floor(Math.random()*pool.length)].id);break;}
 case 'compare':view='compare';renderNav();nav.querySelector('[data-action="compare"]')?.focus();break;
 case 'saved':view='saved';renderNav();nav.querySelector('[data-action="saved"]')?.focus();break;
 case 'read':view='read';renderNav();nav.querySelector('[data-action="read"]')?.focus();break;
 case 'unknown':{if(!state.grade)state.grade='g12';state.unit='';view='course';persist();renderNav();nav.querySelector('.ijin-recs')?.scrollIntoView({block:'nearest'});nav.querySelector('[data-unit]')?.focus({preventScroll:true});break;}
 case 'export':{const blob=new Blob([JSON.stringify({version:1,...state},null,2)],{type:'application/json'});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download='ijin-learning.json';link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);break;}
 case 'reset':if(window.confirm('この端末の学年・読んだ話・気になる人物・メモを消しますか？')){state=clean(null);sourcePairAnswers.clear();activeSourcePair='';view='course';persist();renderNav();renderGrid();}break;
 }
});
const oldRenderCard=renderCard;
renderCard=function(p){const n=(epByPerson.get(p.id)||[]).filter(e=>state.read.includes(e.id)).length;const label=(state.saved.includes(p.id)?'気になる　':'')+(n?'読んだ '+n+'話':'');return oldRenderCard(p).replace('</div></button>',(label?'<small class="ijin-record">'+esc(label)+'</small>':'')+'</div></button>');};
const oldFilter=getFilteredPeople;
getFilteredPeople=function(){
 const q=searchInput.value.trim();if(!q)return oldFilter();
 const f=fieldSelect.value;
 return PEOPLE.filter(p=>matchesSelectedRegion(p)&&(f==='すべて'||p.field===f)&&(!selectedTag||getPersonTags(p.id).includes(selectedTag))&&[p.name,p.reading,p.legacyName,p.legacyReading,p.country,p.field,...(epByPerson.get(p.id)||[]).flatMap(e=>[e.title,...e.tags])].some(x=>typeof x==='string'&&x.includes(q)));
};
searchInput.placeholder='名前・国・分野・話の題名でさがす';searchInput.setAttribute('aria-label','人物や話を検索');
const oldOpen=openDetail,oldClose=closeDetail;
openDetail=function(id,episodeId){
 if(!byId.has(id))return;
 if(detailSection.hidden){lastFocus=document.activeElement;lastY=window.scrollY;}
 state.last=id;persist();nav.hidden=true;listing.forEach(e=>e.hidden=true);
 oldOpen(id);
 const ep=epByPerson.get(id)?.find(e=>e.id===episodeId);const target=ep?detailSection.querySelector('[data-episode-id="'+ep.id+'"]')?.previousElementSibling:detailSection.querySelector('h2');if(target){target.setAttribute('tabindex','-1');target.focus({preventScroll:true});if(ep)target.scrollIntoView({block:'start',behavior:'auto'});}
};
closeDetail=function(){oldClose();nav.hidden=false;listing.forEach(e=>e.hidden=false);renderNav();renderGrid();window.scrollTo({top:lastY,behavior:'auto'});if(lastFocus?.isConnected)lastFocus.focus({preventScroll:true});else if(view==='scenes'){const id=lastFocus?.dataset?.sceneEpisode;const target=currentSceneRows().some(x=>x.id===id)?nav.querySelector('[data-scene-episode="'+id+'"]'):null;(target||nav.querySelector('[data-action="scenes"]'))?.focus({preventScroll:true});}else if(view==='source'){const id=lastFocus?.dataset?.sourcePerson;const target=id&&byId.has(id)?nav.querySelector('[data-source-person="'+esc(id)+'"]'):null;(target||nav.querySelector('[data-action="source"]'))?.focus({preventScroll:true});}else nav.querySelector('[data-action="free"]')?.focus({preventScroll:true});};
function trackFor(ep){const m=window.IJIN_VOICEVOX_AUDIO?.[ep.id];if(!m||m.voice!=='VOICEVOX:四国めたん'||m.style!=='ノーマル'||typeof m.hash!=='string'||!/^[a-f0-9]{64}$/.test(m.hash))return null;return m.file==='audio/'+ep.id+'-'+m.hash.slice(0,12)+'.mp3'?m:null;}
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
 episodes.forEach(ep=>{const body=detailSection.querySelector('[data-episode-id="'+ep.id+'"]');if(!body)return;const actions=document.createElement('div');actions.className='ijin-episode-actions';const b=document.createElement('button');b.type='button';b.textContent=trackFor(ep)?'この話を聞く':'音声準備中';b.disabled=!trackFor(ep);b.addEventListener('click',()=>{choose(ep);start();});const read=document.createElement('button');read.type='button';function paint(){const done=state.read.includes(ep.id);read.textContent=done?'✓ 読んだよ':'読んだよをつける';read.setAttribute('aria-pressed',String(done));}paint();read.addEventListener('click',()=>{state.read=state.read.includes(ep.id)?state.read.filter(x=>x!==ep.id):[...state.read,ep.id];persist();paint();});actions.append(b,read);body.after(actions);const scene=window.IJIN_SCENE_GALLERY?.create(window.IJIN_SCENE_ASSETS,ep.id);if(scene)actions.after(scene);});
 const evidence=window.IJIN_EVIDENCE?.[person.id];
 const toc=document.createElement('section');toc.className='ijin-contents';toc.innerHTML='<h3>読める話（'+episodes.length+'話）</h3><div class="ijin-toc"></div>';
 episodes.forEach(ep=>{const b=document.createElement('button');b.type='button';b.className='ijin-secondary';const target=detailSection.querySelector('[data-episode-id="'+ep.id+'"]');const reviewed=evidence?.reviewed?.includes(ep.id);b.textContent=(state.read.includes(ep.id)?'✓ ':'')+ep.title+(reviewed?'［資料確認］':'');b.addEventListener('click',()=>{const heading=target?.previousElementSibling;if(heading){heading.setAttribute('tabindex','-1');heading.scrollIntoView({block:'start',behavior:'auto'});heading.focus({preventScroll:true});}});toc.querySelector('.ijin-toc').append(b);});
 const firstHeading=detailSection.querySelector('.episode-title');if(firstHeading)firstHeading.before(toc);
 episodes.forEach(ep=>{const body=detailSection.querySelector('[data-episode-id="'+ep.id+'"]');if(!body)return;const sourceStatus=document.createElement('p');sourceStatus.className='ijin-note ijin-source-status';const reviewed=evidence?.reviewed?.includes(ep.id);sourceStatus.textContent=reviewed?'この話は下の掲載資料と照合しています。':'この話は出典の追加確認が必要です。調べ学習ではほかの資料も参照しましょう。';body.after(sourceStatus);});
 const contemporaries=birthAPI?.sameBirthPeriod(person,PEOPLE)||[];
 if(contemporaries.length){const section=document.createElement('section');section.className='ijin-related ijin-birth-related';section.innerHTML='<h3>近い年代に生まれた人物</h3><p>生年の近さを手がかりに選んでいます。会ったことや交流があることを示すものではありません。</p>'+contemporaries.map(p=>personButton(p.id)).join('');section.addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(b)openDetail(b.dataset.open);});detailSection.append(section);}
 const related=similarPeople(person);
 if(related.length){const sec=document.createElement('section');sec.className='ijin-related';sec.innerHTML='<h3>似たテーマの人物へ</h3><p>分野やキーワードの共通点から選んだ人物です。直接の交流を示すものではありません。</p>'+related.map(x=>personButton(x.p.id)+(x.shared.length?'<p class="ijin-note">共通のテーマ：'+esc(x.shared.join('・'))+'</p>':'')).join('');sec.addEventListener('click',e=>{const b=e.target.closest('[data-open]');if(b)openDetail(b.dataset.open);});detailSection.append(sec);}
 if(evidence){const section=document.createElement('section');section.className='ijin-evidence';section.innerHTML='<h3>資料からたしかめよう</h3><h4>'+esc(evidence.title)+'</h4><p>'+esc(evidence.summary)+'</p><p><strong>考えてみよう：</strong>'+esc(evidence.question)+'</p><details><summary>考え方のヒントを見る</summary><p>'+esc(evidence.answer)+'</p></details><h4>調べるための資料</h4><ul>'+evidence.sources.map(s=>'<li><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.name)+'</a></li>').join('')+'</ul><p class="ijin-note">資料の確認日：2026-12-09。人物の全エピソードの史実確認を完了したという意味ではありません。</p>';detailSection.append(section);}
 const sourceLab=createSourceLab(person.id,document,SOURCE_LAB_CASES);if(sourceLab)detailSection.append(sourceLab);
 const personMissions=missionAPI?.missions.filter(m=>m.personId===person.id)||[];
 if(personMissions.length){const section=document.createElement('section');section.className='ijin-mission-panel';section.innerHTML='<h3>この人物の転機を考える</h3>';personMissions.forEach(m=>{const b=document.createElement('button');b.type='button';b.className='ijin-secondary';b.textContent=m.title+' に挑戦';b.addEventListener('click',()=>{closeDetail();startMission(m.id);});section.append(b);});detailSection.append(section);}
 const note=document.createElement('section');note.className='ijin-inquiry';note.innerHTML='<h3>この人から学んだこと</h3><p>本文を根拠に、自分の言葉で考えてみよう。</p><label>① どんなことに取り組んだ？<textarea maxlength="500" rows="3"></textarea></label><label>② どんなくふうや協力があった？<textarea maxlength="500" rows="3"></textarea></label><label>③ 今の自分や社会につながることは？<textarea maxlength="500" rows="3"></textarea></label><p class="ijin-note">名前などの個人情報は書かないでね。メモは端末内にだけ保存します。</p><div class="ijin-adult-actions"><button type="button" data-note="save">メモを保存する</button><button type="button" data-note="print">印刷する</button></div><p role="status" class="ijin-note" data-note="status"></p>';
 const areas=[...note.querySelectorAll('textarea')];areas.forEach((x,i)=>x.value=state.notes[person.id]?.[i]||'');
 note.querySelector('[data-note="save"]').addEventListener('click',()=>{state.notes[person.id]=areas.map(x=>x.value);persist();note.querySelector('[data-note="status"]').textContent=storageOK?'メモを保存しました。':'この端末には保存できませんでした。';});
 note.querySelector('[data-note="print"]').addEventListener('click',()=>window.print());
 detailSection.append(note);update();disposeSpeechControls=function(){disposed=true;token++;audio.pause();loaded='';audio.removeAttribute('src');audio.load();};
}
window.bindMetanControls=bindMetanControls;
renderNav();renderGrid();
})();