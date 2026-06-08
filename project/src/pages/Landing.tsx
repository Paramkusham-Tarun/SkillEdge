import { useState } from 'react';
import type { Tier } from '../types';
import { supabase } from '../lib/supabase';
import { fireWebhook } from '../lib/webhook';

interface LandingProps {
  onEnroll: (tier: Tier) => void;
  onLogin: () => void;
  showToast: (msg: string) => void;
}

const plans: { tier: Tier; name: string; amount: number; features: string[]; featured?: boolean }[] = [
  {
    tier: 'Core', name: 'Starter Plan', amount: 1000,
    features: [
      'Basic HR Modules (10 topics)',
      'Weekend Live Classes',
      'Recorded Playback (7 days)',
      'Community Forum Access',
    ],
  },
  {
    tier: 'Premium', name: 'Pro Plan', amount: 2000, featured: true,
    features: [
      'Advanced HR Modules (25 topics)',
      'Resume Building Workshop',
      'Mock Interview Sessions',
      'Lifetime Recorded Playback',
      'Certificate of Completion',
    ],
  },
  {
    tier: 'Ultimate', name: 'Elite Plan', amount: 4000,
    features: [
      'Full HR Suite (50+ topics)',
      '1-on-1 Mentorship Sessions',
      'Job Assistance Program',
      'Live Placement Drives',
      'LinkedIn Profile Review',
      'Priority Support',
    ],
  },
];

