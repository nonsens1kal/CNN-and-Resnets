import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, StepForward } from 'lucide-react';
import {
  KERNEL_PRESETS,
  type KernelPresetKey,
  type SceneKey,
  VISUAL_FILTERS,
  type VisualFilterKey,
} from '../data/presets';

interface ConvolutionChapterProps {
  grid8: number[][];
  resetToken: number;
}

const KERNEL_BUTTONS: { key: KernelPresetKey; label: string }[] = [
  { key: 'vert', label: 'Vertical Edge' },
  { key: 'horiz', label: 'Horizontal Edge' },
  { key: 'outline', label: 'Outline' },
  { key: 'sharpen', label: 'Sharpen' },
  { key: 'blur', label: 'Blur (÷9)' },
];

const SCENE_BUTTONS: { key: SceneKey; label: string }[] = [
  { key: 'house', label: 'House & Sun' },
  { key: 'cat', label: 'Cat Silhouette' },
  { key: 'checker', label: 'Geometric Grid' },
];

const FILTER_BUTTONS: VisualFilterKey[] = [
  'vert',
  'horiz',
  'laplace',
  'emboss',
  'sharpen',
  'blur',
];

function toKernelRaw(matrix: number[][]): string[][] {
  return matrix.map((r) => r.map((v) => String(v)));
}

