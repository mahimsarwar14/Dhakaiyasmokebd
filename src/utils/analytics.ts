declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackEvent(eventName: string, params?: Record<string, unknown>) {
  if (typeof window !== 'undefined' && typeof window.gtag === 'function') {
    window.gtag('event', eventName, params || {});
  }
}

export function trackAddToCart(product: { id: string; name: string; price: number; category: string }, quantity = 1) {
  trackEvent('add_to_cart', {
    currency: 'BDT',
    value: product.price * quantity,
    items: [
      {
        item_id: product.id,
        item_name: product.name,
        item_category: product.category,
        price: product.price,
        quantity
      }
    ]
  });
}

export function trackPurchase(order: { orderId: string; total: number; items: { product: { id: string; name: string; price: number }; quantity: number }[] }) {
  trackEvent('purchase', {
    transaction_id: order.orderId,
    currency: 'BDT',
    value: order.total,
    items: order.items.map((i) => ({
      item_id: i.product.id,
      item_name: i.product.name,
      price: i.product.price,
      quantity: i.quantity
    }))
  });
}
