# Gate 12C.4G 教師驗收表　／　從水岸到宮苑

**待教師驗收。** 圖 01–17 及 R4 的兩種水面操作已通過。這次請先從工作水岸一路走到終點，再對照局部圖。沿途應能看出岸邊人群漸疏，視野由木柵、圍牆與花木轉向池面，再由屏門、長廊和高臺逐層展開。

## 本機驗收

在備有本機研究資料的電腦開啟 PowerShell。每次執行一條快速入口命令，關閉瀏覽器視窗後可換下一處。將 `chrome` 改為 `msedge` 可使用 Edge。

```powershell
Set-Location C:\Codex_program\into-the-paintings
node scripts/handscroll/city-walk.mjs seam chrome --garden
```

下表的名稱可直接替換命令中的 `seam`。啟動後可照常使用滑鼠、WASD 和 Shift。

| 名稱 | 觀察重點 |
|---|---|
| `seam`、`gateway`、`garden` | R4 交界、朱柱牌樓、轉進園門 |
| `deer`、`stags` | 欄外看鹿群和花木、近看步態 |
| `twins`、`island` | 西岸雙亭、原有池中亭 |
| `entry`、`court` | 宮苑主入口、前院看重簷樓殿 |
| `gallery`、`colonnade`、`tier` | 西廊、沿池長廊、高臺院 |
| `ship`、`wide` | 水上樓閣和高桅船、池後全景與效能 |
| `palace`、`gate` | 既有主殿外側與南門 |
| `vista`、`end` | 觀景臺回望、終點亭前 |
| `C2` | 原畫視角與虹橋 B |

```powershell
node scripts/handscroll/city-walk.mjs deer chrome --garden
node scripts/handscroll/city-walk.mjs entry chrome --garden
node scripts/handscroll/city-walk.mjs wide chrome --garden
Invoke-Item .review-output\phase-12c4g\atlas\index.html
Invoke-Item .review-output\phase-12c4g\r5-deer.mp4
```

離線圖錄按 **R5** 後選 18–22，展開各圖看局部和相同機位的前後對照。標有「虛擬機位」的舊圖用相同眼高模擬當時無法站立的位置。影片以固定時間取樣展示完整動作，流暢度請以實際操作為準。

一般入口請用以下指令，開啟 [名畫選擇](http://localhost:8080/) 或 [清明上河圖](http://localhost:8080/?painting=qingming-riverside)。按 Ctrl+C 停止。

```powershell
node scripts/serve.mjs 8080 / .review-output/phase-12c4g/final/static
```

其他電腦可解壓 `.review-output/phase-12c4g/final/into-the-paintings-phase-12c4g-verification-web.zip`，在含 `index.html` 的目錄執行 `python -m http.server 8080 --bind 127.0.0.1`。ZIP 附寬版示意圖及空作業清單。快速入口使用本機研究版長卷，圖錄、含原畫的截圖及 `local-review` 請勿公開。

## 建議走法

從朱柱牌樓沿主路前進，在園門前由石旁繞入。穿過園門後沿鹿欄走，右轉上雙亭，至末端折返。繼續沿池緣繞到背面，從石坡穿過宮門。前院右側可到西廊，左側穿過東廊到高臺院。沿長廊向東走再轉回池岸。回主路可另走池中亭支線，沿東岸近觀主殿後折回 Q05 與終點亭。鹿欄、船、水階與殿堂上層是觀賞範圍。

## 人工判定

| 項次 | 請實際確認 | 結果 |
|---|---|---|
| 1 | 從圖 17 水岸走向圖 18，木柵、船、人群與牌樓形成自然過渡 | 待驗 |
| 2 | 朱柱牌樓可雙向穿行，園門前石景可繞行 | 待驗 |
| 3 | 圖 19 能分辨大小鹿、白鹿、花枝及疏密變化 | 待驗 |
| 4 | 鹿緩行、停步、低頭及轉頭自然，沒有穿欄、突現或瞬移 | 待驗 |
| 5 | 環境動態可暫停及恢復，R3 騎兵也正常 | 待驗 |
| 6 | 雙亭堤道來回有支撐，原有池中亭仍可往返 | 待驗 |
| 7 | 沿池岸看圖 21 的樓閣、石臺、高桅船和小艇 | 待驗 |
| 8 | 屏門能框出前院，臺基、柱列和上下屋頂有層次 | 待驗 |
| 9 | 西廊、東廊與池後長廊可穿行，能折返主路 | 待驗 |
| 10 | 高臺、側翼、花木與石峰有圖 22 的特徵 | 待驗 |
| 11 | 既有主殿、側殿與南側門樓仍可近觀 | 待驗 |
| 12 | 終點亭能前望門樓與回望宮苑，可自行返回 | 待驗 |
| 13 | 支路與岸邊無明顯懸空、掉落、卡住或人物重疊 | 待驗 |
| 14 | 寬版長卷跟隨園路、池岸、宮苑和終點移動 | 待驗 |
| 15 | Review Water B 在全景、步行、Shift、快速轉向下可接受 | 待驗 |
| 16 | Low Water A 在同一路徑可接受，建築和人物穩定 | 待驗 |
| 17 | R1、R2a、虹橋 B 與 C2、R3、R4 既有辨識特徵維持 | 待驗 |
| 18 | Settings、Clean View、Fullscreen、原畫視角返回正常 | 待驗 |
| 19 | Q05 可達，答題進度、切換名畫、星夜操作正常 | 待驗 |
| 20 | 對照圖 18–22，能感到從工作水岸走入園林並抵達長卷收尾 | 待驗 |

教師結論與備註　＿＿＿＿＿＿＿＿＿＿

[配置與步行圖](research/qingming-riverside/phase-12c4g-garden.svg) · [原畫差異](phase-12c4g-artwork.md) · [資產](phase-12c4g-assets.md) · [量測](phase-12c4g-performance.md) · [測試結果](phase-12c4g-results.md)