export default function Landing({ onEnroll, onLogin, showToast }: LandingProps) {
  const [submitting, setSubmitting] = useState(false);

  async function submitLead() {
    const name  = (document.getElementById('lf-name')  as HTMLInputElement)?.value.trim();
    const phone = (document.getElementById('lf-phone') as HTMLInputElement)?.value.trim();
    const email = (document.getElementById('lf-email') as HTMLInputElement)?.value.trim();
    const interest = (document.getElementById('lf-interest') as HTMLSelectElement)?.value;
    const query = (document.getElementById('lf-query') as HTMLTextAreaElement)?.value.trim();

    if (!name || !phone) { showToast('Please fill in Name and Phone Number.'); return; }

    setSubmitting(true);
    await supabase.from('leads').insert({ name, phone, email, interest, query });
    await fireWebhook('leads', { name, phone, email, interest, query });
    setSubmitting(false);
    showToast('Enquiry submitted! Our team will call you shortly.');
    ['lf-name','lf-phone','lf-email','lf-query'].forEach(id => {
      const el = document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement | null;
      if (el) el.value = '';
    });
  }

  return (
    <div>
      {/* ── HERO ─────────────────────────────────────────────── */}
      <section style={{
        background: '#080F1E', position: 'relative', overflow: 'hidden',
        padding: 'clamp(3rem,8vw,6rem) 1.5rem clamp(3rem,6vw,5rem)',
        textAlign: 'center',
      }}>
        {/* BG gradients */}
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          background: `
            radial-gradient(ellipse 70% 55% at 50% -10%, rgba(200,168,75,.14) 0%, transparent 70%),
            radial-gradient(ellipse 40% 40% at 85% 70%, rgba(200,168,75,.06) 0%, transparent 60%),
            radial-gradient(ellipse 30% 30% at 15% 80%, rgba(40,104,178,.06) 0%, transparent 60%)
          `,
        }} />
        <div style={{
          position: 'absolute', inset: 0, pointerEvents: 'none',
          backgroundImage: `
            linear-gradient(rgba(200,168,75,.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(200,168,75,.04) 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px',
        }} />

        {/* Badge */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 7,
          background: 'rgba(200,168,75,.12)', border: '1px solid rgba(200,168,75,.28)',
          color: '#C8A84B', padding: '6px 16px', borderRadius: 50,
          fontSize: 12.5, fontWeight: 500, letterSpacing: '.03em',
          marginBottom: '1.75rem', position: 'relative', zIndex: 1,
        }}>
          <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#C8A84B', animation: 'pulse-dot 2s infinite' }} />
          India's #1 HR Weekend Training Platform
        </div>

        <h1 className="font-serif" style={{
          fontSize: 'clamp(2.3rem,6vw,4.2rem)', fontWeight: 700, color: '#fff',
          lineHeight: 1.13, maxWidth: 750, margin: '0 auto 1.3rem',
          letterSpacing: '-.01em', position: 'relative', zIndex: 1,
        }}>
          Launch Your <span style={{ color: '#C8A84B' }}>HR Career</span><br />
          in 8 Weeks — Every Weekend
        </h1>

        <p style={{
          color: 'rgba(255,255,255,.50)', fontSize: 'clamp(14.5px,2vw,17px)',
          maxWidth: 520, margin: '0 auto 2.2rem', lineHeight: 1.75, fontWeight: 300,
          position: 'relative', zIndex: 1,
        }}>
          Expert-led sessions in Recruitment, Payroll, Labour Law &amp; Job Placement.
          Designed for working professionals and fresh graduates.
        </p>

        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginBottom: '3rem', position: 'relative', zIndex: 1 }}>
          <button className="btn-gold" onClick={() => {
            document.getElementById('pricing')?.scrollIntoView({ behavior: 'smooth' });
          }}>
            <i className="ti ti-bolt" /> Explore Plans
          </button>
          <button className="btn-ghost" onClick={onLogin}>
            <i className="ti ti-login" /> Student Login
          </button>
        </div>

        {/* Stats */}
        <div style={{
          display: 'flex', justifyContent: 'center', gap: 'clamp(1.5rem,4vw,3.5rem)',
          flexWrap: 'wrap', paddingTop: '2rem',
          borderTop: '1px solid rgba(255,255,255,.08)',
          position: 'relative', zIndex: 1,
        }}>
          {[['4,800+','Students Enrolled'],['94%','Placement Rate'],['120+','Video Modules'],['18','Expert Mentors']].map(([n,l]) => (
            <div key={l}>
              <div className="font-serif" style={{ fontSize: 'clamp(1.6rem,3.5vw,2.4rem)', fontWeight: 700, color: '#C8A84B', lineHeight: 1 }}>{n}</div>
              <div style={{ fontSize: 12, color: 'rgba(255,255,255,.4)', marginTop: 4, fontWeight: 400 }}>{l}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── TRUST BAR ────────────────────────────────────────── */}
      <div style={{
        background: '#0D1629', borderBottom: '1px solid rgba(255,255,255,.06)',
        padding: '.9rem 2rem',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        gap: 'clamp(1rem,3vw,2.5rem)', flexWrap: 'wrap',
      }}>
        {[
          ['ti-shield-check','NSDC Recognised'],
          ['ti-certificate','Industry Certificate'],
          ['ti-device-laptop','100% Online'],
          ['ti-calendar-week','Weekend Batches'],
          ['ti-briefcase','Job Placement Support'],
        ].map(([icon, label]) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 7, fontSize: 12.5, color: 'rgba(255,255,255,.38)', fontWeight: 400, whiteSpace: 'nowrap' }}>
            <i className={`ti ${icon}`} style={{ color: '#C8A84B', fontSize: 15 }} />
            {label}
          </div>
        ))}
      </div>

      {/* ── PRICING ──────────────────────────────────────────── */}
      <section id="pricing" style={{ padding: 'clamp(3rem,6vw,5rem) 0', background: '#F5F0E8' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', padding: '0 max(1.5rem, 3vw)' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.8rem' }}>
            <div className="sec-tag">Pricing Plans</div>
            <h2 className="font-serif" style={{ fontSize: 'clamp(1.7rem,3.5vw,2.7rem)', fontWeight: 700, lineHeight: 1.2, letterSpacing: '-.01em', color: '#080F1E' }}>
              Choose Your Learning Path
            </h2>
            <p style={{ color: '#7A8BAA', fontSize: 15, marginTop: '.5rem', fontWeight: 300 }}>
              All plans include weekend online classes. No hidden fees, ever.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(270px,1fr))', gap: '1.5rem', alignItems: 'stretch' }}>
            {plans.map((p) => (
              <PriceCard key={p.tier} plan={p} onEnroll={onEnroll} />
            ))}
          </div>
        </div>
      </section>

      {/* ── LEAD FORM ────────────────────────────────────────── */}
      <section id="contact" style={{ background: '#0D1629', padding: 'clamp(3rem,6vw,5rem) 0' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', padding: '0 max(1.5rem, 3vw)' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.8rem' }}>
            <div className="sec-tag">Get in Touch</div>
            <h2 className="font-serif" style={{
              fontSize: 'clamp(1.7rem,3.5vw,2.7rem)', fontWeight: 700,
              lineHeight: 1.2, color: '#fff',
            }}>
              Have a Question?<br />We'll Call You Back
            </h2>
            <p style={{ color: 'rgba(255,255,255,.4)', fontSize: 15, marginTop: '.5rem', fontWeight: 300 }}>
              Drop your details — our counsellor will reach out within 2 hours.
            </p>
          </div>

          <div style={{
            background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.09)',
            borderRadius: 28, padding: '2.5rem', maxWidth: 720, margin: '0 auto',
          }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: '1rem' }}>
              {[
                { id:'lf-name',  label:'Full Name *',     type:'text',  placeholder:'Priya Sharma' },
                { id:'lf-phone', label:'Phone Number *',  type:'tel',   placeholder:'+91 98765 43210' },
                { id:'lf-email', label:'Email Address',   type:'email', placeholder:'priya@example.com' },
              ].map(({ id, label, type, placeholder }) => (
                <div key={id} style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <label style={{ fontSize: 12.5, color: 'rgba(255,255,255,.45)', fontWeight: 500 }} htmlFor={id}>{label}</label>
                  <input className="inp-dark" id={id} type={type} placeholder={placeholder} />
                </div>
              ))}

              <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                <label style={{ fontSize: 12.5, color: 'rgba(255,255,255,.45)', fontWeight: 500 }} htmlFor="lf-interest">Interested In</label>
                <select className="inp-dark" id="lf-interest" defaultValue="Premium Plan – ₹2,000">
                  <option>Core Plan – ₹1,000</option>
                  <option>Premium Plan – ₹2,000</option>
                  <option>Ultimate Plan – ₹4,000</option>
                  <option>Just exploring</option>
                </select>
              </div>

              <div style={{ gridColumn: '1 / -1', display: 'flex', flexDirection: 'column', gap: 5 }}>
                <label style={{ fontSize: 12.5, color: 'rgba(255,255,255,.45)', fontWeight: 500 }} htmlFor="lf-query">Your Query</label>
                <textarea className="inp-dark" id="lf-query" placeholder="Tell us what you want to learn…" style={{ resize: 'vertical', minHeight: 90 }} />
              </div>

              <div style={{ gridColumn: '1 / -1' }}>
                <button
                  onClick={submitLead}
                  disabled={submitting}
                  style={{
                    width: '100%', background: '#C8A84B', color: '#080F1E',
                    fontFamily: "'Outfit', sans-serif", fontWeight: 600, fontSize: 15,
                    padding: 13, borderRadius: 50, border: 'none',
                    cursor: submitting ? 'not-allowed' : 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    opacity: submitting ? 0.7 : 1, transition: 'all .2s',
                    boxShadow: '0 4px 18px rgba(200,168,75,.25)',
                  }}
                >
                  <i className="ti ti-send" />
                  {submitting ? 'Sending…' : 'Send Enquiry'}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        background: '#080F1E', borderTop: '1px solid rgba(255,255,255,.06)',
        padding: '1.5rem 2rem', textAlign: 'center', fontSize: 12.5,
        color: 'rgba(255,255,255,.25)',
      }}>
        © 2024 SkillEdge LMS · HR Training &amp; Job Assistance · All rights reserved
      </footer>
    </div>
  );
}

/* ── Price Card sub-component ─────────────────────────────── */
function PriceCard({
  plan,
  onEnroll,
}: {
  plan: { tier: Tier; name: string; amount: number; features: string[]; featured?: boolean };
  onEnroll: (tier: Tier) => void;
}) {
  const featured = plan.featured ?? false;
  return (
    <article style={{
      background: featured ? '#080F1E' : '#FFFDF8',
      borderRadius: 28,
      border: `1.5px solid ${featured ? '#C8A84B' : '#E2D9CC'}`,
      padding: '2rem 1.75rem',
      position: 'relative',
      transition: 'all .3s cubic-bezier(.2,.8,.2,1)',
      boxShadow: featured ? '0 20px 50px rgba(8,15,30,.22),0 0 0 1px rgba(200,168,75,.15)' : undefined,
      display: 'flex',
      flexDirection: 'column',
    }}>
      {featured && (
        <div style={{
          position: 'absolute', top: -14, left: '50%', transform: 'translateX(-50%)',
          background: 'linear-gradient(135deg,#C8A84B,#8B6B1A)', color: '#080F1E',
          fontSize: 11, fontWeight: 700, padding: '4px 16px', borderRadius: 50,
          letterSpacing: '.06em', textTransform: 'uppercase', whiteSpace: 'nowrap',
          boxShadow: '0 4px 12px rgba(200,168,75,.4)',
        }}>Most Popular</div>
      )}
      <div style={{ fontSize: 11.5, fontWeight: 600, color: '#C8A84B', textTransform: 'uppercase', letterSpacing: '.1em', marginBottom: '.4rem' }}>{plan.tier}</div>
      <div className="font-serif" style={{ fontSize: '1.5rem', fontWeight: 700, color: featured ? '#fff' : '#080F1E', marginBottom: '.2rem' }}>{plan.name}</div>
      <div className="font-serif" style={{ fontSize: '3rem', fontWeight: 700, color: featured ? '#fff' : '#080F1E', lineHeight: 1, margin: '1rem 0 .2rem', letterSpacing: '-.02em' }}>
        <span style={{ fontSize: '1.1rem', fontWeight: 400, fontFamily: "'Outfit', sans-serif", verticalAlign: 'super', opacity: .7 }}>₹</span>
        {plan.amount.toLocaleString('en-IN')}
        <span style={{ fontSize: '.9rem', opacity: .5, fontFamily: "'Outfit', sans-serif" }}>/batch</span>
      </div>
      <div style={{ fontSize: 13, color: featured ? 'rgba(255,255,255,.5)' : '#7A8BAA', marginBottom: '1.5rem', fontWeight: 300 }}>Weekend Access · 8 Weeks</div>

      <ul style={{ listStyle: 'none', borderTop: `1px solid ${featured ? 'rgba(255,255,255,.08)' : '#E2D9CC'}`, paddingTop: '1.2rem', marginBottom: '1.5rem', flex: 1 }}>
        {plan.features.map((f) => (
          <li key={f} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '7px 0', borderBottom: `.5px solid ${featured ? 'rgba(255,255,255,.07)' : '#EDE7DC'}` }}>
            <i className="ti ti-check" style={{ color: featured ? '#C8A84B' : '#1B9E72', fontSize: 16, flexShrink: 0, marginTop: 1 }} />
            <span style={{ fontSize: 13.5, color: featured ? '#fff' : '#080F1E', fontWeight: 400, lineHeight: 1.4 }}>{f}</span>
          </li>
        ))}
      </ul>

      <button
        onClick={() => onEnroll(plan.tier)}
        style={{
          width: '100%', padding: 12, borderRadius: 50,
          fontFamily: "'Outfit', sans-serif", fontWeight: 600, fontSize: 14.5,
          cursor: 'pointer', transition: 'all .2s',
          background: featured ? '#C8A84B' : 'transparent',
          color: featured ? '#080F1E' : '#080F1E',
          border: featured ? 'none' : '1.5px solid #E2D9CC',
        }}
      >
        Enroll in {plan.tier}
      </button>
    </article>
  );
}
