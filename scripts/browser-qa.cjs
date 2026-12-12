/* Real Chromium integration tests; local HTTP only, synthetic learning records. */
'use strict';
const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const http=require('node:http');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),out=path.join(root,'qa-browser-output');
fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.mp3':'audio/mpeg'};
const server=http.createServer((req,res)=>{
 try{
  const url=new URL(req.url,'http://localhost'),rel=decodeURIComponent(url.pathname).replace(/^\/+/,'')||'index.html',file=path.resolve(root,rel);
  if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile()){res.writeHead(404);res.end();return;}
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});
  fs.createReadStream(file).pipe(res);
 }catch{res.writeHead(404);res.end();}
});
const KEY='ijin-episode-learning-v1';
let checks=0;
function check(value,message){assert(value,message);checks++;console.log('PASS '+message);}
async function noOverflow(page,label){
 const dims=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
 check(dims.scroll<=dims.width+2,label+' horizontal layout '+dims.scroll+'/'+dims.width);
}
async function shot(page,name){
 await page.screenshot({path:path.join(out,name+'.png'),fullPage:false,animations:'disabled'});
}
async function pdf(page,name,expected){
 const file=path.join(out,name+'.pdf');
 await page.pdf({path:file,preferCSSPageSize:true,printBackground:true});
 const info=execFileSync('pdfinfo',[file],{encoding:'utf8'});
 const n=Number(info.match(/^Pages:\s+(\d+)/m)?.[1]);
 check(Number.isFinite(n)&&n===expected,name+' PDF page count '+n+' / '+expected);
 check(/Page size:\s+59[45](?:\.\d+)?\s+x\s+84[12](?:\.\d+)?\s+pts/m.test(info),name+' A4 page dimensions');
 return file;
}
async function backupChecks(browser,base,errors){
 const ctx=await browser.newContext({viewport:{width:390,height:844},locale:'ja-JP',reducedMotion:'reduce'});
 await ctx.route('**/*',route=>route.request().url().startsWith(base)||route.request().url().startsWith('data:')?route.continue():route.abort());
 const seed={grade:'g34',unit:'map',last:'032',read:['032-01'],saved:['032'],compare:['032','064'],notes:{'032':['今のメモ','','']},missions:{},comparisonNotes:{}};
 await ctx.addInitScript(({KEY,seed})=>{if(!sessionStorage.getItem('restore-qa-seeded')){sessionStorage.setItem('restore-qa-seeded','1');localStorage.setItem(KEY,JSON.stringify(seed));}},{KEY,seed});
 const page=await ctx.newPage();page.setDefaultTimeout(12000);page.on('pageerror',e=>errors.push(String(e)));
 await page.goto(base+'/index.html',{waitUntil:'load'});
 const before=await page.evaluate(key=>localStorage.getItem(key),KEY);
 const adults=page.locator('.ijin-adults');await adults.locator('summary').first().click();
 const status=page.locator('.ijin-backup-status');
 const upload=async(data,message)=>{
  await page.locator('#ijin-backup-file').setInputFiles({name:'synthetic-learning.json',mimeType:'application/json',buffer:Buffer.from(typeof data==='string'?data:JSON.stringify(data))});
  await status.filter({hasText:message}).waitFor();
 };
 await upload('{bad json','読み込めませんでした');
 check(await page.evaluate(key=>localStorage.getItem(key),KEY)===before,'malformed import leaves exact stored bytes unchanged');
 await upload({version:99},'読み込めませんでした');
 check(await page.evaluate(key=>localStorage.getItem(key),KEY)===before,'future version leaves exact stored bytes unchanged');
 const oldExport={version:1,...seed,read:['064-03'],saved:['064'],compare:[],notes:{'032':['別のメモ','',''],'064':['資料を比べた','','']}};
 await upload(oldExport,'まだ記録は変わっていません');
 check(await page.evaluate(key=>localStorage.getItem(key),KEY)===before,'legacy JSON preview never writes');
 check((await page.locator('.ijin-backup').textContent()).includes('競合'),'different existing notes are reported as conflicts');
 for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:900});await noOverflow(page,'restore preview '+width+'px');}
 await page.setViewportSize({width:390,height:844});await page.locator('#ijin-backup-title').scrollIntoViewIfNeeded();await shot(page,'restore-preview-390');
 await page.locator('[data-action="backup-cancel"]').click();
 check(await page.evaluate(key=>localStorage.getItem(key),KEY)===before,'cancel import preserves exact stored bytes');
 await upload(oldExport,'まだ記録は変わっていません');
 await page.locator('[data-action="backup-apply"]').click();
 await status.filter({hasText:'取り込みました'}).waitFor();
 const merged=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),KEY);
 check(merged.read.includes('032-01')&&merged.read.includes('064-03'),'merge retains current and imported reading records');
 check(merged.notes['032'][0]==='今のメモ'&&merged.notes['064'][0]==='資料を比べた','merge preserves conflicting current note and adds new note');
 const mergedBytes=await page.evaluate(key=>localStorage.getItem(key),KEY);
 await upload(oldExport,'まだ記録は変わっていません');await page.locator('[data-backup-mode="replace"]').click();
 page.once('dialog',d=>d.dismiss());await page.locator('[data-action="backup-apply"]').click();
 check(await page.evaluate(key=>localStorage.getItem(key),KEY)===mergedBytes,'cancel replacement protects existing records');
 const hostileText='<img src=x onerror="window.__injected=1">';
 const next={app:'ijin-episode',schemaVersion:1,version:1,...seed,read:['050-01'],saved:['050'],notes:{'050':[hostileText,'','']}};
 await upload(next,'まだ記録は変わっていません');
 check(await page.locator('.ijin-backup img[src="x"]').count()===0,'imported HTML is displayed as text in preview');
 check(await page.evaluate(()=>typeof window.__injected==='undefined'),'imported HTML cannot execute');
 await page.evaluate(key=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===key)throw new DOMException('synthetic quota','QuotaExceededError');return original.call(this,k,v);};window.__restoreStorage=()=>{Storage.prototype.setItem=original;};},KEY);
 await page.locator('[data-action="backup-apply"]').click();await status.filter({hasText:'保存できませんでした'}).waitFor();
 check(await page.evaluate(key=>localStorage.getItem(key),KEY)===mergedBytes,'quota failure leaves previous saved bytes intact');
 check((await page.locator('.ijin-backup-table').textContent()).includes('人物メモ'),'quota failure keeps preview available');
 await page.evaluate(()=>window.__restoreStorage());
 await page.locator('[data-action="backup-apply"]').click();await status.filter({hasText:'取り込みました'}).waitFor();
 const committed=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),KEY);
 check(committed.read.includes('050-01')&&committed.read.includes('064-03')&&committed.notes['032'][0]==='今のメモ','retry commits the complete merge after storage recovery');
 await upload({...next,read:['001-01'],saved:['001'],notes:{'001':['新しい取り込み','','']}},'まだ記録は変わっていません');
 const external={...committed,saved:[...new Set([...committed.saved,'053'])]};
 await page.evaluate(({KEY,external})=>localStorage.setItem(KEY,JSON.stringify(external)),{KEY,external});
 const externalBytes=await page.evaluate(key=>localStorage.getItem(key),KEY);
 await page.locator('[data-action="backup-apply"]').click();await status.filter({hasText:'別の画面で記録が変わったため'}).waitFor();
 check(await page.evaluate(key=>localStorage.getItem(key),KEY)===externalBytes,'external writer update is preserved instead of overwritten by stale preview');
 await page.reload({waitUntil:'load'});
 check(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).notes['050'][0],KEY)===hostileText,'saved imported notes survive actual page reload');
 check(await page.locator('.ijin-learning [data-open="032"]').count()>=1,'restored last person remains available');
 await ctx.close();
}
async function main(){
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
 const errors=[];
 try{
  const ctx=await browser.newContext({viewport:{width:390,height:844},locale:'ja-JP',reducedMotion:'reduce'});
  await ctx.route('**/*',route=>route.request().url().startsWith(base)||route.request().url().startsWith('data:')?route.continue():route.abort());
  await ctx.addInitScript(({KEY})=>{
   window.print=()=>{window.__qaPrintCalls=(window.__qaPrintCalls||0)+1;};
   if(!sessionStorage.getItem('ijin-qa-seeded')){
    sessionStorage.setItem('ijin-qa-seeded','1');
    localStorage.setItem(KEY,JSON.stringify({grade:'g12',unit:'invent',read:['032-01'],saved:['032'],compare:['032','064','N10'],notes:{'032':['既存メモ','','']},missions:{}}));
   }
  },{KEY});
  const page=await ctx.newPage();
  page.setDefaultTimeout(12000);
  page.on('pageerror',e=>errors.push(String(e)));
  await page.goto(base+'/index.html',{waitUntil:'load'});
  const rec=page.locator('#ijin-learning .ijin-recs');
  const action=id=>rec.locator('[data-action="'+id+'"]');
  const rootAction=id=>({click:async()=>{
   const shortcuts=page.locator('#ijin-learning .ijin-shortcuts').first();
   if(!(await shortcuts.evaluate(el=>el.open)))await shortcuts.locator('summary').click();
   await shortcuts.locator('[data-home-action="'+id+'"]').click();
  }});
  const originalLearning=await page.evaluate(key=>localStorage.getItem(key),KEY);
  check(JSON.parse(originalLearning).notes['032'][0]==='既存メモ','initial navigation keeps existing notes');
  check(!Object.hasOwn(JSON.parse(originalLearning),'comparisonNotes'),'initial load does not rewrite old record');
  check(await page.locator('.ijin-purpose-grid > button').count()===4,'four main purpose entries');
  for(const width of [320,390,768,1440]){
   await page.setViewportSize({width,height:900});
   await page.evaluate(()=>window.scrollTo(0,0));
   await noOverflow(page,'start navigation '+width+'px');
   const gradeBox=await page.locator('[data-grade="g12"]').boundingBox();
   check(gradeBox.height>=56&&gradeBox.y<600,'grade entry visible with large target '+width);
   await shot(page,'start-'+width);
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('[data-grade="g34"]').click();
  check(await page.locator('[data-start-episode="032-02"]').count()===1,'grade selects one reviewed unread story');
  await page.locator('[data-start-episode="032-02"]').click();
  await page.locator('#detail [data-episode-id="032-02"]').waitFor({state:'visible'});
  check((await page.locator('#detail').textContent()).includes('伊能忠敬'),'recommended CTA opens exact person and story');
  await page.locator('#close-detail-btn').click();
  await page.locator('.ijin-topic-picker > summary').click();
  await page.locator('[data-unit="expression"]').click();
  check(await page.locator('[data-start-person="050"]').count()===1,'topic change selects a source-checked story in the selected topic');
  await page.locator('.ijin-start-entry[data-action="explore"]').click();
  check((await rec.textContent()).includes('人物相関図'),'purpose entry reveals existing exploration tools');
  await page.locator('[data-action="home"]').click();

  const beforeStoryLibrary=await page.evaluate(key=>localStorage.getItem(key),KEY);
  await page.locator('.ijin-start-entry[data-action="investigate"]').click();
  await action('story-library').click();
  check(await rec.locator('.ijin-story-card').count()===12,'story library paginates reviewed episodes');
  check(await rec.locator('.ijin-story-card[data-story-checked="false"]').count()===0,'default shows only checked stories');
  const initialStory=await rec.locator('.ijin-story-card').first().getAttribute('data-story-id');
  await rec.locator('[data-story-page="next"]').click();
  check(await rec.locator('.ijin-story-card').first().getAttribute('data-story-id')!==initialStory,'episode pagination changes visible cards');
  await rec.locator('[data-story-review="all"]').click();
  check((await rec.locator('[data-story-results]').textContent()).startsWith('317話'),'all stories match current catalogue count');
  await rec.locator('[data-story-review="pending"]').click();
  check(await rec.locator('.ijin-story-card[data-story-checked="true"]').count()===0,'unreviewed filter never labels a story checked');
  await rec.locator('[data-story-review="reviewed"]').click();
  await rec.locator('#ijin-story-query').fill('イノウタダタカ');
  await rec.locator('[data-story-search] button[type="submit"]').click();
  check(await rec.locator('.ijin-story-card').count()===3,'kana search finds three Ino reviewed stories');
  await rec.locator('[data-story-reading="read"]').click();
  check(await rec.locator('.ijin-story-card[data-story-read="false"]').count()===0,'read filter excludes unread stories');
  await rec.locator('[data-story-reading="unread"]').click();
  check(await rec.locator('.ijin-story-card[data-story-read="true"]').count()===0,'unread filter excludes read stories');
  for(const w of [320,390,768,1440]){await page.setViewportSize({width:w,height:900});await noOverflow(page,'story library '+w+'px');}
  await page.setViewportSize({width:390,height:844});
  await rec.locator('[data-story-open="032-02"]').click();
  check(await page.locator('#detail [data-episode-id="032-02"]').isVisible(),'library opens exact episode');
  check(await page.evaluate(()=>document.activeElement.nextElementSibling?.dataset.episodeId==='032-02'),'library focuses exact episode');
  await page.locator('#close-detail-btn').click();
  check(await rec.locator('#ijin-story-query').inputValue()==='イノウタダタカ','return retains search and filters');
  check(await page.evaluate(()=>document.activeElement.dataset.storyOpen==='032-02'),'return restores episode button focus');
  await rec.locator('#ijin-story-query').fill('存在しない語ABC987');
  await rec.locator('[data-story-search] button[type="submit"]').click();
  check(await rec.locator('.ijin-story-empty').isVisible(),'empty search explains how to recover');
  await action('story-clear-search').click();
  await rec.locator('[data-story-scope="unit"]').click();
  check(await rec.locator('[data-story-results]').isVisible(),'current theme scope is available');
  check(await page.evaluate(key=>localStorage.getItem(key),KEY)===beforeStoryLibrary,'episode library navigation and filters never rewrite learner state');
  await page.locator('[data-action="home"]').click();

  await rootAction('notebook').click();
  await action('notebook-current').click();
  check(await rec.locator('.ijin-notebook-person').count()===3,'open three-person notebook from legacy record');
  for(const w of [320,390,768,1440]){
   await page.setViewportSize({width:w,height:900});
   await rec.locator('h3').scrollIntoViewIfNeeded();
   await noOverflow(page,'notebook '+w+'px');await shot(page,'notebook-'+w);
  }
  await page.setViewportSize({width:390,height:844});
  await action('notebook-print').click();
  check(await page.locator('#ijin-print-note .ijin-notebook-paper').count()===2,'print mounts two notebook sections');
  await pdf(page,'notebook-blank-three-person',2);
  await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
  check(await page.locator('#ijin-print-note').count()===0,'print cleanup');
  const field=(person,name)=>rec.locator('textarea[data-notebook-field="'+name+'"]'+(person?'[data-notebook-person="'+person+'"]':''));
  await field('032','fact').fill('測量した記録を地図にまとめた。');
  await field('032','evidence').fill('資料に書かれた測量の記録。');
  await rec.locator('[data-notebook-episode="032-01"]').click();
  await rec.locator('[data-notebook-read="032"]').click();
  await page.locator('#detail [data-episode-id="032-01"]').waitFor({state:'visible'});
  await page.locator('#close-detail-btn').click();
  check(await field('032','fact').inputValue()==='測量した記録を地図にまとめた。','draft survives episode navigation');
  check((await rec.locator('[data-notebook-episode="032-01"]').getAttribute('aria-pressed'))==='true','episode selection survives navigation');
  await field('','common').fill('記録を整理して伝えた。');
  await field('','difference').fill('調べた目的が違う。');
  await field('','transfer').fill('観察の記録を残す。');
  await action('notebook-save').click();
  check((await rec.locator('[data-notebook-status]').textContent()).includes('保存しました'),'save feedback');
  const saved=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),KEY);
  check(saved.notes['032'][0]==='既存メモ'&&saved.read.includes('032-01')&&saved.saved.includes('032'),'legacy learning records preserved');
  check(saved.comparisonNotes['032|064|N10'].entries['032'].episodeId==='032-01','persisted episode ID');
  await page.reload({waitUntil:'load'});
  await rootAction('notebook').click();
  await rec.locator('[data-notebook-open="032|064|N10"]').click();
  check(await field('','common').inputValue()==='記録を整理して伝えた。','saved notebook restored after reload');
  check(await field('032','evidence').inputValue()==='資料に書かれた測量の記録。','saved evidence restored');
  await action('notebook-print').click();
  await pdf(page,'notebook-filled-three-person',2);
  await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
  // Storage failure must preserve draft and last stored copy.
  await page.evaluate(key=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===key)throw new DOMException('synthetic quota','QuotaExceededError');return original.call(this,k,v);};window.__qaRestoreStorage=()=>{Storage.prototype.setItem=original;};},KEY);
  await field('','common').fill('未保存の変更');
  await action('notebook-save').click();
  check((await rec.locator('[data-notebook-status]').textContent()).includes('保存できませんでした'),'storage failure is explicit');
  check(await field('','common').inputValue()==='未保存の変更','draft survives failed write');
  await page.evaluate(()=>window.__qaRestoreStorage());
  await rootAction('notebook').click();
  await rec.locator('[data-notebook-open="032|064|N10"]').click();
  check(await field('','common').inputValue()==='未保存の変更','draft survives returning to list');
  await action('notebook-save').click();
  page.once('dialog',d=>d.dismiss());await action('notebook-delete').click();
  check(await field('','common').inputValue()==='未保存の変更','cancel deletion preserves notebook');
  page.once('dialog',d=>d.accept());await action('notebook-delete').click();
  check(await rec.locator('[data-notebook-open="032|064|N10"]').count()===0,'confirmed deletion removes selected group');
  const after=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),KEY);
  check(after.notes['032'][0]==='既存メモ'&&after.compare.length===3,'deletion does not affect old notes or comparison');
  await page.goto(base+'/teacher-hub.html',{waitUntil:'load'});
  await noOverflow(page,'teacher hub 390px');
  const linkRecord=await page.evaluate(key=>localStorage.getItem(key),KEY);
  await page.locator('a[href="teacher-topic-guide.html"]').click();
  check(await page.locator('.topic').count()===13,'teacher guide contains thirteen topics');
  for(const w of [320,390,768,1440]){await page.setViewportSize({width:w,height:900});await noOverflow(page,'teacher topic guide '+w+'px');}
  await page.setViewportSize({width:390,height:844});
  const planner=page.locator('#lesson-builder');
  await planner.waitFor({state:'visible'});
  check(await page.locator('.stories[data-status="pending"] .lesson-select').count()===0,'pending stories never receive planner buttons');
  const first=page.locator('#g12-invent [data-plan-select="014-01"]');
  await first.click();
  check(await page.locator('[data-plan-select="014-01"][aria-pressed="true"]').count()===2,'duplicate topic occurrences share selection');
  await page.locator('#g12-invent [data-plan-select="014-02"]').click();
  await page.locator('#g12-invent [data-plan-select="015-01"]').click();
  check(await planner.locator('[data-plan-episode]').count()===3,'teacher planner caps selection at three');
  check(await page.locator('#g12-invent [data-plan-select="N33-01"]').isDisabled(),'fourth story cannot be selected');
  await planner.locator('[data-plan-duration="15"]').click();
  check((await planner.locator('.lesson-steps h3').textContent()).includes('15分'),'selected time changes the plan');
  await page.setViewportSize({width:320,height:844});await noOverflow(page,'teacher planner selected 320px');
  await page.setViewportSize({width:390,height:844});
  await planner.locator('[data-plan-worksheet]').click();
  const work=page.locator('#lesson-worksheet');
  check(await work.isVisible(),'student worksheet preview opens');
  check(await work.locator('[data-worksheet-kind="story"]').count()===3,'three selected stories make three writing sheets');
  check(await work.locator('[data-worksheet-kind="compare"]').count()===1,'multiple stories add one synthesis sheet');
  check(await work.locator('[data-worksheet-episode="014-01"]').count()===1,'same story appears only once');
  check(await work.locator('[data-worksheet-episode="014-01"] .lesson-paper-source li').count()===2,'reference examples use actual person source titles');
  for(const w of [320,390,768,1440]){await page.setViewportSize({width:w,height:900});await noOverflow(page,'student worksheet preview '+w+'px');}
  await page.setViewportSize({width:390,height:844});await work.scrollIntoViewIfNeeded();await shot(page,'teacher-custom-worksheet-390');
  await page.evaluate(()=>{window.print=()=>{};});
  await work.locator('[data-worksheet-print]').click();
  check(await page.locator('body.lesson-worksheet-print').count()===1,'student-only print mode selected');
  await pdf(page,'teacher-custom-three-story-worksheet',4);
  await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
  check(await page.locator('body.lesson-worksheet-print').count()===0,'student print mode cleans up');
  await work.locator('[data-worksheet-close]').click();
  check(await work.isHidden(),'worksheet preview closes');
  await page.evaluate(()=>{window.print=()=>window.dispatchEvent(new Event('afterprint'));});
  await planner.locator('[data-plan-print]').click();
  check(await page.locator('body.lesson-builder-print').count()===0,'print-only mode cleans up after print');
  check(await page.evaluate(key=>localStorage.getItem(key),KEY)===linkRecord,'teacher planner does not change learning records');
  await planner.locator('[data-plan-clear]').click();
  check(await planner.locator('[data-plan-episode]').count()===0,'teacher planner clears all');
  check(await planner.locator('[data-plan-print]').isDisabled(),'empty planner cannot print');
  check(await planner.locator('[data-plan-worksheet]').isDisabled(),'empty planner cannot open a worksheet');
  await first.click();
  await planner.locator('[data-plan-worksheet]').click();
  check(await work.locator('[data-worksheet-kind="story"]').count()===1,'one story gets one page');
  check(await work.locator('[data-worksheet-kind="compare"]').count()===0,'one story needs no comparison sheet');
  await page.evaluate(()=>{window.print=()=>{};});
  await work.locator('[data-worksheet-print]').click();
  await pdf(page,'teacher-custom-single-story-worksheet',1);
  await page.evaluate(()=>window.dispatchEvent(new Event('afterprint')));
  await planner.locator('[data-plan-clear]').click();
  check(await work.isHidden(),'clearing selected stories closes worksheet');
  check(await page.evaluate(key=>localStorage.getItem(key),KEY)===linkRecord,'worksheet does not change learning records');
  await first.click();
  await page.reload({waitUntil:'load'});
  check(await page.locator('#lesson-builder [data-plan-episode]').count()===0,'teacher planner selection resets after reload');
  check(await page.locator('#lesson-worksheet').isHidden(),'worksheet is closed after reload');
  await Promise.all([page.waitForURL('**/index.html?person=032&episode=032-02',{waitUntil:'load'}),page.locator('#g34-map [data-episode="032-02"] .story-link').click()]);
  await page.locator('#detail').waitFor({state:'visible'});
  check(await page.locator('#detail').isVisible(),'direct teacher link opens person detail');
  check(await page.evaluate(()=>document.activeElement.nextElementSibling?.dataset.episodeId==='032-02'),'direct teacher link focuses the exact story');
  check(await page.evaluate(key=>localStorage.getItem(key),KEY)===linkRecord,'direct link does not change learning records');
  await page.goto(base+'/index.html?person=032&episode=002-01',{waitUntil:'load'});
  check(await page.locator('#detail').isHidden(),'mismatched link safely falls back to catalog');
  check(await page.evaluate(key=>localStorage.getItem(key),KEY)===linkRecord,'invalid link does not change records');
  await page.goto(base+'/index.html?compare=032,064,W07',{waitUntil:'load'});
  check(await page.locator('#detail').isHidden(),'public compare URL does not open private comparison');
  check(await page.evaluate(key=>localStorage.getItem(key),KEY)===linkRecord,'public compare URL does not change records');
  await page.goto(base+'/index.html?person=032&scene=032-02',{waitUntil:'load'});
  const textScene=page.locator('[data-text-scene-id="032-02"]');
  await textScene.waitFor({state:'visible'});
  check(await textScene.locator('img').count()===0,'text scene never loads unapproved art');
  check(await textScene.locator('.ijin-text-clue').count()===4,'text scene has four actual worksheet clues');
  check(await textScene.locator('.ijin-text-quiz').isHidden(),'quiz waits for all four clues');
  check(await page.evaluate(()=>document.activeElement.closest('[data-text-scene-id]')?.dataset.textSceneId==='032-02'),'scene link focuses text alternative');
  await textScene.locator('.ijin-text-clue').nth(0).click();
  await textScene.locator('.ijin-text-clue').nth(0).click();
  check(await textScene.locator('progress').getAttribute('value')==='1','reopening a clue does not count twice');
  for(let i=1;i<4;i++)await textScene.locator('.ijin-text-clue').nth(i).click();
  check(await textScene.locator('progress').getAttribute('value')==='4','four distinct clues complete discovery');
  check(await textScene.locator('.ijin-text-quiz').isVisible(),'all clues unlock understanding quiz');
  await textScene.locator('.ijin-text-quiz button').nth(1).click();
  check(await textScene.locator('.ijin-text-boundary').isHidden(),'wrong quiz answer does not unlock source reasoning');
  await textScene.locator('.ijin-text-quiz button').nth(0).click();
  check(await textScene.locator('.ijin-text-boundary').isVisible(),'correct answer opens source boundary question');
  await textScene.locator('.ijin-text-boundary button').nth(1).click();
  check(await textScene.locator('.ijin-text-transfer').isVisible(),'source boundary answer opens real-life transfer');
  for(const w of [320,390,768,1440]){await page.setViewportSize({width:w,height:900});await noOverflow(page,'text exploration '+w+'px');}
  await page.setViewportSize({width:390,height:844});
  await shot(page,'text-scene-inou');
  check(await page.evaluate(key=>localStorage.getItem(key),KEY)===linkRecord,'text scene activity does not change stored learning records');
  await page.reload({waitUntil:'load'});
  check(await page.locator('[data-text-scene-id="032-02"] .ijin-text-quiz').isHidden(),'text scene activity resets on reload');
  await page.goto(base+'/teacher-hub.html',{waitUntil:'load'});
  await Promise.all([page.waitForURL('**/lesson-pack.html?lesson=visual-literacy&mode=student',{waitUntil:'load'}),page.locator('a[href="lesson-pack.html?lesson=visual-literacy&mode=student"]').click()]);
  await page.locator('#sheets .sheet.student').waitFor({state:'visible'});
  check(await page.locator('#sheets .sheet.student').count()===1,'teacher hub opens exact student sheet');
  await page.locator('#mono').click();
  check(await page.locator('body').getAttribute('data-mono')==='true','monochrome toggle');
  await pdf(page,'lesson-visual-literacy-student',1);
  await page.goto(base+'/lesson-pack.html?lesson=records&mode=all&mono=1',{waitUntil:'load'});
  check(await page.locator('#sheets .sheet').count()===3,'product sample reuses the three-page records lesson');
  await pdf(page,'sample-records-lesson-monochrome',3);
  await page.goto(base+'/network-worksheets.html?person=W07&mode=both&mono=1',{waitUntil:'load'});
  check(await page.locator('#sheets .sheet').count()===2,'network worksheet direct link');
  check(await page.locator('body').getAttribute('data-mono')==='true','network worksheet monochrome state');
  await noOverflow(page,'network worksheet 390px');
  await pdf(page,'network-faraday-both',2);
  await page.goto(base+'/teacher-hub.html',{waitUntil:'load'});
  await Promise.all([page.waitForURL('**/scene-worksheets.html',{waitUntil:'load'}),page.locator('a[href="scene-worksheets.html"]').click()]);
  await page.locator('#topics button').first().waitFor({state:'visible'});
  check(await page.locator('#topics button').count()===11,'eleven scene worksheet topics');
  await page.locator('[data-group="art"]').click();
  check(await page.locator('#topics button').count()===3,'scene subject filter');
  const rows=require('../scene-worksheet-data.js');
  for(const r of rows){
   await page.goto(base+'/scene-worksheets.html?scene='+r.id+'&mode=both&mono=1&text=1',{waitUntil:'load'});
   check(await page.locator('#sheets .sheet').count()===2,'scene '+r.id+' both sheets');
   check(await page.locator('#sheets .student .clue').count()===4,'scene '+r.id+' four clues');
   check(await page.locator('#sheets img').count()===0,'scene '+r.id+' no unapproved picture');
   await noOverflow(page,'scene '+r.id+' 390px');
   await pdf(page,'scene-'+r.id+'-both',2);
  }
  await page.goto(base+'/scene-worksheets.html?scene=J69-02&mode=student',{waitUntil:'load'});
  for(const w of [320,768,1440]){await page.setViewportSize({width:w,height:900});await noOverflow(page,'scene worksheet '+w+'px');}
  await page.locator('#sheets .sheet').scrollIntoViewIfNeeded();await shot(page,'scene-kusaka-student');
  await page.locator('#mono').click();check(await page.locator('body').getAttribute('data-mono')==='true','scene monochrome toggle');
  await page.locator('[data-mode="answer"]').click();check(await page.locator('#sheets .answer').count()===1,'scene answer only');
  await page.reload({waitUntil:'load'});check(await page.locator('#sheets .answer').count()===1,'scene selection survives reload');
  await page.setViewportSize({width:390,height:844});
  await page.goto(base+'/index.html',{waitUntil:'load'});
  await rootAction('history').click();
  await action('journeys').click();
  check(await rec.locator('[data-journey-open]').count()===4,'four cross-era inquiry courses');
  await rec.locator('[data-journey-open="travel-record"]').click();
  check((await rec.locator('.ijin-journey-axis').textContent()).includes('84年'),'travel journey real year gap');
  check(await rec.locator('[data-history-event]').count()===3,'three sourced event cards');
  await rec.locator('[data-journey-answer="1"]').click();
  check((await rec.locator('.ijin-feedback').textContent()).includes('正解'),'journey quiz correct feedback');
  await action('journey-compare').click();
  check(await rec.locator('.ijin-hc-label').count()===3,'journey preselects three people on timeline');
  await action('hc-back').click();
  check((await rec.locator('h3').first().textContent()).includes('旅の記録を読み継ぐ'),'return to same journey');
  await action('journey-notebook').click();
  check(await rec.locator('.ijin-notebook-person').count()===3,'journey opens three-person notebook');
  const compare=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).compare,KEY);
  check(compare.join(',')==='032,064,N10','journey leaves existing comparison unchanged');
  await rootAction('history').click();await action('journeys').click();await rec.locator('[data-journey-open="culture-inheritance"]').click();
  check((await rec.textContent()).includes('年を一つに決めない記録'),'uncertain date separated from axis');
  check(!(await rec.locator('.ijin-journey-axis').textContent()).includes('室町時代'),'uncertain record not plotted');
  for(const w of [320,390,768,1440]){await page.setViewportSize({width:w,height:900});await rec.locator('h3').first().scrollIntoViewIfNeeded();await noOverflow(page,'history journey '+w+'px');}
  await shot(page,'history-journey-culture');
  // New visual route entry: direct launch, five choices, real quiz progress, no saved record mutation.
  const storageBefore=await page.evaluate(key=>localStorage.getItem(key),KEY);
  await rootAction('relation-courses').click();
  check(await rec.locator('.ijin-course-tile').count()===5,'five visual inquiry cards');
  check(await rec.locator('.ijin-course-sign').count()===5,'five decorative theme signs');
  check(await rec.locator('[data-case-state="pending"]').count()===17,'all seventeen quiz markers initially pending');
  for(const w of [320,390,768,1440]){
   await page.setViewportSize({width:w,height:900});
   await rec.locator('h3').first().scrollIntoViewIfNeeded();
   await noOverflow(page,'visual inquiry cards '+w+'px');
   const heights=await rec.locator('.ijin-course-tile').evaluateAll(nodes=>nodes.map(n=>n.getBoundingClientRect().height));
   check(heights.every(h=>h>=48),'large course touch targets '+w+'px');
   await shot(page,'relation-courses-'+w);
  }
  await page.setViewportSize({width:390,height:844});
  await rec.locator('[data-relation-course="medicine-nature"]').click();
  check(await rec.locator('.ijin-course-case').count()===4,'medical course four cases');
  await rec.locator('.ijin-course-case [data-course-edge="shiga-noguchi"]').click();
  await rec.locator('[data-link-answer="0"]').click();
  check((await rec.locator('.ijin-feedback').textContent()).includes('もう一度'),'incorrect choice does not complete case');
  await rec.locator('[data-link-answer="1"]').click();
  check((await rec.locator('.ijin-feedback').textContent()).includes('正解'),'medical comparison answer feedback');
  await action('course-detail-back').click();
  check((await rec.locator('.ijin-course-progress').textContent()).includes('1 / 4'),'course progress after correct answer');
  await action('courses-list').click();
  check(await rec.locator('[data-course-theme="medicine-nature"] [data-case-state="done"]').count()===1,'visual marker reflects actual answer');
  check(await rec.locator('[data-course-theme="electricity"] [data-case-state="done"]').count()===0,'unrelated courses remain unchanged');
  check(await page.evaluate(key=>localStorage.getItem(key),KEY)===storageBefore,'visual course actions leave existing stored learning record unchanged');
  await page.reload({waitUntil:'load'});
  await rootAction('relation-courses').click();
  check(await rec.locator('[data-case-state="done"]').count()===0,'course progress remains page-only after reload');
  // Person explorer uses real cards and actual destinations, with the existing read record.
  await page.locator('#grid .person-card[data-id="032"]').click();
  const detail=page.locator('#detail'),tiles=detail.locator('.ijin-detail-explore'),jump=id=>tiles.locator('[data-detail-jump="'+id+'"]');
  check(await tiles.count()===1,'person explorer appears once');
  for(const id of ['read','timeline','scene','source','note'])check(await jump(id).count()===1,'Ino explorer has '+id);
  for(const w of [320,390,768,1440]){
   await page.setViewportSize({width:w,height:900});await tiles.scrollIntoViewIfNeeded();await noOverflow(page,'person explorer '+w+'px');
   check((await tiles.locator('button').evaluateAll(nodes=>nodes.map(x=>x.getBoundingClientRect().height))).every(x=>x>=48),'person explorer touch targets '+w+'px');
   await shot(page,'person-explorer-'+w);
  }
  await page.setViewportSize({width:390,height:844});await jump('timeline').click();
  check(await detail.locator('.ijin-detail-timeline .ijin-detail-event').count()===3,'Ino three actual sourced timeline events');
  check(await page.evaluate(()=>document.activeElement.textContent==='発見・出来事の年表'),'timeline heading receives focus');
  await detail.locator('[data-detail-event-episode="032-01"]').first().click();
  check(await page.evaluate(()=>document.activeElement.nextElementSibling?.dataset.episodeId==='032-01'),'timeline jumps to exact episode');
  await jump('scene').click();
  check(await detail.locator('.ijin-detail-scenes a[href="scene-worksheets.html?scene=032-02"]').count()===1,'scene worksheet link targets actual topic');
  await jump('read').click();
  const toc=detail.locator('[data-detail-toc="032-02"]');
  check(await toc.getAttribute('data-read-state')==='pending','second Ino story initially unread');
  await toc.click();check(await page.evaluate(()=>document.activeElement.nextElementSibling?.dataset.episodeId==='032-02'),'contents jumps to second episode');
  const readButton=detail.locator('[data-episode-id="032-02"] + .ijin-source-status + .ijin-episode-actions button').last();
  await readButton.click();check(await toc.getAttribute('data-read-state')==='done','read state updates without rebuilding detail');
  check((await tiles.locator('[role="status"]').textContent()).includes('2 / 3'),'explorer count updates live');
  await readButton.click();check(await toc.getAttribute('data-read-state')==='pending','undo read updates contents');
  await jump('note').click();check(await detail.locator('.ijin-inquiry textarea').first().inputValue()==='既存メモ','existing note survives explorer');
  await page.locator('#close-detail-btn').click();
  await page.locator('#grid .person-card[data-id="004"]').click();
  check(await detail.locator('.ijin-detail-explore [data-detail-jump="read"]').count()===1,'ordinary person keeps reading entry');
  check(await detail.locator('.ijin-detail-explore [data-detail-jump="scene"]').count()===0,'no scene entry for unregistered person');
  await page.locator('#close-detail-btn').click();


  // Main visual catalog: existing list filters and actual material metadata.
  const g=page.locator('#grid'),controls=page.locator('.ijin-gallery-controls'),scope=id=>controls.locator('[data-gallery-scope="'+id+'"]');
  check(await g.locator('.person-card').count()===232,'visual catalog retains 232 people');
  check(await g.getAttribute('data-gallery-mode')==='portrait','portrait view is default');
  check(await g.locator('.ijin-gallery-likeness').count()===232,'all portraits have illustration labels');
  const prior=await page.evaluate(key=>localStorage.getItem(key),KEY);
  for(const w of [320,390,768,1440]){
   await page.setViewportSize({width:w,height:900});await controls.scrollIntoViewIfNeeded();await noOverflow(page,'visual catalog '+w+'px');await shot(page,'visual-catalog-'+w);
  }
  await page.setViewportSize({width:390,height:844});
  await scope('scene').click();
  check(await g.locator('.person-card').count()===11,'only 11 existing observation topics represented');
  check(await g.locator('[data-id="032"]').count()===1,'Ino present in scene filter');
  await page.locator('#search-input').fill('伊能忠敬');
  check(await g.locator('.person-card').count()===1,'scene filter combines with existing search');
  await page.locator('#region-tabs [data-region="foreign"]').click();
  check(await g.locator('.person-card').count()===0,'region, search, material filters combine');
  check(await page.locator('#random-btn').isDisabled(),'random cannot bypass empty material filter');
  await page.locator('#region-tabs [data-region="all"]').click();await page.locator('#search-input').fill('');
  await scope('saved').click();check(await g.locator('.person-card').count()===1,'saved filter uses existing record');
  await controls.locator('[data-gallery-mode="compact"]').click();check(await g.getAttribute('data-gallery-mode')==='compact','compact mode available');
  await scope('all').click();check(await g.locator('.person-card').count()===232,'all restores original catalog');
  check(await page.evaluate(key=>localStorage.getItem(key),KEY)===prior,'gallery filters and display mode never write learning data');
  await g.locator('[data-id="032"]').click();check(await controls.isHidden(),'gallery controls hidden in person detail');
  await page.locator('#close-detail-btn').click();
  check(await page.evaluate(()=>document.activeElement.dataset.id==='032'),'return focuses same visual card');
  await controls.locator('[data-gallery-mode="portrait"]').click();
  await rootAction('compare').click();
  await rec.locator('[data-compare-remove]').first().click();
  check(await page.evaluate(()=>document.activeElement.matches('.ijin-recs h3')&&document.activeElement.getClientRects().length>0),'removing a compared person restores focus to visible heading');
  await backupChecks(browser,base,errors);
  check(errors.length===0,'no uncaught page errors '+errors.join('; '));
  console.log('TOTAL CHECKS: '+checks);
  fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify({checks,errors,viewportWidths:[320,390,768,1440]},null,2));
  await ctx.close();
 }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>server.close());
