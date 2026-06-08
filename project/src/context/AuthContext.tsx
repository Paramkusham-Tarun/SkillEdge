import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut as fbSignOut,
} from 'firebase/auth';
import { auth, googleProvider, isFirebaseConfigured } from '../lib/firebase';

interface MockUser {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string | null;
}

export type AppUser = User | MockUser;

interface AuthContextType {
  user: AppUser | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  isDemo: boolean;
}

const AuthContext = createContext<AuthContextType>({
  user: null, loading: true,
  signInWithGoogle: async () => {},
  logout: async () => {},
  isDemo: false,
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user,    setUser]    = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [isDemo,  setIsDemo]  = useState(false);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      // If Firebase isn't set up, skip the listener — demo mode handles sign-in
      setLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsub;
  }, []);

  async function signInWithGoogle() {
    if (!isFirebaseConfigured) {
      // Demo mode: inject a mock user so the app can be explored without Firebase
      setIsDemo(true);
      setUser({
        uid: 'demo-user-001',
        email: 'demo@elearn.com',
        displayName: 'Demo User',
        photoURL: null,
      });
      return;
    }
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: any) {
      if (err.code !== 'auth/popup-closed-by-user') console.error(err);
    }
  }

  async function logout() {
    if (isDemo) { setUser(null); setIsDemo(false); return; }
    await fbSignOut(auth);
  }

  return (
    <AuthContext.Provider value={{ user, loading, signInWithGoogle, logout, isDemo }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
