# Phase 12C.4A · Artwork-to-world coverage

**22 images, 192 component assessments.** The clearest discrepancies are the empty audience space around a finished stage (04), the missing field behind the bridge market (09), and the number of successive courtyards and terraces lost in the compression of the city and palace (12–14, 20–22). All three need a different response. A crowd can make the stage legible. A parade ground needs empty space. The palace needs a sequence of views.

[Full matrix in Traditional Chinese](research/qingming-riverside/phase-12c4a-coverage.json) · [Site-by-site evidence](phase-12c4a-missing-landmarks.md) · [Space options and route diagram](phase-12c4a-spatial-expansion-options.md)

## Reading the record

On 2026-12-15 (Asia/Taipei), each of the 22 owner-supplied National Palace Museum exhibition images for the 1736 Qing court scroll was visually reviewed across its full extent using the local `image-analysis/overviews/img3_N.png` previews under `research-data/qingming-riverside/`. A closer check of the existing 14–15 detail views covered the shop approach and timber bridge neighborhood. The [image manifest](research/qingming-riverside/phase-12c4a-tiles.json) identifies the original JPEGs. See [source and rights](phase-12c4a-source-rights.md) for attribution, scope and local-only handling. The earlier [Phase 8.1 study](research/qingming-riverside/12-direct-artwork-image-analysis.md) remains a separate record.

