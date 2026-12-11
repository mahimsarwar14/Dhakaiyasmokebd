export type ProductCategory = 
  | 'all'
  | 'nicsalts'
  | 'freebase'
  | 'device'
  | 'disposable'
  | 'coils-cartridge'
  | 'cotton'
  | 'order'
  | 'feedback'
  | 'admin-pos';

export type NicotineStrength =
  | '0mg'
  | '3mg'
  | '6mg'
  | '12mg'
  | '18mg'
  | '20mg'
  | '25mg'
  | '30mg'
  | '35mg'
  | '50mg';

export type LegacyFlavorProfile =
  | 'Icy Fruit'
  | 'Fruit (Non-Ice)'
  | 'Classic Tobacco'
  | 'Cream & Custard'
  | 'Beverage & Energy'
  | 'Berry Blend'
  | 'Tropical'
  | 'Candy & Sweet';

export type FlavorProfile =
  | 'Fruity (Non-Ice)'
  | 'Fruity Ice'
  | 'Mint & Menthol'
  | 'Tobacco (Non-Ice)'
  | 'Menthol Tobacco'
  | 'Dessert & Bakery'
  | 'Creamy & Milky'
  | 'Candy & Confectionery (Ice & Non-Ice)'
  | 'Beverages (Ice & Non-Ice)'
  | 'Nutty & Spiced'
  | LegacyFlavorProfile;

export interface Product {
  id: string;
  name: string;
  category: 'nicsalts' | 'freebase' | 'device' | 'disposable' | 'coils-cartridge' | 'cotton';
  brand: string;
  price: number;
  costPrice?: number; // Buying cost for Admin POS profit calculation
  stockCount?: number; // Current physical stock count in warehouse
  minStockAlert?: number; // Minimum threshold alert
  sku?: string; // Inventory SKU / Barcode identifier
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  image: string;
  images?: string[];
  inStock: boolean;
  isBestSeller?: boolean;
  isNewArrival?: boolean;
  description: string;
  features: string[];

  // Category-specific properties
  strengthOptions?: NicotineStrength[];
  defaultStrength?: NicotineStrength;
  strengthStock?: Record<string, number>; // e.g. { '20mg': 5, '50mg': 2 }
  bottleSize?: string; // e.g. "30ml", "60ml", "100ml"
  vgPgRatio?: string; // e.g. "50/50", "70/30"
  flavorProfile?: FlavorProfile;
  flavorNotes?: string[];

  // Device specifics
  deviceType?: 'Pod System' | 'Pod Mod' | 'Box Mod Kit' | 'Starter Kit';
  batteryCapacity?: string; // e.g. "1000mAh"
  maxWattage?: string; // e.g. "30W"
  screenDisplay?: string; // e.g. "0.42 inch OLED"
  chargingPort?: string; // e.g. "Type-C 2A Fast Charge"
  compatibleSeries?: string[]; // e.g. ["Caliburn G3 Pods", "Caliburn G2 Coils"]
  colorOptions?: string[];
  colorImages?: Record<string, string>;
  colorStock?: Record<string, number>;

  // Disposable specifics
  puffCount?: number; // e.g. 10000
  eLiquidCapacity?: string; // e.g. "18ml"
  coilType?: string; // e.g. "Dual Mesh Coil"
  nicotinePercentage?: string; // e.g. "5% (50mg)"

  // Coils & Cartridges specifics
  resistanceOptions?: string[]; // e.g. ["0.4Ω", "0.6Ω", "0.8Ω", "1.2Ω"]
  packSize?: string; // e.g. "Pack of 4 Pods" or "Pack of 5 Coils" or "Single Piece"
  compatibleDevices?: string[]; // List of devices this coil/cartridge fits

  // Cotton specifics
  cottonType?: string; // e.g. "100% Organic Cotton Bacon Prime"
  wickingSpeed?: string;
  heatResistance?: string;
}

  // Category-specific properties
  strengthOptions?: NicotineStrength[];
  defaultStrength?: NicotineStrength;
  bottleSize?: string; // e.g. "30ml", "60ml", "100ml"
  vgPgRatio?: string; // e.g. "50/50", "70/30"
  flavorProfile?: FlavorProfile;
  flavorNotes?: string[];

  // Device specifics
  deviceType?: 'Pod System' | 'Pod Mod' | 'Box Mod Kit' | 'Starter Kit';
  batteryCapacity?: string; // e.g. "1000mAh"
  maxWattage?: string; // e.g. "30W"
  screenDisplay?: string; // e.g. "0.42 inch OLED"
  chargingPort?: string; // e.g. "Type-C 2A Fast Charge"
  compatibleSeries?: string[]; // e.g. ["Caliburn G3 Pods", "Caliburn G2 Coils"]
  colorOptions?: string[];
  colorImages?: Record<string, string>;
  colorStock?: Record<string, number>;

  // Disposable specifics
  puffCount?: number; // e.g. 10000
  eLiquidCapacity?: string; // e.g. "18ml"
  coilType?: string; // e.g. "Dual Mesh Coil"
  nicotinePercentage?: string; // e.g. "5% (50mg)"

  // Coils & Cartridges specifics
  resistanceOptions?: string[]; // e.g. ["0.4Ω", "0.6Ω", "0.8Ω", "1.2Ω"]
  packSize?: string; // e.g. "Pack of 4 Pods" or "Pack of 5 Coils" or "Single Piece"
  compatibleDevices?: string[]; // List of devices this coil/cartridge fits

  // Cotton specifics
  cottonType?: string; // e.g. "100% Organic Cotton Bacon Prime"
  wickingSpeed?: string;
  heatResistance?: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  productName: string;
  category: string;
  selectedColor?: string;
  type: 'stock-in' | 'stock-out' | 'adjustment' | 'pos-sale' | 'online-order';
  quantity: number; // Positive or negative
  previousStock: number;
  newStock: number;
  unitCost?: number;
  unitPrice?: number;
  totalCostOrValue?: number;
  note: string;
  reference?: string; // e.g. PO number, Receipt number, Reason
  timestamp: string;
  date: string;
  user: string;
}

