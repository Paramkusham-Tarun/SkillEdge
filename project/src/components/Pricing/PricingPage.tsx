import { useState } from 'react';
import { Check, Zap, Star, Crown } from 'lucide-react';
import type { Plan } from '../../data/videos';
import PaymentModal from './PaymentModal';
import { useAuth } from '../../context/AuthContext';
import { supabase } from '../../lib/supabase';

interface PricingPageProps {
  currentPlan?: Plan | null;
  onPlanActivated: (plan: Plan) => void;
}

interface PlanConfig {
  id: Plan;
  name: string;
  price: number;
  icon: React.ReactNode;
  tagline: string;
  color: string;
  gradient: string;
  border: string;
  features: string[];
  highlight?: boolean;
}

const PLANS: PlanConfig[] = [
  {
    id: 'Basic',
    name: 'Basic',
    price: 999,
    icon: <Zap size={20} />,
    tagline: 'Perfect to get started',
    color: '#818cf8',
    gradient: 'linear-gradient(135deg, #4f46e5, #6366f1)',
    border: 'rgba(99,102,241,0.3)',
    features: [
      '4 foundation video courses',
      'HTML, CSS & JavaScript basics',
      'Git & GitHub fundamentals',
      'Lifetime access',
      'Certificate of completion',
    ],
  },
  {
    id: 'Pro',
    name: 'Pro',
    price: 2499,
    icon: <Star size={20} />,
    tagline: 'For serious developers',
    color: '#a78bfa',
    gradient: 'linear-gradient(135deg, #7c3aed, #8b5cf6)',
    border: 'rgba(139,92,246,0.4)',
    highlight: true,
    features: [
      'Everything in Basic',
      '4 advanced framework courses',
      'React, TypeScript & Node.js',
      'Tailwind CSS mastery',
      'Priority support',
      'Project-based learning',
    ],
  },
  {
    id: 'Premium',
    name: 'Premium',
    price: 4999,
    icon: <Crown size={20} />,
    tagline: 'The complete experience',
    color: '#fbbf24',
    gradient: 'linear-gradient(135deg, #d97706, #f59e0b)',
    border: 'rgba(251,191,36,0.4)',
    features: [
      'Everything in Pro',
      '4 expert-level courses',
      'Next.js, Docker & Kubernetes',
      'System Design & AWS Cloud',
      '1-on-1 mentorship sessions',
      'Career placement assistance',
      'All future courses included',
    ],
  },
];

