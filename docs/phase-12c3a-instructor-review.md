# Gate 12C.3A · 教師審查表

尚待教師驗收。上次 Gate 12C.2 的 19/19 與固定 LOD0 的 7/7 僅適用於 PR #18。

## 本機啟動

在專案根目錄使用 PowerShell。隨附的本機解壓站已包含 Three.js 與所有執行資源。啟動前可核對 ZIP。

```powershell
Set-Location C:\Codex_program\into-the-paintings
Get-FileHash -Algorithm SHA256 .review-output\phase-12c3a\verification\into-the-paintings-phase-12c3a-verification-web.zip
node scripts/serve.mjs 8080 / .review-output/phase-12c3a/verification/static
```

- [清明上河圖一般入口](http://127.0.0.1:8080/?painting=qingming-riverside) 可切換 Review 和 Low。
- [工程檢視](http://127.0.0.1:8080/?painting=qingming-riverside&review=1&environment-motion=off) 在 Settings 選取 Building LOD Policy，並用 Building 選單依 ID 選擇建築。
- [星夜](http://127.0.0.1:8080/) 可透過 Painting Selection 切換作品。
- [本機建築圖錄](evidence/phase-12c3a/views/index.html) 可直接在瀏覽器開啟。左右鍵換圖，點圖開啟原尺寸。試作與正式版可分別對照前一版。行走連播為順序擷取，播放速度不代表 FPS。

ZIP 的 SHA-256 為 `26c2e41b248a53f63c2dd7d046fdec4bb93dc7afbcaf957ff07b5fab6290fa2d`。驗證站只含空白課程清單。請勿把備份或正式課程放入本專案。

## 待確認項目

- [ ] 1250 × 1000 及 1920 × 1080 的 C2 構圖仍以虹橋為主，遠方兩座背景屋頂可維持現狀。
- [ ] 近岸四棟、遠岸七棟的尺度、窗格、樓廊、屋脊與留白招牌合適。
- [ ] 從橋面、水岸與河對面檢視人流、攤位、遮擋及倒影。
- [ ] R2a 長屋與河岸既有九棟相容。用途仍為推測。
- [ ] R3 五棟側街店面辨識度足夠，路口與客棧通行正常。
- [ ] R4 四棟附屬建築與水岸關係合適，候選用途不作史實解讀。
- [ ] R1 戲臺尺度、開放臺口、欄杆與觀眾區合適，沒有新增上臺動線。
- [ ] 正常步行、Shift 加速、快速轉向與返回原畫時，窗框、梁柱與格柵保持穩定。
- [ ] Review 與 Low 的載入時間及操作表現可接受。請特別留意 Low 偶發長幀。
- [ ] 題目、返回原畫保留進度、切換作品重設、Clean View、全螢幕與星夜顯示正常。

請記錄結果及要調整的建築 ID。教師決定是否接受及合併。下一階段的船、渡橋、碼頭與市集物件仍待另外授權。
