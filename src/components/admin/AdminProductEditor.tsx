import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  X,
  Upload,
  Image as ImageIcon,
  Plus,
  Save,
  Star,
  Sparkles,
  Package,
  Link2,
  Check,
  AlertTriangle,
  Layers,
  Tag,
  HardDrive,
  RotateCcw,
  Wand2,
  FileClock,
  Trash2,
  Search,
  CopyPlus,
  ListPlus,
  Loader2
} from 'lucide-react';
import { Product, NicotineStrength, FlavorProfile } from '../../types';
import { compressImageFileToDataUrl, isValidImageSource } from '../../utils/imageUpload';
import { getLocalStorageUsage, handleImageFallback } from '../../utils/storage';

export interface AdminProductEditorProps {
  isOpen: boolean;
  product: Product | null;
  onClose: () => void;
  onSave: (product: Product, isNew: boolean) => void;
}

interface ProductEditorDraft {
  savedAt: string;
  name: string;
  brand: string;
  category: Product['category'];
  sku: string;
  price: number;
  originalPrice: string;
  costPrice: number;
  stockCount: number;
  minStockAlert: number;
  inStock: boolean;
  isBestSeller: boolean;
  isNewArrival: boolean;
  rating: number;
  reviewCount: number;
  mainImage: string;
  imageUrlInput: string;
  galleryImages: string[];
  description: string;
  features: string[];
  strengthOptions: NicotineStrength[];
  bottleSize: string;
  vgPgRatio: string;
  flavorProfile: FlavorProfile;
  flavorNotesText: string;
  deviceType: NonNullable<Product['deviceType']>;
  batteryCapacity: string;
  maxWattage: string;
  screenDisplay: string;
  chargingPort: string;
  colorOptionsText: string;
  colorImagesMap: Record<string, string>;
  colorStockMap: Record<string, number>;
  compatibleSeriesText: string;
  puffCount: string;
  eLiquidCapacity: string;
  coilType: string;
  nicotinePercentage: string;
  resistanceText: string;
  packSize: string;
  compatibleDevicesText: string;
  cottonType: string;
  wickingSpeed: string;
  heatResistance: string;
}

interface QuickModelPreset {
  name: string;
  brand: string;
  puffs?: string;
  cottonType?: string;
  packSize?: string;
}

interface BulkProductRow {
  rowId: string;
  variantName: string;
  image: string;
  priceOverride: string;
  costOverride: string;
  stockOverride: string;
  flavorProfileOverride: '' | FlavorProfile;
  flavorNotesOverride: string;
  skuOverride: string;
}

