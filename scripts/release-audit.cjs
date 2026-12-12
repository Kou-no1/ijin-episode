#!/usr/bin/env node
/* Read-only repository audit; missing content is a blocker, not automatically approved. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const json=f=>JSON.parse(read(f));
const own=(obj,key)=>obj&&Object.hasOwn(obj,key);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
function loadArray(html,name){const match=html.match(new RegExp('var '+name+' = \\[[\\s\\S]*?\\n\\];'));if(!match)throw Error('Missing '+name);return vm.runInNewContext(match[0]+'\n'+name+';',Object.create(null),{timeout:2000});}
function manifest(file,key){const ctx=vm.createContext({window:{}});vm.runInContext(read(file),ctx,{timeout:2000});const v=ctx.window[key];if(!v||typeof v!=='object'||Array.isArray(v))throw Error('Malformed '+file);return JSON.parse(JSON.stringify(v));}
function safeUrl(s){try{const u=new URL(s);return u.protocol==='https:'&&!!u.hostname&&!u.username&&!u.password;}catch{return false;}}
function same(a,b){return !!a&&!!b&&['path','width','height','sha256'].every(k=>a[k]===b[k])&&(a.bytes===undefined||b.bytes===a.bytes);}
function fileExists(file){try{fs.lstatSync(path.join(root,file));return true;}catch(e){if(e.code==='ENOENT')return false;throw e;}}
function verifyFile(asset,expected,errors){
 if(!asset||asset.path!==expected||!Number.isInteger(asset.width)||asset.width<1||!Number.isInteger(asset.height)||asset.height<1||!/^[a-f0-9]{64}$/.test(asset.sha256||'')){errors.push('Invalid asset metadata: '+expected);return false;}
 try{
  const full=path.join(root,expected),stat=fs.lstatSync(full);
  if(!stat.isFile()||stat.isSymbolicLink()||fs.realpathSync(full)!==full||!stat.size||('bytes' in asset&&stat.size!==asset.bytes)||sha(fs.readFileSync(full))!==asset.sha256)throw Error('path, size or hash mismatch');
  return true;
 }catch(e){errors.push('Invalid or missing file: '+expected+' ('+e.message+')');return false;}
}
function reviewCoverage(people,episodes,evidence,errors){
 const personIds=new Set(people.map(p=>p.id)),epMap=new Map(episodes.map(e=>[e.id,e])),covered=new Set(),reviewedPeople=new Set();
 for(const [id,record] of Object.entries(evidence)){
  if(!personIds.has(id)||!Array.isArray(record?.reviewed)||!Array.isArray(record?.sources)||!record.sources.length||!record.sources.every(s=>s?.name&&safeUrl(s.url))){errors.push('Invalid source record: '+id);continue;}
  for(const eid of record.reviewed){if(epMap.get(eid)?.personId!==id||covered.has(eid)){errors.push('Invalid reviewed episode: '+eid);continue;}covered.add(eid);reviewedPeople.add(id);}
 }
 return {people:people.length,episodes:episodes.length,peopleWithReviewRecords:reviewedPeople.size,episodesWithReviewRecords:covered.size,unreviewedIds:Array.from(episodes.filter(e=>!covered.has(e.id)),e=>e.id)};
}
function assessImages(kind,entries,registry,known,errors){
 const idOf=e=>kind==='portraits'?e.personId:e.sceneId;
 const expectedIds=new Set(entries.map(idOf));
 if(expectedIds.size!==entries.length)errors.push('Duplicate fixed '+kind+' plan ID');
 const info={planned:entries.length,installed:0,approved:0,missingIds:[],pendingIds:[]};
 const renderer=require(path.join(root,kind==='portraits'?'portraits.js':'scene-gallery.js'));
 for(const entry of entries){
  const id=idOf(entry),prefix='assets/'+kind+'/'+id+'/',metaPath=prefix+'meta.json';
  if(!known.has(id)){errors.push('Unknown fixed '+kind+' plan: '+id);continue;}
  const assets=kind==='portraits'?[[entry.original,prefix+'original.png'],...['main','thumb','card'].map(v=>[entry.derivatives?.[v],prefix+'portrait-'+v+'.webp'])]:[[entry.original,prefix+'original.png'],[entry.main,prefix+'scene-main.webp'],...(entry.points||[]).map(p=>[p.asset,prefix+'crop-'+p.id+'.webp'])];
  const present=fileExists(metaPath)||assets.some(([,p])=>fileExists(p));
  if(!present){info.missingIds.push(id);if(own(registry,id))errors.push('Registry without files: '+id);continue;}
  let ok=true;
  for(const [asset,expected] of assets)if(!verifyFile(asset,expected,errors))ok=false;
  let meta;
  try{const full=path.join(root,metaPath);if(fs.realpathSync(full)!==full||!fs.lstatSync(full).isFile())throw Error('unsafe metadata');meta=json(metaPath);}catch(e){errors.push('Invalid meta: '+id);continue;}
  if(meta.personId!==entry.personId||meta.generator!=='GPT Images'||(kind==='scenes'&&(meta.sceneId!==id||meta.episodeId!==id))){errors.push('Metadata identity mismatch: '+id);ok=false;}
  const metaAssets=kind==='portraits'?[meta.original,...['main','thumb','card'].map(v=>meta.derivatives?.[v])]:[meta.original,meta.main,...(meta.points||[]).map(p=>p.asset)];
  if(metaAssets.length!==assets.length||assets.some(([asset],i)=>!same(asset,metaAssets[i]))){errors.push('Metadata changed from fixed plan: '+id);ok=false;}
  const approved=meta.status==='approved'&&meta.rightsStatus==='approved';
  const pending=meta.status==='review_pending'&&meta.rightsStatus==='pending_review';
  if(!approved&&!pending){errors.push('Unexpected image approval state: '+id);ok=false;}
  if(approved){
   const human=kind==='portraits'?!!meta.reviewer&&Array.isArray(meta.references)&&meta.references.length&&meta.references.every(x=>x.status==='appearance_reviewed'&&safeUrl(x.url)):!!meta.reviewer&&!!meta.reviewedAt&&meta.historicalConfirmed===true&&meta.rightsConfirmed===true;
   const reg=registry[id];
   const resolved=kind==='portraits'?['main','thumb','card'].every(v=>renderer.resolve(registry,id,v)):!!renderer.resolve(registry,id);
   const match=kind==='portraits'?['main','thumb','card'].every(v=>same(meta.derivatives?.[v],reg?.derivatives?.[v])):same(meta.main,reg?.main)&&Array.isArray(meta.points)&&meta.points.every((p,i)=>same(p.asset,reg?.points?.[i]?.asset));
   if(!human||!resolved||!match){errors.push('Invalid or stale approval registry: '+id);ok=false;}
  }else if(own(registry,id)){errors.push('Unapproved image in public registry: '+id);ok=false;}
  if(ok){info.installed++;if(approved)info.approved++;else info.pendingIds.push(id);}
 }
 for(const id of Object.keys(registry))if(!expectedIds.has(id))errors.push('Unplanned image registry ID: '+id);
 return info;
}
function inspectLocalLinks(files,errors){
 let checked=0;
 for(const f of files){
  const text=read(f).replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,s=>s.slice(0,s.indexOf('>')+1));
  for(const m of text.matchAll(/\b(?:href|src)\s*=\s*["']([^"']+)["']/g)){
   const raw=m[1];
   if(!raw||/^(?:[a-z][a-z0-9+.-]*:|\/\/|#)/i.test(raw))continue;
   const rel=raw.split(/[?#]/)[0];
   if(!rel||rel.includes('<'))continue;
   const resolved=path.resolve(root,path.dirname(f),rel);
   checked++;
   if(!resolved.startsWith(root+path.sep)||!fs.existsSync(resolved))errors.push('Missing local link: '+f+' -> '+raw);
  }
 }
 return checked;
}
function blockersFor(r){
 const b=[];
 if(r.content.episodesWithReviewRecords<r.content.episodes)b.push({id:'source-review',remaining:r.content.episodes-r.content.episodesWithReviewRecords,reason:'本文の出典照合記録が未登録の話'});
 if(r.portraits.approved<r.portraits.planned)b.push({id:'portrait-approval',remaining:r.portraits.planned-r.portraits.approved,reason:'先行肖像画の登録・承認が未完了'});
 if(r.scenes.approved<r.scenes.planned)b.push({id:'scene-approval',remaining:r.scenes.planned-r.scenes.approved,reason:'場面画の登録・承認が未完了'});
 if(r.audio.approved<r.audio.selected)b.push({id:'audio-approval',remaining:r.audio.selected-r.audio.approved,reason:'四国めたん音声の生成・試聴承認が未完了'});
 return b;
}
function collect(){
 const errors=[],html=read('index.html'),people=loadArray(html,'PEOPLE'),episodes=loadArray(html,'EPISODES');
 const pids=new Set(people.map(p=>p.id)),eids=new Set(episodes.map(e=>e.id));
 if(pids.size!==people.length||eids.size!==episodes.length||episodes.some(e=>!pids.has(e.personId)||!e.id.startsWith(e.personId+'-')))errors.push('Catalog identity mismatch');
 const content=reviewCoverage(people,episodes,manifest('evidence.js','IJIN_EVIDENCE'),errors);
 const portraitPlan=json('assets/portraits/production-plan.json').entries,portraitFixed=json('assets/portraits/pack-v12.json').entries;
 if(portraitPlan.length!==portraitFixed.length||portraitPlan.some(p=>!portraitFixed.some(e=>e.personId===p.personId&&e.name===p.name)))errors.push('Pilot portrait plan mismatch');
 const portraits=assessImages('portraits',portraitFixed,manifest('assets/portraits/manifest.js','IJIN_PORTRAIT_ASSETS'),pids,errors);
 const scenesFixed=fs.readdirSync(path.join(root,'assets/scenes')).filter(f=>/^scene-pack-v\d{2,}\.json$/.test(f)).sort().flatMap(f=>json('assets/scenes/'+f).entries);
 const scenes=assessImages('scenes',scenesFixed,manifest('assets/scenes/manifest.js','IJIN_SCENE_ASSETS'),eids,errors);
 const audio=JSON.parse(execFileSync(process.execPath,[path.join(root,'scripts/generate-metan.cjs'),'--report-json'],{encoding:'utf8',maxBuffer:4*1024*1024}));
 if(audio.selected!==episodes.length||audio.invalidIds.length||audio.unknownIds.length)errors.push('Audio manifest contains invalid, stale or unknown tracks');
 const pages=['index.html','teacher-hub.html','teacher-topic-guide.html','lesson-pack.html','lesson-packs.html','compare-worksheets.html','turning-worksheets.html','worksheets.html','network-worksheets.html','scene-worksheets.html','print-cards.html'];
 const localLinksChecked=inspectLocalLinks(pages,errors);
 const result={schemaVersion:1,content,portraits,scenes,audio,localLinksChecked,integrityErrors:errors};
 result.blockers=blockersFor(result);
 result.automatedCompleteness=result.blockers.length===0&&errors.length===0;
 result.manualChecks=['本文と実資料の正確性・権利の最終確認','承認後の全画像の視覚品質・実ブラウザ表示','物理印刷とスマホ・タブレット実機','音声の試聴記録と使用規約','公開担当者による判断'];
 result.releaseApproved=false;
 return result;
}
function markdown(r){
 const row=(label,n,d)=>'| '+label+' | '+n+' / '+d+' |';
 return ['# 偉人エピソード図鑑 公開準備監査','',r.automatedCompleteness?'自動集計上の充足条件を満たしています。人による公開判断は別途必要です。':'公開準備：未完了。自動テストの成功は公開承認を意味しません。','','| 項目 | 現状 |','| --- | ---: |',row('本文の出典照合記録',r.content.episodesWithReviewRecords,r.content.episodes),row('出典照合記録のある人物',r.content.peopleWithReviewRecords,r.content.people),row('先行肖像・登録',r.portraits.installed,r.portraits.planned),row('先行肖像・承認',r.portraits.approved,r.portraits.planned),row('場面画・登録',r.scenes.installed,r.scenes.planned),row('場面画・承認',r.scenes.approved,r.scenes.planned),row('音声・生成検証',r.audio.generated,r.audio.selected),row('音声・試聴承認',r.audio.approved,r.audio.selected),'','## 未完了項目',...(r.blockers.length?r.blockers.map(b=>'- '+b.reason+'：'+b.remaining+'件'):['- 自動集計上の不足なし']),'','## 整合性', '- ローカルリンク検査：'+r.localLinksChecked+'件', '- 不整合：'+r.integrityErrors.length+'件',...r.integrityErrors.map(e=>'- '+e),'','## 人による確認が必要',...r.manualChecks.map(s=>'- '+s),'','この監査は既存の照合・承認記録とファイルの整合性を集計するものです。外部資料の再照合、画像の実デコード、実際の音声試聴、実機操作、公開承認を代行しません。'].join('\n')+'\n';
}
if(require.main===module){
 try{
  const args=process.argv.slice(2);
  if(args.some(x=>!['--strict','--write-report'].includes(x)))throw Error('Usage: release-audit.cjs [--strict] [--write-report]');
  const r=collect(),md=markdown(r);
  console.log(md);
  if(args.includes('--write-report')){const dir=path.join(root,'qa-release-output');fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'release-audit.json'),JSON.stringify(r,null,2)+'\n');fs.writeFileSync(path.join(dir,'release-audit.md'),md);
   const queue=require('./source-review-queue.cjs'),html=read('index.html');
   const rows=queue.buildQueue(loadArray(html,'PEOPLE'),loadArray(html,'EPISODES'),manifest('evidence.js','IJIN_EVIDENCE'),r.content.unreviewedIds);
   if(rows.length!==r.content.unreviewedIds.length)throw Error('Review queue count mismatch');
   fs.writeFileSync(path.join(dir,'source-review-queue.csv'),queue.csv(rows));
   fs.writeFileSync(path.join(dir,'source-review-queue.json'),JSON.stringify(rows,null,2)+'\n');
   fs.writeFileSync(path.join(dir,'source-review-queue.md'),queue.summary(rows));}
  if(r.integrityErrors.length||(args.includes('--strict')&&!r.automatedCompleteness))process.exitCode=1;
 }catch(e){console.error(e.message);process.exitCode=1;}
}
module.exports={reviewCoverage,blockersFor,markdown,collect};
