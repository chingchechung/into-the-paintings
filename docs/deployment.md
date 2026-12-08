# 靜態網站部署

教師已在大學網站部署並測試 RC2，回報網站運作正常，並核准 Gate 7。v1.0.0 網站 ZIP 與該 RC2 逐位元相同。ZIP 解壓後可由靜態 HTTP 或 HTTPS 伺服器直接提供，HTML、JavaScript、CSS、模型、貼圖與 Three.js 都由同一站點供應。正式站各項 TLS 設定與實際 Google Form 提交仍無獨立驗證紀錄。 [驗收紀錄](decision-log.md) · [發布核對](release-checklist.md)

## Windows 本機開發

在原始碼專案根目錄使用 Node.js 22 以上與 npm。

```powershell
npm.cmd ci
npm.cmd run dev
```

瀏覽 [本機開發站](http://localhost:8080/) 預設會進入 **Original Painting View**。在開發站選 **Digital Electronics** 展開合成示範。平常可以分開執行建置與啟動伺服器。

```powershell
npm.cmd run build
npm.cmd run serve -- 8080 /course/digital-electronics/into-the-paintings/
```

開發用 `dist/` 只有空白課程清單。教師測試資料放在獨立解壓的網站目錄。

## 打包、校驗與解壓

已取得 v1.0.0 網站 ZIP 和 `SHA256SUMS.txt` 時，直接校驗並解壓。若要從原始碼重建，可在已安裝依賴的專案執行 `npm.cmd run package`，打包需要 Python 3.10 以上。Apache 直接提供解壓後的檔案。

```powershell
$name = 'into-the-paintings-v1.0.0-web.zip'
$zip = Join-Path '.release-artifacts' $name
$expected = '151bce78fcc2524804dd12ff777f401b31f9fecf4d5aec2527e8178c68538499'
$checksumLine = (Get-Content -LiteralPath '.release-artifacts/SHA256SUMS.txt' -TotalCount 1)
if ($checksumLine -ne "$expected  $name") { throw 'Unexpected v1.0.0 checksum or filename' }
if ((Get-Item -LiteralPath $zip).Length -ne 4867108) { throw 'ZIP size mismatch' }
if ((Get-FileHash -Algorithm SHA256 -LiteralPath $zip).Hash -ne $expected) { throw 'ZIP SHA-256 mismatch' }
$site = Join-Path (Get-Location) 'Into the Paintings v1.0.0'
if (Test-Path -LiteralPath $site) { throw 'Choose a new extraction directory' }
Expand-Archive -LiteralPath $zip -DestinationPath $site
```

在目前目錄執行以下指令，可從原始碼專案啟動本機驗證伺服器，只供應剛解壓的網站。

```powershell
node --input-type=module -e "import { serveSite } from './scripts/serve.mjs'; const { url } = await serveSite({ root: process.argv[1] }); console.log(url)" -- $site
```

若要複驗巢狀路徑，在上述 `serveSite` 選項中加入 `mount: '/course/digital-electronics/into-the-paintings/'`，再開啟指令印出的網址。底欄應只有 **Original Painting View**、**Digital Electronics** 和 **Settings**。 [教師複驗清單](phase-7-instructor-review.md)

確認網站根目錄可直接看到 `index.html`、兩個檢視器、`vendor/`、`src/`、`assets/`、`THIRD_PARTY_NOTICES.txt` 和含空清單的 `assignments/`。新版本應解壓到獨立目錄。直接覆蓋舊站可能以空白清單取代現有課程清單。 [教師放置與更新步驟](phase-6-teacher-publishing.md)

## Apache 2.4

使用學校既有 HTTPS 站台。把解壓後的網站目錄放在文件根目錄下的對應子目錄，或請管理員使用 `Alias` 掛載。以下是第一種方式的目錄設定示例，實際路徑由管理員代入。

```apache
<Directory "/srv/www/course/digital-electronics/into-the-paintings">
    Require all granted
    Options -Indexes
    DirectoryIndex index.html
    AddType text/html .html
    AddType application/javascript .js
    AddType text/css .css
    AddType application/json .json
    AddType model/gltf-binary .glb
    AddType image/png .png
    AddType image/webp .webp
</Directory>
```

檢查設定語法後由管理員依既有流程重新載入。以帶最後一個斜線的路徑開站，例如 `/course/digital-electronics/into-the-paintings/`。先複驗 `src/main.js`、`assignments/manifest.json` 及教堂 GLB 的 Content-Type，並確認不存在的資源回傳 HTTP 404。以 HTTPS 提供站點可使用符合限制的原生 WebGPU。一般 WebGL 2 也能從靜態 HTTP 運作。本機 loopback 可被瀏覽器視為可信來源，實驗路徑能否使用仍取決於瀏覽器、GPU 和驅動。 [Apache MIME 設定](https://httpd.apache.org/docs/2.4/mod/mod_mime.html) · [Apache Alias](https://httpd.apache.org/docs/2.4/mod/mod_alias.html) · [瀏覽器安全來源](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Secure_Contexts) · [WebGPU 條件](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API)

## 驗收與排錯

| 現象 | 檢查方式 |
| --- | --- |
| 頁面無法啟動 | 確認由 HTTP(S) 開啟，網址根目錄正確，且 HTML 中指向本地的 JS、CSS、GLB 和 PNG/WebP 都回傳正確內容與類型。 |
| 清單是空白 | v1.0.0 的空白清單是預期結果。若已放置課程，檢查實際站點的 `assignments/manifest.json`，再按 **Refresh list**。 |
| 看得到單元，但無法開始 | 檢查 `Sxx.json` 大小寫、HTTP 狀態、schema、單元 ID 與正規化後的標題。用離線 CLI 檢查同批檔案。 |
| WebGPU 預覽未使用原生後端 | 在 **Diagnostics** 檢查實際渲染後端。先複驗 HTTPS、安全來源及 GPU 支援；正式複驗以 WebGL 2 為主。 |
| 需要暫時降低繪圖負擔 | 在 **Settings** 選 **Light · 30 FPS cap**。Low 保留主要場景、碰撞和題點，降低渲染解析度及部分植物、閃光負擔。 |

自動複驗環境為 Windows 11 桌面 Chrome 與 Edge，以及 Intel Core i7-12700、Intel UHD 770。v1.0.0 以本機靜態 HTTP 檢查根目錄與巢狀路徑。學校站的實地結果來自教師回報。其他 GPU、行動裝置、正式站 TLS 設定與真實表單提交仍需對應環境驗證。 [版本與測試證據](phase-7-release-candidate.md) · [教師複驗](phase-7-instructor-review.md)
