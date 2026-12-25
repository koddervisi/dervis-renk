import { useEffect, useRef, useState } from 'react';
import { Check, Copy, ImagePlus, MoveHorizontal, Palette } from 'lucide-react';
import type { Dict } from '../i18n';
import type { PaletteSwatch } from '../utils/colorEngine';

interface CompareStageProps {
  t: Dict;
  filename: string;
  width: number;
  height: number;
  originalCanvas: HTMLCanvasElement;
  enhancedCanvas: HTMLCanvasElement;
  splitPct: number;
  onSplitChange: (pct: number) => void;
  palette: PaletteSwatch[];
  onReplaceClick: () => void;
}

export function CompareStage({
  t,
  filename,
  width,
  height,
  originalCanvas,
  enhancedCanvas,
  splitPct,
  onSplitChange,
  palette,
  onReplaceClick,
}: CompareStageProps) {
  const beforeCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const afterCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  useEffect(() => {
    const c = beforeCanvasRef.current;
    if (!c) return;
    c.width = originalCanvas.width;
    c.height = originalCanvas.height;
    const ctx = c.getContext('2d');
    if (ctx) ctx.drawImage(originalCanvas, 0, 0);
  }, [originalCanvas]);

  useEffect(() => {
    const c = afterCanvasRef.current;
    if (!c) return;
    c.width = enhancedCanvas.width;
    c.height = enhancedCanvas.height;
    const ctx = c.getContext('2d');
    if (ctx) ctx.drawImage(enhancedCanvas, 0, 0);
  }, [enhancedCanvas]);

  const updateFromClientX = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const raw = ((clientX - rect.left) / rect.width) * 100;
    onSplitChange(Math.max(2, Math.min(98, Math.round(raw))));
  };

  const handleCopyHex = async (hex: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(hex);
      }
    } catch {
      // Clipboard API can be restricted in headless contexts; UI confirmation still displays.
    }
    setCopiedHex(hex);
    window.setTimeout(() => {
      setCopiedHex((cur) => (cur === hex ? null : cur));
    }, 1600);
  };

  return (
    <section className="flex min-w-0 flex-col gap-2.5">
      {/* Compact photo metadata strip */}
      <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#111216] px-3 py-1.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate font-mono text-xs font-semibold text-zinc-200">{filename}</span>
          <span className="shrink-0 rounded-md border border-white/10 bg-zinc-900 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400">
            {width}×{height}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span
            data-testid="split-readout"
            className="rounded-md border border-amber-500/25 bg-amber-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-300"
          >
            {t.beforeTag} {splitPct}% · {100 - splitPct}% {t.afterTag}
          </span>
          <button
            type="button"
            onClick={onReplaceClick}
            className="flex items-center gap-1 rounded-lg border border-white/10 bg-zinc-900 px-2 py-1 text-[11px] font-semibold text-zinc-300 transition hover:border-amber-400/40 hover:text-amber-300"
          >
            <ImagePlus className="h-3 w-3" />
            <span>{t.changePhoto}</span>
          </button>
        </div>
      </div>

      {/* Interactive Before / After Split Curtain */}
      <div className="relative flex h-[510px] items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#111216] p-3">
        <div
          ref={stageRef}
          data-testid="compare-stage"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setDragging(true);
            updateFromClientX(e.clientX);
          }}
          onPointerMove={(e) => {
            if (!dragging) return;
            updateFromClientX(e.clientX);
          }}
          onPointerUp={(e) => {
            if (dragging) {
              e.currentTarget.releasePointerCapture(e.pointerId);
              setDragging(false);
            }
          }}
          onPointerCancel={() => setDragging(false)}
          style={{ aspectRatio: `${width} / ${height}` }}
          className="relative max-h-full max-w-full cursor-ew-resize select-none overflow-hidden rounded-lg border border-white/15 bg-black shadow-2xl"
        >
          {/* Enhanced (After) full layer */}
          <canvas
            ref={afterCanvasRef}
            data-testid="canvas-after"
            className="block h-full w-full object-contain"
          />

          {/* Original (Before) clipped layer on left of curtain */}
          <canvas
            ref={beforeCanvasRef}
            data-testid="canvas-before"
            style={{ clipPath: `inset(0 ${100 - splitPct}% 0 0)` }}
            className="pointer-events-none absolute inset-0 block h-full w-full object-contain"
          />

          {/* Corner Before / After badges */}
          <div className="pointer-events-none absolute top-2.5 left-2.5 rounded-md border border-white/15 bg-black/70 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-zinc-200 backdrop-blur-sm">
            {t.beforeTag}
          </div>
          <div className="pointer-events-none absolute top-2.5 right-2.5 rounded-md border border-amber-400/45 bg-amber-500/25 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-amber-200 backdrop-blur-sm">
            {t.afterTag}
          </div>

          {/* Vertical Split Curtain Line + Handle */}
          <div
            style={{ left: `${splitPct}%` }}
            className="pointer-events-none absolute inset-y-0 -translate-x-1/2"
          >
            <div className="h-full w-[2px] bg-amber-400 shadow-[0_0_16px_rgba(245,158,11,0.9)]" />
            <div
              role="slider"
              tabIndex={0}
              aria-label={t.dragHint}
              aria-valuemin={2}
              aria-valuemax={98}
              aria-valuenow={splitPct}
              data-testid="split-handle"
              onKeyDown={(e) => {
                if (e.key === 'ArrowLeft') onSplitChange(Math.max(2, splitPct - 5));
                if (e.key === 'ArrowRight') onSplitChange(Math.min(98, splitPct + 5));
              }}
              className="pointer-events-auto absolute top-1/2 left-1/2 flex h-9 w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-amber-300 bg-[#09090b]/92 text-amber-300 shadow-[0_4px_18px_rgba(0,0,0,0.75)] transition-transform hover:scale-105"
            >
              <MoveHorizontal className="h-4 w-4" />
            </div>
          </div>

          {/* Subtle drag hint pill */}
          <div className="pointer-events-none absolute bottom-2.5 left-1/2 -translate-x-1/2 rounded-full border border-white/10 bg-black/65 px-2.5 py-0.5 font-mono text-[10px] text-zinc-300 backdrop-blur-sm">
            ← {t.dragHint} →
          </div>
        </div>
      </div>

      {/* Automatic Dominant 6-Color Palette Bar */}
      <div
        data-testid="palette-bar"
        className="rounded-xl border border-white/10 bg-[#111216] px-3 py-2.5"
      >
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Palette className="h-3.5 w-3.5 text-amber-400" />
            <span className="text-xs font-bold text-zinc-100">{t.paletteTitle}</span>
          </div>
          {copiedHex ? (
            <span
              data-testid="palette-copied-toast"
              className="flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300"
            >
              <Check className="h-3 w-3" />
              {copiedHex} {t.copiedLabel}
            </span>
          ) : (
            <span className="font-mono text-[10px] text-zinc-400">{t.paletteHint}</span>
          )}
        </div>

        <div className="grid grid-cols-6 gap-2">
          {palette.map((swatch, idx) => {
            const isCopied = copiedHex === swatch.hex;
            return (
              <button
                key={`${swatch.hex}-${idx}`}
                type="button"
                data-testid={`palette-swatch-${idx}`}
                onClick={() => handleCopyHex(swatch.hex)}
                className={`group flex flex-col overflow-hidden rounded-lg border bg-[#09090b] p-1 text-left transition ${
                  isCopied
                    ? 'border-emerald-400 ring-1 ring-emerald-400/50'
                    : 'border-white/10 hover:border-amber-400/60'
                }`}
              >
                <div
                  style={{ backgroundColor: swatch.hex }}
                  className="h-8 w-full rounded-md border border-white/10 shadow-inner"
                />
                <div className="mt-1 flex items-center justify-between px-0.5">
                  <span className="font-mono text-[10px] font-semibold text-zinc-200">
                    {swatch.hex}
                  </span>
                  {isCopied ? (
                    <Check className="h-3 w-3 shrink-0 text-emerald-400" />
                  ) : (
                    <Copy className="h-2.5 w-2.5 shrink-0 text-zinc-500 transition group-hover:text-amber-300" />
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
