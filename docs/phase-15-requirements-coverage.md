# Phase 15｜Phase 13、14 需求對照

> 下表是 RC1 盤點。2026-12-18（Asia/Taipei）教師決定保留現行五處題點，補上祥雲如意圖紋及移除開發版標示。[RC2 回歸](phase-15-rc2-regression-results.md) 記錄修正與人工待驗範圍。

依 [Plan 原規劃](../Plan.md) 的 13、14、15 三列逐項核對。基準為 [PR #28](https://github.com/chingchechung/into-the-paintings/pull/28) 合併點 `c22ffefde6d73bbdc4f6a6cd82cc4c47f5f66d4d`。區域驗收及 5B 的 20/20 有其各自範圍，沒有獨立 Gate 13 或 Gate 14 全數通過的紀錄。下表列出證據來源，執行數與限制另見 [本輪回歸](phase-15-regression-results.md)。

## Phase 13 環境與動態

| 原需求 | 現有實作與檢查 | 教師證據及剩餘工作 |
|---|---|---|
| 次要建築與畫作專屬共用材質 | [建築](phase-12c3a-results.md) 56 處固定 LOD0、12 個主要地標獨立策略。12B 資產、12C 批次與固定細節測試 | [5B](phase-12c5b-instructor-review.md) 第 04、20 項。保留兩種畫質 |
| 植栽、器具、攤位、車輛與疏密 | [22 圖區](phase-12c5a-matrix.md) 與 [七處銜接](phase-12c5a-integration.md)。[商街](../src/worlds/qingming-riverside/city-street.js) 有貨車與花車。4B–4G 區域測試 | 逐區及 [5A](phase-12c5a-instructor-review.md) 已驗。車輛用作場景陳設，無交通模擬需求 |
| 行人、攤販、船工與人群 | [虹橋](phase-12c4d-results.md)、[水岸](phase-12c4f-results.md) 與分區測試。123 動態、52 半靜態、525 靜態，共 700 人 | 虹橋 B 和岸上活動已驗。5B 第 02、05–09 項 |
| 船、動物與布幡風動 | [舟船](../src/worlds/qingming-riverside/river-prototype.js)、[旗幡](../src/worlds/qingming-riverside/architecture-prototype.js)、[兩組騎兵](phase-12c4e-cavalry.md)、[鹿苑](phase-12c4g-results.md)。含 5B 暫停與恢復測試 | 騎兵補驗 8/8，4G 與 5B 接受。各旗面動作未另做逐件人工判定 |
| 日照、水面、氣氛與選配環境音 | L2、Review Water B、Low Water A。星夜沿用環境音及其測試。清明世界的音訊狀態為 unsupported | 5B 回報倒影正常。清明環境音屬選配，未實作，無新增授權 |
| 通行、密度與效能預算 | 840.344 m 主路與支路，20 cells。11A 支撐、11B 路線、4B–4G 障礙及 [5B 資源測試](phase-12c5b-performance.md) | 5B 長時間走動及換畫正常，主觀流暢度與 #27 大致相同。無指定硬性 FPS 目標，RC1 實機仍待驗 |

## Phase 14 教育整合

| 原需求 | 現有實作與檢查 | 驗收界線 |
|---|---|---|
| Q01–Q05、四題停用 Q05 | [共用面板](../src/education/learning.js)、[星夜](../src/education/markers.js)、[清明實際位置](../src/worlds/qingming-riverside/handscroll-layout.js)。題點、路線及四五題測試 | [Gate 9](phase-9-instructor-review.md)、11B 與 5B 第 18 項涵蓋操作及進度。5B 使用五題示範 |
| 橋梁多層互動 | [11A 可達判定](phase-11a-marker-reachability.md) 與 [分層回歸](../tests/phase-11a-markers.test.mjs) 檢查上下層、路障、接縫及距離。11B 檢查五個實際落點 | 11A 收到整體操作回饋。11B 起採近岸、田園、城街、水岸、高臺，Q03 在城內。橋面 Q03 屬舊原型，現版沒有固定橋面題。若要求橋面實題須另審位置 |
| 清明圖紋、日光下可讀性 | 共用箭頭與題號。星夜保留六瓣地面圓圈。[清明設定](../src/worlds/qingming-riverside/walking-markers.js) 只傳錨點及可達判定，沒有傳 `createCircles`。原定 [祥雲如意](research/qingming-riverside/09-education-and-marker-design.md) 尚缺 | **未完成的原規劃項目**。不影響目前 X 操作或判分。教師須在正式發布前裁定是否接受箭頭現況並延期，或另行授權補做及驗收。RC1 保留原樣。日光對比仍需實機檢視 |
| Manifest v1、作業 v1/v2、Form 門檻 | [原契約](phase-6-assignment-compatibility.md)、[雙驗證器](../tests/education-contract.test.mjs)、[載入器](../src/education/loader.js)。四或五題、三或四選項、單選接受集合、重試、失敗保護與檔案式測試 | [既往兩世界測試](phase-9-regression-results.md) 分開引用。兩世界檔案式實機流程須由教師在隔離副本驗收。無實際送單 |
| 換畫重置、原畫返回、純欣賞 | [生命週期](phase-9-learning-session-isolation.md)、[測試](../tests/painting-registry.test.mjs) 及學習控制器。換畫與歷史導覽重開，畫內返回及模式切換保留 | Gate 9 已驗進度規則，5B 第 18–19 項接受返回與切換。RC1 真實歷史堆疊仍待驗 |
| 易用性及兩幅畫學生流程 | 鍵盤 X、選項單選、提示、通過文字、焦點返回與對話框控制。測項見 [RC1 驗收表](phase-15-rc1-instructor-review.md) | 未取得獨立無障礙合規認證。仍須檢視鍵盤、焦點、文字可讀性、實際移動及模式切換 |

## 發布判定

可維持 #28 原樣供 RC1 審查。另有 [登錄資料](../src/painting-registry.js) 的 `Development visual prototype` 會顯示於清明標題及選畫清單。正式發布前請教師確認是否保留這段文字，若要移除須另行授權並複驗標題與選畫。以上未決範圍及 [RC1 實機驗收](phase-15-rc1-instructor-review.md) 尚未結案，沒有以既有功能推定正式版核准。
