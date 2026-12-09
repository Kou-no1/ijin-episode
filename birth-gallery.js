/* Birth-period gallery: use the catalog's literal dates, not inferred lifespans. */
(function(root){
'use strict';
const eras=[
 {id:'ancient-bce',label:'紀元前',description:'古代文明の時代',from:-Infinity,to:-1},
 {id:'early',label:'1〜999年',description:'古代の政治・文化・学び',from:1,to:999},
 {id:'medieval',label:'1000〜1499年',description:'各地で文化や社会が変化した時代',from:1000,to:1499},
 {id:'early-modern',label:'1500〜1699年',description:'世界の交流や科学が広がった時代',from:1500,to:1699},
 {id:'1700s',label:'1700年代',description:'測量・科学・文化などの歩み',from:1700,to:1799},
 {id:'1800s',label:'1800年代',description:'産業・科学・社会が大きく変化',from:1800,to:1899},
 {id:'1900s',label:'1900年以降',description:'現代につながる発見と挑戦',from:1900,to:Infinity},
 {id:'unknown',label:'年代不詳・複数人物',description:'正確な生年が分からない人や複数人物の項目'}
];
function parseYears(raw){
 const text=typeof raw==='string'?raw.trim():'';
 // A joint entry must remain intact; do not imply one date for two people.
 if(/[・/／]|生没年不詳|年代|不明|頃|ごろ/.test(text))return {kind:'unknown',text};
 const bc=text.match(/^紀元前([1-9]\d*)〜紀元前([1-9]\d*)年?$/);
 if(bc){const birth=-Number(bc[1]),death=-Number(bc[2]);return Number.isSafeInteger(birth)&&Number.isSafeInteger(death)&&birth<=death?{kind:'exact',birth,death,text}:{kind:'unknown',text};}
 const m=text.match(/^([1-9]\d{0,3})年?〜(?:([1-9]\d{0,3})年?)?$/);
 if(!m)return {kind:'unknown',text};
 const birth=Number(m[1]),death=m[2]?Number(m[2]):null;
 return death!==null&&death<birth?{kind:'unknown',text}:{kind:'exact',birth,death,text};
}
function eraFor(years){
 const r=parseYears(years);
 return r.kind==='exact'?(eras.find(e=>r.birth>=e.from&&r.birth<=e.to)?.id||'unknown'):'unknown';
}
function sortPeople(list){
 return [...list].sort((a,b)=>{const x=parseYears(a.years),y=parseYears(b.years);return (x.kind==='exact'?x.birth:Infinity)-(y.kind==='exact'?y.birth:Infinity)||a.name.localeCompare(b.name,'ja')||a.id.localeCompare(b.id);});
}
function groups(people){
 return eras.map(era=>({id:era.id,label:era.label,description:era.description,people:sortPeople(people.filter(p=>eraFor(p.years)===era.id))}));
}
function sameBirthPeriod(person,people){
 const id=eraFor(person.years);
 if(id==='unknown')return [];
 const birth=parseYears(person.years).birth;
 return people.filter(p=>p.id!==person.id&&eraFor(p.years)===id).map(p=>({person:p,diff:Math.abs(parseYears(p.years).birth-birth)})).sort((a,b)=>a.diff-b.diff||a.person.id.localeCompare(b.person.id)).slice(0,4).map(x=>x.person);
}
const api={parseYears,eraFor,groups,sameBirthPeriod,eras:eras.map(({id,label,description})=>({id,label,description}))};
if(typeof module==='object'&&module.exports)module.exports=api;else root.IJIN_BIRTH_GALLERY=api;
})(typeof window==='object'?window:globalThis);
