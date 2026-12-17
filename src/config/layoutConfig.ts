/**
 * ==============================================================================
 * DHAKAIYA SMOKE - MASTER WEBSITE LAYOUT & CONTENT CONFIGURATION
 * ==============================================================================
 * Edit this file (or edit live inside the Private Owner Studio) to customize
 * your store identity, payment details, delivery fees, hero cards, categories,
 * trust badges, and storefront sections.
 * ==============================================================================
 */

export interface TrustBadgeItem {
  id: string;
  icon: 'shield-check' | 'truck' | 'package' | 'headphones' | 'badge-percent' | 'sparkles';
  title: string;
  description: string;
}

export interface CompatibilityDeviceItem {
  id: string;
  brand: string;
  deviceName: string;
  compatiblePodsCoils: string[];
  recommendedJuice: string;
  wattageRange?: string;
}

export interface StatItem {
  label: string;
  value: string;
}

export interface HeroBentoCard {
  id: string;
  badge?: string;
  title: string;
  description: string;
  ctaText: string;
  targetCategory:
    | 'nicsalts'
    | 'freebase'
    | 'device'
    | 'disposable'
    | 'coils-cartridge'
    | 'cotton'
    | 'all';
  accent: 'amber' | 'emerald' | 'blue' | 'purple';
}

export interface CategoryLabelConfig {
  label: string;
  sub: string;
  badge?: string;
}

export interface VisualTweaksConfig {
  heroDeviceScaleMobile: number;
  heroDeviceScaleDesktop: number;
  heroDeviceOffsetY: number;
  heroSmokeOpacity: number;
  heroSmokeScale: number;
  heroSmokeBottomMobile: number;
  heroSmokeSpeedSec: number;
  accentColor: string;
  bgColor: string;
  cardBgColor: string;
  glowIntensity: number;
  globalFontScale: number;
  heroHeadlineScale: number;
  productTitleScale: number;
  headingLetterSpacing: number;
  cardRadiusPx: number;
  gridGapPx: number;
  whatsAppBottomMobilePx: number;
  whatsAppRightMobilePx: number;
  whatsAppScale: number;
  customCss: string;
  textOverrides?: Record<string, string>;
}

export const DEFAULT_VISUAL_TWEAKS: VisualTweaksConfig = {
  heroDeviceScaleMobile: 1,
  heroDeviceScaleDesktop: 1,
  heroDeviceOffsetY: 0,
  heroSmokeOpacity: 0.5,
  heroSmokeScale: 1,
  heroSmokeBottomMobile: -18,
  heroSmokeSpeedSec: 9,
  accentColor: '#E5B85B',
  bgColor: '#09090B',
  cardBgColor: '#141417',
  glowIntensity: 1,
  globalFontScale: 1,
  heroHeadlineScale: 1,
  productTitleScale: 1,
  headingLetterSpacing: 0,
  cardRadiusPx: 16,
  gridGapPx: 20,
  whatsAppBottomMobilePx: 88,
  whatsAppRightMobilePx: 16,
  whatsAppScale: 1,
  customCss: '',
  textOverrides: {}
};

export type EditableCategoryKey =
  | 'all'
  | 'nicsalts'
  | 'freebase'
  | 'device'
  | 'disposable'
  | 'coils-cartridge'
  | 'cotton'
  | 'order'
  | 'feedback';

export interface SiteLayoutConfig {
  // 1. Store Identity
  store: {
    name: string;
    tagline: string;
    logoUrl: string;
    contactPhone: string;
    whatsAppNumber: string;
    supportEmail: string;
    hubLocation: string;
    deliveryNotice: string;
    facebookUrl?: string;
    instagramUrl?: string;
  };

  // 2. Payment Settings (bKash / Bank / COD)
  payments: {
    bkashEnabled: boolean;
    bkashNumber: string;
    bkashAccountType: string;
    bkashInstructions: string;
    bankEnabled: boolean;
    bankName: string;
    bankAccountName: string;
    bankAccountNumber: string;
    bankBranch: string;
    bankRoutingNumber: string;
    bankInstructions: string;
    codEnabled: boolean;
    codInstructions: string;
  };

  // 3. DELIVERY ZONES & FEES
  delivery: {
    insideDhakaFee: number;
    subDhakaFee: number;
    outsideDhakaFee: number;
    freeDeliveryThreshold: number;
    outsideDhakaDiscountedFee: number;
    estimatedDhakaText: string;
    estimatedOutsideText: string;
  };

