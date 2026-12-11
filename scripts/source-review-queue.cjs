'use strict';
// Editorial triage only. A match is not evidence of a factual error.
const CHECKS=[
 ['発言・引用候補',/「[^」]+」|『[^』]+』|[“”]/u],
 ['最初・唯一・最大など',/世界初|日本初|史上初|世界一|日本一|初めて|唯一|最初|最大|最高|すべて|誰も|一度も/u],
 ['心情・動機の断定候補',/心に決め|決意し|夢見|と考え|と思い|と感じ|と信じ|悔し|悲し|心の中|志すよう/u],
 ['年・年齢・数量',/[0-9０-９]+(?:年|月|日|歳|才|人|回|個|時間|キロ|万|億|世紀)/u],
 ['伝承・諸説の区別',/伝説|伝承|といわれ|と言われ|という話|という説|逸話|諸説/u]
];
function validSource(s){try{const u=new URL(s?.url);return typeof s.name==='string'&&s.name.trim()&&u.protocol==='https:'&&!u.username&&!u.password;}catch{return false;}}
const cmp=(a,b)=>a<b?-1:a>b?1:0;
function buildQueue(people,episodes,evidence,unreviewedIds){
 const persons=new Map(people.map(p=>[p.id,p])),byId=new Map(episodes.map(e=>[e.id,e])),pending=new Set(unreviewedIds);
 if(persons.size!==people.length||byId.size!==episodes.length||pending.size!==unreviewedIds.length)throw Error('Duplicate catalog or review-queue ID');
 const rows=[];
 for(const id of pending){
  const e=byId.get(id),p=e&&persons.get(e.personId);
  if(!e||!p)throw Error('Unknown review-queue episode: '+id);
  if(evidence[e.personId]?.reviewed?.includes(id))throw Error('Reviewed episode in pending queue: '+id);
  const text=e.title+'\n'+e.body,flags=CHECKS.filter(([,re])=>re.test(text)).map(([label])=>label);
  const sources=(evidence[e.personId]?.sources||[]).filter(validSource).map(s=>({name:s.name,url:s.url}));
  const priority=flags.some(f=>['発言・引用候補','最初・唯一・最大など','心情・動機の断定候補','伝承・諸説の区別'].includes(f))?'重点':'基本';
  rows.push({episodeId:id,personId:p.id,person:p.name,field:p.field||'',country:p.country||'',title:e.title,body:e.body,priority,flags,sources,status:'未照合',reviewer:'',reviewedAt:'',newSource:'',decision:'',notes:''});
 }
 return rows.sort((a,b)=>(a.priority==='重点'?0:1)-(b.priority==='重点'?0:1)||b.flags.length-a.flags.length||Number(!!b.sources.length)-Number(!!a.sources.length)||cmp(a.episodeId,b.episodeId));
}
function cell(value){
 let s=String(value??'');
 // Prevent spreadsheet formula execution, including leading whitespace/control characters.
 if(/^[\s\u0000-\u001f]*[=+\-@]/u.test(s)||/^[\t\r\n]/u.test(s))s="'"+s;
 return '"'+s.replace(/"/g,'""')+'"';
}
function csv(rows){
 const header=['話ID','人物ID','人物名','分野','地域','題名','本文','優先度（機械的目安）','確認候補（誤りの判定ではない）','人物の既存資料名・URL（本文未確認）','状態','校閲者','照合日','今回照合した資料URL','判定','修正・根拠メモ'];
 const lines=rows.map(r=>[r.episodeId,r.personId,r.person,r.field,r.country,r.title,r.body,r.priority,r.flags.join(' / '),r.sources.map(s=>s.name+' '+s.url).join('\n'),r.status,r.reviewer,r.reviewedAt,r.newSource,r.decision,r.notes]);
 return '\ufeff'+[header,...lines].map(line=>line.map(cell).join(',')).join('\r\n')+'\r\n';
}
function summary(rows){
 const priority=rows.filter(r=>r.priority==='重点').length,withSources=rows.filter(r=>r.sources.length).length;
 return ['# 本文校閲キュー（開発者用）','','未照合の話を自動抽出した作業用台帳。機械的な確認候補は史実の誤りを示すものではありません。','',
 '- 未照合：'+rows.length+'話','- 重点候補：'+priority+'話','- 基本確認：'+(rows.length-priority)+'話','- 人物単位の既存資料あり：'+withSources+'話（当該本文の裏付けとは限らない）','',
 '## 作業手順','1. CSVの重点候補から本文を開き、年・人物関係・発言・因果関係・伝承の区別を確認する。','2. 信頼できる一次資料・公的機関・研究機関の資料を実際に読み、根拠と修正内容を記録する。','3. 照合後に本文・全ルビ・出典カード・変更前のアーカイブを整合させる。','4. 校閲者が確認した話のみ evidence.js の reviewed に登録する。CSVの編集だけでは承認されない。','',
 'CSVはExcel等で開けるUTF-8 BOM付き。JSONは機械処理用。いずれも未照合の話だけを含む。公開用教材・承認台帳ではない。',''].join('\n');
}
module.exports={buildQueue,csv,summary};
