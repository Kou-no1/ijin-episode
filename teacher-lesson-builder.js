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
  stories.set(id,{name,title});
  const b=btn('＋ 授業案に入れる','lesson-select');
  b.dataset.planSelect=id;b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',name+'：'+title+'を授業案に入れる');
  row.querySelector('.story-link').after(b);
  if(!buttons.has(id))buttons.set(id,[]);
  buttons.get(id).push(b);
  b.addEventListener('click',()=>{selected=toggle(selected,id,stories);render();});
 }
 const panel=el('section',null,'lesson-builder');panel.id='lesson-builder';panel.setAttribute('aria-labelledby','lesson-builder-title');
 const title=el('h2','授業案を組み立てる');title.id='lesson-builder-title';
 const intro=el('p','下の資料照合記録がある話から最大3話を選んで、授業や家庭学習の流れを作れます。選んだ内容はこのページ内だけに保持されます。','lesson-builder-controls');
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
 clear.addEventListener('click',()=>{selected=[];render();});
 print.addEventListener('click',()=>{
  if(!selected.length)return;
  doc.body.classList.add('lesson-builder-print');
  const restore=()=>doc.body.classList.remove('lesson-builder-print');
  win.addEventListener('afterprint',restore,{once:true});
  try{win.print();}catch{restore();}
 });
 actions.append(clear,print);panel.append(title,intro,durationBox,status,list,question,steps,caution,notes,actions);header.after(panel);
 let selected=[],duration=45;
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
  clear.disabled=!selected.length;print.disabled=!selected.length;notes.hidden=!selected.length;
 }
 render();
}
if(typeof module==='object'&&module.exports)module.exports={toggle,plan,LIMIT};
if(typeof document!=='undefined'&&typeof window!=='undefined')init(document,window);
})();