export interface POSSaleItem {
  productId: string;
  name: string;
  category: string;
  quantity: number;
  costPrice: number;
  sellingPrice: number;
  subtotal: number;
  totalCost: number;
  profit: number;
  selectedOption?: string;
}

export interface POSSale {
  id: string;
  receiptNo: string;
  timestamp: string;
  date: string;
  items: POSSaleItem[];
  subtotal: number;
  discount: number;
  total: number;
  totalCost: number;
  netProfit: number;
  profitMargin: number; // percentage e.g. 32.5%
  paymentMethod: 'cash' | 'bkash' | 'bank' | 'card' | 'split';
  cashReceived?: number;
  changeGiven?: number;
  customerName?: string;
  customerPhone?: string;
  cashier: string;
  notes?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedStrength?: NicotineStrength;
  selectedColor?: string;
  selectedResistance?: string;
  selectedPackSize?: string;
}

export interface CustomerReview {
  id: string;
  author: string;
  location: string; // e.g., "Dhanmondi, Dhaka", "Mirpur, Dhaka", "Gulshan, Dhaka"
  rating: number;
  date: string;
  productName: string;
  productCategory: string;
  title: string;
  comment: string;
  verifiedBuyer: boolean;
  likes: number;
  flavorRating?: number;
  smoothnessRating?: number;
}

export interface Order {
  orderId: string;
  createdAt: string;
  customer: {
    fullName: string;
    phone: string;
    email?: string;
    address: string;
    cityArea: string; // e.g. "Dhanmondi", "Mirpur", "Gulshan", "Banani", "Outside Dhaka"
    deliveryZone: 'inside-dhaka' | 'sub-dhaka' | 'outside-dhaka';
    notes?: string;
  };
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  discount: number;
  couponCode?: string;
  total: number;
  paymentMethod: 'bkash' | 'bank' | 'cod';
  trxId?: string;
  senderNumber?: string;
  bankSenderName?: string;
  bankReference?: string;
  paymentReceiptImage?: string;
  status: 'Pending' | 'Confirmed' | 'Processing' | 'Out for Delivery' | 'Delivered' | 'Cancelled';
  trackingNumber?: string;
  courier?: 'Pathao Express' | 'Steadfast Courier' | 'RedX' | 'Dhakaiya Smoke Express';
  estimatedDelivery: string;
  customerAccountId?: string;
  pointsEarned?: number;
  pointsRedeemed?: number;
  pointsDiscount?: number;
}

export interface LoyaltyTransaction {
  id: string;
  type: 'earned' | 'redeemed';
  points: number;
  orderId?: string;
  description: string;
  date: string;
}

export interface CustomerAccount {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  primaryChannel: 'phone' | 'email';
  address: string;
  cityArea: string;
  deliveryZone: 'inside-dhaka' | 'sub-dhaka' | 'outside-dhaka';
  pointsBalance: number;
  totalPointsEarned: number;
  totalPointsRedeemed: number;
  pointsHistory: LoyaltyTransaction[];
  verifiedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerRecord {
  id: string;
  fullName: string;
  phone: string;
  email?: string;
  address: string;
  cityArea: string;
  deliveryZone: 'inside-dhaka' | 'sub-dhaka' | 'outside-dhaka';
  preferredStrength?: string;
  preferredFlavor?: string;
  favoriteDevice?: string;
  notes?: string;
  tags?: string[];
  pointsBalance?: number;
  createdAt: string;
  updatedAt: string;
}

export interface Coupon {
  id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  discountValue: number; // percentage (e.g. 10) or fixed BDT (e.g. 100)
  minSpend?: number;
  maxDiscount?: number;
  active: boolean;
  usageCount: number;
  description: string;
  expiryDate?: string;
}

export interface FilterState {
  category: ProductCategory;
  brand: string;
  priceRange: [number, number];
  nicotineStrength: string;
  flavorProfile: string;
  puffCountRange: string;
  resistance: string;
  deviceType: string;
  searchQuery: string;
  sortBy: 'featured' | 'price-low' | 'price-high' | 'rating' | 'newest';
  inStockOnly: boolean;
}
