# 靜態網站部署與回退｜v1.1.0 RC2

**目前只做本機驗證。** RC1 解壓站、ZIP 及[原始校驗值](phase-15-rc1-packaging-audit.md)留存。RC2 的合成課程副本只供本機驗收。 學校站仍由教師與管理員決定是否及何時變更。原 v1.0.0 正式站、課程清單與私下備份應完整保留。**不可把 RC2 直接解壓到現行網站，也不可用 RC2 空白 manifest 覆蓋現行課程清單。**

[封裝稽核](phase-15-rc2-packaging-audit.md) · [本機三個入口](phase-15-rc2-instructor-review.md) · [課程發布](phase-6-teacher-publishing.md) · [發布核對](release-checklist.md)

## 1　先核對並解壓

專案根目錄可直接使用下列 PowerShell。收到獨立 ZIP 與側錄時，把 $dir 改成它們的目錄。校驗成功才解壓。若只需使用已核對的 `rc2/static/`，執行到「另行解壓」之前即可。

```powershell
Set-Location C:\Codex_program\into-the-paintings
$dir = '.review-output/phase-15/rc2'
$name = 'into-the-paintings-v1.1.0-rc2-web.zip'
$zip = Join-Path $dir $name
$expected = '4a3c387dbc8cc31846a88cc7ffbfa37efcbbea6f1299cd8b4149a55d1bddf70b'
$sum = Get-Content -LiteralPath (Join-Path $dir 'SHA256SUMS.txt') -TotalCount 1 -ErrorAction Stop
if ($sum -ne "$expected  $name") { throw 'Wrong checksum file or ZIP name' }
if ((Get-Item -LiteralPath $zip -ErrorAction Stop).Length -ne 20188213) { throw 'Wrong ZIP size' }
if ((Get-FileHash -LiteralPath $zip -Algorithm SHA256 -ErrorAction Stop).Hash -ne $expected) { throw 'Wrong SHA-256' }

# 另行解壓到全新目錄。已有同名目錄時停止。
$site = Join-Path $dir 'isolated-check'
if (Test-Path -LiteralPath $site) { throw 'Choose a new directory' }
Expand-Archive -LiteralPath $zip -DestinationPath $site -ErrorAction Stop
if (!(Test-Path -LiteralPath (Join-Path $site 'index.html') -PathType Leaf)) { throw 'Missing entry' }
```

