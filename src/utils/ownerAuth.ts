import { safeGetStorageItem, safeSetStorageItem, safeRemoveStorageItem } from './storage';

const OWNER_CRED_KEY = 'dhakaiya_owner_credentials_v2';
const OWNER_SESSION_KEY = 'dhakaiya_owner_session_v2';
const OWNER_LOCKOUT_KEY = 'dhakaiya_owner_lockout_v2';

export const DEFAULT_OWNER_EMAIL = 'mahimsarwar14@gmail.com';

interface StoredOwnerCredentials {
  email: string;
  salt: string;
  passwordHash: string;
  updatedAt: string;
}

interface LockoutState {
  failedAttempts: number;
  lockedUntil: number;
}

function generateSalt(length = 16): string {
  try {
    const bytes = new Uint8Array(length);
    if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
      window.crypto.getRandomValues(bytes);
      return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    // fallback below
  }
  return `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const input = `${salt}:${password}`;
  try {
    if (typeof window !== 'undefined' && window.crypto?.subtle) {
      const encoded = new TextEncoder().encode(input);
      const buffer = await window.crypto.subtle.digest('SHA-256', encoded);
      return Array.from(new Uint8Array(buffer), (b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    // fallback non-subtle deterministic hash for restricted HTTP contexts
  }

  let h1 = 0xdeadbeef ^ input.length;
  let h2 = 0x41c6ce57 ^ input.length;
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return `fb_${(h2 >>> 0).toString(16).padStart(8, '0')}${(h1 >>> 0).toString(16).padStart(8, '0')}`;
}

function loadStoredCredentials(): StoredOwnerCredentials | null {
  try {
    const raw = safeGetStorageItem(OWNER_CRED_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredOwnerCredentials>;
    if (
      typeof parsed?.email === 'string' &&
      typeof parsed?.salt === 'string' &&
      typeof parsed?.passwordHash === 'string'
    ) {
      return {
        email: parsed.email,
        salt: parsed.salt,
        passwordHash: parsed.passwordHash,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString()
      };
    }
    return null;
  } catch {
    return null;
  }
}

export function isOwnerSetupComplete(): boolean {
  return loadStoredCredentials() !== null;
}

export function getOwnerEmail(): string {
  const creds = loadStoredCredentials();
  return creds?.email || DEFAULT_OWNER_EMAIL;
}

export function getLockoutRemainingSeconds(): number {
  try {
    const raw = safeGetStorageItem(OWNER_LOCKOUT_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw) as Partial<LockoutState>;
    if (typeof parsed.lockedUntil === 'number' && parsed.lockedUntil > Date.now()) {
      return Math.ceil((parsed.lockedUntil - Date.now()) / 1000);
    }
    return 0;
  } catch {
    return 0;
  }
}

function recordFailedAttempt(): number {
  try {
    const raw = safeGetStorageItem(OWNER_LOCKOUT_KEY);
    const current: LockoutState = raw
      ? (JSON.parse(raw) as LockoutState)
      : { failedAttempts: 0, lockedUntil: 0 };

    const nextAttempts = (current.failedAttempts || 0) + 1;
    const lockedUntil = nextAttempts >= 5 ? Date.now() + 30_000 : 0;
    safeSetStorageItem(
      OWNER_LOCKOUT_KEY,
      JSON.stringify({
        failedAttempts: nextAttempts >= 5 ? 0 : nextAttempts,
        lockedUntil
      })
    );
    return lockedUntil > 0 ? 30 : 0;
  } catch {
    return 0;
  }
}

function clearLockout(): void {
  safeRemoveStorageItem(OWNER_LOCKOUT_KEY);
}

export async function setupOwnerCredentials(
  email: string,
  password: string
): Promise<{ ok: boolean; error?: string }> {
  if (!isOwnerSessionActive()) {
    return {
      ok: false,
      error: 'Unauthorized: Sign in with your authorized Owner Google account first.'
    };
  }

  const cleanEmail = email.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { ok: false, error: 'Please enter a valid owner email address.' };
  }
  if (password.length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters long.' };
  }

  const salt = generateSalt();
  const passwordHash = await hashPassword(password, salt);
  const record: StoredOwnerCredentials = {
    email: cleanEmail,
    salt,
    passwordHash,
    updatedAt: new Date().toISOString()
  };

  const saved = safeSetStorageItem(OWNER_CRED_KEY, JSON.stringify(record));
  if (!saved) {
    return { ok: false, error: 'Unable to save credentials in browser storage.' };
  }
  clearLockout();
  setOwnerSessionActive(true, cleanEmail);
  return { ok: true };
}

export async function verifyOwnerLogin(
  email: string,
  password: string
): Promise<{ ok: boolean; error?: string; lockedSeconds?: number }> {
  const remaining = getLockoutRemainingSeconds();
  if (remaining > 0) {
    return {
      ok: false,
      error: `Too many failed attempts. Try again in ${remaining}s.`,
      lockedSeconds: remaining
    };
  }

  const stored = loadStoredCredentials();
  if (!stored) {
    return {
      ok: false,
      error: 'Local password is not set on this device. Please sign in with your Owner Google account.'
    };
  }

  const cleanEmail = email.trim().toLowerCase();
  const candidateHash = await hashPassword(password, stored.salt);

  if (cleanEmail === stored.email.toLowerCase() && candidateHash === stored.passwordHash) {
    clearLockout();
    setOwnerSessionActive(true, stored.email);
    return { ok: true };
  }

  const lockedSeconds = recordFailedAttempt();
  return {
    ok: false,
    error:
      lockedSeconds > 0
        ? `Too many failed attempts. Access locked for ${lockedSeconds}s.`
        : 'Invalid owner email or password.',
    lockedSeconds
  };
}

export async function updateOwnerCredentials(
  currentPassword: string,
  newEmail: string,
  newPassword: string
): Promise<{ ok: boolean; error?: string }> {
  if (!isOwnerSessionActive()) {
    return { ok: false, error: 'Unauthorized: Sign in as Store Owner first.' };
  }

  const stored = loadStoredCredentials();
  if (!stored) {
    return setupOwnerCredentials(newEmail, newPassword);
  }

  const currentHash = await hashPassword(currentPassword, stored.salt);
  if (currentHash !== stored.passwordHash) {
    return { ok: false, error: 'Current password is incorrect.' };
  }

  const cleanEmail = newEmail.trim().toLowerCase();
  if (!cleanEmail || !cleanEmail.includes('@')) {
    return { ok: false, error: 'Please enter a valid owner email address.' };
  }

  const finalPassword = newPassword.trim() ? newPassword : currentPassword;
  if (finalPassword.length < 6) {
    return { ok: false, error: 'New password must be at least 6 characters long.' };
  }

  return setupOwnerCredentials(cleanEmail, finalPassword);
}

export function setOwnerSessionActive(active: boolean, email?: string): void {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    if (active) {
      window.sessionStorage.setItem(
        OWNER_SESSION_KEY,
        JSON.stringify({ active: true, email: email || getOwnerEmail(), loginAt: Date.now() })
      );
    } else {
      window.sessionStorage.removeItem(OWNER_SESSION_KEY);
    }
  } catch {
    // ignore storage restriction
  }
}

export function isOwnerSessionActive(): boolean {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return false;
    const raw = window.sessionStorage.getItem(OWNER_SESSION_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { active?: boolean };
    return parsed?.active === true;
  } catch {
    return false;
  }
}

export function isOwnerAccessRoute(): boolean {
  try {
    if (typeof window === 'undefined') return false;
    const hash = window.location.hash.toLowerCase();
    const path = window.location.pathname.toLowerCase();
    const params = new URLSearchParams(window.location.search);

    return (
      hash === '#owner' ||
      hash === '#/owner' ||
      hash === '#admin' ||
      hash === '#/admin' ||
      path === '/owner' ||
      path === '/admin' ||
      params.get('owner') === '1' ||
      params.get('owner') === 'true' ||
      params.get('admin') === '1' ||
      params.get('admin') === 'true'
    );
  } catch {
    return false;
  }
}

export function clearOwnerAccessUrl(): void {
  try {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    let changed = false;
    if (['#owner', '#/owner', '#admin', '#/admin'].includes(url.hash.toLowerCase())) {
      url.hash = '';
      changed = true;
    }
    if (url.searchParams.has('owner')) {
      url.searchParams.delete('owner');
      changed = true;
    }
    if (url.searchParams.has('admin')) {
      url.searchParams.delete('admin');
      changed = true;
    }
    if (url.pathname.toLowerCase() === '/owner' || url.pathname.toLowerCase() === '/admin') {
      url.pathname = '/';
      changed = true;
    }
    if (changed) {
      window.history.replaceState(null, '', url.toString());
    }
  } catch {
    // ignore history errors
  }
}
