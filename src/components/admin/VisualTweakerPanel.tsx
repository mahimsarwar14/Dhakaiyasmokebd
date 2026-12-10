import React from 'react';
import { SlidersHorizontal, X, RotateCcw, Save } from 'lucide-react';
import {
  DEFAULT_VISUAL_TWEAKS,
  VisualTweaksConfig
} from '../../config/layoutConfig';

interface VisualTweakerPanelProps {
  isOpen: boolean;
  onClose: () => void;
  tweaks: VisualTweaksConfig;
  onChange: (next: VisualTweaksConfig) => void;
  onSaveLive: () => void;
  onReset: () => void;
}

export const VisualTweakerPanel: React.FC<VisualTweakerPanelProps> = ({
  isOpen,
  onClose,
  tweaks,
  onChange,
  onSaveLive,
  onReset
}) => {
  if (!isOpen) return null;

  const update = <K extends keyof VisualTweaksConfig>(
    key: K,
    value: VisualTweaksConfig[K]
  ) => {
    onChange({ ...tweaks, [key]: value });
  };

  return (
    <div className="fixed top-20 right-3 sm:right-5 z-[70] w-[calc(100vw-1.5rem)] max-w-xs rounded-2xl bg-neutral-950/92 backdrop-blur-xl border border-amber-500/40 shadow-2xl text-neutral-100 overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 bg-neutral-900/90 border-b border-neutral-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
            Live Visual Tweaker
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
          aria-label="Close Visual Tweaker"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Sliders */}
      <div className="p-4 space-y-4 max-h-[60vh] overflow-y-auto text-xs">
        {/* Hero Device Size (Mobile) */}
        <div className="space-y-1">
          <div className="flex justify-between text-neutral-300 font-semibold">
            <span>Hero Device Size (Phone)</span>
            <span className="text-amber-400">
              {Math.round(tweaks.heroDeviceScaleMobile * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.6}
            max={1.4}
            step={0.05}
            value={tweaks.heroDeviceScaleMobile}
            onChange={(e) => update('heroDeviceScaleMobile', Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </div>

        {/* Hero Device Size (Desktop) */}
        <div className="space-y-1">
          <div className="flex justify-between text-neutral-300 font-semibold">
            <span>Hero Device Size (Desktop)</span>
            <span className="text-amber-400">
              {Math.round(tweaks.heroDeviceScaleDesktop * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.6}
            max={1.4}
            step={0.05}
            value={tweaks.heroDeviceScaleDesktop}
            onChange={(e) => update('heroDeviceScaleDesktop', Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </div>

        {/* Smoke Opacity */}
        <div className="space-y-1">
          <div className="flex justify-between text-neutral-300 font-semibold">
            <span>Hero Smoke Visibility</span>
            <span className="text-amber-400">
              {Math.round(tweaks.heroSmokeOpacity * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={tweaks.heroSmokeOpacity}
            onChange={(e) => update('heroSmokeOpacity', Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </div>

        {/* Smoke Vertical Position (Phone) */}
        <div className="space-y-1">
          <div className="flex justify-between text-neutral-300 font-semibold">
            <span>Smoke Height (Phone)</span>
            <span className="text-amber-400">{tweaks.heroSmokeBottomMobile}%</span>
          </div>
          <input
            type="range"
            min={-40}
            max={40}
            step={2}
            value={tweaks.heroSmokeBottomMobile}
            onChange={(e) => update('heroSmokeBottomMobile', Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </div>

        {/* WhatsApp Button Height (Phone) */}
        <div className="space-y-1">
          <div className="flex justify-between text-neutral-300 font-semibold">
            <span>WhatsApp Height (Phone)</span>
            <span className="text-amber-400">{tweaks.whatsAppBottomMobilePx}px</span>
          </div>
          <input
            type="range"
            min={64}
            max={220}
            step={4}
            value={tweaks.whatsAppBottomMobilePx}
            onChange={(e) => update('whatsAppBottomMobilePx', Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </div>

        {/* Product Title Font Scale */}
        <div className="space-y-1">
          <div className="flex justify-between text-neutral-300 font-semibold">
            <span>Product Title Size</span>
            <span className="text-amber-400">
              {Math.round(tweaks.productTitleScale * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={0.8}
            max={1.4}
            step={0.05}
            value={tweaks.productTitleScale}
            onChange={(e) => update('productTitleScale', Number(e.target.value))}
            className="w-full accent-amber-500 cursor-pointer"
          />
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-4 py-3 bg-neutral-900/90 border-t border-neutral-800 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            onChange(DEFAULT_VISUAL_TWEAKS);
            onReset();
          }}
          className="px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>

        <button
          type="button"
          onClick={onSaveLive}
          className="flex-1 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          Save Live
        </button>
      </div>
    </div>
  );
};
