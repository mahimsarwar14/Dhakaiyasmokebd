import React, { useState, useRef, useEffect } from 'react';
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
  RotateCcw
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

const ALL_STRENGTHS: NicotineStrength[] = [
  '0mg', '3mg', '6mg', '12mg', '18mg', '20mg', '25mg', '30mg', '35mg', '50mg'
];

const FLAVOR_PROFILES: FlavorProfile[] = [
  'Icy Fruit',
  'Classic Tobacco',
  'Dessert & Bakery',
  'Cream & Custard',
  'Mint & Menthol',
  'Beverage & Energy',
  'Berry Blend',
  'Tropical',
  'Candy & Sweet'
];

const DEFAULT_PLACEHOLDER_IMAGE =
  'https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=800&q=80';

export const AdminProductEditor: React.FC<AdminProductEditorProps> = ({
  isOpen,
  product,
  onClose,
  onSave
}) => {
  const isNew = !product;
  const mainFileInputRef = useRef<HTMLInputElement>(null);
  const galleryFileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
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
