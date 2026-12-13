# Gate 12B.2 教師驗收表

2026-12-13（臺北時間）。Gate 12B.1 已由教師確認 9/9，無補充意見。**本次 Gate 12B.2 尚待教師驗收。** [PR #16](https://github.com/chingchechung/into-the-paintings/pull/16) 保持草稿。

## 啟動本機驗證版

在本機 PowerShell 執行下列指令。這會提供已解壓並核對雜湊的網站，無須改動 `dist` 或放入實際教材。

```powershell
Set-Location 'C:\Codex_program\into-the-paintings'
npm.cmd run serve -- 8080 /review/phase-12b2/ .review-output/phase-12b/production/verification/static
```

- [一般清明世界](http://localhost:8080/review/phase-12b2/?painting=qingming-riverside) 自動選擇細節，沒有地標選單。
- [固定時間審查模式](http://localhost:8080/review/phase-12b2/?painting=qingming-riverside&review=1&environment-motion=off) 可在 Settings 內選擇地標，再按 **Inspect landmark**。依次切換 `proxy`、`lod0`、`lod1`、`lod2`，最後選回 `auto`。每個地標各自記憶選擇，重新整理可全部還原。旁邊會顯示模型狀態、細節層級、貼圖數與待處理數。
- [星夜預設入口](http://localhost:8080/review/phase-12b2/) 可用 Painting Selection 切換。停止本機服務請按 Ctrl+C。

## 建議驗收順序

先從一般入口走一遍，以 WASD 移動、滑鼠拖曳轉向、Shift 加速。再用審查模式查看細部與[同視角截圖](evidence/phase-12b/production/README.md)。下列方框保留給教師。

- [ ] 虹橋原畫構圖、石材鋪面、木欄與兩側引道維持原貌。遠方城樓層次清楚。
- [ ] 城門 `gate` 拱道可雙向通行，門扇與牆體能阻擋玩家。長牆 `north`、短牆 `wall` 接縫、垛口及端部自然。
- [ ] 大木橋 `timber` 兩端坡道、橋板、橋架、扶欄及橋下水面連續，步行與加速往返順暢。
- [ ] 水岸松竹廳候選建物 `songzhu` 的灰瓦、木窗及街面退縮合宜，維持外觀建築。歷史身分尚未確定。
- [ ] 朱紅牌樓 `gateway` 可穿越，柱腳與斜撐碰撞合理，匾額留白。
- [ ] 島亭 `island` 可經堤道進出，展望亭 `outlook` 可經高臺坡道抵達，金明池視野及 Q05 互動正常。
- [ ] 主殿 `palace`、配殿 `wing`、南門 `south` 的基座、屋簷和外部動線無明顯穿插或錯誤通路。
- [ ] 六區連續行走、小橋、岸線、原畫復位正常。靠近與離開時觀察 LOD 變化及讀取中替代模型。
- [ ] 確認 [單檔失敗示例](evidence/phase-12b/production/captures/chrome-fallback.jpg)、共享貼圖與[請求紀錄](evidence/phase-12b/production/chrome-entry.json)。切畫無不必要的跨世界載入。
- [ ] 比較 Review 水面 B 和 Low 水面 A，檢查[主殿近景與 C2 效能](phase-12b-production-performance.md)、[長時間操作](phase-12b-long-session-performance.md)。
- [ ] 使用模擬練習確認原畫復位與跨區保留學習進度，切換作品重新開始。《星夜》、Settings、Clean View 與 Fullscreen 操作正常。

歷史 508 ms 長幀原因待查。曾發生的 Chrome 實驗渲染器逾時在本輪未重現。測試未送出真實表單。請回報驗收結果及需調整的地標或視角。合併、部署、發行與 Phase 12C 皆需另行決定。
