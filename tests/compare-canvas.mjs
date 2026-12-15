export async function pixelDifference(page, left, right) {
  if (left.equals(right)) return { identicalPng: true, changedPixels: 0, meanRgb: 0 };
  return page.evaluate(async (screenshots) => {
    const [a, b] = await Promise.all(screenshots.map(async (bytes) => {
      const blob = await (await fetch('data:image/png;base64,' + bytes)).blob();
      return createImageBitmap(blob);
    }));
    if (a.width !== b.width || a.height !== b.height) throw new Error('Frame sizes differ.');
    const ctx = new OffscreenCanvas(a.width, a.height).getContext('2d', { willReadFrequently: true });
    ctx.drawImage(a, 0, 0);
    const first = ctx.getImageData(0, 0, a.width, a.height).data;
    ctx.drawImage(b, 0, 0);
    const second = ctx.getImageData(0, 0, b.width, b.height).data;
    let difference = 0;
    let changedPixels = 0;
    for (let i = 0; i < first.length; i += 4) {
      const sum = Math.abs(first[i] - second[i]) + Math.abs(first[i + 1] - second[i + 1])
        + Math.abs(first[i + 2] - second[i + 2]);
      difference += sum;
      if (sum) changedPixels += 1;
    }
    return { identicalPng: false, changedPixels, meanRgb: difference / (a.width * a.height * 3) };
  }, [left.toString('base64'), right.toString('base64')]);
}
