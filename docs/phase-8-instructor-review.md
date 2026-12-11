# Gate 8 教師驗收清單

本次交付是研究與實作規劃。請依下列項目審查；各項自動測試只核對既有《星夜》基準。 [研究摘要](research/qingming-riverside/00-executive-summary.md) · [驗證結果](phase-8-results.md)

## 畫作與連續世界

- [ ] 主參考是故宮典藏的 1736 年《清明上河圖（清院本）》，館藏身分與題款已標明。
- [ ] 自右向左分析整卷，主要區域都有對應內容，包含城外大木橋與日常河岸、金明池。
- [ ] 同意由鄉野、碼頭、虹橋市集、城內街市、城後工作河岸走到金明池的細長連續候選路線。比對 620、840、1,100 公尺尺度。
- [ ] 虹橋保留作為原畫視角。近岸觀景點與進橋步行路徑都有實體連接，鏡頭與尺寸留待原型檢驗。
- [ ] 動態物件計畫涵蓋行人、攤販、船工、商船、馬／驢／牛、馬車、手推車、植物、布篷、旗幟、水面與環境聲。
- [ ] 正確區分可見畫面、館方或研究解讀、歷史事實、合理推論與 3D 詮釋，權利表清楚區分圖檔、IIIF 和動畫的使用範圍。 [整卷分析](research/qingming-riverside/02-complete-handscroll-analysis.md) · [連續路線](research/qingming-riverside/03-spatial-world-layout.md) · [虹橋](research/qingming-riverside/04-rainbow-bridge-and-hero-assets.md) · [權利](research/qingming-riverside/11-rights-and-provenance.md)

## 學習、架構與實驗

- [ ] 確認清院本題點以祥雲與如意紋設計，保留題號、箭頭、待答金色和通過綠色勾號。日光、不同地面及低畫質的清晰度需另測。
- [ ] 公開作業資料夾、v1/v2 JSON、既有驗證器、四／五題行為與 Form 規則照舊。原畫返回保留同次作答。
- [ ] 切換畫作及 Back/Forward 返回都取得新的作答工作階段，包含未完成請求、已過題目、選單、對話框、連結與標記。
- [ ] 同意單一靜態入口和按畫作載入的提案，並接受《星夜》既有可視、操作、音訊、資產與路徑的相容性驗證門檻。
- [ ] 確認橋面與河岸同座標不同高度為技術風險，先驗證行走面、坡度、欄杆、船隻淨空與跨層題點互動。
- [ ] 確認先做小規模的虹橋、日光、水面及動態負載實驗，再依實測決定是否採用反射、LOD 或更高密度。
- [ ] 確認 Phase 9–15 路線與各階段驗收條件。正式尺度、鏡頭、技術和效能預算留待相應階段決定。 [架構](phase-8-multiworld-architecture.md) · [題點計畫](research/qingming-riverside/09-education-and-marker-design.md) · [回歸計畫](phase-8-regression-strategy.md) · [路線圖](../Plan.md#12-multi-world-continuation-provisional-after-phase-8)

**Phase 9 另待授權。** 它只涵蓋最小 registry、畫作切換、懶載入、隔離的清院本佔位場景、學習重置與《星夜》回歸。虹橋正式模型、日景水面、全卷地形、人物活動與正式標記在後續階段另行驗收。
