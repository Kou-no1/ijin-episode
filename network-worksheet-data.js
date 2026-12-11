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
    },
    "support": {
      "label": "文化・活動の後援",
      "connector": "活動を支える",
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
    },
    {
      "id": "basho-buson",
      "kind": "book",
      "from": "055",
      "to": "N27",
      "title": "旅の文章が、時代を越えて絵巻になる",
      "story": "松尾芭蕉の『奥の細道』を、後の時代の俳人・画家である与謝蕪村が書き写し、旅の場面などを描いた絵を添えました。京都国立博物館には1778年の作品が残ります。二人は直接会ったのではなく、文章と作品を通じたつながりです。",
      "sources": [
        [
          "京都国立博物館：奥之細道図",
          "https://knmdb.kyohaku.go.jp/980.html"
        ],
        [
          "逸翁美術館：奥の細道画巻",
          "https://archives.hankyu-bunka.or.jp/digi-emaki/index.html"
        ]
      ],
      "q": "蕪村は芭蕉の作品をどのように受け継いだ？",
      "choices": [
        "芭蕉と一緒に旅をした",
        "文章を書き写し、自分の絵を添えた",
        "芭蕉の作品をすべて絵だけにした"
      ],
      "correct": 1,
      "why": "蕪村による絵巻では、芭蕉の文章と蕪村の挿絵を一緒に見ることができます。",
      "transfer": "好きな文章を一つ選び、その場面を絵にするなら何を描く？",
      "reviewedAt": "2026-12-11"
    },
    {
      "id": "hokusai-hiroshige",
      "kind": "theme",
      "from": "050",
      "to": "051",
      "title": "二人の浮世絵から旅と風景を読み取る",
      "story": "北斎の『冨嶽三十六景』は富士山を題材にし、広重の『東海道五十三次』は東海道の旅や暮らしを描いています。どちらも江戸時代の風景版画です。ここでは作品の題材と表現を比べ、二人が共同制作したとは考えません。",
      "sources": [
        [
          "MOA美術館：冨嶽三十六景と東海道五十三次",
          "https://www.moaart.or.jp/event/tennrannkai-2021-hokusai/"
        ],
        [
          "国土交通省関東地方整備局：浮世絵",
          "https://www.ktr.mlit.go.jp/chiiki/chiiki00000104.html"
        ]
      ],
      "q": "二人の作品を比べるとき、資料から分かるのは？",
      "choices": [
        "同じ工房で全部の作品を共同制作した",
        "すべて同じ場所から富士山を描いた",
        "異なる題材や構図で江戸時代の風景を表した"
      ],
      "correct": 2,
      "why": "二つのシリーズにはそれぞれ異なる題材や構図があります。共通の分野で活躍したことは、共同制作の証拠ではありません。",
      "transfer": "二つの風景画を選び、人物の大きさや見る場所の違いを調べよう。",
      "reviewedAt": "2026-12-11"
    },
    {
      "id": "murasaki-sei",
      "kind": "theme",
      "from": "053",
      "to": "054",
      "title": "宮廷での経験が、異なる文学作品へ",
      "story": "紫式部は一条天皇の中宮彰子に仕え、『紫式部日記』などを書きました。清少納言は同じ天皇の中宮定子に仕え、その生活を背景に『枕草子』を書きました。宮廷を題材とする作品を比べる学習であり、二人が直接会ったことを示す関係ではありません。",
      "sources": [
        [
          "五島美術館：紫式部日記絵巻",
          "https://www.gotoh-museum.or.jp/collection/shikibu/"
        ],
        [
          "国文学研究資料館：枕草子",
          "https://school.nijl.ac.jp/etenji/bungakushi/contents/detail/detail02-02_008.html"
        ],
        [
          "国立国会図書館レファレンス協同データベース：二人の面会について",
          "https://crd.ndl.go.jp/reference/entry/reference/show?id=1000346756&page=ref_view"
        ]
      ],
      "q": "二人の関係を説明するなら、どれが適切？",
      "choices": [
        "別々の后に仕え、それぞれの作品に宮廷の生活を記した",
        "同じ作品を二人で書いた",
        "いつも同じ場所で働いていた"
      ],
      "correct": 0,
      "why": "紫式部は彰子、清少納言は定子に仕えています。作品の共通点と、直接の交流が確認できるかは別の問題です。",
      "transfer": "日記と随筆にはどんな違いがあるか、文章を読んで比べよう。",
      "reviewedAt": "2026-12-11"
    },
    {
      "id": "shoin-takasugi",
      "kind": "mentor",
      "from": "033",
      "to": "N31",
      "title": "松下村塾で学んだ高杉晋作",
      "story": "幕末、吉田松陰が指導した松下村塾に高杉晋作が入門しました。塾では多くの若者が学び、後にそれぞれ異なる活動をしました。松陰が塾生の学びを支えたことと、塾生が後に行ったすべての行動を師が決めたということは別です。",
      "sources": [
        [
          "国立国会図書館：吉田松陰",
          "https://www.ndl.go.jp/portrait/datas/217"
        ],
        [
          "萩市観光協会：高杉晋作",
          "https://www.hagishi.com/oidemase/greatman/takasugishinsaku"
        ]
      ],
      "q": "松陰と高杉の関係を資料から説明すると？",
      "choices": [
        "同じ時代の絵師だった",
        "松陰が指導する塾で高杉が学んだ",
        "高杉が松陰の師だった"
      ],
      "correct": 1,
      "why": "松下村塾での師弟関係が資料から確認できます。後の政治や社会への関わり方は、個別の資料を調べましょう。",
      "transfer": "人から学んだことを自分の考えに生かすには、何が大切だろう？",
      "reviewedAt": "2026-12-11"
    },
    {
      "id": "shoin-kusaka",
      "kind": "mentor",
      "from": "033",
      "to": "J69",
      "title": "小さな学びの場から、多くの門弟へ",
      "story": "久坂玄瑞は吉田松陰が教えた松下村塾の門弟の一人です。山口県の文化財資料は、高杉晋作や久坂玄瑞などがこの塾で学んだことと、当時の塾の建物が保存されていることを紹介しています。学んだ場所と人物の関係を史料で調べる手がかりになります。",
      "sources": [
        [
          "山口県文化財：松下村塾",
          "https://bunkazai.pref.yamaguchi.lg.jp/sp/bunkazai/summary.asp?mid=10001"
        ],
        [
          "国立国会図書館：吉田松陰",
          "https://www.ndl.go.jp/portrait/datas/217"
        ]
      ],
      "q": "松下村塾の建物や資料を調べると、何を考える手がかりになる？",
      "choices": [
        "門弟のすべての考えを断定できる",
        "建物だけで全員の会話が分かる",
        "誰が学んだかや、学びの場の様子を考えられる"
      ],
      "correct": 2,
      "why": "残された建物と人物に関する記録を合わせると、学びの場を調べられます。ただし、すべての会話や心情が分かるわけではありません。",
      "transfer": "学校の学びの様子を後の人に伝えるには、どんな記録を残す？",
      "reviewedAt": "2026-12-11"
    },
    {
      "id": "yoshimitsu-noh",
      "kind": "support",
      "from": "J22",
      "to": "J23",
      "title": "舞台芸術を支えた将軍と能の担い手",
      "story": "室町幕府の将軍足利義満は、観阿弥と世阿弥の父子の猿楽能を見た後、二人の活動を後援しました。世阿弥はさまざまな芸能の表現を取り入れ、能の芸術性を高めました。後援した人物と、作品や芸能を作り上げた人物の役割は異なります。",
      "sources": [
        [
          "日本芸術文化振興会：能の大成・世阿弥の登場",
          "https://www2.ntj.jac.go.jp/dglib/contents/learn/edc12/rekishi/taisei/index.html"
        ],
        [
          "日本芸術文化振興会：能の大成の詳細",
          "https://www2.ntj.jac.go.jp/dglib/contents/learn/edc12/rekishi/taisei/r_taisei_detail.html"
        ]
      ],
      "q": "足利義満と観阿弥・世阿弥の役割はどう違う？",
      "choices": [
        "義満は活動を後援し、観阿弥・世阿弥は能を発展させた",
        "義満がすべての能を一人で作った",
        "観阿弥・世阿弥が将軍として義満を任命した"
      ],
      "correct": 0,
      "why": "資料では義満による後援と、観阿弥・世阿弥の芸能の活動が区別されています。文化の発展には表現者と支える人が関わります。",
      "transfer": "学校の発表会なら、発表する人と支える人にはどんな役割がある？",
      "reviewedAt": "2026-12-11"
    },
    {
      "id": "shiga-noguchi",
      "kind": "theme",
      "from": "003",
      "to": "001",
      "title": "病気の原因を調べる二つの研究",
      "story": "志賀潔は赤痢菌の発見を報告し、野口英世は黄熱病の原因を調べました。野口の黄熱病を細菌が起こすという仮説は後に否定されました。現在の医学では黄熱はウイルスによる病気とされています。二人の研究を比べる学習上のつながりであり、共同研究をしたという意味ではありません。",
      "sources": [
        [
          "山元町歴史民俗資料館：志賀潔博士の功績と年譜",
          "https://www.town.yamamoto.miyagi.jp/site/museum/163.html"
        ],
        [
          "医学史論文（1989年）：野口英世の黄熱研究（要旨）",
          "https://pubmed.ncbi.nlm.nih.gov/2671469/"
        ],
        [
          "厚生労働省：黄熱",
          "https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000124572.html"
        ]
      ],
      "q": "新しい証拠が予想と合わなかったとき、研究では何が大切？",
      "choices": [
        "予想に合わない証拠を無視する",
        "結果や資料を比べ、必要なら考えを改める",
        "有名な人の考えなら必ず正しいとする"
      ],
      "correct": 1,
      "why": "研究者の努力や知名度と、考えが証拠によって確かめられているかは別のことです。",
      "transfer": "理科の実験で予想と違う結果が出たとき、次に何を確かめるか考えよう。",
      "reviewedAt": "2026-12-11"
    }
  ]
};
if(typeof module==='object'&&module.exports)module.exports=data;else root.IJIN_NETWORK_PRINT_DATA=data;
})(typeof window==='object'?window:globalThis);
