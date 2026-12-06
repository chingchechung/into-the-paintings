import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';
import { artDirection, paintPanorama } from './sky/paint-panorama.mjs';

const width = 4096;
const preview = process.argv.includes('--preview');
const outputDirectory = new URL('../assets/sky/', import.meta.url);
const outputFile = new URL('night-panorama.webp', outputDirectory);

// Playwright Core uses the installed Chrome. An explicit local executable is
// useful on machines with portable or managed Chrome installations.
const executablePath = process.env.PAINTINGS_SKY_CHROME;
const browser = await chromium.launch({
  headless: true,
  ...(executablePath ? { executablePath } : { channel: 'chrome' }),
  args: ['--disable-accelerated-2d-canvas'],
});

try {
  const page = await browser.newPage();
  const result = await page.evaluate(paintPanorama, { width, paint: artDirection, preview });
  const bytes = Buffer.from(result.panorama, 'base64');
  if (bytes.toString('ascii', 0, 4) !== 'RIFF' || bytes.toString('ascii', 8, 12) !== 'WEBP') {
    throw new Error('Expected the Chromium 2D canvas to encode WebP.');
  }
  await mkdir(outputDirectory, { recursive: true });
  await writeFile(outputFile, bytes);
  console.log(`Wrote ${fileURLToPath(outputFile)} (${width} × ${width / 2}, ${bytes.length} bytes)`);
  console.log(`SHA-256 ${createHash('sha256').update(bytes).digest('hex')}`);
  console.log(`Canvas encoder Chrome ${browser.version()}`);
  if (result.preview) {
    const directory = await mkdtemp(join(tmpdir(), 'into-paintings-texture-'));
    const path = join(directory, 'canonical-texture-preview.webp');
    await writeFile(path, Buffer.from(result.preview, 'base64'));
    console.log(`Temporary 5:4 texture-only preview ${path}`);
  }
} finally {
  await browser.close();
}
