# Gate 12C.5B 教師人工驗收表

**教師人工驗收 20/20 PASS。** 2026-12-17（Asia/Taipei）教師回報相較 PR #27 主觀流暢度大致相同，美術品質、Fixed LOD0、Water B 倒影、長時間漫遊、名畫切換和寬版簡易長卷示意圖皆正常，同意採用最佳化成果。[PR #28](https://github.com/chingchechung/into-the-paintings/pull/28) 已合併至 main，提交 `c22ffefde6d73bbdc4f6a6cd82cc4c47f5f66d4d`。以下保留當時的驗收方式。

## 先開候選版

在 PowerShell 執行以下兩行。伺服器僅監聽本機，不會開啟瀏覽器。

```powershell
Set-Location C:\Codex_program\into-the-paintings
node scripts/serve.mjs 8080 / .review-output/phase-12c5b/final/static
```

把 [5B 清明世界](http://127.0.0.1:8080/?painting=qingming-riverside) 或 [一般入口](http://127.0.0.1:8080/) 的網址貼到已開啟的瀏覽器。WASD 行走，拖曳轉向，按住 Shift 加速。

## 需要比較時

在另一個 PowerShell 視窗執行以下兩行。用同一瀏覽器、相同視窗大小依序檢視，避免兩版同時播放。結束時在各 PowerShell 按 Ctrl+C。

```powershell
Set-Location C:\Codex_program\into-the-paintings
node scripts/serve.mjs 8081 / .review-output/phase-12c5a/final/static
```

| 入口 | PR #27 | 5B |
|---|---|---|
| 一般操作 | [基準](http://127.0.0.1:8081/?painting=qingming-riverside) | [候選](http://127.0.0.1:8080/?painting=qingming-riverside) |
| Review Water B，時間固定 | [基準](http://127.0.0.1:8081/?painting=qingming-riverside&review=1&environment-motion=off) | [候選](http://127.0.0.1:8080/?painting=qingming-riverside&review=1&environment-motion=off) |
| Low Water A，時間固定 | [基準](http://127.0.0.1:8081/?painting=qingming-riverside&review=1&environment-motion=off&quality=low) | [候選](http://127.0.0.1:8080/?painting=qingming-riverside&review=1&environment-motion=off&quality=low) |

## 建議比較方法

1. 先看固定時間的 C2 Refined，兩版皆保持 6 秒、相同畫質、顯示比例及視窗尺寸。等建築載入穩定，再從 Settings 開啟 **Show diagnostics**。比較 draws、tris、GPU ms、frame ms、所在座標與可見區塊。GPU 若顯示 n/a，記錄無法量測。單次顯示值不能當作整段行走的百分位數。
2. 依下表靠近相同 X、Z，面向同一地標。左右及上下轉動，特別看畫面邊緣的倒影。先靜止比圖，再開啟環境動態重走。記下暖機狀態、解析度、裝置像素比與畫質。測試時維持原設定，無須清除個人資料。
3. 若需分開記錄主畫面、倒影和間隔百分位，可在既有診斷頁面自行於開發者工具 Console 手動執行一次 `await window.__skyReview.measure(5000)`。僅供選擇使用。保持分頁可見，勿同時進行其他量測。結果中的 `timing.mainDrawsMedian`、`timing.mainTrianglesMedian`、`timing.reflectionDrawsMedian` 和 `timing.reflectionTrianglesMedian` 分列兩個通道。`medianMs`、`p95Ms`、`p99Ms` 為送出影格的間隔，`cpuSubmitMedianMs` 僅涵蓋提交，`gpuMedianMs` 無值時留空。無需安裝工具或修改瀏覽器安全設定。
4. 使用一般操作入口走一遍往返，建議每種畫質持續 10 分鐘以上，交替正常步行、Shift 和快速轉身。觀察剛進入的延遲、長時間卡頓、回到原處有無消失或閃動。教師回報長時間漫遊正常，未逐項提供時長或幀率。

| 場景 | X、Z 公尺 | 面向與觀察 |
|---|---|---|
| 虹橋與兩岸 | 原畫視角、0 / 0 | 看橋拱下與船帆，再上橋轉向兩岸看攤位 |
| 校場與商街 | 70 / −62、148 / −24 | 朝兩組騎兵和街道東方，側身看遮棚與柱列 |
| 大木橋與碼頭 | 320 / −3、362 / 15.6 | 朝橋南端、碼頭西側，觀察貨物和低角度水面 |
| Wide | 465 / 67 | 沿池後岸向西，對準 416 / 66 附近 |
| Panorama | 401 / 62 | 朝 445 / 77 附近看宮苑、屋脊及近岸倒影 |
| 池岸與長廊 | 402.5 / 59.9、447 / 78.13 | 向東看水、船與柱間遠景，轉身回看 |

## 人工判定

| 項 | 請檢查 | 結果 |
|---|---|---|
| 01 | 正式六區示意圖、寬度、位置、隱藏與恢復、定位框連續 | PASS |
| 02 | C2 Refined、虹橋 B、橋頂及兩岸的攤棚與人群完整 | PASS |
| 03 | Review 水面波動、船舶、橋拱與倒影吻合，轉身不裁切 | PASS |
| 04 | Low 水面正常，兩種畫質下 56 處建築窗格、梁柱都連續 | PASS |
| 05 | R1 牧牛、秧行、小橋與戲臺，接河港的路面及植栽保留 | PASS |
| 06 | R2a 岸邊裝卸、作坊、木筏與進入 R2b 的人群層次正常 | PASS |
| 07 | R3 校場 42 步兵與兩組各三騎、城門及街巷完整 | PASS |
| 08 | 府院、商街出口路緣、大木橋與掛畫長廳接續自然 | PASS |
| 09 | R4 圓窗屋、貨岸、陶器、靜船及過渡至園門的景物穩定 | PASS |
| 10 | 鹿群、雙亭、池中亭與支路，環境動態停住及恢復正確 | PASS |
| 11 | Wide、Panorama、臨水柱廊與水上樓閣，倒影連續 | PASS |
| 12 | 宮苑、高臺、終點回望，各支路及七處交界可來回通行 | PASS |
| 13 | 正常行走、Shift、快速轉頭沒有明顯突現、落空或新阻擋 | PASS |
| 14 | Review 長時間漫遊與回程的操作流暢度可接受 | PASS |
| 15 | Low 長時間漫遊與回程的操作流暢度可接受 | PASS |
| 16 | 初始等待、回訪及多次切換後沒有明顯延遲累積或缺圖 | PASS |
| 17 | Settings、Clean View、Fullscreen 可正常進出 | PASS |
| 18 | 內建五題示範的 Q01–Q05 可達，返回 Original Painting View 保留進度 | PASS |
| 19 | Painting Selection 切換清明與星夜，重新進入開新學習階段，星夜漫遊正常 | PASS |
| 20 | 對照 PR #27，22 個圖區原有美術、光照、人物與地標品質可接受 | PASS |

內建練習請選 Digital Electronics → Synthetic practice demo → Five questions (v2)。此模式不需真實課程或表單。若遇問題，記下版本、畫質、位置、方向、是否開啟動態及當時的診斷值。

教師判定　20/20 PASS，同意採用。

[效能比較](phase-12c5b-performance.md) · [資源與取捨](phase-12c5b-resource-optimization.md) · [執行紀錄](phase-12c5b-results.md)
