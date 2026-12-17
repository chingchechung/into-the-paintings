"""Link the private 4G atlas and the 5A local studies. No browser or network."""
from html import escape
from pathlib import Path
import re

base = Path('.review-output/phase-12c4g')
out = Path('.review-output/phase-12c5a/gallery')
atlas = (base/'atlas/index.html').read_text('utf8')
articles = re.findall(r'<article .*?</article>', atlas, re.S)
matrix = Path('docs/phase-12c5a-matrix.md').read_text('utf8')
rows = [s.strip('|').strip().split(' | ') for s in matrix.splitlines() if re.match(r'^\| \d\d ', s)]

# Each entry pairs a primary view with the next sightlines along the walk.
views = [
    'r1/01 牧牛與田舍 r1/forward 田間路 r1/bank 岸邊木車',
    'r1/02 小橋旁看紙鳶 atlas/world/02 小木橋橋面 r1/reverse 田路回望',
    'r1/03 紅轎與鼓笛 r1/yard 籬內生活',
    'r1/04 戲臺正面 r1/approach 入場 r1/aisle 席間 r1/side 側面 r1/departure 離場',
    'candidate/05 船頭與木架 candidate/entry 從鄉野進港 candidate/transfer 接貨 candidate/store 儲貨',
    'candidate/raft 筏上人家 candidate/tow 牽纜 candidate/crossbank 隔岸',
    'candidate/berth 雙桅泊地 candidate/workshop 作坊 candidate/shop 屋簷下 candidate/market 向橋市',
    'candidate5/C2 C2·Refined原畫視角 dense/arrive 近岸 dense/crown 橋頂市集 dense/boats 船群 dense/leave 橋尾',
    'candidate5/riders 校場騎兵 city/approach 入場 city/ranks 列隊 city/field 場心',
    'city/crossing 城外橋路 city/chair 轎隊 city/wall 城牆',
    'city/tower 城樓 city/gate 券洞 city/inside 門內 city/lane 商街',
    'city/entry 府門 city/fore 前庭 city/court 庭院 city/hall 廳堂',
    'city/domewide 異式屋面 city/cart 牛車 city/shops 布棚 city/inn 客棧',
    'city/meal 飯桌 city/gallery 園廊 city/pond 園池 city/exit 街尾',
    'after/approach 橋頭 after/fromcity 自城區來 after/camels 駱駝 after/scrolls 掛畫 after/crest 大木橋橋頂',
    'after/moon 圓窗屋 after/boat 船篷 after/steps 石階',
    'after/landing 裝卸碼頭 after/arch 矮橋 after/piles 貨堆 after/yard 作業院落',
    'candidate5/gateway 朱柱牌樓 candidate5/seam 工作岸交界 candidate5/wicket 木柵小門 candidate5/reverse 回望',
    'candidate5/stags 鹿苑 candidate5/fawn 林下 candidate5/twins 雙亭 candidate5/island 池中亭',
    'candidate5/court 宮苑前庭 candidate5/entry 入口 candidate5/screen 屏門 candidate5/gallery 柱廊',
    'candidate5/wide 池後全景 candidate5/ship 高桅船 candidate5/colonnade 臨水長廊 candidate5/palace 主殿',
    'candidate5/tier 高臺樓閣 candidate5/pines 松石 candidate5/end 終點 candidate5/vista 亭中回望',
]
regions = {'01': 'R1　鄉野', '05': 'R2a　河港', '08': 'R2b　虹橋',
           '09': 'R3　城區', '15': 'R4　水岸', '18': 'R5　園林'}
credits = {'r1': '4B', 'candidate': '4C', 'dense': '4D · B', 'city': '4E · 騎兵改版前',
           'after': '4F', 'candidate5': '4G', 'atlas': '4A 圖錄 · 重建前，僅看橋身'}
movies = {'09': '../../phase-12c4e/cavalry/film/r3-cavalry.mp4', '19': '../../phase-12c4g/r5-deer.mp4'}
assert len(views) == len(rows) == len(articles) == 22
prefix = '../../phase-12c4g/'


def figure(link, label):
    return (f'<figure><a href="{link}"><img loading="lazy" alt="{escape(label)}" src="{link}"></a>'
            f'<figcaption>{escape(label)}</figcaption></figure>')


def plate(n, row, shots, article):
    tile, name, count, group, sight, rank, note = map(escape, row)
    assert tile == f'{n:02}' and f'id="t{tile}"' in article
    crop = re.search(r'<img src="\.\./([^"]+)" alt="[^"]*局部[^"]*"', article)
    assert crop, tile
    labels = shots.split()
    assert len(labels) % 2 == 0
    frames = [figure(prefix+path+'.jpg', f'{label}　／　{credits[path.split("/")[0]]}')
              for path, label in zip(labels[::2], labels[1::2])]
    film = f'<a href="{movies[tile]}">歷史動態影片 ↗</a>' if tile in movies else ''
    study = ''
    if rank == 'P1':
        study = f"""<div class="compare"><b>局部幾何比較</b>　相同比例斜俯視，省略正式光影與部分場景圖層
          <div class="pair">{figure(tile+'-before.png', 'PR #26　／　原配置')}
          {figure(tile+'-after.png', '12C.5A　／　修改後，實機待驗')}</div></div>"""
    chapter = f'<h2>{regions[tile]}</h2>' if tile in regions else ''
    return f"""<article id="p{tile}">{chapter}
      <header><span>{tile}</span><h3>{name}</h3><a href="#index">回目錄 ↑</a></header>
      <p>{sight}。{group}。</p>
      <div class="pair">{figure(prefix+crop[1], '清院本局部　／　畫中約 '+count+' 人，含相鄰重疊')}{frames[0]}</div>
      <div class="strip">{''.join(frames[1:])}</div>
      <p class="note"><b>{rank}</b>　{note}</p>{study}
      <footer><a href="{prefix}atlas/index.html#t{tile}">回原圖錄看全段與歷次對照 ↗</a>{film}</footer>
    </article>"""


