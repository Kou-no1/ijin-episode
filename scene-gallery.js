/* Scene gallery: reviewed assets only in the public app, explicit draft review locally. */
(function(root){
'use strict';
const idPattern=/^(?:\d{3}|[A-Z]\d{2})-\d{2}$/;
function nonempty(s){return typeof s==='string'&&s.trim().length>0;}
function asset(a,path){return !!a&&a.path===path&&Number.isInteger(a.width)&&Number.isInteger(a.height)&&a.width>0&&a.height>0&&/^[a-f0-9]{64}$/.test(a.sha256||'');}
function resolve(registry,id,preview=false){
 if(!idPattern.test(id)||!registry||!Object.hasOwn(registry,id))return null;
 const s=registry[id],base='assets/scenes/'+id+'/';
 if(!s||s.sceneId!==id||s.episodeId!==id||s.personId!==id.split('-')[0]||s.generator!=='GPT Images'||s.kind!=='historical_reconstruction')return null;
 const approved=s.status==='approved'&&s.rightsStatus==='approved',draft=preview===true&&s.status==='review_pending'&&s.rightsStatus==='pending_review';if(!approved&&!draft)return null;
 if(![s.title,s.caption,s.alt].every(nonempty)||!asset(s.main,base+'scene-main.webp')||!Array.isArray(s.points)||s.points.length<1||s.points.length>8)return null;
 const ids=new Set();for(const p of s.points){if(!p||!/^[a-z][a-z0-9-]{0,31}$/.test(p.id||'')||ids.has(p.id)||![p.title,p.short,p.description].every(nonempty)||!asset(p.asset,base+'crop-'+p.id+'.webp'))return null;ids.add(p.id);}
 const q=s.question;if(!q||![q.prompt,q.explanation].every(nonempty)||!Array.isArray(q.options)||q.options.length<2||q.options.length>4||!q.options.every(nonempty)||new Set(q.options).size!==q.options.length||!Number.isInteger(q.correct)||q.correct<0||q.correct>=q.options.length)return null;
 if(!Array.isArray(s.references)||!s.references.length||s.references.some(r=>!r||!nonempty(r.name)||!/^https:\/\//.test(r.url||'')))return null;
 return s;
}
function pointBounds(s,p){
 const o=s?.original,m=s?.main,b=p?.cropBox;
 if(!o||!m||!Array.isArray(b)||b.length!==4||!b.every(Number.isInteger))return null;
 const w=o.width,h=o.height;if(![w,h,m.width,m.height].every(n=>Number.isInteger(n)&&n>0)||Math.abs(m.width*h-m.height*w)>Math.max(w,h))return null;
 const [x,y,X,Y]=b;if(x<0||y<0||X>w||Y>h||X<=x||Y<=y||p.asset?.width!==X-x||p.asset?.height!==Y-y)return null;
 return {left:x/w*100,top:y/h*100,width:(X-x)/w*100,height:(Y-y)/h*100,cx:(x+X)/2/w*100,cy:(y+Y)/2/h*100};
}
function observationProgress(total,seen){return Array.from({length:total},(_,i)=>seen.has(i)).filter(Boolean).length;}

/* Keep real crop centers; never spread markers to fictitious locations.
 * Minimum width provides 48px targets + 4px clearance from each other and the edges.
 * Return null for impossible geometry, so the large text buttons remain usable. */
function hotspotMinWidth(positions,aspect,diameter=48,gap=4){
 if(!Array.isArray(positions)||!positions.length||!Number.isFinite(aspect)||aspect<=0||!Number.isFinite(diameter)||diameter<=0||!Number.isFinite(gap)||gap<0)return null;
 const p=positions.filter(Boolean);
 if(!p.length||p.some(x=>![x.cx,x.cy].every(v=>Number.isFinite(v)&&v>0&&v<100)))return null;
 let width=0;
 for(let i=0;i<p.length;i++){
  const x=p[i].cx/100,y=p[i].cy/100,edge=diameter/2+gap;
  width=Math.max(width,edge/Math.min(x,1-x),edge*aspect/Math.min(y,1-y));
  for(let j=0;j<i;j++){
   const dx=Math.abs(p[i].cx-p[j].cx)/100,dy=Math.abs(p[i].cy-p[j].cy)/100/aspect,separation=Math.max(dx,dy);
   if(!separation)return null;
   width=Math.max(width,(diameter+gap)/separation);
  }
 }
 return Math.ceil(width);
}
function matchedWorksheet(scene,rows){
 const r=resolveText(rows,scene?.sceneId);
 if(!r||!Array.isArray(scene.points)||scene.points.length!==r.clues.length)return null;
 const ids=new Set(r.clues.map(c=>c.id));
 if(new Set(scene.points.map(p=>p.id)).size!==ids.size||!scene.points.every(p=>ids.has(p.id)))return null;
 const a=scene.question,b=r.question;
 if(!a||a.prompt!==b.prompt||a.correct!==b.correct||JSON.stringify(a.options)!==JSON.stringify(b.options))return null;
 return r;
}
function appendQuestion(el,target,heading,prompt,labels,correct,explanation,onCorrect){
 target.append(el('h5','',heading),el('p','',prompt));
 const choices=el('div','ijin-scene-controls'),feedback=el('p','ijin-scene-feedback','考えを選んでみよう。');
 choices.setAttribute('role','group');choices.setAttribute('aria-label',heading);feedback.setAttribute('role','status');
 const bs=[];
 labels.forEach((label,i)=>{const b=el('button','',label);b.type='button';b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{
  bs.forEach((x,j)=>x.setAttribute('aria-pressed',String(i===j)));
  if(i===correct){feedback.textContent='正解！ '+explanation;onCorrect();}else{feedback.textContent='もう一度、手がかりや説明を見直して考えよう。';}
 });bs.push(b);choices.append(b);});
 target.append(choices,feedback);
}
function appendSourceStages(el,section,id,r,mode){
 const boundary=el('section','ijin-scene-quiz ijin-'+mode+'-boundary'),transfer=el('section','ijin-scene-panel ijin-'+mode+'-transfer');
 boundary.hidden=true;transfer.hidden=true;
 boundary.append(el('p','ijin-scene-note','文章や再構成画から分かることには限界があります。次の文は資料から確かめられるかな？'));
 appendQuestion(el,boundary,'資料の限界クイズ',r.limit.statement,['この手がかりから確かめられる','この手がかりだけでは確かめられない'],r.limit.supported?0:1,r.limit.why,()=>{transfer.hidden=false;});
 transfer.append(el('h5','','自分の生活につなげよう'),el('p','',r.transfer),el('p','ijin-scene-note','考えを下の探究メモや紙の観察ワークに書いてみよう。回答はこの画面だけの一時的なもので、読了や学習記録を自動変更しません。'));
 const link=el('a','ijin-worksheet-link','この場面の観察ワークを印刷する');link.href='scene-worksheets.html?scene='+encodeURIComponent(id);link.target='_blank';link.rel='noopener noreferrer';transfer.append(link);
 section.append(boundary,transfer);
 return {unlock(){boundary.hidden=false;}};
}

function create(registry,id,options={}){
 const s=resolve(registry,id,options.preview===true);if(!s)return null;
 const worksheet=matchedWorksheet(s,options.worksheets||root.IJIN_SCENE_WORKSHEETS);
 const doc=options.document||root.document;if(!doc)return null;
 const el=(tag,cls,text)=>{const x=doc.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x;};
 const section=el('section','ijin-scene');section.dataset.sceneId=id;section.setAttribute('aria-label',s.title);
 const url=a=>options.preview===true&&typeof options.assetUrl==='function'?options.assetUrl(a.path):a.path;
 function image(a,alt){const figure=el('figure','ijin-scene-figure'),img=el('img','ijin-scene-image');img.alt=alt;img.width=a.width;img.height=a.height;img.loading='lazy';img.decoding='async';img.addEventListener('error',()=>{img.hidden=true;figure.append(el('p','ijin-scene-note','画像を読み込めませんでした。説明文で学習できます。'));},{once:true});img.src=url(a);figure.append(img);return figure;}
 section.append(el('h4','',s.title));if(s.status!=='approved')section.append(el('p','ijin-scene-note','開発レビュー用・試作／未承認'));
 const viewport=el('div','ijin-scene-view'),stage=el('div','ijin-scene-stage'),mainFigure=image(s.main,s.alt),mainImg=mainFigure.querySelector('img');viewport.setAttribute('role','region');viewport.setAttribute('aria-label','場面イラストの表示範囲');
 const overlay=el('div','ijin-scene-hotspots');overlay.hidden=true;overlay.setAttribute('role','group');overlay.setAttribute('aria-label','絵の中の観察ポイント');
 const frame=el('div','ijin-scene-bounds');frame.hidden=true;frame.setAttribute('aria-hidden','true');overlay.append(frame);stage.append(mainFigure,overlay);
 viewport.append(stage);
 const viewToggle=el('button','ijin-scene-view-toggle','絵を拡大して探す');viewToggle.type='button';viewToggle.setAttribute('aria-pressed','false');viewToggle.hidden=true;
 const viewHint=el('p','ijin-scene-note ijin-scene-view-hint','下のカードでも同じ手がかりを調べられます。');
 section.append(viewport,viewToggle,viewHint,el('p','ijin-scene-note',s.caption),el('h5','','絵の中のくふうを見つけよう'),el('p','ijin-scene-note','絵の番号または下のカードを押すと、詳しい部分を観察できます。'));
 if(worksheet)section.append(el('p','',worksheet.goal));
 const controls=el('div','ijin-scene-controls'),panel=el('div','ijin-scene-panel'),progress=el('p','ijin-scene-note');controls.setAttribute('role','group');controls.setAttribute('aria-label','くわしく見る場所');progress.setAttribute('role','status');
 const buttons=[],pins=[],positions=s.points.map(p=>pointBounds(s,p)),seen=new Set();let selected=-1,zoomed=false;
 const minWidth=hotspotMinWidth(positions,s.main.width/s.main.height),canZoom=minWidth!==null&&minWidth<=1800;
 const bar=el('progress','ijin-image-progress');bar.max=s.points.length;bar.value=0;bar.setAttribute('aria-label','開いた観察ポイントの数');
 const quiz=el('section','ijin-scene-quiz ijin-image-quiz');quiz.hidden=true;
 function paint(){const n=observationProgress(s.points.length,seen);bar.value=n;quiz.hidden=n!==s.points.length;progress.textContent=n+' / '+s.points.length+' か所を開いた'+(n===s.points.length?'よ！ 理解クイズに挑戦しよう。':'よ。');buttons.forEach((b,j)=>{b.setAttribute('aria-pressed',String(j===selected));b.textContent=(j+1)+'　'+s.points[j].short+(seen.has(j)?'（観察済み）':'');});pins.forEach((b,j)=>{if(!b)return;b.setAttribute('aria-pressed',String(j===selected));b.dataset.discovered=String(seen.has(j));b.setAttribute('aria-label',(j+1)+' '+s.points[j].short+(seen.has(j)?'（観察済み）':''));});}
 function show(i,mark=true){
  if(!Number.isInteger(i)||i<0||i>=s.points.length)return;selected=i;if(mark)seen.add(i);const p=s.points[i],pos=positions[i];
  frame.hidden=!pos;if(pos)for(const key of ['left','top','width','height'])frame.style[key]=pos[key]+'%';
  const crop=image(p.asset,p.title+'の切り出し'),img=crop.querySelector('img');crop.classList.add('ijin-scene-crop');let expanded=false;
  const zoom=el('button','ijin-scene-zoom','画像を拡大する');zoom.type='button';zoom.setAttribute('aria-pressed','false');
  zoom.addEventListener('click',()=>{expanded=!expanded;crop.classList.toggle('is-expanded',expanded);zoom.textContent=expanded?'通常表示に戻す':'画像を拡大する';zoom.setAttribute('aria-pressed',String(expanded));if(!expanded){crop.scrollLeft=0;crop.scrollTop=0;}});
  function unavailable(){expanded=false;zoom.disabled=true;zoom.setAttribute('aria-pressed','false');crop.classList.remove('is-expanded');zoom.textContent='画像は準備中';}
  img.addEventListener('error',unavailable,{once:true});if(img.complete&&!img.naturalWidth)unavailable();
  panel.replaceChildren(el('h5','',(i+1)+'　'+p.title),crop,zoom,el('p','',p.description),el('p','ijin-scene-note','原画の一部（'+p.asset.width+'×'+p.asset.height+'px）です。拡大しても原画以上の解像度にはなりません。'));
  const clue=worksheet?.clues.find(c=>c.id===p.id);if(clue){const hint=el('details','ijin-text-hint');hint.append(el('summary','','考え方のヒントを見る'),el('p','',clue.answer));panel.append(el('p','ijin-text-question',clue.ask),hint);}paint();
 }
 s.points.forEach((p,i)=>{
  const b=el('button','ijin-scene-point',(i+1)+'　'+p.short);b.type='button';b.addEventListener('click',()=>show(i));buttons.push(b);controls.append(b);
  const pos=positions[i];if(!pos){pins.push(null);return;}const pin=el('button','ijin-scene-hotspot',String(i+1));pin.type='button';pin.setAttribute('aria-label',(i+1)+' '+p.short);pin.style.left=pos.cx+'%';pin.style.top=pos.cy+'%';pin.addEventListener('click',()=>{show(i);const h=panel.querySelector('h5');h.setAttribute('tabindex','-1');h.focus({preventScroll:true});panel.scrollIntoView?.({block:'nearest',behavior:'auto'});});pins.push(pin);overlay.append(pin);
 });
 function syncView(){
  const loaded=mainImg.complete&&mainImg.naturalWidth>0&&!mainImg.hidden;
  const enough=loaded&&minWidth!==null&&mainImg.clientWidth>=minWidth;
  overlay.hidden=!enough||!pins.some(Boolean);
  viewToggle.hidden=!loaded||!canZoom||(!zoomed&&viewport.clientWidth>=minWidth);
  viewHint.textContent=!loaded?'画像が読み込めない場合も、下のカードと説明文で学べます。':zoomed?'絵を上下左右に動かして番号を探そう。下のカードでも調べられます。':enough?'絵の番号を直接タップしてみよう。':'小さな画面では絵を拡大して番号を探すか、下のカードを選んでね。';
 }
 viewToggle.addEventListener('click',()=>{
  if(!canZoom)return;
  zoomed=!zoomed;viewport.classList.toggle('is-searching',zoomed);stage.style.minWidth=zoomed?minWidth+'px':'';
  viewToggle.textContent=zoomed?'絵全体に戻す':'絵を拡大して探す';viewToggle.setAttribute('aria-pressed',String(zoomed));
  if(zoomed){viewport.tabIndex=0;const pos=positions[selected];if(pos){viewport.scrollLeft=Math.max(0,stage.clientWidth*pos.cx/100-viewport.clientWidth/2);viewport.scrollTop=Math.max(0,stage.clientHeight*pos.cy/100-viewport.clientHeight/2);}}
  else{viewport.removeAttribute('tabindex');viewport.scrollLeft=0;viewport.scrollTop=0;}
  syncView();
 });
 mainImg.addEventListener('load',syncView);mainImg.addEventListener('error',()=>{zoomed=false;viewport.classList.remove('is-searching');stage.style.minWidth='';viewport.removeAttribute('tabindex');syncView();},{once:true});
 if(typeof root.ResizeObserver==='function'){
  const observer=new root.ResizeObserver(()=>{if(!section.isConnected){observer.disconnect();return;}syncView();});observer.observe(mainImg);observer.observe(viewport);
 }
 syncView();
 section.append(controls,bar,progress,panel);show(0,false);
 const observe=el('button','ijin-scene-observe','表示中の部分を観察したよ');observe.type='button';observe.addEventListener('click',()=>{if(selected>=0){seen.add(selected);paint();}});section.append(observe);
 let followup=null;
 appendQuestion(el,quiz,'理解クイズ',s.question.prompt,s.question.options,s.question.correct,s.question.explanation,()=>{if(followup)followup.unlock();});section.append(quiz);
 if(worksheet)followup=appendSourceStages(el,section,id,worksheet,'image');
 const details=el('details','ijin-scene-sources');details.append(el('summary','','参考資料を見る'));const list=el('ul');for(const r of s.references){const li=el('li'),a=el('a','',r.name);a.href=r.url;a.target='_blank';a.rel='noopener noreferrer';li.append(a);list.append(li);}details.append(list);section.append(details);return section;
}

/* Text exploration uses the already published worksheet's text, never draft pixels.
 * Its activity state stays in the DOM of the open detail, not learner storage. */
function resolveText(rows,id){
 if(!idPattern.test(id)||!Array.isArray(rows))return null;
 const matches=rows.filter(r=>r?.id===id);
 if(matches.length!==1)return null;
 const r=matches[0],q=r.question,l=r.limit;
 if(r.personId!==id.split('-')[0]||![r.name,r.title,r.goal,r.transfer].every(nonempty))return null;
 if(!Array.isArray(r.clues)||r.clues.length!==4)return null;
 const ids=new Set();
 for(const c of r.clues){
  if(!c||!/^[a-z][a-z0-9-]{0,31}$/.test(c.id||'')||ids.has(c.id)||![c.label,c.fact,c.ask,c.answer].every(nonempty))return null;
  ids.add(c.id);
 }
 if(!q||![q.prompt,q.explanation].every(nonempty)||!Array.isArray(q.options)||q.options.length!==3||!q.options.every(nonempty)||new Set(q.options).size!==3||!Number.isInteger(q.correct)||q.correct<0||q.correct>=3)return null;
 if(!l||![l.statement,l.why].every(nonempty)||typeof l.supported!=='boolean')return null;
 if(!Array.isArray(r.sources)||!r.sources.length||r.sources.some(s=>!s||!nonempty(s.name)||!/^https:\/\/[^/\s"'<>\\]+(?:[/?#][^\s"'<>\\]*)?$/.test(s.url||'')))return null;
 return r;
}
function createText(rows,id,options={}){
 const r=resolveText(rows,id),doc=options.document||root.document;if(!r||!doc)return null;
 const el=(tag,cls,text)=>{const n=doc.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
 const section=el('section','ijin-scene ijin-text-scene');section.dataset.textSceneId=id;section.setAttribute('aria-label',r.title+'・資料で探究');
 section.append(el('h4','',r.title+'｜手がかり探究'),el('p','ijin-scene-note','場面イラストは準備中です。観察ワークの説明文と参考資料を使って、4つの手がかりを調べよう。'),el('p','',r.goal));
 const controls=el('div','ijin-scene-controls'),progress=el('p','ijin-scene-note',''),bar=el('progress','ijin-text-progress'),panel=el('div','ijin-scene-panel');
 controls.setAttribute('role','group');controls.setAttribute('aria-label','調べる手がかり');progress.setAttribute('role','status');bar.max=r.clues.length;bar.value=0;bar.setAttribute('aria-label','開いた手がかりの数');
 panel.append(el('p','','気になる手がかりのカードを選んでね。'));
 const seen=new Set(),buttons=[];let active=-1;
 const quiz=el('section','ijin-scene-quiz ijin-text-quiz');quiz.hidden=true;
 const boundary=el('section','ijin-scene-quiz ijin-text-boundary');boundary.hidden=true;
 const transfer=el('section','ijin-scene-panel ijin-text-transfer');transfer.hidden=true;
 function paint(){
  const count=observationProgress(r.clues.length,seen);bar.value=count;
  progress.textContent=count+' / '+r.clues.length+' 個の手がかりを開いた'+(count===r.clues.length?'よ！ 理解クイズに挑戦しよう。':'よ。');
  buttons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===active));b.textContent=(i+1)+'　'+r.clues[i].label+(seen.has(i)?'（確認済み）':'');});
  quiz.hidden=count!==r.clues.length;
 }
 function reveal(i){
  const c=r.clues[i];if(!c)return;active=i;seen.add(i);
  const answer=el('details','ijin-text-hint');answer.append(el('summary','','考え方のヒントを見る'),el('p','',c.answer));
  panel.replaceChildren(el('h5','',(i+1)+'　'+c.label),el('p','',c.fact),el('p','ijin-text-question',c.ask),answer);paint();
 }
 r.clues.forEach((c,i)=>{const b=el('button','ijin-text-clue');b.type='button';b.addEventListener('click',()=>reveal(i));buttons.push(b);controls.append(b);});
 section.append(controls,bar,progress,panel);
 appendQuestion(el,quiz,'理解クイズ',r.question.prompt,r.question.options,r.question.correct,r.question.explanation,()=>{boundary.hidden=false;});
 boundary.append(el('p','ijin-scene-note','文章や再構成画から分かることには限界があります。次の文は資料から確かめられるかな？'));
 appendQuestion(el,boundary,'資料の限界クイズ',r.limit.statement,['この手がかりから確かめられる','この手がかりだけでは確かめられない'],r.limit.supported?0:1,r.limit.why,()=>{transfer.hidden=false;});
 transfer.append(el('h5','','自分の生活につなげよう'),el('p','',r.transfer),el('p','ijin-scene-note','考えを下の探究メモや紙の観察ワークに書いてみよう。ここでの回答は一時的なもので、読了・学習記録を自動変更しません。'));
 const link=el('a','ijin-worksheet-link','この場面の観察ワークを印刷する');link.href='scene-worksheets.html?scene='+encodeURIComponent(id);link.target='_blank';link.rel='noopener noreferrer';transfer.append(link);
 const sources=el('details','ijin-scene-sources'),list=el('ul');sources.append(el('summary','','参考資料を見る'));
 for(const s of r.sources){const li=el('li'),a=el('a','',s.name);a.href=s.url;a.target='_blank';a.rel='noopener noreferrer';li.append(a);list.append(li);}
 sources.append(list);section.append(quiz,boundary,transfer,sources);paint();return section;
}

const api={resolve,create,pointBounds,observationProgress,resolveText,createText,matchedWorksheet,hotspotMinWidth};if(typeof module==='object'&&module.exports)module.exports=api;else root.IJIN_SCENE_GALLERY=api;
})(typeof window==='object'?window:globalThis);
