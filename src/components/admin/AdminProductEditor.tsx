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
  Search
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

const ALL_STRENGTHS: NicotineStrength[] = [
  '0mg', '3mg', '6mg', '12mg', '18mg', '20mg', '25mg', '30mg', '35mg', '50mg'
];

const FLAVOR_PROFILES: FlavorProfile[] = [
  'Icy Fruit',
  'Fruit (Non-Ice)',
  'Classic Tobacco',
  'Dessert & Bakery',
  'Cream & Custard',
  'Mint & Menthol',
  'Beverage & Energy',
  'Berry Blend',
  'Tropical',
  'Candy & Sweet'
];

const QUICK_ELIQUID_BRANDS_BD = [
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
  'Pod Salt',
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
];

const FREEBASE_BOTTLE_SIZES = ['60ml', '100ml', '120ml'];
const NICSALT_BOTTLE_SIZES = ['10ml', '15ml', '30ml', '60ml'];

const FREEBASE_VG_PG_RATIOS = ['70/30', '80/20', '60/40', '50/50'];
const NICSALT_VG_PG_RATIOS = ['50/50', '60/40', '70/30'];

const QUICK_COMPATIBLE_POD_SERIES = [
  'Caliburn G3 / GPP Pod',
  'Caliburn GPP/ALPHA Pod',
  'Caliburn G / G2 Coil',
  'Caliburn A2 / A3 Pod',
  'Vaporesso XROS Series Pod',
  'Vaporesso GTX Coil',
  'OXVA Xlim V2 / V3 / EZ Pod',
  'Voopoo Argus Top-Fill Pod',
  'Voopoo PnP / PnP-X Coil',
  'Voopoo ITO Coil',
  'Geekvape Q Pod',
  'Geekvape B-Series Coil',
  'Lost Vape Ursa V2 Pod',
  'Smok Novo / Novo 2X Pod',
  'Smok RPM / LP1 Coil'
];

