/* Raster portrait registry. Source data and old illustrations are preserved. */
(function(root){
'use strict';
const prefix='assets/portraits/';
const idPattern=/^(?:\d{3}|[A-Z]\d{2})$/;
const hashPattern=/^[a-f0-9]{64}$/;
const kinds=new Set(['historical_photo','modern_photo','portrait_after_death','uncertain_likeness']);
const expected=(id,variant)=>prefix+id+'/portrait-'+variant+'.webp';
function resolve(registry,id,variant){
 if(!idPattern.test(id)||!['main','thumb','card'].includes(variant)||!registry||!Object.hasOwn(registry,id))return null;
 const e=registry[id];if(!e||e.personId!==id||e.status!=='approved'||e.generator!=='GPT Images'||!kinds.has(e.likeness)||!['approved'].includes(e.rightsStatus))return null;
 const a=e.derivatives?.[variant];if(!a||a.path!==expected(id,variant)||!Number.isInteger(a.width)||!Number.isInteger(a.height)||a.width<1||a.height<1||!hashPattern.test(a.sha256))return null;
 if(!Array.isArray(e.references)||!e.references.length||e.references.some(s=>typeof s.name!=='string'||!/^https:\/\//.test(s.url)))return null;
 return {path:a.path,width:a.width,height:a.height,likeness:e.likeness,references:e.references};
}
function label(kind){return kind==='uncertain_likeness'?'AIによる想像図（正確な容貌は不明）':kind==='portrait_after_death'?'AIによる再構成イラスト（死後の肖像を参考）':'AIによる再構成イラスト';}
function escape(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function render(person,size,lazy,variant,registry){
 const a=resolve(registry,person.id,variant);if(!a)return null;
 const dim=Math.max(48,Math.min(360,Math.round(Number(size)||64)));
 return '<span class="portrait-shell portrait-shell--'+variant+'" style="--portrait-size:'+dim+'px" data-raster-portrait><img class="portrait-art portrait-raster" src="'+escape(a.path)+'" width="'+a.width+'" height="'+a.height+'" alt="'+(variant==='main'?escape(person.name+'の'+label(a.likeness)):'')+'"'+(lazy?' loading="lazy" decoding="async"':' decoding="async"')+'><span class="portrait-raster-fallback" hidden aria-hidden="true">'+escape(String(person.name||'?').slice(0,1))+'</span></span>';
}
function installErrorHandler(doc){
 if(!doc||!doc.addEventListener)return;
 doc.addEventListener('error',ev=>{const img=ev.target;if(!img?.classList?.contains('portrait-raster'))return;const shell=img.closest('[data-raster-portrait]');if(!shell)return;img.hidden=true;const fallback=shell.querySelector('.portrait-raster-fallback');if(fallback)fallback.hidden=false;const caption=shell.closest('figure')?.querySelector('[data-portrait-status]');if(caption)caption.textContent='肖像画を読み込めませんでした。';},true);
}
const api={resolve,label,render,installErrorHandler};
if(typeof module==='object'&&module.exports)module.exports=api;else{root.IJIN_PORTRAITS=api;installErrorHandler(root.document);}
})(typeof window==='object'?window:globalThis);
