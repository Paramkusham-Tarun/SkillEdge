import { useState, useEffect } from 'react';
import { useAuthStore, TIER_LEVEL } from '../store/authStore';
import { supabase } from '../lib/supabase';
import VideoPlayer from '../components/VideoPlayer';
import type { Video as VideoType } from '../types';
import {
  LayoutDashboard, Video, Calendar, User, LogOut,
  Lock, Play, Clock, ShieldCheck, AlertTriangle,
  BookOpen, TrendingUp, CheckCircle, Star,
} from 'lucide-react';

type Panel = 'overview' | 'elearning' | 'schedule' | 'profile';

interface DashboardProps {
  showToast: (msg: string) => void;
  onNavElearning: () => void;
}

const SCHEDULE = [
  { week: 'Wk 1', title: 'Intro to HR & Talent Acquisition',  time: 'Sat-Sun 10 AM - 4 PM IST' },
  { week: 'Wk 2', title: 'Payroll & Compliance',              time: 'Sat-Sun 10 AM - 4 PM IST' },
  { week: 'Wk 3', title: 'Labour Law & Industrial Relations', time: 'Sat-Sun 10 AM - 4 PM IST' },
  { week: 'Wk 4', title: 'Performance Management Systems',    time: 'Sat-Sun 10 AM - 4 PM IST' },
  { week: 'Wk 5', title: 'Resume Building & Interview Prep',  time: 'Sat-Sun 10 AM - 4 PM IST' },
  { week: 'Wk 6', title: 'HRMS Tools & Technology',           time: 'Sat-Sun 10 AM - 4 PM IST' },
  { week: 'Wk 7', title: 'Mock Interviews & Case Studies',    time: 'Sat-Sun 10 AM - 4 PM IST' },
  { week: 'Wk 8', title: 'Placement Drive & Certification',   time: 'Sat-Sun 10 AM - 4 PM IST' },
];

const NAV_ITEMS: [Panel, typeof LayoutDashboard, string][] = [
  ['overview',  LayoutDashboard, 'Overview'],
  ['elearning', Video,           'E-Learning'],
  ['schedule',  Calendar,        'Schedule'],
  ['profile',   User,            'Profile'],
];

