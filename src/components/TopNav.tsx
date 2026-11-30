import React from 'react';
import { RotateCcw } from 'lucide-react';

interface TopNavProps {
  onResetAll: () => void;
}

const NAV_LINKS = [
  { href: '#sec-pixels', label: 'Pixels' },
  { href: '#sec-conv', label: 'Convolution' },
  { href: '#sec-hierarchy', label: 'Hierarchy' },
  { href: '#sec-vanishing', label: 'Gradient Crisis' },
  { href: '#sec-resnet', label: 'ResNet Blocks' },
];

export const TopNav: React.FC<TopNavProps> = ({ onResetAll }) => {
  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-[#080d1a]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1280px] items-center justify-between gap-8 px-6 py-3.5">
        <a
          href="#top"
          className="whitespace-nowrap shrink-0 font-[family-name:var(--font-display)] text-lg font-bold tracking-tight text-slate-100 hover:text-sky-300 transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400"
        >
          CNN &amp; ResNet Explorer
        </a>

        <nav aria-label="Chapter navigation" className="hidden md:flex items-center gap-6">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 text-sm font-medium text-slate-400 underline-offset-8 decoration-sky-400/60 hover:text-slate-100 hover:underline transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onResetAll}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-sky-400/60 hover:bg-slate-800 hover:text-sky-200 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Labs
          </button>
        </div>
      </div>
    </header>
  );
};
