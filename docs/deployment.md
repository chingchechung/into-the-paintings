# 靜態網站部署與回退｜v1.1.0

**本機 Chrome 驗收已通過，校內站尚未部署驗證。** v1.1.0 正式 ZIP 與 RC2 的 322 個檔案及整份 ZIP 位元完全相同。教師已確認既有匯出檔相容。以下是本機核對及日後獲准的校內操作步驟。GitHub 發布不會自動更新校內站。

**不要直接覆寫 v1.0.0 網站或課程清單。** 凍結的 RC2 原包、解壓站、[RC1](phase-15-rc1-packaging-audit.md) 及舊版備份保留原狀。合成課程副本只供本機驗收。

[正式封裝稽核](v1.1.0-packaging-audit.md) · [本機驗收](phase-15-rc2-instructor-review.md) · [課程發布](phase-6-teacher-publishing.md) · [發布核對](release-checklist.md)

## 1　先核對並解壓

在專案根目錄使用以下 PowerShell，或將 `$dir` 改為放有正式 ZIP 與 `SHA256SUMS.txt` 的目錄。`runtime-inventory.json` 僅供本機稽核，GitHub 下載者不需要此檔。先檢查 SHA-256，確認符合後再解壓至獨立目錄。

```powershell
Set-Location C:\Codex_program\into-the-paintings
$dir = '.release-artifacts/v1.1.0'
$name = 'into-the-paintings-v1.1.0-web.zip'
$zip = Join-Path $dir $name
$expected = '4a3c387dbc8cc31846a88cc7ffbfa37efcbbea6f1299cd8b4149a55d1bddf70b'
$sum = Get-Content -LiteralPath (Join-Path $dir 'SHA256SUMS.txt') -TotalCount 1 -ErrorAction Stop
if ($sum -ne "$expected  $name") { throw 'Wrong checksum file or ZIP name' }
if ((Get-Item -LiteralPath $zip -ErrorAction Stop).Length -ne 20188213) { throw 'Wrong ZIP size' }
if ((Get-FileHash -LiteralPath $zip -Algorithm SHA256 -ErrorAction Stop).Hash -ne $expected) { throw 'Wrong SHA-256' }

# 解壓至全新的本機暫存目錄，保留原 ZIP、正式站與授課資料。
$site = Join-Path ([IO.Path]::GetTempPath()) ('into-the-paintings-v1.1.0-' + [guid]::NewGuid().ToString('N'))
if (Test-Path -LiteralPath $site) { throw 'Choose a new directory' }
Expand-Archive -LiteralPath $zip -DestinationPath $site -ErrorAction Stop
if (!(Test-Path -LiteralPath (Join-Path $site 'index.html') -PathType Leaf)) { throw 'Missing entry' }
$inventoryFile = Join-Path $dir 'runtime-inventory.json'
if (Test-Path -LiteralPath $inventoryFile -PathType Leaf) {
    $inventory = Get-Content -LiteralPath $inventoryFile -Raw -Encoding UTF8 -ErrorAction Stop | ConvertFrom-Json
    if ($inventory.archive -ne $name -or $inventory.zipSha256 -ne $expected -or $inventory.files.Count -ne 322) { throw 'Wrong inventory' }
    foreach ($file in $inventory.files) {
        $path = Join-Path $site $file.path
        if ((Get-FileHash -LiteralPath $path -Algorithm SHA256 -ErrorAction Stop).Hash -ne $file.sha256) {
            throw "Unexpected file content $($file.path)"
        }
    }
}
$files = @(Get-ChildItem -LiteralPath $site -File -Recurse -Force -ErrorAction Stop)
if ($files.Count -ne 322 -or ($files | Measure-Object -Property Length -Sum).Sum -ne 65009354) { throw 'Wrong runtime size' }
Write-Output $site
```

