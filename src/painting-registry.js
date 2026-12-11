export const paintings = Object.freeze({
  'starry-night': Object.freeze({
    id: 'starry-night',
    title: 'The Starry Night',
    artist: 'Vincent van Gogh',
    year: 1889,
    museum: 'MoMA',
    museumUrl: 'https://www.moma.org/collection/works/79802',
    backends: ['webgl2', 'webgpu', 'tsl-webgl'],
    load: () => import('./starry-night.js'),
  }),
  'qingming-riverside': Object.freeze({
    id: 'qingming-riverside',
    title: 'Along the River During the Qingming Festival — Qing Court Version',
    titleZh: '清明上河圖（清院本）',
    artist: 'Chen Mei, Sun Hu, Jin Kun, Dai Hong, and Cheng Zhidao',
    year: 1736,
    museum: 'National Palace Museum, Taipei',
    museumUrl: 'https://digitalarchive.npm.gov.tw/Collection/Detail/3782?dep=P',
    backends: ['webgl2'],
    developmentLabel: 'Development visual prototype',
    load: () => import('./worlds/qingming-riverside/visual-prototype.js'),
  }),
});

export function resolvePainting(params) {
  const ids = params.getAll('painting');
  return ids.length === 1 && Object.hasOwn(paintings, ids[0])
    ? paintings[ids[0]] : paintings['starry-night'];
}

export function paintingUrl(currentUrl, id) {
  if (!Object.hasOwn(paintings, id)) throw new RangeError('Unknown painting.');
  const url = new URL(currentUrl);
  url.search = '';
  url.hash = '';
  url.searchParams.set('painting', id);
  return url;
}
