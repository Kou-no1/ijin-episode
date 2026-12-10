# 肖像画 累積パック v09（2026-12-10）

先行9人（12人中75%）：伊能忠敬、北里柴三郎、渋沢栄一、ナイチンゲール、アンネ・フランク、葛飾応為、杉原千畝、山中伸弥、吉野彰。原本9枚・WebP27枚・メタデータ9件。すべて試作・正式公開未承認。原本1122×1402px、派生960×1200・240×240・480×600。

## 登録
- GitHubブラウザーアップロードの25 MiB/ファイル上限に対応し、8人分 v08（23,623,937 bytes）と吉野彰差分 v0901（2,954,054 bytes）を使用する。既に8人分を登録していれば差分だけでよい。
- 9人分の累積 v09（26,577,182 bytes）はローカル保管・CLI取り込み用。ブラウザーからのアップロードには使用しない。
- 各ZIPは固定台帳と照合する。既存素材を上書きせず、承認manifestを変更しない。実際の画像ファイルのGitHub転送・Actions実行は未完了。
- ローカルCLI: python scripts/import-portrait-pack.py ijin_portrait_pack_v09.zip --import

## レビューと検証
ローカルで実ZIPの全36画像をデコードし、形式・寸法・SHA-256・メタデータ・CRCを照合。旧版40素材ファイルをバイト単位で維持。差分版も照合。以前のレビューHTMLでは版番号の文字列置換がBase64に混入し得る問題を発見。今回は正本ZIPから全9人物のHTMLを再構築して27埋め込みWebPのSHA-256一致を確認した。今後の再発防止として scripts/build-portrait-review.py を追加した（この新規リポジトリ版スクリプト自体の実行テストは別途必要）。
python scripts/build-portrait-review.py ijin_portrait_pack_v09.zip review-v09.html

## 吉野彰の資料
ノーベル賞公式：https://www.nobelprize.org/prizes/chemistry/2019/yoshino/facts/
産総研：https://www.aist.go.jp/aist_e/nobel_prize/yoshino_chemistry_e.html
OIST：https://www.oist.jp/image/dr-akira-yoshino
生成画の円筒形電池とノートは教育用の演出であり、実験装置の史実復元ではない。肖像画の容貌・商用利用・権利の正式確認、実機ブラウザー、音声実生成、公開は未完了。残りは赤崎勇・小柴昌俊・梶田隆章。
