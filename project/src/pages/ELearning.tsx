import { useState, useEffect } from 'react';
import { useAuthStore, TIER_LEVEL } from '../store/authStore';
import { supabase } from '../lib/supabase';
import VideoPlayer from '../components/VideoPlayer';
import type { Video as VideoType, Tier } from '../types';
import {
  Video, Lock, Play, Clock, Search, ShieldCheck, BookOpen,
  LogIn, CreditCard, CheckCircle,
} from 'lucide-react';

interface ELearningProps {
  showToast: (msg: string) => void;
  onEnroll: () => void;
  onLogin: () => void;
}

type UserTier = 'guest' | 'pending' | 'approved';

const TIER_LABELS: Record<string, string> = {
  Core: 'Core — Starter',
  Premium: 'Premium — Pro',
  Ultimate: 'Ultimate — Elite',
};

export default function ELearning({ showToast: _showToast, onEnroll, onLogin }: ELearningProps) {
  const { user } = useAuthStore();
  const [allVideos, setAllVideos] = useState<VideoType[]>([]);
  const [search, setSearch]       = useState('');
  const [playVideo, setPlayVideo] = useState<VideoType | null>(null);
  const [tierFilter, setTierFilter] = useState<Tier | 'All'>('All');

  // Fetch all active videos (visible to everyone as curriculum outline)
  useEffect(() => {
    supabase.from('videos').select('*').eq('is_active', true).then(({ data }) => {
      if (data) setAllVideos(data as VideoType[]);
    });
  }, []);

  // Determine user tier: guest / pending / approved
  const userTier: UserTier = !user ? 'guest' : (user.is_admin_approved ? 'approved' : 'pending');

  // For logged-in users, only show videos matching their plan tier
  // For guests, show all videos as a curriculum preview
  const visibleVideos = allVideos.filter(v => {
    if (!user) return true; // guests see everything as preview
    const level = TIER_LEVEL[user.tier] ?? 0;
    return (TIER_LEVEL[v.tier as keyof typeof TIER_LEVEL] ?? 0) <= level;
  });

  const filteredVideos = visibleVideos.filter(v => {
    const matchSearch = search === '' || v.title.toLowerCase().includes(search.toLowerCase());
    const matchTier = tierFilter === 'All' || v.tier === tierFilter;
    return matchSearch && matchTier;
  });

  const tierColors: Record<string, { bg: string; text: string; border: string }> = {
    Core:     { bg: 'rgba(27,158,114,0.1)',  text: '#1B9E72', border: 'rgba(27,158,114,0.25)' },
    Premium:  { bg: 'rgba(40,104,178,0.1)',  text: '#2868B2', border: 'rgba(40,104,178,0.25)' },
    Ultimate: { bg: 'rgba(200,168,75,0.1)',  text: '#C8A84B', border: 'rgba(200,168,75,0.25)' },
  };

  const canPlay = userTier === 'approved';

  return (
    <div style={{ minHeight: 'calc(100vh - 62px)', background: '#080F1E' }}>
      {/* Page header */}
      <div style={{
        background: 'rgba(13,22,41,0.6)', backdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        padding: '1.5rem 2rem',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        flexWrap: 'wrap', gap: '1rem',
      }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
            <Video size={22} style={{ color: '#C8A84B' }} />
            <h1 className="font-serif" style={{ fontSize: '1.5rem', fontWeight: 700, color: '#fff', lineHeight: 1 }}>
              E-Learning Classroom
            </h1>
          </div>
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.35)', fontWeight: 300 }}>
            {userTier === 'guest'
              ? 'Browse our curriculum — enroll to unlock access'
              : `${filteredVideos.length} modules for your ${user!.tier} plan`}
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          {userTier === 'guest' && (
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              background: 'rgba(200,168,75,0.1)', border: '1px solid rgba(200,168,75,0.2)',
              color: '#C8A84B', padding: '6px 14px', borderRadius: 50, fontSize: 12.5, fontWeight: 600,
            }}>
              <Lock size={14} /> Preview Mode
            </span>
          )}
          {userTier === 'pending' && (
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              background: 'rgba(200,168,75,0.1)', border: '1px solid rgba(200,168,75,0.25)',
              color: '#C8A84B', padding: '6px 14px', borderRadius: 50, fontSize: 12.5, fontWeight: 600,
            }}>
              <CheckCircle size={14} /> Payment Received — Awaiting Verification
            </span>
          )}
          {userTier === 'approved' && (
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              background: 'rgba(27,158,114,0.12)', border: '1px solid rgba(27,158,114,0.25)',
              color: '#1B9E72', padding: '6px 14px', borderRadius: 50, fontSize: 12.5, fontWeight: 600,
            }}>
              <ShieldCheck size={14} /> Fully Unlocked
            </span>
          )}
        </div>
      </div>

      <div style={{ padding: '2rem', maxWidth: 1200, margin: '0 auto' }}>
        {/* Search + filter */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <div style={{ flex: 1, position: 'relative', minWidth: 200, maxWidth: 480 }}>
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search modules..."
              style={{
                width: '100%', padding: '10px 14px 10px 40px',
                background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
                borderRadius: 12, color: '#fff', fontSize: 14,
                outline: 'none', fontFamily: "'Outfit', sans-serif",
                transition: 'border .2s',
              }}
              onFocus={e => { e.currentTarget.style.borderColor = 'rgba(200,168,75,0.4)'; }}
              onBlur={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; }}
            />
            <Search size={16} style={{
              position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
              color: 'rgba(255,255,255,0.25)',
            }} />
          </div>
          {/* Tier filter pills */}
          <div style={{ display: 'flex', gap: 6 }}>
            {(['All', 'Core', 'Premium', 'Ultimate'] as const).map(t => (
              <button
                key={t}
                onClick={() => setTierFilter(t)}
                style={{
                  padding: '7px 14px', borderRadius: 10, border: 'none', cursor: 'pointer',
                  fontSize: 12.5, fontWeight: tierFilter === t ? 600 : 400,
                  transition: 'all .15s',
                  background: tierFilter === t ? 'rgba(200,168,75,0.15)' : 'rgba(255,255,255,0.04)',
                  color: tierFilter === t ? '#C8A84B' : 'rgba(255,255,255,0.4)',
                }}
              >
                {t === 'All' ? 'All Plans' : TIER_LABELS[t]}
              </button>
            ))}
          </div>
          <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)' }}>
            {filteredVideos.length} modules
          </div>
        </div>

        {/* Tier 1: Guest CTA banner */}
        {userTier === 'guest' && (
          <div style={{
            background: 'linear-gradient(135deg, rgba(200,168,75,0.08) 0%, rgba(200,168,75,0.03) 100%)',
            border: '1px solid rgba(200,168,75,0.2)', borderRadius: 14,
            padding: '1.5rem', marginBottom: '1.5rem',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            flexWrap: 'wrap', gap: '1rem',
          }}>
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
              <Lock size={22} style={{ color: '#C8A84B', flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontWeight: 600, fontSize: 15, color: '#fff', marginBottom: 4 }}>
                  Explore Our Curriculum
                </div>
                <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', lineHeight: 1.6 }}>
                  Browse all course modules below. Sign up and enroll to unlock full video access and start learning.
                </div>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button
                onClick={onLogin}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 7,
                  background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.12)',
                  color: '#fff', padding: '9px 18px', borderRadius: 10,
                  fontSize: 13, fontWeight: 600, cursor: 'pointer', transition: 'all .18s',
                }}
              >
                <LogIn size={15} /> Sign In
              </button>
              <button
                onClick={onEnroll}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 7,
                  background: '#C8A84B', border: 'none',
                  color: '#080F1E', padding: '9px 18px', borderRadius: 10,
                  fontSize: 13, fontWeight: 700, cursor: 'pointer', transition: 'all .18s',
                  boxShadow: '0 4px 16px rgba(200,168,75,0.3)',
                }}
              >
                <CreditCard size={15} /> Sign Up / Enroll to Unlock
              </button>
            </div>
          </div>
        )}

        {/* Tier 2: Pending admin verification banner */}
        {userTier === 'pending' && (
          <div style={{
            background: 'rgba(200,168,75,0.06)',
            border: '1px solid rgba(200,168,75,0.2)', borderRadius: 14,
            padding: '1.25rem', marginBottom: '1.5rem',
            display: 'flex', alignItems: 'flex-start', gap: 12,
          }}>
            <CheckCircle size={20} style={{ color: '#C8A84B', flexShrink: 0, marginTop: 2 }} />
            <div>
              <div style={{ fontWeight: 600, fontSize: 14, color: '#fff', marginBottom: 4 }}>
                Payment Received — Access Will Be Unlocked Shortly
              </div>
              <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', lineHeight: 1.6 }}>
                Your {user!.tier} plan payment has been confirmed. Video playback requires admin verification before it can be activated.
                This typically happens within a few hours. You can see all your modules below in the meantime.
              </div>
            </div>
          </div>
        )}

        {/* Video grid — visible to everyone but locked for Tier 1 & 2 */}
        {filteredVideos.length === 0 ? (
          <div style={{
            background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: 20, padding: '3rem 2rem', textAlign: 'center',
          }}>
            <BookOpen size={40} style={{ color: 'rgba(255,255,255,0.15)', marginBottom: '1rem' }} />
            <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14 }}>No modules match your search.</div>
          </div>
        ) : (
          <div style={{
            display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))',
            gap: '1.25rem',
          }}>
            {filteredVideos.map(v => {
              const tc = tierColors[v.tier] ?? tierColors.Core;
              const locked = !canPlay;
              return (
                <div
                  key={v.id}
                  onClick={() => { if (canPlay) setPlayVideo(v); }}
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: `1px solid ${locked ? 'rgba(200,168,75,0.12)' : 'rgba(255,255,255,0.06)'}`,
                    borderRadius: 16, overflow: 'hidden',
                    cursor: canPlay ? 'pointer' : 'default',
                    transition: 'all .25s cubic-bezier(.2,.8,.2,1)',
                    opacity: locked ? 0.88 : 1,
                    position: 'relative',
                  }}
                  onMouseEnter={e => {
                    if (canPlay) {
                      (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)';
                      (e.currentTarget as HTMLElement).style.boxShadow = '0 12px 32px rgba(0,0,0,0.3)';
                      (e.currentTarget as HTMLElement).style.borderColor = 'rgba(200,168,75,0.2)';
                    }
                  }}
                  onMouseLeave={e => {
                    if (canPlay) {
                      (e.currentTarget as HTMLElement).style.transform = '';
                      (e.currentTarget as HTMLElement).style.boxShadow = '';
                      (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.06)';
                    }
                  }}
                >
                  {/* Thumbnail area */}
                  <div style={{
                    position: 'relative', background: '#0D1629',
                    aspectRatio: '16/9',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    overflow: 'hidden',
                  }}>
                    {canPlay ? (
                      <div style={{
                        width: 48, height: 48, borderRadius: '50%',
                        background: 'rgba(200,168,75,0.9)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#080F1E', zIndex: 1,
                        boxShadow: '0 4px 20px rgba(200,168,75,0.4)',
                      }}>
                        <Play size={20} style={{ marginLeft: 2 }} />
                      </div>
                    ) : (
                      /* Lock overlay for Tier 1 (guest) and Tier 2 (pending) */
                      <div style={{
                        position: 'absolute', inset: 0,
                        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                        background: 'rgba(8,15,30,0.7)',
                        backdropFilter: 'blur(3px)',
                        gap: 8, zIndex: 2,
                      }}>
                        <div style={{
                          width: 44, height: 44, borderRadius: '50%',
                          background: userTier === 'guest'
                            ? 'rgba(200,168,75,0.12)'
                            : 'rgba(200,168,75,0.12)',
                          border: userTier === 'guest'
                            ? '1px solid rgba(200,168,75,0.25)'
                            : '1px solid rgba(200,168,75,0.25)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          <Lock size={20} style={{ color: userTier === 'guest' ? '#C8A84B' : '#C8A84B' }} />
                        </div>
                        <span style={{
                          fontSize: 10.5, fontWeight: 600,
                          color: userTier === 'guest' ? 'rgba(200,168,75,0.7)' : 'rgba(200,168,75,0.7)',
                          letterSpacing: '.04em', textTransform: 'uppercase',
                        }}>
                          {userTier === 'guest' ? 'Enroll to Unlock' : 'Pending Verification'}
                        </span>
                      </div>
                    )}

                    {/* Tier badge */}
                    <div style={{
                      position: 'absolute', top: 10, right: 10,
                      background: 'rgba(8,15,30,0.8)', color: tc.text,
                      fontSize: 10.5, fontWeight: 600, padding: '3px 10px', borderRadius: 50,
                      backdropFilter: 'blur(4px)', border: `1px solid ${tc.border}`,
                      zIndex: 3,
                    }}>{v.tier}</div>
                  </div>

                  {/* Info */}
                  <div style={{ padding: '1rem' }}>
                    <div style={{
                      fontWeight: 500, fontSize: 13.5, marginBottom: 6, lineHeight: 1.35,
                      color: canPlay ? '#fff' : 'rgba(255,255,255,0.6)',
                    }}>{v.title}</div>
                    <div style={{
                      fontSize: 12, color: 'rgba(255,255,255,0.3)', display: 'flex', gap: 12, fontWeight: 300,
                    }}>
                      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Clock size={11} /> {v.duration}
                      </span>
                      <span>{v.created_at?.split('T')[0]}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Video player — only opens when admin approved (Tier 3) */}
      <VideoPlayer video={playVideo} onClose={() => setPlayVideo(null)} adminApproved={canPlay} />
    </div>
  );
}
