import React, { useState, useEffect, useCallback } from 'react';
import {
  SlidersHorizontal,
  X,
  RotateCcw,
  Save,
  Sparkles,
  Palette,
  Type,
  LayoutGrid,
  Code2,
  Crosshair,
  Minimize2,
  Maximize2,
  EyeOff,
  Trash2
} from 'lucide-react';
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

type TabKey = 'pick' | 'hero' | 'colors' | 'type' | 'layout' | 'css';

interface ElementOverride {
  scale?: number;
  fontSizePx?: number;
  paddingPx?: number;
  radiusPx?: number;
  opacity?: number;
  color?: string;
  bgColor?: string;
  hidden?: boolean;
}

const THEME_PRESETS: { name: string; accent: string; bg: string; card: string }[] = [
  { name: 'Luxury Gold', accent: '#E5B85B', bg: '#09090B', card: '#141417' },
  { name: 'Emerald Smoke', accent: '#10B981', bg: '#060B09', card: '#0E1714' },
  { name: 'Cyber Cyan', accent: '#22D3EE', bg: '#070A10', card: '#101622' },
  { name: 'Crimson Night', accent: '#F43F5E', bg: '#0C0709', card: '#1A1014' }
];

const OVERRIDE_BLOCK_START = '/* === INSPECTOR OVERRIDES START === */';
const OVERRIDE_BLOCK_END = '/* === INSPECTOR OVERRIDES END === */';

function buildUniqueSelector(el: HTMLElement): string {
  if (el.id) return `#${CSS.escape(el.id)}`;

  const parts: string[] = [];
  let current: HTMLElement | null = el;
  let depth = 0;

  while (current && current.tagName.toLowerCase() !== 'body' && depth < 4) {
    const tag = current.tagName.toLowerCase();
    const parent = current.parentElement;
    if (parent) {
      const siblings = Array.from(parent.children).filter(
        (child) => child.tagName === current!.tagName
      );
      if (siblings.length > 1) {
        const index = siblings.indexOf(current) + 1;
        parts.unshift(`${tag}:nth-of-type(${index})`);
      } else {
        parts.unshift(tag);
      }
    } else {
      parts.unshift(tag);
    }
    if (parent?.id) {
      parts.unshift(`#${CSS.escape(parent.id)}`);
      break;
    }
    current = parent;
    depth++;
  }

  return parts.join(' > ');
}

function serializeOverridesToCss(overrides: Record<string, ElementOverride>): string {
  const rules = Object.entries(overrides)
    .map(([selector, styles]) => {
      const props: string[] = [];
      if (styles.scale !== undefined && styles.scale !== 1) {
        props.push(`  transform: scale(${styles.scale}) !important;`);
      }
      if (styles.fontSizePx !== undefined) {
        props.push(`  font-size: ${styles.fontSizePx}px !important;`);
      }
      if (styles.paddingPx !== undefined) {
        props.push(`  padding: ${styles.paddingPx}px !important;`);
      }
      if (styles.radiusPx !== undefined) {
        props.push(`  border-radius: ${styles.radiusPx}px !important;`);
      }
      if (styles.opacity !== undefined && styles.opacity !== 1) {
        props.push(`  opacity: ${styles.opacity} !important;`);
      }
      if (styles.color) {
        props.push(`  color: ${styles.color} !important;`);
      }
      if (styles.bgColor) {
        props.push(`  background-color: ${styles.bgColor} !important;`);
      }
      if (styles.hidden) {
        props.push(`  display: none !important;`);
      }
      if (props.length === 0) return '';
      return `${selector} {\n${props.join('\n')}\n}`;
    })
    .filter(Boolean);

  if (rules.length === 0) return '';
  return `${OVERRIDE_BLOCK_START}\n${rules.join('\n\n')}\n${OVERRIDE_BLOCK_END}`;
}

function mergeInspectorCss(existingCss: string, inspectorBlock: string): string {
  const regex = new RegExp(
    `${OVERRIDE_BLOCK_START.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[\\s\\S]*?${OVERRIDE_BLOCK_END.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`,
    'g'
  );
  const cleaned = (existingCss || '').replace(regex, '').trim();
  if (!inspectorBlock) return cleaned;
  return cleaned ? `${cleaned}\n\n${inspectorBlock}` : inspectorBlock;
}

