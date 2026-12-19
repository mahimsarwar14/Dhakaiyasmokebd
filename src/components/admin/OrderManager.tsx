import React, { useState, useMemo } from 'react';
import {
  ShoppingBag,
  Search,
  Truck,
  Phone,
  MapPin,
  Clock,
  Printer,
  Download,
  MessageCircle,
  DollarSign,
  Package,
  User,
  Copy,
  Check,
  ArrowRight,
  RotateCcw
} from 'lucide-react';
import { Order } from '../../types';
import { escapeHtml, openExternalUrl, handleImageFallback, safeCopyText } from '../../utils/storage';

interface OrderManagerProps {
  orders: Order[];
  onUpdateOrderStatus: (
    orderId: string,
    newStatus: Order['status'],
    courier?: Order['courier'],
    trackingNum?: string
  ) => void;
  onDeleteOrder?: (orderId: string) => void;
}

export const OrderManager: React.FC<OrderManagerProps> = ({
  orders = [],
  onUpdateOrderStatus
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [confirmReturnOrderId, setConfirmReturnOrderId] = useState<string | null>(null);

  const NEXT_ORDER_STATUS: Partial<
    Record<Order['status'], { next: Order['status']; label: string }>
  > = {
    Pending: { next: 'Confirmed', label: 'Confirm' },
    Confirmed: { next: 'Processing', label: 'Process' },
    Processing: { next: 'Out for Delivery', label: 'Dispatch' },
    'Out for Delivery': { next: 'Delivered', label: 'Deliver' }
  };

  const handleCopyQuick = (key: string, text: string) => {
    if (!text.trim()) return;
    void safeCopyText(text);
    setCopiedKey(key);
    window.setTimeout(() => {
      setCopiedKey((prev) => (prev === key ? null : prev));
    }, 1800);
  };

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = { all: orders.length };
    for (const o of orders) {
      counts[o.status] = (counts[o.status] || 0) + 1;
    }
    return counts;
  }, [orders]);

  const orderPaymentLabel = (method?: string) =>
    method === 'bank' ? 'BANK TRANSFER' : (method || '').toUpperCase();

  const filteredOrders = useMemo(() => {
    const safeTimestamp = (val?: string) => {
      const ts = val ? new Date(val).getTime() : 0;
      return Number.isFinite(ts) ? ts : 0;
    };

    return orders
      .filter((o) => {
        if (statusFilter !== 'all' && o.status !== statusFilter) {
          return false;
        }
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesId = (o.orderId || '').toLowerCase().includes(q);
          const matchesName = (o.customer?.fullName || '').toLowerCase().includes(q);
          const matchesPhone = (o.customer?.phone || '').includes(q);
          const matchesArea = (o.customer?.cityArea || '').toLowerCase().includes(q);
          const matchesItems = (o.items || []).some(
            (i) =>
              (i.product?.name || '').toLowerCase().includes(q) ||
              (i.selectedColor || '').toLowerCase().includes(q)
          );
          if (!matchesId && !matchesName && !matchesPhone && !matchesArea && !matchesItems) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => safeTimestamp(b.createdAt) - safeTimestamp(a.createdAt));
  }, [orders, statusFilter, searchQuery]);

  const stats = useMemo(() => {
    const totalCount = orders.length;
    const pendingCount = orders.filter(
      (o) => o.status === 'Pending' || o.status === 'Processing'
    ).length;
    const outForDeliveryCount = orders.filter((o) => o.status === 'Out for Delivery').length;
    const deliveredCount = orders.filter((o) => o.status === 'Delivered').length;
    const totalRevenue = orders
      .filter((o) => o.status !== 'Cancelled' && o.status !== 'Returned')
      .reduce((sum, o) => sum + (Number(o.total) || 0), 0);

    return {
      totalCount,
      pendingCount,
      outForDeliveryCount,
      deliveredCount,
      totalRevenue
    };
  }, [orders]);

  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'Pending':
        return 'bg-amber-500/10 text-amber-400 border-amber-500/30';
      case 'Confirmed':
        return 'bg-blue-500/10 text-blue-400 border-blue-500/30';
      case 'Processing':
        return 'bg-purple-500/10 text-purple-400 border-purple-500/30';
      case 'Out for Delivery':
        return 'bg-cyan-500/10 text-cyan-400 border-cyan-500/30 animate-pulse';
      case 'Delivered':
        return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30';
      case 'Cancelled':
        return 'bg-red-500/10 text-red-400 border-red-500/30';
      case 'Returned':
        return 'bg-orange-500/15 text-orange-300 border-orange-500/40';
      default:
        return 'bg-neutral-800 text-neutral-300 border-neutral-700';
    }
  };

  const handlePrintSlip = (order: Order) => {
    const itemsRows = (order.items || [])
      .map((i) => {
        const variantParts = [
          i.selectedColor ? `Color: ${escapeHtml(i.selectedColor)}` : '',
          i.selectedStrength ? `Strength: ${escapeHtml(i.selectedStrength)}` : '',
          i.selectedResistance ? `Resistance: ${escapeHtml(i.selectedResistance)}` : ''
        ].filter(Boolean);

        return `
        <tr>
          <td style="padding: 8px; border-bottom: 1px solid #ddd;">
            <strong>${escapeHtml(i.product?.name)}</strong><br/>
            <small style="color: #666;">${variantParts.join(' • ')}</small>
          </td>
          <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: center;">${Number(i.quantity) || 0}</td>
          <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">৳${Number(i.product?.price) || 0}</td>
          <td style="padding: 8px; border-bottom: 1px solid #ddd; text-align: right;">৳${(Number(i.product?.price) || 0) * (Number(i.quantity) || 0)}</td>
        </tr>
      `;
      })
      .join('');

    const html = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Packing Slip - ${escapeHtml(order.orderId)} - Dhakaiya Smoke</title>
          <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; margin: 20px; color: #111; }
            .header { border-bottom: 2px solid #f59e0b; padding-bottom: 12px; margin-bottom: 16px; display: flex; justify-content: space-between; align-items: center; }
            .logo { font-size: 24px; font-weight: 900; letter-spacing: 1px; color: #111; }
            .logo span { color: #f59e0b; }
            .badge { background: #fef3c7; color: #92400e; padding: 4px 8px; border-radius: 4px; font-weight: bold; font-size: 12px; }
            .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; margin-bottom: 20px; }
            .box { border: 1px solid #e5e7eb; padding: 12px; border-radius: 8px; background: #f9fafb; }
            .box h4 { margin: 0 0 8px 0; font-size: 13px; text-transform: uppercase; color: #6b7280; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 13px; }
            th { background: #f3f4f6; text-align: left; padding: 8px; border-bottom: 2px solid #e5e7eb; }
            .totals { margin-left: auto; width: 280px; font-size: 13px; }
            .totals div { display: flex; justify-content: space-between; padding: 4px 0; }
            .totals .grand { border-top: 2px solid #111; font-weight: bold; font-size: 16px; margin-top: 6px; padding-top: 6px; }
            .footer { margin-top: 30px; text-align: center; font-size: 11px; color: #6b7280; border-top: 1px solid #eee; padding-top: 12px; }
          </style>
        </head>
        <body>
          <div class="header">
            <div>
              <div class="logo">DHAKAIYA <span>SMOKE</span></div>
              <small>Central Warehouse • +880 1712-345678</small>
            </div>
            <div style="text-align: right;">
              <span class="badge">PACKING SLIP & INVOICE</span>
              <div style="font-size: 14px; font-weight: bold; margin-top: 4px;">#${escapeHtml(order.orderId)}</div>
              <small style="color: #666;">Date: ${escapeHtml(order.createdAt)}</small>
            </div>
          </div>

          <div class="info-grid">
            <div class="box">
              <h4>Customer Details</h4>
              <strong>${escapeHtml(order.customer?.fullName)}</strong><br/>
              Phone: ${escapeHtml(order.customer?.phone)}<br/>
              Address: ${escapeHtml(order.customer?.address)}<br/>
              Zone: ${escapeHtml(order.customer?.cityArea)} (${escapeHtml(order.customer?.deliveryZone)})<br/>
              ${order.customer?.notes ? `<em>Note: ${escapeHtml(order.customer.notes)}</em>` : ''}
            </div>

            <div class="box">
              <h4>Dispatch & Payment Details</h4>
              Payment: <strong>${escapeHtml(order.paymentMethod === 'bank' ? 'BANK TRANSFER' : (order.paymentMethod || '').toUpperCase())}</strong> (${order.paymentMethod === 'cod' ? 'Cash on Delivery' : order.paymentMethod === 'bank' ? 'Bank Transfer' : 'bKash Mobile Banking'})<br/>
              ${order.trxId ? `TrxID: <strong>${escapeHtml(order.trxId)}</strong><br/>` : ''}
              ${order.bankSenderName ? `Bank Sender: <strong>${escapeHtml(order.bankSenderName)}</strong><br/>` : ''}
              ${order.bankReference ? `Bank Ref: <strong>${escapeHtml(order.bankReference)}</strong><br/>` : ''}
              Courier: <strong>${escapeHtml(order.courier || 'Pathao Express')}</strong><br/>
              Tracking / Consignment: <strong>${escapeHtml(order.trackingNumber || 'Pending Dispatch')}</strong><br/>
              Status: <strong>${escapeHtml(order.status)}</strong>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Item Description</th>
                <th style="text-align: center;">Qty</th>
                <th style="text-align: right;">Unit Price</th>
                <th style="text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsRows}
            </tbody>
          </table>

          <div class="totals">
            <div><span>Subtotal:</span> <span>৳${(Number(order.subtotal) || 0).toLocaleString()}</span></div>
            <div><span>Delivery Charge:</span> <span>৳${Number(order.deliveryFee) || 0}</span></div>
            ${(Number(order.discount) || 0) > 0 ? `<div><span>Discount (${escapeHtml(order.couponCode || 'Promo')}):</span> <span>-৳${Number(order.discount)}</span></div>` : ''}
            <div class="grand"><span>Total Amount:</span> <span>৳${(Number(order.total) || 0).toLocaleString()}</span></div>
          </div>

          <div class="footer">
            <p style="margin: 0 0 8px 0; font-size: 10px; color: #4b5563; line-height: 1.45;">
              <strong>Please note:</strong> For hygiene and safety reasons, all purchased products are non-refundable and non-exchangeable once delivered or unsealed. Please inspect your parcel in front of the delivery rider before accepting.
            </p>
            Thank you for shopping at Dhakaiya Smoke! • 100% Genuine Imports • Dhaka, Bangladesh
          </div>
        </body>
      </html>
    `;

    try {
      const iframe = document.createElement('iframe');
      iframe.style.position = 'fixed';
      iframe.style.width = '0';
      iframe.style.height = '0';
      iframe.style.border = '0';
      document.body.appendChild(iframe);
      const doc = iframe.contentWindow?.document;
      if (doc && iframe.contentWindow) {
        doc.open();
        doc.write(html);
        doc.close();
        iframe.contentWindow.focus();
        iframe.contentWindow.print();
      }
      window.setTimeout(() => {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      }, 1500);
    } catch {
      // Ignore print errors in restricted environments
    }
  };

  const handleSendWhatsAppNotification = (order: Order) => {
    const cleanPhone = (order.customer?.phone || '').replace(/[^0-9]/g, '');
    if (cleanPhone.length < 6) return;
    const itemsText = (order.items || [])
      .map((i) => {
        const variantNote = [i.selectedColor, i.selectedStrength, i.selectedResistance]
          .filter(Boolean)
          .join(', ');
        return `${i.quantity}x ${i.product?.name || ''}${variantNote ? ` (${variantNote})` : ''}`;
      })
      .join(', ');
    const msg = `Salam ${order.customer?.fullName || 'Customer'}, update on your Dhakaiya Smoke order *#${order.orderId}*:\n\n*Status:* ${order.status}\n*Items:* ${itemsText}\n*Total:* ৳${Number(order.total) || 0} (${orderPaymentLabel(order.paymentMethod)})\n*Courier:* ${order.courier || 'Pathao Express'}\n*Tracking:* ${order.trackingNumber || 'Processing'}\n\nThank you for choosing Dhakaiya Smoke!`;
    const internationalPhone = cleanPhone.startsWith('88') ? cleanPhone : `88${cleanPhone}`;
    openExternalUrl(`https://wa.me/${internationalPhone}?text=${encodeURIComponent(msg)}`);
  };

  const handleExportOrdersCSV = () => {
    const csvEscape = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const headers = [
      'Order ID',
      'Date',
      'Customer Name',
      'Phone',
      'Address',
      'Area',
      'Items Count',
      'Payment Method',
      'TrxID',
      'Subtotal',
      'Delivery',
      'Discount',
      'Total',
      'Status',
      'Courier',
      'Tracking'
    ];
    const rows = orders.map((o) => [
      csvEscape(o.orderId),
      csvEscape(o.createdAt),
      csvEscape(o.customer?.fullName),
      csvEscape(o.customer?.phone),
      csvEscape(o.customer?.address),
      csvEscape(o.customer?.cityArea),
      (o.items || []).reduce((s, i) => s + (Number(i.quantity) || 0), 0),
      csvEscape(orderPaymentLabel(o.paymentMethod)),
      csvEscape(o.trxId || o.bankReference || ''),
      Number(o.subtotal) || 0,
      Number(o.deliveryFee) || 0,
      Number(o.discount) || 0,
      Number(o.total) || 0,
      csvEscape(o.status),
      csvEscape(o.courier || ''),
      csvEscape(o.trackingNumber || '')
    ]);

    const csvString = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvString], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `dhakaiya_smoke_orders_${new Date().toISOString().split('T')[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800">
          <div className="flex items-center justify-between text-neutral-400 text-xs mb-1">
            <span>Total Orders</span>
            <ShoppingBag className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-white font-mono">
            {stats.totalCount}
          </p>
          <span className="text-[10px] text-neutral-500">All-time online checkouts</span>
        </div>

        <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800">
          <div className="flex items-center justify-between text-amber-400 text-xs mb-1">
            <span>Pending & Prepping</span>
            <Clock className="w-4 h-4" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-amber-400 font-mono">
            {stats.pendingCount}
          </p>
          <span className="text-[10px] text-neutral-500">Need warehouse packaging</span>
        </div>

        <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800">
          <div className="flex items-center justify-between text-cyan-400 text-xs mb-1">
            <span>Out for Delivery</span>
            <Truck className="w-4 h-4" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-cyan-400 font-mono">
            {stats.outForDeliveryCount}
          </p>
          <span className="text-[10px] text-neutral-500">With Pathao / Steadfast</span>
        </div>

        <div className="p-4 rounded-xl bg-neutral-900 border border-neutral-800">
          <div className="flex items-center justify-between text-emerald-400 text-xs mb-1">
            <span>Online Revenue</span>
            <DollarSign className="w-4 h-4" />
          </div>
          <p className="text-xl sm:text-2xl font-black text-emerald-400 font-mono">
            ৳{stats.totalRevenue.toLocaleString()}
          </p>
          <span className="text-[10px] text-neutral-500">{stats.deliveredCount} Delivered</span>
        </div>
      </div>

      {/* Control Bar: Search, Status Filters, Export */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 rounded-2xl bg-neutral-900 border border-neutral-800">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Order ID (DS-...), Customer Name, Phone, Area, Color..."
            className="w-full bg-neutral-950 border border-neutral-800 rounded-xl pl-9 pr-4 py-2 text-xs sm:text-sm text-white focus:outline-none focus:border-amber-500"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
          {[
            'all',
            'Pending',
            'Confirmed',
            'Processing',
            'Out for Delivery',
            'Delivered',
            'Returned',
            'Cancelled'
          ].map((st) => {
            const count = statusCounts[st] || 0;
            return (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer ${
                  statusFilter === st
                    ? 'bg-amber-500 text-black shadow-md shadow-amber-500/20'
                    : 'bg-neutral-950 text-neutral-400 border border-neutral-800 hover:text-white'
                }`}
              >
                <span>{st === 'all' ? 'All Orders' : st}</span>
                <span
                  className={`px-1.5 py-0.2 rounded-full text-[10px] font-mono ${
                    statusFilter === st ? 'bg-black/20 text-black' : 'bg-neutral-800 text-neutral-300'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleExportOrdersCSV}
          className="px-3 py-2 rounded-xl bg-neutral-950 hover:bg-neutral-800 text-neutral-300 border border-neutral-800 text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <Download className="w-4 h-4 text-amber-400" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Orders List */}
      <div className="space-y-4">
        {filteredOrders.length > 0 ? (
          filteredOrders.map((order) => (
            <div
              key={order.orderId}
              className="p-5 rounded-2xl bg-neutral-900/90 border border-neutral-800 hover:border-neutral-700 transition-all space-y-4"
            >
              {/* Order Top Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-neutral-800">
                <div className="flex items-center gap-3">
                  <span className="font-mono font-bold text-base text-amber-400">
                    #{order.orderId}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${getStatusBadge(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                  <span className="text-xs text-neutral-400 hidden sm:inline">
                    {order.createdAt}
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {NEXT_ORDER_STATUS[order.status] && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateOrderStatus(
                          order.orderId,
                          NEXT_ORDER_STATUS[order.status]!.next,
                          order.courier,
                          order.trackingNumber
                        )
                      }
                      className="px-2.5 py-1 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                      title={`Move order to ${NEXT_ORDER_STATUS[order.status]!.next}`}
                    >
                      <span>{NEXT_ORDER_STATUS[order.status]!.label}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  )}

                  {(order.status === 'Delivered' || order.status === 'Out for Delivery') &&
                    (confirmReturnOrderId === order.orderId ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            onUpdateOrderStatus(
                              order.orderId,
                              'Returned',
                              order.courier,
                              order.trackingNumber
                            );
                            setConfirmReturnOrderId(null);
                          }}
                          className="px-2 py-1 rounded-lg bg-orange-500 hover:bg-orange-400 text-black text-[11px] font-black cursor-pointer"
                        >
                          Confirm Return &amp; Restock
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmReturnOrderId(null)}
                          className="px-2 py-1 rounded-lg bg-neutral-800 text-neutral-300 text-[11px] font-bold cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmReturnOrderId(order.orderId)}
                        className="px-2.5 py-1 rounded-lg bg-orange-500/15 hover:bg-orange-500/25 border border-orange-500/35 text-orange-300 text-xs font-bold flex items-center gap-1 transition-colors cursor-pointer"
                        title="Mark order as Returned and restore item stock"
                      >
                        <RotateCcw className="w-3 h-3" />
                        Return &amp; Restock
                      </button>
                    ))}

                  <select
                    value={order.status}
                    onChange={(e) =>
                      onUpdateOrderStatus(
                        order.orderId,
                        e.target.value as Order['status'],
                        order.courier,
                        order.trackingNumber
                      )
                    }
                    className="bg-neutral-950 border border-neutral-700 rounded-lg px-2.5 py-1 text-xs font-bold text-white focus:outline-none focus:border-amber-500 cursor-pointer"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Processing">Processing</option>
                    <option value="Out for Delivery">Out for Delivery</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Returned">Returned</option>
                    <option value="Cancelled">Cancelled</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => handlePrintSlip(order)}
                    className="p-1.5 rounded-lg bg-neutral-800 hover:bg-neutral-700 text-neutral-300 hover:text-white transition-colors cursor-pointer"
                    title="Print Invoice / Packing Slip"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Details 3-Column Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                {/* Customer Info */}
                <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 space-y-1.5">
                  <div className="flex items-center justify-between gap-1.5 flex-wrap">
                    <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                      <User className="w-3 h-3" /> Customer
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyQuick(
                            `courier-${order.orderId}`,
                            `Order #${order.orderId}\nName: ${order.customer?.fullName || 'Customer'}\nPhone: ${order.customer?.phone || 'N/A'}\nAddress: ${order.customer?.address || 'Dhaka'} (${order.customer?.cityArea || 'Dhaka'})\nTotal: BDT ${Number(order.total) || 0} (${orderPaymentLabel(order.paymentMethod)})`
                          )
                        }
                        className="px-1.5 py-0.5 rounded bg-neutral-900 hover:bg-neutral-800 border border-neutral-800 text-[10px] text-neutral-300 hover:text-white flex items-center gap-1 cursor-pointer"
                        title="Copy customer & delivery info for Pathao / Steadfast"
                      >
                        {copiedKey === `courier-${order.orderId}` ? (
                          <>
                            <Check className="w-2.5 h-2.5 text-emerald-400" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-2.5 h-2.5 text-amber-400" /> Copy Info
                          </>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSendWhatsAppNotification(order)}
                        className="px-1.5 py-0.5 rounded bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-[10px] text-emerald-300 font-semibold flex items-center gap-1 cursor-pointer"
                      >
                        <MessageCircle className="w-2.5 h-2.5" /> WhatsApp
                      </button>
                    </div>
                  </div>
                  <p className="font-bold text-white text-sm">
                    {order.customer?.fullName || 'Customer'}
                  </p>
                  <div className="text-neutral-300 flex items-center justify-between gap-1 font-mono">
                    <span className="flex items-center gap-1">
                      <Phone className="w-3 h-3 text-neutral-500" /> {order.customer?.phone || 'N/A'}
                    </span>
                    {order.customer?.phone && (
                      <button
                        type="button"
                        onClick={() =>
                          handleCopyQuick(`phone-${order.orderId}`, order.customer?.phone || '')
                        }
                        className="text-[10px] text-neutral-400 hover:text-amber-300 cursor-pointer"
                        title="Copy phone number"
                      >
                        {copiedKey === `phone-${order.orderId}` ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    )}
                  </div>
                  <p className="text-neutral-400 flex items-start gap-1">
                    <MapPin className="w-3 h-3 text-neutral-500 mt-0.5 flex-shrink-0" />
                    <span>
                      {order.customer?.address || 'Dhaka'} ({order.customer?.cityArea || 'Dhaka'})
                    </span>
                  </p>
                  {order.customer?.notes && (
                    <p className="text-[11px] text-amber-300/90 bg-amber-500/10 p-1.5 rounded border border-amber-500/20">
                      Note: {order.customer.notes}
                    </p>
                  )}
                </div>

                {/* Ordered Items */}
                <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 space-y-1.5">
                  <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                    <Package className="w-3 h-3" /> Items (
                    {(order.items || []).reduce((s, i) => s + (Number(i.quantity) || 0), 0)})
                  </span>
                  <div className="space-y-1.5 max-h-28 overflow-y-auto pr-1">
                    {(order.items || []).map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-start justify-between py-1 border-b border-neutral-800/60 last:border-0 gap-2"
                      >
                        <div className="min-w-0">
                          <span className="font-semibold text-white block truncate">
                            {Number(item.quantity) || 0}x {item.product?.name || 'Product'}
                          </span>
                          <div className="flex flex-wrap gap-1 mt-0.5">
                            {item.selectedColor && (
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-neutral-800 text-amber-300 font-semibold border border-neutral-700">
                                Color: {item.selectedColor}
                              </span>
                            )}
                            {item.selectedStrength && (
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/10 text-amber-400 font-semibold border border-amber-500/20">
                                {item.selectedStrength}
                              </span>
                            )}
                            {item.selectedResistance && (
                              <span className="text-[10px] px-1.5 py-0.2 rounded bg-neutral-800 text-neutral-300 font-mono">
                                {item.selectedResistance}
                              </span>
                            )}
                          </div>
                        </div>
                        <span className="font-mono text-neutral-300 flex-shrink-0">
                          ৳
                          {(
                            (Number(item.product?.price) || 0) * (Number(item.quantity) || 0)
                          ).toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Payment & Logistics */}
                <div className="p-3 rounded-xl bg-neutral-950 border border-neutral-800 space-y-2">
                  <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1">
                    <Truck className="w-3 h-3" /> Logistics & Payment
                  </span>

                  <div className="space-y-1">
                    <div className="flex justify-between gap-2">
                      <span className="text-neutral-400">Payment:</span>
                      <span className="font-bold uppercase text-white text-right">
                        {orderPaymentLabel(order.paymentMethod)}{' '}
                        {order.trxId ? `(TrxID: ${order.trxId})` : ''}
                        {order.bankReference ? `(Ref: ${order.bankReference})` : ''}
                      </span>
                    </div>
                    {order.bankSenderName && (
                      <div className="flex justify-between text-[11px]">
                        <span className="text-neutral-400">Bank Sender:</span>
                        <span className="text-sky-300 font-semibold">{order.bankSenderName}</span>
                      </div>
                    )}
                    {order.paymentReceiptImage && (
                      <div className="pt-1">
                        <img
                          src={order.paymentReceiptImage}
                          alt="Bank payment slip"
                          onError={handleImageFallback}
                          className="w-full max-h-24 object-contain rounded-lg border border-neutral-800 bg-neutral-900"
                        />
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-neutral-400">Total Charged:</span>
                      <span className="font-bold text-amber-400 text-sm font-mono">
                        ৳{(Number(order.total) || 0).toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-neutral-800 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <select
                        value={order.courier || 'Pathao Express'}
                        onChange={(e) =>
                          onUpdateOrderStatus(
                            order.orderId,
                            order.status,
                            e.target.value as Order['courier'],
                            order.trackingNumber
                          )
                        }
                        className="w-1/2 bg-neutral-900 border border-neutral-800 rounded p-1 text-[11px] text-neutral-200"
                      >
                        <option value="Pathao Express">Pathao Express</option>
                        <option value="Steadfast Courier">Steadfast Courier</option>
                        <option value="RedX">RedX</option>
                        <option value="Dhakaiya Smoke Express">Dhakaiya Smoke Express</option>
                      </select>

                      <input
                        type="text"
                        defaultValue={order.trackingNumber || ''}
                        placeholder="Consignment #"
                        onBlur={(e) => {
                          if (e.target.value !== order.trackingNumber) {
                            onUpdateOrderStatus(
                              order.orderId,
                              order.status,
                              order.courier,
                              e.target.value
                            );
                          }
                        }}
                        className="w-1/2 bg-neutral-900 border border-neutral-800 rounded p-1 text-[11px] text-neutral-200 font-mono"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-12 bg-neutral-900/50 rounded-2xl border border-neutral-800 space-y-2">
            <ShoppingBag className="w-8 h-8 text-neutral-600 mx-auto" />
            <h4 className="text-sm font-bold text-white">No orders matching your criteria</h4>
            <p className="text-xs text-neutral-400">
              Try changing your search term or status filter
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