const QUICK_COMPATIBLE_DEVICES = [
  'Uwell Caliburn G3 / G3 Lite / G3 Pro',
  'Uwell Caliburn G / G2 / GK2',
  'Vaporesso XROS 3 / XROS 4 / XROS Pro',
  'OXVA Xlim Pro / Pro 2 / SQ Pro / Go',
  'Voopoo Argus G2 / P2 / A / Z',
  'Voopoo Drag S / Drag X / Drag S2',
  'Geekvape Sonder Q / Wenax Q / Q2',
  'Lost Vape Ursa Nano / Nano Pro / Baby',
  'Smok Novo 2 / Novo 2X / Novo Master'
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
  const isHydratingRef = useRef<boolean>(true);

  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [brandSearch, setBrandSearch] = useState('');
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
  const [flavorProfile, setFlavorProfile] = useState<FlavorProfile>('Icy Fruit');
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

  const [puffCount, setPuffCount] = useState<string>('10000');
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
  const [restoredDraftTime, setRestoredDraftTime] = useState<string | null>(null);
  const [lastDraftSavedAt, setLastDraftSavedAt] = useState<string | null>(null);

  const loadBaseFields = useCallback((sourceProduct: Product | null) => {
    setBrandSearch('');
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
      setFlavorProfile(sourceProduct.flavorProfile || 'Icy Fruit');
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
      setFlavorProfile('Icy Fruit');
      setFlavorNotesText('');

      setDeviceType('Pod System');
      setBatteryCapacity('1000mAh');
      setMaxWattage('30W');
      setScreenDisplay('OLED Display');
      setChargingPort('Type-C Fast Charge');
      setColorOptionsText('Midnight Black, Silver, Gold');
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
          if (draft.flavorProfile) setFlavorProfile(draft.flavorProfile);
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

  // Auto-save draft whenever any field changes
  useEffect(() => {
    if (!isOpen || isHydratingRef.current) return;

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

  const filteredQuickBrands = QUICK_ELIQUID_BRANDS_BD.filter((b) =>
    brandSearch.trim() ? b.toLowerCase().includes(brandSearch.trim().toLowerCase()) : true
  );

  const selectedCompatibleSeries = parseCommaList(compatibleSeriesText);
  const selectedCompatibleDevices = parseCommaList(compatibleDevicesText);

  const handleAutoGenerateDescription = () => {
    const cleanName = name.trim();
    const cleanBrand = brand.trim();
    const title =
      cleanName && cleanBrand && !cleanName.toLowerCase().includes(cleanBrand.toLowerCase())
        ? `${cleanBrand} ${cleanName}`
        : cleanName || cleanBrand || 'this authentic vape product';

    let body = '';

    if (category === 'nicsalts' || category === 'freebase') {
      const notes = parseCommaList(flavorNotesText);
      const typeLabel = category === 'nicsalts' ? 'nicotine salt e-liquid' : 'freebase e-liquid';
      const specParts = [
        bottleSize.trim() ? `${bottleSize.trim()} bottle` : '',
        vgPgRatio.trim() ? `${vgPgRatio.trim()} VG/PG blend` : '',
        strengthOptions.length > 0 ? `${strengthOptions.join(' / ')} nicotine strengths` : ''
      ].filter(Boolean);

      const flavorSentence = notes.length > 0
        ? `Crafted with rich notes of ${notes.join(', ')}, it delivers a smooth ${flavorProfile.toLowerCase()} profile from the first puff to the last.`
        : `Blended for a clean, satisfying ${flavorProfile.toLowerCase()} vaping experience with consistent flavor.`;

      const specSentence = specParts.length > 0
        ? `Available in a ${specParts.join(', ')}, engineered for balanced throat hit and dense vapor.`
        : '';

      body = `Experience ${title}, a premium ${typeLabel} built for everyday flavor lovers. ${flavorSentence}${specSentence ? ` ${specSentence}` : ''}`;
    } else if (category === 'device') {
      const specs = [
        batteryCapacity.trim() ? `a ${batteryCapacity.trim()} battery` : '',
        maxWattage.trim() ? `up to ${maxWattage.trim()} output` : '',
        chargingPort.trim() ? chargingPort.trim() : '',
        screenDisplay.trim() && !/^(no|non|none|n\/a)$/i.test(screenDisplay.trim())
          ? `a ${screenDisplay.trim()}`
          : ''
      ].filter(Boolean);

      const pods = parseCommaList(compatibleSeriesText);
      const colors = parseCommaList(colorOptionsText);

      const specSentence = specs.length > 0
        ? `Powered by ${specs.join(', ')}, it delivers reliable all-day performance in a sleek, pocket-friendly build.`
        : `Designed for reliable all-day performance with effortless draw and rich flavor delivery.`;

      const podSentence = pods.length > 0
        ? `Fully compatible with ${pods.join(', ')} for versatile nic salt and freebase vaping.`
        : '';

      const colorSentence = colors.length > 0
        ? `Available in ${colors.join(', ')}.`
        : '';

      body = `Meet the ${title} — a dependable ${deviceType.toLowerCase()} built for smooth, hassle-free vaping. ${specSentence}${podSentence ? ` ${podSentence}` : ''}${colorSentence ? ` ${colorSentence}` : ''}`;
    } else if (category === 'disposable') {
      const notes = parseCommaList(flavorNotesText);
      const specs = [
        puffCount.trim() ? `up to ${Number(puffCount).toLocaleString()} puffs` : '',
        eLiquidCapacity.trim() ? `${eLiquidCapacity.trim()} pre-filled e-liquid` : '',
        coilType.trim() ? coilType.trim() : '',
        nicotinePercentage.trim() ? `${nicotinePercentage.trim()} nicotine` : ''
      ].filter(Boolean);

      const flavorSentence = notes.length > 0
        ? `Packed with bold ${notes.join(', ')} (${flavorProfile}) flavor notes for a crisp, consistent hit.`
        : `Delivers a bold ${flavorProfile.toLowerCase()} flavor profile with zero maintenance required.`;

      body = `Enjoy effortless vaping with ${title}${specs.length > 0 ? `, featuring ${specs.join(', ')}` : ''}. ${flavorSentence}`;
    } else if (category === 'coils-cartridge') {
      const resistances = parseCommaList(resistanceText);
      const devices = parseCommaList(compatibleDevicesText);
      const resSentence = resistances.length > 0
        ? `Available in ${resistances.join(', ')} resistance options`
        : 'Engineered for fast ramp-up and pure flavor';
      const packPart = packSize.trim() ? ` (${packSize.trim()})` : '';
      const compatSentence = devices.length > 0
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
    setDescription(`${body}\n\n${closing}`);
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim()) {
      setFormError('Product name is required.');
      return;
    }
    if (!brand.trim()) {
      setFormError('Brand name is required.');
      return;
    }

    const safePrice = Math.max(0, Number(price) || 0);
    const safeCost = Math.max(0, Number(costPrice) || 0);
    const safeMinAlert = Math.max(0, Math.floor(Number(minStockAlert) || 0));
    const parsedOriginal = originalPrice.trim() ? Math.max(0, Number(originalPrice) || 0) : undefined;
    const finalMainImage = mainImage.trim() || DEFAULT_PLACEHOLDER_IMAGE;
    const finalGallery = [finalMainImage, ...galleryImages.filter((g) => g && g !== finalMainImage)];
    const finalSku =
      sku.trim() ||
      `DS-${category.substring(0, 3).toUpperCase()}-${Math.floor(100 + Math.random() * 900)}`;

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
      price: safePrice,
      originalPrice: parsedOriginal && parsedOriginal > safePrice ? parsedOriginal : undefined,
      costPrice: safeCost,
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
      features: features.filter((f) => f.trim().length > 0),

      strengthOptions:
        category === 'nicsalts' || category === 'freebase'
          ? strengthOptions.length > 0
            ? strengthOptions
            : undefined
          : undefined,
      defaultStrength:
        category === 'nicsalts' || category === 'freebase' ? strengthOptions[0] : undefined,
      bottleSize:
        category === 'nicsalts' || category === 'freebase' ? bottleSize.trim() || undefined : undefined,
      vgPgRatio:
        category === 'nicsalts' || category === 'freebase' ? vgPgRatio.trim() || undefined : undefined,
      flavorProfile:
        category === 'nicsalts' || category === 'freebase' || category === 'disposable'
          ? flavorProfile
          : undefined,
      flavorNotes:
        category === 'nicsalts' || category === 'freebase' || category === 'disposable'
          ? parseCommaList(flavorNotesText)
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
      eLiquidCapacity: category === 'disposable' ? eLiquidCapacity.trim() || undefined : undefined,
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
    };

    clearDraft();
    onSave(builtProduct, isNew);
    onClose();
  };

  const marginPercent =
    price > 0 ? (((price - costPrice) / price) * 100).toFixed(1) : '0.0';
  const netProfitPerUnit = price - costPrice;

  const activeBottleSizes =
    category === 'freebase' ? FREEBASE_BOTTLE_SIZES : NICSALT_BOTTLE_SIZES;
  const activeVgPgRatios =
    category === 'freebase' ? FREEBASE_VG_PG_RATIOS : NICSALT_VG_PG_RATIOS;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-neutral-900 border border-neutral-800 rounded-2xl w-full max-w-4xl max-h-[94vh] flex flex-col text-white shadow-2xl overflow-hidden"
      >
        <div className="bg-neutral-950 px-5 py-4 border-b border-neutral-800 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <span>{isNew ? 'Add New Product & Photos' : `Edit Product: ${product?.name}`}</span>
                {lastDraftSavedAt && (
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-[10px] font-semibold">
                    Draft saved {lastDraftSavedAt}
                  </span>
                )}
              </h3>
              <p className="text-[11px] text-neutral-400">
                Upload product photos, color stock & photos, pricing, stock & specs
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-6 text-xs">
          {restoredDraftTime && (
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

          <div className="bg-neutral-950/70 border border-neutral-800 rounded-2xl p-4 space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-2">
              <Tag className="w-4 h-4" />
              Product Info, Pricing & Inventory
            </h4>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div className="md:col-span-2">
                <label className="text-neutral-400 font-semibold block mb-1">
                  Product / Flavor Name *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. King's Crest Don Juan Tabaco Dulce 120ml"
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="text-neutral-400 font-semibold block mb-1">Brand *</label>
                <input
                  type="text"
                  required
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="e.g. King's Crest, Tokyo, VGOD, Skwezed, Juice Head"
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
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
              </div>

              {(category === 'freebase' || category === 'nicsalts') && (
                <div className="md:col-span-2 p-3 rounded-xl bg-neutral-900/80 border border-neutral-800 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                      Quick Select E-Liquid Brands (Bangladesh • {QUICK_ELIQUID_BRANDS_BD.length})
                    </span>
                    <div className="relative w-full sm:w-52">
                      <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={brandSearch}
                        onChange={(e) => setBrandSearch(e.target.value)}
                        placeholder="Filter brand..."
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

                  <div className="max-h-32 overflow-y-auto pr-1 flex flex-wrap gap-1.5">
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
                        No matching preset brand — type any custom brand in the Brand field above.
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              <div>
                <label className="text-neutral-400 font-semibold block mb-1">
                  Selling Price (৳) *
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
                  Buying Cost (৳)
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
                <label className="text-neutral-400 font-semibold block mb-1">Stock Qty *</label>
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

          <div className="bg-neutral-950/70 border border-neutral-800 rounded-2xl p-4 space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-amber-400">
              Description & Product Highlights
            </h4>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label className="text-neutral-400 font-semibold">
                  Full Description
                </label>
                <button
                  type="button"
                  onClick={handleAutoGenerateDescription}
                  className="px-3 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 font-bold text-[11px] flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Wand2 className="w-3.5 h-3.5" />
                  Auto-Generate Description
                </button>
              </div>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Write flavor notes, device highlights, coil info — or click Auto-Generate Description..."
                className="w-full bg-neutral-900 border border-neutral-800 rounded-xl p-3 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
              />
            </div>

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

          <div className="bg-neutral-950/70 border border-neutral-800 rounded-2xl p-4 space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-amber-400 flex items-center gap-2">
              <Layers className="w-4 h-4" />
              Category Specifications ({category})
            </h4>

            {(category === 'nicsalts' || category === 'freebase') && (
              <div className="space-y-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <label className="text-neutral-400 font-semibold">
                      Available Nicotine Strengths
                    </label>
                    <div className="flex items-center gap-1.5">
                      {category === 'freebase' ? (
                        <>
                          <button
                            type="button"
                            onClick={() => setStrengthOptions(['3mg', '6mg'])}
                            className="px-2 py-0.5 rounded-md bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-[10px] font-semibold text-amber-300 cursor-pointer"
                          >
                            Preset: 3mg & 6mg
                          </button>
                          <button
                            type="button"
                            onClick={() => setStrengthOptions(['0mg', '3mg', '6mg'])}
                            className="px-2 py-0.5 rounded-md bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-[10px] font-semibold text-amber-300 cursor-pointer"
                          >
                            Preset: 0 / 3 / 6mg
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setStrengthOptions(['25mg', '35mg', '50mg'])}
                          className="px-2 py-0.5 rounded-md bg-neutral-900 hover:bg-neutral-800 border border-neutral-700 text-[10px] font-semibold text-amber-300 cursor-pointer"
                        >
                          Preset: 25 / 35 / 50mg
                        </button>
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
                      placeholder={
                        category === 'freebase' ? 'e.g. 60ml / 100ml / 120ml' : 'e.g. 30ml'
                      }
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
                      placeholder={category === 'freebase' ? 'e.g. 70/30 or 80/20' : 'e.g. 50/50'}
                      className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                    />
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {activeVgPgRatios.map((ratio) => {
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
                    <label className="text-neutral-400 font-semibold block mb-1">Flavor Profile</label>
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

                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">
                    Flavor Notes (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={flavorNotesText}
                    onChange={(e) => setFlavorNotesText(e.target.value)}
                    placeholder="e.g. Sweet Tobacco, Vanilla Custard, Cool Menthol"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            )}

            {category === 'device' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Device Type</label>
                  <select
                    value={deviceType}
                    onChange={(e) =>
                      setDeviceType(e.target.value as NonNullable<Product['deviceType']>)
                    }
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white"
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
                    placeholder="e.g. 1000mAh"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Max Wattage</label>
                  <input
                    type="text"
                    value={maxWattage}
                    onChange={(e) => setMaxWattage(e.target.value)}
                    placeholder="e.g. 30W"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Charging Port</label>
                  <input
                    type="text"
                    value={chargingPort}
                    onChange={(e) => setChargingPort(e.target.value)}
                    placeholder="e.g. Type-C 2A Fast Charge"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Screen Display</label>
                  <input
                    type="text"
                    value={screenDisplay}
                    onChange={(e) => setScreenDisplay(e.target.value)}
                    placeholder="e.g. 0.42 inch OLED"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">
                    Color Options (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={colorOptionsText}
                    onChange={(e) => handleColorOptionsChange(e.target.value)}
                    placeholder="e.g. Black, Silver, Carbon Gold"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>

                {parseCommaList(colorOptionsText).length > 0 && (
                  <div className="sm:col-span-2 p-3 rounded-xl bg-neutral-900/90 border border-neutral-800 space-y-2.5">
                    <label className="text-[11px] font-bold uppercase tracking-wider text-amber-400 block">
                      Color Stock & Photos (Enter 0 in Stock for out-of-stock colors)
                    </label>
                    <div className="space-y-2">
                      {parseCommaList(colorOptionsText).map((color) => {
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

            {category === 'disposable' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Puff Count</label>
                  <input
                    type="number"
                    value={puffCount}
                    onChange={(e) => setPuffCount(e.target.value)}
                    placeholder="e.g. 15000"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white font-mono"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">E-Liquid Capacity</label>
                  <input
                    type="text"
                    value={eLiquidCapacity}
                    onChange={(e) => setELiquidCapacity(e.target.value)}
                    placeholder="e.g. 18ml"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Coil Type</label>
                  <input
                    type="text"
                    value={coilType}
                    onChange={(e) => setCoilType(e.target.value)}
                    placeholder="e.g. Dual Mesh Coil"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Nicotine Percentage</label>
                  <input
                    type="text"
                    value={nicotinePercentage}
                    onChange={(e) => setNicotinePercentage(e.target.value)}
                    placeholder="e.g. 5% (50mg)"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Flavor Profile</label>
                  <select
                    value={flavorProfile}
                    onChange={(e) => setFlavorProfile(e.target.value as FlavorProfile)}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                  >
                    {FLAVOR_PROFILES.map((fp) => (
                      <option key={fp} value={fp}>
                        {fp}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">
                    Flavor Notes (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={flavorNotesText}
                    onChange={(e) => setFlavorNotesText(e.target.value)}
                    placeholder="e.g. Blue Razz, Ice"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>
            )}

            {category === 'coils-cartridge' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">
                    Resistance Options (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={resistanceText}
                    onChange={(e) => setResistanceText(e.target.value)}
                    placeholder="e.g. 0.4Ω, 0.6Ω, 0.8Ω, 1.2Ω"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Pack Size</label>
                  <input
                    type="text"
                    value={packSize}
                    onChange={(e) => setPackSize(e.target.value)}
                    placeholder="e.g. Pack of 4 Pods"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-neutral-400 font-semibold block mb-1">
                    Compatible Devices (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={compatibleDevicesText}
                    onChange={(e) => setCompatibleDevicesText(e.target.value)}
                    placeholder="e.g. Vaporesso XROS 3, XROS 4, XROS Pro"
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

            {category === 'cotton' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Cotton Type</label>
                  <input
                    type="text"
                    value={cottonType}
                    onChange={(e) => setCottonType(e.target.value)}
                    placeholder="e.g. Organic Cotton Bacon Prime"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Wicking Speed</label>
                  <input
                    type="text"
                    value={wickingSpeed}
                    onChange={(e) => setWickingSpeed(e.target.value)}
                    placeholder="e.g. 33% Faster Absorption"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
                <div>
                  <label className="text-neutral-400 font-semibold block mb-1">Heat Resistance</label>
                  <input
                    type="text"
                    value={heatResistance}
                    onChange={(e) => setHeatResistance(e.target.value)}
                    placeholder="e.g. Dry-hit resistant"
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                  />
                </div>
              </div>
            )}
          </div>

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
              disabled={isUploadingPhoto}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-black flex items-center gap-2 shadow-lg shadow-amber-500/20 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {isNew ? 'Add Product to Store' : 'Save Product Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
