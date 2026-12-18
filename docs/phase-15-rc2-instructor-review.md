# v1.1.0 RC2｜教師人工驗收紀錄

**本機 Chrome 驗收 12/12 PASS、0 FAIL、0 待驗。** 2026-12-18（Asia/Taipei）依教師回報登錄，測試時長暫記 **10 分鐘**。未回報 Chrome 版本或 Edge 驗收結果。

驗收版本為 [PR #29 的 RC2 提交](https://github.com/chingchechung/into-the-paintings/commit/2417a59e905d8213457639bd10319172edb8ecc3) `2417a59e905d8213457639bd10319172edb8ecc3`。教師確認既有課程匯出檔相容，正式採用清明祥雲如意圖紋、保留 Q01–Q05 原位置並移除開發版字樣。此版已[凍結為 v1.1.0 最終發布候選版本](phase-15-rc2-packaging-audit.md)。

[RC1](phase-15-rc1-instructor-review.md) 當時為 16/20 PASS、0 FAIL。原第 11、15、16、19 項均在本輪通過，已計入下表的 12 項。第 12 項只確認部署準備。**校內獨立測試站、正式站及實際課程移轉尚未驗證。** 表單驗收涵蓋解鎖與導向行為，未確認實際送單。

## 教師回報

| 項目 | 驗收重點 | 結果 |
|---|---|---|
| 01 | 清明五處皆見金色祥雲如意、箭頭、題號。答對轉玉綠並有勾號，中央留白 | PASS |
| 02 | Review 與 Low 低角度、側看及轉身。特別檢查近岸斜坡、鄉野路緣、高臺，無閃爍、穿牆、懸浮或埋地 | PASS |
| 03 | 改 S01 後 Q05 無箭頭、圖紋或互動。四處仍可正常接近 | PASS |
| 04 | Pure Art、Clean View、Original Painting View 均隱藏題點。回到步行練習保留進度。環境動態開關不改圖紋 | PASS |
| 05 | 星夜六瓣圓圈、原標題不變。清明分頁、標題、1736、英文全名、選畫及故宮出處正確，無開發版字樣 | PASS |
| RC1 11 | C 站兩畫均能刷新、載入 S01、S02 並取消替換 | PASS |
| RC1 15 | 題目與影片連結、答錯重試、答對進度、解析、關閉及焦點返回正常 | PASS |
| RC1 16 | 最後一題通過前 Form 鎖定，全過後選單及重開各題可見連結，無自動跳轉 | PASS |
| RC1 19 | 長時間漫遊與反覆換畫，換畫重置進度，無殘影、音訊疊加或持續變慢。記錄時長 | PASS |
| 10 | A、B 均能載入兩畫，根目錄與巢狀路徑資源完整，空清單正常 | PASS |
| 11 | 在另備的私人副本核對既有教師匯出檔相容性，保留原課程，記錄未測項 | PASS |
| 12 | 依[封裝稽核](phase-15-rc2-packaging-audit.md)與[部署指南](deployment.md)核對候選包、校內獨立測試路徑及回退安排。此項只確認準備 | PASS |

## 本機驗收環境留存

以下保留當時的操作指引。若要查閱，將網址貼到既有瀏覽器，不執行自動化。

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

[離線驗證](phase-15-rc2-regression-results.md) 另列。PR #29 等待教師最終審查，合併、部署與發布均須另行授權。
