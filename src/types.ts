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
  | '24mg'
  | '25mg'
  | '30mg'
  | '35mg'
  | '48mg'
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
  costPrice?: number;
  stockCount?: number;
  minStockAlert?: number;
  sku?: string;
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
  strengthStock?: Record<string, number>;
  bottleSize?: string;
  vgPgRatio?: string;
  flavorProfile?: FlavorProfile;
  flavorNotes?: string[];

  // Device specifics
  deviceType?: 'Pod System' | 'Pod Mod' | 'Box Mod Kit' | 'Starter Kit';
  batteryCapacity?: string;
  maxWattage?: string;
  screenDisplay?: string;
  chargingPort?: string;
  compatibleSeries?: string[];
  colorOptions?: string[];
  colorImages?: Record<string, string>;
  colorStock?: Record<string, number>;

  // Disposable specifics
  puffCount?: number;
  eLiquidCapacity?: string;
  coilType?: string;
  nicotinePercentage?: string;

  // Coils & Cartridges specifics
  resistanceOptions?: string[];
  packSize?: string;
  compatibleDevices?: string[];

  // Cotton specifics
  cottonType?: string;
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
  quantity: number;
  previousStock: number;
  newStock: number;
  unitCost?: number;
  unitPrice?: number;
  totalCostOrValue?: number;
  note: string;
  reference?: string;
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
  profitMargin: number;
  paymentMethod: 'cash' | 'bkash' | 'bank' | 'card' | 'split';
  cashReceived?: number;
  changeGiven?: number;
  customerName?: string;
  customerPhone?: string;
  cashier: string;
  notes?: string;
  originalTotal?: number;
  returnStatus?: 'none' | 'partial' | 'returned' | 'exchanged';
  refundedAmount?: number;
  returns?: POSReturnRecord[];
}

export interface POSReturnItem {
  itemIndex: number;
  productId: string;
  name: string;
  category: string;
  selectedOption?: string;
  quantity: number;
  unitPrice: number;
  unitCost: number;
  subtotal: number;
  totalCost: number;
  restocked: boolean;
}

export interface POSExchangeItem {
  productId: string;
  name: string;
  category: string;
  selectedOption?: string;
  quantity: number;
  unitPrice: number;
  unitCost: number;
  subtotal: number;
  totalCost: number;
}

export interface POSReturnRecord {
  id: string;
  returnNo: string;
  date: string;
  timestamp: string;
  type: 'refund' | 'exchange';
  condition: 'resellable' | 'defective';
  reason: string;
  settlementMethod: 'cash' | 'bkash' | 'bank' | 'card';
  returnedItems: POSReturnItem[];
  exchangeItems: POSExchangeItem[];
  returnedValue: number;
  exchangeValue: number;
  refundAmount: number;
  extraPaidAmount: number;
  processedBy: string;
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
  location: string;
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
    cityArea: string;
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
  status: 'Pending' | 'Confirmed' | 'Processing' | 'Out for Delivery' | 'Delivered' | 'Cancelled' | 'Returned';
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
  discountValue: number;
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