export const ConvolutionChapter: React.FC<ConvolutionChapterProps> = ({ grid8, resetToken }) => {
  const [mode, setMode] = useState<'math' | 'visual'>('math');
  const [pad, setPad] = useState<number>(0);
  const [stride, setStride] = useState<number>(1);
  const [relu, setRelu] = useState<boolean>(true);
  const [kernelPreset, setKernelPreset] = useState<KernelPresetKey | null>('vert');
  const [kernelRaw, setKernelRaw] = useState<string[][]>(() =>
    toKernelRaw(KERNEL_PRESETS.vert.matrix)
  );
  const [blurDiv, setBlurDiv] = useState<boolean>(false);
  const [outPos, setOutPos] = useState<{ r: number; c: number }>({ r: 0, c: 0 });
  const [playing, setPlaying] = useState<boolean>(false);

  // Visual Filter Lab state
  const [scene, setScene] = useState<SceneKey>('house');
  const [visualFilter, setVisualFilter] = useState<VisualFilterKey>('vert');
  const srcCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const outCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Reset on global resetToken
  useEffect(() => {
    if (resetToken === 0) return;
    setMode('math');
    setPad(0);
    setStride(1);
    setRelu(true);
    setKernelPreset('vert');
    setKernelRaw(toKernelRaw(KERNEL_PRESETS.vert.matrix));
    setBlurDiv(false);
    setOutPos({ r: 0, c: 0 });
    setPlaying(false);
    setScene('house');
    setVisualFilter('vert');
  }, [resetToken]);

  const kernel = useMemo(
    () =>
      kernelRaw.map((row) =>
        row.map((str) => {
          const n = parseFloat(str);
          return Number.isFinite(n) ? n : 0;
        })
      ),
    [kernelRaw]
  );

  const outDim = Math.floor((8 - 3 + 2 * pad) / stride) + 1;
  const safeOutR = outPos.r >= outDim ? 0 : outPos.r;
  const safeOutC = outPos.c >= outDim ? 0 : outPos.c;

  // Auto-slide timer using a single atomic state object
  useEffect(() => {
    if (!playing || mode !== 'math') return;
    const id = window.setInterval(() => {
      setOutPos((prev) => {
        const curR = prev.r >= outDim ? 0 : prev.r;
        const curC = prev.c >= outDim ? 0 : prev.c;
        if (curC + 1 >= outDim) {
          return { r: (curR + 1) % outDim, c: 0 };
        }
        return { r: curR, c: curC + 1 };
      });
    }, 420);
    return () => window.clearInterval(id);
  }, [playing, mode, outDim]);

  const paddedInput = useMemo(() => {
    const N = 8 + 2 * pad;
    const mat = Array.from({ length: N }, () => Array(N).fill(0));
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        mat[r + pad][c + pad] = grid8[r][c];
      }
    }
    return mat;
  }, [grid8, pad]);

  const outputData = useMemo(() => {
    const map: number[][] = [];
    let selectedTerms: string[] = [];
    let selectedRaw = 0;
    let selectedAct = 0;

    for (let or = 0; or < outDim; or++) {
      const row: number[] = [];
      for (let oc = 0; oc < outDim; oc++) {
        const sr = or * stride;
        const sc = oc * stride;
        let sum = 0;
        const localTerms: string[] = [];
        for (let kr = 0; kr < 3; kr++) {
          for (let kc = 0; kc < 3; kc++) {
            const pv = paddedInput[sr + kr][sc + kc];
            const kv = kernel[kr][kc];
            sum += pv * kv;
            if (or === safeOutR && oc === safeOutC) {
              localTerms.push(`(${pv}×${kv})`);
            }
          }
        }
        if (blurDiv) sum = Math.round(sum / 9);
        const act = relu ? Math.max(0, sum) : sum;
        row.push(act);
        if (or === safeOutR && oc === safeOutC) {
          selectedTerms = localTerms;
          selectedRaw = sum;
          selectedAct = act;
        }
      }
      map.push(row);
    }

    return { map, selectedTerms, selectedRaw, selectedAct };
  }, [paddedInput, outDim, stride, kernel, blurDiv, relu, safeOutR, safeOutC]);

  // Draw Visual Filter Lab scenes & apply edge-clamped 2D convolution
  useEffect(() => {
    if (mode !== 'visual') return;
    const srcCanvas = srcCanvasRef.current;
    const outCanvas = outCanvasRef.current;
    if (!srcCanvas || !outCanvas) return;

    const sCtx = srcCanvas.getContext('2d');
    const oCtx = outCanvas.getContext('2d');
    if (!sCtx || !oCtx) return;

    const W = 128;
    const H = 128;
    sCtx.fillStyle = '#0f172a';
    sCtx.fillRect(0, 0, W, H);

    if (scene === 'house') {
      sCtx.fillStyle = '#38bdf8';
      sCtx.fillRect(0, 0, W, 86);
      sCtx.fillStyle = '#facc15';
      sCtx.beginPath();
      sCtx.arc(98, 28, 14, 0, Math.PI * 2);
      sCtx.fill();
      sCtx.fillStyle = '#22c55e';
      sCtx.fillRect(0, 86, W, 42);
      sCtx.fillStyle = '#e2e8f0';
      sCtx.fillRect(28, 56, 56, 44);
      sCtx.fillStyle = '#ef4444';
      sCtx.beginPath();
      sCtx.moveTo(20, 56);
      sCtx.lineTo(56, 26);
      sCtx.lineTo(92, 56);
      sCtx.closePath();
      sCtx.fill();
      sCtx.fillStyle = '#334155';
      sCtx.fillRect(48, 72, 16, 28);
      sCtx.fillStyle = '#0284c7';
      sCtx.fillRect(34, 64, 10, 10);
    } else if (scene === 'cat') {
      sCtx.fillStyle = '#1e293b';
      sCtx.fillRect(0, 0, W, H);
      sCtx.fillStyle = '#f8fafc';
      sCtx.beginPath();
      sCtx.moveTo(32, 46);
      sCtx.lineTo(40, 16);
      sCtx.lineTo(58, 36);
      sCtx.closePath();
      sCtx.fill();
      sCtx.beginPath();
      sCtx.moveTo(96, 46);
      sCtx.lineTo(88, 16);
      sCtx.lineTo(70, 36);
      sCtx.closePath();
      sCtx.fill();
      sCtx.beginPath();
      sCtx.arc(64, 68, 36, 0, Math.PI * 2);
      sCtx.fill();
      sCtx.fillStyle = '#0ea5e9';
      sCtx.beginPath();
      sCtx.arc(50, 62, 6, 0, Math.PI * 2);
      sCtx.fill();
      sCtx.beginPath();
      sCtx.arc(78, 62, 6, 0, Math.PI * 2);
      sCtx.fill();
      sCtx.fillStyle = '#fb7185';
      sCtx.beginPath();
      sCtx.moveTo(60, 74);
      sCtx.lineTo(68, 74);
      sCtx.lineTo(64, 80);
      sCtx.closePath();
      sCtx.fill();
      sCtx.strokeStyle = '#94a3b8';
      sCtx.lineWidth = 2;
      sCtx.beginPath();
      sCtx.moveTo(22, 72);
      sCtx.lineTo(44, 75);
      sCtx.moveTo(22, 82);
      sCtx.lineTo(44, 80);
      sCtx.stroke();
      sCtx.beginPath();
      sCtx.moveTo(106, 72);
      sCtx.lineTo(84, 75);
      sCtx.moveTo(106, 82);
      sCtx.lineTo(84, 80);
      sCtx.stroke();
    } else {
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          sCtx.fillStyle = (x + y) % 2 === 0 ? '#f8fafc' : '#1e293b';
          sCtx.fillRect(x * 16, y * 16, 16, 16);
        }
      }
      sCtx.strokeStyle = '#fbbf24';
      sCtx.lineWidth = 4;
      sCtx.beginPath();
      sCtx.arc(64, 64, 34, 0, Math.PI * 2);
      sCtx.stroke();
    }

    const src = sCtx.getImageData(0, 0, W, H).data;
    const out = oCtx.createImageData(W, H);
    const f = VISUAL_FILTERS[visualFilter];

    const gray = new Float32Array(W * H);
    for (let i = 0; i < W * H; i++) {
      gray[i] = 0.299 * src[i * 4] + 0.587 * src[i * 4 + 1] + 0.114 * src[i * 4 + 2];
    }

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        let sum = 0;
        for (let ky = -1; ky <= 1; ky++) {
          const sy = Math.max(0, Math.min(H - 1, y + ky));
          for (let kx = -1; kx <= 1; kx++) {
            const sx = Math.max(0, Math.min(W - 1, x + kx));
            sum += gray[sy * W + sx] * f.k[ky + 1][kx + 1];
          }
        }
        sum /= f.div;
        let val = f.abs ? Math.abs(sum) : Math.max(0, Math.min(255, sum));
        val = Math.min(255, val);
        const idx = (y * W + x) * 4;
        if (f.abs) {
          out.data[idx] = val * 0.25;
          out.data[idx + 1] = val * 0.9;
          out.data[idx + 2] = val;
        } else {
          out.data[idx] = val;
          out.data[idx + 1] = val;
          out.data[idx + 2] = val;
        }
        out.data[idx + 3] = 255;
      }
    }
    oCtx.putImageData(out, 0, 0);
  }, [mode, scene, visualFilter]);

  const handleSelectKernel = (key: KernelPresetKey) => {
    setKernelPreset(key);
    setKernelRaw(toKernelRaw(KERNEL_PRESETS[key].matrix));
    setBlurDiv(key === 'blur');
  };

  const handleKernelCellChange = (r: number, c: number, raw: string) => {
    setKernelPreset(null);
    setBlurDiv(false);
    setKernelRaw((prev) =>
      prev.map((row, ri) => (ri === r ? row.map((val, ci) => (ci === c ? raw : val)) : [...row]))
    );
  };

  const handleStep = () => {
    if (safeOutC + 1 >= outDim) {
      setOutPos({ r: (safeOutR + 1) % outDim, c: 0 });
    } else {
      setOutPos({ r: safeOutR, c: safeOutC + 1 });
    }
  };

  const winR = safeOutR * stride;
  const winC = safeOutC * stride;
  const N = paddedInput.length;

  return (
    <section
      id="sec-conv"
      className="scroll-mt-20 rounded-2xl border border-slate-800 bg-[#0e1628] p-5 sm:p-6 md:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 pb-6 mb-7 border-b border-slate-800/80">
        <div>
          <p className="text-xs font-mono tracking-wide text-amber-300 mb-1.5">
            Chapter 02 · Feature Extraction
          </p>
          <h2 className="text-2xl md:text-[1.75rem] font-semibold tracking-tight text-slate-50 [text-wrap:balance]">
            Sliding Kernels: How Convolution Finds Patterns
          </h2>
          <p className="mt-2 text-sm md:text-[0.95rem] text-slate-300 max-w-[74ch] leading-relaxed">
            A <strong className="text-slate-100">kernel (filter)</strong> is a tiny 3×3 matrix of
            learnable weights that slides across the image. At every stop, it multiplies overlapping
            pixels by kernel weights and sums them up to produce one number in the{' '}
            <strong className="text-slate-100">Feature Map</strong>.
          </p>
        </div>

        <div
          className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-[#070b15] p-1 shrink-0"
          role="tablist"
          aria-label="Convolution view mode"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'math'}
            onClick={() => setMode('math')}
            className={`whitespace-nowrap shrink-0 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'math'
                ? 'bg-sky-500/20 text-sky-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Micro-Math Grid (8×8)
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'visual'}
            onClick={() => {
              setPlaying(false);
              setMode('visual');
            }}
            className={`whitespace-nowrap shrink-0 rounded-md px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
              mode === 'visual'
                ? 'bg-sky-500/20 text-sky-300'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Visual Filter Lab (128×128)
          </button>
        </div>
      </div>

      {mode === 'math' ? (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-stretch">
          {/* Column 1: Input Grid + Padding/Stride */}
          <div className="rounded-xl border border-slate-800 bg-[#121c33] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <h3 className="text-sm font-semibold text-slate-100">
                  1. Input Grid (with Padding)
                </h3>
                <span className="text-xs font-mono tabular-nums text-sky-300">
                  {pad > 0 ? `${N}×${N} padded` : '8×8'}
                </span>
              </div>

              <div className="mx-auto w-fit max-w-full overflow-x-auto rounded-xl border border-slate-800 bg-[#070b15] p-2">
                <div
                  className="grid gap-1"
                  style={{ gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))` }}
                >
                  {paddedInput.map((row, r) =>
                    row.map((v, c) => {
                      const isPad = pad > 0 && (r === 0 || c === 0 || r === N - 1 || c === N - 1);
                      const inWindow =
                        r >= winR && r < winR + 3 && c >= winC && c < winC + 3;
                      const isCenter = r === winR + 1 && c === winC + 1;

                      return (
                        <div
                          key={`${r}-${c}`}
                          style={
                            !isPad
                              ? {
                                  backgroundColor: `rgb(${v}, ${v}, ${v})`,
                                  color: v > 130 ? '#060a14' : '#94a3b8',
                                }
                              : undefined
                          }
                          className={`grid place-items-center rounded font-mono tabular-nums font-semibold ${
                            N > 8
                              ? 'h-6 w-6 sm:h-[26px] sm:w-[26px] text-[0.55rem]'
                              : 'h-7 w-7 sm:h-8 sm:w-8 text-[0.62rem]'
                          } ${
                            isPad
                              ? 'border border-dashed border-slate-600/70 bg-slate-900/90 text-slate-500'
                              : 'border border-white/10'
                          } ${
                            isCenter
                              ? 'outline-2 outline-sky-400 z-10'
                              : inWindow
                              ? 'outline-2 outline-amber-400 z-10'
                              : ''
                          }`}
                        >
                          {v}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-800/80 space-y-3">
              <div className="flex items-center justify-between gap-4 text-xs">
                <label htmlFor="pad-slider" className="text-slate-300 font-medium">
                  Padding (P):{' '}
                  <strong className="font-mono tabular-nums text-slate-100">{pad} px</strong>
                </label>
                <input
                  id="pad-slider"
                  type="range"
                  min={0}
                  max={1}
                  step={1}
                  value={pad}
                  onChange={(e) => {
                    setPad(parseInt(e.target.value, 10));
                    setOutPos({ r: 0, c: 0 });
                  }}
                  className="w-32 accent-sky-400 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between gap-4 text-xs">
                <label htmlFor="stride-slider" className="text-slate-300 font-medium">
                  Stride (S):{' '}
                  <strong className="font-mono tabular-nums text-slate-100">{stride} px</strong>
                </label>
                <input
                  id="stride-slider"
                  type="range"
                  min={1}
                  max={2}
                  step={1}
                  value={stride}
                  onChange={(e) => {
                    setStride(parseInt(e.target.value, 10));
                    setOutPos({ r: 0, c: 0 });
                  }}
                  className="w-32 accent-sky-400 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between gap-4 text-xs">
                <span className="text-slate-300 font-medium">Apply ReLU max(0, x):</span>
                <button
                  type="button"
                  onClick={() => setRelu((v) => !v)}
                  className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-mono font-semibold transition-colors cursor-pointer ${
                    relu
                      ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-300'
                      : 'border-slate-700 bg-[#080d1a] text-slate-400'
                  }`}
                >
                  {relu ? 'ReLU: ON' : 'ReLU: OFF'}
                </button>
              </div>
            </div>
          </div>

          {/* Column 2: 3x3 Kernel + Arithmetic */}
          <div className="rounded-xl border border-slate-800 bg-[#121c33] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <h3 className="text-sm font-semibold text-slate-100">2. 3×3 Convolution Kernel</h3>
                <span className="text-xs font-mono text-amber-300">Editable</span>
              </div>

              <div className="flex flex-wrap gap-1.5 mb-4">
                {KERNEL_BUTTONS.map((btn) => (
                  <button
                    key={btn.key}
                    type="button"
                    onClick={() => handleSelectKernel(btn.key)}
                    className={`whitespace-nowrap shrink-0 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      kernelPreset === btn.key
                        ? 'border-sky-400/70 bg-sky-500/15 text-sky-200'
                        : 'border-slate-700 bg-[#080d1a] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-3 gap-2 w-fit mx-auto my-3">
                {kernelRaw.map((row, r) =>
                  row.map((val, c) => (
                    <input
                      key={`${r}-${c}`}
                      type="number"
                      step="any"
                      aria-label={`Kernel weight row ${r + 1} column ${c + 1}`}
                      value={val}
                      onChange={(e) => handleKernelCellChange(r, c, e.target.value)}
                      onBlur={() => {
                        if (val === '' || val === '-' || Number.isNaN(parseFloat(val))) {
                          handleKernelCellChange(r, c, '0');
                        }
                      }}
                      className="h-11 w-14 rounded-lg border border-slate-700 bg-[#070b15] text-center font-mono tabular-nums text-sm font-bold text-amber-300 focus:border-amber-400 focus:outline-none"
                    />
                  ))
                )}
              </div>

              <div className="flex items-center justify-center gap-2 mt-4">
                <button
                  type="button"
                  onClick={() => setPlaying((p) => !p)}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-sky-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-sky-400 transition-colors cursor-pointer"
                >
                  {playing ? (
                    <>
                      <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                      Pause
                    </>
                  ) : (
                    <>
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      Auto-Slide
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleStep}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-700 bg-[#080d1a] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-sky-400/60 transition-colors cursor-pointer"
                >
                  Step
                  <StepForward className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="mt-4 rounded-lg border border-slate-800 bg-[#070b15] p-3.5 font-mono tabular-nums text-[0.74rem] leading-relaxed text-slate-300 overflow-x-auto">
              <div className="text-amber-300 font-semibold mb-1">
                Window @ Output ({safeOutR}, {safeOutC}):
              </div>
              <div>{outputData.selectedTerms.slice(0, 3).join(' + ')}</div>
              <div>+ {outputData.selectedTerms.slice(3, 6).join(' + ')}</div>
              <div>+ {outputData.selectedTerms.slice(6, 9).join(' + ')}</div>
              <div className="mt-1.5 pt-1.5 border-t border-slate-800">
                Raw Sum = <strong className="text-slate-100">{outputData.selectedRaw}</strong>
                {relu && (
                  <>
                    {' '}
                    → ReLU = <strong className="text-emerald-300">{outputData.selectedAct}</strong>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Column 3: Output Feature Map */}
          <div className="rounded-xl border border-slate-800 bg-[#121c33] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <h3 className="text-sm font-semibold text-slate-100">3. Output Feature Map</h3>
                <span className="text-xs font-mono tabular-nums text-emerald-300">
                  {outDim}×{outDim}
                </span>
              </div>

              <div className="mx-auto w-fit max-w-full overflow-x-auto rounded-xl border border-slate-800 bg-[#070b15] p-2">
                <div
                  className="grid gap-1"
                  style={{ gridTemplateColumns: `repeat(${outDim}, minmax(0, 1fr))` }}
                >
                  {outputData.map.map((row, or) =>
                    row.map((act, oc) => {
                      const isSel = or === safeOutR && oc === safeOutC;
                      const norm = Math.min(1, Math.abs(act) / 500);
                      const bg =
                        act > 0
                          ? `rgba(56, 189, 248, ${0.18 + norm * 0.82})`
                          : act < 0
                          ? `rgba(251, 113, 133, ${0.18 + norm * 0.82})`
                          : '#0b1222';
                      const fg =
                        act > 0
                          ? norm > 0.55
                            ? '#060a14'
                            : '#e2e8f0'
                          : act < 0
                          ? '#ffe4e6'
                          : '#64748b';

                      return (
                        <button
                          key={`${or}-${oc}`}
                          type="button"
                          onClick={() => setOutPos({ r: or, c: oc })}
                          style={{ backgroundColor: bg, color: fg }}
                          aria-label={`Output feature map row ${or} column ${oc} value ${Math.round(act)}`}
                          className={`rounded font-mono tabular-nums font-semibold grid place-items-center cursor-pointer transition-transform hover:scale-105 ${
                            outDim >= 8
                              ? 'h-7 w-7 sm:h-8 sm:w-8 text-[0.6rem]'
                              : 'h-8 w-8 sm:h-9 sm:w-9 text-[0.66rem]'
                          } ${
                            isSel
                              ? 'outline-2 outline-emerald-400 scale-105 z-10'
                              : 'border border-white/10'
                          }`}
                        >
                          {Math.round(act)}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-3">
              <div className="rounded-lg border border-slate-800 bg-[#070b15] px-3.5 py-2.5 font-mono tabular-nums text-xs text-slate-300">
                O = ⌊(W − K + 2P) / S⌋ + 1 = ⌊(8 − 3 + 2·{pad}) / {stride}⌋ + 1 ={' '}
                <strong className="text-emerald-300">{outDim}</strong>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                Click any output cell to inspect its 3×3 receptive window. Positive values glow
                cyan; negative values (rose) are clipped to 0 when ReLU is active.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* Scene Selector */}
          <div className="rounded-xl border border-slate-800 bg-[#121c33] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <h3 className="text-base font-semibold text-slate-100">
                  Select Visual Scene (128×128)
                </h3>
                <span className="text-xs font-mono text-sky-300">Source Image</span>
              </div>

              <div className="flex flex-wrap gap-2 mb-5">
                {SCENE_BUTTONS.map((btn) => (
                  <button
                    key={btn.key}
                    type="button"
                    onClick={() => setScene(btn.key)}
                    className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      scene === btn.key
                        ? 'border-sky-400/70 bg-sky-500/15 text-sky-200'
                        : 'border-slate-700 bg-[#080d1a] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            </div>

            <canvas
              ref={srcCanvasRef}
              width={128}
              height={128}
              className="pixelated-canvas mx-auto w-full max-w-[260px] aspect-square rounded-xl border border-slate-700 bg-[#070b15]"
            />

            <p className="mt-4 text-xs text-slate-400 text-center">
              Procedural 128×128 RGB canvas converted to luminance for 2D spatial filtering.
            </p>
          </div>

          {/* Real-Time Feature Map Output */}
          <div className="rounded-xl border border-slate-800 bg-[#121c33] p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-4">
                <h3 className="text-base font-semibold text-slate-100">
                  Real-Time Feature Map Output
                </h3>
                <span className="text-xs font-mono text-emerald-300">
                  {VISUAL_FILTERS[visualFilter].label}
                </span>
              </div>

              <div className="flex flex-wrap gap-2 mb-5">
                {FILTER_BUTTONS.map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setVisualFilter(key)}
                    className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                      visualFilter === key
                        ? 'border-sky-400/70 bg-sky-500/15 text-sky-200'
                        : 'border-slate-700 bg-[#080d1a] text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {VISUAL_FILTERS[key].buttonLabel}
                  </button>
                ))}
              </div>
            </div>

            <canvas
              ref={outCanvasRef}
              width={128}
              height={128}
              className="pixelated-canvas mx-auto w-full max-w-[260px] aspect-square rounded-xl border border-slate-700 bg-[#070b15]"
            />

            <p className="mt-4 text-xs text-slate-400 text-center leading-relaxed">
              Edge filters highlight boundaries while suppressing flat regions. In a real CNN,
              backpropagation automatically discovers kernels like these.
            </p>
          </div>
        </div>
      )}
    </section>
  );
};
