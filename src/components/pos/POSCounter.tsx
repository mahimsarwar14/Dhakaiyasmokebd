import { createPortal } from 'react-dom';
import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Plus, 
  Minus, 
  Trash2, 
  Receipt, 
  CreditCard, 
  Banknote, 
  Smartphone, 
  User, 
  Phone, 
  CheckCircle2, 
  Printer, 
  X, 
  Percent,
  ShoppingBag,
  ArrowRight,
  Landmark
} from 'lucide-react';
import { DhakaiyaLogo } from '../DhakaiyaLogo';
import { Product, POSSale, POSSaleItem, CustomerRecord, Order } from '../../types';

interface POSCounterProps {
  products: Product[];
  customers?: CustomerRecord[];
  orders?: Order[];
  sales?: POSSale[];
  onCompleteSale: (sale: POSSale) => void;
  onSaveCustomer?: (customer: CustomerRecord) => void;
  activeCashier?: string;
  logoUrl?: string;
  storeName?: string;
}

export const POSCounter: React.FC<POSCounterProps> = ({
  products,
  customers = [],
  orders = [],
  sales = [],
  onCompleteSale,
  onSaveCustomer,
  activeCashier = 'Store Owner',
  logoUrl,
  storeName
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedOptionsByProduct, setSelectedOptionsByProduct] = useState<Record<string, string>>({});
  const [cart, setCart] = useState<POSSaleItem[]>([]);
  const [discountAmount, setDiscountAmount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'bkash' | 'bank' | 'card'>('cash');
  const [cashReceived, setCashReceived] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [customerPhone, setCustomerPhone] = useState<string>('');
  const [showCustomerSuggestions, setShowCustomerSuggestions] = useState<boolean>(false);

  const normalizePhone = (ph?: string) => (ph || '').replace(/[^0-9]/g, '').replace(/^88/, '');

  const directoryProfiles = useMemo(() => {
    const map = new Map<
      string,
      { key: string; name: string; phone: string; orderCount: number; totalSpent: number }
    >();

    const upsert = (rawPhone?: string, rawName?: string) => {
      const norm = normalizePhone(rawPhone);
      const cleanName = (rawName || '').trim();
      if (!norm && !cleanName) return null;
      if (cleanName.toLowerCase() === 'walk-in customer' && !norm) return null;
      const key = norm.length >= 6 ? `p:${norm}` : `n:${cleanName.toLowerCase()}`;
      const existing = map.get(key);
      if (existing) {
        if ((!existing.name || existing.name === 'Walk-in Customer') && cleanName && cleanName !== 'Walk-in Customer') {
          existing.name = cleanName;
        }
        if (!existing.phone && rawPhone) existing.phone = rawPhone.trim();
        return existing;
      }
      const created = {
        key,
        name: cleanName || 'Walk-in Customer',
        phone: (rawPhone || '').trim(),
        orderCount: 0,
        totalSpent: 0
      };
      map.set(key, created);
      return created;
    };

    customers.forEach((c) => {
      const entry = upsert(c.phone, c.fullName);
      if (entry && c.fullName.trim()) entry.name = c.fullName.trim();
    });

    const seenOrderIds = new Set<string>();
    orders.forEach((ord) => {
      seenOrderIds.add(ord.orderId);
      const entry = upsert(ord.customer?.phone, ord.customer?.fullName);
      if (!entry) return;
      entry.orderCount += 1;
      if (ord.status !== 'Cancelled' && ord.status !== 'Returned') {
        entry.totalSpent += Number(ord.total) || 0;
      }
    });

    sales.forEach((s) => {
      if (seenOrderIds.has(s.receiptNo)) return;
      const entry = upsert(s.customerPhone, s.customerName);
      if (!entry) return;
      entry.orderCount += 1;
      entry.totalSpent += Number(s.total) || 0;
    });

    return Array.from(map.values()).sort((a, b) => b.totalSpent - a.totalSpent);
  }, [customers, orders, sales]);

  const matchedCustomerProfile = useMemo(() => {
    const normPhone = normalizePhone(customerPhone);
    const cleanName = customerName.trim().toLowerCase();
    if (normPhone.length >= 6) {
      return directoryProfiles.find((p) => normalizePhone(p.phone) === normPhone) || null;
    }
    if (cleanName.length >= 2) {
      return directoryProfiles.find((p) => p.name.toLowerCase() === cleanName) || null;
    }
    return null;
  }, [directoryProfiles, customerName, customerPhone]);

  const customerSuggestions = useMemo(() => {
    const q = (customerName || customerPhone).trim().toLowerCase();
    if (!q) return directoryProfiles.slice(0, 6);
    const qDigits = normalizePhone(q);
    return directoryProfiles
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          (qDigits.length >= 3 && normalizePhone(p.phone).includes(qDigits)) ||
          p.phone.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [directoryProfiles, customerName, customerPhone]);
  const [saleNote, setSaleNote] = useState<string>('');
  const [completedSaleModal, setCompletedSaleModal] = useState<POSSale | null>(null);
  const [isCompletingSale, setIsCompletingSale] = useState(false);

  const getDefaultOption = (product: Product): string | undefined => {
    if (product.colorOptions && product.colorOptions.length > 0) {
      if (product.colorStock) {
        const availableColor = product.colorOptions.find(
          (c) => (product.colorStock?.[c] ?? 1) > 0
        );
        if (availableColor) return availableColor;
      }
      return product.colorOptions[0];
    }
    if (product.defaultStrength) return product.defaultStrength;
    if (product.strengthOptions && product.strengthOptions.length > 0) {
      return product.strengthOptions[0];
    }
    if (product.resistanceOptions && product.resistanceOptions.length > 0) {
      return product.resistanceOptions[0];
    }
    return undefined;
  };

  const getActiveOption = (product: Product): string | undefined => {
    return selectedOptionsByProduct[product.id] ?? getDefaultOption(product);
  };

  const getOptionMaxStock = (product: Product, option?: string): number => {
    const baseStock = product.stockCount ?? (product.inStock ? 20 : 0);
    if (
      option &&
      product.colorStock &&
      typeof product.colorStock[option] === 'number'
    ) {
      return Math.max(0, product.colorStock[option]);
    }
    return Math.max(0, baseStock);
  };

  // Filter products for quick POS lookup
  const filteredProducts = products.filter((p) => {
    const q = searchQuery.toLowerCase();
    const matchesQuery = 
      (p.name || '').toLowerCase().includes(q) ||
      (p.brand || '').toLowerCase().includes(q) ||
      (p.sku && p.sku.toLowerCase().includes(q));
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    return matchesQuery && matchesCategory;
  });

  const addToCart = (product: Product, explicitOption?: string) => {
    const chosenOption = explicitOption ?? getActiveOption(product);
    const availableStock = getOptionMaxStock(product, chosenOption);
    if (!product.inStock || availableStock <= 0) return;

    const costPrice = product.costPrice || Math.round(product.price * 0.68);
    const sellingPrice = product.price;

    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) =>
          item.productId === product.id &&
          (item.selectedOption || '') === (chosenOption || '')
      );
      if (existingIndex > -1) {
        const current = prev[existingIndex];
        if (current.quantity >= availableStock) return prev;
        const newQty = current.quantity + 1;
        const subtotal = newQty * current.sellingPrice;
        const totalCost = newQty * current.costPrice;
        return prev.map((item, i) =>
          i === existingIndex
            ? { ...item, quantity: newQty, subtotal, totalCost, profit: subtotal - totalCost }
            : item
        );
      }

      const newItem: POSSaleItem = {
        productId: product.id,
        name: product.name,
        category: product.category,
        quantity: 1,
        costPrice,
        sellingPrice,
        subtotal: sellingPrice,
        totalCost: costPrice,
        profit: sellingPrice - costPrice,
        selectedOption: chosenOption
      };
      return [...prev, newItem];
    });
  };

  const updateQuantity = (index: number, delta: number) => {
    setCart((prev) => {
      const current = prev[index];
      if (!current) return prev;
      const productRef = products.find((p) => p.id === current.productId);
      const maxStock = productRef
        ? getOptionMaxStock(productRef, current.selectedOption)
        : Infinity;
      const newQty = current.quantity + delta;

      if (newQty <= 0) {
        return prev.filter((_, i) => i !== index);
      }
      if (delta > 0 && newQty > maxStock) {
        return prev;
      }

      const subtotal = newQty * current.sellingPrice;
      const totalCost = newQty * current.costPrice;
      return prev.map((item, i) =>
        i === index
          ? { ...item, quantity: newQty, subtotal, totalCost, profit: subtotal - totalCost }
          : item
      );
    });
  };

  const removeFromCart = (index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const clearCart = () => {
    setCart([]);
    setDiscountAmount(0);
    setCashReceived('');
    setSaleNote('');
  };

  // Totals calculations
  const rawSubtotal = cart.reduce((sum, item) => sum + item.subtotal, 0);
  const totalCost = cart.reduce((sum, item) => sum + item.totalCost, 0);
  const finalTotal = Math.max(0, rawSubtotal - discountAmount);
  const netProfit = finalTotal - totalCost;
  const profitMargin = finalTotal > 0 ? ((netProfit / finalTotal) * 100) : 0;

  const cashNum = parseFloat(cashReceived) || 0;
  const changeGiven = paymentMethod === 'cash' && cashNum > finalTotal ? cashNum - finalTotal : 0;

  const handleCheckout = () => {
    if (cart.length === 0 || isCompletingSale) return;
    setIsCompletingSale(true);

    const receiptNo = `POS-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dateStr = now.toISOString().split('T')[0];

    const saleRecord: POSSale = {
      id: `sale-${Date.now()}`,
      receiptNo,
      timestamp: timeStr,
      date: dateStr,
      items: cart.map((it) => ({ ...it })),
      subtotal: rawSubtotal,
      discount: discountAmount,
      total: finalTotal,
      totalCost,
      netProfit,
      profitMargin: parseFloat(profitMargin.toFixed(2)),
      paymentMethod,
      cashReceived: paymentMethod === 'cash' ? cashNum : undefined,
      changeGiven: paymentMethod === 'cash' ? changeGiven : undefined,
      customerName: customerName.trim(),
      customerPhone: customerPhone.trim() || undefined,
      cashier: activeCashier,
      notes: saleNote.trim() || undefined
    };

    if (onSaveCustomer && customerName.trim() && customerPhone.trim()) {
      const normNewPhone = normalizePhone(customerPhone);
      const alreadySaved = customers.some((c) => normalizePhone(c.phone) === normNewPhone);
      if (!alreadySaved && normNewPhone.length >= 6) {
        const nowIso = new Date().toISOString();
        onSaveCustomer({
          id: `cust-pos-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          fullName: customerName.trim(),
          phone: customerPhone.trim(),
          address: 'Walk-in / Counter',
          cityArea: 'Dhaka',
          deliveryZone: 'inside-dhaka',
          tags: ['POS Walk-in'],
          createdAt: nowIso,
          updatedAt: nowIso
        });
      }
    }

    onCompleteSale(saleRecord);
    setCompletedSaleModal(saleRecord);
    clearCart();
    setIsCompletingSale(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-full">
      {/* Left: Product Catalog & Fast Lookup (7 cols) */}
      <div className="lg:col-span-7 flex flex-col gap-4">
        {/* Search & Category Filter */}
        <div className="bg-neutral-900/90 border border-neutral-800 rounded-2xl p-4 flex flex-col gap-3">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
            <input
              type="text"
              id="pos-product-search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Quick barcode / SKU / product name search (e.g., Tokyo, XROS, DS-NIC-101)..."
              className="w-full bg-neutral-950 border border-neutral-800 text-sm text-neutral-100 placeholder-neutral-500 pl-10 pr-4 py-2.5 rounded-xl focus:outline-none focus:border-amber-500/60"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Category quick tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
            {[
              { id: 'all', label: 'All Items' },
              { id: 'nicsalts', label: 'Nic Salts' },
              { id: 'freebase', label: 'Freebase' },
              { id: 'device', label: 'Devices' },
              { id: 'disposable', label: 'Disposables' },
              { id: 'coils-cartridge', label: 'Coils & Pods' },
              { id: 'cotton', label: 'Cotton' },
            ].map((cat) => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  selectedCategory === cat.id
                    ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                    : 'bg-neutral-800/80 text-neutral-300 hover:bg-neutral-700 hover:text-white'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Product Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 overflow-y-auto max-h-[560px] pr-1">
          {filteredProducts.length === 0 ? (
            <div className="col-span-full py-16 text-center bg-neutral-900/60 border border-neutral-800 rounded-2xl text-neutral-400">
              <ShoppingBag className="w-8 h-8 mx-auto mb-2 text-neutral-600" />
              <p className="text-sm font-bold text-white">
                {products.length === 0 ? 'No products in catalog yet' : 'No matching products'}
              </p>
              <p className="text-xs text-neutral-500 mt-1">
                {products.length === 0
                  ? 'Add products in the Products & Photos tab to start billing.'
                  : 'Try a different search term or category tab.'}
              </p>
            </div>
          ) : (
            filteredProducts.map((p) => {
              const activeOption = getActiveOption(p);
              const stock = getOptionMaxStock(p, activeOption);
              const isLowStock = stock > 0 && stock <= (p.minStockAlert || 8);
              const isOutOfStock = !p.inStock || stock <= 0;
              const hasColorOptions = Boolean(p.colorOptions && p.colorOptions.length > 0);
              const variantChoices = hasColorOptions
                ? p.colorOptions!
                : p.strengthOptions && p.strengthOptions.length > 0
                ? p.strengthOptions
                : p.resistanceOptions && p.resistanceOptions.length > 0
                ? p.resistanceOptions
                : [];

              return (
                <div
                  key={p.id}
                  id={`pos-item-${p.id}`}
                  onClick={() => {
                    if (!isOutOfStock) addToCart(p, activeOption);
                  }}
                  role="button"
                  tabIndex={isOutOfStock ? -1 : 0}
                  onKeyDown={(e) => {
                    if ((e.key === 'Enter' || e.key === ' ') && !isOutOfStock) {
                      e.preventDefault();
                      addToCart(p, activeOption);
                    }
                  }}
                  className={`flex flex-col text-left p-3 rounded-xl border transition-all duration-150 group relative ${
                    isOutOfStock
                      ? 'bg-neutral-900/40 border-neutral-800/60 opacity-65 cursor-not-allowed'
                      : 'bg-neutral-900 border-neutral-800 hover:border-amber-500/50 hover:bg-neutral-800/80 hover:shadow-lg hover:shadow-amber-500/10 cursor-pointer'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    <span className="text-[10px] font-mono text-neutral-400 font-bold uppercase truncate">
                      {p.sku || p.brand}
                    </span>
                    <span
                      className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${
                        isOutOfStock
                          ? 'bg-red-500/20 text-red-400 border border-red-500/30'
                          : isLowStock
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          : 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      }`}
                    >
                      {isOutOfStock ? '0 in stock' : `${stock} left`}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-white line-clamp-2 mb-1.5 group-hover:text-amber-300 transition-colors">
                    {p.name}
                  </h4>

                  {/* Color / Variant Quick Pills */}
                  {variantChoices.length > 0 && (
                    <div
                      className="flex flex-wrap gap-1 mb-2"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {variantChoices.map((opt) => {
                        const optStock = hasColorOptions ? getOptionMaxStock(p, opt) : stock;
                        const optOut = optStock <= 0;
                        const isChosen = activeOption === opt;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() =>
                              setSelectedOptionsByProduct((prev) => ({
                                ...prev,
                                [p.id]: opt
                              }))
                            }
                            title={
                              hasColorOptions
                                ? `${opt}: ${optStock} in stock`
                                : opt
                            }
                            className={`px-1.5 py-0.5 rounded text-[10px] font-bold border transition-colors cursor-pointer ${
                              isChosen
                                ? optOut
                                  ? 'bg-red-500/20 text-red-300 border-red-500'
                                  : 'bg-amber-500/25 text-amber-300 border-amber-500'
                                : optOut
                                ? 'bg-neutral-950 text-neutral-500 border-neutral-800 line-through'
                                : 'bg-neutral-950 text-neutral-400 border-neutral-800 hover:text-white'
                            }`}
                          >
                            {opt}
                            {hasColorOptions ? ` (${optStock})` : ''}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="mt-auto pt-2 border-t border-neutral-800 flex items-center justify-between">
                    <div>
                      <span className="text-sm font-extrabold text-amber-400 font-mono">
                        ৳{p.price}
                      </span>
                      <span className="text-[10px] text-neutral-500 ml-1.5 font-mono">
                        Cost: ৳{p.costPrice || Math.round(p.price * 0.68)}
                      </span>
                    </div>
                    <div
                      className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors ${
                        isOutOfStock
                          ? 'bg-neutral-800 text-neutral-600'
                          : 'bg-amber-500/10 text-amber-400 group-hover:bg-amber-500 group-hover:text-black'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right: Active Bill Register & Checkout (5 cols) */}
      <div className="lg:col-span-5 flex flex-col gap-4 bg-neutral-900 border border-neutral-800 rounded-2xl p-4 shadow-xl">
        <div className="flex items-center justify-between pb-3 border-b border-neutral-800">
          <div className="flex items-center gap-2">
            <Receipt className="w-5 h-5 text-amber-400" />
            <h3 className="text-sm font-extrabold text-white">
              POS Current Register
            </h3>
            <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-mono font-bold">
              {cart.length} items
            </span>
          </div>

          {cart.length > 0 && (
            <button
              onClick={clearCart}
              className="text-xs text-red-400 hover:text-red-300 font-semibold cursor-pointer flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear
            </button>
          )}
        </div>

        {/* Customer & Cashier Info (with 1-Click Directory Picker & Blank Name Option) */}
        <div className="relative space-y-1.5">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-neutral-950 border border-neutral-800 focus-within:border-amber-500/60 rounded-xl p-2.5 flex items-center gap-2">
              <User className="w-4 h-4 text-neutral-400 flex-shrink-0" />
              <input
                type="text"
                value={customerName}
                onFocus={() => setShowCustomerSuggestions(true)}
                onBlur={() => setTimeout(() => setShowCustomerSuggestions(false), 180)}
                onChange={(e) => {
                  setCustomerName(e.target.value);
                  setShowCustomerSuggestions(true);
                }}
                placeholder="Name (or leave blank)"
                className="w-full bg-transparent text-white text-xs placeholder-neutral-500 focus:outline-none"
              />
              {customerName && (
                <button
                  type="button"
                  onClick={() => setCustomerName('')}
                  title="Leave customer name blank"
                  className="text-neutral-500 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
            <div className="bg-neutral-950 border border-neutral-800 focus-within:border-amber-500/60 rounded-xl p-2.5 flex items-center gap-2">
              <Phone className="w-4 h-4 text-neutral-400 flex-shrink-0" />
              <input
                type="text"
                value={customerPhone}
                onFocus={() => setShowCustomerSuggestions(true)}
                onBlur={() => setTimeout(() => setShowCustomerSuggestions(false), 180)}
                onChange={(e) => {
                  setCustomerPhone(e.target.value);
                  setShowCustomerSuggestions(true);
                }}
                placeholder="Phone (Optional)"
                className="w-full bg-transparent text-white text-xs placeholder-neutral-500 focus:outline-none"
              />
              {customerPhone && (
                <button
                  type="button"
                  onClick={() => setCustomerPhone('')}
                  title="Clear phone"
                  className="text-neutral-500 hover:text-white cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {matchedCustomerProfile && (
            <div className="flex items-center justify-between px-2.5 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/25 text-[11px]">
              <span className="text-amber-300 font-semibold truncate">
                {matchedCustomerProfile.name}
                {matchedCustomerProfile.totalSpent >= 10000 || matchedCustomerProfile.orderCount >= 3 ? ' ★ VIP' : ''}
              </span>
              <span className="text-neutral-300 font-mono font-bold flex-shrink-0">
                {matchedCustomerProfile.orderCount} order{matchedCustomerProfile.orderCount === 1 ? '' : 's'} • ৳{matchedCustomerProfile.totalSpent.toLocaleString()}
              </span>
            </div>
          )}

          {showCustomerSuggestions && customerSuggestions.length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-1 z-30 bg-neutral-950 border border-neutral-700 rounded-xl shadow-2xl overflow-hidden max-h-48 overflow-y-auto">
              <div className="px-2.5 py-1.5 bg-neutral-900/90 border-b border-neutral-800 text-[10px] font-bold uppercase tracking-wider text-neutral-400 flex justify-between">
                <span>Saved &amp; Past Customers</span>
                <span>Click to fill</span>
              </div>
              {customerSuggestions.map((prof) => (
                <button
                  key={prof.key}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    setCustomerName(prof.name === 'Walk-in Customer' ? '' : prof.name);
                    setCustomerPhone(prof.phone);
                    setShowCustomerSuggestions(false);
                  }}
                  className="w-full px-3 py-2 text-left hover:bg-neutral-900 border-b border-neutral-800/60 last:border-b-0 flex items-center justify-between gap-2 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">{prof.name}</div>
                    <div className="text-[10px] text-neutral-400 font-mono">
                      {prof.phone || 'No phone'}
                    </div>
                  </div>
                  <div className="text-right font-mono text-[10px] flex-shrink-0">
                    <div className="text-amber-400 font-bold">৳{prof.totalSpent.toLocaleString()}</div>
                    <div className="text-neutral-500">
                      {prof.orderCount} order{prof.orderCount === 1 ? '' : 's'}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Cart Item Rows */}
        <div className="flex-1 overflow-y-auto max-h-64 flex flex-col gap-2 pr-1">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-neutral-500">
              <ShoppingBag className="w-10 h-10 mb-2 stroke-1 text-neutral-600" />
              <p className="text-xs font-semibold">No items in register</p>
              <p className="text-[11px] text-neutral-600">Scan or tap products from the catalog to add</p>
            </div>
          ) : (
            cart.map((item, idx) => {
              const productRef = products.find((p) => p.id === item.productId);
              const maxStock = productRef
                ? getOptionMaxStock(productRef, item.selectedOption)
                : Infinity;
              const atMax = item.quantity >= maxStock;

              return (
                <div
                  key={`${item.productId}-${item.selectedOption || ''}-${idx}`}
                  className="bg-neutral-950/80 border border-neutral-800/80 rounded-xl p-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="flex-1 min-w-0">
                    <div className="font-bold text-white truncate">{item.name}</div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-neutral-400 mt-0.5">
                      {item.selectedOption && (
                        <span className="px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30 font-semibold text-[10px]">
                          {item.selectedOption}
                        </span>
                      )}
                      <span className="font-mono text-amber-400">৳{item.sellingPrice}</span>
                      <span>•</span>
                      <span className="text-emerald-400 font-mono text-[10px]">
                        Profit: ৳{item.profit}
                      </span>
                    </div>
                  </div>

                  {/* Qty controls */}
                  <div className="flex items-center gap-1.5 bg-neutral-900 border border-neutral-800 rounded-lg p-1">
                    <button
                      type="button"
                      onClick={() => updateQuantity(idx, -1)}
                      className="w-5 h-5 rounded flex items-center justify-center text-neutral-300 hover:bg-neutral-800 hover:text-white cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-6 text-center font-mono font-bold text-white text-xs">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={atMax}
                      onClick={() => updateQuantity(idx, 1)}
                      title={atMax ? 'Maximum available stock reached' : 'Increase quantity'}
                      className="w-5 h-5 rounded flex items-center justify-center text-neutral-300 hover:bg-neutral-800 hover:text-white disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <div className="text-right min-w-[65px]">
                    <div className="font-mono font-bold text-white">৳{item.subtotal}</div>
                  </div>

                  <button
                    type="button"
                    onClick={() => removeFromCart(idx)}
                    className="text-neutral-500 hover:text-red-400 transition-colors p-1 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Live Bill Summary */}
        <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3.5 flex flex-col gap-2 text-xs">
          <div className="flex justify-between text-neutral-400">
            <span>Subtotal</span>
            <span className="font-mono font-bold text-white">৳{rawSubtotal}</span>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-neutral-400">
              <span className="flex items-center gap-1">
                <Percent className="w-3 h-3 text-amber-400" />
                Discount (BDT)
              </span>
              <div className="w-24">
                <input
                  type="number"
                  min="0"
                  value={discountAmount || ''}
                  onChange={(e) => setDiscountAmount(Math.max(0, parseFloat(e.target.value) || 0))}
                  placeholder="0"
                  className="w-full bg-neutral-900 border border-neutral-800 rounded px-2 py-1 text-right text-xs text-amber-400 font-mono font-bold focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>
            {rawSubtotal > 0 && (
              <div className="flex items-center justify-end gap-1 flex-wrap">
                {[
                  { label: '5%', val: Math.round(rawSubtotal * 0.05) },
                  { label: '10%', val: Math.round(rawSubtotal * 0.1) },
                  { label: '৳50', val: 50 },
                  { label: '৳100', val: 100 }
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => setDiscountAmount(Math.min(rawSubtotal, preset.val))}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-mono font-bold border transition-colors cursor-pointer ${
                      discountAmount === Math.min(rawSubtotal, preset.val)
                        ? 'bg-amber-500 text-black border-amber-400'
                        : 'bg-neutral-900 text-neutral-400 border-neutral-800 hover:border-amber-500/40 hover:text-amber-300'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
                {discountAmount > 0 && (
                  <button
                    type="button"
                    onClick={() => setDiscountAmount(0)}
                    className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-neutral-900 text-red-300 border border-red-500/30 hover:bg-red-500/15 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Profit telemetry for Admins */}
          <div
            className={`pt-2 border-t border-neutral-800/80 flex items-center justify-between text-[11px] px-2 py-1.5 rounded-lg border ${
              netProfit < 0
                ? 'bg-red-950/30 border-red-500/30'
                : 'bg-emerald-950/20 border-emerald-500/20'
            }`}
          >
            <span className={`font-medium ${netProfit < 0 ? 'text-red-400' : 'text-emerald-400'}`}>
              {netProfit < 0 ? 'Est. Net Loss:' : 'Est. Net Profit:'}
            </span>
            <div className="flex items-center gap-2 font-mono">
              <span className={`font-bold ${netProfit < 0 ? 'text-red-400' : 'text-emerald-400'}`}>
                {netProfit >= 0 ? `৳${netProfit}` : `-৳${Math.abs(netProfit)}`}
              </span>
              <span
                className={`font-semibold ${
                  netProfit < 0 ? 'text-red-300/80' : 'text-emerald-300/70'
                }`}
              >
                ({profitMargin.toFixed(1)}% Margin)
              </span>
            </div>
          </div>

          <div className="pt-2 border-t border-neutral-800 flex justify-between items-baseline">
            <span className="text-sm font-extrabold text-white">Grand Total</span>
            <span className="text-xl font-extrabold text-amber-400 font-mono">
              ৳{finalTotal}
            </span>
          </div>
        </div>

        {/* Payment Methods */}
        <div className="flex flex-col gap-2">
          <label className="text-[11px] font-bold uppercase tracking-wider text-neutral-400">
            Payment Mode
          </label>
          <div className="grid grid-cols-4 gap-2">
            {[
              { id: 'cash', label: 'Cash', icon: Banknote },
              { id: 'bkash', label: 'bKash', icon: Smartphone },
              { id: 'bank', label: 'Bank', icon: Landmark },
              { id: 'card', label: 'Card / POS', icon: CreditCard },
            ].map((m) => {
              const Icon = m.icon;
              const isSelected = paymentMethod === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id as 'cash' | 'bkash' | 'bank' | 'card')}
                  className={`flex flex-col items-center justify-center p-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-amber-500 text-black border-amber-400 shadow-md shadow-amber-500/20'
                      : 'bg-neutral-950 text-neutral-300 border-neutral-800 hover:border-neutral-700'
                  }`}
                >
                  <Icon className="w-4 h-4 mb-1" />
                  <span className="text-[11px]">{m.label}</span>
                </button>
              );
            })}
          </div>

          {/* Cash calculation helper with Quick BDT Tender */}
          {paymentMethod === 'cash' && (
            <div className="mt-1 bg-neutral-950 border border-neutral-800 p-2.5 rounded-xl text-xs space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-[10px] text-neutral-400 font-semibold block mb-1">
                    Cash Received (৳)
                  </label>
                  <input
                    type="number"
                    value={cashReceived}
                    onChange={(e) => setCashReceived(e.target.value)}
                    placeholder={`৳${finalTotal}`}
                    className="w-full bg-neutral-900 border border-neutral-800 rounded-lg px-2.5 py-1.5 text-white font-mono text-xs focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-neutral-400 font-semibold block mb-1">
                    {cashReceived !== '' && Number(cashReceived) < finalTotal
                      ? 'Short Amount (৳)'
                      : 'Change to Return (৳)'}
                  </label>
                  <div
                    className={`w-full bg-neutral-900 border rounded-lg px-2.5 py-1.5 font-mono font-bold text-xs ${
                      cashReceived !== '' && Number(cashReceived) < finalTotal
                        ? 'border-red-500/40 text-red-400'
                        : 'border-neutral-800 text-emerald-400'
                    }`}
                  >
                    {cashReceived !== '' && Number(cashReceived) < finalTotal
                      ? `Due ৳${Math.max(0, finalTotal - (Number(cashReceived) || 0))}`
                      : `৳${changeGiven}`}
                  </div>
                </div>
              </div>

              {finalTotal > 0 && (
                <div className="flex items-center gap-1 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setCashReceived(String(finalTotal))}
                    className="px-2 py-0.5 rounded-md bg-amber-500/15 hover:bg-amber-500 hover:text-black border border-amber-500/35 text-amber-300 font-mono text-[10px] font-bold cursor-pointer transition-colors"
                  >
                    Exact
                  </button>
                  {[500, 1000, 2000, 5000].map((bill) => (
                    <button
                      key={bill}
                      type="button"
                      onClick={() => setCashReceived(String(bill))}
                      className={`px-2 py-0.5 rounded-md border font-mono text-[10px] font-bold cursor-pointer transition-colors ${
                        Number(cashReceived) === bill
                          ? 'bg-amber-500 text-black border-amber-400'
                          : 'bg-neutral-900 text-neutral-300 border-neutral-800 hover:border-neutral-600'
                      }`}
                    >
                      ৳{bill}
                    </button>
                  ))}
                  {cashReceived !== '' && (
                    <button
                      type="button"
                      onClick={() => setCashReceived('')}
                      className="ml-auto px-1.5 py-0.5 rounded text-[10px] text-neutral-400 hover:text-white cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Checkout Button */}
        <button
          onClick={handleCheckout}
          disabled={cart.length === 0 || isCompletingSale}
          className={`w-full py-3.5 rounded-xl font-black text-sm tracking-wide uppercase transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer shadow-lg ${
            cart.length === 0 || isCompletingSale
              ? 'bg-neutral-800 text-neutral-500 cursor-not-allowed'
              : 'bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black shadow-amber-500/25 active:scale-[0.98]'
          }`}
        >
          <CheckCircle2 className="w-4 h-4" />
          Complete Sale {cart.length > 0 ? `(${cart.reduce((s, it) => s + (Number(it.quantity) || 0), 0)} pcs • ৳${finalTotal})` : `(৳${finalTotal})`}
        </button>
      </div>

      {/* Receipt Modal after sale */}
      {completedSaleModal && (
        <div
          onClick={() => setCompletedSaleModal(null)}
          className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-neutral-900 border border-neutral-800 rounded-2xl max-w-md w-full p-6 text-white shadow-2xl relative"
          >
            <button
              type="button"
              onClick={() => setCompletedSaleModal(null)}
              className="absolute top-4 right-4 text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center pb-4 border-b border-dashed border-neutral-700 flex flex-col items-center">
              <div className="mb-2">
                <DhakaiyaLogo
                  variant="full"
                  size="sm"
                  showTagline={true}
                  logoUrl={logoUrl}
                  storeName={storeName}
                />
              </div>
              <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 text-xs font-bold my-1">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Payment Confirmed</span>
              </div>
              <p className="text-xs text-neutral-400 font-mono">
                Official POS Invoice #{completedSaleModal.receiptNo}
              </p>
            </div>

            <div className="py-4 space-y-2 text-xs font-mono border-b border-dashed border-neutral-700">
              <div className="flex justify-between text-neutral-400">
                <span>Date & Time:</span>
                <span className="text-white">{completedSaleModal.date} {completedSaleModal.timestamp}</span>
              </div>
              <div className="flex justify-between text-neutral-400">
                <span>Customer:</span>
                <span className="text-white">{completedSaleModal.customerName}</span>
              </div>
              <div className="flex justify-between text-neutral-400">
                <span>Payment Mode:</span>
                <span className="uppercase text-amber-400 font-bold">{completedSaleModal.paymentMethod}</span>
              </div>
              <div className="flex justify-between text-neutral-400">
                <span>Cashier:</span>
                <span className="text-white">{completedSaleModal.cashier}</span>
              </div>

              <div className="pt-2">
                <span className="text-neutral-400 font-bold block mb-1">Purchased Items:</span>
                {completedSaleModal.items.map((it, i) => (
                  <div key={i} className="flex justify-between text-neutral-300 py-0.5">
                    <span className="truncate max-w-[200px]">
                      {it.quantity}x {it.name}
                      {it.selectedOption ? ` [${it.selectedOption}]` : ''}
                    </span>
                    <span className="font-bold">৳{it.subtotal}</span>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-neutral-800 space-y-1">
                <div className="flex justify-between text-neutral-400">
                  <span>Subtotal:</span>
                  <span>৳{completedSaleModal.subtotal}</span>
                </div>
                {completedSaleModal.discount > 0 && (
                  <div className="flex justify-between text-red-400">
                    <span>Discount:</span>
                    <span>-৳{completedSaleModal.discount}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-extrabold text-amber-400 pt-1">
                  <span>Total Paid:</span>
                  <span>৳{completedSaleModal.total}</span>
                </div>
                <div
                  className={`flex justify-between font-bold pt-1 ${
                    completedSaleModal.netProfit < 0 ? 'text-red-400' : 'text-emerald-400'
                  }`}
                >
                  <span>{completedSaleModal.netProfit < 0 ? 'Net Loss:' : 'Gross Profit:'}</span>
                  <span>
                    {completedSaleModal.netProfit >= 0
                      ? `+৳${completedSaleModal.netProfit}`
                      : `-৳${Math.abs(completedSaleModal.netProfit)}`}{' '}
                    ({completedSaleModal.profitMargin}%)
                  </span>
                </div>
              </div>
            </div>

            <div className="pt-4 flex gap-3">
              <button
                onClick={() => {
                  window.print();
                }}
                className="flex-1 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Print Thermal Slip
              </button>
              <button
                onClick={() => setCompletedSaleModal(null)}
                className="flex-1 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs flex items-center justify-center gap-1 cursor-pointer"
              >
                New Order
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
      {completedSaleModal &&
        typeof document !== 'undefined' &&
        createPortal(
          <>
            <style>{`
              #pos-thermal-print-root { display: none; }
              @media print {
                @page { margin: 6mm; }
                html, body {
                  height: auto !important;
                  min-height: 0 !important;
                  overflow: visible !important;
                  background: #ffffff !important;
                  margin: 0 !important;
                  padding: 0 !important;
                }
                body > *:not(#pos-thermal-print-root) {
                  display: none !important;
                }
                #pos-thermal-print-root {
                  display: block !important;
                  width: 100% !important;
                  max-width: 80mm !important;
                  margin: 0 auto !important;
                  padding: 4px 0 !important;
                  background: #ffffff !important;
                  color: #000000 !important;
                  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace !important;
                  font-size: 12px !important;
                  line-height: 1.45 !important;
                  break-inside: avoid !important;
                  page-break-inside: avoid !important;
                }
                #pos-thermal-print-root * {
                  color: #000000 !important;
                  border-color: #000000 !important;
                  box-shadow: none !important;
                }
              }
            `}</style>
            <div id="pos-thermal-print-root">
              <div style={{ textAlign: 'center', paddingBottom: '10px', borderBottom: '1px dashed #000' }}>
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '6px' }}>
                  <DhakaiyaLogo
                    variant="full"
                    size="sm"
                    showTagline={true}
                    logoUrl={logoUrl}
                    storeName={storeName}
                  />
                </div>
                <div style={{ fontWeight: 700, fontSize: '12px', marginTop: '4px' }}>
                  Payment Confirmed
                </div>
                <div style={{ fontSize: '11px', marginTop: '2px' }}>
                  Official POS Invoice #{completedSaleModal.receiptNo}
                </div>
              </div>

              <div style={{ padding: '10px 0', borderBottom: '1px dashed #000', fontSize: '11px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                  <span>Date &amp; Time:</span>
                  <span>{completedSaleModal.date} {completedSaleModal.timestamp}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                  <span>Customer:</span>
                  <span>{completedSaleModal.customerName || '________________'}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '3px' }}>
                  <span>Payment Mode:</span>
                  <span style={{ textTransform: 'uppercase', fontWeight: 700 }}>{completedSaleModal.paymentMethod}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>Cashier:</span>
                  <span>{completedSaleModal.cashier}</span>
                </div>
              </div>

              <div style={{ padding: '10px 0', borderBottom: '1px dashed #000', fontSize: '11px' }}>
                <div style={{ fontWeight: 700, marginBottom: '6px' }}>Purchased Items:</div>
                {completedSaleModal.items.map((it, i) => (
                  <div
                    key={i}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      gap: '8px',
                      marginBottom: '4px'
                    }}
                  >
                    <span style={{ flex: 1, wordBreak: 'break-word' }}>
                      {it.quantity}x {it.name}
                      {it.selectedOption ? ` [${it.selectedOption}]` : ''}
                    </span>
                    <span style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>৳{it.subtotal}</span>
                  </div>
                ))}
              </div>

              <div style={{ padding: '10px 0', borderBottom: '1px dashed #000', fontSize: '12px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                  <span>Subtotal:</span>
                  <span>৳{completedSaleModal.subtotal}</span>
                </div>
                {completedSaleModal.discount > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span>Discount:</span>
                    <span>-৳{completedSaleModal.discount}</span>
                  </div>
                )}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontWeight: 800,
                    fontSize: '14px',
                    paddingTop: '4px',
                    borderTop: '1px solid #000'
                  }}
                >
                  <span>Total Paid:</span>
                  <span>৳{completedSaleModal.total}</span>
                </div>
              </div>

              <div style={{ textAlign: 'center', paddingTop: '8px', fontSize: '9.5px', lineHeight: 1.35 }}>
                Please note: For hygiene &amp; safety reasons, all purchased products are non-refundable and non-exchangeable once unsealed. Please inspect your items at the counter before leaving.
              </div>

              <div style={{ textAlign: 'center', paddingTop: '8px', fontSize: '11px', fontWeight: 700 }}>
                Thank you for shopping with us!
              </div>
            </div>
          </>,
          document.body
        )}
    </div>
  );
};
