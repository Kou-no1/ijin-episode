/* 45-minute inquiry lesson drafts; no storage or external tracking. */
(function(root){
'use strict';
const LESSON_SPECS=[
  {
    "id": "records",
    "title": "記録で社会を変える",
    "audience": "小5〜小6・総合／国語／社会の関連学習",
    "ids": [
      "032",
      "064"
    ],
    "episodes": [
      "032-01",
      "064-03"
    ],
    "goal": "二人の資料を比べ、集めた記録を人に伝える工夫とその役割を根拠を挙げて説明する。",
    "prompt": "集めた情報は、どうすればほかの人の役に立つのだろう？",
    "flows": [
      [
        "1800〜1816年：測量",
        "1821年：仲間が伊能図を完成"
      ],
      [
        "傷病者・衛生状態の記録",
        "図・手紙で問題を伝える"
      ]
    ],
    "compare": [
      "何を記録した？",
      "どんな形で伝えた？"
    ],
    "claim": "二人は同じ時代に同じ方法で調査した。",
    "judgment": "この資料からはいえない",
    "reason": "測量と地図、病院の記録と図・手紙は目的も方法も異なる。交流を示す記録でもない。",
    "sample": [
      "土地を測量して得た記録／地図にまとめた。",
      "傷病者や衛生状態の記録／図や手紙で伝えた。"
    ],
    "common": "記録を整理し、ほかの人が理解しやすい形で伝えた。",
    "transfer": "学校の中で調べたいことを一つ決め、地図や表・グラフのどれで伝えるとよいか、その理由も考えよう。",
    "transferExample": "校内の危険箇所なら地図、図書室で人気の本の冊数なら表やグラフ。目的に合う形を選ぶ。",
    "hint": "「何を集めたか」「何にまとめたか」を別々に線で結ぼう。",
    "misconception": "二人が会った、同じ調査をしたと断定しない。伊能図の完成は忠敬の死後であることに注意。",
    "digital": "資料探偵ミッション「記録で伝える力」",
    "backup": "紙の資料A・Bだけでも比較できる。",
    "focus": "記録と伝え方の両方を資料に即して書けるか。"
  },
  {
    "id": "observation",
    "title": "予想と違う結果から発見へ",
    "audience": "小5〜小6・理科／総合の関連学習",
    "ids": [
      "N05",
      "N14"
    ],
    "episodes": [
      "N05-02",
      "N14-02"
    ],
    "goal": "観測の工夫と予想に合わない結果の扱いを比較し、データを大切にする理由を説明する。",
    "prompt": "予想と違う結果が出たとき、科学者はどう考える？",
    "flows": [
      [
        "弱い信号を観測する課題",
        "装置の目的を広げ、改良"
      ],
      [
        "予想と違う観測結果",
        "原因を調べ、ニュートリノ振動で説明"
      ]
    ],
    "compare": [
      "どんな課題があった？",
      "どう工夫・確認した？"
    ],
    "claim": "予想に合わないデータは、予想どおりの値に直してよい。",
    "judgment": "この資料からはいえない",
    "reason": "梶田の例では予想と違う結果を手がかりに説明を考えている。観測結果を書き換えるのではない。",
    "sample": [
      "弱い信号を捉える課題／観測装置を改良した。",
      "予想と観測結果が違う／原因を調べて説明した。"
    ],
    "common": "実際の観測結果をもとに、分からないことを調べる工夫をした。",
    "transfer": "理科の実験で予想と違う結果が出たら、ノートに何を残し、何を確かめる？",
    "transferExample": "実際に観測した値を残し、実験条件や測り方を確かめ、必要に応じて繰り返す。",
    "hint": "小柴の資料は装置、梶田の資料は結果に注目しよう。",
    "misconception": "予想に反する結果をただの失敗と扱わない。観測装置の改良と結果の説明を同一の業績としない。",
    "digital": "人生の転機ミッション・小柴昌俊と梶田隆章／人物比較ワーク「観測から発見へ」",
    "backup": "紙の資料A・Bを読み、比較欄に記入すれば実施できる。",
    "focus": "観測結果を変えず、理由を確かめる考えを自分の言葉で説明できるか。"
  },
  {
    "id": "research",
    "title": "発見を次の研究につなぐ",
    "audience": "小5〜小6・理科／総合／キャリア教育の関連学習",
    "ids": [
      "N18",
      "N13"
    ],
    "episodes": [
      "N18-02",
      "N13-02"
    ],
    "goal": "自然の中の物質の研究が別の研究や開発に役立つことを比較し、知識を共有する価値を考える。",
    "prompt": "一つの発見は、どうやって次の人の研究に役立つのだろう？",
    "flows": [
      [
        "クラゲの発光を研究",
        "GFPが後の細胞研究に役立つ"
      ],
      [
        "土の中の微生物を研究",
        "共同研究が薬の開発につながる"
      ]
    ],
    "compare": [
      "何を調べた？",
      "どんな研究・開発につながった？"
    ],
    "claim": "二人の例から、発見は別の研究や開発に役立つことが分かる。",
    "judgment": "この資料からいえる",
    "reason": "GFPが後の細胞研究に、微生物の研究と共同研究が薬の開発につながった例が示されている。",
    "sample": [
      "クラゲの発光とGFP／後の細胞研究。",
      "土壌の微生物／製薬会社との共同研究、薬の開発。"
    ],
    "common": "自然の性質を調べ、その成果が後の研究や開発につながった。",
    "transfer": "自分の調べ学習を次の人が続けられるようにするには、何をどんな形で残す？",
    "transferExample": "観察した事実、条件、調べ方、出典を記録する。結果と考えを分けて書けば次の人が確かめられる。",
    "hint": "最初に調べたものと、その後に役立ったことを矢印で結ぼう。",
    "misconception": "本人一人ですべてを開発した、二人が共同研究をした、研究結果がすぐに治療に使える、とは断定しない。",
    "digital": "人生の転機ミッション・下村脩と大村智／人物比較ワーク「発見を次の研究につなぐ」",
    "backup": "紙の資料A・Bだけでも学習できる。",
    "focus": "最初の研究と次の活用を区別し、記録や協力の意味を説明できるか。"
  }
];
function prepareLessons(specs,people,evidence){
 const byId=new Map((Array.isArray(people)?people:[]).map(p=>[p.id,p]));
 return specs.flatMap(s=>{
  if(s.ids.length!==2||s.episodes.length!==2||new Set(s.ids).size!==2)return [];
  const cards=s.ids.map((id,i)=>{
   const p=byId.get(id),ev=evidence?.[id];
   if(!p||!Array.isArray(ev?.reviewed)||!ev.reviewed.includes(s.episodes[i])||typeof ev.summary!=='string'||!ev.summary.trim())return null;
   const sources=Array.isArray(ev.sources)?ev.sources.filter(r=>r&&typeof r.name==='string'&&r.name.trim()&&typeof r.url==='string'&&/^https:\/\/[^/\s]+(?:\/|$)/.test(r.url)):[];
   if(!sources.length)return null;
   return {id,name:p.name,reading:p.reading,summary:ev.summary,sources,episode:s.episodes[i],flow:s.flows[i]};
  });
  return cards.every(Boolean)?[{...s,cards}]:[];
 });
}
function lessonRender(lesson,mode,mono=false){
 const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const title=esc(lesson.title),letters=['A','B'];
 const line=n=>'<div class="writing" aria-label="記入欄">'+('<div></div>'.repeat(n))+'</div>';
 const wrap=(kind,content)=>'<section class="lesson-sheet'+(mono?' mono':'')+'" data-page="'+kind+'"><header class="sheet-head"><span>まなびたね｜偉人図鑑 45分授業パック</span><span>'+({teacher:'指導案',student:'児童用',answer:'解説用'}[kind])+'｜'+esc(lesson.id)+'</span></header><h2>'+title+'</h2>'+content+'<footer class="sheet-foot">偉人エピソード図鑑｜v1.0 試作教材・出典は既存の照合記録に基づく</footer></section>';
 const sources=lesson.cards.map((r,i)=>'<div><strong>資料'+letters[i]+'｜'+esc(r.name)+'</strong><ul>'+r.sources.map(x=>'<li><a href="'+esc(x.url)+'" target="_blank" rel="noopener noreferrer">'+esc(x.name)+'</a></li>').join('')+'</ul><small>対応話ID：'+esc(r.episode)+'</small></div>').join('');
 const step=[["5分","出会う","めあてを提示。二人の名前と仕事を知る。","どんな仕事をしたのかな？"],["10分","読む・調べる","資料A・Bを読んで、それぞれの事実に線を引く。必要に応じて図鑑を読む。","資料に書いてある言葉はどれ？"],["12分","比べる","比較表を個人で書き、ペアで根拠を確認する。","似ている点と違う点は？"],["10分","考える","判断問題に取り組み、根拠を共有。別の考えも資料に戻って確認する。","どこまで資料からいえる？"],["8分","つなげる","身近な場面への応用を書き、振り返る。","今日の学びを次の活動にどう生かす？"]];
 const teacher=()=>wrap('teacher','<p class="audience">'+esc(lesson.audience)+'（授業への接続案。正式な単元配当ではありません）</p><div class="box"><strong>本時の目標</strong><p>'+esc(lesson.goal)+'</p><strong>中心発問</strong><p>'+esc(lesson.prompt)+'</p></div><h3>授業の流れ（45分）</h3><div class="steps">'+step.map(([t,n,act,q])=>'<div class="step"><b>'+t+'</b><div><strong>'+n+'</strong><p>'+act+'</p><small>発問例：'+q+'</small></div></div>').join('')+'</div><h3>準備・デジタル連携</h3><div class="box"><p>児童用ワーク1枚／人、筆記用具。端末がある場合は図鑑で人物名を検索。<br>対応モード：'+esc(lesson.digital)+'。</p><p>'+esc(lesson.backup)+'</p></div><h3>支援・評価の観点</h3><div class="cols"><div class="box"><strong>つまずきへの支援</strong><p>'+esc(lesson.hint)+'</p></div><div class="box"><strong>見取りの目安</strong><p>'+esc(lesson.focus)+'</p></div></div><p class="note">評価は人物の好悪や人格ではなく、資料の読み取り・根拠・自分の説明を見る。</p>');
 const student=()=>wrap('student','<p class="name">日付＿＿＿＿＿＿　名前＿＿＿＿＿＿＿＿＿＿</p><div class="goal"><strong>めあて：</strong>'+esc(lesson.prompt)+'</div><h3>1　二人の資料を読もう</h3><div class="cols">'+lesson.cards.map((r,i)=>'<article class="box reading"><div class="person"><span>'+letters[i]+'</span><div><strong>'+esc(r.name)+'</strong><small>'+esc(r.reading||'')+'</small></div></div><p>'+esc(r.summary)+'</p><div class="flow">'+r.flow.map((v,j)=>'<div>'+esc(v)+'</div>'+(j===0?'<span aria-hidden="true">↓</span>':'')).join('')+'</div></article>').join('')+'</div><p class="note">図は資料の要点を整理したものです。時間の縮尺や人物同士の交流を示しません。</p><h3>2　同じところ・違うところを整理しよう</h3><table class="compare"><thead><tr><th>見るポイント</th><th>資料A</th><th>資料B</th></tr></thead><tbody>'+lesson.compare.map(q=>'<tr><th>'+esc(q)+'</th><td>'+line(2)+'</td><td>'+line(2)+'</td></tr>').join('')+'</tbody></table><div class="box"><strong>二人の共通点（資料の言葉を使って）</strong>'+line(2)+'</div><h3>3　資料からいえることかな？</h3><div class="box"><p>'+esc(lesson.claim)+'</p><p>□ 資料からいえる　　□ この資料からはいえない</p><strong>根拠・理由：</strong>'+line(2)+'</div><h3>4　自分の学びにつなげよう</h3><div class="box"><p>'+esc(lesson.transfer)+'</p>'+line(2)+'</div>');
 const answer=()=>wrap('answer','<p class="audience">考え方の例｜一つの表現に限定しない</p><h3>1・2　資料の読み取りと比較</h3><div class="cols">'+lesson.cards.map((r,i)=>'<div class="box"><div class="person"><span>'+letters[i]+'</span><strong>'+esc(r.name)+'</strong></div><p>'+esc(lesson.sample[i])+'</p></div>').join('')+'</div><div class="box"><strong>共通点の例</strong><p>'+esc(lesson.common)+'</p></div><h3>3　根拠のある判断</h3><div class="box"><strong>'+esc(lesson.judgment)+'</strong><p>'+esc(lesson.reason)+'</p></div><h3>4　自分の生活・学習への応用例</h3><div class="box"><p>'+esc(lesson.transferExample)+'</p></div><h3>教師が確認したい点</h3><div class="box"><p>'+esc(lesson.misconception)+'</p><p>資料からいえることと、推測を区別する。別の妥当な説明は認める。</p></div><h3>出典・対応する図鑑データ</h3><div class="sources">'+sources+'</div><p class="note">既存の資料照合済みエピソードを使った授業案です。全人物・全話の監修や今回の外部資料再確認を意味しません。</p>');
 return (mode==='all'?['teacher','student','answer']:[mode]).map(x=>({teacher,student,answer}[x]?.()||'')).join('');
}
const api={LESSON_SPECS,prepareLessons,lessonRender};
if(typeof module==='object'&&module.exports){module.exports=api;return;}
if(!root.document)return;
const doc=root.document,q=id=>doc.getElementById(id);
const rows=prepareLessons(LESSON_SPECS,root.IJIN_CARD_CATALOG,root.IJIN_EVIDENCE||{});
let selected=rows.find(s=>s.id===new URLSearchParams(root.location.search).get('lesson'))||rows[0],mode='all',mono=false;
function paint(){
 q('themes').innerHTML=rows.map(s=>'<button type="button" data-lesson="'+s.id+'" aria-pressed="'+(s===selected)+'">'+s.title+'</button>').join('');
 doc.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 q('mono').setAttribute('aria-pressed',String(mono));
 q('sheets').innerHTML=selected?lessonRender(selected,mode,mono):'<p>出典データが不足しています。</p>';
 q('print').disabled=!selected;
 q('status').textContent=selected?selected.title+'｜A4 '+(mode==='all'?3:1)+'枚｜'+(mono?'白黒':'カラー'):'教材を読み込めませんでした。';
}
q('themes').addEventListener('click',e=>{const b=e.target.closest('[data-lesson]');if(!b)return;const next=rows.find(s=>s.id===b.dataset.lesson);if(next){selected=next;paint();q('themes').querySelector('[data-lesson="'+next.id+'"]')?.focus({preventScroll:true});}});
q('modes').addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(b&&['all','teacher','student','answer'].includes(b.dataset.mode)){mode=b.dataset.mode;paint();}});
q('mono').addEventListener('click',()=>{mono=!mono;paint();});
q('print').addEventListener('click',()=>{if(selected)root.print();});
paint();
})(typeof window==='object'?window:globalThis);
