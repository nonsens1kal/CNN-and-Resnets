import React from 'react';
import { ArrowDownRight } from 'lucide-react';

export const HeroSection: React.FC = () => {
  return (
    <section
      id="top"
      className="rounded-2xl border border-slate-800 bg-[#0e1628] p-7 md:p-10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between gap-6">
          <div>
            <p className="text-xs font-mono tabular-nums tracking-wide text-sky-400 mb-3">
              Interactive Visual Lab · Deep Computer Vision
            </p>
            <h1 className="text-3xl sm:text-4xl lg:text-[2.75rem] font-bold tracking-tight leading-[1.12] text-slate-50 [text-wrap:balance] max-w-2xl">
              How <span className="text-sky-400">CNNs</span> See Edges &amp; Why{' '}
              <span className="text-emerald-400">ResNets</span> Unlocked Depth
            </h1>
            <p className="mt-4 text-base text-slate-300 leading-relaxed max-w-[62ch]">
              Explore convolutional neural networks from raw pixel matrices all the way to 152-layer
              residual highways. Paint on live grids, slide 3×3 kernels step-by-step, watch gradients
              vanish in deep plain networks, and test how skip connections solve the degradation crisis.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-6 pt-5 border-t border-slate-800/80">
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-400">
              <span>
                <strong className="font-mono tabular-nums text-emerald-400">3×3</strong> Live Kernel Math
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>
                <strong className="font-mono tabular-nums text-sky-400">128px</strong> Real-Time Image Filters
              </span>
              <span aria-hidden="true" className="text-slate-600">·</span>
              <span>
                <strong className="font-mono tabular-nums text-amber-300">F(x) + x</strong> Residual Sandbox
              </span>
            </div>

            <a
              href="#sec-conv"
              className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-sky-500 px-4 py-2.5 text-sm font-semibold text-slate-950 hover:bg-sky-400 transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-300"
            >
              Start Convolution Lab
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>
        </div>

        <div className="lg:col-span-5 flex flex-col justify-between rounded-xl border border-slate-800 bg-[#080d1a] p-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <h2 className="text-sm font-semibold text-slate-200">Architecture Concept Map</h2>
            <span className="text-xs font-mono text-slate-400">CNN → ResNet</span>
          </div>

          <svg
            viewBox="0 0 380 212"
            className="w-full h-auto my-auto"
            role="img"
            aria-label="Concept map comparing standard CNN layers with a ResNet identity shortcut block"
          >
            <defs>
              <marker id="hero-arr" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L6,3 L0,6 Z" fill="#38bdf8" />
              </marker>
              <marker id="hero-arr-g" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                <path d="M0,0 L6,3 L0,6 Z" fill="#34d399" />
              </marker>
            </defs>

            <a href="#sec-pixels" className="group cursor-pointer">
              <rect x="12" y="22" width="78" height="46" rx="8" fill="#131e36" stroke="#38bdf8" strokeWidth="1.5" />
              <text x="51" y="42" fill="#f1f5f9" fontSize="11" textAnchor="middle" fontWeight="600">Pixels</text>
              <text x="51" y="57" fill="#94a3b8" fontSize="9" textAnchor="middle" fontFamily="monospace">H × W × 3</text>
            </a>

            <line x1="90" y1="45" x2="122" y2="45" stroke="#38bdf8" strokeWidth="1.8" markerEnd="url(#hero-arr)" />

            <a href="#sec-conv" className="cursor-pointer">
              <rect x="126" y="22" width="84" height="46" rx="8" fill="#131e36" stroke="#fbbf24" strokeWidth="1.5" />
              <text x="168" y="42" fill="#fbbf24" fontSize="11" textAnchor="middle" fontWeight="600">Conv + ReLU</text>
              <text x="168" y="57" fill="#94a3b8" fontSize="9" textAnchor="middle">Local Patterns</text>
            </a>

            <line x1="210" y1="45" x2="242" y2="45" stroke="#38bdf8" strokeWidth="1.8" markerEnd="url(#hero-arr)" />

            <a href="#sec-hierarchy" className="cursor-pointer">
              <rect x="246" y="22" width="120" height="46" rx="8" fill="#131e36" stroke="#a78bfa" strokeWidth="1.5" />
              <text x="306" y="42" fill="#c4b5fd" fontSize="11" textAnchor="middle" fontWeight="600">Pool → Layers</text>
              <text x="306" y="57" fill="#94a3b8" fontSize="9" textAnchor="middle">Edges → Objects</text>
            </a>

            <text x="190" y="99" fill="#94a3b8" fontSize="9.8" textAnchor="middle">
              Crisis: Very deep CNNs degrade · Fix: Identity Skip Connection
            </text>

            <a href="#sec-resnet" className="cursor-pointer">
              <rect x="18" y="136" width="52" height="38" rx="8" fill="#131e36" stroke="#34d399" strokeWidth="1.5" />
              <text x="44" y="159" fill="#34d399" fontSize="12" textAnchor="middle" fontWeight="700" fontFamily="monospace">x</text>

              <path d="M 70 155 L 110 155" stroke="#34d399" strokeWidth="1.8" markerEnd="url(#hero-arr-g)" />
              <rect x="114" y="132" width="124" height="46" rx="8" fill="#131e36" stroke="#fb7185" strokeWidth="1.5" />
              <text x="176" y="152" fill="#fda4af" fontSize="10.5" textAnchor="middle" fontWeight="600">Weight Layers</text>
              <text x="176" y="167" fill="#94a3b8" fontSize="9" textAnchor="middle" fontFamily="monospace">Residual F(x)</text>

              <path
                d="M 88 155 C 88 108, 286 108, 286 138"
                fill="none"
                stroke="#34d399"
                strokeWidth="2.2"
                strokeDasharray="4 3"
                markerEnd="url(#hero-arr-g)"
              />
              <text x="187" y="118" fill="#34d399" fontSize="9.5" textAnchor="middle" fontWeight="600">
                Identity Shortcut (+ x)
              </text>

              <line x1="238" y1="155" x2="269" y2="155" stroke="#38bdf8" strokeWidth="1.8" markerEnd="url(#hero-arr)" />
              <circle cx="286" cy="155" r="14" fill="#080d1a" stroke="#34d399" strokeWidth="2" />
              <text x="286" y="160" fill="#34d399" fontSize="15" textAnchor="middle" fontWeight="700">+</text>

              <line x1="300" y1="155" x2="322" y2="155" stroke="#34d399" strokeWidth="1.8" markerEnd="url(#hero-arr-g)" />
              <rect x="326" y="136" width="44" height="38" rx="8" fill="#131e36" stroke="#34d399" strokeWidth="1.5" />
              <text x="348" y="159" fill="#f1f5f9" fontSize="10.5" textAnchor="middle" fontWeight="600" fontFamily="monospace">H(x)</text>
            </a>
          </svg>

          <p className="mt-2 text-xs text-slate-400">
            Click any block in the diagram above to jump straight to that interactive chapter.
          </p>
        </div>
      </div>
    </section>
  );
};
