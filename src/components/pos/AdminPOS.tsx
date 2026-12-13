import React, { useState } from 'react';
import {
  Calculator,
  Package,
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
  Plus
} from 'lucide-react';
import { DhakaiyaLogo } from '../DhakaiyaLogo';
import {
  Product,
  POSSale,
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
import { AdminProductEditor } from '../admin/AdminProductEditor';
import { SiteLayoutConfig } from '../../config/layoutConfig';

interface AdminPOSProps {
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
  products,
  sales,
  movements,
  orders,
  customers,
  customerAccounts,
  coupons,
  reviews,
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

  // Dedicated Add / Edit Product modal state
  const [productEditorOpen, setProductEditorOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const cashierName = 'Store Owner';

  const handleOpenAddProduct = () => {
    setActiveTab('inventory');
    setEditingProduct(null);
    setProductEditorOpen(true);
  };

  const handleSaveProductFromEditor = (savedProduct: Product, isNew: boolean) => {
    if (isNew) {
      onAddNewProduct(savedProduct);
    } else {
      onUpdateProduct(savedProduct);
    }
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
        shop: layoutConfig.store.name,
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

  return (
    <div id="admin-pos-workspace" className="min-h-screen bg-neutral-950 text-neutral-100 flex flex-col">
      {/* Top Owner Header Bar */}
      <div className="bg-neutral-900 border-b border-neutral-800 px-4 sm:px-6 py-3 sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-3">
          {/* Brand & Badge */}
          <div className="flex items-center gap-3">
            <DhakaiyaLogo
              variant="horizontal"
              size="sm"
              showTagline={false}
              logoUrl={layoutConfig.store.logoUrl}
              storeName={layoutConfig.store.name}
            />
            <div className="border-l border-neutral-700 pl-3">
              <div className="flex items-center gap-2">
                <span className="text-sm font-black tracking-wider text-amber-400 font-mono">
                  PRIVATE OWNER STUDIO
                </span>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  Owner Only
                </span>
              </div>
              <p className="text-[10px] text-neutral-400">
                Edit Products, Upload Photos, Store Branding, Orders, Coupons & POS
              </p>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={handleOpenAddProduct}
              id="pos-quick-add-product-btn"
              className="px-3 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-black flex items-center gap-1.5 shadow-md shadow-amber-500/20 transition-colors cursor-pointer"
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
              className="px-3 py-1.5 rounded-xl bg-emerald-950/80 hover:bg-emerald-900 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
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
              className="px-3 py-1.5 rounded-xl bg-red-950/80 hover:bg-red-900 border border-red-500/40 text-red-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ArrowUpRight className="w-4 h-4 text-red-400" />
              Stock-Out
            </button>

            {isCloudConnected && onSyncLocalToCloud ? (
              <button
                type="button"
                disabled={isCloudSyncing}
                onClick={onSyncLocalToCloud}
                className="px-3 py-1.5 rounded-xl bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-500/40 text-cyan-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                title="Publish all current products, settings, and records live for all visitors"
              >
                <UploadCloud className="w-3.5 h-3.5 text-cyan-400" />
                <span>{isCloudSyncing ? 'Publishing...' : 'Publish All Live'}</span>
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
              className="px-3 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-neutral-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Download full store JSON backup"
            >
              <Download className="w-3.5 h-3.5 text-amber-400" />
              Backup
            </button>

            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-1.5 rounded-xl bg-neutral-800 hover:bg-neutral-700 border border-neutral-700 text-neutral-200 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                title="Preview Customer Storefront"
              >
                <Store className="w-4 h-4 text-amber-400" />
                <span>View Shop</span>
              </button>
            )}

            <button
              type="button"
              onClick={onLogout}
              className="px-3 py-1.5 rounded-xl bg-red-600/20 hover:bg-red-600/30 border border-red-500/40 text-red-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
              title="Lock & Sign Out of Owner Studio"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sub Navigation Tabs */}
      <div className="bg-neutral-900/60 border-b border-neutral-800/80 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto py-2.5 scrollbar-none">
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
                    ? 'bg-amber-500 text-black shadow-lg shadow-amber-500/20 scale-[1.02]'
                    : 'bg-neutral-900 text-neutral-300 border border-neutral-800 hover:border-neutral-700 hover:text-white'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span
                    className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                      tab.badgeColor ||
                      (isActive ? 'bg-black/30 text-black' : 'bg-neutral-800 text-amber-400')
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Workspace Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6">
        {activeTab === 'inventory' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-neutral-900/80 border border-neutral-800 px-4 py-3">
              <div>
                <h2 className="text-sm font-black text-white">
                  Catalog & Product Photos ({products.length})
                </h2>
                <p className="text-[11px] text-neutral-400">
                  Add single products or bulk series with photos, pricing, stock & specs.
                </p>
              </div>
              <button
                type="button"
                onClick={handleOpenAddProduct}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black text-xs font-black flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4 stroke-[2.5]" />
                <span>Add New Product</span>
              </button>
            </div>

            <InventoryManager
              products={products}
              onUpdateProduct={onUpdateProduct}
              onAddNewProduct={onAddNewProduct}
              onDeleteProduct={onDeleteProduct}
              onOpenStockModal={handleOpenStockModal}
            />
          </div>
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
            deliveryConfig={layoutConfig.delivery}
            storeName={layoutConfig.store.name}
            onSaveCustomer={onSaveCustomer}
            onDeleteCustomer={onDeleteCustomer}
            onCreateAssistedOrder={onCreateAssistedOrder}
          />
        )}

        {activeTab === 'counter' && (
          <POSCounter
            products={products}
            onCompleteSale={onCompleteSale}
            activeCashier={cashierName}
            logoUrl={layoutConfig.store.logoUrl}
            storeName={layoutConfig.store.name}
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

        {activeTab === 'profit-ledger' && <ProfitLedger sales={sales} />}

        {activeTab === 'analytics' && <POSAnalytics sales={sales} products={products} />}

        {activeTab === 'reviews' && (
          <ReviewModerator
            reviews={reviews}
            onToggleVerified={onToggleReviewVerified}
            onDeleteReview={onDeleteReview}
          />
        )}

        {activeTab === 'ai-studio' && (
          <AdminAIAssistant products={products} storeName={layoutConfig.store.name} />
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

      {/* Add / Edit Product Editor Modal */}
      <AdminProductEditor
        isOpen={productEditorOpen}
        product={editingProduct}
        onClose={() => {
          setProductEditorOpen(false);
          setEditingProduct(null);
        }}
        onSave={handleSaveProductFromEditor}
      />

      {/* Stock In / Out Modal */}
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
