import { create } from 'zustand';
import { supabase } from '../lib/supabase';
import type { Profile, Tier } from '../types';

interface AuthState {
  user: Profile | null;
  loading: boolean;
  setUser: (u: Profile | null) => void;
  setLoading: (v: boolean) => void;
  login: (email: string, password: string) => Promise<{ error: string | null }>;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,

  setUser: (u) => set({ user: u }),
  setLoading: (v) => set({ loading: v }),

  login: async (email, password) => {
    set({ loading: true });
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });

    if (error || !data.user) {
      set({ loading: false });
      return { error: error?.message ?? 'Login failed' };
    }

    const { data: profile, error: pe } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', data.user.id)
      .maybeSingle();

    if (pe || !profile) {
      await supabase.auth.signOut();
      set({ loading: false });
      return { error: 'Account not configured. Contact your administrator.' };
    }

    // Upsert single-session token (invalidates any previous session)
    await supabase.from('sessions').upsert({
      user_id: data.user.id,
      active_token: data.session?.access_token ?? '',
      device_info: navigator.userAgent,
      last_seen: new Date().toISOString(),
      expires_at: new Date(Date.now() + 8 * 3600 * 1000).toISOString(),
    }, { onConflict: 'user_id' });

    set({ user: profile as Profile, loading: false });
    return { error: null };
  },

  logout: async () => {
    const uid = (await supabase.auth.getUser()).data.user?.id;
    if (uid) await supabase.from('sessions').delete().eq('user_id', uid);
    await supabase.auth.signOut();
    set({ user: null });
  },
}));

export const TIER_LEVEL: Record<Tier, number> = { Core: 1, Premium: 2, Ultimate: 3 };
