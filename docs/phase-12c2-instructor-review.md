# Gate 12C.2 教師驗收

**教師已選定 Fixed LOD0 為正式預設。原 Gate 12C.2 的 19/19 通過紀錄仍有效。**

2026-12-14（臺北時間），教師完成 `b4837572e62d06cc3139b259fff415bed602c92e` 的手動實驗，以下七項均通過，無其他意見。

| 教師驗收項目 | 結果 |
|---|---|
| 正常速度行走反應 | 通過 |
| Shift 加速行走反應 | 通過 |
| 快速旋轉鏡頭 | 通過 |
| 窗框、窗格、橫樑與立柱沒有突然變化 | 通過 |
| Review 畫質與 Water B 效能 | 通過 |
| Low 畫質與 Water A 效能 | 通過 |
| 初始資源載入時間 | 通過 |

[最終驗證紀錄與封裝雜湊](phase-12c2-final.md) · [清明一般入口](http://localhost:8125/paintings/?painting=qingming-riverside) · [選畫入口](http://localhost:8125/paintings/) · [工程模式](http://localhost:8125/paintings/?painting=qingming-riverside&review=1)

一般入口使用 Fixed LOD0，兩種畫質均套用至 34 棟一般建物。12 個主要地標保留各自的切換機制。工程模式的 **Settings → Building LOD Policy** 可比較 Automatic 和其他等級。出現 `Fixed LOD0 · 34/34 ready` 代表全部完成載入與組裝。重新啟動最終驗證站可使用以下指令。

```powershell
Set-Location -LiteralPath 'C:\Codex_program\into-the-paintings'
node scripts/serve.mjs 8125 /paintings/ .review-output/phase-12c2/final/verification/static
```

## 原始驗收與後續回饋

2026-12-14（臺北時間）　驗收版本 `372362a43e9763827c6f3fbb0f018c2b5bf1bfdd`。教師確認 34 棟建物、H1/S1 風格、兩棟客棧、院落、圓頂建物、空白招牌、配置與碰撞、合批及實例化、共用貼圖、原有 LOD 功能、C2、兩種水面與畫質下的操作體驗、效能及資源結果、原畫返回、教學、切畫、《星夜》與原有控制均通過。以下保留原送審清單。

> 會觀察到明顯的靠近建物附近後，遠處幾棟正在切換成建模的模型的現象，我覺得太過明顯。

教師另授權在原 PR #18 改善此現象，後續採用上方已通過的 Fixed LOD0。下一階段優先處理未登記的 21 棟建物與鄉村戲臺，另檢視兩棟構圖背景屋，本次只提規劃。

## 歷史紀錄 · 舊版遠近景銜接比較（已由 Fixed LOD0 決策取代）

以下為當時的測試指令與清單，僅供回溯。

```powershell
Set-Location -LiteralPath 'C:\Codex_program\into-the-paintings'
node scripts/serve.mjs 8123 /paintings/ .review-output/phase-12c2/refinement/verification/static
```

[一般入口](http://localhost:8123/paintings/?painting=qingming-riverside) · [工程檢視](http://localhost:8123/paintings/?painting=qingming-riverside&review=1&environment-motion=off) · [量測與限制](phase-12c2-lod-transition-refinement.md)

建議先用瀏覽器直接開啟本機 [連續畫面對照](evidence/phase-12c2/refinement/index.html)。先看隔河右側店面，再選「只預載」與「只加遠景與預載」。商街與作業碼頭另有「正式版 · 實際切換帶」，左右距離各自標示。工程檢視可固定 `lod3` 查核輪廓，實際步行請使用一般入口。

- [ ] 河岸聚落往虹橋方向走，再退回，檢查遠處屋頂、木柱與主色有無整棟跳換。
- [ ] 雙向走商街，穿過側街口並轉身。用 Shift 反覆進退，留意客棧樓廊、圓頂與院門。
- [ ] 到作業碼頭和對岸觀察整排房屋，確認 Review 倒影同步，Low 仍可順暢辨識。
- [ ] 返回原畫視角，確認構圖、已答題進度與切畫正常。請判斷本次銜接是否可接受，若仍突兀請記錄路段、朝向與畫質。

以下為已通過的 19 項歷史驗收，原啟動指令保留供比較。

**原始驗收資料**　2026-12-13（臺北時間）　[工程結果](phase-12c2-results.md) · [建築實景對照](evidence/phase-12c2/views/index.html) · [完整清單](phase-12c2-building-inventory.md)

## 原始版本本機啟動

在專案根目錄使用 PowerShell。下列方式直接讀取已驗證的解壓網站，不會重建 `dist`。

```powershell
Set-Location -LiteralPath 'C:\Codex_program\into-the-paintings'
$site = '.review-output/phase-12c2/verification/static'
node scripts/serve.mjs 8122 /paintings/ $site
```

- [《清明上河圖》一般入口](http://localhost:8122/paintings/?painting=qingming-riverside)
- [《清明上河圖》工程檢視](http://localhost:8122/paintings/?painting=qingming-riverside&review=1&environment-motion=off)
- [《星夜》一般入口](http://localhost:8122/paintings/?painting=starry-night)

若為新簽出的分支，請先以 `npm.cmd ci` 安裝鎖定版本，使用 `npm.cmd run build -- --output .review-output/phase-12c2/local-preview` 建立另一份網站，再將上面的 `$site` 改為該目錄。停止伺服器用 Ctrl+C。瀏覽器可直接開啟本機 `docs/evidence/phase-12c2/views/index.html`，拖曳分界比對同一視角的舊建物與製作版。這份檢視頁未放入網站 ZIP。

## 建議走法

先在一般入口觀察虹橋，再用工程檢視的 Settings 選建築，按 **Inspect building**。建物選單控制單棟，策略選單控制整個場景。`auto` 使用正式策略，`individual` 與 `static` 可比較不同合批方式。`proxy` 顯示舊建物，`lod0`、`lod1`、`lod2` 分別固定近、中、遠景。工程視角可離地。實際走路前，請重新載入一般入口，使用 WASD、滑鼠與 Shift。

### 建築

- [ ] 比對 5 棟農舍、9 棟河岸建物，確認門窗、出簷、木構和灰瓦與 H1、S1 及 L2 日光相容。
- [ ] 從兩端沿商街走過 16 棟店面，檢查開間、格扇、遮棚與側街變化，確認招牌留白。
- [ ] 比較城內客棧與西岸客棧的高度和樓廊，確認沒有新增可進入的室內或樓層。
- [ ] 查看住宅院落的入口、牆體及後堂，並比較圓頂建物的屋頂、圓窗與三段細節。

### 空間與工程

- [ ] 確認 [34 棟清單](evidence/phase-12c2/inventory/coverage.json) 的朝向、基座、街距、碼頭和水岸留空。
- [ ] 從 153 號店後方通行。低處構件伸入路面色帶 0.240 m，原碰撞體為 0.325 m。
- [ ] 檢查 189 號棚柱距色帶邊緣 15 mm、棚緣淨高 2.308 m。128、247 號原柱位已有 0.335、0.085 m 落在色帶內。另查 215、266 號與城內客棧。
- [ ] 沿兩座主要橋梁、支路與園林往返，確認沒有新阻擋、穿模或高度跳動。

### 執行與效能

- [ ] 比較自動合批、個別顯示與密集窗格實例化，檢查六張共用貼圖、快取數量與合批時間。
- [ ] 往返接近與離開同一街區，確認細節切換、遠景及[載入失敗時的原建物](evidence/phase-12c2/lifecycle/missing-model.jpg)。
- [ ] 檢查虹橋原畫視角、Review 的 Water B、Low 的 Water A，以及[效能](phase-12c2-performance-results.md)與[長時間走訪](phase-12c2-long-session-performance.md)紀錄。

### 原有功能

- [ ] 使用四題與五題示範，試答錯誤與重答，跨區及返回原畫後保留進度，全部答對前表單保持鎖定。
- [ ] 使用 Painting Selection 往返《星夜》與《清明上河圖》，確認每次切畫重新開始學習。另查兩個館方連結、Settings、Clean View、全螢幕。

## 保留項目與回覆

仍有 21 棟未登記建物，包括西岸長屋、虹橋兩岸 11 棟店面、城內五棟次要店面及東岸四棟附屬建物。另有兩棟構圖背景屋與戲臺。這些項目均保留原狀。[後續範圍提案](phase-12c2-results.md#next-scope) 仍待另外授權。

請記錄驗收結論、需修正的建築 ID 與視角，以及是否接受目前街景的畫質和執行成本。原始 19 項已通過。
