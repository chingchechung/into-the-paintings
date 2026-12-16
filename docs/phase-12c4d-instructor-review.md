# Gate 12C.4D 教師驗收表 · 虹橋市集

**教師已確認 19/19 PASS，正式採用 B 版。** 以下保留當時驗收方式。 請先從 C2 看一次橋、船與倒影，再往花木車、雙傘食桌與橋頭走。第二次用 A 版從相同位置出發。兩版的攤位、商品與原有人物相同，B 在橋面、兩端和水邊多安排 70 人。

## 已準備好的本機入口

在專案根目錄的 PowerShell 每次選一行。關閉開啟的瀏覽器視窗即可停止該次本機服務。前三個起點會套用步行模式，第四個使用一般清明入口。這兩份私人驗收網站都有原畫寬版縮圖。

| 入口 | 指令 |
| --- | --- |
| 近岸市集 | `node scripts/handscroll/market-walk.mjs near chrome B` |
| 橋面上坡 | `node scripts/handscroll/market-walk.mjs deck chrome B` |
| 對岸市集 | `node scripts/handscroll/market-walk.mjs far msedge B` |
| 一般 C2 Refined | `node scripts/handscroll/market-walk.mjs C2 chrome B` |
| 低密度對照 | `node scripts/handscroll/market-walk.mjs deck chrome A` |
| 22 圖區離線圖錄 | `Start-Process -FilePath (Resolve-Path .review-output/phase-12c4d/gallery/index.html).Path` |

可將 `chrome` 換為 `msedge`，末尾改成 `A` 或 `B`。密度由兩份獨立網站決定。Settings 中的 Review 與 Low 控制畫質及水面。圖錄選 R2b，展開圖 08、09 的「同站位步行對照」，按圖看原尺寸。三欄依序為 PR #22、A、B。相同站位下，人物露出至少一個像素即計入第一個數字，第二個數字只計至少 16 像素的人物。

若要直接檢查乾淨 ZIP 解壓後的網站，執行下列指令，再開啟 [一般 C2 入口](http://localhost:8080/?painting=qingming-riverside) 或 [星夜](http://localhost:8080/?painting=starry-night)。這份網站使用示意長卷與空白課程清單。使用 Ctrl+C 停止。

```powershell
npm.cmd run serve -- 8080 / .review-output/phase-12c4d/final/static
```

## 建議路線與回報

以 W 行走、Shift 加速，轉向時觀察人群與水面。先看 B 的同一路段，再用 A 對照。每組請記下瀏覽器、畫質、站位和需要調整的方向。

- [ ] 01　C2 的橋拱、主要屋頂、天際線、船與水面構圖維持。
- [ ] 02　從 R1 走過戲臺與河岸，原有觀眾、牽繩、木筏及作坊仍在。
- [ ] 03　由 R2a 接近虹橋時，花木車、行人與路旁攤位逐漸聚集。
- [ ] 04　近看花木車、挑箱、裝貨和看貨的人，能看出行為及朝向的關係。
- [ ] 05　雙傘下可分辨坐客、端碗、交談與等待的人。
- [ ] 06　橋頭到橋頂之間有疏密變化，棚下及櫃前有不同商品和姿勢。
- [ ] 07　沿兩邊坡道看鞋底、籃筐及櫃面，沒有明顯漂浮、穿模或擋路。
- [ ] 08　雙向走過橋面中央與兩側，平常及 Shift 皆順暢，原有行人可通過。
- [ ] 09　從橋頂回望兩岸，能辨認橋身、棚架與人群，不會遮住整條路。
- [ ] 10　船上貨物和船員隨船，橋下通行與轉向正常，岸上有人看船。
- [ ] 11　兩座碼頭仍能走近，對岸棚架、運貨及路口牲畜形成不同的活動。
- [ ] 12　朝城門方向離開時密度回落，圖 09 校場及練兵仍留待下一區。
- [ ] 13　Review 水面 B 倒影自然，從木筏、岸邊、C2 與橋頂快速轉向時可接受。
- [ ] 14　Low 水面 A 正常，連續步行和 Shift 的反應可接受，特別留意上坡與長途加速時的偶發停頓。
- [ ] 15　往返市集沒有突兀的人物消失、貨物替換或一般建築細節切換。
- [ ] 16　寬版長卷定位、Settings、Clean View 及 Fullscreen 正常。
- [ ] 17　Q01 與其他答題點可達，使用測試練習時原畫視角保留進度，換畫重開學習階段。無須送出表單。
- [ ] 18　星夜、其他道路、大木橋、城門、園林和宮苑仍能正常遊覽。
- [ ] 19　與圖 08、09 比較，能從實際步行認出虹橋商業、人群與水運的關係，並感受到與一般河岸聚落的差別。

**密度選擇**　□ B　□ A　□ 需調整　　**通過項目**　＿＿／19　　**備註**　＿＿＿＿

[場景與重建指令](phase-12c4d-results.md) · [原畫判讀](phase-12c4d-artwork.md) · [配置圖](research/qingming-riverside/phase-12c4d-market.svg) · [密度比較](phase-12c4d-density.md) · [資源](phase-12c4d-assets.md) · [效能](phase-12c4d-performance.md)