已解壓站共 322 個檔案。保留根目錄的三份 HTML、`src/`、`vendor/`、`assets/`、`assignments/manifest.json` 和 `THIRD_PARTY_NOTICES.txt`。壓縮檔、清單側錄、測試紀錄及工具放在網站之外。驗證本機巢狀路徑時執行以下指令，再把 [測試網址](http://127.0.0.1:8091/course/digital-electronics/into-the-paintings/) 貼進既有瀏覽器。

```powershell
node scripts/serve.mjs 8091 /course/digital-electronics/into-the-paintings/ "$site"
```

## 2　獲准後建立獨立校內測試站

1. 先記錄 v1.0.0 現行站點對應的實體目錄及回退方式，備份全站與完整課程至非公開位置。由管理員核對清單、雜湊與備份時間。
2. 建立獨立目錄並限制存取。只複製上一步核對成功的 `$site` **目錄內容**，不複製上層目錄或本機合成課程站。暫留空白清單。
3. 使用測試站網址核對首頁及清明直接入口、相對路徑、資源回應類型、空白清單與示範。請求不存在的 JS 或 JSON 應收到 404。若收到首頁 HTML、出現權限錯誤或影響現行站，停止移轉並先排除原因。

使用獨立測試路徑，例如 `/course/digital-electronics/into-the-paintings-v1-1-0-test/`。不得指向正式站的實體目錄、共享作業目錄或其連結。先限制測試站的使用對象。只放經核對的解壓內容，保留相對目錄及大小寫。入口使用尾斜線，保留 `?painting=starry-night` 或 `?painting=qingming-riverside`。伺服器只須提供靜態 HTTP(S)，不需要 Node、Python、資料庫或外部 CDN。正式操作需瀏覽器支援 WebGL 2。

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

1. 確認上一步的私人備份可讀、測試站與正式站目錄沒有共用檔案，且空白站已核對。教師已確認既有匯出檔在本機相容，仍需在校內核對本次實際移轉的檔案。
2. 把教師原有已核准匯出檔的**副本**放在私下暫存目錄。既有 Maze Lab 格式不變，可沿用 v1、v2，不需全部重製。清單採 schemaVersion 1，S01 至 S12 的檔名須與 unitId 完全相同，例如 `S01.json`。清單標題與檔內正規化後標題須相符。
3. 從原始碼專案根目錄執行下列唯讀檢查。驗證會檢查清單及每個列出的單元。若失敗，先修正副本，保留現行檔案不動。

```powershell
$course = Read-Host '私人暫存目錄的完整路徑'
python -B -X utf8 tools/validate_assignments.py (Join-Path $course 'manifest.json')
if ($LASTEXITCODE -ne 0) { throw 'Invalid published assignment set' }
```

4. 只複製清單中經核准的 `Sxx.json` 到獨立測試站的 `assignments/`。核對每份檔案可讀並與已驗證副本相同，再將相符清單放到**測試站**的 `assignments/manifest.json`，重新驗證整組檔案。後續更新應先在獨立目錄備妥全套檔案，避免混版。未發布草稿、備份、個資及合成測試站不得上傳。公開 JSON 含答案，僅適合作為練習。
5. 從兩幅畫各開啟 Digital Electronics → Refresh list → Published assignment → Start assignment。核對清單與核准單元相符，測試題數、影片連結、重試、解析、進度及所有必要題目通過後的 Form 解鎖。確認沒有自動跳轉。不要實際送單。
6. 分開記錄本機與校內結果。校內紀錄包含測試日期與時區、瀏覽器、網站版本與雜湊、移轉單元代碼、兩畫結果與回退檢查。校方內部路徑和私人課程留在校內。只有另獲教師批准後才可切換正式站，屆時須再次核對最新課程與備份，完整切換目錄並檢查快取。

## 4　排錯與回退

| 現象 | 檢查 |
|---|---|
| 空白畫面或模組錯誤 | 確認 HTTP(S)、尾斜線及 WebGL 2。檢查 src/main.js、vendor/three/three.module.js、GLB、SVG 狀態與類型，排除 200 HTML 錯誤頁及舊快取 |
| 清單空白 | 原 ZIP 預設如此。自備課程站核對實際清單網址、大小寫、JSON 類型與權限，再按 Refresh list |
| 單元無法啟動 | 檢查檔名、ID、標題、單元格式、重新導向及 404。重新驗證整份清單。失敗不得清除既有進度 |
| 影片或表單未開 | 先區分示範與發布單元。確認所有題目通過，另查服務權限、網址與校網限制 |
| 倒影或流暢度異常 | 記錄畫質、視角、瀏覽器、裝置、操作及 Settings 診斷。Low 與倒影目標不可用時採 Water A |

### 回到 v1.0.0

1. 測試站出現異常時停止移轉，維持原站對外服務。若日後正式切換後發現首頁、課程或關鍵資源異常，先保存問題版本及切換後教師更新的副本。
2. 由管理員依原流程將站點指回已備份的 v1.0.0 目錄及相符課程。若必須重建，使用 [v1.0.0 正式包](https://github.com/chingchechung/into-the-paintings/releases/tag/v1.0.0) `into-the-paintings-v1.0.0-web.zip`（4,867,108 bytes，SHA-256 `151bce78fcc2524804dd12ff777f401b31f9fecf4d5aec2527e8178c68538499`），再從私人備份還原課程。舊版空白清單不能還原教師資料。
3. 依校方流程更新快取，核對星夜首頁、原有清單與單元載入。比對切換後新增的教師檔案，經教師確認後處理差異並記錄回退時間與結果。
