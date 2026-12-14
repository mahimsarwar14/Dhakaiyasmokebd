import React, { useState, useMemo } from 'react';
import {
  Store,
  ShoppingCart,
  Package,
  ClipboardList,
  Users,
  Tag,
  MessageSquare,
  Settings,
  Cloud,
  CloudOff,
  RefreshCw,
  LogOut,
  X,
  Search,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  Download,
  Upload,
  RotateCcw,
  ShieldAlert,
  TrendingUp,
  DollarSign,
  Receipt
} from 'lucide-react';
import {
  Product,
  POSSale,
  POSSaleItem,
  StockMovement,
  Order,
  CustomerRecord,
  CustomerAccount,
  Coupon,
  CustomerReview
} from '../../types';
import { SiteLayoutConfig } from '../../config/layoutConfig';
import { InventoryManager } from './InventoryManager';
import { ClearDataScope } from '../admin/OwnerSecuritySettings';
import { handleImageFallback } from '../../utils/storage';

export interface AdminPOSProps {
  products: Product[];
  sales: POSSale[];
  movements: StockMovement[];
  orders: Order[];
  customers: CustomerRecord[];
  customerAccounts: CustomerAccount[];
  coupons: Coupon[];
  reviews: CustomerReview[];
  layoutConfig: SiteLayoutConfig;
  onUpdateLayoutConfig: (newConfig: SiteLayoutConfig) => void;
  onResetLayoutConfig: () => void;
  onCompleteSale: (sale: POSSale) => void;
  onUpdateProduct: (product: Product) => void;
  onAddNewProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onAddMovement: (movement: StockMovement) => void;
  onUpdateOrderStatus: (
    orderId: string,
    newStatus: Order['status'],
    courier?: Order['courier'],
    trackingNum?: string
  ) => void;
  onSaveCustomer: (record: CustomerRecord) => void;
  onDeleteCustomer: (customerId: string) => void;
  onCreateAssistedOrder: (order: Order) => void;
  onAddCoupon: (coupon: Coupon) => void;
  onToggleCoupon: (id: string) => void;
  onDeleteCoupon: (id: string) => void;
  onToggleReviewVerified: (reviewId: string) => void;
  onDeleteReview: (reviewId: string) => void;
  onClearData: (scope: ClearDataScope) => void;
  onRestoreSampleData: () => void;
  onImportBackup: (jsonText: string) => { ok: boolean; message: string };
  isCloudConnected: boolean;
  isCloudSyncing: boolean;
  onConnectCloud: () => Promise<void> | void;
  onSyncLocalToCloud: () => Promise<void> | void;
  onLogout: () => void;
  onClose: () => void;
}

type AdminTab =
  | 'pos'
  | 'inventory'
  | 'orders'
  | 'customers'
  | 'coupons'
  | 'reviews'
  | 'settings';

interface RegisterCartLine {
  product: Product;
  quantity: number;
  selectedOption?: string;
}

