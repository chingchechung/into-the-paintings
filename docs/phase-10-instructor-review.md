# Gate 10 教師驗收清單

在 Windows PowerShell 從專案根目錄執行。下列建置使用獨立目錄與空白課程清單。

~~~powershell
npm.cmd ci
New-Item -ItemType Directory -Force -Path '.review-output/phase-10' | Out-Null
$gateSite = '.review-output/phase-10/gate10-web'
npm.cmd run build -- --output $gateSite
npm.cmd run serve -- 8080 /review/phase-10/ $gateSite
~~~

[一般入口（星夜）](http://localhost:8080/review/phase-10/) · [清院本推薦原型](http://localhost:8080/review/phase-10/?painting=qingming-riverside) · [清院本比較模式](http://localhost:8080/review/phase-10/?painting=qingming-riverside&review=1&environment-motion=off) · [固定原畫畫幅比較](http://localhost:8080/review/phase-10/?painting=qingming-riverside&review=1&environment-motion=off&frame=painting)

在 Chrome 與 Edge 各跑一次。從比較模式進入 **Settings → Qingming prototype comparison**，按 **Reset comparison** 回到本階段推薦組合與固定時間。可勾選 **1250 × 1000 frame** 比較固定畫幅，取消後使用瀏覽器視窗大小。

## 虹橋與構圖

- [ ] 灰石單孔拱、彎曲橋面與兩側棚舖可辨識為清院本的虹橋段。近岸小路、河面、船與兩岸商店形成連續視野。
- [ ] 依序比較 C1 低岸、C2 稍高的近岸、C3 對側斜角，切換 44°、50°、56° 垂直視角。記下最能同時辨認拱形、棚舖與主貨船的組合。
- [ ] 從原畫視角按 WASD 或方向鍵步行，拖曳滑鼠轉頭，按 Shift 加速。沿近岸通往市場，向河面及上橋限制處走時應停在原型邊界。按 **Original Painting View** 回到所選視角。

本階段的步行範圍集中於近岸，橋面與橋下的完整步行連接列入後續設計。 [構圖與步行](phase-10-rainbow-bridge-composition.md)

## 日光與建築

- [ ] 在同一構圖、鏡頭、時間、水面與人數下切換 L1 和 L2，分別比較灰瓦、木框、淡色牆與遠景層次。
- [ ] 步行靠近市場後切換同兩個方案，確認檐口、窗格、石岸與布棚在眼高視角下仍容易區辨。記下偏好的色調或希望調整的材料。 [日光比較](phase-10-daylight-art-comparison.md) · [建築與材質](phase-10-architecture-and-materials.md)

## 水面與船

- [ ] 固定同一時間及視角，先選 Water A，再選 Water B。觀察橋與岸屋倒影、斜角水面、岸緣波紋及船尾跡。選低畫質後，Water B 使用程序式水面。
- [ ] 以 **Fixed time (seconds)** 比較約 6 秒、15 秒及 24 秒，或勾選 **Environment motion** 觀看連續運動。注意貨船通過拱口時與護岸、船身、橋底的間距。
- [ ] 核對水面視覺與效能資料，留意倒影是否提升橋段辨識度及在行走中是否穩定。 [水面比較](phase-10-water-rendering-comparison.md) · [船隻掃掠包絡](phase-10-boat-prototypes.md)

## 人物與活動

- [ ] 比較 Sparse 20、Medium 40、Dense 80。數字是場內配置量，當下入鏡量會隨鏡頭及品質改變。
- [ ] 觀察行人衣袍、攤販姿態、搬運者及船工。以相同時間比較 **Batched** 和 **Individual**，檢查擁擠度與市場通道。
- [ ] 關閉與開啟環境動態。填入固定時間並重複選同一構圖，確認船、人群和旗幟回到可比的狀態。評估哪個配置適合後續擴大。 [人物樣本](phase-10-character-and-population-prototypes.md) · [效能結果](phase-10-performance-results.md)

## 回歸

- [ ] 從預設入口確認《星夜》的構圖、Hybrid C、步行與題點。確認 **Painting Selection** 可以在兩幅畫之間來回切換。
- [ ] 清院本啟動 **Digital Electronics → Synthetic practice demo**，靠近金色題點按 X。完成一題，再用 **Original Painting View** 返回並確認同一作答進度保留。
- [ ] 從題點或課程介面切換畫作，再以瀏覽器上一頁和下一頁切回。確認每次都重新建立作答工作階段。
- [ ] 一般清院本入口只顯示共同控制與開發原型標示。確認 **Settings**、**Clean View**、**Fullscreen** 及原畫返回正常。 [回歸紀錄](phase-10-regression-results.md)

如需重跑自動功能檢查，可在同一份隔離靜態輸出上執行下列指令。

~~~powershell
node tests/phase-10-functional.mjs --root .review-output/phase-10/gate10-web
~~~

請回報偏好的構圖與視角、日光、水面和人數組合，以及想調整的內容。Gate 10 待講師選定或提出修整方向。 [Phase 10 交付摘要](phase-10-results.md)