已解壓站共 322 個檔案。保留根目錄的三份 HTML、`src/`、`vendor/`、`assets/`、`assignments/manifest.json` 和 `THIRD_PARTY_NOTICES.txt`。壓縮檔、清單側錄、測試紀錄及工具放在網站之外。驗證本機巢狀路徑時執行以下指令，再把 [測試網址](http://127.0.0.1:8091/course/digital-electronics/into-the-paintings/) 貼進既有瀏覽器。

```powershell
node scripts/serve.mjs 8091 /course/digital-electronics/into-the-paintings/ .review-output/phase-15/rc2/static
```

## 2　日後獲准才準備學校測試站

使用獨立測試路徑，例如 `/course/digital-electronics/into-the-paintings-rc2/`。不得指向正式站的實體目錄、共享作業目錄或其連結。先限制測試站的使用對象。只放經核對的解壓內容，保留相對目錄及大小寫。入口使用尾斜線，保留 `?painting=starry-night` 或 `?painting=qingming-riverside`。伺服器只須提供靜態 HTTP(S)，不需要 Node、Python、資料庫或外部 CDN。正式操作需瀏覽器支援 WebGL 2。

管理員可對照以下既有 Apache 2.4 範例檢查測試目錄。依校方現有存取規則處理 HTTPS 及授權，不要放寬權限。不要把遺失的模型、JS 或 JSON 改寫成首頁。

```apache
DirectoryIndex index.html
Options -Indexes
AddType text/html .html
AddType application/javascript .js
AddType application/json .json
AddType text/css .css
AddType model/gltf-binary .glb
AddType application/octet-stream .bin
AddType image/png .png
AddType image/webp .webp
AddType image/svg+xml .svg
```

[Apache MIME 設定](https://httpd.apache.org/docs/2.4/mod/mod_mime.html) · [Alias](https://httpd.apache.org/docs/2.4/mod/mod_alias.html)。實際站點設定、TLS、反向代理、快取與外部連結可用性均待校方實測。

## 3　從 v1.0.0 移轉課程

1. 先備份現行網站與完整課程目錄，記錄時間、版本、檔案清單及校驗值。置於非公開位置。保留舊站可立即復原的路徑。確認測試站仍是獨立副本。
2. 把教師原有已核准匯出檔的**副本**放在私下暫存目錄。既有 Maze Lab 格式不變，可沿用 v1、v2，不需全部重製。清單採 schemaVersion 1，S01 至 S12 的檔名須與 unitId 完全相同，例如 `S01.json`。清單標題與檔內正規化後標題須相符。
3. 從原始碼專案根目錄執行下列唯讀檢查。驗證會檢查清單及每個列出的單元。若失敗，先修正副本，保留現行檔案不動。

```powershell
$course = Read-Host '私人暫存目錄的完整路徑'
python -B -X utf8 tools/validate_assignments.py (Join-Path $course 'manifest.json')
if ($LASTEXITCODE -ne 0) { throw 'Invalid published assignment set' }
```

4. 只把清單中核准公開的 `Sxx.json` 複製至獨立測試站的 `assignments/`。確認每個單元皆可讀後，最後才把成套清單放到**測試站**的 `assignments/manifest.json`。再次驗證。日後更新一樣先在新目錄備妥整批單元與清單，避免混版。未發布草稿、備份、個資及合成測試站不得上傳。公開 JSON 含答案，只適合作為練習。
5. 兩幅畫共用同一目錄。選 Digital Electronics → Refresh list，選取單元後按 Start assignment。以兩種名畫核對題數、影片連結、重試、進度及表單門檻。僅在獲授權的真實課程測試中驗證外部服務，本次不送出表單。
6. 先完成 [人工驗收](phase-15-rc2-instructor-review.md) 和校內測試。正式替換需教師另行批准。屆時以完整已驗證目錄切換，避免原地覆蓋及混合新舊快取。

## 4　排錯與回退

| 現象 | 檢查 |
|---|---|
| 空白畫面或模組錯誤 | 確認 HTTP(S)、尾斜線及 WebGL 2。檢查 src/main.js、vendor/three/three.module.js、GLB、SVG 狀態與類型，排除 200 HTML 錯誤頁及舊快取 |
| 清單空白 | 原 ZIP 預設如此。自備課程站核對實際清單網址、大小寫、JSON 類型與權限，再按 Refresh list |
| 單元無法啟動 | 檢查檔名、ID、標題、單元格式、重新導向及 404。重新驗證整份清單。失敗不得清除既有進度 |
| 影片或表單未開 | 先區分示範與發布單元。確認所有題目通過，另查服務權限、網址與校網限制 |
| 倒影或流暢度異常 | 記錄畫質、視角、瀏覽器、裝置、操作及 Settings 診斷。Low 與倒影目標不可用時採 Water A |

測試站有問題時停止切換，原站照常使用。若日後正式切換後需回退，由管理員依原有流程把站點指回保留的 v1.0.0 目錄及其相符課程版本，核對快取、首頁、課程清單和單元載入。切換後若有教師更新，先私下備份並核對差異，避免遺失。保留問題版本供調查。若需重建，使用 [v1.0.0 正式包](https://github.com/chingchechung/into-the-paintings/releases/tag/v1.0.0) 及 [已記錄的雜湊](phase-15-rc2-packaging-audit.md)，另行復原教師課程。舊版空白清單也不能用來復原正式課程。
