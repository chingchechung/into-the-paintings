# Gate 11C 教師驗收

使用桌面 Chrome 或 Edge，在儲存庫根目錄執行以下指令。

```powershell
npm.cmd ci
New-Item -ItemType Directory -Path .review-output/phase-11c -Force | Out-Null
$site = '.review-output/phase-11c/instructor-web'
npm.cmd run build -- --output $site
npm.cmd run serve -- 8080 /review/phase-11c/ $site
```

- [清明上河圖一般入口](http://localhost:8080/review/phase-11c/?painting=qingming-riverside) 從已驗收的虹橋 C2／50° 開始。[星夜預設入口](http://localhost:8080/review/phase-11c/) 可用 **Painting Selection** 和清明互換。
- 開啟[清明檢視入口](http://localhost:8080/review/phase-11c/?painting=qingming-riverside&review=1&environment-motion=off)，進入 **Settings**。用 **Reset comparison** 還原 C2、L2、Water B、Medium Batched 與環境時間 6 秒。在 **Composition** 選 **C2 refinement · Lower framing** 看候選；開啟固定原畫框可比較 1250 × 1000 構圖。
- 使用 WASD 或方向鍵步行，按住滑鼠拖曳轉向，按 Shift 加速。從近岸往西可到田園；轉回走過虹橋、城門及大木橋，沿近岸路進金明池。登上高臺後向池面與宮殿轉頭。用 **Original Painting View** 回到目前比較鏡位。[已驗收平面圖](evidence/phase-11b/world-layout.svg)
- 在[同區 Low 入口](http://localhost:8080/review/phase-11c/?painting=qingming-riverside&quality=low) 比較 Water A。用 **Synthetic practice demo** 測試作答進度，靠近浮標按 X。

| # | 驗收項目 |
| --- | --- |
| 1 | 約 840 m 的六區路線保持連續，田園及園林端可到達。 |
| 2 | 可比較虹橋 C2 與候選，兩者都能以一般操作步行離開。 |
| 3 | 田園、碼頭、商街和水岸局部調整後，街景比例與變化合適。 |
| 4 | 金明池眺望與遠景可作為後續建模參考。 |
| 5 | 外圍步行邊界、支撐面及銜接符合預期。 |
| 6 | 雙橋、城門、支路、碼頭及池中亭可走到。 |
| 7 | Review 維持 L2 與 Water B，Low 正常使用 Water A。 |
| 8 | 幀節奏調查的量測條件、結論與限制可核對。 |
| 9 | 可檢視全程路跡與長時間效能紀錄。 |
| 10 | 可確認 Phase 12 的資產規格、座標、預算與替換方式。 |
| 11 | 虹橋製作簡報足以啟動後續樣品審查。 |
| 12 | 星夜和共用教育功能通過複查，跨區與回原畫保留作答，換畫另開新進度。 |

請決定虹橋維持 C2 或採用候選，並審查後續虹橋樣品範圍。Gate 11C 及 Phase 12A 需分別確認。 [兩種構圖](phase-11c-canonical-composition.md) · [測試證據](evidence/phase-11c/README.md) · [虹橋製作簡報](asset-specifications/qingming-riverside/rainbow-bridge-production-brief.md)