  // 4. TOP ANNOUNCEMENT BAR (FLASH TICKER)
  announcementBar: {
    enabled: boolean;
    badgeText: string;
    message: string;
    promoCodeHighlight: string;
    linkUrl?: string;
  };

  // 5. Intro Splash Logo Animation (Disabled by default for fast LCP on mobile)
  splashAnimation: {
    enabled: boolean;
    durationSeconds: number;
    subtitle: string;
  };

  // 6. HERO BANNER SECTION
  hero: {
    enabled: boolean;
    badge: string;
    headlinePart1: string;
    headlineHighlight: string;
    headlinePart2: string;
    description: string;
    primaryButtonText: string;
    secondaryButtonText: string;
    showStats: boolean;
    stats: StatItem[];
    quickHighlights: StatItem[];
    bentoCards: HeroBentoCard[];
  };

  // 7. NAVIGATION & CATEGORY CAROUSELS
  navigation: {
    showCategoryNav: boolean;
    showBrandSubBar: boolean;
    showCategoryItemCounts: boolean;
  };

  // 8. CATEGORY & NAVIGATION LABELS
  categoryLabels: Record<EditableCategoryKey, CategoryLabelConfig>;

  // 9. MAIN PRODUCT CATALOG GRID
  productCatalog: {
    sectionTitleAll: string;
    sectionSubtitle: string;
    gridColumnsDesktop: 3 | 4;
    showStrengthFilter: boolean;
    showFlavorFilter: boolean;
    showInStockFilter: boolean;
    showSorting: boolean;
    itemsPerPage?: number;
  };

  // 10. TRUST & VALUE PROPOSITIONS BADGES STRIP
  trustBadges: {
    enabled: boolean;
    items: TrustBadgeItem[];
  };

  // 11. SMART COIL & POD COMPATIBILITY TOOL
  compatibilityChecker: {
    enabled: boolean;
    title: string;
    subtitle: string;
    devices?: CompatibilityDeviceItem[];
  };

  // 12. CUSTOMER TESTIMONIALS & FEEDBACK SECTION
  testimonials: {
    enabled: boolean;
    title: string;
    subtitle: string;
    allowCustomerSubmissions: boolean;
  };

  // 13. FLOATING WHATSAPP ASSISTANT
  floatingWhatsApp: {
    enabled: boolean;
    assistantName: string;
    greetingTitle: string;
    greetingBody: string;
    defaultMessage: string;
  };

  // 14. FOOTER & COMPLIANCE
  footer: {
    enabled: boolean;
    aboutDescription: string;
    copyright: string;
    showPaymentIcons: boolean;
    showAgeWarning: boolean;
  };

  // 15. LIVE VISUAL TWEAKER
  visualTweaks?: VisualTweaksConfig;
}

