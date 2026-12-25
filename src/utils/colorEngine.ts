export type PresetId = 'auto' | 'warmPortrait' | 'cinematic' | 'classicBw' | 'custom';
export type ExportFormat = 'jpg' | 'png';

export interface GradingSettings {
  preset: PresetId;
  autoLevels: boolean;
  exposure: number; // -50 to +50
  contrast: number; // -50 to +50
  saturation: number; // -100 to +100
  warmth: number; // -50 to +50
  sharpen: number; // 0 to 100
  monochrome: boolean;
}

export interface PaletteSwatch {
  hex: string;
  r: number;
  g: number;
  b: number;
  ratio: number; // 0..1
}

export interface HistogramLevels {
  lumLow: number;
  lumHigh: number;
  rLow: number;
  rHigh: number;
  gLow: number;
  gHigh: number;
  bLow: number;
  bHigh: number;
}

export const NEUTRAL_SETTINGS: GradingSettings = {
  preset: 'custom',
  autoLevels: false,
  exposure: 0,
  contrast: 0,
  saturation: 0,
  warmth: 0,
  sharpen: 0,
  monochrome: false,
};

export const PRESET_SETTINGS: Record<Exclude<PresetId, 'custom'>, GradingSettings> = {
  auto: {
    preset: 'auto',
    autoLevels: true,
    exposure: 5,
    contrast: 16,
    saturation: 38,
    warmth: 10,
    sharpen: 40,
    monochrome: false,
  },
  warmPortrait: {
    preset: 'warmPortrait',
    autoLevels: true,
    exposure: 9,
    contrast: 12,
    saturation: 28,
    warmth: 26,
    sharpen: 24,
    monochrome: false,
  },
  cinematic: {
    preset: 'cinematic',
    autoLevels: true,
    exposure: -3,
    contrast: 30,
    saturation: 22,
    warmth: -8,
    sharpen: 58,
    monochrome: false,
  },
  classicBw: {
    preset: 'classicBw',
    autoLevels: true,
    exposure: 4,
    contrast: 34,
    saturation: -100,
    warmth: 0,
    sharpen: 48,
    monochrome: true,
  },
};

export function clampByte(v: number): number {
  if (v <= 0) return 0;
  if (v >= 255) return 255;
  return Math.round(v);
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => clampByte(n).toString(16).padStart(2, '0').toUpperCase();
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}

function percentileFromHist(hist: Uint32Array, total: number, pct: number): number {
  const target = total * pct;
  let acc = 0;
  for (let i = 0; i < 256; i++) {
    acc += hist[i];
    if (acc >= target) return i;
  }
  return 255;
}

export function analyzeHistogramLevels(rgba: Uint8ClampedArray): HistogramLevels {
  const histL = new Uint32Array(256);
  const histR = new Uint32Array(256);
  const histG = new Uint32Array(256);
  const histB = new Uint32Array(256);

  const pixelCount = rgba.length >> 2;
  const stride = Math.max(1, Math.floor(pixelCount / 60000));
  let sampled = 0;

  for (let p = 0; p < pixelCount; p += stride) {
    const idx = p << 2;
    if (rgba[idx + 3] < 16) continue;
    const r = rgba[idx];
    const g = rgba[idx + 1];
    const b = rgba[idx + 2];
    const lum = (77 * r + 150 * g + 29 * b) >> 8;
    histL[lum]++;
    histR[r]++;
    histG[g]++;
    histB[b]++;
    sampled++;
  }

  if (sampled === 0) {
    return { lumLow: 0, lumHigh: 255, rLow: 0, rHigh: 255, gLow: 0, gHigh: 255, bLow: 0, bHigh: 255 };
  }

  return {
    lumLow: percentileFromHist(histL, sampled, 0.015),
    lumHigh: percentileFromHist(histL, sampled, 0.985),
    rLow: percentileFromHist(histR, sampled, 0.015),
    rHigh: percentileFromHist(histR, sampled, 0.985),
    gLow: percentileFromHist(histG, sampled, 0.015),
    gHigh: percentileFromHist(histG, sampled, 0.985),
    bLow: percentileFromHist(histB, sampled, 0.015),
    bHigh: percentileFromHist(histB, sampled, 0.985),
  };
}

