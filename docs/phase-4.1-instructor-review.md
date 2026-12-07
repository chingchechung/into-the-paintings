# Phase 4.1 教師樣品驗收

本次請檢視一座教堂與西側主支路的一棟民宅。兩者都載入同一個《星夜》世界，也可在獨立檢視頁查看模型細節。

## 啟動

在 `feature/phase-4-architecture-samples` 分支的專案根目錄，使用 Node.js 22 以上執行以下命令。

```powershell
npm.cmd ci
npm.cmd run dev
```

桌面 Chrome 或 Edge 可開啟[沉浸式世界](http://localhost:8080/)及[建築樣品檢視頁](http://localhost:8080/architecture-review.html)。在檢視頁選教堂或民宅，切換正面、背面、兩側、斜上方和細部預設。可拖曳環繞，用滾輪縮放，並切換中性／村落夜間照明及重設視角。

## 教堂

- [ ] 比較 5:4 與 16:9 原畫視點，確認尖塔位置、遠距輪廓、村落比例和窗光適合已核准的 P3 構圖。
- [ ] 用中性照明查看正面、背面、兩側與斜上方。近看石拱門、退縮木門、窗框和窗台、鐘樓百葉、屋簷與尖塔接合。
- [ ] 從下坡路及教堂旁接近，在實際夜景中確認石材對比、暖窗亮度、地基貼合及繞行空間。 [教堂正背兩側](evidence/phase-4/church-facades.webp) · [細節](evidence/phase-4/church-details.webp) · [中性與夜間照明](evidence/phase-4/church-lighting.webp)

## 西側主路民宅

- [ ] 從道路和正常視高查看兩層立面，再到中性檢視頁看正、背、兩側與斜上方。
- [ ] 近看退縮木門及門檻、石框與窗台、木百葉、陶瓦、煙囪和屋簷。確認夜間材質與教堂及鄰近簡化建築協調。
- [ ] 用一般速度及 Shift 靠近外牆，確認門階、窗台、道路和建築間距符合遊走需求。 [民宅正背兩側](evidence/phase-4/house-facades.webp) · [細節](evidence/phase-4/house-details.webp) · [中性與夜間照明](evidence/phase-4/house-lighting.webp)

## 裁定

- [ ] 確認兩個樣品的材質、尺寸感、色調和細節程度。若需調整，請標記觀察角度或位置。
- [ ] 以實際電腦核對村街流暢度和第一次載入時間，再決定是否核准樣品及另行授權其餘三棟詳細民宅。 [代理與詳細模型對照](evidence/phase-4/village-before-after.webp) · [完整結果與效能](phase-4.1-results.md)
