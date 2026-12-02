import { CustomerAccount, LoyaltyTransaction } from '../types';
import { safeReadJSONArray, safeWriteJSON } from './storage';

export const CUSTOMER_ACCOUNTS_KEY = 'dhakaiya_customer_accounts';
const ACTIVE_CUSTOMER_SESSION_KEY = 'dhakaiya_active_customer_id';

export const POINTS_EARN_UNIT_TK = 100; // 1 Point per 100 Tk
export const POINT_VALUE_TK = 1; // 1 Point = 1 Tk
export const MIN_REDEEM_POINTS = 200; // Minimum 200 Points to redeem
export const OTP_EXPIRY_MS = 5 * 60 * 1000; // 5 minutes
export const MAX_OTP_ATTEMPTS = 5;

export interface PendingOTPChallenge {
  channel: 'phone' | 'email';
  identifier: string;
  code: string;
  expiresAt: number;
  attempts: number;
}

export const normalizePhoneNumber = (raw: string): string => {
  const digits = raw.replace(/[^0-9]/g, '');
  if (digits.startsWith('880') && digits.length === 13) {
    return digits.slice(2);
  }
  return digits;
};

export const normalizeEmail = (raw: string): string => raw.trim().toLowerCase();

export const isValidBDPhone = (raw: string): boolean => {
  const cleaned = normalizePhoneNumber(raw);
  return /^01[3-9]\d{8}$/.test(cleaned);
};

export const isValidEmailAddress = (raw: string): boolean => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(raw.trim());
};

export const isValidEmail = isValidEmailAddress;

export const calculateEarnedPoints = (paidAmountTk: number): number => {
  if (!Number.isFinite(paidAmountTk) || paidAmountTk <= 0) return 0;
  return Math.floor(paidAmountTk / POINTS_EARN_UNIT_TK);
};

export const generateSecureOtpCode = (): string => {
  try {
    if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
      const array = new Uint32Array(1);
      window.crypto.getRandomValues(array);
      return String(100000 + (array[0] % 900000));
    }
  } catch {
    // Fallback below
  }
  return String(Math.floor(100000 + Math.random() * 900000));
};

export const createOtpChallenge = (
  channel: 'phone' | 'email',
  identifier: string
): PendingOTPChallenge => ({
  channel,
  identifier: channel === 'phone' ? normalizePhoneNumber(identifier) : normalizeEmail(identifier),
  code: generateSecureOtpCode(),
  expiresAt: Date.now() + OTP_EXPIRY_MS,
  attempts: 0
});

export const verifyOtpChallenge = (
  challenge: PendingOTPChallenge | null,
  inputCode: string
): { ok: boolean; error?: string; updatedChallenge?: PendingOTPChallenge } => {
  if (!challenge) {
    return { ok: false, error: 'Please request a verification code first.' };
  }
  if (Date.now() > challenge.expiresAt) {
    return { ok: false, error: 'This OTP code has expired. Please request a new code.' };
  }
  if (challenge.attempts >= MAX_OTP_ATTEMPTS) {
    return { ok: false, error: 'Too many failed attempts. Please request a fresh OTP code.' };
  }
  const cleanInput = inputCode.replace(/\s+/g, '');
  if (cleanInput !== challenge.code) {
    const updatedChallenge = { ...challenge, attempts: challenge.attempts + 1 };
    const left = MAX_OTP_ATTEMPTS - updatedChallenge.attempts;
    return {
      ok: false,
      error:
        left > 0
          ? `Incorrect OTP code. ${left} attempt${left === 1 ? '' : 's'} remaining.`
          : 'Too many failed attempts. Please request a fresh OTP code.',
      updatedChallenge
    };
  }
  return { ok: true };
};

export const isValidCustomerAccount = (v: unknown): v is CustomerAccount => {
  if (typeof v !== 'object' || v === null || Array.isArray(v)) return false;
  const obj = v as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    typeof obj.fullName === 'string' &&
    typeof obj.pointsBalance === 'number' &&
    (typeof obj.phone === 'string' || typeof obj.email === 'string')
  );
};

export const loadCustomerAccounts = (): CustomerAccount[] => {
  return safeReadJSONArray<CustomerAccount>(CUSTOMER_ACCOUNTS_KEY, [], isValidCustomerAccount);
};

export const saveCustomerAccounts = (accounts: CustomerAccount[]): boolean => {
  return safeWriteJSON(CUSTOMER_ACCOUNTS_KEY, accounts);
};

export const getActiveCustomerSessionId = (): string | null => {
  try {
    return window.sessionStorage.getItem(ACTIVE_CUSTOMER_SESSION_KEY);
  } catch {
    return null;
  }
};

export const setActiveCustomerSessionId = (accountId: string | null): void => {
  try {
    if (accountId) {
      window.sessionStorage.setItem(ACTIVE_CUSTOMER_SESSION_KEY, accountId);
    } else {
      window.sessionStorage.removeItem(ACTIVE_CUSTOMER_SESSION_KEY);
    }
  } catch {
    // Ignore storage errors in private browsing
  }
};

export const findCustomerAccount = (
  accounts: CustomerAccount[],
  channel: 'phone' | 'email',
  identifier: string
): CustomerAccount | undefined => {
  if (channel === 'phone') {
    const norm = normalizePhoneNumber(identifier);
    if (!norm) return undefined;
    return accounts.find((a) => normalizePhoneNumber(a.phone || '') === norm);
  }
  const normEmail = normalizeEmail(identifier);
  if (!normEmail) return undefined;
  return accounts.find((a) => normalizeEmail(a.email || '') === normEmail);
};

export const applyOrderPointsToAccount = (
  account: CustomerAccount,
  orderId: string,
  pointsRedeemed: number,
  pointsEarned: number
): CustomerAccount => {
  const nowStr = new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });
  const newHistory: LoyaltyTransaction[] = [...(account.pointsHistory || [])];

  const safeRedeemed = Math.max(0, Math.min(account.pointsBalance, Math.floor(pointsRedeemed)));
  const safeEarned = Math.max(0, Math.floor(pointsEarned));

  if (safeRedeemed > 0) {
    newHistory.unshift({
      id: `pt-red-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: 'redeemed',
      points: safeRedeemed,
      orderId,
      description: `Redeemed ৳${safeRedeemed * POINT_VALUE_TK} discount on Order #${orderId}`,
      date: nowStr
    });
  }

  if (safeEarned > 0) {
    newHistory.unshift({
      id: `pt-earn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: 'earned',
      points: safeEarned,
      orderId,
      description: `Earned from purchase Order #${orderId} (1 pt / ৳${POINTS_EARN_UNIT_TK})`,
      date: nowStr
    });
  }

  return {
    ...account,
    pointsBalance: Math.max(0, account.pointsBalance - safeRedeemed + safeEarned),
    totalPointsEarned: (account.totalPointsEarned || 0) + safeEarned,
    totalPointsRedeemed: (account.totalPointsRedeemed || 0) + safeRedeemed,
    pointsHistory: newHistory.slice(0, 100),
    updatedAt: new Date().toISOString()
  };
};
