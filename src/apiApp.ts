import express, { type Express, type Request, type Response } from 'express';
import {
  type AuthRequest,
  optionalAuth,
  requireAuth,
  requireAdmin
} from './middleware/auth.ts';
import {
  getPublicBootstrapData,
  getSanitizedOrderTracking,
  getOrCreateUserAccount,
  updateUserProfile,
  getOrdersForUser,
  createOrderInDb,
  createReviewInDb,
  getAdminBundleData,
  saveStorefrontConfigInDb,
  upsertProductInDb,
  deleteProductInDb,
  updateOrderStatusInDb,
  upsertCouponInDb,
  deleteCouponInDb,
  toggleReviewVerifiedInDb,
  deleteReviewInDb,
  upsertCustomerInDb,
  deleteCustomerInDb,
  savePOSSaleInDb,
  saveStockMovementInDb,
  clearDataScopeInDb,
  syncAllStoreDataInDb
} from './db/storeRepo.ts';

const paramStr = (val: string | string[] | undefined): string =>
  (Array.isArray(val) ? val[0] : val) || '';

const ALLOWED_ORDER_STATUSES = new Set([
  'Pending',
  'Confirmed',
  'Processing',
  'Out for Delivery',
  'Delivered',
  'Cancelled'
]);

export function createApiApp(): Express {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  // =========================================================================
  // Public Storefront Endpoints (Live Cloud Data for All Visitors)
  // =========================================================================

  app.get('/api/storefront/bootstrap', async (_req: Request, res: Response) => {
    try {
      const data = await getPublicBootstrapData();
      res.json(data);
    } catch (error: unknown) {
      console.error('GET /api/storefront/bootstrap error:', error);
      res.status(500).json({ error: 'Failed to load storefront data' });
    }
  });

  app.get('/api/orders/track/:orderId', async (req: Request, res: Response) => {
    try {
      const orderId = paramStr(req.params.orderId);
      if (!orderId) {
        res.status(400).json({ error: 'Order ID is required' });
        return;
      }
      const tracking = await getSanitizedOrderTracking(orderId);
      if (!tracking) {
        res.status(404).json({ error: 'Order not found' });
        return;
      }
      res.json(tracking);
    } catch (error: unknown) {
      console.error('GET /api/orders/track error:', error);
      res.status(500).json({ error: 'Failed to track order' });
    }
  });

  app.post('/api/orders', optionalAuth, async (req: AuthRequest, res: Response) => {
    try {
      const { order, sourceLabel } = req.body || {};
      if (!order || typeof order !== 'object' || !Array.isArray(order.items) || order.items.length === 0) {
        res.status(400).json({ error: 'Valid order items are required' });
        return;
      }
      const result = await createOrderInDb({
        order,
        authenticatedUid: req.user?.uid ?? null,
        sourceLabel: typeof sourceLabel === 'string' ? sourceLabel : 'Online Web Store'
      });
      res.status(201).json(result);
    } catch (error: unknown) {
      console.error('POST /api/orders error:', error);
      res.status(500).json({ error: 'Failed to place order' });
    }
  });

  app.post('/api/reviews', optionalAuth, async (req: AuthRequest, res: Response) => {
    try {
      const review = req.body;
      if (!review || typeof review !== 'object' || !review.comment) {
        res.status(400).json({ error: 'Review comment is required' });
        return;
      }
      const saved = await createReviewInDb(
        review,
        req.user?.uid ?? null,
        Boolean(req.isAdmin)
      );
      res.status(201).json(saved);
    } catch (error: unknown) {
      console.error('POST /api/reviews error:', error);
      res.status(500).json({ error: 'Failed to submit review' });
    }
  });

  // =========================================================================
  // Authenticated Customer Account & Orders Endpoints
  // =========================================================================

  app.get('/api/auth/me', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const decoded = req.user!;
      const account = await getOrCreateUserAccount({
        uid: decoded.uid,
        email: decoded.email,
        fullName: typeof decoded.name === 'string' ? decoded.name : undefined,
        role: req.isAdmin ? 'admin' : 'customer'
      });
      res.json({
        account,
        isAdmin: Boolean(req.isAdmin)
      });
    } catch (error: unknown) {
      console.error('GET /api/auth/me error:', error);
      res.status(500).json({ error: 'Failed to sync account' });
    }
  });

  app.put('/api/user/profile', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const updated = await updateUserProfile(req.user!.uid, req.body || {});
      res.json(updated);
    } catch (error: unknown) {
      console.error('PUT /api/user/profile error:', error);
      res.status(500).json({ error: 'Failed to update profile' });
    }
  });

  app.get('/api/orders/mine', requireAuth, async (req: AuthRequest, res: Response) => {
    try {
      const myOrders = await getOrdersForUser(req.user!.uid);
      res.json({ orders: myOrders });
    } catch (error: unknown) {
      console.error('GET /api/orders/mine error:', error);
      res.status(500).json({ error: 'Failed to load orders' });
    }
  });

  // =========================================================================
  // Store Owner Admin Endpoints (Verified Owner Only)
  // =========================================================================

  app.get('/api/admin/data', requireAdmin, async (_req: AuthRequest, res: Response) => {
    try {
      const bundle = await getAdminBundleData();
      res.json(bundle);
    } catch (error: unknown) {
      console.error('GET /api/admin/data error:', error);
      res.status(500).json({ error: 'Failed to load owner studio data' });
    }
  });

  app.put('/api/admin/storefront', requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      if (!req.body || typeof req.body !== 'object') {
        res.status(400).json({ error: 'Invalid storefront configuration' });
        return;
      }
      await saveStorefrontConfigInDb(req.body);
      res.json({ ok: true });
    } catch (error: unknown) {
      console.error('PUT /api/admin/storefront error:', error);
      res.status(500).json({ error: 'Failed to save storefront configuration' });
    }
  });

  app.put('/api/admin/products/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const id = paramStr(req.params.id);
      await upsertProductInDb({ ...req.body, id });
      res.json({ ok: true });
    } catch (error: unknown) {
      console.error('PUT /api/admin/products error:', error);
      res.status(500).json({ error: 'Failed to save product' });
    }
  });

  app.delete('/api/admin/products/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      await deleteProductInDb(paramStr(req.params.id));
      res.json({ ok: true });
    } catch (error: unknown) {
      console.error('DELETE /api/admin/products error:', error);
      res.status(500).json({ error: 'Failed to delete product' });
    }
  });

  app.patch('/api/admin/orders/:orderId/status', requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const { status, courier, trackingNumber } = req.body || {};
      if (!status || typeof status !== 'string' || !ALLOWED_ORDER_STATUSES.has(status)) {
        res.status(400).json({ error: 'Valid order status is required' });
        return;
      }
      await updateOrderStatusInDb(
        paramStr(req.params.orderId),
        status as Parameters<typeof updateOrderStatusInDb>[1],
        courier,
        trackingNumber
      );
      res.json({ ok: true });
    } catch (error: unknown) {
      console.error('PATCH /api/admin/orders error:', error);
      res.status(500).json({ error: 'Failed to update order status' });
    }
  });

  app.put('/api/admin/coupons/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      await upsertCouponInDb({ ...req.body, id: paramStr(req.params.id) });
      res.json({ ok: true });
    } catch (error: unknown) {
      console.error('PUT /api/admin/coupons error:', error);
      res.status(500).json({ error: 'Failed to save coupon' });
    }
  });

  app.delete('/api/admin/coupons/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      await deleteCouponInDb(paramStr(req.params.id));
      res.json({ ok: true });
    } catch (error: unknown) {
      console.error('DELETE /api/admin/coupons error:', error);
      res.status(500).json({ error: 'Failed to delete coupon' });
    }
  });

  app.patch('/api/admin/reviews/:id/verified', requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      await toggleReviewVerifiedInDb(paramStr(req.params.id), Boolean(req.body?.verifiedBuyer));
      res.json({ ok: true });
    } catch (error: unknown) {
      console.error('PATCH /api/admin/reviews error:', error);
      res.status(500).json({ error: 'Failed to update review' });
    }
  });

  app.delete('/api/admin/reviews/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      await deleteReviewInDb(paramStr(req.params.id));
      res.json({ ok: true });
    } catch (error: unknown) {
      console.error('DELETE /api/admin/reviews error:', error);
      res.status(500).json({ error: 'Failed to delete review' });
    }
  });

  app.put('/api/admin/customers/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      await upsertCustomerInDb({ ...req.body, id: paramStr(req.params.id) });
      res.json({ ok: true });
    } catch (error: unknown) {
      console.error('PUT /api/admin/customers error:', error);
      res.status(500).json({ error: 'Failed to save customer' });
    }
  });

  app.delete('/api/admin/customers/:id', requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      await deleteCustomerInDb(paramStr(req.params.id));
      res.json({ ok: true });
    } catch (error: unknown) {
      console.error('DELETE /api/admin/customers error:', error);
      res.status(500).json({ error: 'Failed to delete customer' });
    }
  });

  app.post('/api/admin/pos-sales', requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      await savePOSSaleInDb(req.body);
      res.status(201).json({ ok: true });
    } catch (error: unknown) {
      console.error('POST /api/admin/pos-sales error:', error);
      res.status(500).json({ error: 'Failed to save POS sale' });
    }
  });

  app.post('/api/admin/stock-movements', requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      await saveStockMovementInDb(req.body);
      res.status(201).json({ ok: true });
    } catch (error: unknown) {
      console.error('POST /api/admin/stock-movements error:', error);
      res.status(500).json({ error: 'Failed to save stock movement' });
    }
  });

  app.post('/api/admin/clear', requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      const scope = typeof req.body?.scope === 'string' ? req.body.scope : '';
      if (!['all', 'products', 'orders', 'customers', 'pos', 'coupons', 'reviews'].includes(scope)) {
        res.status(400).json({ error: 'Invalid clear scope' });
        return;
      }
      await clearDataScopeInDb(scope);
      res.json({ ok: true });
    } catch (error: unknown) {
      console.error('POST /api/admin/clear error:', error);
      res.status(500).json({ error: 'Failed to clear records' });
    }
  });

  app.post('/api/admin/sync-all', requireAdmin, async (req: AuthRequest, res: Response) => {
    try {
      await syncAllStoreDataInDb({
        ...(req.body || {}),
        adminUid: req.user!.uid
      });
      res.json({ ok: true });
    } catch (error: unknown) {
      console.error('POST /api/admin/sync-all error:', error);
      res.status(500).json({ error: 'Failed to sync store data' });
    }
  });

  return app;
}
