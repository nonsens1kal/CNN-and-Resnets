import React, { useEffect, useRef, useState } from 'react';
import { type PixelPresetKey } from '../data/presets';

interface PixelsChapterProps {
  grid8: number[][];
  activePreset: PixelPresetKey | null;
  onSelectPreset: (preset: PixelPresetKey) => void;
  onPaintGrid: (nextGrid: number[][]) => void;
}

const PRESET_LABELS: { key: PixelPresetKey; label: string }[] = [
  { key: 'cross', label: 'Plus Sign' },
  { key: 'diag', label: 'Diagonal Edge' },
  { key: 'box', label: 'Square' },
  { key: 'seven', label: 'Digit "7"' },
  { key: 'clear', label: 'Clear' },
];

export const PixelsChapter: React.FC<PixelsChapterProps> = ({
  grid8,
  activePreset,
  onSelectPreset,
  onPaintGrid,
}) => {
  const [isPainting, setIsPainting] = useState(false);
  const [paintVal, setPaintVal] = useState(240);
  const [rgbReadout, setRgbReadout] = useState<string>('Hover or tap composite image to inspect (x, y) RGB');

  const compRef = useRef<HTMLCanvasElement | null>(null);
  const rRef = useRef<HTMLCanvasElement | null>(null);
  const gRef = useRef<HTMLCanvasElement | null>(null);
  const bRef = useRef<HTMLCanvasElement | null>(null);
  const imgDataRef = useRef<Uint8ClampedArray | null>(null);

  useEffect(() => {
    const stopPainting = () => setIsPainting(false);
    window.addEventListener('pointerup', stopPainting);
    window.addEventListener('pointercancel', stopPainting);
    return () => {
      window.removeEventListener('pointerup', stopPainting);
      window.removeEventListener('pointercancel', stopPainting);
    };
  }, []);

  useEffect(() => {
    const comp = compRef.current;
    const rC = rRef.current;
    const gC = gRef.current;
    const bC = bRef.current;
    if (!comp || !rC || !gC || !bC) return;

    const W = 96;
    const H = 96;
    const ctx = comp.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#1e3a8a';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#facc15';
    ctx.beginPath();
    ctx.arc(72, 22, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#16a34a';
    ctx.fillRect(0, 62, W, 34);
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(20, 44, 34, 30);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(31, 56, 12, 18);

    const img = ctx.getImageData(0, 0, W, H);
    const d = img.data;
    imgDataRef.current = d;

    const rImg = ctx.createImageData(W, H);
    const gImg = ctx.createImageData(W, H);
    const bImg = ctx.createImageData(W, H);

    for (let i = 0; i < d.length; i += 4) {
      rImg.data[i] = d[i];
      rImg.data[i + 1] = 0;
      rImg.data[i + 2] = 0;
      rImg.data[i + 3] = 255;

      gImg.data[i] = 0;
      gImg.data[i + 1] = d[i + 1];
      gImg.data[i + 2] = 0;
      gImg.data[i + 3] = 255;

      bImg.data[i] = 0;
      bImg.data[i + 1] = 0;
      bImg.data[i + 2] = d[i + 2];
      bImg.data[i + 3] = 255;
    }

    rC.getContext('2d')?.putImageData(rImg, 0, 0);
    gC.getContext('2d')?.putImageData(gImg, 0, 0);
    bC.getContext('2d')?.putImageData(bImg, 0, 0);
  }, []);

  const paintCell = (r: number, c: number, val: number) => {
    if (grid8[r][c] === val) return;
    const next = grid8.map((row, ri) =>
      ri === r ? row.map((v, ci) => (ci === c ? val : v)) : [...row]
    );
    onPaintGrid(next);
  };

  const handleCellDown = (r: number, c: number) => {
    const nextVal = grid8[r][c] > 120 ? 0 : 240;
    setPaintVal(nextVal);
    setIsPainting(true);
    paintCell(r, c, nextVal);
  };

  const handleGridPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isPainting) return;
    const el = document.elementFromPoint(e.clientX, e.clientY);
    if (!(el instanceof HTMLElement)) return;
    const rAttr = el.dataset.row;
    const cAttr = el.dataset.col;
    if (rAttr === undefined || cAttr === undefined) return;
    const r = Number(rAttr);
    const c = Number(cAttr);
    if (!Number.isNaN(r) && !Number.isNaN(c)) {
      paintCell(r, c, paintVal);
    }
  };

  const inspectCompositeAt = (clientX: number, clientY: number) => {
    const canvas = compRef.current;
    const d = imgDataRef.current;
    if (!canvas || !d) return;
    const rect = canvas.getBoundingClientRect();
    const W = 96;
    const H = 96;
    const x = Math.min(W - 1, Math.max(0, Math.floor(((clientX - rect.left) / rect.width) * W)));
    const y = Math.min(H - 1, Math.max(0, Math.floor(((clientY - rect.top) / rect.height) * H)));
    const idx = (y * W + x) * 4;
    setRgbReadout(`(${x}, ${y}) → R:${d[idx]} G:${d[idx + 1]} B:${d[idx + 2]}`);
  };

  return (
    <section
      id="sec-pixels"
      className="scroll-mt-20 rounded-2xl border border-slate-800 bg-[#0e1628] p-5 sm:p-6 md:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 pb-6 mb-7 border-b border-slate-800/80">
        <div>
          <p className="text-xs font-mono tracking-wide text-amber-300 mb-1.5">
            Chapter 01 · Visual Input
          </p>
          <h2 className="text-2xl md:text-[1.75rem] font-semibold tracking-tight text-slate-50 [text-wrap:balance]">
            To a Neural Network, an Image Is Just a Matrix of Numbers
          </h2>
          <p className="mt-2 text-sm md:text-[0.95rem] text-slate-300 max-w-[74ch] leading-relaxed">
            A standard MLP flattens an image into a 1D list, destroying spatial neighborhoods. CNNs
            preserve the 2D grid (or 3D tensor: Height × Width × RGB Channels) so nearby pixels stay
            connected. Paint or switch presets below.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        {/* Left: Interactive 8x8 Canvas */}
        <div className="rounded-xl border border-slate-800 bg-[#121c33] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-4">
              <h3 className="text-base font-semibold text-slate-100">
                Interactive 8×8 Pixel Canvas
              </h3>
              <span className="text-xs font-mono tabular-nums text-sky-300">
                Grayscale [0–255]
              </span>
            </div>

            <div className="flex flex-wrap gap-2 mb-5">
              {PRESET_LABELS.map((item) => {
                const isActive = activePreset === item.key;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => onSelectPreset(item.key)}
                    className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
                      isActive
                        ? 'border-sky-400/70 bg-sky-500/15 text-sky-200'
                        : 'border-slate-700 bg-[#080d1a] text-slate-300 hover:border-slate-500 hover:text-slate-100'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div
              onPointerMove={handleGridPointerMove}
              className="mx-auto w-fit max-w-full overflow-x-auto rounded-xl border border-slate-800 bg-[#070b15] p-2 sm:p-2.5 select-none touch-none"
              role="grid"
              aria-label="8 by 8 paintable pixel matrix"
            >
              <div className="grid grid-cols-8 gap-1">
                {grid8.map((row, r) =>
                  row.map((val, c) => (
                    <button
                      key={`${r}-${c}`}
                      type="button"
                      data-row={r}
                      data-col={c}
                      onPointerDown={(e) => {
                        e.preventDefault();
                        handleCellDown(r, c);
                      }}
                      style={{
                        backgroundColor: `rgb(${val}, ${val}, ${val})`,
                        color: val > 130 ? '#060a14' : '#94a3b8',
                      }}
                      aria-label={`Pixel row ${r + 1} column ${c + 1} value ${val}`}
                      className="h-7 w-7 sm:h-9 sm:w-9 rounded border border-white/10 font-mono tabular-nums text-[0.62rem] sm:text-[0.68rem] font-semibold grid place-items-center cursor-pointer transition-transform hover:scale-105 focus-visible:outline-2 focus-visible:outline-sky-400"
                    >
                      {val}
                    </button>
                  ))
                )}
              </div>
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-400 text-center">
            Click or drag across cells to paint. Changes sync live with the Chapter 02 Convolution Lab.
          </p>
        </div>

        {/* Right: RGB Channel Decomposition */}
        <div className="rounded-xl border border-slate-800 bg-[#121c33] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-3">
              <h3 className="text-base font-semibold text-slate-100">
                RGB Channel Decomposition (3D Tensor)
              </h3>
              <span className="text-xs font-mono tabular-nums text-violet-300">
                H × W × 3
              </span>
            </div>
            <p className="text-sm text-slate-300 mb-5 leading-relaxed">
              Color images stack <strong className="text-rose-300">Red</strong>,{' '}
              <strong className="text-emerald-300">Green</strong>, and{' '}
              <strong className="text-sky-300">Blue</strong> matrices. Inspect how a procedural
              scene breaks down into separate channel intensity maps.
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div>
                <canvas
                  ref={compRef}
                  width={96}
                  height={96}
                  onPointerMove={(e) => inspectCompositeAt(e.clientX, e.clientY)}
                  onClick={(e) => inspectCompositeAt(e.clientX, e.clientY)}
                  onPointerLeave={() =>
                    setRgbReadout('Hover or tap composite image to inspect (x, y) RGB')
                  }
                  className="pixelated-canvas w-full aspect-square rounded-lg border border-slate-700 bg-[#070b15] cursor-crosshair"
                />
                <div className="mt-1.5 text-xs font-medium text-slate-200">RGB Composite</div>
              </div>
              <div>
                <canvas
                  ref={rRef}
                  width={96}
                  height={96}
                  className="pixelated-canvas w-full aspect-square rounded-lg border border-slate-800 bg-[#070b15]"
                />
                <div className="mt-1.5 text-xs font-medium text-rose-300">Red Channel</div>
              </div>
              <div>
                <canvas
                  ref={gRef}
                  width={96}
                  height={96}
                  className="pixelated-canvas w-full aspect-square rounded-lg border border-slate-800 bg-[#070b15]"
                />
                <div className="mt-1.5 text-xs font-medium text-emerald-300">Green Channel</div>
              </div>
              <div>
                <canvas
                  ref={bRef}
                  width={96}
                  height={96}
                  className="pixelated-canvas w-full aspect-square rounded-lg border border-slate-800 bg-[#070b15]"
                />
                <div className="mt-1.5 text-xs font-medium text-sky-300">Blue Channel</div>
              </div>
            </div>
          </div>

          <div className="mt-5 rounded-lg border border-slate-800 bg-[#070b15] px-4 py-3 font-mono tabular-nums text-xs text-slate-300 leading-relaxed">
            <div>Input Tensor Shape = (Height, Width, Channels) = (96, 96, 3) → 27,648 values</div>
            <div className="mt-1 text-amber-300">Cursor Pixel: {rgbReadout}</div>
          </div>
        </div>
      </div>
    </section>
  );
};
