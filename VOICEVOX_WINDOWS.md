# 四国めたん音声の生成・点検（Windows）
本番反映前の作業。ブラウザー側の自動合成・他の声への切替は使用しない。
1. 公式のVOICEVOX https://voicevox.hiroshiba.jp/ をインストールして起動する（エンジン http://127.0.0.1:50021）。
2. Node.js 18以上とFFmpegをインストールし、コマンドプロンプトのPATHに入れる。
3. 開発ブランチの ZIP を取得し展開。ルート内の scripts/voicevox-windows.cmd をダブルクリック。
4. 1を選びサンプルを生成。audio/001-01-*.mp3を試聴し、固有名詞・アクセント・速度・読みを確認する。
5. 2を選ぶと全317話を順に生成。既存の正しいファイルはスキップするので中断後に再開できる。
6. 試聴済みの話だけ、ルートで node scripts/generate-metan.cjs --approve 001-01 のようにIDを指定して承認する。承認コマンドは人間による試聴の記録であり、自動的な品質保証ではない。
7. node scripts/generate-metan.cjs --report で未生成・要試聴を確認。--check-release で全件の生成・ハッシュ・試聴承認を検査する。
音源や本文を変更した場合は再生成し再試聴する。未生成・不整合・未試聴承認の場合は準備中と表示する。`--report-json` は全話の生成・承認・未生成・不整合を機械可読で出力する（合成しない）。`--check-release` は全話専用で、個別IDやサンプル指定を受け付けない。実際の生成と試聴、公開は未実施。音声規約 https://www.zunko.jp/con_ongen_kiyaku.html と https://github.com/VOICEVOX/voicevox_resource/blob/main/engine/README.md を確認。クレジット VOICEVOX:四国めたん を表示する。
