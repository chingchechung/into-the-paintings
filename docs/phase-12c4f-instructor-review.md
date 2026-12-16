# Gate 12C.4F 教師驗收表 · 大木橋與兩岸生活

教師已確認 **20/20 PASS**，Review Water B 及 Low Water A 的實際操作流暢度均可接受。2026-12-17（Asia/Taipei）記錄。前次 R3 20/20 及騎兵補充驗收 8/8 維持。

## 本機 PowerShell

在已備妥驗收資料的研究機執行。每個快速入口會開一個可操作的視窗，關閉後可換下一個入口。將 `chrome` 換成 `msedge` 即可使用 Edge。

```powershell
Set-Location C:\Codex_program\into-the-paintings
node scripts/handscroll/city-walk.mjs approach chrome --waterfront
```

| 取代 `approach` 的參數 | 起點與看點 |
|---|---|
| `fromcity` | 圖 14 與 15 交界，向駱駝及長廳前進 |
| `scrolls` | 特色建築近看，並列掛畫、器物桌與圓櫺 |
| `approach` | 橋頭正向，沿橋中央走向對岸 |
| `crest` | 橋頂往水階一側 |
| `moon` | 由橋上看白牆圓窗、交叉欄杆與篷船 |
| `opening` | 從對岸正看圓窗及客船 |
| `inside` | 從對岸廊簷下斜看圓窗內側 |
| `treads` | 從岸緣俯看水階與工作者 |
| `meal` | 矮橋後的棚下飲食 |
| `landing` | 岸上工作區，轉向水面看貨船，再回看大木橋 |
| `exit` | 圖 17 與 18 交界，向園林入口走 |
| `C2` | 正常清明上河圖入口，檢查虹橋 B 與定位框 |

原畫對照請在本機開啟下列檔案。按 R4 篩選，14 和 18 是相鄰索引。選 15、16、17，點開「其餘」查看各組同位置截圖，點圖可放大。早期記錄在各頁下方。

```powershell
Invoke-Item .review-output\phase-12c4f\atlas-r4\index.html
```

一般入口請在專案根目錄執行下列命令，再開啟 [一般網站](http://localhost:8080/) 或 [清明上河圖](http://localhost:8080/?painting=qingming-riverside)。以 Ctrl+C 停止。

```powershell
node scripts/serve.mjs 8080 / .review-output/phase-12c4f/final/static
```

其他電腦可解壓 `.review-output/phase-12c4f/final/into-the-paintings-phase-12c4f-verification-web.zip`，在含 `index.html` 的目錄執行 `python -m http.server 8080 --bind 127.0.0.1`。ZIP 採寬版示意圖和空白作業清單。快速入口使用本機研究版長卷，圖錄和 `local-review` 均不可公開。

## 建議走法與檢核

一般以 W 前進、滑鼠轉向，按住 Shift 加速。請在兩種畫質各走一趟，記下發生問題的入口、朝向與畫質。跨橋後看左手邊，再往矮橋、棚下食桌和最末一艘貨船。從橋尾倒走回長廳，可看出橋兩側是否自然銜接。

| 項次 | 檢查內容 | 結果 |
|---|---|---|
| 01 | 從 R3 走入 R4，街道自然過渡到較開闊的橋前聚集區 | PASS |
| 02 | 原有長廳與成對馱獸可辨，與後方掛畫形成前後層次 | PASS |
| 03 | 五軸掛畫、山牆高低、器物桌與圓櫺符合圖 15 印象 | PASS |
| 04 | 樹下圍觀、岸邊吊網與路人衣著有區別，疏密合宜 | PASS |
| 05 | 橋身、基座、引道與欄杆仍清楚，從木棧臺能看見側面 | PASS |
| 06 | 挑擔、推車與停步看水者不妨礙正反向行走及加速 | PASS |
| 07 | 由橋頂轉看兩岸，能辨識碼頭、房舍與船隻的相對位置 | PASS |
| 08 | 圖 16 圓洞內有人，外側有水階、廊柱與篷船 | PASS |
| 09 | 臨街側窗櫺、棚架、車擔與作業院落有各自用途感 | PASS |
| 10 | 圖 17 的食桌、布棚、長廊與裝卸點有別於虹橋市集 | PASS |
| 11 | 船員、乘客、盤繩、容器及貨物落在合理位置 | PASS |
| 12 | 岸緣、木棧臺、矮橋與戶外空間碰撞合理，水階和船隻僅供觀賞 | PASS |
| 13 | 到達 Q04 及圖 18 入口，定位框連續，既有園林保持原貌 | PASS |
| 14 | 正常步行、Shift 和快速轉頭時，人物與建物沒有明顯突變 | PASS |
| 15 | Review 水面 B 的倒影、裝卸點與長時間移動流暢度可接受 | PASS |
| 16 | Low 水面 A 的畫質、步行、轉向與初次載入可接受 | PASS |
| 17 | R1 戲臺、R2a 河岸、C2 虹橋 B、R3 校場騎隊、府第及城門維持 | PASS |
| 18 | Settings、Clean View、全螢幕、環境動態及原畫視角返回正常 | PASS |
| 19 | 答題進度、切換名畫後的新工作階段與星夜操作正常 | PASS |
| 20 | 對照圖 15–17，從街道過橋再到工作水岸，整體有走進長卷的感受 | PASS |

教師結論與備註　＿＿＿＿＿＿＿＿＿＿

[配置圖](research/qingming-riverside/phase-12c4f-waterfront.svg) · [原畫差異](phase-12c4f-artwork.md) · [模型清單](phase-12c4f-assets.md) · [量測](phase-12c4f-performance.md) · [自動測試](phase-12c4f-results.md)
