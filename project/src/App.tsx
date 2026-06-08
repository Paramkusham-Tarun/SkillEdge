import { useState, useEffect } from 'react';
import { useAuthStore } from './store/authStore';
import Nav from './components/Nav';
import Toast from './components/Toast';
import PaymentModal from './components/PaymentModal';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ELearning from './pages/ELearning';
import Admin from './pages/Admin';
import About from './pages/About';
import { useToast } from './hooks/useToast';
import type { Tier } from './types';

type Page = 'landing' | 'login' | 'dashboard' | 'admin' | 'about' | 'elearning';

export default function App() {
  const { user } = useAuthStore();
  const toast = useToast();

  const [page,     setPage]     = useState<Page>('landing');
  const [payModal, setPayModal] = useState<{ initialTier?: Tier } | null>(null);

  // Security hardening — disable right-click and DevTools shortcuts
  useEffect(() => {
    if (import.meta.env.VITE_SECURITY_HARDENING !== 'false') {
      const noContext = (e: MouseEvent) => e.preventDefault();
      const noKeys    = (e: KeyboardEvent) => {
        const blocked =
          e.key === 'F12' ||
          (e.ctrlKey && e.shiftKey && ['I','J','C','K'].includes(e.key.toUpperCase())) ||
          (e.ctrlKey && e.key.toLowerCase() === 'u') ||
          (e.metaKey && e.altKey && ['i','j'].includes(e.key.toLowerCase()));
        if (blocked) e.preventDefault();
      };
      document.addEventListener('contextmenu', noContext);
      document.addEventListener('keydown', noKeys);
      return () => {
        document.removeEventListener('contextmenu', noContext);
        document.removeEventListener('keydown', noKeys);
      };
    }
  }, []);

  // Redirect after auth state changes
  useEffect(() => {
    if (user && page === 'login') {
      setPage(user.role === 'admin' ? 'admin' : 'dashboard');
    }
    if (!user && (page === 'dashboard' || page === 'admin')) {
      setPage('login');
    }
  }, [user]);

  function nav(p: Page) {
    if (p === 'dashboard' && !user) { setPage('login'); return; }
    if (p === 'admin' && (!user || user.role !== 'admin')) { setPage('login'); return; }
    setPage(p);
    window.scrollTo(0, 0);
  }

  function afterLogin() {
    if (!user) return;
    setPage(user.role === 'admin' ? 'admin' : 'dashboard');
  }

  return (
    <>
      <Nav
        page={page}
        onNav={nav}
        onEnroll={() => setPayModal({})}
      />

      {page === 'landing' && (
        <Landing
          onEnroll={(tier) => setPayModal({ initialTier: tier })}
          onLogin={() => nav('login')}
          showToast={toast.show}
        />
      )}

      {page === 'about' && <About onExplorePlans={() => { nav('landing'); setTimeout(() => document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' }), 300); }} />}

      {page === 'login' && (
        <Login
          onSuccess={afterLogin}
          onCancel={() => nav('landing')}
          showToast={toast.show}
        />
      )}

      {page === 'dashboard' && (
        <Dashboard showToast={toast.show} onNavElearning={() => nav('elearning')} />
      )}

      {page === 'elearning' && (
        <ELearning
          showToast={toast.show}
          onEnroll={() => setPayModal({})}
          onLogin={() => nav('login')}
        />
      )}

      {page === 'admin' && (
        <Admin showToast={toast.show} />
      )}

      {payModal && (
        <PaymentModal
          initialTier={payModal.initialTier}
          onClose={() => setPayModal(null)}
          onSuccess={(tier, _enrollmentData) => {
            toast.show(`${tier} enrollment confirmed! Credentials arrive via email within 2 hours.`);
          }}
        />
      )}

      <Toast msg={toast.msg} visible={toast.visible} />
    </>
  );
}
