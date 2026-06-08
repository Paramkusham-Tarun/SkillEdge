import { useState } from 'react';
import { X, CreditCard, CheckCircle, Lock, Loader } from 'lucide-react';
import type { Plan } from '../../data/videos';

interface PaymentModalProps {
  plan: Plan;
  amount: number;
  onClose: () => void;
  onSuccess: (plan: Plan, amount: number) => void;
}

type Step = 'details' | 'processing' | 'success';

const CARD_BRANDS: Record<string, string> = {
  '4': 'Visa',
  '5': 'Mastercard',
  '3': 'Amex',
  '6': 'Discover',
};

function detectBrand(num: string): string {
  return CARD_BRANDS[num[0]] ?? 'Card';
}

function formatCard(val: string): string {
  return val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
}

function formatExpiry(val: string): string {
  const d = val.replace(/\D/g, '').slice(0, 4);
  return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d;
}

export default function PaymentModal({ plan, amount, onClose, onSuccess }: PaymentModalProps) {
  const [step, setStep] = useState<Step>('details');
  const [card, setCard] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [name, setName] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const e: Record<string, string> = {};
    if (name.trim().length < 2) e.name = 'Enter cardholder name';
    const rawCard = card.replace(/\s/g, '');
    if (rawCard.length < 13) e.card = 'Enter a valid card number';
    const [mm] = expiry.split('/');
    if (expiry.length < 5 || +mm < 1 || +mm > 12) e.expiry = 'Enter valid expiry (MM/YY)';
    if (cvv.length < 3) e.cvv = 'Enter valid CVV';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handlePay = () => {
    if (!validate()) return;
    setStep('processing');
    setTimeout(() => setStep('success'), 2200);
  };

  const planColors: Record<Plan, string> = {
    Basic: 'rgba(99,102,241,0.8)',
    Pro: 'rgba(139,92,246,0.8)',
    Premium: 'rgba(251,191,36,0.8)',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(8px)' }}>
      <div className="relative w-full max-w-md rounded-2xl overflow-hidden"
        style={{ background: '#0e0e1f', border: '1px solid rgba(255,255,255,0.08)', boxShadow: '0 32px 80px rgba(0,0,0,0.6)' }}>

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="flex items-center gap-2.5">
            <CreditCard size={18} style={{ color: planColors[plan] }} />
            <span className="font-semibold text-white">Secure Checkout</span>
          </div>
          {step !== 'processing' && (
            <button onClick={onClose} className="p-1.5 rounded-lg text-white/40 hover:text-white/80 hover:bg-white/10 transition-all">
              <X size={16} />
            </button>
          )}
        </div>

        {/* Order summary pill */}
        <div className="mx-6 mt-5 mb-4 px-4 py-3 rounded-xl flex items-center justify-between"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div>
            <div className="text-xs text-white/40 mb-0.5">Plan selected</div>
            <div className="font-bold text-white">{plan} Plan</div>
          </div>
          <div className="text-right">
            <div className="text-xs text-white/40 mb-0.5">Total</div>
            <div className="font-bold text-lg" style={{ color: planColors[plan] }}>₹{amount.toLocaleString()}</div>
          </div>
        </div>

        {/* Steps */}
        {step === 'details' && (
          <div className="px-6 pb-6 space-y-4">
            <Field label="Cardholder Name" error={errors.name}>
              <input value={name} onChange={e => setName(e.target.value)}
                placeholder="John Doe"
                className="w-full px-3.5 py-2.5 rounded-xl text-sm text-white placeholder-white/25 outline-none focus:ring-2"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', '--tw-ring-color': planColors[plan] } as React.CSSProperties} />
            </Field>

            <Field label="Card Number" error={errors.card}
              right={<span className="text-xs text-white/40">{card ? detectBrand(card.replace(/\s/g, '')) : 'Visa/MC/Amex'}</span>}>
              <input value={card} onChange={e => setCard(formatCard(e.target.value))}
                placeholder="1234 5678 9012 3456" maxLength={19}
                className="w-full px-3.5 py-2.5 rounded-xl text-sm text-white placeholder-white/25 outline-none focus:ring-2 font-mono"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} />
            </Field>

            <div className="grid grid-cols-2 gap-3">
              <Field label="Expiry" error={errors.expiry}>
                <input value={expiry} onChange={e => setExpiry(formatExpiry(e.target.value))}
                  placeholder="MM/YY" maxLength={5}
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm text-white placeholder-white/25 outline-none focus:ring-2"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} />
              </Field>
              <Field label="CVV" error={errors.cvv}>
                <input value={cvv} onChange={e => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="•••" maxLength={4} type="password"
                  className="w-full px-3.5 py-2.5 rounded-xl text-sm text-white placeholder-white/25 outline-none focus:ring-2"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }} />
              </Field>
            </div>

            <div className="flex items-center gap-2 py-2">
              <Lock size={12} className="text-white/30" />
              <span className="text-xs text-white/30">Your payment is encrypted and secured via SSL</span>
            </div>

            <button onClick={handlePay}
              className="w-full py-3.5 rounded-xl font-bold text-sm text-white transition-all hover:scale-[1.02] active:scale-[0.98]"
              style={{ background: `linear-gradient(135deg, #6366f1, #8b5cf6)` }}>
              Pay ₹{amount.toLocaleString()}
            </button>
          </div>
        )}

        {step === 'processing' && (
          <div className="px-6 py-12 flex flex-col items-center gap-4">
            <div className="relative w-16 h-16">
              <div className="absolute inset-0 rounded-full border-2 border-white/10" />
              <div className="absolute inset-0 rounded-full border-2 border-t-indigo-500 animate-spin" />
            </div>
            <div className="text-center">
              <div className="font-semibold text-white mb-1">Processing payment…</div>
              <div className="text-sm text-white/40">Please don't close this window</div>
            </div>
          </div>
        )}

        {step === 'success' && (
          <div className="px-6 py-10 flex flex-col items-center gap-5">
            <div className="w-16 h-16 rounded-full flex items-center justify-center"
              style={{ background: 'rgba(34,197,94,0.15)' }}>
              <CheckCircle size={32} className="text-green-400" />
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-white mb-1">Payment Successful!</div>
              <div className="text-sm text-white/50">You now have access to the <span className="text-white/80 font-medium">{plan} Plan</span></div>
            </div>
            <button onClick={() => onSuccess(plan, amount)}
              className="w-full py-3.5 rounded-xl font-bold text-sm text-white transition-all hover:scale-[1.02]"
              style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
              Start Learning
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function Field({ label, error, right, children }: { label: string; error?: string; right?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label className="text-xs font-medium text-white/50">{label}</label>
        {right}
      </div>
      {children}
      {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
    </div>
  );
}
