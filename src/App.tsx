import { useEffect, useMemo, useRef, useState } from 'react';
import { ImagePlus, ShieldCheck, Sparkles } from 'lucide-react';
import { CompareStage } from './components/CompareStage';
import { ControlPanel } from './components/ControlPanel';
import { TopBar } from './components/TopBar';
import { detectInitialLang, I18N, type Lang } from './i18n';
import {
  analyzeHistogramLevels,
  applyColorGradingToPixels,
  buildExportFilename,
  extractDominantPalette,
  NEUTRAL_SETTINGS,
  PRESET_SETTINGS,
  type ExportFormat,
  type GradingSettings,
  type HistogramLevels,
  type PaletteSwatch,
  type PresetId,
} from './utils/colorEngine';
import { createFadedDemoCanvas, decodeImageFileToCanvas, exportCanvasBlob } from './utils/demoPhoto';

interface LoadedPhoto {
  filename: string;
  width: number;
  height: number;
  originalCanvas: HTMLCanvasElement;
  originalPixels: Uint8ClampedArray;
  levels: HistogramLevels;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectInitialLang());
  const [photo, setPhoto] = useState<LoadedPhoto | null>(null);
  const [settings, setSettings] = useState<GradingSettings>({ ...NEUTRAL_SETTINGS });
  const [splitPct, setSplitPct] = useState(50);
  const [exportFormat, setExportFormat] = useState<ExportFormat>('jpg');
  const [exportSaved, setExportSaved] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const t = I18N[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const handleLangChange = (next: Lang) => {
    setLang(next);
    try {
      localStorage.setItem('dervis-renk-lang', next);
    } catch {
      // ignore
    }
    const url = new URL(window.location.href);
    url.searchParams.set('lang', next);
    window.history.replaceState({}, '', url.toString());
  };

  const loadFromCanvas = (canvas: HTMLCanvasElement, filename: string) => {
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const levels = analyzeHistogramLevels(imgData.data);
    setPhoto({
      filename,
      width: canvas.width,
      height: canvas.height,
      originalCanvas: canvas,
      originalPixels: imgData.data,
      levels,
    });
    setSettings({ ...NEUTRAL_SETTINGS });
    setSplitPct(50);
    setExportSaved(false);
  };

  const handleLoadDemo = () => {
    const demoCanvas = createFadedDemoCanvas(1200, 800);
    loadFromCanvas(demoCanvas, t.demoFilename);
  };

  const handleFile = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const f = fileList[0];
    try {
      const canvas = await decodeImageFileToCanvas(f);
      loadFromCanvas(canvas, f.name);
    } catch {
      // ignore unsupported files
    }
  };

  const { enhancedCanvas, palette } = useMemo<{
    enhancedCanvas: HTMLCanvasElement | null;
    palette: PaletteSwatch[];
  }>(() => {
    if (!photo) return { enhancedCanvas: null, palette: [] };
    const graded = applyColorGradingToPixels(
      photo.originalPixels,
      photo.width,
      photo.height,
      settings,
      photo.levels,
    );
    const outCanvas = document.createElement('canvas');
    outCanvas.width = photo.width;
    outCanvas.height = photo.height;
    const ctx = outCanvas.getContext('2d');
    if (ctx) {
      const outData = new ImageData(new Uint8ClampedArray(graded), photo.width, photo.height);
      ctx.putImageData(outData, 0, 0);
    }
    const swatches = extractDominantPalette(graded, photo.width, photo.height, 6);
    return { enhancedCanvas: outCanvas, palette: swatches };
  }, [photo, settings]);

  const handleSelectPreset = (preset: Exclude<PresetId, 'custom'>) => {
    setSettings({ ...PRESET_SETTINGS[preset] });
    setExportSaved(false);
  };

  const handleUpdateSlider = (
    key: 'exposure' | 'contrast' | 'saturation' | 'warmth' | 'sharpen',
    val: number,
  ) => {
    setSettings((prev) => ({
      ...prev,
      preset: 'custom',
      monochrome: key === 'saturation' && val > -100 ? false : prev.monochrome,
      [key]: val,
    }));
    setExportSaved(false);
  };

  const handleReset = () => {
    setSettings({ ...NEUTRAL_SETTINGS });
    setExportSaved(false);
  };

  const handleDownload = async () => {
    if (!photo || !enhancedCanvas) return;
    const blob = await exportCanvasBlob(enhancedCanvas, exportFormat);
    triggerDownload(blob, buildExportFilename(photo.filename, exportFormat));
    setExportSaved(true);
    window.setTimeout(() => setExportSaved(false), 2400);
  };

  return (
    <div className="studio-grid-bg flex min-h-screen flex-col">
      <TopBar
        lang={lang}
        t={t}
        onLangChange={handleLangChange}
        onLoadDemo={handleLoadDemo}
        onClear={() => setPhoto(null)}
        onDownload={handleDownload}
        hasPhoto={Boolean(photo)}
      />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          handleFile(e.target.files);
          e.target.value = '';
        }}
      />

      <main className="mx-auto flex w-full max-w-[980px] flex-1 flex-col px-3 py-2.5">
        {!photo || !enhancedCanvas ? (
          <div className="my-auto flex flex-col items-center text-center">
            <h1 className="max-w-3xl text-3xl font-extrabold tracking-tight text-zinc-100 sm:text-4xl">
              {t.heroTitleA}{' '}
              <span className="text-amber-400">{t.heroTitleAccent}</span>
            </h1>
            <p className="mt-2.5 max-w-2xl text-sm text-zinc-400 sm:text-base">{t.heroSub}</p>

            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragActive(false);
                handleFile(e.dataTransfer.files);
              }}
              className={`mt-6 flex w-full max-w-2xl flex-col items-center rounded-2xl border-2 border-dashed p-8 transition ${
                dragActive
                  ? 'border-amber-400 bg-amber-500/10'
                  : 'border-white/15 bg-[#111216]/95 hover:border-amber-400/50'
              }`}
            >
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/35 bg-amber-500/15 text-amber-300">
                <ImagePlus className="h-7 w-7" />
              </div>
              <div className="mt-4 text-base font-bold text-zinc-100">{t.dropTitle}</div>
              <div className="mt-1 font-mono text-xs text-zinc-400">{t.dropSub}</div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="rounded-xl border border-white/15 bg-zinc-900 px-5 py-2.5 text-sm font-bold text-zinc-100 transition hover:border-amber-400/50 hover:text-amber-300"
                >
                  {t.selectPhoto}
                </button>
                <button
                  type="button"
                  data-testid="btn-hero-demo"
                  onClick={handleLoadDemo}
                  className="flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-2.5 text-sm font-extrabold text-zinc-950 shadow-[0_6px_22px_rgba(245,158,11,0.35)] transition hover:bg-amber-300"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>{t.loadDemoHero}</span>
                </button>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2 font-mono text-xs text-zinc-400">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span>{t.privacyFoot}</span>
            </div>
          </div>
        ) : (
          <div className="grid flex-1 grid-cols-1 gap-3 md:grid-cols-[1fr_300px]">
            <CompareStage
              t={t}
              filename={photo.filename}
              width={photo.width}
              height={photo.height}
              originalCanvas={photo.originalCanvas}
              enhancedCanvas={enhancedCanvas}
              splitPct={splitPct}
              onSplitChange={setSplitPct}
              palette={palette}
              onReplaceClick={() => fileInputRef.current?.click()}
            />
            <ControlPanel
              t={t}
              settings={settings}
              exportFormat={exportFormat}
              exportSaved={exportSaved}
              onSelectPreset={handleSelectPreset}
              onUpdateSlider={handleUpdateSlider}
              onReset={handleReset}
              onFormatChange={setExportFormat}
              onDownload={handleDownload}
            />
          </div>
        )}
      </main>
    </div>
  );
}
