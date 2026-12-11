# Painting Selection

One static `index.html` serves both paintings at the site root and under a nested directory. The bootstrap resolves the painting before it imports and mounts the selected world. Each registry entry supplies an ID, artwork metadata, supported backends, and a literal module loader. Qingming Riverside is marked as a development placeholder and requests WebGL 2. Starry Night still owns its experimental renderer paths. [Registry](../src/painting-registry.js) · [Bootstrap](../src/main.js)

## Entry URLs

| URL or input | Selection |
| --- | --- |
| `/index.html` or `/course/digital-electronics/into-the-paintings/` | Starry Night |
| `/index.html?painting=starry-night` or `/course/digital-electronics/into-the-paintings/?painting=starry-night` | Starry Night |
| `/index.html?painting=qingming-riverside` or `/course/digital-electronics/into-the-paintings/?painting=qingming-riverside` | Qingming Riverside development placeholder |
| Empty, unknown, repeated, malformed, or path-like `painting` | Starry Night fallback |

The resolver accepts one exact ID from the registry. Switch destinations keep the current origin and entry pathname, replacing the query with the selected `painting` and dropping any fragment. This covers both an explicit index file and a directory entry ending in `/`. Direct Starry Night URLs keep the supported `frame`, `quality`, `motion`, `environment-motion` and `backend` parameters. Internal sky, lighting, view and sky-art controls remain behind `review=1`. The Starry Night renderer link explicitly includes `painting=starry-night` when it changes backend. [Entry markup](../index.html) · [Starry Night initializer](../src/starry-night.js)

## Control and focus

**Painting Selection** sits before **Original Painting View**, **Digital Electronics**, and **Settings**. The upper row retains the museum link, fullscreen and Clean View. The native dialog shows the current painting in text and by `aria-current`. Opening it moves focus to that option. Tab or Shift+Tab moves between its controls, and Esc or **Close** dismisses it and returns focus to the toolbar. The dialog takes focus from the world and closes the open learning or settings panel. The nearby question prompt sits farther right when the learning panel is open to clear the wider toolbar. [Entry markup](../index.html) · [Dialog wiring](../src/main.js) · [Prompt layout](../src/style.css)

| Painting | Artwork information |
| --- | --- |
| Starry Night | *The Starry Night*, Vincent van Gogh, 1889. [MoMA](https://www.moma.org/collection/works/79802) |
| Qingming Riverside | *Along the River During the Qingming Festival — Qing Court Version*, 清明上河圖（清院本）, 1736, by Chen Mei, Sun Hu, Jin Kun, Dai Hong, and Cheng Zhidao. The heading and selection identify the development placeholder. [National Palace Museum, Taipei](https://digitalarchive.npm.gov.tw/Collection/Detail/3782?dep=P) |

Selecting the current item leaves the document and its active attempt intact. A different selection starts one full document navigation via `location.assign`, with further selection attempts gated until navigation. Returning to a painting through the dialog or browser history creates a fresh attempt. **Original Painting View** restores the current world's camera within the same document and preserves the attempt. [Learning session isolation](phase-9-learning-session-isolation.md) · [Instructor checklist](phase-9-instructor-review.md)
