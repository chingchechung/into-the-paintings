# Gate 5 教師驗收

教師已於 `d645075` 通過 Phase 5.4 全部十一項檢查，包含前景柏樹及植被覆蓋。本次送審涵蓋夜間光照、壁掛燈籠、環境風動與選用聲音。建議先看原畫，再實走取景與聽音。 [決策紀錄](decision-log.md) · [最終結果](phase-5-final-results.md)

## 本機啟動

使用 Node.js 22 以上，在 `feature/phase-5-environment` 的專案根目錄執行。

```powershell
npm.cmd ci
npm.cmd run dev
```

以桌面 Chrome 或 Edge 開啟世界。比較頁的 **Settings** 可切換 Phase 5.4 基準、L1～L3 及原天空與試案。環境檢視器可旋轉和縮放燈籠。 [原畫與行走世界](http://localhost:8080/) · [夜景比較](http://localhost:8080/?review=1&motion=off&environment-motion=off) · [燈籠檢視器](http://localhost:8080/environment-review.html?asset=lantern&light=night) · [建築檢視器](http://localhost:8080/architecture-review.html)

## 複驗清單

- [ ] 比較 **1250 × 1000** 與 **1920 × 1080** 原畫視點。確認柏樹仍是暗色主體，教堂尖頂、遠山與星月保持原來位置，村落暖光未搶走天空焦點。較早的視角可在 **Lighting comparison** 切回 Phase 5.4。
- [ ] 比較 L1、L2 與 L3。走過村口、兩條主路、兩條橫街與教堂，檢查窗下、門口、鋪面及低植栽周圍的光線是否自然。近看燈籠固定方式，再以一般和 Shift 速度走過門口及路口。
- [ ] 從斜坡和村街拖曳朝後、向上看。比較 Hybrid C 原版及試案，確認月亮、星暈與筆觸在容易辨認的位置，行走時保持固定方向。
- [ ] 在路肩花草、橄欖林及前景柏樹旁切換 **Environment motion**。確認花與莖連動、樹根及樹尖穩定，關閉時停在當前畫面。切換 **Review／Low**，確認地表覆蓋與碰撞一致。另開 **Sky animation** 可獨立控制天空。
- [ ] 重新載入確認預設靜音。勾選 **Environment sound** 後以 **Volume** 調整音量，實走泥礫、石鋪面與草地。站定或抵住牆時聽不到後續腳步，切到其他分頁時停止發聲。回到世界、返景和反覆開關聲音時，確認環境聲正常延續。
- [ ] 操作 **Fullscreen**、**Clean View** 和返景。按 **V** 或 **Show controls** 恢復介面，確認可再次控制聲音。用 Chrome 與 Edge 的一般視窗檢查首次載入、長時間探索與音量舒適度。

請確認最終照明、天空、植栽動態與聲音，或附上視點、畫幅與需修整的部分。Phase 6 待 Gate 5 個別確認及另行授權。
