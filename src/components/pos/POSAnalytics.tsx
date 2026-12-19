import React, { useState } from 'react';
import { 
  Calendar,
  AlertTriangle,
  RotateCcw,
  ArrowLeftRight,
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ShoppingBag, 
  CreditCard, 
  PieChart, 
  BarChart3, 
  Layers, 
  Package, 
  Sparkles, 
  Zap, 
  CheckCircle2,
  Percent,
  Flame,
  ArrowUpRight
} from 'lucide-react';
import { POSSale, Product } from '../../types';

interface POSAnalyticsProps {
  sales: POSSale[];
  products: Product[];
}

export const POSAnalytics: React.FC<POSAnalyticsProps> = ({
  sales: allSales = [],
  products = []
}) => {
  const [dateRange, setDateRange] = useState<'all' | 'today' | '7d' | '30d' | 'month'>('all');

  const toLocalYMD = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const nowDate = new Date();
  const todayYMD = toLocalYMD(nowDate);
  const sevenDaysAgoYMD = toLocalYMD(new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate() - 6));
  const thirtyDaysAgoYMD = toLocalYMD(new Date(nowDate.getFullYear(), nowDate.getMonth(), nowDate.getDate() - 29));
  const currentMonthYM = todayYMD.slice(0, 7);

  const matchesSelectedRange = (rawDate?: string) => {
    const day = (rawDate || '').slice(0, 10);
    if (dateRange === 'today') return day === todayYMD;
    if (dateRange === '7d') return day >= sevenDaysAgoYMD;
    if (dateRange === '30d') return day >= thirtyDaysAgoYMD;
    if (dateRange === 'month') return day.slice(0, 7) === currentMonthYM;
    return true;
  };

  const sales = allSales.filter((s) => matchesSelectedRange(s.date));

  const filteredReturnRecords = allSales
    .flatMap((s) => s.returns || [])
    .filter((ret) => matchesSelectedRange(ret.date));

  const totalRefundedAmount = filteredReturnRecords.reduce(
    (sum, ret) => sum + (Number(ret.refundAmount) || 0),
    0
  );
  const refundTxCount = filteredReturnRecords.filter((ret) => ret.type === 'refund').length;
  const exchangeTxCount = filteredReturnRecords.filter((ret) => ret.type === 'exchange').length;
  const exchangeExtraCollected = filteredReturnRecords.reduce(
    (sum, ret) => sum + (Number(ret.extraPaidAmount) || 0),
    0
  );
  const defectiveWriteOffCost = filteredReturnRecords
    .filter((ret) => ret.condition === 'defective')
    .reduce(
      (sum, ret) =>
        sum +
        (ret.returnedItems || []).reduce((itemSum, it) => itemSum + (Number(it.totalCost) || 0), 0),
      0
    );
  const defectiveUnitsCount = filteredReturnRecords
    .filter((ret) => ret.condition === 'defective')
    .reduce(
      (sum, ret) =>
        sum +
        (ret.returnedItems || []).reduce((itemSum, it) => itemSum + (Number(it.quantity) || 0), 0),
      0
    );
  const restockedUnitsCount = filteredReturnRecords
    .filter((ret) => ret.condition === 'resellable')
    .reduce(
      (sum, ret) =>
        sum +
        (ret.returnedItems || []).reduce((itemSum, it) => itemSum + (Number(it.quantity) || 0), 0),
      0
    );

  const restockPriorityItems = products
    .filter((p) => (p.stockCount ?? 0) <= (p.minStockAlert || 8))
    .sort((a, b) => (a.stockCount ?? 0) - (b.stockCount ?? 0))
    .slice(0, 5);

  // Financial Totals
  const totalRevenue = sales.reduce((acc, s) => acc + (Number(s.total) || 0), 0);
  const totalCost = sales.reduce((acc, s) => acc + (Number(s.totalCost) || 0), 0);
  const totalNetProfit = sales.reduce((acc, s) => acc + (Number(s.netProfit) || 0), 0);
  const overallMargin = totalRevenue > 0 ? ((totalNetProfit / totalRevenue) * 100).toFixed(1) : '0';
  const averageOrderValue = sales.length > 0 ? Math.round(totalRevenue / sales.length) : 0;

  // Inventory asset values
  const totalStockUnits = products.reduce((acc, p) => acc + (p.stockCount ?? 20), 0);
  const totalStockCostValuation = products.reduce((acc, p) => acc + ((p.stockCount ?? 20) * (p.costPrice || Math.round((Number(p.price) || 0) * 0.68))), 0);
  const totalStockRetailValuation = products.reduce((acc, p) => acc + ((p.stockCount ?? 20) * (Number(p.price) || 0)), 0);
  const unrealizedProfit = totalStockRetailValuation - totalStockCostValuation;

  // Payment Breakdown
  const paymentMethodCounts: { [key: string]: { count: number; total: number } } = {
    cash: { count: 0, total: 0 },
    bkash: { count: 0, total: 0 },
    bank: { count: 0, total: 0 },
    card: { count: 0, total: 0 },
  };

  sales.forEach((s) => {
    const key = s.paymentMethod || 'cash';
    if (!paymentMethodCounts[key]) {
      paymentMethodCounts[key] = { count: 0, total: 0 };
    }
    paymentMethodCounts[key].count += 1;
    paymentMethodCounts[key].total += Number(s.total) || 0;
  });

  // Category sales & profit performance
  const categoryStats: { [cat: string]: { revenue: number; cost: number; profit: number; units: number } } = {};
  
  sales.forEach((s) => {
    (s.items || []).forEach((item) => {
      const cat = item.category || 'other';
      if (!categoryStats[cat]) {
        categoryStats[cat] = { revenue: 0, cost: 0, profit: 0, units: 0 };
      }
      categoryStats[cat].revenue += Number(item.subtotal) || 0;
      categoryStats[cat].cost += Number(item.totalCost) || 0;
      categoryStats[cat].profit += Number(item.profit) || 0;
      categoryStats[cat].units += Number(item.quantity) || 0;
    });
  });

  // Top Selling Items by Revenue & Profit
  const productPerformance: { [pId: string]: { name: string; category: string; units: number; revenue: number; profit: number } } = {};

  sales.forEach((s) => {
    (s.items || []).forEach((it) => {
      const pid = it.productId || it.name || 'unknown';
      if (!productPerformance[pid]) {
        productPerformance[pid] = {
          name: it.name || 'Product',
          category: it.category || 'other',
          units: 0,
          revenue: 0,
          profit: 0
        };
      }
      productPerformance[pid].units += Number(it.quantity) || 0;
      productPerformance[pid].revenue += Number(it.subtotal) || 0;
      productPerformance[pid].profit += Number(it.profit) || 0;
    });
  });

  const topProducts = Object.values(productPerformance).sort((a, b) => b.profit - a.profit).slice(0, 6);

  return (
    <div className="flex flex-col gap-5">
      {/* Timeframe & Live Snapshot Bar */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Calendar className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-sm font-black text-white">Store Performance &amp; Profit Analytics</h2>
            <p className="text-[11px] text-neutral-400 font-mono">
              Showing {sales.length} of {allSales.length} POS sales • Avg Ticket: ৳{averageOrderValue.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="flex items-center bg-neutral-950 border border-neutral-800 rounded-xl p-1 text-xs overflow-x-auto scrollbar-none">
          {[
            { id: 'all', label: 'All Time' },
            { id: 'today', label: 'Today' },
            { id: '7d', label: '7 Days' },
            { id: '30d', label: '30 Days' },
            { id: 'month', label: 'This Month' }
          ].map((tf) => (
            <button
              key={tf.id}
              type="button"
              onClick={() => setDateRange(tf.id as typeof dateRange)}
              className={`px-3 py-1.5 rounded-lg font-bold whitespace-nowrap transition-colors cursor-pointer ${
                dateRange === tf.id
                  ? 'bg-amber-500 text-black shadow-sm'
                  : 'text-neutral-400 hover:text-white'
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </div>

      {/* Restock Priority Alert Strip */}
      {restockPriorityItems.length > 0 && (
        <div className="bg-amber-500/5 border border-amber-500/25 rounded-2xl p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2 text-xs font-bold text-amber-300 flex-shrink-0">
            <AlertTriangle className="w-4 h-4 text-amber-400" />
            <span>Restock Priority ({restockPriorityItems.length}):</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            {restockPriorityItems.map((item) => {
              const qty = item.stockCount ?? 0;
              return (
                <span
                  key={item.id}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                    qty <= 0
                      ? 'bg-red-500/15 border-red-500/35 text-red-300'
                      : 'bg-neutral-900 border-amber-500/30 text-amber-200'
                  }`}
                >
                  {item.name} <strong className="font-mono">({qty <= 0 ? 'OUT' : `${qty} left`})</strong>
                </span>
              );
            })}
          </div>
        </div>
      )}

      {/* Return & Exchange Summary Card */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-4 sm:p-5 shadow-lg space-y-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-orange-500/15 border border-orange-500/30 text-orange-400">
              <RotateCcw className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs sm:text-sm font-black text-white uppercase tracking-wider">
                Returns &amp; Exchanges Summary
              </h3>
              <p className="text-[11px] text-neutral-400">
                {filteredReturnRecords.length} processed event
                {filteredReturnRecords.length === 1 ? '' : 's'} in selected timeframe
              </p>
            </div>
          </div>
          {defectiveWriteOffCost > 0 && (
            <span className="px-2.5 py-1 rounded-full bg-red-500/15 border border-red-500/35 text-red-300 text-[10px] font-bold font-mono">
              Defective Loss Impact: -৳{defectiveWriteOffCost.toLocaleString()}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800">
            <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">
              Total Refunded
            </span>
            <div className="text-xl font-black text-orange-400 font-mono mt-0.5">
              ৳{totalRefundedAmount.toLocaleString()}
            </div>
            <span className="text-[10px] text-neutral-500 font-mono">
              {refundTxCount} refund{refundTxCount === 1 ? '' : 's'} issued
            </span>
          </div>

          <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
                Exchanges
              </span>
              <ArrowLeftRight className="w-3.5 h-3.5 text-cyan-400" />
            </div>
            <div className="text-xl font-black text-cyan-400 font-mono mt-0.5">
              {exchangeTxCount}
            </div>
            <span className="text-[10px] text-neutral-500 font-mono">
              {exchangeExtraCollected > 0
                ? `+৳${exchangeExtraCollected.toLocaleString()} upgrade paid`
                : 'No extra balance'}
            </span>
          </div>

          <div className="p-3 rounded-xl bg-neutral-950 border border-red-500/20">
            <span className="text-[10px] font-bold text-red-400/90 uppercase tracking-wider block">
              Defective Write-Off
            </span>
            <div className="text-xl font-black text-red-400 font-mono mt-0.5">
              ৳{defectiveWriteOffCost.toLocaleString()}
            </div>
            <span className="text-[10px] text-neutral-500 font-mono">
              {defectiveUnitsCount} damaged unit{defectiveUnitsCount === 1 ? '' : 's'} (COGS)
            </span>
          </div>

          <div className="p-3 rounded-xl bg-neutral-950 border border-emerald-500/20">
            <span className="text-[10px] font-bold text-emerald-400/90 uppercase tracking-wider block">
              Restocked Units
            </span>
            <div className="text-xl font-black text-emerald-400 font-mono mt-0.5">
              {restockedUnitsCount} pcs
            </div>
            <span className="text-[10px] text-neutral-500 font-mono">
              Auto-added to sellable stock
            </span>
          </div>
        </div>
      </div>

      {/* Top 4 Primary Financial KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Revenue */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 relative overflow-hidden shadow-lg">
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Gross Sales / Revenue</span>
            <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-white font-mono">
            ৳{totalRevenue.toLocaleString()}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-neutral-400 mt-2">
            <span className="text-amber-400 font-semibold">{sales.length} completed transactions</span>
          </div>
        </div>

        {/* Total COGS */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 relative overflow-hidden shadow-lg">
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Cost of Goods (COGS)</span>
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-cyan-400 font-mono">
            ৳{totalCost.toLocaleString()}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-neutral-400 mt-2">
            <span>Wholesale Inventory Acquisition</span>
          </div>
        </div>

        {/* Net Gross Profit */}
        <div
          className={`bg-gradient-to-br from-neutral-900 via-neutral-900 rounded-2xl p-5 relative overflow-hidden shadow-xl ${
            totalNetProfit < 0
              ? 'to-red-950/40 border border-red-500/30 shadow-red-500/5'
              : 'to-emerald-950/40 border border-emerald-500/30 shadow-emerald-500/5'
          }`}
        >
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span
              className={`text-xs font-bold uppercase tracking-wider ${
                totalNetProfit < 0 ? 'text-red-400' : 'text-emerald-400'
              }`}
            >
              Net Realized Profit
            </span>
            <div
              className={`p-2 rounded-xl ${
                totalNetProfit < 0
                  ? 'bg-red-500/20 text-red-400'
                  : 'bg-emerald-500/20 text-emerald-400'
              }`}
            >
              {totalNetProfit < 0 ? (
                <TrendingDown className="w-5 h-5" />
              ) : (
                <TrendingUp className="w-5 h-5" />
              )}
            </div>
          </div>
          <div
            className={`text-3xl font-black font-mono ${
              totalNetProfit < 0 ? 'text-red-400' : 'text-emerald-400'
            }`}
          >
            {totalNetProfit >= 0
              ? `+৳${totalNetProfit.toLocaleString()}`
              : `-৳${Math.abs(totalNetProfit).toLocaleString()}`}
          </div>
          <div className="flex items-center gap-2 text-xs font-semibold mt-2 font-mono">
            <span
              className={`px-2 py-0.5 rounded ${
                totalNetProfit < 0
                  ? 'bg-red-500/20 text-red-300'
                  : 'bg-emerald-500/20 text-emerald-300'
              }`}
            >
              {overallMargin}% Gross Margin
            </span>
          </div>
        </div>

        {/* Avg Order Value */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 relative overflow-hidden shadow-lg">
          <div className="flex items-center justify-between text-neutral-400 mb-2">
            <span className="text-xs font-bold uppercase tracking-wider">Avg Order Value (AOV)</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400">
              <Sparkles className="w-5 h-5" />
            </div>
          </div>
          <div className="text-3xl font-black text-purple-400 font-mono">
            ৳{averageOrderValue.toLocaleString()}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-neutral-400 mt-2">
            <span>Per Walk-in / Online Cart</span>
          </div>
        </div>
      </div>

      {/* Warehouse Inventory Valuation & Health */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-xl">
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-neutral-800">
          <div className="flex items-center gap-2.5">
            <Package className="w-5 h-5 text-amber-400" />
            <div>
              <h3 className="text-sm font-black text-white">
                Live Warehouse Valuation (Central Hub)
              </h3>
              <p className="text-xs text-neutral-400">Current stock asset value and projected profit potential</p>
            </div>
          </div>
          <span className="px-3 py-1 bg-amber-500/10 text-amber-400 rounded-lg text-xs font-mono font-bold border border-amber-500/20">
            {totalStockUnits} Active Units
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-neutral-950 border border-neutral-800/80 rounded-xl p-4">
            <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
              Total Wholesale Asset Value
            </span>
            <div className="text-2xl font-black text-cyan-400 font-mono mt-1">
              ৳{totalStockCostValuation.toLocaleString()}
            </div>
            <p className="text-[11px] text-neutral-500 mt-1">Acquisition capital tied in current inventory</p>
          </div>

          <div className="bg-neutral-950 border border-neutral-800/80 rounded-xl p-4">
            <span className="text-[11px] font-bold text-neutral-400 uppercase tracking-wider">
              Total Expected Retail Yield
            </span>
            <div className="text-2xl font-black text-amber-400 font-mono mt-1">
              ৳{totalStockRetailValuation.toLocaleString()}
            </div>
            <p className="text-[11px] text-neutral-500 mt-1">Full retail payout at standard MSRP</p>
          </div>

          <div className="bg-neutral-950 border border-neutral-800/80 rounded-xl p-4">
            <span
              className={`text-[11px] font-bold uppercase tracking-wider ${
                unrealizedProfit < 0 ? 'text-red-400' : 'text-emerald-400'
              }`}
            >
              Unrealized Inventory Profit
            </span>
            <div
              className={`text-2xl font-black font-mono mt-1 ${
                unrealizedProfit < 0 ? 'text-red-400' : 'text-emerald-400'
              }`}
            >
              {unrealizedProfit >= 0
                ? `+৳${unrealizedProfit.toLocaleString()}`
                : `-৳${Math.abs(unrealizedProfit).toLocaleString()}`}
            </div>
            <p
              className={`text-[11px] mt-1 ${
                unrealizedProfit < 0 ? 'text-red-400/80' : 'text-emerald-500/80'
              }`}
            >
              Expected margin once remaining stock clears
            </p>
          </div>
        </div>
      </div>

      {/* Grid: Category Breakdown & Payment Channels */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Category Performance Breakdown (7 cols) */}
        <div className="lg:col-span-7 bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800 mb-4">
              <div className="flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-black text-white">Sales & Profit by Category</h3>
              </div>
              <span className="text-xs text-neutral-400 font-mono">Live Sync</span>
            </div>

            <div className="space-y-3 text-xs">
              {Object.keys(categoryStats).length === 0 ? (
                <div className="py-8 text-center text-neutral-500">
                  No categorical sales recorded yet.
                </div>
              ) : (
                Object.entries(categoryStats).map(([cat, stat]) => {
                  const catMargin = stat.revenue > 0 ? ((stat.profit / stat.revenue) * 100).toFixed(1) : '0';
                  const percentOfTotal = totalRevenue > 0
                    ? Math.min(100, Math.max(0, Math.round((stat.revenue / totalRevenue) * 100)))
                    : 0;

                  return (
                    <div key={cat} className="bg-neutral-950 border border-neutral-800 rounded-xl p-3">
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-white uppercase tracking-wider">
                            {cat}
                          </span>
                          <span className="text-[10px] text-neutral-500 font-mono">
                            ({stat.units} pcs sold)
                          </span>
                        </div>
                        <div className="flex items-center gap-3 font-mono font-bold">
                          <span className="text-white">৳{stat.revenue}</span>
                          <span
                            className={`text-xs ${
                              stat.profit < 0 ? 'text-red-400' : 'text-emerald-400'
                            }`}
                          >
                            {stat.profit >= 0 ? `+৳${stat.profit}` : `-৳${Math.abs(stat.profit)}`} ({catMargin}%)
                          </span>
                        </div>
                      </div>

                      {/* Visual progress bar */}
                      <div className="w-full h-2 bg-neutral-900 rounded-full overflow-hidden flex">
                        <div
                          style={{ width: `${percentOfTotal}%` }}
                          className="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full"
                        />
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Payment Channels & Top Performers (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-4">
          {/* Payment Methods */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800 mb-3">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-black text-white">Payment Method Distribution</h3>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs">
              {Object.entries(paymentMethodCounts).map(([method, data]) => (
                <div key={method} className="bg-neutral-950 border border-neutral-800/80 rounded-xl p-3">
                  <span className="text-[10px] uppercase font-bold text-neutral-400 block mb-0.5">
                    {method}
                  </span>
                  <div className="text-base font-extrabold text-amber-400 font-mono">
                    ৳{data.total}
                  </div>
                  <span className="text-[10px] text-neutral-500 font-mono">
                    {data.count} bills completed
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Top Profit Generating Items */}
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl p-5 shadow-xl flex-1">
            <div className="flex items-center justify-between pb-3 border-b border-neutral-800 mb-3">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-amber-400" />
                <h3 className="text-sm font-black text-white">Top Profit Makers</h3>
              </div>
            </div>

            <div className="space-y-2 text-xs">
              {topProducts.length === 0 ? (
                <div className="py-8 text-center text-neutral-500">
                  No product sales recorded yet.
                </div>
              ) : (
                topProducts.map((p, idx) => (
                  <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-neutral-950 border border-neutral-800">
                    <div className="min-w-0 pr-2">
                      <div className="font-bold text-white truncate text-[11px]">{p.name}</div>
                      <span className="text-[10px] text-neutral-500 font-mono">{p.units} units sold</span>
                    </div>
                    <div className="text-right font-mono flex-shrink-0">
                      <div
                        className={`font-bold text-xs ${
                          p.profit < 0 ? 'text-red-400' : 'text-emerald-400'
                        }`}
                      >
                        {p.profit >= 0 ? `+৳${p.profit}` : `-৳${Math.abs(p.profit)}`}
                      </div>
                      <div className="text-[10px] text-neutral-400">৳{p.revenue} rev</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
