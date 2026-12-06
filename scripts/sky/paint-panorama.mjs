import { features, FRAME } from '../../src/sky/directions.js';

const stellarBrushes = [
  [0.040, 1.05], [0.019, 0.84], [0.024, 0.66], [0.025, 0.72], [0.042, 0.93],
  [0.028, 0.85], [0.031, 0.87], [0.034, 1.00], [0.035, 0.84], [0.024, 0.66],
];

// Original art direction for the Phase 1 sky study. Coordinates use the 5:4
// camera canvas, with the upper left as the origin. The marks are generated
// locally from these editable contours and palettes. No image input is used.
export const artDirection = {
  pitch: FRAME.pitch,
  verticalFov: FRAME.fov,
  aspect: FRAME.width / FRAME.height,
  seed: 842097,
  currents: [
    {
      color: [[28, 61, 110], [40, 78, 126], [57, 94, 140], [79, 112, 151], [105, 136, 163], [142, 168, 178]],
      width: 0.094,
      strokes: 1620,
      paths: [
        [-0.50, 0.25, -0.21, 0.13, -0.07, 0.17, 0.055, 0.30],
        [0.055, 0.30, 0.19, 0.44, 0.25, 0.38, 0.356, 0.267],
        [0.356, 0.267, 0.466, 0.151, 0.647, 0.181, 0.665, 0.318],
        [0.665, 0.318, 0.684, 0.44, 0.57, 0.481, 0.479, 0.425],
        [0.479, 0.425, 0.386, 0.370, 0.406, 0.273, 0.472, 0.285],
        [0.472, 0.285, 0.526, 0.287, 0.548, 0.342, 0.49, 0.355],
        [0.490, 0.355, 0.460, 0.362, 0.456, 0.345, 0.465, 0.335],
      ],
    },
    {
      color: [[39, 71, 111], [59, 103, 145], [71, 119, 151], [101, 144, 169], [142, 170, 177], [175, 191, 185]],
      width: 0.052,
      strokes: 1130,
      paths: [
        [-0.55, 0.68, -0.32, 0.61, -0.20, 0.70, -0.005, 0.719],
        [-0.005, 0.719, 0.176, 0.746, 0.267, 0.640, 0.414, 0.607],
        [0.414, 0.607, 0.525, 0.585, 0.537, 0.553, 0.602, 0.504],
        [0.602, 0.504, 0.663, 0.430, 0.753, 0.424, 0.768, 0.492],
        [0.768, 0.492, 0.780, 0.546, 0.716, 0.560, 0.689, 0.521],
        [0.689, 0.521, 0.669, 0.489, 0.70, 0.47, 0.722, 0.493],
      ],
    },
    {
      color: [[38, 76, 117], [54, 102, 133], [82, 130, 154], [113, 153, 166], [165, 185, 178], [189, 199, 185]],
      width: 0.059,
      strokes: 1420,
      paths: [
        [-0.55, 0.81, -0.39, 0.74, -0.21, 0.76, -0.02, 0.772],
        [-0.02, 0.772, 0.185, 0.789, 0.326, 0.716, 0.452, 0.692],
        [0.452, 0.692, 0.625, 0.64, 0.77, 0.72, 0.867, 0.598],
        [0.867, 0.598, 0.975, 0.454, 1.09, 0.473, 1.249, 0.386],
        [1.249, 0.386, 1.40, 0.306, 1.45, 0.278, 1.59, 0.300],
      ],
    },
    {
      color: [[23, 53, 111], [30, 66, 124], [39, 75, 128], [50, 89, 137], [63, 101, 142]],
      width: 0.071,
      strokes: 1020,
      paths: [
        [-0.54, 0.065, -0.36, 0.023, -0.12, -0.15, 0.042, -0.034],
        [0.042, -0.034, 0.219, 0.112, 0.340, 0.105, 0.483, 0.056],
        [0.483, 0.056, 0.605, 0.004, 0.727, 0.153, 0.799, 0.105],
        [0.799, 0.105, 0.898, 0.034, 1.013, -0.035, 1.243, 0.039],
        [1.243, 0.039, 1.395, 0.083, 1.53, 0.116, 1.71, 0.030],
      ],
    },
    {
      color: [[20, 45, 96], [35, 66, 116], [44, 78, 124], [67, 105, 143]],
      width: 0.055,
      strokes: 570,
      paths: [
        [0.48, 0.19, 0.64, 0.15, 0.704, 0.305, 0.807, 0.317],
        [0.807, 0.317, 0.902, 0.331, 0.927, 0.260, 1.00, 0.209],
        [1.00, 0.209, 1.13, 0.135, 1.241, 0.25, 1.44, 0.182],
      ],
    },
  ],
  stars: [
    ...features.stars.map((coordinates, index) => [...coordinates, ...stellarBrushes[index]]),
    [...features.venus, 0.058, 1.12],
    [-0.204, 0.338, 0.024, 0.70], [1.269, 0.283, 0.031, 0.75],
    [1.476, 0.092, 0.021, 0.60], [-0.436, 0.152, 0.017, 0.61],
  ],
  moon: [...features.moon, 0.062],
};