nav = ''.join(f'<a href="#p{k}">{label}</a>' for k, label in regions.items())
index = ''.join(f'<a href="#p{row[0]}"><b>{row[0]}</b> {row[1]}</a>' for row in rows)
content = ''.join(plate(i, *args) for i, args in enumerate(zip(rows, views, articles), 1))
page = """<!doctype html>
<html lang="zh-Hant"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>清院本 · 從田埂到宮苑 | Full World Visual Review Gallery</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#f6f2e7;color:#203e39;font:17px/1.8 system-ui,sans-serif}
main,.bound{width:min(1280px,92%);margin:auto}a{color:inherit;text-decoration-thickness:1px;text-underline-offset:.28em}
a:hover,b,header span{color:#99432e}a:focus-visible{outline:3px solid #d7823f}
.hero{background:#163e3a;color:#f8f0d9;padding:3.5em 0 2em;border-top:6px solid #a24c32}
small{letter-spacing:.12em;color:#dcc79a}h1,h2,h3,header span{font-family:Georgia,"Noto Serif TC","PMingLiU",serif}
h1{font-size:clamp(32px,5vw,68px);line-height:1.35;margin:.28em 0;letter-spacing:.05em}
.hero p{max-width:51em;color:#d5e0d7}nav{position:sticky;top:0;background:#f6f2e7;z-index:1;border-bottom:1px solid #b9b59e}
nav .bound,header,footer{display:flex;align-items:center;gap:1.3em}nav .bound{padding:.72em 0;overflow:auto;white-space:nowrap}
nav a,.list a{text-decoration:none}.list{display:grid;grid-template-columns:repeat(auto-fit,minmax(256px,1fr));gap:.4em 1em}
.list a{padding:.35em;border-bottom:1px solid #dbd4be}.list b{margin-right:.45em}
article,#index{scroll-margin-top:5em;padding:2em 0 3em;border-bottom:1px solid #b9b59e}
h2{font-size:1.12em;letter-spacing:.12em;text-align:left;margin:0 0 1.6em;color:#65755b}
h3,header span{font-size:clamp(24px,3vw,42px);line-height:1.3;margin:0}header a{margin-left:auto;font-size:.9em;white-space:nowrap}
figure{margin:0}img{display:block;width:100%;aspect-ratio:16/9;object-fit:contain;background:#e8e2d2}
figcaption{color:#566459;font-size:.87em;padding:.38em 0}.pair,.strip{display:grid;gap:1em;margin:.8em 0}
.pair{grid-template-columns:1fr 1fr}.strip{grid-template-columns:repeat(auto-fit,minmax(min(255px,100%),1fr))}
.strip figure{max-width:580px}.note{border-left:3px solid #ab603e;padding:.3em 1em}
.compare{background:#eae5d7;padding:1em;margin:1em 0}footer{font-size:.94em;flex-wrap:wrap}
@media(max-width:760px){.pair{grid-template-columns:1fr}.hero{padding:2em 0}body{font-size:16px}header{gap:.6em}}
</style><body>
<div class="hero"><div class="bound"><small>12C.5A　／　FULL WORLD VISUAL REVIEW GALLERY</small>
<h1>從田埂到宮苑</h1>
<p>清院本《清明上河圖》　·　六段路，二十二幅對照，840.344 公尺</p>
<p>先看原畫，再沿路讀玩家視線。4B–4G 是歷次存檔，C2 是固定構圖。圖 01、05、14 下方另附 5A 離線幾何示意，實機畫面待驗。點圖看原尺寸，使用返回鍵繼續。</p>
<small>限本機研究　／　請勿轉載或上傳</small></div></div>
""" + f"""<nav><div class="bound"><a href="#index">全卷</a>{nav}</div></nav><main>
<section id="index"><h2>圖區索引　／　優先看 <a href="#p01">01</a>、<a href="#p05">05</a>、<a href="#p14">14</a></h2>
<div class="list">{index}</div><p>畫中人數是分段粗估，人物身分與用途屬詮釋。P1 已局部調整，P2 保留簡化。</p></section>
{content}</main></body></html>"""
for link in re.findall('(?:src|href)="([^"]+)"', page):
    if link.startswith('#'):
        assert f'id="{link[1:]}"' in page
    else:
        assert (out/link.split('#')[0]).is_file(), link
(out/'index.html').write_text(page, encoding='utf8')
print(len(rows), 'plates,', page.count('<figure>'), 'figures,', len(movies), 'archived clips')
