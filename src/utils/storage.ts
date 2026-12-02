import { DEFAULT_LAYOUT_CONFIG, SiteLayoutConfig } from '../config/layoutConfig';

const LEGACY_HERO_DESCRIPTIONS = new Set([
  '100% genuine factory-sealed Nicotine Salts, Freebase liquids, Pod Systems, 15k+ Puff Disposables, and replacement coils delivered to your doorstep in hours.',
  'Explore curated premium Nicsalts, Freebase juices, Pod Kits, 15,000+ Puff Disposables, and genuine Coils with instant Dhaka delivery and bKash / Cash on Delivery.'
]);

const LEGACY_FOOTER_DESCRIPTIONS = new Set([
  "Bangladesh's most authentic online vape store. Delivering genuine imported Nic Salts, Freebase liquids, Pod Systems, 15k Disposables, Coils and Cotton with express delivery across Dhaka and all 64 districts in Bangladesh."
]);

export const FALLBACK_PRODUCT_IMAGE =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'%3E%3Crect width='400' height='400' fill='%23171717'/%3E%3Crect x='24' y='24' width='352' height='352' rx='24' fill='%231f1f1f' stroke='%23f59e0b' stroke-opacity='0.25' stroke-width='2'/%3E%3Ctext x='200' y='190' text-anchor='middle' fill='%23f59e0b' font-family='sans-serif' font-size='22' font-weight='700'%3EVAPE PRODUCT%3C/text%3E%3Ctext x='200' y='220' text-anchor='middle' fill='%23737373' font-family='sans-serif' font-size='13'%3EImage Unavailable%3C/text%3E%3C/svg%3E";

export function handleImageFallback(e: { currentTarget: HTMLImageElement }): void {
  const img = e.currentTarget;
  if (img.dataset.fallbackApplied === 'true') return;
  img.dataset.fallbackApplied = 'true';
  img.src = FALLBACK_PRODUCT_IMAGE;
}