export const AdminPOS: React.FC<AdminPOSProps> = ({
  products = [],
  sales = [],
  movements = [],
  orders = [],
  customers = [],
  customerAccounts = [],
  coupons = [],
  reviews = [],
  layoutConfig,
  onUpdateLayoutConfig,
  onResetLayoutConfig,
  onCompleteSale,
  onUpdateProduct,
  onAddNewProduct,
  onDeleteProduct,
  onAddMovement,
  onUpdateOrderStatus,
  onSaveCustomer,
  onDeleteCustomer,
  onAddCoupon,
  onToggleCoupon,
  onDeleteCoupon,
  onToggleReviewVerified,
  onDeleteReview,
  onClearData,
  onRestoreSampleData,
  onImportBackup,
  isCloudConnected,
  isCloudSyncing,
  onConnectCloud,
  onSyncLocalToCloud,
  onLogout,
  onClose
}) => {
  const safeProducts = Array.isArray(products) ? products : [];
  const safeSales = Array.isArray(sales) ? sales : [];
  const safeMovements = Array.isArray(movements) ? movements : [];
  const safeOrders = Array.isArray(orders) ? orders : [];
  const safeCustomers = Array.isArray(customers) ? customers : [];
  const safeCustomerAccounts = Array.isArray(customerAccounts) ? customerAccounts : [];
  const safeCoupons = Array.isArray(coupons) ? coupons : [];
  const safeReviews = Array.isArray(reviews) ? reviews : [];

  const [activeTab, setActiveTab] = useState<AdminTab>('pos');

  // Walk-in POS Register state
  const [posSearch, setPosSearch] = useState('');
  const [posCart, setPosCart] = useState<RegisterCartLine[]>([]);
  const [posDiscount, setPosDiscount] = useState<number>(0);
  const [posPaymentMethod, setPosPaymentMethod] = useState<'cash' | 'bkash' | 'bank'>('cash');
  const [posCustomerName, setPosCustomerName] = useState('');
  const [posCustomerPhone, setPosCustomerPhone] = useState('');
  const [posNotes, setPosNotes] = useState('');
  const [lastReceipt, setLastReceipt] = useState<POSSale | null>(null);

  // Stock adjustment modal state
  const [stockModalProduct, setStockModalProduct] = useState<Product | null>(null);
  const [stockModalType, setStockModalType] = useState<'stock-in' | 'stock-out'>('stock-in');
  const [stockModalQty, setStockModalQty] = useState<number>(1);
  const [stockModalColor, setStockModalColor] = useState<string>('');
  const [stockModalNote, setStockModalNote] = useState<string>('');

  // Orders filter state
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<string>('all');

  // Customers state
  const [customerSearch, setCustomerSearch] = useState('');
  const [newCustName, setNewCustName] = useState('');
  const [newCustPhone, setNewCustPhone] = useState('');
  const [newCustAddress, setNewCustAddress] = useState('');
  const [newCustCity, setNewCustCity] = useState('Dhaka');

  // Coupons state
  const [couponCode, setCouponCode] = useState('');
  const [couponType, setCouponType] = useState<'percentage' | 'fixed'>('percentage');
  const [couponValue, setCouponValue] = useState<number>(10);
  const [couponMinSpend, setCouponMinSpend] = useState<number>(0);

  // Storefront settings & backup state
  const [storeNameInput, setStoreNameInput] = useState(
    layoutConfig?.store?.name || 'Dhakaiya Smoke'
  );
  const [storeTaglineInput, setStoreTaglineInput] = useState(
    layoutConfig?.store?.tagline || ''
  );
  const [storeWhatsAppInput, setStoreWhatsAppInput] = useState(
    layoutConfig?.store?.whatsAppNumber || '8801810955688'
  );
  const [storePhoneInput, setStorePhoneInput] = useState(
    layoutConfig?.store?.contactPhone || '+880 1810-955688'
  );
  const [insideFeeInput, setInsideFeeInput] = useState<number>(
    Number(layoutConfig?.delivery?.insideDhakaFee ?? 80)
  );
  const [subFeeInput, setSubFeeInput] = useState<number>(
    Number(layoutConfig?.delivery?.subDhakaFee ?? 100)
  );
  const [outsideFeeInput, setOutsideFeeInput] = useState<number>(
    Number(layoutConfig?.delivery?.outsideDhakaFee ?? 130)
  );
  const [freeThresholdInput, setFreeThresholdInput] = useState<number>(
    Number(layoutConfig?.delivery?.freeDeliveryThreshold ?? 3000)
  );
  const [backupMessage, setBackupMessage] = useState<string>('');
  const [confirmClearScope, setConfirmClearScope] = useState<ClearDataScope | null>(null);

  // KPIs
  const totalRevenue = useMemo(
    () => safeSales.reduce((sum, s) => sum + (Number(s.total) || 0), 0),
    [safeSales]
  );
  const totalNetProfit = useMemo(
    () => safeSales.reduce((sum, s) => sum + (Number(s.netProfit) || 0), 0),
    [safeSales]
  );
  const pendingOrdersCount = useMemo(
    () =>
      safeOrders.filter((o) => o.status === 'Processing' || o.status === 'Confirmed').length,
    [safeOrders]
  );

  // POS Register filtering
  const posFilteredProducts = useMemo(() => {
    const q = posSearch.trim().toLowerCase();
    if (!q) return safeProducts.slice(0, 24);
    return safeProducts.filter(
      (p) =>
        (p.name || '').toLowerCase().includes(q) ||
        (p.brand || '').toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q)
    );
  }, [safeProducts, posSearch]);

  const handleAddToPosCart = (product: Product, option?: string) => {
    const defaultOpt =
      option ||
      (product.colorOptions && product.colorOptions[0]) ||
      (product.strengthOptions && product.strengthOptions[0]) ||
      (product.resistanceOptions && product.resistanceOptions[0]);

    setPosCart((prev) => {
      const idx = prev.findIndex(
        (line) => line.product.id === product.id && line.selectedOption === defaultOpt
      );
      if (idx > -1) {
        return prev.map((line, i) =>
          i === idx ? { ...line, quantity: line.quantity + 1 } : line
        );
      }
      return [...prev, { product, quantity: 1, selectedOption: defaultOpt }];
    });
  };

  const handleUpdatePosQty = (index: number, nextQty: number) => {
    if (nextQty <= 0) {
      setPosCart((prev) => prev.filter((_, i) => i !== index));
      return;
    }
    setPosCart((prev) =>
      prev.map((line, i) => (i === index ? { ...line, quantity: nextQty } : line))
    );
  };

  const posSubtotal = useMemo(
    () =>
      posCart.reduce(
        (sum, line) => sum + (Number(line.product.price) || 0) * (Number(line.quantity) || 0),
        0
      ),
    [posCart]
  );

  const posSafeDiscount = Math.max(0, Math.min(posSubtotal, Number(posDiscount) || 0));
  const posGrandTotal = Math.max(0, posSubtotal - posSafeDiscount);

  const handleFinalizePosSale = () => {
    if (posCart.length === 0) return;

    const now = new Date();
    const dateStr = now.toISOString().split('T')[0];
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const receiptNo = `POS-${Date.now().toString().slice(-6)}`;

    const saleItems: POSSaleItem[] = posCart.map((line) => {
      const sellingPrice = Number(line.product.price) || 0;
      const costPrice =
        Number(line.product.costPrice) || Math.round(sellingPrice * 0.68);
      const quantity = Number(line.quantity) || 1;
      const subtotal = sellingPrice * quantity;
      const totalCost = costPrice * quantity;
      return {
        productId: line.product.id,
        name: line.product.name,
        category: line.product.category,
        costPrice,
        sellingPrice,
        quantity,
        subtotal,
        totalCost,
        profit: subtotal - totalCost,
        selectedOption: line.selectedOption
      };
    });

    const totalCost = saleItems.reduce((sum, it) => sum + it.totalCost, 0);
    const netProfit = posGrandTotal - totalCost;
    const profitMargin =
      posGrandTotal > 0 ? Math.round((netProfit / posGrandTotal) * 100) : 0;

    const newSale: POSSale = {
      id: `sale-${Date.now()}`,
      receiptNo,
      date: dateStr,
      timestamp: timeStr,
      cashier: 'Owner POS',
      items: saleItems,
      subtotal: posSubtotal,
      discount: posSafeDiscount,
      total: posGrandTotal,
      totalCost,
      netProfit,
      profitMargin,
      paymentMethod: posPaymentMethod,
      customerName: posCustomerName.trim() || 'Walk-in Customer',
      customerPhone: posCustomerPhone.trim() || undefined,
      notes: posNotes.trim() || 'Counter POS Sale'
    };

    onCompleteSale(newSale);
    setLastReceipt(newSale);
    setPosCart([]);
    setPosDiscount(0);
    setPosCustomerName('');
    setPosCustomerPhone('');
    setPosNotes('');
  };

  // Stock modal submit
  const handleOpenStockModal = (product: Product, type: 'stock-in' | 'stock-out') => {
    setStockModalProduct(product);
    setStockModalType(type);
    setStockModalQty(1);
    setStockModalColor(product.colorOptions?.[0] || '');
    setStockModalNote('');
  };

  const handleSubmitStockAdjustment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockModalProduct) return;
    const qty = Math.max(1, Math.floor(Number(stockModalQty) || 1));
    const delta = stockModalType === 'stock-in' ? qty : -qty;
    const prevStock = Number(stockModalProduct.stockCount ?? (stockModalProduct.inStock ? 20 : 0));
    const nextStock = Math.max(0, prevStock + delta);
    const now = new Date();

    const movement: StockMovement = {
      id: `mov-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      productId: stockModalProduct.id,
      productName: stockModalProduct.name,
      category: stockModalProduct.category,
      selectedColor: stockModalColor || undefined,
      type: stockModalType,
      quantity: delta,
      previousStock: prevStock,
      newStock: nextStock,
      unitCost:
        Number(stockModalProduct.costPrice) ||
        Math.round((Number(stockModalProduct.price) || 0) * 0.68),
      unitPrice: Number(stockModalProduct.price) || 0,
      totalCostOrValue: (Number(stockModalProduct.price) || 0) * qty,
      date: now.toISOString().split('T')[0],
      timestamp: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      reference: stockModalType === 'stock-in' ? 'RESTOCK' : 'ADJUST',
      note:
        stockModalNote.trim() ||
        (stockModalType === 'stock-in' ? 'Manual Stock In' : 'Manual Stock Out'),
      user: 'Owner Studio'
    };

    onAddMovement(movement);
    setStockModalProduct(null);
  };

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return safeOrders.filter((ord) => {
      if (orderStatusFilter !== 'all' && ord.status !== orderStatusFilter) return false;
      if (!q) return true;
      return (
        (ord.orderId || '').toLowerCase().includes(q) ||
        (ord.customer?.fullName || '').toLowerCase().includes(q) ||
        (ord.customer?.phone || '').toLowerCase().includes(q) ||
        (ord.trackingNumber || '').toLowerCase().includes(q)
      );
    });
  }, [safeOrders, orderSearch, orderStatusFilter]);

  // Filtered Customers
  const filteredCustomers = useMemo(() => {
    const q = customerSearch.trim().toLowerCase();
    if (!q) return safeCustomers;
    return safeCustomers.filter(
      (c) =>
        (c.fullName || '').toLowerCase().includes(q) ||
        (c.phone || '').toLowerCase().includes(q) ||
        (c.cityArea || '').toLowerCase().includes(q)
    );
  }, [safeCustomers, customerSearch]);

  const handleSaveStoreSettings = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateLayoutConfig({
      ...layoutConfig,
      store: {
        ...layoutConfig.store,
        name: storeNameInput.trim() || 'Dhakaiya Smoke',
        tagline: storeTaglineInput.trim(),
        whatsAppNumber: storeWhatsAppInput.trim() || '8801810955688',
        contactPhone: storePhoneInput.trim() || '+880 1810-955688'
      },
      delivery: {
        ...layoutConfig.delivery,
        insideDhakaFee: Math.max(0, Number(insideFeeInput) || 0),
        subDhakaFee: Math.max(0, Number(subFeeInput) || 0),
        outsideDhakaFee: Math.max(0, Number(outsideFeeInput) || 0),
        freeDeliveryThreshold: Math.max(0, Number(freeThresholdInput) || 0)
      }
    });
  };

  const handleDownloadBackup = () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      layoutConfig,
      products: safeProducts,
      orders: safeOrders,
      customers: safeCustomers,
      customerAccounts: safeCustomerAccounts,
      coupons: safeCoupons,
      reviews: safeReviews,
      sales: safeSales,
      stockMovements: safeMovements
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dhakaiya-smoke-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 flex flex-col max-w-7xl w-full mx-auto px-3 sm:px-6 py-4 space-y-5">
      {/* Top Studio Header */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Store className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black text-white">
                {layoutConfig?.store?.name || 'Dhakaiya Smoke'} • Owner Studio
              </h1>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                  isCloudConnected
                    ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30'
                    : 'bg-neutral-800 text-neutral-400 border-neutral-700'
                }`}
              >
                {isCloudConnected ? 'Cloud Live' : 'Local Session'}
              </span>
            </div>
            <p className="text-xs text-neutral-400">
              POS Register, Inventory, Online Orders, CRM &amp; Storefront Control
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!isCloudConnected ? (
            <button
              type="button"
              onClick={() => void onConnectCloud()}
              className="px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-xs font-bold text-amber-300 flex items-center gap-1.5 cursor-pointer"
            >
              <CloudOff className="w-3.5 h-3.5" />
              <span>Connect Owner Cloud</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={isCloudSyncing}
              onClick={() => void onSyncLocalToCloud()}
              className="px-3 py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/40 text-xs font-bold text-emerald-300 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Cloud className="w-3.5 h-3.5" />
              <span>{isCloudSyncing ? 'Publishing...' : 'Publish Live'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="px-3 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-xs font-bold text-neutral-200 cursor-pointer"
          >
            Preview Storefront
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="px-3 py-2 rounded-xl bg-red-950/60 hover:bg-red-900/70 border border-red-500/30 text-xs font-bold text-red-300 flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Lock</span>
          </button>
        </div>
      </div>

      {/* Summary KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-1">
            <span>Total Sales Revenue</span>
            <DollarSign className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-xl font-black text-white font-mono">
            ৳{totalRevenue.toLocaleString()}
          </div>
          <span className="text-[10px] text-neutral-500">{safeSales.length} completed receipts</span>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-1">
            <span>Estimated Net Profit</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-xl font-black text-emerald-400 font-mono">
            ৳{totalNetProfit.toLocaleString()}
          </div>
          <span className="text-[10px] text-neutral-500">After wholesale cost</span>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-1">
            <span>Active Online Orders</span>
            <ClipboardList className="w-4 h-4 text-sky-400" />
          </div>
          <div className="text-xl font-black text-sky-400 font-mono">{pendingOrdersCount}</div>
          <span className="text-[10px] text-neutral-500">{safeOrders.length} total orders</span>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-1">
            <span>Catalog &amp; Customers</span>
            <Users className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-xl font-black text-white font-mono">
            {safeProducts.length} / {safeCustomers.length}
          </div>
          <span className="text-[10px] text-neutral-500">Products / Saved CRM profiles</span>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 bg-neutral-900 border border-neutral-800 rounded-2xl p-2">
        {(
          [
            { id: 'pos', label: 'POS Terminal', icon: ShoppingCart },
            { id: 'inventory', label: `Inventory (${safeProducts.length})`, icon: Package },
            { id: 'orders', label: `Orders (${safeOrders.length})`, icon: ClipboardList },
            { id: 'customers', label: `Customers (${safeCustomers.length})`, icon: Users },
            { id: 'coupons', label: `Coupons (${safeCoupons.length})`, icon: Tag },
            { id: 'reviews', label: `Reviews (${safeReviews.length})`, icon: MessageSquare },
            { id: 'settings', label: 'Store & Backup', icon: Settings }
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                isActive
                  ? 'bg-amber-500 text-black shadow'
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: WALK-IN POS TERMINAL */}
      {activeTab === 'pos' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-neutral-900 border border-neutral-800 rounded-2xl p-4 space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={posSearch}
                onChange={(e) => setPosSearch(e.target.value)}
                placeholder="Scan or search product by name, brand, or SKU..."
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-[540px] overflow-y-auto pr-1">
              {posFilteredProducts.map((p) => {
                const stock = Number(p.stockCount ?? (p.inStock ? 20 : 0));
                const out = stock <= 0 || !p.inStock;
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={out}
                    onClick={() => handleAddToPosCart(p)}
                    className={`p-2.5 rounded-xl border text-left flex flex-col justify-between gap-2 transition-all ${
                      out
                        ? 'bg-neutral-950/50 border-neutral-800/60 opacity-50 cursor-not-allowed'
                        : 'bg-neutral-950 border-neutral-800 hover:border-amber-500/60 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <img
                        src={p.image}
                        alt={p.name}
                        onError={handleImageFallback}
                        className="w-10 h-10 rounded-lg object-cover bg-neutral-900 flex-shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{p.name}</div>
                        <div className="text-[10px] text-neutral-400 truncate">{p.brand}</div>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-1 border-t border-neutral-800/80 text-xs">
                      <span className="font-mono font-extrabold text-amber-400">
                        ৳{(Number(p.price) || 0).toLocaleString()}
                      </span>
                      <span
                        className={`text-[10px] font-mono ${
                          out ? 'text-red-400' : 'text-neutral-400'
                        }`}
                      >
                        {out ? 'Out' : `${stock} left`}
                      </span>
                    </div>
                  </button>
                );
              })}

              {posFilteredProducts.length === 0 && (
                <div className="col-span-full py-12 text-center text-xs text-neutral-400">
                  No products found. Add products in the Inventory tab first.
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-5 bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-neutral-800">
                <h2 className="text-sm font-black text-white flex items-center gap-1.5">
                  <Receipt className="w-4 h-4 text-amber-400" />
                  <span>Current POS Bill ({posCart.length})</span>
                </h2>
                {posCart.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setPosCart([])}
                    className="text-[11px] text-red-400 hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {posCart.length === 0 ? (
                  <p className="text-xs text-neutral-500 py-8 text-center">
                    Tap any product on the left to add to the register.
                  </p>
                ) : (
                  posCart.map((line, idx) => (
                    <div
                      key={`${line.product.id}-${idx}`}
                      className="p-2.5 rounded-xl bg-neutral-950 border border-neutral-800 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-white truncate">{line.product.name}</div>
                        {line.selectedOption && (
                          <div className="text-[10px] text-amber-300">{line.selectedOption}</div>
                        )}
                        <div className="text-[11px] text-neutral-400 font-mono">
                          ৳{line.product.price} × {line.quantity} = ৳
                          {(line.product.price * line.quantity).toLocaleString()}
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleUpdatePosQty(idx, line.quantity - 1)}
                          className="p-1 rounded bg-neutral-800 text-neutral-300 hover:text-white cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2 font-mono font-bold">{line.quantity}</span>
                        <button
                          type="button"
                          onClick={() => handleUpdatePosQty(idx, line.quantity + 1)}
                          className="p-1 rounded bg-neutral-800 text-neutral-300 hover:text-white cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdatePosQty(idx, 0)}
                          className="p-1 rounded text-neutral-500 hover:text-red-400 cursor-pointer ml-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 pt-2 border-t border-neutral-800 text-xs">
                <input
                  type="text"
                  value={posCustomerName}
                  onChange={(e) => setPosCustomerName(e.target.value)}
                  placeholder="Customer Name (Optional)"
                  className="bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                />
                <input
                  type="tel"
                  value={posCustomerPhone}
                  onChange={(e) => setPosCustomerPhone(e.target.value)}
                  placeholder="Phone (Optional)"
                  className="bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white placeholder-neutral-500 font-mono focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div>
                  <label className="block text-[10px] text-neutral-400 mb-1">
                    Discount (৳)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={posDiscount}
                    onChange={(e) => setPosDiscount(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white font-mono focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-neutral-400 mb-1">
                    Payment Method
                  </label>
                  <select
                    value={posPaymentMethod}
                    onChange={(e) =>
                      setPosPaymentMethod(e.target.value as 'cash' | 'bkash' | 'bank')
                    }
                    className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
                  >
                    <option value="cash">Cash</option>
                    <option value="bkash">bKash</option>
                    <option value="bank">Bank / Card</option>
                  </select>
                </div>
              </div>

              <input
                type="text"
                value={posNotes}
                onChange={(e) => setPosNotes(e.target.value)}
                placeholder="Sale note (optional)..."
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <div className="space-y-3 pt-3 border-t border-neutral-800">
              <div className="space-y-1 text-xs">
                <div className="flex justify-between text-neutral-400">
                  <span>Subtotal</span>
                  <span className="font-mono text-white">৳{posSubtotal.toLocaleString()}</span>
                </div>
                {posSafeDiscount > 0 && (
                  <div className="flex justify-between text-emerald-400">
                    <span>Discount</span>
                    <span className="font-mono">-৳{posSafeDiscount.toLocaleString()}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-black text-white pt-1">
                  <span>Total Payable</span>
                  <span className="font-mono text-amber-400">
                    ৳{posGrandTotal.toLocaleString()}
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={posCart.length === 0}
                onClick={handleFinalizePosSale}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 disabled:opacity-40 text-black font-black text-xs sm:text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Complete Sale (৳{posGrandTotal.toLocaleString()})</span>
              </button>

              {lastReceipt && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-xs text-emerald-300 flex items-center justify-between">
                  <span>
                    Saved Receipt <strong>#{lastReceipt.receiptNo}</strong> (৳
                    {lastReceipt.total.toLocaleString()})
                  </span>
                  <button
                    type="button"
                    onClick={() => setLastReceipt(null)}
                    className="text-neutral-400 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INVENTORY MANAGER */}
      {activeTab === 'inventory' && (
        <InventoryManager
          products={safeProducts}
          onUpdateProduct={onUpdateProduct}
          onAddNewProduct={onAddNewProduct}
          onDeleteProduct={onDeleteProduct}
          onOpenStockModal={handleOpenStockModal}
        />
      )}

      {/* TAB 3: ONLINE ORDERS */}
      {activeTab === 'orders' && (
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 justify-between">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search by Order ID, customer name, phone, or tracking..."
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-10 pr-4 py-2 text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
              />
            </div>
            <select
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value)}
              className="bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white font-semibold"
            >
              <option value="all">All Statuses</option>
              <option value="Processing">Processing</option>
              <option value="Confirmed">Confirmed</option>
              <option value="Shipped">Shipped</option>
              <option value="Delivered">Delivered</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>

          <div className="space-y-3">
            {filteredOrders.length === 0 ? (
              <p className="text-xs text-neutral-400 py-10 text-center">No matching orders found.</p>
            ) : (
              filteredOrders.map((ord) => (
                <div
                  key={ord.orderId}
                  className="p-4 rounded-xl bg-neutral-950 border border-neutral-800 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono font-black text-amber-400 text-sm">
                        #{ord.orderId}
                      </span>
                      <span className="text-neutral-400">{ord.createdAt}</span>
                      <span className="px-2 py-0.5 rounded bg-neutral-800 text-neutral-200 uppercase text-[10px] font-bold">
                        {ord.paymentMethod}
                      </span>
                    </div>
                    <div className="font-bold text-white">
                      {ord.customer?.fullName} •{' '}
                      <span className="font-mono text-neutral-300">{ord.customer?.phone}</span>
                    </div>
                    <div className="text-neutral-400">{ord.customer?.address}</div>
                    <div className="text-neutral-300 pt-1">
                      {ord.items
                        .map((i) => `${i.quantity}x ${i.product?.name || 'Item'}`)
                        .join(', ')}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono font-black text-emerald-400 text-sm mr-2">
                      ৳{(Number(ord.total) || 0).toLocaleString()}
                    </span>
                    <select
                      value={ord.status}
                      onChange={(e) =>
                        onUpdateOrderStatus(
                          ord.orderId,
                          e.target.value as Order['status'],
                          ord.courier,
                          ord.trackingNumber
                        )
                      }
                      className="bg-neutral-900 border border-neutral-700 rounded-lg px-2.5 py-1.5 text-xs font-bold text-white cursor-pointer"
                    >
                      <option value="Processing">Processing</option>
                      <option value="Confirmed">Confirmed</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 4: CUSTOMERS CRM */}
      {activeTab === 'customers' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 bg-neutral-900 border border-neutral-800 rounded-2xl p-4 space-y-3 h-fit">
            <h2 className="text-sm font-black text-white">Add / Save Customer</h2>
            <input
              type="text"
              value={newCustName}
              onChange={(e) => setNewCustName(e.target.value)}
              placeholder="Full Name"
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white"
            />
            <input
              type="tel"
              value={newCustPhone}
              onChange={(e) => setNewCustPhone(e.target.value)}
              placeholder="Phone Number"
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white font-mono"
            />
            <input
              type="text"
              value={newCustCity}
              onChange={(e) => setNewCustCity(e.target.value)}
              placeholder="Area / District (e.g. Bashundhara, Dhaka)"
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white"
            />
            <textarea
              rows={2}
              value={newCustAddress}
              onChange={(e) => setNewCustAddress(e.target.value)}
              placeholder="Full Delivery Address"
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-xs text-white"
            />
            <button
              type="button"
              onClick={() => {
                if (!newCustName.trim() || !newCustPhone.trim()) return;
                const nowIso = new Date().toISOString();
                onSaveCustomer({
                  id: `cust-${Date.now()}`,
                  fullName: newCustName.trim(),
                  phone: newCustPhone.trim(),
                  address: newCustAddress.trim() || 'Dhaka',
                  cityArea: newCustCity.trim() || 'Dhaka',
                  deliveryZone: 'inside-dhaka',
                  createdAt: nowIso,
                  updatedAt: nowIso
                });
                setNewCustName('');
                setNewCustPhone('');
                setNewCustAddress('');
              }}
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs cursor-pointer"
            >
              Save Customer Profile
            </button>
          </div>

          <div className="lg:col-span-8 bg-neutral-900 border border-neutral-800 rounded-2xl p-4 space-y-3">
            <input
              type="text"
              value={customerSearch}
              onChange={(e) => setCustomerSearch(e.target.value)}
              placeholder="Search customers by name, phone, or area..."
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2 text-xs text-white"
            />
            <div className="space-y-2 max-h-[480px] overflow-y-auto">
              {filteredCustomers.length === 0 ? (
                <p className="text-xs text-neutral-400 py-8 text-center">No customer records yet.</p>
              ) : (
                filteredCustomers.map((c) => (
                  <div
                    key={c.id}
                    className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-white">
                        {c.fullName} • <span className="font-mono text-amber-400">{c.phone}</span>
                      </div>
                      <div className="text-neutral-400">
                        {c.cityArea} — {c.address}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteCustomer(c.id)}
                      className="p-1.5 rounded-lg bg-neutral-900 hover:bg-red-950 text-neutral-400 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: COUPONS */}
      {activeTab === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-4 bg-neutral-900 border border-neutral-800 rounded-2xl p-4 space-y-3 h-fit text-xs">
            <h2 className="text-sm font-black text-white">Create Promo Coupon</h2>
            <input
              type="text"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
              placeholder="Code (e.g. DHAKA10)"
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white font-mono uppercase"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={couponType}
                onChange={(e) => setCouponType(e.target.value as 'percentage' | 'fixed')}
                className="bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed Amount (৳)</option>
              </select>
              <input
                type="number"
                min={1}
                value={couponValue}
                onChange={(e) => setCouponValue(Math.max(1, Number(e.target.value) || 1))}
                placeholder="Value"
                className="bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white font-mono"
              />
            </div>
            <input
              type="number"
              min={0}
              value={couponMinSpend}
              onChange={(e) => setCouponMinSpend(Math.max(0, Number(e.target.value) || 0))}
              placeholder="Minimum Spend (৳, optional)"
              className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white font-mono"
            />
            <button
              type="button"
              onClick={() => {
                if (!couponCode.trim()) return;
                onAddCoupon({
                  id: `cpn-${Date.now()}`,
                  code: couponCode.trim().toUpperCase(),
                  discountType: couponType,
                  discountValue: couponValue,
                  minSpend: couponMinSpend > 0 ? couponMinSpend : undefined,
                  active: true,
                  usageCount: 0
                });
                setCouponCode('');
              }}
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black cursor-pointer"
            >
              Add Coupon
            </button>
          </div>

          <div className="lg:col-span-8 bg-neutral-900 border border-neutral-800 rounded-2xl p-4 space-y-2.5">
            {safeCoupons.length === 0 ? (
              <p className="text-xs text-neutral-400 py-8 text-center">No promo coupons created yet.</p>
            ) : (
              safeCoupons.map((c) => (
                <div
                  key={c.id}
                  className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 flex items-center justify-between gap-3 text-xs"
                >
                  <div>
                    <span className="font-mono font-black text-amber-400 text-sm">{c.code}</span>
                    <span className="ml-2 text-neutral-300">
                      {c.discountType === 'percentage'
                        ? `${c.discountValue}% OFF`
                        : `৳${c.discountValue} OFF`}
                    </span>
                    {c.minSpend ? (
                      <span className="ml-2 text-neutral-500">(Min ৳{c.minSpend})</span>
                    ) : null}
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onToggleCoupon(c.id)}
                      className={`px-2.5 py-1 rounded-lg font-bold cursor-pointer ${
                        c.active
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-neutral-800 text-neutral-400'
                      }`}
                    >
                      {c.active ? 'Active' : 'Paused'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCoupon(c.id)}
                      className="p-1.5 rounded-lg bg-neutral-900 hover:bg-red-950 text-neutral-400 hover:text-red-400 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 6: CUSTOMER REVIEWS */}
      {activeTab === 'reviews' && (
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 space-y-3">
          {safeReviews.length === 0 ? (
            <p className="text-xs text-neutral-400 py-8 text-center">No customer reviews yet.</p>
          ) : (
            safeReviews.map((r) => (
              <div
                key={r.id}
                className="p-3.5 rounded-xl bg-neutral-950 border border-neutral-800 flex items-start justify-between gap-3 text-xs"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{r.author}</span>
                    <span className="text-amber-400 font-mono">{'★'.repeat(r.rating || 5)}</span>
                    {r.verifiedBuyer && (
                      <span className="px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-400 text-[10px] font-bold">
                        Verified Buyer
                      </span>
                    )}
                  </div>
                  <p className="text-neutral-300">{r.comment}</p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => onToggleReviewVerified(r.id)}
                    className="px-2.5 py-1 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-amber-300 font-bold cursor-pointer"
                  >
                    {r.verifiedBuyer ? 'Unverify' : 'Verify'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteReview(r.id)}
                    className="p-1.5 rounded-lg bg-neutral-900 hover:bg-red-950 text-neutral-400 hover:text-red-400 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 7: STORE SETTINGS & BACKUP */}
      {activeTab === 'settings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 text-xs">
          <form
            onSubmit={handleSaveStoreSettings}
            className="lg:col-span-7 bg-neutral-900 border border-neutral-800 rounded-2xl p-4 space-y-4"
          >
            <h2 className="text-sm font-black text-white">Store &amp; Delivery Fees</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-neutral-400 mb-1">Store Name</label>
                <input
                  type="text"
                  value={storeNameInput}
                  onChange={(e) => setStoreNameInput(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                />
              </div>
              <div>
                <label className="block text-neutral-400 mb-1">WhatsApp Number</label>
                <input
                  type="text"
                  value={storeWhatsAppInput}
                  onChange={(e) => setStoreWhatsAppInput(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-neutral-400 mb-1">Contact Phone</label>
                <input
                  type="text"
                  value={storePhoneInput}
                  onChange={(e) => setStorePhoneInput(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-neutral-400 mb-1">Tagline</label>
                <input
                  type="text"
                  value={storeTaglineInput}
                  onChange={(e) => setStoreTaglineInput(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-neutral-800">
              <div>
                <label className="block text-neutral-400 mb-1">Inside Dhaka (৳)</label>
                <input
                  type="number"
                  value={insideFeeInput}
                  onChange={(e) => setInsideFeeInput(Number(e.target.value) || 0)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-neutral-400 mb-1">Sub-Dhaka (৳)</label>
                <input
                  type="number"
                  value={subFeeInput}
                  onChange={(e) => setSubFeeInput(Number(e.target.value) || 0)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-neutral-400 mb-1">Outside Dhaka (৳)</label>
                <input
                  type="number"
                  value={outsideFeeInput}
                  onChange={(e) => setOutsideFeeInput(Number(e.target.value) || 0)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>
              <div>
                <label className="block text-neutral-400 mb-1">Free Delivery Min (৳)</label>
                <input
                  type="number"
                  value={freeThresholdInput}
                  onChange={(e) => setFreeThresholdInput(Number(e.target.value) || 0)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white font-mono"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black cursor-pointer"
              >
                Save Store Settings
              </button>
              <button
                type="button"
                onClick={onResetLayoutConfig}
                className="px-4 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Layout Defaults</span>
              </button>
            </div>
          </form>

          <div className="lg:col-span-5 bg-neutral-900 border border-neutral-800 rounded-2xl p-4 space-y-4">
            <h2 className="text-sm font-black text-white">Backup, Restore &amp; Data Reset</h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="px-3.5 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-amber-400" />
                <span>Export JSON Backup</span>
              </button>

              <label className="px-3.5 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-bold flex items-center gap-1.5 cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-sky-400" />
                <span>Import JSON Backup</span>
                <input
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      const res = onImportBackup(String(reader.result || ''));
                      setBackupMessage(res.message);
                    };
                    reader.readAsText(file);
                    e.target.value = '';
                  }}
                />
              </label>

              <button
                type="button"
                onClick={onRestoreSampleData}
                className="px-3.5 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-amber-300 font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Load Demo Catalog</span>
              </button>
            </div>

            {backupMessage && (
              <p className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/25 rounded-xl p-2.5">
                {backupMessage}
              </p>
            )}

            <div className="pt-3 border-t border-neutral-800 space-y-2">
              <div className="text-red-400 font-bold flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4" />
                <span>Clear Store Data</span>
              </div>
              {confirmClearScope ? (
                <div className="p-3 rounded-xl bg-red-950/50 border border-red-500/40 space-y-2">
                  <p className="text-red-200">
                    Confirm clearing <strong>{confirmClearScope}</strong>? This cannot be undone.
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onClearData(confirmClearScope);
                        setConfirmClearScope(null);
                      }}
                      className="px-3 py-1.5 rounded-lg bg-red-600 text-white font-bold cursor-pointer"
                    >
                      Yes, Clear
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmClearScope(null)}
                      className="px-3 py-1.5 rounded-lg bg-neutral-800 text-neutral-300 cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {(['products', 'orders', 'customers', 'pos', 'all'] as ClearDataScope[]).map(
                    (scope) => (
                      <button
                        key={scope}
                        type="button"
                        onClick={() => setConfirmClearScope(scope)}
                        className="px-2.5 py-1 rounded-lg bg-neutral-950 hover:bg-red-950/60 border border-neutral-800 text-neutral-300 hover:text-red-300 capitalize cursor-pointer"
                      >
                        Clear {scope}
                      </button>
                    )
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Stock In / Stock Out Modal */}
      {stockModalProduct && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setStockModalProduct(null)}
        >
          <form
            onSubmit={handleSubmitStockAdjustment}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-neutral-900 border border-neutral-800 rounded-2xl p-5 space-y-4 text-xs"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-black text-white">
                {stockModalType === 'stock-in' ? 'Stock In (+)' : 'Stock Out (-)'} —{' '}
                {stockModalProduct.name}
              </h3>
              <button
                type="button"
                onClick={() => setStockModalProduct(null)}
                className="text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-neutral-400 mb-1">Quantity</label>
              <input
                type="number"
                min={1}
                required
                value={stockModalQty}
                onChange={(e) => setStockModalQty(Math.max(1, Number(e.target.value) || 1))}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white font-mono"
              />
            </div>

            {stockModalProduct.colorOptions && stockModalProduct.colorOptions.length > 0 && (
              <div>
                <label className="block text-neutral-400 mb-1">Color Variant</label>
                <select
                  value={stockModalColor}
                  onChange={(e) => setStockModalColor(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white"
                >
                  {stockModalProduct.colorOptions.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <label className="block text-neutral-400 mb-1">Note (Optional)</label>
              <input
                type="text"
                value={stockModalNote}
                onChange={(e) => setStockModalNote(e.target.value)}
                placeholder="Supplier shipment, damaged item, etc."
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black cursor-pointer"
            >
              Confirm Stock Update
            </button>
          </form>
        </div>
      )}
    </div>
  );
};

export default AdminPOS;
