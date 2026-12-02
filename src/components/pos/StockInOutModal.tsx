import React, { useState, useEffect } from 'react';
import { 
  ArrowDownLeft, 
  ArrowUpRight, 
  X, 
  Package, 
  CheckCircle2,
  History,
  TrendingDown,
  TrendingUp
} from 'lucide-react';
import { Product, StockMovement } from '../../types';

interface StockInOutModalProps {
  product: Product | null;
  initialType: 'stock-in' | 'stock-out';
  isOpen: boolean;
  onClose: () => void;
  onSubmitMovement: (movement: StockMovement) => void;
  products: Product[];
  allMovements: StockMovement[];
}

const getProductColors = (p: Product | null): string[] => {
  if (!p) return [];
  if (p.colorOptions && p.colorOptions.length > 0) return p.colorOptions;
  if (p.colorStock) return Object.keys(p.colorStock);
  return [];
};

export const StockInOutModal: React.FC<StockInOutModalProps> = ({
  product,
  initialType,
  isOpen,
  onClose,
  onSubmitMovement,
  products = [],
  allMovements = []
}) => {
  const [movementType, setMovementType] = useState<'stock-in' | 'stock-out'>(initialType);
  const [selectedProductId, setSelectedProductId] = useState<string>(product?.id || products[0]?.id || '');
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(10);
  const [unitCost, setUnitCost] = useState<number>(
    product?.costPrice || Math.round((product?.price || 1500) * 0.68)
  );
  const [supplierOrReason, setSupplierOrReason] = useState<string>('');
  const [note, setNote] = useState<string>('');
  const [operatorName, setOperatorName] = useState<string>('Store Owner');
  const [activeTab, setActiveTab] = useState<'action' | 'history'>('action');

  useEffect(() => {
    if (!isOpen) return;
    setMovementType(initialType);
    const nextProd = product || products[0] || null;
    const nextColors = getProductColors(nextProd);
    setSelectedProductId(nextProd?.id || '');
    setSelectedColor(nextColors[0] || '');
    setUnitCost(nextProd ? (nextProd.costPrice || Math.round(nextProd.price * 0.68)) : 0);
    setQuantity(10);
    setSupplierOrReason('');
    setNote('');
    setActiveTab('action');
  }, [isOpen, product, initialType, products]);

  const targetProduct = products.find((p) => p.id === selectedProductId) || product || products[0] || null;
  const availableColors = getProductColors(targetProduct);

  const handleProductChange = (pId: string) => {
    setSelectedProductId(pId);
    const p = products.find((x) => x.id === pId);
    if (p) {
      const pColors = getProductColors(p);
      setSelectedColor(pColors[0] || '');
      setUnitCost(p.costPrice || Math.round(p.price * 0.68));
    } else {
      setSelectedColor('');
    }
  };

  const activeColorCurrentStock =
    selectedColor && targetProduct?.colorStock && typeof targetProduct.colorStock[selectedColor] === 'number'
      ? Math.max(0, targetProduct.colorStock[selectedColor])
      : undefined;

  const isStockOut = movementType === 'stock-out';
  const maxStockOutQty =
    activeColorCurrentStock !== undefined
      ? activeColorCurrentStock
      : targetProduct
      ? Math.max(0, targetProduct.stockCount ?? 20)
      : 0;
  const exceedsAvailableStock = isStockOut && quantity > maxStockOutQty;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetProduct || quantity <= 0 || exceedsAvailableStock) return;

    const previousStock = targetProduct.stockCount ?? 20;
    const delta = isStockOut ? -quantity : quantity;
    const newStock = Math.max(0, previousStock + delta);

    const now = new Date();
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const dateStr = now.toISOString().split('T')[0];

    const colorTag = selectedColor ? ` [${selectedColor}]` : '';
    const defaultNote = !isStockOut
      ? `Restocked${colorTag} from ${supplierOrReason || 'Supplier'}`
      : `Stock deducted${colorTag}: ${supplierOrReason || 'Correction'}`;

    const movement: StockMovement = {
      id: `mov-${Date.now()}`,
      productId: targetProduct.id,
      productName: targetProduct.name,
      category: targetProduct.category,
      selectedColor: selectedColor || undefined,
      type: movementType,
      quantity: delta,
      previousStock,
      newStock,
      unitCost: !isStockOut ? unitCost : undefined,
      unitPrice: isStockOut ? targetProduct.price : undefined,
      totalCostOrValue: !isStockOut ? unitCost * quantity : targetProduct.price * quantity,
      note: note.trim() ? `${note.trim()}${colorTag}` : defaultNote,
      reference: supplierOrReason.trim() || undefined,
      timestamp: timeStr,
      date: dateStr,
      user: operatorName
    };

    onSubmitMovement(movement);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-neutral-900 border border-neutral-800 rounded-3xl max-w-2xl w-full p-6 text-white shadow-2xl relative max-h-[90vh] flex flex-col"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 text-neutral-400 hover:text-white cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header & Tabs */}
        <div className="flex items-center justify-between pb-4 border-b border-neutral-800">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
              movementType === 'stock-in' 
                ? 'bg-emerald-500/20 text-emerald-400' 
                : 'bg-red-500/20 text-red-400'
            }`}>
              {movementType === 'stock-in' ? (
                <ArrowDownLeft className="w-6 h-6" />
              ) : (
                <ArrowUpRight className="w-6 h-6" />
              )}
            </div>
            <div>
              <h3 className="text-base font-black tracking-tight">
                {movementType === 'stock-in' ? 'Stock-In (Add Shipment)' : 'Stock-Out (Deduction & Losses)'}
              </h3>
              <p className="text-xs text-neutral-400">
                Log inventory movement into Central Vape Warehouse
              </p>
            </div>
          </div>

          <div className="flex items-center bg-neutral-950 border border-neutral-800 rounded-xl p-1 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('action')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer ${
                activeTab === 'action' ? 'bg-amber-500 text-black' : 'text-neutral-400 hover:text-white'
              }`}
            >
              Action Form
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('history')}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer flex items-center gap-1 ${
                activeTab === 'history' ? 'bg-amber-500 text-black' : 'text-neutral-400 hover:text-white'
              }`}
            >
              <History className="w-3.5 h-3.5" />
              Movement Logs ({allMovements.length})
            </button>
          </div>
        </div>

        {/* Tab 1: Action Form */}
        {activeTab === 'action' ? (
          products.length === 0 ? (
            <div className="py-12 text-center space-y-3 text-neutral-400">
              <Package className="w-10 h-10 mx-auto text-neutral-600" />
              <p className="text-sm font-bold text-white">No products in inventory yet</p>
              <p className="text-xs text-neutral-500 max-w-sm mx-auto">
                Add at least one product in the Products & Photos tab before logging Stock-In or Stock-Out movements.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          ) : (
          <form onSubmit={handleSubmit} className="py-4 space-y-4 text-xs overflow-y-auto pr-1">
            {/* Movement Type Toggle */}
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setMovementType('stock-in')}
                className={`py-3 px-4 rounded-xl border flex items-center justify-center gap-2 font-black transition-all cursor-pointer ${
                  movementType === 'stock-in'
                    ? 'bg-emerald-500/15 border-emerald-500 text-emerald-400 shadow-md shadow-emerald-500/10'
                    : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                }`}
              >
                <TrendingUp className="w-4 h-4" />
                STOCK-IN (Add Inventory)
              </button>

              <button
                type="button"
                onClick={() => setMovementType('stock-out')}
                className={`py-3 px-4 rounded-xl border flex items-center justify-center gap-2 font-black transition-all cursor-pointer ${
                  movementType === 'stock-out'
                    ? 'bg-red-500/15 border-red-500 text-red-400 shadow-md shadow-red-500/10'
                    : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700'
                }`}
              >
                <TrendingDown className="w-4 h-4" />
                STOCK-OUT (Damage / Sample / Loss)
              </button>
            </div>

            {/* Target Product Selection */}
            <div>
              <label className="text-neutral-400 font-semibold block mb-1">
                Select Product SKU *
              </label>
              <select
                value={selectedProductId}
                onChange={(e) => handleProductChange(e.target.value)}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-white font-medium focus:outline-none focus:border-amber-500 text-xs"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    [{p.sku || p.id}] {p.name} (Current: {p.stockCount ?? 20} pcs)
                  </option>
                ))}
              </select>
            </div>

            {/* Color Variant Selector when product has colors */}
            {availableColors.length > 0 && (
              <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-amber-400 font-bold text-[11px] uppercase tracking-wider">
                    Select Color Variant
                  </label>
                  {selectedColor && activeColorCurrentStock !== undefined && (
                    <span className="text-[11px] font-mono text-neutral-300">
                      {selectedColor}: <strong>{activeColorCurrentStock}</strong> in stock →{' '}
                      <strong className={movementType === 'stock-in' ? 'text-emerald-400' : 'text-red-400'}>
                        {movementType === 'stock-in'
                          ? activeColorCurrentStock + (quantity || 0)
                          : Math.max(0, activeColorCurrentStock - (quantity || 0))}
                      </strong>{' '}
                      after
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {availableColors.map((cName) => {
                    const cStock =
                      targetProduct?.colorStock && typeof targetProduct.colorStock[cName] === 'number'
                        ? Math.max(0, targetProduct.colorStock[cName])
                        : undefined;
                    const isPicked = selectedColor === cName;
                    return (
                      <button
                        key={cName}
                        type="button"
                        onClick={() => setSelectedColor(cName)}
                        className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-colors cursor-pointer ${
                          isPicked
                            ? 'bg-amber-500 text-black border-amber-400'
                            : 'bg-neutral-900 text-neutral-300 border-neutral-800 hover:border-neutral-700'
                        }`}
                      >
                        {cName}
                        {cStock !== undefined ? ` (${cStock})` : ''}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Product Snapshot Info */}
            {targetProduct && (
              <div className="bg-neutral-950 border border-neutral-800/80 rounded-xl p-3 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-neutral-400 font-mono">CURRENT TOTAL STOCK</span>
                  <div className="text-base font-black text-white font-mono">
                    {targetProduct.stockCount ?? 20} pcs
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-neutral-400 font-mono">NEW CALCULATED TOTAL</span>
                  <div className="text-base font-black font-mono">
                    {movementType === 'stock-in' ? (
                      <span className="text-emerald-400">
                        {(targetProduct.stockCount ?? 20) + (quantity || 0)} pcs (+{quantity})
                      </span>
                    ) : (
                      <span className="text-red-400">
                        {Math.max(0, (targetProduct.stockCount ?? 20) - (quantity || 0))} pcs (-{quantity})
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Quantity and Cost inputs */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-neutral-400 font-semibold block mb-1">
                  Quantity ({movementType === 'stock-in' ? 'Adding' : 'Deducting'}) *
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  max={isStockOut ? maxStockOutQty : undefined}
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(0, parseInt(e.target.value, 10) || 0))}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-white font-mono font-bold text-sm focus:outline-none focus:border-amber-500"
                />
                {exceedsAvailableStock && (
                  <p className="text-[10px] text-red-400 font-semibold mt-1">
                    Max available for {selectedColor || 'this item'}: {maxStockOutQty} pcs
                  </p>
                )}
              </div>

              <div>
                <label className="text-neutral-400 font-semibold block mb-1">
                  {movementType === 'stock-in' ? 'Buying Unit Cost (৳) *' : 'Unit Valuation (৳)'}
                </label>
                <input
                  type="number"
                  required
                  min="0"
                  value={unitCost}
                  onChange={(e) => setUnitCost(parseFloat(e.target.value) || 0)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-cyan-400 font-mono font-bold text-sm focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Supplier / Reason Reference */}
            <div>
              <label className="text-neutral-400 font-semibold block mb-1">
                {movementType === 'stock-in' ? 'Supplier Name / Invoice Reference' : 'Deduction Reason (Damage / Tester / Return)'}
              </label>
              <input
                type="text"
                value={supplierOrReason}
                onChange={(e) => setSupplierOrReason(e.target.value)}
                placeholder={movementType === 'stock-in' ? 'e.g., Tokyo Global Wholesale HK / PO-980' : 'e.g., Leaking cartridge / Floor tester sample'}
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Operator Notes */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-neutral-400 font-semibold block mb-1">
                  Audit Notes (Optional)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Additional remarks..."
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-white placeholder-neutral-500 focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-neutral-400 font-semibold block mb-1">
                  Authorized Admin / Staff
                </label>
                <input
                  type="text"
                  value={operatorName}
                  onChange={(e) => setOperatorName(e.target.value)}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3.5 py-2.5 text-neutral-300 font-medium focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            {/* Submit Action */}
            <div className="pt-3 border-t border-neutral-800 flex justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 font-bold text-neutral-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!targetProduct || quantity <= 0 || exceedsAvailableStock}
                className={`px-6 py-2.5 rounded-xl font-black text-black flex items-center gap-2 cursor-pointer shadow-lg disabled:opacity-40 disabled:cursor-not-allowed ${
                  movementType === 'stock-in'
                    ? 'bg-emerald-500 hover:bg-emerald-400 shadow-emerald-500/20'
                    : 'bg-red-500 hover:bg-red-400 shadow-red-500/20'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {movementType === 'stock-in' ? `Confirm Stock-In (+${quantity} pcs)` : `Confirm Stock-Out (-${quantity} pcs)`}
              </button>
            </div>
          </form>
          )
        ) : (
          /* Tab 2: Movement Logs Table */
          <div className="py-4 overflow-y-auto max-h-[60vh] flex flex-col gap-2">
            <div className="text-xs text-neutral-400 mb-1">
              Audit trail of all recent shipments, register sales, and warehouse adjustments.
            </div>

            {allMovements.length === 0 ? (
              <div className="py-12 text-center border border-neutral-800 rounded-xl bg-neutral-950 text-neutral-400">
                <History className="w-8 h-8 mx-auto mb-2 text-neutral-600" />
                <p className="text-sm font-bold text-white">No stock movements logged yet</p>
                <p className="text-xs text-neutral-500 mt-1">
                  Stock-in shipments, POS deductions, and manual adjustments will appear here.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-neutral-800/80 border border-neutral-800 rounded-xl overflow-hidden bg-neutral-950">
                {allMovements.map((mov) => {
                  const isPositive = mov.quantity > 0;
                  return (
                    <div key={mov.id} className="p-3 flex items-start justify-between gap-3 text-xs hover:bg-neutral-900/50">
                      <div className="flex items-start gap-2.5">
                        <div className={`mt-0.5 p-1.5 rounded-lg ${
                          mov.type === 'stock-in'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : mov.type === 'pos-sale'
                            ? 'bg-amber-500/20 text-amber-400'
                            : 'bg-red-500/20 text-red-400'
                        }`}>
                          {isPositive ? <ArrowDownLeft className="w-3.5 h-3.5" /> : <ArrowUpRight className="w-3.5 h-3.5" />}
                        </div>
                        <div>
                          <div className="font-bold text-white">{mov.productName}</div>
                          <div className="text-[11px] text-neutral-400 mt-0.5">
                            {mov.note} • <span className="font-mono text-neutral-500">{mov.user}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right whitespace-nowrap">
                        <div className={`font-mono font-bold text-xs ${isPositive ? 'text-emerald-400' : 'text-amber-400'}`}>
                          {isPositive ? `+${mov.quantity}` : mov.quantity} pcs
                        </div>
                        <div className="text-[10px] text-neutral-500 font-mono">
                          {mov.previousStock} → {mov.newStock} left
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
