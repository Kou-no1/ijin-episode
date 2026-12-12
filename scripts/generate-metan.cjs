/* Node 18+; VOICEVOX ENGINE at 127.0.0.1:50021; ffmpeg on PATH. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'index.html'),'utf8');
const ctx=vm.createContext({window:{}});
for(const name of ['PEOPLE','EPISODES'])vm.runInContext(source.match(new RegExp('var '+name+' = \\[[\\s\\S]*?\\n\\];'))[0],ctx);
vm.runInContext(source.slice(source.indexOf('function escapeHtml('),source.indexOf('function renderAvatar(')),ctx);
vm.runInContext(source.slice(source.indexOf('/* 音読用の読み。'),source.indexOf('function getJapaneseSpeechVoices(')),ctx);
const args=process.argv.slice(2),requested=args.filter(x=>!x.startsWith('--')),check=args.includes('--check')||args.includes('--check-release'),sample=args.includes('--sample'),report=args.includes('--report'),reportJson=args.includes('--report-json'),approve=args.includes('--approve'),release=args.includes('--check-release');
const allowed=new Set(['--check','--check-release','--sample','--report','--report-json','--approve']);
if(args.some(x=>x.startsWith('--')&&!allowed.has(x))||[check,report,reportJson,approve].filter(Boolean).length>1||(approve&&!requested.length)||(release&&(requested.length||sample||args.includes('--check')))||(reportJson&&(requested.length||sample)))throw Error('Usage: [--sample|episode IDs] [--check|--report|--approve ID...] or --check-release / --report-json (all episodes only)');
const selected=ctx.EPISODES.filter(e=>requested.length?requested.includes(e.id):sample?e.id==='001-01':true);
if(!selected.length||requested.some(id=>!selected.some(e=>e.id===id)))throw Error('Unknown episode ID');
const dir=path.join(root,'audio'),manifestPath=path.join(dir,'manifest.js');
if(!check&&!report&&!reportJson&&!approve)fs.mkdirSync(dir,{recursive:true});
const voice='VOICEVOX:四国めたん',style='ノーマル',preset={speedScale:1.0,pitchScale:0,intonationScale:1,volumeScale:1,outputSamplingRate:24000,outputStereo:false,codec:'libmp3lame-64k'};
const engine='http://127.0.0.1:50021';
const hashFor=(text,version)=>crypto.createHash('sha256').update(JSON.stringify({text,voice,style,preset,version})).digest('hex');
function readManifest(){if(!fs.existsSync(manifestPath))return {};const c=vm.createContext({window:{}});vm.runInContext(fs.readFileSync(manifestPath,'utf8'),c);return c.window.IJIN_VOICEVOX_AUDIO||{};}
let manifest=readManifest();
function writeManifest(){const tmp=manifestPath+'.tmp';fs.writeFileSync(tmp,'/* Generated; do not edit. */\nwindow.IJIN_VOICEVOX_AUDIO = '+JSON.stringify(manifest,null,2)+';\n');fs.renameSync(tmp,manifestPath);}
function narration(e){const p=ctx.PEOPLE.find(p=>p.id===e.personId);const chunks=ctx.buildSpeechChunks(p,[e]);if(!chunks.length||chunks.some(c=>/[\u3400-\u9fff々〆〇]/u.test(c)))throw Error('Missing reading: '+e.id);return chunks.join('\n');}
function fileDigest(file){return crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex');}
function valid(e,m,text){
 if(!m||m.voice!==voice||m.style!==style||typeof m.engineVersion!=='string'||typeof m.hash!=='string'||m.hash!==hashFor(text,m.engineVersion)||m.file!=='audio/'+e.id+'-'+m.hash.slice(0,12)+'.mp3')return false;
 const f=path.join(root,m.file);try{const stat=fs.lstatSync(f);return stat.isFile()&&!stat.isSymbolicLink()&&stat.size>1000&&stat.size===m.bytes&&m.audioSha256===fileDigest(f);}catch{return false;}
}
function reportData(){
 let ready=0,reviewed=0,bytes=0;
 const missing=[],pending=[],invalid=[];
 const known=new Set(ctx.EPISODES.map(e=>e.id));
 const unknown=Object.keys(manifest).filter(id=>!known.has(id));
 for(const e of selected){
  const m=manifest[e.id];
  if(valid(e,m,narration(e))){
   ready++;bytes+=m.bytes;
   if(m.review==='approved'&&typeof m.reviewedAt==='string'&&Number.isFinite(Date.parse(m.reviewedAt)))reviewed++;
   else {pending.push(e.id);if(m.review!=='pending')invalid.push(e.id);}
  }else{missing.push(e.id);if(Object.hasOwn(manifest,e.id))invalid.push(e.id);}
 }
 return {selected:selected.length,generated:ready,approved:reviewed,missing:missing.length,bytes,missingIds:missing,pendingIds:pending,invalidIds:invalid,unknownIds:unknown};
}
function printReport(){
 const stats=reportData();
 for(const id of stats.pendingIds)console.log('要試聴',id);
 for(const id of stats.missingIds)console.log('未生成・更新必要',id);
 console.log(JSON.stringify({selected:stats.selected,generated:stats.generated,approved:stats.approved,missing:stats.missing,bytes:stats.bytes,invalidIds:stats.invalidIds,unknownIds:stats.unknownIds},null,2));
 return stats;
}
async function request(endpoint,opts){const r=await fetch(engine+endpoint,{...opts,signal:AbortSignal.timeout(180000)});if(!r.ok)throw Error(endpoint+' HTTP '+r.status);return r;}
async function main(){
 if(reportJson){console.log(JSON.stringify(reportData(),null,2));return;}
 if(check||report){const stats=printReport();if(check&&(stats.generated!==selected.length||(release&&(stats.approved!==selected.length||stats.invalidIds.length||stats.unknownIds.length))))process.exitCode=1;return;}
 if(approve){for(const e of selected){if(!valid(e,manifest[e.id],narration(e)))throw Error('Missing/stale audio: '+e.id);}for(const e of selected){manifest[e.id].review='approved';manifest[e.id].reviewedAt=new Date().toISOString();}writeManifest();console.log('Marked as listened/reviewed by operator:',selected.map(e=>e.id).join(', '));return;}
 const speakers=await (await request('/speakers')).json();
 const speaker=speakers.find(s=>s.name==='四国めたん')?.styles.find(s=>s.name===style&&(!s.type||s.type==='talk'));
 if(!speaker)throw Error('四国めたん（ノーマル）がVOICEVOX ENGINEにありません。');
 const version=await (await request('/version')).json();
 if(spawnSync('ffmpeg',['-version'],{stdio:'ignore'}).status!==0)throw Error('ffmpeg is required');
 for(const e of selected){
   const text=narration(e),hash=hashFor(text,version),file='audio/'+e.id+'-'+hash.slice(0,12)+'.mp3';
   if(valid(e,manifest[e.id],text)&&manifest[e.id].hash===hash){console.log('skip',e.id);continue;}
   // A single episode is synthesized from ruby-derived reading. No child data is sent.
   const query=await (await request('/audio_query?'+new URLSearchParams({text,speaker:String(speaker.id)}),{method:'POST'})).json();
   const {codec,...parameters}=preset;Object.assign(query,parameters);
   const wav=Buffer.from(await (await request('/synthesis?'+new URLSearchParams({speaker:String(speaker.id)}),{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(query)})).arrayBuffer());
   const tmp=path.join(root,file+'.tmp.mp3');
   const result=spawnSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-f','wav','-i','pipe:0','-c:a','libmp3lame','-b:a','64k','-ac','1',tmp],{input:wav,maxBuffer:10*1024*1024});
   if(result.status!==0||!fs.existsSync(tmp)||fs.statSync(tmp).size<1000){if(fs.existsSync(tmp))fs.unlinkSync(tmp);throw Error('ffmpeg failed: '+e.id);}
   fs.renameSync(tmp,path.join(root,file));
   const finalPath=path.join(root,file);
   manifest[e.id]={file,hash,voice,style,engineVersion:version,speakerId:speaker.id,bytes:fs.statSync(finalPath).size,audioSha256:fileDigest(finalPath),review:'pending'};
   writeManifest();console.log('generated',e.id);
 }
 console.log('generated or skipped',selected.length,'episode(s). Audition and correct intonation before release.');
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
