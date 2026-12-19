import React, { useState, useEffect, useMemo, useDeferredValue, useRef, useCallback, lazy, Suspense } from 'react';
import { createPortal } from 'react-dom';
import { FloatingReviewButton } from './components/FloatingReviewButton';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';
import {
  Search,
  X,
  ArrowUpDown,
  MessageCircle,
  Filter,
  ShoppingBag
} from 'lucide-react';
import {
  ProductCategory,
  Product,
  CartItem,
  Order,
  Coupon,
  CustomerReview,
  NicotineStrength,
  POSSale,
  POSSaleItem, POSReturnRecord,
  StockMovement,
  CustomerRecord,
  CustomerAccount
} from './types';
import { Navbar } from './components/Navbar';
import { LuxuryHero } from './components/LuxuryHero';
import { CategoryNav } from './components/CategoryNav';
import { BrandSubBar } from './components/BrandSubBar';
import { ProductCard } from './components/ProductCard';
const ProductQuickViewModal = lazy(() =>
  import('./components/ProductQuickViewModal').then((m) => ({
    default: m.ProductQuickViewModal
  }))
);
const CartDrawer = lazy(() =>
  import('./components/CartDrawer').then((m) => ({ default: m.CartDrawer }))
);
const AdminLoginModal = lazy(() =>
  import('./components/admin/AdminLoginModal').then((m) => ({ default: m.AdminLoginModal }))
);
const AdminPOS = lazy(() => import('./components/pos/AdminPOS'));
const CompatibilityChecker = lazy(() =>
  import('./components/CompatibilityChecker').then((m) => ({
    default: m.CompatibilityChecker
  }))
);
import { FeedbackSection } from './components/FeedbackSection';
import { AgeGateModal } from './components/AgeGateModal';
import { FloatingWhatsApp } from './components/FloatingWhatsApp';
import { Footer } from './components/Footer';
import { SplashIntroAnimation } from './components/SplashIntroAnimation';
import type { ClearDataScope } from './components/admin/OwnerSecuritySettings';
import { AnnouncementBar } from './components/AnnouncementBar';
import { TrustBadges } from './components/TrustBadges';
import { AmbientMotes, VariantSwapBadge } from './components/VibeEffects';
const NewOrderAlertBanner = lazy(() =>
  import('./components/admin/NewOrderAlertBanner').then((m) => ({
    default: m.NewOrderAlertBanner
  }))
);
import { loadMerchantConfig } from './components/admin/DeliveryMerchantPanel';
import { MobileBottomNav } from './components/MobileBottomNav';
import { DeliveryCutoffBanner } from './components/DeliveryCutoffBanner';
import { useDeviceMode } from './hooks/useDeviceMode';
import {
  playNewOrderChime,
  showBrowserOrderNotification,
  dispatchOrderToMerchant
} from './services/deliveryMerchantService';
import './styles/vibeEffects.css';
import './styles/deviceModes.css';
import {
  DEFAULT_LAYOUT_CONFIG,
  DEFAULT_VISUAL_TWEAKS,
  SiteLayoutConfig,
  VisualTweaksConfig
} from './config/layoutConfig';
import {
  loadLayoutConfig,
  safeReadJSONArray,
  safeWriteJSON,
  safeRemoveStorageItem,
  openExternalUrl
} from './utils/storage';
import {
  isOwnerSessionActive,
  setOwnerSessionActive,
  isOwnerAccessRoute,
  clearOwnerAccessUrl
} from './utils/ownerAuth';
import {
  loadCustomerAccounts,
  saveCustomerAccounts,
  getActiveCustomerSessionId,
  setActiveCustomerSessionId,
  applyOrderPointsToAccount,
  isValidCustomerAccount,
  normalizePhoneNumber,
  calculateEarnedPoints
} from './utils/customerAuth';
import { trackAddToCart, trackPurchase, trackEvent } from './utils/analytics';
import { useFirebase } from './contexts/FirebaseContext';
import {
  fetchPublicBootstrap,
  readCachedPublicBootstrap,
  submitOrderToCloud,
  submitReviewToCloud,
  updateUserProfileInCloud,
  fetchMyOrdersFromCloud,
  fetchAdminBundleFromCloud,
  saveStorefrontConfigCloud,
  saveProductCloud,
  deleteProductCloud,
  updateOrderStatusCloud,
  saveCouponCloud,
  deleteCouponCloud,
  toggleReviewVerifiedCloud,
  deleteReviewCloud,
  saveCustomerRecordCloud,
  deleteCustomerRecordCloud,
  savePOSSaleCloud,
  saveStockMovementCloud,
  clearDataScopeCloud,
  syncAllStoreDataCloud
} from './services/cloudApi';

const VapeAIChatbot = lazy(() =>
  import('./components/VapeAIChatbot').then((m) => ({ default: m.VapeAIChatbot }))
);
const CheckoutModal = lazy(() =>
  import('./components/CheckoutModal').then((m) => ({ default: m.CheckoutModal }))
);
const CustomerAccountModal = lazy(() =>
  import('./components/CustomerAccountModal').then((m) => ({
    default: m.CustomerAccountModal
  }))
);
const OrderSuccessModal = lazy(() =>
  import('./components/OrderSuccessModal').then((m) => ({ default: m.OrderSuccessModal }))
);
const OrderTrackerModal = lazy(() =>
  import('./components/OrderTrackerModal').then((m) => ({ default: m.OrderTrackerModal }))
);
const AuthenticityChecker = lazy(() =>
  import('./components/AuthenticityChecker').then((m) => ({
    default: m.AuthenticityChecker
  }))
);
const DeviceCompareModal = lazy(() =>
  import('./components/DeviceCompareModal').then((m) => ({ default: m.DeviceCompareModal }))
);

const DEFAULT_FACEBOOK_URL = 'https://www.facebook.com/dhakaiyasmoke.bd/';
const DEFAULT_INSTAGRAM_URL = 'https://www.instagram.com/dhakaiya_smoke/';

const withStoreSocialLinks = (cfg: SiteLayoutConfig): SiteLayoutConfig => {
  const currentStore = cfg.store || ({} as SiteLayoutConfig['store']);
  return {
    ...cfg,
    store: {
      ...currentStore,
      facebookUrl: (currentStore.facebookUrl || '').trim() || DEFAULT_FACEBOOK_URL,
      instagramUrl: (currentStore.instagramUrl || '').trim() || DEFAULT_INSTAGRAM_URL
    }
  };
};

const trackMetaPixel = (
  event: 'AddToCart' | 'Purchase',
  params: Record<string, unknown>
) => {
  if (typeof window !== 'undefined') {
    const fbq = (window as unknown as {
      fbq?: (cmd: string, ev: string, data: Record<string, unknown>) => void;
    }).fbq;
    if (typeof fbq === 'function') {
      fbq('track', event, params);
    }
  }
};

export const FLAVOR_PROFILES = [
  {
    value: 'Fruity (Non-Ice)',
    description:
      'Single fruits (mango, grape, apple), tropical blends, mixed berries, citrus, melons.'
  },
  {
    value: 'Fruity Ice',
    description:
      'Any fruit profile paired with a cooling agent (e.g., Lush Ice/Watermelon Ice, Mango Ice, Blue Razz Ice, Grape Ice).'
  },
  {
    value: 'Mint & Menthol',
    description:
      'Pure menthol, spearmint, peppermint, wintergreen, sweet mint, extreme/polar ice.'
  },
  {
    value: 'Tobacco (Non-Ice)',
    description:
      'Classic/Virginia, bold/cigar, fire-cured, and sweet tobacco (RY4, caramel, vanilla, honey, or nutty tobacco).'
  },
  {
    value: 'Menthol Tobacco',
    description:
      'Traditional or sweet tobacco blended with a cooling mint or menthol finish.'
  },
  {
    value: 'Dessert & Bakery',
    description:
      'Custards, cakes, pies, cookies, donuts, pastries, waffles, pancakes, and crumbles.'
  },
  {
    value: 'Creamy & Milky',
    description:
      'Vanilla cream, fruit milks (strawberry milk), cereal & milk, yogurt, and ice cream (available with or without a light cooling finish).'
  },
  {
    value: 'Candy & Confectionery (Ice & Non-Ice)',
    description:
      'Gummies, sour belts, bubblegum, cotton candy, hard candies, and lollipops.'
  },
  {
    value: 'Beverages (Ice & Non-Ice)',
    description:
      'Coffee/espresso, teas (iced tea, peach tea, matcha), sodas/colas, lemonades, energy drinks, smoothies, milkshakes, and cocktails (mojito, piña colada).'
  },
  {
    value: 'Nutty & Spiced',
    description:
      'Hazelnut, peanut butter, almond, pistachio, cinnamon, clove, and chai spice.'
  }
] as const;

export type FlavorProfileValue = (typeof FLAVOR_PROFILES)[number]['value'];

const LEGACY_FLAVOR_MAP: Record<string, string> = {
  'Icy Fruit': 'Fruity Ice',
  'Fruit (Non-Ice)': 'Fruity (Non-Ice)',
  Tropical: 'Fruity (Non-Ice)',
  'Berry Blend': 'Fruity (Non-Ice)',
  'Classic Tobacco': 'Tobacco (Non-Ice)',
  'Cream & Custard': 'Creamy & Milky',
  'Beverage & Energy': 'Beverages (Ice & Non-Ice)',
  'Candy & Sweet': 'Candy & Confectionery (Ice & Non-Ice)'
};

const LEGACY_CLOUD_MIRROR_KEYS = [
  'dhakaiya_pos_products',
  'dhakaiya_smoke_orders',
  'dhakaiya_smoke_coupons',
  'dhakaiya_pos_sales',
  'dhakaiya_pos_movements',
  'dhakaiya_smoke_customers',
  'dhakaiya_smoke_reviews'
];

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

const isValidProduct = (v: unknown): v is Product =>
  isRecord(v) &&
  typeof v.id === 'string' &&
  typeof v.name === 'string' &&
  typeof v.price === 'number' &&
  Number.isFinite(v.price) &&
  typeof v.category === 'string' &&
  typeof v.brand === 'string';

const isValidOrder = (v: unknown): v is Order =>
  isRecord(v) &&
  typeof v.orderId === 'string' &&
  isRecord(v.customer) &&
  typeof v.customer.fullName === 'string' &&
  Array.isArray(v.items) &&
  typeof v.total === 'number' &&
  Number.isFinite(v.total);

const isValidCoupon = (v: unknown): v is Coupon =>
  isRecord(v) &&
  typeof v.id === 'string' &&
  typeof v.code === 'string' &&
  typeof v.discountValue === 'number' &&
  Number.isFinite(v.discountValue);

const isValidPOSSale = (v: unknown): v is POSSale =>
  isRecord(v) &&
  typeof v.id === 'string' &&
  typeof v.receiptNo === 'string' &&
  Array.isArray(v.items) &&
  typeof v.total === 'number' &&
  Number.isFinite(v.total);

const isValidStockMovement = (v: unknown): v is StockMovement =>
  isRecord(v) && typeof v.id === 'string' && typeof v.productId === 'string';

const isValidCartItem = (v: unknown): v is CartItem =>
  isRecord(v) &&
  isValidProduct(v.product) &&
  typeof v.quantity === 'number' &&
  Number.isFinite(v.quantity) &&
  v.quantity > 0;

const isValidReview = (v: unknown): v is CustomerReview =>
  isRecord(v) &&
  typeof v.id === 'string' &&
  typeof v.author === 'string' &&
  typeof v.comment === 'string';

const isValidCustomerRecord = (v: unknown): v is CustomerRecord =>
  isRecord(v) && typeof v.id === 'string' && typeof v.fullName === 'string';

