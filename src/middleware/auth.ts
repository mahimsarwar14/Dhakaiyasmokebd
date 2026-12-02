import type { Request, Response, NextFunction } from 'express';
import type { DecodedIdToken } from 'firebase-admin/auth';
import { eq } from 'drizzle-orm';
import { adminAuth, BOOTSTRAPPED_ADMIN_EMAIL } from '../lib/firebase-admin.ts';
import { db } from '../db/index.ts';
import { users } from '../db/schema.ts';

export interface AuthRequest extends Request {
  user?: DecodedIdToken;
  isAdmin?: boolean;
}

export async function isDecodedUserAdmin(decoded: DecodedIdToken): Promise<boolean> {
  if (!decoded.email_verified) return false;
  if (decoded.email && decoded.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
    return true;
  }
  try {
    const rows = await db
      .select({ role: users.role })
      .from(users)
      .where(eq(users.uid, decoded.uid))
      .limit(1);
    return rows.length > 0 && (rows[0].role === 'admin' || rows[0].role === 'owner');
  } catch {
    return false;
  }
}

export const optionalAuth = async (
  req: AuthRequest,
  _res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    next();
    return;
  }
  const token = authHeader.slice(7).trim();
  if (!token) {
    next();
    return;
  }
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    req.isAdmin = await isDecodedUserAdmin(decoded);
  } catch {
    // Ignore invalid optional token and proceed as anonymous visitor
  }
  next();
};

export const requireAuth = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing authentication token' });
    return;
  }

  const token = authHeader.slice(7).trim();
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    req.isAdmin = await isDecodedUserAdmin(decoded);
    next();
  } catch (error) {
    console.error('Error verifying authentication token:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid authentication token' });
  }
};

export const requireAdmin = async (
  req: AuthRequest,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing authentication token' });
    return;
  }

  const token = authHeader.slice(7).trim();
  try {
    const decoded = await adminAuth.verifyIdToken(token);
    req.user = decoded;
    const adminFlag = await isDecodedUserAdmin(decoded);
    req.isAdmin = adminFlag;
    if (!adminFlag) {
      res.status(403).json({ error: 'Forbidden: Store owner privileges required' });
      return;
    }
    next();
  } catch (error) {
    console.error('Error verifying admin authentication token:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid authentication token' });
  }
};
