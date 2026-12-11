(function(root){
'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const modes=['student','answer','both'];
function makeModel(data,catalog){
 const people=new Map((catalog||[]).map(p=>[p.id,p]));
 const kinds=data?.kinds||{},seen=new Set();
 const rows=(data?.rows||[]).filter(r=>{
  if(!r||typeof r.id!=='string'||!/^[a-z][a-z0-9-]{0,50}$/.test(r.id)||seen.has(r.id)||!Object.hasOwn(kinds,r.kind)||!people.has(r.from)||!people.has(r.to)||r.from===r.to||!Array.isArray(r.choices)||r.choices.length!==3||!Number.isInteger(r.correct)||r.correct<0||r.correct>2||!Array.isArray(r.sources)||!r.sources.length||!r.sources.every(s=>Array.isArray(s)&&s.length===2&&typeof s[0]==='string'&&typeof s[1]==='string'&&/^https:\/\//.test(s[1])))return false;
  seen.add(r.id);return true;
 });
 const ids=[...new Set(rows.flatMap(r=>[r.from,r.to]))];
 const degree=id=>rows.filter(r=>r.from===id||r.to===id).length;
 ids.sort((a,b)=>degree(b)-degree(a)||a.localeCompare(b));
 return {people,kinds,rows,ids};
}
function focusModel(model,id){
 if(!model.ids.includes(id))return null;
 const center=model.people.get(id);
 const links=model.rows.filter(r=>r.from===id||r.to===id).map(r=>({r,other:model.people.get(r.from===id?r.to:r.from),k:model.kinds[r.kind],from:model.people.get(r.from),to:model.people.get(r.to),lane:r.kind==='theme'?'theme':!model.kinds[r.kind].direction?'shared':r.from===id?'out':'in'}));
 return {center,links};
}
function selected(params,model){
 const id=params.get('person'),mode=params.get('mode');
 return {person:model.ids.includes(id)?id:model.ids[0]||'',mode:modes.includes(mode)?mode:'both',mono:params.get('mono')==='1'};
}
function query(s){return '?person='+encodeURIComponent(s.person)+'&mode='+encodeURIComponent(s.mode)+(s.mono?'&mono=1':'');}
function identity(p,api,registry){
 const a=api?.resolve(registry,p.id,'card');
 const pic=a?'<figure><img src="'+esc(a.path)+'" width="'+a.width+'" height="'+a.height+'" alt="'+esc(p.name+'の'+api.label(a.likeness))+'"><figcaption>'+esc(api.label(a.likeness))+'</figcaption></figure>':'';
 return '<div class="identity">'+pic+'<div><strong>'+esc(p.name)+'</strong><small>'+esc(p.reading||'')+'</small><small>'+esc(p.field||'')+'</small></div></div>';
}
function relationLine(link,centerId,answer){
 const {r,k,from,to}=link;
 const arrow=r.kind==='theme'?'┄':k.direction?'→':'↔';
 const a=(p)=>'<span class="person'+(p.id===centerId?' center':'')+'">'+esc(p.name)+'</span>';
 return '<div class="pair" data-kind="'+esc(r.kind)+'">'+a(from)+'<div class="connector"><b>'+arrow+'</b><span>'+(answer?esc(k.label):'関係：＿＿＿＿')+'</span></div>'+a(to)+'</div>';
}
function lines(n){return '<div class="write-lines" aria-hidden="true">'+'<div></div>'.repeat(n)+'</div>';}
function sources(links){
 const unique=new Map();
 for(const {r} of links)for(const [label,url] of r.sources)if(!unique.has(url))unique.set(url,label);
 return '<ul class="sources">'+[...unique].map(([url,label])=>'<li><a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(label)+'</a> <span>（'+esc(url.replace(/^https:\/\//,'').split('/')[0])+'）</span></li>').join('')+'</ul>';
}
function render(f,mode,api,registry){
 if(!f||!modes.includes(mode))return '';
 if(mode==='both')return render(f,'student',api,registry)+render(f,'answer',api,registry);
 const answer=mode==='answer',p=f.center;
 const cards=f.links.map((link,i)=>{
  const {r}=link;
  return '<section class="relation-card" data-edge="'+esc(r.id)+'"><h3>関係 '+(i+1)+'｜'+esc(r.title)+'</h3>'+relationLine(link,p.id,answer)+'<p class="fact"><b>資料の要約：</b>'+esc(r.story)+'</p><p class="question"><b>考えよう：</b>'+esc(r.q)+'</p>'+(answer?'<p class="solution"><b>解答例：</b>'+esc(r.choices[r.correct])+'</p><p>'+esc(r.why)+'</p><p class="small">資料確認：'+esc(r.reviewedAt||'2026-12-10')+'</p>':'<div class="options">'+r.choices.map((c,j)=>'<div><span>□ '+(j+1)+'</span><span>'+esc(c)+'</span></div>').join('')+'</div><p class="small">資料のどの言葉が根拠かな？</p>'+lines(1))+'</section>';
 }).join('');
 const top='<header><span>まなびたね｜偉人エピソード図鑑</span><span>'+ (answer?'解説用':'児童用')+'・'+(answer?'2':'1')+' / 2</span></header><h2>人物のつながりを調べよう</h2>'+(!answer?'<p class="name">日付＿＿＿＿＿＿　名前＿＿＿＿＿＿＿＿＿＿</p>':'')+'<div class="focus">'+identity(p,api,registry)+'<div><b>中心の人物</b><p>'+f.links.length+'件の関係を読み、資料を根拠に説明しよう。</p></div></div>';
 const legend='<div class="legend"><span><b>→</b> 学び・知識・研究成果・後援の向き</span><span><b>↔</b> 家族・共同研究</span><span><b>┄</b> 学習上の比較（交流を示さない）</span></div>';
 const hint='<p class="small">関係の種類：師弟関係／本を通じた影響／共同研究／家族と文化／学習上の比較／研究成果の継承／文化・活動の後援。矢印があっても、直接会ったとは限りません。</p>';
 return '<section class="sheet '+mode+'" data-mode="'+mode+'" data-person="'+esc(p.id)+'">'+top+legend+(answer?'':hint)+cards+(answer?'<h3>参考資料（既存の照合記録）</h3>'+sources(f.links)+'<p class="small">資料の確認日は関係ごとに異なります。全人物の本文の監修や、全リンクの一斉再照合を意味しません。根拠が合う別の説明も認めます。</p>':'<section class="reflection"><h3>自分の学びにつなげよう</h3><p>'+esc(f.links[0].r.transfer)+'</p>'+lines(2)+'</section>')+'<footer>教材ID：ijin-network-'+esc(p.id)+'｜A4試作教材・既存資料の要約</footer></section>';
}
const api={makeModel,focusModel,selected,query,render,relationLine,sources};
if(typeof module==='object'&&module.exports){module.exports=api;return;}
if(!root.document)return;
const doc=root.document,q=id=>doc.getElementById(id);
const model=makeModel(root.IJIN_NETWORK_PRINT_DATA,root.IJIN_CARD_CATALOG);
let state=selected(new URLSearchParams(root.location.search),model);
function paint(){
 q('people').innerHTML=model.ids.map(id=>'<button type="button" data-person="'+esc(id)+'" aria-pressed="'+(id===state.person)+'">'+esc(model.people.get(id).name)+'</button>').join('');
 q('modes').querySelectorAll('button[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===state.mode)));
 q('mono').setAttribute('aria-pressed',String(state.mono));doc.body.dataset.mono=String(state.mono);
 const f=focusModel(model,state.person);q('sheets').innerHTML=f?render(f,state.mode,root.IJIN_PORTRAITS,root.IJIN_PORTRAIT_ASSETS):'<p>利用できる教材がありません。</p>';
 q('status').textContent=f?f.center.name+'｜'+(state.mode==='both'?'児童用と解説用・2枚':state.mode==='student'?'児童用・1枚':'解説用・1枚')+'｜'+(state.mono?'白黒':'カラー')+'｜全'+model.ids.length+'人':'教材準備中';
 q('print').disabled=!f;
 q('sheets').querySelectorAll('img').forEach(img=>{const fail=()=>{const fig=img.closest('figure');if(fig)fig.hidden=true;};img.addEventListener('error',fail,{once:true});if(img.complete&&!img.naturalWidth)fail();});
}
function sync(){try{root.history.replaceState(root.history.state,'',query(state)+root.location.hash);}catch(_){}}
q('people').addEventListener('click',e=>{const b=e.target.closest('[data-person]');if(!b||!model.ids.includes(b.dataset.person))return;state.person=b.dataset.person;paint();sync();[...q('people').querySelectorAll('button')].find(x=>x.dataset.person===state.person)?.focus({preventScroll:true});});
q('modes').addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(!b||!modes.includes(b.dataset.mode))return;state.mode=b.dataset.mode;paint();sync();});
q('mono').addEventListener('click',()=>{state.mono=!state.mono;paint();sync();});
q('print').addEventListener('click',async()=>{if(!focusModel(model,state.person))return;const b=q('print');b.disabled=true;try{await Promise.all([...q('sheets').querySelectorAll('img')].map(img=>Promise.race([img.decode().catch(()=>{}),new Promise(resolve=>setTimeout(resolve,2000))])));root.print();}finally{b.disabled=false;}});
paint();
})(typeof window==='object'?window:globalThis);
