import React, { useState } from 'react';
import {
  Calculator,
  Plus,
  TrendingUp,
  ArrowDownLeft,
  ArrowUpRight,
  DollarSign,
  ShoppingBag,
  Tag,
  MessageSquare,
  Download,
  Store,
  Layout,
  ShieldCheck,
  LogOut,
  Users,
  Cloud,
  UploadCloud,
  Sparkles,
  Package
} from 'lucide-react';
import { DhakaiyaLogo } from '../DhakaiyaLogo';
import {
  Product,
  POSSale,
  POSReturnRecord,
  StockMovement,
  Order,
  Coupon,
  CustomerReview,
  CustomerRecord,
  CustomerAccount
} from '../../types';
import { POSCounter } from './POSCounter';
import { InventoryManager } from './InventoryManager';
import { StockInOutModal } from './StockInOutModal';
import { POSAnalytics } from './POSAnalytics';
import { ProfitLedger } from './ProfitLedger';
import { OrderManager } from '../admin/OrderManager';
import { DeliveryMerchantPanel } from '../admin/DeliveryMerchantPanel';
import { CustomerDirectory } from '../admin/CustomerDirectory';
import { CouponManager } from '../admin/CouponManager';
import { ReviewModerator } from '../admin/ReviewModerator';
import { LayoutEditor } from '../admin/LayoutEditor';
import { OwnerSecuritySettings, ClearDataScope } from '../admin/OwnerSecuritySettings';
import { AdminAIAssistant } from '../admin/AdminAIAssistant';
import { SiteLayoutConfig } from '../../config/layoutConfig';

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
  onUpdateLayoutConfig: (config: SiteLayoutConfig) => void;
  onResetLayoutConfig: () => void;
  onCompleteSale: (sale: POSSale) => void;
  onProcessPOSReturn?: (updatedSale: POSSale, returnRecord: POSReturnRecord) => void;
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
  onSaveCustomer: (customer: CustomerRecord) => void;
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
  onLogout: () => void;
  onClose?: () => void;
  isCloudConnected?: boolean;
  isCloudSyncing?: boolean;
  onConnectCloud?: () => void;
  onSyncLocalToCloud?: () => void;
}

