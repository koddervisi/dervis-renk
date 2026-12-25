import { Check, Contrast, Download, RotateCcw, ShieldCheck, Sparkles, Sun, Wand2 } from 'lucide-react';
import type { Dict } from '../i18n';
import type { ExportFormat, GradingSettings, PresetId } from '../utils/colorEngine';

interface ControlPanelProps {
  t: Dict;
  settings: GradingSettings;
  exportFormat: ExportFormat;
  exportSaved: boolean;
  onSelectPreset: (preset: Exclude<PresetId, 'custom'>) => void;
  onUpdateSlider: (key: 'exposure' | 'contrast' | 'saturation' | 'warmth' | 'sharpen', val: number) => void;
  onReset: () => void;
  onFormatChange: (fmt: ExportFormat) => void;
  onDownload: () => void;
}

export function ControlPanel({
  t,
  settings,
  exportFormat,
  exportSaved,
  onSelectPreset,
  onUpdateSlider,
  onReset,
  onFormatChange,
  onDownload,
}: ControlPanelProps) {
  const presets: {
    id: Exclude<PresetId, 'custom'>;
    label: string;
    sub: string;
    icon: typeof Sparkles;
    highlight?: boolean;
  }[] = [
    { id: 'auto', label: t.presetAuto, sub: t.presetAutoSub, icon: Sparkles, highlight: true },
    { id: 'warmPortrait', label: t.presetWarm, sub: t.presetWarmSub, icon: Sun },
    { id: 'cinematic', label: t.presetCinematic, sub: t.presetCinematicSub, icon: Wand2 },
    { id: 'classicBw', label: t.presetBw, sub: t.presetBwSub, icon: Contrast },
  ];

  const sliders: {
    key: 'exposure' | 'contrast' | 'saturation' | 'warmth' | 'sharpen';
    label: string;
    min: number;
    max: number;
  }[] = [
    { key: 'exposure', label: t.sliderExposure, min: -50, max: 50 },
    { key: 'contrast', label: t.sliderContrast, min: -50, max: 50 },
    { key: 'saturation', label: t.sliderSaturation, min: -100, max: 100 },
    { key: 'warmth', label: t.sliderWarmth, min: -50, max: 50 },
    { key: 'sharpen', label: t.sliderSharpen, min: 0, max: 100 },
  ];

  const isNeutral =
    !settings.autoLevels &&
    settings.exposure === 0 &&
    settings.contrast === 0 &&
    settings.saturation === 0 &&
    settings.warmth === 0 &&
    settings.sharpen === 0 &&
    !settings.monochrome;

  return (
    <aside className="flex flex-col justify-between gap-3 rounded-xl border border-white/10 bg-[#111216] p-3">
      {/* 1-Click Presets */}
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="font-mono text-[10px] font-semibold tracking-wider text-zinc-400">
            {t.presetsTitle}
          </span>
          {settings.autoLevels && (
            <span className="rounded-full border border-amber-400/35 bg-amber-500/15 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-amber-300">
              AUTO-LVL
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          {presets.map((p) => {
            const Icon = p.icon;
            const active = settings.preset === p.id;
            return (
              <button
                key={p.id}
                type="button"
                data-testid={`preset-${p.id}`}
                onClick={() => onSelectPreset(p.id)}
                className={`flex flex-col items-start rounded-lg border px-2.5 py-2 text-left transition ${
                  active
                    ? 'border-amber-400 bg-amber-500/20 text-amber-200 shadow-[0_0_16px_rgba(245,158,11,0.2)]'
                    : p.highlight && isNeutral
                      ? 'border-amber-400/70 bg-amber-500/12 text-amber-200 hover:bg-amber-500/20'
                      : 'border-white/10 bg-[#09090b] text-zinc-200 hover:border-amber-400/45'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <Icon className={`h-3.5 w-3.5 ${active || p.highlight ? 'text-amber-400' : 'text-zinc-400'}`} />
                  <span className="text-[11px] font-bold leading-tight">{p.label}</span>
                </div>
                <span className="mt-0.5 text-[10px] leading-tight text-zinc-400">{p.sub}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Manual Color Sliders */}
      <div className="border-t border-white/10 pt-2.5">
        <div className="mb-2 flex items-center justify-between">
          <span className="font-mono text-[10px] font-semibold tracking-wider text-zinc-400">
            {t.slidersTitle}
          </span>
          <button
            type="button"
            data-testid="btn-reset"
            onClick={onReset}
            className="flex items-center gap-1 rounded-md border border-white/10 bg-[#09090b] px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 transition hover:border-amber-400/40 hover:text-amber-300"
          >
            <RotateCcw className="h-2.5 w-2.5" />
            <span>{t.resetSliders}</span>
          </button>
        </div>

        <div className="flex flex-col gap-2.5">
          {sliders.map((s) => {
            const val = settings[s.key];
            const formatted = val > 0 ? `+${val}` : `${val}`;
            return (
              <label key={s.key} className="flex flex-col gap-1">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-medium text-zinc-300">{s.label}</span>
                  <span className="font-mono text-[11px] font-semibold tabular-nums text-amber-300">
                    {formatted}
                  </span>
                </div>
                <input
                  type="range"
                  data-testid={`slider-${s.key}`}
                  min={s.min}
                  max={s.max}
                  step={1}
                  value={val}
                  onChange={(e) => onUpdateSlider(s.key, Number(e.target.value))}
                  className="studio-range"
                />
              </label>
            );
          })}
        </div>
      </div>

      {/* Export Controls & Privacy Guarantee */}
      <div className="flex flex-col gap-2 border-t border-white/10 pt-2.5">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] font-semibold tracking-wider text-zinc-400">
            {t.exportFormatLabel}
          </span>
          <div className="flex rounded-lg border border-white/10 bg-[#09090b] p-0.5 font-mono text-[10px]">
            <button
              type="button"
              data-testid="fmt-jpg"
              onClick={() => onFormatChange('jpg')}
              className={`rounded-md px-2.5 py-0.5 font-semibold transition ${
                exportFormat === 'jpg'
                  ? 'bg-amber-500/25 text-amber-300'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              JPG 94%
            </button>
            <button
              type="button"
              data-testid="fmt-png"
              onClick={() => onFormatChange('png')}
              className={`rounded-md px-2.5 py-0.5 font-semibold transition ${
                exportFormat === 'png'
                  ? 'bg-amber-500/25 text-amber-300'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              PNG HD
            </button>
          </div>
        </div>

        <button
          type="button"
          data-testid="btn-download-hd"
          onClick={onDownload}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-4 py-2.5 text-sm font-extrabold text-zinc-950 shadow-[0_6px_22px_rgba(245,158,11,0.35)] transition hover:bg-amber-300 active:scale-[0.99]"
        >
          {exportSaved ? (
            <>
              <Check className="h-4 w-4" />
              <span>{t.exportSuccess}</span>
            </>
          ) : (
            <>
              <Download className="h-4 w-4" />
              <span>{t.downloadHdBtn}</span>
            </>
          )}
        </button>

        <div
          data-testid="panel-privacy-badge"
          className="flex items-center justify-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2 py-1.5 font-mono text-[10px] font-medium text-emerald-300"
        >
          <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
          <span>{t.privacyBadge}</span>
        </div>
      </div>
    </aside>
  );
}
