# v1.1.0 RC2 封裝稽核

2026-12-18（Asia/Taipei）｜[程式與封裝版本](https://github.com/chingchechung/into-the-paintings/commit/88843deaf7f8d0b840e963445c9438632d3fe91f) · [回歸](phase-15-rc2-regression-results.md) · [教師驗收](phase-15-rc2-instructor-review.md) · [部署與回退](deployment.md)

## 驗收後凍結

2026-12-18（Asia/Taipei）教師以 Chrome [驗收 12/12 通過](phase-15-rc2-instructor-review.md)。[驗收提交](https://github.com/chingchechung/into-the-paintings/commit/2417a59e905d8213457639bd10319172edb8ecc3) `2417a59e905d8213457639bd10319172edb8ecc3` 的 RC2 為 v1.1.0 最終發布候選版本。保留 `1.1.0-rc2` 版本、原 ZIP、校驗檔、清單與解壓站。校內部署與正式發布尚未確認。

本次從專案根目錄以 `python -B -` 唯讀檢查，exit 0。原 ZIP 的 SHA-256 和長度均與教師指定雜湊及封裝紀錄相符。以 `git show` 讀出驗收提交的原始雜湊與五筆差異，核對 ZIP CRC、全路徑及檔數、`SHA256SUMS.txt`、`runtime-inventory.json`、逐檔 SHA-256、解壓目錄及空白課程清單，**322/322 一致**。另核對 RC1 的 321 檔與 PR #28、v1.0.0 的原 ZIP 大小及雜湊。再以部署指南的 PowerShell 校驗段讀取現有 `static/`，322 個檔案均相符，exit 0。未重新解壓、建置、覆寫或部署，也未執行瀏覽器自動化。

## 封存結果

| 項目 | 實測 |
|---|---|
| 本機目錄 | `.review-output/phase-15/rc2/` |
| 網站 ZIP | `into-the-paintings-v1.1.0-rc2-web.zip` |
| 壓縮大小 | 20,188,213 bytes，比 RC1 增加 3,414 bytes |
| 解壓內容 | 322 檔，65,009,354 bytes，根目錄 `index.html` |
| SHA-256 | `4a3c387dbc8cc31846a88cc7ffbfa37efcbbea6f1299cd8b4149a55d1bddf70b` |
| 側錄及解壓站 | `SHA256SUMS.txt`、`runtime-inventory.json`（完整路徑、大小、逐檔 SHA-256）、`static/` |
| 重建 | 首次兩個獨立建置逐位元相同。另在 `rc2-repeat-fubhwuaj/` 重建一對，雜湊相同 |

## 允許的執行檔差異

對 [RC1](phase-15-rc1-packaging-audit.md) `269ae4820a976787abd86d9df93166bdbac515d1` 的實際 ZIP 比對，317 檔完全相同，4 檔更新、1 檔新增、0 刪除。完整雜湊由[原 321 筆](evidence/phase-15/pr28-sha256.txt)按路徑套用[這五筆](evidence/phase-15/rc2-changes-sha256.txt)即可還原。

| 路徑 | 唯一用途 |
|---|---|
| `src/main.js` | 正式雙語標題、選畫、載入與無障礙文字，使用作品 ID 判斷 |
| `src/painting-registry.js` | 移除清明開發版標示 |
| `src/worlds/qingming-riverside/ground-motif.js` | 新增原創程序繪製、支撐面貼合、狀態與釋放 |
| `src/worlds/qingming-riverside/landscape-prototype.js` | 提供既有近岸石面幾何的唯讀用途，不改頂點 |
| `src/worlds/qingming-riverside/visual-prototype.js` | 串接圖紋與既有顯示規則，移除開發版提示 |

194 個 assets、114 個 src、9 個 vendor、3 個 HTML、第三方聲明及空白清單。Three.js r187、MIT 聲明、IGN 標示、星夜、六區 SVG 與其餘資源保留。`assignments/` 唯一檔案為 `manifest.json`，內容 `{"schemaVersion":1,"units":[]}`。無試題、答案、備份、研究圖像、圖錄、測試、調查報告或開發工具。圖紋無外部圖檔。隔離站 `.review-output/phase-15/rc2-courses-5FFAbU/` 只在 assignments 內有差異，不列入 ZIP。

## 原封裝與核驗步驟（歷史紀錄）

以下為凍結前使用的流程。現行候選包直接依[部署指南](deployment.md)唯讀核對，無須重新封裝。

```powershell
npm.cmd run package:rc2
npm.cmd run verify:rc2
npm.cmd run package:rc2 -- --repeat
```

1. [專用流程](../scripts/package-rc2.py) 以兩個新目錄各自執行 [build](../scripts/build.mjs)，沿用既有 ZIP 寫入器。允許清單只增圖紋模組。只在暫存區且能符合指定雜湊時才調整文字換行。比對路徑、每檔內容、ZIP、inventory 與校驗檔，再核對 CRC 及實際解壓。
2. 四次建置成功。對已存在的 `rc2` 另試首次建立，依預期回傳非零及 FileExistsError，原 ZIP 雜湊未變。指定 `--repeat` 才建立新同層目錄。`verify:rc2` 驗證固定的 `rc2`，每次在同層另建合成課程站。
3. [驗證器](../tests/phase-15-rc2.mjs) 另核對固定 SHA-256、清單與兩種 HTTP 路徑。用 Python ZipFile 讀取 RC1 和 RC2，核對 CRC、逐檔長度與雜湊、解壓站及合成副本。依 [PowerShell 指南](deployment.md) 再解壓至 `rc2/isolated-check/`，322 檔完全相同。成功檢查均回傳 0。
4. 證據留在 `.review-output/phase-15/package-rc2.log` 及 `rc2/` 下的 `no-overwrite.log`、`repeat.log`、`compare.log`、`http-practice.log`、`ports.log`。網站只取 `static/` 內容。

## 歷史封裝保留

- PR #28 及 RC1 原 ZIP 各 20,184,799 bytes，SHA-256 均為 `f2df10f0fc472885f76b64e28a3afac8caa5052fb0887bb3ec44ccc8abc38211`。保留原始目錄及 RC1 封裝腳本。重建 RC1 請用其原始提交。現行分支 `npm.cmd run verify:rc1` 仍獨立查驗保留的 RC1。
- `.release-artifacts/into-the-paintings-v1.0.0-web.zip` 仍為 4,867,108 bytes，SHA-256 `151bce78fcc2524804dd12ff777f401b31f9fecf4d5aec2527e8178c68538499`。
- RC2 僅供本機審查，未上傳網站或發布。
