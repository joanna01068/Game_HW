# 超級浣熊羊 · Ultimate Sheep Raccoon

2D 單車建造與特技競速遊戲。使用 Phaser 3、JavaScript、Vite 與 Web Audio API，在桌面瀏覽器遊玩。

## 本機啟動

需要 Node.js 22.12 以上版本及 npm。

```sh
npm ci
npm run dev
```

開啟終端機顯示的網址，通常是 http://127.0.0.1:5173/ 。

```sh
npm test
npm run build
npm run preview
```

建置結果位於 dist/。預覽網址由終端機顯示。

## 玩法

- 派對競速從五件物件中選一件，移動滑鼠預覽，R 或右鍵旋轉，左鍵放置。
- 1P 使用 A/D 或左右方向鍵煞車與加速，W、上方向鍵或空白鍵跳躍。空中長按跳躍鍵開傘，下落時可使用。
- 空中左右操作旋轉車身。派對模式累積 400 分爭取總冠軍，全員完賽時取消完賽基礎與首名加分。
- 大廳可開啟本機雙人並選擇 2P 角色。2P 使用 J/L 和 I。
- 金幣計時賽為單人模式，挑戰收集八枚金幣。
- M 切換音效。

## 上傳 GitHub

將本資料夾的檔案放到你自己的 GitHub 儲存庫根目錄。保留 package.json、package-lock.json、src/、tests/、index.html、vite.config.js 及 .gitignore。不要上傳 node_modules/ 或 dist/，兩者可由指令重新產生。

若儲存庫是空的，可在此資料夾開啟終端機，將下方網址換成你的儲存庫網址。

```sh
git init
git add .
git commit -m "Add Ultimate Sheep Raccoon game"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

已有遠端或既有提交的儲存庫請先核對 git remote -v 與 git status，避免覆蓋既有內容。上傳原始碼後，訪客可依本機啟動方式執行。GitHub Pages 靜態部署需另外設定。

## 專案結構

- src/main.js 建立 Phaser 場景並綁定操作。
- src/game.js 管理遊戲狀態、回合、計分與介面。
- src/physics.js 處理斜坡、跳躍、碰撞及 AI。
- src/levels.js 定義賽道物件與關卡。
- src/art.js 使用 Canvas 繪製角色、背景與機關。
- src/audio.js 使用 Web Audio API 合成音效與循環音樂。
- tests/ 包含 Node.js 自動測試。
- GDD.md、WORKFLOW.md、ART_BIBLE.md、VFX_DESIGN.md 和 GAME_BALANCE.md 記錄設計與實作。

## 實作與驗證範圍

Phaser 負責場景與更新，既有 Canvas 繪圖透過 Phaser Canvas Texture 顯示。斜坡使用自訂表面與碰撞計算，適合此遊戲的曲線地形。素材以程式繪製，無需額外圖片或音檔。

已測試建置、Node.js 物理與狀態流程，並在瀏覽器檢查標題、派對選物、放置、倒數、金幣模式與大廳。完整雙人通關與人工遊玩平衡仍需實際玩家驗收。第三方美術及特效 Skills 尚未安裝或驗證。

## 發布可遊玩的 GitHub Pages 網址

專案已包含 .github/workflows/pages.yml。將原始碼推送到 GitHub 的 main 分支後，工作流程會測試、建置並發布 dist/。

1. 在 GitHub 儲存庫開啟 Settings → Pages。
2. 在 Build and deployment 的 Source 選擇 GitHub Actions。
3. 在 Actions 查看 Publish game to GitHub Pages 的執行結果。若首次推送時尚未啟用 Pages，設定後可用 Run workflow 手動執行。
4. 成功後，Pages 頁面會顯示遊戲網址，格式通常為 https://你的帳號.github.io/儲存庫名稱/ 。

vite.config.js 已設定相對路徑，支援儲存庫子路徑。請勿直接上傳 ZIP 檔代替解壓縮後的原始碼。Pages 網站通常可公開存取，請先確認適合公開的內容及素材權利。
