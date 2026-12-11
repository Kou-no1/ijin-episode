
/* Teacher/learner lesson packs based on the existing reviewed episode and relationship records. */
const LESSONS=[
  {
    "id": "records",
    "title": "記録を見える形にすると、何が変わる？",
    "relationLabel": "学習上の比較（交流を示さない）",
    "goal": "二つの資料から、記録の目的と伝え方の共通点・違いを根拠に説明する。",
    "opening": "調べたことを、どうすれば他の人が分かるように伝えられる？",
    "context": "地図の作成と看護の改善という異なる仕事を比べます。",
    "aFact": "伊能忠敬たちは各地を測量し、地図を作るための記録を集めた。死後は仲間が仕事を引き継いだ。",
    "bFact": "ナイチンゲールは傷病者の記録を分析して情報を図で伝え、手紙でも看護体制の課題を知らせた。",
    "aAnswer": "測量した土地の記録を整理し、地図を作った。",
    "bAnswer": "衛生状態や傷病者などの情報を分析し、図や手紙で改善の必要性を伝えた。",
    "common": "集めた情報を整理して、人に伝わる形にする工夫。",
    "difference": "地図は土地の位置や形を伝え、統計の図や手紙は看護の課題を伝える。",
    "transfer": "学校の中で調べたことを、地図またはグラフで伝えるなら、何を記録する？",
    "example": "通学路の危険な場所を地図に書く。または図書室の利用人数を数えてグラフにする。",
    "misconception": "二人が協力して同じ仕事をした、とは資料からいえない。",
    "support": "記録したこと／伝え方／伝える相手の三つを囲み、短い語句から説明する。",
    "extension": "別の地図や統計の資料を選び、何が分かり、何は分からないかを考える。",
    "people": [
      {
        "id": "032",
        "name": "伊能忠敬",
        "reading": "いのうただたか",
        "episodeId": "032-01",
        "episodeTitle": "50歳から日本地図づくりを始めた測量家"
      },
      {
        "id": "064",
        "name": "ナイチンゲール",
        "reading": "ないちんげーる",
        "episodeId": "064-03",
        "episodeTitle": "病院をよくするために書いた手紙"
      }
    ],
    "timeline": [
      {
        "id": "archive-032/survey-start",
        "year": "1800年",
        "label": "測量を始める",
        "personId": "032"
      },
      {
        "id": "archive-032/map",
        "year": "1821年",
        "label": "忠敬の死後、仲間が引き継いだ伊能図が完成",
        "personId": "032"
      },
      {
        "id": "archive-064/letter",
        "year": "1855年",
        "label": "人手の不足と看護を支えるしくみについて手紙を書く",
        "personId": "064"
      }
    ],
    "relation": {
      "id": "records",
      "kind": "theme",
      "story": "伊能忠敬の測量は地図の作成に、ナイチンゲールの統計は病院の改善を求める活動に役立ちました。別々の時代・場所・目的の仕事ですが、集めた情報を整理して伝えるという学びの共通点があります。",
      "sources": [
        {
          "name": "国土地理院：伊能図",
          "url": "https://service.gsi.go.jp/kochizu/app/about/inoutaizu_saisyokuzu"
        },
        {
          "name": "総務省統計局：ナイチンゲールと統計",
          "url": "https://www.stat.go.jp/naruhodo/15_episode/episode/nightingale.html"
        }
      ]
    }
  },
  {
    "id": "observe",
    "title": "予想と違う結果から、発見は生まれる？",
    "relationLabel": "異なる観測事例の学習上の比較",
    "goal": "観測方法の改良と観測結果の分析を区別し、科学的に考える手順を説明する。",
    "opening": "理科の実験で予想と違う結果が出たら、どうしたらいい？",
    "context": "異なる二つのニュートリノ研究の事例を、観測方法と結果の扱いに注目して読みます。",
    "aFact": "小柴の研究では、弱い信号も観測できるよう装置を改良し、超新星からのニュートリノの検出につながった。",
    "bFact": "梶田の研究では、予想と違う観測結果を分析し、ニュートリノ振動の発見につながった。",
    "aAnswer": "見分けにくい信号を捉えられるよう、観測装置を改良した。",
    "bAnswer": "予想と異なる観測データをもとに、原因を考えた。",
    "common": "予想や思い込みだけで判断せず、観測をもとに調べている。",
    "difference": "小柴の事例は観測装置の改良、梶田の事例は観測結果の分析が中心。",
    "transfer": "植物の成長を調べて予想と違う結果が出たら、何を記録し、次にどんなことを確かめる？",
    "example": "測った値や条件をそのまま記録し、条件や測定方法に違いがないか確かめる。",
    "misconception": "観測値を予想に合わせて書き換えない。二つの出来事の年順だけで因果関係を決めない。",
    "support": "「装置を変えた」「結果を調べた」の二つの付箋に資料を整理する。",
    "extension": "観測を改善することと、結果を説明することの違いを別の理科実験に当てはめる。",
    "people": [
      {
        "id": "N05",
        "name": "小柴昌俊",
        "reading": "こしばまさとし",
        "episodeId": "N05-02",
        "episodeTitle": "観測装置の改良が宇宙からの知らせにつながった"
      },
      {
        "id": "N14",
        "name": "梶田隆章",
        "reading": "かじたたかあき",
        "episodeId": "N14-02",
        "episodeTitle": "予想と違う数が発見の手がかりに"
      }
    ],
    "timeline": [
      {
        "id": "turning-N05/event-1",
        "year": "1983年",
        "label": "カミオカンデで観測開始",
        "personId": "N05"
      },
      {
        "id": "turning-N05/event-3",
        "year": "1987年",
        "label": "超新星からのニュートリノを検出",
        "personId": "N05"
      },
      {
        "id": "turning-N14/event-1",
        "year": "1996年",
        "label": "スーパーカミオカンデで観測開始",
        "personId": "N14"
      },
      {
        "id": "turning-N14/event-2",
        "year": "1998年",
        "label": "大気ニュートリノ振動を発見",
        "personId": "N14"
      }
    ],
    "relation": null
  },
  {
    "id": "candle",
    "title": "一冊の本は、時代を超えて何を伝える？",
    "relationLabel": "著作を通じた影響（直接の交流ではない）",
    "goal": "異なる時代の科学者を比較し、知識や興味が本を通して受け継がれることを説明する。",
    "opening": "読んだ本から、もっと知りたいことが生まれた経験はある？",
    "context": "電磁誘導と電池は別の研究です。ここでは本を通じた科学への関心のつながりを調べます。",
    "aFact": "ファラデーはコイルなどを使って電磁誘導を調べた。著作『ロウソクの科学』も残した。",
    "bFact": "吉野彰は他の研究者の材料研究を受けてリチウムイオン電池の原型を作った。子どものころにファラデーの本に影響を受けたと語っている。",
    "aAnswer": "電気と磁石の関係を実験で調べた。",
    "bAnswer": "先行する材料研究を組み合わせ、充電できる電池の開発を進めた。",
    "common": "先にある知識や観察をもとに、新しい問いを追究する姿勢。",
    "difference": "研究対象は電磁誘導と電池で異なる。つながりは著作を通じた影響。",
    "transfer": "これから調べてみたいことを一つ選び、本や資料からどんな手がかりを得たいか書こう。",
    "example": "電池が使われている機器に興味をもち、図鑑や本から材料やしくみを調べる。",
    "misconception": "二人が直接会ったり、一緒に電池を作ったりしたわけではない。電磁誘導が電池の直接の発明原因だとはいえない。",
    "support": "「本を読む→関心をもつ→調べる」の順に話を整理する。",
    "extension": "ほかの発明で、先人の本・研究・共同研究の影響を資料から探す。",
    "people": [
      {
        "id": "W07",
        "name": "ファラデー",
        "reading": "まいけるふぁらでー",
        "episodeId": "W07-02",
        "episodeTitle": "電気と磁石の関係を見つけた実験"
      },
      {
        "id": "N16",
        "name": "吉野彰",
        "reading": "よしのあきら",
        "episodeId": "N16-02",
        "episodeTitle": "何度も充電できる電池への工夫"
      }
    ],
    "timeline": [
      {
        "id": "archive-W07/induction",
        "year": "1831年",
        "label": "鉄の輪とコイルを使って電磁誘導を調べる",
        "personId": "W07"
      },
      {
        "id": "archive-N16/battery",
        "year": "1985年",
        "label": "リチウムイオン電池の基本となる構造ができる",
        "personId": "N16"
      }
    ],
    "relation": {
      "id": "candle",
      "kind": "book",
      "story": "吉野彰は子どものころ、先生から薦められたファラデーの『ロウソクの科学』に影響を受けたと語っています。2020年には吉野自身がこの本を題材に高校生へ授業を行いました。二人は直接会ったわけではありません。",
      "sources": [
        {
          "name": "科学技術振興機構：ファラデーに学ぶ科学",
          "url": "https://scienceportal.jst.go.jp/stories/20191203_01/"
        },
        {
          "name": "東京工業大学：吉野彰さんの特別授業",
          "url": "https://www.titech.ac.jp/news/2020/047705"
        },
        {
          "name": "吉野彰さんのインタビュー：教育出版 Educo 53号",
          "url": "https://www.kyoiku-shuppan.co.jp/educo/files/Educo53_forHP.pdf#page=2"
        }
      ]
    }
  }
];
(function(root){
'use strict';
const esc=v=>String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const steps=[
 {min:5,phase:'導入',task:'問いを提示し、まず自分の考えを短く話す。',teacher:'答えを先に教えず、資料を使って考える目的を共有する。'},
 {min:10,phase:'個人で読む',task:'A・Bの資料を読み、何を調べたか・工夫したことに印をつける。',teacher:'図鑑の該当話を案内する。端末がない場合はワークの要約を使う。'},
 {min:10,phase:'ペアで比較',task:'年表と二つの資料を見て、共通点・違い・分からないことを話す。',teacher:'発言に対して「どの記述が根拠？」と問い返す。'},
 {min:10,phase:'紙に整理',task:'比較表と自分の考えを記入する。',teacher:'短い語句でもよい。資料を見直せるようにする。'},
 {min:5,phase:'全体共有',task:'一つの共通点と根拠を発表する。',teacher:'異なる妥当な説明を認め、推測と事実を区別する。'},
 {min:5,phase:'振り返り',task:'自分の生活への応用と、さらに知りたいことを考える。',teacher:'資料を根拠に考えられたかを見取る。'}
];
function sources(list){return Array.isArray(list)?list.filter(s=>s&&typeof s.name==='string'&&s.name.trim()&&typeof s.url==='string'&&/^https:\/\//.test(s.url)):[];}
function usableLessons(list,evidence){
 return list.filter(l=>l.people.length===2&&l.people.every(p=>evidence?.[p.id]?.reviewed?.includes(p.episodeId)&&sources(evidence[p.id].sources).length)&&(!l.relation||sources(l.relation.sources).length)).map(l=>({...l,people:l.people.map(p=>({...p,sources:sources(evidence[p.id].sources)}))}));
}
function lines(n){return '<div class="write-lines" aria-hidden="true">'+'<div></div>'.repeat(n)+'</div>';}
function top(l,type,num){return '<header class="sheet-head"><span>まなびたね｜偉人エピソード図鑑</span><span>'+esc(type)+'・'+num+' / 3</span></header><h2>'+esc(l.title)+'</h2>';}
function footer(l){return '<footer>教材ID：ijin-lesson-'+esc(l.id)+'｜v1.0 試作・既存資料照合記録に基づく教材</footer>';}
function timeline(l){return '<div class="timeline" role="list" aria-label="出来事の順序">'+l.timeline.map(e=>'<div role="listitem"><strong>'+esc(e.year)+'</strong><span>'+esc(l.people.find(p=>p.id===e.personId).name)+'</span><p>'+esc(e.label)+'</p></div>').join('')+'</div><p class="small">出来事を古い順に示す図です。間隔は年数の縮尺どおりではありません。</p>';}
function cards(l){return '<div class="two">'+l.people.map((p,j)=>'<section class="fact"><h3>資料 '+(j?'B':'A')+'｜'+esc(p.name)+'</h3><p>'+esc(j?l.bFact:l.aFact)+'</p><span class="small">対応話：'+esc(p.episodeId)+'</span></section>').join('')+'</div>';}
function linkList(list){return '<ul class="refs">'+list.map(s=>'<li><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.name)+'</a><span class="domain">（'+esc(s.url.replace(/^https:\/\//,'').split('/')[0])+'）</span></li>').join('')+'</ul>';}
function teacher(l){return '<section class="sheet teacher" data-lesson="'+esc(l.id)+'" data-mode="teacher">'+top(l,'先生・保護者用指導案',1)+'<p class="small">対象の目安：小学校5・6年生〜中学生｜45分｜総合・社会・理科等の横断探究の提案（正式な学年・単元配当ではありません）</p><div class="goal"><h3>ねらい</h3><p>'+esc(l.goal)+'</p></div><h3>導入の問い</h3><p>'+esc(l.opening)+'</p><h3>45分の展開</h3><table class="schedule"><thead><tr><th scope="col">時間</th><th scope="col">学習活動</th><th scope="col">指導・支援</th></tr></thead><tbody>'+steps.map(s=>'<tr><th scope="row">'+s.min+'分<br>'+esc(s.phase)+'</th><td>'+esc(s.task)+'</td><td>'+esc(s.teacher)+'</td></tr>').join('')+'</tbody></table><h3>準備物と図鑑で開く場所</h3><p>児童用1枚、筆記用具、必要に応じて端末。図鑑の人物名を検索して下記の話を開きます。年表・カード帳は補助教材です。</p>'+l.people.map(p=>'<p class="small">'+esc(p.name)+'｜'+esc(p.episodeTitle)+'（'+esc(p.episodeId)+'）</p>').join('')+'<h3>支援と発展</h3><div class="two"><div class="box"><b>支援</b><p>'+esc(l.support)+'</p></div><div class="box"><b>発展</b><p>'+esc(l.extension)+'</p></div></div><h3>見取りの観点</h3><p>①両方の資料から根拠を見つける。②共通点・違いを説明する。③分かったことと推測を区別する。記述量や速さだけで評価しない。</p>'+footer(l)+'</section>';}
function student(l){return '<section class="sheet student" data-lesson="'+esc(l.id)+'" data-mode="student">'+top(l,'児童用ワーク',2)+'<p class="name">日付＿＿＿＿＿＿　名前＿＿＿＿＿＿＿＿＿＿</p><h3>1　問いを考えよう</h3><p>'+esc(l.opening)+'</p>'+cards(l)+'<h3>2　出来事を比べよう</h3>'+timeline(l)+(l.relation?'<div class="box relation"><b>'+esc(l.relationLabel)+'</b><p>'+esc(l.relation.story)+'</p></div>':'<p class="small">'+esc(l.relationLabel)+'。年の前後だけでは因果関係を決められません。</p>')+'<h3>3　資料の言葉を根拠に整理しよう</h3><div class="two"><div class="box"><b>A の工夫・根拠</b>'+lines(2)+'</div><div class="box"><b>B の工夫・根拠</b>'+lines(2)+'</div></div><div class="two compare-write"><div class="box"><b>二人の共通点</b>'+lines(2)+'</div><div class="box"><b>二人の違い</b>'+lines(2)+'</div></div><h3>4　自分の学びにつなげよう</h3><p>'+esc(l.transfer)+'</p>'+lines(2)+'<p class="small">さらに知りたいこと：＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿</p>'+footer(l)+'</section>';}
function answer(l){return '<section class="sheet answer" data-lesson="'+esc(l.id)+'" data-mode="answer">'+top(l,'解説・指導用',3)+'<p class="small">記入例は一つの考え方です。根拠が合う別の説明も認めます。</p><h3>資料の整理</h3><div class="two"><div class="box"><b>A｜'+esc(l.people[0].name)+'</b><p>'+esc(l.aAnswer)+'</p></div><div class="box"><b>B｜'+esc(l.people[1].name)+'</b><p>'+esc(l.bAnswer)+'</p></div></div>'+timeline(l)+'<h3>比較の記入例</h3><div class="two"><div class="box"><b>共通点</b><p>'+esc(l.common)+'</p></div><div class="box"><b>違い</b><p>'+esc(l.difference)+'</p></div></div><div class="box relation"><b>関係の確認・つまずき</b><p>'+esc(l.misconception)+'</p></div><h3>応用の記入例</h3><p>'+esc(l.example)+'</p><h3>参考資料（既存の照合記録）</h3><div class="two refs-grid">'+l.people.map(p=>'<div><b>'+esc(p.name)+'</b>'+linkList(p.sources)+'</div>').join('')+'</div>'+(l.relation?'<div><b>人物の関係を確認する資料</b>'+linkList(sources(l.relation.sources))+'</div>':'')+'<p class="small">今回の教材制作では外部資料のリンクや本文を再照合していません。人物全体の監修や学習効果を保証するものではありません。</p>'+footer(l)+'</section>';}
function render(l,mode){return (mode==='all'?['teacher','student','answer']:[mode]).map(m=>({teacher,student,answer}[m]?.(l)||'')).join('');}
const api={LESSONS,steps,usableLessons,render,timeline,teacher,student,answer};
if(typeof module==='object'&&module.exports){module.exports=api;return;}
if(!root.document)return;
const doc=root.document,lessons=usableLessons(LESSONS,root.IJIN_EVIDENCE||{});
const q=id=>doc.getElementById(id);
let current=lessons[0]?.id||'',mode='all',mono=false;
const requested=new URLSearchParams(root.location.search).get('lesson');
if(lessons.some(l=>l.id===requested))current=requested;
function paint(){
 q('topics').innerHTML=lessons.map(l=>'<button type="button" data-lesson="'+esc(l.id)+'" aria-pressed="'+(l.id===current)+'"><strong>'+esc(l.title)+'</strong><small>'+l.people.map(p=>esc(p.name)).join(' × ')+'</small></button>').join('');
 doc.querySelectorAll('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 doc.body.dataset.mono=String(mono);q('mono').setAttribute('aria-pressed',String(mono));
 const l=lessons.find(l=>l.id===current);
 q('sheets').innerHTML=l?render(l,mode):'<p>資料を読み込めませんでした。</p>';
 q('status').textContent=l?'選択中：'+l.title+'｜'+(mode==='all'?3:1)+'ページ':'利用できる教材がありません。';
 q('print').disabled=!l;
 q('resources').innerHTML=l?'<p><b>補助教材</b>（別タブ）</p><div class="controls">'+l.people.map(p=>'<a href="print-cards.html?person='+encodeURIComponent(p.id)+'" target="_blank" rel="noopener noreferrer">'+esc(p.name)+'の探究カード</a>').join('')+'<a href="compare-worksheets.html" target="_blank" rel="noopener noreferrer">人物比較ワーク一覧</a><a href="index.html" target="_blank" rel="noopener noreferrer">図鑑・年表を開く</a></div>':'';
}
q('topics').addEventListener('click',e=>{const b=e.target.closest('[data-lesson]');if(!b||!lessons.some(l=>l.id===b.dataset.lesson))return;current=b.dataset.lesson;paint();[...q('topics').querySelectorAll('button')].find(x=>x.dataset.lesson===current)?.focus({preventScroll:true});});
q('modes').addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(!b||!['all','teacher','student','answer'].includes(b.dataset.mode))return;mode=b.dataset.mode;paint();});
q('mono').addEventListener('click',()=>{mono=!mono;paint();});
q('print').addEventListener('click',()=>{if(lessons.some(l=>l.id===current))root.print();});
paint();
})(typeof window==='object'?window:globalThis);
