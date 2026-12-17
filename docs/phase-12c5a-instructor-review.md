# Gate 12C.5A 教師人工驗收表

**本階段待驗收。** Gate 12C.4G 的 20/20 已記錄。這次請優先判斷，牧牛旁是否讀得出成畦的田地，以及兩個街口是否從遠到近都自然。圖 01、05、14 的新增圖是幾何示意，最終判斷以實際步行為準。

## 在既有瀏覽器驗收

從 PowerShell 執行以下指令。只啟動綁定本機的網站，沒有自動開啟瀏覽器。把下列網址貼到已在使用的瀏覽器。按 Ctrl+C 可停止伺服器。

```powershell
Set-Location C:\Codex_program\into-the-paintings
node scripts/serve.mjs 8080 / .review-output/phase-12c5a/final/static
```

[直接看清明世界](http://127.0.0.1:8080/?painting=qingming-riverside) · [網站首頁](http://127.0.0.1:8080/)

一般站與 ZIP 使用寬版六區示意圖及空白作業清單。若要檢查原畫縮圖，請另開 PowerShell 在同一專案目錄啟動下列研究站，再於既有瀏覽器使用 [本機原畫版](http://127.0.0.1:8081/?painting=qingming-riverside)。

```powershell
node scripts/serve.mjs 8081 / .review-output/phase-12c5a/local-review
```

圖廊可直接在既有瀏覽器按 Ctrl+O 選擇下列第一個檔案。第二個檔案是完整歷史圖錄。也可將 PowerShell 輸出的本機 URI 貼進網址列。

```powershell
([uri](Resolve-Path -LiteralPath .review-output\phase-12c5a\gallery\index.html).Path).AbsoluteUri
([uri](Resolve-Path -LiteralPath .review-output\phase-12c4g\atlas\index.html).Path).AbsoluteUri
```

圖廊的玩家畫面標示歷史版本。圖 02 另附重建前的橋面視角，圖 08 為固定 C2 構圖，圖 09、19 可連到既有影片。點圖可放大，按上一頁返回。研究站與圖廊仰賴同一部電腦的本機檔案，請勿上傳。無需執行歷史快速入口或自動化命令。

## 建議走法

1. 從虹橋 C2 近岸沿河往鄉野走，長卷定位框向右。穿過雙桅船、貨埠後看土路漸窄，過戲臺與小橋。從田野支路回看牧牛與秧行，再沿主路回港看路面漸寬。
2. 回到 Original Painting View，由虹橋登坡過橋。出橋市看騎兵，再經城門、華門府院與飯館。走到駱駝隊前，先看路緣，再向後看最後一間店的棚柱。
3. 經大木橋、圓窗屋與裝卸岸，從牌樓回望，沿鹿苑至雙亭，折返池岸經長廊、高臺與 Q05 到終點。轉身回看。以另一種水面設定重看三處修改與重要視角。

## 逐項判定

| 項 | 現場確認 | 結果 |
|---|---|---|
| 01 | 牧牛旁可讀出三畦錯落的土色、田埂與秧苗，仍有田野留白 | 待驗 |
| 02 | 田間支路來回順暢，牛、草束及人腳未被新田埂遮斷，低角度無明顯閃爍 | 待驗 |
| 03 | 小木橋、紙鳶、紅轎、戲臺與扇形觀眾仍各有辨識度 | 待驗 |
| 04 | 戲臺至河港的穗草分布自然，路面漸寬變色，反向也連續 | 待驗 |
| 05 | 碼頭、作坊、筏運至橋市逐漸繁忙，斜架、船和貨物仍清楚 | 待驗 |
| 06 | C2 Refined、橋頂 B 版市集與橋下船舶維持原構圖 | 待驗 |
| 07 | 市集到校場有緩衝，42 步兵及兩組騎兵動作、間距正常 | 待驗 |
| 08 | 校場至城門有開闔，城街、華門、府院與園池比例一致 | 待驗 |
| 09 | 商街出口碎石與低葉接上橋前樹列，土路漸收，視線可越過駱駝隊至長廳 | 待驗 |
| 10 | 大木橋兩向、掛畫、圓窗屋、石階、矮橋和裝卸岸層次清楚 | 待驗 |
| 11 | 工作岸至牌樓與園林逐步安靜，回望仍看得見最後一組搬運者 | 待驗 |
| 12 | 鹿群動態、雙亭、池中亭、宮苑及長廊可辨，終點可回望及折返 | 待驗 |
| 13 | 全程主路、原支路及三處補景兩向通行，人物接地、建築基座正常 | 待驗 |
| 14 | Review Water B 步行、Shift、轉身、倒影和 Fixed LOD0 穩定 | 待驗 |
| 15 | Low Water A 同路線無明顯突現或建築細節切換 | 待驗 |
| 16 | 寬版縮圖、定位框在兩環境與支路連續，Settings 與環境動態正常 | 待驗 |
| 17 | Clean View、Fullscreen 及 Original Painting View 可正常進出或返回 | 待驗 |
| 18 | 使用內建五題示範檢查 Q01–Q05，返回原畫時同一單元的進度仍保留 | 待驗 |
| 19 | 名畫切換建立新學習階段，星夜初始視角及漫遊正常 | 待驗 |
| 20 | 對照 22 圖，從鄉野到宮苑能感受活動與空間節奏，沒有重大缺景 | 待驗 |

請記下未通過項目的圖號、行進方向、水面設定與現象。選 Digital Electronics → Synthetic practice demo → Five questions (v2)，接近金色箭頭後按 X。此示範不需正式教材，也不提交 Google 表單。

教師判定　＿＿＿＿＿＿　　需調整處　＿＿＿＿＿＿

[差異矩陣](phase-12c5a-matrix.md) · [前後比較](phase-12c5a-integration.md) · [已測與未測](phase-12c5a-results.md) · [後續候選](phase-12c5b-optimization-candidates.md)
