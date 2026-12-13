import React, { useState, useEffect, useCallback, useRef } from 'react';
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
  MousePointer2,
  Minimize2,
  Maximize2,
  EyeOff,
  Trash2,
  Undo2,
  Redo2,
  Move,
  Type as TextCursorIcon
} from 'lucide-react';
import {
  DEFAULT_VISUAL_TWEAKS,
  VisualTweaksConfig
} from '../../config/layoutConfig';

interface VisualTweakerPanelProps {
  isOpen: boolean;
  onClose: () => void;
  tweaks: VisualTweaksConfig;
  onChange: React.Dispatch<React.SetStateAction<VisualTweaksConfig>>;
  onSaveLive: (latestTweaks?: VisualTweaksConfig) => void;
  onReset: () => void;
}

type TabKey = 'pick' | 'hero' | 'colors' | 'type' | 'layout' | 'css';

interface ElementOverride {
  x?: number;
  y?: number;
  scale?: number;
  widthPx?: number;
  fontSizePx?: number;
  paddingPx?: number;
  radiusPx?: number;
  opacity?: number;
  zIndex?: number;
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

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function buildUniqueSelector(el: HTMLElement): string {
  if (el.id) return `#${CSS.escape(el.id)}`;

  const parts: string[] = [];
  let current: HTMLElement | null = el;
  let depth = 0;

  while (current && current.tagName.toLowerCase() !== 'body' && depth < 5) {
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
      const x = styles.x ?? 0;
      const y = styles.y ?? 0;
      const scale = styles.scale ?? 1;

      if (x !== 0 || y !== 0 || scale !== 1) {
        const transforms: string[] = [];
        if (x !== 0 || y !== 0) transforms.push(`translate(${x}px, ${y}px)`);
        if (scale !== 1) transforms.push(`scale(${scale})`);
        props.push(`  transform: ${transforms.join(' ')} !important;`);
      }
      if (styles.widthPx !== undefined) {
        props.push(`  width: ${styles.widthPx}px !important;`);
        props.push(`  max-width: none !important;`);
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
      if (styles.zIndex !== undefined) {
        props.push(`  position: relative !important;`);
        props.push(`  z-index: ${styles.zIndex} !important;`);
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

function parseOverridesFromCss(css: string): Record<string, ElementOverride> {
  const regex = new RegExp(
    `${escapeRegex(OVERRIDE_BLOCK_START)}([\\s\\S]*?)${escapeRegex(OVERRIDE_BLOCK_END)}`
  );
  const match = (css || '').match(regex);
  if (!match) return {};

  const block = match[1];
  const parsed: Record<string, ElementOverride> = {};
  const ruleRegex = /([^{}]+)\{([^{}]*)\}/g;
  let m: RegExpExecArray | null;

  while ((m = ruleRegex.exec(block)) !== null) {
    const selector = m[1].trim();
    const body = m[2];
    if (!selector) continue;

    const ov: ElementOverride = {};
    const transMatch = body.match(/translate\((-?[0-9.]+)px,\s*(-?[0-9.]+)px\)/i);
    if (transMatch) {
      ov.x = Number(transMatch[1]);
      ov.y = Number(transMatch[2]);
    }
    const scaleMatch = body.match(/scale\(([^)]+)\)/i);
    if (scaleMatch) ov.scale = Number(scaleMatch[1]);

    const widthMatch = body.match(/(?:^|;|\s)width:\s*([0-9.]+)px/i);
    if (widthMatch) ov.widthPx = Number(widthMatch[1]);

    const fontMatch = body.match(/font-size:\s*([0-9.]+)px/i);
    if (fontMatch) ov.fontSizePx = Number(fontMatch[1]);

    const padMatch = body.match(/padding:\s*([0-9.]+)px/i);
    if (padMatch) ov.paddingPx = Number(padMatch[1]);

    const radMatch = body.match(/border-radius:\s*([0-9.]+)px/i);
    if (radMatch) ov.radiusPx = Number(radMatch[1]);

    const opMatch = body.match(/opacity:\s*([0-9.]+)/i);
    if (opMatch) ov.opacity = Number(opMatch[1]);

    const zMatch = body.match(/z-index:\s*(-?[0-9]+)/i);
    if (zMatch) ov.zIndex = Number(zMatch[1]);

    const colMatch = body.match(/(?:^|;|\s)color:\s*([^;!]+)/i);
    if (colMatch) ov.color = colMatch[1].trim();

    const bgMatch = body.match(/background-color:\s*([^;!]+)/i);
    if (bgMatch) ov.bgColor = bgMatch[1].trim();

    if (/display:\s*none/i.test(body)) ov.hidden = true;

    parsed[selector] = ov;
  }

  return parsed;
}

function mergeInspectorCss(existingCss: string, inspectorBlock: string): string {
  const regex = new RegExp(
    `${escapeRegex(OVERRIDE_BLOCK_START)}[\\s\\S]*?${escapeRegex(OVERRIDE_BLOCK_END)}`,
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

  // Canva-style Canvas Design Mode (active by default when Pick tab is open)
  const [isCanvasMode, setIsCanvasMode] = useState(true);
  const [selectedSelector, setSelectedSelector] = useState<string>('');
  const [selectedLabel, setSelectedLabel] = useState<string>('');
  const [hoverRect, setHoverRect] = useState<DOMRect | null>(null);
  const [selectedRect, setSelectedRect] = useState<DOMRect | null>(null);
  const [isInlineEditingText, setIsInlineEditingText] = useState(false);

  const [overrides, setOverrides] = useState<Record<string, ElementOverride>>(() =>
    parseOverridesFromCss(tweaks?.customCss || '')
  );

  // Undo / Redo history stacks
  const [undoStack, setUndoStack] = useState<VisualTweaksConfig[]>([]);
  const [redoStack, setRedoStack] = useState<VisualTweaksConfig[]>([]);

  const merged: VisualTweaksConfig = { ...DEFAULT_VISUAL_TWEAKS, ...tweaks };
  const latestTweaksRef = useRef<VisualTweaksConfig>(merged);
  latestTweaksRef.current = merged;

  const overridesRef = useRef(overrides);
  overridesRef.current = overrides;

  useEffect(() => {
    setOverrides(parseOverridesFromCss(tweaks?.customCss || ''));
  }, [tweaks?.customCss]);

  const commitTweaksWithHistory = useCallback(
    (updater: (prev: VisualTweaksConfig) => VisualTweaksConfig, recordHistory = true) => {
      onChange((prev) => {
        const base = { ...DEFAULT_VISUAL_TWEAKS, ...prev };
        const next = updater(base);
        if (recordHistory) {
          setUndoStack((u) => [...u.slice(-29), base]);
          setRedoStack([]);
        }
        latestTweaksRef.current = next;
        return next;
      });
    },
    [onChange]
  );

  const handleUndo = useCallback(() => {
    setUndoStack((prevUndo) => {
      if (prevUndo.length === 0) return prevUndo;
      const previous = prevUndo[prevUndo.length - 1];
      setRedoStack((r) => [...r, latestTweaksRef.current]);
      latestTweaksRef.current = previous;
      onChange(previous);
      return prevUndo.slice(0, -1);
    });
  }, [onChange]);

  const handleRedo = useCallback(() => {
    setRedoStack((prevRedo) => {
      if (prevRedo.length === 0) return prevRedo;
      const next = prevRedo[prevRedo.length - 1];
      setUndoStack((u) => [...u, latestTweaksRef.current]);
      latestTweaksRef.current = next;
      onChange(next);
      return prevRedo.slice(0, -1);
    });
  }, [onChange]);

  const update = useCallback(
    <K extends keyof VisualTweaksConfig>(key: K, value: VisualTweaksConfig[K]) => {
      commitTweaksWithHistory((prev) => ({ ...prev, [key]: value }));
    },
    [commitTweaksWithHistory]
  );

  const applyElementOverride = useCallback(
    (patch: Partial<ElementOverride>, recordHistory = true) => {
      if (!selectedSelector) return;
      const nextOverrides: Record<string, ElementOverride> = {
        ...overridesRef.current,
        [selectedSelector]: {
          ...(overridesRef.current[selectedSelector] || {}),
          ...patch
        }
      };
      setOverrides(nextOverrides);
      overridesRef.current = nextOverrides;
      const block = serializeOverridesToCss(nextOverrides);
      commitTweaksWithHistory(
        (prev) => ({
          ...prev,
          customCss: mergeInspectorCss(prev.customCss, block)
        }),
        recordHistory
      );
    },
    [selectedSelector, commitTweaksWithHistory]
  );

  const clearSelectedOverride = () => {
    if (!selectedSelector) return;
    const nextOverrides = { ...overridesRef.current };
    delete nextOverrides[selectedSelector];
    setOverrides(nextOverrides);
    overridesRef.current = nextOverrides;
    const block = serializeOverridesToCss(nextOverrides);
    commitTweaksWithHistory((prev) => {
      const nextTextOverrides = { ...(prev.textOverrides || {}) };
      delete nextTextOverrides[selectedSelector];
      return {
        ...prev,
        customCss: mergeInspectorCss(prev.customCss, block),
        textOverrides: nextTextOverrides
      };
    });
  };

  // Keep selection bounding box synced with DOM geometry
  const refreshSelectedRect = useCallback(() => {
    if (!selectedSelector) {
      setSelectedRect(null);
      return;
    }
    try {
      const el = document.querySelector(selectedSelector) as HTMLElement | null;
      if (el) {
        setSelectedRect(el.getBoundingClientRect());
      } else {
        setSelectedRect(null);
      }
    } catch {
      setSelectedRect(null);
    }
  }, [selectedSelector]);

  useEffect(() => {
    refreshSelectedRect();
    const id = window.requestAnimationFrame(refreshSelectedRect);
    window.addEventListener('scroll', refreshSelectedRect, true);
    window.addEventListener('resize', refreshSelectedRect);
    return () => {
      window.cancelAnimationFrame(id);
      window.removeEventListener('scroll', refreshSelectedRect, true);
      window.removeEventListener('resize', refreshSelectedRect);
    };
  }, [refreshSelectedRect, tweaks]);

  // Canva-style click-to-select, hover outline, and double-click inline text edit
  useEffect(() => {
    if (!isOpen || !isCanvasMode) {
      setHoverRect(null);
      return;
    }

    const handleMouseMove = (e: MouseEvent) => {
      if (isInlineEditingText) return;
      const target = e.target as HTMLElement | null;
      if (
        !target ||
        target.closest('[data-visual-tweaker="true"]') ||
        target.closest('[data-canva-overlay="true"]')
      ) {
        setHoverRect(null);
        return;
      }
      setHoverRect(target.getBoundingClientRect());
    };

    const handleClick = (e: MouseEvent) => {
      if (isInlineEditingText) return;
      const target = e.target as HTMLElement | null;
      if (
        !target ||
        target.closest('[data-visual-tweaker="true"]') ||
        target.closest('[data-canva-overlay="true"]')
      ) {
        return;
      }

      e.preventDefault();
      e.stopPropagation();

      const selector = buildUniqueSelector(target);
      const tag = target.tagName.toLowerCase();
      const textHint = (target.innerText || '').trim().slice(0, 24);
      setSelectedSelector(selector);
      setSelectedLabel(textHint ? `<${tag}> "${textHint}"` : `<${tag}>`);
      setSelectedRect(target.getBoundingClientRect());
      setHoverRect(null);
    };

    const handleDoubleClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        !target ||
        target.closest('[data-visual-tweaker="true"]') ||
        target.closest('[data-canva-overlay="true"]')
      ) {
        return;
      }
      // Allow inline editing on leaf/text elements
      if (target.children.length > 2) return;

      e.preventDefault();
      e.stopPropagation();

      const selector = buildUniqueSelector(target);
      setSelectedSelector(selector);
      setIsInlineEditingText(true);
      target.contentEditable = 'true';
      target.focus();

      const finishEditing = () => {
        target.contentEditable = 'false';
        setIsInlineEditingText(false);
        const updatedText = target.innerText;
        commitTweaksWithHistory((prev) => ({
          ...prev,
          textOverrides: {
            ...(prev.textOverrides || {}),
            [selector]: updatedText
          }
        }));
        refreshSelectedRect();
      };

      const onKeyDown = (ke: KeyboardEvent) => {
        if (ke.key === 'Escape' || (ke.key === 'Enter' && !ke.shiftKey)) {
          ke.preventDefault();
          target.blur();
        }
      };

      target.addEventListener('blur', finishEditing, { once: true });
      target.addEventListener('keydown', onKeyDown);
      target.addEventListener(
        'blur',
        () => target.removeEventListener('keydown', onKeyDown),
        { once: true }
      );
    };

    document.addEventListener('mousemove', handleMouseMove, true);
    document.addEventListener('click', handleClick, true);
    document.addEventListener('dblclick', handleDoubleClick, true);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove, true);
      document.removeEventListener('click', handleClick, true);
      document.removeEventListener('dblclick', handleDoubleClick, true);
    };
  }, [isOpen, isCanvasMode, isInlineEditingText, commitTweaksWithHistory, refreshSelectedRect]);

  // Keyboard shortcuts: Ctrl/Cmd+Z Undo, Ctrl/Cmd+Shift+Z Redo, Arrow keys to nudge
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (isInlineEditingText) return;
      const activeTag = (document.activeElement?.tagName || '').toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea' || activeTag === 'select') return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
        return;
      }

