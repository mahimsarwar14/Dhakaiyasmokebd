import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { supabase, BOOTSTRAPPED_ADMIN_EMAIL } from '../lib/supabase';
import { CustomerAccount } from '../types';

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
  isFirebaseAdmin: false,
  getIdToken: async () => null,
  signInWithGoogle: async () => ({ user: null, isAdmin: false }),
  signOutFirebase: async () => {},
});

const mapSupabaseUser = (supaUser: {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
} | null): AppAuthUser | null => {
  if (!supaUser) return null;
  return {
    uid: supaUser.id,
    email: supaUser.email ?? null,
    displayName: (supaUser.user_metadata?.full_name as string) ?? supaUser.email ?? null,
    photoURL: (supaUser.user_metadata?.avatar_url as string) ?? null,
  };
};

export const FirebaseProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<AppAuthUser | null>(null);
  const [cloudAccount, setCloudAccount] = useState<CustomerAccount | null>(null);
  const [isAuthReady, setIsAuthReady] = useState<boolean>(false);

  const isFirebaseAdmin =
    !!user?.email &&
    user.email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase();

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data: { session } }) => {
      if (!mounted) return;
      setUser(mapSupabaseUser(session?.user ?? null));
      setIsAuthReady(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      const mapped = mapSupabaseUser(session?.user ?? null);
      setUser(mapped);
      if (!mapped) setCloudAccount(null);
      setIsAuthReady(true);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const getIdToken = useCallback(async (): Promise<string | null> => {
    const { data: { session } } = await supabase.auth.getSession();
    return session?.access_token ?? null;
  }, []);

  const signInWithGoogle = useCallback(async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: window.location.origin + window.location.pathname,
      },
    });
    if (error) {
      return { user: null, isAdmin: false, error: error.message };
    }
    return { user, isAdmin: isFirebaseAdmin };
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