export const DEFAULT_LAYOUT_CONFIG: SiteLayoutConfig = {
  // 1. Store Identity
  store: {
    name: 'Dhakaiya Smoke',
    tagline: 'Your Trusted Vape Destination in Bangladesh',
    logoUrl: '/logo-512.webp',
    contactPhone: '+880 1810-955688',
    whatsAppNumber: '8801810955688',
    supportEmail: 'order@dhakaiyasmoke.com',
    hubLocation: 'Dhaka, Bangladesh',
    deliveryNotice:
      'Fast Same-Day Delivery across Dhaka & Express Courier to all 64 districts in Bangladesh',
    facebookUrl: 'https://www.facebook.com/dhakaiyasmoke.bd/',
    instagramUrl: 'https://www.instagram.com/dhakaiya_smoke/'
  },

  // 2. Payment Settings (bKash / Bank / COD)
  payments: {
    bkashEnabled: true,
    bkashNumber: '01810955688',
    bkashAccountType: 'Personal',
    bkashInstructions:
      'Open your bKash app, select "Send Money", send the exact order total, and enter your Sender Number and Transaction ID (TrxID) below.',
    bankEnabled: true,
    bankName: 'City Bank PLC',
    bankAccountName: 'Dhakaiya Smoke Enterprise',
    bankAccountNumber: '1203456789001',
    bankBranch: 'Dhanmondi Branch, Dhaka',
    bankRoutingNumber: '225261189',
    bankInstructions:
      'Transfer the total amount via NPSB / BEFTN / EFT or Mobile Banking App, then enter your Account Holder Name and Transaction Reference below.',
    codEnabled: true,
    codInstructions:
      'Pay in cash to the delivery rider when your package arrives. Our team will confirm via phone before dispatch.'
  },

  // 3. Delivery Fees & Thresholds
  delivery: {
    insideDhakaFee: 80,
    subDhakaFee: 100,
    outsideDhakaFee: 130,
    freeDeliveryThreshold: 3500,
    outsideDhakaDiscountedFee: 50,
    estimatedDhakaText: 'Today / Tomorrow (24h)',
    estimatedOutsideText: '2-3 Business Days'
  },

  // 4. Top Announcement Bar
  announcementBar: {
    enabled: true,
    badgeText: 'FLASH PROMO',
    message: 'FREE SAME-DAY DELIVERY IN DHAKA ON ORDERS OVER ৳3500 • USE CODE',
    promoCodeHighlight: 'DHAKA100',
    linkUrl: '#'
  },

  // 5. Intro Splash Logo Animation
  splashAnimation: {
    enabled: false,
    durationSeconds: 1,
    subtitle: 'Fast Nationwide Delivery • 100% Authentic Imports'
  },

  // 6. Hero Banner Section
  hero: {
    enabled: true,
    badge: 'Premier Online Vape Store • Same-Day Dispatch',
    headlinePart1: 'AUTHENTIC VAPES,',
    headlineHighlight: 'PREMIUM FLAVORS,',
    headlinePart2: 'INSTANT DHAKA DELIVERY.',
    description:
      'Welcome to Dhakaiya Smoke. Your trusted online vape shop delivering authentic devices, e-juices, and accessories straight to your doorstep. From sleek starter kits to high performance mods and signature flavors, we elevate your vaping experience.',
    primaryButtonText: 'Explore Nic Salts',
    secondaryButtonText: 'Check Pod Compatibility',
    showStats: true,
    stats: [
      { label: '100% Authentic Brands', value: '40+' },
      { label: 'Imported Flavors', value: '250+' },
      { label: 'Happy Customers', value: '15,000+' },
      { label: 'Avg Dhaka Dispatch', value: '3-4 Hrs' }
    ],
    quickHighlights: [
      { value: '2-4 Hours', label: 'Dhaka Express' },
      { value: '100% Real', label: 'Scratch QR Code' },
      { value: 'bKash / Bank / COD', label: 'Easy Payment' }
    ],
    bentoCards: [
      {
        id: 'bento-1',
        badge: 'HOT DROP',
        title: 'Tokyo & VGOD Salts',
        description: '25mg, 35mg, 50mg in Watermelon, Mint & Mango.',
        ctaText: 'Browse Salts',
        targetCategory: 'nicsalts',
        accent: 'amber'
      },
      {
        id: 'bento-2',
        badge: '15K PUFFS',
        title: 'Geek Bar & ElfBar',
        description: 'Smart screen, Dual mesh, Type-C rechargeable.',
        ctaText: 'Explore Disposables',
        targetCategory: 'disposable',
        accent: 'emerald'
      },
      {
        id: 'bento-3',
        badge: '',
        title: 'Caliburn G3 & XROS 4',
        description: 'Latest 2026 pod kits with ultra-leakproof pods.',
        ctaText: 'View Devices',
        targetCategory: 'device',
        accent: 'blue'
      },
      {
        id: 'bento-4',
        badge: '',
        title: 'Coils, Pods & Cotton',
        description: '0.4Ω, 0.6Ω, 0.8Ω & Organic Bacon Prime.',
        ctaText: 'Find Replacement',
        targetCategory: 'coils-cartridge',
        accent: 'purple'
      }
    ]
  },

  // 7. Navigation Bar & Category Bar
  navigation: {
    showCategoryNav: true,
    showBrandSubBar: true,
    showCategoryItemCounts: true
  },

  // 8. Category & Navigation Labels
  categoryLabels: {
    all: { label: 'All Products', sub: 'Everything' },
    nicsalts: { label: 'Nicsalts', sub: '20-50mg Salt', badge: 'Hot' },
    freebase: { label: 'Freebase', sub: '60/100ml 70/30' },
    device: { label: 'Devices', sub: 'Pods & Mods' },
    disposable: { label: 'Disposables', sub: '5k-45k Puffs', badge: '5k-45k' },
    'coils-cartridge': { label: 'Coils & Cartridges', sub: '0.4Ω - 1.2Ω Pods' },
    cotton: { label: 'Wicking Cotton', sub: 'Bacon & Organic' },
    order: { label: 'Quick Order', sub: 'bKash / Bank / COD' },
    feedback: { label: 'Customer Feedback', sub: 'Verified Reviews' }
  },

  productCatalog: {
    sectionTitleAll: 'All Authentic Vape Products',
    sectionSubtitle:
      'Showing genuine factory-sealed stock • Available for same-day delivery across Dhaka & Bangladesh',
    gridColumnsDesktop: 4,
    showStrengthFilter: true,
    showFlavorFilter: true,
    showInStockFilter: true,
    showSorting: true
  },

  trustBadges: {
    enabled: true,
    items: [
      {
        id: 'tb-1',
        icon: 'shield-check',
        title: '100% Genuine Guaranteed',
        description: 'Authentic scratch QR codes verified directly on official brand portals.'
      },
      {
        id: 'tb-2',
        icon: 'truck',
        title: 'Same-Day Dhaka Delivery',
        description: 'Orders placed before 4:00 PM dispatched with express Pathao / Steadfast riders.'
      },
      {
        id: 'tb-3',
        icon: 'package',
        title: 'Discreet Bubble Packaging',
        description: '100% confidential and safe shock-proof bubble wrap packaging.'
      },
      {
        id: 'tb-4',
        icon: 'headphones',
        title: 'Instant WhatsApp Support',
        description: 'Live flavor recommendations and order assistance from 10 AM to 11 PM.'
      }
    ]
  },

  compatibilityChecker: {
    enabled: true,
    title: 'Smart Pod & Coil Compatibility Finder',
    subtitle:
      'Select your vape device model to find 100% compatible replacement pods, coils, and recommended e-juices.',
    devices: [
      {
        id: 'dev-1',
        brand: 'Uwell',
        deviceName: 'Caliburn G3 / G3 Lite',
        compatiblePodsCoils: ['Caliburn G3 0.6Ω Pod', 'Caliburn G3 0.9Ω Pod', 'Caliburn G3 1.2Ω Pod'],
        recommendedJuice: '25mg – 50mg Nic Salt (50/50 VG/PG)',
        wattageRange: '10W – 25W'
      },
      {
        id: 'dev-2',
        brand: 'Vaporesso',
        deviceName: 'XROS 4 / XROS 3 / XROS Pro',
        compatiblePodsCoils: [
          'XROS Corex 2.0 0.4Ω Pod',
          'XROS 0.6Ω Mesh Pod',
          'XROS 0.8Ω Mesh Pod',
          'XROS 1.0Ω Pod'
        ],
        recommendedJuice: '20mg – 50mg Nic Salt (0.4Ω also supports 70/30 Freebase)',
        wattageRange: '11W – 30W'
      },
      {
        id: 'dev-3',
        brand: 'OXVA',
        deviceName: 'XLIM Pro / XLIM Pro 2 / SQ Pro',
        compatiblePodsCoils: [
          'XLIM V3 Top-Fill 0.4Ω Pod',
          'XLIM V3 0.6Ω Pod',
          'XLIM V3 0.8Ω Pod',
          'XLIM V3 1.2Ω Pod'
        ],
        recommendedJuice: '25mg – 50mg Nic Salt',
        wattageRange: '5W – 30W'
      },
      {
        id: 'dev-4',
        brand: 'Voopoo',
        deviceName: 'Argus G2 / Argus P2',
        compatiblePodsCoils: [
          'Argus Top-Fill 0.4Ω Cartridge',
          'Argus Top-Fill 0.7Ω Cartridge',
          'Argus 1.2Ω Pod'
        ],
        recommendedJuice: '25mg – 50mg Nic Salt / 3mg Freebase (0.4Ω)',
        wattageRange: '5W – 30W'
      }
    ]
  },

  testimonials: {
    enabled: true,
    title: 'Vaper Reviews & Testimonials',
    subtitle:
      'Authentic reviews from fellow vapers in Dhaka, Chittagong, Sylhet, and across Bangladesh.',
    allowCustomerSubmissions: true
  },

  floatingWhatsApp: {
    enabled: true,
    assistantName: 'Dhakaiya Smoke Assistant',
    greetingTitle: 'Need help choosing a device or flavor?',
    greetingBody:
      'Assalamu Alaikum! 👋 Welcome to Dhakaiya Smoke. How can we help you with your vape order today?',
    defaultMessage: 'Hi Dhakaiya Smoke! I would like to place an order or check product stock.'
  },

  footer: {
    enabled: true,
    aboutDescription:
      'Welcome to Dhakaiya Smoke. Your trusted online vape shop delivering authentic devices, e-juices, and accessories straight to your doorstep. From sleek starter kits to high performance mods and signature flavors, we elevate your vaping experience.',
    copyright: '© 2026 Dhakaiya Smoke. All Rights Reserved.',
    showPaymentIcons: true,
    showAgeWarning: true
  },

  visualTweaks: DEFAULT_VISUAL_TWEAKS
};