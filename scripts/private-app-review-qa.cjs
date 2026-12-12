#!/usr/bin/env node
/* Chromium checks of the real app copy with synthetic private-review imagery. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright-core');
const args=process.argv.slice(2);
if(args.length!==2)throw Error('Usage: node scripts/private-app-review-qa.cjs /outside/repo/fixture /path/qa-output');
const root=path.resolve(args[0]),out=path.resolve(args[1]);
assert(out!==root&&!out.startsWith(root+path.sep),'QA output must not modify the preview fixture');
const report=JSON.parse(fs.readFileSync(path.join(root,'PRIVATE_REVIEW_BUILD.json'),'utf8'));
assert.equal(report.qaFixture,true,'Browser CI uses labeled synthetic pixels only');
assert.equal(report.originalArtworkIncluded,false);
fs.mkdirSync(out,{recursive:true});
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.webp':'image/webp'};
const checks=[],errors=[],screenshots=[],externalRequests=[];
let browser;
const server=http.createServer((req,res)=>{
 try{
  const url=new URL(req.url,'http://127.0.0.1');
  if(url.pathname==='/favicon.ico'){res.writeHead(204);res.end();return;}
  const file=path.resolve(root,'.'+decodeURIComponent(url.pathname));
  if(!file.startsWith(root+path.sep)||!fs.statSync(file).isFile())throw Error('Not a fixture');
  res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(fs.readFileSync(file));
 }catch{res.writeHead(404);res.end();}
});
function check(value,message){assert(value,message);checks.push(message);console.log('PASS '+message);}
async function layout(page,label){const d=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));check(d.scroll<=d.width+2,label+' no horizontal overflow '+d.scroll+'/'+d.width);}
async function screenshot(page,name){const file=name+'.png';await page.screenshot({path:path.join(out,file),fullPage:false,animations:'disabled'});screenshots.push(file);}
async function decoded(locator,label){
 const results=await locator.evaluateAll(async imgs=>{
  for(const img of imgs)img.loading='eager';
  return Promise.all(imgs.map(async img=>{
   try{await img.decode();return {ok:img.naturalWidth>0,width:img.naturalWidth,height:img.naturalHeight,src:img.getAttribute('src')};}
   catch{return {ok:false,src:img.getAttribute('src')};}
  }));
 });
 check(results.length>0&&results.every(x=>x.ok),label+' actual image decoding');return results;
}
async function noPersistentAccess(page,label){check(await page.evaluate(()=>__privateQa.calls.length===0),label+' never accesses native persistent storage');check(await page.evaluate(()=>__privateQa.readSentinel())==='SYNTHETIC ORIGINAL RECORD',label+' preserves original-origin record');}
async function main(){
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const base='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/google-chrome',headless:true,args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:390,height:844},locale:'ja-JP',reducedMotion:'reduce'});
 await context.route('**/*',route=>{const url=route.request().url();if(url.startsWith(base)||url.startsWith('data:')||url.startsWith('blob:'))return route.continue();externalRequests.push(url);return route.abort();});
 await context.addInitScript(()=>{
  const native=window.localStorage,methods={};for(const key of ['getItem','setItem','removeItem','clear'])methods[key]=Storage.prototype[key];
  methods.setItem.call(native,'ijin-episode-learning-v1','SYNTHETIC ORIGINAL RECORD');
  const calls=[];window.__privateQa={calls,readSentinel:()=>methods.getItem.call(native,'ijin-episode-learning-v1')};
  for(const key of Object.keys(methods))Storage.prototype[key]=function(...values){calls.push({method:key});return methods[key].apply(this,values);};
 });
 const page=await context.newPage();page.setDefaultTimeout(15000);page.on('pageerror',e=>errors.push(String(e)));
 try{
  await page.goto(base+'/START.html',{waitUntil:'load'});
  check(await page.locator('#ijin-private-review-banner').count()===1,'START has persistent unapproved banner');
  check((await page.locator('body').textContent()).includes('合成テスト画像のみ'),'synthetic fixture is conspicuously labeled');
  await noPersistentAccess(page,'START');
  await page.locator('a[href="REVIEW_NOTES.html"]').click();
  await page.locator('#review-summary').waitFor({state:'visible'});
  check(await page.locator('[data-review-key]').count()===report.visualReviewNotes.entryCount,'review notes cover every verified draft');
  const first=page.locator('[data-review-key="portrait:032"]');
  await first.locator('summary').last().click();
  await first.locator('[data-check="appearance"]').selectOption('needs_revision');
  await first.locator('textarea').fill('SYNTHETIC QA NOTE');
  await page.locator('#review-filter').selectOption('attention');
  check(await page.locator('[data-review-key]:visible').count()===1,'review filter isolates revision requests');
  for(const w of [320,390,768,1440]){await page.setViewportSize({width:w,height:900});await layout(page,'review notes '+w);const overflow=await page.locator('.review-wrap .review-note').evaluateAll(nodes=>nodes.some(n=>n.getClientRects().length&&n.scrollWidth>n.clientWidth+2));check(!overflow,'long review build ID and notes wrap at '+w);}
  await page.setViewportSize({width:390,height:844});
  const downloadPromise=page.waitForEvent('download');
  await page.locator('#review-export').click();
  const download=await downloadPromise;
  const contents=fs.readFileSync(await download.path(),'utf8'),notes=JSON.parse(contents);
  check(notes.buildId===report.visualReviewNotes.buildId&&notes.approval==='not_performed','review download is bound to exact build and cannot claim approval');
  check(notes.entries.find(e=>e.key==='portrait:032').notes==='SYNTHETIC QA NOTE','review notes download preserves manual note');
  await page.reload({waitUntil:'load'});
  check(await first.locator('[data-check="appearance"]').inputValue()==='not_reviewed','review state resets on reload');
  const uploader=page.locator('#review-import');
  await uploader.setInputFiles({name:'wrong.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({...notes,buildId:'wrong-build'}))});
  await page.waitForFunction(()=>document.querySelector('#review-message').textContent.includes('読み込めません'));
  check(await first.locator('[data-check="appearance"]').inputValue()==='not_reviewed','wrong build import leaves existing review unchanged');
  page.once('dialog',d=>d.accept());
  await uploader.setInputFiles({name:'notes.json',mimeType:'application/json',buffer:Buffer.from(contents)});
  await page.waitForFunction(()=>document.querySelector('#review-message').textContent.includes('読み込みました'));
  check(await first.locator('[data-check="appearance"]').inputValue()==='needs_revision','matching review notes can be restored');
  check(await first.locator('textarea').inputValue()==='SYNTHETIC QA NOTE','restored manual note is exact');
  await noPersistentAccess(page,'visual review notes');
  await page.goto(base+'/index.html',{waitUntil:'load'});
  check(await page.locator('#grid img.portrait-raster').count()===report.portraitCount+report.originalOnlyPortraitCount,'all draft portraits in the actual catalog');
  await decoded(page.locator('#grid img.portrait-raster'),'catalog');
  const registries=await page.evaluate(()=>({publicPortraits:Object.keys(IJIN_PORTRAIT_ASSETS).length,publicScenes:Object.keys(IJIN_SCENE_ASSETS).length,
   publicAudio:Object.keys(IJIN_VOICEVOX_AUDIO).length,pilot:Object.values(IJIN_PRIVATE_REVIEW.pilot).every(e=>e.status==='review_pending'&&e.rightsStatus==='pending_review'),
   original:Object.values(IJIN_PRIVATE_REVIEW.originals).every(e=>e.status==='review_pending'&&e.derivatives===null),
   scenes:Object.values(IJIN_PRIVATE_REVIEW.scenes).every(e=>e.status==='review_pending'&&e.rightsStatus==='pending_review')}));
  check(registries.publicPortraits===0&&registries.publicScenes===0&&registries.publicAudio===0,'all public registries remain empty');
  check(registries.pilot&&registries.original&&registries.scenes,'all draft metadata retains unapproved state');
  for(const width of [320,390,768,1440]){await page.setViewportSize({width,height:900});await page.locator('#grid [data-id="032"]').scrollIntoViewIfNeeded();await layout(page,'catalog '+width);await screenshot(page,'private-catalog-'+width);}
  await noPersistentAccess(page,'catalog');
  await page.setViewportSize({width:390,height:844});
  await page.goto(base+'/index.html?person=W07',{waitUntil:'load'});
  await page.locator('#detail').waitFor({state:'visible'});
  const original=page.locator('#detail img[src="private-originals/W07/original.png"]');
  check(await original.count()===1,'new portrait uses its unmodified original in detail');await decoded(original,'new portrait detail');
  check((await page.locator('#detail').textContent()).includes('未承認'),'unapproved portrait label shown in detail');
  const scene=page.locator('[data-scene-id="W07-02"]');
  check(await scene.locator('.ijin-scene-point').count()===4,'actual scene component has four observation choices');
  await decoded(scene.locator('img'),'scene main and crop');
  await scene.locator('.ijin-scene-point').nth(1).click();
  check((await scene.textContent()).includes('1 / 4 か所'),'scene observation interaction works');
  check(await scene.locator('.ijin-image-quiz').isHidden(),'image quiz stays locked before four discoveries');
  const enlarge=scene.locator('.ijin-scene-view-toggle');await enlarge.waitFor({state:'visible'});await enlarge.click();
  await scene.locator('.ijin-scene-hotspots').waitFor({state:'visible'});
  check(await scene.locator('.ijin-scene-hotspot').count()===4,'all real crop centers have markers on narrow screen');
  const geometry=await scene.locator('.ijin-scene-hotspot').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};}));
  check(geometry.every((a,i)=>a.w>=48&&a.h>=48&&geometry.slice(0,i).every(b=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y))>=51.5)),'enlarged touch targets do not overlap');
  await layout(page,'enlarged scene 390');await screenshot(page,'private-faraday-enlarged');
  await scene.locator('.ijin-scene-hotspot').nth(1).click();
  check(await scene.locator('progress').getAttribute('value')==='1','reopening the same numbered marker does not add a discovery');
  for(const i of [0,2,3])await scene.locator('.ijin-scene-hotspot').nth(i).click();
  check(await scene.locator('progress').getAttribute('value')==='4','four unique image discoveries counted');
  check(await scene.locator('.ijin-image-quiz').isVisible(),'four discoveries unlock image quiz');
  check(await scene.locator('.ijin-text-hint').count()===1,'matched worksheet hint is available at selected crop');
  await scene.locator('.ijin-image-quiz button').nth(0).click();
  check(await scene.locator('.ijin-image-boundary').isHidden(),'wrong image quiz answer keeps source challenge locked');
  await scene.locator('.ijin-image-quiz button').nth(1).click();
  check(await scene.locator('.ijin-image-boundary').isVisible(),'correct answer unlocks source challenge');
  await scene.locator('.ijin-image-boundary button').nth(1).click();
  check(await scene.locator('.ijin-image-transfer').isVisible(),'source challenge unlocks real-life question');
  await noPersistentAccess(page,'image inquiry after all stages');
  await enlarge.click();check(await enlarge.getAttribute('aria-pressed')==='false','return to full scene image');
  for(const w of [320,390,768,1440]){await page.setViewportSize({width:w,height:900});await layout(page,'image inquiry '+w);}
  await page.setViewportSize({width:390,height:844});
  await layout(page,'detail 390');await screenshot(page,'private-faraday-detail');
  await page.getByRole('button',{name:'☆ 気になる人物にする',exact:true}).click();
  check(await page.evaluate(()=>JSON.parse(IJIN_PRIVATE_REVIEW.memory.getItem('ijin-private-review-memory-v1')).saved.includes('W07')),'favorite changes only memory state');
  await noPersistentAccess(page,'detail after learning operation');
  await page.reload({waitUntil:'load'});
  check(await page.evaluate(()=>!(JSON.parse(IJIN_PRIVATE_REVIEW.memory.getItem('ijin-private-review-memory-v1')||'null')?.saved||[]).includes('W07')),'reload clears private learning state');
  await page.goto(base+'/index.html?compare=032,064,W07',{waitUntil:'load'});
  check(await page.locator('.ijin-recs img.portrait-raster').count()>=3,'actual comparison shows draft portraits');
  await decoded(page.locator('.ijin-recs img.portrait-raster'),'comparison');await layout(page,'comparison 390');await screenshot(page,'private-comparison');
  await noPersistentAccess(page,'comparison');
  const sceneIds=Object.keys(report.assets).filter(n=>/^assets\/scenes\/[^/]+\/meta\.json$/.test(n)).map(n=>n.split('/')[2]);
  const activityRows=require('../scene-worksheet-data.js');
  for(const id of sceneIds){
   const row=activityRows.find(r=>r.id===id);check(!!row,id+' has matching text inquiry');
   await page.goto(base+'/index.html?person='+row.personId+'&scene='+id,{waitUntil:'load'});
   const activity=page.locator('[data-scene-id="'+id+'"]');await activity.waitFor({state:'visible'});
   check(await activity.locator('.ijin-image-quiz').isHidden(),id+' quiz starts locked');
   for(let i=0;i<4;i++)await activity.locator('.ijin-scene-point').nth(i).click();
   check(await activity.locator('progress').getAttribute('value')==='4',id+' four discoveries');
   await activity.locator('.ijin-image-quiz button').nth(row.question.correct).click();
   await activity.locator('.ijin-image-boundary button').nth(row.limit.supported?0:1).click();
   check(await activity.locator('.ijin-image-transfer').isVisible(),id+' completed source reasoning and transfer');
   await noPersistentAccess(page,id+' image learning');
   await page.goto(base+'/scene-worksheets.html?scene='+id+'&mode=both',{waitUntil:'load'});
   check(await page.locator('#sheets .student img').count()===1,id+' draft illustration in actual worksheet');
   await decoded(page.locator('#sheets .student img'),id+' worksheet');
   check((await page.locator('#sheets figcaption').textContent()).includes('未承認画像の確認用'),id+' printed illustration caption is unapproved');
   await layout(page,id+' worksheet 390');await noPersistentAccess(page,id+' worksheet');
  }
  await page.locator('#mono').click();await screenshot(page,'private-scene-worksheet-mono');
  const pdf='private-scene-worksheet-mono.pdf';await page.pdf({path:path.join(out,pdf),preferCSSPageSize:true,printBackground:true});
  await page.goto(base+'/index.html?review=legacy&person=W07',{waitUntil:'load'});
  check(await page.locator('#detail img.portrait-raster').count()===0&&await page.locator('[data-scene-id="W07-02"]').count()===0,'legacy switch removes all draft assets');
  check((await page.locator('[data-private-mode]').textContent()).includes('従来表示'),'legacy switch is visibly labeled');
  await noPersistentAccess(page,'legacy mode');
  // START also advertises direct local-file use; check that CSP and relative
  // scripts do not turn that route into a blank or legacy-only page.
  const fileContext=await browser.newContext({viewport:{width:390,height:844}});
  try{
   await fileContext.route('**/*',route=>/^(?:file:|data:|blob:)/.test(route.request().url())?route.continue():route.abort());
   const localPage=await fileContext.newPage();localPage.on('pageerror',e=>errors.push(String(e)));
   await localPage.goto(pathToFileURL(path.join(root,'index.html')).href+'?person=W07',{waitUntil:'load'});
   check(await localPage.evaluate(()=>window.IJIN_PRIVATE_REVIEW?.enabled===true),'direct file opening starts private review');
   await decoded(localPage.locator('#detail img[src="private-originals/W07/original.png"]'),'direct file portrait');
  }finally{await fileContext.close();}
  check(errors.length===0,'no app runtime errors');check(externalRequests.length===0,'no external requests from private pages');
  fs.writeFileSync(path.join(out,'RESULT.json'),JSON.stringify({qaFixture:true,originalArtworkIncluded:false,checks:checks.length,passed:true,errors,externalRequests,screenshots,pdfs:[pdf]},null,2)+'\n');
 }catch(error){try{await screenshot(page,'private-failure');}catch{}throw error;}
 finally{await browser.close();server.close();}
}
main().catch(async error=>{console.error(error);fs.writeFileSync(path.join(out,'FAILURE.txt'),String(error)+'\n');try{await browser?.close();}catch{}server.close();process.exitCode=1;});
