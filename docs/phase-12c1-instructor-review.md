# Gate 12C.1 教師審查指南

**2026-12-13（臺北時間）教師確認 15/15 項通過，無補充意見。** [PR #17](https://github.com/chingchechung/into-the-paintings/pull/17) 驗收版本 `1bfba15d2217910dc2daa90e7ee86caabdfd1646` 已合併至 `1ca472f9a4006fb9adc78ecaf7cf05f8e7e2943e`。

1. H1 農舍、門窗與屋簷通過。
2. S1 店鋪、比例與遮棚通過。
3. 開間、屋頂與立面變化通過。
4. 木、石、石灰牆與灰瓦材質通過。
5. 與 L2 及既有地標協調。
6. R2a 聚落與倒影通過。
7. R3 商街、側街與位置通過。
8. A、B、C 三方案視覺結果通過。
9. LOD 外觀及遠景代理過渡通過。
10. 步行、棚柱、牆面與既有碰撞正常。
11. 宮殿 GPU 調查通過，保留正式版宮殿。
12. 以 C 分區合批為主，A 單棟為輔，選擇性使用實例化。
13. 同意 34 棟登記建物與資源優化方向。
14. 一般網站與《星夜》保護通過。
15. 明確授權 Phase 12C.2 正式製作。

店招預留位置並保持空白。圓頂特殊建築納入本階段。以下保留原送審方法與提問。


## 啟動本機畫廊

在已有驗證輸出的專案電腦，開啟 Windows PowerShell 執行下列兩行。保留視窗，結束時按 Ctrl+C。

```powershell
Set-Location 'C:\Codex_program\into-the-paintings'
npm.cmd run serve -- 8080 /review/phase-12c1/ .review-output/phase-12c1/gallery
```

若為新簽出的分支且沒有畫廊，先在專案根目錄執行下列指令。只在缺少本機基準時建立獨立建置。此做法可以啟動畫廊，原始封存檔的位元組比對另見[回歸報告](phase-12c1-regression-results.md)。

```powershell
npm.cmd ci
$check = '.review-output/phase-12c1/verification'
if (-not (Test-Path -LiteralPath "$check/static")) {
  New-Item -ItemType Directory -Path $check -Force | Out-Null
  npm.cmd run build -- --output "$check/static"
}
node scripts/architecture/build-modular.mjs
npm.cmd run serve -- 8080 /review/phase-12c1/ .review-output/phase-12c1/gallery
```

| 連結 | 建議操作 |
|---|---|
| [農舍 H1](http://localhost:8080/review/phase-12c1/?painting=qingming-riverside&review=1&environment-motion=off&modular=stage-village-farmhouse) | 單棟旋轉台可拖曳及滾輪縮放。依序選全景、側面、屋頂與步行高度，查看實際地點。 |
| [碼頭店鋪 S1](http://localhost:8080/review/phase-12c1/?painting=qingming-riverside&review=1&environment-motion=off&modular=west-quay-store) | 先看門窗與屋簷，再切換至作坊、窄店、寬店與 189 號棚架。 |
| [河岸聚落 R2a](http://localhost:8080/review/phase-12c1/?painting=qingming-riverside&review=1&environment-motion=off&modular=river) | 步行高度向前，沿岸走過作坊與大店，再選反向。用「屋頂 / 水面」看倒影。 |
| [商街 R3](http://localhost:8080/review/phase-12c1/?painting=qingming-riverside&review=1&environment-motion=off&modular=street) | 從街道兩端各看一次。切換至「側面 / 巷道」看 X 142 巷口，再走進側街。 |
| [虹橋 C2](http://localhost:8080/review/phase-12c1/?painting=qingming-riverside&review=1&environment-motion=off&modular=C2) | 回到原畫視角。可在 Settings 使用原有主要地標檢視工具。 |
| [一般網站，限本機對照](http://localhost:8081/control/phase-12c1/?painting=qingming-riverside) | 如要同時比較，另開 PowerShell，在專案根目錄執行 `npm.cmd run serve -- 8081 /control/phase-12c1/ .review-output/phase-12c1/verification/static`。 |

左側「清院本・街屋研究」可收合。固定在相同視角，依序選原有代理模型、A 單棟 GLB、B 窗格實例化、C 分區合批。預設採 C。單棟旋轉台只展示新模型，選原有代理模型會回到實景。全景、細節和水面是檢視鏡位。要實際行走，請選聚落或商街的「步行高度」，點畫面後用 WASD，按 Shift 加速。按 V 隱藏介面，再按一次恢復。細節選單只控制附近街屋，離開有效範圍後會恢復原有遠景。正式網站沒有這組控制項。

## 請逐項判斷

以下 15 項均待教師決定。可回覆項次及「通過／需調整」，並附位置、觀察方向及細節等級。

- [ ] 1. H1 農舍是否樸素，門窗與屋簷尺寸是否自然。
- [ ] 2. S1 店鋪能否辨識為一般商家，尺度與遮棚是否合適。
- [ ] 3. 小宅、附屋、窄店及寬店的開間、山牆與屋脊變化是否足夠。
- [ ] 4. 木色、石階、石灰牆與灰瓦在近距離是否協調。
- [ ] 5. L2 日光下是否能與虹橋、松竹廳及其他既有地標共存。
- [ ] 6. 河岸聚落的碼頭、道路、工坊、遠近住屋及倒影是否自然。
- [ ] 7. 商街雙向街景與側巷是否清楚，特別留意 153 號屋後及 189 號棚柱。
- [ ] 8. A、B、C 在同鏡位的立面、窗格、色調與倒影是否一致。
- [ ] 9. 由 LOD0 切到 1、2 再選自動，往返時屋頂與遠景切換是否可接受。
- [ ] 10. 兩區步行、回頭、棚柱與牆面碰撞是否符合原有行走方式。
- [ ] 11. [宮殿測試](phase-12c1-palace-gpu-investigation.md)的主畫面成本及排序差異，是否同意先保留正式版現況。
- [ ] 12. 是否同意以 [C 分區合批](phase-12c1-modular-architecture-strategy.md)作為下一次試作起點，並保留局部單棟剔除的選擇。
- [ ] 13. [全卷估算](phase-12c1-world-scaling-estimate.md)的 34 個位置、貼圖共用方式與預算是否合適。
- [ ] 14. [一般網站與《星夜》保護](phase-12c1-regression-results.md)的證據是否足夠。
- [ ] 15. 是否明確授權開始 Phase 12C.2。請另行確認商業建物材質角色與圓頂樓的製作範圍。

[全部截圖](evidence/phase-12c1/gallery/README.md) · [效能量測](phase-12c1-performance-results.md) · [本階段結果](phase-12c1-results.md)

目前沒有開始 12C.2 或 12C.3，也沒有合併、發行或部署。審查時請使用空白教材清單，無需輸入真實課程或提交表單。
