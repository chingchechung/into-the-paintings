# Gate 12C.4A 教師驗收表

**教師回報 Gate 12C.4A 為 14/14 PASS。** 已採用寬版長卷定位、22 圖離線對照圖錄及 Fixed LOD0，維持世界配置、建築美術、戲臺外觀及操作。以下保留原分組檢查表與當時提案，個別備註依教師實際回覆為準。[決策 D89–D90](decision-log.md) · [R1 驗收表](phase-12c4b-instructor-review.md)

## 啟動兩個版本

在兩個 PowerShell 視窗各執行一組指令。請保留視窗並用 Chrome 或 Edge 開啟連結，驗收後按 Ctrl+C 結束。這些路徑指向本機已產生的檔案。

**A　原創示意圖，取自最終驗證 ZIP**

```powershell
Set-Location -LiteralPath 'C:\Codex_program\into-the-paintings'
node scripts/serve.mjs 8080 / .review-output/phase-12c4a/final/static
```

[直接進入清明上河圖](http://127.0.0.1:8080/?painting=qingming-riverside)　·　[從星夜切換名畫](http://127.0.0.1:8080/)

**B　本機原畫縮圖，僅供研究與驗收**

```powershell
Set-Location -LiteralPath 'C:\Codex_program\into-the-paintings'
node scripts/serve.mjs 8081 / .review-output/phase-12c4a/local-review
```

[開啟原畫版](http://127.0.0.1:8081/?painting=qingming-riverside)。「原畫・僅供本機」代表已成功顯示 4096 px 原畫縮圖。若顯示「六區示意」，請確認使用的是 8081。兩個版本皆不需要工程參數。請勿上傳 B 版、圖錄、原畫或含原畫的截圖。

**離線圖錄與版面比較**

```powershell
Set-Location -LiteralPath 'C:\Codex_program\into-the-paintings'
Invoke-Item -LiteralPath '.review-output\phase-12c4a\gallery\index.html'
Invoke-Item -LiteralPath '.review-output\phase-12c4a\verify-layout.jpg'
```

圖錄可點選六區或直接跳至 01–22，移動滑鼠檢查局部，點照片另開大圖，展開下方表格核對狀態與座標。跨界圖可在相鄰兩區看到。配置圖的虛線表示提案。版面比較圖左為寬版、右為窄版，上排 1250 × 1000、下排 1920 × 1080。完整解析度截圖見 `trial-chrome/` 及 `check-msedge/` 中的 `artwork-*-wide.png`、`artwork-*-compact.png`、`detail-*.png`。

## 手動驗收

- [ ] 兩個正常入口開啟清明後，定位框都在 R2b 虹橋市集。B 版右側為鄉野，左側為宮苑。
- [ ] 從近岸沿河向鄉野走，框往右移。走回虹橋、過橋再往城門，框往左移。反走、Shift、原地轉身及橋上下坡皆可辨識，沒有突然跳區。
- [ ] 城內街道進入府院附近的支巷時可對回圖 12。離開支巷回到商街。大木橋、工作水岸、金明池入口、湖心亭與卷尾對應合理。
- [ ] 在縮圖與金框上拖曳仍能轉頭。× 隱藏長卷，Settings → Handscroll Overview 可重開。試用 V 或 Clean View，開與關兩種選擇都應保留。
- [ ] 切換 1250 × 1000 畫框、一般視窗、Fullscreen 和不同視窗寬度。確認標題、長卷、虹橋構圖及底部控制皆可讀。
- [ ] Review 和 Low 均能操作。一般建築維持固定精度。觀察過橋時有無可感知的拖慢。
- [ ] 使用合成練習測試答題及表單解鎖。Original Painting View 回到虹橋並保留進度。請勿送出真實表單。
- [ ] 從 Painting Selection 切到星夜，長卷和專屬設定應消失。重新選清明後應重新顯示長卷，練習工作階段也重新開始。
- [ ] 圖錄六區、22 組對照、局部放大與配置圖可用。重點核對 04 戲臺、08 虹橋、09 校場、12 府第、15 大木橋、19 鹿苑、20–22 宮苑。

## 原提案紀錄

1. 是否採用目前寬版、金框和區名？是否有需要重校的地標或支路？
2. 正式可散布版本先保留六區示意圖。若取得故宮指定下載檔，另行核對檔案、授權、標示與裁切再決定是否換圖。
3. 建議先在既有空間測戲臺觀眾與橋市、碼頭工作群。校場、府第與宮苑是否保留側向支路研究空間？是否有必要考慮延長主路？
4. 後續若獲授權，是否先試 117＋150 人與第一批貨物、餐飲器具，再視量測決定是否試 117＋300 人？人數與新資產均為提案。

[驗證結果](phase-12c4a-results.md) · [定位表](phase-12c4a-world-artwork-mapping.md) · [分項盤點](phase-12c4a-artwork-coverage.md) · [空間評估](phase-12c4a-spatial-expansion-options.md) · [效能與限制](phase-12c4a-performance-results.md)
