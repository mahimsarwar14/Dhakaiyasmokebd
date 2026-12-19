import React, { useState } from 'react';
import { 
  Receipt, 
  Search, 
  Download, 
  Printer, 
  Calendar, 
  DollarSign, 
  TrendingUp, 
  ChevronDown, 
  ChevronUp, 
  Filter, 
  Eye, 
  FileSpreadsheet,
  CheckCircle2,
  RotateCcw,
  ArrowLeftRight
} from 'lucide-react';
import { POSSale, Product, POSReturnRecord } from '../../types';
import { POSReturnModal, POSReturnReceiptModal } from './POSReturnModal';

interface ProfitLedgerProps {
  sales: POSSale[];
  products?: Product[];
  onProcessReturn?: (updatedSale: POSSale, returnRecord: POSReturnRecord) => void;
  activeCashier?: string;
  logoUrl?: string;
  storeName?: string;
}

export const ProfitLedger: React.FC<ProfitLedgerProps> = ({
  sales = [],
  products = [],
  onProcessReturn,
  activeCashier = 'Store Owner',
  logoUrl,
  storeName = 'Dhakaiya Smoke'
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState<'all' | 'today' | '7d' | '30d' | 'month'>('all');
  const [returnFilter, setReturnFilter] = useState<'all' | 'returned'>('all');
  const [expandedSaleId, setExpandedSaleId] = useState<string | null>(null);
  const [returningSale, setReturningSale] = useState<POSSale | null>(null);
  const [receiptPreview, setReceiptPreview] = useState<{
    sale: POSSale;
    record: POSReturnRecord;
  } | null>(null);

  const returnedOrExchangedCount = sales.filter(
    (s) => (s.returns && s.returns.length > 0) || (s.returnStatus && s.returnStatus !== 'none')
  ).length;

  const toLocalYMD = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const nowDate = new Date();
  const todayYMD = toLocalYMD(nowDate);
  const sevenDaysAgoYMD = toLocalYMD(new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate() - 6));
  const thirtyDaysAgoYMD = toLocalYMD(new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate() - 29));
  const currentMonthYM = todayYMD.slice(0, 7);

  // Filter sales
  const filteredSales = sales.filter((s) => {
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      (s.receiptNo || '').toLowerCase().includes(q) ||
      (s.customerName || '').toLowerCase().includes(q) ||
      (s.customerPhone || '').includes(searchQuery) ||
      (s.items || []).some((it) => (it.name || '').toLowerCase().includes(q));

    const matchesPayment = paymentFilter === 'all' || s.paymentMethod === paymentFilter;

    const saleDay = (s.date || '').slice(0, 10);
    let matchesDate = true;
    if (dateRange === 'today') matchesDate = saleDay === todayYMD;
    else if (dateRange === '7d') matchesDate = saleDay >= sevenDaysAgoYMD;
    else if (dateRange === '30d') matchesDate = saleDay >= thirtyDaysAgoYMD;
    else if (dateRange === 'month') matchesDate = saleDay.slice(0, 7) === currentMonthYM;

    const isReturnedOrExchanged =
      (s.returns && s.returns.length > 0) || (s.returnStatus && s.returnStatus !== 'none');
    const matchesReturnFilter = returnFilter === 'all' || Boolean(isReturnedOrExchanged);

    return matchesQuery && matchesPayment && matchesDate && matchesReturnFilter;
  });

  const totalFilteredRevenue = filteredSales.reduce((sum, s) => sum + (Number(s.total) || 0), 0);
  const totalFilteredCost = filteredSales.reduce((sum, s) => sum + (Number(s.totalCost) || 0), 0);
  const totalFilteredProfit = filteredSales.reduce((sum, s) => sum + (Number(s.netProfit) || 0), 0);
  const filteredMargin = totalFilteredRevenue > 0 ? ((totalFilteredProfit / totalFilteredRevenue) * 100).toFixed(1) : '0';
  const avgFilteredTicket = filteredSales.length > 0 ? Math.round(totalFilteredRevenue / filteredSales.length) : 0;
  const hasLedgerFilters =
    Boolean(searchQuery.trim()) ||
    paymentFilter !== 'all' ||
    dateRange !== 'all' ||
    returnFilter !== 'all';

  const toggleExpand = (id: string) => {
    setExpandedSaleId(expandedSaleId === id ? null : id);
  };

  const exportCSV = () => {
    const csvEscape = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = ['Receipt No', 'Date', 'Time', 'Customer', 'Payment Method', 'Items Count', 'Revenue (BDT)', 'COGS Cost (BDT)', 'Net Profit (BDT)', 'Margin %'];
    const rows = filteredSales.map((s) => [
      csvEscape(s.receiptNo),
      csvEscape(s.date),
      csvEscape(s.timestamp),
      csvEscape(s.customerName || 'Walk-in'),
      csvEscape(s.paymentMethod),
      (s.items || []).reduce((acc, it) => acc + (Number(it.quantity) || 0), 0),
      Number(s.total) || 0,
      Number(s.totalCost) || 0,
      Number(s.netProfit) || 0,
      csvEscape(`${s.profitMargin}%`)
    ]);

    const csvString = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Dhakaiya_Smoke_Profit_Ledger_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Ledger Header Summary Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3.5 bg-neutral-900 border border-neutral-800 rounded-2xl p-4 shadow-xl">
        <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800">
          <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">
            Filtered Total Sales
          </span>
          <div className="text-xl font-black text-amber-400 font-mono mt-0.5">
            ৳{totalFilteredRevenue.toLocaleString()}
          </div>
          <span className="text-[10px] text-neutral-500 font-mono">
            {filteredSales.length} sale{filteredSales.length === 1 ? '' : 's'} • Avg ৳{avgFilteredTicket.toLocaleString()}
          </span>
        </div>

        <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800">
          <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">
            Total Buy Cost (COGS)
          </span>
          <div className="text-xl font-black text-cyan-400 font-mono mt-0.5">
            ৳{totalFilteredCost.toLocaleString()}
          </div>
        </div>

        <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800">
          <span
            className={`text-[10px] font-bold uppercase tracking-wider block ${
              totalFilteredProfit < 0 ? 'text-red-400' : 'text-emerald-400'
            }`}
          >
            Net Realized Profit
          </span>
          <div
            className={`text-xl font-black font-mono mt-0.5 ${
              totalFilteredProfit < 0 ? 'text-red-400' : 'text-emerald-400'
            }`}
          >
            {totalFilteredProfit >= 0
              ? `+৳${totalFilteredProfit.toLocaleString()}`
              : `-৳${Math.abs(totalFilteredProfit).toLocaleString()}`}
          </div>
        </div>

        <div className="p-3 bg-neutral-950 rounded-xl border border-neutral-800">
          <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">
            Average Realized Margin
          </span>
          <div className="text-xl font-black text-purple-400 font-mono mt-0.5">
            {filteredMargin}%
          </div>
        </div>
      </div>

      {/* Filter and Export Bar */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search receipt #, customer phone, product name..."
            className="w-full bg-neutral-950 border border-neutral-800 text-sm text-neutral-100 placeholder-neutral-500 pl-10 pr-4 py-2 rounded-xl focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Quick Date Range Pills */}
          <div className="flex items-center bg-neutral-950 border border-neutral-800 rounded-xl p-1 text-[11px]">
            {[
              { id: 'all', label: 'All' },
              { id: 'today', label: 'Today' },
              { id: '7d', label: '7D' },
              { id: '30d', label: '30D' },
              { id: 'month', label: 'Month' }
            ].map((dr) => (
              <button
                key={dr.id}
                type="button"
                onClick={() => setDateRange(dr.id as typeof dateRange)}
                className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                  dateRange === dr.id
                    ? 'bg-amber-500 text-black'
                    : 'text-neutral-400 hover:text-white'
                }`}
              >
                {dr.label}
              </button>
            ))}
          </div>

          {/* Returned & Exchanged Filter Pill */}
          <button
            type="button"
            onClick={() => setReturnFilter((prev) => (prev === 'returned' ? 'all' : 'returned'))}
            className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
              returnFilter === 'returned'
                ? 'bg-orange-500 text-black border-orange-400'
                : 'bg-neutral-950 text-orange-300 border-neutral-800 hover:border-orange-500/40'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Returned / Exchanged ({returnedOrExchangedCount})</span>
          </button>

          {/* Payment filter */}
          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="bg-neutral-950 border border-neutral-800 text-xs font-semibold text-neutral-200 rounded-xl px-3 py-2 focus:outline-none focus:border-amber-500"
          >
            <option value="all">All Payment Modes</option>
            <option value="cash">Cash Only</option>
            <option value="bkash">bKash</option>
            <option value="bank">Bank Transfer</option>
            <option value="card">Card / POS</option>
          </select>

          {hasLedgerFilters && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setPaymentFilter('all');
                setDateRange('all');
                setReturnFilter('all');
              }}
              className="px-2.5 py-2 rounded-xl bg-neutral-950 hover:bg-neutral-800 border border-neutral-800 text-neutral-300 text-xs font-semibold flex items-center gap-1 cursor-pointer"
              title="Reset ledger filters"
            >
              <RotateCcw className="w-3.5 h-3.5 text-amber-400" />
              <span>Reset</span>
            </button>
          )}

          {/* Export CSV button */}
          <button
            type="button"
            disabled={filteredSales.length === 0}
            onClick={exportCSV}
            className="px-3.5 py-2 bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer border border-neutral-700 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Download className="w-3.5 h-3.5 text-amber-400" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-950/80 border-b border-neutral-800 text-neutral-400 uppercase font-mono text-[11px]">
              <tr>
                <th className="py-3.5 px-4">Receipt #</th>
                <th className="py-3.5 px-4">Date & Time</th>
                <th className="py-3.5 px-4">Customer & Cashier</th>
                <th className="py-3.5 px-4 text-center">Items</th>
                <th className="py-3.5 px-4 text-right">Buy Cost (COGS)</th>
                <th className="py-3.5 px-4 text-right">Sell Total</th>
                <th className="py-3.5 px-4 text-right">Net Profit</th>
                <th className="py-3.5 px-4 text-right">Margin %</th>
                <th className="py-3.5 px-4 text-center">Payment</th>
                <th className="py-3.5 px-4 text-center">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/60 font-medium">
              {filteredSales.map((s) => {
                const isExpanded = expandedSaleId === s.id;
                const saleItems = s.items || [];
                const totalUnits = saleItems.reduce((acc, it) => acc + (Number(it.quantity) || 0), 0);
                const rowProfit = Number(s.netProfit) || 0;

                return (
                  <React.Fragment key={s.id}>
                    <tr
                      onClick={() => toggleExpand(s.id)}
                      className={`hover:bg-neutral-800/50 transition-colors cursor-pointer ${
                        isExpanded ? 'bg-neutral-800/40' : ''
                      }`}
                    >
                      {/* Receipt No */}
                      <td className="py-3.5 px-4 font-mono font-bold text-amber-400">
                        <div>{s.receiptNo}</div>
                        {s.returnStatus && s.returnStatus !== 'none' && (
                          <span
                            className={`inline-block mt-1 px-1.5 py-0.5 rounded text-[9px] font-sans font-black uppercase tracking-wider border ${
                              s.returnStatus === 'exchanged'
                                ? 'bg-cyan-500/15 text-cyan-300 border-cyan-500/40'
                                : s.returnStatus === 'partial'
                                ? 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                                : 'bg-orange-500/15 text-orange-300 border-orange-500/40'
                            }`}
                          >
                            {s.returnStatus === 'exchanged'
                              ? 'Exchanged'
                              : s.returnStatus === 'partial'
                              ? 'Partial Return'
                              : 'Returned'}
                          </span>
                        )}
                      </td>

                      {/* Date & Time */}
                      <td className="py-3.5 px-4 text-neutral-300 font-mono text-[11px]">
                        <div>{s.date}</div>
                        <span className="text-neutral-500">{s.timestamp}</span>
                      </td>

                      {/* Customer */}
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-white">{s.customerName || 'Walk-in Customer'}</div>
                        <span className="text-[10px] text-neutral-400 font-mono">
                          {s.customerPhone ? `${s.customerPhone} • ` : ''} {s.cashier}
                        </span>
                      </td>

                      {/* Items count */}
                      <td className="py-3.5 px-4 text-center font-mono font-bold text-white">
                        {totalUnits} pcs
                      </td>

                      {/* Cost */}
                      <td className="py-3.5 px-4 text-right font-mono text-cyan-400">
                        ৳{s.totalCost}
                      </td>

                      {/* Sell */}
                      <td className="py-3.5 px-4 text-right font-mono font-bold text-amber-400">
                        ৳{s.total}
                      </td>

                      {/* Profit */}
                      <td
                        className={`py-3.5 px-4 text-right font-mono font-bold ${
                          rowProfit < 0 ? 'text-red-400' : 'text-emerald-400'
                        }`}
                      >
                        {rowProfit >= 0 ? `+৳${rowProfit}` : `-৳${Math.abs(rowProfit)}`}
                      </td>

                      {/* Margin */}
                      <td
                        className={`py-3.5 px-4 text-right font-mono font-semibold ${
                          rowProfit < 0 ? 'text-red-300' : 'text-emerald-300'
                        }`}
                      >
                        {s.profitMargin}%
                      </td>

                      {/* Payment */}
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-block px-2 py-0.5 rounded uppercase font-bold text-[10px] bg-neutral-950 border border-neutral-700 text-neutral-300">
                          {s.paymentMethod}
                        </span>
                      </td>

                      {/* Actions & Expand toggle */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          {onProcessReturn && s.returnStatus !== 'returned' && (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setReturningSale(s);
                              }}
                              className="px-2 py-1 rounded-lg bg-orange-500/15 hover:bg-orange-500/25 border border-orange-500/35 text-orange-300 text-[10px] font-bold flex items-center gap-1 cursor-pointer"
                              title="Process Return or Product Exchange"
                            >
                              <ArrowLeftRight className="w-3 h-3" />
                              Return
                            </button>
                          )}
                          <button
                            type="button"
                            className="p-1 rounded bg-neutral-800 text-neutral-400 hover:text-white cursor-pointer"
                          >
                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* Expanded line-item breakdown */}
                    {isExpanded && (
                      <tr className="bg-neutral-950/90 border-b border-neutral-800">
                        <td colSpan={10} className="p-4">
                          <div className="bg-neutral-900/90 rounded-xl p-4 border border-neutral-800 space-y-3">
                            <div className="flex items-center justify-between text-xs pb-2 border-b border-neutral-800">
                              <span className="font-bold text-neutral-300 uppercase tracking-wider">
                                Order Line Item Breakdown (Buy vs Sell vs Profit)
                              </span>
                              {s.notes && (
                                <span className="text-[11px] text-neutral-400 italic">
                                  Notes: {s.notes}
                                </span>
                              )}
                            </div>

                            <div className="grid grid-cols-1 divide-y divide-neutral-800/80 text-xs">
                              {saleItems.map((item, idx) => {
                                const itemProfit = Number(item.profit) || 0;
                                return (
                                  <div key={idx} className="py-2 flex items-center justify-between gap-4">
                                    <div className="flex-1 min-w-0">
                                      <div className="font-bold text-white">{item.name}</div>
                                      <span className="text-[10px] text-neutral-500 capitalize">
                                        Category: {item.category} {item.selectedOption ? `(${item.selectedOption})` : ''}
                                      </span>
                                    </div>

                                    <div className="flex items-center gap-6 font-mono text-right">
                                      <div>
                                        <span className="text-[10px] text-neutral-500 block">Unit Cost (Buy)</span>
                                        <span className="text-cyan-400">৳{item.costPrice}</span>
                                      </div>
                                      <div>
                                        <span className="text-[10px] text-neutral-500 block">Unit Sell</span>
                                        <span className="text-amber-400">৳{item.sellingPrice}</span>
                                      </div>
                                      <div>
                                        <span className="text-[10px] text-neutral-500 block">Qty</span>
                                        <span className="text-white font-bold">{item.quantity}x</span>
                                      </div>
                                      <div>
                                        <span className="text-[10px] text-neutral-500 block">Subtotal</span>
                                        <span className="text-white font-bold">৳{item.subtotal}</span>
                                      </div>
                                      <div>
                                        <span
                                          className={`text-[10px] block ${
                                            itemProfit < 0 ? 'text-red-400' : 'text-emerald-500'
                                          }`}
                                        >
                                          Item Profit
                                        </span>
                                        <span
                                          className={`font-bold ${
                                            itemProfit < 0 ? 'text-red-400' : 'text-emerald-400'
                                          }`}
                                        >
                                          {itemProfit >= 0 ? `+৳${itemProfit}` : `-৳${Math.abs(itemProfit)}`}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>

                            {s.discount > 0 && (
                              <div className="text-right text-red-400 text-xs font-mono font-bold pt-1">
                                Discount Applied: -৳{s.discount}
                              </div>
                            )}

                            {/* Return & Exchange History + Reprint Slip */}
                            {s.returns && s.returns.length > 0 && (
                              <div className="pt-3 mt-2 border-t border-neutral-800 space-y-2">
                                <div className="text-[11px] font-bold uppercase tracking-wider text-orange-300 flex items-center gap-1.5">
                                  <RotateCcw className="w-3.5 h-3.5" />
                                  Returns &amp; Exchanges ({s.returns.length})
                                </div>
                                {s.returns.map((ret) => (
                                  <div
                                    key={ret.id}
                                    className="p-3 rounded-xl bg-neutral-950 border border-orange-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px]"
                                  >
                                    <div className="space-y-0.5">
                                      <div className="flex items-center gap-2 flex-wrap">
                                        <span className="font-mono font-bold text-amber-400">
                                          {ret.returnNo}
                                        </span>
                                        <span className="px-1.5 py-0.5 rounded bg-neutral-900 border border-neutral-700 text-[10px] uppercase font-bold text-neutral-300">
                                          {ret.type}
                                        </span>
                                        <span
                                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                                            ret.condition === 'resellable'
                                              ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                                              : 'bg-red-500/10 text-red-300 border-red-500/30'
                                          }`}
                                        >
                                          {ret.condition === 'resellable' ? 'Restocked' : 'Defective Write-off'}
                                        </span>
                                        <span className="text-neutral-500 font-mono">
                                          {ret.date} {ret.timestamp}
                                        </span>
                                      </div>
                                      <div className="text-neutral-300">
                                        Returned:{' '}
                                        {ret.returnedItems
                                          .map(
                                            (it) =>
                                              `${it.name}${it.selectedOption ? ` (${it.selectedOption})` : ''} ×${it.quantity}`
                                          )
                                          .join(', ')}
                                      </div>
                                      {ret.exchangeItems.length > 0 && (
                                        <div className="text-cyan-300">
                                          Exchanged For:{' '}
                                          {ret.exchangeItems
                                            .map(
                                              (it) =>
                                                `${it.name}${it.selectedOption ? ` (${it.selectedOption})` : ''} ×${it.quantity}`
                                            )
                                            .join(', ')}
                                        </div>
                                      )}
                                      <div className="text-neutral-500">
                                        Reason: {ret.reason} • Settlement: {ret.settlementMethod.toUpperCase()}
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-3 flex-shrink-0">
                                      <div className="text-right font-mono">
                                        {ret.refundAmount > 0 && (
                                          <div className="text-orange-400 font-bold">
                                            Refunded ৳{ret.refundAmount}
                                          </div>
                                        )}
                                        {ret.extraPaidAmount > 0 && (
                                          <div className="text-emerald-400 font-bold">
                                            Paid +৳{ret.extraPaidAmount}
                                          </div>
                                        )}
                                        {ret.refundAmount === 0 && ret.extraPaidAmount === 0 && (
                                          <div className="text-cyan-300 font-bold">Even Swap (৳0)</div>
                                        )}
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => setReceiptPreview({ sale: s, record: ret })}
                                        className="px-2.5 py-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-200 font-bold flex items-center gap-1 cursor-pointer"
                                      >
                                        <Printer className="w-3.5 h-3.5 text-amber-400" />
                                        Print Slip
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}

              {filteredSales.length === 0 && (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-neutral-400">
                    <Receipt className="w-8 h-8 mx-auto mb-2 text-neutral-600" />
                    <p className="text-sm font-bold text-white">
                      {sales.length === 0 ? 'No POS sales recorded yet.' : 'No matching sales found.'}
                    </p>
                    <p className="text-xs text-neutral-500 mt-1">
                      {sales.length === 0
                        ? 'Completed walk-in sales from the POS Billing register will appear here.'
                        : 'Try clearing your search query or payment filter.'}
                    </p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {returningSale && onProcessReturn && (
        <POSReturnModal
          sale={returningSale}
          products={products}
          activeCashier={activeCashier}
          onClose={() => setReturningSale(null)}
          onConfirmReturn={(updatedSale, returnRecord) => {
            onProcessReturn(updatedSale, returnRecord);
            setReturningSale(null);
            setReceiptPreview({ sale: updatedSale, record: returnRecord });
          }}
        />
      )}

      {receiptPreview && (
        <POSReturnReceiptModal
          sale={receiptPreview.sale}
          record={receiptPreview.record}
          logoUrl={logoUrl}
          storeName={storeName}
          onClose={() => setReceiptPreview(null)}
        />
      )}
    </div>
  );
};
