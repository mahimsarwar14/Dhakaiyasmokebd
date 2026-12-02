import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut
} from 'firebase/auth';
import {
  auth,
  googleProvider,
  BOOTSTRAPPED_ADMIN_EMAIL
} from '../firebase';
import { CustomerAccount } from '../types';

interface FirebaseContextValue {
  user: User | null;
  cloudAccount: CustomerAccount | null;
  isAuthReady: boolean;
  isFirebaseAdmin: boolean;
  isAuthLoading: boolean;
  authError: string | null;
  getIdToken: () => Promise<string | null>;
  signInWithGoogle: () => Promise<{ user: User | null; isAdmin: boolean; account?: CustomerAccount | null; error?: string }>;
  signOutFirebase: () => Promise<void>;
  clearAuthError: () => void;
}

const FirebaseContext = createContext<FirebaseContextValue>({
  user: null,
  cloudAccount: null,
  isAuthReady: false,
  isFirebaseAdmin: false,
  isAuthLoading: false,
  authError: null,
  getIdToken: async () => null,
  signInWithGoogle: async () => ({ user: null, isAdmin: false }),
  signOutFirebase: async () => {},
  clearAuthError: () => {}
});

async function verifySessionWithServer(u: User | null): Promise<{
  isAdmin: boolean;
  account: CustomerAccount | null;
}> {
  if (!u) return { isAdmin: false, account: null };
  const fallbackAdmin =
    Boolean(u.emailVerified) &&
    u.email?.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

  try {
    const token = await u.getIdToken();
    const res = await fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${token}` }
    });
    if (!res.ok) {
      return { isAdmin: fallbackAdmin, account: null };
    }
    const data = (await res.json()) as { isAdmin?: boolean; account?: CustomerAccount };
    return {
      isAdmin: Boolean(data.isAdmin) || fallbackAdmin,
      account: data.account || null
    };
  } catch {
    return { isAdmin: fallbackAdmin, account: null };
  }
}

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [cloudAccount, setCloudAccount] = useState<CustomerAccount | null>(null);
  const [isAuthReady, setIsAuthReady] = useState<boolean>(false);
  const [isFirebaseAdmin, setIsFirebaseAdmin] = useState<boolean>(false);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(false);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      if (!active) return;
      setUser(nextUser);
      const session = await verifySessionWithServer(nextUser);
      if (!active) return;
      setIsFirebaseAdmin(session.isAdmin);
      setCloudAccount(session.account);
      setIsAuthReady(true);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const getIdToken = useCallback(async (): Promise<string | null> => {
    const current = auth.currentUser;
    if (!current) return null;
    try {
      return await current.getIdToken();
    } catch {
      return null;
    }
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    setIsAuthLoading(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const signedInUser = cred.user;
      const session = await verifySessionWithServer(signedInUser);
      setUser(signedInUser);
      setIsFirebaseAdmin(session.isAdmin);
      setCloudAccount(session.account);
      return { user: signedInUser, isAdmin: session.isAdmin, account: session.account };
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code || '';
      let msg = 'Google sign-in failed. Please try again.';
      if (code === 'auth/popup-closed-by-user') {
        msg = 'Sign-in popup was closed before finishing.';
      } else if (code === 'auth/popup-blocked') {
        msg = 'Popup was blocked by your browser. Please allow popups for this site.';
      } else if (code === 'auth/unauthorized-domain') {
        msg = 'This domain needs to be added to Authorized Domains in Authentication settings.';
      }
      setAuthError(msg);
      return { user: null, isAdmin: false, error: msg };
    } finally {
      setIsAuthLoading(false);
    }
  }, []);

  const signOutFirebase = useCallback(async () => {
    try {
      await signOut(auth);
      setUser(null);
      setCloudAccount(null);
      setIsFirebaseAdmin(false);
    } catch {
      // Ignore sign out error
    }
  }, []);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  return (
    <FirebaseContext.Provider
      value={{
        user,
        cloudAccount,
        isAuthReady,
        isFirebaseAdmin,
        isAuthLoading,
        authError,
        getIdToken,
        signInWithGoogle,
        signOutFirebase,
        clearAuthError
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};

export const useFirebase = (): FirebaseContextValue => useContext(FirebaseContext);
