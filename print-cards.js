
const PRINT_CARD_GROUPS={records:'記録・文化と社会',science:'観察・科学と発見',invention:'発明・研究とくらし'};
const PRINT_CARD_PEOPLE=[
  {
    "id": "032",
    "name": "伊能忠敬",
    "reading": "いのうただたか",
    "field": "測量家",
    "group": "records",
    "episodes": [
      "032-01",
      "032-02",
      "032-03"
    ],
    "visual": [
      "1800年｜測量開始",
      "1821年｜仲間が伊能図を完成"
    ]
  },
  {
    "id": "J59",
    "name": "田村藍水",
    "reading": "たむららんすい",
    "field": "学者・医学者",
    "group": "records",
    "episodes": [
      "J59-01",
      "J59-02"
    ],
    "visual": [
      "1757年｜薬品会",
      "1764年｜残された本の年"
    ]
  },
  {
    "id": "064",
    "name": "ナイチンゲール",
    "reading": "ないちんげーる",
    "field": "福祉・社会貢献",
    "group": "records",
    "episodes": [
      "064-03"
    ],
    "visual": [
      "1855年｜手紙に人手不足を記録"
    ]
  },
  {
    "id": "062",
    "name": "アンネ・フランク",
    "reading": "あんねふらんく",
    "field": "文学者",
    "group": "records",
    "episodes": [
      "062-02"
    ],
    "visual": [
      "1942年｜日記を書き始める",
      "1944年｜書き直し"
    ]
  },
  {
    "id": "066",
    "name": "杉原千畝",
    "reading": "すぎはらちうね",
    "field": "福祉・社会貢献",
    "group": "records",
    "episodes": [
      "066-02"
    ],
    "visual": [
      "1940年｜通過ビザを発給"
    ]
  },
  {
    "id": "N29",
    "name": "葛飾応為",
    "reading": "かつしかおうい",
    "field": "芸術家",
    "group": "records",
    "episodes": [
      "N29-02"
    ],
    "visual": [
      "光と影｜作品の手がかり"
    ],
    "question": "夜の様子を描くとき、どんな明暗の工夫が使われた？",
    "answer": "明るい室内や提灯の光と、暗い屋外や影を対比させている。作品を見て確かめよう。"
  },
  {
    "id": "W07",
    "name": "マイケル・ファラデー",
    "reading": "まいけるふぁらでー",
    "field": "物理学者",
    "group": "science",
    "episodes": [
      "W07-02"
    ],
    "visual": [
      "1831年｜電磁誘導の実験"
    ]
  },
  {
    "id": "W14",
    "name": "ドミートリー・メンデレーエフ",
    "reading": "どみーとりーめんでれーえふ",
    "field": "化学者",
    "group": "science",
    "episodes": [
      "W14-02"
    ],
    "visual": [
      "元素の性質｜分類と予想"
    ]
  },
  {
    "id": "N05",
    "name": "小柴昌俊",
    "reading": "こしばまさとし",
    "field": "物理学者",
    "group": "science",
    "episodes": [
      "N05-02"
    ],
    "visual": [
      "1987年｜ニュートリノを検出"
    ]
  },
  {
    "id": "N14",
    "name": "梶田隆章",
    "reading": "かじたたかあき",
    "field": "物理学者",
    "group": "science",
    "episodes": [
      "N14-02"
    ],
    "visual": [
      "1998年｜観測結果から発見"
    ]
  },
  {
    "id": "N17",
    "name": "真鍋淑郎",
    "reading": "まなべしゅくろう",
    "field": "物理学者（気候科学）",
    "group": "science",
    "episodes": [
      "N17-02"
    ],
    "visual": [
      "1967年｜気候モデルを研究"
    ]
  },
  {
    "id": "N18",
    "name": "下村脩",
    "reading": "しもむらおさむ",
    "field": "化学者",
    "group": "science",
    "episodes": [
      "N18-02"
    ],
    "visual": [
      "1960年代｜クラゲの発光研究"
    ]
  },
  {
    "id": "N03",
    "name": "白川英樹",
    "reading": "しらかわひでき",
    "field": "化学者",
    "group": "invention",
    "episodes": [
      "N03-02"
    ],
    "visual": [
      "材料の性質｜電気の通しやすさ"
    ]
  },
  {
    "id": "N10",
    "name": "赤崎勇",
    "reading": "あかさきいさむ",
    "field": "物理学者",
    "group": "invention",
    "episodes": [
      "N10-02"
    ],
    "visual": [
      "1980年代｜青色LEDの材料研究"
    ]
  },
  {
    "id": "N16",
    "name": "吉野彰",
    "reading": "よしのあきら",
    "field": "化学者",
    "group": "invention",
    "episodes": [
      "N16-02"
    ],
    "visual": [
      "1985年｜電池の原型"
    ]
  },
  {
    "id": "N13",
    "name": "大村智",
    "reading": "おおむらさとし",
    "field": "生理学・医学者",
    "group": "invention",
    "episodes": [
      "N13-02"
    ],
    "visual": [
      "1974年｜土壌の微生物を調べる"
    ]
  },
  {
    "id": "N07",
    "name": "山中伸弥",
    "reading": "やまなかしんや",
    "field": "生理学・医学者",
    "group": "invention",
    "episodes": [
      "N07-02"
    ],
    "visual": [
      "2006年｜マウスのiPS細胞",
      "2007年｜人のiPS細胞"
    ]
  }
];
(function(root){
'use strict';
function makeRows(specs,evidence){
 const seen=new Set();
 return specs.filter(r=>{const e=evidence?.[r.id];if(seen.has(r.id)||!e||!r.episodes.length||!r.episodes.every(id=>e.reviewed?.includes(id))||!['summary','question','answer'].every(k=>typeof e[k]==='string'&&e[k].trim())||!Array.isArray(e.sources)||!e.sources.some(s=>typeof s.name==='string'&&/^https:\/\//.test(s.url)))return false;seen.add(r.id);return true;}).map(r=>{const e=evidence[r.id];return {...r,summary:e.summary,question:r.question||e.question,answer:r.answer||e.answer,sources:e.sources.filter(s=>typeof s.name==='string'&&/^https:\/\//.test(s.url))};});
}
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function selectRows(rows,ids){const picked=new Set(ids);return rows.filter(r=>picked.has(r.id));}
function paginate(rows,size=4){const pages=[];for(let i=0;i<rows.length;i+=size)pages.push(rows.slice(i,i+size));return pages;}
function portrait(r,api,registry){
 const a=api?.resolve(registry,r.id,'card');
 // 32 mm width at 300 ppi requires at least 378 source pixels.
 if(!a||a.width<378||a.height<472)return '';
 return '<figure class="portrait"><img src="'+esc(a.path)+'" width="'+a.width+'" height="'+a.height+'" alt="'+esc(r.name+'の'+api.label(a.likeness))+'"><figcaption>'+esc(api.label(a.likeness))+'</figcaption></figure>';
}
function student(r,api,registry){
 const photo=portrait(r,api,registry);
 return '<article class="print-card" data-id="'+esc(r.id)+'"><header><span>'+esc(PRINT_CARD_GROUPS[r.group])+'</span><span>人物 '+esc(r.id)+'</span></header><div class="identity"><h2>'+esc(r.name)+'</h2><p class="reading">'+esc(r.reading)+'</p><p>'+esc(r.field)+'</p></div><div class="fact'+(photo?' has-portrait':'')+'">'+photo+'<div><h3>資料から分かること</h3><p>'+esc(r.summary)+'</p></div></div><div class="visual"><h3>記録の手がかり</h3>'+r.visual.map(v=>'<div class="event">'+esc(v)+'</div>').join('')+'</div><div class="question"><h3>考えてみよう</h3><p>'+esc(r.question)+'</p><div class="write-lines" aria-hidden="true"><div></div><div></div></div></div><footer>図鑑の人物ID：'+esc(r.id)+'｜資料照合済みの話：'+esc(r.episodes.join('・'))+'</footer></article>';
}
function answer(r){
 return '<article class="print-card answer" data-id="'+esc(r.id)+'"><header><span>解説｜'+esc(PRINT_CARD_GROUPS[r.group])+'</span><span>人物 '+esc(r.id)+'</span></header><div class="identity"><h2>'+esc(r.name)+'</h2><p>'+esc(r.field)+'</p></div><h3>問い</h3><p>'+esc(r.question)+'</p><h3>考え方の例</h3><p>'+esc(r.answer)+'</p><h3>参考資料（既存の照合記録）</h3><ul class="sources">'+r.sources.map(s=>'<li><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.name)+'</a></li>').join('')+'</ul><p class="note">別の妥当な説明も認めます。資料の記述を根拠に話し合いましょう。</p><footer>対応エピソード：'+esc(r.episodes.join('・'))+'</footer></article>';
}

function catalogRows(catalog){
 const seen=new Set();
 return (Array.isArray(catalog)?catalog:[]).filter(p=>{
  if(!p||typeof p.id!=='string'||!/^(?:\d{3}|[A-Z]\d{2})$/.test(p.id)||seen.has(p.id)||typeof p.name!=='string'||!p.name.trim())return false;
  seen.add(p.id);return true;
 }).map(p=>({id:p.id,name:p.name,reading:p.reading||'',field:p.field||'',years:p.years||'',country:p.country||''}));
}
function searchText(s){return String(s??'').normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,ch=>String.fromCharCode(ch.charCodeAt(0)-0x60)).replace(/\s+/g,' ').trim();}
function filterPeople(rows,group,query){
 const terms=searchText(query).split(' ').filter(Boolean);
 return rows.filter(r=>(group==='all'||r.group===group)&&terms.every(t=>searchText([r.id,r.name,r.reading,r.field,r.country,r.years].join(' ')).includes(t)));
}
function pickerPage(rows,page,size=24){
 const pages=Math.max(1,Math.ceil(rows.length/size)),n=Math.min(pages,Math.max(1,Number.isInteger(page)?page:1));
 return {page:n,pages,items:rows.slice((n-1)*size,n*size)};
}
function addSelected(selected,ids,rows,limit=24){
 const allowed=new Set(rows.map(r=>r.id)),out=new Set();
 for(const id of [...selected,...ids]){if(allowed.has(id)&&out.size<limit)out.add(id);}
 return out;
}
function blankStudent(r,api,registry){
 const art=portrait(r,api,registry)||'<figure class="portrait portrait-pending"><span aria-hidden="true">'+esc(Array.from(r.name)[0]||'?')+'</span><figcaption>肖像画は準備中</figcaption></figure>';
 return '<article class="print-card blank-card" data-id="'+esc(r.id)+'"><header><span>自分で調べる</span><span>人物 '+esc(r.id)+'</span></header><div class="blank-person">'+art+'<div class="identity"><h2>'+esc(r.name)+'</h2><p class="reading">'+esc(r.reading)+'</p><p>'+esc(r.years||'年代不詳')+'</p><p>'+esc(r.country||'地域不詳')+'｜'+esc(r.field||'分野不詳')+'</p></div></div><div class="question"><h3>1　どんなことをした人？</h3><div class="write-lines" aria-label="書き込み欄"><div></div><div></div><div></div></div></div><div class="question"><h3>2　工夫や協力を調べよう</h3><div class="write-lines" aria-label="書き込み欄"><div></div><div></div></div></div><div class="question"><h3>3　参考にした資料・本文</h3><div class="write-lines" aria-label="書き込み欄"><div></div></div></div><footer>図鑑の人物ID：'+esc(r.id)+'｜事実と自分の考えを分けて書こう。</footer></article>';
}

function pages(rows,mode,api,registry){
 const modes=mode==='both'?['student','answer']:[mode];
 return modes.flatMap(m=>paginate(rows).map((group,i,arr)=>'<section class="sheet" data-mode="'+m+'"><div class="sheet-header"><strong>まなびたね｜偉人探究カード '+(m==='answer'?'解説':m==='blank'?'自分で調べる':'児童用')+'</strong><span>'+ (i+1)+' / '+arr.length+'</span></div><div class="card-grid">'+group.map(r=>m==='answer'?answer(r):m==='blank'?blankStudent(r,api,registry):student(r,api,registry)).join('')+'</div><div class="sheet-footer">A4・実寸印刷推奨｜児童用は枠に沿って切り取れます。資料と本文は偉人エピソード図鑑で確認。</div></section>')).join('');
}
const api={makeRows,selectRows,paginate,portrait,student,answer,pages,catalogRows,filterPeople,pickerPage,addSelected,blankStudent};
if(typeof module==='object'&&module.exports){module.exports={...api,PRINT_CARD_PEOPLE};return;}
root.IJIN_PRINT_CARDS=api;
if(!root.document)return;
const doc=root.document;

const reviewedRows=makeRows(PRINT_CARD_PEOPLE,root.IJIN_EVIDENCE||{});
const blankRows=catalogRows(root.IJIN_CARD_CATALOG);
let set='reviewed',reviewedSelected=new Set(reviewedRows.map(r=>r.id)),blankSelected=new Set(),group='all',mode='student',mono=false,search='',page=1,message='';
const q=id=>doc.getElementById(id);
const query=new URLSearchParams(root.location.search);
const requested=query.get('person');
if(query.get('set')==='blank'||(requested&&!reviewedRows.some(r=>r.id===requested)&&blankRows.some(r=>r.id===requested)))set='blank';
if(requested&&reviewedRows.some(r=>r.id===requested))reviewedSelected=new Set([requested]);
if(requested&&blankRows.some(r=>r.id===requested))blankSelected=new Set([requested]);
const currentRows=()=>set==='blank'?blankRows:reviewedRows;
const currentSelected=()=>set==='blank'?blankSelected:reviewedSelected;
function setSelected(ids){if(set==='blank')blankSelected=ids;else reviewedSelected=ids;}
function visibleRows(){return filterPeople(currentRows(),set==='blank'?'all':group,search);}
function paint(){
 const rows=currentRows(),selected=currentSelected(),filtered=visibleRows(),p=pickerPage(filtered,page);
 page=p.page;
 q('people').innerHTML=p.items.map(r=>'<button type="button" data-person="'+esc(r.id)+'" aria-pressed="'+selected.has(r.id)+'" '+(!selected.has(r.id)&&selected.size>=24?'disabled':'')+'>'+esc(r.name)+'<small>'+esc(set==='blank'?(r.field||'分野不詳'):PRINT_CARD_GROUPS[r.group])+'</small></button>').join('');
 q('groups').hidden=set==='blank';q('modes').hidden=set==='blank';
 q('picker-prev').disabled=page===1;q('picker-next').disabled=page===p.pages;
 q('picker-status').textContent=filtered.length+'人｜'+page+' / '+p.pages+'ページ';
 q('select-visible').disabled=!p.items.some(r=>!selected.has(r.id))||selected.size>=24;
 doc.querySelectorAll('[data-set]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.set===set)));
 doc.querySelectorAll('[data-group]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.group===group)));
 doc.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 q('mono').setAttribute('aria-pressed',String(mono));doc.body.dataset.mono=String(mono);
 const chosen=selectRows(rows,selected),effectiveMode=set==='blank'?'blank':mode;
 q('selected-people').innerHTML=chosen.map(r=>'<button type="button" data-remove="'+esc(r.id)+'" aria-label="'+esc(r.name+'を選択解除')+'">'+esc(r.name)+' ×</button>').join('');
 q('sheets').innerHTML=pages(chosen,effectiveMode,root.IJIN_PORTRAITS,root.IJIN_PORTRAIT_ASSETS);
 q('sheets').querySelectorAll('img').forEach(img=>{const fail=()=>{const fig=img.closest('figure');if(!fig)return;fig.classList.add('portrait-pending');img.hidden=true;const caption=fig.querySelector('figcaption');if(caption)caption.textContent='肖像画を読み込めませんでした';};img.addEventListener('error',fail,{once:true});if(img.complete&&!img.naturalWidth)fail();});
 q('status').textContent=chosen.length+' / 24人を選択中｜A4 '+Math.ceil(chosen.length/4)*(effectiveMode==='both'?2:1)+'枚'+(message?'｜'+message:'')+'（肖像画は承認済み素材のみ）';
 q('print').disabled=chosen.length===0;
 if(!chosen.length)q('sheets').innerHTML='<p class="empty">人物を選ぶと印刷プレビューが表示されます。</p>';
}
function focusPerson(id){[...q('people').querySelectorAll('[data-person]')].find(b=>b.dataset.person===id)?.focus({preventScroll:true});}
function switchSet(next){if(!['reviewed','blank'].includes(next))return;set=next;group='all';search='';page=1;message='';q('person-query').value='';paint();}
q('sets').addEventListener('click',e=>{const b=e.target.closest('[data-set]');if(b)switchSet(b.dataset.set);});
q('people').addEventListener('click',e=>{const b=e.target.closest('[data-person]');if(!b||!currentRows().some(r=>r.id===b.dataset.person))return;const id=b.dataset.person,selected=currentSelected();if(selected.has(id))selected.delete(id);else setSelected(addSelected(selected,[id],currentRows()));message='';paint();focusPerson(id);});
q('selected-people').addEventListener('click',e=>{const b=e.target.closest('[data-remove]');if(!b)return;currentSelected().delete(b.dataset.remove);message='';paint();(q('selected-people').querySelector('[data-remove]')||q('person-query')).focus({preventScroll:true});});
q('groups').addEventListener('click',e=>{const b=e.target.closest('[data-group]');if(!b||!['all',...Object.keys(PRINT_CARD_GROUPS)].includes(b.dataset.group))return;group=b.dataset.group;page=1;message='';paint();});
q('modes').addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(!b||!['student','answer','both'].includes(b.dataset.mode))return;mode=b.dataset.mode;paint();});
q('person-search').addEventListener('submit',e=>{e.preventDefault();search=q('person-query').value.trim().slice(0,80);page=1;message='';paint();});
q('clear-search').addEventListener('click',()=>{search='';q('person-query').value='';page=1;message='';paint();q('person-query').focus();});
q('picker-prev').addEventListener('click',()=>{page--;paint();});
q('picker-next').addEventListener('click',()=>{page++;paint();});
q('select-visible').addEventListener('click',()=>{const before=currentSelected().size;setSelected(addSelected(currentSelected(),pickerPage(visibleRows(),page).items.map(r=>r.id),currentRows()));message=(currentSelected().size-before)+'人を追加しました';paint();});
q('clear').addEventListener('click',()=>{setSelected(new Set());message='選択を解除しました';paint();});
q('mono').addEventListener('click',()=>{mono=!mono;paint();});
q('print').addEventListener('click',async()=>{if(!currentSelected().size)return;const button=q('print');button.disabled=true;try{const images=[...q('sheets').querySelectorAll('img:not([hidden])')];await Promise.all(images.map(img=>new Promise(resolve=>{let timer;const done=()=>{clearTimeout(timer);img.removeEventListener('load',done);img.removeEventListener('error',done);if(!img.naturalWidth){img.hidden=true;const fig=img.closest('figure');if(fig){fig.classList.add('portrait-pending');const caption=fig.querySelector('figcaption');if(caption)caption.textContent='肖像画を読み込めませんでした';}}resolve();};img.addEventListener('load',done,{once:true});img.addEventListener('error',done,{once:true});timer=root.setTimeout(done,2500);if(img.complete)done();})));root.print();}finally{button.disabled=!currentSelected().size;}});

paint();
})(typeof window==='object'?window:globalThis);
