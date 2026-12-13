# 競合調査

TASK-003 では、指定候補の公開掲載情報を照合した。App Store の記載は掲載内容として確認した。アプリの実機動作、配信地域全体、画面の類似性、名称・ロゴの商標は未検証。名称・ロゴ・コンセプト・機能・デザインの決定前に、該当箇所と出典を追加調査する。

| 候補 | 確認した内容・未検証事項 | 出典 |
| --- | --- | --- |
| Muuseo | 公式サイト候補は HTTP 403。日本の App Store 検索では該当掲載を確認できず、展示・所蔵品の機能は未検証。 | [サイト候補](https://muuseo.com/)・[日本の App Store 検索](https://itunes.apple.com/search?term=Muuseo&entity=software&country=jp&limit=12) |
| What We Saw | 同じお題の写真を共同の日誌に加えると掲載。一律のお題と任意参加の設計を比較する。 | [米国 App Store](https://apps.apple.com/us/app/what-we-saw-daily-photo-quest/id6797252874) |
| Shootbox | Shootbox by Shoebox は毎日共通のお題で写真1枚を撮ると掲載。投稿の締め切りと、参加を促す画面を比較する。 | [米国 App Store](https://apps.apple.com/us/app/shootbox-by-shoebox/id6760217170) |
| OneShotDally | 1日1テーマ・1枚の写真で、フォロワー数表示がないと掲載。投稿制限、お題、プロフィール表示を比較する。 | [米国 App Store](https://apps.apple.com/us/app/oneshotdally/id6779267798) |
| Rawly | RAWLY OU の Photo & Video Challenge は日替わりの撮影に利用者が勝者を決める仕組みがあると掲載。評価の設計を検討する際の比較対象。 | [米国 App Store](https://apps.apple.com/us/app/rawly-photo-video-challenge/id6776737104) |
| Today's Take | 米国 App Store の候補名検索で一致する掲載を特定できず、運営元と機能は未検証。 | [米国 App Store 検索](https://itunes.apple.com/search?term=Today%27s+Take&entity=software&country=us&limit=12) |
| Whaphotos | 米国 App Store の候補名検索で一致する掲載を特定できず、運営元と機能は未検証。 | [米国 App Store 検索](https://itunes.apple.com/search?term=Whaphotos&entity=software&country=us&limit=12) |

1日1件・日替わりのお題は複数候補で重なる。OneShotDally ではフォロワー数非表示も重なるため、実際の画面や公開プロフィールまで比較対象に含める。モノを軸にした自己表現と個人展示室については、所蔵品を扱うサービスも比較する。未特定の掲載は、運営元や配信地域が分かり次第再調査する。

## TASK-004 個人展示の比較

確認日 2026-12-10（UTC）。公式サイト、運営元の掲載情報、開発元の App Store 説明、公式ヘルプを参照。外観は資料で説明された表示形式を指す。実機の操作、細部の視覚的類似、商標は未検証。

| サービス | 展示構造・外観 | 分類・並べ替え | 公開範囲 | 評価 | 投稿導線 |
| --- | --- | --- | --- | --- | --- |
| Muuseo | 運営元は「クラウドミュージアム」「モノ日記」でコレクション等の投稿を説明。主催者資料は個人の収集品の展示を説明。現行画面・外観は未確認。 | 分類・並べ替えとも未確認。 | 公開設定の単位・既定値は未確認。 | 投稿・交流機能の記載あり。反応の種類・表示は未確認。 | Web 上の管理と投稿を確認。現行画面の手順は未確認。 |
| Shootbox | 個人の履歴は写真のカレンダー。お題はチケット風、写真カードを裏返すと詳細を表示。 | カレンダーは日付軸。コミュニティとフォロー中のフィードは直近7日をランダム表示。個人の分類・手動順は未確認。 | 他者の写真をフィードで閲覧可能。作品ごとの公開設定は未確認。 | いいね数をカード詳細に表示。 | 共通のお題に日付が変わるまでに1枚。カメラ・ライブラリに対応。 |
| What We Saw | 個人の写真コレクションと、お題単位の共同モザイク。写真単体とも切り替えられる。 | 共同展示はお題単位。個人の分類と並べ替えは未確認。 | 匿名の共同展示。承認済み投稿で公開時に共同ギャラリーの閲覧が解放される。個人展示の一般公開と設定は未確認。 | 写真への拍手。件数の表示や順位は未確認。 | 共通のお題を撮影し、締め切り前に提出。公開時に共同展示を閲覧。 |
| hobbyDB | 所有品管理と Showcase を分ける。個別アイテム表示、フォルダー表示ではリストと所属外の品を表示。 | 任意のリストと階層。フォルダー内でリストの表示位置を設定。個別作品の手動順は未確認。 | アイテムごとに公開／非公開。既定は公開で、公開品が Showcase に出る。リストも非公開にできる。 | 所有品管理に価格の推定値あり。来場者による作品評価は未確認。 | データベース検索結果・品目ページ・マーケットプレイスから所有品に追加。 |

- Muuseo の本体トップと /home は HTTP 403。運営元発表と企業 PR で機能の範囲を確認し、出展主催者の発表で展示用途を補足した。[運営元発表](https://www.atpress.ne.jp/news/277216) · [運営元の企業 PR](https://www.green-japan.com/company/6323/pr) · [主催者発表](https://prtimes.jp/main/html/rd/p/000000217.000009448.html) · [本体サイト](https://muuseo.com/)
- Shootbox の表示形式と投稿規則は開発元説明に基づく。[公式サイト](https://shootbox.app/) · [App Store](https://apps.apple.com/us/app/shootbox-by-shoebox/id6760217170)
- What We Saw の閲覧条件と拍手は開発元説明に基づく。[公式サイト](https://whatwesaw.hyperdesigned.dev/) · [App Store](https://apps.apple.com/us/app/what-we-saw-daily-photo-quest/id6797252874)
- hobbyDB の比較は公式ヘルプに基づく。[展示形式](https://www.hobbydb.com/help/showcase/folder-list-and-items-view) · [リスト](https://www.hobbydb.com/help/collection-management/how-to-create-and-manage-lists) · [公開設定](https://www.hobbydb.com/help/collection-management/collection-privacy-whats-public-and-whats-private) · [追加方法](https://www.hobbydb.com/help/collection-management/adding-to-your-collection) · [所有品管理](https://www.hobbydb.com/help/collection-management/collection-management)

個人の博物館という比喩は Muuseo と、展示の分類・階層は hobbyDB と重なる。日替わりのお題は両写真アプリと重なる。GALUNO の検証仮説は、任意のお題と1日1品を入口に、持ち物ごとの短い展示ラベルを積み重ねる体験。詳細は [個人展示室の設計案](EXHIBITION_DESIGN.md)。

## TASK-005 クラシックテーマ試作の再照合

確認日 2026-12-13（UTC）。承認済み runtime は、装飾壁・正方形の額装・台紙を選び、架空の持ち物9点を3列で展示する試作。以下は公開資料との照合結果。

- Muuseo の運営元発表は「クラウドミュージアム」での収集品投稿を記載。個人展示のコンセプトが重なる。本体 /home は引き続き 403 のため、現行画面、額縁・壁紙の機能、配色と配置の類似性は未確認。[運営元発表](https://www.atpress.ne.jp/news/277216) · [本体](https://muuseo.com/home)
- Shootbox は共通のお題をチケット風に表示し、プロフィールを投稿履歴として見せる。作品を複数並べる用途は近い。公式説明で確認した画面形式はチケット・写真カード・アーカイブ。[公式サイト](https://shootbox.app/)
- What We Saw は投稿の公開後に共同モザイクを見せる。写真が並ぶ点は共通し、公式説明で確認した展示単位は日替わりのお題。[公式サイト](https://whatwesaw.hyperdesigned.dev/)
- hobbyDB は個々の所有品またはフォルダーと未分類品を表示する。所有品の一覧展示が重なる。公式ヘルプではフォルダーと画像、公開設定を説明している。[公式ヘルプ](https://www.hobbydb.com/help/showcase/folder-list-and-items-view)

実機での画面比較、他の外観テーマ、名称・商標の抵触は未検証。上記は近接点の記録であり、商標や混同の有無の判定は TASK-001 に残す。

## TASK-006 実物写真展示の照合

確認日 2026-12-13（UTC）。写真への差し替えに伴い、3列の額装展示が既存サービスの表示形式とどう重なるかを再確認した。競合の画面・画像素材は使用していない。

- Muuseo は個人のコレクション展示という利用目的が近い。本体は HTTP 403 で、現行の額装・余白・3列配置との視覚比較は未確認。[本体](https://muuseo.com/home) · [運営元発表](https://www.atpress.ne.jp/news/277216)
- Shootbox は写真が並ぶ点が共通する。公式説明で確認した中心体験はお題カードと日付を軸にした写真アーカイブ。[公式サイト](https://shootbox.app/)
- What We Saw も複数の写真を並べる。公式サイトで確認した表示は共通のお題に対する参加者の写真モザイク。[公式サイト](https://whatwesaw.hyperdesigned.dev/)
- hobbyDB は所有品をまとめて閲覧できる点が近い。公式ヘルプで確認した選択肢はアイテム表示とリスト・フォルダー表示。[公式ヘルプ](https://www.hobbydb.com/help/showcase/folder-list-and-items-view)

公開資料の記述を比較した。現行アプリの実機検証と名称・商標の判断は未実施。

## TASK-007 作品詳細の照合

確認日 2026-12-13（UTC）。既存のクラシック装飾を使った作品詳細について、近い操作を公式資料と照合した。

- Muuseo は収集品の投稿・展示用途が近い。サイトが HTTP 403 のため、現行の作品詳細、額装切替、拡大操作、見た目の類似性は未確認。[本体](https://muuseo.com/home) · [運営元発表](https://www.atpress.ne.jp/news/277216)
- Shootbox は写真カードの裏面で詳細を示し、写真のピンチ拡大といいねを案内している。拡大・評価操作は重なる。GALUNO の試作では額装された展示品から詳細に入り、全画面では枠を外す。[開発元の説明](https://apps.apple.com/us/app/shootbox-by-shoebox/id6760217170)
- What We Saw は共同モザイクから個別写真を閲覧でき、写真に拍手を送れる。写真単体の閲覧と反応が重なる。[開発元の説明](https://apps.apple.com/us/app/what-we-saw-daily-photo-quest/id6797252874)
- hobbyDB は Showcase の個別アイテム表示やリスト・フォルダー表示を案内している。持ち物を個別に閲覧する用途が近い。[公式ヘルプ](https://www.hobbydb.com/help/showcase/folder-list-and-items-view)

競合の画面素材は使用していない。競合アプリの現行実機画面、外観の混同の有無、商標は未検証。

## TASK-008 投稿・編集の照合

確認日 2026-12-13（UTC）。開発元・運営元の公開資料から、写真選択、加工、投稿、展示の導線を比較した。

- Shootbox の開発元は撮影またはライブラリからの選択と、撮影前に見られるフィルム風の表現を案内。写真選択と外観のプレビューが重なる。GALUNO は額縁・台紙と一覧／詳細のプレビューに重点を置く。[公式サイト](https://shootbox.app/) · [App Store](https://apps.apple.com/us/app/shootbox-by-shoebox/id6760217170)
- What We Saw は共通のお題に沿って写真を投稿し、公開後にモザイクを閲覧する。写真を用意して展示へ進む点が近い。公式の公開説明で編集画面の配置や額縁・台紙の選択は確認できなかった。[公式サイト](https://whatwesaw.hyperdesigned.dev/)
- Snapseed の公式ヘルプは切り抜きや明るさなどの編集機能を案内している。画像加工の基本操作が重なる。GALUNO の加工は投稿試作内の調整項目として扱う。[公式ヘルプ](https://support.google.com/snapseed/answer/3112888?hl=en)
- Muuseo は収集品の投稿用途が近い。本体は HTTP 403 のため、現行の投稿・編集画面と具体外観は比較できなかった。[本体](https://muuseo.com/home) · [運営元発表](https://www.atpress.ne.jp/news/277216)

各サービスの実機操作による比較、外観の混同の有無、商標は未検証。競合の素材は使用していない。
