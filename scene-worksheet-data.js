/* Worksheet text, derived from reviewed source notes. No draft image URLs. */
(function(root){const data=[
  {
    "id": "032-02",
    "personId": "032",
    "group": "history",
    "name": "伊能忠敬",
    "title": "測量隊の仕事",
    "goal": "距離・方角・目印・記録を組み合わせて地図を作る工夫を考える。",
    "clues": [
      {
        "id": "compass",
        "label": "方位盤（ほういばん）",
        "fact": "方位盤で進む方向を調べる。",
        "ask": "方角が分かると何がよい？",
        "answer": "地点同士の向きや位置関係を考えられる。"
      },
      {
        "id": "rope",
        "label": "間縄（けんなわ）",
        "fact": "間縄や鉄鎖で距離を測る。",
        "ask": "何の間の距離を測る？",
        "answer": "測量地点と次の地点の間。"
      },
      {
        "id": "marker",
        "label": "梵天（ぼんてん）",
        "fact": "竹竿などを測量地点の目印にする。",
        "ask": "目印が必要なのはなぜ？",
        "answer": "次の測量地点を見分けるため。"
      },
      {
        "id": "record",
        "label": "記録（きろく）",
        "fact": "距離と方角を記録する。",
        "ask": "記録は後の人にどう役立つ？",
        "answer": "地図を作ったり仕事を引き継いだりできる。"
      }
    ],
    "question": {
      "prompt": "地図を作るために、地点間の距離といっしょに何を調べたのでしょう？",
      "options": [
        "方角",
        "服の色",
        "海の水温"
      ],
      "correct": 0,
      "explanation": "距離と方角の記録を組み合わせると、地点同士の位置関係を考えることができます。"
    },
    "limit": {
      "statement": "描かれた器具の寸法まで正確だといえる。",
      "supported": false,
      "why": "想像図の器具は実物の寸法を示していない。"
    },
    "transfer": "学校の地図を作るなら、何を測り、何を記録する？",
    "sources": [
      {
        "name": "千葉県公式観光サイト・伊能忠敬の知られざる生涯（測量方法）",
        "url": "https://maruchiba.jp/feature/detail_286.html"
      },
      {
        "name": "東京都測量設計業協会・測量の旅立ち",
        "url": "https://www.sokuryo.or.jp/inou/inou3"
      }
    ]
  },
  {
    "id": "W07-02",
    "personId": "W07",
    "group": "science",
    "name": "マイケル・ファラデー",
    "title": "電磁誘導の実験",
    "goal": "実験の条件と結果の変化を区別し、観察の大切さを説明する。",
    "clues": [
      {
        "id": "ring",
        "label": "鉄の輪（てつのわ）",
        "fact": "鉄の輪に二組の導線を巻いた実験がある。",
        "ask": "鉄の輪にはどんな役割がある？",
        "answer": "磁気の変化を伝える役割。"
      },
      {
        "id": "coils",
        "label": "二組のコイル",
        "fact": "一方の電流の変化で、もう一方に一時的に電流が流れた。",
        "ask": "どんなときの変化が大切？",
        "answer": "電流を流し始めるなど、磁気の状態が変わるとき。"
      },
      {
        "id": "detector",
        "label": "電流を調べる道具",
        "fact": "電流が流れたかを調べる道具を使う。",
        "ask": "何を観察する？",
        "answer": "電流が流れるか、いつ変化するか。"
      },
      {
        "id": "notes",
        "label": "記録（きろく）",
        "fact": "実験日記に記録を残した。",
        "ask": "何を記録すると見直せる？",
        "answer": "実験条件・観察した変化・結果。"
      }
    ],
    "question": {
      "prompt": "1831年の鉄の輪を使った実験で、もう一方のコイルに電流が流れたのはどんなときでしょう？",
      "options": [
        "一方のコイルに同じ電流が流れ続けている間ずっと",
        "一方のコイルに電流を流し始めたとき",
        "コイルを置いて何もしないとき"
      ],
      "correct": 1,
      "explanation": "一方に電流を流し始めると磁気の状態が変わり、もう一方に短い間だけ電流が流れました。変化したときの観察が発見の手がかりです。"
    },
    "limit": {
      "statement": "絵の配線だけで実験を正確に再現できる。",
      "supported": false,
      "why": "想像図の配線は実物を再現したものではない。"
    },
    "transfer": "理科で予想と違う変化を見つけたら、何を記録する？",
    "sources": [
      {
        "name": "英国王立研究所：Michael Faraday's ring-coil apparatus",
        "url": "https://www.rigb.org/explore-science/explore/collection/michael-faradays-ring-coil-apparatus"
      },
      {
        "name": "英国王立研究所：Michael Faraday's generator",
        "url": "https://www.rigb.org/explore-science/explore/collection/michael-faradays-generator"
      }
    ]
  },
  {
    "id": "W14-02",
    "personId": "W14",
    "group": "science",
    "name": "ドミトリー・メンデレーエフ",
    "title": "周期表と未知の元素",
    "goal": "性質の共通点から規則を見つけ、予想と確認済みの事実を区別する。",
    "clues": [
      {
        "id": "cards",
        "label": "元素の情報カード",
        "fact": "元素の性質を比べ、情報を整理した。",
        "ask": "何を手がかりに並べる？",
        "answer": "元素の重さや性質の共通点。"
      },
      {
        "id": "gap",
        "label": "まだ分からない場所",
        "fact": "表の一部に未知の元素のための空欄を残した。",
        "ask": "空欄にはどんな意味がある？",
        "answer": "まだ発見されていない元素を予想した。"
      },
      {
        "id": "samples",
        "label": "物質の性質",
        "fact": "化学的性質の共通点も分類に重要だった。",
        "ask": "見た目だけで分類してよい？",
        "answer": "色だけでなく性質を資料で調べる。"
      },
      {
        "id": "notes",
        "label": "研究の記録",
        "fact": "予想は後の発見と比べられる。",
        "ask": "事実と予想はなぜ分ける？",
        "answer": "新しい結果と照らし合わせるため。"
      }
    ],
    "question": {
      "prompt": "メンデレーエフが元素の表に空欄を残したのはなぜでしょう？",
      "options": [
        "同じ種類の元素がなくなったから",
        "まだ見つかっていない元素があると考えたから",
        "表の見た目を整えるためだけ"
      ],
      "correct": 1,
      "explanation": "既知の元素の性質の規則性から未知の元素の存在を考え、後の研究で確かめられる予想を残しました。"
    },
    "limit": {
      "statement": "絵の瓶の色だけで中身の元素が分かる。",
      "supported": false,
      "why": "色だけでは元素を特定できない。"
    },
    "transfer": "身近な物を分類するとき、どんな共通点を使う？",
    "sources": [
      {
        "name": "英国王立化学会：Development of the periodic table",
        "url": "https://periodic-table.rsc.org/history/about"
      },
      {
        "name": "英国王立化学会：Finding the periodic table",
        "url": "https://www.rsc.org/news/2019/january/finding-the-periodic-table"
      },
      {
        "name": "Science History Institute：An Element of Order",
        "url": "https://www.sciencehistory.org/stories/magazine/an-element-of-order/"
      }
    ]
  },
  {
    "id": "064-03",
    "personId": "064",
    "group": "history",
    "name": "ナイチンゲール",
    "title": "統計で社会を変える",
    "goal": "数字と手紙の役割を読み取り、改善には協力が必要なことを考える。",
    "clues": [
      {
        "id": "ledger",
        "label": "病院の記録",
        "fact": "患者の状況や死因などを記録した。",
        "ask": "記録すると何を調べられる？",
        "answer": "病院で起きていることや課題。"
      },
      {
        "id": "diagram",
        "label": "統計の図",
        "fact": "報告に死亡率と死因を表す図が掲載された。",
        "ask": "図にするよさは？",
        "answer": "数字の違いを伝えやすくする。"
      },
      {
        "id": "letter",
        "label": "手紙と提案",
        "fact": "手紙で訓練された人員の不足を伝えた。",
        "ask": "手紙で何を伝えた？",
        "answer": "病院で必要な人員や支援。"
      },
      {
        "id": "reports",
        "label": "報告書と協力",
        "fact": "衛生委員会なども改善に関わった。",
        "ask": "どんな人の協力が大切？",
        "answer": "病院・衛生・支援に関わる人々。"
      }
    ],
    "question": {
      "prompt": "ナイチンゲールが数字を図にしたり、手紙を書いたりしたのはなぜでしょう？",
      "options": [
        "数字や文字をきれいに飾るためだけ",
        "病院で起きている問題を伝え、改善のための協力を求めるため",
        "一人ですべての病院の問題を解決できると示すため"
      ],
      "correct": 1,
      "explanation": "記録を分析して図で伝え、人員や環境の改善を求めました。衛生委員会や他の人々の取り組みも重要でした。"
    },
    "limit": {
      "statement": "想像図のグラフの数値は当時の実測値である。",
      "supported": false,
      "why": "実際の統計資料を確認する必要がある。"
    },
    "transfer": "学校の困りごとを伝えるとき、どんな記録や図を使う？",
    "sources": [
      {
        "name": "英国国立陸軍博物館：ナイチンゲールと病院の改善",
        "url": "https://www.nam.ac.uk/explore/florence-nightingale-lady-lamp"
      },
      {
        "name": "英国国立陸軍博物館：1855年の手紙",
        "url": "https://collection.nam.ac.uk/detail.php?acc=1968-07-293-9"
      },
      {
        "name": "ヨーク大学：Florence Nightingale’s statistical diagrams",
        "url": "https://www.york.ac.uk/depts/maths/histstat/small.htm"
      },
      {
        "name": "Science Museum Group Journal：A statistical campaign",
        "url": "https://journal.sciencemuseum.ac.uk/article/nightingale-and-martineau/"
      }
    ]
  },
  {
    "id": "002-02",
    "personId": "002",
    "group": "science",
    "name": "北里柴三郎",
    "title": "医学研究と人材育成",
    "goal": "観察・記録・人材育成が、次の研究を支えることを考える。",
    "clues": [
      {
        "id": "microscope",
        "label": "顕微鏡（けんびきょう）",
        "fact": "顕微鏡は肉眼で見えにくいものを観察する道具。",
        "ask": "観察する道具には何の役割がある？",
        "answer": "小さなものについて調べる手がかりを得る。"
      },
      {
        "id": "notebook",
        "label": "研究の記録",
        "fact": "観察したことと考えを分けて記録する。",
        "ask": "記録を残すよさは？",
        "answer": "見直したり、ほかの人と共有できる。"
      },
      {
        "id": "mentoring",
        "label": "研究者を育てる",
        "fact": "北里は多くの門下生を育てた。",
        "ask": "教えることは何につながる？",
        "answer": "知識や技術が次の人に伝わる。"
      },
      {
        "id": "books",
        "label": "知識を共有する",
        "fact": "医学科の創設にも力を注いだ。",
        "ask": "学ぶ場所を整える意味は？",
        "answer": "次の世代の研究の機会を支える。"
      }
    ],
    "question": {
      "prompt": "北里柴三郎が多くの研究者を育てたことには、どんな意味があったのでしょう？",
      "options": [
        "一人だけが知識を持ち続けるため",
        "知識や技術が次の世代へ伝わり、新しい研究につながるため",
        "すべての研究が同じ結果になるようにするため"
      ],
      "correct": 1,
      "explanation": "研究を支える人が増え、学んだ知識や技術が受け継がれると、次の研究や社会への貢献につながります。"
    },
    "limit": {
      "statement": "絵にいる若い研究者の名前が分かる。",
      "supported": false,
      "why": "想像図の人物は特定の門下生ではない。"
    },
    "transfer": "学んだことを次の学年に伝えるなら、何を残す？",
    "sources": [
      {
        "name": "北里大学薬学部：学祖 北里柴三郎",
        "url": "https://www.kitasato-u.ac.jp/pharm/faculty/kitasato/"
      },
      {
        "name": "北里柴三郎記念博物館：北里柴三郎の門下生",
        "url": "https://www.kitasato.ac.jp/jp/kinen-shitsu/shibasaburo/pupils/index2.html"
      },
      {
        "name": "学校法人北里研究所：創立者・北里柴三郎",
        "url": "https://www.kitasato.ac.jp/kitasato/"
      },
      {
        "name": "国立国会図書館：近代日本人の肖像 北里柴三郎",
        "url": "https://www.ndl.go.jp/portrait/datas/259"
      }
    ]
  },
  {
    "id": "N29-02",
    "personId": "N29",
    "group": "art",
    "name": "葛飾応為",
    "title": "夜の光と影",
    "goal": "光と影の表現を比べ、明暗が形や夜の雰囲気を伝えることを考える。",
    "clues": [
      {
        "id": "lantern",
        "label": "提灯（ちょうちん）",
        "fact": "提灯などは光のもとになる。",
        "ask": "絵を見るとき何を探す？",
        "answer": "光がどこから来るか。"
      },
      {
        "id": "lit",
        "label": "光に照らされた面",
        "fact": "光が当たる面と暗い面では明るさが違う。",
        "ask": "明暗の違いで何が伝わる？",
        "answer": "ものの形や奥行き。"
      },
      {
        "id": "silhouette",
        "label": "影になった人の形",
        "fact": "背景が明るく人物が暗いと輪郭が目立つ。",
        "ask": "暗い人の形から何が分かる？",
        "answer": "輪郭や姿勢の手がかり。"
      },
      {
        "id": "contrast",
        "label": "夜の明暗の対比",
        "fact": "暗い部分を残すと明るい部分が目立つ。",
        "ask": "夜を描く工夫は？",
        "answer": "光の当たる場所と影を描き分ける。"
      }
    ],
    "question": {
      "prompt": "夜の絵で、光が当たる場所をより印象的に見せるには、どんな工夫が役立つでしょう？",
      "options": [
        "すべての場所を同じ明るさにする",
        "明るい部分と暗い部分を比べて描く",
        "暗い部分をすべて消してしまう"
      ],
      "correct": 1,
      "explanation": "光が当たる部分と影を描き分けると、光の位置やものの形、夜の雰囲気が伝わります。明暗の対比は応為の作品を読み解く手がかりの一つです。"
    },
    "limit": {
      "statement": "想像図は応為が描いた現存作品そのものである。",
      "supported": false,
      "why": "原作は美術館の資料で確認する。"
    },
    "transfer": "夜の絵を描くなら、どこを明るく、どこを暗くする？",
    "sources": [
      {
        "name": "太田記念美術館：葛飾応為「吉原格子先之図」作品解説（原作を見る）",
        "url": "https://www.ukiyoe-ota-muse.jp/collection/list05/"
      },
      {
        "name": "太田記念美術館：肉筆画の魅力",
        "url": "https://www.ukiyoe-ota-muse.jp/yoshiwarakoushi/"
      },
      {
        "name": "太田記念美術館：夜景の系譜（2026年展覧会）",
        "url": "https://www.ukiyoe-ota-muse.jp/katsushikaoi2026/"
      }
    ]
  },
  {
    "id": "N16-02",
    "personId": "N16",
    "group": "science",
    "name": "吉野彰",
    "title": "電池の発明を支える工夫",
    "goal": "先行研究・試作・評価のつながりから発明の工夫を考える。",
    "clues": [
      {
        "id": "materials",
        "label": "電極の材料",
        "fact": "先行研究の正極材料と炭素を使った負極材料を組み合わせた。",
        "ask": "発明に先人の研究はどう役立つ？",
        "answer": "得られた知識を新しい材料の組み合わせに生かせる。"
      },
      {
        "id": "prototype",
        "label": "電池の原型（げんけい）",
        "fact": "1985年、電池の原型が完成した。",
        "ask": "原型を作る意味は？",
        "answer": "研究した考えを形にし、確かめる手がかりにする。"
      },
      {
        "id": "testing",
        "label": "計測と評価（ひょうか）",
        "fact": "性能や安全性を確かめ、改良を重ねる。",
        "ask": "試作した後には何が必要？",
        "answer": "性能や安全性を評価する。"
      },
      {
        "id": "notes",
        "label": "研究の記録と協力",
        "fact": "多くの研究者と技術者の成果が実用化につながった。",
        "ask": "協力の意味は？",
        "answer": "研究成果や技術を受け継ぎ、改良できる。"
      }
    ],
    "question": {
      "prompt": "吉野彰らの電池の研究から、発明についてどんなことが分かるでしょう？",
      "options": [
        "発明は必ず一人だけで完成する",
        "材料や性能を調べる必要はない",
        "先に得られた知識を組み合わせ、試作や評価を重ねることが大切"
      ],
      "correct": 2,
      "explanation": "吉野らは先行研究の成果と炭素材料を組み合わせて電池の原型を作り、その後も多くの人の改良で実用化が進みました。"
    },
    "limit": {
      "statement": "絵の瓶を見れば材料の種類が特定できる。",
      "supported": false,
      "why": "材料は確認済み資料で確かめる。電池を分解しない。"
    },
    "transfer": "身近な発明で、どんな人の工夫が重なっているか調べよう。",
    "sources": [
      {
        "name": "科学技術振興機構：吉野彰氏の講演（2019年）",
        "url": "https://scienceportal.jst.go.jp/stories/20191101_01/"
      },
      {
        "name": "旭化成：吉野彰の研究成果",
        "url": "https://www.asahi-kasei.com/jp/asahikasei-brands/yoshino"
      },
      {
        "name": "経済産業省：2020年版ものづくり白書",
        "url": "https://www.meti.go.jp/report/whitepaper/mono/2020/honbun_html/honbun/103031.html"
      }
    ]
  },
  {
    "id": "N27-02",
    "personId": "N27",
    "group": "art",
    "name": "与謝蕪村",
    "title": "文章と絵で旅を伝える",
    "goal": "文章と絵を組み合わせた作品から文化の継承を考える。",
    "clues": [
      {
        "id": "book",
        "label": "文章を読む",
        "fact": "蕪村は芭蕉の紀行文を書き写した。",
        "ask": "どの人の文章を受け継いだ？",
        "answer": "松尾芭蕉の『奥の細道』。"
      },
      {
        "id": "tools",
        "label": "筆と硯（すずり）",
        "fact": "書や絵を紙に表す道具が使われる。",
        "ask": "筆や硯には何の役割がある？",
        "answer": "文字を書いたり絵を描いたりする。"
      },
      {
        "id": "composition",
        "label": "文章と挿絵（さしえ）",
        "fact": "1778年の作品は文章に関連する絵を添えている。",
        "ask": "文章と絵を組み合わせるよさは？",
        "answer": "言葉と風景などの表現を読み比べられる。"
      },
      {
        "id": "scroll",
        "label": "巻物の形",
        "fact": "京都国立博物館所蔵の作品は二巻。",
        "ask": "巻物はどう鑑賞する？",
        "answer": "少しずつ開きながら文章や絵を見る。"
      }
    ],
    "question": {
      "prompt": "蕪村は芭蕉の旅の文章をどのように受け継ぎましたか？",
      "options": [
        "芭蕉といっしょに旅をした",
        "芭蕉の文章を書写して絵を添えた",
        "芭蕉の文章をすべて消して絵だけにした"
      ],
      "correct": 1,
      "explanation": "蕪村が生まれたのは芭蕉が亡くなった後です。文章と挿絵を組み合わせた作品によって、先人の文化を受け継いだことを調べられます。"
    },
    "limit": {
      "statement": "芭蕉と蕪村が直接一緒に旅をした。",
      "supported": false,
      "why": "蕪村は芭蕉が亡くなった後に生まれた。"
    },
    "transfer": "好きな文章の一場面を絵にするなら、何を描く？",
    "sources": [
      {
        "name": "京都国立博物館：奥之細道図（1778年、二巻）",
        "url": "https://knmdb.kyohaku.go.jp/980.html"
      },
      {
        "name": "e国宝：奥の細道図（作品全体と部分）",
        "url": "https://emuseum.nich.go.jp/detail?content_base_id=100981"
      },
      {
        "name": "国指定文化財等データベース：紙本淡彩奥の細道図",
        "url": "https://kunishitei.bunka.go.jp/heritage/detail/201/2290"
      }
    ]
  },
  {
    "id": "J23-02",
    "personId": "J23",
    "group": "art",
    "name": "観阿弥・世阿弥",
    "title": "舞台と伝書に残る芸",
    "goal": "実演と伝書の役割を区別して文化の継承を考える。",
    "clues": [
      {
        "id": "movement",
        "label": "演者の動き",
        "fact": "『花鏡』には体の使い方や演技の考え方が残る。",
        "ask": "演技について何を学べる？",
        "answer": "体の使い方や演技の心得。"
      },
      {
        "id": "observe",
        "label": "稽古（けいこ）を見る人",
        "fact": "世阿弥は自分の舞を客観的にとらえる考えを説いた。",
        "ask": "演じる人と見る人の視点はどう違う？",
        "answer": "外から見た姿を考える手がかりになる。"
      },
      {
        "id": "record",
        "label": "筆で心得を記録する",
        "fact": "芸の心得を文章にも残した。",
        "ask": "書くことにはどんなよさがある？",
        "answer": "後から読み返すことができる。"
      },
      {
        "id": "books",
        "label": "受け継がれる伝書（でんしょ）",
        "fact": "『風姿花伝』『花鏡』などの伝書がある。",
        "ask": "書物は次の世代にどう役立つ？",
        "answer": "芸の心得を学び直す手がかりになる。"
      }
    ],
    "question": {
      "prompt": "世阿弥が舞台のくふうを伝書に残したことから、どんなことが分かるでしょう？",
      "options": [
        "実演をする必要がなくなった",
        "書物は後の人が芸の心得を読み返す手がかりになる",
        "書物を読めば昔の舞台のすべてが分かる"
      ],
      "correct": 1,
      "explanation": "『風姿花伝』や『花鏡』には演技や稽古の考え方が残されています。実演と書物の両方が学びを伝える手がかりになります。"
    },
    "limit": {
      "statement": "想像図の舞の型は室町時代の実演と一致する。",
      "supported": false,
      "why": "具体的な型や衣装は別の史料で確かめる。"
    },
    "transfer": "得意なことを次の人に教えるため、どんな記録を残す？",
    "sources": [
      {
        "name": "日本芸術文化振興会：能楽の大成と発展",
        "url": "https://www2.ntj.jac.go.jp/unesco/noh/jp/history/history2.html"
      },
      {
        "name": "文化デジタルライブラリー：花伝（風姿花伝）",
        "url": "https://www2.ntj.jac.go.jp/dglib/contents/learn/edc9/zeami/gyouseki/kaden01.html"
      },
      {
        "name": "文化デジタルライブラリー：花鏡",
        "url": "https://www2.ntj.jac.go.jp/dglib/contents/learn/edc9/zeami/gyouseki/kakyou01.html"
      }
    ]
  },
  {
    "id": "N31-02",
    "personId": "N31",
    "group": "history",
    "name": "高杉晋作",
    "title": "海外視察の記録を読む",
    "goal": "海外視察の記録から、書き手の観察と考えを区別する。",
    "clues": [
      {
        "id": "ships",
        "label": "川を行き交う船",
        "fact": "『遊清五録』には上海への航海の記録がある。",
        "ask": "航海の記録から何を調べられる？",
        "answer": "旅で通った場所や記された出来事。"
      },
      {
        "id": "port",
        "label": "港で働く人々",
        "fact": "港では人や物の移動を観察する視点がある。",
        "ask": "港で何に注目するとよい？",
        "answer": "船、人、荷物などの移動。"
      },
      {
        "id": "observer",
        "label": "旅先を観察する人",
        "fact": "1862年に幕府の貿易視察の一行として上海へ渡った。",
        "ask": "旅先で見たことをどう確かめる？",
        "answer": "残された記録や別の資料を読む。"
      },
      {
        "id": "journal",
        "label": "旅の記録を残す",
        "fact": "『遊清五録』には航海や滞在の記録が収められる。",
        "ask": "日記を読むとき何を区別する？",
        "answer": "日付・場所・出来事と書き手の考え。"
      }
    ],
    "question": {
      "prompt": "高杉晋作の旅の記録を読むとき、どんなことに気をつけるとよいでしょう？",
      "options": [
        "日記だけで当時の上海のすべてが分かる",
        "想像図を当時の写真と同じように扱う",
        "記録した出来事と書き手の考えを区別し、別の資料とも比べる"
      ],
      "correct": 2,
      "explanation": "旅の日記は書き手の観察を知る手がかりです。他の立場の記録や地図などとも比べると、資料から分かることと分からないことを考えられます。"
    },
    "limit": {
      "statement": "一人の日記で当時の上海のすべてが分かる。",
      "supported": false,
      "why": "ほかの立場の記録や地図も必要。"
    },
    "transfer": "初めての場所を見学するとき、どんな記録を残したい？",
    "sources": [
      {
        "name": "国立国会図書館レファレンス協同データベース：高杉晋作の「遊清五録」（山梨県立図書館）",
        "url": "https://crd.ndl.go.jp/reference/detail?page=ref_view&id=1000001216"
      },
      {
        "name": "国立国会図書館サーチ：遊清五録 現代語訳（2025年刊）",
        "url": "https://ndlsearch.ndl.go.jp/books/R100000137-I06A0000000000972031K"
      }
    ]
  },
  {
    "id": "J69-02",
    "personId": "J69",
    "group": "history",
    "name": "久坂玄瑞",
    "title": "手紙から学びの旅を調べる",
    "goal": "差出人・宛先・日付・出来事を手がかりに書簡を読み解く。",
    "clues": [
      {
        "id": "travel",
        "label": "旅の支度",
        "fact": "江戸への遊学の途中で師に手紙を送った。",
        "ask": "誰に送った手紙？",
        "answer": "吉田松陰。"
      },
      {
        "id": "road",
        "label": "旅先の風景",
        "fact": "阿月から遠崎の妙円寺を訪ね、岩国へ向かう予定を記した。",
        "ask": "地名は何を調べる手がかり？",
        "answer": "旅で通った場所や次の予定。"
      },
      {
        "id": "tools",
        "label": "筆と硯（すずり）",
        "fact": "現存する書簡は紙に墨で書かれた資料。",
        "ask": "何が現存資料なのかな？",
        "answer": "保存されている実際の書簡。"
      },
      {
        "id": "letter",
        "label": "手紙の記録",
        "fact": "安政5年2月24日（当時の暦）付の久坂玄瑞書簡。",
        "ask": "日付・差出人・宛先から何が分かる？",
        "answer": "誰から誰へいつ送られたか。"
      }
    ],
    "question": {
      "prompt": "残された手紙を調べるとき、どんなことを手がかりにするとよいでしょう？",
      "options": [
        "想像図の文字を本物の手紙として読む",
        "差出人・宛先・日付・書かれた出来事を資料で確かめる",
        "一通の手紙だけでその人の人生のすべてが分かる"
      ],
      "correct": 1,
      "explanation": "手紙は書いた人や受け取る人、旅の出来事を知る手がかりになります。ほかの資料とも比べ、分かることと分からないことを区別しましょう。"
    },
    "limit": {
      "statement": "想像図の文字が現存書簡の筆跡である。",
      "supported": false,
      "why": "実際の筆跡は所蔵資料で調べる。"
    },
    "transfer": "見学の報告を先生に送るなら、どんな情報を伝える？",
    "sources": [
      {
        "name": "文化遺産オンライン：久坂玄瑞書簡（萩博物館所蔵）",
        "url": "https://api.online.bunka.go.jp/heritages/detail/76122"
      },
      {
        "name": "幕末維新関係資料等データベース：久坂玄瑞書簡",
        "url": "https://isinsi.jp/database/items/item_detail/12262/"
      }
    ]
  }
];
if(typeof module==='object'&&module.exports)module.exports=data;else root.IJIN_SCENE_WORKSHEETS=data;
})(typeof window==='object'?window:globalThis);