export default function Dashboard({ showToast: _showToast, onNavElearning }: DashboardProps) {
  const { user, logout } = useAuthStore();
  const [panel, setPanel]         = useState<Panel>('overview');
  const [sidebarOpen, setSidebar] = useState(false);
  const [videos, setVideos]       = useState<VideoType[]>([]);
  const [playVideo, setPlayVideo] = useState<VideoType | null>(null);
  const [search, setSearch]       = useState('');

  useEffect(() => {
    if (!user) return;
    supabase.from('videos').select('*').eq('is_active', true).then(({ data }) => {
      if (!data) return;
      const level = TIER_LEVEL[user.tier] ?? 0;
      setVideos(data.filter(v => (TIER_LEVEL[v.tier as keyof typeof TIER_LEVEL] ?? 0) <= level));
    });
  }, [user]);

  if (!user) return null;

  const initials = user.name.split(' ').map((x: string) => x[0]).join('').slice(0, 2).toUpperCase();
  const hr       = new Date().getHours();
  const greet    = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening';
  const approved = user.is_admin_approved;

  const filteredVideos = videos.filter(v =>
    search === '' || v.title.toLowerCase().includes(search.toLowerCase())
  );

  const tierColors: Record<string, { bg: string; text: string; border: string }> = {
    Core:     { bg: 'rgba(27,158,114,0.1)',  text: '#1B9E72', border: 'rgba(27,158,114,0.25)' },
    Premium:  { bg: 'rgba(40,104,178,0.1)',  text: '#2868B2', border: 'rgba(40,104,178,0.25)' },
    Ultimate: { bg: 'rgba(200,168,75,0.1)',  text: '#C8A84B', border: 'rgba(200,168,75,0.25)' },
  };

  const tc = tierColors[user.tier] ?? tierColors.Core;

  return (
    <>
      {sidebarOpen && (
        <div onClick={() => setSidebar(false)} style={{
          position: 'fixed', inset: 0, top: 62,
          background: 'rgba(8,15,30,0.6)', zIndex: 399, backdropFilter: 'blur(4px)',
        }} />
      )}

      <div style={{ display: 'flex', minHeight: 'calc(100vh - 62px)' }}>
        {/* ── SIDEBAR ────────────────────────────────────── */}
        <nav style={{
          width: 250, flexShrink: 0, background: '#080F1E',
          display: 'flex', flexDirection: 'column', overflowY: 'auto',
          borderRight: '1px solid rgba(255,255,255,0.06)',
          ...(typeof window !== 'undefined' && window.innerWidth <= 800 ? {
            position: 'fixed', left: 0, top: 62, bottom: 0, zIndex: 400,
            transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
            transition: 'transform .3s cubic-bezier(.2,.8,.2,1)',
          } : {}),
        }}>
          {/* User card */}
          <div style={{
            padding: '1.5rem', borderBottom: '1px solid rgba(255,255,255,0.06)',
          }}>
            <div style={{
              width: 48, height: 48, borderRadius: 14,
              background: 'linear-gradient(135deg, #C8A84B, #8B6B1A)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, color: '#080F1E', fontSize: 18,
              marginBottom: '.75rem', boxShadow: '0 4px 16px rgba(200,168,75,0.3)',
            }}>{initials}</div>
            <div style={{ color: '#fff', fontWeight: 500, fontSize: 14, marginBottom: 4 }}>{user.name}</div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', marginBottom: 8 }}>{user.email}</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <span style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                background: tc.bg, border: `1px solid ${tc.border}`, color: tc.text,
                padding: '3px 10px', borderRadius: 50, fontSize: 11, fontWeight: 600,
              }}>
                <Star size={11} /> {user.tier}
              </span>
              {approved ? (
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  background: 'rgba(27,158,114,0.12)', border: '1px solid rgba(27,158,114,0.25)',
                  color: '#1B9E72', padding: '3px 10px', borderRadius: 50, fontSize: 11, fontWeight: 600,
                }}>
                  <ShieldCheck size={11} /> Approved
                </span>
              ) : (
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: 4,
                  background: 'rgba(196,58,42,0.1)', border: '1px solid rgba(196,58,42,0.2)',
                  color: '#C43A2A', padding: '3px 10px', borderRadius: 50, fontSize: 11, fontWeight: 600,
                }}>
                  <AlertTriangle size={11} /> Pending
                </span>
              )}
            </div>
          </div>

          {/* Nav items */}
          <div style={{ padding: '.75rem 0', flex: 1 }}>
            {NAV_ITEMS.map(([id, Icon, label]) => {
              const active = panel === id;
              return (
                <div
                  key={id}
                  onClick={() => { setPanel(id); setSidebar(false); }}
                  role="button" tabIndex={0}
                  onKeyDown={e => e.key === 'Enter' && setPanel(id)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12,
                    padding: '11px 1.5rem', cursor: 'pointer',
                    fontSize: 13.5, fontWeight: active ? 500 : 400,
                    transition: 'all .2s',
                    borderLeft: `3px solid ${active ? '#C8A84B' : 'transparent'}`,
                    background: active ? 'rgba(200,168,75,0.08)' : 'transparent',
                    color: active ? '#C8A84B' : 'rgba(255,255,255,0.45)',
                  }}
                >
                  <Icon size={18} style={{ flexShrink: 0 }} />
                  {label}
                  {id === 'elearning' && !approved && (
                    <Lock size={13} style={{ marginLeft: 'auto', color: '#C43A2A' }} />
                  )}
                </div>
              );
            })}

            <div
              onClick={logout}
              role="button" tabIndex={0}
              onKeyDown={e => e.key === 'Enter' && logout()}
              style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '11px 1.5rem', marginTop: '1.5rem',
                color: 'rgba(255,255,255,0.35)', cursor: 'pointer', fontSize: 13.5,
                transition: 'all .2s', borderLeft: '3px solid transparent',
                borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '1rem',
              }}
            >
              <LogOut size={18} /> Logout
            </div>
          </div>
        </nav>

        {/* ── MAIN ───────────────────────────────────────── */}
        <div style={{ flex: 1, overflowY: 'auto', background: '#080F1E', display: 'flex', flexDirection: 'column' }}>
          {/* Top bar */}
          <header style={{
            background: 'rgba(13,22,41,0.8)', backdropFilter: 'blur(16px)',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            padding: '1.25rem 2rem',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            flexWrap: 'wrap', gap: '1rem', position: 'sticky', top: 0, zIndex: 200,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button
                onClick={() => setSidebar(o => !o)}
                aria-label="Toggle navigation"
                className="hamburger"
                style={{
                  display: typeof window !== 'undefined' && window.innerWidth > 800 ? 'none' : 'flex',
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'rgba(255,255,255,0.6)', fontSize: 22, alignItems: 'center',
                }}
              >
                <i className="ti ti-menu-2" />
              </button>
              <div>
                <div className="font-serif" style={{ fontSize: '1.3rem', fontWeight: 600, color: '#fff' }}>
                  {greet}, {user.name.split(' ')[0]}!
                </div>
                <div style={{ fontSize: 12.5, color: 'rgba(255,255,255,0.35)', marginTop: 2, fontWeight: 300 }}>
                  Continue where you left off
                </div>
              </div>
            </div>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              background: tc.bg, border: `1px solid ${tc.border}`, color: tc.text,
              padding: '5px 14px', borderRadius: 50, fontSize: 12.5, fontWeight: 600,
            }}>
              <Star size={13} /> {user.tier} Plan
            </div>
          </header>

          <div style={{ padding: '2rem', flex: 1 }}>
            {/* Quick-nav tabs (desktop) */}
            <div style={{
              display: 'flex', gap: 6, marginBottom: '1.5rem', flexWrap: 'wrap',
            }}>
              {NAV_ITEMS.map(([id, Icon, label]) => {
                const active = panel === id;
                const isElearning = id === 'elearning';
                return (
                  <button
                    key={id}
                    onClick={() => isElearning ? onNavElearning() : setPanel(id)}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 8,
                      padding: '10px 20px', borderRadius: 12,
                      cursor: 'pointer', fontSize: 13.5, fontWeight: active ? 600 : 400,
                      transition: 'all .2s',
                      background: active ? 'rgba(200,168,75,0.15)' : 'rgba(255,255,255,0.04)',
                      color: active ? '#C8A84B' : 'rgba(255,255,255,0.45)',
                      border: active ? '1px solid rgba(200,168,75,0.25)' : '1px solid rgba(255,255,255,0.06)',
                    }}
                  >
                    <Icon size={16} />
                    {label}
                    {id === 'elearning' && !approved && (
                      <Lock size={12} style={{ color: '#C43A2A' }} />
                    )}
                    {id === 'elearning' && approved && (
                      <span style={{
                        width: 6, height: 6, borderRadius: '50%', background: '#1B9E72',
                      }} />
                    )}
                  </button>
                );
              })}
            </div>

            {/* ── OVERVIEW ── */}
            {panel === 'overview' && (
              <div>
                <div style={{
                  display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))',
                  gap: '1rem', marginBottom: '2rem',
                }}>
                  {[
                    { val: String(videos.length), label: 'Modules Available', icon: BookOpen, accent: '#C8A84B' },
                    { val: '3',  label: 'Completed',    icon: CheckCircle, accent: '#1B9E72' },
                    { val: '72%',label: 'Progress',     icon: TrendingUp, accent: '#2868B2' },
                    { val: '2',  label: 'Days to Class',icon: Calendar, accent: '#C8A84B' },
                  ].map(({ val, label, icon: Icon, accent }) => (
                    <div key={label} style={{
                      background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
                      borderRadius: 16, padding: '1.25rem', backdropFilter: 'blur(8px)',
                    }}>
                      <div style={{
                        width: 36, height: 36, borderRadius: 10,
                        background: `${accent}15`, display: 'flex', alignItems: 'center', justifyContent: 'center',
                        marginBottom: '.75rem',
                      }}>
                        <Icon size={18} style={{ color: accent }} />
                      </div>
                      <div className="font-serif" style={{ fontSize: '2rem', fontWeight: 700, color: '#fff', lineHeight: 1 }}>{val}</div>
                      <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.35)', marginTop: 5, fontWeight: 400 }}>{label}</div>
                    </div>
                  ))}
                </div>

                {/* Weekend schedule */}
                <div style={{
                  background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: 16, padding: '1.5rem', backdropFilter: 'blur(8px)',
                }}>
                  <div className="font-serif" style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: 8, color: '#fff' }}>
                    <Calendar size={18} style={{ color: '#C8A84B' }} /> This Weekend's Schedule
                  </div>
                  {[
                    { day: 'SAT', gold: true,  title: 'Recruitment & Selection Process', meta: '10:00 AM - 12:00 PM IST', live: true },
                    { day: 'SAT', gold: false, title: 'Payroll Processing Workshop',       meta: '2:00 PM - 4:00 PM IST', live: false },
                    { day: 'SUN', gold: false, title: 'Labour Law Essentials - Module 3',  meta: '11:00 AM - 1:00 PM IST', live: false },
                  ].map(({ day, gold, title, meta, live }) => (
                    <div key={title} style={{ display: 'flex', gap: '1rem', padding: '.75rem 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                      <div style={{
                        background: gold ? '#C8A84B' : 'rgba(255,255,255,0.06)', color: gold ? '#080F1E' : 'rgba(255,255,255,0.5)',
                        borderRadius: 7, padding: '4px 10px', fontSize: 11.5, fontWeight: 600,
                        alignSelf: 'flex-start', flexShrink: 0, letterSpacing: '.04em',
                        fontFamily: "'JetBrains Mono',monospace",
                      }}>{day}</div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 500, fontSize: 13.5, marginBottom: 3, color: '#fff', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          {title}
                          {live && (
                            <span style={{
                              display: 'inline-flex', alignItems: 'center', gap: 4,
                              background: 'rgba(196,58,42,0.15)', color: '#C43A2A',
                              fontSize: 10.5, fontWeight: 700, padding: '2px 8px', borderRadius: 50, letterSpacing: '.05em',
                            }}>
                              <span className="live-dot" /> LIVE
                            </span>
                          )}
                        </div>
                        <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', fontWeight: 300 }}>
                          <Clock size={11} style={{ verticalAlign: 'middle', marginRight: 4 }} />{meta}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Approval banner */}
                {!approved ? (
                  <div style={{
                    marginTop: '1.5rem', background: 'rgba(196,58,42,0.08)',
                    border: '1px solid rgba(196,58,42,0.2)', borderRadius: 14,
                    padding: '1.25rem', display: 'flex', alignItems: 'flex-start', gap: 12,
                  }}>
                    <AlertTriangle size={20} style={{ color: '#C43A2A', flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 14, color: '#fff', marginBottom: 4 }}>Video Access Pending</div>
                      <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.45)', lineHeight: 1.6 }}>
                        Your E-Learning access is awaiting admin approval. Once approved, all modules for your {user.tier} plan will be unlocked. Contact your batch coordinator if this takes longer than expected.
                      </div>
                    </div>
                  </div>
                ) : (
                  <div
                    onClick={onNavElearning}
                    role="button" tabIndex={0}
                    onKeyDown={e => e.key === 'Enter' && onNavElearning()}
                    style={{
                      marginTop: '1.5rem',
                      background: 'linear-gradient(135deg, rgba(200,168,75,0.12) 0%, rgba(200,168,75,0.04) 100%)',
                      border: '1px solid rgba(200,168,75,0.25)', borderRadius: 16,
                      padding: '1.5rem', cursor: 'pointer', transition: 'all .2s',
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    }}
                    onMouseEnter={e => {
                      (e.currentTarget as HTMLElement).style.borderColor = 'rgba(200,168,75,0.45)';
                      (e.currentTarget as HTMLElement).style.transform = 'translateY(-2px)';
                    }}
                    onMouseLeave={e => {
                      (e.currentTarget as HTMLElement).style.borderColor = 'rgba(200,168,75,0.25)';
                      (e.currentTarget as HTMLElement).style.transform = '';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                      <div style={{
                        width: 52, height: 52, borderRadius: 14,
                        background: 'rgba(200,168,75,0.2)', border: '1px solid rgba(200,168,75,0.3)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <Video size={24} style={{ color: '#C8A84B' }} />
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, fontSize: 15, color: '#fff', marginBottom: 3 }}>Go to E-Learning</div>
                        <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.4)' }}>
                          {videos.length} modules available for your {user.tier} plan
                        </div>
                      </div>
                    </div>
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 6,
                      background: '#C8A84B', color: '#080F1E',
                      padding: '8px 18px', borderRadius: 50, fontSize: 13, fontWeight: 600,
                    }}>
                      <Play size={14} /> Start Learning
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ── E-LEARNING ── */}
            {panel === 'elearning' && (
              <div>
                {/* Search bar */}
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 12, marginBottom: '1.5rem',
                }}>
                  <div style={{ flex: 1, position: 'relative', maxWidth: 480 }}>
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
                    <i className="ti ti-search" style={{
                      position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)',
                      color: 'rgba(255,255,255,0.25)', fontSize: 16,
                    }} />
                  </div>
                  <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.3)' }}>
                    {filteredVideos.length} modules
                  </div>
                </div>

                {!approved ? (
                  /* NOT APPROVED - all videos locked */
                  <div style={{
                    background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
                    borderRadius: 20, padding: '3rem 2rem', textAlign: 'center',
                    backdropFilter: 'blur(8px)',
                  }}>
                    <div style={{
                      width: 64, height: 64, borderRadius: '50%',
                      background: 'rgba(196,58,42,0.1)', border: '1px solid rgba(196,58,42,0.2)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      margin: '0 auto 1.25rem',
                    }}>
                      <Lock size={28} style={{ color: '#C43A2A' }} />
                    </div>
                    <h3 className="font-serif" style={{ fontSize: '1.5rem', fontWeight: 700, color: '#fff', marginBottom: '.5rem' }}>
                      Awaiting Admin Approval
                    </h3>
                    <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.4)', maxWidth: 420, margin: '0 auto', lineHeight: 1.65 }}>
                      Your {user.tier} plan modules are ready, but video access requires explicit approval from your administrator. Contact your batch coordinator or admin to unlock your content.
                    </p>
                  </div>
                ) : filteredVideos.length === 0 ? (
                  <div style={{
                    background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
                    borderRadius: 20, padding: '3rem 2rem', textAlign: 'center',
                  }}>
                    <BookOpen size={40} style={{ color: 'rgba(255,255,255,0.15)', marginBottom: '1rem' }} />
                    <div style={{ color: 'rgba(255,255,255,0.4)', fontSize: 14 }}>No modules available for your tier yet.</div>
                  </div>
                ) : (
                  <div style={{
                    display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))',
                    gap: '1.25rem',
                  }}>
                    {filteredVideos.map(v => (
                      <div
                        key={v.id}
                        onClick={() => setPlayVideo(v)}
                        style={{
                          background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
                          borderRadius: 16, overflow: 'hidden', cursor: 'pointer',
                          transition: 'all .25s cubic-bezier(.2,.8,.2,1)',
                          backdropFilter: 'blur(4px)',
                        }}
                        onMouseEnter={e => {
                          (e.currentTarget as HTMLElement).style.transform = 'translateY(-3px)';
                          (e.currentTarget as HTMLElement).style.boxShadow = '0 12px 32px rgba(0,0,0,0.3)';
                          (e.currentTarget as HTMLElement).style.borderColor = 'rgba(200,168,75,0.2)';
                        }}
                        onMouseLeave={e => {
                          (e.currentTarget as HTMLElement).style.transform = '';
                          (e.currentTarget as HTMLElement).style.boxShadow = '';
                          (e.currentTarget as HTMLElement).style.borderColor = 'rgba(255,255,255,0.06)';
                        }}
                      >
                        {/* Thumbnail */}
                        <div style={{
                          position: 'relative', background: '#0D1629',
                          aspectRatio: '16/9',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                          <div style={{
                            width: 48, height: 48, borderRadius: '50%',
                            background: 'rgba(200,168,75,0.9)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            color: '#080F1E', zIndex: 1,
                            boxShadow: '0 4px 20px rgba(200,168,75,0.4)',
                          }}>
                            <Play size={20} style={{ marginLeft: 2 }} />
                          </div>
                          <div style={{
                            position: 'absolute', top: 10, right: 10,
                            background: 'rgba(8,15,30,0.8)', color: '#C8A84B',
                            fontSize: 10.5, fontWeight: 600, padding: '3px 10px', borderRadius: 50,
                            backdropFilter: 'blur(4px)', border: '1px solid rgba(200,168,75,0.15)',
                          }}>{v.tier}</div>
                        </div>
                        {/* Info */}
                        <div style={{ padding: '1rem' }}>
                          <div style={{ fontWeight: 500, fontSize: 13.5, marginBottom: 6, lineHeight: 1.35, color: '#fff' }}>{v.title}</div>
                          <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', display: 'flex', gap: 12, fontWeight: 300 }}>
                            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                              <Clock size={11} /> {v.duration}
                            </span>
                            <span>{v.created_at?.split('T')[0]}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* ── SCHEDULE ── */}
            {panel === 'schedule' && (
              <div style={{
                background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
                borderRadius: 16, padding: '1.5rem', backdropFilter: 'blur(8px)',
              }}>
                <div className="font-serif" style={{ fontSize: '1.1rem', fontWeight: 600, marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: 8, color: '#fff' }}>
                  <Calendar size={18} style={{ color: '#C8A84B' }} /> Full Batch Schedule
                </div>
                {SCHEDULE.map((s, i) => (
                  <div key={s.week} style={{
                    display: 'flex', gap: '1rem', padding: '.75rem 0',
                    borderBottom: i < SCHEDULE.length - 1 ? '1px solid rgba(255,255,255,0.05)' : 'none',
                  }}>
                    <div style={{
                      background: 'rgba(255,255,255,0.06)', color: 'rgba(255,255,255,0.5)',
                      borderRadius: 7, padding: '4px 10px', fontSize: 11.5, fontWeight: 600,
                      alignSelf: 'flex-start', flexShrink: 0,
                      fontFamily: "'JetBrains Mono',monospace",
                    }}>{s.week}</div>
                    <div>
                      <div style={{ fontWeight: 500, fontSize: 13.5, marginBottom: 3, color: '#fff' }}>{s.title}</div>
                      <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.3)', fontWeight: 300 }}>
                        <Clock size={11} style={{ verticalAlign: 'middle', marginRight: 4 }} />{s.time}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ── PROFILE ── */}
            {panel === 'profile' && (
              <>
                <div style={{
                  background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: 20, padding: '2rem', marginBottom: '1.5rem', backdropFilter: 'blur(8px)',
                }}>
                  <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'flex-start' }}>
                    <div style={{
                      width: 70, height: 70, borderRadius: 16,
                      background: 'linear-gradient(135deg, #C8A84B, #8B6B1A)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, color: '#080F1E', fontSize: 24, flexShrink: 0,
                      boxShadow: '0 8px 24px rgba(200,168,75,0.3)',
                    }}>{initials}</div>
                    <div style={{ flex: 1, minWidth: 180 }}>
                      <div className="font-serif" style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: 3, color: '#fff' }}>{user.name}</div>
                      <div style={{ fontSize: 13, color: 'rgba(255,255,255,0.35)', marginBottom: 12, fontWeight: 300 }}>{user.email}</div>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <span style={{
                          display: 'inline-flex', alignItems: 'center', gap: 6,
                          background: tc.bg, border: `1px solid ${tc.border}`, color: tc.text,
                          padding: '5px 12px', borderRadius: 50, fontSize: 12.5, fontWeight: 600,
                        }}>
                          <Star size={12} /> {user.tier} Plan
                        </span>
                        {approved ? (
                          <span style={{
                            display: 'inline-flex', alignItems: 'center', gap: 5,
                            background: 'rgba(27,158,114,0.12)', border: '1px solid rgba(27,158,114,0.25)',
                            color: '#1B9E72', padding: '5px 12px', borderRadius: 50, fontSize: 12.5, fontWeight: 600,
                          }}>
                            <ShieldCheck size={12} /> Video Access Granted
                          </span>
                        ) : (
                          <span style={{
                            display: 'inline-flex', alignItems: 'center', gap: 5,
                            background: 'rgba(196,58,42,0.1)', border: '1px solid rgba(196,58,42,0.2)',
                            color: '#C43A2A', padding: '5px 12px', borderRadius: 50, fontSize: 12.5, fontWeight: 600,
                          }}>
                            <Lock size={12} /> Video Access Pending
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{
                  background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)',
                  borderRadius: 16, padding: '1.5rem', backdropFilter: 'blur(8px)',
                }}>
                  <div className="font-serif" style={{ fontSize: '1.05rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: 8, color: '#fff' }}>
                    <ShieldCheck size={18} style={{ color: '#C8A84B' }} /> Security Notice
                  </div>
                  <p style={{ fontSize: 13.5, color: 'rgba(255,255,255,0.4)', fontWeight: 300, lineHeight: 1.7 }}>
                    Your account is protected by a <strong style={{ color: '#fff' }}>single-session policy</strong>. Logging in from a new device will automatically terminate all other active sessions. Always sign out after each session.
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Video player */}
      <VideoPlayer video={playVideo} onClose={() => setPlayVideo(null)} adminApproved={approved} />
    </>
  );
}
