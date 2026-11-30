import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PIPELINE_STAGES } from '../data/presets';

interface HierarchyChapterProps {
  resetToken: number;
}

const INITIAL_POOL: number[][] = [
  [12, 85, 20, 40],
  [30, 14, 92, 10],
  [5, 19, 64, 70],
  [44, 60, 12, 33],
];

const QUAD_STYLES = [
  'bg-sky-500/20 border-sky-400/25',
  'bg-emerald-500/20 border-emerald-400/25',
  'bg-amber-500/20 border-amber-400/25',
  'bg-violet-500/20 border-violet-400/25',
];

export const HierarchyChapter: React.FC<HierarchyChapterProps> = ({ resetToken }) => {
  const [poolMat, setPoolMat] = useState<number[][]>(() => INITIAL_POOL.map((r) => [...r]));
  const [poolMode, setPoolMode] = useState<'max' | 'avg'>('max');
  const [stageIdx, setStageIdx] = useState<number>(0);
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (resetToken === 0) return;
    setPoolMat(INITIAL_POOL.map((r) => [...r]));
    setPoolMode('max');
    setStageIdx(0);
  }, [resetToken]);

  const { pooled, maxPositions } = useMemo(() => {
    const out: number[][] = [
      [0, 0],
      [0, 0],
    ];
    const winners = new Set<string>();
    for (let qr = 0; qr < 2; qr++) {
      for (let qc = 0; qc < 2; qc++) {
        const vals = [
          { r: qr * 2, c: qc * 2, v: poolMat[qr * 2][qc * 2] },
          { r: qr * 2, c: qc * 2 + 1, v: poolMat[qr * 2][qc * 2 + 1] },
          { r: qr * 2 + 1, c: qc * 2, v: poolMat[qr * 2 + 1][qc * 2] },
          { r: qr * 2 + 1, c: qc * 2 + 1, v: poolMat[qr * 2 + 1][qc * 2 + 1] },
        ];
        if (poolMode === 'max') {
          const best = vals.reduce((a, b) => (b.v > a.v ? b : a), vals[0]);
          out[qr][qc] = best.v;
          winners.add(`${best.r},${best.c}`);
        } else {
          out[qr][qc] = Math.round(vals.reduce((s, x) => s + x.v, 0) / 4);
        }
      }
    }
    return { pooled: out, maxPositions: winners };
  }, [poolMat, poolMode]);

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#0b1222';
    ctx.fillRect(0, 0, 96, 96);

    if (stageIdx === 0) {
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(0, 0, 96, 55);
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath();
      ctx.arc(48, 54, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.arc(40, 50, 4, 0, Math.PI * 2);
      ctx.arc(56, 50, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (stageIdx === 1) {
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      for (let i = 12; i < 90; i += 18) {
        ctx.beginPath();
        ctx.moveTo(i, 14);
        ctx.lineTo(i + 10, 82);
        ctx.stroke();
      }
    } else if (stageIdx === 2) {
      ctx.strokeStyle = '#a78bfa';
      ctx.lineWidth = 2.5;
      for (let y = 20; y <= 76; y += 28) {
        for (let x = 20; x <= 76; x += 28) {
          ctx.beginPath();
          ctx.arc(x, y, 10, 0, Math.PI * 1.5);
          ctx.stroke();
        }
      }
    } else if (stageIdx === 3) {
      ctx.strokeStyle = '#fb7185';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(22, 42);
      ctx.lineTo(34, 16);
      ctx.lineTo(48, 38);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(74, 42);
      ctx.lineTo(62, 16);
      ctx.lineTo(48, 38);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(38, 56, 7, 0, Math.PI * 2);
      ctx.arc(58, 56, 7, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      ctx.fillStyle = '#34d399';
      [76, 30, 16, 8].forEach((h, i) => ctx.fillRect(14 + i * 20, 86 - h, 12, h));
    }
  }, [stageIdx]);

  const activeStage = PIPELINE_STAGES[stageIdx];

  return (
    <section
      id="sec-hierarchy"
      className="scroll-mt-20 rounded-2xl border border-slate-800 bg-[#0e1628] p-6 md:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 pb-6 mb-7 border-b border-slate-800/80">
        <div>
          <p className="text-xs font-mono tracking-wide text-amber-300 mb-1.5">
            Chapter 03 · Spatial Hierarchy
          </p>
          <h2 className="text-2xl md:text-[1.75rem] font-semibold tracking-tight text-slate-50 [text-wrap:balance]">
            Pooling &amp; How CNNs Build Concepts Layer by Layer
          </h2>
          <p className="mt-2 text-sm md:text-[0.95rem] text-slate-300 max-w-[74ch] leading-relaxed">
            As feature maps flow deeper, <strong className="text-slate-100">Pooling</strong>{' '}
            downsamples spatial resolution so later 3×3 kernels see a much larger{' '}
            <em>receptive field</em>—combining simple edges into textures, object parts, and final
            class probabilities.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-6 items-stretch">
        {/* Left: 2x2 Pooling Explorer */}
        <div className="rounded-xl border border-slate-800 bg-[#121c33] p-5 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <h3 className="text-base font-semibold text-slate-100">
                2×2 Pooling Explorer (4×4 → 2×2)
              </h3>
              <div className="inline-flex items-center gap-1 rounded-lg border border-slate-800 bg-[#070b15] p-1">
                <button
                  type="button"
                  onClick={() => setPoolMode('max')}
                  className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    poolMode === 'max'
                      ? 'bg-sky-500/20 text-sky-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Max Pool
                </button>
                <button
                  type="button"
                  onClick={() => setPoolMode('avg')}
                  className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                    poolMode === 'avg'
                      ? 'bg-sky-500/20 text-sky-300'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  Avg Pool
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-around gap-4 py-2">
              <div>
                <div className="text-xs text-slate-400 text-center mb-2">Feature Map (4×4)</div>
                <div className="rounded-xl border border-slate-800 bg-[#070b15] p-2">
                  <div className="grid grid-cols-4 gap-1">
                    {poolMat.map((row, r) =>
                      row.map((val, c) => {
                        const qIdx = Math.floor(r / 2) * 2 + Math.floor(c / 2);
                        const isWinner = poolMode === 'max' && maxPositions.has(`${r},${c}`);
                        return (
                          <div
                            key={`${r}-${c}`}
                            className={`h-10 w-10 rounded border font-mono tabular-nums text-xs grid place-items-center text-slate-100 ${
                              QUAD_STYLES[qIdx]
                            } ${isWinner ? 'outline-2 outline-amber-400 font-bold' : 'font-medium'}`}
                          >
                            {val}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>

              <div className="text-2xl font-bold text-sky-400" aria-hidden="true">
                →
              </div>

              <div>
                <div className="text-xs text-slate-400 text-center mb-2">Pooled Output (2×2)</div>
                <div className="rounded-xl border border-slate-800 bg-[#070b15] p-2">
                  <div className="grid grid-cols-2 gap-1.5">
                    {pooled.map((row, r) =>
                      row.map((val, c) => {
                        const qIdx = r * 2 + c;
                        return (
                          <div
                            key={`${r}-${c}`}
                            className={`h-12 w-12 rounded border font-mono tabular-nums text-sm font-bold grid place-items-center text-slate-50 ${QUAD_STYLES[qIdx]}`}
                          >
                            {val}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 flex justify-center">
              <button
                type="button"
                onClick={() =>
                  setPoolMat(
                    Array.from({ length: 4 }, () =>
                      Array.from({ length: 4 }, () => Math.floor(Math.random() * 99))
                    )
                  )
                }
                className="whitespace-nowrap shrink-0 rounded-lg border border-slate-700 bg-[#080d1a] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-sky-400/60 transition-colors cursor-pointer"
              >
                Randomize Values
              </button>
            </div>
          </div>

          <p className="mt-4 text-xs text-slate-400 leading-relaxed">
            <strong className="text-slate-200">Max Pooling</strong> keeps the strongest feature
            activation in each 2×2 quadrant (giving slight shift invariance).{' '}
            <strong className="text-slate-200">Average Pooling</strong> blends them—often used as{' '}
            <em>Global Average Pooling</em> right before ResNet&apos;s classifier.
          </p>
        </div>

        {/* Right: Receptive Field & Stage Inspector */}
        <div className="rounded-xl border border-slate-800 bg-[#121c33] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="text-base font-semibold text-slate-100">
                Interactive Layer-by-Layer Hierarchy
              </h3>
              <span className="text-xs font-mono text-violet-300">Select Stage Below</span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <strong className="text-base text-sky-300">{activeStage.name}</strong>
              <span className="text-xs font-mono tabular-nums text-amber-300">
                {activeStage.rf}
              </span>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed mb-5">{activeStage.desc}</p>
          </div>

          <div className="flex items-center gap-4 rounded-xl border border-slate-800 bg-[#070b15] p-4">
            <canvas
              ref={previewCanvasRef}
              width={96}
              height={96}
              className="pixelated-canvas h-22 w-22 shrink-0 rounded-lg border border-slate-800"
            />

            {activeStage.isSoftmax ? (
              <div className="flex-1 space-y-2 text-xs font-mono tabular-nums">
                <div className="flex items-center gap-2">
                  <span className="w-12 text-slate-200">Cat</span>
                  <div className="flex-1 h-2 rounded-full bg-slate-900 overflow-hidden">
                    <div className="h-full w-[88%] rounded-full bg-gradient-to-r from-sky-400 to-emerald-400" />
                  </div>
                  <span className="text-emerald-300">88%</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-12 text-slate-300">Fox</span>
                  <div className="flex-1 h-2 rounded-full bg-slate-900 overflow-hidden">
                    <div className="h-full w-[9%] rounded-full bg-amber-400" />
                  </div>
                  <span className="text-amber-300">9%</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-12 text-slate-400">House</span>
                  <div className="flex-1 h-2 rounded-full bg-slate-900 overflow-hidden">
                    <div className="h-full w-[3%] rounded-full bg-rose-400" />
                  </div>
                  <span className="text-rose-300">3%</span>
                </div>
              </div>
            ) : (
              <div className="flex-1 text-xs leading-relaxed text-slate-300">
                <div>
                  Resolution:{' '}
                  <strong className="font-mono tabular-nums text-slate-100">
                    {activeStage.resolution}
                  </strong>
                </div>
                <div className="mt-1 text-slate-400">{activeStage.note}</div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 5-Stage Pipeline Selector */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
        {PIPELINE_STAGES.map((stage) => {
          const isActive = stage.id === stageIdx;
          const accentText =
            stage.accent === 'sky'
              ? 'text-sky-300'
              : stage.accent === 'amber'
              ? 'text-amber-300'
              : stage.accent === 'violet'
              ? 'text-violet-300'
              : stage.accent === 'rose'
              ? 'text-rose-300'
              : 'text-emerald-300';

          return (
            <button
              key={stage.id}
              type="button"
              onClick={() => setStageIdx(stage.id)}
              className={`text-left rounded-xl border p-4 flex flex-col justify-between gap-3 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400 ${
                isActive
                  ? 'border-sky-400 bg-[#192644] -translate-y-0.5'
                  : 'border-slate-800 bg-[#121c33] hover:border-slate-600'
              }`}
            >
              <div>
                <div className={`text-xs font-mono font-semibold ${accentText}`}>{stage.tag}</div>
                <div className="mt-1 text-sm font-semibold text-slate-100">{stage.shortTitle}</div>
                <div className="mt-0.5 text-xs text-slate-400">{stage.shortShape}</div>
              </div>
              <div className={`text-xs font-mono tabular-nums ${accentText}`}>{stage.rfShort}</div>
            </button>
          );
        })}
      </div>
    </section>
  );
};
