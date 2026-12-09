import type { VercelRequest, VercelResponse } from '@vercel/node';

const PATHAO_BASE_URL = process.env.PATHAO_BASE_URL || 'https://api-hermes.pathao.com';

function normalizeBDPhone(phone: string): string {
  const digits = String(phone || '').replace(/\D/g, '');
  if (digits.startsWith('880') && digits.length === 13) {
    return digits.slice(2); // 8801XXXXXXXXX -> 01XXXXXXXXX
  }
  if (digits.length === 10 && digits.startsWith('1')) {
    return `0${digits}`;
  }
  return digits;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const clientId = process.env.PATHAO_CLIENT_ID;
  const clientSecret = process.env.PATHAO_CLIENT_SECRET;
  const username = process.env.PATHAO_USERNAME;
  const password = process.env.PATHAO_PASSWORD;
  const storeId = Number(process.env.PATHAO_STORE_ID);

  if (!clientId || !clientSecret || !username || !password || !storeId) {
    return res.status(500).json({
      ok: false,
      error:
        'Missing Pathao environment variables in Vercel (PATHAO_CLIENT_ID, PATHAO_CLIENT_SECRET, PATHAO_USERNAME, PATHAO_PASSWORD, PATHAO_STORE_ID).'
    });
  }

  const {
    orderId,
    recipientName,
    recipientPhone,
    recipientAddress,
    cityArea,
    deliveryZone,
    itemQuantity = 1,
    itemWeight = 0.5,
    amountToCollect = 0,
    itemDescription = 'Vape Accessories / E-Liquid',
    specialInstruction = '',
    deliveryType = 48 // 48 = Normal Delivery, 12 = On Demand / Same Day
  } = req.body || {};

  const cleanPhone = normalizeBDPhone(recipientPhone);
  if (cleanPhone.length !== 11 || !cleanPhone.startsWith('01')) {
    return res.status(400).json({
      ok: false,
      error: `Invalid BD phone number for Pathao: "${recipientPhone}". Must be 11 digits (e.g. 017XXXXXXXX).`
    });
  }

  // Pathao requires recipient_address to be at least 10 characters
  const fullAddress = [recipientAddress, cityArea].filter(Boolean).join(', ').trim();
  const safeAddress =
    fullAddress.length >= 10 ? fullAddress : `${fullAddress || 'Dhaka'}, Bangladesh`;

  try {
    // 1. Issue Access Token
    const tokenRes = await fetch(`${PATHAO_BASE_URL}/aladdin/api/v1/issue-token`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify({
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: 'password',
        username,
        password
      })
    });

    const tokenData = await tokenRes.json();
    const accessToken = tokenData?.access_token;

    if (!tokenRes.ok || !accessToken) {
      return res.status(tokenRes.status || 401).json({
        ok: false,
        error: tokenData?.message || 'Failed to authenticate with Pathao Merchant API.'
      });
    }

    // 2. Create Parcel Order
    const orderPayload: Record<string, unknown> = {
      store_id: storeId,
      merchant_order_id: String(orderId || `DS-${Date.now()}`),
      recipient_name: String(recipientName || 'Customer').trim(),
      recipient_phone: cleanPhone,
      recipient_address: safeAddress,
      delivery_type: Number(deliveryType) === 12 ? 12 : 48,
      item_type: 2, // 2 = Parcel
      special_instruction: String(specialInstruction || '').trim(),
      item_quantity: Math.max(1, Number(itemQuantity) || 1),
      item_weight: Math.max(0.1, Number(itemWeight) || 0.5),
      amount_to_collect: Math.max(0, Math.round(Number(amountToCollect) || 0)),
      item_description: String(itemDescription || 'Parcel').slice(0, 250)
    };

    // Default to Dhaka (city_id: 1) when inside-dhaka; otherwise let Pathao parse from address
    if (deliveryZone === 'inside-dhaka') {
      orderPayload.recipient_city = 1;
    }

    const orderRes = await fetch(`${PATHAO_BASE_URL}/aladdin/api/v1/orders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${accessToken}`
      },
      body: JSON.stringify(orderPayload)
    });

    const orderData = await orderRes.json();

    if (!orderRes.ok) {
      return res.status(orderRes.status).json({
        ok: false,
        error:
          orderData?.message ||
          JSON.stringify(orderData?.errors || 'Pathao rejected the parcel booking.')
      });
    }

    const consignmentId = orderData?.data?.consignment_id || '';

    return res.status(200).json({
      ok: true,
      trackingCode: consignmentId,
      consignmentId,
      orderStatus: orderData?.data?.order_status || 'Pending',
      deliveryFee: orderData?.data?.delivery_fee ?? null
    });
  } catch (err) {
    return res.status(500).json({
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to connect to Pathao API.'
    });
  }
}