# v1.1.0 RC2 發布前核對

## 本機準備

- [x] [PR #28](https://github.com/chingchechung/into-the-paintings/pull/28) 已合併，5B 教師驗收 20/20，保留原寬版六區示意圖與封存基準。
- [x] [Phase 13、14 需求與缺口](phase-15-requirements-coverage.md) 已逐項比對。
- [x] [RC1 人工紀錄](phase-15-rc1-instructor-review.md) 已登錄 Chrome 16/20 PASS、0 FAIL、4 待驗。依教師決定補清明祥雲如意、固定五處題點並移除開發版字樣。
- [x] [RC2 封裝](phase-15-rc2-packaging-audit.md) 兩次獨立 ZIP 相同。核對 RC1 差異、逐檔雜湊、CRC、授權標示、空白清單及回退包。
- [x] [本輪離線測試](phase-15-rc2-regression-results.md) 包括兩個 HTTP 掛載、兩世界控制器、獨立檔案式課程及錯誤復原。
- [x] 準備 [學校站移轉及回退](deployment.md) 與 [候選發布說明](v1.1.0-release-notes-draft.md)。

## 仍須確認

- [ ] 教師完成 [RC2 人工驗收](phase-15-rc2-instructor-review.md)，核對圖紋與正式名稱、RC1 四項待驗及部署準備。記錄實測瀏覽器。
- [ ] 確認實際教師課程可安全移轉，保留舊站與清單。
- [ ] 獲准後才在獨立學校測試目錄驗證 HTTPS、MIME、權限、現有課程與回退。不要覆寫正式清單。
- [ ] 教師決定是否合併及何時授權正式版本。未授權前不得修改版本為穩定版、建立 tag、發布或部署。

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
