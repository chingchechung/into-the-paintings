# Gate 12C.4E 教師驗收表 · 校場、城門、商業街與府第

**待教師人工驗收。** 先從虹橋出發，在樹旁轉向校場。離開校場後走過短橋，穿過城門、客棧和車隊，再從既有住宅小院西側進入府第。請特別比較校場中央的開闊感、城門尺度、街上活動和府第內外的層次。

## 本機快速入口

在本機專案根目錄以 PowerShell 執行，任選一行開啟。關閉瀏覽器視窗即可結束。每行會在本機啟動獨立網站，採用研究用寬版原畫縮圖。以 `msedge` 取代 `chrome` 可用 Edge。第一行是一般 C2 入口，其餘透過既有工程介面移到步行高度，沒有新增正式網站按鈕。

```powershell
Set-Location C:\Codex_program\into-the-paintings
node scripts/handscroll/city-walk.mjs C2 chrome
node scripts/handscroll/city-walk.mjs field chrome
node scripts/handscroll/city-walk.mjs gate chrome
node scripts/handscroll/city-walk.mjs shops chrome
node scripts/handscroll/city-walk.mjs entry chrome
node scripts/handscroll/city-walk.mjs court chrome
node scripts/handscroll/city-walk.mjs gallery chrome
```

| 入口 | 建議走法 |
|---|---|
| `C2` | 從虹橋走到對岸，沿主路向城樓方向前進。過橋後看路邊樹旁的欄門。 |
| `field` | 站在欄門內，左望紅衣隊列、右望騎乘者。沿空場接近觀禮臺，轉身出門。 |
| `gate` | 穿過城門，再轉身回到短橋。橋外回看轎隊與觀禮人群。 |
| `shops` | 沿布架和客棧走到牛車，從兩棟商店間望向有圓窗的淡色圓頂。 |
| `entry` | 朝彩門前進。入內右轉穿過前庭，左轉經圓門進內院。 |
| `court` | 穿過圓門向主樓走，左側是池石和亭，右側可繞到側翼後方。 |
| `gallery` | 沿廊下前行，從欄杆開口看園池。回到前庭即可沿原路離開。 |

## 獨立網站與圖錄

```powershell
node scripts/serve.mjs 8080 / .review-output/phase-12c4e/final/static
```

在瀏覽器開啟 [一般網站](http://localhost:8080/) 或 [清明上河圖 C2](http://localhost:8080/?painting=qingming-riverside)。以 Ctrl+C 停止。其他電腦可解開 `.review-output/phase-12c4e/final/into-the-paintings-phase-12c4e-verification-web.zip`，在解壓根目錄執行 `python -m http.server 8080 --bind 127.0.0.1`。乾淨版只含示意長卷與空白作業清單。請勿將研究用 `local-review` 或圖錄上傳。

直接開啟 `.review-output/phase-12c4e/gallery/index.html`，選 R3。圖 09 的校場之後保有市集 A/B 歷史紀錄。圖 15 仍為舊版交界索引。選圖 09 至 14 查看玩家視角，再點圖片看原尺寸。舊版界外比較取同座標虛擬視角，舊版無法步行到達。

## 請記錄 PASS、需修正或未測

| 編號 | 驗收項目 | 教師結果 |
|---|---|---|
| 01 | C2 初始構圖、虹橋 B 版與 R1、R2a 的既有場景維持 | 待驗 |
| 02 | 從橋尾沿路能找到校場入口，能辨認欄門與觀看人群 | 待驗 |
| 03 | 校場正面可辨認隊列、騎隊、空場和觀禮臺 | 待驗 |
| 04 | 隊列側面可見衣姿變化，轉身沒有群體突現或切換 | 待驗 |
| 05 | 校場兩側可近看旗幡、階臺、棚亭，出入支路不卡住或掉落 | 待驗 |
| 06 | 從校場望向短橋、轎隊、城牆，尺度及過渡符合圖 10–11 | 待驗 |
| 07 | 城門雙向通行，原城樓及門洞外觀保留 | 待驗 |
| 08 | 商業街正反向移動，店面有不同的活動和疏密 | 待驗 |
| 09 | 藍布、客棧、牛車、工作桌與棚下飲食可辨認 | 待驗 |
| 10 | 圓頂及圓窗、小院和支街入口未被遮斷 | 待驗 |
| 11 | 府第入口可從街道步行到達，門樓與一般住宅尺度有差別 | 待驗 |
| 12 | 能通過前庭、圓門和內院，看見主樓及側翼 | 待驗 |
| 13 | 廊下、亭邊、池岸與後園可遊覽，邊界與地面合理 | 待驗 |
| 14 | 長卷框隨兩條支路及返回過程平順移動，區域正確 | 待驗 |
| 15 | Review 水面 B，首次顯示時間可接受，R1 經虹橋、城門至 R4 連走和 Shift 順暢 | 待驗 |
| 16 | Low 水面 A，同一路線、轉頭及載入可接受 | 待驗 |
| 17 | 建築維持 Fixed LOD0，沒有明顯替換或突然缺失 | 待驗 |
| 18 | 原畫視角返回、答題進度、設定、無介面及全螢幕正常 | 待驗 |
| 19 | 切換畫作、重新開始及星夜正常 | 待驗 |
| 20 | 對照圖 09–14 後，四段空間的規模、活動與氣氛有明顯區別 | 待驗 |

可記下畫質、入口名稱、朝向和截圖，方便定位差異。觀禮臺、房間和樓上只供觀看。建築用途、人物身分及園林順序屬詮釋。請在此關卡決定是否接受 R3，下一區仍待另行授權。

[配置圖](research/qingming-riverside/phase-12c4e-city.svg) · [原畫對照](phase-12c4e-artwork.md) · [測試紀錄](phase-12c4e-results.md) · [效能比較](phase-12c4e-performance.md)
