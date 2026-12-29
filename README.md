# ワンオペ爆速ドリンク場（ノンアル充実版）

金曜夜の居酒屋カウンターを舞台にした60秒スコアアタックゲームです。

## フォルダ階層

```text
one-ope-drink-bar/
├── index.html              # 画面構造（HTML）
├── README.md               # 起動手順・設定ガイド
├── css/
│   └── style.css           # カスタムスタイル・アニメーション
└── js/
    ├── firebase-config.js  # Firebase 接続設定（未設定時はローカル保存）
    ├── drinks.js           # ドリンク8種（SVG含む）・称号マスタ
    ├── sound.js            # Web Audio API 効果音エンジン
    ├── ranking.js          # ランキング管理（Firebase / localStorage 両対応）
    └── main.js             # ゲームループ・注文生成・UI描画・操作処理
```

## VS Code での起動方法

ES Modules（`<script type="module">`）を使用しているため、ローカルサーバー経由で開いてください。

### 方法1：Live Server 拡張機能（おすすめ）
1. VS Code で `one-ope-drink-bar` フォルダを開く
2. 拡張機能 **Live Server** をインストール
3. `index.html` を右クリック → **Open with Live Server**

### 方法2：コマンドから起動
```bash
npx serve .
# または Python がある場合
python -m http.server 5500
```

## オンラインランキングを有効にする手順

初期状態では `js/firebase-config.js` の `FIREBASE_CONFIG` が `null` になっているため、ブラウザ内の **ローカルランキング（localStorage）** で動作します。

1. Firebase Console で新規プロジェクトを作成
2. **Authentication** → ログイン方法 → **匿名（Anonymous）** を有効化
3. **Firestore Database** を作成
4. プロジェクト設定からウェブアプリを追加し、発行された `firebaseConfig` を `js/firebase-config.js` に貼り付け