- Read **01 → 22**, starting at the **right**. Within a tile, left and right refer to the displayed page. Shared subjects continue across boundaries. The first region is the gallery index, further IDs indicate another visible episode or transition. The cut at 01 excludes the right mount and verse panel. The cut at 22 excludes the left fabric. In-picture inscriptions and seals stay visible.
- `visible` records visual observations, including the rough crowd band. `focus` is a suggested detail centre in the untrimmed image measured from its upper left as fractions of width and height. `manualPages` lists relevant printed pages in the [museum teaching guide](https://theme.npm.edu.tw/children/npm_frontend/assets/user_files/ch/335000000E-I6Z-502.pdf#page=32). These are topical leads. A subject name in the guide alone cannot resolve a particular house or determine ownership.
- `crowd` estimates people visible in the image, including the background. The ranges are visual orders of magnitude obtained by grouping figures by street, bank, boat and gathering, with wider bands where heads overlap or figures recede. Small children, obscured riders and distant figures are difficult to distinguish. Do not total the bands, treat them as counted individuals or convert them to runtime budgets.
- `world` and `gaps` compare the scene with the merged PR #19 baseline `9ac19d0060719fee8aa8b8a502309f8231012ebb`. A correspondence can use a similar building type placed elsewhere. `next` is a proposal. **P1** addresses a defining scene or critical missing layer. **P2** develops supporting activities and evidence. **P3** adds sparse accents after checking the sightline.
- `items` assesses façade, group scale, circulation and water, crowd, activity, shops and goods, vessels and animals, and environment independently. Additional records isolate unresolved identities or specific missing elements. The same bridge or shop may recur in adjoining views. Counts below refer to observations and have no weighting by importance or physical area.

| Status | Records | Meaning in this matrix |
| --- | ---: | --- |
| COMPLETE | 7 | Recognizable for this narrow purpose. Only the stage exterior, Rainbow Bridge, gate tower, dome silhouette, large timber bridge, garden gateway and individual island pavilion qualify. |
| PARTIAL | 82 | Some relevant built or populated content exists, with a stated gap. |
| PROXY | 16 | A simple substitute stands in for the subject. The rendered state matters more than a historical ID suffix. |
| MISSING | 67 | No corresponding scene or activity was identified. An unrelated passerby or generic house does not establish the subject. |
| UNCERTAIN | 15 | Insufficient visual evidence to resolve use, precise placement or identity. |
| OUT OF SCOPE | 5 | Recommend excluding mounts or unrelated additions from this view. |

## 逐圖索引

下表為逐張目視粗估。鄰圖可能延續同一組場面。人物數量和建議順序皆供研究，未指定新增數量或授權後續製作。

| 圖 | 主要區域與主題 | 畫面人物約數及群聚 | 現有世界對應 | 主要落差與建議 |
| --- | --- | --- | --- | --- |
| 01 | R1 · 水田與牧牛 | 田邊約 2–5 人，牛背成對，其餘零星 | field-loop、orchard-shed 與田地圍欄構成起點。 | 缺牧牛主題和細田埂。 P3 保持空曠，只在田邊安排牧牛小組。 |
| 02 | R1 · 小橋與紙鳶 | 15–35 人，集中橋頭、坡頂及車旁 | scholar-crossing 接田野與聚落，已有護欄。 | 橋面簡化，風箏與上下視線聯繫缺席。 P2 先保留天空空間，再安排放線者與橋頭交通。 |
| 03 | R1 · 紅轎行列與村口 | 40–85 人，長隊與門前旁觀者分流 | stage-village-farmhouse、附屋與通往戲臺的大路。 | 迎娶行列和旁觀者皆無專屬配置。 P2 分出行進中心線與兩側觀看點。 |
| 04 | R1 · 廟前戲臺與觀眾 | 180–400 人，觀眾呈扇面，攤客與行旅在邊緣 | rural-theater 已有獨立模型及前場，theater-loop 經過村屋。 | 欠廟院、臺上演員與臺下數層觀眾。 P1 保留戲臺外觀，先驗證廣場、廟門視線和人群分層。 |
| 05 | R2a · 河港與大宗貨運 | 35–80 人，船首、車後和木面兩端聚集 | west-quay-store、west-storage-wing 與 west-dock 形成倉岸節點。 | 木面與倉庫缺乏連續搬運關係。 P1 用裝船、暫存、裝車三個工作點串聯。 |
| 06 | R2a · 牽纜、筏運與支水 | 45–90 人，牽纜者成線，筏上與近岸成小群 | quay-side-workshop、far-bank-long-house 與沿岸行人。 | 牽纜節奏、筏運和牲畜造成的混亂感均缺。 P2 先核對木架用途，再規劃河面與長堤的連動。 |
| 07 | R2a · 分汊河道與橋市前泊地 | 40–90 人，左側泊區最密，堤上間隔拉長 | west-inn-front、bridgeward-shop-row、沿岸籬與泊船。 | 缺連續泊位、堤道分流、店前生活。 P1 先串聯裝卸岸、商店與往虹橋方向的貨流。 |
| 08 | R2b · 虹橋橋市 | 250–600 人，橋頂成帶，兩端成團，另有船上群 | 虹橋、橋攤、旗、商販、行人、挑夫與岸店。貨船有三個簡化船員，小船另有一個。 | 缺船工協作，攤前停留不足，前中後景密度差弱。 P1 先比較近船、中橋、遠街三層密度與視線。 |
| 09 | R2b / R3 · 橋尾攤市與校場 | 200–500 人，前景攤密，場邊成列，場心疏空 | 橋市與進城方向的岸路可對照，無校場入口或場地。 | 校場、檢閱臺、官兵與馬隊整組缺失。 P1 研究在橋市與城門間側向留出開闊場心，保持沿河視線。 |
| 10 | R3 / R2b · 城外渡口與橋路 | 120–260 人，橋頭、岸階和門前成團 | city-short-crossing 及城門前道路，橋市端有沿岸商屋。 | 水門、遠近雙橋與迎送人群不足。 P2 先區分步行橋、遠橋與水口，再看臨街聚會點。 |
| 11 | R3 · 城樓、城牆與門內院落 | 70–150 人，門洞聚束，牆角與堤邊散開 | city-gate-and-tower、城牆模組與城內商街。 | 沒有完整守城官廳場景，水陸穿牆關係簡化。 P1 由入城者右側第一屋核對官廳，門洞保持暢通。 |
| 12 | R3 · 華門、府院與園池 | 140–280 人，街口密，院內疏，門兩側聚集 | city-residential-courtyard、側街及商店是壓縮類比。 | 大型牌樓、連續多進院與園池缺失。 P1 分開研究街門、首院、後園及沿牆街面。 |
| 13 | R3 · 牛車長隊、布棚與異式屋頂 | 100–240 人，車旁成列，櫃前與後巷分群 | city-domed-pavilion、city-inn-proxy 與側街商屋已有正式外觀。 | 缺屋頂曬布、門店商品及牛車隊列。 P1 以長布、貨架和運貨大車建立可識別行業。 |
| 14 | R3 / R4 · 飯館街與後園 | 100–220 人，街側圍成小圈，擔隊斜列，池畔空疏 | 城東商店、客店及住宅院牆，銜接松竹軒方向。 | 商品識別弱，店裡外互動及池側深景不足。 P1 先做食、布、雜貨三類店前群組，招牌須另核。 |
| 15 | R4 / R3 · 木橋與橋前鬧市 | 90–200 人，橋坡兩頭與廣場成圈，河岸零星 | large-wooden-bridge、songzhu-hall-candidate 與兩岸商屋。 | 屋後水巷、松竹軒攤群、橋頭駝隊與網漁待補。 P1 以橋坡為錨，先核對掛畫牆再規劃攤群。 |
| 16 | R4 · 水階、院門與沿岸店宅 | 65–150 人，鋪前與階下兩帶，後方濕地疏 | waterside-school-candidate、bank-bathhouse-candidate、waterfront-low-arch 及岸邊泊船。 | 缺識別學堂與浴堂的活動，未成挑水、洗衣或養鴨組。 P2 依招牌、教習與水階姿勢分別核對，先保留候選。 |
| 17 | R4 / R5 · 小拱橋與貨岸 | 110–240 人，密集店簷和裝卸隊分居街岸 | waterfront-low-arch、eastern-bank-shop、waterfront-yard、working-waterfront-dock。 | 小橋和碼頭隔開配置，少了岸店共用的一條搬貨線。 P1 建立下船、搬貨、秤售與用餐四個停留點。 |
| 18 | R5 / R4 · 牌樓外埠與園牆 | 90–220 人，埠頭與入口密集，牆內陡疏 | garden-ceremonial-gateway、jinming-wall、湖岸與園路。 | 外埠轉運和內園靜水之間缺鮮明反差。 P1 保留牌樓，先安排外埠搬運帶及入園後第一眼湖景。 |
| 19 | R5 · 雙亭長堤與鹿苑 | 5–15 人，散於路上和亭廊，草地由鹿群占據 | jinming-garden-crossing、jinming-island-pavilion 與庭石、園樹。 | 僅表現一座湖中亭，未建立鹿苑、飛鳥及雙亭長堤。 P1 留出安靜草坡，核對鹿群、花樹、岩岸三者構圖。 |
| 20 | R5 · 山石間的多層樓院 | 15–35 人，院內、樹下和階上各成小群 | 花園植石、觀景亭、宮殿側翼可類比部分外形。 | 林間別院、高低平台間的樓廊序列缺失。 P1 先用前院、側廊、遠閣三層視線評估建築規模。 |
| 21 | R5 · 宮臺、臨湖長廊與遊船 | 25–60 人，集中登船階、舟內及亭廊 | garden-palace-central、garden-outlook-pavilion、jinming-pool-boat 和湖岸。 | 殿臺未延伸成連續水廊，缺多船與登乘關係。 P1 先檢查高臺臨水長度、泊船視點與人物比例。 |
| 22 | R5 · 宮閣、石峰與卷尾 | 12–28 人，聚於坡腳與高臺，林石間留白 | 主殿、側翼、南門與 garden-final-outlook 提供終景。 | 現有建築集中一處，缺高閣、院門和巨石相互掩映的縱深。 P1 從終點回望，保留跨圖 21–22 的高低輪廓。 |

## World evidence

Use the [route and regional tracks](../src/worlds/qingming-riverside/handscroll-layout.js) and [artwork anchors](../src/worlds/qingming-riverside/handscroll-mapping.js) to separate the walkable location from the object being viewed. The comparison draws on the [western builder](../src/worlds/qingming-riverside/handscroll-west.js), [bridge stalls](../src/worlds/qingming-riverside/architecture-prototype.js), [city builder](../src/worlds/qingming-riverside/handscroll-city.js) and [eastern builder](../src/worlds/qingming-riverside/handscroll-east.js), checked against the [production architecture catalogue](../src/worlds/qingming-riverside/architecture-catalog.js) and [landmark policy](../src/worlds/qingming-riverside/landmark-registry.js). A registered production replacement takes precedence over its builder's fallback. For example, `city-inn-proxy` retains an old identifier after receiving a detailed model.

The [population roster](../src/worlds/qingming-riverside/population-prototype.js) supplies pedestrians, vendors and porters. Their presence says little about who is watching a stage, waiting to unload, boarding a pleasure craft or sitting down to eat. Those are separate assessments. None of the proposed groups, paths or buildings in this survey changes the world.
