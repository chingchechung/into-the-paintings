# Gate 7 教師驗收與複驗

教師已在大學網站部署並測試 RC2 `ac5ae84`，回報運作正常並核准 Gate 7。以下清單保留作為複驗參考。正式站各項 TLS 設定及真實表單提交仍待獨立驗證。 [候選版及截圖](phase-7-release-candidate.md) · [教師驗收記錄](decision-log.md)

## 本機啟動

Windows 開發檢查在原始碼根目錄執行 `npm.cmd ci` 和 `npm.cmd run dev`，用 Chrome 或 Edge 開啟 [本機世界](http://localhost:8080/)。候選 ZIP 驗收請依部署指南校驗後解壓到獨立目錄，再從靜態伺服器開啟。這份候選版使用空白清單；合成示範可直接使用。 [Windows 與靜態部署](deployment.md)

## 複驗參考清單

- [ ] 核對 RC2 ZIP 的 **4,867,108 bytes** 及 `SHA256SUMS.txt`。確認解壓目錄的根層級就是網站，`assignments/` 只有空白清單。
- [ ] 確認底欄只有 **Original Painting View**、**Digital Electronics**（練習中有進度）和 **Settings**。確認上方 MoMA、Fullscreen 和 Clean View 照常使用，Show Controls 可恢復介面。
- [ ] 比對 1250 × 1000 與 1920 × 1080 的原畫。確認原 Hybrid C、L2 夜景、柏樹、教堂、遠山和 1.5 秒轉場的畫面。
- [ ] 以一般速度與 Shift 沿下坡進村，走兩條主路和兩條橫街。按 **Original Painting View**，確認回到原方向與 49.5° 視角，並核對畫質、天空動畫、環境動態和音量設定。
- [ ] 在四題及五題示範中任意順序作答，確認答錯可重試、通過後箭頭與圓陣轉綠並顯示勾選。確認 Q01 在原路向下 10 m，四題省略 Q05。返景或切換純欣賞後回到練習，確認原進度可繼續。
- [ ] 在獨立測試站放入批准的私人測試匯出。先放單元，最後放清單，刷新後測試問題影片與解析影片。在 3/4 或 4/5 時查看任意題目，確認尚未顯示 Form。最後一題答對時立即出現同一個 Form，重開其他題目也能看到。返回世界後檢查位置與進度。
- [ ] 用學校管理員核准的靜態 Apache HTTPS 測試站複驗實際路徑、MIME、憑證、作業檔與相應表單。正式部署與真人表單提交由教師另行驗收。
- [ ] 參考既有 PR #8 的相容性範圍和版本說明。正式發布依教師確認合併後的核對流程。 [發布前核對](release-checklist.md) · [教師工作流程](phase-6-teacher-publishing.md)
