# galuno
One day.One object.

## 開発環境

Node.js 24 と npm が必要です。nvm を使う場合は `nvm use` でバージョンを合わせられます。

```sh
npm ci
npm run dev
```

開発サーバーはファイルの変更時に再起動します。起動後は次のコマンドで確認できます。

```sh
curl -fsS http://127.0.0.1:3000/health
```

ポートを変える場合は `PORT=3001 npm run dev`、別のインターフェースで待ち受ける場合は `HOST=0.0.0.0 npm run dev` を使います。通常起動は `npm start` です。

## テスト

`npm test` で HTTP の統合テストを実行します。GitHub Actions は push と pull request で `npm ci` と `npm test` を実行します。
