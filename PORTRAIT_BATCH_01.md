# 肖像画バッチ01（レビュー準備完了）
生成した単独肖像：伊能忠敬（032）、北里柴三郎（002）。原本はいずれも1122×1402px、派生WebPは詳細960×1200、一覧240×240、比較480×600。元画像を拡大せず、ハッシュと寸法を確認済み。生成された集合画像は採用対象外。
バイナリはこのコミットに含めず、別途作成済みの ijin_portrait_batch01_review.zip に格納。実際にリポジトリへ登録された画像は0件、承認済みも0件。assets/portraits/batch-01.json は登録予定のファイルとハッシュを記録する台帳で、表示manifestではない。
## 取り込み
Python + Pillow が必要。開発ブランチのルートで：
```sh
python scripts/import-portrait-batch.py /path/to/ijin_portrait_batch01_review.zip
python scripts/import-portrait-batch.py /path/to/ijin_portrait_batch01_review.zip --import
python scripts/prepare-portraits.py --check
```
取り込みは既存フォルダを上書きせず、公開manifestに触れない。試作画の容貌・時代考証・小物・権利を確認してから、PORTRAIT_PRODUCTION.md の承認手順へ進む。伊能忠敬の地図や測量器具、北里柴三郎の研究小物は生成画の演出で、史料そのものではない。販売用A4原画に必要な解像度は別途検証する。

## ZIPを直接アップロードする方法（今回追加）
GitHubの開発ブランチのルートに、ファイル名を変えず ijin_portrait_batch01_review.zip をアップロードしてください。専用のGitHub Actionsは、このブランチへのこのZIPのpushだけで起動し、既存台帳のSHA-256・寸法・メタデータを照合してから、2人分の画像とメタデータ計10ファイルを開発ブランチへコミットします。承認manifest、main、既存のデータは変更しません。既存素材があるときは一致する場合だけ成功し、上書きしません。GitHub Actionsが有効で書込権限が必要です。実際のActions実行はZIPアップロード後となり、現時点では未検証です。
レビュー専用の portrait-review.html で3種のサイズを確認できます。ローカルで開く場合はZIP内の assets/portraits 以下も同じフォルダに展開してください。画像未登録時は明示的にエラー表示します。チェックは作業メモで、公開承認にはなりません。

## GitHub登録前にZIPを確認
portrait-zip-review.html を最新版Chrome/Edgeで開いてZIPを選ぶ。固定台帳と一致した場合のみ試作画像を表示し、外部への送信・公開承認・ファイル変更は行わない。
