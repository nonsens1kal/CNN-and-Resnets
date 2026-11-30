import React, { useEffect, useRef, useState } from 'react';

interface ResNetSandboxChapterProps {
  resetToken: number;
}

export const ResNetSandboxChapter: React.FC<ResNetSandboxChapterProps> = ({ resetToken }) => {
  const [xVal, setXVal] = useState<number>(1.5);
  const [fxVal, setFxVal] = useState<number>(0.3);
  const [lambda, setLambda] = useState<number>(0.6);
  const [blockType, setBlockType] = useState<'basic' | 'bottleneck'>('bottleneck');

  const visXRef = useRef<HTMLCanvasElement | null>(null);
  const visFxRef = useRef<HTMLCanvasElement | null>(null);
  const visHxRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (resetToken === 0) return;
    setXVal(1.5);
    setFxVal(0.3);
    setLambda(0.6);
    setBlockType('bottleneck');
  }, [resetToken]);

  useEffect(() => {
    const cX = visXRef.current?.getContext('2d');
    const cFx = visFxRef.current?.getContext('2d');
    const cHx = visHxRef.current?.getContext('2d');
    if (!cX || !cFx || !cHx) return;

    const W = 96;
    const H = 96;
    const imgX = cX.createImageData(W, H);
    const imgFx = cFx.createImageData(W, H);
    const imgHx = cHx.createImageData(W, H);

    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const dx = x - 48;
        const dy = y - 48;
        const r = Math.sqrt(dx * dx + dy * dy);
        const base = Math.max(0, 210 - r * 3.8);
        const ring = Math.exp(-Math.pow(r - 28, 2) / 14) * 140;
        const detail = ring + Math.sin(x * 0.45) * Math.cos(y * 0.45) * 45;

        const idx = (y * W + x) * 4;
        imgX.data[idx] = base * 0.6;
        imgX.data[idx + 1] = base * 0.9;
        imgX.data[idx + 2] = base;
        imgX.data[idx + 3] = 255;

        const fVis = Math.max(0, Math.min(255, 80 + detail * lambda));
        imgFx.data[idx] = fVis;
        imgFx.data[idx + 1] = fVis * 0.78;
        imgFx.data[idx + 2] = 20;
        imgFx.data[idx + 3] = 255;

        const combined = Math.max(0, Math.min(255, base + detail * lambda));
        imgHx.data[idx] = combined * 0.65;
        imgHx.data[idx + 1] = combined * 0.95;
        imgHx.data[idx + 2] = combined;
        imgHx.data[idx + 3] = 255;
      }
    }

    cX.putImageData(imgX, 0, 0);
    cFx.putImageData(imgFx, 0, 0);
    cHx.putImageData(imgHx, 0, 0);
  }, [lambda]);

  const rawH = xVal + fxVal;
  const out = Math.max(0, rawH);

  // Parameter comparison math (256 -> 256 channels)
  const basicConv = 3 * 3 * 256 * 256;
  const basicTotal = basicConv * 2;
  const bottle1 = 1 * 1 * 256 * 64;
  const bottle2 = 3 * 3 * 64 * 64;
  const bottle3 = 1 * 1 * 64 * 256;
  const bottleTotal = bottle1 + bottle2 + bottle3;

  return (
    <section
      id="sec-resnet"
      className="scroll-mt-20 rounded-2xl border border-slate-800 bg-[#0e1628] p-6 md:p-8"
    >
      <div className="flex flex-wrap items-start justify-between gap-4 pb-6 mb-7 border-b border-slate-800/80">
        <div>
          <p className="text-xs font-mono tracking-wide text-amber-300 mb-1.5">
            Chapter 05 · The Breakthrough
          </p>
          <h2 className="text-2xl md:text-[1.75rem] font-semibold tracking-tight text-slate-50 [text-wrap:balance]">
            Inside a ResNet Block: Learning the Residual F(x) = H(x) − x
          </h2>
          <p className="mt-2 text-sm md:text-[0.95rem] text-slate-300 max-w-[74ch] leading-relaxed">
            Instead of forcing stacked convolutional layers to synthesize the entire desired output{' '}
            <strong className="text-slate-100">H(x)</strong> from scratch, ResNet adds an{' '}
            <strong className="text-slate-100">Identity Skip Connection</strong> so the layers only
            learn the small tweak (the <em>residual</em>) <strong className="text-slate-100">F(x)</strong>{' '}
            needed on top of the input <strong className="text-slate-100">x</strong>.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
        {/* Left: Interactive Residual Block Sandbox */}
        <div className="rounded-xl border border-slate-800 bg-[#121c33] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <h3 className="text-base font-semibold text-slate-100">
                Interactive Residual Block Sandbox
              </h3>
              <span className="text-xs font-mono text-emerald-300">H(x) = ReLU(F(x) + x)</span>
            </div>

            <svg
              viewBox="0 0 480 245"
              className="w-full h-auto rounded-xl border border-slate-800 bg-[#070b15]"
              role="img"
              aria-label="Interactive ResNet residual block circuit diagram"
            >
              <defs>
                <marker id="res-arr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                  <path d="M0,0 L6,3 L0,6 Z" fill="#38bdf8" />
                </marker>
                <marker id="res-arr-g" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                  <path d="M0,0 L6,3 L0,6 Z" fill="#34d399" />
                </marker>
                <marker id="res-arr-v" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                  <path d="M0,0 L6,3 L0,6 Z" fill="#a78bfa" />
                </marker>
              </defs>

              {/* Input x */}
              <rect x="16" y="94" width="68" height="46" rx="8" fill="#131e36" stroke="#34d399" strokeWidth="1.8" />
              <text x="50" y="113" fill="#34d399" fontSize="11.5" textAnchor="middle" fontWeight="700">
                Input x
              </text>
              <text x="50" y="130" fill="#f1f5f9" fontSize="11" textAnchor="middle" fontFamily="monospace">
                {xVal.toFixed(2)}
              </text>

              <line x1="84" y1="117" x2="132" y2="117" stroke="#38bdf8" strokeWidth="2" markerEnd="url(#res-arr)" />

              {/* Skip connection arc */}
              <path
                d="M 106 117 L 106 38 L 352 38 L 352 94"
                fill="none"
                stroke="#34d399"
                strokeWidth="2.4"
                strokeDasharray="6 4"
                markerEnd="url(#res-arr-g)"
              />
              <rect x="168" y="22" width="136" height="26" rx="6" fill="#0b1426" stroke="#34d399" />
              <text x="236" y="39" fill="#34d399" fontSize="10.5" textAnchor="middle" fontWeight="600">
                Identity Shortcut (+ x)
              </text>

              {/* Weight Layers */}
              <rect x="136" y="74" width="166" height="88" rx="10" fill="#131e36" stroke="#fb7185" strokeWidth="1.6" />
              <text x="219" y="96" fill="#fda4af" fontSize="11" textAnchor="middle" fontWeight="700">
                Conv → BN → ReLU → Conv
              </text>
              <text x="219" y="115" fill="#94a3b8" fontSize="10" textAnchor="middle">
                Learns Residual F(x)
              </text>
              <rect x="172" y="125" width="94" height="24" rx="6" fill="#070b15" stroke="#fbbf24" />
              <text x="219" y="141" fill="#fbbf24" fontSize="10.5" textAnchor="middle" fontFamily="monospace">
                F(x) = {fxVal.toFixed(2)}
              </text>

              <line x1="302" y1="117" x2="330" y2="117" stroke="#38bdf8" strokeWidth="2" markerEnd="url(#res-arr)" />

              {/* Addition Node */}
              <circle cx="352" cy="117" r="18" fill="#0e1628" stroke="#34d399" strokeWidth="2" />
              <text x="352" y="123" fill="#34d399" fontSize="18" textAnchor="middle" fontWeight="700">
                +
              </text>

              <line x1="370" y1="117" x2="394" y2="117" stroke="#38bdf8" strokeWidth="2" markerEnd="url(#res-arr)" />

              {/* Output */}
              <rect x="398" y="92" width="66" height="50" rx="8" fill="#131e36" stroke="#38bdf8" strokeWidth="1.8" />
              <text x="431" y="111" fill="#38bdf8" fontSize="10.5" textAnchor="middle" fontWeight="700">
                ReLU(H)
              </text>
              <text x="431" y="129" fill="#f1f5f9" fontSize="11" textAnchor="middle" fontFamily="monospace">
                {out.toFixed(2)}
              </text>

              {/* Backprop Path */}
              <path
                d="M 352 142 L 352 206 L 106 206 L 106 130"
                fill="none"
                stroke="#a78bfa"
                strokeWidth="1.8"
                strokeDasharray="3 3"
                markerEnd="url(#res-arr-v)"
              />
              <rect x="146" y="192" width="188" height="26" rx="6" fill="#0b1426" stroke="#a78bfa" />
              <text x="240" y="209" fill="#c4b5fd" fontSize="10.5" textAnchor="middle" fontWeight="600">
                Backprop: ∂y/∂x = ∂F/∂x + 1
              </text>
            </svg>

            <div className="mt-5 space-y-3">
              <div className="flex items-center justify-between gap-4 text-xs">
                <label htmlFor="res-x-slider" className="text-slate-300 font-medium">
                  Input Feature Value (x):{' '}
                  <strong className="font-mono tabular-nums text-emerald-300">
                    {xVal.toFixed(2)}
                  </strong>
                </label>
                <input
                  id="res-x-slider"
                  type="range"
                  min={-2}
                  max={3}
                  step={0.1}
                  value={xVal}
                  onChange={(e) => setXVal(parseFloat(e.target.value))}
                  className="w-44 accent-sky-400 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between gap-4 text-xs">
                <label htmlFor="res-fx-slider" className="text-slate-300 font-medium">
                  Residual Weight Output F(x):{' '}
                  <strong className="font-mono tabular-nums text-amber-300">
                    {fxVal.toFixed(2)}
                  </strong>
                </label>
                <input
                  id="res-fx-slider"
                  type="range"
                  min={-2.5}
                  max={2.5}
                  step={0.1}
                  value={fxVal}
                  onChange={(e) => setFxVal(parseFloat(e.target.value))}
                  className="w-44 accent-sky-400 cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div
            className={`mt-4 rounded-xl border px-4 py-3 text-xs leading-relaxed ${
              out === 0
                ? 'border-rose-500/30 bg-rose-500/10 text-rose-100'
                : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-100'
            }`}
          >
            {Math.abs(fxVal) <= 0.15 ? (
              <>
                <strong>● Identity Mapping Achieved:</strong> Notice how easy it is for the block
                to preserve <code className="font-mono">x = {xVal.toFixed(2)}</code>: it pushes
                weights near zero so <code className="font-mono">F(x) ≈ 0</code>, and{' '}
                <code className="font-mono">H(x) ≈ x</code> automatically.
              </>
            ) : out === 0 ? (
              <>
                <strong>▲ ReLU Clipped Output:</strong> Since{' '}
                <code className="font-mono">F(x) + x = {rawH.toFixed(2)} ≤ 0</code>, the final ReLU
                outputs <code className="font-mono">0.00</code>.
              </>
            ) : (
              <>
                <strong>● Residual Refinement:</strong> Output{' '}
                <code className="font-mono">
                  H(x) = ReLU({xVal.toFixed(2)} + {fxVal.toFixed(2)}) = {out.toFixed(2)}
                </code>
                . The network only needed to adjust <code className="font-mono">x</code> by{' '}
                <code className="font-mono">
                  {fxVal >= 0 ? '+' : ''}
                  {fxVal.toFixed(2)}
                </code>
                .
              </>
            )}
          </div>
        </div>

        {/* Right: 2D Visual Intuition + Bottleneck Calculator */}
        <div className="rounded-xl border border-slate-800 bg-[#121c33] p-5 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-base font-semibold text-slate-100">
                2D Visual Intuition: Input + Detail = Enhanced Output
              </h3>
              <span className="text-xs font-mono text-amber-300">Visual Analogy</span>
            </div>
            <p className="text-xs md:text-sm text-slate-300 mb-4 leading-relaxed">
              Think of <strong className="text-slate-100">x</strong> as the existing image
              representation and <strong className="text-slate-100">F(x)</strong> as a learned
              edge/detail map. Slide the residual strength below to see how adding{' '}
              <code className="font-mono text-sky-300">F(x) + x</code> refines the image without
              erasing it.
            </p>

            <div className="grid grid-cols-[1fr_auto_1fr_auto_1fr] items-center gap-2 text-center">
              <div>
                <canvas
                  ref={visXRef}
                  width={96}
                  height={96}
                  className="pixelated-canvas w-full max-w-[120px] mx-auto aspect-square rounded-lg border border-slate-700 bg-[#070b15]"
                />
                <div className="mt-1.5 text-xs font-medium text-emerald-300">Input x</div>
              </div>
              <div className="text-lg font-bold text-emerald-400" aria-hidden="true">
                +
              </div>
              <div>
                <canvas
                  ref={visFxRef}
                  width={96}
                  height={96}
                  className="pixelated-canvas w-full max-w-[120px] mx-auto aspect-square rounded-lg border border-slate-700 bg-[#070b15]"
                />
                <div className="mt-1.5 text-xs font-medium text-amber-300">Residual F(x)</div>
              </div>
              <div className="text-lg font-bold text-sky-400" aria-hidden="true">
                =
              </div>
              <div>
                <canvas
                  ref={visHxRef}
                  width={96}
                  height={96}
                  className="pixelated-canvas w-full max-w-[120px] mx-auto aspect-square rounded-lg border border-slate-700 bg-[#070b15]"
                />
                <div className="mt-1.5 text-xs font-medium text-sky-300">Output H(x)</div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-4 text-xs">
              <label htmlFor="res-lam-slider" className="text-slate-300 font-medium">
                Residual Strength (λ):{' '}
                <strong className="font-mono tabular-nums text-slate-100">
                  {lambda.toFixed(2)}
                </strong>
              </label>
              <input
                id="res-lam-slider"
                type="range"
                min={0}
                max={1.5}
                step={0.1}
                value={lambda}
                onChange={(e) => setLambda(parseFloat(e.target.value))}
                className="w-44 accent-sky-400 cursor-pointer"
              />
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800/80">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h3 className="text-sm font-semibold text-slate-100">
                ResNet-18/34 Basic vs ResNet-50/152 Bottleneck
              </h3>
              <span className="text-xs font-mono text-violet-300">Parameter Efficiency</span>
            </div>

            <div className="flex flex-wrap gap-2 mb-3">
              <button
                type="button"
                onClick={() => setBlockType('basic')}
                className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  blockType === 'basic'
                    ? 'border-sky-400/70 bg-sky-500/15 text-sky-200'
                    : 'border-slate-700 bg-[#080d1a] text-slate-300 hover:border-slate-500'
                }`}
              >
                Basic Block (2 × 3×3)
              </button>
              <button
                type="button"
                onClick={() => setBlockType('bottleneck')}
                className={`whitespace-nowrap shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                  blockType === 'bottleneck'
                    ? 'border-emerald-400/70 bg-emerald-500/15 text-emerald-200'
                    : 'border-slate-700 bg-[#080d1a] text-slate-300 hover:border-slate-500'
                }`}
              >
                Bottleneck (1×1 → 3×3 → 1×1)
              </button>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#070b15] px-4 py-3 font-mono tabular-nums text-xs leading-relaxed text-slate-300">
              {blockType === 'basic' ? (
                <>
                  <div className="text-amber-300 font-semibold">
                    Basic Block (256 → 256 channels):
                  </div>
                  <div>• Conv 3×3 (256→256): {basicConv.toLocaleString()} params</div>
                  <div>• Conv 3×3 (256→256): {basicConv.toLocaleString()} params</div>
                  <div className="mt-1 font-semibold text-slate-100">
                    Total: {basicTotal.toLocaleString()} parameters
                  </div>
                </>
              ) : (
                <>
                  <div className="text-emerald-300 font-semibold">
                    Bottleneck Block (256 → 64 → 64 → 256):
                  </div>
                  <div>• 1×1 Squeeze (256→64): {bottle1.toLocaleString()} params</div>
                  <div>• 3×3 Spatial (64→64): {bottle2.toLocaleString()} params</div>
                  <div>• 1×1 Expand (64→256): {bottle3.toLocaleString()} params</div>
                  <div className="mt-1 font-semibold text-slate-100">
                    Total: {bottleTotal.toLocaleString()} parameters (~16.9× fewer than Basic)
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
