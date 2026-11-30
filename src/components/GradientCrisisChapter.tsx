import React, { useEffect, useMemo, useRef, useState } from 'react';

interface GradientCrisisChapterProps {
  resetToken: number;
}

export const GradientCrisisChapter: React.FC<GradientCrisisChapterProps> = ({ resetToken }) => {
  const [simArch, setSimArch] = useState<'plain' | 'resnet'>('plain');
  const [depth, setDepth] = useState<number>(24);
  const [alpha, setAlpha] = useState<number>(0.82);
  const [chartMode, setChartMode] = useState<'plain' | 'both'>('plain');
  const chartRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (resetToken === 0) return;
    setSimArch('plain');
    setDepth(24);
    setAlpha(0.82);
    setChartMode('plain');
  }, [resetToken]);

  const grads = useMemo(() => {
    const arr: number[] = [];
    for (let l = 1; l <= depth; l++) {
      const distFromEnd = depth - l;
      if (simArch === 'plain') {
        arr.push(Math.pow(alpha, distFromEnd));
      } else {
        arr.push(Math.min(1.0, 0.72 + 0.28 * Math.pow(alpha, distFromEnd)));
      }
    }
    return arr;
  }, [depth, alpha, simArch]);

  const firstGrad = grads[0] ?? 1;

  useEffect(() => {
    const canvas = chartRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    const padL = 48;
    const padR = 20;
    const padT = 18;
    const padB = 34;
    const pw = W - padL - padR;
    const ph = H - padT - padB;

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 1;
    ctx.font = '11px "IBM Plex Mono", monospace';
    ctx.fillStyle = '#94a3b8';

    [0, 5, 10, 15, 20].forEach((err) => {
      const y = padT + ph * (1 - err / 22);
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(W - padR, y);
      ctx.stroke();
      ctx.fillText(`${err}%`, 8, y + 4);
    });

    ctx.fillText('Training Iterations →', padL + pw / 2 - 64, H - 8);

    function plotCurve(points: number[], color: string, dashed = false) {
      if (!ctx) return;
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.6;
      if (dashed) ctx.setLineDash([6, 4]);
      ctx.beginPath();
      points.forEach((err, i) => {
        const x = padL + (i / (points.length - 1)) * pw;
        const y = padT + ph * (1 - err / 22);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
      ctx.restore();
    }

    const plain20 = [19.5, 15.2, 12.1, 10.2, 8.9, 6.2, 5.4, 4.9, 4.7];
    const plain56 = [20.5, 17.6, 15.1, 13.4, 12.0, 9.5, 8.6, 8.1, 7.8];
    const res20 = [19.0, 14.5, 11.4, 9.6, 8.2, 5.6, 4.8, 4.3, 4.1];
    const res56 = [18.5, 13.0, 9.8, 7.9, 6.5, 3.8, 2.9, 2.5, 2.3];

    plotCurve(plain20, '#38bdf8', true);
    plotCurve(plain56, '#fb7185', false);

    if (chartMode === 'both') {
      plotCurve(res20, '#a78bfa', true);
      plotCurve(res56, '#34d399', false);
    }
  }, [chartMode]);

  return (
    <section
      id="sec-vanishing"
      className="scroll-mt-20 rounded-2xl border border-slate-800 bg-[#0e1628] p-5 sm:p-6 md:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 pb-6 mb-7 border-b border-slate-800/80">
        <div>
          <p className="text-xs font-mono tracking-wide text-amber-300 mb-1.5">
            Chapter 04 · The Depth Paradox (2014–2015)
          </p>
          <h2 className="text-2xl md:text-[1.75rem] font-semibold tracking-tight text-slate-50 [text-wrap:balance]">
            Why Couldn&apos;t We Just Stack 100 CNN Layers?
          </h2>
          <p className="mt-2 text-sm md:text-[0.95rem] text-slate-300 max-w-[74ch] leading-relaxed">
            Intuitively, deeper networks should always perform at least as well as shallower ones.
            In reality, plain deep networks suffered from{' '}
            <strong className="text-slate-100">vanishing gradients</strong> and the surprising{' '}
            <strong className="text-slate-100">degradation problem</strong>: a 56-layer plain CNN
            had <em>higher</em> training error than a 20-layer one!
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        {/* Left: Gradient Flow Simulator */}
        <div className="rounded-xl border border-slate-800 bg-[#121c33] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="text-base font-semibold text-slate-100">
                Backpropagation Gradient Flow Simulator
              </h3>
              <span
                className={`text-xs font-mono font-semibold whitespace-nowrap ${
                  simArch === 'plain' ? 'text-rose-300' : 'text-emerald-300'
                }`}
              >
                {simArch === 'plain' ? '▲ Plain CNN' : '● ResNet'}
              </span>
            </div>

            <div className="flex flex-wrap gap-2 mb-5">
              <button
                type="button"
                onClick={() => setSimArch('plain')}
                className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  simArch === 'plain'
                    ? 'border-sky-400/70 bg-sky-500/15 text-sky-200'
                    : 'border-slate-700 bg-[#080d1a] text-slate-300 hover:border-slate-500'
                }`}
              >
                Plain CNN (No Skips)
              </button>
              <button
                type="button"
                onClick={() => setSimArch('resnet')}
                className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  simArch === 'resnet'
                    ? 'border-emerald-400/70 bg-emerald-500/15 text-emerald-200'
                    : 'border-slate-700 bg-[#080d1a] text-slate-300 hover:border-slate-500'
                }`}
              >
                ResNet (With Skip Connections)
              </button>
            </div>

            <div className="space-y-3 mb-4">
              <div className="flex items-center justify-between gap-4 text-xs">
                <label htmlFor="depth-slider" className="text-slate-300 font-medium">
                  Network Depth:{' '}
                  <strong className="font-mono tabular-nums text-slate-100">{depth} layers</strong>
                </label>
                <input
                  id="depth-slider"
                  type="range"
                  min={6}
                  max={50}
                  step={2}
                  value={depth}
                  onChange={(e) => setDepth(parseInt(e.target.value, 10))}
                  className="w-40 sm:w-44 accent-sky-400 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between gap-4 text-xs">
                <label htmlFor="alpha-slider" className="text-slate-300 font-medium">
                  Per-Layer Factor (α):{' '}
                  <strong className="font-mono tabular-nums text-slate-100">
                    {alpha.toFixed(2)}
                  </strong>
                </label>
                <input
                  id="alpha-slider"
                  type="range"
                  min={0.6}
                  max={0.98}
                  step={0.02}
                  value={alpha}
                  onChange={(e) => setAlpha(parseFloat(e.target.value))}
                  className="w-40 sm:w-44 accent-sky-400 cursor-pointer"
                />
              </div>
            </div>

            <div className="flex justify-between text-[0.75rem] text-slate-400 mb-1.5">
              <span>← Early Layers (L1)</span>
              <span>Backwards Gradient ← Output (L{depth})</span>
            </div>

            <div className="flex items-end gap-[3px] rounded-xl border border-slate-800 bg-[#070b15] p-3 min-h-[108px]">
              {grads.map((g, i) => {
                const pct = Math.round(g * 100);
                const barColor =
                  simArch === 'plain'
                    ? g < 0.08
                      ? '#fb7185'
                      : g < 0.35
                      ? '#fbbf24'
                      : '#38bdf8'
                    : '#34d399';

                return (
                  <div
                    key={i}
                    title={`Layer ${i + 1}: Relative Gradient = ${(g * 100).toFixed(2)}%`}
                    style={{
                      background: `linear-gradient(to top, ${barColor} ${pct}%, #0d1528 ${pct}%)`,
                    }}
                    className="min-w-[4px] flex-1 h-20 rounded-[3px] border border-white/10"
                  />
                );
              })}
            </div>
            <div className="flex justify-between font-mono tabular-nums text-[0.68rem] text-slate-400 mt-1.5 px-1">
              <span>L1 ({(firstGrad * 100).toFixed(1)}%)</span>
              <span>L{Math.round(depth / 2)}</span>
              <span>L{depth} (100%)</span>
            </div>
          </div>

          <div className="mt-4 space-y-3">
            <div className="rounded-lg border border-slate-800 bg-[#070b15] px-3.5 py-2.5 font-mono tabular-nums text-xs text-slate-300">
              {simArch === 'plain' ? (
                <>
                  Layer 1 Gradient = α<sup>{depth - 1}</sup> = {alpha.toFixed(2)}
                  <sup>{depth - 1}</sup> ={' '}
                  <strong className="text-rose-300">{(firstGrad * 100).toFixed(4)}%</strong>
                </>
              ) : (
                <>
                  Layer 1 Gradient (via Identity Highway) ={' '}
                  <strong className="text-emerald-300">{(firstGrad * 100).toFixed(1)}%</strong>
                </>
              )}
            </div>

            <div
              className={`rounded-xl border px-4 py-3 text-xs leading-relaxed ${
                simArch === 'plain'
                  ? 'border-rose-500/30 bg-rose-500/10 text-rose-100'
                  : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-100'
              }`}
            >
              {simArch === 'plain' ? (
                firstGrad < 0.05 ? (
                  <>
                    <strong>▲ Vanishing Gradient Alert:</strong> By Layer 1, only{' '}
                    <span className="font-mono tabular-nums">
                      {(firstGrad * 100).toFixed(3)}%
                    </span>{' '}
                    of the error signal survives. Early edge detectors stop learning.
                  </>
                ) : (
                  <>
                    <strong>▲ Signal Weakening:</strong> Signal decays exponentially with depth.
                    Increase depth past 24 layers to watch early layers go dark.
                  </>
                )
              ) : (
                <>
                  <strong>● Identity Highway Active:</strong> Because{' '}
                  <code className="font-mono">∂(F(x)+x)/∂x = ∂F/∂x + 1</code>, the{' '}
                  <strong>+1</strong> term lets gradients flow directly back to Layer 1 without
                  decaying to zero.
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right: Training Error Degradation Chart */}
        <div className="rounded-xl border border-slate-800 bg-[#121c33] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="text-base font-semibold text-slate-100">
                The Degradation Phenomenon (He et al., 2015)
              </h3>
              <span className="text-xs font-mono text-emerald-300 whitespace-nowrap">
                Training Error %
              </span>
            </div>

            <div className="flex flex-wrap gap-2 mb-4">
              <button
                type="button"
                onClick={() => setChartMode('plain')}
                className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  chartMode === 'plain'
                    ? 'border-sky-400/70 bg-sky-500/15 text-sky-200'
                    : 'border-slate-700 bg-[#080d1a] text-slate-300 hover:border-slate-500'
                }`}
              >
                Show Plain Net Crisis
              </button>
              <button
                type="button"
                onClick={() => setChartMode('both')}
                className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  chartMode === 'both'
                    ? 'border-emerald-400/70 bg-emerald-500/15 text-emerald-200'
                    : 'border-slate-700 bg-[#080d1a] text-slate-300 hover:border-slate-500'
                }`}
              >
                Compare With ResNet
              </button>
            </div>

            {/* Clean non-overlapping HTML legend */}
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mb-2.5 text-xs">
              <span className="inline-flex items-center gap-1.5 text-sky-300">
                <span className="inline-block w-4 border-t-2 border-dashed border-sky-400" />
                Plain-20 (Lower error)
              </span>
              <span className="inline-flex items-center gap-1.5 text-rose-300">
                <span className="inline-block w-4 border-t-2 border-rose-400" />
                Plain-56 (Degraded)
              </span>
              {chartMode === 'both' && (
                <>
                  <span className="inline-flex items-center gap-1.5 text-violet-300">
                    <span className="inline-block w-4 border-t-2 border-dashed border-violet-400" />
                    ResNet-20
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-emerald-300">
                    <span className="inline-block w-4 border-t-2 border-emerald-400" />
                    ResNet-56 (Best)
                  </span>
                </>
              )}
            </div>

            <canvas
              ref={chartRef}
              width={540}
              height={245}
              className="w-full h-auto rounded-xl border border-slate-800 bg-[#070b15]"
            />
          </div>

          <p className="mt-4 text-xs md:text-sm text-slate-300 leading-relaxed">
            Look closely: on <strong className="text-slate-100">Plain Networks</strong>, the
            56-layer curve sits <em>above</em> (worse than) the 20-layer curve—not because of
            overfitting, because this is <strong className="text-slate-100">training error</strong>!
            Optimization itself gets stuck. Adding skip connections flips the result: 56-layer
            ResNet cleanly beats 20-layer ResNet.
          </p>
        </div>
      </div>
    </section>
  );
};
