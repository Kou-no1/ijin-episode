/* 人生の転機：資料から事実・工夫・根拠を考える。人格や思想を採点しない。 */
(function(root){
'use strict';
const missions=[
  {
    "id": "turning-N05",
    "personId": "N05",
    "episodeId": "N05-02",
    "title": "観測装置の改良が宇宙からの知らせにつながった",
    "group": "科学と発見",
    "scenario": "装置の目的を広げて弱い信号を観測できるよう改良した。",
    "prompt": "改良が新しい発見につながった理由は？",
    "choices": [
      {
        "id": "a",
        "label": "弱い信号も見分けられるように観測装置を改良した"
      },
      {
        "id": "b",
        "label": "宇宙の星をすべて望遠鏡で撮影した"
      },
      {
        "id": "c",
        "label": "観測をやめ、結果を予想だけで決めた"
      }
    ],
    "correct": "a",
    "explanation": "以前は見分けにくかった信号も観測できるようになった。",
    "events": [
      {
        "id": "event-1",
        "year": "1983年",
        "label": "カミオカンデで観測開始"
      },
      {
        "id": "event-2",
        "year": "1984年以降",
        "label": "不要な信号を減らすなどの改良"
      },
      {
        "id": "event-3",
        "year": "1987年",
        "label": "超新星からのニュートリノを検出"
      },
      {
        "id": "event-4",
        "year": "2002年",
        "label": "ノーベル物理学賞を受賞"
      }
    ]
  },
  {
    "id": "turning-N14",
    "personId": "N14",
    "episodeId": "N14-02",
    "title": "予想と違う数が発見の手がかりに",
    "group": "科学と発見",
    "scenario": "予想と違う観測結果をニュートリノ振動で説明した。",
    "prompt": "予想と違うデータはどのように扱う？",
    "choices": [
      {
        "id": "a",
        "label": "データを予想どおりの数に書き換える"
      },
      {
        "id": "b",
        "label": "最初の予想が必ず正しいと決める"
      },
      {
        "id": "c",
        "label": "観測したデータをもとに原因を調べる"
      }
    ],
    "correct": "c",
    "explanation": "データを書き換えず、原因を考え、観測結果と照らし合わせる。",
    "events": [
      {
        "id": "event-1",
        "year": "1996年",
        "label": "スーパーカミオカンデで観測開始"
      },
      {
        "id": "event-2",
        "year": "1998年",
        "label": "大気ニュートリノ振動を発見"
      },
      {
        "id": "event-3",
        "year": "2015年",
        "label": "ノーベル物理学賞を共同受賞"
      }
    ]
  },
  {
    "id": "turning-N18",
    "personId": "N18",
    "episodeId": "N18-02",
    "title": "クラゲの光が細胞を見る道具に",
    "group": "科学と発見",
    "scenario": "クラゲの発光研究で見つかったGFPは後の細胞研究に役立った。",
    "prompt": "発見したものが別の研究に役立つのはなぜ？",
    "choices": [
      {
        "id": "a",
        "label": "研究者がすべて同じ目的で実験したから"
      },
      {
        "id": "b",
        "label": "別の研究者が光る目印として利用する方法を考えたから"
      },
      {
        "id": "c",
        "label": "クラゲの光で地球の気温を直接測ったから"
      }
    ],
    "correct": "b",
    "explanation": "後の研究者が性質に着目し、新しい利用方法を考えたから。",
    "events": [
      {
        "id": "event-1",
        "year": "1960年代",
        "label": "クラゲの発光を研究しGFPを発見"
      },
      {
        "id": "event-2",
        "year": "その後",
        "label": "GFPを細胞研究の目印にする技術が発展"
      },
      {
        "id": "event-3",
        "year": "2008年",
        "label": "ノーベル化学賞を共同受賞"
      }
    ]
  },
  {
    "id": "turning-N13",
    "personId": "N13",
    "episodeId": "N13-02",
    "title": "土の中の微生物から薬の研究へ",
    "group": "科学と発見",
    "scenario": "土壌の微生物の研究と製薬会社との共同研究が薬の開発につながった。",
    "prompt": "研究が薬の開発につながった過程は？",
    "choices": [
      {
        "id": "a",
        "label": "土をそのまま薬として使った"
      },
      {
        "id": "b",
        "label": "微生物が作る物質を調べ、共同研究で開発を進めた"
      },
      {
        "id": "c",
        "label": "薬の効果を調べず、名前だけを決めた"
      }
    ],
    "correct": "b",
    "explanation": "菌が作る物質を調べ、専門の研究者が協力して開発を進めた。",
    "events": [
      {
        "id": "event-1",
        "year": "1974年",
        "label": "静岡県の土壌から放線菌を見つける"
      },
      {
        "id": "event-2",
        "year": "1970年代後半",
        "label": "共同研究から抗寄生虫薬の開発が進む"
      },
      {
        "id": "event-3",
        "year": "1987年以降",
        "label": "人の病気を対象にした供与活動が始まる"
      },
      {
        "id": "event-4",
        "year": "2015年",
        "label": "ノーベル生理学・医学賞を受賞"
      }
    ]
  },
  {
    "id": "turning-N17",
    "personId": "N17",
    "episodeId": "N17-02",
    "title": "地球の未来を考える気候モデル",
    "group": "科学と発見",
    "scenario": "気候モデルは物理法則を使い条件を変えた場合の変化を調べる。",
    "prompt": "気候モデルの目的は？",
    "choices": [
      {
        "id": "a",
        "label": "条件を変えた場合の気候の変化を調べる"
      },
      {
        "id": "b",
        "label": "未来の毎日の天気を絶対に当てる"
      },
      {
        "id": "c",
        "label": "気温を観測する必要をなくす"
      }
    ],
    "correct": "a",
    "explanation": "条件を変えた場合の気候の変化を計算し、観測と照らして理解を深める。",
    "events": [
      {
        "id": "event-1",
        "year": "1967年",
        "label": "二酸化炭素増加への気温の応答をモデルで研究"
      },
      {
        "id": "event-2",
        "year": "1975年",
        "label": "降水や雪氷などの変化を調べるモデルを発展"
      },
      {
        "id": "event-3",
        "year": "2021年",
        "label": "ノーベル物理学賞を共同受賞"
      }
    ]
  },
  {
    "id": "turning-N03",
    "personId": "N03",
    "episodeId": "N03-02",
    "title": "電気を通すプラスチックの可能性",
    "group": "科学と発見",
    "scenario": "特定の高分子材料の電気的性質を変えられることが明らかになった。",
    "prompt": "この研究から考えられることは？",
    "choices": [
      {
        "id": "a",
        "label": "すべてのプラスチックが金属と同じ性質になる"
      },
      {
        "id": "b",
        "label": "電気の実験は必要ない"
      },
      {
        "id": "c",
        "label": "材料の種類や条件で電気の通しやすさが変わることがある"
      }
    ],
    "correct": "c",
    "explanation": "材料の種類や条件によって、電気の通しやすさが変わることがある。",
    "events": [
      {
        "id": "event-1",
        "year": "1976年",
        "label": "ペンシルベニア大学で研究"
      },
      {
        "id": "event-2",
        "year": "1979年",
        "label": "筑波大学に着任"
      },
      {
        "id": "event-3",
        "year": "2000年",
        "label": "ノーベル化学賞を共同受賞"
      }
    ]
  },
  {
    "id": "turning-062",
    "personId": "062",
    "episodeId": "062-02",
    "title": "二つの日記が伝えるアンネの記録",
    "group": "記録と社会",
    "scenario": "アンネは日記を書き直し、複数の原稿が残った。",
    "prompt": "二つの原稿を読み比べると何が分かる？",
    "choices": [
      {
        "id": "a",
        "label": "作者が書き直したときに何が変わったかを知る手がかり"
      },
      {
        "id": "b",
        "label": "当時の全員が同じ気持ちだったという証明"
      },
      {
        "id": "c",
        "label": "歴史資料は一種類だけで十分だということ"
      }
    ],
    "correct": "a",
    "explanation": "作者がどんな表現を変えたかを調べられる。ほかの史料と合わせて当時を考えよう。",
    "events": [
      {
        "id": "event-1",
        "year": "1942年",
        "label": "日記を書き始める"
      },
      {
        "id": "event-2",
        "year": "1944年",
        "label": "日記の書き直しに取り組む"
      },
      {
        "id": "event-3",
        "year": "1947年",
        "label": "父オットーがまとめた本が出版される"
      }
    ]
  },
  {
    "id": "turning-066",
    "personId": "066",
    "episodeId": "066-02",
    "title": "外交の記録から通過ビザを考える",
    "group": "記録と社会",
    "scenario": "外交史料館の記録では2000通以上の通過ビザを発給した。",
    "prompt": "歴史の数字を読むときに大切なことは？",
    "choices": [
      {
        "id": "a",
        "label": "数が多いほうの資料だけを信じる"
      },
      {
        "id": "b",
        "label": "書類の通数と移動した人の人数を区別する"
      },
      {
        "id": "c",
        "label": "すべての歴史資料の数値は同じ意味だと考える"
      }
    ],
    "correct": "b",
    "explanation": "ビザの通数と移動した人の人数を区別し、資料を確かめる。",
    "events": [
      {
        "id": "event-1",
        "year": "1939年",
        "label": "カウナス領事館へ赴任"
      },
      {
        "id": "event-2",
        "year": "1940年",
        "label": "避難民へ通過ビザを発給"
      },
      {
        "id": "event-3",
        "year": "1985年",
        "label": "諸国民の中の正義の人として顕彰"
      }
    ]
  }
];
function get(id){return missions.find(m=>m.id===id);}
function normalize(raw){
 const result={};if(!raw||typeof raw!=='object'||Array.isArray(raw))return result;
 for(const m of missions){const r=raw[m.id];if(!r||typeof r!=='object')continue;const answer=m.choices.find(c=>c.id===r.answer)?.id||'';result[m.id]={answer,completed:r.completed===true||answer===m.correct,timelineDone:r.timelineDone===true};}
 return result;
}
function answer(raw,id,choice){
 const m=get(id);if(!m||!m.choices.some(c=>c.id===choice))return null;const next=normalize(raw);const old=next[id]||{};next[id]={answer:choice,completed:old.completed===true||choice===m.correct,timelineDone:old.timelineDone===true};return next;
}
function checkOrder(id,order){const m=get(id);return !!m&&Array.isArray(order)&&order.length===m.events.length&&order.every((v,i)=>v===m.events[i].id);}
function finishTimeline(raw,id,order){if(!checkOrder(id,order))return null;const next=normalize(raw),r=next[id]||{};next[id]={answer:r.answer||'',completed:r.completed===true,timelineDone:true};return next;}
const api={missions,get,normalize,answer,checkOrder,finishTimeline};
if(typeof module==='object'&&module.exports)module.exports=api;else root.IJIN_MISSIONS=api;
})(typeof window==='object'?window:globalThis);
