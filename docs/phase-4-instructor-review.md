# Gate 4 教師驗收

本次已整合教堂及四棟民宅。Phase 4.1 的教堂和西支路民宅已有教師驗收紀錄。本次請檢視它們與三棟新民宅在同一個夜景世界裡的配置，再確認東支路、第一橫街和第二橫街的新模型外觀。 [Phase 4.1 驗收紀錄](decision-log.md) · [五棟建築比較](evidence/phase-4-final/five-buildings.webp)

## 本機啟動

在 `feature/phase-4-architecture-samples` 分支的專案根目錄，以 Node.js 22 以上執行。

```powershell
npm.cmd ci
npm.cmd run dev
```

用桌面 Chrome 或 Edge 開啟[沉浸式世界](http://localhost:8080/)及[建築檢視器](http://localhost:8080/architecture-review.html)。選擇任一建築，檢視各面、斜上方、入口、窗框、屋簷及煙囪。拖曳環繞、滾輪縮放，切換中性和村落夜景，並用線框及重設控制複查細節。

## 建築與材質

- [ ] 從坡頂及村內看教堂和西支路民宅，確認 Phase 4.1 核准的輪廓、材質與暖窗仍自然。
- [ ] 檢查東支路住宅的四坡陶瓦、屋脊接縫、石砌轉角和藍灰窗板。
- [ ] 檢查第一橫街住宅的赭黃灰泥、三開間、中央入口與酒紅百葉。
- [ ] 檢查第二橫街住宅的偏置入口、深色單扇窗板、風化灰泥和露石位置。
- [ ] 比較四棟民宅的中性光與夜景，確認差異清楚，材質、亮窗與鄰近簡化建築相容。 [四棟民宅比較](evidence/phase-4-final/four-houses.webp) · [各面與近景](phase-4.4-integration-results.md#original-painting-view-and-visual-evidence)

## 原畫視角、道路及效能

- [ ] 在 1250 × 1000 與 1920 × 1080 構圖比較尖塔、屋脊、山線和柏樹。由坡頂立即行走並再次回到原畫視角。 [原畫視角前後對照](evidence/phase-4-final/painting-before-after.webp)
- [ ] 沿下坡路、兩支路及兩橫街走訪。以一般速度、Shift 和斜向接近幾棟建築，確認入口地基、踏階、窗台和牆角的間距。
- [ ] 在一般瀏覽器視窗確認五棟模型首次載入、教堂側視及混合街景的流暢度。 [效能與回歸結果](phase-4.4-integration-results.md)
- [ ] 核准或標記要調整的建築、具體觀察角度和相關畫面。Gate 4 確認後，由教師另行裁定 Phase 5 的簡化住宅材質及景觀範圍。
