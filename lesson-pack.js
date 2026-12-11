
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
    },
    "claim": {
      "text": "二人は同じ地図を作るために直接協力した。",
      "supported": false,
      "why": "資料が示すのは異なる仕事に共通する記録・伝達の工夫であり、共同作業を示していない。"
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
    "relation": null,
    "claim": {
      "text": "予想と違う観測結果も、新しいことを調べる手がかりになる。",
      "supported": true,
      "why": "梶田の事例では予想と違う観測結果を分析したことが発見につながっている。"
    }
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
    },
    "claim": {
      "text": "ファラデーと吉野彰は同じ研究室で電池を作った。",
      "supported": false,
      "why": "著作を通じた影響であり、直接会ったわけではない。"
    }
  },
  {
    "id": "discover",
    "title": "自然の中の発見が、次の研究にどう生かされる？",
    "relationLabel": "異なる研究事例の学習上の比較",
    "goal": "自然の中で見つかった物質の性質と、その後の研究・共同開発を区別して説明する。",
    "opening": "自然の中で見つかったものは、どんな道のりを経て役立つのかな？",
    "context": "光る目印の研究と微生物由来の薬の研究を比べます。",
    "aFact": "下村のクラゲの発光研究で見つかったGFPは、別の研究者の工夫によって細胞の研究に役立つ光る目印として利用されるようになった。",
    "bFact": "大村は土壌の微生物を研究した。菌が作る物質を調べ、製薬会社との共同研究によって薬の開発が進められた。",
    "aAnswer": "クラゲの発光を研究し、GFPの性質が後の研究に利用された。",
    "bAnswer": "土壌の菌が作る物質を調べ、共同研究で薬の開発につなげた。",
    "common": "自然の中の物質の性質を調べ、他の研究者の工夫や協力で新しい用途につなげた。",
    "difference": "下村の事例は細胞研究の目印、大村の事例は薬の開発につながった。",
    "transfer": "観察したことを他の人が研究に使えるようにするには、どんな記録を残す？",
    "example": "観察した日時、条件、対象、変化、分からなかったことを残し、ほかの人が確かめられるようにする。",
    "misconception": "発見がすぐに実用化されたとは限らない。土をそのまま薬として使えるという意味でもない。",
    "support": "「何を調べた」「何に役立った」の二つに線を引き、発見と利用を分けて書く。",
    "extension": "自然の発見が別の研究へ生かされた例を調べ、どんな人が関わったかを確かめる。",
    "people": [
      {
        "id": "N18",
        "name": "下村脩",
        "reading": "しもむらおさむ",
        "episodeId": "N18-02",
        "episodeTitle": "クラゲの光が細胞を見る道具に"
      },
      {
        "id": "N13",
        "name": "大村智",
        "reading": "おおむらさとし",
        "episodeId": "N13-02",
        "episodeTitle": "土の中の微生物から薬の研究へ"
      }
    ],
    "timeline": [
      {
        "id": "turning-N13/event-1",
        "year": "1974年",
        "label": "静岡県の土壌から放線菌を見つける",
        "personId": "N13"
      },
      {
        "id": "turning-N18/event-3",
        "year": "2008年",
        "label": "ノーベル化学賞を共同受賞",
        "personId": "N18"
      },
      {
        "id": "turning-N13/event-4",
        "year": "2015年",
        "label": "ノーベル生理学・医学賞を受賞",
        "personId": "N13"
      }
    ],
    "relation": null,
    "claim": {
      "text": "二人の研究成果は、他の研究者の工夫や共同研究にも支えられた。",
      "supported": true,
      "why": "資料Aは別の研究者による利用の工夫、資料Bは共同研究を示している。"
    }
  },
  {
    "id": "materials",
    "title": "材料の性質を調べることは、発明にどう役立つ？",
    "relationLabel": "材料研究の学習上の比較",
    "goal": "材料の性質や条件を調べる研究と、技術の発展の関係を根拠から説明する。",
    "opening": "道具を作る前に、材料を調べるのはなぜだろう？",
    "context": "電気を通す高分子材料と青色LEDにつながる材料研究を比べます。",
    "aFact": "白川らの研究では、特定の高分子材料の電気的性質を変えられることが明らかになった。",
    "bFact": "赤崎・天野らの研究では窒化ガリウムの結晶や電気的性質を調べ、青色LEDの研究につながる材料技術を進めた。",
    "aAnswer": "材料の種類や条件によって電気の通しやすさが変わることを調べた。",
    "bAnswer": "青色LEDのために窒化ガリウムの結晶や電気的性質を研究した。",
    "common": "材料の性質や条件に注目し、新しい技術や研究の可能性を広げた。",
    "difference": "対象となる材料と研究目的が異なる。高分子の電気的性質と、青色LEDの材料技術を同じ発明と考えない。",
    "transfer": "身近な道具の材料を一つ選び、どんな性質が必要か、どう確かめるかを考えよう。",
    "example": "雨具の材料なら水を通しにくい性質に注目し、同じ量の水で比べる方法を考える。",
    "misconception": "すべてのプラスチックが電気を通すわけではない。ノーベル賞の年は発見した年を示すものではない。",
    "support": "材料名と調べた性質を色ではなく囲みや下線で分けて読む。",
    "extension": "目的に合った材料を選ぶ理由を、性質と条件の両面から説明する。",
    "people": [
      {
        "id": "N03",
        "name": "白川英樹",
        "reading": "しらかわひでき",
        "episodeId": "N03-02",
        "episodeTitle": "電気を通すプラスチックの可能性"
      },
      {
        "id": "N10",
        "name": "赤崎勇",
        "reading": "あかさきいさむ",
        "episodeId": "N10-02",
        "episodeTitle": "青いLEDを生む材料づくり"
      }
    ],
    "timeline": [
      {
        "id": "turning-N03/event-1",
        "year": "1976年",
        "label": "ペンシルベニア大学で研究",
        "personId": "N03"
      },
      {
        "id": "turning-N03/event-3",
        "year": "2000年",
        "label": "ノーベル化学賞を共同受賞",
        "personId": "N03"
      },
      {
        "id": "archive-N10/nobel",
        "year": "2014年",
        "label": "青色LEDの研究で赤崎勇・天野浩・中村修二がノーベル物理学賞を受賞",
        "personId": "N10"
      }
    ],
    "relation": null,
    "claim": {
      "text": "白川の研究で、すべてのプラスチックが電気を通すことが分かった。",
      "supported": false,
      "why": "資料Aの対象は特定の高分子材料であり、すべてのプラスチックについての説明ではない。"
    }
  },
  {
    "id": "documents",
    "title": "残された記録から、歴史の何が分かる？",
    "relationLabel": "異なる歴史資料の学習上の比較",
    "goal": "日記と外交の書類では記録された内容・目的が異なることを理解し、資料から分かることと分からないことを区別する。",
    "opening": "昔の出来事を知るとき、日記と公的な書類からは同じことが分かるのかな？",
    "context": "第二次世界大戦期、ナチスによるユダヤ人への迫害から逃れようとした人々に関わる記録を扱います。苦しみの疑似体験や役割演技は行いません。",
    "aFact": "アンネ・フランクは迫害を逃れて隠れて暮らす中で日記を書き、後に書き直した。戦争の終わりを迎えられなかったアンネの複数の原稿が残されている。",
    "bFact": "杉原千畝は迫害から逃れる避難民に通過ビザを発給した。外交史料館の記録では2000通以上。書類の通数と移動した人数は同じ意味ではない。",
    "aAnswer": "日記の複数の原稿から、どんな表現を変えたかを調べられる。",
    "bAnswer": "発給された書類の記録から行動の手がかりを得られるが、通数と人数は区別する。",
    "common": "残った記録を根拠に、当時の出来事や行動について考えられる。",
    "difference": "日記は個人の記述と書き直し、外交の書類は発給の記録。記録した目的や分かることは異なる。",
    "transfer": "昔の学校の様子を調べるなら、日記と学校の記録のそれぞれから何を確かめたい？",
    "example": "日記で書いた人の記述を読み、学校の記録で日付や行事などを確かめる。他の人も同じ経験だったとは決めつけない。",
    "misconception": "日記だけで当時の全員の気持ちを断定しない。ビザの通数を移動した人数と同一視しない。迫害の責任を被害者に負わせたり、二人の経験を同じものとして扱ったりしない。",
    "support": "資料にある言葉と、そこから自分が考えたことを別々の枠に書く。",
    "extension": "別の種類の資料を一つ探し、記録の目的や作られた時期を確かめる。",
    "people": [
      {
        "id": "062",
        "name": "アンネ・フランク",
        "reading": "あんねふらんく",
        "episodeId": "062-02",
        "episodeTitle": "二つの日記が伝えるアンネの記録"
      },
      {
        "id": "066",
        "name": "杉原千畝",
        "reading": "すぎはらちうね",
        "episodeId": "066-02",
        "episodeTitle": "外交の記録から通過ビザを考える"
      }
    ],
    "timeline": [
      {
        "id": "turning-066/event-2",
        "year": "1940年",
        "label": "避難民へ通過ビザを発給",
        "personId": "066"
      },
      {
        "id": "turning-062/event-1",
        "year": "1942年",
        "label": "日記を書き始める",
        "personId": "062"
      },
      {
        "id": "turning-062/event-2",
        "year": "1944年",
        "label": "日記の書き直しに取り組む",
        "personId": "062"
      },
      {
        "id": "turning-062/event-3",
        "year": "1947年",
        "label": "父オットーがまとめた本が出版される",
        "personId": "062"
      }
    ],
    "relation": null,
    "claim": {
      "text": "ビザの発給通数から、移動した人の人数がそのまま分かる。",
      "supported": false,
      "why": "資料Bの通数と人数は別の量。人数を知るには別の資料を確かめる必要がある。"
    },
    "studentContext": "第二次世界大戦期には、ナチスによってユダヤ人が迫害されました。迫害を逃れようとした人々に関わる日記と外交の記録を読み、資料から分かることを考えます。",
    "safeguard": "事前に扱う内容を知らせ、つらい場合は記録の種類を比べる別課題を用意する。自分や家族の被害経験の発表、迫害の再現、被害者・加害者になりきる活動は求めない。人の尊厳を損なう発言は放置しない。"
  },
  {
    "id": "visual-literacy",
    "title": "絵や地図から、何が分かる？",
    "relationLabel": "異なる視覚資料の学習上の比較",
    "goal": "絵画の表現と地図の縮尺に注目し、資料から読み取れる情報と分からない情報を区別する。",
    "opening": "一枚の絵や地図を見たとき、何が分かって、何は分からないのかな？",
    "context": "葛飾応為の作品と伊能図の読み方を考える。ワークの図は作品の複製ではなく、読み取る観点を整理したものです。",
    "aFact": "葛飾応為の「吉原格子先之図」では、明るい室内と暗い屋外の対比が夜の情景を表している。提灯の文字も作者を調べる手がかりになる。",
    "bFact": "伊能図には縮尺の異なる大図・中図・小図がある。同じ長さの紙でも、縮尺によって表せる実際の距離や範囲が違う。",
    "aAnswer": "明るい場所と影、提灯の文字から、表現の工夫や作者の手がかりを読み取る。",
    "bAnswer": "縮尺や地形の表し方を調べ、地図に描かれた範囲を考える。",
    "common": "資料に見える情報と表し方に注目すると、目的や特徴を考える手がかりが得られる。",
    "difference": "絵画は光と影などで情景を表現し、地図は縮尺などを使って土地の位置・形・範囲を表す。",
    "transfer": "身近な写真や地図を一つ選び、確かめられることと、別の資料で確かめたいことを書こう。",
    "example": "校内の地図なら部屋の位置関係を調べられるが、部屋でどんな会話があったかは分からない。",
    "misconception": "絵の登場人物の気持ちや会話を絵だけから断定しない。作品の制作年は今回の資料から特定しない。",
    "support": "「見える手がかり」と「そこから考えられること」を分けて整理する。",
    "extension": "美術館・国土地理院の参考資料を先生と確認する。画像を使えない場合はワークの記述で比較する。",
    "people": [
      {
        "id": "N29",
        "name": "葛飾応為",
        "reading": "かつしかおうい",
        "episodeId": "N29-02",
        "episodeTitle": "光と影で夜を描く"
      },
      {
        "id": "032",
        "name": "伊能忠敬",
        "reading": "いのうただたか",
        "episodeId": "032-03",
        "episodeTitle": "大きさの違う三つの地図"
      }
    ],
    "timeline": [],
    "visual": {
      "title": "視覚資料の読み取り方",
      "note": "読み方を整理した概念図です。作品や伊能図そのものではありません。制作年が未確認の作品を年表に置いていません。",
      "items": [
        {
          "personId": "N29",
          "label": "絵画",
          "clues": [
            "光が当たる場所・影",
            "提灯の文字"
          ],
          "meaning": "情景の表現・作者の手がかり"
        },
        {
          "personId": "032",
          "label": "地図",
          "clues": [
            "地形・位置関係",
            "縮尺の違い"
          ],
          "meaning": "土地の範囲・距離の手がかり"
        }
      ]
    },
    "relation": null,
    "claim": {
      "text": "絵や地図を見れば、そこにいた人の会話まですべて分かる。",
      "supported": false,
      "why": "絵の表現や地図の位置情報からは会話まで確認できない。文章など別の資料が必要。"
    }
  },
  {
    "id": "edo-records",
    "title": "江戸の学びは、どう未来に残った？",
    "relationLabel": "江戸時代の異なる学問・記録の比較",
    "goal": "薬用植物の調査と測量の記録を比較し、本や地図が後の人に知識を伝える役割を考える。",
    "opening": "昔の人が調べたことは、どんな資料から今の私たちに伝わるのだろう？",
    "context": "田村藍水の薬用植物に関する本と、伊能忠敬らの測量・地図を比較する。直接の交流や共同研究を示すものではない。",
    "aFact": "田村藍水は薬に使う植物や土地の産物を調べ、朝鮮人参の国内栽培に取り組んだ。国立国会図書館に1764年の「朝鮮人参耕作記」が残る。",
    "bFact": "伊能忠敬らは1800年に測量を始め、土地の記録を集めた。忠敬の死後も仲間が仕事を引き継ぎ、1821年に伊能図が完成した。",
    "aAnswer": "薬用植物や栽培の工夫を調べた。残された本の題名や著者、年などから活動の手がかりを得られる。",
    "bAnswer": "土地を測量して得た記録を残し、仲間が引き継いで地図を完成させた。",
    "common": "調べたことを記録に残したため、後の人が活動や成果を調べられる。",
    "difference": "藍水の例は薬用植物と栽培を調べた本、忠敬らの例は土地の測量記録と地図で、対象と資料の形が違う。",
    "transfer": "植物の成長や学校周辺の様子を調べるなら、後の学年の人が読み返せるように何を記録する？",
    "example": "植物の成長なら観察日、植物の種類、育てた条件、測った値。学校周辺なら場所、観察日、見つけたことを地図に残す。",
    "misconception": "1764年は現存する本の年で、調査開始年とは限らない。伊能図は忠敬の死後に完成した。年代が近いだけでは共同研究を意味しない。",
    "support": "「調べた対象」と「後の人が読める記録」を分けて囲む。",
    "extension": "国立国会図書館や国土地理院の資料紹介を先生と確認し、題名・作成者・年代を比べる。",
    "people": [
      {
        "id": "J59",
        "name": "田村藍水",
        "reading": "たむららんすい",
        "episodeId": "J59-02",
        "episodeTitle": "昔の栽培の工夫を本から探す"
      },
      {
        "id": "032",
        "name": "伊能忠敬",
        "reading": "いのうただたか",
        "episodeId": "032-01",
        "episodeTitle": "50歳から日本地図づくりを始めた測量家"
      }
    ],
    "timeline": [
      {
        "id": "archive-J59-02/book",
        "year": "1764年",
        "label": "現存する『朝鮮人参耕作記』の本の年",
        "personId": "J59"
      },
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
      }
    ],
    "relation": null,
    "claim": {
      "text": "昔の研究や調査について、本や地図に残された情報から手がかりを得られる。",
      "supported": true,
      "why": "資料Aには現存する本、資料Bには測量記録を受け継いで完成した地図が示されている。"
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
function footer(l){return '<footer>教材ID：ijin-lesson-'+esc(l.id)+'｜v1.2 試作・既存資料照合記録に基づく教材</footer>';}
function timeline(l){
 if(l.visual){const v=l.visual;return '<div class="two visual-compare" aria-label="'+esc(v.title)+'">'+v.items.map(item=>'<section class="visual-panel"><strong>'+esc(item.label)+'｜'+esc(l.people.find(p=>p.id===item.personId).name)+'</strong><div class="visual-clues">'+item.clues.map(c=>'<span>'+esc(c)+'</span>').join('')+'</div><div class="visual-arrow" aria-hidden="true">↓</div><div class="visual-meaning">'+esc(item.meaning)+'</div></section>').join('')+'</div><p class="small">'+esc(v.note)+'</p>';}
 return '<div class="timeline" role="list" aria-label="出来事の順序">'+l.timeline.map(e=>'<div role="listitem"><strong>'+esc(e.year)+'</strong><span>'+esc(l.people.find(p=>p.id===e.personId).name)+'</span><p>'+esc(e.label)+'</p></div>').join('')+'</div><p class="small">出来事を古い順に示す図です。間隔は年数の縮尺どおりではありません。</p>';}
function cards(l){return '<div class="two">'+l.people.map((p,j)=>'<section class="fact"><h3>資料 '+(j?'B':'A')+'｜'+esc(p.name)+'</h3><p>'+esc(j?l.bFact:l.aFact)+'</p><span class="small">対応話：'+esc(p.episodeId)+'</span></section>').join('')+'</div>';}
function linkList(list){return '<ul class="refs">'+list.map(s=>'<li><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.name)+'</a><span class="domain">（'+esc(s.url.replace(/^https:\/\//,'').split('/')[0])+'）</span></li>').join('')+'</ul>';}
function teacher(l){return '<section class="sheet teacher" data-lesson="'+esc(l.id)+'" data-mode="teacher">'+top(l,'先生・保護者用指導案',1)+'<p class="small">対象の目安：小学校5・6年生〜中学生｜45分｜総合・社会・理科等の横断探究の提案（正式な学年・単元配当ではありません）</p><div class="goal"><h3>ねらい</h3><p>'+esc(l.goal)+'</p></div><h3>導入の問い</h3><p>'+esc(l.opening)+'</p><p class="small">'+esc(l.context)+'</p><h3>45分の展開</h3><table class="schedule"><thead><tr><th scope="col">時間</th><th scope="col">学習活動</th><th scope="col">指導・支援</th></tr></thead><tbody>'+steps.map(s=>'<tr><th scope="row">'+s.min+'分<br>'+esc(s.phase)+'</th><td>'+esc(l.visual&&s.phase==='ペアで比較'?'資料の手がかりを示す図と二つの記述を見て、共通点・違い・分からないことを話す。':s.task)+'</td><td>'+esc(s.teacher)+'</td></tr>').join('')+'</tbody></table><h3>準備物と図鑑で開く場所</h3><p>児童用1枚、筆記用具、必要に応じて端末。図鑑の人物名を検索して下記の話を開きます。年表・資料の読み取り図・カード帳は補助教材です。</p>'+l.people.map(p=>'<p class="small">'+esc(p.name)+'｜'+esc(p.episodeTitle)+'（'+esc(p.episodeId)+'）</p>').join('')+'<h3>支援と発展</h3><div class="two"><div class="box"><b>支援</b><p>'+esc(l.support)+'</p></div><div class="box"><b>発展</b><p>'+esc(l.extension)+'</p></div></div>'+(l.safeguard?'<div class="box safeguard"><b>学習への配慮</b><p>'+esc(l.safeguard)+'</p></div>':'')+'<h3>見取りの観点</h3><p>①両方の資料から根拠を見つける。②共通点・違いを説明する。③分かったことと推測を区別する。記述量や速さだけで評価しない。</p>'+footer(l)+'</section>';}
function evidenceMatrix(l,solution=false){
 const row=(label,a,b)=>'<tr><th scope="row">'+label+'</th><td>'+(solution?'<p>'+esc(a)+'</p>':lines(2))+'</td><td>'+(solution?'<p>'+esc(b)+'</p>':lines(2))+'</td></tr>';
 return '<table class="evidence-matrix"><thead><tr><th scope="col">比べる視点</th><th scope="col">A｜'+esc(l.people[0].name)+'</th><th scope="col">B｜'+esc(l.people[1].name)+'</th></tr></thead><tbody>'+row('工夫・根拠',l.aAnswer,l.bAnswer)+'</tbody></table><div class="two compare-write"><div class="box"><b>二人の共通点</b>'+(solution?'<p>'+esc(l.common)+'</p>':lines(2))+'</div><div class="box"><b>二人の違い</b>'+(solution?'<p>'+esc(l.difference)+'</p>':lines(2))+'</div></div>';
}
function claimBox(l,solution=false){
 const c=l.claim;if(!c)return '';
 return '<div class="claim-box"><b>資料から判断しよう</b><p>'+esc(c.text)+'</p>'+(solution?'<p><strong>'+(c.supported?'資料からいえる':'この資料だけではいえない')+'</strong>：'+esc(c.why)+'</p>':'<div class="claim-options"><span>□ 資料からいえる</span><span>□ この資料だけではいえない</span></div><div class="claim-line">根拠：</div>')+'</div>';
}
function student(l){return '<section class="sheet student" data-lesson="'+esc(l.id)+'" data-mode="student">'+top(l,'児童用ワーク',2)+'<p class="name">日付＿＿＿＿＿＿　名前＿＿＿＿＿＿＿＿＿＿</p><h3>1　問いを考えよう</h3><p>'+esc(l.opening)+'</p>'+(l.studentContext?'<p class="small historical-context">'+esc(l.studentContext)+'</p>':'')+cards(l)+'<h3>2　'+(l.visual?'資料の手がかりを比べよう':'出来事を比べよう')+'</h3>'+timeline(l)+(l.relation?'<div class="box relation"><b>'+esc(l.relationLabel)+'</b><p>'+esc(l.relation.story)+'</p></div>':'<p class="small">'+esc(l.relationLabel)+'。年の前後だけでは因果関係を決められません。</p>')+'<h3>3　資料の言葉を根拠に整理しよう</h3>'+evidenceMatrix(l)+claimBox(l)+'<h3>4　自分の学びにつなげよう</h3><p>'+esc(l.transfer)+'</p>'+lines(2)+'<p class="small">さらに知りたいこと：＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿</p>'+footer(l)+'</section>';}
function answer(l){return '<section class="sheet answer" data-lesson="'+esc(l.id)+'" data-mode="answer">'+top(l,'解説・指導用',3)+'<p class="small">記入例は一つの考え方です。根拠が合う別の説明も認めます。</p><h3>資料の整理・比較の記入例</h3>'+evidenceMatrix(l,true)+timeline(l)+claimBox(l,true)+'<div class="box relation"><b>関係の確認・つまずき</b><p>'+esc(l.misconception)+'</p></div><h3>応用の記入例</h3><p>'+esc(l.example)+'</p><h3>参考資料（既存の照合記録）</h3><div class="two refs-grid">'+l.people.map(p=>'<div><b>'+esc(p.name)+'</b>'+linkList(p.sources)+'</div>').join('')+'</div>'+(l.relation?'<div><b>人物の関係を確認する資料</b>'+linkList(sources(l.relation.sources))+'</div>':'')+'<p class="small">今回の教材制作では外部資料のリンクや本文を再照合していません。人物全体の監修や学習効果を保証するものではありません。</p>'+footer(l)+'</section>';}
function render(l,mode){return (mode==='all'?['teacher','student','answer']:[mode]).map(m=>({teacher,student,answer}[m]?.(l)||'')).join('');}
const MODE_LABELS=Object.freeze({all:'3ページ全部',teacher:'指導案',student:'児童用',answer:'解説用'});
function readSelection(params,list){
 const raw=params.get('lesson'),aliases={observation:'observe',research:'discover'};
 const requested=Object.hasOwn(aliases,raw)?aliases[raw]:raw;
 const mode=params.get('mode');
 return {lesson:list.some(l=>l.id===requested)?requested:(list[0]?.id||''),mode:Object.hasOwn(MODE_LABELS,mode)?mode:'all',mono:params.get('mono')==='1'};
}
function selectionQuery(s){return '?lesson='+encodeURIComponent(s.lesson)+'&mode='+encodeURIComponent(s.mode)+(s.mono?'&mono=1':'');}
const api={LESSONS,steps,usableLessons,render,timeline,teacher,student,answer,evidenceMatrix,claimBox,MODE_LABELS,readSelection,selectionQuery};
if(typeof module==='object'&&module.exports){module.exports=api;return;}
if(!root.document)return;
const doc=root.document,lessons=usableLessons(LESSONS,root.IJIN_EVIDENCE||{});
const q=id=>doc.getElementById(id);
const initial=readSelection(new URLSearchParams(root.location.search),lessons);
let current=initial.lesson,mode=initial.mode,mono=initial.mono;
function syncSelection(){
 if(!current)return;
 try{root.history.replaceState(root.history.state,'',selectionQuery({lesson:current,mode,mono})+root.location.hash);}catch(_){/* Local-file / restricted preview: selection still works. */}
}

function paint(){
 q('topics').innerHTML=lessons.map(l=>'<button type="button" data-lesson="'+esc(l.id)+'" aria-pressed="'+(l.id===current)+'"><strong>'+esc(l.title)+'</strong><small>'+l.people.map(p=>esc(p.name)).join(' × ')+'</small></button>').join('');
 q('modes').querySelectorAll('button[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
 doc.body.dataset.mono=String(mono);q('mono').setAttribute('aria-pressed',String(mono));
 const l=lessons.find(l=>l.id===current);
 q('sheets').innerHTML=l?render(l,mode):'<p>資料を読み込めませんでした。</p>';
 q('status').textContent=l?'選択中：'+l.title+'｜'+MODE_LABELS[mode]+'｜'+(mode==='all'?3:1)+'枚の教材｜'+(mono?'白黒コピー用':'カラー')+'｜全'+lessons.length+'テーマ':'利用できる教材がありません。';
 q('print').disabled=!l;
 q('resources').innerHTML=l?'<p><b>補助教材</b>（別タブ）</p><div class="controls">'+l.people.map(p=>'<a href="print-cards.html?person='+encodeURIComponent(p.id)+'" target="_blank" rel="noopener noreferrer">'+esc(p.name)+'の探究カード</a>').join('')+'<a href="compare-worksheets.html" target="_blank" rel="noopener noreferrer">人物比較ワーク一覧</a><a href="index.html" target="_blank" rel="noopener noreferrer">図鑑・年表を開く</a></div>':'';
}
q('topics').addEventListener('click',e=>{const b=e.target.closest('[data-lesson]');if(!b||!lessons.some(l=>l.id===b.dataset.lesson))return;current=b.dataset.lesson;paint();syncSelection();[...q('topics').querySelectorAll('button')].find(x=>x.dataset.lesson===current)?.focus({preventScroll:true});});
q('modes').addEventListener('click',e=>{const b=e.target.closest('[data-mode]');if(!b||!['all','teacher','student','answer'].includes(b.dataset.mode))return;mode=b.dataset.mode;paint();syncSelection();});
q('mono').addEventListener('click',()=>{mono=!mono;paint();syncSelection();});
q('print').addEventListener('click',()=>{if(lessons.some(l=>l.id===current))root.print();});
paint();
})(typeof window==='object'?window:globalThis);
