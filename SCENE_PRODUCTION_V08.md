# 画像登録手順・場面 v08

- 生成済み：与謝蕪村 N27-02。登録用ZIP `ijin_scene_pack_v08.zip`（4,275,019 bytes、原本1・全景WebP1・部分WebP4・台帳2ファイル）。画像は開発レビュー用で正式承認されていない。
- GitHub Web画面で **rebuild/learning-metan-20261209** ブランチのルートに、このZIPをそのままアップロードする。展開しない。mainへはアップロードしない。
- GitHub Actions「Import versioned portrait and scene packs」が固定台帳とZIPを検証し、画像をreview_pendingの状態で取り込む。今回はZIP自体のGitHub転送を行っていないため取り込みは未実行。
- 既存の場面パックv01～v07も同様に登録可能になった。肖像画v08・v1202の手順はPORTRAIT_PACK_V12.md。未承認画像を表示する設定にはしない。
- 史料と図像の妥当性、権利を担当者が確認してから既存承認コマンドを利用する。確認が不十分なら承認しない。
