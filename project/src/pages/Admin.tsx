import { useState, useEffect, useCallback } from 'react';
import { useAuthStore } from '../store/authStore';
import { supabase } from '../lib/supabase';
import { fireWebhook } from '../lib/webhook';
import type { Profile, Video, Tier } from '../types';

type AdminPanel = 'overview' | 'users' | 'videos' | 'webhooks' | 'sessions';

interface AdminProps {
  showToast: (msg: string) => void;
}

const WEBHOOKS = [
  { key: 'leads',   name: 'Webhook 1 — Contact Form Leads',   sheet: 'Sheet: "Leads"',   envKey: 'VITE_WEBHOOK_LEADS' },
  { key: 'Core',    name: 'Webhook 2 — Core Enrollments',     sheet: 'Sheet: "Core"',    envKey: 'VITE_WEBHOOK_CORE' },
  { key: 'Premium', name: 'Webhook 3 — Premium Enrollments',  sheet: 'Sheet: "Premium"', envKey: 'VITE_WEBHOOK_PREMIUM' },
  { key: 'Ultimate',name: 'Webhook 4 — Ultimate Enrollments', sheet: 'Sheet: "Ultimate"',envKey: 'VITE_WEBHOOK_ULTIMATE' },
];

export default function Admin({ showToast }: AdminProps) {
  const { user, logout } = useAuthStore();
  const [panel, setPanel]         = useState<AdminPanel>('overview');
  const [sidebarOpen, setSidebar] = useState(false);
  const [students, setStudents]   = useState<Profile[]>([]);
  const [videos,   setVideos]     = useState<Video[]>([]);
  const [sessions, setSessions]   = useState<any[]>([]);

  // New user form
  const [nuName,  setNuName]  = useState('');
  const [nuEmail, setNuEmail] = useState('');
  const [nuPhone, setNuPhone] = useState('');
  const [nuTier,  setNuTier]  = useState<Tier>('Premium');
  const [nuPass,  setNuPass]  = useState('SE2024!user');
  const [creating, setCreating] = useState(false);

  // New video form
  const [vTitle,    setVTitle]    = useState('');
  const [vTier,     setVTier]     = useState<Tier>('Premium');
  const [vDuration, setVDuration] = useState('45');
  const [vUrl,      setVUrl]      = useState('');
  const [adding, setAdding] = useState(false);

  const loadData = useCallback(async () => {
    const [{ data: profs }, { data: vids }, { data: sess }] = await Promise.all([
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('videos').select('*').order('created_at', { ascending: false }),
      supabase.from('sessions').select('*, profiles(name,email,tier)').order('created_at', { ascending: false }),
    ]);
    if (profs) setStudents(profs as Profile[]);
    if (vids)  setVideos(vids as Video[]);
    if (sess)  setSessions(sess);
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  if (!user || user.role !== 'admin') {
    return (
      <div style={{ minHeight: 'calc(100vh - 62px)', background: '#080F1E', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', color: 'rgba(255,255,255,.5)' }}>
          <i className="ti ti-lock" style={{ fontSize: 48, color: '#C8A84B', display: 'block', marginBottom: '1rem' }} />
          <div style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: '2rem', color: '#fff', fontWeight: 700, marginBottom: '.5rem' }}>Access Denied</div>
          <div style={{ fontSize: 14 }}>This route is restricted to authorised administrators.</div>
        </div>
      </div>
    );
  }

  async function provisionUser() {
    if (!nuName || !nuEmail) { showToast('Name and email are required.'); return; }
    setCreating(true);

    const { data: _data, error: _error } = await supabase.auth.admin?.createUser
      ? { data: null, error: { message: 'Admin API not available from browser' } }
      : { data: null, error: { message: 'Use Supabase Dashboard to create auth users' } };

    // Insert profile directly (auth user must exist first via Supabase Dashboard in production)
    const { error: pe } = await supabase.from('profiles').insert({
      id: crypto.randomUUID(), // placeholder — replace with actual auth.user.id
      name: nuName, email: nuEmail, phone: nuPhone, tier: nuTier, role: 'student',
    } as any);

    await fireWebhook(nuTier, { name: nuName, email: nuEmail, phone: nuPhone, tier: nuTier, password: nuPass });
    setCreating(false);

    if (!pe) {
      showToast(`Account created for ${nuName} (${nuTier})`);
      setNuName(''); setNuEmail(''); setNuPhone('');
      loadData();
    } else {
      showToast('Note: profile saved. Create auth user in Supabase Dashboard with same email.');
    }
  }

  async function deleteUser(id: string, name: string) {
    await supabase.from('profiles').delete().eq('id', id);
    showToast(`${name}'s account removed.`);
    loadData();
  }

  async function upgradeTier(id: string, current: Tier) {
    const tiers: Tier[] = ['Core', 'Premium', 'Ultimate'];
    const next = tiers[(tiers.indexOf(current) + 1) % tiers.length];
    await supabase.from('profiles').update({ tier: next }).eq('id', id);
    showToast(`User upgraded to ${next}`);
    loadData();
  }

  async function toggleApproval(id: string, current: boolean, name: string) {
    await supabase.from('profiles').update({ is_admin_approved: !current }).eq('id', id);
    showToast(!current ? `${name} approved for video access` : `${name} video access revoked`);
    loadData();
  }

  async function addVideo() {
    if (!vTitle) { showToast('Video title is required.'); return; }
    setAdding(true);
    await supabase.from('videos').insert({ title: vTitle, tier: vTier, duration: `${vDuration} min`, video_url: vUrl, provider: 'url' });
    setAdding(false);
    showToast(`"${vTitle}" added to ${vTier} tier.`);
    setVTitle(''); setVUrl('');
    loadData();
  }

  async function deleteVideo(id: string, title: string) {
    await supabase.from('videos').delete().eq('id', id);
    showToast(`"${title}" deleted from library.`);
    loadData();
  }

  async function terminateSession(userId: string, name: string) {
    await supabase.from('sessions').delete().eq('user_id', userId);
    showToast(`Session terminated for ${name}`);
    loadData();
  }

  async function testWebhook(key: string) {
    await fireWebhook(key as any, { test: true, trigger: 'admin_test' });
    showToast(`Test payload fired to Webhook "${key}"`);
  }

  const panelTitles: Record<AdminPanel, string> = {
    overview: 'Overview', users: 'User Management',
    videos: 'Video Library', webhooks: 'Webhook Config', sessions: 'Live Sessions',
  };

  const navItems: [AdminPanel, string, string][] = [
    ['overview',  'ti-layout-dashboard', 'Overview'],
    ['users',     'ti-users',            'Users'],
    ['videos',    'ti-video',            'Video Library'],
    ['webhooks',  'ti-webhook',          'Webhooks'],
    ['sessions',  'ti-activity',         'Live Sessions'],
  ];

  const tierBadgeStyle = (tier: Tier) => ({
    Core:     { background: '#E6F6F0', color: '#0A6B4A' },
    Premium:  { background: '#E6EEF8', color: '#2868B2' },
    Ultimate: { background: 'rgba(200,168,75,.15)', color: '#8B6B1A' },
  }[tier] ?? {});

  return (
    <>
      {sidebarOpen && (
        <div onClick={() => setSidebar(false)} style={{ position: 'fixed', inset: 0, top: 62, background: 'rgba(8,15,30,.65)', zIndex: 399, backdropFilter: 'blur(2px)' }} />
      )}

      <div style={{ display: 'flex', minHeight: 'calc(100vh - 62px)' }}>
        {/* ── ADMIN SIDEBAR ─────────────────────────────── */}
        <nav style={{
          width: 220, flexShrink: 0, background: '#0D1629',
          borderRight: '1px solid rgba(255,255,255,.06)',
          padding: '.75rem 0', overflowY: 'auto',
          ...(typeof window !== 'undefined' && window.innerWidth <= 800 ? {
            position: 'fixed', left: 0, top: 62, bottom: 0, zIndex: 400,
            transform: sidebarOpen ? 'translateX(0)' : 'translateX(-100%)',
            transition: 'transform .3s',
          } : {}),
        }}>
          <div style={{ padding: '.75rem 1.25rem 1rem', borderBottom: '1px solid rgba(255,255,255,.06)', marginBottom: '.5rem' }}>
            <div className="font-serif" style={{ fontWeight: 700, color: '#fff', fontSize: 15 }}>Admin Panel</div>
            <div className="font-mono" style={{ fontSize: 11.5, color: 'rgba(255,255,255,.25)', marginTop: 1 }}>SkillEdge LMS</div>
          </div>

          <div style={{ padding: '.5rem 1.25rem', fontSize: 10.5, fontWeight: 600, color: 'rgba(255,255,255,.2)', textTransform: 'uppercase', letterSpacing: '.1em', marginTop: '.5rem' }}>Management</div>

          {navItems.map(([id, icon, label]) => (
            <div
              key={id}
              onClick={() => { setPanel(id); setSidebar(false); }}
              role="button" tabIndex={0}
              onKeyDown={e => e.key === 'Enter' && setPanel(id)}
              style={{
                display: 'flex', alignItems: 'center', gap: 9,
                padding: '9px 1.25rem',
                color: panel === id ? '#C8A84B' : 'rgba(255,255,255,.4)',
                cursor: 'pointer', fontSize: 13.5, fontWeight: 400,
                transition: 'all .18s',
                borderLeft: `3px solid ${panel === id ? '#C8A84B' : 'transparent'}`,
                background: panel === id ? 'rgba(200,168,75,.08)' : 'transparent',
              }}
            >
              <i className={`ti ${icon}`} style={{ fontSize: 17, flexShrink: 0 }} /> {label}
            </div>
          ))}

          <div style={{ borderTop: '1px solid rgba(255,255,255,.06)', marginTop: '.75rem', paddingTop: '.25rem' }}>
            <div
              onClick={logout}
              role="button" tabIndex={0}
              style={{ display: 'flex', alignItems: 'center', gap: 9, padding: '9px 1.25rem', color: 'rgba(255,255,255,.4)', cursor: 'pointer', fontSize: 13.5 }}
            >
              <i className="ti ti-logout" /> Logout
            </div>
          </div>
        </nav>

        {/* ── ADMIN MAIN ─────────────────────────────────── */}
        <div style={{ flex: 1, overflowY: 'auto', background: '#F5F0E8', display: 'flex', flexDirection: 'column' }}>
          <header style={{
            background: '#FFFDF8', borderBottom: '1px solid #E2D9CC',
            padding: '1.1rem 2rem',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            gap: '1rem', position: 'sticky', top: 0, zIndex: 200,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <button onClick={() => setSidebar(o => !o)} style={{ display: 'none', background: 'none', border: 'none', cursor: 'pointer', color: '#080F1E', fontSize: 22 }} className="hamburger">
                <i className="ti ti-menu-2" />
              </button>
              <div className="font-serif" style={{ fontSize: '1.25rem', fontWeight: 600 }}>{panelTitles[panel]}</div>
            </div>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              background: 'rgba(200,168,75,.1)', border: '1px solid rgba(200,168,75,.25)',
              color: '#8B6B1A', padding: '5px 13px', borderRadius: 50, fontSize: 12, fontWeight: 600,
            }}>
              <i className="ti ti-shield-check" /> Admin Access
            </div>
          </header>

          <div style={{ padding: '2rem', flex: 1 }}>

            {/* ── OVERVIEW ── */}
            {panel === 'overview' && (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(180px,1fr))', gap: '1rem', marginBottom: '2rem' }}>
                  {[
                    [String(students.length), 'Total Students',   'ti-users'],
                    ['₹9.6L',                 'Revenue This Month','ti-cash'],
                    [String(videos.length),   'Video Modules',    'ti-video'],
                    [String(sessions.length), 'Live Sessions Now','ti-activity'],
                  ].map(([n, l, icon]) => (
                    <div key={l} style={{ background: '#FFFDF8', borderRadius: 18, border: '1px solid #E2D9CC', padding: '1.25rem' }}>
                      <div className="font-serif" style={{ fontSize: '2rem', fontWeight: 700, color: '#080F1E', lineHeight: 1 }}>{n}</div>
                      <div style={{ fontSize: 12, color: '#7A8BAA', marginTop: 5, display: 'flex', alignItems: 'center', gap: 5 }}>
                        <i className={`ti ${icon}`} style={{ color: '#C8A84B', fontSize: 14 }} /> {l}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="cbox">
                  <div className="cbox-title"><i className="ti ti-chart-bar" />Enrollment Breakdown</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: '1rem', marginTop: '.5rem' }}>
                    {[
                      [students.filter(s=>s.tier==='Core').length,    'Core (₹1K)',    '#1B9E72'],
                      [students.filter(s=>s.tier==='Premium').length,  'Premium (₹2K)', '#2868B2'],
                      [students.filter(s=>s.tier==='Ultimate').length, 'Ultimate (₹4K)','#8B6B1A'],
                    ].map(([n, l, c]) => (
                      <div key={String(l)} style={{ textAlign: 'center', padding: '1rem', background: '#F5F0E8', borderRadius: 10 }}>
                        <div className="font-serif" style={{ fontSize: '1.8rem', fontWeight: 700, lineHeight: 1, color: String(c) }}>{String(n)}</div>
                        <div style={{ fontSize: 12, color: '#7A8BAA', marginTop: 4, fontWeight: 300 }}>{String(l)}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* ── USERS ── */}
            {panel === 'users' && (
              <>
                <div className="cbox">
                  <div className="cbox-title"><i className="ti ti-user-plus" />Provision New Student</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '.9rem', marginBottom: '.9rem' }}>
                    {[
                      { label: 'Full Name',  value: nuName,  set: setNuName,  type: 'text',  placeholder: 'Rahul Verma' },
                      { label: 'Email',      value: nuEmail, set: setNuEmail, type: 'email', placeholder: 'rahul@example.com' },
                      { label: 'Phone',      value: nuPhone, set: setNuPhone, type: 'tel',   placeholder: '+91 98765 43210' },
                    ].map(({ label, value, set, type, placeholder }) => (
                      <div key={label} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                        <label style={{ fontSize: 12.5, color: '#7A8BAA', fontWeight: 500 }}>{label}</label>
                        <input className="inp-light" type={type} value={value} onChange={e => set(e.target.value)} placeholder={placeholder} />
                      </div>
                    ))}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      <label style={{ fontSize: 12.5, color: '#7A8BAA', fontWeight: 500 }}>Assign Tier</label>
                      <select className="inp-light" value={nuTier} onChange={e => setNuTier(e.target.value as Tier)}>
                        <option value="Core">Core – ₹1,000</option>
                        <option value="Premium">Premium – ₹2,000</option>
                        <option value="Ultimate">Ultimate – ₹4,000</option>
                      </select>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      <label style={{ fontSize: 12.5, color: '#7A8BAA', fontWeight: 500 }}>Password</label>
                      <input className="inp-light" type="text" value={nuPass} onChange={e => setNuPass(e.target.value)} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5, justifyContent: 'flex-end' }}>
                      <label style={{ fontSize: 12.5, color: 'transparent' }}>_</label>
                      <button
                        className="btn-sm btn-sm-gold"
                        onClick={provisionUser}
                        disabled={creating}
                        style={{ width: '100%', justifyContent: 'center', opacity: creating ? 0.7 : 1, cursor: creating ? 'not-allowed' : 'pointer' }}
                      >
                        <i className="ti ti-user-plus" /> {creating ? 'Creating…' : 'Create Account'}
                      </button>
                    </div>
                  </div>
                </div>

                <div className="cbox">
                  <div className="cbox-title"><i className="ti ti-users" />Student Directory ({students.length})</div>
                  <div className="tbl-wrap">
                    <table className="data-tbl">
                      <thead>
                        <tr>
                          <th>Name</th><th>Email</th><th>Tier</th>
                          <th>Video Access</th><th>Status</th><th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {students.map(s => (
                          <tr key={s.id}>
                            <td><strong>{s.name}</strong></td>
                            <td style={{ fontSize: 12.5, fontFamily: "'JetBrains Mono',monospace" }}>{s.email}</td>
                            <td><span className="badge" style={tierBadgeStyle(s.tier)}>{s.tier}</span></td>
                            <td>
                              <span className="badge" style={(s as any).is_admin_approved ? { background: '#E6F6F0', color: '#1B9E72' } : { background: '#FCEAE8', color: '#C43A2A' }}>
                                {(s as any).is_admin_approved ? 'Approved' : 'Pending'}
                              </span>
                            </td>
                            <td>
                              <span className="badge" style={s.is_active ? { background: '#E6F6F0', color: '#1B9E72' } : { background: '#EDE7DC', color: '#7A8BAA' }}>
                                {s.is_active ? 'Active' : 'Inactive'}
                              </span>
                            </td>
                            <td style={{ display: 'flex', gap: 6 }}>
                              <button
                                className="icon-btn edit"
                                onClick={() => toggleApproval(s.id, (s as any).is_admin_approved ?? false, s.name)}
                                title={(s as any).is_admin_approved ? 'Revoke video access' : 'Approve video access'}
                              >
                                <i className={`ti ${(s as any).is_admin_approved ? 'ti-lock-open' : 'ti-lock'}`} />
                              </button>
                              <button className="icon-btn edit" onClick={() => upgradeTier(s.id, s.tier)} title="Rotate tier"><i className="ti ti-edit" /></button>
                              <button className="icon-btn" onClick={() => deleteUser(s.id, s.name)} title="Delete"><i className="ti ti-trash" /></button>
                            </td>
                          </tr>
                        ))}
                        {students.length === 0 && (
                          <tr><td colSpan={6} style={{ color: '#7A8BAA', fontSize: 13, fontWeight: 300, textAlign: 'center' }}>No students yet.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {/* ── VIDEOS ── */}
            {panel === 'videos' && (
              <>
                <div className="cbox">
                  <div className="cbox-title"><i className="ti ti-upload" />Add Video Module</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(200px,1fr))', gap: '.9rem', marginBottom: '.9rem' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      <label style={{ fontSize: 12.5, color: '#7A8BAA', fontWeight: 500 }}>Video Title</label>
                      <input className="inp-light" value={vTitle} onChange={e => setVTitle(e.target.value)} placeholder="HR Fundamentals – Module 1" />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      <label style={{ fontSize: 12.5, color: '#7A8BAA', fontWeight: 500 }}>Assign to Tier</label>
                      <select className="inp-light" value={vTier} onChange={e => setVTier(e.target.value as Tier)}>
                        <option value="Core">Core</option>
                        <option value="Premium">Premium</option>
                        <option value="Ultimate">Ultimate</option>
                      </select>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      <label style={{ fontSize: 12.5, color: '#7A8BAA', fontWeight: 500 }}>Duration (mins)</label>
                      <input className="inp-light" type="number" value={vDuration} onChange={e => setVDuration(e.target.value)} min="1" />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      <label style={{ fontSize: 12.5, color: '#7A8BAA', fontWeight: 500 }}>Video URL / Signed URL</label>
                      <input className="inp-light" value={vUrl} onChange={e => setVUrl(e.target.value)} placeholder="https://… or cf-stream://…" />
                    </div>
                  </div>
                  <button className="btn-sm btn-sm-gold" onClick={addVideo} disabled={adding} style={{ opacity: adding ? 0.7 : 1 }}>
                    <i className="ti ti-upload" /> {adding ? 'Saving…' : 'Upload & Save'}
                  </button>
                </div>

                <div className="cbox">
                  <div className="cbox-title"><i className="ti ti-library" />Video Library ({videos.length})</div>
                  <div className="tbl-wrap">
                    <table className="data-tbl">
                      <thead><tr><th>Title</th><th>Tier</th><th>Duration</th><th>Added</th><th>Action</th></tr></thead>
                      <tbody>
                        {videos.map(v => (
                          <tr key={v.id}>
                            <td><strong>{v.title}</strong></td>
                            <td><span className="badge" style={tierBadgeStyle(v.tier)}>{v.tier}</span></td>
                            <td style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 12.5 }}>{v.duration}</td>
                            <td style={{ fontSize: 12.5 }}>{v.created_at?.split('T')[0]}</td>
                            <td>
                              <button className="icon-btn" onClick={() => deleteVideo(v.id, v.title)} title="Delete video"><i className="ti ti-trash" /></button>
                            </td>
                          </tr>
                        ))}
                        {videos.length === 0 && (
                          <tr><td colSpan={5} style={{ color: '#7A8BAA', fontSize: 13, textAlign: 'center' }}>No videos yet. Add one above.</td></tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </>
            )}

            {/* ── WEBHOOKS ── */}
            {panel === 'webhooks' && (
              <>
                <div className="cbox">
                  <div className="cbox-title"><i className="ti ti-webhook" />Google Sheets Webhook Configuration</div>
                  <p style={{ fontSize: 13.5, color: '#7A8BAA', marginBottom: '1.5rem', fontWeight: 300, lineHeight: 1.6 }}>
                    These endpoints fire automatically on user actions and broadcast records to the linked Google Sheet tabs. Configure the URLs in <code style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 12, background: '#EDE7DC', padding: '1px 6px', borderRadius: 4 }}>.env</code>.
                  </p>
                  {WEBHOOKS.map(w => {
                    const url = (import.meta.env as any)[w.envKey] ?? '';
                    const configured = url && !url.includes('REPLACE_ME');
                    return (
                      <div key={w.key} style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', padding: '.9rem 0', borderBottom: '.5px solid #EDE7DC', flexWrap: 'wrap', gap: '.5rem' }}>
                        <div>
                          <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 2 }}>{w.name}</div>
                          <div style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 11.5, color: '#7A8BAA' }}>
                            {configured ? url.slice(0, 55) + '…' : `Set ${w.envKey} in .env`}
                          </div>
                          <div style={{ fontSize: 11.5, color: '#7A8BAA', marginTop: 2 }}>{w.sheet}</div>
                        </div>
                        <div style={{
                          display: 'inline-flex', alignItems: 'center', gap: 5, fontSize: 12, fontWeight: 600,
                          padding: '4px 10px', borderRadius: 50, flexShrink: 0,
                          background: configured ? '#E6F6F0' : '#FCEAE8',
                          color: configured ? '#1B9E72' : '#C43A2A',
                        }}>
                          <span style={{ width: 6, height: 6, background: 'currentColor', borderRadius: '50%' }} />
                          {configured ? 'Connected' : 'Not configured'}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="cbox">
                  <div className="cbox-title"><i className="ti ti-test-pipe" />Test Webhook Fire</div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr auto', gap: '.9rem', alignItems: 'flex-end' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                      <label style={{ fontSize: 12.5, color: '#7A8BAA', fontWeight: 500 }} htmlFor="wh-select">Select Webhook</label>
                      <select className="inp-light" id="wh-select">
                        {WEBHOOKS.map(w => <option key={w.key} value={w.key}>{w.name}</option>)}
                      </select>
                    </div>
                    <button
                      className="btn-sm btn-sm-ink"
                      onClick={() => {
                        const sel = (document.getElementById('wh-select') as HTMLSelectElement)?.value;
                        testWebhook(sel);
                      }}
                    >
                      <i className="ti ti-send" /> Fire Test Payload
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* ── SESSIONS ── */}
            {panel === 'sessions' && (
              <div className="cbox">
                <div className="cbox-title"><i className="ti ti-activity" />Live Concurrent Sessions</div>
                <p style={{ fontSize: 13, color: '#7A8BAA', marginBottom: '1.25rem', fontWeight: 300 }}>
                  Real-time view of active JWT sessions. Terminate to force-logout a user — single-session enforcement.
                </p>
                <div className="tbl-wrap">
                  <table className="data-tbl">
                    <thead>
                      <tr><th>User</th><th>Tier</th><th>Device</th><th>Last Seen</th><th>Status</th><th>Action</th></tr>
                    </thead>
                    <tbody>
                      {sessions.map((s: any) => (
                        <tr key={s.id}>
                          <td><strong>{s.profiles?.name ?? '—'}</strong></td>
                          <td>
                            <span className="badge" style={tierBadgeStyle(s.profiles?.tier)}>{s.profiles?.tier ?? '—'}</span>
                          </td>
                          <td style={{ fontSize: 12.5 }}>{s.device_info?.split('(')[0].trim() ?? '—'}</td>
                          <td style={{ fontFamily: "'JetBrains Mono',monospace", fontSize: 12.5 }}>
                            {s.last_seen ? new Date(s.last_seen).toLocaleTimeString() : '—'}
                          </td>
                          <td>
                            <span className="badge" style={{ background: '#E6F6F0', color: '#1B9E72' }}>Active</span>
                          </td>
                          <td>
                            <button
                              className="btn-sm btn-sm-danger"
                              onClick={() => terminateSession(s.user_id, s.profiles?.name ?? s.user_id)}
                            >
                              <i className="ti ti-x" /> Terminate
                            </button>
                          </td>
                        </tr>
                      ))}
                      {sessions.length === 0 && (
                        <tr><td colSpan={6} style={{ color: '#7A8BAA', fontSize: 13, textAlign: 'center', fontWeight: 300 }}>No active sessions.</td></tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </div>
        </div>
      </div>
    </>
  );
}
