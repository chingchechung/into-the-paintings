# v1.0.0 發布核對

## 發布準備

- [x] 教師成功在大學網站部署並測試 RC2 `ac5ae84`，核准 Gate 7 並要求發布官方 v1.0.0。
- [x] 核對正式 ZIP 與 RC2 的完整位元和逐檔雜湊。正式 ZIP 為 4,867,108 bytes，根目錄包含 `index.html`，課程目錄只有空白 `assignments/manifest.json`。
- [x] 完成乾淨安裝、靜態建置、83 項單元測試、4 項地理測試與 92 項作業相容性案例。
- [x] 以桌面 Chrome 和 Edge 複驗實際正式 ZIP 的解壓網站、巢狀路徑、三項底欄控制、固定 Hybrid C、原畫返回、四題與五題合成作業及 Form 門檻。 [版本紀錄](phase-7-release-candidate.md) · [封裝稽核](phase-7-packaging-audit.md)
- [ ] 教師在 GitHub 手動合併 PR #8 並確認已合併。 [PR #8](https://github.com/chingchechung/into-the-paintings/pull/8)

## 教師確認合併後的正式發布

- [ ] 核對合併後的正式提交與已驗證的 ZIP、SHA-256、逐檔清單和發布說明。
- [ ] 在合併後的正式提交建立 `v1.0.0` 標籤，發布 GitHub Release，附上正式網站 ZIP、`SHA256SUMS.txt` 與 `runtime-inventory.json`。下載實際發布的 ZIP 並重算 SHA-256。
- [ ] 若教師另行安排更換站點，先將新版解壓到獨立目錄，核對該站 HTTPS 和課程流程。保留上一個核准目錄及其私下課程備份供回復。正式站不同 TLS 設定及實際 Google Form 提交仍待獨立驗證。 [部署與回復](deployment.md) · [教師課程操作](phase-6-teacher-publishing.md)
