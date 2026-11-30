import { useState } from 'react';
import { PIXEL_PRESETS, type PixelPresetKey } from './data/presets';
import { TopNav } from './components/TopNav';
import { HeroSection } from './components/HeroSection';
import { PixelsChapter } from './components/PixelsChapter';
import { ConvolutionChapter } from './components/ConvolutionChapter';
import { HierarchyChapter } from './components/HierarchyChapter';
import { GradientCrisisChapter } from './components/GradientCrisisChapter';
import { ResNetSandboxChapter } from './components/ResNetSandboxChapter';

export default function App() {
  const [grid8, setGrid8] = useState<number[][]>(() =>
    PIXEL_PRESETS.cross.map((row) => [...row])
  );
  const [activePreset, setActivePreset] = useState<PixelPresetKey | null>('cross');
  const [resetToken, setResetToken] = useState<number>(0);

  const handleSelectPreset = (preset: PixelPresetKey) => {
    setActivePreset(preset);
    setGrid8(PIXEL_PRESETS[preset].map((row) => [...row]));
  };

  const handlePaintGrid = (nextGrid: number[][]) => {
    setActivePreset(null);
    setGrid8(nextGrid);
  };

  const handleResetAll = () => {
    setActivePreset('cross');
    setGrid8(PIXEL_PRESETS.cross.map((row) => [...row]));
    setResetToken((t) => t + 1);
  };

  return (
    <div className="min-h-screen bg-[#080d1a] text-slate-100">
      <TopNav onResetAll={handleResetAll} />

      <main className="mx-auto max-w-[1280px] px-4 sm:px-6 py-8 md:py-10 space-y-12">
        <HeroSection />
        <PixelsChapter
          grid8={grid8}
          activePreset={activePreset}
          onSelectPreset={handleSelectPreset}
          onPaintGrid={handlePaintGrid}
        />
        <ConvolutionChapter grid8={grid8} resetToken={resetToken} />
        <HierarchyChapter resetToken={resetToken} />
        <GradientCrisisChapter resetToken={resetToken} />
        <ResNetSandboxChapter resetToken={resetToken} />
      </main>

      <footer className="border-t border-slate-800/80 py-8 px-6 text-center text-xs text-slate-400">
        Interactive visual guide to Convolutional Neural Networks &amp; Residual Networks (ResNets).
      </footer>
    </div>
  );
}
