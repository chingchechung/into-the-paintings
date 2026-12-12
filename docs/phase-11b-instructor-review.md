# Gate 11B 教師驗收

本次審查可在桌面 Chrome 或 Edge 從頭走完清明上河圖六區。建議先以 Review 畫質看虹橋與金明池，再用 Low 比較同一位置。請由儲存庫根目錄執行以下指令。

```powershell
npm.cmd ci
New-Item -ItemType Directory -Path .review-output/phase-11b -Force | Out-Null
$site = '.review-output/phase-11b/instructor-web'
npm.cmd run build -- --output $site
npm.cmd run serve -- 8080 /review/phase-11b/ $site
```

- [預設星夜](http://localhost:8080/review/phase-11b/) 與 [清明上河圖](http://localhost:8080/review/phase-11b/?painting=qingming-riverside) 使用同一入口，可用底部的 **Painting Selection** 互換。
- [清明檢視模式](http://localhost:8080/review/phase-11b/?painting=qingming-riverside&review=1) 可從 **Settings** 開啟步行支撐面與交接診斷。若需比對水面，可另開 [Low 畫質](http://localhost:8080/review/phase-11b/?painting=qingming-riverside&quality=low)。
- 從虹橋構圖出發，按住滑鼠拖曳轉向，使用 WASD 或方向鍵步行。按 Shift 加速。依平面圖先沿近岸往卷首，可到田園端；轉回主線，經虹橋到對岸、穿城門，走大木橋回到近岸，再經園門抵達金明池與終點高臺。 [六區與路線圖](evidence/phase-11b/world-layout.svg)
- 從 **Digital Electronics** 選 **Synthetic practice demo**。靠近箭頭後按 X，或點附近問題提示。Q01 在虹橋近岸，Q02 在田園段，Q03 在城內，Q04 在作業水岸，Q05 在園林高臺。四題版只出現 Q01–Q04。 [題點座標](evidence/phase-11b/temporary-question-anchors.json)

## 驗收清單

- [ ] R1 田園、R2a 聚落碼頭、R2b 虹橋市集、R3 城門商街、R4 大木橋與作業水岸、R5 金明池園林依序可辨識，走完全程沒有換景或無意的阻隔。
- [ ] 田園端與園林高臺皆可到達。主路、河岸及園路銜接自然，田園小橋、城外石短橋和水岸小跨越可通行。
- [ ] 虹橋及大木橋雙向可通行，城門拱洞可步行穿過。欄杆、水邊與封閉立面提供合理的邊界。
- [ ] 商街支路、碼頭、園林岔路與池中亭可探索。主要地標的比例、間距與地形銜接適合後續調整。
- [ ] Review 預設 L2 與 Water B，Low 使用 Water A。在任一區按 **Original Painting View** 可回到虹橋原始鏡位。
- [ ] 暫定題點可走到並開啟。跨區或回原畫保留本次進度，換畫或經瀏覽器上一頁／下一頁重開世界時另起作答。
- [ ] 星夜入口、Hybrid C 天空、地形、步行、作答與原畫視角維持既有體驗。
- [ ] 檢視 840.344 m 初版路程、兩種速度的實測與初步效能。記下需縮放的區段、希望保留的支路，以及可見物件密度過高或過低的位置。 [走測](phase-11b-world-scale-and-traversal.md) · [效能](phase-11b-performance-results.md)

## 教師驗收紀錄

教師完成獨立審查，在 `2547199d6fb0a634bec7a13142d483d44f358ce7` 通過 **14／14** 項，未提出其他修正要求。PR #13 已由教師合併至 `main`，合併提交為 `cab66cfba428698950a6d8e4f2d4c1c7aa39c354`。 [PR #13](https://github.com/chingchechung/into-the-paintings/pull/13)

| # | 確認通過 |
| --- | --- |
| 1 | 六個主要區域皆可辨識。 |
| 2 | 從虹橋可抵達田園端點。 |
| 3 | 從田園端點可抵達金明池。 |
| 4 | 虹橋可雙向通行。 |
| 5 | 城門可步行穿過。 |
| 6 | 大木橋可雙向通行。 |
| 7 | 小跨越、碼頭與池中亭可探索。 |
| 8 | 區域交界無非預期障礙或高度跳變。 |
| 9 | 河岸、橋梁與建築碰撞符合驗收要求。 |
| 10 | 約 840 m 的實作路線成為後續開發基準。 |
| 11 | L2 與 Water B 顯示正常。 |
| 12 | 從各區可回到原畫視角。 |
| 13 | 教育系統與跨區作答保留正常。 |
| 14 | 星夜、畫作選擇與既有控制正常。 |

Phase 11C 已另行授權，採用本次驗收的路網與尺度。 [Phase 11B 結果](phase-11b-results.md) · [Gate 11C 檢查項目](phase-11c-instructor-review.md)
