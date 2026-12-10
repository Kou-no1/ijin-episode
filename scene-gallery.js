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
function create(registry,id,options={}){
 const s=resolve(registry,id,options.preview===true);if(!s)return null;
 const doc=options.document||root.document;if(!doc)return null;
 const el=(tag,cls,text)=>{const x=doc.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x;};
 const section=el('section','ijin-scene');section.dataset.sceneId=id;section.setAttribute('aria-label',s.title);
 const url=a=>options.preview===true&&typeof options.assetUrl==='function'?options.assetUrl(a.path):a.path;
 function image(a,alt){const figure=el('figure','ijin-scene-figure'),img=el('img','ijin-scene-image');img.alt=alt;img.width=a.width;img.height=a.height;img.loading='lazy';img.decoding='async';img.addEventListener('error',()=>{img.hidden=true;figure.append(el('p','ijin-scene-note','画像を読み込めませんでした。説明文で学習できます。'));},{once:true});img.src=url(a);figure.append(img);return figure;}
 section.append(el('h4','',s.title));if(s.status!=='approved')section.append(el('p','ijin-scene-note','開発レビュー用・試作／未承認'));
 section.append(image(s.main,s.alt),el('p','ijin-scene-note',s.caption),el('h5','','絵の中のくふうを見つけよう'));
 const controls=el('div','ijin-scene-controls'),panel=el('div','ijin-scene-panel');controls.setAttribute('role','group');controls.setAttribute('aria-label','くわしく見る場所');
 const buttons=[];function show(i){const p=s.points[i];buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));panel.replaceChildren(el('h5','',p.title),image(p.asset,p.title+'の切り出し'),el('p','',p.description),el('p','ijin-scene-note','原画の一部（'+p.asset.width+'×'+p.asset.height+'px）を表示しています。'));}
 s.points.forEach((p,i)=>{const b=el('button','ijin-scene-point',(i+1)+'　'+p.short);b.type='button';b.addEventListener('click',()=>show(i));buttons.push(b);controls.append(b);});section.append(controls,panel);show(0);
 const quiz=el('div','ijin-scene-quiz');quiz.append(el('h5','','考えてみよう'),el('p','',s.question.prompt));const choice=el('div','ijin-scene-controls'),feedback=el('p','ijin-scene-feedback','選んでみよう。');feedback.setAttribute('role','status');const answers=[];
 s.question.options.forEach((label,i)=>{const b=el('button','',label);b.type='button';b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{answers.forEach((x,j)=>x.setAttribute('aria-pressed',String(i===j)));feedback.textContent=(i===s.question.correct?'正解！ ':'もう一度考えよう。 ')+s.question.explanation;});answers.push(b);choice.append(b);});quiz.append(choice,feedback);section.append(quiz);
 const details=el('details','ijin-scene-sources');details.append(el('summary','','参考資料を見る'));const list=el('ul');for(const r of s.references){const li=el('li'),a=el('a','',r.name);a.href=r.url;a.target='_blank';a.rel='noopener noreferrer';li.append(a);list.append(li);}details.append(list);section.append(details);return section;
}
const api={resolve,create};if(typeof module==='object'&&module.exports)module.exports=api;else root.IJIN_SCENE_GALLERY=api;
})(typeof window==='object'?window:globalThis);
