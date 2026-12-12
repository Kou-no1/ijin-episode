/* One next step from the existing catalogue. This is a recommendation, not a curriculum claim. */
(function(root,factory){
 'use strict';
 const api=factory();
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.IJIN_LEARNING_START=api;
})(typeof window==='object'?window:this,function(){
 'use strict';
 function recommend({people,episodes,evidence={},read=[],unit=null}={}){
  if(!Array.isArray(people)||!Array.isArray(episodes))return null;
  const ids=new Set(people.map(p=>p.id)),seen=new Set(Array.isArray(read)?read:[]);
  const preferred=unit&&Array.isArray(unit.ids)?unit.ids:['032','064','002'];
  const choices=[];
  for(const id of [...new Set(preferred)]){
   if(!ids.has(id))continue;
   for(const episode of episodes.filter(e=>e.personId===id)){
    const reviewed=Array.isArray(evidence[id]?.reviewed)&&evidence[id].reviewed.includes(episode.id);
    choices.push({personId:id,episodeId:episode.id,title:episode.title,reviewed,read:seen.has(episode.id)});
   }
  }
  if(!choices.length)return null;
  const next=choices.find(x=>x.reviewed&&!x.read)||choices.find(x=>x.reviewed)||choices.find(x=>!x.read)||choices[0];
  const reason=next.reviewed
   ?(next.read?'このテーマの資料照合がある話を読み返して、前と違う気づきを探そう。':'このテーマの中から、資料照合があり、まだ「読んだよ」をつけていない話を選びました。')
   :'このテーマの入口になる話です。出典の追加確認が必要なため、参考資料と照らし合わせて読もう。';
  return {...next,reason,unitId:unit?.id||'',unitLabel:unit?.label||'まずは1話',action:next.read?'この話を読み返す':'この話を読む'};
 }
 function coverage(courses,people,episodes,evidence={}){
  const byId=new Map((people||[]).map(p=>[p.id,p]));
  return (courses||[]).flatMap(course=>(course.units||[]).map(unit=>{
   const members=unit.ids.filter(id=>byId.has(id)).map(id=>{
    const all=episodes.filter(e=>e.personId===id);
    return {personId:id,name:byId.get(id).name,episodeIds:all.map(e=>e.id),reviewedEpisodeIds:all.filter(e=>evidence[id]?.reviewed?.includes(e.id)).map(e=>e.id)};
   });
   const reviewed=members.flatMap(x=>x.reviewedEpisodeIds);
   return {gradeId:course.id,grade:course.label,unitId:unit.id,unit:unit.label,alignment:'developmental-recommendation',members,reviewedCount:reviewed.length,pendingCount:members.reduce((n,x)=>n+x.episodeIds.length-x.reviewedEpisodeIds.length,0),status:reviewed.length?'available-with-reviewed-entry':'source-review-needed'};
  }));
 }
 function resolveEntry(search,people,episodes){
  const q=new URLSearchParams(search),keys=['person','episode','scene','compare'];
  if(keys.some(k=>q.getAll(k).length>1))return null;
  if(!Array.isArray(people)||!Array.isArray(episodes))return null;
  const valid=new Set(people.map(p=>p.id)),person=q.get('person'),episode=q.get('episode'),scene=q.get('scene'),compare=q.get('compare');
  const personPattern=/^(?:\d{3}|[A-Z]\d{2})$/,episodePattern=/^(?:\d{3}|[A-Z]\d{2})-\d{2}$/;
  if(compare!==null){
   if(keys.slice(0,3).some(k=>q.has(k)))return null;
   const ids=compare.split(',');
   if(ids.length<2||ids.length>3||new Set(ids).size!==ids.length||!ids.every(id=>personPattern.test(id)&&valid.has(id)))return null;
   return {kind:'compare',ids};
  }
  if(episode!==null&&scene!==null)return null;
  const target=episode??scene;
  if(target!==null){
   if(!episodePattern.test(target))return null;
   const ep=episodes.find(e=>e.id===target);
   if(!ep||!valid.has(ep.personId)||(person!==null&&person!==ep.personId))return null;
   return {kind:scene!==null?'scene':'episode',personId:ep.personId,episodeId:ep.id};
  }
  return person!==null&&personPattern.test(person)&&valid.has(person)?{kind:'person',personId:person}:null;
 }
 return Object.freeze({recommend,coverage,resolveEntry});
});
