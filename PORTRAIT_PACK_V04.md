# 肖像画 累積パック v04

伊能忠敬・北里柴三郎・渋沢栄一・ナイチンゲールの4人分。原本4枚、WebP12枚、メタデータ4件。先行12人中4人を個別生成済み。すべて試作・レビュー待ち。画像のGitHub実体登録は未実施。

## 取り込み
開発ブランチのルートへ `ijin_portrait_pack_v04.zip` をアップロード。既存ワークフローをバージョン共通化したため、新規版の固定台帳 `assets/portraits/pack-vNN.json` と同名ZIPを登録すれば、同じ仕組みで処理する。任意ZIPの自己申告台帳は信用しない。将来のパックは最大24人・95MB以下で分割する。既存画像の差分は上書きせず停止。原本・派生・同一人物IDが変わらない承認済みメタデータは保持する。承認manifestは変更しない。
ローカルでは `python scripts/import-portrait-pack.py ijin_portrait_pack_v04.zip --import`。事前の `python scripts/import-portrait-pack.py ijin_portrait_pack_v04.zip` で検証のみ可能。

## 検証
ローカルPython/Pillowで実ZIP検証、旧v03からの初回展開、追加1人、再実行、承認メタデータ保持、既存画像改変拒否、未登録版拒否、ZIP内画像改変拒否の8ケースに合格。Actions実行・実ブラウザー・画像の史料照合・権利確認は未実施。本番mainと児童向け承認manifestは維持。

ナイチンゲールの史料：National Portrait Gallery, NPG x16140, Henry Hering, 1856年末〜1857年。https://www.npg.org.uk/collections/search/portrait/mw71193/Florence-Nightingale
書誌ページを確認しただけで、生成画の容貌や小物を史料に照合済みとはしない。
