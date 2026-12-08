# 教師課程發布

沿用 Engineering Maze Lab 的 Python Assignment Editor。請在 Maze Lab 自己的專案根目錄啟動，並把編輯草稿和備份保存在私下目錄。 [既有編輯器指南](https://github.com/chingchechung/ece_hw_webproject/blob/70cc35d9ce828bcd5357f16fe85f303aa2d30cd9/docs/assignment-editor-guide.md) · [作業格式相容性](phase-6-assignment-compatibility.md)

```powershell
py -3.12 tools\assignment_editor.py
```

## 私下準備與驗證

1. 準備 S01–S12 中要發布的單元，每個單元有四題或五題。確定題文、問題影片、解析影片、Google Form、選項與接受的答案都正確。
2. 用 **Validate Unit** 檢查，再用 **Export Selected Unit JSON** 匯出獲准的 `Sxx.json`，保存在獨立的匯出資料夾。
3. 在編輯器為要公開的單元選取 **Allow Play**，執行 **Export Public Manifest JSON**。把 `manifest.json` 匯出到同一資料夾。
4. 在 Into the Paintings 原始碼專案根目錄執行離線 CLI。它會檢查清單、列出的檔名與單元 ID，以及正規化後的標題。可以另指定一個 `Sxx.json` 單獨驗證。

```powershell
$assignmentExport = Read-Host '請輸入本機匯出資料夾'
py -3 -X utf8 tools\validate_assignments.py (Join-Path $assignmentExport 'manifest.json')
```

教師已在 Gate 6 實際開啟自備的教材、影片和表單。離線驗證只檢查檔案及網址格式，實際 Google Forms 提交仍由教師私下驗收。 [Gate 6 決策](decision-log.md)

## 放置至獨立網站目錄

1. 使用經驗證的候選 ZIP，解壓到新的網站目錄。從網站根目錄可直接看到 `index.html` 與 `assignments/`。 [Windows 本機與 Apache 操作](deployment.md)
2. 先把獲准的 `Sxx.json` 檔複製或上傳到網站的 `assignments/`。檢查 UTF-8、大小寫與 HTTP 回應。
3. 最後才複製或上傳配對的 `manifest.json`。開啟網站，在 **Digital Electronics** 按 **Refresh list**，確認預期單元可開始。現有的記憶體作答進度可繼續，新的嘗試會重新核對清單與單元。
4. 手動更新時維持同一順序。若現有單元改名，縮短單元檔與清單發布的間隔。若需要復原，可切回上一個已驗證的網站目錄，或用獨立備份先恢復舊單元檔，再恢復相配的清單。

開發用 `dist/` 與乾淨候選 ZIP 都以空白清單開始。解壓新版本覆蓋舊站可能寫掉原清單，請先解壓到不同目錄，再手動放置此次要公開的資料。開發專案、ZIP 與 Git 中只放空白清單。

## 公開範圍與表單

`manifest.json` 決定網站選單能找到哪些作業。伺服器上仍存在的 JSON 可以被直接讀取，從清單刪除項目後也一樣。停用的單元請一併從公開目錄撤下；下載過的複本無法收回。公開 JSON 包含可被檢視的答案，這個世界用於練習。Google Forms 自行接收提交；世界只依作答進度提供入口，並不收集成績或檢查表單是否已經提交。 [學生流程](phase-6-learning-workflow.md)
