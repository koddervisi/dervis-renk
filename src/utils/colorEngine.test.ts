import assert from 'node:assert/strict';
import {
  analyzeHistogramLevels,
  applyColorGradingToPixels,
  buildExportFilename,
  clampByte,
  extractDominantPalette,
  hexToRgb,
  NEUTRAL_SETTINGS,
  PRESET_SETTINGS,
  rgbToHex,
} from './colorEngine.ts';

// 1. Hex & clamp utilities
assert.equal(clampByte(-12), 0);
assert.equal(clampByte(300), 255);
assert.equal(clampByte(127.6), 128);
assert.equal(rgbToHex(245, 158, 11), '#F59E0B');
assert.deepEqual(hexToRgb('#F59E0B'), { r: 245, g: 158, b: 11 });
assert.equal(hexToRgb('invalid'), null);

// 2. Neutral grading leaves pixels unchanged
const sample4x4 = new Uint8ClampedArray(4 * 4 * 4);
for (let i = 0; i < 16; i++) {
  sample4x4[i * 4] = 80 + i * 5;
  sample4x4[i * 4 + 1] = 100 + i * 3;
  sample4x4[i * 4 + 2] = 120 + i * 2;
  sample4x4[i * 4 + 3] = 255;
}
const unchanged = applyColorGradingToPixels(sample4x4, 4, 4, NEUTRAL_SETTINGS);
assert.deepEqual(Array.from(unchanged), Array.from(sample4x4));

// 3. Auto Restore stretches dynamic range of a faded low-contrast image
const faded = new Uint8ClampedArray(10 * 10 * 4);
for (let i = 0; i < 100; i++) {
  const v = 70 + Math.floor((i / 99) * 100); // compressed [70..170]
  faded[i * 4] = v;
  faded[i * 4 + 1] = v;
  faded[i * 4 + 2] = v;
  faded[i * 4 + 3] = 255;
}
const levels = analyzeHistogramLevels(faded);
assert.ok(levels.lumLow >= 68 && levels.lumLow <= 75, `Unexpected lumLow: ${levels.lumLow}`);
assert.ok(levels.lumHigh >= 165 && levels.lumHigh <= 172, `Unexpected lumHigh: ${levels.lumHigh}`);

const restored = applyColorGradingToPixels(faded, 10, 10, PRESET_SETTINGS.auto, levels);
const minAfter = Math.min(...Array.from({ length: 100 }, (_, i) => restored[i * 4]));
const maxAfter = Math.max(...Array.from({ length: 100 }, (_, i) => restored[i * 4]));
assert.ok(minAfter < 25, `Expected dark shadows restored (<25), got ${minAfter}`);
assert.ok(maxAfter > 235, `Expected bright highlights restored (>235), got ${maxAfter}`);

// 4. Classic B&W produces pure grayscale pixels (R == G == B)
const colorful = new Uint8ClampedArray([220, 60, 40, 255, 30, 180, 210, 255, 240, 200, 50, 255]);
const bw = applyColorGradingToPixels(colorful, 3, 1, PRESET_SETTINGS.classicBw);
for (let i = 0; i < 3; i++) {
  assert.equal(bw[i * 4], bw[i * 4 + 1]);
  assert.equal(bw[i * 4 + 1], bw[i * 4 + 2]);
}

// 5. Sharpen increases local edge contrast
const edgeImg = new Uint8ClampedArray(5 * 5 * 4);
for (let y = 0; y < 5; y++) {
  for (let x = 0; x < 5; x++) {
    const idx = (y * 5 + x) * 4;
    const v = x < 2 ? 90 : 160;
    edgeImg[idx] = v;
    edgeImg[idx + 1] = v;
    edgeImg[idx + 2] = v;
    edgeImg[idx + 3] = 255;
  }
}
const sharpened = applyColorGradingToPixels(edgeImg, 5, 5, { ...NEUTRAL_SETTINGS, sharpen: 80 });
const leftOfEdge = sharpened[(2 * 5 + 1) * 4];
const rightOfEdge = sharpened[(2 * 5 + 2) * 4];
assert.ok(leftOfEdge < 90, `Expected darker edge side, got ${leftOfEdge}`);
assert.ok(rightOfEdge > 160, `Expected brighter edge side, got ${rightOfEdge}`);

// 6. Dominant 6-color palette extraction finds all 6 distinct bands
const paletteCanvas = new Uint8ClampedArray(60 * 10 * 4);
const bands: [number, number, number][] = [
  [235, 95, 35],
  [24, 145, 165],
  [250, 205, 80],
  [175, 40, 95],
  [35, 55, 95],
  [60, 155, 85],
];
for (let y = 0; y < 10; y++) {
  for (let x = 0; x < 60; x++) {
    const b = bands[Math.floor(x / 10)];
    const idx = (y * 60 + x) * 4;
    paletteCanvas[idx] = b[0];
    paletteCanvas[idx + 1] = b[1];
    paletteCanvas[idx + 2] = b[2];
    paletteCanvas[idx + 3] = 255;
  }
}
const swatches = extractDominantPalette(paletteCanvas, 60, 10, 6);
assert.equal(swatches.length, 6);
const sumRatio = swatches.reduce((acc, s) => acc + s.ratio, 0);
assert.ok(sumRatio > 0.95 && sumRatio <= 1.05, `Unexpected ratio sum: ${sumRatio}`);
for (const sw of swatches) {
  assert.match(sw.hex, /^#[0-9A-F]{6}$/);
}

// 7. Export filename sanitization
assert.equal(buildExportFilename('Aile Tatili 1998.HEIC', 'jpg'), 'dervis-renk-Aile-Tatili-1998.jpg');
assert.equal(buildExportFilename('sunset.png', 'png'), 'dervis-renk-sunset.png');

console.log('All colorEngine unit tests passed (7/7).');
