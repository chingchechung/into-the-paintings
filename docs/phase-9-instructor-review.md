# Gate 9 教師驗收清單

在桌面版 Chrome、Edge 各跑一次下列流程。請在專案根目錄開啟 PowerShell，使用隔離建置目錄。如果曾在 `.review-output/phase-9/teacher-web` 放入測試題庫，重建時請改用另一個空目錄，並將建置與伺服器命令的目錄一起調整。

~~~powershell
npm.cmd ci
New-Item -ItemType Directory -Force -Path '.review-output/phase-9' | Out-Null
npm.cmd run build -- --output .review-output/phase-9/teacher-web
npm.cmd run serve -- 8080 /review/phase-9/ .review-output/phase-9/teacher-web
~~~

從子路徑入口開始，再對照兩個畫作的直達連結。測試期間讓本機伺服器保持執行。 [預設入口](http://localhost:8080/review/phase-9/) · [星夜](http://localhost:8080/review/phase-9/?painting=starry-night) · [清明上河圖](http://localhost:8080/review/phase-9/?painting=qingming-riverside)

## Painting Selection

- [ ] 預設入口開啟《星夜》。底部可用滑鼠和鍵盤開啟 **Painting Selection**，畫作清單標示目前選項。按 Esc 或 **Close** 會回到控制按鈕。
- [ ] 選目前畫作時，頁面與作答進度保留。切到《清明上河圖》後可見 **Development placeholder** 標示，再切回《星夜》。
- [ ] 畫作資訊和上方館藏連結隨畫作正確更新。星夜連到 MoMA，清院本連到臺北國立故宮博物院。
- [ ] 以 1250 × 1000 與 1920 × 1080 檢查底部四個控制、右上控制與附近題點提示。一般入口維持單一 Hybrid C 天空且沒有額外的天空、視點或影片模式選單。 [Painting Selection](phase-9-painting-selection.md)

## 《星夜》回歸

- [ ] 開場構圖、天空、光線、建築及植栽與 v1.0.0 一致，步行、Shift 加速和 **Original Painting View** 仍可使用。
- [ ] 學習箭頭及六瓣地面魔法陣外觀與既有版本一致。檢查待答、答對、返回原畫後再走近等狀態。
- [ ] **Digital Electronics**、**Settings**、**Clean View**、**Fullscreen** 均正常。核對畫質切換、環境聲初始關閉與音量控制。

## 清院本佔位場景

- [ ] 佔位場景完成載入。可用 WASD 或方向鍵步行、拖曳滑鼠轉向，按 Shift 加速，並可從原畫視角平順進入步行。
- [ ] **Original Painting View** 回到佔位起點。核對 **Pure art exploration**、**Clean View**、**Fullscreen** 與可用的 **Settings**。
- [ ] 啟動四題 v1 和五題 v2 的 **Synthetic practice demo**，檢查就近按 X、重答、通過提示和 Q05 的顯示。五題 v2 每次仍只選一個選項。
- [ ] 使用本機合成課程測試 Form。四題及五題都需全數通過才會出現 Form 連結，通過後可由題目對話框看見連結。只檢查連結位置及狀態。

### 產生本機 Form 測試用作業

若要在瀏覽器手動核對 Form 解鎖，可於第二個 PowerShell 視窗執行下列命令。它使用內建 Demo 題目，在剛建好的 `teacher-web` 目錄建立兩個合成單元，最後才寫入測試 manifest。完成後在 **Digital Electronics** 選 **Refresh list**。S01 的答案依序為 B、D、A、C；S02 可依序選 A、B、A、B、B。測試網址只用來檢查顯示條件。

~~~powershell
@'
import { readFileSync, writeFileSync } from 'node:fs';
import { demoAssignments } from './src/education/demo.js';
const dir = new URL('./.review-output/phase-9/teacher-web/assignments/', import.meta.url);
const manifest = new URL('manifest.json', dir);
const bootstrap = JSON.parse(readFileSync(manifest, 'utf8'));
if (bootstrap.schemaVersion !== 1 || !Array.isArray(bootstrap.units) || bootstrap.units.length) {
  throw new Error('Use the empty manifest from a clean teacher-web build.');
}
const units = [['S01', demoAssignments.four], ['S02', demoAssignments.five]].map(([unitId, demo]) => {
  const file = unitId + '.json';
  const title = 'Synthetic ' + unitId;
  const questions = demo.questions.map((q) => ({
    ...q,
    questionVideoUrl: 'https://www.youtube.com/watch?v=aB3dE5fG7hI',
    explanationVideoUrl: 'https://www.youtube.com/watch?v=mN4pQ6rS8tU',
  }));
  writeFileSync(new URL(file, dir), JSON.stringify({
    ...demo, unitId, title, questions, googleFormUrl: 'https://forms.gle/ApprovedUnitA1',
  }), { flag: 'wx' });
  return { unitId, title, file };
});
writeFileSync(manifest, JSON.stringify({ schemaVersion: 1, units }));
'@ | node --input-type=module -
~~~

## 學習狀態隔離

- [ ] 在一幅畫選課並完成部分題目，切到另一幅畫，再切回。每次切換後，課程選取、已通過題目、標記、提示和對話框都重新初始化。
- [ ] 再用已全通過、Form 已解鎖或已啟動 Synthetic Demo 的狀態做雙向切換。瀏覽器 Back 和 Forward 也應開啟新的作答工作階段。
- [ ] 開啟題目或換課確認對話框，或讓測試課程請求延遲，接著使用瀏覽器導覽離開。返回後，檢查舊對話框或延遲結果未重新啟用。
- [ ] 停留在同一畫作，切換 **Settings**、**Clean View**、**Fullscreen** 或返回 **Original Painting View**，仍保有原進度。開新分頁或暫時離焦後回來也保有同次作答。

## 技術驗收

- [ ] 檢查自動回歸結果及列出的測試限制。Back/Forward 的操作結果與 BFCache 的實際觀測分開核對。
- [ ] 以開發者工具的 Network 檢查兩畫作的初次載入。清院本只載入自己的佔位模組與共用程式，《星夜》只載入自己的世界檔與共用程式。
- [ ] 在子路徑下以目錄和 `index.html` 兩種入口測試。網站建置只含空白作業 manifest，實際課程、備份和故宮研究圖留在各自的來源目錄，v1.0.0 封存檔的雜湊與發布紀錄相符。 [回歸結果](phase-9-regression-results.md)

Gate 9 待教師逐項檢查並明確核可。請在回報中註明瀏覽器、失敗項目、畫作與當時的 URL。
