# Phase 5.3 教師驗收

Phase 4 的五棟詳細建築已有驗收紀錄。本次請評估 26 棟簡化住宅的材質、前景柏樹近景，以及沿路與村落周邊的植物密度。 [Phase 4 驗收紀錄](decision-log.md) · [Phase 5.3 結果](phase-5.3-results.md)

## 本機啟動

在 `feature/phase-5-environment` 分支的專案根目錄，以 Node.js 22 以上執行。

```powershell
npm.cmd ci
npm.cmd run dev
```

用桌面 Chrome 或 Edge 開啟[沉浸式世界](http://localhost:8080/)、[植栽檢視器](http://localhost:8080/environment-review.html)和[建築檢視器](http://localhost:8080/architecture-review.html)。植栽檢視器可拖曳環繞、用滾輪縮放、切換中性光與村落夜景，並選擇正面、側面、背面、斜上方和近地視點。

## 構圖與環境

- [ ] 在 1250 × 1000 與 1920 × 1080 比較尖塔、前景柏樹、山線與星月。確認在原位置立即行走，轉場後再返回原畫視角。 [雙畫幅前後比較](evidence/phase-5/painting-before-after.webp)
- [ ] 從下坡路及柏樹各側近看新模型。確認下層可見樹幹、上層維持暗色輪廓，且貼近時自然。 [柏樹前後比較](evidence/phase-5/cypress-before-after.webp)
- [ ] 沿兩支路與兩條橫街檢查簡化屋牆、陶瓦、窗板和暖窗，並與五件已核准建築並排查看。 [街景前後比較](evidence/phase-5/village-before-after.webp)
- [ ] 走訪路肩、村口、橫街、教堂與橄欖林，確認花草、灌木、石椅與盆栽的間距和夜色。 [植栽與村外比較](evidence/phase-5/garden-before-after.webp) · [七區配置圖](evidence/phase-5/landscape-placement.svg)
- [ ] 以普通速度、Shift 和斜向行走，確認路面、入口、教堂空地、鄉間及邊界的通行。切換 Review 與 Low，比較小植栽密度、大樹輪廓和一般視窗的載入時間與流暢度。
- [ ] 如需調整，請標記視點、植物類別或建築位置。教師確認本檢查點後，再分別裁定道路與山地表面、夜間照明與環境動畫的授權。
