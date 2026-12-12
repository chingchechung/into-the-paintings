# Gate 11C 教師驗收

使用桌面 Chrome 或 Edge，在儲存庫根目錄執行以下指令。

```powershell
npm.cmd ci
New-Item -ItemType Directory -Path .review-output/phase-11c -Force | Out-Null
$site = '.review-output/phase-11c/instructor-web'
npm.cmd run build -- --output $site
npm.cmd run serve -- 8080 /review/phase-11c/ $site
```

- [清明上河圖一般入口](http://localhost:8080/review/phase-11c/?painting=qingming-riverside) 從教師選定的虹橋 C2 Refined／50° 開始。[星夜預設入口](http://localhost:8080/review/phase-11c/) 可用 **Painting Selection** 和清明互換。
- 開啟[清明檢視入口](http://localhost:8080/review/phase-11c/?painting=qingming-riverside&review=1&environment-motion=off)，進入 **Settings**。用 **Reset comparison** 還原 C2 Refined、L2、Water B、Medium Batched 與環境時間 6 秒。在 **Composition** 選原始 C2 可重現歷史比較。開啟固定原畫框可比較 1250 × 1000 構圖。
- 使用 WASD 或方向鍵步行，按住滑鼠拖曳轉向，按 Shift 加速。從近岸往西可到田園；轉回走過虹橋、城門及大木橋，沿近岸路進金明池。登上高臺後向池面與宮殿轉頭。用 **Original Painting View** 回到目前比較鏡位。[已驗收平面圖](evidence/phase-11b/world-layout.svg)
- 在[同區 Low 入口](http://localhost:8080/review/phase-11c/?painting=qingming-riverside&quality=low) 比較 Water A。用 **Synthetic practice demo** 測試作答進度，靠近浮標按 X。

## 教師驗收紀錄

教師於 **2026-12-12（Asia/Taipei）** 檢查 `0cd1cb6c5fa76212d82a32174eea4c319421106b`，回報 **12／12 通過**，選定 **C2 Refined — Lower Framing**，並接受現有 Blender 規格作為後續工作基準。教師同意後續製作虹橋模型樣品，這次沒有其他修正要求。

| # | 教師確認通過的項目 |
| --- | --- |
| 1 | 約 840 m 六區世界與連續探索運作正常。 |
| 2 | 虹橋原始 C2 與 C2 Refined 均可正常步行離開。 |
| 3 | 田園、河岸聚落及商街調整獲接受。 |
| 4 | 金明池與園林視景獲接受。 |
| 5 | 世界邊界與碰撞行為正常。 |
| 6 | 虹橋、大木橋、城門及支路可通行。 |
| 7 | L2、Water B 及 Low Water A 運作正常。 |
| 8 | 幀節奏調查獲接受。 |
| 9 | 長時間測試結果獲接受。 |
| 10 | Blender 資產規格獲接受，作為後續開發基準。 |
| 11 | 同意下一階段先製作虹橋模型樣品。 |
| 12 | 星夜與共用教育功能運作正常。 |

Gate 11C 的教師驗收以選定構圖成為一般入口並完成驗證為條件。PR #14 供獨立最終審查。Phase 12A 啟動條件為 PR #14 合併與另外提供的實作指示。 [兩種構圖](phase-11c-canonical-composition.md) · [收尾驗證](evidence/phase-11c/refinement/README.md) · [虹橋製作簡報](asset-specifications/qingming-riverside/rainbow-bridge-production-brief.md)
