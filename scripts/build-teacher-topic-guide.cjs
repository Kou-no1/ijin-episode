'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=p=>fs.readFileSync(path.join(root,p),'utf8');
function renderGuide(rows,episodes,evidence){
 const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const ep=new Map(episodes.map(e=>[e.id,e])),grades=new Map(),unique=new Map(),themes=new Set();
 if(ep.size!==episodes.length)throw Error('Duplicate episode ID');
 for(const r of rows){
  const key=r.gradeId+'-'+r.unitId;
  if(!/^[a-z0-9-]+$/i.test(key)||themes.has(key)||r.alignment!=='developmental-recommendation')throw Error('Invalid theme');
  themes.add(key);
  if(!grades.has(r.gradeId))grades.set(r.gradeId,{label:r.grade,topics:[]});
  const checked=[],pending=[];
  for(const m of r.members){
   for(const eid of m.episodeIds){
    const e=ep.get(eid),reviewed=m.reviewedEpisodeIds.includes(eid);
    if(!/^(?:\d{3}|[A-Z]\d{2})-\d{2}$/.test(eid)||!e||e.personId!==m.personId||!e.title||reviewed!==Boolean(evidence[m.personId]?.reviewed?.includes(eid)))throw Error('Episode/source mismatch: '+eid);
    unique.set(eid,reviewed);
    const sources=reviewed?(evidence[m.personId]?.sources||[]).filter(s=>typeof s.name==='string'&&s.name.trim()&&/^https:\/\/[^/\s"'<>\\]+(?:[/?#][^\s"'<>\\]*)?$/.test(s.url)):[];
    if(reviewed&&!sources.length)throw Error('Reviewed episode without source: '+eid);
    (reviewed?checked:pending).push({eid,name:m.name,title:e.title,sources});
   }
  }
  if(checked.length!==r.reviewedCount||pending.length!==r.pendingCount)throw Error('Topic count mismatch: '+key);
  grades.get(r.gradeId).topics.push({key,label:r.unit,checked,pending});
 }
 const story=(s,show)=>'<li class="story" data-episode="'+esc(s.eid)+'"><strong>'+esc(s.name)+'</strong><span>'+esc(s.title)+'</span><a class="story-link" href="index.html?person='+esc(s.eid.split('-')[0])+'&amp;episode='+esc(s.eid)+'" aria-label="'+esc(s.name+'：'+s.title+'を読む')+'">この話を読む →</a>'+(show?'<details class="sources"><summary>人物の参考資料（'+s.sources.length+'件）</summary><ul>'+s.sources.map(x=>'<li><a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">'+esc(x.name)+'</a></li>').join('')+'</ul><small>人物単位の資料一覧です。個々の記述の出典箇所は本文と資料で確認してください。</small></details>':'')+'</li>';
 const n=[...unique.values()].filter(Boolean).length;
 const nav=[...grades].map(([k,g])=>'<a href="#'+esc(k)+'">'+esc(g.label)+'</a>').join('');
 const sections=[...grades].map(([k,g])=>'<section class="grade" id="'+esc(k)+'"><h2>'+esc(g.label)+'</h2><div class="topics">'+g.topics.map(t=>'<article class="topic" id="'+esc(t.key)+'"><h3>'+esc(t.label)+'</h3><p class="count"><strong>資料照合記録あり '+t.checked.length+'話</strong> ／ 追加確認 '+t.pending.length+'話</p>'+(t.checked.length?'<ul class="stories" data-status="reviewed">'+t.checked.map(s=>story(s,true)).join('')+'</ul>':'<p class="empty">このテーマにはまだ資料照合記録のある話がありません。授業で使う前に別の資料と照らし合わせてください。</p>')+(t.pending.length?'<details class="pending"><summary>追加確認が必要な話を見る（'+t.pending.length+'話）</summary><ul class="stories" data-status="pending">'+t.pending.map(s=>story(s,false)).join('')+'</ul></details>':'')+'</article>').join('')+'</div><a class="top" href="#top">学年を選び直す</a></section>').join('');
 return `<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>学年・テーマ別 授業準備ガイド｜偉人エピソード図鑑</title>
<style>
:root{color-scheme:light;--ink:#24344d;--line:#c7bca8;--paper:#fffdf8;--gold:#735a2e}*{box-sizing:border-box}body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.65 "BIZ UDGothic","Noto Sans CJK JP",sans-serif}main{max-width:1100px;margin:auto;padding:20px 18px 40px}h1{font-size:clamp(25px,5vw,38px);line-height:1.3;margin:12px 0}h2{border-left:4px solid var(--gold);padding-left:12px;font-size:24px}h3{font-size:20px;margin:0 0 8px}p{margin:8px 0 14px}a{color:inherit;overflow-wrap:anywhere}a:focus-visible,summary:focus-visible{outline:3px solid #9b6b16;outline-offset:3px}nav{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 20px}nav a,.top,.back{display:inline-flex;align-items:center;min-height:48px;padding:8px 12px;border:1px solid var(--line);border-radius:8px;background:#fff;text-decoration:none;font-weight:700}nav a:hover,.top:hover,.back:hover{text-decoration:underline}.grade{scroll-margin-top:12px;margin-top:24px}.topics{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;align-items:start}.topic{min-width:0;padding:16px;background:white;border:1px solid var(--line);border-radius:12px}.count{font-size:14px}.count strong{color:#315c40}.stories{list-style:none;padding:0;margin:0}.story{padding:10px 0;border-top:1px solid #e7e0d4;overflow-wrap:anywhere}.story>strong,.story>span{display:block}.story>span{font-size:15px}.story-link{display:inline-flex;align-items:center;min-height:48px;padding:6px 10px;margin-top:6px;border:1px solid var(--line);border-radius:7px;background:#fff;font-weight:700;text-decoration:none;font-size:14px}.story-link:hover{text-decoration:underline}.sources,.pending{margin-top:6px}.sources summary,.pending summary{cursor:pointer;min-height:48px;padding:10px 4px;font-size:14px;font-weight:700}.sources ul{padding-left:22px;margin:0}.sources a{display:inline-flex;align-items:center;min-height:48px}.pending{border-top:1px solid var(--line)}.empty{background:#f5efe4;padding:12px;border-radius:6px}.top{margin-top:12px}.note,small{font-size:14px;color:#526173}.notice{border:1px solid var(--line);border-radius:10px;padding:12px 16px;background:white}.foot{border-top:1px solid var(--line);margin-top:24px;padding-top:12px;font-size:13px}@media(max-width:650px){main{padding:12px 12px 28px}.topics{grid-template-columns:1fr}.topic{padding:13px}nav a{flex:1 0 42%;justify-content:center}}@media print{body{background:white;color:black}main{padding:0}.back,nav,.top,.sources,.pending,.story-link{display:none!important}.topics{display:block}.topic{break-inside:avoid;border-radius:0;margin:10px 0}.count strong,.note,small{color:black}.grade{margin-top:16px}.notice{border-color:black}}
</style><link rel="stylesheet" href="teacher-lesson-builder.css"><script defer src="teacher-lesson-builder.js"></script></head><body><main id="top"><a class="back" href="teacher-hub.html">← 教材室へ</a> <a class="back" href="index.html">図鑑で人物を検索する</a><header><p class="note">まなびたね｜偉人エピソード図鑑</p><h1>学年・テーマ別 授業準備ガイド</h1><p>学年の目安とテーマから、授業で読みたい人物と話を探せます。</p><div class="notice"><strong>${grades.size}学年区分・${themes.size}テーマ</strong><p>掲載テーマ内の重複を除いた話：${unique.size}話（資料照合記録あり ${n}話／追加確認 ${unique.size-n}話）。図鑑全体の件数ではありません。</p><p class="note">学年は発達段階の目安で、学習指導要領・教科書の正式な単元配当ではありません。資料照合記録は全文の正式監修を意味しません。参考資料を確認し、「この話を読む」で図鑑の該当エピソードへ進めます。リンクを開いただけでは読了や学習記録の保存は行いません。追加確認が必要な話は折りたたんでいます。印刷はテーマと照合記録のある話の一覧です。</p></div></header><nav aria-label="学年を選ぶ">${nav}</nav>${sections}<footer class="foot">このガイドは図鑑の学年・人物・話・資料照合データから生成しています。記録の保存・外部への自動通信・資料の再承認は行いません。</footer></main></body></html>
`;
}
function inputs(){
 const context=vm.createContext({window:{}});
 const html=read('index.html'),learning=read('learning.js');
 for(const name of ['PEOPLE','EPISODES']){
  const m=html.match(new RegExp('var '+name+' = \\[[\\s\\S]*?\\n\\];'));
  if(!m)throw Error('Catalogue data missing: '+name);
  vm.runInContext(m[0],context,{timeout:5000});
 }
 const end=learning.indexOf('(function(){');
 if(end<0)throw Error('Course data boundary missing');
 vm.runInContext(learning.slice(0,end),context,{timeout:5000});
 vm.runInContext(read('evidence.js'),context,{timeout:5000});
 const courses=vm.runInContext('IJIN_COURSES',context),evidence=context.window.IJIN_EVIDENCE;
 const rows=require('../learning-start.js').coverage(courses,context.PEOPLE,context.EPISODES,evidence);
 return {rows,episodes:context.EPISODES,evidence};
}
function build(){const d=inputs();return renderGuide(d.rows,d.episodes,d.evidence);}
if(require.main===module){
 const target=path.join(root,'teacher-topic-guide.html'),output=build();
 if(process.argv.includes('--check')){if(read('teacher-topic-guide.html')!==output){console.error('Teacher guide is stale. Run node scripts/build-teacher-topic-guide.cjs');process.exitCode=1;}}
 else fs.writeFileSync(target,output,'utf8');
}
module.exports={build,inputs,renderGuide};
