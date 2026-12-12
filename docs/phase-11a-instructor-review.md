# Gate 11A 教師驗收清單

## 教師驗收紀錄

教師於 2026-12-12（Asia/Taipei）親自測試 `1fc605b1dea4e29a1483f9a56aa05d06c6882d13`，回報整體操作未發現問題。Gate 11A 的驗收以完成教師指定的作品連結更新及驗證為條件。以下原有清單保留供複查。 [教師選定的故宮作品頁](https://theme.npm.edu.tw/selection/Article.aspx?sNo=04000988)

在 Windows PowerShell 從專案根目錄啟動獨立站點。專案的研究檔與既有網站封裝可留在原處。

```powershell
npm.cmd ci
New-Item -ItemType Directory -Force -Path '.review-output/phase-11a' | Out-Null
$site = '.review-output/phase-11a/instructor-web'
npm.cmd run build -- --output $site
npm.cmd run serve -- 8080 /review/phase-11a/ $site
```

[一般入口（星夜）](http://localhost:8080/review/phase-11a/) · [清院本](http://localhost:8080/review/phase-11a/?painting=qingming-riverside) · [清院本比較模式](http://localhost:8080/review/phase-11a/?painting=qingming-riverside&review=1) · [清院本 Low](http://localhost:8080/review/phase-11a/?painting=qingming-riverside&quality=low)

### 虹橋與碰撞

- [ ] 原畫視角為 C2、50°、L2。Review 有橋身及舟船倒影，Low 使用 Water A。
- [ ] 從近岸沿路走向虹橋入口，轉入兩排攤位中間。用 WASD 或方向鍵上坡、在坡上停下再起步，走過橋頂後下坡到遠岸。轉身走回，兩個方向各試一般與 Shift 加速。
- [ ] 試著正向及斜向靠近橋欄、攤位立柱與岸緣。玩家應停在欄杆、固體物件或水邊。兩座木棧台可由岸上走入，外緣會擋住玩家。
- [ ] 從坡道、橋頂和遠岸按 **Original Painting View**。應回到近岸，鏡頭方向和視角一起復位，行走時雙腳與橋面高度連續。

### 支撐面與練習

- [ ] 在比較入口的 **Settings** 勾選 **Show diagnostics** 與 **Walking support boundaries**，觀察走過接縫時支撐面依序從 `near-bank`、`near-approach`、`bridge-deck`、`far-approach` 變成 `far-bank`。同一位置的上下層、欄杆與頂部淨空可用下方的獨立測試重跑。
- [ ] 從 **Digital Electronics → Synthetic practice demo** 選五題，接近橋面 Q03 與遠岸 Q04、Q05 按 X。試答錯、重答並答對，再返回原畫確認進度。四題模式應只出現 Q01–Q04。
- [ ] 看橋面人物是否貼地，並在比較模式暫停環境時間。用約 6、11、15.2、27.8 秒觀察貨船接近、進入、通過及離開拱口。
- [ ] 切換到《星夜》及切回清院本，確認新的作答進度、星空和原畫視角。比較入口以外只顯示一般控制。確認 Settings、Clean View 和 Fullscreen。

另開一個 PowerShell 視窗，可執行堆疊支撐面測試及 Chrome／Edge 按鍵通行測試。

```powershell
node --test tests/phase-11a-surfaces.test.mjs tests/phase-11a-markers.test.mjs
node tests/phase-11a-traversal.mjs --root .review-output/phase-11a/instructor-web --output .review-output/phase-11a/instructor-browser
```

作品連結已通過驗證。Chrome 與 Edge 確認切換畫作後連結指向對應的故宮或 MoMA 作品頁，並以新分頁開啟。新版故宮網址另經實際 HTTPS 請求確認回傳 HTTP 200。PR #12 已備妥，交由教師合併。Phase 11B 的六區連續灰盒仍為提案，須另行授權。 [成果與驗證](phase-11a-results.md#gate-11a-acceptance-and-artwork-link)
