import React, { useState, useMemo } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  RotateCcw,
  ArrowLeftRight,
  Search,
  Plus,
  Trash2,
  Printer,
  CheckCircle2,
  AlertTriangle,
  Banknote,
  Smartphone,
  Landmark,
  CreditCard
} from 'lucide-react';
import {
  Product,
  POSSale,
  POSReturnRecord,
  POSReturnItem,
  POSExchangeItem
} from '../../types';
import { DhakaiyaLogo } from '../DhakaiyaLogo';

interface POSReturnModalProps {
  sale: POSSale;
  products: Product[];
  activeCashier?: string;
  onClose: () => void;
  onConfirmReturn: (updatedSale: POSSale, returnRecord: POSReturnRecord) => void;
}

const getPreviouslyReturnedMap = (sale: POSSale): Record<number, number> => {
  const map: Record<number, number> = {};
  (sale.returns || []).forEach((ret) => {
    (ret.returnedItems || []).forEach((item) => {
      map[item.itemIndex] = (map[item.itemIndex] || 0) + (Number(item.quantity) || 0);
    });
  });
  return map;
};

export const POSReturnModal: React.FC<POSReturnModalProps> = ({
  sale,
  products,
  activeCashier = 'Store Owner',
  onClose,
  onConfirmReturn
}) => {
  const prevReturnedMap = useMemo(() => getPreviouslyReturnedMap(sale), [sale]);

  const [mode, setMode] = useState<'refund' | 'exchange'>('refund');
  const [condition, setCondition] = useState<'resellable' | 'defective'>('resellable');
  const [reason, setReason] = useState<string>('Customer changed mind');
  const [settlementMethod, setSettlementMethod] = useState<'cash' | 'bkash' | 'bank' | 'card'>(
    sale.paymentMethod === 'bkash' || sale.paymentMethod === 'bank' || sale.paymentMethod === 'card'
      ? sale.paymentMethod
      : 'cash'
  );
  const [returnQuantities, setReturnQuantities] = useState<Record<number, number>>(() => {
    const init: Record<number, number> = {};
    (sale.items || []).forEach((item, idx) => {
      const rem = Math.max(0, (Number(item.quantity) || 0) - (prevReturnedMap[idx] || 0));
      init[idx] = rem > 0 ? 1 : 0;
    });
    return init;
  });

  // Exchange product picker state
  const [exchangeSearch, setExchangeSearch] = useState('');
  const [selectedColorByProduct, setSelectedColorByProduct] = useState<Record<string, string>>({});
  const [exchangeItems, setExchangeItems] = useState<POSExchangeItem[]>([]);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const selectedReturnItems: POSReturnItem[] = useMemo(() => {
    const list: POSReturnItem[] = [];
    (sale.items || []).forEach((item, idx) => {
      const rem = Math.max(0, (Number(item.quantity) || 0) - (prevReturnedMap[idx] || 0));
      const qty = Math.min(rem, Math.max(0, Number(returnQuantities[idx]) || 0));
      if (qty > 0) {
        list.push({
          itemIndex: idx,
          productId: item.productId,
          name: item.name,
          category: item.category,
          selectedOption: item.selectedOption,
          quantity: qty,
          unitPrice: Number(item.sellingPrice) || 0,
          unitCost: Number(item.costPrice) || 0,
          subtotal: qty * (Number(item.sellingPrice) || 0),
          totalCost: qty * (Number(item.costPrice) || 0),
          restocked: condition === 'resellable'
        });
      }
    });
    return list;
  }, [sale.items, prevReturnedMap, returnQuantities, condition]);

  // Pro-rate original invoice discount if any so refund never exceeds actual paid amount
  const rawSaleSubtotal = Number(sale.subtotal) || 0;
  const originalDiscount = Number(sale.discount) || 0;
  const discountRatio =
    rawSaleSubtotal > 0 && originalDiscount > 0
      ? Math.min(1, Math.max(0, (rawSaleSubtotal - originalDiscount) / rawSaleSubtotal))
      : 1;

  const returnedGrossValue = selectedReturnItems.reduce((sum, it) => sum + it.subtotal, 0);
  const returnedCreditValue = Math.min(
    Math.max(0, Number(sale.total) || 0),
    Math.round(returnedGrossValue * discountRatio)
  );
  const returnedCostTotal = selectedReturnItems.reduce((sum, it) => sum + it.totalCost, 0);

  const exchangeTotal = mode === 'exchange'
    ? exchangeItems.reduce((sum, it) => sum + it.subtotal, 0)
    : 0;
  const exchangeCostTotal = mode === 'exchange'
    ? exchangeItems.reduce((sum, it) => sum + it.totalCost, 0)
    : 0;

  // Positive = customer pays extra, Negative = store refunds customer
  const netBalance = mode === 'exchange' ? exchangeTotal - returnedCreditValue : -returnedCreditValue;

  const availableExchangeProducts = useMemo(() => {
    const q = exchangeSearch.trim().toLowerCase();
    return products
      .filter((p) => (p.stockCount ?? 0) > 0 && p.inStock !== false)
      .filter((p) => {
        if (!q) return true;
        return (
          (p.name || '').toLowerCase().includes(q) ||
          (p.brand || '').toLowerCase().includes(q) ||
          (p.sku || '').toLowerCase().includes(q)
        );
      })
      .slice(0, 8);
  }, [products, exchangeSearch]);

  const getProductDefaultColor = (p: Product): string | undefined => {
    if (selectedColorByProduct[p.id]) return selectedColorByProduct[p.id];
    if (p.colorOptions && p.colorOptions.length > 0) {
      if (p.colorStock) {
        const avail = p.colorOptions.find((c) => (p.colorStock?.[c] ?? 0) > 0);
        if (avail) return avail;
      }
      return p.colorOptions[0];
    }
    return undefined;
  };

  const getMaxAvailableForExchange = (p: Product, selectedOpt?: string): number => {
    if (selectedOpt && p.colorStock && typeof p.colorStock[selectedOpt] === 'number') {
      return Math.max(0, Number(p.colorStock[selectedOpt]) || 0);
    }
    return Math.max(0, Number(p.stockCount) || 0);
  };

  const handleAddExchangeProduct = (p: Product) => {
    const chosenOpt = getProductDefaultColor(p);
    const maxAvail = getMaxAvailableForExchange(p, chosenOpt);
    if (maxAvail <= 0) {
      setErrorMsg(`${p.name}${chosenOpt ? ` (${chosenOpt})` : ''} is out of stock.`);
      return;
    }
    setErrorMsg(null);
    const unitPrice = Number(p.price) || 0;
    const unitCost = Number(p.costPrice) || Math.round(unitPrice * 0.68);

    setExchangeItems((prev) => {
      const idx = prev.findIndex(
        (it) => it.productId === p.id && (it.selectedOption || '') === (chosenOpt || '')
      );
      if (idx >= 0) {
        const current = prev[idx];
        if (current.quantity >= maxAvail) return prev;
        const nextQty = current.quantity + 1;
        const updated = [...prev];
        updated[idx] = {
          ...current,
          quantity: nextQty,
          subtotal: nextQty * current.unitPrice,
          totalCost: nextQty * current.unitCost
        };
        return updated;
      }
      return [
        ...prev,
        {
          productId: p.id,
          name: p.name,
          category: p.category,
          selectedOption: chosenOpt,
          quantity: 1,
          unitPrice,
          unitCost,
          subtotal: unitPrice,
          totalCost: unitCost
        }
      ];
    });
  };

  const handleSelectAllRemaining = () => {
    const next: Record<number, number> = {};
    (sale.items || []).forEach((item, idx) => {
      next[idx] = Math.max(0, (Number(item.quantity) || 0) - (prevReturnedMap[idx] || 0));
    });
    setReturnQuantities(next);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedReturnItems.length === 0) {
      setErrorMsg('Select at least 1 item to return.');
      return;
    }
    if (mode === 'exchange' && exchangeItems.length === 0) {
      setErrorMsg('Add at least 1 replacement product for an exchange, or switch to Refund.');
      return;
    }

    const now = new Date();
    const dateStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')}`;
    const timeStr = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const returnNo = `RET-${String(Date.now()).slice(-6)}`;

    const refundAmount = netBalance < 0 ? Math.abs(netBalance) : 0;
    const extraPaidAmount = netBalance > 0 ? netBalance : 0;

    const returnRecord: POSReturnRecord = {
      id: `ret-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      returnNo,
      date: dateStr,
      timestamp: timeStr,
      type: mode,
      condition,
      reason: reason.trim() || 'Customer return',
      settlementMethod,
      returnedItems: selectedReturnItems,
      exchangeItems: mode === 'exchange' ? exchangeItems : [],
      returnedValue: returnedCreditValue,
      exchangeValue: exchangeTotal,
      refundAmount,
      extraPaidAmount,
      processedBy: activeCashier
    };

    // Accounting adjustments:
    // Revenue delta = exchangeTotal - returnedCreditValue
    // COGS delta = exchangeCostTotal - (resellable ? returnedCostTotal : 0)
    const revenueDelta = exchangeTotal - returnedCreditValue;
    const recoveredCost = condition === 'resellable' ? returnedCostTotal : 0;
    const cogsDelta = exchangeCostTotal - recoveredCost;

    const nextTotal = Math.max(0, Math.round((Number(sale.total) || 0) + revenueDelta));
    const nextTotalCost = Math.max(0, Math.round((Number(sale.totalCost) || 0) + cogsDelta));
    const nextNetProfit = nextTotal - nextTotalCost;
    const nextProfitMargin =
      nextTotal > 0
        ? Number(((nextNetProfit / nextTotal) * 100).toFixed(1))
        : nextNetProfit < 0
        ? -100
        : 0;

    const allReturns = [...(sale.returns || []), returnRecord];
    const totalOriginalQty = (sale.items || []).reduce((s, it) => s + (Number(it.quantity) || 0), 0);
    const totalReturnedQtyAfter = allReturns.reduce(
      (s, r) => s + (r.returnedItems || []).reduce((a, b) => a + (Number(b.quantity) || 0), 0),
      0
    );

    const hasAnyExchange = allReturns.some((r) => r.type === 'exchange');
    const nextReturnStatus: POSSale['returnStatus'] = hasAnyExchange
      ? 'exchanged'
      : totalReturnedQtyAfter >= totalOriginalQty
      ? 'returned'
      : 'partial';

    const updatedSale: POSSale = {
      ...sale,
      originalTotal: sale.originalTotal ?? sale.total,
      total: nextTotal,
      totalCost: nextTotalCost,
      netProfit: nextNetProfit,
      profitMargin: nextProfitMargin,
      returnStatus: nextReturnStatus,
      refundedAmount: (Number(sale.refundedAmount) || 0) + refundAmount,
      returns: allReturns
    };

    onConfirmReturn(updatedSale, returnRecord);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-neutral-900 border border-amber-500/40 rounded-2xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden text-white">
        {/* Header */}
        <div className="bg-neutral-950 px-5 py-4 border-b border-neutral-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/35 flex items-center justify-center text-amber-400">
              {mode === 'exchange' ? (
                <ArrowLeftRight className="w-4 h-4" />
              ) : (
                <RotateCcw className="w-4 h-4" />
              )}
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-white">
                Return / Exchange — Invoice #{sale.receiptNo}
              </h3>
              <p className="text-[11px] text-neutral-400">
                {sale.customerName || 'Walk-in Customer'} • Original Total: ৳
                {(sale.originalTotal ?? sale.total).toLocaleString()}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-5 text-xs">
          {/* Mode Toggle: Refund vs Exchange */}
          <div className="grid grid-cols-2 gap-2 p-1 rounded-xl bg-neutral-950 border border-neutral-800">
            <button
              type="button"
              onClick={() => {
                setMode('refund');
                setErrorMsg(null);
              }}
              className={`py-2 rounded-lg font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                mode === 'refund'
                  ? 'bg-amber-500 text-black'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Return &amp; Refund
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('exchange');
                setErrorMsg(null);
              }}
              className={`py-2 rounded-lg font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                mode === 'exchange'
                  ? 'bg-amber-500 text-black'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              <ArrowLeftRight className="w-3.5 h-3.5" />
              Product Exchange
            </button>
          </div>

          {/* Step 1: Select Items to Return */}
          <div className="bg-neutral-950/80 border border-neutral-800 rounded-xl p-3.5 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                1. Select Returned Items
              </span>
              <button
                type="button"
                onClick={handleSelectAllRemaining}
                className="text-[11px] text-amber-300 hover:underline font-semibold cursor-pointer"
              >
                Select All Remaining
              </button>
            </div>

            <div className="divide-y divide-neutral-800/80">
              {(sale.items || []).map((item, idx) => {
                const alreadyReturned = prevReturnedMap[idx] || 0;
                const remaining = Math.max(0, (Number(item.quantity) || 0) - alreadyReturned);
                const selectedQty = returnQuantities[idx] || 0;

                return (
                  <div
                    key={idx}
                    className="py-2.5 flex items-center justify-between gap-3 flex-wrap"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="font-bold text-white truncate">{item.name}</div>
                      <div className="text-[10px] text-neutral-400 font-mono">
                        ৳{item.sellingPrice} each • Bought: {item.quantity}
                        {alreadyReturned > 0 ? ` • Returned: ${alreadyReturned}` : ''}
                        {item.selectedOption ? ` • ${item.selectedOption}` : ''}
                      </div>
                    </div>

                    {remaining > 0 ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setReturnQuantities((prev) => ({
                              ...prev,
                              [idx]: Math.max(0, (prev[idx] || 0) - 1)
                            }))
                          }
                          className="w-7 h-7 rounded-lg bg-neutral-900 border border-neutral-700 hover:border-amber-500 font-bold text-white cursor-pointer"
                        >
                          -
                        </button>
                        <span className="w-8 text-center font-mono font-bold text-amber-400">
                          {selectedQty}/{remaining}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setReturnQuantities((prev) => ({
                              ...prev,
                              [idx]: Math.min(remaining, (prev[idx] || 0) + 1)
                            }))
                          }
                          className="w-7 h-7 rounded-lg bg-neutral-900 border border-neutral-700 hover:border-amber-500 font-bold text-white cursor-pointer"
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-neutral-900 border border-neutral-800 text-[10px] text-neutral-500">
                        Fully Returned
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Step 2: Condition & Restock Handling */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setCondition('resellable')}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                condition === 'resellable'
                  ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-200'
                  : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700'
              }`}
            >
              <div className="font-bold text-xs flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                Resellable — Auto Restock
              </div>
              <p className="text-[10px] opacity-80 mt-1">
                Adds items back to inventory &amp; color stock and logs a Stock-In movement.
              </p>
            </button>

            <button
              type="button"
              onClick={() => setCondition('defective')}
              className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                condition === 'defective'
                  ? 'bg-red-500/15 border-red-500/50 text-red-200'
                  : 'bg-neutral-950 border-neutral-800 text-neutral-400 hover:border-neutral-700'
              }`}
            >
              <div className="font-bold text-xs flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
                Damaged / Defective — Write-off
              </div>
              <p className="text-[10px] opacity-80 mt-1">
                Does NOT add back to sellable stock; records full wholesale cost as loss.
              </p>
            </button>
          </div>

          {/* Step 3 (Exchange Only): Replacement Product Picker */}
          {mode === 'exchange' && (
            <div className="bg-neutral-950/90 border border-amber-500/35 rounded-xl p-3.5 space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                2. Pick Replacement Product(s)
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-neutral-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={exchangeSearch}
                  onChange={(e) => setExchangeSearch(e.target.value)}
                  placeholder="Search in-stock replacement by name, brand, or SKU..."
                  className="w-full bg-neutral-900 border border-neutral-800 rounded-xl pl-9 pr-3 py-2 text-xs text-white focus:outline-none focus:border-amber-500"
                />
              </div>

              <div className="max-h-40 overflow-y-auto divide-y divide-neutral-800/70 border border-neutral-800/80 rounded-xl bg-neutral-900/60">
                {availableExchangeProducts.map((p) => {
                  const chosenOpt = getProductDefaultColor(p);
                  const maxAvail = getMaxAvailableForExchange(p, chosenOpt);
                  return (
                    <div
                      key={p.id}
                      className="p-2 flex items-center justify-between gap-2 flex-wrap"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="font-bold text-white truncate">{p.name}</div>
                        <div className="text-[10px] text-neutral-400 font-mono">
                          ৳{p.price} • Stock: {maxAvail}
                        </div>
                      </div>

                      {p.colorOptions && p.colorOptions.length > 0 && (
                        <select
                          value={chosenOpt || ''}
                          onChange={(e) =>
                            setSelectedColorByProduct((prev) => ({
                              ...prev,
                              [p.id]: e.target.value
                            }))
                          }
                          className="bg-neutral-950 border border-neutral-700 rounded-lg px-2 py-1 text-[10px] text-neutral-200 focus:outline-none focus:border-amber-500"
                        >
                          {p.colorOptions.map((c) => (
                            <option key={c} value={c}>
                              {c}
                              {p.colorStock && typeof p.colorStock[c] === 'number'
                                ? ` (${p.colorStock[c]})`
                                : ''}
                            </option>
                          ))}
                        </select>
                      )}

                      <button
                        type="button"
                        disabled={maxAvail <= 0}
                        onClick={() => handleAddExchangeProduct(p)}
                        className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-black font-bold text-[11px] flex items-center gap-1 cursor-pointer disabled:opacity-40"
                      >
                        <Plus className="w-3 h-3" />
                        Add
                      </button>
                    </div>
                  );
                })}
                {availableExchangeProducts.length === 0 && (
                  <div className="p-3 text-center text-neutral-500 text-[11px]">
                    No in-stock products match your search.
                  </div>
                )}
              </div>

              {exchangeItems.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <div className="text-[10px] font-bold uppercase text-neutral-400">
                    Selected Replacement Items:
                  </div>
                  {exchangeItems.map((ex, i) => (
                    <div
                      key={`${ex.productId}-${ex.selectedOption || i}`}
                      className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-neutral-900 border border-neutral-800"
                    >
                      <span className="font-semibold text-white truncate">
                        {ex.name}
                        {ex.selectedOption ? ` (${ex.selectedOption})` : ''} × {ex.quantity}
                      </span>
                      <div className="flex items-center gap-2 font-mono">
                        <span className="text-amber-400 font-bold">৳{ex.subtotal}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setExchangeItems((prev) => prev.filter((_, idx) => idx !== i))
                          }
                          className="text-neutral-500 hover:text-red-400 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Reason & Settlement Method */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] text-neutral-400 font-semibold block mb-1">
                Return / Exchange Reason
              </label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. Wrong flavor, coil mismatch, DOA..."
                className="w-full bg-neutral-950 border border-neutral-800 rounded-xl px-3 py-2 text-white focus:outline-none focus:border-amber-500"
              />
              <div className="flex flex-wrap gap-1 mt-1.5">
                {['Wrong flavor/color', 'Defective / DOA', 'Model mismatch', 'Changed mind'].map(
                  (preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setReason(preset)}
                      className="px-2 py-0.5 rounded bg-neutral-950 border border-neutral-800 text-[10px] text-neutral-400 hover:text-amber-300 cursor-pointer"
                    >
                      {preset}
                    </button>
                  )
                )}
              </div>
            </div>

            <div>
              <label className="text-[11px] text-neutral-400 font-semibold block mb-1">
                {netBalance > 0 ? 'Extra Payment Method' : 'Refund Method'}
              </label>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { id: 'cash', label: 'Cash', icon: Banknote },
                  { id: 'bkash', label: 'bKash', icon: Smartphone },
                  { id: 'bank', label: 'Bank', icon: Landmark },
                  { id: 'card', label: 'Card', icon: CreditCard }
                ].map((m) => {
                  const Icon = m.icon;
                  const active = settlementMethod === m.id;
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSettlementMethod(m.id as typeof settlementMethod)}
                      className={`py-2 px-1 rounded-xl border text-[10px] font-bold flex flex-col items-center gap-1 cursor-pointer ${
                        active
                          ? 'bg-amber-500 text-black border-amber-400'
                          : 'bg-neutral-950 text-neutral-400 border-neutral-800 hover:text-white'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {m.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Live Settlement Summary */}
          <div className="bg-neutral-950 border border-neutral-800 rounded-xl p-3.5 space-y-1.5 font-mono">
            <div className="flex justify-between text-neutral-400">
              <span>Returned Item Credit:</span>
              <span className="text-white font-bold">৳{returnedCreditValue.toLocaleString()}</span>
            </div>
            {mode === 'exchange' && (
              <div className="flex justify-between text-neutral-400">
                <span>Replacement Item(s) Total:</span>
                <span className="text-amber-300 font-bold">৳{exchangeTotal.toLocaleString()}</span>
              </div>
            )}
            <div className="pt-2 border-t border-neutral-800 flex justify-between items-center text-sm">
              <span className="font-sans font-bold text-white">
                {netBalance > 0
                  ? 'Customer Pays Extra:'
                  : netBalance < 0
                  ? 'Total Refund to Customer:'
                  : 'Even Exchange Balance:'}
              </span>
              <span
                className={`font-black text-lg ${
                  netBalance > 0
                    ? 'text-emerald-400'
                    : netBalance < 0
                    ? 'text-amber-400'
                    : 'text-cyan-300'
                }`}
              >
                {netBalance > 0
                  ? `+৳${netBalance.toLocaleString()}`
                  : netBalance < 0
                  ? `৳${Math.abs(netBalance).toLocaleString()}`
                  : '৳0'}
              </span>
            </div>
          </div>

          {errorMsg && (
            <div className="p-2.5 rounded-xl bg-red-500/15 border border-red-500/40 text-red-300 text-xs font-semibold">
              {errorMsg}
            </div>
          )}

          {/* Footer Buttons */}
          <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-bold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black font-black flex items-center gap-1.5 shadow-lg shadow-amber-500/20 cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              {mode === 'exchange' ? 'Confirm Exchange & Print Slip' : 'Confirm Refund & Print Slip'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface POSReturnReceiptModalProps {
  sale: POSSale;
  record: POSReturnRecord;
  logoUrl?: string;
  storeName?: string;
  onClose: () => void;
}

export const POSReturnReceiptModal: React.FC<POSReturnReceiptModalProps> = ({
  sale,
  record,
  logoUrl,
  storeName = 'Dhakaiya Smoke',
  onClose
}) => {
  const handlePrint = () => {
    window.print();
  };

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="bg-neutral-900 border border-amber-500/40 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl text-white">
          <div className="bg-neutral-950 px-5 py-3.5 border-b border-neutral-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span className="font-black text-sm">
                {record.type === 'exchange' ? 'Exchange Completed' : 'Return & Refund Completed'}
              </span>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* On-Screen Customer Slip Preview (No COGS or Margin) */}
          <div className="p-5 max-h-[70vh] overflow-y-auto">
            <div className="bg-white text-black rounded-xl p-4 font-mono text-xs space-y-3 shadow-inner">
              <div className="text-center border-b border-dashed border-neutral-400 pb-2.5 flex flex-col items-center">
                <DhakaiyaLogo
                  variant="horizontal"
                  size="sm"
                  showTagline={false}
                  logoUrl={logoUrl}
                  storeName={storeName}
                />
                <div className="mt-1.5 font-black uppercase tracking-wider text-[11px] border border-black px-2 py-0.5 rounded">
                  {record.type === 'exchange' ? 'EXCHANGE RECEIPT' : 'RETURN / REFUND RECEIPT'}
                </div>
              </div>

              <div className="space-y-0.5 text-[11px] border-b border-dashed border-neutral-400 pb-2">
                <div className="flex justify-between">
                  <span>Return No:</span>
                  <strong>{record.returnNo}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Orig. Invoice:</span>
                  <strong>#{sale.receiptNo}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Date:</span>
                  <span>
                    {record.date} {record.timestamp}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Customer:</span>
                  <span>{sale.customerName || 'Walk-in Customer'}</span>
                </div>
                <div className="flex justify-between">
                  <span>Reason:</span>
                  <span>{record.reason}</span>
                </div>
              </div>

              <div>
                <div className="font-bold uppercase text-[10px] mb-1">Returned Items</div>
                {record.returnedItems.map((it, idx) => (
                  <div key={idx} className="flex justify-between py-0.5 text-[11px]">
                    <span className="pr-2">
                      {it.name}
                      {it.selectedOption ? ` (${it.selectedOption})` : ''} ×{it.quantity}
                    </span>
                    <strong>-৳{it.subtotal}</strong>
                  </div>
                ))}
              </div>

              {record.exchangeItems.length > 0 && (
                <div className="border-t border-dashed border-neutral-400 pt-2">
                  <div className="font-bold uppercase text-[10px] mb-1">Exchanged For</div>
                  {record.exchangeItems.map((it, idx) => (
                    <div key={idx} className="flex justify-between py-0.5 text-[11px]">
                      <span className="pr-2">
                        {it.name}
                        {it.selectedOption ? ` (${it.selectedOption})` : ''} ×{it.quantity}
                      </span>
                      <strong>+৳{it.subtotal}</strong>
                    </div>
                  ))}
                </div>
              )}

              <div className="border-t border-black pt-2 space-y-1 text-xs">
                {record.refundAmount > 0 && (
                  <div className="flex justify-between font-black text-sm">
                    <span>REFUNDED ({record.settlementMethod.toUpperCase()}):</span>
                    <span>৳{record.refundAmount}</span>
                  </div>
                )}
                {record.extraPaidAmount > 0 && (
                  <div className="flex justify-between font-black text-sm">
                    <span>PAID EXTRA ({record.settlementMethod.toUpperCase()}):</span>
                    <span>৳{record.extraPaidAmount}</span>
                  </div>
                )}
                {record.refundAmount === 0 && record.extraPaidAmount === 0 && (
                  <div className="flex justify-between font-black text-sm">
                    <span>EXCHANGE BALANCE:</span>
                    <span>৳0 (EVEN)</span>
                  </div>
                )}
              </div>

              <div className="text-center text-[10px] border-t border-dashed border-neutral-400 pt-2">
                Thank you for shopping with {storeName}!
              </div>
            </div>
          </div>

          <div className="px-5 py-3.5 bg-neutral-950 border-t border-neutral-800 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl bg-neutral-800 hover:bg-neutral-700 text-neutral-300 font-bold text-xs cursor-pointer"
            >
              Close
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-black text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Print Thermal Slip
            </button>
          </div>
        </div>
      </div>

      {/* Isolated 1-Page 80mm Thermal Print Root */}
      {typeof document !== 'undefined' &&
        createPortal(
          <>
            <style>{`
              #pos-return-thermal-print-root { display: none; }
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
                body > *:not(#pos-return-thermal-print-root) {
                  display: none !important;
                }
                #pos-return-thermal-print-root {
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
                #pos-return-thermal-print-root * {
                  color: #000000 !important;
                  border-color: #000000 !important;
                  box-shadow: none !important;
                }
              }
            `}</style>
            <div id="pos-return-thermal-print-root">
              <div style={{ textAlign: 'center', borderBottom: '1px dashed #000', paddingBottom: '6px', marginBottom: '6px' }}>
                {logoUrl && (
                  <img
                    src={logoUrl}
                    alt={storeName}
                    style={{ height: '32px', margin: '0 auto 4px auto', objectFit: 'contain' }}
                  />
                )}
                <div style={{ fontWeight: 900, fontSize: '14px' }}>{storeName}</div>
                <div style={{ fontWeight: 700, fontSize: '11px', marginTop: '2px' }}>
                  {record.type === 'exchange' ? '*** EXCHANGE RECEIPT ***' : '*** RETURN / REFUND RECEIPT ***'}
                </div>
              </div>

              <div style={{ fontSize: '11px', borderBottom: '1px dashed #000', paddingBottom: '6px', marginBottom: '6px' }}>
                <div>Return No: <strong>{record.returnNo}</strong></div>
                <div>Orig. Invoice: <strong>#{sale.receiptNo}</strong></div>
                <div>Date: {record.date} {record.timestamp}</div>
                <div>Customer: {sale.customerName || 'Walk-in Customer'}</div>
                <div>Cashier: {record.processedBy}</div>
                <div>Reason: {record.reason}</div>
              </div>

              <div style={{ marginBottom: '6px' }}>
                <div style={{ fontWeight: 700, fontSize: '11px', marginBottom: '2px' }}>RETURNED ITEMS:</div>
                {record.returnedItems.map((it, idx) => (
                  <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
                    <span>{it.name}{it.selectedOption ? ` (${it.selectedOption})` : ''} x{it.quantity}</span>
                    <strong>-BDT {it.subtotal}</strong>
                  </div>
                ))}
              </div>

              {record.exchangeItems.length > 0 && (
                <div style={{ borderTop: '1px dashed #000', paddingTop: '6px', marginBottom: '6px' }}>
                  <div style={{ fontWeight: 700, fontSize: '11px', marginBottom: '2px' }}>EXCHANGED FOR:</div>
                  {record.exchangeItems.map((it, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
                      <span>{it.name}{it.selectedOption ? ` (${it.selectedOption})` : ''} x{it.quantity}</span>
                      <strong>+BDT {it.subtotal}</strong>
                    </div>
                  ))}
                </div>
              )}

              <div style={{ borderTop: '1px solid #000', paddingTop: '6px', marginTop: '6px', fontWeight: 900, fontSize: '13px', display: 'flex', justifyContent: 'space-between' }}>
                <span>
                  {record.refundAmount > 0
                    ? `REFUND (${record.settlementMethod.toUpperCase()}):`
                    : record.extraPaidAmount > 0
                    ? `PAID EXTRA (${record.settlementMethod.toUpperCase()}):`
                    : 'BALANCE:'}
                </span>
                <span>
                  {record.refundAmount > 0
                    ? `BDT ${record.refundAmount}`
                    : record.extraPaidAmount > 0
                    ? `BDT ${record.extraPaidAmount}`
                    : 'BDT 0'}
                </span>
              </div>

              <div style={{ textAlign: 'center', fontSize: '10px', borderTop: '1px dashed #000', marginTop: '8px', paddingTop: '6px' }}>
                Thank you for shopping with {storeName}!
              </div>
            </div>
          </>,
          document.body
        )}
    </>
  );
};
