/* Node 18+; VOICEVOX ENGINE at 127.0.0.1:50021; ffmpeg on PATH. */
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'index.html'),'utf8');
const ctx=vm.createContext({window:{}});
for(const name of ['PEOPLE','EPISODES'])vm.runInContext(source.match(new RegExp('var '+name+' = \\[[\\s\\S]*?\\n\\];'))[0],ctx);
vm.runInContext(source.slice(source.indexOf('function escapeHtml('),source.indexOf('function renderAvatar(')),ctx);
vm.runInContext(source.slice(source.indexOf('/* 音読用の読み。'),source.indexOf('function getJapaneseSpeechVoices(')),ctx);
const args=process.argv.slice(2),requested=args.filter(x=>!x.startsWith('--')),check=args.includes('--check'),sample=args.includes('--sample');
const selected=ctx.EPISODES.filter(e=>requested.length?requested.includes(e.id):sample?e.id==='001-01':true);
if(!selected.length||requested.some(id=>!selected.some(e=>e.id===id)))throw Error('Unknown episode ID');
const dir=path.join(root,'audio'),manifestPath=path.join(dir,'manifest.js');
fs.mkdirSync(dir,{recursive:true});
const voice='VOICEVOX:四国めたん',style='ノーマル',preset={speedScale:1.0,pitchScale:0,intonationScale:1,volumeScale:1,outputSamplingRate:24000,outputStereo:false,codec:'libmp3lame-64k'};
const engine='http://127.0.0.1:50021';
const hashFor=(text,version)=>crypto.createHash('sha256').update(JSON.stringify({text,voice,style,preset,version})).digest('hex');
function readManifest(){if(!fs.existsSync(manifestPath))return {};const c=vm.createContext({window:{}});vm.runInContext(fs.readFileSync(manifestPath,'utf8'),c);return c.window.IJIN_VOICEVOX_AUDIO||{};}
let manifest=readManifest();
function writeManifest(){const tmp=manifestPath+'.tmp';fs.writeFileSync(tmp,'/* Generated; do not edit. */\nwindow.IJIN_VOICEVOX_AUDIO = '+JSON.stringify(manifest,null,2)+';\n');fs.renameSync(tmp,manifestPath);}
function narration(e){const p=ctx.PEOPLE.find(p=>p.id===e.personId);const chunks=ctx.buildSpeechChunks(p,[e]);if(!chunks.length||chunks.some(c=>/[\u3400-\u9fff々〆〇]/u.test(c)))throw Error('Missing reading: '+e.id);return chunks.join('\n');}
function valid(e,m,text){return m&&m.voice===voice&&m.style===style&&m.hash===hashFor(text,m.engineVersion)&&m.file==='audio/'+e.id+'-'+m.hash.slice(0,12)+'.mp3'&&fs.existsSync(path.join(root,m.file))&&fs.statSync(path.join(root,m.file)).size>1000;}
async function request(endpoint,opts){const r=await fetch(engine+endpoint,{...opts,signal:AbortSignal.timeout(180000)});if(!r.ok)throw Error(endpoint+' HTTP '+r.status);return r;}
async function main(){
 if(check){let missing=0;for(const e of selected){if(!valid(e,manifest[e.id],narration(e))){console.error('missing/stale',e.id);missing++;}}console.log('ready',selected.length-missing,'/',selected.length);if(missing)process.exitCode=1;return;}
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
   manifest[e.id]={file,hash,voice,style,engineVersion:version,speakerId:speaker.id,review:'pending'};
   writeManifest();console.log('generated',e.id);
 }
 console.log('generated or skipped',selected.length,'episode(s). Audition and correct intonation before release.');
}
main().catch(e=>{console.error(e.message);process.exitCode=1;});
