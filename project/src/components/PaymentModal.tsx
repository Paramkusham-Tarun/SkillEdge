import { useState, useEffect } from 'react';
import type { Tier } from '../types';
import { supabase } from '../lib/supabase';
import { fireWebhook } from '../lib/webhook';
import { useAuth } from '../context/AuthContext';

interface PaymentModalProps {
  initialTier?: Tier;
  onClose: () => void;
  onSuccess: (tier: Tier, enrollmentData: { name: string; phone: string; email: string }) => void;
}

const PLANS: { tier: Tier; label: string; amount: number; tagline: string }[] = [
  { tier: 'Core',    label: 'Core — Starter Plan',   amount: 1000, tagline: 'Basic HR Modules · Weekend Access · 8 Weeks' },
  { tier: 'Premium', label: 'Premium — Pro Plan',     amount: 2000, tagline: 'Advanced HR + Resume Building · Lifetime Playback' },
  { tier: 'Ultimate',label: 'Ultimate — Elite Plan',  amount: 4000, tagline: 'Full HR Suite · 1-on-1 Mentorship · Job Placement' },
];

const UPI_ID   = import.meta.env.VITE_UPI_VPA ?? 'skilledge@upi';
const MERCHANT = 'SkillEdge LMS';

type Step = 'enroll' | 'pay' | 'done';

