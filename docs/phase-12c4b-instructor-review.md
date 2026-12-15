# Gate 12C.4B 教師驗收表 · 鄉野與戲臺

**教師已確認 18/18 PASS。** 2026-12-15（Asia/Taipei）記錄。回饋原文「感覺好很多，多加點靜態要素就可以改善與原圖的差異。」下列保留當時的驗收步驟。

 請先看離線圖錄的 01–04，再從鄉道走到戲臺。重點是沿途能否認出原畫的活動、空曠與聚集的節奏，以及身在畫中的感受。人數和幀率供判讀參考。

## 快速開始

在已有本機驗收檔與開發依賴的電腦上，開 PowerShell 執行以下指令。捷徑使用暫時的瀏覽器設定檔與隨機本機連接埠，進入既有工程檢視介面後自動收起面板，將玩家放在地面。關閉驗收視窗後即可結束。兩種模式均可用 `chrome` 或 `msedge`。

```powershell
Set-Location -LiteralPath 'C:\Codex_program\into-the-paintings'
Invoke-Item -LiteralPath '.review-output\phase-12c4b\gallery\index.html'
node scripts/handscroll/rural-walk.mjs lane chrome
```

關閉上個視窗後，直接檢查戲臺正面。

```powershell
node scripts/handscroll/rural-walk.mjs stage msedge
```

使用 WASD 或方向鍵，按住 Shift 加速，拖曳畫面轉頭。按 V 暫時隱藏操作介面。快速入口只改本次驗收的起點。按 Original Painting View 仍回到虹橋。

## 一般網站入口

使用下列兩行開啟教師本機原畫版，再到 [清明上河圖](http://127.0.0.1:8081/?painting=qingming-riverside) 或 [星夜](http://127.0.0.1:8081/)。用 Ctrl+C 停止。請勿上傳本機原畫版、圖錄、原畫或含原畫的截圖。

```powershell
Set-Location -LiteralPath 'C:\Codex_program\into-the-paintings'
node scripts/serve.mjs 8081 / .review-output/phase-12c4b/local-review
```

另開 PowerShell 測試驗收 ZIP 的解壓版。它保留寬版長卷及原創六區示意圖，無須原畫檔。開啟 [清明上河圖](http://127.0.0.1:8080/?painting=qingming-riverside) 後，留在近岸，沿河往鄉野走，定位框會往右移。經過戲臺、農宅、紅轎與木橋，抵達田野後回頭。

```powershell
Set-Location -LiteralPath 'C:\Codex_program\into-the-paintings'
node scripts/serve.mjs 8080 / .review-output/phase-12c4b/final/static
```

## 建議走查順序

- [ ] **01** 從鄉道正向及反向看牧牛、田埂、田舍、工作者與岸邊木車。田地仍有留白。
- [ ] **02** 站在小木橋田野側抬頭，能順著人物目光找到兩只風箏。走到另一側可見挑擔歇腳。
- [ ] **03** 紅轎、抬轎人、鼓笛和旗幡能連成隊伍。轉入農宅籬門，查看柴薪、陶甕、住戶與小徑。
- [ ] **04** 從側路先看到傘攤，再走到正面。觀眾朝向、坐站層次、身材、服裝和交談姿勢自然，臺上演員及伴奏可辨。
- [ ] 走過觀眾中道、兩翼及田間環路。檢查穿模、重疊、離地、道路阻塞與 Q02 可達性。從戲臺回到主路，走向 R2a。
- [ ] 一般走、Shift、快速回頭和暫停環境動態都穩定。切換 Review 和 Low，再看紅轎與人群。留意突然出現、消失、卡頓或門窗換模。
- [ ] 長卷位置、寬版、Settings、Clean View 及 Fullscreen 正常。回到虹橋仍為 C2 Refined。
- [ ] 使用合成練習確認答題進度、解鎖及原畫視角返回。切換名畫進入星夜並返回，確認切換後另開學習階段。無須送出表單。
- [ ] **整體判定** 沿途能感受到 01–04 的場景變化，保有既有建築美術。請記錄最有代入感與最需要修改的地點。

## 查閱圖像與結果

圖錄頂端展開「鄉野至戲臺」可查看前後配置和八個補充視角。選圖 01–04 可比對同站位的 PR #20 與新版，再看原畫局部。舊版判讀表保留供追溯。圖 05–22 維持原內容。

```powershell
Invoke-Item -LiteralPath '.review-output\phase-12c4b\r1'
Invoke-Item -LiteralPath '.review-output\phase-12c4b\pr20'
Invoke-Item -LiteralPath '.review-output\phase-12c4b\plan-check.png'
```

[場景與驗證](phase-12c4b-results.md) · [原畫判讀](phase-12c4b-artwork.md) · [配置圖](research/qingming-riverside/phase-12c4b-r1-layout.svg) · [量測比較](phase-12c4b-performance.md)
