import { useAuthStore } from '../store/authStore';
import { Video, Lock, ShieldCheck } from 'lucide-react';

type Page = 'landing' | 'login' | 'dashboard' | 'admin' | 'about' | 'elearning';

interface NavProps {
  page: Page;
  onNav: (p: Page) => void;
  onEnroll: () => void;
}

export default function Nav({ page, onNav, onEnroll }: NavProps) {
  const { user, logout } = useAuthStore();
  const isStudent = user && user.role === 'student';
  const approved = user?.is_admin_approved ?? false;

  return (
    <nav
      role="navigation"
      aria-label="Main navigation"
      style={{
        background: 'rgba(8,15,30,0.96)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        borderBottom: '1px solid rgba(255,255,255,0.06)',
        position: 'sticky',
        top: 0,
        zIndex: 500,
        height: 62,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '0 max(1.5rem, env(safe-area-inset-left))',
      }}
    >
      {/* Brand */}
      <button
        onClick={() => onNav(user ? (user.role === 'admin' ? 'admin' : 'dashboard') : 'landing')}
        aria-label="SkillEdge home"
        style={{
          display: 'flex', alignItems: 'center', gap: 10,
          background: 'none', border: 'none', cursor: 'pointer', textDecoration: 'none',
        }}
      >
        <div style={{
          width: 34, height: 34, borderRadius: 8,
          background: 'linear-gradient(135deg,#C8A84B,#8B6B1A)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: "'Cormorant Garamond', serif", fontWeight: 700,
          color: '#080F1E', fontSize: 17, flexShrink: 0,
        }}>S</div>
        <span style={{
          fontFamily: "'Cormorant Garamond', serif", fontWeight: 600,
          color: '#fff', fontSize: 19, lineHeight: 1,
        }}>
          Skill<span style={{ color: '#C8A84B' }}>Edge</span>
        </span>
      </button>

      {/* Links — E-Learning visible to ALL users */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        {!user && (
          <>
            <NavBtn active={page === 'landing'} onClick={() => onNav('landing')}>Home</NavBtn>
            <NavBtn active={page === 'about'} onClick={() => onNav('about')}>About</NavBtn>
            {/* E-Learning button visible to guests */}
            <ELearningBtn active={page === 'elearning'} onClick={() => onNav('elearning')} approved={false} isLoggedIn={false} />
            <NavBtn active={page === 'login'} onClick={() => onNav('login')}>Login</NavBtn>
            <button
              onClick={onEnroll}
              style={{
                background: '#C8A84B', color: '#080F1E',
                fontFamily: "'Outfit', sans-serif", fontWeight: 600, fontSize: 13.5,
                padding: '8px 18px', borderRadius: 50, border: 'none', cursor: 'pointer',
                transition: 'all .18s',
              }}
            >Enroll Now</button>
          </>
        )}
        {user && user.role === 'admin' && (
          <>
            <NavBtn active={page === 'admin'} onClick={() => onNav('admin')}>Admin</NavBtn>
            <ELearningBtn active={page === 'elearning'} onClick={() => onNav('elearning')} approved={false} isLoggedIn={true} />
            <button
              onClick={logout}
              style={{
                background: 'none', border: 'none', color: 'rgba(255,255,255,0.55)',
                fontFamily: "'Outfit', sans-serif", fontSize: 13.5, fontWeight: 400,
                padding: '7px 13px', borderRadius: 7, cursor: 'pointer', display: 'flex',
                alignItems: 'center', gap: 5,
              }}
            >
              <i className="ti ti-logout" aria-hidden="true" /> Logout
            </button>
          </>
        )}
        {isStudent && (
          <>
            <NavBtn active={page === 'dashboard'} onClick={() => onNav('dashboard')}>Dashboard</NavBtn>
            <ELearningBtn active={page === 'elearning'} onClick={() => onNav('elearning')} approved={approved} isLoggedIn={true} />
            <button
              onClick={logout}
              style={{
                background: 'none', border: 'none', color: 'rgba(255,255,255,0.55)',
                fontFamily: "'Outfit', sans-serif", fontSize: 13.5, fontWeight: 400,
                padding: '7px 13px', borderRadius: 7, cursor: 'pointer', display: 'flex',
                alignItems: 'center', gap: 5,
              }}
            >
              <i className="ti ti-logout" aria-hidden="true" /> Logout
            </button>
          </>
        )}
      </div>
    </nav>
  );
}

function ELearningBtn({ active, onClick, approved, isLoggedIn }: { active: boolean; onClick: () => void; approved: boolean; isLoggedIn: boolean }) {
  return (
    <button
      onClick={onClick}
      style={{
        display: 'inline-flex', alignItems: 'center', gap: 7,
        background: active
          ? 'rgba(200,168,75,0.15)'
          : 'rgba(255,255,255,0.06)',
        border: active
          ? '1px solid rgba(200,168,75,0.3)'
          : '1px solid rgba(255,255,255,0.08)',
        color: active ? '#C8A84B' : '#fff',
        fontFamily: "'Outfit', sans-serif", fontSize: 13.5, fontWeight: 600,
        padding: '7px 16px', borderRadius: 10, cursor: 'pointer',
        transition: 'all .18s',
      }}
    >
      <Video size={15} />
      E-Learning
      {isLoggedIn && approved && <ShieldCheck size={13} style={{ color: '#1B9E72' }} />}
      {isLoggedIn && !approved && <Lock size={13} style={{ color: '#C43A2A' }} />}
      {!isLoggedIn && <Lock size={13} style={{ color: 'rgba(255,255,255,0.35)' }} />}
    </button>
  );
}

function NavBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: active ? 'rgba(255,255,255,0.07)' : 'none',
        border: 'none', color: active ? '#fff' : 'rgba(255,255,255,0.55)',
        fontFamily: "'Outfit', sans-serif", fontSize: 13.5, fontWeight: 400,
        padding: '7px 13px', borderRadius: 7, cursor: 'pointer', transition: 'all .18s',
      }}
    >{children}</button>
  );
}
