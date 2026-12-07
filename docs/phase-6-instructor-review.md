# Gate 6 修整複驗

教師已在 `4297c5a` 通過十五項合成示範檢查中的十三項。本次請複驗移除獨立影片模式、題標下方的魔法圓陣、Q01 新位置與延遲替換。 [已通過項目與修整證據](phase-6-refinement.md) · [PR #7](https://github.com/chingchechung/into-the-paintings/pull/7)

## 本機啟動

在 `feature/phase-6-education` 的專案根目錄，以 Node.js 22 以上執行。

```powershell
npm.cmd ci
npm.cmd run dev
```

使用桌面 Chrome 或 Edge 開啟世界，在 **Digital Electronics** 展開 **Synthetic practice demo**，選擇 **4 questions · v1** 或 **5 questions · v2**。 [本機世界](http://localhost:8080/)

## 複驗清單

- [ ] 學習選單只有 **World practice** 和 **Pure art exploration**。從練習切到純欣賞再切回，確認原有答題進度保留。
- [ ] 啟動示範時，靜止原畫沒有題標。動身後，下坡右彎處出現 Q01。以一般速度及 Shift 各走一次，確認有時間看到原畫轉場，接近後才出現 **X** 提示。 [題點地圖](evidence/phase-6-refinement/marker-layout.svg)
- [ ] 沿途比較砂礫路、Q02 草坡、村口、教堂旁及第二橫街的圓陣。檢查近看不閃爍、箭頭和編號易讀、教堂牆可遮住題標。四題沒有 Q05，五題有 Q05。關閉 **Environment motion** 或啟用系統減少動態效果時，圓陣仍可辨認。另試 Light／Review 與 Clean View。 [實拍圖](phase-6-refinement.md#rendered-evidence)
- [ ] 在 Q01 先答錯再答對。答錯時維持金色。答對後箭頭與圓陣轉綠、標籤出現勾選，仍可用 **X** 或提示重看解析。返回原畫，再走回時確認通過狀態保留。
- [ ] 有測試格式教材時，用瀏覽器網路節流延遲 S02。保留 S01 已作答或已解鎖表單的狀態，確認更換後請求期間仍可走路，按 **X** 無法開啟舊題。試 **Cancel request**、載入失敗、切到純欣賞及成功替換。確認取消和失敗恢復舊題，成功才顯示新題與新進度。 [自動重現與修復證據](phase-6-refinement.md#assignment-replacement)
- [ ] 以既有 Maze Lab Python 編輯器私下匯出測試教材，驗證問題影片、解析影片、表單的實際目的地及回到世界的行為。合成示範本身使用世界內的完成訊息。 [教師工作流程](phase-6-teacher-publishing.md)

實際課程匯出、YouTube 播放和 Google Forms 提交仍待教師自行複驗。
