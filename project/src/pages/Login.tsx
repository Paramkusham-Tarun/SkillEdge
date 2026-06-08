import { useState } from 'react';
import { useAuthStore } from '../store/authStore';

type Role = 'student' | 'admin';

interface LoginProps {
  onSuccess: () => void;
  onCancel: () => void;
  showToast: (msg: string) => void;
}

const ADMIN_EMAIL = import.meta.env.ADMIN_EMAIL ?? 'admin@skilledge.com';

export default function Login({ onSuccess, onCancel, showToast }: LoginProps) {
  const [role, setRole]     = useState<Role>('student');
  const [email, setEmail]   = useState('');
  const [pass,  setPass]    = useState('');
  const [err,   setErr]     = useState('');
  const { login, loading }  = useAuthStore();

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr('');

    if (!email || !pass) { setErr('Please enter your email and password.'); return; }

    if (role === 'admin' && email.toLowerCase() !== ADMIN_EMAIL.toLowerCase()) {
      setErr('Access denied. Authorised admin email required.');
      return;
    }

    const { error } = await login(email.trim().toLowerCase(), pass);
    if (error) { setErr(error); return; }

    showToast('Welcome back!');
    onSuccess();
  }

  return (
    <div style={{
      minHeight: 'calc(100vh - 62px)', background: '#080F1E',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: '2rem', position: 'relative', overflow: 'hidden',
    }}>
      {/* BG */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none',
        background: 'radial-gradient(ellipse 60% 50% at 50% 30%, rgba(200,168,75,.1) 0%, transparent 70%)',
      }} />

      <div style={{
        background: '#FFFDF8', borderRadius: 28,
        maxWidth: 400, width: '100%',
        padding: '2.5rem 2.2rem',
        boxShadow: '0 20px 50px rgba(8,15,30,0.22)',
        position: 'relative', zIndex: 1,
      }}>
        {/* Cancel / close */}
        <button
          onClick={onCancel}
          aria-label="Close login"
          style={{
            position: 'absolute', top: 16, right: 16,
            background: '#EDE7DC', border: 'none', cursor: 'pointer',
            width: 32, height: 32, borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#7A8BAA', fontSize: 16, transition: 'all .18s',
          }}
          onMouseEnter={e => { (e.currentTarget as HTMLElement).style.background = '#E2D9CC'; (e.currentTarget as HTMLElement).style.color = '#080F1E'; }}
          onMouseLeave={e => { (e.currentTarget as HTMLElement).style.background = '#EDE7DC'; (e.currentTarget as HTMLElement).style.color = '#7A8BAA'; }}
        >
          <i className="ti ti-x" />
        </button>

        {/* Logo */}
        <div style={{
          width: 50, height: 50, borderRadius: 12,
          background: 'linear-gradient(135deg,#C8A84B,#8B6B1A)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, color: '#080F1E', fontSize: 20,
          margin: '0 auto 1.4rem',
        }}>S</div>

        <h2 className="font-serif" style={{ textAlign: 'center', fontSize: '1.75rem', fontWeight: 700, marginBottom: '.25rem' }}>
          Welcome Back
        </h2>
        <p style={{ textAlign: 'center', color: '#7A8BAA', fontSize: 13.5, marginBottom: '1.8rem', fontWeight: 300 }}>
          Sign in to access your learning portal
        </p>

        {/* Role tabs */}
        <div style={{
          display: 'flex', background: '#EDE7DC', borderRadius: 10, padding: 3, gap: 3, marginBottom: '1.5rem',
        }} role="tablist">
          {(['student', 'admin'] as Role[]).map((r) => (
            <button
              key={r}
              role="tab" aria-selected={role === r}
              onClick={() => { setRole(r); setErr(''); }}
              style={{
                flex: 1, padding: '8px 12px', borderRadius: 7,
                fontFamily: "'Outfit', sans-serif", fontSize: 13, fontWeight: 500,
                cursor: 'pointer', border: 'none',
                background: role === r ? '#FFFDF8' : 'transparent',
                color: role === r ? '#080F1E' : '#7A8BAA',
                boxShadow: role === r ? '0 2px 8px rgba(8,15,30,.10)' : 'none',
                transition: 'all .18s',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              }}
            >
              <i className={`ti ${r === 'student' ? 'ti-user' : 'ti-shield-lock'}`} />
              {r.charAt(0).toUpperCase() + r.slice(1)}
            </button>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={submit}>
          <div style={{ marginBottom: '1rem' }}>
            <label style={{ display: 'block', fontSize: 12.5, color: '#7A8BAA', fontWeight: 500, marginBottom: 5 }} htmlFor="login-email">
              Email Address
            </label>
            <input
              className="inp-light"
              id="login-email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder={role === 'admin' ? 'admin@skilledge.com' : 'student@example.com'}
              autoComplete="email"
              required
            />
          </div>

          <div style={{ marginBottom: '.3rem' }}>
            <label style={{ display: 'block', fontSize: 12.5, color: '#7A8BAA', fontWeight: 500, marginBottom: 5 }} htmlFor="login-pass">
              Password
            </label>
            <input
              className="inp-light"
              id="login-pass"
              type="password"
              value={pass}
              onChange={e => setPass(e.target.value)}
              placeholder="••••••••"
              autoComplete="current-password"
              required
            />
          </div>

          {/* Hint */}
          <div style={{
            display: 'flex', alignItems: 'flex-start', gap: 8,
            background: '#EDE7DC', borderRadius: 7, padding: '11px 13px',
            fontSize: 12, color: '#7A8BAA', marginTop: '.3rem', lineHeight: 1.55,
          }}>
            <i className="ti ti-info-circle" style={{ color: '#C8A84B', fontSize: 15, flexShrink: 0, marginTop: 1 }} />
            {role === 'admin'
              ? 'Admin login enforces a single active session. Unauthorised emails are denied.'
              : 'Use credentials provisioned by your admin. Contact your batch coordinator for access.'}
          </div>

          {/* Error */}
          {err && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: '#FCEAE8', color: '#C43A2A', borderRadius: 7,
              padding: '10px 13px', fontSize: 13, marginTop: '.8rem',
            }} role="alert">
              <i className="ti ti-alert-circle" />
              {err}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%', marginTop: '1.5rem', background: '#080F1E', color: '#fff',
              fontFamily: "'Outfit', sans-serif", fontWeight: 600, fontSize: 15,
              padding: 13, borderRadius: 50, border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all .2s', opacity: loading ? 0.7 : 1,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
            }}
          >
            {loading
              ? <><i className="ti ti-loader-2" /> Signing In…</>
              : <>Sign In <i className="ti ti-arrow-right" /></>}
          </button>
        </form>
      </div>
    </div>
  );
}
