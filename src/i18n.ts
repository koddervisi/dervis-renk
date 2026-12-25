export type Lang = 'tr' | 'en';

export interface Dict {
  appName: string;
  appSubtitle: string;
  privacyBadge: string;
  demoBtn: string;
  clearPhoto: string;
  downloadShort: string;
  heroTitleA: string;
  heroTitleAccent: string;
  heroSub: string;
  dropTitle: string;
  dropSub: string;
  selectPhoto: string;
  loadDemoHero: string;
  privacyFoot: string;
  beforeTag: string;
  afterTag: string;
  dragHint: string;
  changePhoto: string;
  paletteTitle: string;
  paletteHint: string;
  copiedLabel: string;
  presetsTitle: string;
  presetAuto: string;
  presetAutoSub: string;
  presetWarm: string;
  presetWarmSub: string;
  presetCinematic: string;
  presetCinematicSub: string;
  presetBw: string;
  presetBwSub: string;
  slidersTitle: string;
  resetSliders: string;
  sliderExposure: string;
  sliderContrast: string;
  sliderSaturation: string;
  sliderWarmth: string;
  sliderSharpen: string;
  exportFormatLabel: string;
  downloadHdBtn: string;
  exportSuccess: string;
  demoFilename: string;
}

export const I18N: Record<Lang, Dict> = {
  tr: {
    appName: 'Derviş Renk',
    appSubtitle: 'Soluk Fotoğraf Canlandırıcı & Palet Stüdyosu',
    privacyBadge: '0 Byte Sunucuya Gider · %100 Tarayıcı İçi',
    demoBtn: 'Soluk Demo',
    clearPhoto: 'Fotoğrafı Kaldır',
    downloadShort: 'HD İndir',
    heroTitleA: 'Soluk Fotoğrafları Tek Tıkla',
    heroTitleAccent: 'Canlandır & Renk Paletini Çıkar',
    heroSub:
      'Aylık Lightroom aboneliği ve bulut yüklemesi olmadan soluk/eski fotoğrafları piksel seviyesinde onar, Önce/Sonra perdesiyle kıyasla ve 6 baskın HEX rengi kopyala.',
    dropTitle: 'Soluk fotoğrafını sürükle bırak veya seç',
    dropSub: 'JPG, PNG, WebP · Canlı Önce/Sonra Perdesi · 0 Byte sunucu',
    selectPhoto: 'Fotoğraf Seç',
    loadDemoHero: 'Örnek Soluk Fotoğraf Yükle',
    privacyFoot: 'Fotoğrafların cihazından çıkmaz · Abonelik yok · Filigran yok · Ücretsiz',
    beforeTag: 'ÖNCE',
    afterTag: 'SONRA',
    dragHint: 'Perdeyi sürükle',
    changePhoto: 'Değiştir',
    paletteTitle: 'Baskın 6 Renk Paleti',
    paletteHint: 'HEX kopyalamak için renge tıkla',
    copiedLabel: 'Kopyalandı',
    presetsTitle: 'TEK TIK CANLANDIRMA',
    presetAuto: 'Otomatik Canlandır',
    presetAutoSub: 'Sis temizle · Canlı ton',
    presetWarm: 'Sıcak Portre',
    presetWarmSub: 'Altın ışık · Yumuşak cilt',
    presetCinematic: 'Sinematik Netlik',
    presetCinematicSub: 'Keskin detay · Kontrast',
    presetBw: 'Siyah-Beyaz Klasik',
    presetBwSub: 'Analog monokrom',
    slidersTitle: 'MANUEL RENK AYARLARI',
    resetSliders: 'Sıfırla',
    sliderExposure: 'Pozlama / Parlaklık',
    sliderContrast: 'Kontrast',
    sliderSaturation: 'Doygunluk',
    sliderWarmth: 'Sıcaklık',
    sliderSharpen: 'Netlik (Sharpen)',
    exportFormatLabel: 'ÇIKTI FORMATI',
    downloadHdBtn: 'HD Fotoğrafı İndir',
    exportSuccess: 'HD fotoğraf cihazına kaydedildi!',
    demoFilename: 'soluk-sahil-1998.jpg',
  },
  en: {
    appName: 'Dervis Color',
    appSubtitle: 'Faded Photo Enhancer & Palette Studio',
    privacyBadge: '0 Bytes Uploaded · 100% In-Browser',
    demoBtn: 'Faded Demo',
    clearPhoto: 'Remove Photo',
    downloadShort: 'Download HD',
    heroTitleA: 'Restore Faded Photos In One Click',
    heroTitleAccent: '& Extract Live HEX Palettes',
    heroSub:
      'Revive hazy, washed-out photos pixel by pixel with a live Before/After curtain and 6-color HEX extractor — zero cloud upload, zero monthly fees.',
    dropTitle: 'Drag & drop a faded photo or browse',
    dropSub: 'JPG, PNG, WebP · Live Before/After Curtain · 0 bytes uploaded',
    selectPhoto: 'Select Photo',
    loadDemoHero: 'Load Faded Demo Photo',
    privacyFoot: 'Photos never leave your device · No login · No watermark · Free & open source',
    beforeTag: 'BEFORE',
    afterTag: 'AFTER',
    dragHint: 'Drag curtain',
    changePhoto: 'Replace',
    paletteTitle: 'Dominant 6-Color Palette',
    paletteHint: 'Click any swatch to copy HEX',
    copiedLabel: 'Copied',
    presetsTitle: '1-CLICK RESTORE PRESETS',
    presetAuto: 'Auto Restore',
    presetAutoSub: 'Dehaze · Vivid levels',
    presetWarm: 'Warm Portrait',
    presetWarmSub: 'Golden glow · Rich skin',
    presetCinematic: 'Cinematic Clarity',
    presetCinematicSub: 'Crisp detail · Punchy',
    presetBw: 'Classic B&W',
    presetBwSub: 'Timeless monochrome',
    slidersTitle: 'MANUAL COLOR GRADING',
    resetSliders: 'Reset',
    sliderExposure: 'Exposure / Brightness',
    sliderContrast: 'Contrast',
    sliderSaturation: 'Saturation',
    sliderWarmth: 'Warmth',
    sliderSharpen: 'Sharpen',
    exportFormatLabel: 'EXPORT FORMAT',
    downloadHdBtn: 'Download HD Photo',
    exportSuccess: 'HD photo saved locally!',
    demoFilename: 'faded-coast-1998.jpg',
  },
};

export function detectInitialLang(): Lang {
  const params = new URLSearchParams(window.location.search);
  const q = params.get('lang');
  if (q === 'en' || q === 'tr') return q;
  try {
    const saved = localStorage.getItem('dervis-renk-lang');
    if (saved === 'en' || saved === 'tr') return saved;
  } catch {
    // ignore storage errors
  }
  return 'tr';
}