export default function App() {
  const { isMobile } = useDeviceMode();
  const initialBootstrap = useMemo(() => readCachedPublicBootstrap(), []);
  const [layoutConfig, setLayoutConfig] = useState<SiteLayoutConfig>(() =>
    withStoreSocialLinks(initialBootstrap?.layoutConfig || loadLayoutConfig())
  );
  const activeVisualTweaks = useMemo<VisualTweaksConfig>(
    () => ({ ...DEFAULT_VISUAL_TWEAKS, ...(layoutConfig.visualTweaks || {}) }),
    [layoutConfig.visualTweaks]
  );

  const [isPrivacyPage, setIsPrivacyPage] = useState<boolean>(
    () => window.location.pathname === '/privacy-policy'
  );

  const [showSplash, setShowSplash] = useState<boolean>(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(() => Boolean(isOwnerSessionActive()));
  const [adminLoginOpen, setAdminLoginOpen] = useState<boolean>(
    () => Boolean(isOwnerAccessRoute() && !isOwnerSessionActive())
  );

  const [shouldMountChatbot] = useState<boolean>(true);

  const [activeCategory, setActiveCategory] = useState<ProductCategory>(() =>
    isOwnerAccessRoute() && isOwnerSessionActive() ? 'admin-pos' : 'all'
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const deferredSearchQuery = useDeferredValue(searchQuery);

  const [selectedBrand, setSelectedBrand] = useState<string>('all');
  const [selectedStrength, setSelectedStrength] = useState<string>('all');
  const [selectedFlavor, setSelectedFlavor] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'featured' | 'price-low' | 'price-high' | 'rating'>(
    'featured'
  );
  const [showInStockOnly, setShowInStockOnly] = useState<boolean>(false);
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState<boolean>(false);

  const {
    user: firebaseUser,
    cloudAccount,
    isAuthReady,
    isFirebaseAdmin,
    getIdToken,
    signInWithGoogle,
    signOutFirebase
  } = useFirebase();
  const [isCloudSyncing, setIsCloudSyncing] = useState<boolean>(false);

  const runAdminCloudOp = useCallback(
    (op: (token: string) => Promise<unknown>) => {
      if (!isFirebaseAdmin) return;
      void getIdToken()
        .then((token) => {
          if (token) return op(token);
        })
        .catch((err) => {
          console.error('Admin cloud operation failed:', err);
        });
    },
    [isFirebaseAdmin, getIdToken]
  );

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const lastBootstrapFetchRef = useRef<number>(0);

  const latestLayoutConfigRef = useRef<SiteLayoutConfig>(layoutConfig);
  latestLayoutConfigRef.current = layoutConfig;
  const lastLocalLayoutEditAtRef = useRef<number>(0);

  const commitLayoutConfig = useCallback(
    (updater: React.SetStateAction<SiteLayoutConfig>, persistCloud = false) => {
      setLayoutConfig((prev) => {
        const rawNext = typeof updater === 'function' ? updater(prev) : updater;
        const next = withStoreSocialLinks(rawNext);
        latestLayoutConfigRef.current = next;
        lastLocalLayoutEditAtRef.current = Date.now();
        safeWriteJSON('dhakaiya_layout_config', next);
        if (persistCloud) {
          runAdminCloudOp((token) => saveStorefrontConfigCloud(next, token));
        }
        return next;
      });
    },
    [runAdminCloudOp]
  );

  const showToast = (msg: string) => {
    setToastMessage(String(msg || ''));
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 3200);
  };

  useEffect(() => {
    const handlePopState = () => {
      setIsPrivacyPage(window.location.pathname === '/privacy-policy');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const openPrivacyPage = (e?: React.MouseEvent) => {
    if (e) e.preventDefault();
    window.history.pushState({}, '', '/privacy-policy');
    setIsPrivacyPage(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closePrivacyPage = () => {
    window.history.pushState({}, '', '/');
    setIsPrivacyPage(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const wantsReview =
      window.location.hash === '#feedback-section' || params.get('review') === '1';

    if (!wantsReview) return;

    const timer = window.setTimeout(() => {
      const el = document.getElementById('feedback-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        const input = document.getElementById('review-author-input') as HTMLInputElement | null;
        input?.focus({ preventScroll: true });
      }
    }, 500);

    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const t = { ...DEFAULT_VISUAL_TWEAKS, ...activeVisualTweaks };
    const root = document.documentElement;

    root.style.setProperty('--ds-accent', t.accentColor);
    root.style.setProperty('--ds-bg', t.bgColor);
    root.style.setProperty('--ds-card-bg', t.cardBgColor);
    root.style.setProperty('--ds-glow', String(t.glowIntensity));
    root.style.setProperty('--ds-font-scale', String(t.globalFontScale));
    root.style.setProperty('--ds-hero-headline-scale', String(t.heroHeadlineScale));
    root.style.setProperty('--ds-product-title-scale', String(t.productTitleScale));
    root.style.setProperty('--ds-heading-tracking', `${t.headingLetterSpacing}em`);
    root.style.setProperty('--ds-card-radius', `${t.cardRadiusPx}px`);
    root.style.setProperty('--ds-grid-gap', `${t.gridGapPx}px`);
    root.style.setProperty('--ds-smoke-speed', `${t.heroSmokeSpeedSec}s`);

    let styleEl = document.getElementById('ds-live-custom-css') as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement('style');
      styleEl.id = 'ds-live-custom-css';
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = t.customCss || '';
  }, [activeVisualTweaks]);

  useEffect(() => {
    const overrides = activeVisualTweaks.textOverrides;
    if (!overrides || Object.keys(overrides).length === 0) return;
    Object.entries(overrides).forEach(([selector, text]) => {
      try {
        const el = document.querySelector(selector) as HTMLElement | null;
        if (el && typeof text === 'string' && el.innerText !== text) {
          el.innerText = text;
        }
      } catch {
        // Ignore invalid selector
      }
    });
  }, [activeVisualTweaks.textOverrides, activeCategory]);

  useEffect(() => {
    const storeName = layoutConfig.store?.name || 'Dhakaiya Smoke';
    const origin = 'https://www.dhakaiyasmokebd.com';
    const categoryLabel =
      layoutConfig.categoryLabels?.[
        activeCategory as keyof typeof layoutConfig.categoryLabels
      ]?.label || activeCategory;

    const descriptions: Record<string, string> = {
      device: `Shop authentic pod systems, mods, and Uwell Caliburn devices including Caliburn G5 Pro at ${storeName} in Dhaka with fast delivery across Bangladesh.`,
      disposable: `Browse original disposable vapes with high puff counts at ${storeName} in Dhaka. Same-day Dhaka dispatch and nationwide COD.`,
      freebase: `Buy authentic 60ml & 100ml freebase e-liquids (70/30 VG/PG) at ${storeName}. Verified flavors and fast Dhaka delivery.`,
      nicsalts: `Shop 20mg-50mg nic salts and pod juices at ${storeName} in Dhaka, Bangladesh. Fresh stock and reliable delivery.`,
      'coils-cartridge': `Replacement pods, GPP/G3 cartridges, and coils for Caliburn, Argus, and top pod systems at ${storeName} Dhaka.`,
      cotton: `Organic and bacon wicking cotton for rebuildable atomizers and coils at ${storeName} in Dhaka, Bangladesh.`
    };

    const isAdminRoute = activeCategory === 'admin-pos';
    const categoryTitle = isPrivacyPage
      ? `Privacy Policy | ${storeName}`
      : activeCategory === 'all'
      ? `${storeName} | Authentic Vape Shop in Dhaka, Bangladesh`
      : isAdminRoute
      ? `Owner Studio | ${storeName}`
      : `${categoryLabel} Price in Bangladesh | ${storeName}`;

    const description = isPrivacyPage
      ? `Privacy Policy for ${storeName} (dhakaiyasmokebd.com). How we handle orders, delivery details, and customer data in Bangladesh.`
      : isAdminRoute
      ? `Internal store management console for ${storeName}.`
      : activeCategory === 'all'
      ? `Shop authentic vapes, Caliburn G5 Pro, nic salts, freebase e-liquids, disposables, and pods at ${storeName}. Fast delivery across Dhaka & Bangladesh.`
      : descriptions[activeCategory] ||
        `Shop ${categoryLabel} at ${storeName} in Dhaka, Bangladesh with authentic stock and fast delivery.`;

    const canonicalHref = isPrivacyPage
      ? `${origin}/privacy-policy`
      : activeCategory === 'all' || isAdminRoute
      ? `${origin}/`
      : `${origin}/?category=${encodeURIComponent(activeCategory)}`;

    document.title = categoryTitle;

    let metaDesc = document.querySelector('meta[name="description"]');
    if (!metaDesc) {
      metaDesc = document.createElement('meta');
      metaDesc.setAttribute('name', 'description');
      document.head.appendChild(metaDesc);
    }
    metaDesc.setAttribute('content', description);

    let canonicalEl = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalEl) {
      canonicalEl = document.createElement('link');
      canonicalEl.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalEl);
    }
    canonicalEl.href = canonicalHref;

    let robotsEl = document.querySelector('meta[name="robots"]');
    if (!robotsEl) {
      robotsEl = document.createElement('meta');
      robotsEl.setAttribute('name', 'robots');
      document.head.appendChild(robotsEl);
    }
    robotsEl.setAttribute(
      'content',
      isAdminRoute ? 'noindex, nofollow' : 'index, follow, max-image-preview:large'
    );
  }, [activeCategory, layoutConfig.store?.name, layoutConfig.categoryLabels, isPrivacyPage]);

  useEffect(() => {
    LEGACY_CLOUD_MIRROR_KEYS.forEach((key) => safeRemoveStorageItem(key));
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const [products, setProducts] = useState<Product[]>(
    () => initialBootstrap?.products || []
  );
  const [orders, setOrders] = useState<Order[]>([]);

  useEffect(() => {
    if (products.length === 0) return;
    let script = document.getElementById('ds-products-jsonld') as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement('script');
      script.id = 'ds-products-jsonld';
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    const seenNames = new Set<string>();
    const uniqueProducts = products
      .filter((p) => {
        const key = (p.name || '').trim().toLowerCase();
        if (!key || seenNames.has(key)) return false;
        seenNames.add(key);
        return true;
      })
      .slice(0, 24);

    const itemList = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      numberOfItems: uniqueProducts.length,
      itemListElement: uniqueProducts.map((p, idx) => {
        const safeImage =
          typeof p.image === 'string' && /^https?:\/\//i.test(p.image)
            ? p.image
            : 'https://www.dhakaiyasmokebd.com/hero-device.webp';
        const numericPrice = Number(p.price);
        return {
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'Product',
            name: (p.name || '').trim(),
            ...(p.brand ? { brand: { '@type': 'Brand', name: p.brand } } : {}),
            description: (() => {
              const base = (p.description || '').replace(/[\u0000-\u001F]+/g, ' ').trim();
              const name = (p.name || '').trim();
              const cat = (p.category || 'vape').replace(/[-_]/g, ' ');
              const suffix = ` Buy authentic ${name} (${cat}) price in Bangladesh with fast delivery in Dhaka & nationwide from Dhakaiya Smoke.`;
              if (!base) return suffix.trim();
              return /bangladesh|dhaka/i.test(base) ? base : `${base}.${suffix}`;
            })(),
            image: safeImage,
            offers: {
              '@type': 'Offer',
              priceCurrency: 'BDT',
              price: Number.isFinite(numericPrice) && numericPrice > 0 ? numericPrice : 0,
              availability: p.inStock
                ? 'https://schema.org/InStock'
                : 'https://schema.org/OutOfStock'
            }
          }
        };
      })
    };
    script.textContent = JSON.stringify(itemList);
  }, [products]);

  const [latestNewOrder, setLatestNewOrder] = useState<Order | null>(null);
  const [unseenOrderCount, setUnseenOrderCount] = useState<number>(0);
  const [browserPermission, setBrowserPermission] = useState<
    NotificationPermission | 'unsupported'
  >(() => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      return 'unsupported';
    }
    return Notification.permission;
  });

  const knownOrderIdsRef = useRef<Set<string>>(new Set());
  const isFirstOrderMountRef = useRef<boolean>(true);

  const handleUpdateOrderStatus = (
    orderId: string,
    newStatus: Order['status'],
    courier?: Order['courier'],
    trackingNum?: string
  ) => {
    const existingOrder = orders.find((o) => o.orderId === orderId);
    const shouldRestockReturn =
      newStatus === 'Returned' &&
      existingOrder &&
      existingOrder.status !== 'Returned' &&
      existingOrder.status !== 'Cancelled';

    setOrders((prev) =>
      prev.map((ord) =>
        ord.orderId === orderId
          ? {
              ...ord,
              status: newStatus,
              courier: courier || ord.courier,
              trackingNumber: trackingNum !== undefined ? trackingNum : ord.trackingNumber
            }
          : ord
      )
    );

    const restockedProducts: Product[] = [];
    const returnMovements: StockMovement[] = [];

    if (shouldRestockReturn && existingOrder) {
      const now = new Date();
      const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
        now.getDate()
      ).padStart(2, '0')}`;
      const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

      const prodMap = new Map<string, Product>();
      products.forEach((p) => prodMap.set(p.id, { ...p, colorStock: p.colorStock ? { ...p.colorStock } : undefined }));

      (existingOrder.items || []).forEach((item, idx) => {
        const pid = item.product?.id;
        if (!pid) return;
        const target = prodMap.get(pid);
        if (!target) return;

        const qty = Math.max(0, Number(item.quantity) || 0);
        if (qty <= 0) return;

        const prevStock = target.stockCount ?? 0;
        let nextColorStock = target.colorStock ? { ...target.colorStock } : undefined;
        let nextStock = prevStock + qty;

        if (item.selectedColor && nextColorStock && typeof nextColorStock[item.selectedColor] === 'number') {
          nextColorStock[item.selectedColor] = (Number(nextColorStock[item.selectedColor]) || 0) + qty;
          if (target.colorOptions && target.colorOptions.length > 0 && target.colorOptions.every((c) => typeof nextColorStock![c] === 'number')) {
            nextStock = target.colorOptions.reduce((sum, c) => sum + Math.max(0, Number(nextColorStock![c]) || 0), 0);
          }
        }

        const updated: Product = {
          ...target,
          stockCount: nextStock,
          inStock: nextStock > 0,
          ...(nextColorStock ? { colorStock: nextColorStock } : {})
        };
        prodMap.set(pid, updated);

        returnMovements.push({
          id: `mov-ordret-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          productId: pid,
          productName: target.name,
          category: target.category,
          selectedColor: item.selectedColor,
          type: 'stock-in',
          quantity: qty,
          previousStock: prevStock,
          newStock: nextStock,
          unitCost: target.costPrice || Math.round(target.price * 0.68),
          unitPrice: target.price,
          totalCostOrValue: qty * target.price,
          date: dateStr,
          timestamp: timeStr,
          reference: existingOrder.orderId,
          note: `Online Order Return Restock (#${existingOrder.orderId})`,
          user: 'Store Owner'
        });
      });

      const changedIds = new Set(returnMovements.map((m) => m.productId));
      changedIds.forEach((id) => {
        const p = prodMap.get(id);
        if (p) restockedProducts.push(p);
      });

      if (restockedProducts.length > 0) {
        setProducts((prev) => prev.map((p) => (changedIds.has(p.id) ? prodMap.get(p.id)! : p)));
      }
      if (returnMovements.length > 0) {
        setStockMovements((prev) => [...returnMovements, ...prev]);
      }
      showToast(`Order #${existingOrder.orderId} marked Returned & restocked.`);
    }

    runAdminCloudOp(async (token) => {
      await updateOrderStatusCloud(orderId, newStatus, courier, trackingNum, token);
      if (restockedProducts.length > 0 || returnMovements.length > 0) {
        await Promise.all([
          ...restockedProducts.map((p) => saveProductCloud(p, token)),
          ...returnMovements.map((m) => saveStockMovementCloud(m, token))
        ]);
      }
    });
  };

  useEffect(() => {
    if (isFirstOrderMountRef.current) {
      isFirstOrderMountRef.current = false;
      orders.forEach((o) => knownOrderIdsRef.current.add(o.orderId));
      return;
    }

    const incomingOrders = orders.filter((o) => !knownOrderIdsRef.current.has(o.orderId));
    if (incomingOrders.length === 0) return;

    incomingOrders.forEach((o) => knownOrderIdsRef.current.add(o.orderId));
    const newest = incomingOrders[0];

    setLatestNewOrder(newest);
    setUnseenOrderCount((prev) => prev + incomingOrders.length);
    playNewOrderChime();
    showBrowserOrderNotification(newest, layoutConfig.store?.name || 'Dhakaiya Smoke');
    showToast(
      `New order #${newest.orderId} from ${newest.customer?.fullName || 'Customer'}!`
    );

    const merchantCfg = loadMerchantConfig();
    if (merchantCfg.autoSubmitNewOrders) {
      const courierName: Order['courier'] =
        merchantCfg.provider === 'Steadfast'
          ? 'Steadfast Courier'
          : merchantCfg.provider === 'RedX'
          ? 'RedX'
          : 'Pathao Express';

      incomingOrders.forEach((incomingOrd) => {
        if (incomingOrd.status === 'Cancelled') return;
        void dispatchOrderToMerchant(incomingOrd, merchantCfg, { openPortalOnFallback: false })
          .then((res) => {
            if (res.ok && res.mode === 'api' && res.trackingCode) {
              handleUpdateOrderStatus(
                incomingOrd.orderId,
                incomingOrd.status,
                courierName,
                res.trackingCode
              );
            }
          })
          .catch(() => {});
      });
    }
  }, [orders, layoutConfig.store?.name]);

  const handleRequestBrowserPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    try {
      const result = await Notification.requestPermission();
      setBrowserPermission(result);
      if (result === 'granted') {
        showToast('Browser pop-up alerts enabled for new orders.');
      }
    } catch {
      // Ignore permission errors
    }
  };

  const [coupons, setCoupons] = useState<Coupon[]>(
    () => initialBootstrap?.coupons || []
  );
  const [posSales, setPosSales] = useState<POSSale[]>([]);
  const [stockMovements, setStockMovements] = useState<StockMovement[]>([]);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);

  const [customerAccounts, setCustomerAccounts] = useState<CustomerAccount[]>(() =>
    loadCustomerAccounts()
  );
  const [activeCustomerId, setActiveCustomerId] = useState<string | null>(() =>
    getActiveCustomerSessionId()
  );
  const [isCustomerAccountOpen, setIsCustomerAccountOpen] = useState<boolean>(false);

  const currentCustomer = useMemo(
    () => customerAccounts.find((a) => a.id === activeCustomerId) || null,
    [customerAccounts, activeCustomerId]
  );

  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    safeReadJSONArray('dhakaiya_smoke_cart', [], isValidCartItem)
  );
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState<boolean>(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);
  const [isTrackerOpen, setIsTrackerOpen] = useState<boolean>(false);
  const [trackingOrderId, setTrackingOrderId] = useState<string>('');
  const [isAuthCheckerOpen, setIsAuthCheckerOpen] = useState<boolean>(false);
  const [compareDevices, setCompareDevices] = useState<Product[]>([]);
  const [isCompareOpen, setIsCompareOpen] = useState<boolean>(false);

  const [reviews, setReviews] = useState<CustomerReview[]>(
    () => initialBootstrap?.reviews || []
  );

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const cat = params.get('category') as ProductCategory | null;
    if (cat && cat !== 'admin-pos') {
      setActiveCategory(cat);
    }
  }, []);

  useEffect(() => {
    if (products.length === 0) return;
    const params = new URLSearchParams(window.location.search);
    const prodId = params.get('product');
    if (prodId) {
      const found = products.find((p) => p.id === prodId);
      if (found) setQuickViewProduct(found);
    }
  }, [products]);

  useEffect(() => {
    if (activeCategory === 'admin-pos' || isPrivacyPage) return;
    const url = new URL(window.location.href);
    if (activeCategory === 'all') {
      url.searchParams.delete('category');
    } else {
      url.searchParams.set('category', activeCategory);
    }
    if (quickViewProduct) {
      url.searchParams.set('product', quickViewProduct.id);
    } else {
      url.searchParams.delete('product');
    }
    window.history.replaceState({}, '', url.toString());
  }, [activeCategory, quickViewProduct, isPrivacyPage]);

  useEffect(() => {
    safeWriteJSON('dhakaiya_smoke_cart', cartItems);
  }, [cartItems]);

  useEffect(() => {
    saveCustomerAccounts(customerAccounts);
  }, [customerAccounts]);

  useEffect(() => {
    safeWriteJSON('dhakaiya_layout_config', layoutConfig);
  }, [layoutConfig]);

  useEffect(() => {
    let active = true;

    const loadPublicCloudStore = async (force = false) => {
      const now = Date.now();
      if (!force && now - lastBootstrapFetchRef.current < 3 * 60 * 1000) {
        return;
      }
      if (!force && now - lastLocalLayoutEditAtRef.current < 15000) {
        return;
      }
      lastBootstrapFetchRef.current = now;
      try {
        const data = await fetchPublicBootstrap();
        if (!active || !data.hasCloudData) return;
        if (data.layoutConfig && Date.now() - lastLocalLayoutEditAtRef.current > 15000) {
          setLayoutConfig(withStoreSocialLinks(data.layoutConfig));
        }
        setProducts(data.products);
        setReviews(data.reviews);
        if (!isFirebaseAdmin) {
          setCoupons(data.coupons);
        }
      } catch {
        // Keep current in-memory state if offline
      }
    };

    void loadPublicCloudStore(true);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && activeCategory !== 'admin-pos') {
        void loadPublicCloudStore(false);
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      active = false;
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [isFirebaseAdmin, activeCategory]);

  useEffect(() => {
    if (!isAuthReady || !firebaseUser) return;
    let active = true;

    if (cloudAccount) {
      setCustomerAccounts((prev) => {
        const exists = prev.some((a) => a.id === cloudAccount.id);
        return exists
          ? prev.map((a) => (a.id === cloudAccount.id ? cloudAccount : a))
          : [cloudAccount, ...prev];
      });
      if (!isFirebaseAdmin) {
        setActiveCustomerId(cloudAccount.id);
        setActiveCustomerSessionId(cloudAccount.id);
      }
    }

    if (!isFirebaseAdmin) {
      void getIdToken().then(async (token) => {
        if (!token || !active) return;
        try {
          const { orders: myCloudOrders } = await fetchMyOrdersFromCloud(token);
          if (!active || myCloudOrders.length === 0) return;
          myCloudOrders.forEach((o) => knownOrderIdsRef.current.add(o.orderId));
          setOrders((prev) => {
            const cloudIds = new Set(myCloudOrders.map((o) => o.orderId));
            return [...myCloudOrders, ...prev.filter((o) => !cloudIds.has(o.orderId))];
          });
        } catch {
          // Keep current in-memory orders
        }
      });
    }

    return () => {
      active = false;
    };
  }, [isAuthReady, firebaseUser, cloudAccount, isFirebaseAdmin, getIdToken]);

  useEffect(() => {
    if (!isAuthReady || !isFirebaseAdmin) return;
    let active = true;

    void getIdToken().then(async (token) => {
      if (!token || !active) return;
      try {
        const bundle = await fetchAdminBundleFromCloud(token);
        if (!active || !bundle.hasCloudData) return;
        if (bundle.layoutConfig && Date.now() - lastLocalLayoutEditAtRef.current > 15000) {
          setLayoutConfig(withStoreSocialLinks(bundle.layoutConfig));
        }
        bundle.orders.forEach((o) => knownOrderIdsRef.current.add(o.orderId));
        setProducts(bundle.products);
        setOrders(bundle.orders);
        setCoupons(bundle.coupons);
        setReviews(bundle.reviews);
        setCustomers(bundle.customers);
        setPosSales(bundle.posSales);
        setStockMovements(bundle.stockMovements);
        if (bundle.customerAccounts.length > 0) {
          setCustomerAccounts((prev) => {
            const cloudIds = new Set(bundle.customerAccounts.map((u) => u.id));
            return [...bundle.customerAccounts, ...prev.filter((u) => !cloudIds.has(u.id))];
          });
        }
      } catch {
        // Keep current in-memory state
      }
    });

    return () => {
      active = false;
    };
  }, [isAuthReady, isFirebaseAdmin, getIdToken]);

  const openPrivateOwnerEntrance = () => {
    setIsPrivacyPage(false);
    setShowSplash(false);
    if (isOwnerSessionActive()) {
      setIsAdminLoggedIn(true);
      setAdminLoginOpen(false);
      setActiveCategory('admin-pos');
    } else {
      setAdminLoginOpen(true);
    }
  };

  const handleSearchChange = (value: string) => {
    const cmd = value.trim().toLowerCase();
    if (cmd === '/admin' || cmd === '/owner') {
      setSearchQuery('');
      openPrivateOwnerEntrance();
      return;
    }
    setSearchQuery(value);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!e.ctrlKey && !e.metaKey && !e.altKey) return;
      const isCtrlShortcut =
        (e.ctrlKey || e.metaKey) && (e.shiftKey || e.altKey) && e.key.toLowerCase() === 'a';
      const isAltOwnerShortcut = e.altKey && e.shiftKey && e.key.toLowerCase() === 'o';

      if (isCtrlShortcut || isAltOwnerShortcut) {
        e.preventDefault();
        setIsPrivacyPage(false);
        setShowSplash(false);
        if (isOwnerSessionActive()) {
          setIsAdminLoggedIn(true);
          setAdminLoginOpen(false);
          setActiveCategory('admin-pos');
        } else {
          setAdminLoginOpen(true);
        }
      }
    };

    const handleHashChange = () => {
      if (isOwnerAccessRoute()) {
        setIsPrivacyPage(false);
        setShowSplash(false);
        if (isOwnerSessionActive()) {
          setIsAdminLoggedIn(true);
          setAdminLoginOpen(false);
          setActiveCategory('admin-pos');
        } else {
          setAdminLoginOpen(true);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('hashchange', handleHashChange);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  const handleAddCoupon = (newCoupon: Coupon) => {
    setCoupons((prev) => [newCoupon, ...prev]);
    runAdminCloudOp((token) => saveCouponCloud(newCoupon, token));
  };

  const handleToggleCoupon = (id: string) => {
    const target = coupons.find((c) => c.id === id);
    setCoupons((prev) =>
      prev.map((c) => (c.id === id ? { ...c, active: !c.active } : c))
    );
    if (target) {
      runAdminCloudOp((token) => saveCouponCloud({ ...target, active: !target.active }, token));
    }
  };

  const handleDeleteCoupon = (id: string) => {
    setCoupons((prev) => prev.filter((c) => c.id !== id));
    runAdminCloudOp((token) => deleteCouponCloud(id, token));
  };

  const handleToggleReviewVerified = (reviewId: string) => {
    const target = reviews.find((r) => r.id === reviewId);
    setReviews((prev) =>
      prev.map((r) => (r.id === reviewId ? { ...r, verifiedBuyer: !r.verifiedBuyer } : r))
    );
    if (target) {
      runAdminCloudOp((token) =>
        toggleReviewVerifiedCloud(reviewId, !target.verifiedBuyer, token)
      );
    }
  };

  const handleDeleteReview = (reviewId: string) => {
    setReviews((prev) => prev.filter((r) => r.id !== reviewId));
    runAdminCloudOp((token) => deleteReviewCloud(reviewId, token));
  };

  const upsertCustomerCRM = (incoming: {
    id?: string;
    fullName: string;
    phone: string;
    email?: string;
    address: string;
    cityArea: string;
    deliveryZone: 'inside-dhaka' | 'sub-dhaka' | 'outside-dhaka';
    pointsBalance?: number;
  }) => {
    const normPhone = normalizePhoneNumber(incoming.phone || '');
    const nowIso = new Date().toISOString();
    const existingMatch = customers.find(
      (c) =>
        (incoming.id && c.id === incoming.id) ||
        (normPhone && normalizePhoneNumber(c.phone || '') === normPhone) ||
        (incoming.email && c.email && c.email.toLowerCase() === incoming.email.toLowerCase())
    );

    const upsertedRecord: CustomerRecord = existingMatch
      ? {
          ...existingMatch,
          fullName: incoming.fullName || existingMatch.fullName,
          phone: incoming.phone || existingMatch.phone,
          email: incoming.email || existingMatch.email,
          address: incoming.address || existingMatch.address,
          cityArea: incoming.cityArea || existingMatch.cityArea,
          deliveryZone: incoming.deliveryZone || existingMatch.deliveryZone,
          pointsBalance:
            incoming.pointsBalance !== undefined
              ? incoming.pointsBalance
              : existingMatch.pointsBalance,
          updatedAt: nowIso
        }
      : {
          id: incoming.id || `cust-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          fullName: incoming.fullName,
          phone: incoming.phone,
          email: incoming.email,
          address: incoming.address,
          cityArea: incoming.cityArea,
          deliveryZone: incoming.deliveryZone,
          pointsBalance: incoming.pointsBalance,
          createdAt: nowIso,
          updatedAt: nowIso
        };

    setCustomers((prev) => {
      const idx = prev.findIndex((c) => c.id === upsertedRecord.id);
      if (idx > -1) {
        return prev.map((c, i) => (i === idx ? upsertedRecord : c));
      }
      return [upsertedRecord, ...prev];
    });

    runAdminCloudOp((token) => saveCustomerRecordCloud(upsertedRecord, token));
  };

  const handleCustomerAuthenticated = (account: CustomerAccount, isNewAccount: boolean) => {
    setCustomerAccounts((prev) => {
      const exists = prev.some((a) => a.id === account.id);
      if (exists) {
        return prev.map((a) => (a.id === account.id ? account : a));
      }
      return [account, ...prev];
    });
    setActiveCustomerId(account.id);
    setActiveCustomerSessionId(account.id);
    upsertCustomerCRM({
      fullName: account.fullName,
      phone: account.phone,
      email: account.email,
      address: account.address,
      cityArea: account.cityArea,
      deliveryZone: account.deliveryZone,
      pointsBalance: account.pointsBalance
    });
    if (firebaseUser && account.id === firebaseUser.uid) {
      void getIdToken().then((token) => {
        if (token) {
          void updateUserProfileInCloud(account, token).catch((err) => {
            console.error('Failed to sync profile:', err);
          });
        }
      });
    }
    showToast(
      isNewAccount
        ? `Welcome to ${layoutConfig.store?.name || 'Dhakaiya Smoke'}, ${account.fullName}! Your account is verified.`
        : `Welcome back, ${account.fullName}! (${account.pointsBalance} pts available)`
    );
  };

  const handleUpdateCustomerProfile = (updated: CustomerAccount) => {
    setCustomerAccounts((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
    upsertCustomerCRM({
      fullName: updated.fullName,
      phone: updated.phone,
      email: updated.email,
      address: updated.address,
      cityArea: updated.cityArea,
      deliveryZone: updated.deliveryZone,
      pointsBalance: updated.pointsBalance
    });
    if (firebaseUser && updated.id === firebaseUser.uid) {
      void getIdToken().then((token) => {
        if (token) {
          void updateUserProfileInCloud(updated, token).catch((err) => {
            console.error('Failed to update profile:', err);
          });
        }
      });
    }
    showToast('Saved your delivery profile and address!');
  };

  const handleCustomerSignOut = () => {
    setActiveCustomerId(null);
    setActiveCustomerSessionId(null);
    if (firebaseUser && !isFirebaseAdmin) {
      void signOutFirebase();
    }
    showToast('Signed out of your customer account.');
  };

  const handleSaveCustomerRecord = (record: CustomerRecord) => {
    setCustomers((prev) => {
      const exists = prev.some((c) => c.id === record.id);
      if (exists) {
        return prev.map((c) => (c.id === record.id ? record : c));
      }
      return [record, ...prev];
    });
    runAdminCloudOp((token) => saveCustomerRecordCloud(record, token));
    showToast(`Saved customer profile for "${record.fullName}"`);
  };

  const handleDeleteCustomerRecord = (customerId: string) => {
    setCustomers((prev) => prev.filter((c) => c.id !== customerId));
    runAdminCloudOp((token) => deleteCustomerRecordCloud(customerId, token));
    showToast('Removed saved customer profile.');
  };

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      all: products.length,
      nicsalts: 0,
      freebase: 0,
      device: 0,
      disposable: 0,
      'coils-cartridge': 0,
      cotton: 0,
      'admin-pos': products.length
    };
    products.forEach((p) => {
      if (counts[p.category] !== undefined) {
        counts[p.category]++;
      }
    });
    return counts;
  }, [products]);

  const availableBrandsWithCounts = useMemo(() => {
    const relevantProducts =
      activeCategory === 'all' ||
      activeCategory === 'admin-pos' ||
      activeCategory === 'order' ||
      activeCategory === 'feedback'
        ? products
        : products.filter((p) => p.category === activeCategory);

    const brandMap: Record<string, number> = {};
    relevantProducts.forEach((p) => {
      brandMap[p.brand] = (brandMap[p.brand] || 0) + 1;
    });

    const sortedBrands = Object.entries(brandMap)
      .map(([brand, count]) => ({ brand, count }))
      .sort((a, b) => b.count - a.count);

    return [{ brand: 'all', count: relevantProducts.length }, ...sortedBrands];
  }, [activeCategory, products]);

  const availableBrands = useMemo(() => {
    return availableBrandsWithCounts.map((b) => b.brand);
  }, [availableBrandsWithCounts]);

  const allDeviceProducts = useMemo(
    () => products.filter((p) => p.category === 'device'),
    [products]
  );

  const cartSubtotal = useMemo(() => {
    return cartItems.reduce(
      (sum, item) => sum + (Number(item.product.price) || 0) * item.quantity,
      0
    );
  }, [cartItems]);

  const cartTotalQuantity = useMemo(() => {
    return cartItems.reduce((sum, item) => sum + item.quantity, 0);
  }, [cartItems]);

  const handleAddToCart = (
    product: Product,
    options?: {
      strength?: NicotineStrength;
      color?: string;
      resistance?: string;
      packSize?: string;
      quantity?: number;
    }
  ) => {
    const qty = Math.max(1, options?.quantity || 1);
    const strength =
      options?.strength ||
      product.defaultStrength ||
      (product.strengthOptions && product.strengthOptions[0]);
    const color =
      options?.color ||
      (product.colorOptions && product.colorStock
        ? product.colorOptions.find((c) => (product.colorStock?.[c] ?? 1) > 0) ||
          product.colorOptions[0]
        : product.colorOptions && product.colorOptions[0]);
    const resistance =
      options?.resistance || (product.resistanceOptions && product.resistanceOptions[0]);
    const packSize = options?.packSize || product.packSize;

    const latestProd = products.find((p) => p.id === product.id) || product;
    const maxColorQty =
      color && latestProd.colorStock && typeof latestProd.colorStock[color] === 'number'
        ? Math.max(0, latestProd.colorStock[color])
        : undefined;

    if (maxColorQty !== undefined && maxColorQty <= 0) {
      showToast(`${color} is currently out of stock.`);
      return;
    }

    setCartItems((prev) => {
      const existingIdx = prev.findIndex(
        (i) =>
          i.product.id === product.id &&
          i.selectedStrength === strength &&
          i.selectedColor === color &&
          i.selectedResistance === resistance
      );

      if (existingIdx > -1) {
        const currentQty = prev[existingIdx].quantity;
        const desiredQty = currentQty + qty;
        const clampedQty =
          maxColorQty !== undefined ? Math.min(maxColorQty, desiredQty) : desiredQty;
        if (maxColorQty !== undefined && desiredQty > maxColorQty) {
          showToast(`Only ${maxColorQty} left in stock for ${color}.`);
        }
        return prev.map((item, idx) =>
          idx === existingIdx ? { ...item, product: latestProd, quantity: clampedQty } : item
        );
      }

      const initialQty = maxColorQty !== undefined ? Math.min(maxColorQty, qty) : qty;
      if (maxColorQty !== undefined && qty > maxColorQty) {
        showToast(`Only ${maxColorQty} left in stock for ${color}.`);
      }

      return [
        ...prev,
        {
          product: latestProd,
          quantity: initialQty,
          selectedStrength: strength,
          selectedColor: color,
          selectedResistance: resistance,
          selectedPackSize: packSize
        }
      ];
    });

    trackAddToCart(latestProd, qty);
    trackMetaPixel('AddToCart', {
      content_ids: [latestProd.id],
      content_name: latestProd.name,
      content_type: 'product',
      value: (Number(latestProd.price) || 0) * qty,
      currency: 'BDT'
    });
    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (index: number, newQty: number) => {
    if (newQty <= 0) {
      handleRemoveFromCart(index);
      return;
    }
    setCartItems((prev) =>
      prev.map((item, idx) => {
        if (idx !== index) return item;
        const latestProd = products.find((p) => p.id === item.product.id) || item.product;
        const maxColorQty =
          item.selectedColor &&
          latestProd.colorStock &&
          typeof latestProd.colorStock[item.selectedColor] === 'number'
            ? Math.max(0, latestProd.colorStock[item.selectedColor])
            : undefined;
        const clampedQty =
          maxColorQty !== undefined ? Math.min(maxColorQty, newQty) : newQty;
        if (maxColorQty !== undefined && newQty > maxColorQty) {
          showToast(`Only ${maxColorQty} left in stock for ${item.selectedColor}.`);
        }
        return { ...item, product: latestProd, quantity: clampedQty };
      })
    );
  };

  const handleRemoveFromCart = (index: number) => {
    setCartItems((prev) => prev.filter((_, i) => i !== index));
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const handleToggleCompare = (product: Product) => {
    if (product.category !== 'device') return;
    setCompareDevices((prev) => {
      const exists = prev.find((d) => d.id === product.id);
      if (exists) {
        return prev.filter((d) => d.id !== product.id);
      }
      if (prev.length >= 3) {
        showToast('You can compare up to 3 devices at a time.');
        return prev;
      }
      return [...prev, product];
    });
  };

  const recordOrderSideEffects = (order: Order, sourceLabel: string): Order => {
    const normOrderPhone = normalizePhoneNumber(order.customer.phone || '');
    const normOrderEmail = (order.customer.email || '').trim().toLowerCase();
    const matchedAccount = customerAccounts.find(
      (acc) =>
        (order.customerAccountId && acc.id === order.customerAccountId) ||
        (normOrderPhone && normalizePhoneNumber(acc.phone || '') === normOrderPhone) ||
        (normOrderEmail && acc.email && acc.email.toLowerCase() === normOrderEmail)
    );

    let finalizedOrder = order;
    let updatedPointsBalance: number | undefined;

    if (matchedAccount) {
      const redeemed = Math.max(
        0,
        Math.min(matchedAccount.pointsBalance, order.pointsRedeemed || 0)
      );
      const earned =
        order.pointsEarned !== undefined ? order.pointsEarned : calculateEarnedPoints(order.total);
      const updatedAccount = applyOrderPointsToAccount(
        matchedAccount,
        order.orderId,
        redeemed,
        earned
      );
      updatedPointsBalance = updatedAccount.pointsBalance;

      setCustomerAccounts((prev) =>
        prev.map((acc) => (acc.id === updatedAccount.id ? updatedAccount : acc))
      );
      finalizedOrder = {
        ...order,
        customerAccountId: matchedAccount.id,
        pointsEarned: earned,
        pointsRedeemed: redeemed,
        pointsDiscount: redeemed
      };
    }

    setOrders((prev) => [finalizedOrder, ...prev]);
    upsertCustomerCRM({
      fullName: finalizedOrder.customer.fullName,
      phone: finalizedOrder.customer.phone,
      email: finalizedOrder.customer.email,
      address: finalizedOrder.customer.address,
      cityArea: finalizedOrder.customer.cityArea,
      deliveryZone: finalizedOrder.customer.deliveryZone,
      pointsBalance: updatedPointsBalance
    });

    let updatedCouponForCloud: Coupon | null = null;
    if (finalizedOrder.couponCode) {
      const matchedCoupon = coupons.find(
        (c) => c.code.toUpperCase() === finalizedOrder.couponCode?.toUpperCase()
      );
      if (matchedCoupon) {
        updatedCouponForCloud = { ...matchedCoupon, usageCount: matchedCoupon.usageCount + 1 };
      }
      setCoupons((prev) =>
        prev.map((c) =>
          c.code.toUpperCase() === finalizedOrder.couponCode?.toUpperCase()
            ? { ...c, usageCount: c.usageCount + 1 }
            : c
        )
      );
    }

    const dateStr = new Date().toISOString().split('T')[0];
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const orderedItemsByProductId = new Map<string, CartItem[]>();
    finalizedOrder.items.forEach((it) => {
      const list = orderedItemsByProductId.get(it.product.id) || [];
      list.push(it);
      orderedItemsByProductId.set(it.product.id, list);
    });

    const applyOrderStockDeduction = (prod: Product, matchingItems: CartItem[]): Product => {
      const totalDeducted = matchingItems.reduce((sum, it) => sum + it.quantity, 0);
      const currentStock = prod.stockCount ?? (prod.inStock ? 20 : 0);
      let nextStock = Math.max(0, currentStock - totalDeducted);

      let nextColorStock: Record<string, number> | undefined = prod.colorStock
        ? { ...prod.colorStock }
        : undefined;

      if (nextColorStock) {
        for (const it of matchingItems) {
          if (it.selectedColor && typeof nextColorStock[it.selectedColor] === 'number') {
            nextColorStock[it.selectedColor] = Math.max(
              0,
              nextColorStock[it.selectedColor] - it.quantity
            );
          }
        }
      }

      const trackedColorValues: number[] = nextColorStock
        ? prod.colorOptions && prod.colorOptions.length > 0
          ? prod.colorOptions
              .map((c) => nextColorStock![c])
              .filter((v): v is number => typeof v === 'number')
              .map((v) => Number(v) || 0)
          : Object.values(nextColorStock).map((v) => Number(v) || 0)
        : [];
      const hasTrackedColors = trackedColorValues.length > 0;
      const anyTrackedColorAvailable = trackedColorValues.some((qty) => qty > 0);
      const allColorOptionsTracked =
        hasTrackedColors &&
        (!prod.colorOptions ||
          prod.colorOptions.every((c) => typeof nextColorStock![c] === 'number'));

      if (allColorOptionsTracked) {
        nextStock = trackedColorValues.reduce<number>((sum, q) => sum + (Number(q) || 0), 0);
      } else if (hasTrackedColors && anyTrackedColorAvailable && nextStock === 0) {
        nextStock = trackedColorValues.reduce<number>((sum, q) => sum + (Number(q) || 0), 0);
      }

      const nextInStock = allColorOptionsTracked ? anyTrackedColorAvailable : nextStock > 0;

      return {
        ...prod,
        stockCount: nextStock,
        inStock: nextInStock,
        ...(nextColorStock ? { colorStock: nextColorStock } : {})
      };
    };

    const updatedProductsForCloud: Product[] = products
      .filter((prod) => orderedItemsByProductId.has(prod.id))
      .map((prod) => applyOrderStockDeduction(prod, orderedItemsByProductId.get(prod.id)!));

    setProducts((prev) =>
      prev.map((prod) => {
        const matchingItems = orderedItemsByProductId.get(prod.id);
        return matchingItems ? applyOrderStockDeduction(prod, matchingItems) : prod;
      })
    );

    const runningStockMap = new Map<string, number>();
    products.forEach((p) => runningStockMap.set(p.id, p.stockCount ?? (p.inStock ? 20 : 0)));

    const newMovements: StockMovement[] = finalizedOrder.items.map((it, idx) => {
      const currentStock = runningStockMap.get(it.product.id) ?? (it.product.stockCount ?? 20);
      const nextStock = Math.max(0, currentStock - it.quantity);
      runningStockMap.set(it.product.id, nextStock);
      const unitCost = it.product.costPrice || Math.round(it.product.price * 0.68);
      const variantTag = it.selectedColor
        ? ` [${it.selectedColor}]`
        : it.selectedStrength
        ? ` [${it.selectedStrength}]`
        : '';
      return {
        id: `mov-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
        productId: it.product.id,
        productName: `${it.product.name}${variantTag}`,
        category: it.product.category,
        selectedColor: it.selectedColor,
        type: 'online-order',
        quantity: -it.quantity,
        previousStock: currentStock,
        newStock: nextStock,
        unitCost,
        unitPrice: it.product.price,
        totalCostOrValue: unitCost * it.quantity,
        date: dateStr,
        timestamp: timeStr,
        reference: finalizedOrder.orderId,
        note: `${sourceLabel} #${finalizedOrder.orderId}${variantTag} - ${finalizedOrder.customer.fullName} (${finalizedOrder.customer.cityArea})`,
        user: sourceLabel
      };
    });
    setStockMovements((prev) => [...newMovements, ...prev]);

    const totalCost = finalizedOrder.items.reduce((sum, it) => {
      const unitCost = it.product.costPrice || Math.round(it.product.price * 0.68);
      return sum + unitCost * it.quantity;
    }, 0);
    const netProfit = finalizedOrder.total - totalCost;
    const profitMargin =
      finalizedOrder.total > 0 ? Math.round((netProfit / finalizedOrder.total) * 100) : 0;

    const mappedPaymentMethod: POSSale['paymentMethod'] =
      finalizedOrder.paymentMethod === 'cod' ? 'cash' : finalizedOrder.paymentMethod;

    const newPOSSale: POSSale = {
      id: `sale-web-${Date.now()}`,
      receiptNo: finalizedOrder.orderId,
      date: dateStr,
      timestamp: timeStr,
      cashier: sourceLabel,
      items: finalizedOrder.items.map((it) => {
        const costPrice = it.product.costPrice || Math.round(it.product.price * 0.68);
        const subtotal = it.product.price * it.quantity;
        const lineTotalCost = costPrice * it.quantity;
        const lineProfit = subtotal - lineTotalCost;
        return {
          productId: it.product.id,
          name: it.product.name,
          category: it.product.category,
          costPrice,
          sellingPrice: it.product.price,
          quantity: it.quantity,
          subtotal,
          totalCost: lineTotalCost,
          profit: lineProfit,
          selectedOption: it.selectedStrength || it.selectedColor || it.selectedResistance
        };
      }),
      subtotal: finalizedOrder.subtotal,
      discount: finalizedOrder.discount,
      total: finalizedOrder.total,
      totalCost,
      netProfit,
      profitMargin,
      paymentMethod: mappedPaymentMethod,
      customerName: finalizedOrder.customer.fullName,
      customerPhone: finalizedOrder.customer.phone,
      notes: `${sourceLabel} • ${finalizedOrder.customer.cityArea} • ${
        finalizedOrder.customer.notes || 'Direct Checkout'
      }`
    };

    setPosSales((prev) => [newPOSSale, ...prev]);

    void getIdToken()
      .catch(() => null)
      .then((token) => {
        void submitOrderToCloud(finalizedOrder, sourceLabel, token)
          .then((res) => {
            if (res.updatedAccount) {
              const syncedAcc = res.updatedAccount;
              setCustomerAccounts((prev) =>
                prev.map((a) => (a.id === syncedAcc.id ? syncedAcc : a))
              );
            }
          })
          .catch((err) => {
            console.error('Failed to sync order to cloud:', err);
            showToast('Order recorded locally, but cloud sync had an issue.');
          });

        if (isFirebaseAdmin && token) {
          if (updatedCouponForCloud) {
            void saveCouponCloud(updatedCouponForCloud, token).catch((err) => {
              console.error('Failed to sync coupon usage:', err);
            });
          }
          updatedProductsForCloud.forEach((p) => {
            void saveProductCloud(p, token).catch((err) => {
              console.error('Failed to sync product stock:', err);
            });
          });
          newMovements.forEach((m) => {
            void saveStockMovementCloud(m, token).catch((err) => {
              console.error('Failed to sync stock movement:', err);
            });
          });
          void savePOSSaleCloud(newPOSSale, token).catch((err) => {
            console.error('Failed to sync POS sale:', err);
          });
        }
      });

    return finalizedOrder;
  };

  const handleOrderPlaced = (order: Order) => {
    const finalized = recordOrderSideEffects(order, 'Online Web Store');
    trackPurchase(finalized);
    trackMetaPixel('Purchase', {
      content_ids: finalized.items.map((it) => it.product.id),
      content_type: 'product',
      num_items: finalized.items.reduce((sum, it) => sum + it.quantity, 0),
      value: Number(finalized.total) || 0,
      currency: 'BDT'
    });
    setCartItems([]);
    setIsCheckoutOpen(false);
    setCompletedOrder(finalized);
  };

  const handleAssistedOrderPlaced = (order: Order) => {
    const finalized = recordOrderSideEffects(order, 'Owner Order Assist');
    showToast(`Assisted Order #${finalized.orderId} created for ${finalized.customer.fullName}!`);
  };

  const handlePOSSaleComplete = (sale: POSSale) => {
    setPosSales((prev) => [sale, ...prev]);

    const posItemsByProductId = new Map<string, POSSaleItem[]>();
    sale.items.forEach((it) => {
      const list = posItemsByProductId.get(it.productId) || [];
      list.push(it);
      posItemsByProductId.set(it.productId, list);
    });

    const applyPOSStockDeduction = (prod: Product, matchingItems: POSSaleItem[]): Product => {
      const totalSold = matchingItems.reduce((sum, it) => sum + it.quantity, 0);
      const curr = prod.stockCount ?? 20;
      let next = Math.max(0, curr - totalSold);

      let nextColorStock: Record<string, number> | undefined = prod.colorStock
        ? { ...prod.colorStock }
        : undefined;

      if (nextColorStock) {
        for (const it of matchingItems) {
          if (it.selectedOption && typeof nextColorStock[it.selectedOption] === 'number') {
            nextColorStock[it.selectedOption] = Math.max(
              0,
              nextColorStock[it.selectedOption] - it.quantity
            );
          }
        }
      }

      const trackedColorValues: number[] = nextColorStock
        ? prod.colorOptions && prod.colorOptions.length > 0
          ? prod.colorOptions
              .map((c) => nextColorStock![c])
              .filter((v): v is number => typeof v === 'number')
              .map((v) => Number(v) || 0)
          : Object.values(nextColorStock).map((v) => Number(v) || 0)
        : [];
      const hasTrackedColors = trackedColorValues.length > 0;
      const anyTrackedColorAvailable = trackedColorValues.some((qty) => qty > 0);
      const allColorOptionsTracked =
        hasTrackedColors &&
        (!prod.colorOptions ||
          prod.colorOptions.every((c) => typeof nextColorStock![c] === 'number'));

      if (allColorOptionsTracked) {
        next = trackedColorValues.reduce<number>((sum, q) => sum + (Number(q) || 0), 0);
      } else if (hasTrackedColors && anyTrackedColorAvailable && next === 0) {
        next = trackedColorValues.reduce<number>((sum, q) => sum + (Number(q) || 0), 0);
      }

      const nextInStock = allColorOptionsTracked ? anyTrackedColorAvailable : next > 0;

      return {
        ...prod,
        stockCount: next,
        inStock: nextInStock,
        ...(nextColorStock ? { colorStock: nextColorStock } : {})
      };
    };

    const updatedProductsForCloud: Product[] = products
      .filter((prod) => posItemsByProductId.has(prod.id))
      .map((prod) => applyPOSStockDeduction(prod, posItemsByProductId.get(prod.id)!));

    setProducts((prev) =>
      prev.map((prod) => {
        const matchingItems = posItemsByProductId.get(prod.id);
        return matchingItems ? applyPOSStockDeduction(prod, matchingItems) : prod;
      })
    );

    const runningStockMap = new Map<string, number>();
    products.forEach((p) => runningStockMap.set(p.id, p.stockCount ?? 20));

    const movementsToAdd: StockMovement[] = sale.items.map((it, idx) => {
      const curr = runningStockMap.get(it.productId) ?? 20;
      const next = Math.max(0, curr - it.quantity);
      runningStockMap.set(it.productId, next);
      return {
        id: `mov-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`,
        productId: it.productId,
        productName: it.name,
        category: it.category,
        selectedColor: it.selectedOption,
        type: 'pos-sale',
        quantity: -it.quantity,
        previousStock: curr,
        newStock: next,
        unitCost: it.costPrice,
        unitPrice: it.sellingPrice,
        totalCostOrValue: it.subtotal,
        date: sale.date,
        timestamp: sale.timestamp,
        reference: sale.receiptNo,
        note: `POS Sale Receipt #${sale.receiptNo} (${sale.cashier})`,
        user: sale.cashier
      };
    });
    setStockMovements((prev) => [...movementsToAdd, ...prev]);

    runAdminCloudOp(async (token) => {
      await savePOSSaleCloud(sale, token);
      await Promise.all([
        ...updatedProductsForCloud.map((p) => saveProductCloud(p, token)),
        ...movementsToAdd.map((m) => saveStockMovementCloud(m, token))
      ]);
    });
  };

  const handlePOSReturn = (updatedSale: POSSale, returnRecord: POSReturnRecord) => {
    setPosSales((prev) => prev.map((s) => (s.id === updatedSale.id ? updatedSale : s)));

    const prodMap = new Map<string, Product>();
    products.forEach((p) =>
      prodMap.set(p.id, { ...p, colorStock: p.colorStock ? { ...p.colorStock } : undefined })
    );

    const movementsToAdd: StockMovement[] = [];
    const changedProductIds = new Set<string>();

    const applyDeltaToProduct = (
      productId: string,
      deltaQty: number,
      selectedOption: string | undefined,
      movementType: StockMovement['type'],
      unitCost: number,
      unitPrice: number,
      subtotal: number,
      note: string,
      idxKey: string
    ) => {
      const target = prodMap.get(productId);
      if (!target || deltaQty === 0) return;

      const prevStock = target.stockCount ?? 0;
      let nextColorStock = target.colorStock ? { ...target.colorStock } : undefined;
      let nextStock = Math.max(0, prevStock + deltaQty);

      if (selectedOption && nextColorStock && typeof nextColorStock[selectedOption] === 'number') {
        nextColorStock[selectedOption] = Math.max(
          0,
          (Number(nextColorStock[selectedOption]) || 0) + deltaQty
        );
        if (
          target.colorOptions &&
          target.colorOptions.length > 0 &&
          target.colorOptions.every((c) => typeof nextColorStock![c] === 'number')
        ) {
          nextStock = target.colorOptions.reduce(
            (sum, c) => sum + Math.max(0, Number(nextColorStock![c]) || 0),
            0
          );
        }
      }

      const updated: Product = {
        ...target,
        stockCount: nextStock,
        inStock: nextStock > 0,
        ...(nextColorStock ? { colorStock: nextColorStock } : {})
      };
      prodMap.set(productId, updated);
      changedProductIds.add(productId);

      movementsToAdd.push({
        id: `mov-ret-${Date.now()}-${idxKey}-${Math.random().toString(36).slice(2, 6)}`,
        productId,
        productName: target.name,
        category: target.category,
        selectedColor: selectedOption,
        type: movementType,
        quantity: deltaQty,
        previousStock: prevStock,
        newStock: nextStock,
        unitCost,
        unitPrice,
        totalCostOrValue: subtotal,
        date: returnRecord.date,
        timestamp: returnRecord.timestamp,
        reference: returnRecord.returnNo,
        note,
        user: returnRecord.processedBy
      });
    };

    // 1. Restock resellable returned items (stock-in)
    if (returnRecord.condition === 'resellable') {
      returnRecord.returnedItems.forEach((it, idx) => {
        applyDeltaToProduct(
          it.productId,
          Math.abs(it.quantity),
          it.selectedOption,
          'stock-in',
          it.unitCost,
          it.unitPrice,
          it.subtotal,
          `POS Return Restock (${returnRecord.returnNo}) - Ref #${updatedSale.receiptNo} • ${returnRecord.reason}`,
          `in-${idx}`
        );
      });
    }

    // 2. Deduct exchange replacement items (stock-out)
    returnRecord.exchangeItems.forEach((it, idx) => {
      applyDeltaToProduct(
        it.productId,
        -Math.abs(it.quantity),
        it.selectedOption,
        'stock-out',
        it.unitCost,
        it.unitPrice,
        it.subtotal,
        `POS Exchange Out (${returnRecord.returnNo}) - Ref #${updatedSale.receiptNo}`,
        `out-${idx}`
      );
    });

    const updatedProductsForCloud: Product[] = [];
    changedProductIds.forEach((id) => {
      const p = prodMap.get(id);
      if (p) updatedProductsForCloud.push(p);
    });

    if (updatedProductsForCloud.length > 0) {
      setProducts((prev) => prev.map((p) => (changedProductIds.has(p.id) ? prodMap.get(p.id)! : p)));
    }
    if (movementsToAdd.length > 0) {
      setStockMovements((prev) => [...movementsToAdd, ...prev]);
    }

    showToast(
      returnRecord.type === 'exchange'
        ? `Exchange ${returnRecord.returnNo} saved & stock synced.`
        : `Return ${returnRecord.returnNo} processed (Refund ৳${returnRecord.refundAmount}).`
    );

    runAdminCloudOp(async (token) => {
      await savePOSSaleCloud(updatedSale, token);
      if (updatedProductsForCloud.length > 0 || movementsToAdd.length > 0) {
        await Promise.all([
          ...updatedProductsForCloud.map((p) => saveProductCloud(p, token)),
          ...movementsToAdd.map((m) => saveStockMovementCloud(m, token))
        ]);
      }
    });
  };

  const handleStockMovementAdded = (movement: StockMovement) => {
    setStockMovements((prev) => [movement, ...prev]);

    let updatedProdForCloud: Product | null = null;

    setProducts((prev) =>
      prev.map((p) => {
        if (p.id !== movement.productId) return p;

        let nextColorStock = p.colorStock ? { ...p.colorStock } : undefined;
        let nextStock = Math.max(0, Number(movement.newStock) || 0);

        if (movement.selectedColor) {
          const currentColorQty = Math.max(
            0,
            Number(nextColorStock?.[movement.selectedColor] ?? 0)
          );
          const adjustedColorQty = Math.max(
            0,
            currentColorQty + (Number(movement.quantity) || 0)
          );
          nextColorStock = {
            ...(nextColorStock || {}),
            [movement.selectedColor]: adjustedColorQty
          };

          if (p.colorOptions && p.colorOptions.length > 0) {
            nextStock = (Array.isArray(p.colorOptions) ? p.colorOptions : []).reduce((sum: number, c: string) =>
              (sum, c) => sum + Math.max(0, Number(nextColorStock?.[c] ?? 0)),
              0
            );
          } else {
            nextStock = Object.values(nextColorStock).reduce<number>(
              (sum, qty) => sum + Math.max(0, Number(qty) || 0),
              0
            );
          }
        }

        const updated: Product = {
          ...p,
          stockCount: nextStock,
          inStock: nextStock > 0,
          ...(nextColorStock ? { colorStock: nextColorStock } : {})
        };
        updatedProdForCloud = updated;
        return updated;
      })
    );

    runAdminCloudOp(async (token) => {
      await saveStockMovementCloud(movement, token);
      if (updatedProdForCloud) {
        await saveProductCloud(updatedProdForCloud, token);
      }
    });
  };

  const handleProductUpdated = (updated: Product) => {
    setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    setCartItems((prev) =>
      prev.map((item) => (item.product.id === updated.id ? { ...item, product: updated } : item))
    );
    setCompareDevices((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    runAdminCloudOp((token) => saveProductCloud(updated, token));
    showToast(`Saved changes to "${updated.name}"`);
  };

  const handleNewProductAdded = (newProd: Product) => {
    setProducts((prev) => [newProd, ...prev]);
    runAdminCloudOp((token) => saveProductCloud(newProd, token));
    showToast(`Added "${newProd.name}" to your store`);
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
    setCompareDevices((prev) => prev.filter((d) => d.id !== productId));
    runAdminCloudOp((token) => deleteProductCloud(productId, token));
    showToast('Product removed from catalog.');
  };

  const handleClearData = (scope: ClearDataScope) => {
    if (scope === 'all' || scope === 'products') {
      setProducts([]);
      setCartItems([]);
      setCompareDevices([]);
      safeWriteJSON('dhakaiya_smoke_cart', []);
    }
    if (scope === 'all' || scope === 'orders') {
      setOrders([]);
    }
    if (scope === 'all' || scope === 'customers') {
      setCustomers([]);
      setCustomerAccounts([]);
      setActiveCustomerId(null);
      setActiveCustomerSessionId(null);
      saveCustomerAccounts([]);
    }
    if (scope === 'all' || scope === 'pos') {
      setPosSales([]);
      setStockMovements([]);
    }
    if (scope === 'all' || scope === 'coupons') {
      setCoupons([]);
    }
    if (scope === 'all' || scope === 'reviews') {
      setReviews([]);
    }

    runAdminCloudOp((token) => clearDataScopeCloud(scope, token));

    showToast(
      scope === 'all'
        ? 'Clean Start complete! Every sample product, order, and entry has been removed.'
        : `Cleared all ${scope} entries.`
    );
  };

  const handleRestoreSampleData = async () => {
    const [
      { INITIAL_REVIEWS: sampleReviews },
      {
        getInitializedProducts: getSampleProducts,
        INITIAL_POS_SALES: sampleSales,
        INITIAL_STOCK_MOVEMENTS: sampleMovements
      },
      { INITIAL_COUPONS: sampleCoupons, INITIAL_ONLINE_ORDERS: sampleOrders }
    ] = await Promise.all([
      import('./data/reviews'),
      import('./data/posInitialData'),
      import('./data/adminInitialData')
    ]);

    const sampleProducts = getSampleProducts();
    sampleOrders.forEach((o) => knownOrderIdsRef.current.add(o.orderId));
    setProducts(sampleProducts);
    setOrders(sampleOrders);
    setCoupons(sampleCoupons);
    setPosSales(sampleSales);
    setStockMovements(sampleMovements);
    setReviews(sampleReviews);
    runAdminCloudOp((token) =>
      syncAllStoreDataCloud(
        {
          layoutConfig: latestLayoutConfigRef.current,
          products: sampleProducts,
          coupons: sampleCoupons,
          reviews: sampleReviews,
          orders: sampleOrders,
          customers,
          posSales: sampleSales,
          stockMovements: sampleMovements
        },
        token
      )
    );
    showToast('Sample demo catalog, orders, coupons, reviews & POS data restored.');
  };

  const handleImportBackup = (jsonText: string): { ok: boolean; message: string } => {
    try {
      const parsed = JSON.parse(jsonText) as Record<string, unknown>;
      if (!isRecord(parsed)) {
        return { ok: false, message: 'Invalid backup file format.' };
      }
      let nextProducts = products;
      let nextLayout = latestLayoutConfigRef.current;
      let nextOrders = orders;
      let nextCustomers = customers;
      let nextCoupons = coupons;
      let nextReviews = reviews;
      let nextSales = posSales;
      let nextMovements = stockMovements;

      if (Array.isArray(parsed.products)) {
        nextProducts = parsed.products.filter(isValidProduct);
        setProducts(nextProducts);
      }
      if (isRecord(parsed.layoutConfig)) {
        safeWriteJSON('dhakaiya_layout_config', parsed.layoutConfig);
        nextLayout = withStoreSocialLinks(loadLayoutConfig());
        commitLayoutConfig(nextLayout, false);
      }
      if (Array.isArray(parsed.orders)) {
        nextOrders = parsed.orders.filter(isValidOrder);
        nextOrders.forEach((o) => knownOrderIdsRef.current.add(o.orderId));
        setOrders(nextOrders);
      }
      if (Array.isArray(parsed.customers)) {
        nextCustomers = parsed.customers.filter(isValidCustomerRecord);
        setCustomers(nextCustomers);
      }
      if (Array.isArray(parsed.customerAccounts)) {
        setCustomerAccounts(parsed.customerAccounts.filter(isValidCustomerAccount));
      }
      if (Array.isArray(parsed.coupons)) {
        nextCoupons = parsed.coupons.filter(isValidCoupon);
        setCoupons(nextCoupons);
      }
      if (Array.isArray(parsed.reviews)) {
        nextReviews = parsed.reviews.filter(isValidReview);
        setReviews(nextReviews);
      }
      if (Array.isArray(parsed.sales)) {
        nextSales = parsed.sales.filter(isValidPOSSale);
        setPosSales(nextSales);
      }
      if (Array.isArray(parsed.stockMovements)) {
        nextMovements = parsed.stockMovements.filter(isValidStockMovement);
        setStockMovements(nextMovements);
      }
      runAdminCloudOp((token) =>
        syncAllStoreDataCloud(
          {
            layoutConfig: nextLayout,
            products: nextProducts,
            coupons: nextCoupons,
            reviews: nextReviews,
            orders: nextOrders,
            customers: nextCustomers,
            posSales: nextSales,
            stockMovements: nextMovements
          },
          token
        )
      );
      showToast('Store backup restored successfully!');
      return {
        ok: true,
        message: 'Backup restored! All products, photos, customers, and settings are live.'
      };
    } catch {
      return {
        ok: false,
        message: 'Could not parse backup JSON. Please choose a valid backup file.'
      };
    }
  };

  const handleConnectOwnerCloud = async () => {
    const res = await signInWithGoogle();
    if (!res.user) {
      if (res.error) showToast(res.error);
      return;
    }
    if (!res.isAdmin) {
      showToast('Signed in, but this Google account is not authorized as a Store Owner.');
      return;
    }
    setOwnerSessionActive(true, res.user.email || '');
    setIsAdminLoggedIn(true);
    setAdminLoginOpen(false);
    showToast(
      'Signed in as verified Store Owner! Your edits now publish live to all visitors.'
    );
  };

  const handleSyncLocalToCloud = async () => {
    if (!isFirebaseAdmin || !firebaseUser) {
      showToast('Sign in with your Owner Google account first to publish live.');
      return;
    }
    setIsCloudSyncing(true);
    try {
      const token = await getIdToken();
      if (!token) {
        showToast('Could not verify your session. Please sign in again.');
        return;
      }
      await syncAllStoreDataCloud(
        {
          layoutConfig: latestLayoutConfigRef.current,
          products,
          coupons,
          reviews,
          orders,
          customers,
          posSales,
          stockMovements
        },
        token
      );
      showToast(
        'All store products, settings, orders, and records are now published live for visitors!'
      );
    } catch {
      showToast('Could not publish changes right now. Please try again.');
    } finally {
      setIsCloudSyncing(false);
    }
  };

  const handleOwnerLogout = () => {
    setOwnerSessionActive(false);
    setIsAdminLoggedIn(false);
    setAdminLoginOpen(false);
    setActiveCategory('all');
    clearOwnerAccessUrl();
    if (isFirebaseAdmin) {
      void signOutFirebase();
    }
    showToast('Signed out of Owner Studio.');
  };

  const handleTrackFromSuccess = (orderId: string) => {
    setCompletedOrder(null);
    setTrackingOrderId(orderId);
    setIsTrackerOpen(true);
  };

  const productSearchIndex = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of products) {
      map.set(
        p.id,
        [
          p.name,
          p.brand,
          p.description,
          p.flavorProfile,
          ...(p.compatibleDevices || []),
          ...(p.features || [])
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase()
      );
    }
    return map;
  }, [products]);

  const filteredProducts = useMemo(() => {
    const normalizedQuery = deferredSearchQuery.trim().toLowerCase();
    return products
      .filter((p) => {
        if (
          activeCategory !== 'all' &&
          activeCategory !== 'admin-pos' &&
          p.category !== activeCategory
        ) {
          return false;
        }

        if (normalizedQuery) {
          const haystack = productSearchIndex.get(p.id) || '';
          if (!haystack.includes(normalizedQuery)) {
            return false;
          }
        }

        if (selectedBrand !== 'all' && p.brand !== selectedBrand) {
          return false;
        }

        if (
          selectedStrength !== 'all' &&
          !p.strengthOptions?.includes(selectedStrength as NicotineStrength)
        ) {
          return false;
        }

        if (selectedFlavor !== 'all') {
          const normalizedFlavor = p.flavorProfile
            ? LEGACY_FLAVOR_MAP[p.flavorProfile] || p.flavorProfile
            : '';
          if (normalizedFlavor !== selectedFlavor) {
            return false;
          }
        }

        if (showInStockOnly && !p.inStock) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        if (sortBy === 'rating') return b.rating - a.rating;
        if (a.isBestSeller && !b.isBestSeller) return -1;
        if (!a.isBestSeller && b.isBestSeller) return 1;
        return 0;
      });
  }, [
    products,
    productSearchIndex,
    activeCategory,
    deferredSearchQuery,
    selectedBrand,
    selectedStrength,
    selectedFlavor,
    showInStockOnly,
    sortBy
  ]);

  const handleSelectCategory = (cat: ProductCategory) => {
    if (cat === 'order') {
      if (cartItems.length === 0) {
        setIsCartOpen(true);
        showToast('Your cart is empty — add items to proceed to checkout.');
      } else {
        setIsCheckoutOpen(true);
      }
      return;
    }

    if (cat === 'feedback') {
      const feedbackEl = document.getElementById('feedback-section');
      if (feedbackEl) {
        feedbackEl.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    setIsPrivacyPage(false);
    setActiveCategory(cat);
    setSelectedBrand('all');
    setSelectedStrength('all');
    setSelectedFlavor('all');
  };

  const handleOrderViaWhatsApp = () => {
    const waNum = layoutConfig.store?.whatsAppNumber || '8801810955688';
    const storeName = layoutConfig.store?.name || 'Dhakaiya Smoke';
    trackEvent('whatsapp_order_click', {
      cart_value: cartSubtotal,
      item_count: cartTotalQuantity
    });
    if (cartItems.length === 0) {
      openExternalUrl(
        `https://wa.me/${waNum}?text=${encodeURIComponent(
          `Hi ${storeName}, I want to order vape products!`
        )}`
      );
      return;
    }
    const itemsList = cartItems
      .map(
        (i) =>
          `• ${i.quantity}x ${i.product.name} ${
            i.selectedStrength ? `(${i.selectedStrength})` : ''
          } = ৳${(Number(i.product.price) || 0) * i.quantity}`
      )
      .join('\n');
    const msg = `*${storeName} WhatsApp Order*\n\n${itemsList}\n\n*Subtotal: ৳${cartSubtotal}*\nPlease send payment details and confirm delivery!`;
    openExternalUrl(`https://wa.me/${waNum}?text=${encodeURIComponent(msg)}`);
  };

  if (isPrivacyPage) {
    return (
      <PrivacyPolicyPage
        onBack={closePrivacyPage}
        supportEmail="mahimsarwar14@gmail.com"
      />
    );
  }

  if (activeCategory === 'admin-pos') {
    if (!isAdminLoggedIn) {
      return (
        <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans selection:bg-amber-500 selection:text-black">
          <Suspense fallback={null}>
            <AdminLoginModal
              isOpen={true}
              logoUrl={layoutConfig.store?.logoUrl}
              storeName={layoutConfig.store?.name || 'Dhakaiya Smoke'}
              onClose={() => {
                clearOwnerAccessUrl();
                setAdminLoginOpen(false);
                setActiveCategory('all');
              }}
              onSuccess={() => {
                setIsAdminLoggedIn(true);
                setAdminLoginOpen(false);
              }}
            />
          </Suspense>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans selection:bg-amber-500 selection:text-black">
        {toastMessage && (
          <div
            role="status"
            className="vibe-detent fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-xl bg-neutral-900 border border-amber-500/40 text-amber-300 text-xs font-semibold shadow-2xl flex items-center gap-2 max-w-[90vw]"
          >
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              className="text-neutral-400 hover:text-white cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <div className="px-4 sm:px-6 pt-4">
          <Suspense fallback={null}>
            <NewOrderAlertBanner
              latestNewOrder={latestNewOrder}
              unseenCount={unseenOrderCount}
              browserPermission={browserPermission}
              onRequestBrowserPermission={() => void handleRequestBrowserPermission()}
              onAcknowledgeAll={() => setUnseenOrderCount(0)}
              onInspectOrder={(ord) => {
                setLatestNewOrder(null);
                setUnseenOrderCount(0);
                showToast(
                  `Inspecting order #${ord.orderId} (${ord.customer?.fullName || 'Customer'})`
                );
              }}
              onDismissLatest={() => setLatestNewOrder(null)}
            />
          </Suspense>
        </div>

        <Suspense fallback={null}>
        <AdminPOS
          products={products}
          sales={posSales}
          movements={stockMovements}
          orders={orders}
          customers={customers}
          customerAccounts={customerAccounts}
          coupons={coupons}
          reviews={reviews}
          layoutConfig={layoutConfig}
          onUpdateLayoutConfig={(newConfig) => {
            commitLayoutConfig(newConfig, true);
            showToast('Store & layout changes saved live!');
          }}
          onResetLayoutConfig={() => {
            safeRemoveStorageItem('dhakaiya_layout_config');
            commitLayoutConfig(DEFAULT_LAYOUT_CONFIG, true);
            showToast('Layout reset to defaults.');
          }}
          onCompleteSale={handlePOSSaleComplete}
          onProcessPOSReturn={handlePOSReturn}
          onUpdateProduct={handleProductUpdated}
          onAddNewProduct={handleNewProductAdded}
          onDeleteProduct={handleDeleteProduct}
          onAddMovement={handleStockMovementAdded}
          onUpdateOrderStatus={handleUpdateOrderStatus}
          onSaveCustomer={handleSaveCustomerRecord}
          onDeleteCustomer={handleDeleteCustomerRecord}
          onCreateAssistedOrder={handleAssistedOrderPlaced}
          onAddCoupon={handleAddCoupon}
          onToggleCoupon={handleToggleCoupon}
          onDeleteCoupon={handleDeleteCoupon}
          onToggleReviewVerified={handleToggleReviewVerified}
          onDeleteReview={handleDeleteReview}
          onClearData={handleClearData}
          onRestoreSampleData={() => void handleRestoreSampleData()}
          onImportBackup={handleImportBackup}
          isCloudConnected={isFirebaseAdmin}
          isCloudSyncing={isCloudSyncing}
          onConnectCloud={handleConnectOwnerCloud}
          onSyncLocalToCloud={handleSyncLocalToCloud}
          onLogout={handleOwnerLogout}
          onClose={() => {
            clearOwnerAccessUrl();
            setActiveCategory('all');
          }}
        />
        </Suspense>
      </div>
    );
  }

  const isHeroVisible = Boolean(
    layoutConfig.hero?.enabled && activeCategory === 'all' && !searchQuery
  );
  const CatalogHeadingTag = isHeroVisible ? 'h2' : 'h1';

  return (
    <div
      className={`min-h-screen bg-neutral-950 text-neutral-100 flex flex-col font-sans selection:bg-amber-500 selection:text-black ${
        isMobile ? 'overflow-x-clip pb-20' : ''
      }`}
    >
      {toastMessage && (
        <div
          role="status"
          className={`vibe-detent fixed left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-xl bg-neutral-900 border border-amber-500/40 text-amber-300 text-xs font-semibold shadow-2xl flex items-center gap-2 max-w-[90vw] ${
            isMobile ? 'bottom-28' : 'bottom-24'
          }`}
        >
          <span>{toastMessage}</span>
          <button
            type="button"
            onClick={() => setToastMessage(null)}
            className="text-neutral-400 hover:text-white cursor-pointer"
            aria-label="Dismiss notification"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <AnnouncementBar
        config={layoutConfig.announcementBar}
        onOpenCoupon={() => {
          if (cartItems.length === 0) {
            setIsCartOpen(true);
            showToast('Add items to your cart to apply promo codes at checkout.');
          } else {
            setIsCheckoutOpen(true);
          }
        }}
      />

      {/* SplashIntroAnimation disabled */}

      {!showSplash && (
        <AgeGateModal
          onVerified={() => {}}
          logoUrl={layoutConfig.store?.logoUrl}
          storeName={layoutConfig.store?.name || 'Dhakaiya Smoke'}
        />
      )}

      <Navbar
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
        cartItemCount={cartTotalQuantity}
        cartSubtotal={cartSubtotal}
        onOpenCart={() => setIsCartOpen(true)}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        onOpenTracker={() => {
          setTrackingOrderId('');
          setIsTrackerOpen(true);
        }}
        onOpenAuthChecker={() => setIsAuthCheckerOpen(true)}
        onOpenCompare={() => setIsCompareOpen(true)}
        compareCount={compareDevices.length}
        whatsAppNumber={layoutConfig.store?.whatsAppNumber || '8801810955688'}
        contactPhone={layoutConfig.store?.contactPhone || '+880 1810-955688'}
        logoUrl={layoutConfig.store?.logoUrl}
        storeName={layoutConfig.store?.name || 'Dhakaiya Smoke'}
        tagline={layoutConfig.store?.tagline}
        categoryLabels={layoutConfig.categoryLabels}
        currentCustomer={currentCustomer}
        onOpenCustomerAccount={() => setIsCustomerAccountOpen(true)}
      />

      {isHeroVisible && (
        <LuxuryHero
          selectedCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
          visualTweaks={activeVisualTweaks}
          isMobile={isMobile}
          onExploreClick={() => {
            const el =
              document.getElementById('products-grid') ||
              document.getElementById('compatibility-checker-section');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
        />
      )}

      {layoutConfig.navigation?.showCategoryNav && (
        <CategoryNav
          activeCategory={activeCategory}
          onSelectCategory={handleSelectCategory}
          counts={categoryCounts}
          categoryLabels={layoutConfig.categoryLabels}
          showCounts={layoutConfig.navigation.showCategoryItemCounts}
        />
      )}

      {layoutConfig.navigation?.showBrandSubBar && (
        <BrandSubBar
          activeCategory={activeCategory}
          selectedBrand={selectedBrand}
          onSelectBrand={setSelectedBrand}
          availableBrandsWithCounts={availableBrandsWithCounts}
        />
      )}

      <DeliveryCutoffBanner />

      <main className="flex-1 max-w-7xl w-full mx-auto px-3 sm:px-6 py-5 sm:py-8">
        <div className="space-y-4 mb-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span
                  className="h-2.5 w-2.5 rounded-full bg-amber-500 animate-pulse"
                  aria-hidden="true"
                />
                <CatalogHeadingTag className="text-xl sm:text-2xl font-extrabold text-white capitalize">
                  {activeCategory === 'all'
                    ? layoutConfig.productCatalog?.sectionTitleAll || 'All Authentic Vape Products'
                    : activeCategory in (layoutConfig.categoryLabels || {})
                    ? layoutConfig.categoryLabels[
                        activeCategory as keyof typeof layoutConfig.categoryLabels
                      ]?.label
                    : activeCategory === 'coils-cartridge'
                    ? 'Coils & Replacement Cartridges'
                    : `${activeCategory} Collection`}
                  {selectedBrand !== 'all' && (
                    <span className="text-amber-400 font-bold ml-2">
                      (<VariantSwapBadge value={selectedBrand} />)
                    </span>
                  )}
                </CatalogHeadingTag>
              </div>
              <p className="text-xs text-neutral-400 mt-1">
                Showing <VariantSwapBadge value={String(filteredProducts.length)} /> items •{' '}
                {layoutConfig.productCatalog?.sectionSubtitle ||
                  'Available for same-day delivery across Dhaka'}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsMobileFiltersOpen(!isMobileFiltersOpen)}
                aria-expanded={isMobileFiltersOpen}
                aria-label="Toggle product filters"
                className="vibe-detent sm:hidden px-3 py-2 rounded-xl bg-neutral-900 border border-neutral-800 text-xs font-semibold text-neutral-200 flex items-center gap-1.5 cursor-pointer"
              >
                <Filter className="w-3.5 h-3.5 text-amber-400" />
                Filters{' '}
                {(selectedBrand !== 'all' ||
                  selectedStrength !== 'all' ||
                  selectedFlavor !== 'all' ||
                  showInStockOnly) &&
                  '• 1+'}
              </button>

              {layoutConfig.productCatalog?.showSorting !== false && (
                <div className="relative flex items-center gap-2 bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-1.5 text-xs text-neutral-300">
                  <ArrowUpDown className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                  <label htmlFor="catalog-sort" className="text-neutral-400 hidden sm:inline">
                    Sort:
                  </label>
                  <select
                    id="catalog-sort"
                    aria-label="Sort products"
                    value={sortBy}
                    onChange={(e) =>
                      setSortBy(
                        e.target.value as 'featured' | 'price-low' | 'price-high' | 'rating'
                      )
                    }
                    className="bg-transparent text-white font-medium focus:outline-none cursor-pointer text-xs"
                  >
                    <option value="featured" className="bg-neutral-900 text-white">
                      Featured &amp; Bestsellers
                    </option>
                    <option value="price-low" className="bg-neutral-900 text-white">
                      Price: Low to High (৳)
                    </option>
                    <option value="price-high" className="bg-neutral-900 text-white">
                      Price: High to Low (৳)
                    </option>
                    <option value="rating" className="bg-neutral-900 text-white">
                      Highest Rated
                    </option>
                  </select>
                </div>
              )}
            </div>
          </div>

          {(layoutConfig.productCatalog?.showStrengthFilter !== false ||
            layoutConfig.productCatalog?.showFlavorFilter !== false ||
            layoutConfig.productCatalog?.showInStockFilter !== false) && (
            <div className="hidden sm:flex flex-wrap items-center gap-2 pt-2 border-t border-neutral-800/80">
              {layoutConfig.productCatalog?.showStrengthFilter !== false &&
                (activeCategory === 'nicsalts' ||
                  activeCategory === 'freebase' ||
                  activeCategory === 'all') && (
                  <div className="flex items-center gap-1 bg-neutral-900/90 border border-neutral-800 rounded-xl px-3 py-1 text-xs">
                    <span className="text-neutral-400 font-medium">Nicotine:</span>
                    <select
                      aria-label="Filter by nicotine strength"
                      value={selectedStrength}
                      onChange={(e) => setSelectedStrength(e.target.value)}
                      className="bg-transparent text-amber-300 font-semibold focus:outline-none cursor-pointer"
                    >
                      <option value="all" className="bg-neutral-900 text-white">
                        All Strengths
                      </option>
                      <option value="0mg" className="bg-neutral-900 text-white">
                        0mg (Zero Nic)
                      </option>
                      <option value="3mg" className="bg-neutral-900 text-white">
                        3mg (Freebase)
                      </option>
                      <option value="6mg" className="bg-neutral-900 text-white">
                        6mg (Freebase)
                      </option>
                      <option value="12mg" className="bg-neutral-900 text-white">
                        12mg (Freebase)
                      </option>
                      <option value="20mg" className="bg-neutral-900 text-white">
                        20mg (Salt)
                      </option>
                      <option value="25mg" className="bg-neutral-900 text-white">
                        25mg (Salt)
                      </option>
                      <option value="30mg" className="bg-neutral-900 text-white">
                        30mg (Salt)
                      </option>
                      <option value="35mg" className="bg-neutral-900 text-white">
                        35mg (Salt)
                      </option>
                      <option value="50mg" className="bg-neutral-900 text-white">
                        50mg (Salt High)
                      </option>
                    </select>
                  </div>
                )}

              {layoutConfig.productCatalog?.showFlavorFilter !== false &&
                (activeCategory === 'nicsalts' ||
                  activeCategory === 'freebase' ||
                  activeCategory === 'disposable' ||
                  activeCategory === 'all') && (
                  <div className="flex items-center gap-1 bg-neutral-900/90 border border-neutral-800 rounded-xl px-3 py-1 text-xs">
                    <span className="text-neutral-400 font-medium">Flavor:</span>
                    <select
                      aria-label="Filter by flavor profile"
                      value={selectedFlavor}
                      onChange={(e) => setSelectedFlavor(e.target.value)}
                      className="bg-transparent text-amber-300 font-semibold focus:outline-none cursor-pointer"
                    >
                      <option value="all" className="bg-neutral-900 text-white">
                        All Profiles
                      </option>
                      {FLAVOR_PROFILES.map((profile) => (
                        <option
                          key={profile.value}
                          value={profile.value}
                          title={profile.description}
                          className="bg-neutral-900 text-white"
                        >
                          {profile.value}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

              {layoutConfig.productCatalog?.showInStockFilter !== false && (
                <button
                  type="button"
                  onClick={() => setShowInStockOnly(!showInStockOnly)}
                  aria-pressed={showInStockOnly}
                  className={`vibe-detent px-3 py-1 rounded-xl text-xs font-semibold border transition-colors flex items-center gap-1.5 cursor-pointer ${
                    showInStockOnly
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                      : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      showInStockOnly ? 'bg-emerald-400' : 'bg-neutral-600'
                    }`}
                  />
                  In Stock Only
                </button>
              )}

              {(selectedBrand !== 'all' ||
                selectedStrength !== 'all' ||
                selectedFlavor !== 'all' ||
                showInStockOnly ||
                searchQuery) && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedBrand('all');
                    setSelectedStrength('all');
                    setSelectedFlavor('all');
                    setShowInStockOnly(false);
                    setSearchQuery('');
                  }}
                  className="px-2.5 py-1 text-xs text-red-400 hover:text-red-300 flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Reset Filters
                </button>
              )}
            </div>
          )}

          {isMobileFiltersOpen && (
            <div className="sm:hidden p-4 rounded-xl bg-neutral-900 border border-neutral-800 space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
                <span className="text-xs font-bold uppercase text-amber-400">Filter Products</span>
                <button
                  type="button"
                  onClick={() => setIsMobileFiltersOpen(false)}
                  className="text-xs text-neutral-400"
                >
                  Close
                </button>
              </div>

              <div className="space-y-2">
                <div>
                  <label
                    htmlFor="mobile-filter-brand"
                    className="text-[11px] text-neutral-400 block mb-1"
                  >
                    Brand:
                  </label>
                  <select
                    id="mobile-filter-brand"
                    value={selectedBrand}
                    onChange={(e) => setSelectedBrand(e.target.value)}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2 text-xs text-white"
                  >
                    {availableBrands.map((b) => (
                      <option key={b} value={b}>
                        {b === 'all' ? 'All Brands' : b}
                      </option>
                    ))}
                  </select>
                </div>

                {layoutConfig.productCatalog?.showStrengthFilter !== false && (
                  <div>
                    <label
                      htmlFor="mobile-filter-strength"
                      className="text-[11px] text-neutral-400 block mb-1"
                    >
                      Strength:
                    </label>
                    <select
                      id="mobile-filter-strength"
                      value={selectedStrength}
                      onChange={(e) => setSelectedStrength(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2 text-xs text-white"
                    >
                      <option value="all">All Strengths</option>
                      <option value="0mg">0mg (Zero Nic)</option>
                      <option value="3mg">3mg (Freebase)</option>
                      <option value="6mg">6mg (Freebase)</option>
                      <option value="12mg">12mg (Freebase)</option>
                      <option value="20mg">20mg (Salt)</option>
                      <option value="25mg">25mg (Salt)</option>
                      <option value="30mg">30mg (Salt)</option>
                      <option value="35mg">35mg (Salt)</option>
                      <option value="50mg">50mg (Salt High)</option>
                    </select>
                  </div>
                )}

                {layoutConfig.productCatalog?.showFlavorFilter !== false && (
                  <div>
                    <label
                      htmlFor="mobile-filter-flavor"
                      className="text-[11px] text-neutral-400 block mb-1"
                    >
                      Flavor Profile:
                    </label>
                    <select
                      id="mobile-filter-flavor"
                      value={selectedFlavor}
                      onChange={(e) => setSelectedFlavor(e.target.value)}
                      className="w-full bg-neutral-950 border border-neutral-800 rounded-lg p-2 text-xs text-white"
                    >
                      <option value="all">All Profiles</option>
                      {FLAVOR_PROFILES.map((profile) => (
                        <option key={profile.value} value={profile.value}>
                          {profile.value}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="pt-2 flex justify-between items-center">
                  {layoutConfig.productCatalog?.showInStockFilter !== false ? (
                    <label className="text-xs text-neutral-300 flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={showInStockOnly}
                        onChange={(e) => setShowInStockOnly(e.target.checked)}
                        className="rounded bg-neutral-950 border-neutral-800 text-amber-500"
                      />
                      In Stock Only
                    </label>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedBrand('all');
                      setSelectedStrength('all');
                      setSelectedFlavor('all');
                      setShowInStockOnly(false);
                    }}
                    className="text-xs text-red-400"
                  >
                    Clear All
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {filteredProducts.length > 0 ? (
          <div
            id="products-grid"
            className={`grid ${
              isMobile
                ? 'grid-cols-2 gap-3'
                : layoutConfig.productCatalog?.gridColumnsDesktop === 3
                ? 'grid-cols-3 gap-6'
                : 'grid-cols-3 lg:grid-cols-4 gap-6'
            }`}
          >
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onAddToCart={handleAddToCart}
                onQuickView={(p) => setQuickViewProduct(p)}
                onToggleCompare={handleToggleCompare}
                isCompared={compareDevices.some((d) => d.id === product.id)}
                whatsAppNumber={layoutConfig.store?.whatsAppNumber || '8801810955688'}
                storeName={layoutConfig.store?.name || 'Dhakaiya Smoke'}
              />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="relative overflow-hidden text-center py-16 px-4 bg-neutral-900/50 rounded-2xl border border-neutral-800 space-y-4">
            <AmbientMotes count={6} />
            <div className="relative z-10 space-y-4">
              <div className="w-16 h-16 rounded-full bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 mx-auto">
                <ShoppingBag className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-white">Store Catalog Being Prepared</h3>
              <p className="text-xs sm:text-sm text-neutral-400 max-w-md mx-auto">
                Fresh authentic stock is being added to {layoutConfig.store?.name || 'Dhakaiya Smoke'}.
                Check back soon or reach out to us directly on WhatsApp for instant availability and
                orders.
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <a
                  href={`https://wa.me/${layoutConfig.store?.whatsAppNumber || '8801810955688'}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="vibe-detent px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4" />
                  Message Us on WhatsApp
                </a>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative overflow-hidden text-center py-16 px-4 bg-neutral-900/50 rounded-2xl border border-neutral-800 space-y-4">
            <AmbientMotes count={5} />
            <div className="relative z-10 space-y-4">
              <div className="w-16 h-16 rounded-full bg-neutral-800 flex items-center justify-center text-neutral-500 mx-auto">
                <Search className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-white">No products found</h3>
              <p className="text-xs sm:text-sm text-neutral-400 max-w-md mx-auto">
                We couldn&apos;t find matches for your current filter or search &ldquo;
                {searchQuery}&rdquo;. Try resetting your filters or message us on WhatsApp for
                custom requests!
              </p>
              <div className="flex justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedBrand('all');
                    setSelectedStrength('all');
                    setSelectedFlavor('all');
                    setShowInStockOnly(false);
                    setActiveCategory('all');
                  }}
                  className="vibe-detent px-4 py-2 rounded-xl bg-amber-500 text-black font-bold text-xs cursor-pointer"
                >
                  Reset All Filters
                </button>
                <a
                  href={`https://wa.me/${layoutConfig.store?.whatsAppNumber || '8801810955688'}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="vibe-detent px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Ask Stock on WhatsApp
                </a>
              </div>
            </div>
          </div>
        )}
      </main>

      <TrustBadges config={layoutConfig.trustBadges} />

      {layoutConfig.compatibilityChecker?.enabled &&
        (activeCategory === 'all' ||
          activeCategory === 'coils-cartridge' ||
          activeCategory === 'device') && (
          <Suspense fallback={null}>
          <CompatibilityChecker
            products={products}
            onAddToCart={handleAddToCart}
            onQuickView={(p) => setQuickViewProduct(p)}
            config={layoutConfig.compatibilityChecker}
            whatsAppNumber={layoutConfig.store?.whatsAppNumber || '8801810955688'}
            storeName={layoutConfig.store?.name || 'Dhakaiya Smoke'}
          />
          </Suspense>
        )}

      {layoutConfig.testimonials?.enabled && (
        <FeedbackSection
          reviews={reviews}
          onAddReview={async (newRev) => {
            const payload: CustomerReview = {
              ...newRev,
              verifiedBuyer: isFirebaseAdmin ? newRev.verifiedBuyer : false,
              likes: 0
            };
            const token = await getIdToken().catch(() => null);
            await submitReviewToCloud(payload, token);
            setReviews((prev) => [payload, ...prev]);
          }}
          onSelectCategory={handleSelectCategory}
          config={layoutConfig.testimonials}
        />
      )}

      <Footer
        config={layoutConfig.footer}
        storeConfig={layoutConfig.store}
        paymentConfig={layoutConfig.payments}
        onSelectCategory={handleSelectCategory}
        onOpenTracker={() => {
          setTrackingOrderId('');
          setIsTrackerOpen(true);
        }}
        onOpenAuthChecker={() => setIsAuthCheckerOpen(true)}
        onSecretOwnerTrigger={openPrivateOwnerEntrance}
      />

      {!isAdminLoggedIn && (
        <div
          className={`fixed left-3 z-40 ${
            isMobile ? 'bottom-16' : 'bottom-3'
          }`}
        >
          <a
            href="/privacy-policy"
            onClick={openPrivacyPage}
            className="text-[11px] text-neutral-500 hover:text-amber-400 underline bg-neutral-950/80 px-2 py-1 rounded"
          >
            Privacy Policy
          </a>
        </div>
      )}

      {isAdminLoggedIn &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            id="owner-preview-floating-bar"
            style={{
              position: 'fixed',
              bottom: isMobile ? '76px' : '20px',
              left: isMobile ? '12px' : '20px',
              zIndex: 99985,
              opacity: 1,
              filter: 'none',
              transform: 'none'
            }}
            className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-neutral-900 border border-amber-500/50 shadow-2xl"
          >
            <span
              className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"
              aria-hidden="true"
            />
            <span className="text-[11px] font-bold text-neutral-200 hidden sm:inline">
              Owner Preview
            </span>
            <button
              type="button"
              onClick={() => setActiveCategory('admin-pos')}
              className="px-3 py-1 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-[11px] cursor-pointer"
            >
              Back to Owner Studio
            </button>
            <button
              type="button"
              onClick={handleOwnerLogout}
              className="px-2 py-1 rounded-xl bg-neutral-800 hover:bg-red-900/60 text-neutral-300 hover:text-red-300 font-bold text-[11px] cursor-pointer"
            >
              Lock
            </button>
          </div>,
          document.body
        )}

      {isMobile && (
        <MobileBottomNav
          activeCategory={activeCategory}
          cartCount={cartTotalQuantity}
          onGoHome={() => {
            setActiveCategory('all');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onOpenCart={() => setIsCartOpen(true)}
          onOpenTracker={() => {
            setTrackingOrderId('');
            setIsTrackerOpen(true);
          }}
          onOpenAccount={() => setIsCustomerAccountOpen(true)}
        />
      )}

      {layoutConfig.testimonials?.enabled && (
        <FloatingReviewButton
          isMobile={isMobile}
          isAdminBarVisible={isAdminLoggedIn}
        />
      )}

      <FloatingWhatsApp
        config={layoutConfig.floatingWhatsApp}
        phone={layoutConfig.store?.whatsAppNumber || '8801810955688'}
        mobileBottomPx={isMobile ? 76 : activeVisualTweaks.whatsAppBottomMobilePx}
        mobileRightPx={isMobile ? 16 : activeVisualTweaks.whatsAppRightMobilePx}
        scale={activeVisualTweaks.whatsAppScale}
        isMobile={isMobile}
      />

      <Suspense fallback={null}>
      {quickViewProduct && (
        <ProductQuickViewModal
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
          onAddToCart={handleAddToCart}
          whatsAppNumber={layoutConfig.store?.whatsAppNumber || '8801810955688'}
          storeName={layoutConfig.store?.name || 'Dhakaiya Smoke'}
        />
      )}

      {isCartOpen && (
        <CartDrawer
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          items={cartItems}
          products={products}
          onAddToCart={handleAddToCart}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveFromCart}
          onClearCart={handleClearCart}
          onProceedToCheckout={() => {
            setIsCartOpen(false);
            setIsCheckoutOpen(true);
          }}
          onOrderViaWhatsApp={handleOrderViaWhatsApp}
          freeDeliveryThreshold={layoutConfig.delivery?.freeDeliveryThreshold ?? 3000}
          insideDhakaFee={layoutConfig.delivery?.insideDhakaFee ?? 80}
          outsideDhakaFee={layoutConfig.delivery?.outsideDhakaFee ?? 130}
        />
      )}
      </Suspense>

      <Suspense fallback={null}>
        <AdminLoginModal
          isOpen={adminLoginOpen}
          logoUrl={layoutConfig.store?.logoUrl}
          storeName={layoutConfig.store?.name || 'Dhakaiya Smoke'}
          onClose={() => {
            setAdminLoginOpen(false);
            clearOwnerAccessUrl();
          }}
          onSuccess={() => {
            setIsAdminLoggedIn(true);
            setAdminLoginOpen(false);
            setActiveCategory('admin-pos');
          }}
        />
      </Suspense>

      <Suspense fallback={null}>
        {shouldMountChatbot && (
          <VapeAIChatbot
            products={products}
            storeName={layoutConfig.store?.name || 'Dhakaiya Smoke'}
            isMobile={isMobile}
          />
        )}

        {isCheckoutOpen && (
          <CheckoutModal
            isOpen={isCheckoutOpen}
            onClose={() => setIsCheckoutOpen(false)}
            items={cartItems}
            products={products}
            coupons={coupons}
            onOrderPlaced={handleOrderPlaced}
            whatsAppNumber={layoutConfig.store?.whatsAppNumber || '8801810955688'}
            paymentConfig={layoutConfig.payments}
            deliveryConfig={layoutConfig.delivery}
            logoUrl={layoutConfig.store?.logoUrl}
            storeName={layoutConfig.store?.name || 'Dhakaiya Smoke'}
            currentCustomer={currentCustomer}
            customerAccounts={customerAccounts}
            onCustomerAuthenticated={handleCustomerAuthenticated}
            onOpenCustomerAccount={() => {
              setIsCheckoutOpen(false);
              setIsCustomerAccountOpen(true);
            }}
          />
        )}

        {isCustomerAccountOpen && (
          <CustomerAccountModal
            isOpen={isCustomerAccountOpen}
            onClose={() => setIsCustomerAccountOpen(false)}
            currentCustomer={currentCustomer}
            accounts={customerAccounts}
            orders={orders}
            logoUrl={layoutConfig.store?.logoUrl}
            storeName={layoutConfig.store?.name || 'Dhakaiya Smoke'}
            onAuthenticated={handleCustomerAuthenticated}
            onUpdateProfile={handleUpdateCustomerProfile}
            onSignOut={handleCustomerSignOut}
            onTrackOrder={(orderId) => {
              setTrackingOrderId(orderId);
              setIsTrackerOpen(true);
            }}
          />
        )}

        {completedOrder && (
          <OrderSuccessModal
            order={completedOrder}
            onClose={() => setCompletedOrder(null)}
            onTrackOrder={handleTrackFromSuccess}
            whatsAppNumber={layoutConfig.store?.whatsAppNumber || '8801810955688'}
            logoUrl={layoutConfig.store?.logoUrl}
            storeName={layoutConfig.store?.name || 'Dhakaiya Smoke'}
          />
        )}

        {isTrackerOpen && (
          <OrderTrackerModal
            isOpen={isTrackerOpen}
            onClose={() => setIsTrackerOpen(false)}
            defaultOrderId={trackingOrderId}
            orders={orders}
            whatsAppNumber={layoutConfig.store?.whatsAppNumber || '8801810955688'}
          />
        )}

        {isAuthCheckerOpen && (
          <AuthenticityChecker
            isOpen={isAuthCheckerOpen}
            onClose={() => setIsAuthCheckerOpen(false)}
          />
        )}

        {isCompareOpen && (
          <DeviceCompareModal
            isOpen={isCompareOpen}
            onClose={() => setIsCompareOpen(false)}
            devices={compareDevices}
            allDevices={allDeviceProducts}
            onToggleDevice={handleToggleCompare}
            onRemoveDevice={(id) => setCompareDevices((prev) => prev.filter((d) => d.id !== id))}
            onClearCompare={() => setCompareDevices([])}
            onAddToCart={handleAddToCart}
          />
        )}
      </Suspense>
    </div>
  );
}
