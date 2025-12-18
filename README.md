# Gravity Storage 🪐
**Solar System File Visualizer**

PC内のフォルダ構成を「太陽系」に見立てて3D視覚化するアプリケーションです。
フォルダは恒星（太陽）、ファイルは惑星として表現され、その「重力（サイズ）」を感じながら探索できます。

![Screenshot](./screenshot.png) <!-- スクリーンショットがあれば -->

## 🌌 特徴
- **惑星メタファー**: ファイルの種類（拡張子）ごとに異なる惑星として表示されます。
    - 🪐 **木星 (Jupiter)**: 動画ファイル（巨大なガス惑星）
    - 🌍 **地球 (Earth)**: 画像ファイル（生命の星）
    - 🪐 **土星 (Saturn)**: 音声ファイル（リング持ち）
    - ❄️ **天王星 (Uranus)**: 圧縮ファイル（氷の惑星）
    - 🔥 **火星 (Mars)**: 実行ファイル
    - 🌑 **月 (Moon)**: その他テキストファイルなど
- **サイズと重力**: ファイルサイズが大きいほど、惑星も巨大に描画されます。
- **3D探索**: マウス操作で宇宙空間を回転・ズームし、フォルダをクリックすることで内部の星系へ移動（ドリルダウン）できます。

## 🛠 技術スタック
- **Frontend**: React (TypeScript), Vite
- **3D Library**: Three.js, React Three Fiber (@react-three/fiber)
- **Backend**: Python (FastAPI)

## 🚀 起動方法

### 簡単な起動
ルートディレクトリに含まれている `start_app.bat` をダブルクリックすると、サーバーとブラウザが自動的に起動します。

### 手動起動
**Backend**
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

**Frontend**
```bash
cd frontend
npm install
npm run dev
```
ブラウザで `http://localhost:5173` にアクセスしてください。

## 📦 ライセンス
MIT License