export function applyColorGradingToPixels(
  src: Uint8ClampedArray,
  width: number,
  height: number,
  settings: GradingSettings,
  precomputedLevels?: HistogramLevels,
): Uint8ClampedArray {
  const out = new Uint8ClampedArray(src.length);
  const levels = settings.autoLevels ? precomputedLevels ?? analyzeHistogramLevels(src) : null;

  // Blend 70% luminance stretch with 30% channel stretch to remove hazy cast without flattening sunset hues.
  const rLow = levels ? levels.lumLow * 0.7 + levels.rLow * 0.3 : 0;
  const rHigh = levels ? Math.max(rLow + 18, levels.lumHigh * 0.7 + levels.rHigh * 0.3) : 255;
  const gLow = levels ? levels.lumLow * 0.7 + levels.gLow * 0.3 : 0;
  const gHigh = levels ? Math.max(gLow + 18, levels.lumHigh * 0.7 + levels.gHigh * 0.3) : 255;
  const bLow = levels ? levels.lumLow * 0.7 + levels.bLow * 0.3 : 0;
  const bHigh = levels ? Math.max(bLow + 18, levels.lumHigh * 0.7 + levels.bHigh * 0.3) : 255;

  const rScale = levels ? 255 / (rHigh - rLow) : 1;
  const gScale = levels ? 255 / (gHigh - gLow) : 1;
  const bScale = levels ? 255 / (bHigh - bLow) : 1;

  const expOffset = settings.exposure * 1.45;
  const contrastFactor = (259 * (settings.contrast * 2.1 + 255)) / (255 * (259 - settings.contrast * 2.1));
  const satFactor = settings.monochrome ? 0 : Math.max(0, 1 + settings.saturation / 100);
  const warmR = settings.warmth * 0.85;
  const warmG = settings.warmth * 0.2;
  const warmB = -settings.warmth * 0.95;

  for (let i = 0; i < src.length; i += 4) {
    let r = src[i];
    let g = src[i + 1];
    let b = src[i + 2];

    if (levels) {
      r = (r - rLow) * rScale;
      g = (g - gLow) * gScale;
      b = (b - bLow) * bScale;
    }

    r += expOffset;
    g += expOffset;
    b += expOffset;

    if (settings.contrast !== 0) {
      r = (r - 128) * contrastFactor + 128;
      g = (g - 128) * contrastFactor + 128;
      b = (b - 128) * contrastFactor + 128;
    }

    if (settings.warmth !== 0 && !settings.monochrome) {
      r += warmR;
      g += warmG;
      b += warmB;
    }

    if (settings.monochrome) {
      // Red-weighted monochrome luminance for crisp portraits and skies.
      const l = 0.34 * r + 0.54 * g + 0.12 * b;
      r = l;
      g = l;
      b = l;
    } else if (satFactor !== 1) {
      const l = 0.299 * r + 0.587 * g + 0.114 * b;
      r = l + (r - l) * satFactor;
      g = l + (g - l) * satFactor;
      b = l + (b - l) * satFactor;
    }

    out[i] = clampByte(r);
    out[i + 1] = clampByte(g);
    out[i + 2] = clampByte(b);
    out[i + 3] = src[i + 3];
  }

  if (settings.sharpen > 0 && width >= 3 && height >= 3) {
    const amount = (settings.sharpen / 100) * 1.15;
    const base = new Uint8ClampedArray(out);
    const rowStride = width * 4;
    for (let y = 1; y < height - 1; y++) {
      const row = y * rowStride;
      for (let x = 1; x < width - 1; x++) {
        const idx = row + x * 4;
        for (let c = 0; c < 3; c++) {
          const center = base[idx + c];
          const avg =
            (base[idx - 4 + c] + base[idx + 4 + c] + base[idx - rowStride + c] + base[idx + rowStride + c]) * 0.25;
          out[idx + c] = clampByte(center + (center - avg) * amount);
        }
      }
    }
  }

  return out;
}

interface ColorBucket {
  r: number;
  g: number;
  b: number;
  weight: number;
}