export const VisualTweakerPanel: React.FC<VisualTweakerPanelProps> = ({
  isOpen,
  onClose,
  tweaks,
  onChange,
  onSaveLive,
  onReset
}) => {
  const [activeTab, setActiveTab] = useState<TabKey>('pick');
  const [isCompact, setIsCompact] = useState(false);

  // Click-to-Select Inspector state
  const [isPicking, setIsPicking] = useState(false);
  const [selectedSelector, setSelectedSelector] = useState<string>('');
  const [selectedLabel, setSelectedLabel] = useState<string>('');
  const [overrides, setOverrides] = useState<Record<string, ElementOverride>>({});

  const merged: VisualTweaksConfig = { ...DEFAULT_VISUAL_TWEAKS, ...tweaks };

  const update = useCallback(
    <K extends keyof VisualTweaksConfig>(key: K, value: VisualTweaksConfig[K]) => {
      onChange({ ...merged, [key]: value });
    },
    [merged, onChange]
  );

  // Sync element overrides into tweaks.customCss automatically
  const applyElementOverride = (patch: Partial<ElementOverride>) => {
    if (!selectedSelector) return;
    const nextOverrides: Record<string, ElementOverride> = {
      ...overrides,
      [selectedSelector]: {
        ...(overrides[selectedSelector] || {}),
        ...patch
      }
    };
    setOverrides(nextOverrides);
    const block = serializeOverridesToCss(nextOverrides);
    update('customCss', mergeInspectorCss(merged.customCss, block));
  };

  const clearSelectedOverride = () => {
    if (!selectedSelector) return;
    const nextOverrides = { ...overrides };
    delete nextOverrides[selectedSelector];
    setOverrides(nextOverrides);
    const block = serializeOverridesToCss(nextOverrides);
    update('customCss', mergeInspectorCss(merged.customCss, block));
  };

  // Hover highlight & click capture while Pick Mode is active
  useEffect(() => {
    if (!isOpen || !isPicking) return;

    let lastHighlighted: HTMLElement | null = null;
    let prevOutline = '';

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || target.closest('[data-visual-tweaker="true"]')) return;

      if (lastHighlighted && lastHighlighted !== target) {
        lastHighlighted.style.outline = prevOutline;
      }
      prevOutline = target.style.outline;
      target.style.outline = '2px dashed #E5B85B';
      lastHighlighted = target;
    };

    const handleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || target.closest('[data-visual-tweaker="true"]')) return;

      e.preventDefault();
      e.stopPropagation();

      if (lastHighlighted) {
        lastHighlighted.style.outline = prevOutline;
      }

      const selector = buildUniqueSelector(target);
      const tag = target.tagName.toLowerCase();
      const textHint = (target.innerText || '').trim().slice(0, 22);
      setSelectedSelector(selector);
      setSelectedLabel(textHint ? `<${tag}> "${textHint}"` : `<${tag}>`);
      setIsPicking(false);
      setActiveTab('pick');
    };

    document.addEventListener('mouseover', handleMouseOver, true);
    document.addEventListener('click', handleClick, true);
    document.body.style.cursor = 'crosshair';

    return () => {
      if (lastHighlighted) {
        lastHighlighted.style.outline = prevOutline;
      }
      document.removeEventListener('mouseover', handleMouseOver, true);
      document.removeEventListener('click', handleClick, true);
      document.body.style.cursor = '';
    };
  }, [isOpen, isPicking]);

  if (!isOpen) return null;

  const currentOverride = selectedSelector ? overrides[selectedSelector] || {} : {};

  const renderSlider = (
    label: string,
    key: keyof VisualTweaksConfig,
    min: number,
    max: number,
    step: number,
    suffix = '',
    asPercent = false
  ) => {
    const val = Number(merged[key] ?? 0);
    return (
      <div className="space-y-1">
        <div className="flex justify-between text-neutral-300 font-semibold">
          <span>{label}</span>
          <span className="text-amber-400 font-mono">
            {asPercent ? `${Math.round(val * 100)}%` : `${val}${suffix}`}
          </span>
        </div>
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={val}
          onChange={(e) => update(key, Number(e.target.value) as never)}
          className="w-full accent-amber-500 cursor-pointer"
        />
      </div>
    );
  };

  return (
    <div
      data-visual-tweaker="true"
      className="fixed top-16 right-3 sm:right-5 z-[70] w-[calc(100vw-1.5rem)] max-w-sm rounded-2xl bg-neutral-950/92 backdrop-blur-xl border border-amber-500/40 shadow-2xl text-neutral-100 overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 py-3 bg-neutral-900/90 border-b border-neutral-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-amber-400" />
          <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
            Visual Tweaker Pro
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setIsCompact((v) => !v)}
            className="p-1 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
            title={isCompact ? 'Expand' : 'Minimize'}
          >
            {isCompact ? <Maximize2 className="w-3.5 h-3.5" /> : <Minimize2 className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => {
              setIsPicking(false);
              onClose();
            }}
            className="p-1 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
            aria-label="Close Visual Tweaker"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {!isCompact && (
        <>
          {/* 6 Tabs */}
          <div className="grid grid-cols-6 border-b border-neutral-800 bg-neutral-900/60 text-[10px] font-bold">
            {[
              { id: 'pick', label: 'Pick', icon: Crosshair },
              { id: 'hero', label: 'Hero', icon: Sparkles },
              { id: 'colors', label: 'Colors', icon: Palette },
              { id: 'type', label: 'Fonts', icon: Type },
              { id: 'layout', label: 'Layout', icon: LayoutGrid },
              { id: 'css', label: 'CSS', icon: Code2 }
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as TabKey)}
                  className={`py-2.5 flex flex-col items-center gap-1 cursor-pointer transition-colors ${
                    active
                      ? 'text-amber-400 bg-amber-500/10 border-b-2 border-amber-400'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Tab Body */}
          <div className="p-4 space-y-4 max-h-[56vh] overflow-y-auto text-xs">
            {/* TAB 1: CLICK-TO-SELECT INSPECTOR */}
            {activeTab === 'pick' && (
              <div className="space-y-3.5">
                <button
                  type="button"
                  onClick={() => setIsPicking((v) => !v)}
                  className={`w-full py-2.5 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-2 cursor-pointer transition-all ${
                    isPicking
                      ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/30'
                      : 'bg-amber-500/15 border border-amber-500/40 text-amber-300 hover:bg-amber-500/25'
                  }`}
                >
                  <Crosshair className="w-4 h-4" />
                  {isPicking
                    ? 'Click Any Element on Page...'
                    : 'Pick Any Element With Mouse'}
                </button>

                {selectedSelector ? (
                  <div className="space-y-3 pt-2 border-t border-neutral-800">
                    <div className="flex items-center justify-between gap-2 bg-neutral-900 px-2.5 py-2 rounded-lg border border-neutral-800">
                      <div className="truncate">
                        <div className="text-[11px] font-bold text-amber-300 truncate">
                          {selectedLabel}
                        </div>
                        <div className="text-[10px] font-mono text-neutral-500 truncate">
                          {selectedSelector}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={clearSelectedOverride}
                        className="p-1.5 rounded-lg bg-neutral-800 hover:bg-red-900/50 text-neutral-400 hover:text-red-300 cursor-pointer shrink-0"
                        title="Reset this element"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Scale */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-neutral-300 font-semibold">
                        <span>Element Scale</span>
                        <span className="text-amber-400 font-mono">
                          {Math.round((currentOverride.scale ?? 1) * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.5}
                        max={2}
                        step={0.05}
                        value={currentOverride.scale ?? 1}
                        onChange={(e) => applyElementOverride({ scale: Number(e.target.value) })}
                        className="w-full accent-amber-500 cursor-pointer"
                      />
                    </div>

                    {/* Font Size */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-neutral-300 font-semibold">
                        <span>Font Size</span>
                        <span className="text-amber-400 font-mono">
                          {currentOverride.fontSizePx ? `${currentOverride.fontSizePx}px` : 'Auto'}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={96}
                        step={1}
                        value={currentOverride.fontSizePx ?? 16}
                        onChange={(e) =>
                          applyElementOverride({ fontSizePx: Number(e.target.value) })
                        }
                        className="w-full accent-amber-500 cursor-pointer"
                      />
                    </div>

                    {/* Padding */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-neutral-300 font-semibold">
                        <span>Padding</span>
                        <span className="text-amber-400 font-mono">
                          {currentOverride.paddingPx !== undefined
                            ? `${currentOverride.paddingPx}px`
                            : 'Auto'}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={64}
                        step={2}
                        value={currentOverride.paddingPx ?? 8}
                        onChange={(e) =>
                          applyElementOverride({ paddingPx: Number(e.target.value) })
                        }
                        className="w-full accent-amber-500 cursor-pointer"
                      />
                    </div>

                    {/* Roundness */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-neutral-300 font-semibold">
                        <span>Corner Roundness</span>
                        <span className="text-amber-400 font-mono">
                          {currentOverride.radiusPx !== undefined
                            ? `${currentOverride.radiusPx}px`
                            : 'Auto'}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={48}
                        step={2}
                        value={currentOverride.radiusPx ?? 12}
                        onChange={(e) =>
                          applyElementOverride({ radiusPx: Number(e.target.value) })
                        }
                        className="w-full accent-amber-500 cursor-pointer"
                      />
                    </div>

                    {/* Opacity */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-neutral-300 font-semibold">
                        <span>Opacity</span>
                        <span className="text-amber-400 font-mono">
                          {Math.round((currentOverride.opacity ?? 1) * 100)}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0.1}
                        max={1}
                        step={0.05}
                        value={currentOverride.opacity ?? 1}
                        onChange={(e) => applyElementOverride({ opacity: Number(e.target.value) })}
                        className="w-full accent-amber-500 cursor-pointer"
                      />
                    </div>

                    {/* Colors */}
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <label className="flex items-center justify-between bg-neutral-900 px-2.5 py-1.5 rounded-lg border border-neutral-800">
                        <span className="text-[11px] text-neutral-300">Text</span>
                        <input
                          type="color"
                          value={currentOverride.color || '#ffffff'}
                          onChange={(e) => applyElementOverride({ color: e.target.value })}
                          className="w-6 h-6 rounded bg-transparent cursor-pointer"
                        />
                      </label>
                      <label className="flex items-center justify-between bg-neutral-900 px-2.5 py-1.5 rounded-lg border border-neutral-800">
                        <span className="text-[11px] text-neutral-300">Fill</span>
                        <input
                          type="color"
                          value={currentOverride.bgColor || '#141417'}
                          onChange={(e) => applyElementOverride({ bgColor: e.target.value })}
                          className="w-6 h-6 rounded bg-transparent cursor-pointer"
                        />
                      </label>
                    </div>

                    {/* Hide Element Toggle */}
                    <button
                      type="button"
                      onClick={() => applyElementOverride({ hidden: !currentOverride.hidden })}
                      className={`w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer border ${
                        currentOverride.hidden
                          ? 'bg-red-500/20 border-red-500/50 text-red-300'
                          : 'bg-neutral-900 border-neutral-800 text-neutral-300 hover:text-white'
                      }`}
                    >
                      <EyeOff className="w-3.5 h-3.5" />
                      {currentOverride.hidden ? 'Element Hidden (Click to Show)' : 'Hide This Element'}
                    </button>
                  </div>
                ) : (
                  <p className="text-[11px] text-neutral-400 text-center py-4 leading-relaxed">
                    Click the button above, then click any heading, button, card, or image on your
                    storefront to resize or restyle it live.
                  </p>
                )}
              </div>
            )}

            {/* TAB 2: HERO & SMOKE */}
            {activeTab === 'hero' && (
              <>
                {renderSlider('Device Size (Phone)', 'heroDeviceScaleMobile', 0.5, 1.6, 0.05, '', true)}
                {renderSlider('Device Size (Desktop)', 'heroDeviceScaleDesktop', 0.5, 1.6, 0.05, '', true)}
                {renderSlider('Device Vertical Shift', 'heroDeviceOffsetY', -60, 60, 2, 'px')}
                {renderSlider('Smoke Visibility', 'heroSmokeOpacity', 0, 1, 0.05, '', true)}
                {renderSlider('Smoke Size', 'heroSmokeScale', 0.6, 1.6, 0.05, '', true)}
                {renderSlider('Smoke Height (Phone)', 'heroSmokeBottomMobile', -45, 45, 2, '%')}
                {renderSlider('Smoke Drift Speed', 'heroSmokeSpeedSec', 3, 20, 1, 's')}
              </>
            )}

            {/* TAB 3: COLORS & PRESETS */}
            {activeTab === 'colors' && (
              <>
                <div className="space-y-1.5">
                  <span className="text-[11px] font-bold text-neutral-400 uppercase">
                    Quick Presets
                  </span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {THEME_PRESETS.map((p) => (
                      <button
                        key={p.name}
                        type="button"
                        onClick={() =>
                          onChange({
                            ...merged,
                            accentColor: p.accent,
                            bgColor: p.bg,
                            cardBgColor: p.card
                          })
                        }
                        className="px-2.5 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800 hover:border-amber-500/50 text-left flex items-center gap-2 cursor-pointer"
                      >
                        <span
                          className="w-3 h-3 rounded-full shrink-0"
                          style={{ backgroundColor: p.accent }}
                        />
                        <span className="truncate text-[11px]">{p.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {[
                  { label: 'Accent Color', key: 'accentColor' as const },
                  { label: 'Page Background', key: 'bgColor' as const },
                  { label: 'Card Surface', key: 'cardBgColor' as const }
                ].map((c) => (
                  <div key={c.key} className="flex items-center justify-between">
                    <span className="text-neutral-300 font-semibold">{c.label}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono text-neutral-400">
                        {merged[c.key]}
                      </span>
                      <input
                        type="color"
                        value={merged[c.key]}
                        onChange={(e) => update(c.key, e.target.value)}
                        className="w-7 h-7 rounded bg-transparent border border-neutral-700 cursor-pointer"
                      />
                    </div>
                  </div>
                ))}

                {renderSlider('Glow Intensity', 'glowIntensity', 0, 2, 0.1, '', true)}
              </>
            )}

            {/* TAB 4: TYPOGRAPHY */}
            {activeTab === 'type' && (
              <>
                {renderSlider('Global Text Size', 'globalFontScale', 0.85, 1.25, 0.02, '', true)}
                {renderSlider('Hero Headline Size', 'heroHeadlineScale', 0.7, 1.4, 0.05, '', true)}
                {renderSlider('Product Title Size', 'productTitleScale', 0.75, 1.5, 0.05, '', true)}
                {renderSlider('Heading Letter Spacing', 'headingLetterSpacing', 0, 0.2, 0.01, 'em')}
              </>
            )}

            {/* TAB 5: LAYOUT & FLOATING BUTTONS */}
            {activeTab === 'layout' && (
              <>
                {renderSlider('Card Roundness', 'cardRadiusPx', 0, 32, 2, 'px')}
                {renderSlider('Product Grid Gap', 'gridGapPx', 8, 32, 2, 'px')}
                {renderSlider('WhatsApp Height (Phone)', 'whatsAppBottomMobilePx', 64, 240, 4, 'px')}
                {renderSlider('WhatsApp Right Offset (Phone)', 'whatsAppRightMobilePx', 8, 48, 2, 'px')}
                {renderSlider('WhatsApp Button Size', 'whatsAppScale', 0.7, 1.4, 0.05, '', true)}
              </>
            )}

            {/* TAB 6: LIVE CUSTOM CSS */}
            {activeTab === 'css' && (
              <div className="space-y-2">
                <p className="text-[11px] text-neutral-400 leading-relaxed">
                  Edit any CSS rule live. Overrides from the <strong>Pick</strong> tab also appear
                  here automatically.
                </p>
                <textarea
                  rows={9}
                  value={merged.customCss}
                  onChange={(e) => update('customCss', e.target.value)}
                  placeholder={`/* Example */\n.font-londrina {\n  letter-spacing: 0.05em;\n}`}
                  className="w-full rounded-xl bg-neutral-900 border border-neutral-800 p-2.5 font-mono text-[11px] text-amber-200 focus:outline-none focus:border-amber-500"
                />
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="px-4 py-3 bg-neutral-900/90 border-t border-neutral-800 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                setOverrides({});
                setSelectedSelector('');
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
        </>
      )}
    </div>
  );
};
