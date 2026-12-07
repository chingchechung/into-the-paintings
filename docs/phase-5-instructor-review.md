# Phase 5 最終音訊複驗

教師已在 `f14cfca` 通過 Gate 5 全部 **13 項**手動檢查。最後一次修整依指示移除礫石、石鋪面與草地腳步聲，保留已驗收的夜風、蟲鳴、草葉聲及音量控制。 [驗收紀錄](decision-log.md) · [驗證結果](phase-5-final-results.md#final-audio-refinement)

## 本機啟動

在 `feature/phase-5-environment` 的專案根目錄，以 Node.js 22 以上執行。

```powershell
npm.cmd ci
npm.cmd run dev
```

以桌面 Chrome 或 Edge 開啟世界。 [原畫與行走世界](http://localhost:8080/)

## 複驗清單

- [ ] 重新載入確認預設靜音。打開 **Settings**，勾選 **Environment sound**，站定聆聽夜風、蟲鳴及草葉聲，再用 **Volume** 調整音量。
- [ ] 以一般速度及 Shift 加速，在下坡礫石、村街石鋪面和草地各走一段，確認只聽見持續的環境音。停下或靠牆時再確認一次。
- [ ] 切換至其他分頁後返回，確認聲音暫停及恢復。按 **Original Painting View**、反覆開關聲音及退出 **Clean View**，確認環境音循環與音量控制正常。

本次僅送交最終音訊複驗。PR #6 維持草稿，Phase 6 須另行授權。
