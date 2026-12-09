import type { VercelRequest, VercelResponse } from '@vercel/node';

const PATHAO_INTEGRATION_SECRET = 'f3992ecc-59da-4cbe-a049-a13da2018d51';

const EVENT_STATUS_MAP: Record<string, string> = {
  'order.created': 'Confirmed',
  'order.pickup-requested': 'Processing',
  'order.assigned-for-pickup': 'Processing',
  'order.picked': 'Out for Delivery',
  'order.at-the-sorting-hub': 'Out for Delivery',
  'order.in-transit': 'Out for Delivery',
  'order.received-at-last-mile-hub': 'Out for Delivery',
  'order.assigned-for-delivery': 'Out for Delivery',
  'order.delivered': 'Delivered',
  'order.partial-delivery': 'Delivered',
  'order.paid': 'Delivered',
  'order.pickup-cancelled': 'Cancelled',
  'order.return': 'Cancelled',
  'order.paid-return': 'Cancelled',
  'order.delivery-failed': 'Cancelled'
};

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  // Required by Pathao on every webhook response
  res.setHeader('X-Pathao-Merchant-Webhook-Integration-Secret', PATHAO_INTEGRATION_SECRET);

  const customSecret = (process.env.PATHAO_WEBHOOK_SECRET || '').trim();
  const incomingSignature = String(
    req.headers['x-pathao-signature'] || req.headers['X-Pathao-Signature'] || ''
  ).trim();

  if (customSecret && incomingSignature && incomingSignature !== customSecret) {
    return res.status(401).json({ ok: false, error: 'Invalid Pathao webhook signature.' });
  }

  const payload = req.body || {};
  const event = String(payload.event || '').trim();

  // 1. Handle Pathao's verification handshake
  if (event === 'webhook_integration') {
    return res.status(202).json({
      ok: true,
      message: 'Pathao webhook verified successfully.'
    });
  }

  // 2. Process real parcel status events
  const consignmentId = String(payload.consignment_id || '').trim();
  const merchantOrderId = String(payload.merchant_order_id || '').trim();
  const mappedStatus = EVENT_STATUS_MAP[event] || null;

  console.log('[Pathao Webhook]', {
    event,
    consignmentId,
    merchantOrderId,
    mappedStatus,
    collectedAmount: payload.collected_amount ?? null,
    updatedAt: payload.updated_at ?? new Date().toISOString()
  });

  return res.status(202).json({
    ok: true,
    received: true,
    event,
    consignmentId,
    merchantOrderId,
    mappedStatus
  });
}