import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase, BOOTSTRAPPED_ADMIN_EMAIL } from '../lib/supabase';
import { CustomerAccount } from '../types';

const AUTHORIZED_ADMIN_EMAIL = (
  BOOTSTRAPPED_ADMIN_EMAIL || 'mahimsarwar14@gmail.com'
)
  .trim()
  .toLowerCase();

export interface AppAuthUser {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
}

interface FirebaseContextValue {
  user: AppAuthUser | null;
  cloudAccount: CustomerAccount | null;
  isAuthReady: boolean;
  isAuthLoading: boolean;
  isFirebaseAdmin: boolean;
  getIdToken: () => Promise<string | null>;
  signInWithGoogle: () => Promise<{
    user: AppAuthUser | null;
    isAdmin: boolean;
    error?: string;
  }>;
  signOutFirebase: () => Promise<void>;
}

const FirebaseContext = createContext<FirebaseContextValue>({
  user: null,
  cloudAccount: null,
  isAuthReady: false,
  isAuthLoading: false,
  isFirebaseAdmin: false,
  getIdToken: async () => null,
  signInWithGoogle: async () => ({ user: null, isAdmin: false }),
  signOutFirebase: async () => {},
});

const mapSupabaseUser = (
  supaUser: {
    id: string;
    email?: string;
    user_metadata?: Record<string, unknown>;
  } | null
): AppAuthUser | null => {
  if (!supaUser) return null;
  return {
    uid: supaUser.id,
    email: supaUser.email ?? null,
    displayName: (supaUser.user_metadata?.full_name as string) ?? supaUser.email ?? null,
    photoURL: (supaUser.user_metadata?.avatar_url as string) ?? null,
  };
};

// Automatically creates or updates the customer's record in Supabase on login/signup
const syncCustomerAccount = async (mapped: AppAuthUser): Promise<CustomerAccount | null> => {
  try {
    const { data: existingRow } = await supabase
      .from('customer_accounts')
      .select('data')
      .eq('id', mapped.uid)
      .maybeSingle();

    const existing = (existingRow?.data as Partial<CustomerAccount>) || {};
    const now = new Date().toISOString();

    const mergedAccount = {
      ...existing,
      id: mapped.uid,
      email: mapped.email || existing.email || '',
      fullName:
        existing.fullName || mapped.displayName || mapped.email?.split('@')[0] || 'Customer',
      photoURL: mapped.photoURL || (existing as Record<string, unknown>).photoURL || '',
      createdAt: existing.createdAt || now,
      updatedAt: now,
    } as CustomerAccount;

    await supabase.from('customer_accounts').upsert({
      id: mapped.uid,
      data: mergedAccount,
      updated_at: now,
    });

    return mergedAccount;
  } catch (err) {
    console.error('Failed to auto-sync customer account:', err);
    return null;
  }
};

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AppAuthUser | null>(null);
  const [cloudAccount, setCloudAccount] = useState<CustomerAccount | null>(null);
  const [isAuthReady, setIsAuthReady] = useState<boolean>(false);
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(false);

  const isFirebaseAdmin =
    !!user?.email &&
    !!AUTHORIZED_ADMIN_EMAIL &&
    user.email.trim().toLowerCase() === AUTHORIZED_ADMIN_EMAIL;

  useEffect(() => {
    let mounted = true;

    const handleSession = async (
      session: {
        user?: { id: string; email?: string; user_metadata?: Record<string, unknown> };
      } | null
    ) => {
      if (!mounted) return;
      const mapped = mapSupabaseUser(session?.user ?? null);
      setUser(mapped);

      if (mapped) {
        const synced = await syncCustomerAccount(mapped);
        if (mounted) setCloudAccount(synced);
      } else {
        setCloudAccount(null);
      }

      if (mounted) setIsAuthReady(true);
    };

    supabase.auth.getSession().then(({ data: { session } }) => {
      void handleSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      void handleSession(session);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const getIdToken = useCallback(async (): Promise<string | null> => {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    return session?.access_token ?? null;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    setIsAuthLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin + window.location.pathname + window.location.hash,
        },
      });
      if (error) {
        return { user: null, isAdmin: false, error: error.message };
      }
      return { user, isAdmin: isFirebaseAdmin };
    } finally {
      setIsAuthLoading(false);
    }
  }, [user, isFirebaseAdmin]);

  const signOutFirebase = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setCloudAccount(null);
  }, []);

  return (
    <FirebaseContext.Provider
      value={{
        user,
        cloudAccount,
        isAuthReady,
        isAuthLoading,
        isFirebaseAdmin,
        getIdToken,
        signInWithGoogle,
        signOutFirebase,
      }}
    >
      {children}
    </FirebaseContext.Provider>
  );
};

export const useFirebase = () => useContext(FirebaseContext);
