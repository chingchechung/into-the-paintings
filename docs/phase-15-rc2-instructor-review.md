# v1.1.0 RC2｜教師人工驗收表

**本輪全數待驗。** [RC1 的 Chrome 紀錄](phase-15-rc1-instructor-review.md) 保留 16/20 PASS、0 FAIL。只追蹤四項缺測、新圖紋、正式名稱及封裝，無須重走 22 圖區。請將網址貼至已開啟的瀏覽器，不執行自動化。

## 三個本機入口

在專案根目錄 `C:\Codex_program\into-the-paintings` 開 PowerShell。每個站各用一個視窗，執行對應的一行，結束按 Ctrl+C。

```powershell
node scripts/serve.mjs 8090 / .review-output/phase-15/rc2/static
node scripts/serve.mjs 8091 /course/digital-electronics/into-the-paintings/ .review-output/phase-15/rc2/static
node scripts/serve.mjs 8092 / .review-output/phase-15/rc2-courses-5FFAbU
```

- A　[解壓站首頁](http://127.0.0.1:8090/) · [清明](http://127.0.0.1:8090/?painting=qingming-riverside)。預設空清單，可用示範。
- B　[巢狀路徑](http://127.0.0.1:8091/course/digital-electronics/into-the-paintings/)。與 A 同一份解壓檔。
- C　[隔離站清明](http://127.0.0.1:8092/?painting=qingming-riverside) · [隔離站星夜](http://127.0.0.1:8092/)。只含實際格式的合成課程。若重跑 `npm.cmd run verify:rc2`，可改用新輸出的 `rc2-courses-*` 路徑。

C 站選 **Digital Electronics → Refresh list → Published assignment → Start assignment**。S01 為 v1 四題，先選 A 試錯，再選 B。S02 為 v2 五題，先選 B 試錯，再單選 A 或 C。只檢查連結及解鎖，**請勿開啟合成網址或送出表單**。

先用 S02 查看五處。WASD 移動，Shift 加速，距離約 1–2 公尺時往下看，靠近按 X。清明 X、Z 分別為 Q01 虹橋近岸 (−19.4, 18.5)、Q02 鄉野 (−192, 25.6)、Q03 城內商街 (177, −24)、Q04 水岸 (330, 25)、Q05 園林高臺 (483, 24)。

| 項目 | 驗收重點 | 結果 |
|---|---|---|
| 01 | 清明五處皆見金色祥雲如意、箭頭、題號。答對轉玉綠並有勾號，中央留白 | 待驗 |
| 02 | Review 與 Low 低角度、側看及轉身。特別檢查近岸斜坡、鄉野路緣、高臺，無閃爍、穿牆、懸浮或埋地 | 待驗 |
| 03 | 改 S01 後 Q05 無箭頭、圖紋或互動。四處仍可正常接近 | 待驗 |
| 04 | Pure Art、Clean View、Original Painting View 均隱藏題點。回到步行練習保留進度。環境動態開關不改圖紋 | 待驗 |
| 05 | 星夜六瓣圓圈、原標題不變。清明分頁、標題、1736、英文全名、選畫及故宮出處正確，無開發版字樣 | 待驗 |
| RC1 11 | C 站兩畫均能刷新、載入 S01、S02 並取消替換 | 待驗 |
| RC1 15 | 題目與影片連結、答錯重試、答對進度、解析、關閉及焦點返回正常 | 待驗 |
| RC1 16 | 最後一題通過前 Form 鎖定，全過後選單及重開各題可見連結，無自動跳轉 | 待驗 |
| RC1 19 | 長時間漫遊與反覆換畫，換畫重置進度，無殘影、音訊疊加或持續變慢。記錄時長 | 待驗 |
| 10 | A、B 均能載入兩畫，根目錄與巢狀路徑資源完整，空清單正常 | 待驗 |
| 11 | 在另備的私人副本核對既有教師匯出檔相容性，保留原課程，記錄未測項 | 待驗 |
| 12 | 依[封裝稽核](phase-15-rc2-packaging-audit.md)與[部署指南](deployment.md)核對候選包、校內獨立測試路徑及回退安排。此項只確認準備 | 待驗 |

瀏覽器與版本＿＿＿　畫質／時長＿＿＿　通過／失敗／未測項次＿＿＿

問題位置與操作＿＿＿　教師判定與日期＿＿＿

[離線紀錄](phase-15-rc2-regression-results.md) 另列。學校實測、合併和正式發布均須另行授權。
