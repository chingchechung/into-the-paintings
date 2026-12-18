# Phase 15｜v1.1.0 RC1 回歸驗證

> 下列保留 RC1 離線測試當時的狀態。[RC1 教師回報](phase-15-rc1-instructor-review.md) 為 Chrome 16/20 PASS、0 FAIL。其餘四項已在 [RC2 人工驗收](phase-15-rc2-instructor-review.md) 通過。另見 [RC2 回歸](phase-15-rc2-regression-results.md)。

2026-12-17（Asia/Taipei）｜[需求對照](phase-15-requirements-coverage.md) · [封裝稽核](phase-15-rc1-packaging-audit.md) · [教師驗收](phase-15-rc1-instructor-review.md)

**RC1 離線驗證完成。** 分支 `feature/phase-15-v1.1.0-release-candidate`，合併基準 `c22ffefde6d73bbdc4f6a6cd82cc4c47f5f66d4d`，封裝與新增測試提交 `74f059eee1c3dca4bfb2aae692e01d24130b17b8`。變更限版本資料、封裝及其雜湊基準、測試與文件。無 Runtime、課程契約、美術、畫質或瀏覽器 QA 變更。

## 本輪執行結果

證據根目錄 `.review-output/phase-15/`。原基準及候選完整測試均為 201/201，0 跳過。下列子集包含在 201 項內，沒有重複加總。既有 Node 測試讀取專案模組，已凍結的解壓檔另由驗證器與幾何重播讀取。

| 類別 | 已執行，成功結束 | 證據 |
|---|---|---|
| 原始基準與完整單元 | npm test，201/201 各一次 | baseline.log、rc1/unit.log |
| 地理 | 4/4，含本機研究資料與站點隔離 | rc1/geography.log |
| 幾何、動態、生命週期子集 | 87/87，含支撐、碰撞、區塊、固定建築、共用資源與釋放 | rc1/geometry-resource.log |
| 教學、題點、選畫及歷史事件子集 | 31/31。包含 92 組 JS 與 Python 合法、不合法及正規化比對 | rc1/course-lifecycle.log |
| Python CLI | 正式空白 manifest、隔離清單及 S01/S02 四個輸入均 VALID | 下列指令及 [原驗證器](../tools/validate_assignments.py) |
| 建置及封裝 | 兩次乾淨建置、逐檔與 ZIP 相同，拒絕覆寫，另以新路徑成功重建及 PowerShell 解壓複核 | [稽核與證據位置](phase-15-rc1-packaging-audit.md) |
| 真實 HTTP，兩個掛載點 | 各 321/321 回應核對長度、SHA-256、MIME。根目錄及 `/course/digital-electronics/into-the-paintings/` 均通過。含帶尾斜線、兩幅畫、無效及重複參數、空清單、遺失資源、範圍外 404 | rc1/http-practice.log |
| 離線場景重播 | Review 與 Low 各 14 個視角，兩版 28 組資料一致。四趟主路模擬、7,432 步、1,680 次人物取樣一致 | geometry-pr28.json、rc1/geometry.json |

### 真實檔案、非瀏覽器控制器驗證

[驗證程式](../tests/phase-15-rc1.mjs) 以本機 HTTP 讀取兩站。空站保持無課程提示，Start assignment 停用。在獨立 `courses-VE1IXK/assignments/` 建立 v1 清單、S01 v1 四題及 S02 v2 五題。三種檔案均使用合成資料，不讀取教師備份。

[控制器測試](../tests/phase-15-practice.mjs) 載入 ZIP 內的學習、選畫、控制、生命週期與兩世界題點模組。Node 以小型元素介面模擬 DOM、鍵盤與對話框，以 HTTP 取代 Node 模組的本機檔案 URL。題點依真實碰撞與支撐求解，測試直接放到指定位置。依星夜、清明、星夜、清明建立四次新控制器，合計八次檔案式作答。逐題檢查 X、題文、影片網址、三或四選項、錯答再試、解析、完成前鎖定、全部完成後在選單與各題解鎖。四題單元在 Q05 位置及強制傳入 Q05 都無法開啟。v2 交替使用兩個可接受的單一選項。沒有開啟外部連結或送出表單。