function safeNonNegNumber(value: unknown, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

export function safeGetStorageItem(key: string): string | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function safeSetStorageItem(key: string, value: string): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function safeRemoveStorageItem(key: string): boolean {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    window.localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

export function safeReadJSONArray<T>(
  key: string,
  fallback: T[],
  validator?: (item: unknown) => item is T
): T[] {
  try {
    const raw = safeGetStorageItem(key);
    if (!raw) return fallback;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return fallback;
    if (!validator) return parsed as T[];
    const valid = parsed.filter(validator);
    return valid.length > 0 || parsed.length === 0 ? valid : fallback;
  } catch {
    return fallback;
  }
}

export function safeWriteJSON(key: string, value: unknown): boolean {
  try {
    return safeSetStorageItem(key, JSON.stringify(value));
  } catch {
    return false;
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function getLocalStorageUsage(): {
  usedBytes: number;
  usedKB: number;
  maxKB: number;
  percentUsed: number;
} {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return { usedBytes: 0, usedKB: 0, maxKB: 5120, percentUsed: 0 };
    }
    let totalChars = 0;
    for (let i = 0; i < window.localStorage.length; i++) {
      const key = window.localStorage.key(i);
      if (key) {
        const val = window.localStorage.getItem(key) || '';
        totalChars += key.length + val.length;
      }
    }
    const usedBytes = totalChars * 2; // UTF-16
    const usedKB = Math.round(usedBytes / 1024);
    const maxKB = 5120; // Typical 5MB quota
    const percentUsed = Math.min(100, Math.round((usedKB / maxKB) * 100));
    return { usedBytes, usedKB, maxKB, percentUsed };
  } catch {
    return { usedBytes: 0, usedKB: 0, maxKB: 5120, percentUsed: 0 };
  }
}

export function loadLayoutConfig(storageKey = 'dhakaiya_layout_config'): SiteLayoutConfig {
  try {
    const raw = safeGetStorageItem(storageKey);
    if (!raw) return DEFAULT_LAYOUT_CONFIG;
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed)) return DEFAULT_LAYOUT_CONFIG;

    const parsedCategoryLabels = isRecord(parsed.categoryLabels) ? parsed.categoryLabels : {};
    const mergedCategoryLabels = { ...DEFAULT_LAYOUT_CONFIG.categoryLabels };
    (Object.keys(DEFAULT_LAYOUT_CONFIG.categoryLabels) as Array<keyof SiteLayoutConfig['categoryLabels']>).forEach(
      (k) => {
        const candidate = parsedCategoryLabels[k];
        if (isRecord(candidate)) {
          mergedCategoryLabels[k] = {
            ...DEFAULT_LAYOUT_CONFIG.categoryLabels[k],
            ...candidate
          } as SiteLayoutConfig['categoryLabels'][typeof k];
        }
      }
    );

    const merged: SiteLayoutConfig = {
      store: {
        ...DEFAULT_LAYOUT_CONFIG.store,
        ...(isRecord(parsed.store) ? parsed.store : {})
      },
      payments: {
        ...DEFAULT_LAYOUT_CONFIG.payments,
        ...(isRecord(parsed.payments) ? parsed.payments : {})
      },
      delivery: {
        ...DEFAULT_LAYOUT_CONFIG.delivery,
        ...(isRecord(parsed.delivery) ? parsed.delivery : {})
      },
      announcementBar: {
        ...DEFAULT_LAYOUT_CONFIG.announcementBar,
        ...(isRecord(parsed.announcementBar) ? parsed.announcementBar : {})
      },
      splashAnimation: {
        ...DEFAULT_LAYOUT_CONFIG.splashAnimation,
        ...(isRecord(parsed.splashAnimation) ? parsed.splashAnimation : {})
      },
      hero: {
        ...DEFAULT_LAYOUT_CONFIG.hero,
        ...(isRecord(parsed.hero) ? parsed.hero : {}),
        stats:
          isRecord(parsed.hero) && Array.isArray(parsed.hero.stats)
            ? parsed.hero.stats
            : DEFAULT_LAYOUT_CONFIG.hero.stats,
        quickHighlights:
          isRecord(parsed.hero) && Array.isArray(parsed.hero.quickHighlights)
            ? parsed.hero.quickHighlights
            : DEFAULT_LAYOUT_CONFIG.hero.quickHighlights,
        bentoCards:
          isRecord(parsed.hero) && Array.isArray(parsed.hero.bentoCards)
            ? parsed.hero.bentoCards
            : DEFAULT_LAYOUT_CONFIG.hero.bentoCards
      },
      navigation: {
        ...DEFAULT_LAYOUT_CONFIG.navigation,
        ...(isRecord(parsed.navigation) ? parsed.navigation : {})
      },
      categoryLabels: mergedCategoryLabels,
      productCatalog: {
        ...DEFAULT_LAYOUT_CONFIG.productCatalog,
        ...(isRecord(parsed.productCatalog) ? parsed.productCatalog : {})
      },
      trustBadges: {
        ...DEFAULT_LAYOUT_CONFIG.trustBadges,
        ...(isRecord(parsed.trustBadges) ? parsed.trustBadges : {}),
        items:
          isRecord(parsed.trustBadges) && Array.isArray(parsed.trustBadges.items)
            ? parsed.trustBadges.items
            : DEFAULT_LAYOUT_CONFIG.trustBadges.items
      },
      compatibilityChecker: {
        ...DEFAULT_LAYOUT_CONFIG.compatibilityChecker,
        ...(isRecord(parsed.compatibilityChecker) ? parsed.compatibilityChecker : {})
      },
      testimonials: {
        ...DEFAULT_LAYOUT_CONFIG.testimonials,
        ...(isRecord(parsed.testimonials) ? parsed.testimonials : {})
      },
      floatingWhatsApp: {
        ...DEFAULT_LAYOUT_CONFIG.floatingWhatsApp,
        ...(isRecord(parsed.floatingWhatsApp) ? parsed.floatingWhatsApp : {})
      },
      footer: {
        ...DEFAULT_LAYOUT_CONFIG.footer,
        ...(isRecord(parsed.footer) ? parsed.footer : {})
      }
    };

    // Sanitize numeric configuration values so corrupted storage never creates NaN totals
    merged.delivery.insideDhakaFee = safeNonNegNumber(
      merged.delivery.insideDhakaFee,
      DEFAULT_LAYOUT_CONFIG.delivery.insideDhakaFee
    );
    merged.delivery.subDhakaFee = safeNonNegNumber(
      merged.delivery.subDhakaFee,
      DEFAULT_LAYOUT_CONFIG.delivery.subDhakaFee
    );
    merged.delivery.outsideDhakaFee = safeNonNegNumber(
      merged.delivery.outsideDhakaFee,
      DEFAULT_LAYOUT_CONFIG.delivery.outsideDhakaFee
    );
    merged.delivery.freeDeliveryThreshold = safeNonNegNumber(
      merged.delivery.freeDeliveryThreshold,
      DEFAULT_LAYOUT_CONFIG.delivery.freeDeliveryThreshold
    );
    merged.delivery.outsideDhakaDiscountedFee = safeNonNegNumber(
      merged.delivery.outsideDhakaDiscountedFee,
      DEFAULT_LAYOUT_CONFIG.delivery.outsideDhakaDiscountedFee
    );
    merged.splashAnimation.durationSeconds = Math.max(
      1,
      Math.min(
        10,
        safeNonNegNumber(
          merged.splashAnimation.durationSeconds,
          DEFAULT_LAYOUT_CONFIG.splashAnimation.durationSeconds
        )
      )
    );
    merged.productCatalog.gridColumnsDesktop =
      merged.productCatalog.gridColumnsDesktop === 3 ? 3 : 4;

    // Migrate old default descriptions seamlessly while preserving custom user edits
    if (LEGACY_HERO_DESCRIPTIONS.has(merged.hero.description)) {
      merged.hero.description = DEFAULT_LAYOUT_CONFIG.hero.description;
    }
    if (LEGACY_FOOTER_DESCRIPTIONS.has(merged.footer.aboutDescription)) {
      merged.footer.aboutDescription = DEFAULT_LAYOUT_CONFIG.footer.aboutDescription;
    }

    return merged;
  } catch {
    return DEFAULT_LAYOUT_CONFIG;
  }
}

export function escapeHtml(str: unknown): string {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function safeCopyText(text: string): Promise<boolean> {
  try {
    if (navigator?.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function openExternalUrl(url: string): void {
  try {
    const trimmed = String(url || '').trim();
    if (!trimmed) return;
    const parsed = new URL(trimmed, window.location.origin);
    const allowedProtocols = new Set(['https:', 'http:', 'mailto:', 'tel:']);
    if (!allowedProtocols.has(parsed.protocol)) return;

    const link = document.createElement('a');
    link.href = parsed.href;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch {
    // Ignore invalid or blocked URLs
  }
}