export default function PaymentModal({ initialTier, onClose, onSuccess }: PaymentModalProps) {
  const { user: fbUser } = useAuth();
  const [step,     setStep]     = useState<Step>('enroll');
  const [tier,     setTier]     = useState<Tier>(initialTier ?? 'Premium');
  const [paying,   setPaying]   = useState(false);
  const [copied,   setCopied]   = useState(false);

  // Enrollment form fields
  const [fullName, setFullName] = useState('');
  const [phone,    setPhone]    = useState('');
  const [email,    setEmail]    = useState('');
  const [errors,   setErrors]   = useState<Record<string, string>>({});

  // Pre-fill from Firebase Google Auth user
  useEffect(() => {
    if (fbUser) {
      if (fbUser.displayName && !fullName) setFullName(fbUser.displayName);
      if (fbUser.email && !email) setEmail(fbUser.email);
    }
  }, [fbUser?.uid]);

  const plan = PLANS.find(p => p.tier === tier)!;
  // NO GST — flat price is the total
  const total = plan.amount;

  function validateEnrollForm() {
    const e: Record<string, string> = {};
    if (fullName.trim().length < 2) e.name = 'Full name is required';
    const phoneDigits = phone.replace(/\D/g, '');
    if (phoneDigits.length < 7) e.phone = 'Valid phone number is required';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) e.email = 'Valid email address is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  // UPI deep-link
  const upiParams = new URLSearchParams({
    pa: UPI_ID, pn: MERCHANT, am: String(total), cu: 'INR', tn: `SkillEdge ${tier} Enrollment`,
  });
  const upiUri = `upi://pay?${upiParams.toString()}`;
  const qrUrl  = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&color=080F1E&bgcolor=FFFDF8&data=${encodeURIComponent(upiUri)}`;

  function openApp(scheme: string, fallback: string) {
    window.location.href = scheme;
    setTimeout(() => { window.location.href = fallback; }, 1500);
  }

  function copyUpi() {
    navigator.clipboard.writeText(UPI_ID).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000); });
  }

  async function confirmPayment() {
    setPaying(true);
    await supabase.from('enrollments').insert({
      name: fullName.trim(), email: email.trim(), phone: phone.trim(),
      tier, amount_inr: total, payment_status: 'confirmed',
    });
    await fireWebhook(tier, { name: fullName.trim(), email: email.trim(), phone: phone.trim(), tier, amount: total, upi: UPI_ID });
    setPaying(false);
    setStep('done');
    onSuccess(tier, { name: fullName.trim(), phone: phone.trim(), email: email.trim() });
  }

  return (
    <div
      style={{ position: 'fixed', inset: 0, background: 'rgba(8,15,30,0.85)', zIndex: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem', backdropFilter: 'blur(6px)', overflowY: 'auto' }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}
      role="dialog" aria-modal="true"
    >
      <div style={{
        background: '#FFFDF8', borderRadius: 28, maxWidth: 500, width: '100%',
        overflow: 'hidden', boxShadow: '0 24px 60px rgba(8,15,30,0.32)',
        animation: 'fadeUp 0.25s ease both', margin: 'auto',
      }}>
        {/* Header */}
        <div style={{ background: '#080F1E', padding: '1.3rem 1.75rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {(step === 'pay') && (
              <button onClick={() => setStep('enroll')} style={{ background: 'rgba(255,255,255,0.08)', border: 'none', color: 'rgba(255,255,255,0.6)', cursor: 'pointer', width: 28, height: 28, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14 }}>
                <i className="ti ti-arrow-left" />
              </button>
            )}
            <h3 style={{ fontFamily: "'Cormorant Garamond', serif", color: '#fff', fontSize: '1.2rem', fontWeight: 600 }}>
              {step === 'enroll' ? 'Enrollment Details' : step === 'pay' ? 'Complete Payment' : 'Enrollment Confirmed'}
            </h3>
          </div>
          <button onClick={onClose} style={{ background: 'rgba(255,255,255,0.08)', border: 'none', color: 'rgba(255,255,255,0.5)', cursor: 'pointer', width: 30, height: 30, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 15 }} aria-label="Close">
            <i className="ti ti-x" />
          </button>
        </div>

        {/* Step indicator */}
        {step !== 'done' && (
          <div style={{ background: '#0D1629', padding: '10px 1.75rem', display: 'flex', gap: 0, alignItems: 'center' }}>
            {['enroll', 'pay'].map((s, i) => (
              <div key={s} style={{ display: 'flex', alignItems: 'center', flex: 1 }}>
                <div style={{
                  width: 24, height: 24, borderRadius: '50%',
                  background: step === s || (step === 'pay' && s === 'enroll') ? '#C8A84B' : 'rgba(255,255,255,0.1)',
                  color: step === s || (step === 'pay' && s === 'enroll') ? '#080F1E' : 'rgba(255,255,255,0.3)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: 11, fontWeight: 700, flexShrink: 0,
                }}>
                  {step === 'pay' && s === 'enroll' ? <i className="ti ti-check" style={{ fontSize: 12 }} /> : i + 1}
                </div>
                <span style={{ fontSize: 11.5, fontWeight: 500, marginLeft: 6, color: step === s ? '#C8A84B' : 'rgba(255,255,255,0.3)' }}>
                  {s === 'enroll' ? 'Your Details' : 'Pay via UPI'}
                </span>
                {i < 1 && <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.1)', margin: '0 10px' }} />}
              </div>
            ))}
          </div>
        )}

        {/* Body */}
        <div style={{ padding: '1.75rem' }}>

          {/* ── STEP 1: ENROLLMENT FORM ── */}
          {step === 'enroll' && (
            <>
              <p style={{ fontSize: 13, color: '#7A8BAA', marginBottom: '1.25rem', lineHeight: 1.55 }}>
                Please provide your details to proceed with enrollment.
              </p>

              {/* Full Name */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: 12.5, color: '#7A8BAA', fontWeight: 500, marginBottom: 5 }}>
                  Full Name <span style={{ color: '#C43A2A' }}>*</span>
                </label>
                <input className="inp-light" placeholder="Enter your full name" value={fullName} onChange={e => setFullName(e.target.value)} />
                {errors.name && <div style={{ fontSize: 12, color: '#C43A2A', marginTop: 4 }}>{errors.name}</div>}
              </div>

              {/* Phone */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: 12.5, color: '#7A8BAA', fontWeight: 500, marginBottom: 5 }}>
                  Phone Number <span style={{ color: '#C43A2A' }}>*</span>
                </label>
                <input className="inp-light" type="tel" placeholder="Enter your phone number" value={phone} onChange={e => setPhone(e.target.value)} />
                {errors.phone && <div style={{ fontSize: 12, color: '#C43A2A', marginTop: 4 }}>{errors.phone}</div>}
              </div>

              {/* Email */}
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', fontSize: 12.5, color: '#7A8BAA', fontWeight: 500, marginBottom: 5 }}>
                  Email Address <span style={{ color: '#C43A2A' }}>*</span>
                </label>
                <input className="inp-light" type="email" placeholder="Enter your email" value={email} onChange={e => setEmail(e.target.value)} />
                {errors.email && <div style={{ fontSize: 12, color: '#C43A2A', marginTop: 4 }}>{errors.email}</div>}
                {fbUser?.email && <div style={{ fontSize: 11.5, color: '#7A8BAA', marginTop: 4 }}>Pre-filled from your Google account</div>}
              </div>

              {/* Plan selector */}
              <div style={{ marginBottom: '1.25rem' }}>
                <label style={{ display: 'block', fontSize: 12.5, color: '#7A8BAA', fontWeight: 500, marginBottom: 5 }}>
                  Select Plan
                </label>
                <select
                  value={tier} onChange={e => setTier(e.target.value as Tier)}
                  style={{
                    width: '100%', background: '#F5F0E8', border: '1.5px solid #E2D9CC', borderRadius: 10,
                    padding: '10px 14px', color: '#080F1E', fontFamily: "'Outfit', sans-serif",
                    fontSize: 14, fontWeight: 500, outline: 'none', cursor: 'pointer',
                    appearance: 'none',
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='%237A8BAA' viewBox='0 0 16 16'%3E%3Cpath fill-rule='evenodd' d='M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z'/%3E%3C/svg%3E")`,
                    backgroundRepeat: 'no-repeat', backgroundPosition: 'right 14px center', paddingRight: 40,
                  }}
                >
                  {PLANS.map(p => (
                    <option key={p.tier} value={p.tier} style={{ background: '#fff', color: '#080F1E' }}>
                      {p.label} — ₹{p.amount.toLocaleString('en-IN')}
                    </option>
                  ))}
                </select>
                <div style={{ fontSize: 12, color: '#7A8BAA', marginTop: 5, fontWeight: 300 }}>{plan.tagline}</div>
              </div>

              {/* Summary — NO GST, flat price */}
              <div style={{ background: '#080F1E', borderRadius: 14, padding: '1.1rem', marginBottom: '1.25rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 600, color: '#C8A84B', textTransform: 'uppercase', letterSpacing: '.1em', marginBottom: 3 }}>{tier} Plan</div>
                    <div className="font-serif" style={{ color: '#fff', fontSize: '1.1rem', fontWeight: 700 }}>{plan.label.split(' — ')[1]}</div>
                  </div>
                  <div className="font-serif" style={{ color: '#C8A84B', fontSize: '2rem', fontWeight: 700, lineHeight: 1 }}>₹{total.toLocaleString('en-IN')}</div>
                </div>
              </div>

              <button
                onClick={() => { if (validateEnrollForm()) setStep('pay'); }}
                style={{
                  width: '100%', background: '#C8A84B', color: '#080F1E',
                  fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 15,
                  padding: 13, borderRadius: 50, border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  boxShadow: '0 4px 20px rgba(200,168,75,0.35)', transition: 'all .2s',
                }}
              >
                <i className="ti ti-shield-check" /> Proceed to Pay — ₹{total.toLocaleString('en-IN')}
              </button>
            </>
          )}

          {/* ── STEP 2: UPI PAYMENT ── */}
          {step === 'pay' && (
            <>
              {/* Amount banner */}
              <div style={{
                background: 'linear-gradient(135deg, #080F1E 0%, #152035 100%)',
                borderRadius: 14, padding: '1rem 1.25rem', marginBottom: '1.25rem',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              }}>
                <div>
                  <div style={{ fontSize: 12, color: 'rgba(255,255,255,.4)', marginBottom: 3 }}>{tier} Plan</div>
                  <div className="font-serif" style={{ color: '#fff', fontSize: '1.6rem', fontWeight: 700 }}>
                    ₹{total.toLocaleString('en-IN')}
                  </div>
                </div>
                <div style={{ background: 'rgba(200,168,75,.15)', border: '1px solid rgba(200,168,75,.3)', borderRadius: 10, padding: '8px 14px', textAlign: 'center' }}>
                  <div style={{ fontSize: 10.5, color: '#C8A84B', fontWeight: 600, letterSpacing: '.05em', marginBottom: 2 }}>UPI ID</div>
                  <div style={{ fontFamily: "'JetBrains Mono',monospace", color: '#C8A84B', fontSize: 13, fontWeight: 700 }}>{UPI_ID}</div>
                </div>
              </div>

              {/* QR + copy */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.25rem' }}>
                <div style={{ background: '#F5F0E8', borderRadius: 14, padding: '1rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
                  <img src={qrUrl} alt="Scan QR to pay via UPI" width={130} height={130} style={{ borderRadius: 8, display: 'block' }} onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                  <div style={{ fontSize: 11, color: '#7A8BAA', textAlign: 'center', fontWeight: 400 }}>Scan with any UPI app</div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ fontSize: 12.5, color: '#7A8BAA', fontWeight: 500, marginBottom: 2 }}>Pay manually</div>
                  <div style={{ background: '#F5F0E8', borderRadius: 10, padding: '10px 12px', fontFamily: "'JetBrains Mono',monospace", fontSize: 13, fontWeight: 700, color: '#080F1E' }}>{UPI_ID}</div>
                  <button onClick={copyUpi} style={{ background: copied ? '#E6F6F0' : '#EDE7DC', border: 'none', borderRadius: 8, padding: '9px 12px', fontSize: 13, fontWeight: 600, cursor: 'pointer', color: copied ? '#1B9E72' : '#080F1E', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, transition: 'all .2s' }}>
                    <i className={`ti ${copied ? 'ti-check' : 'ti-copy'}`} />{copied ? 'Copied!' : 'Copy UPI ID'}
                  </button>
                  <a href={upiUri} style={{ background: '#080F1E', color: '#C8A84B', borderRadius: 8, padding: '9px 12px', fontSize: 13, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, textDecoration: 'none', transition: 'all .2s' }}>
                    <i className="ti ti-external-link" /> Open UPI App
                  </a>
                </div>
              </div>

              {/* Note */}
              <div style={{ background: '#E6EEF8', borderRadius: 8, padding: '10px 13px', fontSize: 12, color: '#2868B2', display: 'flex', alignItems: 'flex-start', gap: 7, marginBottom: '1.25rem' }}>
                <i className="ti ti-info-circle" style={{ flexShrink: 0, marginTop: 1 }} />
                After paying, click <strong>"Payment Done"</strong> below to confirm. Credentials will be emailed within 2 hours.
              </div>

              {/* Buttons */}
              <div style={{ display: 'flex', gap: 10 }}>
                <button onClick={() => setStep('enroll')} style={{ flex: 1, padding: 12, borderRadius: 50, fontFamily: "'Outfit', sans-serif", fontWeight: 600, fontSize: 14, cursor: 'pointer', border: 'none', background: '#EDE7DC', color: '#080F1E' }}>Back</button>
                <button onClick={confirmPayment} disabled={paying} style={{ flex: 2, padding: 12, borderRadius: 50, fontFamily: "'Outfit', sans-serif", fontWeight: 700, fontSize: 14, cursor: paying ? 'not-allowed' : 'pointer', border: 'none', background: '#C8A84B', color: '#080F1E', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, opacity: paying ? 0.7 : 1, transition: 'all .2s' }}>
                  {paying ? <><i className="ti ti-loader-2" /> Confirming…</> : <><i className="ti ti-check" /> Payment Done</>}
                </button>
              </div>
            </>
          )}

          {/* ── STEP 3: SUCCESS ── */}
          {step === 'done' && (
            <div style={{ textAlign: 'center', padding: '1rem 0' }}>
              <div style={{ width: 68, height: 68, borderRadius: '50%', background: '#E6F6F0', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.2rem', fontSize: 28, color: '#1B9E72' }}>
                <i className="ti ti-check" />
              </div>
              <h3 className="font-serif" style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '.5rem' }}>
                You're Enrolled!
              </h3>
              <p style={{ fontSize: 13.5, color: '#7A8BAA', lineHeight: 1.65, fontWeight: 300, marginBottom: '1.75rem' }}>
                <strong style={{ color: '#080F1E' }}>{fullName}</strong>, your <strong style={{ color: '#080F1E' }}>{tier} Plan</strong> enrollment is confirmed.<br />
                Login credentials will be emailed within <strong style={{ color: '#080F1E' }}>2 hours</strong>.
              </p>
              <button onClick={onClose} style={{ width: '100%', background: '#C8A84B', color: '#080F1E', fontFamily: "'Outfit', sans-serif", fontWeight: 600, fontSize: 15, padding: 13, borderRadius: 50, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                <i className="ti ti-arrow-right" /> Done
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