      if (!selectedSelector) return;
      const step = e.shiftKey ? 10 : 1;
      const cur = overridesRef.current[selectedSelector] || {};

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        applyElementOverride({ x: (cur.x ?? 0) - step });
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        applyElementOverride({ x: (cur.x ?? 0) + step });
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        applyElementOverride({ y: (cur.y ?? 0) - step });
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        applyElementOverride({ y: (cur.y ?? 0) + step });
      } else if (e.key === 'Escape') {
        setSelectedSelector('');
        setSelectedRect(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isInlineEditingText, selectedSelector, applyElementOverride, handleUndo, handleRedo]);

  // Drag-to-move handler on the Canva selection box
  const startDragMove = (e: React.PointerEvent) => {
    if (!selectedSelector || isInlineEditingText) return;
    e.preventDefault();
    e.stopPropagation();

    const startX = e.clientX;
    const startY = e.clientY;
    const initialOv = overridesRef.current[selectedSelector] || {};
    const baseX = initialOv.x ?? 0;
    const baseY = initialOv.y ?? 0;

    setUndoStack((u) => [...u.slice(-29), latestTweaksRef.current]);
    setRedoStack([]);

    const onMove = (pe: PointerEvent) => {
      const dx = Math.round(pe.clientX - startX);
      const dy = Math.round(pe.clientY - startY);
      applyElementOverride({ x: baseX + dx, y: baseY + dy }, false);
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  // Drag corner handle to resize width / scale
  const startCornerResize = (e: React.PointerEvent) => {
    if (!selectedSelector || !selectedRect) return;
    e.preventDefault();
    e.stopPropagation();

    const startX = e.clientX;
    const initialOv = overridesRef.current[selectedSelector] || {};
    const baseScale = initialOv.scale ?? 1;
    const baseWidth = selectedRect.width || 120;

    setUndoStack((u) => [...u.slice(-29), latestTweaksRef.current]);
    setRedoStack([]);

    const onMove = (pe: PointerEvent) => {
      const dx = pe.clientX - startX;
      const ratio = Math.max(0.3, Math.min(2.5, (baseWidth + dx) / baseWidth));
      const nextScale = Number((baseScale * ratio).toFixed(2));
      applyElementOverride({ scale: nextScale }, false);
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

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
    <>
      {/* CANVA-STYLE LIVE CANVAS HOVER & SELECTION BOUNDING BOX */}
      {isCanvasMode && hoverRect && !isInlineEditingText && (
        <div
          data-canva-overlay="true"
          style={{
            position: 'fixed',
            top: hoverRect.top,
            left: hoverRect.left,
            width: hoverRect.width,
            height: hoverRect.height,
            pointerEvents: 'none',
            zIndex: 64
          }}
          className="border border-dashed border-amber-400/80 rounded transition-all duration-75"
        />
      )}

      {isCanvasMode && selectedRect && !isInlineEditingText && (
        <div
          data-canva-overlay="true"
          style={{
            position: 'fixed',
            top: selectedRect.top,
            left: selectedRect.left,
            width: selectedRect.width,
            height: selectedRect.height,
            zIndex: 65
          }}
          className="border-2 border-amber-400 shadow-[0_0_0_1px_rgba(0,0,0,0.6)] pointer-events-none"
        >
          {/* Floating Canva Mini-Toolbar above selected element */}
          <div
            style={{ pointerEvents: 'auto' }}
            className="absolute -top-9 left-0 flex items-center gap-1 px-2 py-1 rounded-lg bg-neutral-900/95 border border-amber-500/50 shadow-xl text-[10px] font-bold text-neutral-100 whitespace-nowrap"
          >
            <button
              type="button"
              onPointerDown={startDragMove}
              className="px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 hover:bg-amber-500/30 flex items-center gap-1 cursor-grab active:cursor-grabbing"
              title="Drag to move element"
            >
              <Move className="w-3 h-3" />
              Drag
            </button>
            <span className="text-neutral-500 font-mono">
              {currentOverride.x ?? 0},{currentOverride.y ?? 0}
            </span>
            <button
              type="button"
              onClick={() => {
                const el = document.querySelector(selectedSelector) as HTMLElement | null;
                if (el && el.children.length <= 2) {
                  setIsInlineEditingText(true);
                  el.contentEditable = 'true';
                  el.focus();
                }
              }}
              className="p-1 rounded hover:bg-neutral-800 text-neutral-300 hover:text-amber-300 cursor-pointer"
              title="Edit text directly"
            >
              <TextCursorIcon className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={() => applyElementOverride({ hidden: !currentOverride.hidden })}
              className="p-1 rounded hover:bg-neutral-800 text-neutral-300 hover:text-red-300 cursor-pointer"
              title="Hide element"
            >
              <EyeOff className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={clearSelectedOverride}
              className="p-1 rounded hover:bg-neutral-800 text-neutral-300 hover:text-red-300 cursor-pointer"
              title="Reset element"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>

          {/* Draggable interior area */}
          <div
            onPointerDown={startDragMove}
            style={{ pointerEvents: 'auto' }}
            className="w-full h-full cursor-move"
          />

          {/* 4 Canva Corner Resize Handles */}
          {[
            '-top-1.5 -left-1.5 cursor-nwse-resize',
            '-top-1.5 -right-1.5 cursor-nesw-resize',
            '-bottom-1.5 -left-1.5 cursor-nesw-resize',
            '-bottom-1.5 -right-1.5 cursor-nwse-resize'
          ].map((pos, idx) => (
            <div
              key={idx}
              onPointerDown={startCornerResize}
              style={{ pointerEvents: 'auto' }}
              className={`absolute ${pos} w-3 h-3 rounded-full bg-white border-2 border-amber-500 shadow`}
            />
          ))}
        </div>
      )}

      {/* INSPECTOR & TWEAKER DRAWER */}
      <div
        data-visual-tweaker="true"
        className="fixed top-16 right-3 sm:right-5 z-[70] w-[calc(100vw-1.5rem)] max-w-sm rounded-2xl bg-neutral-950/92 backdrop-blur-xl border border-amber-500/40 shadow-2xl text-neutral-100 overflow-hidden"
      >
        {/* Header with Undo / Redo */}
        <div className="px-4 py-3 bg-neutral-900/90 border-b border-neutral-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-300">
              Visual Studio
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={handleUndo}
              disabled={undoStack.length === 0}
              className="p-1 rounded-lg hover:bg-neutral-800 text-neutral-300 disabled:opacity-30 cursor-pointer"
              title="Undo (Ctrl+Z)"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={redoStack.length === 0}
              className="p-1 rounded-lg hover:bg-neutral-800 text-neutral-300 disabled:opacity-30 cursor-pointer"
              title="Redo (Ctrl+Shift+Z)"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>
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
                setIsCanvasMode(false);
                setSelectedSelector('');
                onClose();
              }}
              className="p-1 rounded-lg hover:bg-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
              aria-label="Close Visual Studio"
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
                { id: 'pick', label: 'Canvas', icon: MousePointer2 },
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
              {activeTab === 'pick' && (
                <div className="space-y-3.5">
                  <button
                    type="button"
                    onClick={() => {
                      setIsCanvasMode((v) => !v);
                      if (isCanvasMode) {
                        setSelectedSelector('');
                        setSelectedRect(null);
                      }
                    }}
                    className={`w-full py-2.5 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-2 cursor-pointer transition-all ${
                      isCanvasMode
                        ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/30'
                        : 'bg-amber-500/15 border border-amber-500/40 text-amber-300 hover:bg-amber-500/25'
                    }`}
                  >
                    <MousePointer2 className="w-4 h-4" />
                    {isCanvasMode
                      ? 'Canvas Edit Mode: ON (Click, Drag, Double-Click)'
                      : 'Enable Canvas Edit Mode'}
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

                      {/* Position X / Y */}
                      <div className="grid grid-cols-2 gap-2">
                        <div className="bg-neutral-900 px-2.5 py-1.5 rounded-lg border border-neutral-800 flex items-center justify-between">
                          <span className="text-[11px] text-neutral-400">X Offset</span>
                          <input
                            type="number"
                            value={currentOverride.x ?? 0}
                            onChange={(e) => applyElementOverride({ x: Number(e.target.value) })}
                            className="w-14 bg-transparent text-right font-mono text-amber-300 focus:outline-none"
                          />
                        </div>
                        <div className="bg-neutral-900 px-2.5 py-1.5 rounded-lg border border-neutral-800 flex items-center justify-between">
                          <span className="text-[11px] text-neutral-400">Y Offset</span>
                          <input
                            type="number"
                            value={currentOverride.y ?? 0}
                            onChange={(e) => applyElementOverride({ y: Number(e.target.value) })}
                            className="w-14 bg-transparent text-right font-mono text-amber-300 focus:outline-none"
                          />
                        </div>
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
                          min={0.4}
                          max={2.2}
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

                      {/* Layer Z-Index */}
                      <div className="flex items-center justify-between bg-neutral-900 px-2.5 py-1.5 rounded-lg border border-neutral-800">
                        <span className="text-[11px] text-neutral-300">Layer Order (z-index)</span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() =>
                              applyElementOverride({ zIndex: (currentOverride.zIndex ?? 1) - 1 })
                            }
                            className="px-2 py-0.5 rounded bg-neutral-800 hover:bg-neutral-700 text-xs font-bold cursor-pointer"
                          >
                            Back
                          </button>
                          <span className="font-mono text-amber-300 min-w-[24px] text-center">
                            {currentOverride.zIndex ?? 0}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              applyElementOverride({ zIndex: (currentOverride.zIndex ?? 0) + 1 })
                            }
                            className="px-2 py-0.5 rounded bg-neutral-800 hover:bg-neutral-700 text-xs font-bold cursor-pointer"
                          >
                            Front
                          </button>
                        </div>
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
                    <div className="text-[11px] text-neutral-400 space-y-1.5 py-3 px-2 bg-neutral-900/50 rounded-xl border border-neutral-800/80">
                      <p className="font-semibold text-neutral-200">Canva-Style Controls:</p>
                      <p>• <strong>Click</strong> any element on the page to select it.</p>
                      <p>• <strong>Drag</strong> the selection box or use <strong>Arrow keys</strong> to move it.</p>
                      <p>• <strong>Drag corner dots</strong> to resize proportionally.</p>
                      <p>• <strong>Double-click</strong> any text to edit it inline.</p>
                      <p>• <strong>Ctrl/Cmd + Z</strong> to undo any change.</p>
                    </div>
                  )}
                </div>
              )}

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
                            commitTweaksWithHistory((prev) => ({
                              ...prev,
                              accentColor: p.accent,
                              bgColor: p.bg,
                              cardBgColor: p.card
                            }))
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

              {activeTab === 'type' && (
                <>
                  {renderSlider('Global Text Size', 'globalFontScale', 0.85, 1.25, 0.02, '', true)}
                  {renderSlider('Hero Headline Size', 'heroHeadlineScale', 0.7, 1.4, 0.05, '', true)}
                  {renderSlider('Product Title Size', 'productTitleScale', 0.75, 1.5, 0.05, '', true)}
                  {renderSlider('Heading Letter Spacing', 'headingLetterSpacing', 0, 0.2, 0.01, 'em')}
                </>
              )}

              {activeTab === 'layout' && (
                <>
                  {renderSlider('Card Roundness', 'cardRadiusPx', 0, 32, 2, 'px')}
                  {renderSlider('Product Grid Gap', 'gridGapPx', 8, 32, 2, 'px')}
                  {renderSlider('WhatsApp Height (Phone)', 'whatsAppBottomMobilePx', 64, 240, 4, 'px')}
                  {renderSlider('WhatsApp Right Offset (Phone)', 'whatsAppRightMobilePx', 8, 48, 2, 'px')}
                  {renderSlider('WhatsApp Button Size', 'whatsAppScale', 0.7, 1.4, 0.05, '', true)}
                </>
              )}

              {activeTab === 'css' && (
                <div className="space-y-2">
                  <p className="text-[11px] text-neutral-400 leading-relaxed">
                    Edit any CSS rule live. Drag, resize, and color overrides from{' '}
                    <strong>Canvas</strong> mode sync here automatically.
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
                  overridesRef.current = {};
                  setSelectedSelector('');
                  setSelectedRect(null);
                  setUndoStack([]);
                  setRedoStack([]);
                  latestTweaksRef.current = DEFAULT_VISUAL_TWEAKS;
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
                onClick={() => onSaveLive(latestTweaksRef.current)}
                className="flex-1 px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Save Live
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
};
