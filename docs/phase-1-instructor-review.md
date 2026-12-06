# Gate 1 教師審查清單

## 開啟網站

在 `prototype/phase-1-sky` 分支的儲存庫根目錄，使用 Node.js 22 以上版本執行下列指令。

```powershell
npm.cmd ci
npm.cmd run dev
```

用桌面 Chrome 或 Edge 開啟 [本機比較網站](http://localhost:8080/) 或 [1250 × 1000 靜止構圖](http://localhost:8080/?frame=painting&motion=off)。按 **A Authored texture**、**B Procedural shader**、**C Hybrid** 即可在同一個位置比較。拖曳畫面環視，以 WASD 或方向鍵移動。 [完整啟動說明](../README.md)

## 驗收項目

- [ ] 在 1250 × 1000 與一般 16:9 比較原畫構圖。檢視柏樹、村莊、尖塔、金星亮點和月牙之間的比例與遮擋。 [MoMA 館藏](https://www.moma.org/collection/works/79802)
- [ ] 在下坡路、村街、教堂側與村郊切換 A/B/C，確認目前視角維持。從任一位置按 **Original Painting View** 並核對回到同一構圖。
- [ ] 轉向背面和正上方，檢查邊界、天頂色彩和筆觸。平移或沿路行走時，觀察固定星月是否被屋頂或山稜自然遮住。
- [ ] 開啟 **Settings**，比較 B/C 暫停、播放及不同速度下的筆觸。以 **Freeze at first frame** 恢復共同時間。評估 C 的動態在走路和全螢幕時是否合適。
- [ ] 驗證 **Clean view** 與 **Show controls**、全螢幕與退出、一般及 **Light** 品質。用 **Show diagnostics** 確認畫面解析度和實際渲染後端。
- [ ] 在教學用實體電腦重複檢查 Chrome 和 Edge。若試用 **Try C / WebGPU**，記錄實際使用的後端與任何顯卡相容性差異。 [效能紀錄](phase-1-results.md)

## 待決事項

- [ ] 選擇下一階段要延續的天空方案。建議先審 C，保留 A 作靜態備用，也可選擇 B。
- [ ] 決定 WebGL 2 是否成為下一階段基準，並確認動態幅度、支援裝置與可接受的暫定效能範圍。
- [ ] 確認預覽場景的構圖回饋。最終相機與世界配置在各自階段審查。

Phase 1 停在 Gate 1。下一階段需要另行授權。 [決策紀錄](decision-log.md)
