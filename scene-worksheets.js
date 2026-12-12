(function(root){
'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const modes=['student','answer','both'],groups={all:'すべて',science:'科学と発明',history:'歴史と社会',art:'美術'};
const nonempty=s=>typeof s==='string'&&s.trim();
function validated(rows){
 const seen=new Set();
 return (Array.isArray(rows)?rows:[]).filter(r=>{
  if(!r||!/^(?:\d{3}|[A-Z]\d{2})-\d{2}$/.test(r.id)||r.personId!==r.id.split('-')[0]||seen.has(r.id)||!Object.hasOwn(groups,r.group)||r.group==='all'||![r.name,r.title,r.goal,r.transfer].every(nonempty)||!Array.isArray(r.clues)||r.clues.length!==4||new Set(r.clues.map(c=>c?.id)).size!==4||!r.clues.every(c=>c&&/^[a-z][a-z0-9-]{0,31}$/.test(c.id)&&[c.label,c.fact,c.ask,c.answer].every(nonempty)))return false;
  const q=r.question,l=r.limit;
  if(!q||![q.prompt,q.explanation].every(nonempty)||!Array.isArray(q.options)||q.options.length!==3||!q.options.every(nonempty)||new Set(q.options).size!==3||!Number.isInteger(q.correct)||q.correct<0||q.correct>=3||!l||typeof l.supported!=='boolean'||![l.statement,l.why].every(nonempty)||!Array.isArray(r.sources)||!r.sources.length||!r.sources.every(s=>s&&nonempty(s.name)&&/^https:\/\/[^/\s]+(?:\/|$)/.test(s.url)))return false;
  seen.add(r.id);return true;
 });
}
function selection(params,rows){const requested=params.get('scene'),m=params.get('mode');const id=rows.some(r=>r.id===requested)?requested:rows[0]?.id||'';return {scene:id,mode:modes.includes(m)?m:'both',mono:params.get('mono')==='1',text:params.get('text')==='1'};}
function query(s){return '?scene='+encodeURIComponent(s.scene)+'&mode='+encodeURIComponent(s.mode)+(s.mono?'&mono=1':'')+(s.text?'&text=1':'');}
function approved(r,registry,api,forceText){
 if(forceText||!api?.resolve||!api?.pointBounds)return null;
 const s=api.resolve(registry,r.id);
 if(!s||s.status!=='approved'||s.rightsStatus!=='approved'||s.points.length!==r.clues.length||s.points.some((p,i)=>p.id!==r.clues[i].id||!api.pointBounds(s,p)))return null;
 return s;
}
function flow(r){return '<div class="flow" aria-label="資料から考える手順"><span>資料を読む</span><b aria-hidden="true">→</b><span>手がかりを探す</span><b aria-hidden="true">→</b><span>根拠から考える</span></div>';}
function imageFigure(r,s,api){
 const pins=s.points.map((p,i)=>{const b=api.pointBounds(s,p);return '<span class="pin" style="left:'+b.cx.toFixed(3)+'%;top:'+b.cy.toFixed(3)+'%">'+(i+1)+'</span>';}).join('');
 return '<figure class="illustration"><div class="image-stage"><img src="'+esc(s.main.path)+'" width="'+s.main.width+'" height="'+s.main.height+'" alt="'+esc(s.alt)+'">'+pins+'</div><figcaption>'+esc(s.caption)+'</figcaption></figure>';
}
function top(r,type,n){return '<header class="sheet-head"><span>まなびたね｜偉人エピソード図鑑</span><span>'+type+' '+n+' / 2</span></header><h2>'+esc(r.name)+'｜'+esc(r.title)+'</h2><p class="goal"><b>めあて：</b>'+esc(r.goal)+'</p>';}
function lines(n){return '<div class="write-lines" aria-hidden="true">'+'<div></div>'.repeat(n)+'</div>';}
function clueCards(r,answer,hasImage){
 return '<div class="clue-grid">'+r.clues.map((c,i)=>'<section class="clue"><h3><span class="number">'+(i+1)+'</span>'+esc(c.label)+'</h3><p class="fact"><b>資料：</b>'+esc(c.fact)+'</p><p><b>問い：</b>'+esc(c.ask)+'</p>'+(answer?'<p class="solution"><b>考え方：</b>'+esc(c.answer)+'</p>':lines(1))+'</section>').join('')+'</div>';
}
function quiz(r,answer){
 const q=r.question,l=r.limit;
 return '<section class="question"><h3>資料をもとに考えよう</h3><p>'+esc(q.prompt)+'</p>'+(answer?'<p class="solution"><b>解答：</b>'+esc(q.options[q.correct])+'</p><p>'+esc(q.explanation)+'</p>':'<div class="options">'+q.options.map((x,i)=>'<div>□ '+(i+1)+'　'+esc(x)+'</div>').join('')+'</div>')+'</section><section class="question"><h3>資料と想像を区別しよう</h3><p>'+esc(l.statement)+'</p>'+(answer?'<p class="solution"><b>'+(l.supported?'資料からいえる':'この資料だけではいえない')+'：</b>'+esc(l.why)+'</p>':'<p>□ 資料からいえる　　□ この資料だけではいえない</p><div>理由：'+lines(1)+'</div>')+'</section>';
}
function sources(r){return '<ul class="sources">'+r.sources.map(s=>'<li><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.name)+'</a></li>').join('')+'</ul>';}
function render(r,mode,registry,api,forceText=false){
 if(!r||!modes.includes(mode))return '';
 if(mode==='both')return render(r,'student',registry,api,forceText)+render(r,'answer',registry,api,forceText);
 const answer=mode==='answer',s=approved(r,registry,api,forceText);
 const visual=!answer&&s?imageFigure(r,s,api):(!answer?'<p class="notice">資料版：場面画像を使用せず、4つの手がかりから考える教材です。</p>':'');
 const notice=answer?'<p class="small">解答は一例です。資料を根拠にした別の説明も認めます。生成画は史料そのものではありません。</p>':'<p class="name">日付＿＿＿＿＿＿　名前＿＿＿＿＿＿＿＿＿＿</p>';
 return '<section class="sheet '+mode+(s&&!answer?' has-illustration':'')+'" data-mode="'+mode+'" data-scene="'+esc(r.id)+'">'+top(r,answer?'解説用':'児童用',answer?2:1)+notice+(!answer?flow(r):'')+visual+clueCards(r,answer,!!s)+quiz(r,answer)+(answer?'<h3>参考資料（既存の照合記録）</h3>'+sources(r)+'<p class="small">全人物の監修・全リンクの再照合を意味しません。</p>':'<section class="transfer"><h3>自分の学びにつなげよう</h3><p>'+esc(r.transfer)+'</p>'+lines(2)+'</section>')+'<footer>教材ID：ijin-scene-'+esc(r.id)+'｜A4試作教材</footer></section>';
}
const api={validated,selection,query,approved,render};
if(typeof module==='object'&&module.exports){module.exports=api;return;}
if(!root.document)return;
const doc=root.document,q=id=>doc.getElementById(id);
const rows=validated(root.IJIN_SCENE_WORKSHEETS),registry=root.IJIN_SCENE_ASSETS,sceneApi=root.IJIN_SCENE_GALLERY;
let state=selection(new URLSearchParams(root.location.search),rows),group='all',busy=false;
function sync(){try{root.history.replaceState(root.history.state,'',query(state)+root.location.hash);}catch(_){}}
function paint(){
 const r=rows.find(x=>x.id===state.scene),s=r&&approved(r,registry,sceneApi,state.text);
 q('groups').innerHTML=Object.entries(groups).map(([id,label])=>'<button type="button" data-group="'+id+'" aria-pressed="'+(id===group)+'">'+label+'</button>').join('');
 q('topics').innerHTML=rows.filter(x=>group==='all'||x.group===group).map(x=>'<button type="button" data-scene="'+esc(x.id)+'" aria-pressed="'+(x.id===state.scene)+'"><strong>'+esc(x.name)+'</strong><small>'+esc(x.title)+'</small></button>').join('');
 q('modes').querySelectorAll('button[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===state.mode)));
 doc.body.dataset.mono=String(state.mono);q('mono').setAttribute('aria-pressed',String(state.mono));q('text').setAttribute('aria-pressed',String(state.text));
 q('sheets').innerHTML=r?render(r,state.mode,registry,sceneApi,state.text):'<p>利用できる教材はありません。</p>';
 q('status').textContent=r?r.name+'｜'+(state.mode==='both'?'児童用・解説用 2枚':state.mode==='student'?'児童用 1枚':'解説用 1枚')+'｜'+(s?'承認済みイラスト版':'資料版')+'｜'+(state.mono?'白黒':'カラー'):'準備中';
 q('print').disabled=!r||busy;
 q('sheets').querySelectorAll('img').forEach(img=>{
  const fail=()=>{if(!img.isConnected)return;state.text=true;paint();sync();q('status').textContent+='（画像読み込み不可のため資料版に切り替え）';};
  img.addEventListener('error',fail,{once:true});if(img.complete&&!img.naturalWidth)fail();
 });
}
function choose(e,key,valid,apply){const b=e.target.closest('[data-'+key+']');if(!b)return;const value=b.dataset[key];if(!valid(value))return;apply(value);paint();sync();[...q(key==='group'?'groups':key==='scene'?'topics':'modes').querySelectorAll('button')].find(x=>x.dataset[key]===value)?.focus({preventScroll:true});}
q('groups').addEventListener('click',e=>choose(e,'group',x=>Object.hasOwn(groups,x),x=>{group=x;if(group!=='all'&&!rows.some(r=>r.id===state.scene&&r.group===group))state.scene=rows.find(r=>r.group===group)?.id||state.scene;}));
q('topics').addEventListener('click',e=>choose(e,'scene',x=>rows.some(r=>r.id===x),x=>{state.scene=x;}));
q('modes').addEventListener('click',e=>choose(e,'mode',x=>modes.includes(x),x=>{state.mode=x;}));
q('mono').addEventListener('click',()=>{state.mono=!state.mono;paint();sync();});
q('text').addEventListener('click',()=>{state.text=!state.text;paint();sync();});
q('print').addEventListener('click',async()=>{if(busy||!rows.some(r=>r.id===state.scene))return;busy=true;q('print').disabled=true;try{const imgs=[...q('sheets').querySelectorAll('img')];await Promise.all(imgs.map(img=>Promise.race([img.decode().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,2000))])));if(imgs.some(img=>!img.complete||!img.naturalWidth)){state.text=true;paint();sync();}root.print();}finally{busy=false;q('print').disabled=false;}});
paint();
})(typeof window==='object'?window:globalThis);
