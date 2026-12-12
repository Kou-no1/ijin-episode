# 場面イラスト Phase 4A
- 試作：伊能忠敬 032-02「一人では完成しなかった日本地図」。原画1536×1024、全景WebP1枚、切り出し4枚。切り出しは元画像の画素範囲を保持し、超解像や生成し直しはしない。
- 学び：距離、方角、測量地点の目印、記録。理解度クイズ・参考資料を追加。資料は測量方法の説明であり、描かれた器具や場所・人物の復元を証明するものではない。
- 固定台帳 assets/scenes/scene-pack-v01.json。公開manifestは空で開始。確認済み素材だけ表示。
- 登録キットの外側ZIPを解凍し、内部の3ZIP（肖像v08、肖像v1202、場面v01）を開発ブランチのルートにアップロードする。各25MiB以下。画像の直接転送・実Actions実行は未実施。
- ローカル検証: python scripts/import-scene-pack.py ijin_scene_pack_v01.zip
- 取り込み: python scripts/import-scene-pack.py ijin_scene_pack_v01.zip --import
- 史料との整合性・衣装・器具・権利の確認が完了した担当者だけが python scripts/import-scene-pack.py --approve 032-02 --reviewer 担当者名 --historical-confirmed --rights-confirmed を実行する。その後 --check で整合性を確認する。未確認の承認は行わない。
- 次の場面候補：赤崎勇（青色LED研究）、ナイチンゲール（統計資料）、葛飾応為（光と影の観察）、北里柴三郎（細菌研究）。図像と本文の対応・根拠を確認してから制作する。