// Evaluated on a local browser's 2D canvas by generate-sky.mjs. Keep this
// function self-contained so the bake can run without serving any code.
export function paintPanorama({ width, paint, preview }) {
  const height = width / 2;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d', { alpha: false });
  const tau = 2 * Math.PI;
  const tiltSine = Math.sin(paint.pitch);
  const tiltCosine = Math.cos(paint.pitch);
  const tangent = Math.tan(paint.verticalFov * Math.PI / 360);
  const pixelScale = width / 4096;
  let seed = paint.seed;

  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  const mix = (a, b, fraction) => a + (b - a) * fraction;
  const clamp = (value, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const cssColor = (color) => `rgb(${color.map(Math.round).join(' ')})`;
  const choose = (palette) => palette[Math.floor(random() * palette.length)];

  function panPoint(x, y, z) {
    const longitude = Math.atan2(x, -z);
    const latitude = Math.atan2(y, Math.hypot(x, z));
    return [(0.5 + longitude / tau) * width, (0.5 - latitude / Math.PI) * height];
  }

  function framePoint(x, y) {
    const vertical = (1 - 2 * y) * tangent;
    return panPoint(
      (2 * x - 1) * tangent * paint.aspect,
      tiltSine + vertical * tiltCosine,
      -tiltCosine + vertical * tiltSine,
    );
  }

  function colorGround() {
    const base = context.createImageData(width, height);
    const azimuths = Array.from({ length: width }, (_, x) => tau * ((x + 0.5) / width - 0.5));
    for (let row = 0; row < height; row++) {
      const latitude = Math.PI * (0.5 - (row + 0.5) / height);
      const elevation = Math.sin(latitude);
      const azimuthWeight = Math.cos(latitude) ** 2;
      const dusk = Math.exp(-((elevation - 0.04) ** 2) / 0.080);
      const upperCobalt = Math.exp(-((elevation - 0.44) ** 2) / 0.155);
      for (let column = 0; column < width; column++) {
        const azimuth = azimuths[column];
        const frontal = Math.max(0, Math.cos(azimuth)) ** 4;
        const drift = Math.sin(4 * latitude + 2 * Math.sin(azimuth) + Math.cos(3 * azimuth));
        const low = azimuthWeight * (
          Math.sin(9 * latitude + Math.sin(2 * azimuth) * 1.8) * 0.55
          + Math.sin(6 * azimuth + 12 * latitude + 0.8 * drift) * 0.28
        );
        const loom = azimuthWeight * (
          Math.sin(67 * azimuth + 92 * latitude + 5 * drift) * 0.36
          + Math.sin(119 * azimuth - 75 * latitude + 3 * drift) * 0.27
        );
        const grain = (random() - 0.5) * 3.5 + loom;
        const index = (row * width + column) * 4;
        base.data[index] = 8 + 9 * dusk + 7 * upperCobalt + (3 * frontal + 5 * low) * azimuthWeight + grain;
        base.data[index + 1] = 17 + 19 * dusk + 17 * upperCobalt + (7 * frontal + 10 * low) * azimuthWeight + grain;
        base.data[index + 2] = 44 + 24 * dusk + 24 * upperCobalt + (16 * frontal + 15 * low) * azimuthWeight + grain;
        base.data[index + 3] = 255;
      }
    }
    context.putImageData(base, 0, 0);
  }

  // The outer portions of a brush mark taper, with a broken core and one or
  // two off-center dry bristles. Unwrap each short path before painting it.
  function brush(points, widthPx, color, opacity, dry = false) {
    const unwrapped = [points[0]];
    for (let index = 1; index < points.length; index++) {
      const [x, y] = points[index];
      const lastX = unwrapped[index - 1][0];
      unwrapped.push([x + width * Math.round((lastX - x) / width), y]);
    }
    const left = [];
    const right = [];
    for (let index = 0; index < unwrapped.length; index++) {
      const [x, y] = unwrapped[index];
      const before = unwrapped[Math.max(0, index - 1)];
      const after = unwrapped[Math.min(index + 1, unwrapped.length - 1)];
      const dx = after[0] - before[0];
      const dy = after[1] - before[1];
      const length = Math.hypot(dx, dy) || 1;
      const fraction = index / (unwrapped.length - 1);
      const taper = 0.18 + 0.82 * Math.sin(Math.PI * Math.pow(fraction, 0.69)) ** 0.64;
      const distance = widthPx * taper * (0.86 + random() * 0.29) / 2;
      const nx = (-dy / length) * distance;
      const ny = (dx / length) * distance;
      left.push([x + nx, y + ny]);
      right.push([x - nx, y - ny]);
    }

    const outline = [...left, ...right.reverse()];
    const extent = unwrapped.reduce(([min, max], [x]) => [Math.min(min, x), Math.max(max, x)], [Infinity, -Infinity]);
    const offsets = [0];
    if (extent[0] - widthPx < 0) offsets.push(width);
    if (extent[1] + widthPx >= width) offsets.push(-width);
    for (const offset of offsets) {
      context.fillStyle = cssColor(color);
      context.globalAlpha = opacity;
      polygon(outline, offset);
      if (dry) {
        const pigment = color.map((channel, index) => clamp(channel + (index === 0 ? 18 : 13), 0, 255));
        context.strokeStyle = cssColor(pigment);
        context.globalAlpha = opacity * 0.37;
        context.lineWidth = Math.max(0.45 * pixelScale, widthPx * 0.14);
        context.beginPath();
        for (let index = 1; index < left.length - 1; index++) {
          const [x, y] = left[index];
          const center = unwrapped[index];
          const edge = 0.65 + 0.27 * random();
          const method = index === 1 ? 'moveTo' : 'lineTo';
          context[method](mix(center[0], x, edge) + offset, mix(center[1], y, edge));
        }
        context.stroke();
      }
    }
  }

  function polygon(points, offset = 0) {
    context.beginPath();
    context.moveTo(points[0][0] + offset, points[0][1]);
    for (let index = 1; index < points.length; index++) {
      context.lineTo(points[index][0] + offset, points[index][1]);
    }
    context.closePath();
    context.fill();
  }

  function sphericalStroke(azimuth, latitude, flow, length, curve) {
    const cosLat = Math.cos(latitude);
    const sinLat = Math.sin(latitude);
    const sinAz = Math.sin(azimuth);
    const cosAz = Math.cos(azimuth);
    const points = [];
    for (let index = 0; index <= 7; index++) {
      const along = index / 7 - 0.5;
      const side = curve * along * along;
      const east = length * (along * Math.cos(flow) - side * Math.sin(flow));
      const up = length * (along * Math.sin(flow) + side * Math.cos(flow));
      points.push(panPoint(
        sinAz * cosLat + east * cosAz - up * sinAz * sinLat,
        sinLat + up * cosLat,
        -cosAz * cosLat + east * sinAz + up * cosAz * sinLat,
      ));
    }
    return points;
  }

  function paintGlobe() {
    for (let index = 0; index < 39800; index++) {
      const azimuth = tau * (random() - 0.5);
      const latitude = Math.asin(mix(-0.94, 0.999, random()));
      const tilt = Math.min(1, (Math.PI / 2 - Math.abs(latitude)) * 5);
      const foreground = Math.max(0, Math.cos(azimuth)) ** 6;
      const flow = 0.39 * Math.sin(3 * azimuth + 1.7 * latitude) + 0.26 * Math.sin(4.9 * latitude - 5 * azimuth);
      const tone = (0.6 + 0.4 * Math.sin(8 * latitude + Math.cos(3 * azimuth))) * random();
      const color = random() < 0.28
        ? [7 + tone * 18, 18 + tone * 23, 49 + tone * 43]
        : [22 + tone * 33, 46 + tone * 44, 93 + tone * 45];
      const scale = 0.72 + 0.28 * Math.sqrt(tilt);
      const length = (0.009 + random() ** 1.6 * 0.043) * scale;
      const widthPx = (1.0 + random() * 4.9) * pixelScale;
      const opacity = (0.17 + 0.33 * random()) * tilt * (0.72 + 0.28 * foreground);
      brush(sphericalStroke(azimuth, latitude, flow + (random() - 0.5) * 0.5, length, random() - 0.35), widthPx, color, opacity, random() < 0.13);
    }
  }

  function sampleBezier(path, t) {
    const inverse = 1 - t;
    const a = inverse ** 3;
    const b = 3 * inverse ** 2 * t;
    const c = 3 * inverse * t * t;
    const d = t ** 3;
    return [a * path[0] + b * path[2] + c * path[4] + d * path[6], a * path[1] + b * path[3] + c * path[5] + d * path[7]];
  }

  function sampleCurrent(paths) {
    const guide = paths.flatMap((path, index) => Array.from({ length: 101 - Number(index > 0) }, (_, step) => sampleBezier(path, (step + Number(index > 0)) / 100)));
    const lengths = [0];
    for (let index = 1; index < guide.length; index++) {
      const [x, y] = guide[index];
      const previous = guide[index - 1];
      lengths.push(lengths[index - 1] + Math.hypot(x - previous[0], y - previous[1]));
    }
    return { guide, lengths, total: lengths.at(-1) };
  }

  function pointOnCurrent(current, distance, offset) {
    const { guide, lengths, total } = current;
    const target = clamp(distance, 0, total - 0.000001);
    let low = 0;
    let high = lengths.length - 1;
    while (high - low > 1) {
      const middle = Math.floor((low + high) / 2);
      if (lengths[middle] <= target) low = middle;
      else high = middle;
    }
    const fraction = (target - lengths[low]) / (lengths[high] - lengths[low]);
    const [x, y] = guide[low];
    const [endX, endY] = guide[high];
    const dx = endX - x;
    const dy = endY - y;
    const tangentLength = lengths[high] - lengths[low];
    return framePoint(x + dx * fraction - dy * offset / tangentLength, y + dy * fraction + dx * offset / tangentLength);
  }

  function paintCurrents() {
    // Broad, softly laid color first, then strokes with varied grain and ends.
    for (const study of paint.currents) {
      const current = sampleCurrent(study.paths);
      for (let index = 0; index < 400; index++) {
        const from = random() * current.total;
        const length = mix(0.035, 0.14, random());
        const offset = (random() - 0.5) * study.width * 1.7;
        const marks = Array.from({ length: 13 }, (_, step) => pointOnCurrent(current, from + length * step / 12, offset));
        brush(marks, mix(4.0, 16.0, random()) * pixelScale, choose(study.color.slice(0, -1)), 0.07 + 0.1 * random());
      }
    }
    for (const study of paint.currents) {
      const current = sampleCurrent(study.paths);
      for (let index = 0; index < study.strokes; index++) {
        const from = random() * current.total;
        const length = 0.013 + 0.102 * random() ** 1.7;
        const offset = (random() + random() - 1) * study.width;
        const bias = 0.76 + 0.32 * Math.sin(8 * from) ** 2;
        const phase = random() * tau;
        const marks = Array.from({ length: 9 }, (_, step) => {
          const walk = length * step / 8;
          const bend = 0.005 * Math.sin(phase + step * 0.34) + (step / 8 - 0.5) * (0.005 * Math.cos(phase));
          return pointOnCurrent(current, from + walk, offset * bias + bend);
        });
        const lightness = Math.floor((random() ** 1.25) * study.color.length);
        const color = study.color[lightness].map((channel) => clamp(channel + (random() - 0.5) * 14, 0, 255));
        const opacity = (0.24 + 0.55 * random()) * (1 - 0.29 * Math.abs(offset / study.width));
        brush(marks, (1.0 + 5.8 * random() ** 1.65) * pixelScale, color, opacity, random() < 0.40);
      }
    }
  }

  function polarPoint(cx, cy, radius, angle, ecc, ripple) {
    const r = radius * (1 + ripple * Math.sin(angle * 3.0 + 0.9) + 0.026 * Math.sin(angle * 5 - 0.8));
    return framePoint(cx + r * Math.cos(angle), cy + r * paint.aspect * ecc * Math.sin(angle));
  }

  function halo(cx, cy, extent, power) {
    const center = framePoint(cx, cy);
    const radius = Math.hypot(...framePoint(cx + extent, cy).map((point, i) => point - center[i]));
    const spread = context.createRadialGradient(...center, 0, ...center, radius * 1.45);
    spread.addColorStop(0, `rgba(255,223,132,${0.60 * power})`);
    spread.addColorStop(0.24, `rgba(222,201,118,${0.40 * power})`);
    spread.addColorStop(0.54, `rgba(118,151,140,${0.36 * power})`);
    spread.addColorStop(0.78, `rgba(82,136,148,${0.25 * power})`);
    spread.addColorStop(1, 'rgba(67,106,132,0)');
    context.globalAlpha = 1;
    context.fillStyle = spread;
    context.fillRect(center[0] - radius * 1.45, center[1] - radius * 1.45, radius * 2.9, radius * 2.9);
  }

  const haloPalette = [
    [[49, 96, 134], [58, 110, 152], [79, 132, 158], [106, 150, 163]],
    [[83, 125, 148], [108, 151, 158], [155, 170, 146], [151, 166, 153]],
    [[96, 137, 149], [144, 159, 138], [153, 173, 155], [182, 187, 144]],
    [[157, 169, 137], [182, 188, 144], [190, 189, 127], [199, 199, 157]],
    [[178, 166, 104], [219, 197, 126], [214, 192, 122], [235, 216, 154]],
    [[206, 173, 92], [237, 203, 116], [236, 208, 136], [246, 227, 156]],
  ];

  function paintHaloBands(cx, cy, extent, power, moon = false) {
    halo(cx, cy, extent, power);
    for (let index = 0; index < haloPalette.length; index++) {
      const radius = extent * (1.12 - index * (moon ? 0.112 : 0.151));
      const count = Math.ceil(28 * (0.5 + extent * 17));
      for (let stroke = 0; stroke < count; stroke++) {
        const from = (stroke + random() * 1.8) * tau / count + index * 0.83;
        const length = 0.17 + 0.82 * random();
        const localRadius = radius + extent * 0.14 * (random() - 0.45);
        const ecc = 0.93 + 0.10 * Math.sin(index * 0.7 + power);
        const marks = Array.from({ length: 9 }, (_, i) => polarPoint(cx, cy, localRadius, from + length * i / 8, ecc, 0.07));
        const brushWidth = (0.83 + 3.7 * random() * Math.min(1.25, extent * 28)) * pixelScale;
        brush(marks, brushWidth, choose(haloPalette[index]), power * (0.20 + 0.42 * random()), true);
      }
    }
  }

  function paintStar(cx, cy, extent, power) {
    paintHaloBands(cx, cy, extent, power);
    const fill = [255, 221, 124];
    const color = [255, 239, 169];
    const outer = extent * (0.19 + 0.08 * power);
    context.globalAlpha = Math.min(1, 0.86 * power);
    context.fillStyle = cssColor(fill);
    polygon(Array.from({ length: 40 }, (_, index) => polarPoint(cx, cy, outer, index * tau / 40, 0.87, 0.12)));
    context.globalAlpha = Math.min(1, 0.95 * power);
    context.fillStyle = cssColor(color);
    polygon(Array.from({ length: 28 }, (_, index) => polarPoint(cx - extent * 0.021, cy - extent * 0.029, outer * 0.57, index * tau / 28, 0.90, 0.12)));
    for (let index = 0; index < 13; index++) {
      const from = random() * tau;
      const outside = outer * mix(0.4, 1.4, random());
      const marks = Array.from({ length: 7 }, (_, i) => polarPoint(cx, cy, outside, from + i * 0.12, 0.88, 0.12));
      brush(marks, mix(0.9, 2.6, random()) * pixelScale, index % 3 ? color : [205, 159, 81], 0.66 + 0.25 * random());
    }
  }

  function paintMoon(cx, cy, extent) {
    paintHaloBands(cx, cy, extent * 1.22, 1.03, true);
    // Editable crescent silhouette in frame coordinates, with tapered horns.
    const shape = [
      [0.34, -0.91, -0.11, -1.04, -0.69, -0.69, -0.84, -0.14],
      [-0.84, -0.14, -1.08, 0.56, -0.55, 0.96, 0.05, 0.98],
      [0.05, 0.98, 0.43, 0.98, 0.72, 0.70, 0.81, 0.40],
      [0.81, 0.40, 0.51, 0.57, 0.22, 0.47, 0.06, 0.25],
      [0.06, 0.25, -0.22, -0.11, -0.10, -0.65, 0.34, -0.91],
    ];
    const points = shape.flatMap((segment) => Array.from({ length: 24 }, (_, i) => {
      const [x, y] = sampleBezier(segment, i / 24);
      return framePoint(cx + x * extent * 0.75, cy + y * extent * paint.aspect * 0.75);
    }));
    context.save();
    context.globalAlpha = 1;
    context.fillStyle = '#d68a38';
    polygon(points);
    context.clip();
    const palette = [[192, 113, 48], [216, 138, 50], [228, 165, 62], [246, 197, 85], [249, 215, 111], [255, 229, 136]];
    for (let index = 0; index < 330; index++) {
      const start = 0.09 + 4.2 * random();
      const span = 0.18 + 0.59 * random();
      const radius = extent * (0.25 + 0.51 * random());
      const marks = Array.from({ length: 9 }, (_, i) => polarPoint(cx + extent * 0.028, cy, radius, start + i * span / 8, 0.96, 0.05));
      brush(marks, (1.1 + 4.15 * random()) * pixelScale, choose(palette), 0.39 + 0.6 * random(), true);
    }
    context.restore();
  }

  function paintPeripheralLights() {
    const lights = [
      [-2.90, 0.72, 0.026], [-2.63, 0.31, 0.022], [-2.21, 0.54, 0.025],
      [-1.89, 0.19, 0.024], [-1.57, 0.55, 0.029], [-1.35, 0.83, 0.018],
      [-1.24, 0.23, 0.023], [-0.95, 0.97, 0.027], [0.22, 0.86, 0.020],
      [0.67, 1.17, 0.016], [1.49, 0.29, 0.031], [1.69, 0.64, 0.022],
      [2.02, 0.93, 0.020], [2.25, 0.49, 0.026], [2.70, 0.80, 0.018],
      [2.98, 0.33, 0.024], [-2.18, 1.31, 0.018], [-0.42, 1.23, 0.018],
    ];
    for (const [azimuth, latitude, radius] of lights) {
      const [x, y] = panPoint(Math.sin(azimuth) * Math.cos(latitude), Math.sin(latitude), -Math.cos(azimuth) * Math.cos(latitude));
      const size = width * radius / tau / Math.max(0.33, Math.cos(latitude));
      const directions = Array.from({ length: 40 }, (_, i) => i * tau / 40);
      for (let layer = 0; layer < 3; layer++) {
        for (let stroke = 0; stroke < 21; stroke++) {
          const start = random() * tau;
          const arc = 0.4 + random() * 1.3;
          const ring = (1 - 0.27 * layer) * (0.83 + 0.23 * random());
          const palette = [[62, 107, 147], [104, 141, 153], [167, 166, 137]];
          const points = Array.from({ length: 9 }, (_, i) => {
            const angle = start + i * arc / 8;
            return [x + size * ring * Math.cos(angle), y + size * ring * Math.sin(angle) * Math.cos(latitude)];
          });
          brush(points, (0.85 + 1.35 * random()) * pixelScale, palette[layer], 0.27 + 0.28 * random());
        }
      }
      context.globalAlpha = 0.76;
      context.fillStyle = '#e8cd87';
      polygon(directions.map((angle) => [x + size * 0.28 * Math.cos(angle), y + size * 0.28 * Math.sin(angle) * Math.cos(latitude)]));
    }
  }

  function renderPreview() {
    const frame = document.createElement('canvas');
    frame.width = 1000;
    frame.height = 800;
    const output = frame.getContext('2d');
    const pixels = context.getImageData(0, 0, width, height).data;
    const screenshot = output.createImageData(frame.width, frame.height);
    for (let row = 0; row < frame.height; row++) {
      for (let column = 0; column < frame.width; column++) {
        const [panX, panY] = framePoint((column + 0.5) / frame.width, (row + 0.5) / frame.height);
        const left = Math.floor(panX - 0.5);
        const top = Math.floor(panY - 0.5);
        const tx = panX - 0.5 - left;
        const ty = panY - 0.5 - top;
        const screenIndex = 4 * (row * frame.width + column);
        const corner = 4 * (top * width + left);
        for (let channel = 0; channel < 3; channel++) {
          const above = mix(pixels[corner + channel], pixels[corner + 4 + channel], tx);
          const below = mix(pixels[corner + width * 4 + channel], pixels[corner + width * 4 + 4 + channel], tx);
          screenshot.data[screenIndex + channel] = mix(above, below, ty);
        }
        screenshot.data[screenIndex + 3] = 255;
      }
    }
    output.putImageData(screenshot, 0, 0);
    return frame.toDataURL('image/webp', 0.94).split(',')[1];
  }

  colorGround();
  paintGlobe();
  paintCurrents();
  paintPeripheralLights();
  for (const star of paint.stars) paintStar(...star);
  paintMoon(...paint.moon);
  if (!preview) return { panorama: canvas.toDataURL('image/webp', 0.96).split(',')[1] };
  return { panorama: canvas.toDataURL('image/webp', 0.96).split(',')[1], preview: renderPreview() };
}
