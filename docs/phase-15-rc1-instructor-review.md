# v1.1.0 RC1｜教師人工驗收表

**RC1 歷史紀錄｜教師 Chrome 16/20 PASS、0 FAIL、4 項當時未測。** 2026-12-18（Asia/Taipei）依教師回報更新。第 11、15、16、19 項已在 [RC2 人工驗收](phase-15-rc2-instructor-review.md) 全部通過。下表保留 RC1 當時成績，另註後續結果。未收到 Edge 回報。

## 開啟已解壓版本

每個入口使用一個 PowerShell 視窗，從專案根目錄執行。三者只監聽本機。請將網址貼至**已開啟的瀏覽器**，結束時各按 Ctrl+C。先依 [RC1 稽核](phase-15-rc1-packaging-audit.md) 核對 ZIP。不要從 dist、開發目錄或研究版驗收。

**A　正式空白站**　[星夜預設入口](http://127.0.0.1:8080/) · [清明直接入口](http://127.0.0.1:8080/?painting=qingming-riverside) · [無效參數](http://127.0.0.1:8080/?painting=unknown)

```powershell
Set-Location C:\Codex_program\into-the-paintings
node scripts/serve.mjs 8080 / .review-output/phase-15/rc1/static
```

**B　同一解壓站，模擬學校路徑**　[巢狀星夜](http://127.0.0.1:8081/course/digital-electronics/into-the-paintings/) · [巢狀清明](http://127.0.0.1:8081/course/digital-electronics/into-the-paintings/?painting=qingming-riverside)

```powershell
Set-Location C:\Codex_program\into-the-paintings
node scripts/serve.mjs 8081 /course/digital-electronics/into-the-paintings/ .review-output/phase-15/rc1/static
```

**C　隔離檔案式測試站**　[星夜課程](http://127.0.0.1:8082/course/digital-electronics/into-the-paintings/) · [清明課程](http://127.0.0.1:8082/course/digital-electronics/into-the-paintings/?painting=qingming-riverside)

```powershell
Set-Location C:\Codex_program\into-the-paintings
node scripts/serve.mjs 8082 /course/digital-electronics/into-the-paintings/ .review-output/phase-15/courses-VE1IXK
```

C 站除 assignments 外與解壓站相同。若在另一個工作區重新建立，執行 `npm.cmd run verify:rc1` 後改用輸出的 courses 目錄。只供本機操作，不上傳。選 **Digital Electronics → Refresh list → Published assignment → Start assignment**。測試只檢查影片與 Form 連結的顯示及鎖定，**不要點開合成網址或提交表單**。

| 單元 | 配置及本機試答 |
|---|---|
| S01 | v1 四題，每題四選一。先選 A 試錯，再選 B。Q05 應隱藏且不能觸發 |
| S02 | v2 五題，奇數題三選項、偶數題四選項。先選 B 試錯，再交替選 C 或 A，每次只選一個 |
| 星夜位置 | 起點下坡約 10 m 的 Q01、下坡段、村口、教堂空地與第二橫街 |
| 清明位置 | Q01 虹橋近岸 (−19.4, 18.5)、Q02 鄉野 (−192, 25.6)、Q03 城內 (177, −24)、Q04 水岸 (330, 25)、Q05 園林高臺 (483, 24) |

先以 WASD 或方向鍵離開原畫視角，再靠近金色箭頭，提示出現後按 X。按住 Shift 加速，拖曳轉身。若兩種瀏覽器無法在既有工作階段比較，缺測欄請保留待驗。

## 核對項目

| 項 | 入口及判定方法 | 結果 |
|---|---|---|
| 01 | A、B 由根目錄及帶尾斜線的巢狀路徑開啟，WebGL 2 顯示世界。無參數及錯誤參數進星夜 | PASS |
| 02 | 星夜原畫、C 天空、柏樹、山坡、道路、村莊及教堂保持原構圖，返回視角正常 | PASS |
| 03 | 星夜 Review、Low、正常步行、Shift、碰撞、快速轉動，天空及環境動畫分別可控 | PASS |
| 04 | 星夜音效預設關閉，可開關與調音量，換畫離開後沒有殘音、重複或疊播 | PASS |
| 05 | Painting Selection 進清明，C2 Refined、虹橋 B、L2、Review Water B 與 Low Water A 正常 | PASS |
| 06 | 鄉野及戲臺、河港作坊、橋市、校場城門府第、大木橋貨岸、鹿苑宮苑可連續行走，支路能往返 | PASS |
| 07 | 兩種畫質的窗格、柱梁及地標穩定。快速轉身與近水面低角度無突現、缺景或倒影裁切 | PASS |
| 08 | 騎兵、鹿群、船舶及環境動態暫停與恢復正常，原畫返回及長卷定位、顯示與隱藏正常 | PASS |
| 09 | 兩幅畫 Settings、Clean View、V、Fullscreen、退出與尺寸調整正常 | PASS |
| 10 | A、B 空清單有提示，仍可欣賞及使用示範。示範完成不提供真實表單 | PASS |
| 11 | C 兩畫 Refresh list 均出現 S01、S02，能載入檔案式單元，替換確認可取消 | RC1 未測，RC2 PASS |
| 12 | C 星夜 S01 四題、六瓣圓圈、題號、靠近按 X、Q05 不顯示且不能觸發 | PASS |
| 13 | C 清明 S01 四題、箭頭、隔牆及橋梁高度限制、Q05 停用，日光下可讀 | PASS |
| 14 | C 兩畫各完成 S02 五題，三及四選項切換正確，多個允許答案仍為單選 | PASS |
| 15 | C 題文及影片連結可見，答錯可重試、答對保留，通過後顯示解析。鍵盤焦點與關閉返回正常 | RC1 未測，RC2 PASS |
| 16 | C 兩單元未全過前表單皆鎖定，通過後選單與每題重開均顯示連結，無自動跳轉 | RC1 未測，RC2 PASS |
| 17 | C 部分完成後按 Original Painting View、切換純欣賞再回練習，進度保留，純欣賞無題點 | PASS |
| 18 | C 兩畫往返數次、Back、Forward、重新整理皆另開學習階段，不復原舊答案、介面或 Form | PASS |
| 19 | A 長時間漫遊、反覆切畫無殘影、重複控制、音訊疊加、明顯缺景或持續變慢，記錄畫質及時長 | RC1 未測，RC2 PASS |
| 20 | 核對新站與舊站目錄分離，空清單不覆蓋正式清單。確認課程移轉及回退安排 | PASS |

**教師設計決定**　清明補上祥雲如意圖紋，沿用五個正式題點，移除開發版字樣。[RC2 驗證](phase-15-rc2-regression-results.md) 另列。

| 紀錄 | Chrome | Edge |
|---|---|---|
| 版本、畫質、測試時間及時長 | 待填 | 待填 |
| 通過、未過、未測項次 | 16 PASS、0 FAIL，11、15、16、19 於 RC2 通過 | 未回報 |
| 問題位置及操作順序 | 待填 | 待填 |

學校端留待另行核准的測試站驗證 HTTPS、靜態檔案 MIME、實際課程、校外影片及表單存取。RC1 不執行真實送單。

RC2 已通過本機驗收並凍結，正式發布仍須另行核准。
