# GALUNO TASKS
更新: 2026-12-11
運用: AGが承認、監督チャットが指示登録・検証、Codexが実行・報告。最新の READY TASK を取得し、完了後は WORK_REPORT.md に変更・テスト・未確認事項・コミットを記録する。既存指示と履歴を消さない。

## TASK-003 — 開発管理基盤整備
状態: DONE
作業報告: [WORK_REPORT.md](WORK_REPORT.md#task-003-開発管理基盤整備)
対象: main
TASK-001 名称・商標調査は未完了。TASK-002 リポジトリ作成・初期基盤はコミット 2d97b8f 確認済み。CI成功はCodex報告、監督側未検証。

### 作業
MASTER_INDEX.md、AGENTS.md、WORK_REPORT.md、docs/PRODUCT_SPEC.md、docs/DECISION_LOG.md、docs/COMPETITOR_RESEARCH.md、docs/ROADMAP.md を作成。TASKS.md は既存内容を保持して状態更新する。
### 基本仕様
GALUNO（暫定名称）、毎日育てる自分だけの美術館、モノを通じた自己表現。1日1品、毎日変わる任意のお題、公開プロフィールはユーザーネームのみ、フォロワー数非表示、ランダム表示、個人展示室、基本無料、広告主収益・アフィリエイト補助、日本語・英語、Web先行。コメント・DMは初期なし。広告はフィード内、強制・全画面なし。通報・ブロック・画像位置情報除去。投稿しない日の罰則なし。展示棚・評価の具体仕様は未確定。
### 厳守
名称・ロゴ・コンセプト・機能・デザインの決定前に既存サービスとの抵触・混同を調査し出典を記録。商標確認前に名称を正式採用しない。未承認事項を確定しない。競合候補 Muuseo、What We Saw、Shootbox、OneShotDally、Rawly、Today's Take、Whaphotos は出典を再確認し未検証を明示。既存基盤を維持。本体実装・公開は行わない。
### 完了条件
資料間の整合性確認、既存テスト実行、結果と未確認事項をWORK_REPORT.mdに記録、TASK状態更新、mainへ反映。次TASKは監督チャットが登録する。
