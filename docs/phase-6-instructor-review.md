# Gate 6 教師驗收

本次以 Gate 5 合併版 `ef5c6ec` 為基準。請先用合成示範驗收，再以您匯出的教材在私下副本確認題文、影片及表單流程。 [Phase 6 結果](phase-6-results.md) · [教師發佈](phase-6-teacher-publishing.md)

## 本機啟動

在 `feature/phase-6-education` 的專案根目錄，以 Node.js 22 以上執行。

```powershell
npm.cmd ci
npm.cmd run dev
```

以桌面 Chrome 或 Edge 開啟世界，點選 **Digital Electronics**，展開 **Synthetic practice demo**，選擇 **4 questions · v1** 或 **5 questions · v2**。 [本機世界](http://localhost:8080/)

## 複驗清單

- [ ] 清單空白時可正常欣賞及行走。選擇示範後，初始原畫視角沒有題標。走動後出現 Q01，沿下坡、村口、教堂空地與第二橫街找其餘題標。四題只顯示 Q01–Q04。
- [ ] 以 **X** 或近距離提示開題。視窗開啟時嘗試 WASD、Shift、滑鼠與 **V**，再按 Escape 返回。確認人物、取景及作答進度正常。
- [ ] 試答錯誤並重試，確認通過後才出現解析。v1 四選一，v2 三或四選一，教師接受多個答案時任一選項可通過。已通過題標轉綠並可重看。
- [ ] 在四題示範完成 **4/4**，在五題示範完成 **5/5**。示範顯示本機完成訊息。使用私下測試用的正式格式匯出確認少一題時 Form 仍鎖住，全數通過後才顯示 Form。
- [ ] 開啟經確認的問題影片或解析影片後，原世界留在原分頁。啟用環境音並切換分頁，確認回到世界時保留音量及題目狀態。測試表單請使用您自己的測試目的地。
- [ ] 已作答後取消替換，確認保留進度。確認成功更換才開新嘗試。試用 **Pure art exploration**、**Video only · preview**、原畫返景、Review／Low、全螢幕與 Clean View，切回練習確認原進度。
- [ ] 在原 Maze Lab 工作目錄使用 `py -3.12 tools\assignment_editor.py` 匯出合成教材，再以 Phase 6 的驗證 CLI 檢查。請在私下副本驗證正式教材與手動上傳順序。 [契約與教師編輯器](phase-6-assignment-compatibility.md)

請確認題標尺寸與分布、作答介面和 Video-only 試案，再決定是否通過 Gate 6。Phase 7 與正式發佈須另行授權。
