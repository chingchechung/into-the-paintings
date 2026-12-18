# v1.1.0 RC1 封裝稽核

> 這是 RC1 歷史稽核。重建原包請在獨立的 `269ae4820a976787abd86d9df93166bdbac515d1` 版本執行原流程。現行分支仍可用 `npm.cmd run verify:rc1` 驗證保留的原包與解壓站。新包另見 [RC2 稽核](phase-15-rc2-packaging-audit.md)。

2026-12-17（Asia/Taipei）｜[本輪回歸](phase-15-regression-results.md) · [人工驗收](phase-15-rc1-instructor-review.md) · [部署與回退](deployment.md)

## 驗證身分

[PR #28](https://github.com/chingchechung/into-the-paintings/pull/28) 合併點 `c22ffefde6d73bbdc4f6a6cd82cc4c47f5f66d4d` 凍結執行內容。本次工具提交 `74f059eee1c3dca4bfb2aae692e01d24130b17b8`。版本欄位在 `package.json` 與 lockfile 的兩個位置同步為 `1.1.0-rc1`。沒有升級依賴。網站未取用版本欄位。

| 候選檔案 | 內容 |
|---|---|
| 輸出目錄 | `.review-output/phase-15/rc1/` |
| 壓縮檔 | `into-the-paintings-v1.1.0-rc1-web.zip` |
| SHA-256 | `f2df10f0fc472885f76b64e28a3afac8caa5052fb0887bb3ec44ccc8abc38211` |
| 大小 | 20,184,799 bytes，解壓 65,001,169 bytes |
| 核對檔 | `SHA256SUMS.txt`、`runtime-inventory.json`（321 筆相對路徑、長度、SHA-256） |
| 實際解壓網站 | `static/`，直接含 `index.html`，沒有額外外層資料夾 |
| 比較結果 | PR #28 與 RC1 的 ZIP 位元完全相等。321/321 逐檔相同，新增、刪除、修改均為 0。外部檔名與側錄中的 archive 欄位、校驗列檔名更新 |

## 可重現流程

使用專案根目錄、Node 24.14.0、Python 3.14.3、zlib 1.3.1.zlib-ng、鎖定版 Three.js 0.187.0。新環境先依 lockfile 執行 `npm.cmd ci`。此次使用已安裝的鎖定依賴。需要指定 Python 時以 `PAINTINGS_PYTHON` 指向執行檔。

```powershell
npm.cmd run package
npm.cmd run verify:rc1
```

既有機器已保留 rc1，不要覆蓋。重建另用 `npm.cmd run package -- --repeat`，在同層保留獨立 `repeat-*` 目錄。`verify:rc1` 固定核對標準 rc1，另產生新的 `courses-*` 本機副本。驗收期間只需啟動既有解壓站。

1. [封裝器](../scripts/package.mjs) 以排他方式建立輸出目錄，在兩個全新目錄各呼叫一次 [allowlist 建置](../scripts/build.mjs)，不讀取 dist、舊 Phase 10 包或教師課程。遇到未知檔案或缺檔即停止。
2. [PR #28 逐檔基準](evidence/phase-15/pr28-sha256.txt) 取自已核對原 ZIP 和 inventory 的檔案內容。僅在暫存目錄內還原能完全匹配舊雜湊的文字換行。本機兩次各還原 51 檔。其餘差異直接失敗，無須把私人封裝放入 Git。
3. [ZIP 寫入器](../scripts/package_zip.py) 限制路徑及重複名稱，檢查空白作業清單，依序寫入固定時間、權限與 Deflate 9。逐項重讀檢查內容與 CRC。兩次 ZIP、清單與校驗檔均逐位元比較。最終雜湊必須吻合 #28。若不同壓縮器產生不同位元，先查環境與逐檔清單，不放寬驗證。
4. 從已核對 ZIP 解壓至 static，再驗 321 個雜湊，最後才放置校驗檔。標準封裝成功，再次直接呼叫收到預期 EEXIST 且原檔未變。另用 --repeat 完成第二組雙建置，結果相同。
5. [驗證器](../tests/phase-15-rc1.mjs) 核對解壓清單、檔案、MIME、連結與課程。另用 Python ZipFile.testzip、SHA-256、檔案列表及位元直接比較 #28、RC1 解壓站、合成站非課程部分。紀錄在 `rc1/archive-audit.log`、`rc1/http-practice.log`、上層 `packaging.log`、`repeat.log`、`no-overwrite.log`。
6. 在 PowerShell 依 [部署指南](deployment.md) 核對檔名、大小、SHA-256，另用 Expand-Archive 解壓到 `rc1/isolated-check/`，重新逐檔核對 321/321 通過。人工驗收仍用 `rc1/static/`。

## 內容及保留原因

- 194 個 assets、113 個 src、9 個 vendor、3 個 HTML、1 份第三方聲明、1 份空白 manifest。含 166 GLB（星夜 6、清明一般建築 124、地標 33、虹橋 3）、25 PNG、1 WebP、1 SVG、1 BIN。完整清單以 inventory 為準。
- 正式使用自行繪製的六區 SVG，`handscroll-image.js` 的 panorama 為 null。封裝不含原畫、圖錄、研究目錄、驗證輸出、其他 ZIP、課程題庫、調查報告、憑證、Git、依賴目錄、Playwright、工具、Blender 原檔或備份。
- 保留 architecture-review、environment-review 兩個檢視器及其控制模組。WebGPU、TSL、OrbitControls 與必要 addons 支援星夜比較及檢視器。原 34 棟的低階比較檔與 building-far.bin 仍在工程模式使用。兩種正式畫質皆維持 56 處 Fixed LOD0。12 組地標沿用獨立策略。
- `THIRD_PARTY_NOTICES.txt`、`vendor/three/LICENSE` 及 IGN 地理標示保留。兩館連結屬出處資訊，不推定數位影像散布權。課程外連僅供使用者選擇，不需要外部 CDN 啟動世界。

## v1.0.0 回退及差異

[正式 v1.0.0](https://github.com/chingchechung/into-the-paintings/releases/tag/v1.0.0) 的 86 條路徑都在候選版，69 檔完全相同（包含全部 36 個原有 assets 與 vendor），8 檔只有換行差異。其餘 9 檔為 index.html、src 下的 main.js、style.css、navigation.js、measure.js、education/learning.js、education/markers.js、world/config.js 及 world/walking.js，涵蓋多畫入口、共用控制及生命週期等歷次整合。原星夜初始化已分至 starry-night.js。這些變更均早於 Phase 15。

原 `.release-artifacts/into-the-paintings-v1.0.0-web.zip` 仍為 4,867,108 bytes，SHA-256 `151bce78fcc2524804dd12ff777f401b31f9fecf4d5aec2527e8178c68538499`。保留 `.review-output/phase-12c5b/final/` 及所有舊版。RC1 尚未發布。