export default function PricingPage({ currentPlan, onPlanActivated }: PricingPageProps) {
  const { user } = useAuth();
  const [selected, setSelected] = useState<PlanConfig | null>(null);

  const handleSuccess = async (plan: Plan, amount: number) => {
    if (!user) return;
    await supabase.from('user_plans').upsert({
      firebase_uid: user.uid,
      user_email: user.email ?? '',
      user_name: user.displayName ?? '',
      purchased_plan: plan,
      amount_paid: amount,
      payment_status: 'Success',
    }, { onConflict: 'firebase_uid' });
    setSelected(null);
    onPlanActivated(plan);
  };

  const PLAN_ORDER: Record<Plan, number> = { Basic: 1, Pro: 2, Premium: 3 };
  const userPlanLevel = currentPlan ? PLAN_ORDER[currentPlan] : 0;

  return (
    <>
      <div className="min-h-screen pt-20 pb-16 px-4"
        style={{ background: 'linear-gradient(135deg, #08080f 0%, #0e0e1f 50%, #080f20 100%)' }}>

        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-6"
            style={{ background: 'rgba(99,102,241,0.12)', border: '1px solid rgba(99,102,241,0.25)', color: '#818cf8' }}>
            <Zap size={12} />
            Choose your learning path
          </div>
          <h1 className="text-4xl font-bold text-white mb-4 leading-tight">
            Invest in your<br />
            <span style={{ background: 'linear-gradient(135deg, #6366f1, #a78bfa)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>developer career</span>
          </h1>
          <p className="text-white/50 text-lg">Unlock expert courses, projects and mentorship at one simple price.</p>
        </div>

        {/* Cards */}
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-6 items-stretch">
          {PLANS.map(plan => {
            const owned = PLAN_ORDER[plan.id] <= userPlanLevel;
            const current = plan.id === currentPlan;

            return (
              <div key={plan.id}
                className="relative rounded-2xl flex flex-col overflow-hidden transition-all hover:-translate-y-1"
                style={{
                  background: plan.highlight ? 'rgba(139,92,246,0.06)' : 'rgba(255,255,255,0.03)',
                  border: `1px solid ${plan.highlight ? plan.border : 'rgba(255,255,255,0.07)'}`,
                  boxShadow: plan.highlight ? `0 0 40px rgba(139,92,246,0.12)` : 'none',
                }}>

                {plan.highlight && (
                  <div className="absolute top-0 left-0 right-0 h-0.5"
                    style={{ background: plan.gradient }} />
                )}

                {plan.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <div className="text-xs font-bold px-3 py-1 rounded-full"
                      style={{ background: plan.gradient, color: '#fff' }}>
                      Most Popular
                    </div>
                  </div>
                )}

                <div className="p-7 flex flex-col flex-1">
                  {/* Icon + name */}
                  <div className="flex items-center gap-3 mb-5">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center"
                      style={{ background: `rgba(${plan.id === 'Basic' ? '99,102,241' : plan.id === 'Pro' ? '139,92,246' : '251,191,36'},0.15)` }}>
                      <span style={{ color: plan.color }}>{plan.icon}</span>
                    </div>
                    <div>
                      <div className="font-bold text-white">{plan.name}</div>
                      <div className="text-xs text-white/40">{plan.tagline}</div>
                    </div>
                  </div>

                  {/* Price */}
                  <div className="mb-6">
                    <span className="text-4xl font-bold text-white">₹{plan.price.toLocaleString()}</span>
                    <span className="text-white/40 text-sm ml-1">/ lifetime</span>
                  </div>

                  {/* Features */}
                  <ul className="space-y-3 flex-1 mb-8">
                    {plan.features.map((f, i) => (
                      <li key={i} className="flex items-start gap-2.5">
                        <div className="w-4 h-4 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5"
                          style={{ background: `rgba(${plan.id === 'Basic' ? '99,102,241' : plan.id === 'Pro' ? '139,92,246' : '251,191,36'},0.2)` }}>
                          <Check size={10} style={{ color: plan.color }} />
                        </div>
                        <span className="text-sm text-white/65">{f}</span>
                      </li>
                    ))}
                  </ul>

                  {/* CTA */}
                  <button
                    onClick={() => !owned && setSelected(plan)}
                    disabled={owned}
                    className="w-full py-3 rounded-xl font-semibold text-sm transition-all hover:scale-[1.02] active:scale-[0.98] disabled:cursor-default"
                    style={owned
                      ? { background: 'rgba(255,255,255,0.05)', color: '#4ade80', border: '1px solid rgba(74,222,128,0.2)' }
                      : { background: plan.gradient, color: '#fff', boxShadow: `0 8px 24px rgba(${plan.id === 'Basic' ? '99,102,241' : plan.id === 'Pro' ? '139,92,246' : '251,191,36'},0.3)` }}>
                    {current ? 'Current Plan' : owned ? 'Included' : `Get ${plan.name}`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* Trust badges */}
        <div className="flex flex-wrap items-center justify-center gap-6 mt-14">
          {['Secure Payment', '30-day Guarantee', 'Lifetime Access', 'Certificate Included'].map(b => (
            <div key={b} className="flex items-center gap-2">
              <Check size={14} className="text-green-400" />
              <span className="text-xs text-white/40">{b}</span>
            </div>
          ))}
        </div>
      </div>

      {selected && (
        <PaymentModal
          plan={selected.id}
          amount={selected.price}
          onClose={() => setSelected(null)}
          onSuccess={handleSuccess}
        />
      )}
    </>
  );
}
