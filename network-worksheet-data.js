/* Generated snapshot of explicit relationship data from learning.js. Run network-worksheets.test.cjs to detect drift. */
(function(root){
const data={
  "kinds": {
    "mentor": {
      "label": "師弟関係",
      "connector": "師から弟子へ",
      "direction": true
    },
    "book": {
      "label": "本を通じた影響",
      "connector": "著作から学ぶ",
      "direction": true
    },
    "collaboration": {
      "label": "共同研究",
      "connector": "共同研究",
      "direction": false
    },
    "family": {
      "label": "家族と文化",
      "connector": "親子",
      "direction": false
    },
    "theme": {
      "label": "学習上の比較",
      "connector": "共通テーマ",
      "direction": false
    },
    "research": {
      "label": "研究成果の継承",
      "connector": "研究成果を受け継ぐ",
      "direction": true
    }
  },
  "rows": [
    {
      "id": "candle",
      "kind": "book",
      "from": "W07",
      "to": "N16",
      "title": "一冊の科学書が、未来の研究者へ",
      "story": "吉野彰は子どものころ、先生から薦められたファラデーの『ロウソクの科学』に影響を受けたと語っています。2020年には吉野自身がこの本を題材に高校生へ授業を行いました。二人は直接会ったわけではありません。",
      "sources": [
        [
          "科学技術振興機構：ファラデーに学ぶ科学",
          "https://scienceportal.jst.go.jp/stories/20191203_01/"
        ],
        [
          "東京工業大学：吉野彰さんの特別授業",
          "https://www.titech.ac.jp/news/2020/047705"
        ],
        [
          "吉野彰さんのインタビュー：教育出版 Educo 53号",
          "https://www.kyoiku-shuppan.co.jp/educo/files/Educo53_forHP.pdf#page=2"
        ]
      ],
      "q": "二人のつながりを最も正しく表すのは？",
      "choices": [
        "同じ研究室で電池を開発した",
        "本を通じて科学への関心が受け継がれた",
        "ファラデーが吉野に直接授業をした"
      ],
      "correct": 1,
      "why": "ファラデーの著作が、時代を超えて吉野の学びに影響しました。",
      "transfer": "自分が読んだ本の中で、もっと調べたくなったことを一つ考えよう。"
    },
    {
      "id": "koch-kitasato",
      "kind": "mentor",
      "from": "W29",
      "to": "002",
      "title": "国を越えて医学を学ぶ",
      "story": "北里柴三郎はドイツへ留学し、ローベルト・コッホに師事しました。帰国後も医学研究や研究者の育成に取り組みました。",
      "sources": [
        [
          "北里大学医学部：歴史",
          "https://www.kitasato-u.ac.jp/med/about/history.html"
        ],
        [
          "北里大学：北里とコッホの絆",
          "https://park.kitasato-u.ac.jp/article/Master_RobertKoch"
        ],
        [
          "国立国会図書館：北里柴三郎",
          "https://www.ndl.go.jp/portrait/datas/259"
        ]
      ],
      "q": "北里はどのようにコッホから学んだ？",
      "choices": [
        "ドイツに留学して研究を学んだ",
        "同じ学校の小学生として学んだ",
        "二人が生きた時代は全く重ならなかった"
      ],
      "correct": 0,
      "why": "北里はドイツでコッホに師事し、細菌学の研究に取り組みました。",
      "transfer": "別の国の研究者から学ぶと、どんなことが広がるかな？"
    },
    {
      "id": "ransui-genai",
      "kind": "mentor",
      "from": "J59",
      "to": "019",
      "title": "江戸時代の本草学を受け継ぐ",
      "story": "田村藍水の門下には平賀源内がいました。1757年には源内の提案を受け、藍水が江戸で薬品会を開きました。物産を集めて調べる学びが二人をつないでいます。",
      "sources": [
        [
          "国立国会図書館：本草学者の業績",
          "https://www.ndl.go.jp/jikihitsu/part1/s3_1/"
        ],
        [
          "国立国会図書館：人物紹介",
          "https://www.ndl.go.jp/nature/v1"
        ]
      ],
      "q": "薬品会を開くきっかけになったのは？",
      "choices": [
        "二人が外国に旅行したこと",
        "源内が藍水の師だったこと",
        "弟子の源内が提案したこと"
      ],
      "correct": 2,
      "why": "資料では、源内の発案を藍水が受け入れたと紹介されています。師と弟子の間でも提案や発見を共有できます。",
      "transfer": "身近な自然や道具を持ち寄って、みんなで特徴を比べる会を考えよう。"
    },
    {
      "id": "blue-led",
      "kind": "collaboration",
      "from": "N10",
      "to": "N11",
      "title": "材料の研究から新しい光へ",
      "story": "赤崎勇と天野浩は名古屋大学で青色LEDにつながる材料研究を進めました。2014年には中村修二とともにノーベル物理学賞を受賞しました。共同受賞したことだけで、三人全員が同じ研究室で共同研究したとは判断できません。",
      "sources": [
        [
          "名古屋大学：青色LEDのIEEE Milestone認定",
          "https://www.nagoya-u.ac.jp/info/press/ledieee_milestone.html"
        ],
        [
          "JST：青色LED研究特集",
          "https://www.jst.go.jp/topics/nobel/2014/index.html"
        ]
      ],
      "q": "二人の研究についていえることは？",
      "choices": [
        "すべての研究が一人で行われた",
        "材料を研究する必要がなかった",
        "共同研究によって青色LEDにつながる材料の研究が進んだ"
      ],
      "correct": 2,
      "why": "赤崎と天野は協力して材料の研究を進めました。発明を支えた研究者それぞれの役割も調べてみましょう。",
      "transfer": "身近なLEDを使った製品を一つ探し、材料を研究する意味を考えよう。"
    },
    {
      "id": "hokusai-oi",
      "kind": "family",
      "from": "050",
      "to": "N29",
      "title": "親子でも違う表現を生み出す",
      "story": "葛飾応為は葛飾北斎の娘で、自身も絵師として活動しました。応為の作品には光と影の対比が印象的なものがあります。親子であることと、個々の作品の作者が誰かということは別に考える必要があります。",
      "sources": [
        [
          "太田記念美術館：吉原格子先之図",
          "https://www.ukiyoe-ota-muse.jp/yoshiwarakoushi/"
        ]
      ],
      "q": "二人の作品を調べるときに大切なことは？",
      "choices": [
        "親子でも一人一人の作品の特徴や作者を資料で確かめる",
        "親子ならすべて同じ人の作品と考える",
        "二人の絵は必ず同じ表現だと考える"
      ],
      "correct": 0,
      "why": "応為は北斎とは異なる作風も持つ絵師です。家族関係だけで作品の作者を決めることはできません。",
      "transfer": "二つの絵を選び、色や光、構図の共通点と違いを説明しよう。"
    },
    {
      "id": "records",
      "kind": "theme",
      "from": "032",
      "to": "064",
      "title": "記録を見える形にして社会へ",
      "story": "伊能忠敬の測量は地図の作成に、ナイチンゲールの統計は病院の改善を求める活動に役立ちました。別々の時代・場所・目的の仕事ですが、集めた情報を整理して伝えるという学びの共通点があります。",
      "sources": [
        [
          "国土地理院：伊能図",
          "https://service.gsi.go.jp/kochizu/app/about/inoutaizu_saisyokuzu"
        ],
        [
          "総務省統計局：ナイチンゲールと統計",
          "https://www.stat.go.jp/naruhodo/15_episode/episode/nightingale.html"
        ]
      ],
      "q": "この二人の関係として、資料から確認できるのは？",
      "choices": [
        "直接会って調査を行った",
        "情報を記録して分かりやすく伝えるという共通点がある",
        "同じ地図を共同で完成させた"
      ],
      "correct": 1,
      "why": "これは学習上の比較です。二人の交流を確認したという意味ではありません。",
      "transfer": "学校の中で調べたことを、地図やグラフで伝える方法を考えよう。"
    },
    {
      "id": "davy-faraday",
      "kind": "mentor",
      "from": "W19",
      "to": "W07",
      "title": "講演のノートから研究の道へ",
      "story": "製本の仕事をしていたファラデーはデービーの科学講演を聞き、まとめたノートを送りました。1813年、英国王立研究所で助手となり、デービーのもとで研究の経験を積みました。",
      "sources": [
        [
          "英国王立研究所：Michael Faraday's research and work",
          "https://www.rigb.org/explore-science/explore/collection/michael-faradays-research-and-work"
        ],
        [
          "英国王立研究所：Humphry Davy",
          "https://www.rigb.org/explore-science/explore/person/sir-humphry-davy-1778-1829"
        ]
      ],
      "q": "ファラデーが研究の道に進む手がかりになったものは？",
      "choices": [
        "講演を聞き、自分でまとめたノート",
        "未来の電池の実物",
        "科学の勉強をすべてやめること"
      ],
      "correct": 0,
      "why": "講演から学び、ノートにまとめたことが研究の機会につながりました。",
      "transfer": "今日学んだことを一つ、あとで読み返せるように記録しよう。"
    },
    {
      "id": "kitasato-shiga",
      "kind": "mentor",
      "from": "002",
      "to": "003",
      "title": "新しい医学研究を担う人を育てる",
      "story": "北里柴三郎は帰国後に研究所を設立し、研究者の育成にも取り組みました。その門下生の一人、志賀潔は1897年に赤痢菌を発見しました。",
      "sources": [
        [
          "北里大学薬学部：学祖 北里柴三郎",
          "https://www.kitasato-u.ac.jp/pharm/faculty/kitasato/"
        ],
        [
          "北里柴三郎記念博物館：北里柴三郎の生涯",
          "https://www.kitasato.ac.jp/jp/kinen-shitsu/shibasaburo/lifetime.html"
        ]
      ],
      "q": "北里が研究者を育てたことは、何につながった？",
      "choices": [
        "研究はすべて同じ結果になった",
        "研究する人が減った",
        "門下生が新しい研究に取り組む機会が広がった"
      ],
      "correct": 2,
      "why": "研究者を育てることは、次の発見や社会への貢献を支えることにつながります。",
      "transfer": "自分が身につけた知識を、ほかの人に伝える方法を考えよう。"
    },
    {
      "id": "brahe-kepler",
      "kind": "research",
      "from": "W33",
      "to": "W34",
      "title": "観測の記録から惑星の法則へ",
      "story": "ティコ・ブラーエは望遠鏡が使われる前の時代に、精密な天体観測を続けました。助手となったケプラーは、ブラーエの残した観測記録を用いて惑星の運動を分析し、惑星の運動の法則を導きました。",
      "sources": [
        [
          "NASA：惑星運動の歴史",
          "https://science.nasa.gov/earth/earth-observatory/planetary-motion/"
        ]
      ],
      "q": "ケプラーが惑星の運動を考える手がかりにしたものは？",
      "choices": [
        "自分の予想だけ",
        "ブラーエが集めた天体観測の記録",
        "後世の宇宙探査機"
      ],
      "correct": 1,
      "why": "積み重ねた観測記録が、法則を見つけるための根拠になりました。",
      "transfer": "月の見える位置などを毎日記録すると、何を調べられそうかな？"
    },
    {
      "id": "kepler-newton",
      "kind": "research",
      "from": "W34",
      "to": "008",
      "title": "惑星の動きの規則から、その理由へ",
      "story": "ケプラーは惑星の運動を法則として表しました。ニュートンはその法則を手がかりに、万有引力と運動の法則によって惑星がどのように動くかを説明しました。二人が直接研究したことを示す関係ではありません。",
      "sources": [
        [
          "NASA：Orbits and Kepler’s Laws",
          "https://science.nasa.gov/solar-system/orbits-and-keplers-laws/"
        ],
        [
          "NASA：惑星運動の歴史",
          "https://science.nasa.gov/earth/earth-observatory/planetary-motion/"
        ]
      ],
      "q": "ケプラーとニュートンの研究の違いは？",
      "choices": [
        "ニュートンは惑星の運動を重力などの法則で説明した",
        "二人とも観測や数学を使わなかった",
        "ニュートンは惑星が動かないと証明した"
      ],
      "correct": 0,
      "why": "ケプラーが見いだした運動の規則を、ニュートンはさらに運動と重力の法則で説明しました。",
      "transfer": "観察して分かった規則と、その理由を説明することの違いを考えよう。"
    }
  ]
};
if(typeof module==='object'&&module.exports)module.exports=data;else root.IJIN_NETWORK_PRINT_DATA=data;
})(typeof window==='object'?window:globalThis);
