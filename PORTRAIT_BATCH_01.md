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
