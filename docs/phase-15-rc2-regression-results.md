# v1.1.0 RC2｜離線回歸驗證

2026-12-18（Asia/Taipei）｜RC1 `269ae4820a976787abd86d9df93166bdbac515d1` → RC2 程式 `88843deaf7f8d0b840e963445c9438632d3fe91f` · [稽核與逐檔差異](phase-15-rc2-packaging-audit.md) · [人工驗收](phase-15-rc2-instructor-review.md)

[教師本機 Chrome 驗收](phase-15-rc2-instructor-review.md) **12/12 PASS、0 FAIL、0 待驗**，時長暫記 10 分鐘。[RC1](phase-15-rc1-instructor-review.md) 原第 11、15、16、19 項均於 RC2 通過。以下為候選封裝時的 Node、Python 與本機 HTTP 結果。此次凍結僅做[唯讀核對](phase-15-rc2-packaging-audit.md)，未重跑瀏覽器或功能測試。

## 實作與檢查範圍

依[原設計](research/qingming-riverside/09-education-and-marker-design.md)在 `createMarkerDisplay` 的 `createCircles` 接入[清明專用模組](../src/worlds/qingming-riverside/ground-motif.js)。四向對稱雲頭、如意卷線及雙圈保留中心留白。深描邊、柔金色與沉玉綠各占一半共用 768 × 384 貼圖。一次建立一個靜態網格、一份材質。只在題組或通過狀態改變時調整索引與 UV。深度測試開啟，無深度寫入、發光、粒子、光源或新倒影 pass。主畫面四題 30、五題 32 個圖紋三角形，為幾何計數。星夜六瓣繪製與共用判分未改。

| 題號 | X, Z（公尺） | 支撐層 | 可見面處理 |
|---|---|---|---|
| Q01 | −19.4, 18.5 | near-west-quay | 從近岸石面原三角形裁出斜面，逐頂點比對支撐層 |
| Q02 | −192, 25.6 | near-bank | 在 Z 26.1 處切開，沿 25 mm 路緣落差接回田地 |
| Q03 | 177, −24 | city-bank | 路面比支撐面高 25 mm |
| Q04 | 330, 25 | near-bank | 路面比支撐面高 25 mm |
| Q05 | 483, 24 | garden-terrace | 使用高臺本層，拒絕下方河岸支撐 |

[新增測試](../tests/phase-15-rc2.test.mjs) 建立完整長卷支撐與現行橋梁、建築及各區障礙。每處 1.84 × 1.84 m 外框含透明邊界取 41 × 41 點，驗證可站立及高度。垂直射線在外緣略向內縮以避免浮點誤差。8,405 點的圖紋與可見地面垂直差為 0.005999879–0.006000191 m。五處均可抵達互動，Q05 另測 2.649 m 可觸發、2.651 m 不可觸發與支撐層錯誤。無新增碰撞體。

同測四題移除 Q05 的索引、箭頭與互動，五題切換、金色與玉綠 UV、兩種品質、減少動態、純欣賞、Clean View、原畫與步行返回。重複 pagehide 後圖紋離開場景，材質、幾何、貼圖各釋放一次。使用替身 DOM 與 Canvas 測試主入口、兩畫分頁、標題、選畫、博物館連結及無障礙文字，於 WebGL 掛載前結束。清明以作品 ID 選擇標題，中文為主標、1736 為副標、英文全名為說明。保留星夜既有介面。

## 執行結果

下列成功項目 exit 0。子集與解壓版複驗有重複測項，無須加總。紀錄位於 `.review-output/phase-15/rc2/`，基準 `rc2-baseline.log` 在上一層。

| 項目 | 實際結果 | 紀錄 |
|---|---|---|
| 全部單元 | 修改前 201/201，RC2 207/207 | rc2-baseline.log、unit.log |
| 新增六項 | 原始碼及 RC2 解壓版各 6/6 | unit.log、http-practice.log |
| 地理、幾何與資源 | 地理 4/4，幾何與資源子集 87/87 | geography.log、geometry-resource.log |
| 課程與生命週期 | 子集 31/31，含 JS/Python 92 組相容性比對。另驗空清單、合成清單與 S01、S02 皆 VALID | course-lifecycle.log、Python CLI |
| 封裝與 HTTP | 根目錄及巢狀各 322/322，核對 MIME、雜湊、入口參數、404、空白課程。保留版 RC1 兩路徑各 321/321 | http-practice.log、rc1-preservation.log |
| 檔案式課程 | 兩畫交替四次初始化，每次載入兩單元。檢查 X、重試、表單門檻、純欣賞、結束及六種錯誤復原 | http-practice.log |
| 手動入口試讀 | 8090、8091、8092 以本機 HTTP 試讀雙入口、圖紋及清單。只有 8092 回傳 S01、S02。已關閉臨時伺服器 | ports.log |
| 無題點場景重播 | RC1、RC2 的 Review 與 Low 各 14 視角，28/28 資料一致。四趟 7,432 步、1,680 次人物取樣相符，20 cells、初始 9 次重建。兩份輸出僅 CPU 計時 updateUs 不同 | control.json、geometry.json、compare.log |

[共用 HTTP 驗證](../tests/phase-15-site.mjs) 只改寫全新合成副本。S01 已通過 Q01 時依序測試 S02 缺檔、JSON 損毀、題目結構錯誤、代碼不符、標題不符及 manifest 重複。六次均保留原進度與鎖定狀態，復原後可再載入。星夜、清明使用相同檔案契約。實際教師檔不在測試或 ZIP 中。

## 重跑指令

以現有候選目錄執行。封裝另見[稽核步驟](phase-15-rc2-packaging-audit.md)。RC1 指令適用仍有該封存的本機。若重新執行，將下列合成路徑改為新印出的目錄。

```powershell
npm.cmd run verify:rc1
npm.cmd run verify:rc2
$env:PAINTINGS_BUILD_OUTPUT='.review-output/phase-15/rc2/static'
npm.cmd test
npm.cmd run test:geography
node --test tests/phase-15-rc2.test.mjs
node --test tests/phase-11a-geometry.test.mjs tests/phase-11b-world.test.mjs tests/phase-12a-bridge-asset.test.mjs tests/phase-12b-assets.test.mjs tests/phase-12c*.test.mjs
node --test tests/education-*.test.mjs tests/painting-registry.test.mjs tests/question-markers.test.mjs tests/phase-11a-markers.test.mjs
python -B -X utf8 tools/validate_assignments.py "$env:PAINTINGS_BUILD_OUTPUT/assignments/manifest.json"
$course='.review-output/phase-15/rc2-courses-5FFAbU/assignments'
python -B -X utf8 tools/validate_assignments.py "$course/manifest.json" "$course/S01.json" "$course/S02.json"
node scripts/handscroll/geometry-audit.mjs .review-output/phase-15/rc1/static
node scripts/handscroll/geometry-audit.mjs .review-output/phase-15/rc2/static
```

## 未執行與限制

未執行 Chrome、Edge、Playwright 或其他瀏覽器自動化。舊測試的標題期望已同步，未執行這些瀏覽器腳本。未更動 Windows 政策、個人設定檔、帳號鎖定調查紀錄或啟動策略。教師另行確認圖紋、操作、換畫及既有教師匯出檔相容性。沒有新增 GPU 量測、Edge 人工結果、真實表單送單、校內網站或 TLS 實測紀錄。
