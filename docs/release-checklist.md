# Gate 7 發布候選版核對

## 候選版

- [ ] 核對既有草稿 PR #8、RC1 基準 `7817038` 與 RC2 變更。教師已確認 RC1 在自己的網站空間顯示正常。
- [ ] 依打包稽核核對 RC2 ZIP 的 4,867,108 bytes、SHA-256、檔案清單與告示。解壓到新目錄確認根目錄直接包含 `index.html` 和空白 `assignments/manifest.json`。
- [ ] 用桌面 Chrome 和 Edge 完成教師複驗。核對本機與巢狀路徑、三項底欄控制、固定 Hybrid C、原畫返回、Review/Low、移動及音效。
- [ ] 使用私下選定的測試匯出確認題目、影片、4/4 或 5/5 表單門檻及刷新清單。先放單元，再放清單。
- [ ] 複驗正式 Apache HTTPS、完整課程流程與真正的 Google Form 提交。額外硬體的支援情況在教師複驗時確認。 [候選版紀錄](phase-7-release-candidate.md) · [教師複驗清單](phase-7-instructor-review.md)

## 教師另外授權後的正式發布

- [ ] 由教師明確核准 Gate 7、正式版本名稱、部署環境、存取權限與課程公開範圍。
- [ ] 以核准提交所產生的 ZIP 再核對位元、SHA-256 與發布說明。保留上一個核准的網站目錄及匹配的私下課程備份。
- [ ] 在新網站目錄完成 Apache HTTPS 與課程回歸後，再由管理員切換網站路徑。必要時切回上一個已驗證的目錄。
- [ ] 教師另行核准後才能建立版本標籤與發布 GitHub Release，並核對實際下載資產的雜湊。 [部署與回復](deployment.md) · [教師課程操作](phase-6-teacher-publishing.md)