export function extractDominantPalette(
  rgba: Uint8ClampedArray,
  width: number,
  height: number,
  count = 6,
): PaletteSwatch[] {
  const totalPixels = width * height;
  if (totalPixels === 0 || rgba.length < 4 || count <= 0) return [];

  const targetSamples = 4500;
  const stride = Math.max(1, Math.floor(totalPixels / targetSamples));
  const bucketMap = new Map<number, { rSum: number; gSum: number; bSum: number; weight: number }>();
  let totalWeight = 0;

  for (let p = 0; p < totalPixels; p += stride) {
    const idx = p << 2;
    if (rgba[idx + 3] < 128) continue;
    const r = rgba[idx];
    const g = rgba[idx + 1];
    const b = rgba[idx + 2];
    const key = ((r >> 3) << 10) | ((g >> 3) << 5) | (b >> 3);
    const existing = bucketMap.get(key);
    if (existing) {
      existing.rSum += r;
      existing.gSum += g;
      existing.bSum += b;
      existing.weight += 1;
    } else {
      bucketMap.set(key, { rSum: r, gSum: g, bSum: b, weight: 1 });
    }
    totalWeight++;
  }

  if (bucketMap.size === 0) return [];

  const buckets: ColorBucket[] = [];
  bucketMap.forEach((v) => {
    buckets.push({
      r: v.rSum / v.weight,
      g: v.gSum / v.weight,
      b: v.bSum / v.weight,
      weight: v.weight,
    });
  });

  // Sort deterministically by weight descending for stable seeding.
  buckets.sort((a, b) => b.weight - a.weight || a.r - b.r || a.g - b.g || a.b - b.b);

  const k = Math.min(count, buckets.length);
  const centroids: { r: number; g: number; b: number }[] = [
    { r: buckets[0].r, g: buckets[0].g, b: buckets[0].b },
  ];

  // Deterministic farthest-first weighted seeding (k-means++ style without RNG).
  while (centroids.length < k) {
    let bestIdx = 0;
    let bestScore = -1;
    for (let i = 0; i < buckets.length; i++) {
      const bk = buckets[i];
      let minDist = Infinity;
      for (let c = 0; c < centroids.length; c++) {
        const dr = bk.r - centroids[c].r;
        const dg = bk.g - centroids[c].g;
        const db = bk.b - centroids[c].b;
        const d = dr * dr + dg * dg + db * db;
        if (d < minDist) minDist = d;
      }
      const maxCh = Math.max(bk.r, bk.g, bk.b);
      const minCh = Math.min(bk.r, bk.g, bk.b);
      const chromaBoost = 1 + ((maxCh - minCh) / 255) * 0.65;
      const score = minDist * Math.sqrt(bk.weight) * chromaBoost;
      if (score > bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }
    centroids.push({ r: buckets[bestIdx].r, g: buckets[bestIdx].g, b: buckets[bestIdx].b });
  }

  const assignments = new Int32Array(buckets.length);

  for (let iter = 0; iter < 12; iter++) {
    let changed = false;
    for (let i = 0; i < buckets.length; i++) {
      const bk = buckets[i];
      let bestC = 0;
      let bestDist = Infinity;
      for (let c = 0; c < k; c++) {
        const dr = bk.r - centroids[c].r;
        const dg = bk.g - centroids[c].g;
        const db = bk.b - centroids[c].b;
        const d = dr * dr + dg * dg + db * db;
        if (d < bestDist) {
          bestDist = d;
          bestC = c;
        }
      }
      if (assignments[i] !== bestC) {
        assignments[i] = bestC;
        changed = true;
      }
    }

    const sums = Array.from({ length: k }, () => ({ r: 0, g: 0, b: 0, w: 0 }));
    for (let i = 0; i < buckets.length; i++) {
      const bk = buckets[i];
      const s = sums[assignments[i]];
      s.r += bk.r * bk.weight;
      s.g += bk.g * bk.weight;
      s.b += bk.b * bk.weight;
      s.w += bk.weight;
    }

    for (let c = 0; c < k; c++) {
      if (sums[c].w > 0) {
        centroids[c].r = sums[c].r / sums[c].w;
        centroids[c].g = sums[c].g / sums[c].w;
        centroids[c].b = sums[c].b / sums[c].w;
      }
    }

    if (!changed) break;
  }

  const clusterWeights = new Float64Array(k);
  for (let i = 0; i < buckets.length; i++) {
    clusterWeights[assignments[i]] += buckets[i].weight;
  }

  const swatches: PaletteSwatch[] = [];
  for (let c = 0; c < k; c++) {
    if (clusterWeights[c] <= 0) continue;
    const r = clampByte(centroids[c].r);
    const g = clampByte(centroids[c].g);
    const b = clampByte(centroids[c].b);
    swatches.push({
      hex: rgbToHex(r, g, b),
      r,
      g,
      b,
      ratio: Number((clusterWeights[c] / totalWeight).toFixed(3)),
    });
  }

  swatches.sort((a, b) => b.ratio - a.ratio);
  return swatches;
}

export function buildExportFilename(originalName: string, format: ExportFormat): string {
  const stem = originalName
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  return `dervis-renk-${stem || 'foto'}.${format}`;
}
