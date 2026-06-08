import { LogOut, BookOpen, Zap } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface NavbarProps {
  onUpgrade?: () => void;
  userPlan?: string | null;
}

export default function Navbar({ onUpgrade, userPlan }: NavbarProps) {
  const { user, logout } = useAuth();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 h-16 flex items-center justify-between px-6"
      style={{ background: 'rgba(8,10,20,0.85)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>

      {/* Logo */}
      <div className="flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
          <BookOpen size={16} className="text-white" />
        </div>
        <span className="font-bold text-white text-lg tracking-tight">LearnFlow</span>
      </div>

      {/* Right side */}
      <div className="flex items-center gap-3">
        {userPlan && (
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full"
            style={{
              background: userPlan === 'Premium' ? 'rgba(251,191,36,0.15)' : userPlan === 'Pro' ? 'rgba(99,102,241,0.15)' : 'rgba(255,255,255,0.08)',
              color: userPlan === 'Premium' ? '#fbbf24' : userPlan === 'Pro' ? '#818cf8' : '#94a3b8',
              border: `1px solid ${userPlan === 'Premium' ? 'rgba(251,191,36,0.3)' : userPlan === 'Pro' ? 'rgba(99,102,241,0.3)' : 'rgba(255,255,255,0.1)'}`,
            }}>
            {userPlan} Plan
          </span>
        )}

        {userPlan !== 'Premium' && onUpgrade && (
          <button onClick={onUpgrade}
            className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full transition-all hover:scale-105"
            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff' }}>
            <Zap size={12} />
            Upgrade
          </button>
        )}

        {user && (
          <div className="flex items-center gap-2.5">
            {user.photoURL ? (
              <img src={user.photoURL} alt={user.displayName || 'User'} className="w-8 h-8 rounded-full object-cover ring-2 ring-white/10" />
            ) : (
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold text-white"
                style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                {(user.displayName || user.email || 'U')[0].toUpperCase()}
              </div>
            )}
            <span className="text-sm text-white/70 hidden sm:block">{user.displayName || user.email}</span>
            <button onClick={logout}
              className="p-1.5 rounded-lg text-white/40 hover:text-white/80 hover:bg-white/10 transition-all"
              title="Sign out">
              <LogOut size={15} />
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
