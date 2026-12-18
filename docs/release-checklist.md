# v1.1.0 發布前核對｜Gate 15 Final

**正式封裝已備妥，等待教師手動合併發布準備 PR。** 2026-12-18（Asia/Taipei）已核對 [PR #29](https://github.com/chingchechung/into-the-paintings/pull/29) 合併提交 `4055e6b8292a19b7c777759ecf287324e26e4fde`。本次僅準備發布，未建立標籤或 GitHub Release。

## 已完成

- [x] [PR #28](https://github.com/chingchechung/into-the-paintings/pull/28) 已合併，5B 教師驗收 20/20。[Phase 13、14 需求對照](phase-15-requirements-coverage.md) 已更新。
- [x] [RC1](phase-15-rc1-instructor-review.md) 原紀錄為 Chrome 16/20 PASS、0 FAIL。第 11、15、16、19 項均在 RC2 通過。
- [x] [RC2 教師本機驗收](phase-15-rc2-instructor-review.md) Chrome 12/12 PASS、0 FAIL、0 待驗，時長暫記 10 分鐘。確認既有教師課程匯出檔相容。
- [x] 採用清明祥雲如意圖紋、保留 Q01–Q05 原位置及正式雙語名稱，移除開發版字樣。
- [x] [離線回歸](phase-15-rc2-regression-results.md) 已涵蓋根目錄、巢狀路徑、兩畫學習流程、檔案式課程與錯誤復原。凍結時未重跑瀏覽器。
- [x] [RC2 原包](phase-15-rc2-packaging-audit.md) 與驗收版一致，322/322 檔核對成功。保留原 ZIP、逐檔清單、空白 manifest、RC1、PR #28 與 v1.0.0。
- [x] `release/v1.1.0` 版本及 lockfile 同步為 1.1.0。Three.js r187、相依版本及執行內容未變，倉庫維持 Private。
- [x] [正式封裝](v1.1.0-packaging-audit.md) 逐檔、完整位元、校驗檔、授權聲明、ZIP 及隔離建置均符合 RC2。單元 207/207、地理 4/4、兩種 HTTP 路徑各 322/322。
- [x] [正式發布說明](v1.1.0-release-notes.md) 及[校內獨立測試、課程移轉與回退指引](deployment.md) 已備妥。

## 等待教師確認合併並另行授權發布

- [ ] 教師審查並手動合併發布準備 PR，確認合併並明確授權 GitHub 發布。未收到兩項確認前停止。
- [ ] 同步 main，核對合併提交與已審查的發布版本樹及封裝相符。若不同，停止並回報。
- [ ] 確認本機與遠端都沒有 `v1.1.0` 標籤，GitHub 無同版 Release（含草稿）。若任一已存在即停止，禁止移動、覆寫或強推。
- [ ] 在已確認的正式提交建立 annotated tag `v1.1.0`，只推送這個標籤，核對遠端所指提交。
- [ ] 使用正式發布說明建立非草稿、非預發行的 GitHub Release。只上傳 `into-the-paintings-v1.1.0-web.zip` 與 `SHA256SUMS.txt`，inventory 保留本機。
- [ ] 從 GitHub 另行下載兩個資產，核對檔名、大小、SHA-256、校驗檔及本機原檔。回報 Release URL、標籤提交、封裝路徑和結果，確認後結案。

## 校內網站另行授權

- [ ] 獲准後備份 v1.0.0 全站及成套課程，確認還原路徑。建立隔離測試站，核對空站、HTTPS、MIME、404、權限及快取。
- [ ] 以核准課程副本在校內測試站驗證移轉，確認兩畫讀取、影片與表單門檻。保留正式站原清單。
- [ ] 校內測試紀錄獨立留存。GitHub 發布不代表已驗證校內站或真實 Google Form 送單。
- [ ] 正式網站切換須另獲批准，確認舊站、最新課程備份、切換後驗證及回退責任人。

## v1.0.0 歷史紀錄

下列項目保留 Gate 7 的準備紀錄。後續 [D47](decision-log.md) 已記錄 PR #8 合併及 [正式發布](https://github.com/chingchechung/into-the-paintings/releases/tag/v1.0.0)，實際上傳 ZIP 與校驗檔，inventory 留在本機。

### 當時的發布準備

- [x] 教師成功在大學網站部署並測試 RC2 `ac5ae84`，核准 Gate 7 並要求發布官方 v1.0.0。
- [x] 核對正式 ZIP 與 RC2 的完整位元和逐檔雜湊。正式 ZIP 為 4,867,108 bytes，根目錄包含 `index.html`，課程目錄只有空白 `assignments/manifest.json`。
- [x] 完成乾淨安裝、靜態建置、83 項單元測試、4 項地理測試與 92 項作業相容性案例。
- [x] 以桌面 Chrome 和 Edge 複驗實際正式 ZIP 的解壓網站、巢狀路徑、三項底欄控制、固定 Hybrid C、原畫返回、四題與五題合成作業及 Form 門檻。 [版本紀錄](phase-7-release-candidate.md) · [封裝稽核](phase-7-packaging-audit.md)
- [x] 教師確認 [PR #8](https://github.com/chingchechung/into-the-paintings/pull/8) 已合併。

### v1.0.0 發布後

- [x] 已確認合併版本與原驗收封裝。
- [x] v1.0.0 已發布，下載的 ZIP 與 RC2 相同。
- [ ] 若教師另行安排更換站點，先將新版解壓到獨立目錄，核對該站 HTTPS 和課程流程。保留上一個核准目錄及其私下課程備份供回復。正式站不同 TLS 設定及實際 Google Form 提交仍待獨立驗證。 [部署與回復](deployment.md) · [教師課程操作](phase-6-teacher-publishing.md)
