/* Teacher-only lesson planner. No learner data or external requests. */
(function(){
'use strict';
const EP=/^(?:\d{3}|[A-Z]\d{2})-\d{2}$/;
const DURATIONS=Object.freeze({15:[2,7,4,2],30:[4,13,9,4],45:[5,20,15,5]});
const LIMIT=3;
function toggle(ids,id,allowed){
 const clean=Array.isArray(ids)?[...new Set(ids.filter(x=>typeof x==='string'&&EP.test(x)&&allowed.has(x)))].slice(0,LIMIT):[];
 if(typeof id!=='string'||!EP.test(id)||!allowed.has(id))return clean;
 if(clean.includes(id))return clean.filter(x=>x!==id);
 return clean.length<LIMIT?[...clean,id]:clean;
}
function plan(duration,count){
 if(!Object.prototype.hasOwnProperty.call(DURATIONS,duration)||!Number.isInteger(count)||count<1||count>LIMIT)return null;
 const minutes=DURATIONS[duration];
 return [
 {title:'導入・予想',minutes:minutes[0],prompt:'題名から、どんな工夫や課題がありそうか考える。'},
 {title:'本文と資料を読む',minutes:minutes[1],prompt:count===1?'1話を読み、工夫とその根拠になりそうな部分を探す。':'選んだ'+count+'話を分担して読み、工夫と根拠を整理する。'},
 {title:count===1?'根拠をもとに説明':'共通点・違いを考える',minutes:minutes[2],prompt:count===1?'本文と参考資料を確かめ、分かったこととまだ分からないことを区別する。':'それぞれの工夫の共通点や違いを、本文や資料を示しながら説明する。'},
 {title:'振り返り',minutes:minutes[3],prompt:'新しく分かったこと、さらに調べたいことを自分の言葉でまとめる。'}
 ];
}
/* Use only the already-reviewed story catalogue; one page per story, plus a comparison page for 2–3. */
function worksheetPages(ids,stories){
 if(!Array.isArray(ids)||!stories||typeof stories.has!=='function'||typeof stories.get!=='function')return [];
 const clean=[...new Set(ids.filter(id=>typeof id==='string'&&EP.test(id)&&stories.has(id)))].slice(0,LIMIT);
 const pages=[];
 for(const id of clean){
  const s=stories.get(id);
  if(!s||typeof s.name!=='string'||!s.name.trim()||typeof s.title!=='string'||!s.title.trim())continue;
  const sources=Array.isArray(s.sources)?[...new Set(s.sources.filter(x=>typeof x==='string'&&x.trim()))].slice(0,2):[];
  pages.push({kind:'story',id,name:s.name,title:s.title,sources});
 }
 if(pages.length>1)pages.push({kind:'compare',stories:pages.map(({id,name,title})=>({id,name,title}))});
 return pages;
}
function lessonHash(ids,duration,allowed){
 if(!Array.isArray(ids)||ids.length<1||ids.length>3||![15,30,45].includes(duration)||!allowed||typeof allowed.has!=='function')return '';
 if(new Set(ids).size!==ids.length||!ids.every(id=>typeof id==='string'&&/^(?:\d{3}|[A-Z]\d{2})-\d{2}$/.test(id)&&allowed.has(id)))return '';
 return '#lesson='+ids.join(',')+'&minutes='+duration;
}
function parseLessonHash(hash,allowed){
 const empty={ids:[],duration:45,status:'none'};
 if(typeof hash!=='string'||!hash.startsWith('#lesson'))return empty;
 const bad={ids:[],duration:45,status:'invalid'};
 if(hash.length>80)return bad;
 const m=/^#lesson=([A-Z0-9,-]+)&minutes=(15|30|45)$/.exec(hash);
 if(!m)return bad;
 const ids=m[1].split(','),duration=Number(m[2]);
 return lessonHash(ids,duration,allowed)===hash?{ids,duration,status:'valid'}:bad;
}
function normalizeSearch(value){
 return String(value??'').normalize('NFKC').toLowerCase().replace(/[\u30a1-\u30f6]/g,c=>String.fromCharCode(c.charCodeAt(0)-0x60)).trim();
}
function searchStories(stories,query){
 const words=normalizeSearch(query).split(/\s+/).filter(Boolean);
 if(!words.length||!stories||typeof stories.entries!=='function')return [];
 const results=[];
 for(const [id,s] of stories.entries()){
  if(typeof id!=='string'||!/^(?:\d{3}|[A-Z]\d{2})-\d{2}$/.test(id)||!s||typeof s.name!=='string'||typeof s.title!=='string')continue;
  const text=normalizeSearch([id,s.name,s.title,...(Array.isArray(s.topics)?s.topics:[]),...(Array.isArray(s.sources)?s.sources:[])].join(' '));
  if(words.every(word=>text.includes(word)))results.push({id,name:s.name,title:s.title});
 }
 return results;
}
function init(doc,win){
 const header=doc.querySelector('main > header');
 if(!header||doc.getElementById('lesson-builder'))return;
 const buttons=new Map(),stories=new Map();
 function el(tag,text,cls){const n=doc.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n;}
 function btn(text,cls){const b=el('button',text,cls);b.type='button';return b;}
 for(const row of doc.querySelectorAll('.stories[data-status="reviewed"] > .story[data-episode]')){
  const id=row.dataset.episode;
  const name=row.querySelector(':scope > strong')?.textContent;
  const title=row.querySelector(':scope > span')?.textContent;
  const source=row.querySelector('.sources a');
  if(!id||!EP.test(id)||!name||!title||!source)continue;
  if(stories.has(id)&&(stories.get(id).name!==name||stories.get(id).title!==title))continue;
  const oldStory=stories.get(id);
  const topic=row.closest('.topic')?.querySelector('h3')?.textContent||'';
  const grade=row.closest('.grade')?.querySelector('h2')?.textContent||'';
  stories.set(id,{name,title,topics:[...new Set([...(oldStory?.topics||[]),topic,grade].filter(Boolean))],sources:[...row.querySelectorAll('.sources a')].map(a=>a.textContent.trim())});
  const b=btn('＋ 授業案に入れる','lesson-select');
  b.dataset.planSelect=id;b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',name+'：'+title+'を授業案に入れる');
  row.querySelector('.story-link').after(b);
  if(!buttons.has(id))buttons.set(id,[]);
  buttons.get(id).push(b);
  b.addEventListener('click',()=>{selected=toggle(selected,id,stories);render();});
 }
 const panel=el('section',null,'lesson-builder');panel.id='lesson-builder';panel.setAttribute('aria-labelledby','lesson-builder-title');
 const title=el('h2','授業案を組み立てる');title.id='lesson-builder-title';
 const intro=el('p','下の資料照合記録がある話から最大3話を選んで、授業や家庭学習の流れを作れます。選んだ内容はこのページ内だけに保持されます。必要なら選択した話と時間だけの共有リンクを作れます。','lesson-builder-controls');
 const finder=el('section',null,'lesson-finder lesson-builder-controls');finder.setAttribute('aria-labelledby','lesson-finder-title');
 const finderTitle=el('h3','授業で使う話を検索');finderTitle.id='lesson-finder-title';
 const finderLabel=el('label','人物名・話の題名・テーマ・参考資料名');finderLabel.htmlFor='lesson-finder-query';
 const query=el('input');query.id='lesson-finder-query';query.type='search';query.maxLength=100;query.autocomplete='off';query.placeholder='例：エジソン 発明';
 const searchClear=btn('検索をクリア','lesson-action');searchClear.dataset.finderClear='true';
 const finderControls=el('div',null,'lesson-finder-controls');finderControls.append(query,searchClear);
 const finderStatus=el('p',null,'lesson-finder-status');finderStatus.setAttribute('role','status');
 const finderList=el('ul',null,'lesson-finder-list');finderList.id='lesson-finder-results';
 const more=btn('さらに表示','lesson-action');more.dataset.finderMore='true';more.setAttribute('aria-controls',finderList.id);
 finder.append(finderTitle,finderLabel,finderControls,finderStatus,finderList,more);
 const durationBox=el('div',null,'lesson-durations lesson-builder-controls');durationBox.setAttribute('role','group');durationBox.setAttribute('aria-label','授業時間');
 const timeButtons=new Map();
 for(const d of [15,30,45]){
  const b=btn(d+'分','lesson-duration');b.dataset.planDuration=String(d);b.addEventListener('click',()=>{duration=d;render();});timeButtons.set(d,b);durationBox.append(b);
 }
 const status=el('p',null,'lesson-count lesson-builder-controls');status.setAttribute('role','status');
 const list=el('ol',null,'lesson-selected');list.setAttribute('aria-label','選んだ話');
 const steps=el('div',null,'lesson-steps');
 const question=el('p',null,'lesson-question');
 const caution=el('p','授業前に、本文と参考資料の内容・発達段階・読みやすさを確認してください。資料照合記録は正式な監修や教科書への準拠を意味しません。','lesson-caution');
 const notes=el('div',null,'lesson-notes');notes.append(el('strong','教師のメモ・発問'),el('div',null,'lesson-writing-line'),el('div',null,'lesson-writing-line'));
 const actions=el('div',null,'lesson-actions lesson-builder-controls');
 const clear=btn('選択をすべて外す','lesson-action');clear.dataset.planClear='true';
 const print=btn('この授業案だけを印刷','lesson-print');print.dataset.planPrint='true';
 const work=btn('児童用ワークを見る','lesson-action');work.dataset.planWorksheet='true';work.setAttribute('aria-controls','lesson-worksheet');work.setAttribute('aria-expanded','false');
 clear.addEventListener('click',()=>{selected=[];render();});
 print.addEventListener('click',()=>{
  if(!selected.length)return;
  doc.body.classList.add('lesson-builder-print');
  const restore=()=>doc.body.classList.remove('lesson-builder-print');
  win.addEventListener('afterprint',restore,{once:true});
  try{win.print();}catch{restore();}
 });
 const share=btn('授業案の共有リンクを作る','lesson-action');share.dataset.planShare='true';share.setAttribute('aria-expanded','false');share.setAttribute('aria-controls','lesson-share');
 const shareBox=el('div',null,'lesson-share lesson-builder-controls');shareBox.id='lesson-share';shareBox.hidden=true;
 const shareLabel=el('label','授業案のリンク（話IDと授業時間のみ）');shareLabel.htmlFor='lesson-share-url';
 const shareInput=el('input');shareInput.id='lesson-share-url';shareInput.type='text';shareInput.readOnly=true;
 const copyLink=btn('リンクをコピー','lesson-action');
 const shareStatus=el('p',null,'lesson-share-status');shareStatus.setAttribute('role','status');
 shareBox.append(shareLabel,shareInput,copyLink,shareStatus);
 const linkNotice=el('p',null,'lesson-share-notice lesson-builder-controls');linkNotice.setAttribute('role','status');
 actions.append(clear,print,work,share);panel.append(title,intro,finder,durationBox,status,list,question,steps,caution,notes,actions,shareBox,linkNotice);header.after(panel);
 const worksheet=el('section',null,'lesson-worksheet');worksheet.id='lesson-worksheet';worksheet.hidden=true;worksheet.setAttribute('aria-labelledby','lesson-worksheet-title');
 const workTitle=el('h2','児童用・偉人調べ学習ワーク');workTitle.id='lesson-worksheet-title';workTitle.tabIndex=-1;
 const workHelp=el('p',null,'lesson-worksheet-help');workHelp.setAttribute('role','status');
 const workActions=el('div',null,'lesson-worksheet-actions');
 const workPrint=btn('児童用ワークだけを印刷','lesson-print');workPrint.dataset.worksheetPrint='true';
 const workClose=btn('授業案に戻る','lesson-action');workClose.dataset.worksheetClose='true';
 const paper=el('div',null,'lesson-paper');
 workActions.append(workPrint,workClose);worksheet.append(workTitle,workHelp,workActions,paper);panel.after(worksheet);
 const restored=parseLessonHash(win.location.hash,stories);
 let selected=restored.ids,duration=restored.duration,workOpen=false;
 let visibleLimit=8,searchMatches=[],finderButtons=new Map();
 function syncFinder(){
  for(const [id,b] of finderButtons){
   const active=selected.includes(id),s=stories.get(id);
   b.textContent=active?'✓ 選択中（外す）':'＋ 授業案に入れる';b.setAttribute('aria-pressed',String(active));
   b.setAttribute('aria-label',s.name+'：'+s.title+(active?'を授業案から外す':'を授業案に入れる'));
   b.disabled=!active&&selected.length>=LIMIT;
  }
 }
 function renderFinder(reset=true){
  if(reset){visibleLimit=8;searchMatches=searchStories(stories,query.value);finderList.replaceChildren();finderButtons=new Map();}
  const shown=searchMatches.slice(0,visibleLimit);
  const start=finderButtons.size;
  for(const s of shown.slice(start)){
   const item=el('li',null,'lesson-finder-item');item.dataset.finderEpisode=s.id;
   const a=storyLink(s);const b=btn('＋ 授業案に入れる','lesson-action');b.dataset.finderSelect=s.id;
   b.addEventListener('click',()=>{selected=toggle(selected,s.id,stories);render();});
   item.append(a,b);finderList.append(item);finderButtons.set(s.id,b);
  }
  const hasQuery=Boolean(normalizeSearch(query.value));
  finderStatus.textContent=!hasQuery?'資料照合記録のある'+stories.size+'話から検索します。検索しなくても下の学年別一覧から選べます。':searchMatches.length?'該当 '+searchMatches.length+'話（'+shown.length+'話表示）':'該当する話がありません。別の言葉で検索してください。';
  more.hidden=shown.length>=searchMatches.length;
  searchClear.disabled=!query.value;
  syncFinder();
  if(!reset&&start<shown.length){
   const firstNew=finderList.children[start]?.querySelector('a');
   firstNew?.focus();
  }
 }
 query.addEventListener('input',()=>renderFinder());
 searchClear.addEventListener('click',()=>{query.value='';renderFinder();query.focus();});
 more.addEventListener('click',()=>{visibleLimit+=8;renderFinder(false);});
 if(restored.status==='valid')linkNotice.textContent='共有リンクから授業案を開きました。資料照合記録のある話と授業時間を復元しています。';
 else if(restored.status==='invalid')linkNotice.textContent='この共有リンクは無効か、現在の教材に対応していません。話を選び直してください。';
 // An already-open tab can receive a shared fragment without a page reload.
 win.addEventListener('hashchange',()=>{
  const next=parseLessonHash(win.location.hash,stories);
  if(next.status==='none')return;
  if(next.status==='invalid'){
   linkNotice.textContent='この共有リンクは無効か、現在の教材に対応していません。現在の授業案は保持しました。';
   return;
  }
  selected=next.ids;duration=next.duration;
  linkNotice.textContent='共有リンクから授業案を開きました。資料照合記録のある話と授業時間を復元しています。';
  setWorksheet(false,false);render();
 });
 function refreshShare(){
  const hash=lessonHash(selected,duration,stories);
  const next=hash?win.location.href.split('#')[0].split('?')[0]+hash:'';
  if(shareInput.value!==next){shareInput.value=next;shareStatus.textContent='';}
  if(!next){shareBox.hidden=true;share.setAttribute('aria-expanded','false');}
  share.disabled=!next;
  share.textContent=shareBox.hidden?'授業案の共有リンクを作る':'共有リンクを閉じる';
 }
 share.addEventListener('click',()=>{
  if(!selected.length)return;
  shareBox.hidden=!shareBox.hidden;share.setAttribute('aria-expanded',String(!shareBox.hidden));refreshShare();
  if(!shareBox.hidden){shareInput.focus();shareInput.select();}
 });
 copyLink.addEventListener('click',async()=>{
  const value=shareInput.value;if(!value)return;
  try{
   if(!win.navigator?.clipboard?.writeText)throw Error('clipboard unavailable');
   await win.navigator.clipboard.writeText(value);
   if(!shareBox.hidden&&shareInput.value===value)shareStatus.textContent='リンクをコピーしました。';
  }catch{
   if(!shareBox.hidden&&shareInput.value===value){shareInput.focus();shareInput.select();shareStatus.textContent='リンクを選択しました。端末のコピー操作でコピーしてください。';}
  }
 });
 function setWorksheet(open,focus){
  workOpen=Boolean(open&&selected.length);
  worksheet.hidden=!workOpen;
  work.setAttribute('aria-expanded',String(workOpen));
  work.textContent=workOpen?'児童用ワークを閉じる':'児童用ワークを見る';
  if(workOpen&&focus){workTitle.focus({preventScroll:true});workTitle.scrollIntoView({block:'start'});}
  else if(!workOpen&&focus)work.focus();
 }
 work.addEventListener('click',()=>setWorksheet(!workOpen,true));
 workClose.addEventListener('click',()=>setWorksheet(false,true));
 workPrint.addEventListener('click',()=>{
  if(!workOpen||!selected.length)return;
  doc.body.classList.add('lesson-worksheet-print');
  const restore=()=>doc.body.classList.remove('lesson-worksheet-print');
  win.addEventListener('afterprint',restore,{once:true});
  try{win.print();}catch{restore();}
 });
 function writing(label,hint,count){
  const box=el('section',null,'lesson-paper-writing');
  box.append(el('h4',label),el('p',hint,'lesson-paper-hint'));
  for(let i=0;i<count;i++)box.append(el('div',null,'lesson-paper-line'));
  return box;
 }
 function storyLink(s){
  const a=el('a',s.name+'｜'+s.title);
  a.href='index.html?person='+s.id.split('-')[0]+'&episode='+s.id;
  return a;
 }
 function renderWorksheet(){
  paper.replaceChildren();
  const pages=worksheetPages(selected,stories);
  workHelp.textContent=pages.length+'ページ（A4・白黒向け）。児童が紙に書き込むためのワークです。名前や答えはアプリに入力・保存しません。';
  pages.forEach((model,i)=>{
   const sheet=el('article',null,'lesson-paper-sheet');sheet.dataset.worksheetKind=model.kind;
   const top=el('header',null,'lesson-paper-header');top.append(el('span','まなびたね｜偉人エピソード図鑑'),el('span',(i+1)+' / '+pages.length));
   const name=el('p','年　　組　　名前　　　　　　　　　　','lesson-paper-name');
   sheet.append(top,el('h3',model.kind==='story'?'偉人の工夫を調べよう':'読み比べて、考えをまとめよう'),name);
   if(model.kind==='story'){
    sheet.dataset.worksheetEpisode=model.id;
    const topic=el('p',null,'lesson-paper-topic');topic.append(storyLink(model),el('small',' 話ID：'+model.id));sheet.append(topic);
    sheet.append(writing('1　読む前に予想','題名から、どんな工夫や課題がありそう？',2),
     writing('2　本文から見つける','どんなことをした？ どんな工夫があった？',3),
     writing('3　根拠を確かめる','そう考えたのは本文のどこ？ 参考資料を見たら、資料名やページも書こう。',4));
    if(model.sources.length){
     const source=el('aside',null,'lesson-paper-source');source.append(el('strong','人物の参考資料（例）'));
     const ul=el('ul');for(const s of model.sources)ul.append(el('li',s));source.append(ul,el('p','参考資料の題名は手がかりです。本文のどの記述を確かめられるかは、資料を読んで判断しよう。'));sheet.append(source);
    }
    sheet.append(writing('4　ふり返り','新しく分かったことや、さらに知りたいことは？',3));
   }else{
    const list=el('ol',null,'lesson-paper-compare');
    for(const s of model.stories){const li=el('li');li.append(storyLink(s));list.append(li);}sheet.append(list);
    sheet.append(writing('1　共通点','選んだ話に、似ている工夫や課題はあった？',4),
     writing('2　違い','時代・目的・方法など、何が違った？',4),
     writing('3　根拠を示す','どの話・資料からそう考えた？ まだ分からないことは？',4),
     writing('4　自分の学び','学校や生活で生かせそうなこと、さらに調べたいことは？',3));
   }
   sheet.append(el('footer','本文や資料を確かめ、自分の言葉で書こう。','lesson-paper-footer'));paper.append(sheet);
  });
 }
 function render(){
  for(const [id,bs] of buttons){
   const active=selected.includes(id),s=stories.get(id);
   for(const b of bs){b.textContent=active?'✓ 選択中（外す）':'＋ 授業案に入れる';b.setAttribute('aria-pressed',String(active));b.setAttribute('aria-label',s.name+'：'+s.title+(active?'を授業案から外す':'を授業案に入れる'));b.disabled=!active&&selected.length>=LIMIT;}
  }
  for(const [d,b] of timeButtons)b.setAttribute('aria-pressed',String(d===duration));
  status.textContent='選択 '+selected.length+' / '+LIMIT+'話'+(selected.length===LIMIT?'（上限に達しました）':'');
  list.replaceChildren();
  for(const id of selected){
   const s=stories.get(id),li=el('li',null,'lesson-selected-story');
   li.dataset.planEpisode=id;
   const a=el('a',s.name+'｜'+s.title);a.href='index.html?person='+id.split('-')[0]+'&episode='+id;
   const remove=btn('外す','lesson-remove lesson-builder-controls');remove.setAttribute('aria-label',s.name+'：'+s.title+'を外す');remove.addEventListener('click',()=>{selected=toggle(selected,id,stories);render();(buttons.get(id)||[])[0]?.focus({preventScroll:true});});
   li.append(a,remove);list.append(li);
  }
  steps.replaceChildren();
  const model=plan(duration,selected.length);
  question.textContent=selected.length===0?'選択すると授業の流れが表示されます。':selected.length===1?'中心となる問い：どんな工夫をしたのだろう。何を根拠に説明できるだろう。':'中心となる問い：選んだ話に共通する工夫や、時代・目的・方法の違いは何だろう。';
  if(model){
   const h=el('h3',duration+'分の進め方'),ol=el('ol',null,'lesson-timeline');
   for(const step of model){
    const li=el('li');li.append(el('strong',step.minutes+'分｜'+step.title),el('p',step.prompt));ol.append(li);
   }
   steps.append(h,ol);
  }
  clear.disabled=!selected.length;print.disabled=!selected.length;work.disabled=!selected.length;notes.hidden=!selected.length;
  if(!selected.length)setWorksheet(false,false);
  renderWorksheet();refreshShare();syncFinder();
 }
 renderFinder();render();
}
if(typeof module==='object'&&module.exports)module.exports={toggle,plan,worksheetPages,lessonHash,parseLessonHash,normalizeSearch,searchStories,LIMIT};
if(typeof document!=='undefined'&&typeof window!=='undefined')init(document,window);
})();