export type POSTab =
  | 'inventory'
  | 'layout'
  | 'orders'
  | 'customers'
  | 'counter'
  | 'coupons'
  | 'profit-ledger'
  | 'analytics'
  | 'reviews'
  | 'ai-studio'
  | 'security';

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
  onProcessPOSReturn,
  onUpdateProduct,
  onAddNewProduct,
  onDeleteProduct,
  onAddMovement,
  onUpdateOrderStatus,
  onSaveCustomer,
  onDeleteCustomer,
  onCreateAssistedOrder,
  onAddCoupon,
  onToggleCoupon,
  onDeleteCoupon,
  onToggleReviewVerified,
  onDeleteReview,
  onClearData,
  onRestoreSampleData,
  onImportBackup,
  onLogout,
  onClose,
  isCloudConnected = false,
  isCloudSyncing = false,
  onConnectCloud,
  onSyncLocalToCloud
}) => {
  const [activeTab, setActiveTab] = useState<POSTab>('inventory');
  const [stockModalOpen, setStockModalOpen] = useState(false);
  const [selectedStockProduct, setSelectedStockProduct] = useState<Product | null>(null);
  const [stockModalType, setStockModalType] = useState<'stock-in' | 'stock-out'>('stock-in');
  const [addProductTrigger, setAddProductTrigger] = useState(0);

  const cashierName = 'Store Owner';

  const handleOpenAddProduct = () => {
    setActiveTab('inventory');
    setAddProductTrigger((prev) => prev + 1);
  };

  const handleOpenStockModal = (product: Product, type: 'stock-in' | 'stock-out') => {
    setSelectedStockProduct(product);
    setStockModalType(type);
    setStockModalOpen(true);
  };

  const pendingOrdersCount = orders.filter(
    (o) => o.status === 'Pending' || o.status === 'Processing'
  ).length;

  const navTabs: {
    id: POSTab;
    label: string;
    icon: React.FC<{ className?: string }>;
    badge?: string;
    badgeColor?: string;
  }[] = [
    {
      id: 'inventory',
      label: 'Products & Photos',
      icon: Package,
      badge: `${products.length}`,
      badgeColor: 'bg-amber-500 text-black'
    },
    {
      id: 'layout',
      label: 'Store & Layout Editor',
      icon: Layout,
      badge: 'All Details'
    },
    {
      id: 'orders',
      label: 'Online Orders',
      icon: ShoppingBag,
      badge: pendingOrdersCount > 0 ? `${pendingOrdersCount} New` : `${orders.length}`,
      badgeColor: pendingOrdersCount > 0 ? 'bg-red-500 text-white' : undefined
    },
    {
      id: 'customers',
      label: 'Customers & Assist',
      icon: Users,
      badge: `${Math.max(customers.length, customerAccounts.length)}`
    },
    { id: 'counter', label: 'POS Billing', icon: Calculator },
    {
      id: 'coupons',
      label: 'Coupons',
      icon: Tag,
      badge: `${coupons.filter((c) => c.active).length}`
    },
    { id: 'profit-ledger', label: 'Profit Ledger', icon: DollarSign, badge: `${sales.length}` },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
    { id: 'reviews', label: 'Reviews', icon: MessageSquare, badge: `${reviews.length}` },
    {
      id: 'ai-studio',
      label: 'AI Studio',
      icon: Sparkles,
      badge: 'AI'
    },
    { id: 'security', label: 'Owner Login & Clean Start', icon: ShieldCheck }
  ];

  const handleExportCompleteBackup = () => {
    try {
      const backupData = {
        exportDate: new Date().toISOString(),
        shop: layoutConfig?.store?.name || 'Dhakaiya Smoke',
        layoutConfig,
        products,
        sales,
        stockMovements: movements,
        orders,
        customers,
        customerAccounts,
        coupons,
        reviews
      };

      const blob = new Blob([JSON.stringify(backupData, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', url);
      downloadAnchor.setAttribute(
        'download',
        `dhakaiya_smoke_backup_${new Date().toISOString().split('T')[0]}.json`
      );
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();
      URL.revokeObjectURL(url);
    } catch {
      // Ignore blob export errors in restricted environments
    }
  };

  const studioTotalUnits = products.reduce(
    (sum, p) => sum + Math.max(0, Number(p.stockCount) || 0),
    0
  );
  const studioOutOfStockCount = products.filter(
    (p) => !p.inStock || (p.stockCount ?? 0) <= 0
  ).length;
  const studioLowStockCount = products.filter((p) => {
    const qty = p.stockCount ?? 0;
    return p.inStock && qty > 0 && qty <= (p.minStockAlert || 8);
  }).length;

  return (
    <div id="admin-pos-workspace" className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col">
      <div className="bg-neutral-950/90 backdrop-blur-xl border-b border-neutral-800/90 px-4 sm:px-6 py-3 sticky top-0 z-30 shadow-xl shadow-black/40">
        <div className="max-w-7xl mx-auto space-y-2.5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <DhakaiyaLogo
                variant="horizontal"
                size="sm"
                showTagline={false}
                logoUrl={layoutConfig?.store?.logoUrl}
                storeName={layoutConfig?.store?.name || 'Dhakaiya Smoke'}
              />
              <div className="border-l border-neutral-800 pl-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-sm font-black tracking-wider bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400 bg-clip-text text-transparent font-mono">
                    PRIVATE OWNER STUDIO
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 inline-flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {isCloudConnected ? 'Cloud Live' : 'Owner Only'}
                  </span>
                </div>
                <p className="text-[11px] text-neutral-400">
                  Products, Photos, Branding, Orders, Coupons &amp; POS Command Center
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              {/* Primary Catalog & Stock Actions */}
              <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-neutral-900/90 border border-neutral-800">
                <button
                  type="button"
                  onClick={handleOpenAddProduct}
                  id="pos-quick-add-product-btn"
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-black text-xs font-black flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-all cursor-pointer"
                >
                  <Plus className="w-4 h-4 stroke-[2.5]" />
                  Add Product
                </button>

                <button
                  type="button"
                  disabled={products.length === 0}
                  onClick={() => {
                    setSelectedStockProduct(products[0] || null);
                    setStockModalType('stock-in');
                    setStockModalOpen(true);
                  }}
                  id="pos-quick-stock-in-btn"
                  className="px-2.5 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-400" />
                  Stock-In
                </button>

                <button
                  type="button"
                  disabled={products.length === 0}
                  onClick={() => {
                    setSelectedStockProduct(products[0] || null);
                    setStockModalType('stock-out');
                    setStockModalOpen(true);
                  }}
                  id="pos-quick-stock-out-btn"
                  className="px-2.5 py-1.5 rounded-xl bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-300 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <ArrowUpRight className="w-3.5 h-3.5 text-red-400" />
                  Stock-Out
                </button>
              </div>

              {/* Publish, Backup & Session Actions */}
              <div className="flex items-center gap-1.5 flex-wrap">
                {isCloudConnected && onSyncLocalToCloud ? (
                  <button
                    type="button"
                    disabled={isCloudSyncing}
                    onClick={onSyncLocalToCloud}
                    className="px-3 py-1.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                    title="Publish all current products, settings, and records live for all visitors"
                  >
                    <UploadCloud className="w-3.5 h-3.5 text-cyan-400" />
                    <span>{isCloudSyncing ? 'Publishing...' : 'Publish Live'}</span>
                  </button>
                ) : (
                  onConnectCloud && (
                    <button
                      type="button"
                      onClick={onConnectCloud}
                      className="px-3 py-1.5 rounded-xl bg-white hover:bg-neutral-100 text-neutral-900 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                      title="Sign in with your Owner Google account to publish edits live to all visitors"
                    >
                      <Cloud className="w-3.5 h-3.5 text-emerald-600" />
                      <span>Sign in to Publish</span>
                    </button>
                  )
                )}

                <button
                  type="button"
                  onClick={handleExportCompleteBackup}
                  id="export-store-backup-btn"
                  className="px-2.5 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Download full store JSON backup"
                >
                  <Download className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden sm:inline">Backup</span>
                </button>

                {onClose && (
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3 py-1.5 rounded-xl bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-neutral-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                    title="Preview Customer Storefront"
                  >
                    <Store className="w-3.5 h-3.5 text-amber-400" />
                    <span>View Shop</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={onLogout}
                  className="px-2.5 py-1.5 rounded-xl bg-red-600/15 hover:bg-red-600/25 border border-red-500/35 text-red-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Lock & Sign Out of Owner Studio"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Sign Out</span>
                </button>
              </div>
            </div>
          </div>

          {/* Live Catalog Health Strip + Modern Navigation Pills */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-neutral-800/70">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
              {navTabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                  <button
                    key={tab.id}
                    type="button"
                    id={`pos-tab-${tab.id}`}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all duration-150 cursor-pointer ${
                      isActive
                        ? 'bg-gradient-to-r from-amber-400 to-amber-500 text-black shadow-lg shadow-amber-500/20'
                        : 'bg-neutral-900/80 text-neutral-300 border border-neutral-800/90 hover:border-neutral-700 hover:bg-neutral-800/80 hover:text-white'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                    {tab.badge && (
                      <span
                        className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                          tab.badgeColor ||
                          (isActive ? 'bg-black/25 text-black' : 'bg-neutral-800 text-amber-400')
                        }`}
                      >
                        {tab.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            <div className="hidden xl:flex items-center gap-2 text-[11px] font-mono flex-shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('inventory')}
                className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:border-neutral-700 cursor-pointer"
                title="View full inventory"
              >
                <span className="text-neutral-500">Items:</span>{' '}
                <strong className="text-white">{products.length}</strong>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('inventory')}
                className="px-2.5 py-1 rounded-lg bg-neutral-900 border border-neutral-800 text-neutral-300 hover:border-neutral-700 cursor-pointer"
                title="Total stock units across all items"
              >
                <span className="text-neutral-500">Units:</span>{' '}
                <strong className="text-emerald-400">{studioTotalUnits}</strong>
              </button>
              {studioLowStockCount > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab('inventory')}
                  className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-300 hover:bg-amber-500/20 cursor-pointer"
                >
                  Low: <strong>{studioLowStockCount}</strong>
                </button>
              )}
              {studioOutOfStockCount > 0 && (
                <button
                  type="button"
                  onClick={() => setActiveTab('inventory')}
                  className="px-2.5 py-1 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300 hover:bg-red-500/20 cursor-pointer"
                >
                  Out: <strong>{studioOutOfStockCount}</strong>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6">
        {activeTab === 'inventory' && (
          <InventoryManager
            products={products}
            onUpdateProduct={onUpdateProduct}
            onAddNewProduct={onAddNewProduct}
            onDeleteProduct={onDeleteProduct}
            onOpenStockModal={handleOpenStockModal}
            triggerAddKey={addProductTrigger}
          />
        )}

        {activeTab === 'layout' && (
          <LayoutEditor
            config={layoutConfig}
            onUpdateConfig={onUpdateLayoutConfig}
            onResetDefault={onResetLayoutConfig}
          />
        )}

        {activeTab === 'orders' && (
          <div className="space-y-6">
            <DeliveryMerchantPanel
              orders={orders}
              onAssignCourierTracking={(orderId, courier, trackingNumber, nextStatus) => {
                const currentOrder = orders.find((o) => o.orderId === orderId);
                onUpdateOrderStatus(
                  orderId,
                  nextStatus || currentOrder?.status || 'Out for Delivery',
                  courier,
                  trackingNumber
                );
              }}
            />
            <OrderManager orders={orders} onUpdateOrderStatus={onUpdateOrderStatus} />
          </div>
        )}

        {activeTab === 'customers' && (
          <CustomerDirectory
            customers={customers}
            orders={orders}
            sales={sales}
            products={products}
            deliveryConfig={layoutConfig?.delivery}
            storeName={layoutConfig?.store?.name || 'Dhakaiya Smoke'}
            onSaveCustomer={onSaveCustomer}
            onDeleteCustomer={onDeleteCustomer}
            onCreateAssistedOrder={onCreateAssistedOrder}
          />
        )}

        {activeTab === 'counter' && (
          <POSCounter
            products={products}
            customers={customers}
            orders={orders}
            sales={sales}
            onCompleteSale={onCompleteSale}
            onSaveCustomer={onSaveCustomer}
            activeCashier={cashierName}
            logoUrl={layoutConfig?.store?.logoUrl}
            storeName={layoutConfig?.store?.name || 'Dhakaiya Smoke'}
          />
        )}

        {activeTab === 'coupons' && (
          <CouponManager
            coupons={coupons}
            onAddCoupon={onAddCoupon}
            onToggleCoupon={onToggleCoupon}
            onDeleteCoupon={onDeleteCoupon}
          />
        )}

        {activeTab === 'profit-ledger' && (
          <ProfitLedger
            sales={sales}
            products={products}
            onProcessReturn={onProcessPOSReturn}
            activeCashier={cashierName}
            logoUrl={layoutConfig?.store?.logoUrl}
            storeName={layoutConfig?.store?.name || 'Dhakaiya Smoke'}
          />
        )}

        {activeTab === 'analytics' && <POSAnalytics sales={sales} products={products} />}

        {activeTab === 'reviews' && (
          <ReviewModerator
            reviews={reviews}
            onToggleVerified={onToggleReviewVerified}
            onDeleteReview={onDeleteReview}
          />
        )}

        {activeTab === 'ai-studio' && (
          <AdminAIAssistant
            products={products}
            storeName={layoutConfig?.store?.name || 'Dhakaiya Smoke'}
          />
        )}

        {activeTab === 'security' && (
          <OwnerSecuritySettings
            recordCounts={{
              products: products.length,
              orders: orders.length,
              customers: customers.length + customerAccounts.length,
              sales: sales.length,
              movements: movements.length,
              coupons: coupons.length,
              reviews: reviews.length
            }}
            onClearData={onClearData}
            onRestoreSampleData={onRestoreSampleData}
            onExportBackup={handleExportCompleteBackup}
            onImportBackup={onImportBackup}
            onLogout={onLogout}
          />
        )}
      </main>

      {stockModalOpen && (
        <StockInOutModal
          product={selectedStockProduct}
          initialType={stockModalType}
          isOpen={stockModalOpen}
          onClose={() => setStockModalOpen(false)}
          onSubmitMovement={onAddMovement}
          products={products}
          allMovements={movements}
        />
      )}
    </div>
  );
};

export default AdminPOS;