const createEmptyBulkRow = (overrides?: Partial<BulkProductRow>): BulkProductRow => ({
  rowId: `row-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
  variantName: '',
  image: '',
  priceOverride: '',
  costOverride: '',
  stockOverride: '',
  flavorProfileOverride: '',
  flavorNotesOverride: '',
  skuOverride: '',
  ...overrides
});

const cleanFilenameToProductName = (filename: string): string =>
  filename
    .replace(/\.[^/.]+$/, '')
    .replace(/[_-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const ALL_STRENGTHS: NicotineStrength[] = [
  '0mg', '3mg', '6mg', '12mg', '18mg', '20mg', '25mg', '30mg', '35mg', '50mg'
];

const FLAVOR_PROFILES: FlavorProfile[] = [
  'Fruity (Non-Ice)',
  'Fruity Ice',
  'Mint & Menthol',
  'Tobacco (Non-Ice)',
  'Menthol Tobacco',
  'Dessert & Bakery',
  'Creamy & Milky',
  'Candy & Confectionery (Ice & Non-Ice)',
  'Beverages (Ice & Non-Ice)',
  'Nutty & Spiced'
];

const LEGACY_FLAVOR_MAP: Record<string, FlavorProfile> = {
  'Icy Fruit': 'Fruity Ice',
  'Fruit (Non-Ice)': 'Fruity (Non-Ice)',
  Tropical: 'Fruity (Non-Ice)',
  'Berry Blend': 'Fruity (Non-Ice)',
  'Classic Tobacco': 'Tobacco (Non-Ice)',
  'Cream & Custard': 'Creamy & Milky',
  'Beverage & Energy': 'Beverages (Ice & Non-Ice)',
  'Candy & Sweet': 'Candy & Confectionery (Ice & Non-Ice)'
};

const normalizeFlavorProfile = (fp?: FlavorProfile): FlavorProfile => {
  if (!fp) return 'Fruity Ice';
  return LEGACY_FLAVOR_MAP[fp] || fp;
};

const QUICK_FLAVOR_NOTES = [
  'Mango',
  'Watermelon',
  'Grape',
  'Strawberry',
  'Blue Razz',
  'Green Apple',
  'Red Apple',
  'Peach',
  'Lychee',
  'Pineapple',
  'Guava',
  'Banana',
  'Kiwi',
  'Mixed Berries',
  'Lemonade',
  'Cola',
  'Cool Menthol',
  'Spearmint',
  'Sweet Tobacco',
  'Classic Tobacco',
  'Vanilla Custard',
  'Caramel',
  'Butterscotch',
  'Coffee',
  'Chocolate',
  'Cheesecake',
  'Bubblegum',
  'Ice Cream'
];

// ==================== BRANDS AVAILABLE IN BANGLADESH BY CATEGORY ====================
const QUICK_BRANDS_BY_CATEGORY: Record<Product['category'], string[]> = {
  nicsalts: [
    'Tokyo',
    'VGOD',
    'BLVK',
    "King's Crest",
    'Skwezed',
    'Juice Head',
    'Pod Juice',
    'Bar Juice',
    'Monster Vape Labs',
    'Jam Monster',
    'Fruit Monster',
    'Custard Monster',
    'Tobacco Monster',
    'The Milk',
    'Dr. Vapes',
    'Dinner Lady',
    'Nasty Juice',
    'Ripe Vapes',
    'Cloud Nurdz',
    '7 Daze',
    'Reds Apple',
    'Glas BSX',
    'Naked 100',
    'Ruthless',
    'Mad Hatter',
    'Halo',
    "Nitro's Cold Brew",
    'Barista Brew',
    'Pachamama',
    'Yeti',
    'Gold Leaf',
    'Just Juice',
    'Element',
    'Twist E-Liquids',
    'Coastal Clouds',
    'Sadboy',
    'The One',
    'Vapetasia',
    'Loaded',
    'Keep It 100',
    'Bad Drip',
    'Candy King',
    'Five Pawns',
    'Phillip Rocke',
    'Cream Team',
    'Anarchist',
    'One Up',
    'Drip Daddy',
    'Harvest Heaven',
    'Raw Blend',
    'Holy Cow',
    'Elixir',
    'Core',
    'Pod Salt',
    'Black Line',
    'Perfect Vape',
    'Juicy Spa',
    'Kyotto',
    'Will Well',
    'IVG',
    'Riot Squad',
    'Doozy Vape',
    'Vampire Vape',
    'Humble Juice Co.',
    'Air Factory',
    'Black Note',
    'Four Seasons',
    'ElfLiq',
    'MaryLiq'
  ],
  freebase: [
    "King's Crest",
    'VGOD',
    'Skwezed',
    'Juice Head',
    'Monster Vape Labs',
    'Jam Monster',
    'Fruit Monster',
    'Custard Monster',
    'Tobacco Monster',
    'The Milk',
    'Tokyo',
    'BLVK',
    'Pod Juice',
    'Dr. Vapes',
    'Bar Juice',
    'Dinner Lady',
    'Nasty Juice',
    'Ripe Vapes',
    'Cloud Nurdz',
    '7 Daze',
    'Reds Apple',
    'Glas BSX',
    'Naked 100',
    'Ruthless',
    'Mad Hatter',
    'Halo',
    "Nitro's Cold Brew",
    'Barista Brew',
    'Pachamama',
    'Yeti',
    'Gold Leaf',
    'Just Juice',
    'Element',
    'Twist E-Liquids',
    'Coastal Clouds',
    'Sadboy',
    'The One',
    'Vapetasia',
    'Loaded',
    'Keep It 100',
    'Bad Drip',
    'Candy King',
    'Five Pawns',
    'Phillip Rocke',
    'Cream Team',
    'Anarchist',
    'One Up',
    'Drip Daddy',
    'Harvest Heaven',
    'Raw Blend',
    'Holy Cow',
    'Elixir',
    'Core',
    'Perfect Vape',
    'Juicy Spa',
    'Kyotto',
    'Will Well',
    'IVG',
    'Riot Squad',
    'Doozy Vape',
    'Vampire Vape',
    'Humble Juice Co.',
    'Air Factory',
    'Black Note',
    'Four Seasons'
  ],
  device: [
    'Uwell',
    'Vaporesso',
    'OXVA',
    'Voopoo',
    'Geekvape',
    'Lost Vape',
    'Smok',
    'Rincoe',
    'Kumiho',
    'Vandy Vape',
    'Aspire',
    'Nevoks',
    'Freemax',
    'Innokin',
    'Wotofo',
    'Hellvape',
    'BP Mods',
    'Smoant',
    'Dovpo',
    'Dotmod',
    'Vaperz Cloud',
    'ThunderHead Creations',
    'Augvape',
    'Suorin',
    'ATVS'
  ],
  disposable: [
    'Elf Bar',
    'Lost Mary',
    'Geek Bar',
    'Voltbar',
    'D-Breath',
    'Bang',
    'Bang Box',
    'Bang King',
    'Bang Blaze',
    'Tugboat',
    'Ignite',
    'WAKA',
    'Nasty Bar',
    'Vozol',
    'OXBAR',
    'Flyto',
    'Cyber Case',
    'Ozibar',
    'Aroma King',
    'RandM',
    'KadoBar',
    'IEET',
    'Kiligbar',
    'FIFI',
    'That That',
    'V-Play',
    'SNP',
    'Vanther',
    'IPLAY',
    'HQD',
    'Yuoto',
    'Vapengin',
    'Maskking',
    'Flum',
    'Raz',
    'Al Fakher',
    'Snoopy Smoke',
    'Pillow Talk',
    'Rifbar',
    'Priv Bar',
    'Orion Bar'
  ],
  'coils-cartridge': [
    'Uwell',
    'Vaporesso',
    'OXVA',
    'Voopoo',
    'Geekvape',
    'Lost Vape',
    'Smok',
    'Rincoe',
    'Kumiho',
    'Vandy Vape',
    'Aspire',
    'Nevoks',
    'Freemax',
    'Innokin',
    'Wotofo',
    'Hellvape',
    'Voltbar',
    'D-Breath',
    'IEET',
    'Flyto',
    'Cyber Case'
  ],
  cotton: [
    "Wick 'N' Vape",
    'Muji',
    'Geekvape',
    'BP Mods',
    'Vapefly',
    'Wotofo',
    'Kendo',
    'Cloud 9',
    'Hellvape',
    'Vandy Vape',
    'Flash Wicks',
    'Demon Killer',
    'Coil Master',
    'Fumytech',
    'Advken'
  ]
};

// ==================== MODELS AVAILABLE IN BANGLADESH BY CATEGORY ====================
const QUICK_MODELS_BY_CATEGORY: Partial<Record<Product['category'], QuickModelPreset[]>> = {
  device: [
    { name: 'Caliburn G5 Vision', brand: 'Uwell' },
    { name: 'Caliburn G5', brand: 'Uwell' },
    { name: 'Caliburn G5 Lite', brand: 'Uwell' },
    { name: 'Caliburn G5 Lite SE', brand: 'Uwell' },
    { name: 'Caliburn G5 KOKO', brand: 'Uwell' },
    { name: 'Caliburn G5 Lite KOKO', brand: 'Uwell' },
    { name: 'Caliburn G4 Pro', brand: 'Uwell' },
    { name: 'Caliburn G4 Pro KOKO', brand: 'Uwell' },
    { name: 'Caliburn G4', brand: 'Uwell' },
    { name: 'Caliburn G4 Mini', brand: 'Uwell' },
    { name: 'Caliburn G3 Pro', brand: 'Uwell' },
    { name: 'Caliburn G3 Pro KOKO', brand: 'Uwell' },
    { name: 'Caliburn G3', brand: 'Uwell' },
    { name: 'Caliburn G3 Lite', brand: 'Uwell' },
    { name: 'Caliburn G3 Lite KOKO', brand: 'Uwell' },
    { name: 'Caliburn G3 Eco', brand: 'Uwell' },
    { name: 'Caliburn Air 25W', brand: 'Uwell' },
    { name: 'Caliburn A3 / A3S', brand: 'Uwell' },
    { name: 'Caliburn AZ3 Grace', brand: 'Uwell' },
    { name: 'Caliburn Explorer', brand: 'Uwell' },
    { name: 'Caliburn GZ2 Cyber', brand: 'Uwell' },
    { name: 'Caliburn Tenet KOKO', brand: 'Uwell' },
    { name: 'Havok R Pod Kit', brand: 'Uwell' },
    { name: 'XROS 6', brand: 'Vaporesso' },
    { name: 'XROS 6 Mini', brand: 'Vaporesso' },
    { name: 'XROS 5', brand: 'Vaporesso' },
    { name: 'XROS 5 Mini', brand: 'Vaporesso' },
    { name: 'XROS 5 Nano', brand: 'Vaporesso' },
    { name: 'XROS Pro 2', brand: 'Vaporesso' },
    { name: 'XROS Pro', brand: 'Vaporesso' },
    { name: 'XROS 4', brand: 'Vaporesso' },
    { name: 'XROS 4 Mini', brand: 'Vaporesso' },
    { name: 'XROS 4 Nano', brand: 'Vaporesso' },
    { name: 'XROS 3', brand: 'Vaporesso' },
    { name: 'XROS 3 Mini', brand: 'Vaporesso' },
    { name: 'XROS Cube', brand: 'Vaporesso' },
    { name: 'ECO Nano Pro', brand: 'Vaporesso' },
    { name: 'ECO Nano 2', brand: 'Vaporesso' },
    { name: 'Luxe XR Max', brand: 'Vaporesso' },
    { name: 'Luxe X2', brand: 'Vaporesso' },
    { name: 'Armour G', brand: 'Vaporesso' },
    { name: 'Gen Max Kit', brand: 'Vaporesso' },
    { name: 'Xlim Pro 2', brand: 'OXVA' },
    { name: 'Xlim Pro', brand: 'OXVA' },
    { name: 'Xlim Go', brand: 'OXVA' },
    { name: 'Xlim SQ Pro', brand: 'OXVA' },
    { name: 'Xlim SE 2', brand: 'OXVA' },
    { name: 'Xlim Classic Edition', brand: 'OXVA' },
    { name: 'NeXLIM Pod Kit', brand: 'OXVA' },
    { name: 'VPrime Pod Kit', brand: 'OXVA' },
    { name: 'Oneo Pod Kit', brand: 'OXVA' },
    { name: 'Argus G3', brand: 'Voopoo' },
    { name: 'Argus G2', brand: 'Voopoo' },
    { name: 'Argus G2 Mini', brand: 'Voopoo' },
    { name: 'Argus P2', brand: 'Voopoo' },
    { name: 'Argus A', brand: 'Voopoo' },
    { name: 'Argus Z', brand: 'Voopoo' },
    { name: 'Argus Pro 2', brand: 'Voopoo' },
    { name: 'Drag S2', brand: 'Voopoo' },
    { name: 'Drag X2', brand: 'Voopoo' },
    { name: 'Drag 5 Kit', brand: 'Voopoo' },
    { name: 'Vinci Spark', brand: 'Voopoo' },
    { name: 'Doric Q', brand: 'Voopoo' },
    { name: 'Wenax Q Pro', brand: 'Geekvape' },
    { name: 'Wenax Q', brand: 'Geekvape' },
    { name: 'Wenax Q Mini', brand: 'Geekvape' },
    { name: 'Sonder Q2', brand: 'Geekvape' },
    { name: 'Sonder Q', brand: 'Geekvape' },
    { name: 'Digi Q', brand: 'Geekvape' },
    { name: 'Aegis Hero Q', brand: 'Geekvape' },
    { name: 'Aegis Boost 3', brand: 'Geekvape' },
    { name: 'Aegis Solo 3', brand: 'Geekvape' },
    { name: 'Aegis Legend 3', brand: 'Geekvape' },
    { name: 'Ursa Nano 3', brand: 'Lost Vape' },
    { name: 'Ursa Nano Pro 2', brand: 'Lost Vape' },
    { name: 'Ursa Baby 3', brand: 'Lost Vape' },
    { name: 'Ursa Pocket', brand: 'Lost Vape' },
    { name: 'Thelema Elite 40', brand: 'Lost Vape' },
    { name: 'Thelema Nexus', brand: 'Lost Vape' },
    { name: 'Centaurus B60 AIO', brand: 'Lost Vape' },
    { name: 'Centaurus M200', brand: 'Lost Vape' },
    { name: 'Novo Pro', brand: 'Smok' },
    { name: 'Novo Master', brand: 'Smok' },
    { name: 'Novo 5', brand: 'Smok' },
    { name: 'Novo 2X', brand: 'Smok' },
    { name: 'Nord 5', brand: 'Smok' },
    { name: 'RPM 5', brand: 'Smok' },
    { name: 'Jellybox Z', brand: 'Rincoe' },
    { name: 'Jellybox Nano 4', brand: 'Rincoe' },
    { name: 'Jellybox V3', brand: 'Rincoe' },
    { name: 'Thoth G Lite', brand: 'Kumiho' },
    { name: 'Thoth T Pod Kit', brand: 'Kumiho' },
    { name: 'Thoth S Pod Kit', brand: 'Kumiho' },
    { name: 'Nova AIO Kit', brand: 'Vandy Vape' },
    { name: 'Flexus Q', brand: 'Aspire' },
    { name: 'Gotek X / Pro', brand: 'Aspire' },
    { name: 'Feelin A1', brand: 'Nevoks' }
  ],
  disposable: [
    { name: 'Elf Bar Ice King Pro 45000', brand: 'Elf Bar', puffs: '45000' },
    { name: 'Elf Bar Ice King 30000', brand: 'Elf Bar', puffs: '30000' },
    { name: 'Elf Bar Raya D3 25000', brand: 'Elf Bar', puffs: '25000' },
    { name: 'Elf Bar GH23000', brand: 'Elf Bar', puffs: '23000' },
    { name: 'Elf Bar Planet 25000', brand: 'Elf Bar', puffs: '25000' },
    { name: 'Elf Bar Raya D1 13000', brand: 'Elf Bar', puffs: '13000' },
    { name: 'Elf Bar BC10000', brand: 'Elf Bar', puffs: '10000' },
    { name: 'Elf Bar BC5000', brand: 'Elf Bar', puffs: '5000' },
    { name: 'Voltbar Turbo 25000 Full Kit', brand: 'Voltbar', puffs: '25000' },
    { name: 'Voltbar Switch 12000', brand: 'Voltbar', puffs: '12000' },
    { name: 'Voltbar 6000', brand: 'Voltbar', puffs: '6000' },
    { name: 'D-Breath Prefilled Pod Kit 32000', brand: 'D-Breath', puffs: '32000' },
    { name: 'D-Breath Switch Pro 30000', brand: 'D-Breath', puffs: '30000' },
    { name: 'D-Breath X Pro 15000', brand: 'D-Breath', puffs: '15000' },
    { name: 'D-Breath 13000 Full Kit', brand: 'D-Breath', puffs: '13000' },
    { name: 'D-Breath 10000 Full Kit', brand: 'D-Breath', puffs: '10000' },
    { name: 'Geek Bar Pulse X 25000', brand: 'Geek Bar', puffs: '25000' },
    { name: 'Geek Bar Skyview 25000', brand: 'Geek Bar', puffs: '25000' },
    { name: 'Geek Bar Pulse 15000', brand: 'Geek Bar', puffs: '15000' },
    { name: 'Lost Mary MO20000 Pro', brand: 'Lost Mary', puffs: '20000' },
    { name: 'Lost Mary MT15000 Turbo', brand: 'Lost Mary', puffs: '15000' },
    { name: 'Lost Mary OS5000', brand: 'Lost Mary', puffs: '5000' },
    { name: 'Bang Blaze 40000 Dual Flavor', brand: 'Bang Blaze', puffs: '40000' },
    { name: 'Bang King Switch Duo 35000', brand: 'Bang King', puffs: '35000' },
    { name: 'Bang King 25000', brand: 'Bang King', puffs: '25000' },
    { name: 'Bang King 12000', brand: 'Bang King', puffs: '12000' },
    { name: 'Bang Box 20000', brand: 'Bang Box', puffs: '20000' },
    { name: 'Bang Box 12000', brand: 'Bang Box', puffs: '12000' },
    { name: 'Bang Box BC5000', brand: 'Bang Box', puffs: '5000' },
    { name: 'Ignite V250 25000', brand: 'Ignite', puffs: '25000' },
    { name: 'Ignite V150 15000', brand: 'Ignite', puffs: '15000' },
    { name: 'Ignite V80 8000', brand: 'Ignite', puffs: '8000' },
    { name: 'Tugboat T12000', brand: 'Tugboat', puffs: '12000' },
    { name: 'Tugboat Super 12000', brand: 'Tugboat', puffs: '12000' },
    { name: 'Tugboat Ultra 6000', brand: 'Tugboat', puffs: '6000' },
    { name: 'Cyber Case 30000 Full Kit', brand: 'Cyber Case', puffs: '30000' },
    { name: 'Flyto Switch Pro 10000', brand: 'Flyto', puffs: '10000' },
    { name: 'Ozibar 18000', brand: 'Ozibar', puffs: '18000' },
    { name: 'Vozol Gear Power 20000', brand: 'Vozol', puffs: '20000' },
    { name: 'Vozol Star 20000', brand: 'Vozol', puffs: '20000' },
    { name: 'Vozol Vista 20000', brand: 'Vozol', puffs: '20000' },
    { name: 'WAKA soPro PA10000', brand: 'WAKA', puffs: '10000' },
    { name: 'Nasty Bar 20000', brand: 'Nasty Bar', puffs: '20000' },
    { name: 'Nasty Bar 10000', brand: 'Nasty Bar', puffs: '10000' },
    { name: 'OXBAR Magic Maze 2.0 30000', brand: 'OXBAR', puffs: '30000' },
    { name: 'OXBAR Astro Maze 50000', brand: 'OXBAR', puffs: '50000' },
    { name: 'RandM Tornado 15000', brand: 'RandM', puffs: '15000' },
    { name: 'RandM Tornado 9000', brand: 'RandM', puffs: '9000' },
    { name: 'KadoBar KB10000', brand: 'KadoBar', puffs: '10000' },
    { name: 'Aroma King 7000', brand: 'Aroma King', puffs: '7000' },
    { name: 'Kiligbar 6000', brand: 'Kiligbar', puffs: '6000' },
    { name: 'V-Play X1 20000', brand: 'V-Play', puffs: '20000' },
    { name: 'SNP Level Up II 40000', brand: 'SNP', puffs: '40000' },
    { name: 'Vanther 30000', brand: 'Vanther', puffs: '30000' },
    { name: 'Al Fakher Crown Bar 15000', brand: 'Al Fakher', puffs: '15000' },
    { name: 'Orion Bar 7500', brand: 'Orion Bar', puffs: '7500' }
  ],
  'coils-cartridge': [
    { name: 'Caliburn GPP Alpha Cartridge', brand: 'Uwell', packSize: 'Pack of 3 Pods' },
    { name: 'Caliburn G3 / GPP Cartridge', brand: 'Uwell', packSize: 'Pack of 4 Pods' },
    { name: 'Caliburn G / G2 Replacement Coil', brand: 'Uwell', packSize: 'Pack of 4 Coils' },
    { name: 'Caliburn A3 / AK3 Pod Cartridge', brand: 'Uwell', packSize: 'Pack of 4 Pods' },
    { name: 'Caliburn A2 / A2S Pod Cartridge', brand: 'Uwell', packSize: 'Pack of 4 Pods' },
    { name: 'XROS Series Pod Cartridge (COREX 3.0)', brand: 'Vaporesso', packSize: 'Pack of 4 Pods' },
    { name: 'XROS Series Pod Cartridge (COREX 2.0)', brand: 'Vaporesso', packSize: 'Pack of 4 Pods' },
    { name: 'Vaporesso GTX Replacement Coil', brand: 'Vaporesso', packSize: 'Pack of 5 Coils' },
    { name: 'Vaporesso ECO Nano Pod Cartridge', brand: 'Vaporesso', packSize: 'Pack of 2 Pods' },
    { name: 'Vaporesso Luxe X Pod Cartridge', brand: 'Vaporesso', packSize: 'Pack of 2 Pods' },
    { name: 'OXVA Xlim V3 Top-Fill Pod', brand: 'OXVA', packSize: 'Pack of 3 Pods' },
    { name: 'OXVA Xlim EZ Cartridge', brand: 'OXVA', packSize: 'Pack of 3 Pods' },
    { name: 'OXVA NeXLIM Pod Cartridge', brand: 'OXVA', packSize: 'Pack of 3 Pods' },
    { name: 'Voopoo Argus Top-Fill Pod V2', brand: 'Voopoo', packSize: 'Pack of 3 Pods' },
    { name: 'Voopoo PnP-X Replacement Coil', brand: 'Voopoo', packSize: 'Pack of 5 Coils' },
    { name: 'Voopoo PnP Replacement Coil', brand: 'Voopoo', packSize: 'Pack of 5 Coils' },
    { name: 'Voopoo ITO Pod / Coil', brand: 'Voopoo', packSize: 'Pack of 5 Coils' },
    { name: 'Geekvape Q Pod Cartridge', brand: 'Geekvape', packSize: 'Pack of 3 Pods' },
    { name: 'Geekvape U Pod Cartridge', brand: 'Geekvape', packSize: 'Pack of 3 Pods' },
    { name: 'Geekvape B-Series Coil', brand: 'Geekvape', packSize: 'Pack of 5 Coils' },
    { name: 'Geekvape Z-Series Mesh Coil', brand: 'Geekvape', packSize: 'Pack of 5 Coils' },
    { name: 'Lost Vape Ursa V2 Pod Cartridge', brand: 'Lost Vape', packSize: 'Pack of 3 Pods' },
    { name: 'Lost Vape UB Ultra / UB Mini Coil', brand: 'Lost Vape', packSize: 'Pack of 5 Coils' },
    { name: 'Smok Novo / Novo 2X Pod', brand: 'Smok', packSize: 'Pack of 3 Pods' },
    { name: 'Smok RPM / RPM 2 / RPM 3 Coil', brand: 'Smok', packSize: 'Pack of 5 Coils' },
    { name: 'Smok LP1 / LP2 Replacement Coil', brand: 'Smok', packSize: 'Pack of 5 Coils' },
    { name: 'Rincoe Jellybox V1/V2/V3 Pod', brand: 'Rincoe', packSize: 'Pack of 3 Pods' },
    { name: 'Rincoe Jellybox F/Z Mesh Coil', brand: 'Rincoe', packSize: 'Pack of 5 Coils' },
    { name: 'Kumiho Thoth Pod Cartridge', brand: 'Kumiho', packSize: 'Pack of 3 Pods' },
    { name: 'Kumiho Model V Pod Cartridge', brand: 'Kumiho', packSize: 'Pack of 2 Pods' },
    { name: 'Vandy Vape VVC Replacement Coil', brand: 'Vandy Vape', packSize: 'Pack of 4 Coils' },
    { name: 'Voltbar Turbo Replacement Cartridge 25K', brand: 'Voltbar', packSize: 'Single Piece (1pc)' },
    { name: 'D-Breath 30K / 32K Replacement Cartridge', brand: 'D-Breath', packSize: 'Single Piece (1pc)' },
    { name: 'Cyber Case 30K Replacement Cartridge', brand: 'Cyber Case', packSize: 'Single Piece (1pc)' },
    { name: 'IEET 10K Replacement Cartridge', brand: 'IEET', packSize: 'Single Piece (1pc)' }
  ],
  cotton: [
    { name: 'Cotton Bacon Prime', brand: "Wick 'N' Vape", cottonType: '100% Organic Cotton (Dual Fiber)' },
    { name: 'Cotton Bacon V2', brand: "Wick 'N' Vape", cottonType: '100% US Organic Cotton' },
    { name: 'Cotton Bacon Bits', brand: "Wick 'N' Vape", cottonType: 'Travel-Pack Organic Cotton' },
    { name: 'Muji Japanese Organic Cotton Pads', brand: 'Muji', cottonType: 'Unbleached Japanese Organic Cotton' },
    { name: 'Geekvape Feather Cotton', brand: 'Geekvape', cottonType: 'Agleted / Shoelace Organic Cotton' },
    { name: 'BP Mods Pro Vape Cotton (2.5mm / 3.0mm)', brand: 'BP Mods', cottonType: 'Pre-Sized Organic Cotton Rope' },
    { name: 'Vapefly Firebolt Cotton', brand: 'Vapefly', cottonType: 'Agleted / Shoelace Organic Cotton' },
    { name: 'Wotofo Xfiber Agleted Cotton (3mm / 6mm)', brand: 'Wotofo', cottonType: 'Agleted Long-Fiber Cotton' },
    { name: 'Kendo Vape Cotton Gold Edition', brand: 'Kendo', cottonType: '100% Japanese Heat-Resistant Cotton' },
    { name: 'Cloud 9 Organic Vape Cotton', brand: 'Cloud 9', cottonType: 'Australian Organic Long-Fiber Cotton' },
    { name: 'Hellvape Shoelace Organic Cotton', brand: 'Hellvape', cottonType: 'Agleted / Shoelace Organic Cotton' },
    { name: 'Flash Wicks Organic Cotton', brand: 'Flash Wicks', cottonType: '100% Organic Cotton' },
    { name: 'Vandy Vape Organic Cotton', brand: 'Vandy Vape', cottonType: 'Agleted Organic Cotton' }
  ]
};

// ==================== COLORS AVAILABLE IN BANGLADESH DEVICES ====================
const QUICK_DEVICE_COLORS = [
  'Black',
  'Space Black',
  'Matte Black',
  'Midnight Black',
  'Carbon Black',
  'Obsidian Black',
  'Cyber Black',
  'Black Leather',
  'Gunmetal',
  'Basalt Grey',
  'Space Grey',
  'Shadow Grey',
  'Silver',
  'Titanium Silver',
  'Platinum Silver',
  'White',
  'Pearl White',
  'Snow White',
  'Gold',
  'Champagne Gold',
  'Rose Gold',
  'Carbon Gold',
  'Copper',
  'Bronze',
  'Brown Leather',
  'Wood Grain',
  'Red',
  'Chili Red',
  'Crimson Red',
  'Wine Red',
  'Blue',
  'Navy Blue',
  'Ocean Blue',
  'Ice Blue',
  'Sky Blue',
  'Aurora Blue',
  'Glacier Blue',
  'Green',
  'Forest Green',
  'Mint Green',
  'Jungle Green',
  'Emerald Green',
  'Olive Green',
  'Teal',
  'Cyan',
  'Purple',
  'Lilac Purple',
  'Violet',
  'Pink',
  'Pastel Pink',
  'Sakura Pink',
  'Coral',
  'Orange',
  'Orange Leather',
  'Yellow',
  'Rainbow',
  'Prism',
  'Carbon Fiber',
  'Transparent / Clear'
];

// ==================== CATEGORY SPEC PRESETS ====================
const ELIQUID_BOTTLE_SIZES_NICSALT = ['10ml', '15ml', '30ml', '60ml', '100ml', '120ml'];
const ELIQUID_BOTTLE_SIZES_FREEBASE = ['30ml', '60ml', '100ml', '120ml'];
const ELIQUID_VG_PG_RATIOS = ['50/50', '60/40', '70/30', '80/20'];

const QUICK_BATTERY_CAPACITIES = [
  '500mAh',
  '750mAh',
  '800mAh',
  '900mAh',
  '1000mAh',
  '1100mAh',
  '1200mAh',
  '1300mAh',
  '1350mAh',
  '1500mAh',
  '1600mAh',
  '2000mAh',
  '2500mAh',
  '3000mAh',
  'Single 18650',
  'Dual 18650',
  'Single 21700'
];

const QUICK_MAX_WATTAGES = [
  '15W',
  '17W',
  '20W',
  '25W',
  '30W',
  '35W',
  '40W',
  '45W',
  '60W',
  '80W',
  '100W',
  '200W'
];

const QUICK_CHARGING_PORTS = [
  'Type-C Fast Charge',
  'Type-C 5V/2A',
  'Type-C 5V/1A',
  'Type-C 5V/3A Super Charge'
];

const QUICK_SCREEN_DISPLAYS = [
  'None / LED Indicator',
  '0.42" OLED',
  '0.54" OLED',
  '0.69" OLED',
  '0.96" TFT Color',
  'HD Color Screen',
  'Curved Color Display',
  'Smart Touchscreen'
];

const QUICK_COMPATIBLE_POD_SERIES = [
  'Caliburn G3 / GPP Pod',
  'Caliburn GPP / ALPHA Pod',
  'Caliburn G / G2 Coil',
  'Caliburn A2 / A3 Pod',
  'Vaporesso XROS Series Pod (COREX 2.0/3.0)',
  'Vaporesso GTX Coil',
  'Vaporesso ECO Nano Pod',
  'Vaporesso Luxe X / XR Pod',
  'OXVA Xlim V2 / V3 / EZ Pod',
  'OXVA NeXLIM Pod',
  'Voopoo Argus Top-Fill Pod',
  'Voopoo PnP / PnP-X Coil',
  'Voopoo ITO Coil',
  'Geekvape Q Pod',
  'Geekvape U Pod',
  'Geekvape B-Series / Z-Series Coil',
  'Lost Vape Ursa V2 Pod',
  'Lost Vape UB Mini / Ultra Coil',
  'Smok Novo / Novo 2X Pod',
  'Smok RPM / LP1 / LP2 Coil',
  'Rincoe Jellybox V / F / Z Pod & Coil',
  'Kumiho Thoth Pod',
  'Vandy Vape VVC Coil'
];

const QUICK_PUFF_COUNTS = [
  '3000',
  '5000',
  '6000',
  '7000',
  '8000',
  '9000',
  '10000',
  '12000',
  '13000',
  '15000',
  '18000',
  '20000',
  '25000',
  '30000',
  '32000',
  '35000',
  '40000',
  '45000',
  '50000'
];

const QUICK_DISPOSABLE_CAPACITIES = [
  '10ml',
  '12ml',
  '14ml',
  '16ml',
  '18ml',
  '20ml',
  '22ml',
  '25ml',
  '28ml',
  '30ml'
];

const QUICK_DISPOSABLE_COIL_TYPES = [
  'Mesh Coil',
  'Dual Mesh Coil',
  'Triple Mesh Coil',
  'Quad Mesh Coil',
  'QUAQ Mesh Coil',
  'Nexcore Mesh Coil',
  'Ceramic Coil'
];

const QUICK_DISPOSABLE_NIC_PERCENT = [
  '0% (0mg)',
  '2% (20mg)',
  '3% (30mg)',
  '5% (50mg)'
];

const QUICK_RESISTANCES = [
  '0.15Ω',
  '0.2Ω',
  '0.3Ω',
  '0.4Ω',
  '0.6Ω',
  '0.7Ω',
  '0.8Ω',
  '0.9Ω',
  '1.0Ω',
  '1.2Ω'
];

const QUICK_PACK_SIZES = [
  'Single Piece (1pc)',
  'Pack of 2 Pods',
  'Pack of 3 Pods',
  'Pack of 4 Pods',
  'Pack of 3 Coils',
  'Pack of 4 Coils',
  'Pack of 5 Coils'
];

const QUICK_COMPATIBLE_DEVICES = [
  'Uwell Caliburn G5 / G5 Vision / G5 Lite / G5 KOKO',
  'Uwell Caliburn G4 / G4 Mini / G4 Pro',
  'Uwell Caliburn G3 / G3 Lite / G3 Pro / G3 KOKO',
  'Uwell Caliburn G / G2 / GK2 / Tenet',
  'Uwell Caliburn A2 / A2S / A3 / A3S / AK3',
  'Vaporesso XROS 6 / 5 / 4 / 3 / Pro / Pro 2 / Mini / Nano',
  'Vaporesso ECO Nano / ECO Nano 2 / Pro',
  'Vaporesso Luxe XR Max / Luxe X2',
  'OXVA Xlim Pro / Pro 2 / SQ Pro / Go / SE 2',
  'OXVA NeXLIM',
  'Voopoo Argus G3 / G2 / G2 Mini / P2 / A / Z',
  'Voopoo Drag S / Drag X / Drag S2 / Drag X2',
  'Geekvape Sonder Q / Q2 / Wenax Q / Q Pro / Digi Q',
  'Lost Vape Ursa Nano / Nano 3 / Pro 2 / Baby 3',
  'Smok Novo 2 / Novo 2X / Novo 5 / Novo Pro / Master',
  'Rincoe Jellybox Z / Nano / V1 / V2 / V3',
  'Kumiho Thoth G Lite / Thoth T / Thoth S'
];

const QUICK_COTTON_TYPES = [
  '100% Organic Cotton',
  'Unbleached Japanese Organic Cotton',
  'Agleted / Shoelace Organic Cotton',
  'Medical-Grade Organic Cotton',
  'Heat-Resistant Blended Cotton'
];

const QUICK_WICKING_SPEEDS = [
  'Ultra Fast',
  '33% Faster Absorption',
  'Instant Wicking',
  'High Saturation'
];

const QUICK_HEAT_RESISTANCES = [
  'High Temperature',
  'Dry-Hit Resistant',
  'Zero Break-In Taste',
  'Long-Lasting Flavor Purity'
];

const DEFAULT_PLACEHOLDER_IMAGE =
  'https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=800&q=80';

const getDraftStorageKey = (product: Product | null) =>
  product?.id ? `dhakaiya_product_draft_${product.id}` : 'dhakaiya_product_draft_new';

export const AdminProductEditor: React.FC<AdminProductEditorProps> = ({
  isOpen,
  product,
  onClose,
  onSave
}) => {
  const isNew = !product;
  const draftKey = getDraftStorageKey(product);
  const mainFileInputRef = useRef<HTMLInputElement>(null);
  const galleryFileInputRef = useRef<HTMLInputElement>(null);
  const bulkPhotosInputRef = useRef<HTMLInputElement>(null);
  const isHydratingRef = useRef<boolean>(true);

  const [editorMode, setEditorMode] = useState<'single' | 'bulk'>('single');
  const [bulkSeriesPrefix, setBulkSeriesPrefix] = useState('');
  const [bulkQuickPasteText, setBulkQuickPasteText] = useState('');
  const [bulkAutoGenerateDesc, setBulkAutoGenerateDesc] = useState<boolean>(true);
  const [bulkRows, setBulkRows] = useState<BulkProductRow[]>([
    createEmptyBulkRow(),
    createEmptyBulkRow()
  ]);

  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [brandSearch, setBrandSearch] = useState('');
  const [modelSearch, setModelSearch] = useState('');
  const [colorSearch, setColorSearch] = useState('');
  const [category, setCategory] = useState<Product['category']>('nicsalts');
  const [sku, setSku] = useState('');
  const [price, setPrice] = useState<number>(1500);
  const [originalPrice, setOriginalPrice] = useState<string>('');
  const [costPrice, setCostPrice] = useState<number>(1000);
  const [stockCount, setStockCount] = useState<number>(20);
  const [minStockAlert, setMinStockAlert] = useState<number>(8);
  const [inStock, setInStock] = useState<boolean>(true);
  const [isBestSeller, setIsBestSeller] = useState<boolean>(false);
  const [isNewArrival, setIsNewArrival] = useState<boolean>(true);
  const [rating, setRating] = useState<number>(4.9);
  const [reviewCount, setReviewCount] = useState<number>(12);

  const [mainImage, setMainImage] = useState<string>(DEFAULT_PLACEHOLDER_IMAGE);
  const [imageUrlInput, setImageUrlInput] = useState<string>('');
  const [galleryImages, setGalleryImages] = useState<string[]>([]);
  const [galleryUrlInput, setGalleryUrlInput] = useState<string>('');
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false);
  const [photoStatus, setPhotoStatus] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);
  const [storageInfo, setStorageInfo] = useState(() => getLocalStorageUsage());

  const [description, setDescription] = useState('');
  const [features, setFeatures] = useState<string[]>([
    '100% Genuine Imported',
    'Factory Sealed with Scratch QR',
    'Same-Day Dhaka Delivery'
  ]);
  const [newFeature, setNewFeature] = useState('');

  const [strengthOptions, setStrengthOptions] = useState<NicotineStrength[]>(['35mg', '50mg']);
  const [bottleSize, setBottleSize] = useState('30ml');
  const [vgPgRatio, setVgPgRatio] = useState('50/50');
  const [flavorProfile, setFlavorProfile] = useState<FlavorProfile>('Fruity Ice');
  const [flavorNotesText, setFlavorNotesText] = useState('');

  const [deviceType, setDeviceType] = useState<NonNullable<Product['deviceType']>>('Pod System');
  const [batteryCapacity, setBatteryCapacity] = useState('');
  const [maxWattage, setMaxWattage] = useState('');
  const [screenDisplay, setScreenDisplay] = useState('');
  const [chargingPort, setChargingPort] = useState('Type-C Fast Charge');
  const [colorOptionsText, setColorOptionsText] = useState('');
  const [colorImagesMap, setColorImagesMap] = useState<Record<string, string>>({});
  const [colorStockMap, setColorStockMap] = useState<Record<string, number>>({});
  const [compatibleSeriesText, setCompatibleSeriesText] = useState('');

  const [puffCount, setPuffCount] = useState<string>('15000');
  const [eLiquidCapacity, setELiquidCapacity] = useState('');
  const [coilType, setCoilType] = useState('Dual Mesh Coil');
  const [nicotinePercentage, setNicotinePercentage] = useState('5% (50mg)');

  const [resistanceText, setResistanceText] = useState('0.6Ω, 0.8Ω, 1.0Ω');
  const [packSize, setPackSize] = useState('Pack of 4 Pods');
  const [compatibleDevicesText, setCompatibleDevicesText] = useState('');

  const [cottonType, setCottonType] = useState('100% Organic Cotton');
  const [wickingSpeed, setWickingSpeed] = useState('Ultra Fast');
  const [heatResistance, setHeatResistance] = useState('High Temperature');

  const [formError, setFormError] = useState<string | null>(null);
  const [isGeneratingAIDesc, setIsGeneratingAIDesc] = useState(false);
  const [restoredDraftTime, setRestoredDraftTime] = useState<string | null>(null);
  const [lastDraftSavedAt, setLastDraftSavedAt] = useState<string | null>(null);

  const loadBaseFields = useCallback((sourceProduct: Product | null) => {
    setBrandSearch('');
    setModelSearch('');
    setColorSearch('');
    setEditorMode('single');
    setBulkSeriesPrefix('');
    setBulkQuickPasteText('');
    setBulkAutoGenerateDesc(true);
    setBulkRows([createEmptyBulkRow(), createEmptyBulkRow()]);

    if (sourceProduct) {
      setName(sourceProduct.name || '');
      setBrand(sourceProduct.brand || '');
      setCategory(sourceProduct.category || 'nicsalts');
      setSku(sourceProduct.sku || '');
      setPrice(sourceProduct.price ?? 0);
      setOriginalPrice(sourceProduct.originalPrice ? String(sourceProduct.originalPrice) : '');
      setCostPrice(sourceProduct.costPrice ?? Math.round((sourceProduct.price || 0) * 0.68));
      setStockCount(sourceProduct.stockCount ?? (sourceProduct.inStock ? 20 : 0));
      setMinStockAlert(sourceProduct.minStockAlert ?? 8);
      setInStock(sourceProduct.inStock ?? true);
      setIsBestSeller(Boolean(sourceProduct.isBestSeller));
      setIsNewArrival(Boolean(sourceProduct.isNewArrival));
      setRating(sourceProduct.rating ?? 4.9);
      setReviewCount(sourceProduct.reviewCount ?? 1);

      const primaryImg = sourceProduct.image || DEFAULT_PLACEHOLDER_IMAGE;
      setMainImage(primaryImg);
      setImageUrlInput(primaryImg.startsWith('data:') ? '' : primaryImg);
      const extras = (sourceProduct.images || []).filter((img) => img && img !== primaryImg);
      setGalleryImages(extras);
      setGalleryUrlInput('');

      setDescription(sourceProduct.description || '');
      setFeatures(Array.isArray(sourceProduct.features) ? [...sourceProduct.features] : []);
      setNewFeature('');

      setStrengthOptions(sourceProduct.strengthOptions || []);
      setBottleSize(sourceProduct.bottleSize || '');
      setVgPgRatio(sourceProduct.vgPgRatio || '');
      setFlavorProfile(normalizeFlavorProfile(sourceProduct.flavorProfile));
      setFlavorNotesText((sourceProduct.flavorNotes || []).join(', '));

      setDeviceType(sourceProduct.deviceType || 'Pod System');
      setBatteryCapacity(sourceProduct.batteryCapacity || '');
      setMaxWattage(sourceProduct.maxWattage || '');
      setScreenDisplay(sourceProduct.screenDisplay || '');
      setChargingPort(sourceProduct.chargingPort || '');
      setColorOptionsText((sourceProduct.colorOptions || []).join(', '));
      setColorImagesMap(sourceProduct.colorImages ? { ...sourceProduct.colorImages } : {});
      setColorStockMap(sourceProduct.colorStock ? { ...sourceProduct.colorStock } : {});
      setCompatibleSeriesText((sourceProduct.compatibleSeries || []).join(', '));

      setPuffCount(sourceProduct.puffCount ? String(sourceProduct.puffCount) : '');
      setELiquidCapacity(sourceProduct.eLiquidCapacity || '');
      setCoilType(sourceProduct.coilType || '');
      setNicotinePercentage(sourceProduct.nicotinePercentage || '');

      setResistanceText((sourceProduct.resistanceOptions || []).join(', '));
      setPackSize(sourceProduct.packSize || '');
      setCompatibleDevicesText((sourceProduct.compatibleDevices || []).join(', '));

      setCottonType(sourceProduct.cottonType || '');
      setWickingSpeed(sourceProduct.wickingSpeed || '');
      setHeatResistance(sourceProduct.heatResistance || '');
    } else {
      setName('');
      setBrand('');
      setCategory('nicsalts');
      setSku('');
      setPrice(1500);
      setOriginalPrice('');
      setCostPrice(1000);
      setStockCount(20);
      setMinStockAlert(8);
      setInStock(true);
      setIsBestSeller(false);
      setIsNewArrival(true);
      setRating(5.0);
      setReviewCount(1);

      setMainImage(DEFAULT_PLACEHOLDER_IMAGE);
      setImageUrlInput('');
      setGalleryImages([]);
      setGalleryUrlInput('');

      setDescription('');
      setFeatures([
        '100% Genuine Imported',
        'Factory Sealed with Scratch QR',
        'Same-Day Dhaka Delivery'
      ]);
      setNewFeature('');

      setStrengthOptions(['35mg', '50mg']);
      setBottleSize('30ml');
      setVgPgRatio('50/50');
      setFlavorProfile('Fruity Ice');
      setFlavorNotesText('');

      setDeviceType('Pod System');
      setBatteryCapacity('1000mAh');
      setMaxWattage('30W');
      setScreenDisplay('0.42" OLED');
      setChargingPort('Type-C Fast Charge');
      setColorOptionsText('Space Black, Silver');
      setColorImagesMap({});
      setColorStockMap({});
      setCompatibleSeriesText('');

      setPuffCount('15000');
      setELiquidCapacity('18ml');
      setCoilType('Dual Mesh Coil');
      setNicotinePercentage('5% (50mg)');

      setResistanceText('0.6Ω, 0.8Ω, 1.2Ω');
      setPackSize('Pack of 4 Pods');
      setCompatibleDevicesText('');

      setCottonType('100% Organic Cotton');
      setWickingSpeed('Ultra Fast');
      setHeatResistance('High Temperature');
    }
  }, []);

  const clearDraft = useCallback(() => {
    try {
      localStorage.removeItem(draftKey);
    } catch {
      // Ignore storage errors
    }
    setRestoredDraftTime(null);
    setLastDraftSavedAt(null);
  }, [draftKey]);

  const handleDiscardDraft = () => {
    isHydratingRef.current = true;
    clearDraft();
    loadBaseFields(product);
    setTimeout(() => {
      isHydratingRef.current = false;
    }, 50);
  };

  useEffect(() => {
    if (!isOpen) return;
    isHydratingRef.current = true;
    setFormError(null);
    setPhotoError(null);
    setPhotoStatus(null);
    setRestoredDraftTime(null);
    setLastDraftSavedAt(null);
    setStorageInfo(getLocalStorageUsage());

    loadBaseFields(product);

    try {
      const rawDraft = localStorage.getItem(draftKey);
      if (rawDraft) {
        const draft = JSON.parse(rawDraft) as Partial<ProductEditorDraft>;
        if (draft && typeof draft === 'object') {
          if (typeof draft.name === 'string') setName(draft.name);
          if (typeof draft.brand === 'string') setBrand(draft.brand);
          if (draft.category) setCategory(draft.category);
          if (typeof draft.sku === 'string') setSku(draft.sku);
          if (typeof draft.price === 'number') setPrice(draft.price);
          if (typeof draft.originalPrice === 'string') setOriginalPrice(draft.originalPrice);
          if (typeof draft.costPrice === 'number') setCostPrice(draft.costPrice);
          if (typeof draft.stockCount === 'number') setStockCount(draft.stockCount);
          if (typeof draft.minStockAlert === 'number') setMinStockAlert(draft.minStockAlert);
          if (typeof draft.inStock === 'boolean') setInStock(draft.inStock);
          if (typeof draft.isBestSeller === 'boolean') setIsBestSeller(draft.isBestSeller);
          if (typeof draft.isNewArrival === 'boolean') setIsNewArrival(draft.isNewArrival);
          if (typeof draft.rating === 'number') setRating(draft.rating);
          if (typeof draft.reviewCount === 'number') setReviewCount(draft.reviewCount);
          if (typeof draft.mainImage === 'string' && draft.mainImage) setMainImage(draft.mainImage);
          if (typeof draft.imageUrlInput === 'string') setImageUrlInput(draft.imageUrlInput);
          if (Array.isArray(draft.galleryImages)) setGalleryImages(draft.galleryImages);
          if (typeof draft.description === 'string') setDescription(draft.description);
          if (Array.isArray(draft.features)) setFeatures(draft.features);
          if (Array.isArray(draft.strengthOptions)) setStrengthOptions(draft.strengthOptions);
          if (typeof draft.bottleSize === 'string') setBottleSize(draft.bottleSize);
          if (typeof draft.vgPgRatio === 'string') setVgPgRatio(draft.vgPgRatio);
          if (draft.flavorProfile) setFlavorProfile(normalizeFlavorProfile(draft.flavorProfile));
          if (typeof draft.flavorNotesText === 'string') setFlavorNotesText(draft.flavorNotesText);
          if (draft.deviceType) setDeviceType(draft.deviceType);
          if (typeof draft.batteryCapacity === 'string') setBatteryCapacity(draft.batteryCapacity);
          if (typeof draft.maxWattage === 'string') setMaxWattage(draft.maxWattage);
          if (typeof draft.screenDisplay === 'string') setScreenDisplay(draft.screenDisplay);
          if (typeof draft.chargingPort === 'string') setChargingPort(draft.chargingPort);
          if (typeof draft.colorOptionsText === 'string') setColorOptionsText(draft.colorOptionsText);
          if (draft.colorImagesMap && typeof draft.colorImagesMap === 'object') {
            setColorImagesMap(draft.colorImagesMap);
          }
          if (draft.colorStockMap && typeof draft.colorStockMap === 'object') {
            setColorStockMap(draft.colorStockMap);
          }
          if (typeof draft.compatibleSeriesText === 'string') {
            setCompatibleSeriesText(draft.compatibleSeriesText);
          }
          if (typeof draft.puffCount === 'string') setPuffCount(draft.puffCount);
          if (typeof draft.eLiquidCapacity === 'string') setELiquidCapacity(draft.eLiquidCapacity);
          if (typeof draft.coilType === 'string') setCoilType(draft.coilType);
          if (typeof draft.nicotinePercentage === 'string') {
            setNicotinePercentage(draft.nicotinePercentage);
          }
          if (typeof draft.resistanceText === 'string') setResistanceText(draft.resistanceText);
          if (typeof draft.packSize === 'string') setPackSize(draft.packSize);
          if (typeof draft.compatibleDevicesText === 'string') {
            setCompatibleDevicesText(draft.compatibleDevicesText);
          }
          if (typeof draft.cottonType === 'string') setCottonType(draft.cottonType);
          if (typeof draft.wickingSpeed === 'string') setWickingSpeed(draft.wickingSpeed);
          if (typeof draft.heatResistance === 'string') setHeatResistance(draft.heatResistance);

          const formattedTime = draft.savedAt
            ? new Date(draft.savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
            : 'earlier';
          setRestoredDraftTime(formattedTime);
          setLastDraftSavedAt(formattedTime);
        }
      }
    } catch {
      // Ignore corrupt draft
    }

    const timer = window.setTimeout(() => {
      isHydratingRef.current = false;
    }, 100);

    return () => window.clearTimeout(timer);
  }, [isOpen, product, draftKey, loadBaseFields]);

  // Auto-save draft whenever any single-mode field changes
  useEffect(() => {
    if (!isOpen || isHydratingRef.current || editorMode === 'bulk') return;

    const hasMeaningfulInput =
      !isNew ||
      name.trim().length > 0 ||
      brand.trim().length > 0 ||
      description.trim().length > 0 ||
      mainImage !== DEFAULT_PLACEHOLDER_IMAGE ||
      galleryImages.length > 0 ||
      Object.keys(colorImagesMap).length > 0;

    if (!hasMeaningfulInput) return;

    const timer = window.setTimeout(() => {
      const now = new Date();
      const draftPayload: ProductEditorDraft = {
        savedAt: now.toISOString(),
        name,
        brand,
        category,
        sku,
        price,
        originalPrice,
        costPrice,
        stockCount,
        minStockAlert,
        inStock,
        isBestSeller,
        isNewArrival,
        rating,
        reviewCount,
        mainImage,
        imageUrlInput,
        galleryImages,
        description,
        features,
        strengthOptions,
        bottleSize,
        vgPgRatio,
        flavorProfile,
        flavorNotesText,
        deviceType,
        batteryCapacity,
        maxWattage,
        screenDisplay,
        chargingPort,
        colorOptionsText,
        colorImagesMap,
        colorStockMap,
        compatibleSeriesText,
        puffCount,
        eLiquidCapacity,
        coilType,
        nicotinePercentage,
        resistanceText,
        packSize,
        compatibleDevicesText,
        cottonType,
        wickingSpeed,
        heatResistance
      };

      try {
        localStorage.setItem(draftKey, JSON.stringify(draftPayload));
        setLastDraftSavedAt(
          now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        );
      } catch {
        // Ignore if browser storage quota is exceeded
      }
    }, 350);

    return () => window.clearTimeout(timer);
  }, [
    isOpen,
    isNew,
    editorMode,
    draftKey,
    name,
    brand,
    category,
    sku,
    price,
    originalPrice,
    costPrice,
    stockCount,
    minStockAlert,
    inStock,
    isBestSeller,
    isNewArrival,
    rating,
    reviewCount,
    mainImage,
    imageUrlInput,
    galleryImages,
    description,
    features,
    strengthOptions,
    bottleSize,
    vgPgRatio,
    flavorProfile,
    flavorNotesText,
    deviceType,
    batteryCapacity,
    maxWattage,
    screenDisplay,
    chargingPort,
    colorOptionsText,
    colorImagesMap,
    colorStockMap,
    compatibleSeriesText,
    puffCount,
    eLiquidCapacity,
    coilType,
    nicotinePercentage,
    resistanceText,
    packSize,
    compatibleDevicesText,
    cottonType,
    wickingSpeed,
    heatResistance
  ]);

  if (!isOpen) return null;

  const parseCommaList = (text: string): string[] =>
    Array.from(
      new Set(
        text
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      )
    );

  const toggleCommaListItem = (
    currentText: string,
    setText: React.Dispatch<React.SetStateAction<string>>,
    item: string
  ) => {
    const currentItems = parseCommaList(currentText);
    const exists = currentItems.some((v) => v.toLowerCase() === item.toLowerCase());
    const nextItems = exists
      ? currentItems.filter((v) => v.toLowerCase() !== item.toLowerCase())
      : [...currentItems, item];
    setText(nextItems.join(', '));
  };

  const handleCategoryChange = (nextCat: Product['category']) => {
    setCategory(nextCat);
    setBrandSearch('');
    setModelSearch('');
    setColorSearch('');
    if (!isNew) return;

    if (nextCat === 'freebase') {
      if (bottleSize === '30ml' || !bottleSize) setBottleSize('100ml');
      if (vgPgRatio === '50/50' || !vgPgRatio) setVgPgRatio('70/30');
      const isDefaultSaltStrength =
        strengthOptions.length === 2 &&
        strengthOptions.includes('35mg') &&
        strengthOptions.includes('50mg');
      if (isDefaultSaltStrength || strengthOptions.length === 0) {
        setStrengthOptions(['3mg', '6mg']);
      }
    } else if (nextCat === 'nicsalts') {
      if (bottleSize === '100ml' || bottleSize === '120ml' || !bottleSize) setBottleSize('30ml');
      if (vgPgRatio === '70/30' || vgPgRatio === '80/20' || !vgPgRatio) setVgPgRatio('50/50');
      const isDefaultFreebaseStrength =
        strengthOptions.length === 2 &&
        strengthOptions.includes('3mg') &&
        strengthOptions.includes('6mg');
      if (isDefaultFreebaseStrength || strengthOptions.length === 0) {
        setStrengthOptions(['35mg', '50mg']);
      }
    }
  };

  const handleSelectQuickModel = (preset: QuickModelPreset) => {
    if (editorMode === 'bulk') {
      setBrand(preset.brand);
      if (preset.puffs) setPuffCount(preset.puffs);
      if (preset.cottonType) setCottonType(preset.cottonType);
      if (preset.packSize) setPackSize(preset.packSize);
      setBulkRows((prev) => {
        const emptyIdx = prev.findIndex((r) => !r.variantName.trim());
        if (emptyIdx >= 0) {
          return prev.map((r, i) => (i === emptyIdx ? { ...r, variantName: preset.name } : r));
        }
        return [...prev, createEmptyBulkRow({ variantName: preset.name })];
      });
      return;
    }

    setName(preset.name);
    setBrand(preset.brand);
    if (preset.puffs) setPuffCount(preset.puffs);
    if (preset.cottonType) setCottonType(preset.cottonType);
    if (preset.packSize) setPackSize(preset.packSize);
  };

  const handleColorOptionsChange = (nextText: string) => {
    setColorOptionsText(nextText);
    const activeSet = new Set(parseCommaList(nextText));

    setColorImagesMap((prev) => {
      const filtered: Record<string, string> = {};
      for (const [k, v] of Object.entries(prev)) {
        if (activeSet.has(k)) filtered[k] = v;
      }
      return filtered;
    });

    setColorStockMap((prev) => {
      const filtered: Record<string, number> = {};
      for (const [k, v] of Object.entries(prev)) {
        if (activeSet.has(k)) filtered[k] = v;
      }
      const values = Object.values(filtered);
      if (values.length > 0) {
        const total = values.reduce((sum, n) => sum + Math.max(0, Number(n) || 0), 0);
        setStockCount(total);
        setInStock(total > 0);
      }
      return filtered;
    });
  };

  const toggleQuickColor = (color: string) => {
    const currentColors = parseCommaList(colorOptionsText);
    const exists = currentColors.some((c) => c.toLowerCase() === color.toLowerCase());
    const nextColors = exists
      ? currentColors.filter((c) => c.toLowerCase() !== color.toLowerCase())
      : [...currentColors, color];
    handleColorOptionsChange(nextColors.join(', '));
  };

  const buildGeneratedDescription = (
    targetName: string,
    targetBrand: string,
    targetFlavorProfile: FlavorProfile,
    targetFlavorNotesText: string
  ): string => {
    const cleanName = targetName.trim();
    const cleanBrand = targetBrand.trim();
    const title =
      cleanName && cleanBrand && !cleanName.toLowerCase().includes(cleanBrand.toLowerCase())
        ? `${cleanBrand} ${cleanName}`
        : cleanName || cleanBrand || 'this authentic vape product';

    let body = '';

    if (category === 'nicsalts' || category === 'freebase') {
      const notes = parseCommaList(targetFlavorNotesText);
      const typeLabel = category === 'nicsalts' ? 'nicotine salt e-liquid' : 'freebase e-liquid';
      const specParts = [
        bottleSize.trim() ? `${bottleSize.trim()} bottle` : '',
        vgPgRatio.trim() ? `${vgPgRatio.trim()} VG/PG blend` : '',
        strengthOptions.length > 0 ? `${strengthOptions.join(' / ')} nicotine strengths` : ''
      ].filter(Boolean);

      const flavorSentence =
        notes.length > 0
          ? `Crafted with rich notes of ${notes.join(', ')}, it delivers a smooth ${targetFlavorProfile.toLowerCase()} profile from the first puff to the last.`
          : `Blended for a clean, satisfying ${targetFlavorProfile.toLowerCase()} vaping experience with consistent flavor.`;

      const specSentence =
        specParts.length > 0
          ? `Available in a ${specParts.join(', ')}, engineered for balanced throat hit and dense vapor.`
          : '';

      body = `Experience ${title}, a premium ${typeLabel} built for everyday flavor lovers. ${flavorSentence}${specSentence ? ` ${specSentence}` : ''}`;
    } else if (category === 'device') {
      const specs = [
        batteryCapacity.trim() ? `a ${batteryCapacity.trim()} battery` : '',
        maxWattage.trim() ? `up to ${maxWattage.trim()} output` : '',
        chargingPort.trim() ? chargingPort.trim() : '',
        screenDisplay.trim() &&
        !/^(no|non|none|none \/ led indicator|n\/a)$/i.test(screenDisplay.trim())
          ? `a ${screenDisplay.trim()}`
          : ''
      ].filter(Boolean);

      const pods = parseCommaList(compatibleSeriesText);
      const colors = parseCommaList(colorOptionsText);

      const specSentence =
        specs.length > 0
          ? `Powered by ${specs.join(', ')}, it delivers reliable all-day performance in a sleek, pocket-friendly build.`
          : `Designed for reliable all-day performance with effortless draw and rich flavor delivery.`;

      const podSentence =
        pods.length > 0
          ? `Fully compatible with ${pods.join(', ')} for versatile nic salt and freebase vaping.`
          : '';

      const colorSentence = colors.length > 0 ? `Available in ${colors.join(', ')}.` : '';

      body = `Meet the ${title} — a dependable ${deviceType.toLowerCase()} built for smooth, hassle-free vaping. ${specSentence}${podSentence ? ` ${podSentence}` : ''}${colorSentence ? ` ${colorSentence}` : ''}`;
    } else if (category === 'disposable') {
      const notes = parseCommaList(targetFlavorNotesText);
      const specs = [
        puffCount.trim() ? `up to ${Number(puffCount).toLocaleString()} puffs` : '',
        eLiquidCapacity.trim() ? `${eLiquidCapacity.trim()} pre-filled e-liquid` : '',
        coilType.trim() ? coilType.trim() : '',
        nicotinePercentage.trim() ? `${nicotinePercentage.trim()} nicotine` : ''
      ].filter(Boolean);

      const flavorSentence =
        notes.length > 0
          ? `Packed with bold ${notes.join(', ')} (${targetFlavorProfile}) flavor notes for a crisp, consistent hit.`
          : `Delivers a bold ${targetFlavorProfile.toLowerCase()} flavor profile with zero maintenance required.`;

      body = `Enjoy effortless vaping with ${title}${specs.length > 0 ? `, featuring ${specs.join(', ')}` : ''}. ${flavorSentence}`;
    } else if (category === 'coils-cartridge') {
      const resistances = parseCommaList(resistanceText);
      const devices = parseCommaList(compatibleDevicesText);
      const resSentence =
        resistances.length > 0
          ? `Available in ${resistances.join(', ')} resistance options`
          : 'Engineered for fast ramp-up and pure flavor';
      const packPart = packSize.trim() ? ` (${packSize.trim()})` : '';
      const compatSentence =
        devices.length > 0
          ? `Designed for seamless compatibility with ${devices.join(', ')}.`
          : 'Built for leak-resistant performance and extended coil lifespan.';

      body = `Keep your setup tasting fresh with authentic ${title}${packPart}. ${resSentence} for crisp flavor and smooth vapor production. ${compatSentence}`;
    } else {
      const specs = [
        cottonType.trim() ? cottonType.trim() : '',
        wickingSpeed.trim() ? `${wickingSpeed.trim()} wicking` : '',
        heatResistance.trim() ? heatResistance.trim() : ''
      ].filter(Boolean);

      body = `Upgrade your rebuildable setup with ${title}${specs.length > 0 ? `, featuring ${specs.join(', ')}` : ''}. Delivers clean, pure flavor with zero break-in taste and reliable dry-hit protection.`;
    }

    const closing = `Order your authentic ${title} from Dhakaiya Smoke today for same-day delivery in Dhaka and fast nationwide shipping across Bangladesh.`;
    return `${body}\n\n${closing}`;
  };

  const handleAutoGenerateDescription = () => {
    setDescription(buildGeneratedDescription(name, brand, flavorProfile, flavorNotesText));
  };

  const handleAIGenerateDescription = async () => {
    if (!name.trim() && !brand.trim()) {
      setFormError('Enter at least a Brand or Product Name before using AI Write.');
      return;
    }

    setFormError(null);
    setIsGeneratingAIDesc(true);

    const specDetails = [
      `Category: ${category}`,
      `Price: ৳${price}`,
      category === 'nicsalts' || category === 'freebase'
        ? `Bottle: ${bottleSize || 'N/A'}, VG/PG: ${vgPgRatio || 'N/A'}, Strengths: ${strengthOptions.join('/') || 'N/A'}, Flavor Profile: ${flavorProfile}, Notes: ${flavorNotesText || 'N/A'}`
        : '',
      category === 'device'
        ? `Type: ${deviceType}, Battery: ${batteryCapacity || 'N/A'}, Max Wattage: ${maxWattage || 'N/A'}, Screen: ${screenDisplay || 'N/A'}, Charging: ${chargingPort || 'N/A'}, Colors: ${colorOptionsText || 'N/A'}`
        : '',
      category === 'disposable'
        ? `Puffs: ${puffCount || 'N/A'}, Capacity: ${eLiquidCapacity || 'N/A'}, Coil: ${coilType || 'N/A'}, Nicotine: ${nicotinePercentage || 'N/A'}, Flavor Profile: ${flavorProfile}, Notes: ${flavorNotesText || 'N/A'}`
        : '',
      category === 'coils-cartridge'
        ? `Resistances: ${resistanceText || 'N/A'}, Pack Size: ${packSize || 'N/A'}, Compatible Devices: ${compatibleDevicesText || 'N/A'}`
        : '',
      category === 'cotton'
        ? `Cotton Type: ${cottonType || 'N/A'}, Wicking: ${wickingSpeed || 'N/A'}, Heat Resistance: ${heatResistance || 'N/A'}`
        : ''
    ]
      .filter(Boolean)
      .join(' | ');

    const adminPrompt = `Write a clean, persuasive 2-paragraph e-commerce product description for Dhakaiya Smoke (Dhaka, Bangladesh).
Product: ${brand.trim()} ${name.trim()}
Specs: ${specDetails}
Rules:
- Keep it concise, natural, and ready to paste directly into the product page (no markdown headings, no intro text like "Here is your description").
- Highlight the key flavor notes or hardware specs accurately.
- End with a short call-to-action mentioning authentic stock and same-day delivery in Dhaka.`;

    try {
      const res = await fetch('/api/ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'admin-helper',
          storeName: 'Dhakaiya Smoke',
          adminPrompt
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'AI description generation failed.');
        return;
      }
      if (data.reply) {
        setDescription(data.reply);
      }
    } catch {
      setFormError('Network error while contacting /api/ai.');
    } finally {
      setIsGeneratingAIDesc(false);
    }
  };

  // ==================== BULK ROW HANDLERS ====================
  const handleUpdateBulkRow = (rowId: string, patch: Partial<BulkProductRow>) => {
    setBulkRows((prev) => prev.map((r) => (r.rowId === rowId ? { ...r, ...patch } : r)));
  };

  const handleRemoveBulkRow = (rowId: string) => {
    setBulkRows((prev) => {
      const next = prev.filter((r) => r.rowId !== rowId);
      return next.length > 0 ? next : [createEmptyBulkRow()];
    });
  };

  const handleBulkRowPhotoUpload = async (rowId: string, file: File) => {
    setPhotoError(null);
    setIsUploadingPhoto(true);
    try {
      const compressed = await compressImageFileToDataUrl(file, {
        maxWidth: 900,
        maxHeight: 900,
        quality: 0.8
      });
      setBulkRows((prev) =>
        prev.map((r) =>
          r.rowId === rowId
            ? {
                ...r,
                image: compressed,
                variantName: r.variantName.trim()
                  ? r.variantName
                  : cleanFilenameToProductName(file.name)
              }
            : r
        )
      );
      setPhotoStatus('Row photo uploaded!');
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Failed to upload row photo.');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleBulkMultiPhotoUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setPhotoError(null);
    setPhotoStatus(null);
    setIsUploadingPhoto(true);
    try {
      const createdRows: BulkProductRow[] = [];
      for (const file of Array.from(files).slice(0, 30)) {
        const compressed = await compressImageFileToDataUrl(file, {
          maxWidth: 900,
          maxHeight: 900,
          quality: 0.8
        });
        createdRows.push(
          createEmptyBulkRow({
            variantName: cleanFilenameToProductName(file.name),
            image: compressed
          })
        );
      }

      setBulkRows((prev) => {
        const existingFilled = prev.filter((r) => r.variantName.trim() || r.image.trim());
        return [...existingFilled, ...createdRows];
      });
      setPhotoStatus(
        `Uploaded ${createdRows.length} photo(s) and created ${createdRows.length} product rows!`
      );
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Failed to upload bulk photos.');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleAddBulkPastedNames = () => {
    const parsedNames = bulkQuickPasteText
      .split(/\r?\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (parsedNames.length === 0) return;

    const newRows = parsedNames.map((n) => createEmptyBulkRow({ variantName: n }));
    setBulkRows((prev) => {
      const existingFilled = prev.filter((r) => r.variantName.trim() || r.image.trim());
      return [...existingFilled, ...newRows];
    });
    setBulkQuickPasteText('');
  };

  const formatBulkFullName = (variantName: string): string => {
    const cleanVariant = variantName.trim();
    const cleanSeries = bulkSeriesPrefix.trim();
    if (!cleanVariant) return '';
    if (!cleanSeries) return cleanVariant;
    if (cleanVariant.toLowerCase().startsWith(cleanSeries.toLowerCase())) {
      return cleanVariant;
    }
    return `${cleanSeries} - ${cleanVariant}`;
  };

  const validBulkRows = bulkRows.filter((r) => r.variantName.trim().length > 0);

  const categoryQuickBrands = QUICK_BRANDS_BY_CATEGORY[category] || [];
  const filteredQuickBrands = categoryQuickBrands.filter((b) =>
    brandSearch.trim() ? b.toLowerCase().includes(brandSearch.trim().toLowerCase()) : true
  );

  const categoryQuickModels = QUICK_MODELS_BY_CATEGORY[category] || [];
  const filteredQuickModels = categoryQuickModels.filter((m) => {
    const matchesSearch = modelSearch.trim()
      ? m.name.toLowerCase().includes(modelSearch.trim().toLowerCase()) ||
        m.brand.toLowerCase().includes(modelSearch.trim().toLowerCase())
      : true;
    const matchesSelectedBrand =
      brand.trim() && !modelSearch.trim()
        ? categoryQuickModels.some((item) => item.brand.toLowerCase() === brand.trim().toLowerCase())
          ? m.brand.toLowerCase() === brand.trim().toLowerCase()
          : true
        : true;
    return matchesSearch && matchesSelectedBrand;
  });

  const selectedColors = parseCommaList(colorOptionsText);
  const filteredQuickColors = QUICK_DEVICE_COLORS.filter((c) =>
    colorSearch.trim() ? c.toLowerCase().includes(colorSearch.trim().toLowerCase()) : true
  );

  const selectedFlavorNotes = parseCommaList(flavorNotesText);
  const selectedResistances = parseCommaList(resistanceText);
  const selectedCompatibleSeries = parseCommaList(compatibleSeriesText);
  const selectedCompatibleDevices = parseCommaList(compatibleDevicesText);

  const handleMainPhotoUpload = async (file: File) => {
    setPhotoError(null);
    setPhotoStatus(null);
    setIsUploadingPhoto(true);
    try {
      const compressed = await compressImageFileToDataUrl(file, {
        maxWidth: 900,
        maxHeight: 900,
        quality: 0.8
      });
      setMainImage(compressed);
      setImageUrlInput(compressed.startsWith('data:') ? '' : compressed);
      setPhotoStatus(
        compressed.startsWith('http')
          ? 'Photo uploaded to Supabase Storage!'
          : `Photo ready (${Math.max(1, Math.round((compressed.length * 0.75) / 1024))} KB).`
      );
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Failed to upload photo.');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleGalleryUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setPhotoError(null);
    setPhotoStatus(null);
    setIsUploadingPhoto(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files).slice(0, 6)) {
        const compressed = await compressImageFileToDataUrl(file, {
          maxWidth: 760,
          maxHeight: 760,
          quality: 0.76
        });
        uploaded.push(compressed);
      }
      setGalleryImages((prev) => [...prev, ...uploaded].slice(0, 8));
      setPhotoStatus(`Added ${uploaded.length} gallery photo(s).`);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : 'Failed to upload gallery photos.');
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const handleApplyMainImageUrl = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    if (!isValidImageSource(trimmed)) {
      setPhotoError('Enter a valid image URL starting with https:// or /assets/...');
      return;
    }
    setPhotoError(null);
    setPhotoStatus('External image URL applied.');
    setMainImage(trimmed);
  };

  const handleAddGalleryUrl = () => {
    const trimmed = galleryUrlInput.trim();
    if (!trimmed) return;
    if (!isValidImageSource(trimmed)) {
      setPhotoError('Enter a valid gallery image URL starting with https:// or /assets/...');
      return;
    }
    setPhotoError(null);
    setGalleryImages((prev) => [...prev, trimmed].slice(0, 8));
    setGalleryUrlInput('');
  };

  const handlePromoteGalleryToMain = (index: number) => {
    const chosen = galleryImages[index];
    if (!chosen) return;
    const oldMain = mainImage;
    setMainImage(chosen);
    setImageUrlInput(chosen.startsWith('data:') ? '' : chosen);
    setGalleryImages((prev) => {
      const next = prev.filter((_, i) => i !== index);
      if (oldMain && oldMain !== chosen) {
        return [oldMain, ...next];
      }
      return next;
    });
  };

  const handleColorPhotoUpload = async (color: string, file: File) => {
    setPhotoError(null);
    setIsUploadingPhoto(true);
    try {
      const compressed = await compressImageFileToDataUrl(file, {
        maxWidth: 800,
        maxHeight: 800,
        quality: 0.8
      });
      setColorImagesMap((prev) => ({ ...prev, [color]: compressed }));
      setPhotoStatus(`Photo uploaded for "${color}".`);
    } catch (err) {
      setPhotoError(err instanceof Error ? err.message : `Failed to upload photo for ${color}.`);
    } finally {
      setIsUploadingPhoto(false);
    }
  };

  const toggleStrength = (s: NicotineStrength) => {
    setStrengthOptions((prev) =>
      prev.includes(s) ? prev.filter((item) => item !== s) : [...prev, s]
    );
  };

  const handleAddFeature = () => {
    const trimmed = newFeature.trim();
    if (!trimmed) return;
    setFeatures((prev) => [...prev, trimmed]);
    setNewFeature('');
  };

  const buildSharedCategoryFields = (
    overrideFlavorProfile?: FlavorProfile,
    overrideFlavorNotesText?: string
  ) => {
    const activeFlavorProf = overrideFlavorProfile || flavorProfile;
    const activeNotesText =
      overrideFlavorNotesText !== undefined && overrideFlavorNotesText.trim()
        ? overrideFlavorNotesText
        : flavorNotesText;
    const validColors = category === 'device' ? parseCommaList(colorOptionsText) : [];
    const mappedColorImages: Record<string, string> = {};
    const mappedColorStock: Record<string, number> = {};
    for (const c of validColors) {
      if (colorImagesMap[c]?.trim()) {
        mappedColorImages[c] = colorImagesMap[c].trim();
      }
      if (typeof colorStockMap[c] === 'number' && !Number.isNaN(colorStockMap[c])) {
        mappedColorStock[c] = Math.max(0, Math.floor(colorStockMap[c]));
      }
    }

    return {
      mappedColorImages,
      mappedColorStock,
      validColors,
      fields: {
        strengthOptions:
          category === 'nicsalts' || category === 'freebase'
            ? strengthOptions.length > 0
              ? strengthOptions
              : undefined
            : undefined,
        defaultStrength:
          category === 'nicsalts' || category === 'freebase' ? strengthOptions[0] : undefined,
        bottleSize:
          category === 'nicsalts' || category === 'freebase'
            ? bottleSize.trim() || undefined
            : undefined,
        vgPgRatio:
          category === 'nicsalts' || category === 'freebase'
            ? vgPgRatio.trim() || undefined
            : undefined,
        flavorProfile:
          category === 'nicsalts' || category === 'freebase' || category === 'disposable'
            ? activeFlavorProf
            : undefined,
        flavorNotes:
          category === 'nicsalts' || category === 'freebase' || category === 'disposable'
            ? parseCommaList(activeNotesText)
            : undefined,

        deviceType: category === 'device' ? deviceType : undefined,
        batteryCapacity: category === 'device' ? batteryCapacity.trim() || undefined : undefined,
        maxWattage: category === 'device' ? maxWattage.trim() || undefined : undefined,
        screenDisplay: category === 'device' ? screenDisplay.trim() || undefined : undefined,
        chargingPort: category === 'device' ? chargingPort.trim() || undefined : undefined,
        colorOptions: validColors.length > 0 ? validColors : undefined,
        colorImages: Object.keys(mappedColorImages).length > 0 ? mappedColorImages : undefined,
        colorStock: Object.keys(mappedColorStock).length > 0 ? mappedColorStock : undefined,
        compatibleSeries:
          category === 'device'
            ? parseCommaList(compatibleSeriesText).length > 0
              ? parseCommaList(compatibleSeriesText)
              : undefined
            : undefined,

        puffCount:
          category === 'disposable' && puffCount.trim() ? Number(puffCount) || undefined : undefined,
        eLiquidCapacity:
          category === 'disposable' ? eLiquidCapacity.trim() || undefined : undefined,
        coilType: category === 'disposable' ? coilType.trim() || undefined : undefined,
        nicotinePercentage:
          category === 'disposable' ? nicotinePercentage.trim() || undefined : undefined,

        resistanceOptions:
          category === 'coils-cartridge'
            ? parseCommaList(resistanceText).length > 0
              ? parseCommaList(resistanceText)
              : undefined
            : undefined,
        packSize: category === 'coils-cartridge' ? packSize.trim() || undefined : undefined,
        compatibleDevices:
          category === 'coils-cartridge'
            ? parseCommaList(compatibleDevicesText).length > 0
              ? parseCommaList(compatibleDevicesText)
              : undefined
            : undefined,

        cottonType: category === 'cotton' ? cottonType.trim() || undefined : undefined,
        wickingSpeed: category === 'cotton' ? wickingSpeed.trim() || undefined : undefined,
        heatResistance: category === 'cotton' ? heatResistance.trim() || undefined : undefined
      }
    };
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!brand.trim()) {
      setFormError('Brand name is required.');
      return;
    }

    const basePrice = Math.max(0, Number(price) || 0);
    const baseCost = Math.max(0, Number(costPrice) || 0);
    const safeMinAlert = Math.max(0, Math.floor(Number(minStockAlert) || 0));
    const parsedOriginal = originalPrice.trim()
      ? Math.max(0, Number(originalPrice) || 0)
      : undefined;
    const cleanedFeatures = features.filter((f) => f.trim().length > 0);

    // ==================== BULK MODE SUBMIT ====================
    if (isNew && editorMode === 'bulk') {
      if (validBulkRows.length === 0) {
        setFormError('Add at least one flavor / model name in the Bulk Product List.');
        return;
      }

      const batchTs = Date.now();
      validBulkRows.forEach((row, idx) => {
        const fullName = formatBulkFullName(row.variantName);
        const rowPrice = row.priceOverride.trim()
          ? Math.max(0, Number(row.priceOverride) || 0)
          : basePrice;
        const rowCost = row.costOverride.trim()
          ? Math.max(0, Number(row.costOverride) || 0)
          : baseCost;
        const rowStock = row.stockOverride.trim()
          ? Math.max(0, Math.floor(Number(row.stockOverride) || 0))
          : Math.max(0, Math.floor(Number(stockCount) || 0));
        const rowFlavorProfile = row.flavorProfileOverride || flavorProfile;
        const rowNotes = row.flavorNotesOverride.trim()
          ? row.flavorNotesOverride
          : flavorNotesText;
        const rowImage = row.image.trim() || mainImage.trim() || DEFAULT_PLACEHOLDER_IMAGE;
        const rowSku =
          row.skuOverride.trim() ||
          `DS-${category.substring(0, 3).toUpperCase()}-${Math.floor(
            100 + Math.random() * 900
          )}-${idx + 1}`;

        const { fields } = buildSharedCategoryFields(rowFlavorProfile, rowNotes);
        const rowDesc = bulkAutoGenerateDesc
          ? buildGeneratedDescription(fullName, brand, rowFlavorProfile, rowNotes)
          : description.trim() ||
            buildGeneratedDescription(fullName, brand, rowFlavorProfile, rowNotes);

        const builtBulkProduct: Product = {
          id: `prod-${batchTs}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
          name: fullName,
          brand: brand.trim(),
          category,
          sku: rowSku,
          price: rowPrice,
          originalPrice:
            parsedOriginal && parsedOriginal > rowPrice ? parsedOriginal : undefined,
          costPrice: rowCost,
          stockCount: rowStock,
          minStockAlert: safeMinAlert,
          inStock: inStock && rowStock > 0,
          isBestSeller,
          isNewArrival,
          rating: Math.min(5, Math.max(1, Number(rating) || 4.9)),
          reviewCount: Math.max(0, Math.floor(Number(reviewCount) || 0)),
          image: rowImage,
          description: rowDesc,
          features: cleanedFeatures,
          ...fields
        };

        onSave(builtBulkProduct, true);
      });

      clearDraft();
      onClose();
      return;
    }

    // ==================== SINGLE MODE SUBMIT ====================
    if (!name.trim()) {
      setFormError('Product name is required.');
      return;
    }

    const finalMainImage = mainImage.trim() || DEFAULT_PLACEHOLDER_IMAGE;
    const finalGallery = [
      finalMainImage,
      ...galleryImages.filter((g) => g && g !== finalMainImage)
    ];
    const finalSku =
      sku.trim() ||
      `DS-${category.substring(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

    const { mappedColorStock, fields } = buildSharedCategoryFields();
    const colorStockEntries = Object.values(mappedColorStock);
    const safeStock =
      category === 'device' && colorStockEntries.length > 0
        ? colorStockEntries.reduce((sum, n) => sum + n, 0)
        : Math.max(0, Math.floor(Number(stockCount) || 0));

    const builtProduct: Product = {
      ...(product || {}),
      id: product?.id || `prod-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: name.trim(),
      brand: brand.trim(),
      category,
      sku: finalSku,
      price: basePrice,
      originalPrice: parsedOriginal && parsedOriginal > basePrice ? parsedOriginal : undefined,
      costPrice: baseCost,
      stockCount: safeStock,
      minStockAlert: safeMinAlert,
      inStock: inStock && safeStock > 0,
      isBestSeller,
      isNewArrival,
      rating: Math.min(5, Math.max(1, Number(rating) || 4.9)),
      reviewCount: Math.max(0, Math.floor(Number(reviewCount) || 0)),
      image: finalMainImage,
      images: finalGallery.length > 1 ? finalGallery : undefined,
      description:
        description.trim() ||
        `Authentic ${brand.trim()} ${name.trim()} available at Dhakaiya Smoke with fast delivery across Bangladesh.`,
      features: cleanedFeatures,
      ...fields
    };

    clearDraft();
    onSave(builtProduct, isNew);
    onClose();
  };

  const marginPercent =
    price > 0 ? (((price - costPrice) / price) * 100).toFixed(1) : '0.0';
  const netProfitPerUnit = price - costPrice;

  const activeBottleSizes =
    category === 'freebase' ? ELIQUID_BOTTLE_SIZES_FREEBASE : ELIQUID_BOTTLE_SIZES_NICSALT;

  const categoryLabelMap: Record<Product['category'], string> = {
    nicsalts: 'Nic Salts',
    freebase: 'Freebase',
    device: 'Devices',
    disposable: 'Disposables',
    'coils-cartridge': 'Coils & Cartridges',
    cotton: 'Cotton'
  };

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-4xl max-h-[94vh] flex flex-col text-white shadow-2xl overflow-hidden"
      >
        {/* Modal Header */}
        <div className="bg-neutral-950 px-5 py-4 border-b border-neutral-800 flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              {editorMode === 'bulk' ? (
                <CopyPlus className="w-5 h-5" />
              ) : (
                <Package className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="text-base font-black text-white flex flex-wrap items-center gap-2">
                <span>
                  {!isNew
                    ? `Edit Product: ${product?.name}`
                    : editorMode === 'bulk'
                    ? 'Bulk Add Products (Same Brand & Series)'
                    : 'Add New Product & Photos'}
                </span>
                {lastDraftSavedAt && editorMode === 'single' && (
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[10px] font-semibold">
                    Draft saved {lastDraftSavedAt}
                  </span>
                )}
              </h3>
              <p className="text-[11px] text-neutral-400">
                {editorMode === 'bulk'
                  ? 'Set brand, series, price & specs once — then add all flavors or models at once'
                  : 'Upload product photos, color stock & photos, pricing, stock & specs'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isNew && (
              <div className="flex items-center p-1 rounded-xl bg-neutral-900 border border-neutral-800 text-[11px] font-bold">
                <button
                  type="button"
                  onClick={() => {
                    setEditorMode('single');
                    setFormError(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    editorMode === 'single'
                      ? 'bg-amber-500 text-black'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  Single Product
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditorMode('bulk');
                    setFormError(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
                    editorMode === 'bulk'
                      ? 'bg-amber-500 text-black'
                      : 'text-neutral-400 hover:text-white'
                  }`}
                >
                  <CopyPlus className="w-3.5 h-3.5" />
                  Bulk Add Series
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={onClose}
              className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-6 text-xs">
          {restoredDraftTime && editorMode === 'single' && (
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200">
              <div className="flex items-center gap-2">
                <FileClock className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <span>
                  <strong>Draft restored</strong> from {restoredDraftTime} — continue right where
                  you left off.
                </span>
              </div>
              <button
                type="button"
                onClick={handleDiscardDraft}
                className="px-2.5 py-1 rounded-lg bg-neutral-900 hover:bg-red-500/20 border border-neutral-700 hover:border-red-500/40 text-red-300 font-bold text-[11px] flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3 h-3" />
                Discard Draft
              </button>
            </div>
          )}

          {formError && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 font-semibold">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {photoError && (
            <div className="text-xs text-red-400 bg-red-500/10 border border-red-500/20 px-3 py-2 rounded-xl flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 flex-shrink-0" />
              <span>{photoError}</span>
            </div>
          )}

          {photoStatus && (
            <div className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 rounded-xl flex items-center gap-2">
              <Check className="w-4 h-4 flex-shrink-0" />
              <span>{photoStatus}</span>
            </div>
          )}

          {/* ==================== SINGLE MODE PHOTO UPLOAD ==================== */}
          {editorMode === 'single' && (
            <div className="bg-neutral-950/70 border border-neutral-800 rounded-2xl p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-2">
                  <ImageIcon className="w-4 h-4" />
                  Product Image Upload (Supabase Storage)
                </h4>
                <div className="flex items-center gap-2 text-[11px] text-neutral-400 font-mono">
                  <HardDrive className="w-3.5 h-3.5 text-amber-400" />
                  <span>
                    Storage: {storageInfo.usedKB} KB / {storageInfo.maxKB} KB ({storageInfo.percentUsed}%)
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                <div className="md:col-span-5 space-y-2.5">
                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDraggingPhoto(true);
                    }}
                    onDragLeave={() => setIsDraggingPhoto(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingPhoto(false);
                      const file = e.dataTransfer.files?.[0];
                      if (file) void handleMainPhotoUpload(file);
                    }}
                    className={`relative aspect-square rounded-2xl overflow-hidden bg-neutral-900 border-2 transition-all group ${
                      isDraggingPhoto
                        ? 'border-amber-400 bg-amber-500/10'
                        : 'border-neutral-800 hover:border-amber-500/50'
                    }`}
                  >
                    <img
                      src={mainImage}
                      alt={name || 'Product preview'}
                      onError={handleImageFallback}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/55 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2 p-4 text-center">
                      <button
                        type="button"
                        onClick={() => mainFileInputRef.current?.click()}
                        className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs flex items-center gap-1.5 shadow-lg cursor-pointer"
                      >
                        <Upload className="w-4 h-4" />
                        Change Main Photo
                      </button>
                      <span className="text-[10px] text-neutral-300">
                        Drag & drop PNG / JPG / WebP here
                      </span>
                    </div>
                    <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-md bg-black/75 border border-amber-500/40 text-amber-300 font-bold text-[10px]">
                      Main Photo
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-neutral-900 border border-neutral-800 space-y-2">
                    <label
                      htmlFor="admin-product-main-image-file"
                      className="text-[11px] font-bold text-amber-300 flex items-center justify-between"
                    >
                      <span className="flex items-center gap-1.5">
                        <Upload className="w-3.5 h-3.5" />
                        Upload Main Image File
                      </span>
                      {mainImage !== DEFAULT_PLACEHOLDER_IMAGE && (
                        <button
                          type="button"
                          onClick={() => {
                            setMainImage(DEFAULT_PLACEHOLDER_IMAGE);
                            setImageUrlInput('');
                            setPhotoStatus('Reset to default placeholder image.');
                          }}
                          className="text-[10px] text-neutral-400 hover:text-red-400 flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          Reset
                        </button>
                      )}
                    </label>
                    <input
                      ref={mainFileInputRef}
                      id="admin-product-main-image-file"
                      type="file"
                      accept="image/*"
                      disabled={isUploadingPhoto}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) void handleMainPhotoUpload(file);
                        e.target.value = '';
                      }}
                      className="block w-full text-[11px] text-neutral-300 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-[11px] file:font-bold file:bg-amber-500 file:text-black hover:file:bg-amber-400 file:cursor-pointer cursor-pointer"
                    />
                  </div>
                </div>

                <div className="md:col-span-7 space-y-4">
                  <div>
                    <label className="text-neutral-400 font-semibold block mb-1.5">
                      Or Paste Main Photo URL
                    </label>
                    <div className="flex gap-2">
                      <div className="relative flex-1">
                        <Link2 className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={imageUrlInput}
                          onChange={(e) => setImageUrlInput(e.target.value)}
                          placeholder="https://example.com/vape-photo.jpg"
                          className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-8 pr-3 py-2 text-white placeholder-neutral-600 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleApplyMainImageUrl}
                        className="px-3.5 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-amber-400 font-bold cursor-pointer whitespace-nowrap"
                      >
                        Apply URL
                      </button>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-neutral-800 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="admin-product-gallery-files"
                        className="text-neutral-300 font-bold"
                      >
                        Extra Gallery Photos ({galleryImages.length}/8)
                      </label>
                      <button
                        type="button"
                        onClick={() => galleryFileInputRef.current?.click()}
                        disabled={isUploadingPhoto}
                        className="px-3 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-amber-300 font-bold flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Add Files
                      </button>
                    </div>

                    <input
                      ref={galleryFileInputRef}
                      id="admin-product-gallery-files"
                      type="file"
                      accept="image/*"
                      multiple
                      disabled={isUploadingPhoto}
                      onChange={(e) => {
                        void handleGalleryUpload(e.target.files);
                        e.target.value = '';
                      }}
                      className="block w-full text-[11px] text-neutral-400 bg-neutral-900 border border-neutral-800 rounded-xl p-1.5 file:mr-2.5 file:py-1 file:px-2.5 file:rounded-lg file:border-0 file:text-[11px] file:font-bold file:bg-neutral-800 file:text-amber-300 hover:file:bg-neutral-700 file:cursor-pointer cursor-pointer"
                    />

                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={galleryUrlInput}
                        onChange={(e) => setGalleryUrlInput(e.target.value)}
                        placeholder="Or paste extra gallery photo URL..."
                        className="flex-1 bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white placeholder-neutral-600 focus:outline-none focus:border-amber-500"
                      />
                      <button
                        type="button"
                        onClick={handleAddGalleryUrl}
                        className="px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-bold cursor-pointer"
                      >
                        Add
                      </button>
                    </div>

                    {galleryImages.length > 0 && (
                      <div className="grid grid-cols-4 gap-2 pt-1">
                        {galleryImages.map((imgUrl, idx) => (
                          <div
                            key={`${idx}-${imgUrl.slice(0, 24)}`}
                            className="relative aspect-square rounded-xl overflow-hidden bg-neutral-900 border border-neutral-800 group"
                          >
                            <img
                              src={imgUrl}
                              alt={`Gallery ${idx + 1}`}
                              onError={handleImageFallback}
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1 p-1">
                              <button
                                type="button"
                                onClick={() => handlePromoteGalleryToMain(idx)}
                                className="px-2 py-0.5 rounded bg-amber-500 text-black font-bold text-[10px] cursor-pointer"
                              >
                                Set Main
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setGalleryImages((prev) => prev.filter((_, i) => i !== idx))
                                }
                                className="px-2 py-0.5 rounded bg-red-600 text-white font-bold text-[10px] cursor-pointer"
                              >
                                Remove
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ==================== INFO, PRICING & INVENTORY ==================== */}
          <div className="bg-neutral-950/70 border border-neutral-800 rounded-2xl p-4 space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-2">
              <Tag className="w-4 h-4" />
              {editorMode === 'bulk'
                ? 'Step 1: Shared Brand, Series, Pricing & Default Stock'
                : 'Product Info, Pricing & Inventory'}
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div className="grid grid-cols-2 gap-3 md:col-span-2">
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Category *</label>
                  <select
                    value={category}
                    onChange={(e) => handleCategoryChange(e.target.value as Product['category'])}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2.5 text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="nicsalts">Nic Salts</option>
                    <option value="freebase">Freebase</option>
                    <option value="device">Devices</option>
                    <option value="disposable">Disposables</option>
                    <option value="coils-cartridge">Coils & Cartridge</option>
                    <option value="cotton">Cotton</option>
                  </select>
                </div>

                {editorMode === 'single' ? (
                  <div>
                    <label className="text-neutral-400 font-semibold block mb-1">SKU / Barcode</label>
                    <input
                      type="text"
                      value={sku}
                      onChange={(e) => setSku(e.target.value)}
                      placeholder="Auto if blank"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2.5 text-white font-mono placeholder-neutral-600 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="text-neutral-400 font-semibold block mb-1">
                      Series Name / Prefix (Optional)
                    </label>
                    <input
                      type="text"
                      value={bulkSeriesPrefix}
                      onChange={(e) => setBulkSeriesPrefix(e.target.value)}
                      placeholder="e.g. Super Cool / Don Juan / Freeze / Raya D3"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2.5 text-amber-300 placeholder-neutral-600 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                )}
              </div>

              <div className={editorMode === 'bulk' ? 'md:col-span-2' : ''}>
                <label className="text-neutral-400 font-semibold block mb-1">Brand *</label>
                <input
                  type="text"
                  required
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder={`Select or type ${categoryLabelMap[category]} brand...`}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              {editorMode === 'single' && (
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">
                    Product / Model / Flavor Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g. Caliburn G5 Vision / Don Juan Tabaco Dulce"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                  />
                </div>
              )}

              {/* Universal Brand Quick Select (All Categories) */}
              <div className="md:col-span-2 p-3 rounded-xl bg-neutral-900/80 border border-neutral-800 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                    Quick Select {categoryLabelMap[category]} Brands (BD • {categoryQuickBrands.length})
                  </span>
                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    {brand && (
                      <button
                        type="button"
                        onClick={() => setBrand('')}
                        className="text-[11px] text-red-400 hover:text-red-300 cursor-pointer whitespace-nowrap"
                      >
                        Clear
                      </button>
                    )}
                    <div className="relative flex-1 sm:w-52">
                      <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={brandSearch}
                        onChange={(e) => setBrandSearch(e.target.value)}
                        placeholder="Search brand..."
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-lg pl-8 pr-7 py-1 text-[11px] text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                      />
                      {brandSearch && (
                        <button
                          type="button"
                          onClick={() => setBrandSearch('')}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                <div className="max-h-28 overflow-y-auto pr-1 flex flex-wrap gap-1.5">
                  {filteredQuickBrands.map((b) => {
                    const isSelected = brand.trim().toLowerCase() === b.toLowerCase();
                    return (
                      <button
                        key={b}
                        type="button"
                        onClick={() => setBrand(b)}
                        className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                          isSelected
                            ? 'bg-amber-500 text-black border-amber-400 font-bold'
                            : 'bg-neutral-950 text-neutral-300 border-neutral-800 hover:border-amber-500/40 hover:text-white'
                        }`}
                      >
                        {isSelected ? '✓ ' : ''}
                        {b}
                      </button>
                    );
                  })}
                  {filteredQuickBrands.length === 0 && (
                    <span className="text-[11px] text-neutral-500 py-1">
                      No matching brand — type any custom brand in the Brand field above.
                    </span>
                  )}
                </div>
              </div>

              {/* Quick Select Models (Devices, Disposables, Coils & Cartridges, Cotton) */}
              {categoryQuickModels.length > 0 && (
                <div className="md:col-span-2 p-3 rounded-xl bg-neutral-900/80 border border-neutral-800 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-400">
                      {editorMode === 'bulk'
                        ? `Tap Popular ${categoryLabelMap[category]} Models to Add to Bulk List`
                        : `Quick Select Popular ${categoryLabelMap[category]} Models (Auto-fills Name & Brand)`}
                    </span>
                    <div className="relative w-full sm:w-56">
                      <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={modelSearch}
                        onChange={(e) => setModelSearch(e.target.value)}
                        placeholder="Search model..."
                        className="w-full bg-neutral-950 border border-neutral-800 rounded-lg pl-8 pr-7 py-1 text-[11px] text-white placeholder-neutral-500 focus:outline-none focus:border-cyan-500"
                      />
                      {modelSearch && (
                        <button
                          type="button"
                          onClick={() => setModelSearch('')}
                          className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white cursor-pointer"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="max-h-32 overflow-y-auto pr-1 flex flex-wrap gap-1.5">
                    {filteredQuickModels.map((preset) => {
                      const isSelected =
                        editorMode === 'bulk'
                          ? bulkRows.some(
                              (r) => r.variantName.trim().toLowerCase() === preset.name.toLowerCase()
                            )
                          : name.trim().toLowerCase() === preset.name.toLowerCase();
                      return (
                        <button
                          key={`${preset.brand}-${preset.name}`}
                          type="button"
                          onClick={() => handleSelectQuickModel(preset)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-cyan-500 text-black border-cyan-400 font-bold'
                              : 'bg-neutral-950 text-neutral-300 border-neutral-800 hover:border-cyan-500/40 hover:text-white'
                          }`}
                        >
                          {isSelected ? '✓ ' : editorMode === 'bulk' ? '+ ' : ''}
                          {preset.name}
                          <span
                            className={`ml-1.5 text-[10px] ${
                              isSelected ? 'text-black/70' : 'text-neutral-500'
                            }`}
                          >
                            ({preset.brand})
                          </span>
                        </button>
                      );
                    })}
                    {filteredQuickModels.length === 0 && (
                      <span className="text-[11px] text-neutral-500 py-1">
                        No matching model — type any custom name.
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div>
                <label className="text-neutral-400 font-semibold block mb-1">
                  {editorMode === 'bulk' ? 'Default Price (৳) *' : 'Selling Price (৳) *'}
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={price}
                  onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2.5 text-amber-400 font-mono font-bold focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-neutral-400 font-semibold block mb-1">
                  Old / Strike Price (৳)
                </label>
                <input
                  type="number"
                  min="0"
                  value={originalPrice}
                  onChange={(e) => setOriginalPrice(e.target.value)}
                  placeholder="Optional"
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2.5 text-neutral-300 font-mono focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-neutral-400 font-semibold block mb-1">
                  {editorMode === 'bulk' ? 'Default Cost (৳)' : 'Buying Cost (৳)'}
                </label>
                <input
                  type="number"
                  min="0"
                  value={costPrice}
                  onChange={(e) => setCostPrice(parseFloat(e.target.value) || 0)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2.5 text-cyan-400 font-mono font-bold focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-neutral-400 font-semibold block mb-1">
                  {editorMode === 'bulk' ? 'Default Stock *' : 'Stock Qty *'}
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={stockCount}
                  onChange={(e) => {
                    const val = parseInt(e.target.value, 10) || 0;
                    setStockCount(val);
                    setInStock(val > 0);
                  }}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2.5 text-white font-mono font-bold focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-neutral-400 font-semibold block mb-1">Low Alert Qty</label>
                <input
                  type="number"
                  min="0"
                  value={minStockAlert}
                  onChange={(e) => setMinStockAlert(parseInt(e.target.value, 10) || 0)}
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2.5 text-neutral-300 font-mono focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-neutral-800">
              <div className="flex items-center gap-4 text-[11px]">
                <span className="text-neutral-400">
                  Profit / unit:{' '}
                  <strong className={netProfitPerUnit >= 0 ? 'text-emerald-400' : 'text-red-400'}>
                    ৳{netProfitPerUnit.toLocaleString()}
                  </strong>
                </span>
                <span className="text-neutral-400">
                  Margin:{' '}
                  <strong className="text-emerald-400">{marginPercent}%</strong>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setInStock(!inStock)}
                  className={`px-3 py-1.5 rounded-xl font-bold border flex items-center gap-1.5 cursor-pointer ${
                    inStock
                      ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                      : 'bg-neutral-900 border-neutral-800 text-neutral-400'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" />
                  In Stock
                </button>
                <button
                  type="button"
                  onClick={() => setIsBestSeller(!isBestSeller)}
                  className={`px-3 py-1.5 rounded-xl font-bold border flex items-center gap-1.5 cursor-pointer ${
                    isBestSeller
                      ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                      : 'bg-neutral-900 border-neutral-800 text-neutral-400'
                  }`}
                >
                  <Star className="w-3.5 h-3.5" />
                  Best Seller Badge
                </button>
                <button
                  type="button"
                  onClick={() => setIsNewArrival(!isNewArrival)}
                  className={`px-3 py-1.5 rounded-xl font-bold border flex items-center gap-1.5 cursor-pointer ${
                    isNewArrival
                      ? 'bg-purple-500/20 border-purple-500/40 text-purple-300'
                      : 'bg-neutral-900 border-neutral-800 text-neutral-400'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  New Arrival Badge
                </button>
              </div>
            </div>
          </div>

          {/* ==================== BULK PRODUCTS LIST (BULK MODE ONLY) ==================== */}
          {editorMode === 'bulk' && (
            <div className="bg-neutral-950/80 border border-amber-500/40 rounded-2xl p-4 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-2">
                    <CopyPlus className="w-4 h-4" />
                    Step 2: Add All Flavors / Models in This Series ({validBulkRows.length} ready)
                  </h4>
                  <p className="text-[11px] text-neutral-400 mt-0.5">
                    Every row inherits the Brand, Series Prefix, Price, Cost, Stock & Category Specs
                    above — leave row overrides blank to use defaults.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    disabled={isUploadingPhoto}
                    onClick={() => bulkPhotosInputRef.current?.click()}
                    className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-[11px] flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    Bulk Upload Photos (Auto-Creates Rows)
                  </button>
                  <input
                    ref={bulkPhotosInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    disabled={isUploadingPhoto}
                    onChange={(e) => {
                      void handleBulkMultiPhotoUpload(e.target.files);
                      e.target.value = '';
                    }}
                    className="hidden"
                  />
                </div>
              </div>

              {/* Quick Paste Multiple Names */}
              <div className="p-3 rounded-xl bg-neutral-900/90 border border-neutral-800 space-y-2">
                <label className="text-[11px] font-bold text-neutral-300 flex items-center gap-1.5">
                  <ListPlus className="w-3.5 h-3.5 text-amber-400" />
                  Quick Paste Multiple Flavors / Models (one per line or comma-separated)
                </label>
                <div className="flex flex-col sm:flex-row gap-2">
                  <textarea
                    rows={2}
                    value={bulkQuickPasteText}
                    onChange={(e) => setBulkQuickPasteText(e.target.value)}
                    placeholder="e.g.&#10;Mango Ice&#10;Watermelon Ice&#10;Green Apple&#10;Grape Mint"
                    className="flex-1 bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-amber-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddBulkPastedNames}
                    className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-amber-300 font-bold text-xs cursor-pointer whitespace-nowrap self-end sm:self-stretch"
                  >
                    + Add to List
                  </button>
                </div>
              </div>

              {/* Bulk Rows */}
              <div className="space-y-2.5">
                {bulkRows.map((row, idx) => {
                  const previewFullName = formatBulkFullName(row.variantName);
                  return (
                    <div
                      key={row.rowId}
                      className="p-3 rounded-xl bg-neutral-900 border border-neutral-800 space-y-2.5"
                    >
                      <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
                        <span className="w-6 h-6 rounded-lg bg-neutral-950 border border-neutral-800 text-neutral-400 font-mono font-bold text-[11px] flex items-center justify-center flex-shrink-0">
                          {idx + 1}
                        </span>

                        <img
                          src={row.image || mainImage || DEFAULT_PLACEHOLDER_IMAGE}
                          alt={row.variantName || `Item ${idx + 1}`}
                          onError={handleImageFallback}
                          className="w-11 h-11 rounded-lg object-cover border border-neutral-700 bg-neutral-950 flex-shrink-0"
                        />

                        <div className="flex-1 min-w-[180px]">
                          <input
                            type="text"
                            value={row.variantName}
                            onChange={(e) =>
                              handleUpdateBulkRow(row.rowId, { variantName: e.target.value })
                            }
                            placeholder="Flavor or Model Name (e.g. Mango Freeze)"
                            className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                          />
                          {bulkSeriesPrefix.trim() && previewFullName && (
                            <span className="text-[10px] text-amber-400/90 mt-0.5 block truncate">
                              Will save as: <strong>{previewFullName}</strong>
                            </span>
                          )}
                        </div>

                        <label className="px-2.5 py-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-bold text-[11px] flex items-center gap-1 cursor-pointer whitespace-nowrap">
                          <Upload className="w-3.5 h-3.5" />
                          Photo
                          <input
                            type="file"
                            accept="image/*"
                            disabled={isUploadingPhoto}
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) void handleBulkRowPhotoUpload(row.rowId, file);
                              e.target.value = '';
                            }}
                            className="hidden"
                          />
                        </label>

                        <button
                          type="button"
                          onClick={() => handleRemoveBulkRow(row.rowId)}
                          title="Remove row"
                          className="p-2 rounded-lg bg-neutral-950 hover:bg-red-500/20 text-neutral-400 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 pl-0 sm:pl-8">
                        <input
                          type="text"
                          value={row.image.startsWith('data:') ? '' : row.image}
                          onChange={(e) =>
                            handleUpdateBulkRow(row.rowId, { image: e.target.value })
                          }
                          placeholder={
                            row.image.startsWith('data:')
                              ? 'Photo ready (or paste URL)'
                              : 'Photo URL (optional)'
                          }
                          className="col-span-2 bg-neutral-950 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-[11px] text-white placeholder-neutral-600 focus:outline-none focus:border-amber-500"
                        />

                        <input
                          type="number"
                          min="0"
                          value={row.priceOverride}
                          onChange={(e) =>
                            handleUpdateBulkRow(row.rowId, { priceOverride: e.target.value })
                          }
                          placeholder={`Price (৳${price})`}
                          className="bg-neutral-950 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-[11px] font-mono text-amber-300 placeholder-neutral-600 focus:outline-none focus:border-amber-500"
                        />

                        <input
                          type="number"
                          min="0"
                          value={row.stockOverride}
                          onChange={(e) =>
                            handleUpdateBulkRow(row.rowId, { stockOverride: e.target.value })
                          }
                          placeholder={`Stock (${stockCount})`}
                          className="bg-neutral-950 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-[11px] font-mono text-white placeholder-neutral-600 focus:outline-none focus:border-amber-500"
                        />

                        {(category === 'nicsalts' ||
                          category === 'freebase' ||
                          category === 'disposable') ? (
                          <select
                            value={row.flavorProfileOverride}
                            onChange={(e) =>
                              handleUpdateBulkRow(row.rowId, {
                                flavorProfileOverride: e.target.value as '' | FlavorProfile
                              })
                            }
                            className="bg-neutral-950 border border-neutral-800 rounded-lg px-2 py-1.5 text-[11px] text-neutral-200 focus:outline-none focus:border-amber-500"
                          >
                            <option value="">Profile: {flavorProfile}</option>
                            {FLAVOR_PROFILES.map((fp) => (
                              <option key={fp} value={fp}>
                                {fp}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            value={row.skuOverride}
                            onChange={(e) =>
                              handleUpdateBulkRow(row.rowId, { skuOverride: e.target.value })
                            }
                            placeholder="SKU (auto)"
                            className="bg-neutral-950 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-[11px] font-mono text-neutral-300 placeholder-neutral-600 focus:outline-none focus:border-amber-500"
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setBulkRows((prev) => [...prev, createEmptyBulkRow()])}
                  className="px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-amber-400 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Another Product Row
                </button>

                <label className="flex items-center gap-2 text-[11px] text-neutral-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bulkAutoGenerateDesc}
                    onChange={(e) => setBulkAutoGenerateDesc(e.target.checked)}
                    className="rounded border-neutral-700 bg-neutral-900 text-amber-500"
                  />
                  Auto-generate tailored description for each product
                </label>
              </div>
            </div>
          )}

          {/* ==================== DESCRIPTION & HIGHLIGHTS ==================== */}
          <div className="bg-neutral-950/70 border border-neutral-800 rounded-2xl p-4 space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-amber-400">
              {editorMode === 'bulk'
                ? 'Shared Product Highlights & Fallback Description'
                : 'Description & Product Highlights'}
            </h4>

            {(editorMode === 'single' || !bulkAutoGenerateDesc) && (
              <div>
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <label className="text-neutral-400 font-semibold">
                    {editorMode === 'bulk' ? 'Shared Description (Used for All Rows)' : 'Full Description'}
                  </label>
                  {editorMode === 'single' && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={handleAutoGenerateDescription}
                        className="px-3 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-neutral-200 font-bold text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <Wand2 className="w-3.5 h-3.5 text-amber-400" />
                        Quick Template
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleAIGenerateDescription()}
                        disabled={isGeneratingAIDesc}
                        className="px-3 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-bold text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {isGeneratingAIDesc ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Sparkles className="w-3.5 h-3.5" />
                        )}
                        {isGeneratingAIDesc ? 'Writing...' : 'AI Write'}
                      </button>
                    </div>
                  )}
                </div>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Write flavor notes, device highlights, coil info — or click Quick Template / AI Write..."
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-3 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                />
              </div>
            )}

            <div className="space-y-2">
              <label className="text-neutral-400 font-semibold block">
                Key Features / Bullet Points
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newFeature}
                  onChange={(e) => setNewFeature(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleAddFeature();
                    }
                  }}
                  placeholder="Add a feature (e.g. Leak-proof top-fill pod)..."
                  className="flex-1 bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white placeholder-neutral-600 focus:outline-none focus:border-amber-500"
                />
                <button
                  type="button"
                  onClick={handleAddFeature}
                  className="px-3.5 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-amber-400 font-bold cursor-pointer flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add
                </button>
              </div>

              {features.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {features.map((feat, idx) => (
                    <span
                      key={`${idx}-${feat}`}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-700 text-neutral-200 text-[11px]"
                    >
                      <span>{feat}</span>
                      <button
                        type="button"
                        onClick={() => setFeatures((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-neutral-500 hover:text-red-400 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* ==================== CATEGORY SPECIFICATIONS ==================== */}
          <div className="bg-neutral-950/70 border border-neutral-800 rounded-2xl p-4 space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-2">
              <Layers className="w-4 h-4" />
              {editorMode === 'bulk'
                ? `Step 3: Shared Category Specifications (${categoryLabelMap[category]})`
                : `Category Specifications (${categoryLabelMap[category]})`}
            </h4>

            {/* ---------- NIC SALTS & FREEBASE ---------- */}
            {(category === 'nicsalts' || category === 'freebase') && (
              <div className="space-y-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <label className="text-neutral-400 font-semibold">
                      Available Nicotine Strengths
                    </label>
                    <div className="flex flex-wrap items-center gap-1.5">
                      {category === 'freebase' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setStrengthOptions(['3mg', '6mg'])}
                            className="px-2 py-0.5 rounded-md bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-[10px] font-semibold text-amber-300 cursor-pointer"
                          >
                            3 / 6mg
                          </button>
                          <button
                            type="button"
                            onClick={() => setStrengthOptions(['3mg', '6mg', '12mg'])}
                            className="px-2 py-0.5 rounded-md bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-[10px] font-semibold text-amber-300 cursor-pointer"
                          >
                            3 / 6 / 12mg
                          </button>
                          <button
                            type="button"
                            onClick={() => setStrengthOptions(['6mg', '12mg'])}
                            className="px-2 py-0.5 rounded-md bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-[10px] font-semibold text-amber-300 cursor-pointer"
                          >
                            6 / 12mg
                          </button>
                          <button
                            type="button"
                            onClick={() => setStrengthOptions(['0mg', '3mg', '6mg'])}
                            className="px-2 py-0.5 rounded-md bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-[10px] font-semibold text-amber-300 cursor-pointer"
                          >
                            0 / 3 / 6mg
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => setStrengthOptions(['35mg', '50mg'])}
                            className="px-2 py-0.5 rounded-md bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-[10px] font-semibold text-amber-300 cursor-pointer"
                          >
                            35 / 50mg
                          </button>
                          <button
                            type="button"
                            onClick={() => setStrengthOptions(['25mg', '35mg', '50mg'])}
                            className="px-2 py-0.5 rounded-md bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-[10px] font-semibold text-amber-300 cursor-pointer"
                          >
                            25 / 35 / 50mg
                          </button>
                          <button
                            type="button"
                            onClick={() => setStrengthOptions(['20mg', '30mg', '50mg'])}
                            className="px-2 py-0.5 rounded-md bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-[10px] font-semibold text-amber-300 cursor-pointer"
                          >
                            20 / 30 / 50mg
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {ALL_STRENGTHS.map((s) => {
                      const active = strengthOptions.includes(s);
                      return (
                        <button
                          key={s}
                          type="button"
                          onClick={() => toggleStrength(s)}
                          className={`px-2.5 py-1 rounded-lg font-mono font-bold border cursor-pointer ${
                            active
                              ? 'bg-amber-500 text-black border-amber-400'
                              : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                          }`}
                        >
                          {s}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-neutral-400 font-semibold block mb-1">Bottle Size</label>
                    <input
                      type="text"
                      value={bottleSize}
                      onChange={(e) => setBottleSize(e.target.value)}
                      placeholder="e.g. 30ml / 100ml / 120ml"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                    />
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {activeBottleSizes.map((size) => {
                        const isSelected = bottleSize.trim().toLowerCase() === size.toLowerCase();
                        return (
                          <button
                            key={size}
                            type="button"
                            onClick={() => setBottleSize(size)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-amber-500 text-black border-amber-400'
                                : 'bg-neutral-900 text-neutral-300 border-neutral-800 hover:border-amber-500/40 hover:text-white'
                            }`}
                          >
                            {size}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="text-neutral-400 font-semibold block mb-1">VG / PG Ratio</label>
                    <input
                      type="text"
                      value={vgPgRatio}
                      onChange={(e) => setVgPgRatio(e.target.value)}
                      placeholder="e.g. 50/50, 60/40, 70/30, 80/20"
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                    />
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {ELIQUID_VG_PG_RATIOS.map((ratio) => {
                        const isSelected = vgPgRatio.trim() === ratio;
                        return (
                          <button
                            key={ratio}
                            type="button"
                            onClick={() => setVgPgRatio(ratio)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold border transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-amber-500 text-black border-amber-400'
                                : 'bg-neutral-900 text-neutral-300 border-neutral-800 hover:border-amber-500/40 hover:text-white'
                            }`}
                          >
                            {ratio}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="text-neutral-400 font-semibold block mb-1">
                      {editorMode === 'bulk' ? 'Default Flavor Profile' : 'Flavor Profile'}
                    </label>
                    <select
                      value={flavorProfile}
                      onChange={(e) => setFlavorProfile(e.target.value as FlavorProfile)}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                    >
                      {FLAVOR_PROFILES.map((fp) => (
                        <option key={fp} value={fp}>
                          {fp}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-neutral-400 font-semibold">
                      Flavor Notes (comma-separated)
                    </label>
                    {selectedFlavorNotes.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setFlavorNotesText('')}
                        className="text-[11px] text-red-400 hover:text-red-300 cursor-pointer"
                      >
                        Clear Notes
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={flavorNotesText}
                    onChange={(e) => setFlavorNotesText(e.target.value)}
                    placeholder="e.g. Sweet Mango, Cool Menthol, Vanilla Custard"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_FLAVOR_NOTES.map((note) => {
                      const isSelected = selectedFlavorNotes.some(
                        (item) => item.toLowerCase() === note.toLowerCase()
                      );
                      return (
                        <button
                          key={note}
                          type="button"
                          onClick={() =>
                            toggleCommaListItem(flavorNotesText, setFlavorNotesText, note)
                          }
                          className={`px-2 py-0.5 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                              : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                          }`}
                        >
                          {isSelected ? '✓ ' : '+ '}
                          {note}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ---------- DEVICES ---------- */}
            {category === 'device' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Device Type</label>
                  <select
                    value={deviceType}
                    onChange={(e) =>
                      setDeviceType(e.target.value as NonNullable<Product['deviceType']>)
                    }
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="Pod System">Pod System</option>
                    <option value="Pod Mod">Pod Mod</option>
                    <option value="Box Mod Kit">Box Mod Kit</option>
                    <option value="Starter Kit">Starter Kit</option>
                  </select>
                </div>

                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Battery Capacity</label>
                  <input
                    type="text"
                    value={batteryCapacity}
                    onChange={(e) => setBatteryCapacity(e.target.value)}
                    placeholder="e.g. 1200mAh"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {QUICK_BATTERY_CAPACITIES.map((bat) => {
                      const active = batteryCapacity.trim().toLowerCase() === bat.toLowerCase();
                      return (
                        <button
                          key={bat}
                          type="button"
                          onClick={() => setBatteryCapacity(bat)}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold border cursor-pointer ${
                            active
                              ? 'bg-amber-500 text-black border-amber-400'
                              : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                          }`}
                        >
                          {bat}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Max Wattage</label>
                  <input
                    type="text"
                    value={maxWattage}
                    onChange={(e) => setMaxWattage(e.target.value)}
                    placeholder="e.g. 30W"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {QUICK_MAX_WATTAGES.map((watt) => {
                      const active = maxWattage.trim().toLowerCase() === watt.toLowerCase();
                      return (
                        <button
                          key={watt}
                          type="button"
                          onClick={() => setMaxWattage(watt)}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-semibold border cursor-pointer ${
                            active
                              ? 'bg-amber-500 text-black border-amber-400'
                              : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                          }`}
                        >
                          {watt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Charging Port</label>
                  <input
                    type="text"
                    value={chargingPort}
                    onChange={(e) => setChargingPort(e.target.value)}
                    placeholder="e.g. Type-C 5V/2A"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {QUICK_CHARGING_PORTS.map((port) => {
                      const active = chargingPort.trim().toLowerCase() === port.toLowerCase();
                      return (
                        <button
                          key={port}
                          type="button"
                          onClick={() => setChargingPort(port)}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border cursor-pointer ${
                            active
                              ? 'bg-amber-500 text-black border-amber-400'
                              : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                          }`}
                        >
                          {port}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="text-neutral-400 font-semibold block mb-1">Screen Display</label>
                  <input
                    type="text"
                    value={screenDisplay}
                    onChange={(e) => setScreenDisplay(e.target.value)}
                    placeholder="e.g. 0.42 inch OLED or None / LED Indicator"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {QUICK_SCREEN_DISPLAYS.map((disp) => {
                      const active = screenDisplay.trim().toLowerCase() === disp.toLowerCase();
                      return (
                        <button
                          key={disp}
                          type="button"
                          onClick={() => setScreenDisplay(disp)}
                          className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border cursor-pointer ${
                            active
                              ? 'bg-amber-500 text-black border-amber-400'
                              : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                          }`}
                        >
                          {disp}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Color Options + Quick Select Colors */}
                <div className="sm:col-span-2 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-neutral-400 font-semibold">
                      Color Options (comma-separated)
                    </label>
                    {selectedColors.length > 0 && (
                      <button
                        type="button"
                        onClick={() => handleColorOptionsChange('')}
                        className="text-[11px] text-red-400 hover:text-red-300 cursor-pointer"
                      >
                        Clear Colors
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={colorOptionsText}
                    onChange={(e) => handleColorOptionsChange(e.target.value)}
                    placeholder="e.g. Space Black, Chili Red, Basalt Grey, Ice Blue"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />

                  <div className="p-3 rounded-xl bg-neutral-900/80 border border-neutral-800 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                        Quick Select Device Colors ({QUICK_DEVICE_COLORS.length})
                      </span>
                      <div className="relative w-full sm:w-48">
                        <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={colorSearch}
                          onChange={(e) => setColorSearch(e.target.value)}
                          placeholder="Search color..."
                          className="w-full bg-neutral-950 border border-neutral-800 rounded-lg pl-8 pr-7 py-1 text-[11px] text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                        />
                        {colorSearch && (
                          <button
                            type="button"
                            onClick={() => setColorSearch('')}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="max-h-28 overflow-y-auto pr-1 flex flex-wrap gap-1.5">
                      {filteredQuickColors.map((col) => {
                        const isSelected = selectedColors.some(
                          (c) => c.toLowerCase() === col.toLowerCase()
                        );
                        return (
                          <button
                            key={col}
                            type="button"
                            onClick={() => toggleQuickColor(col)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                                : 'bg-neutral-950 text-neutral-300 border-neutral-800 hover:border-neutral-700 hover:text-white'
                            }`}
                          >
                            {isSelected ? '✓ ' : '+ '}
                            {col}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {editorMode === 'single' && selectedColors.length > 0 && (
                  <div className="sm:col-span-2 p-3 rounded-xl bg-neutral-900/90 border border-neutral-800 space-y-2.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-amber-400 block">
                      Color Stock & Photos (Enter 0 in Stock for out-of-stock colors)
                    </label>
                    <div className="space-y-2">
                      {selectedColors.map((color) => {
                        const currentColorImg = colorImagesMap[color] || '';
                        const currentStock = colorStockMap[color];
                        return (
                          <div
                            key={color}
                            className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 p-2 rounded-lg bg-neutral-950 border border-neutral-800"
                          >
                            <img
                              src={currentColorImg || mainImage}
                              alt={color}
                              onError={handleImageFallback}
                              className="w-10 h-10 rounded-lg object-cover border border-neutral-700 flex-shrink-0"
                            />
                            <span className="text-xs font-bold text-white min-w-[95px] truncate">
                              {color}
                            </span>
                            <input
                              type="number"
                              min="0"
                              value={typeof currentStock === 'number' ? currentStock : ''}
                              onChange={(e) => {
                                const raw = e.target.value;
                                setColorStockMap((prev) => {
                                  const next = { ...prev };
                                  if (raw === '') {
                                    delete next[color];
                                  } else {
                                    next[color] = Math.max(0, parseInt(raw, 10) || 0);
                                  }
                                  const entries = Object.values(next);
                                  if (entries.length > 0) {
                                    const sum = entries.reduce(
                                      (acc, n) => acc + Math.max(0, Number(n) || 0),
                                      0
                                    );
                                    setStockCount(sum);
                                    setInStock(sum > 0);
                                  }
                                  return next;
                                });
                              }}
                              placeholder="Stock"
                              title="Enter 0 if this color is out of stock"
                              className={`w-20 bg-neutral-900 border rounded-lg px-2 py-1.5 text-xs font-mono placeholder-neutral-600 focus:outline-none focus:border-amber-500 ${
                                currentStock === 0
                                  ? 'border-red-500/60 text-red-400 font-bold'
                                  : 'border-neutral-800 text-amber-300'
                              }`}
                            />
                            <input
                              type="text"
                              value={currentColorImg.startsWith('data:') ? '' : currentColorImg}
                              onChange={(e) =>
                                setColorImagesMap((prev) => ({
                                  ...prev,
                                  [color]: e.target.value
                                }))
                              }
                              placeholder={
                                currentColorImg.startsWith('data:')
                                  ? 'Uploaded photo ready (or paste URL to replace)'
                                  : `Paste ${color} photo URL...`
                              }
                              className="flex-1 min-w-[140px] bg-neutral-900 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-amber-500"
                            />
                            <label className="px-2.5 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-[11px] flex items-center gap-1 cursor-pointer whitespace-nowrap">
                              <Upload className="w-3 h-3" />
                              Upload
                              <input
                                type="file"
                                accept="image/*"
                                disabled={isUploadingPhoto}
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) void handleColorPhotoUpload(color, file);
                                  e.target.value = '';
                                }}
                                className="hidden"
                              />
                            </label>
                            {currentColorImg && (
                              <button
                                type="button"
                                onClick={() =>
                                  setColorImagesMap((prev) => {
                                    const copy = { ...prev };
                                    delete copy[color];
                                    return copy;
                                  })
                                }
                                title="Remove color photo"
                                className="p-1.5 rounded-lg bg-neutral-900 hover:bg-red-500/20 text-neutral-400 hover:text-red-400 cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="sm:col-span-2">
                  <label className="text-neutral-400 font-semibold block mb-1">
                    Compatible Pod/Coil Series (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={compatibleSeriesText}
                    onChange={(e) => setCompatibleSeriesText(e.target.value)}
                    placeholder="e.g. Caliburn G3 / GPP Pod, Vaporesso XROS Series Pod"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />

                  <div className="mt-2.5 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                        Quick Select Compatible Pods / Coils
                      </span>
                      {selectedCompatibleSeries.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setCompatibleSeriesText('')}
                          className="text-[11px] text-red-400 hover:text-red-300 cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_COMPATIBLE_POD_SERIES.map((series) => {
                        const isSelected = selectedCompatibleSeries.some(
                          (item) => item.toLowerCase() === series.toLowerCase()
                        );
                        return (
                          <button
                            key={series}
                            type="button"
                            onClick={() =>
                              toggleCommaListItem(
                                compatibleSeriesText,
                                setCompatibleSeriesText,
                                series
                              )
                            }
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                                : 'bg-neutral-900 text-neutral-300 border-neutral-800 hover:border-neutral-700 hover:text-white'
                            }`}
                          >
                            {isSelected ? '✓ ' : '+ '}
                            {series}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ---------- DISPOSABLES ---------- */}
            {category === 'disposable' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Puff Count</label>
                  <input
                    type="number"
                    value={puffCount}
                    onChange={(e) => setPuffCount(e.target.value)}
                    placeholder="e.g. 25000"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-amber-500"
                  />
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {QUICK_PUFF_COUNTS.map((p) => {
                      const active = puffCount.trim() === p;
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() => setPuffCount(p)}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border cursor-pointer ${
                            active
                              ? 'bg-amber-500 text-black border-amber-400'
                              : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                          }`}
                        >
                          {Number(p) >= 1000 ? `${Number(p) / 1000}K` : p}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">E-Liquid Capacity</label>
                  <input
                    type="text"
                    value={eLiquidCapacity}
                    onChange={(e) => setELiquidCapacity(e.target.value)}
                    placeholder="e.g. 18ml"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {QUICK_DISPOSABLE_CAPACITIES.map((cap) => {
                      const active = eLiquidCapacity.trim().toLowerCase() === cap.toLowerCase();
                      return (
                        <button
                          key={cap}
                          type="button"
                          onClick={() => setELiquidCapacity(cap)}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border cursor-pointer ${
                            active
                              ? 'bg-amber-500 text-black border-amber-400'
                              : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                          }`}
                        >
                          {cap}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Coil Type</label>
                  <input
                    type="text"
                    value={coilType}
                    onChange={(e) => setCoilType(e.target.value)}
                    placeholder="e.g. Dual Mesh Coil"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {QUICK_DISPOSABLE_COIL_TYPES.map((ct) => {
                      const active = coilType.trim().toLowerCase() === ct.toLowerCase();
                      return (
                        <button
                          key={ct}
                          type="button"
                          onClick={() => setCoilType(ct)}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border cursor-pointer ${
                            active
                              ? 'bg-amber-500 text-black border-amber-400'
                              : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                          }`}
                        >
                          {ct}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Nicotine Percentage</label>
                  <input
                    type="text"
                    value={nicotinePercentage}
                    onChange={(e) => setNicotinePercentage(e.target.value)}
                    placeholder="e.g. 5% (50mg)"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {QUICK_DISPOSABLE_NIC_PERCENT.map((nic) => {
                      const active = nicotinePercentage.trim().toLowerCase() === nic.toLowerCase();
                      return (
                        <button
                          key={nic}
                          type="button"
                          onClick={() => setNicotinePercentage(nic)}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border cursor-pointer ${
                            active
                              ? 'bg-amber-500 text-black border-amber-400'
                              : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                          }`}
                        >
                          {nic}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">
                    {editorMode === 'bulk' ? 'Default Flavor Profile' : 'Flavor Profile'}
                  </label>
                  <select
                    value={flavorProfile}
                    onChange={(e) => setFlavorProfile(e.target.value as FlavorProfile)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  >
                    {FLAVOR_PROFILES.map((fp) => (
                      <option key={fp} value={fp}>
                        {fp}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-neutral-400 font-semibold">
                      Flavor Notes (comma-separated)
                    </label>
                    {selectedFlavorNotes.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setFlavorNotesText('')}
                        className="text-[11px] text-red-400 hover:text-red-300 cursor-pointer"
                      >
                        Clear Notes
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={flavorNotesText}
                    onChange={(e) => setFlavorNotesText(e.target.value)}
                    placeholder="e.g. Blue Razz, Cool Menthol"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {QUICK_FLAVOR_NOTES.map((note) => {
                      const isSelected = selectedFlavorNotes.some(
                        (item) => item.toLowerCase() === note.toLowerCase()
                      );
                      return (
                        <button
                          key={note}
                          type="button"
                          onClick={() =>
                            toggleCommaListItem(flavorNotesText, setFlavorNotesText, note)
                          }
                          className={`px-2 py-0.5 rounded-md text-[11px] font-medium border transition-colors cursor-pointer ${
                            isSelected
                              ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                              : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                          }`}
                        >
                          {isSelected ? '✓ ' : '+ '}
                          {note}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* ---------- COILS & CARTRIDGES ---------- */}
            {category === 'coils-cartridge' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-neutral-400 font-semibold">
                      Resistance Options (comma-separated)
                    </label>
                    {selectedResistances.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setResistanceText('')}
                        className="text-[11px] text-red-400 hover:text-red-300 cursor-pointer"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={resistanceText}
                    onChange={(e) => setResistanceText(e.target.value)}
                    placeholder="e.g. 0.4Ω, 0.6Ω, 0.8Ω, 1.2Ω"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {QUICK_RESISTANCES.map((res) => {
                      const isSelected = selectedResistances.some(
                        (r) => r.toLowerCase() === res.toLowerCase()
                      );
                      return (
                        <button
                          key={res}
                          type="button"
                          onClick={() =>
                            toggleCommaListItem(resistanceText, setResistanceText, res)
                          }
                          className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-bold border cursor-pointer ${
                            isSelected
                              ? 'bg-amber-500 text-black border-amber-400'
                              : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                          }`}
                        >
                          {res}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Pack Size</label>
                  <input
                    type="text"
                    value={packSize}
                    onChange={(e) => setPackSize(e.target.value)}
                    placeholder="e.g. Pack of 4 Pods"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {QUICK_PACK_SIZES.map((ps) => {
                      const active = packSize.trim().toLowerCase() === ps.toLowerCase();
                      return (
                        <button
                          key={ps}
                          type="button"
                          onClick={() => setPackSize(ps)}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border cursor-pointer ${
                            active
                              ? 'bg-amber-500 text-black border-amber-400'
                              : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                          }`}
                        >
                          {ps}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="text-neutral-400 font-semibold block mb-1">
                    Compatible Devices (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={compatibleDevicesText}
                    onChange={(e) => setCompatibleDevicesText(e.target.value)}
                    placeholder="e.g. Vaporesso XROS 3, XROS 4, XROS 5, XROS Pro"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />

                  <div className="mt-2.5 space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-neutral-400">
                        Quick Select Compatible Devices
                      </span>
                      {selectedCompatibleDevices.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setCompatibleDevicesText('')}
                          className="text-[11px] text-red-400 hover:text-red-300 cursor-pointer"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_COMPATIBLE_DEVICES.map((device) => {
                        const isSelected = selectedCompatibleDevices.some(
                          (item) => item.toLowerCase() === device.toLowerCase()
                        );
                        return (
                          <button
                            key={device}
                            type="button"
                            onClick={() =>
                              toggleCommaListItem(
                                compatibleDevicesText,
                                setCompatibleDevicesText,
                                device
                              )
                            }
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                                : 'bg-neutral-900 text-neutral-300 border-neutral-800 hover:border-neutral-700 hover:text-white'
                            }`}
                          >
                            {isSelected ? '✓ ' : '+ '}
                            {device}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* ---------- COTTON ---------- */}
            {category === 'cotton' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Cotton Type</label>
                  <input
                    type="text"
                    value={cottonType}
                    onChange={(e) => setCottonType(e.target.value)}
                    placeholder="e.g. 100% Organic Cotton"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {QUICK_COTTON_TYPES.map((ct) => {
                      const active = cottonType.trim().toLowerCase() === ct.toLowerCase();
                      return (
                        <button
                          key={ct}
                          type="button"
                          onClick={() => setCottonType(ct)}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border cursor-pointer ${
                            active
                              ? 'bg-amber-500 text-black border-amber-400'
                              : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                          }`}
                        >
                          {ct}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Wicking Speed</label>
                  <input
                    type="text"
                    value={wickingSpeed}
                    onChange={(e) => setWickingSpeed(e.target.value)}
                    placeholder="e.g. Ultra Fast"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {QUICK_WICKING_SPEEDS.map((ws) => {
                      const active = wickingSpeed.trim().toLowerCase() === ws.toLowerCase();
                      return (
                        <button
                          key={ws}
                          type="button"
                          onClick={() => setWickingSpeed(ws)}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border cursor-pointer ${
                            active
                              ? 'bg-amber-500 text-black border-amber-400'
                              : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                          }`}
                        >
                          {ws}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Heat Resistance</label>
                  <input
                    type="text"
                    value={heatResistance}
                    onChange={(e) => setHeatResistance(e.target.value)}
                    placeholder="e.g. Dry-Hit Resistant"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                  <div className="flex flex-wrap gap-1 mt-1.5">
                    {QUICK_HEAT_RESISTANCES.map((hr) => {
                      const active = heatResistance.trim().toLowerCase() === hr.toLowerCase();
                      return (
                        <button
                          key={hr}
                          type="button"
                          onClick={() => setHeatResistance(hr)}
                          className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border cursor-pointer ${
                            active
                              ? 'bg-amber-500 text-black border-amber-400'
                              : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:text-white'
                          }`}
                        >
                          {hr}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer Submit */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-neutral-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isUploadingPhoto || (editorMode === 'bulk' && validBulkRows.length === 0)}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-black flex items-center gap-2 shadow-lg shadow-amber-500/20 cursor-pointer disabled:opacity-50"
            >
              {editorMode === 'bulk' ? (
                <>
                  <CopyPlus className="w-4 h-4" />
                  Add {validBulkRows.length} Product{validBulkRows.length === 1 ? '' : 's'} to Store
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  {isNew ? 'Add Product to Store' : 'Save Product Changes'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