完成第一題後檢查 Pure art exploration、Clean View、返回按鈕回呼及進度。返回動作以測試回呼替代實體相機。生命週期觸發 pagehide、重複 persisted pageshow，舊題目、表單及完成狀態清除，只要求一次重新載入。真實 Back/Forward、重整、顯示、焦點、畫面迴圈、音訊及 GPU 回收仍須實機確認。

保留 S01 第一題通過後依序送入 S02 遺失、破損 JSON、空題組、錯誤 unitId、標題不符、清單重複 ID。六次均有對應錯誤提示且原進度仍在，修正後 Refresh list 正常並成功選取 S02。此合成站最終只留有效測試資料。首輪新測試把兩條出處連結判為依賴，另一次將 ArrayBuffer 直接傳給 Node 雜湊 API。修正為精確比對允許的兩條引用及以 Uint8Array 檢查回應。未放寬既有測試。

### 幾何重播限制

兩版同輪使用同一 [Node 稽核器](../scripts/handscroll/geometry-audit.mjs)。20 cells、9 次初始建築提交、就緒後無重建。兩畫質各正向 3.8 m/s、逆向 5.7 m/s，每趟約 840.344 m，路徑及支撐雜湊匹配。停止後建築貼圖引用與地標貼圖快取歸零。沒有 WebGL 繪製。

舊 5B 的 after.json 與本輪比較時，28 組場景 hash 有差異，原因未確認。舊紀錄的幾何數量、人物、支撐及資源欄位相符。本輪重新讀取原封存 #28 及 RC1 兩站，排除計時欄 updateUs 後兩份 JSON 完全一致，含全部場景 hash。ZIP 與逐檔比對另行獨立完成。保留舊紀錄，不將歷史 hash 算作本次通過項目。

## 操作紀錄

以下為本機執行項目。已存在的 RC1 只需參考 [重建說明](phase-15-rc1-packaging-audit.md)。若自行執行驗證，請以程式列印的新 courses 目錄替換下方資料夾。

```powershell
$env:PAINTINGS_BUILD_OUTPUT='.review-output/phase-12c5b/final/static'
npm.cmd test
npm.cmd run package
npm.cmd run verify:rc1
$env:PAINTINGS_BUILD_OUTPUT='.review-output/phase-15/rc1/static'
npm.cmd test
npm.cmd run test:geography
node --test tests/phase-11a-geometry.test.mjs tests/phase-11b-world.test.mjs tests/phase-12a-bridge-asset.test.mjs tests/phase-12b-assets.test.mjs tests/phase-12c*.test.mjs
node --test tests/education-*.test.mjs tests/painting-registry.test.mjs tests/question-markers.test.mjs tests/phase-11a-markers.test.mjs
$course='.review-output/phase-15/courses-VE1IXK/assignments'
python -B -X utf8 tools/validate_assignments.py "$env:PAINTINGS_BUILD_OUTPUT/assignments/manifest.json"
python -B -X utf8 tools/validate_assignments.py "$course/manifest.json" "$course/S01.json" "$course/S02.json"
node scripts/handscroll/geometry-audit.mjs .review-output/phase-15/rc1/static
node scripts/handscroll/geometry-audit.mjs .review-output/phase-12c5b/final/static
npm.cmd run package -- --repeat
```

## 歷史證據及本輪未執行

- [v1.0.0](phase-7-release-candidate.md) 與 [Gate 9](phase-9-regression-results.md) 保留星夜、雙畫與課程證據。[4G](phase-12c4g-results.md) 的 Chrome、Edge 每款各 20 次壓力切換等資料屬歷史測試。[5B](phase-12c5b-instructor-review.md) 教師驗收 20/20，主觀流暢度與 #27 約相同。無 RC1 瀏覽器或 GPU 效能推論。
- 本輪 Chrome、Edge 自動啟動均為 **0**。未執行 WebGL 2 實機、畫面比對、聲音、Fullscreen、真實鍵鼠、長時間操作或記憶體量測。沒有重現帳號鎖定、修改 QA、Windows 或個人設定，兩份調查報告雜湊保持不變。
- 優先使用已開啟的瀏覽器人工驗收。若後續仍需要自動化，建議僅 Chrome、Edge 各啟動一次，共兩次，單一實例循序測試解壓站的 WebGL 2、換畫及歷史返回、合成站四五題及釋放。需先取得教師另行核准，啟動失敗即停止，不重試。
- 未驗證學校站 Apache、TLS、快取、實際課程或表單提交。未發布、部署或建立標籤。
