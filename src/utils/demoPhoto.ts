import type { ExportFormat } from './colorEngine';

/**
 * Generates a realistic high-resolution faded vintage coastal sunset + portrait scene
 * so clicking "Auto Restore" and dragging the Before/After curtain creates an instant dramatic reveal.
 */
export function createFadedDemoCanvas(width = 1200, height = 800): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return canvas;

  // 1. Vibrant underlying golden-hour sky
  const skyGrad = ctx.createLinearGradient(0, 0, 0, height * 0.58);
  skyGrad.addColorStop(0, '#132448');
  skyGrad.addColorStop(0.28, '#363b74');
  skyGrad.addColorStop(0.55, '#9d3e5e');
  skyGrad.addColorStop(0.78, '#e36434');
  skyGrad.addColorStop(1, '#ffc957');
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, width, height * 0.58);

  // Glowing sunset sun & solar corona
  const sunX = width * 0.62;
  const sunY = height * 0.48;
  const halo = ctx.createRadialGradient(sunX, sunY, 12, sunX, sunY, width * 0.34);
  halo.addColorStop(0, 'rgba(255, 250, 220, 0.98)');
  halo.addColorStop(0.14, 'rgba(255, 212, 102, 0.85)');
  halo.addColorStop(0.42, 'rgba(244, 114, 54, 0.38)');
  halo.addColorStop(1, 'rgba(244, 114, 54, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 0, width, height * 0.64);

  ctx.beginPath();
  ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
  ctx.fillStyle = '#fff7d6';
  ctx.fill();

  // Layered sunlit clouds
  const clouds = [
    { x: 0.24, y: 0.19, rx: 165, ry: 28, top: '#4b386b', bot: '#f28c4b' },
    { x: 0.78, y: 0.17, rx: 190, ry: 30, top: '#3c3464', bot: '#f07c49' },
    { x: 0.48, y: 0.29, rx: 210, ry: 24, top: '#6d395f', bot: '#ffbb5c' },
    { x: 0.86, y: 0.32, rx: 145, ry: 20, top: '#67365e', bot: '#f89b49' },
    { x: 0.14, y: 0.34, rx: 150, ry: 22, top: '#59335c', bot: '#eb7d44' },
  ];
  for (const c of clouds) {
    const cx = width * c.x;
    const cy = height * c.y;
    const cg = ctx.createLinearGradient(cx, cy - c.ry, cx, cy + c.ry);
    cg.addColorStop(0, c.top);
    cg.addColorStop(1, c.bot);
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.ellipse(cx, cy, c.rx, c.ry, 0, 0, Math.PI * 2);
    ctx.ellipse(cx - c.rx * 0.45, cy + 5, c.rx * 0.55, c.ry * 0.72, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + c.rx * 0.48, cy + 4, c.rx * 0.5, c.ry * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Distant layered coastal mountains
  const drawRidge = (pts: [number, number][], color: string) => {
    ctx.beginPath();
    ctx.moveTo(0, height * 0.56);
    for (const [px, py] of pts) {
      ctx.lineTo(width * px, height * py);
    }
    ctx.lineTo(width, height * 0.56);
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  };

  drawRidge(
    [
      [0.0, 0.47],
      [0.14, 0.41],
      [0.29, 0.45],
      [0.44, 0.42],
      [0.54, 0.51],
      [0.74, 0.50],
      [0.86, 0.40],
      [1.0, 0.44],
    ],
    '#34305c',
  );
  drawRidge(
    [
      [0.0, 0.52],
      [0.18, 0.45],
      [0.36, 0.52],
      [0.50, 0.55],
      [0.77, 0.53],
      [0.91, 0.44],
      [1.0, 0.48],
    ],
    '#1c2749',
  );

  // 3. Mediterranean turquoise-cobalt sea with shimmering gold sunset path
  const seaTop = height * 0.54;
  const seaGrad = ctx.createLinearGradient(0, seaTop, 0, height);
  seaGrad.addColorStop(0, '#0f5c78');
  seaGrad.addColorStop(0.32, '#0c4364');
  seaGrad.addColorStop(0.75, '#092a47');
  seaGrad.addColorStop(1, '#071b30');
  ctx.fillStyle = seaGrad;
  ctx.fillRect(0, seaTop, width, height - seaTop);

  // Water horizon warm glow
  const horizonGlow = ctx.createLinearGradient(0, seaTop, 0, seaTop + 70);
  horizonGlow.addColorStop(0, 'rgba(255, 198, 92, 0.58)');
  horizonGlow.addColorStop(1, 'rgba(255, 198, 92, 0)');
  ctx.fillStyle = horizonGlow;
  ctx.fillRect(0, seaTop, width, 70);

  // Shimmering water ripples
  for (let i = 0; i < 68; i++) {
    const t = i / 68;
    const y = seaTop + 8 + Math.pow(t, 1.45) * (height - seaTop - 24);
    const spread = 32 + t * 220;
    const offset = Math.sin(i * 2.1) * (10 + t * 38);
    const w = (18 + Math.cos(i * 1.7) * 10 + t * 90) * (1 - t * 0.25);
    ctx.fillStyle = i % 3 === 0 ? `rgba(255, 240, 185, ${0.72 - t * 0.35})` : `rgba(252, 152, 56, ${0.62 - t * 0.3})`;
    ctx.fillRect(sunX + offset - w * 0.5, y, w, 2.2 + t * 2.8);

    // Teal wave highlights on sides
    ctx.fillStyle = `rgba(45, 192, 206, ${0.22 - t * 0.12})`;
    ctx.fillRect((i * 137) % width, y + 2, 46 + (i % 5) * 14, 1.8);
    if (spread > 0) {
      ctx.fillStyle = `rgba(12, 34, 62, 0.25)`;
      ctx.fillRect(((i * 97 + 120) % width), y + 5, 58, 2);
    }
  }

  // Distant sailboat silhouette near horizon
  const boatX = width * 0.45;
  const boatY = seaTop + 34;
  ctx.fillStyle = '#1b1d33';
  ctx.beginPath();
  ctx.moveTo(boatX - 24, boatY);
  ctx.lineTo(boatX + 26, boatY);
  ctx.lineTo(boatX + 18, boatY + 8);
  ctx.lineTo(boatX - 18, boatY + 8);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(boatX, boatY - 2);
  ctx.lineTo(boatX, boatY - 46);
  ctx.lineTo(boatX + 22, boatY - 4);
  ctx.closePath();
  ctx.fillStyle = '#fff0cc';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(boatX - 3, boatY - 2);
  ctx.lineTo(boatX - 3, boatY - 38);
  ctx.lineTo(boatX - 18, boatY - 4);
  ctx.closePath();
  ctx.fillStyle = '#f6b36a';
  ctx.fill();

  // 4. Left sunlit terracotta terrace stone wall & archway + bougainvillea
  const wallGrad = ctx.createLinearGradient(0, 0, width * 0.26, height);
  wallGrad.addColorStop(0, '#a8472e');
  wallGrad.addColorStop(0.5, '#c9623b');
  wallGrad.addColorStop(1, '#702e20');
  ctx.fillStyle = wallGrad;
  ctx.fillRect(0, 0, width * 0.13, height);
  // Stone parapet at bottom
  const paraGrad = ctx.createLinearGradient(0, height * 0.81, 0, height);
  paraGrad.addColorStop(0, '#d88c5a');
  paraGrad.addColorStop(0.18, '#a65134');
  paraGrad.addColorStop(1, '#4c221b');
  ctx.fillStyle = paraGrad;
  ctx.fillRect(0, height * 0.81, width, height * 0.19);
  ctx.fillStyle = 'rgba(255, 224, 165, 0.45)';
  ctx.fillRect(0, height * 0.81, width, 5);

  // Bougainvillea foliage & vibrant crimson-magenta blossoms cascading from top-left
  const leaves: [number, number, number][] = [
    [130, 62, 34], [176, 86, 30], [220, 58, 28], [156, 132, 32],
    [118, 178, 30], [198, 138, 24], [255, 92, 26], [105, 118, 34],
  ];
  for (const [lx, ly, lr] of leaves) {
    ctx.beginPath();
    ctx.arc(lx, ly, lr, 0, Math.PI * 2);
    ctx.fillStyle = '#1b5e3c';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(lx + 6, ly - 5, lr * 0.65, 0, Math.PI * 2);
    ctx.fillStyle = '#2d8a56';
    ctx.fill();
  }
  const petals: [number, number, number, string][] = [
    [152, 74, 18, '#d91c5c'], [188, 66, 16, '#f03e7b'], [216, 94, 15, '#c41653'],
    [136, 120, 17, '#e82e6b'], [172, 128, 16, '#ff598f'], [122, 168, 15, '#d11959'],
    [244, 72, 14, '#eb3471'], [196, 152, 12, '#f54f85'],
  ];
  for (const [px, py, pr, col] of petals) {
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fillStyle = col;
    ctx.fill();
  }

  // Terracotta planter & warm brass lantern on right parapet
  ctx.fillStyle = '#bf4d28';
  ctx.beginPath();
  ctx.moveTo(width * 0.83, height * 0.84);
  ctx.lineTo(width * 0.92, height * 0.84);
  ctx.lineTo(width * 0.90, height * 0.95);
  ctx.lineTo(width * 0.85, height * 0.95);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e36e3d';
  ctx.fillRect(width * 0.822, height * 0.815, width * 0.106, 22);

  // Brass lantern glow
  const lanX = width * 0.77;
  const lanY = height * 0.75;
  const lanGlow = ctx.createRadialGradient(lanX, lanY, 4, lanX, lanY, 68);
  lanGlow.addColorStop(0, 'rgba(255, 240, 170, 0.95)');
  lanGlow.addColorStop(0.35, 'rgba(255, 175, 55, 0.45)');
  lanGlow.addColorStop(1, 'rgba(255, 175, 55, 0)');
  ctx.fillStyle = lanGlow;
  ctx.beginPath();
  ctx.arc(lanX, lanY, 68, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2d211d';
  ctx.fillRect(lanX - 18, lanY - 26, 36, 54);
  ctx.fillStyle = '#ffe38e';
  ctx.fillRect(lanX - 12, lanY - 18, 24, 38);

  // 5. Warm golden-hour foreground portrait subject (traveler with straw sun hat looking toward sunset)
  const px = width * 0.32;
  const py = height * 0.56;

  // Shoulders & linen jacket
  const coatGrad = ctx.createLinearGradient(px - 110, py + 80, px + 115, py + 230);
  coatGrad.addColorStop(0, '#1e4259');
  coatGrad.addColorStop(0.65, '#2b5f7a');
  coatGrad.addColorStop(1, '#d69755'); // golden rim-light on right shoulder
  ctx.fillStyle = coatGrad;
  ctx.beginPath();
  ctx.moveTo(px - 125, height * 0.86);
  ctx.quadraticCurveTo(px - 108, py + 95, px - 28, py + 76);
  ctx.lineTo(px + 34, py + 74);
  ctx.quadraticCurveTo(px + 112, py + 98, px + 132, height * 0.86);
  ctx.closePath();
  ctx.fill();

  // Warm scarf accent
  ctx.fillStyle = '#d9483b';
  ctx.beginPath();
  ctx.ellipse(px + 2, py + 86, 52, 20, -0.06, 0, Math.PI * 2);
  ctx.fill();

  // Neck & warm sunlit portrait face (three-quarter view)
  ctx.fillStyle = '#b97856';
  ctx.fillRect(px - 18, py + 34, 38, 48);

  const faceGrad = ctx.createLinearGradient(px - 36, py - 24, px + 46, py + 24);
  faceGrad.addColorStop(0, '#a66647');
  faceGrad.addColorStop(0.58, '#d4926b');
  faceGrad.addColorStop(1, '#f7c591'); // golden sunset rim light
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.ellipse(px + 4, py + 2, 42, 50, -0.04, 0, Math.PI * 2);
  ctx.fill();

  // Hair & facial contour
  ctx.fillStyle = '#2d1c17';
  ctx.beginPath();
  ctx.arc(px - 10, py - 6, 42, Math.PI * 0.62, Math.PI * 1.92);
  ctx.fill();

  // Straw sun hat with crimson ribbon & warm golden rim
  ctx.save();
  ctx.translate(px + 2, py - 42);
  ctx.rotate(-0.08);
  const brimGrad = ctx.createLinearGradient(-95, 0, 98, 0);
  brimGrad.addColorStop(0, '#8f6237');
  brimGrad.addColorStop(0.55, '#d6a45c');
  brimGrad.addColorStop(1, '#ffe09b');
  ctx.fillStyle = brimGrad;
  ctx.beginPath();
  ctx.ellipse(0, 6, 98, 22, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#c58f49';
  ctx.beginPath();
  ctx.ellipse(0, -14, 52, 28, 0, Math.PI, Math.PI * 2);
  ctx.lineTo(52, 6);
  ctx.lineTo(-52, 6);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#b8293d';
  ctx.fillRect(-52, -4, 104, 11);
  ctx.restore();

  // 6. Apply realistic vintage faded washout pass (lifted blacks, compressed highlights, low saturation, milky haze + grain)
  const imgData = ctx.getImageData(0, 0, width, height);
  const d = imgData.data;
  let seed = 19782026;
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;

    // Wash out 56% of saturation
    let fr = lum + (r - lum) * 0.44;
    let fg = lum + (g - lum) * 0.44;
    let fb = lum + (b - lum) * 0.44;

    // Compress dynamic range into faded vintage [58..198] + slight cool milky haze
    fr = 58 + fr * 0.54;
    fg = 61 + fg * 0.54;
    fb = 66 + fb * 0.53;

    // Subtle deterministic film grain
    seed = (seed * 1664525 + 1013904223) >>> 0;
    const grain = ((seed >>> 24) / 255 - 0.5) * 9;

    d[i] = Math.max(0, Math.min(255, Math.round(fr + grain)));
    d[i + 1] = Math.max(0, Math.min(255, Math.round(fg + grain)));
    d[i + 2] = Math.max(0, Math.min(255, Math.round(fb + grain)));
  }
  ctx.putImageData(imgData, 0, 0);

  return canvas;
}

export async function decodeImageFileToCanvas(file: File, maxDimension = 1800): Promise<HTMLCanvasElement> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Unsupported or unreadable image file'));
      el.src = url;
    });
    const scale = Math.min(1, maxDimension / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (ctx) {
      ctx.drawImage(img, 0, 0, w, h);
    }
    return canvas;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function exportCanvasBlob(canvas: HTMLCanvasElement, format: ExportFormat): Promise<Blob> {
  const mime = format === 'png' ? 'image/png' : 'image/jpeg';
  const quality = format === 'jpg' ? 0.94 : undefined;
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('Failed to export canvas'));
          return;
        }
        resolve(blob);
      },
      mime,
      quality,
    );
  });
}
