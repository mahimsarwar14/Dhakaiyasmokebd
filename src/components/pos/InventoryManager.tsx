import React, { useState, useEffect } from 'react';
import {
  Search,
  Plus,
  Edit2,
  AlertTriangle,
  Check,
  X,
  Package,
  DollarSign,
  TrendingUp,
  Archive,
  Trash2,
  Copy,
  Image as ImageIcon,
  SlidersHorizontal,
  Upload,
  Loader2,
  Download,
  RotateCcw
} from 'lucide-react';
import { Product } from '../../types';
import { AdminProductEditor } from '../admin/AdminProductEditor';
import { handleImageFallback } from '../../utils/storage';
import { uploadProductImage } from '../../utils/imageUpload';

interface InventoryManagerProps {
  products: Product[];
  onUpdateProduct: (product: Product) => void;
  onAddNewProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onOpenStockModal: (product: Product, type: 'stock-in' | 'stock-out') => void;
  triggerAddKey?: number;
}

export const InventoryManager: React.FC<InventoryManagerProps> = ({
  products = [],
  onUpdateProduct,
  onAddNewProduct,
  onDeleteProduct,
  onOpenStockModal,
  triggerAddKey = 0
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out' | 'in'>('all');
  const [sortBy, setSortBy] = useState<
    'default' | 'stock-asc' | 'stock-desc' | 'margin-desc' | 'price-asc' | 'price-desc' | 'name-asc'
  >('default');

  // Quick inline stock/price & per-color stock edit
  const [quickEditId, setQuickEditId] = useState<string | null>(null);
  const [editCostPrice, setEditCostPrice] = useState<number>(0);
  const [editSellingPrice, setEditSellingPrice] = useState<number>(0);
  const [editStockCount, setEditStockCount] = useState<number>(0);
  const [editMinAlert, setEditMinAlert] = useState<number>(8);
  const [editColorStockMap, setEditColorStockMap] = useState<Record<string, number>>({});
  const [editColorImagesMap, setEditColorImagesMap] = useState<Record<string, string>>({});
  const [uploadingColorPhoto, setUploadingColorPhoto] = useState<string | null>(null);

  // Full Product & Photo Editor state
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  // Inline delete confirmation
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (triggerAddKey > 0) {
      setEditingProduct(null);
      setEditorOpen(true);
    }
  }, [triggerAddKey]);

  const startQuickEdit = (p: Product) => {
    setQuickEditId(p.id);
    setEditCostPrice(p.costPrice || Math.round(p.price * 0.68));
    setEditSellingPrice(p.price);
    setEditStockCount(p.stockCount ?? 20);
    setEditMinAlert(p.minStockAlert || 8);

    const initialMap: Record<string, number> = {};
    if (p.colorOptions && p.colorOptions.length > 0) {
      p.colorOptions.forEach((c) => {
        initialMap[c] =
          typeof p.colorStock?.[c] === 'number' ? Math.max(0, p.colorStock[c]) : 0;
      });
    } else if (p.colorStock) {
      Object.entries(p.colorStock).forEach(([c, qty]) => {
        initialMap[c] = Math.max(0, Number(qty) || 0);
      });
    }
    setEditColorStockMap(initialMap);
    setEditColorImagesMap(p.colorImages ? { ...p.colorImages } : {});
    setUploadingColorPhoto(null);
  };

  const handleQuickColorQtyChange = (color: string, rawVal: string) => {
    const nextQty = rawVal.trim() === '' ? 0 : Math.max(0, Math.floor(Number(rawVal) || 0));
    setEditColorStockMap((prev) => {
      const updated = { ...prev, [color]: nextQty };
      const sum = Object.values(updated).reduce<number>(
        (acc, n) => acc + (Number(n) || 0),
        0
      );
      setEditStockCount(sum);
      return updated;
    });
  };

  const handleQuickColorPhotoUpload = async (color: string, file: File) => {
    setUploadingColorPhoto(color);
    try {
      const url = await uploadProductImage(file, 'variants');
      setEditColorImagesMap((prev) => ({ ...prev, [color]: url }));
    } catch (err) {
      console.error('Color photo upload failed:', err);
    } finally {
      setUploadingColorPhoto(null);
    }
  };

  const saveQuickEdit = (p: Product) => {
    const safeCost = Math.max(0, Number(editCostPrice) || 0);
    const safeSell = Math.max(0, Number(editSellingPrice) || 0);
    const hasColorEntries = Object.keys(editColorStockMap).length > 0;
    const sanitizedColorStock: Record<string, number> = {};
    Object.entries(editColorStockMap).forEach(([c, qty]) => {
      sanitizedColorStock[c] = Math.max(0, Math.floor(Number(qty) || 0));
    });

    const sanitizedColorImages: Record<string, string> = {};
    Object.entries(editColorImagesMap).forEach(([c, url]) => {
      if (typeof url === 'string' && url.trim()) {
        sanitizedColorImages[c] = url.trim();
      }
    });

    const safeStock = hasColorEntries
      ? Object.values(sanitizedColorStock).reduce<number>(
          (acc, n) => acc + (Number(n) || 0),
          0
        )
      : Math.max(0, Math.floor(Number(editStockCount) || 0));
    const safeMinAlert = Math.max(0, Math.floor(Number(editMinAlert) || 0));

    onUpdateProduct({
      ...p,
      costPrice: safeCost,
      price: safeSell,
      stockCount: safeStock,
      colorStock: hasColorEntries ? sanitizedColorStock : p.colorStock,
      colorImages:
        Object.keys(sanitizedColorImages).length > 0
          ? sanitizedColorImages
          : hasColorEntries
          ? undefined
          : p.colorImages,
      minStockAlert: safeMinAlert,
      inStock: safeStock > 0
    });
    setQuickEditId(null);
  };

  const handleOpenAddModal = () => {
    setEditingProduct(null);
    setEditorOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenFullEditor = (p: Product) => {
    setEditingProduct(p);
    setEditorOpen(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDuplicateProduct = (p: Product) => {
    const clone: Product = {
      ...p,
      id: `prod-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: `${p.name} (Copy)`,
      sku: p.sku ? `${p.sku}-COPY` : `DS-${Date.now().toString().slice(-4)}`,
      isNewArrival: true
    };
    onAddNewProduct(clone);
  };

  const handleSaveFromModal = (savedProduct: Product, isNew: boolean) => {
    if (isNew) {
      onAddNewProduct(savedProduct);
    } else {
      onUpdateProduct(savedProduct);
    }
  };

  const filteredProducts = products
    .filter((p) => {
      const stock = p.stockCount ?? 20;
      const minAlert = p.minStockAlert || 8;

      const q = searchQuery.toLowerCase();
      const matchesQuery =
        (p.name || '').toLowerCase().includes(q) ||
        (p.brand || '').toLowerCase().includes(q) ||
        (p.sku ? p.sku.toLowerCase().includes(q) : false) ||
        (p.colorOptions || []).some((c) => c.toLowerCase().includes(q));

      const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;

      let matchesStock = true;
      if (stockFilter === 'out') matchesStock = stock <= 0;
      else if (stockFilter === 'low') matchesStock = stock > 0 && stock <= minAlert;
      else if (stockFilter === 'in') matchesStock = stock > minAlert;

      return matchesQuery && matchesCategory && matchesStock;
    })
    .sort((a, b) => {
      if (sortBy === 'stock-asc') return (a.stockCount ?? 20) - (b.stockCount ?? 20);
      if (sortBy === 'stock-desc') return (b.stockCount ?? 20) - (a.stockCount ?? 20);
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'name-asc') return (a.name || '').localeCompare(b.name || '');
      if (sortBy === 'margin-desc') {
        const mA = a.price > 0 ? (a.price - (a.costPrice || Math.round(a.price * 0.68))) / a.price : 0;
        const mB = b.price > 0 ? (b.price - (b.costPrice || Math.round(b.price * 0.68))) / b.price : 0;
        return mB - mA;
      }
      return 0;
    });

  const totalUnits = products.reduce((acc, p) => acc + (p.stockCount ?? 20), 0);
  const totalCostValuation = products.reduce(
    (acc, p) => acc + (p.stockCount ?? 20) * (p.costPrice || Math.round(p.price * 0.68)),
    0
  );
  const totalRetailValuation = products.reduce(
    (acc, p) => acc + (p.stockCount ?? 20) * p.price,
    0
  );
  const totalPotentialProfit = totalRetailValuation - totalCostValuation;
  const avgInventoryMargin =
    totalRetailValuation > 0
      ? ((totalPotentialProfit / totalRetailValuation) * 100).toFixed(1)
      : '0.0';
  const lowStockCount = products.filter(
    (p) => (p.stockCount ?? 20) > 0 && (p.stockCount ?? 20) <= (p.minStockAlert || 8)
  ).length;
  const outOfStockCount = products.filter((p) => (p.stockCount ?? 20) <= 0).length;
  const hasActiveInventoryFilters =
    Boolean(searchQuery.trim()) ||
    selectedCategory !== 'all' ||
    stockFilter !== 'all' ||
    sortBy !== 'default';

  const handleExportInventoryCSV = () => {
    try {
      const esc = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
      const headers = ['SKU', 'Name', 'Brand', 'Category', 'Stock', 'Cost (BDT)', 'Price (BDT)', 'Margin %', 'Color Stock'];
      const rows = filteredProducts.map((p) => {
        const cost = p.costPrice || Math.round(p.price * 0.68);
        const margin = p.price > 0 ? (((p.price - cost) / p.price) * 100).toFixed(1) : '0.0';
        const colorSummary = p.colorStock
          ? Object.entries(p.colorStock)
              .map(([c, q]) => `${c}:${q}`)
              .join(' | ')
          : '';
        return [
          esc(p.sku || p.id),
          esc(p.name),
          esc(p.brand),
          esc(p.category),
          esc(p.stockCount ?? 0),
          esc(cost),
          esc(p.price),
          esc(`${margin}%`),
          esc(colorSummary)
        ].join(',');
      });
      const blob = new Blob([[headers.join(','), ...rows].join('\n')], {
        type: 'text/csv;charset=utf-8;'
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `dhakaiya-inventory-${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      // Ignore export errors in restricted environments
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Inline Product & Bulk Series Editor (renders directly in flow — never trapped behind a blur overlay) */}
      {editorOpen && (
        <AdminProductEditor
          isOpen={editorOpen}
          product={editingProduct}
          onClose={() => {
            setEditorOpen(false);
            setEditingProduct(null);
          }}
          onSave={handleSaveFromModal}
        />
      )}

      {/* Top Inventory Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-neutral-400 mb-1">
            <span className="text-xs font-semibold">Total Stock Units</span>
            <Package className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-white font-mono">{totalUnits}</div>
          <span className="text-[10px] text-neutral-500 font-medium">
            Across {products.length} Products
          </span>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-neutral-400 mb-1">
            <span className="text-xs font-semibold">Asset Value (Cost)</span>
            <DollarSign className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-black text-cyan-400 font-mono">
            ৳{totalCostValuation.toLocaleString()}
          </div>
          <span className="text-[10px] text-neutral-500 font-medium">Wholesale Investment</span>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-neutral-400 mb-1">
            <span className="text-xs font-semibold">Asset Value (Retail)</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-black text-emerald-400 font-mono">
            ৳{totalRetailValuation.toLocaleString()}
          </div>
          <span className="text-[10px] text-emerald-300/80 font-mono font-semibold">
            Est. Profit: +৳{totalPotentialProfit.toLocaleString()} ({avgInventoryMargin}%)
          </span>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-neutral-400 mb-1">
            <span className="text-xs font-semibold">Low Stock Items</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-black text-amber-400 font-mono">{lowStockCount}</div>
          <button
            type="button"
            onClick={() => setStockFilter('low')}
            className="text-[10px] text-amber-400/90 hover:underline font-semibold text-left cursor-pointer"
          >
            Filter Low Stock →
          </button>
        </div>

        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex flex-col justify-between col-span-2 lg:col-span-1">
          <div className="flex items-center justify-between text-neutral-400 mb-1">
            <span className="text-xs font-semibold">Out of Stock</span>
            <Archive className="w-4 h-4 text-red-400" />
          </div>
          <div className="text-2xl font-black text-red-400 font-mono">{outOfStockCount}</div>
          <button
            type="button"
            onClick={() => setStockFilter('out')}
            className="text-[10px] text-red-400/90 hover:underline font-semibold text-left cursor-pointer"
          >
            Filter Out of Stock →
          </button>
        </div>
      </div>

      {/* Filter and Action Bar */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products by name, brand, color, or SKU..."
            className="w-full bg-neutral-950 border border-neutral-800 text-sm text-neutral-100 placeholder-neutral-500 pl-10 pr-4 py-2 rounded-xl focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-neutral-950 border border-neutral-800 text-xs font-semibold text-neutral-200 rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
          >
            <option value="all">All Categories</option>
            <option value="nicsalts">Nic Salts</option>
            <option value="freebase">Freebase</option>
            <option value="device">Devices</option>
            <option value="disposable">Disposables</option>
            <option value="coils-cartridge">Coils &amp; Cartridges</option>
            <option value="cotton">Cotton</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="bg-neutral-950 border border-neutral-800 text-xs font-semibold text-neutral-200 rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
            title="Sort inventory items"
          >
            <option value="default">Sort: Default</option>
            <option value="stock-asc">Lowest Stock First</option>
            <option value="stock-desc">Highest Stock First</option>
            <option value="margin-desc">Highest Margin %</option>
            <option value="price-asc">Price: Low → High</option>
            <option value="price-desc">Price: High → Low</option>
            <option value="name-asc">Name: A → Z</option>
          </select>

          <div className="flex items-center bg-neutral-950 border border-neutral-800 rounded-xl p-1 text-xs">
            {[
              { id: 'all', label: 'All' },
              { id: 'in', label: 'In Stock' },
              { id: 'low', label: `Low (${lowStockCount})` },
              { id: 'out', label: `Out (${outOfStockCount})` }
            ].map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStockFilter(st.id as 'all' | 'in' | 'low' | 'out')}
                className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                  stockFilter === st.id
                    ? 'bg-amber-500 text-black'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>

          {hasActiveInventoryFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
                setStockFilter('all');
                setSortBy('default');
              }}
              className="px-2.5 py-2 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              title="Reset search, category, stock filter and sorting"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
              <span>{filteredProducts.length}/{products.length}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleExportInventoryCSV}
            className="px-3 py-2 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-neutral-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
            title="Export filtered inventory to CSV"
          >
            <Download className="w-3.5 h-3.5 text-amber-400" />
            <span className="hidden sm:inline">CSV</span>
          </button>

          <button
            type="button"
            onClick={handleOpenAddModal}
            id="add-new-inventory-btn"
            className="px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black font-black text-xs rounded-xl flex items-center gap-1.5 transition-all shadow-md shadow-amber-500/20 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add Product &amp; Photo
          </button>
        </div>
      </div>

      {/* Products Table */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-950/80 border-b border-neutral-800 text-neutral-400 uppercase font-mono text-[11px]">
              <tr>
                <th className="py-3.5 px-4">Product &amp; Photo</th>
                <th className="py-3.5 px-4">SKU / Brand</th>
                <th className="py-3.5 px-4 text-center">Stock &amp; Colors</th>
                <th className="py-3.5 px-4 text-right">Cost (Buy)</th>
                <th className="py-3.5 px-4 text-right">Price (Sell)</th>
                <th className="py-3.5 px-4 text-right">Margin</th>
                <th className="py-3.5 px-4 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Edit / Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60 font-medium">
              {filteredProducts.map((p) => {
                const isQuickEditing = quickEditId === p.id;
                const isConfirmingDelete = confirmDeleteId === p.id;
                const stock = p.stockCount ?? 20;
                const cost = p.costPrice || Math.round(p.price * 0.68);
                const sell = p.price;
                const margin = sell > 0 ? (((sell - cost) / sell) * 100).toFixed(1) : '0';
                const minAlert = p.minStockAlert || 8;

                const isOutOfStock = stock <= 0 || !p.inStock;
                const isLowStock = !isOutOfStock && stock <= minAlert;
                const photoCount =
                  (p.images?.length || (p.image ? 1 : 0)) +
                  (p.colorImages ? Object.keys(p.colorImages).length : 0);
                const colorList =
                  p.colorOptions && p.colorOptions.length > 0
                    ? p.colorOptions
                    : p.colorStock
                    ? Object.keys(p.colorStock)
                    : [];

                return (
                  <tr
                    key={p.id}
                    className={`hover:bg-neutral-800/50 transition-colors ${
                      isQuickEditing ? 'bg-neutral-800/40 ring-1 ring-amber-500/30' : ''
                    }`}
                  >
                    <td className="py-3 px-4 max-w-xs">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => handleOpenFullEditor(p)}
                          title="Click to edit product, per-color stock & color photos"
                          className="relative w-12 h-12 rounded-xl overflow-hidden bg-neutral-950 border border-neutral-800 hover:border-amber-500 flex-shrink-0 group cursor-pointer"
                        >
                          <img
                            src={p.image}
                            alt={p.name}
                            onError={handleImageFallback}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <ImageIcon className="w-4 h-4 text-amber-400" />
                          </div>
                          {photoCount > 1 && (
                            <span className="absolute bottom-0.5 right-0.5 px-1 rounded bg-black/80 text-[9px] font-mono text-amber-300">
                              +{photoCount - 1}
                            </span>
                          )}
                        </button>
                        <div className="min-w-0">
                          <div className="font-bold text-white truncate max-w-[200px]">
                            {p.name}
                          </div>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <span className="text-[10px] text-neutral-400 capitalize">
                              {p.category}
                            </span>
                            {p.isBestSeller && (
                              <span className="px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-400 text-[9px] font-bold">
                                Best Seller
                              </span>
                            )}
                            {p.isNewArrival && (
                              <span className="px-1.5 py-0.2 rounded bg-purple-500/15 text-purple-300 text-[9px] font-bold">
                                New
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="text-neutral-200 font-semibold">{p.brand}</div>
                      <div className="font-mono text-[10px] text-amber-400/80">
                        {p.sku || p.id}
                      </div>
                    </td>

                    <td className="py-3 px-4 text-center">
                      {isQuickEditing ? (
                        <div className="space-y-1.5 min-w-[140px]">
                          <input
                            type="number"
                            disabled={Object.keys(editColorStockMap).length > 0}
                            value={editStockCount}
                            onChange={(e) => setEditStockCount(parseInt(e.target.value, 10) || 0)}
                            className="w-20 bg-neutral-950 border border-amber-500 rounded px-2 py-1 text-center font-mono font-bold text-white text-xs disabled:opacity-70"
                          />
                          {Object.keys(editColorStockMap).length > 0 && (
                            <div className="flex flex-col gap-1.5 text-left min-w-[180px]">
                              {Object.entries(editColorStockMap).map(([cName, cQty]) => {
                                const cImg = editColorImagesMap[cName] || '';
                                const isUploading = uploadingColorPhoto === cName;
                                return (
                                  <div
                                    key={cName}
                                    className="flex items-center justify-between gap-1.5 text-[10px]"
                                  >
                                    <div className="flex items-center gap-1.5 min-w-0">
                                      <img
                                        src={cImg || p.image}
                                        alt={cName}
                                        onError={handleImageFallback}
                                        className="w-6 h-6 rounded object-cover border border-neutral-700 flex-shrink-0"
                                      />
                                      <span className="text-neutral-300 truncate max-w-[75px]">
                                        {cName}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-1 flex-shrink-0">
                                      <label
                                        title={`Upload ${cName} photo`}
                                        className="p-1 rounded bg-neutral-800 hover:bg-amber-500 hover:text-black text-amber-400 cursor-pointer flex items-center justify-center"
                                      >
                                        {isUploading ? (
                                          <Loader2 className="w-3 h-3 animate-spin" />
                                        ) : (
                                          <Upload className="w-3 h-3" />
                                        )}
                                        <input
                                          type="file"
                                          accept="image/*"
                                          disabled={uploadingColorPhoto !== null}
                                          onChange={(e) => {
                                            const file = e.target.files?.[0];
                                            if (file) void handleQuickColorPhotoUpload(cName, file);
                                            e.target.value = '';
                                          }}
                                          className="hidden"
                                        />
                                      </label>
                                      {cImg && (
                                        <button
                                          type="button"
                                          title={`Remove ${cName} photo`}
                                          onClick={() =>
                                            setEditColorImagesMap((prev) => {
                                              const next = { ...prev };
                                              delete next[cName];
                                              return next;
                                            })
                                          }
                                          className="p-0.5 rounded bg-neutral-900 hover:bg-red-500/20 text-neutral-400 hover:text-red-400 cursor-pointer"
                                        >
                                          <X className="w-3 h-3" />
                                        </button>
                                      )}
                                      <input
                                        type="number"
                                        min="0"
                                        placeholder="0"
                                        value={cQty}
                                        onChange={(e) =>
                                          handleQuickColorQtyChange(cName, e.target.value)
                                        }
                                        className={`w-12 bg-neutral-950 border focus:border-amber-500 rounded px-1.5 py-0.5 text-center font-mono text-[10px] ${
                                          cQty === 0
                                            ? 'border-red-500/50 text-red-400'
                                            : 'border-neutral-700 text-white'
                                        }`}
                                      />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="flex flex-col items-center gap-1">
                          <span className="font-mono font-bold text-white text-sm">
                            {stock}{' '}
                            <span className="text-[10px] text-neutral-500 font-normal">pcs</span>
                          </span>
                          {colorList.length > 0 && (
                            <div className="flex flex-wrap justify-center gap-1 max-w-[180px]">
                              {colorList.map((cName) => {
                                const cQty =
                                  p.colorStock && typeof p.colorStock[cName] === 'number'
                                    ? p.colorStock[cName]
                                    : undefined;
                                const cOut = cQty !== undefined && cQty <= 0;
                                return (
                                  <span
                                    key={cName}
                                    className={`px-1.5 py-0.2 rounded text-[9px] font-mono border ${
                                      cOut
                                        ? 'bg-red-500/15 text-red-400 border-red-500/30 line-through'
                                        : 'bg-neutral-950 text-neutral-300 border-neutral-800'
                                    }`}
                                  >
                                    {cName}
                                    {cQty !== undefined ? `: ${cQty}` : ''}
                                  </span>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right font-mono">
                      {isQuickEditing ? (
                        <input
                          type="number"
                          value={editCostPrice}
                          onChange={(e) => setEditCostPrice(parseFloat(e.target.value) || 0)}
                          className="w-20 bg-neutral-950 border border-amber-500 rounded px-2 py-1 text-right text-xs font-mono text-cyan-400 font-bold"
                        />
                      ) : (
                        <span className="text-neutral-300">৳{cost}</span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right font-mono">
                      {isQuickEditing ? (
                        <input
                          type="number"
                          value={editSellingPrice}
                          onChange={(e) => setEditSellingPrice(parseFloat(e.target.value) || 0)}
                          className="w-20 bg-neutral-950 border border-amber-500 rounded px-2 py-1 text-right text-xs font-mono text-amber-400 font-bold"
                        />
                      ) : (
                        <div>
                          <span className="font-bold text-amber-400">৳{sell}</span>
                          {p.originalPrice && p.originalPrice > sell && (
                            <div className="text-[10px] text-neutral-500 line-through">
                              ৳{p.originalPrice}
                            </div>
                          )}
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right font-mono">
                      <span
                        className={`font-bold ${
                          parseFloat(margin) < 0 ? 'text-red-400' : 'text-emerald-400'
                        }`}
                      >
                        {parseFloat(margin) >= 0 ? `+${margin}%` : `${margin}%`}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-center">
                      {isOutOfStock ? (
                        <span className="inline-block px-2 py-0.5 rounded-md bg-red-500/20 text-red-400 font-bold text-[10px] border border-red-500/30">
                          Out of Stock
                        </span>
                      ) : isLowStock ? (
                        <span className="inline-block px-2 py-0.5 rounded-md bg-amber-500/20 text-amber-300 font-bold text-[10px] border border-amber-500/30">
                          Low Stock
                        </span>
                      ) : (
                        <span className="inline-block px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-400 font-bold text-[10px] border border-emerald-500/30">
                          In Stock
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        {isQuickEditing ? (
                          <>
                            <button
                              type="button"
                              onClick={() => saveQuickEdit(p)}
                              className="p-1.5 rounded-lg bg-emerald-500 text-black hover:bg-emerald-400 font-bold cursor-pointer"
                              title="Save Price & Stock"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setQuickEditId(null)}
                              className="p-1.5 rounded-lg bg-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
                              title="Cancel"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </>
                        ) : isConfirmingDelete ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteProduct(p.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2 py-1 rounded-md bg-red-600 hover:bg-red-500 text-white font-bold text-[10px] cursor-pointer"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 rounded-md bg-neutral-800 text-neutral-300 text-[10px] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handleOpenFullEditor(p)}
                              className="px-2.5 py-1 rounded-md bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 font-bold text-[11px] flex items-center gap-1 cursor-pointer"
                              title="Edit Full Details, Color Stock & Color Photos"
                            >
                              <Edit2 className="w-3 h-3" />
                              Edit &amp; Photos
                            </button>
                            <button
                              type="button"
                              onClick={() => startQuickEdit(p)}
                              className="p-1.5 rounded-md bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-amber-400 cursor-pointer"
                              title="Quick Edit Price & Stock"
                            >
                              <SlidersHorizontal className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenStockModal(p, 'stock-in')}
                              className="px-2 py-1 rounded-md bg-emerald-950/60 hover:bg-emerald-900 border border-emerald-500/30 text-emerald-300 font-bold text-[11px] cursor-pointer"
                              title="Stock In"
                            >
                              +In
                            </button>
                            <button
                              type="button"
                              onClick={() => onOpenStockModal(p, 'stock-out')}
                              className="px-2 py-1 rounded-md bg-red-950/60 hover:bg-red-900 border border-red-500/30 text-red-300 font-bold text-[11px] cursor-pointer"
                              title="Stock Out"
                            >
                              -Out
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDuplicateProduct(p)}
                              className="p-1.5 rounded-md bg-neutral-800 hover:bg-neutral-700 text-neutral-400 hover:text-white cursor-pointer"
                              title="Duplicate Product"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(p.id)}
                              className="p-1.5 rounded-md bg-neutral-800 hover:bg-red-950 text-neutral-400 hover:text-red-400 cursor-pointer"
                              title="Delete Product"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={8} className="py-12 text-center text-neutral-400">
                    <div className="space-y-3">
                      <p className="text-sm font-bold text-white">
                        {products.length === 0
                          ? 'Your catalog is clean and ready for your own products.'
                          : 'No matching products found.'}
                      </p>
                      <button
                        type="button"
                        onClick={handleOpenAddModal}
                        className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        Add Product &amp; Upload Photo
                      </button>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
