export type Tier = 'Core' | 'Premium' | 'Ultimate';
export type Role = 'student' | 'admin';

export interface Profile {
  id: string;
  name: string;
  email: string;
  phone: string;
  tier: Tier;
  role: Role;
  is_active: boolean;
  is_admin_approved: boolean;
  created_at: string;
}

export interface Video {
  id: string;
  title: string;
  tier: Tier;
  duration: string;
  video_url: string;
  playback_id: string;
  provider: 'cloudflare' | 'firebase' | 'url';
  is_active: boolean;
  created_at: string;
}

export interface Session {
  id: string;
  user_id: string;
  active_token: string;
  device_info: string;
  last_seen: string;
  expires_at: string;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  interest: string;
  query: string;
  created_at: string;
}

export interface Enrollment {
  id: string;
  user_id: string | null;
  name: string;
  email: string;
  phone: string;
  tier: Tier;
  amount_inr: number;
  payment_status: 'pending' | 'confirmed' | 'failed';
  enrolled_at: string;
}
