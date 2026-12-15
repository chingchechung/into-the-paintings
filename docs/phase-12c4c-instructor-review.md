# Gate 12C.4C 教師驗收表 · 河岸與水運

**教師已確認 18/18 PASS（2026-12-15，Asia/Taipei）。** 下方保留原驗收表，未另記個別評語。 先從戲臺方向走入河岸，觀察何時開始感到水運和交易取代了田野生活。第二次再從碼頭細看對岸、船上和街邊的人如何互相呼應。圖 05–07 的原畫局部與實景可隨時對照。

## 快速開始

教師電腦已備妥本機檔案。開啟 PowerShell，先看 22 圖區離線圖錄，再從河岸入口沿路向前走。

```powershell
Set-Location -LiteralPath 'C:\Codex_program\into-the-paintings'
Invoke-Item -LiteralPath '.review-output\phase-12c4c\gallery\index.html'
node scripts/handscroll/rural-walk.mjs river chrome
```

關閉驗收視窗即可停用該次伺服器。回到同一個 PowerShell，直接到碼頭看船岸交接。

```powershell
node scripts/handscroll/rural-walk.mjs dock msedge
```

兩個捷徑均可換用 `chrome` 或 `msedge`。捷徑在暫時設定檔中載入本機原畫版，使用工程模式定位後收起面板。按 W 往前走，WASD 或方向鍵移動，拖曳轉頭，按住 Shift 加速。碼頭入口先看左側帆船，欲走上碼頭，請對正木板中線。V 切換 Clean View。按 Original Painting View 仍會回到虹橋。

## 一般網站入口

驗收 ZIP 已解壓。執行下列指令後開啟[一般網站](http://127.0.0.1:8080/)，在 Painting Selection 選清明上河圖，或[直接進入清明世界](http://127.0.0.1:8080/?painting=qingming-riverside)。正式操作介面從虹橋 C2 Refined 開始，使用原創六區示意圖。沿近岸向鄉野走，長卷金框往右移。看見雙桅船後逆向走過河岸，到戲臺附近回頭。

```powershell
Set-Location -LiteralPath 'C:\Codex_program\into-the-paintings'
node scripts/serve.mjs 8080 / .review-output/phase-12c4c/final/static
```

若要在一般介面使用寬版原畫縮圖，另開 PowerShell 執行下列指令，再開啟[教師本機版](http://127.0.0.1:8081/?painting=qingming-riverside)。兩個伺服器都可按 Ctrl+C 關閉。本機原畫版、圖錄、原畫及含原畫的截圖僅供本機研究。

```powershell
Set-Location -LiteralPath 'C:\Codex_program\into-the-paintings'
node scripts/serve.mjs 8081 / .review-output/phase-12c4c/local-review
```

圖錄頂端展開「河岸與水運」查看前後配置圖和 17 個補充視角。點選河岸聚落或跳至 05、06、07，比較同站位 PR #21 與新版實景。點圖可看原尺寸，展開「更多原畫細節」可看其他取材處。01–04 保留已驗收結果，08–22 保留既有圖文。

## 逐項走查

- [ ] 01　從 R1 戲臺走向河岸時，民宅、樹木和較空曠的路肩自然銜接，鄉野人物和戲臺外觀保持原樣。
- [ ] 02　圖 05 的倉房前能分辨棚下休息、挑擔、堆包與推車的用途。
- [ ] 03　作坊桌前可看見操作者和備料，與旁邊待運貨物有所區別。
- [ ] 04　從碼頭支路看見木架、斜繩、篷亭和接貨者，對得上船上的人物。
- [ ] 05　沿木板走到前緣再退回，碼頭中線可通行，邊界可阻擋落水。
- [ ] 06　圖 06 的圓木筏、遮棚、晾掛衣物、坐姿人物和容器形成水上生活場景。
- [ ] 07　能隔河辨認牽繩隊列、繩索的去向及石座木架。
- [ ] 08　圖 07 的雙桅船、堤欄、岸上搬運和車輛有前後層次。
- [ ] 09　商店桌面、布卷與顧客讓人看出交易，附近客舍與民宅有不同活動。
- [ ] 10　正反向走到虹橋市集交界，貨物與人物密度變化自然，主要道路無阻礙。
- [ ] 11　近看人手、荷物、車輪、甲板和地面，無明顯穿模、漂浮、重疊或腳下失去支撐。
- [ ] 12　正常步行、Shift 與快速轉頭時，人物、貨物和建築細節保持穩定。
- [ ] 13　Review Water B 倒影與操作可接受，特別檢查木筏前緣、轉身看商店和整段快走。
- [ ] 14　Low Water A 正常，沿同一路線走與快走，留意操作延遲。
- [ ] 15　寬版長卷金框在 05–07 大致符合所在位置。Settings 可恢復縮圖，Clean View、Fullscreen 可正常切換。
- [ ] 16　原有道路、橋梁與答題點可到達。Original Painting View 回到虹橋構圖，同畫答題進度保留。
- [ ] 17　以合成練習確認作答及表單解鎖。切換至星夜再回來時建立新學習階段。無須實際送出表單。
- [ ] 18　對照原畫後，能從岸上與船上的活動認出水運聚落，並感受到從農村到商業街的過渡。

請記錄通過項目、需要調整的站位與方向、使用的瀏覽器和畫質。編號供回報使用，所有項目保留給教師判定。

[場景與驗證](phase-12c4c-results.md) · [原畫判讀](phase-12c4c-artwork.md) · [配置圖](research/qingming-riverside/phase-12c4c-r2a-layout.svg) · [共用資源](phase-12c4c-assets.md) · [效能比較](phase-12c4c-performance.md)
