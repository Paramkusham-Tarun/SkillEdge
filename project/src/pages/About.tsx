import { Target, Eye, Users, Award, BookOpen, Briefcase, GraduationCap, Lightbulb } from 'lucide-react';

const values = [
  { icon: <Users size={24} />, title: 'Expert Instructors', desc: 'Learn from industry veterans with 10+ years of hands-on experience across HR, technology, and leadership domains.' },
  { icon: <Award size={24} />, title: 'Industry-Recognized Certificates', desc: 'Earn credentials valued by top employers — proof of skill that opens doors to new career opportunities.' },
  { icon: <BookOpen size={24} />, title: 'Curated Curriculum', desc: 'Every course is meticulously designed for real-world application, bridging the gap between theory and practice.' },
  { icon: <Briefcase size={24} />, title: 'Career Support', desc: 'Resume workshops, mock interviews, and job placement assistance to launch your next professional role.' },
  { icon: <GraduationCap size={24} />, title: 'Flexible Learning', desc: 'Study at your own pace with lifetime access to recorded sessions — available anytime, anywhere.' },
  { icon: <Lightbulb size={24} />, title: 'Outcome-Focused', desc: 'Our programs are measured by your career growth, not just course completion rates. Your success is our metric.' },
];

const instructors = [
  { name: 'Priya Sharma', role: 'HR Strategy Lead', bio: '15 years in talent management at Fortune 500 companies. Specialist in organisational development.', img: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&h=300&fit=crop&crop=face' },
  { name: 'Rahul Menon', role: 'Labour Law Expert', bio: 'Former legal counsel with deep expertise in Indian labour regulations and compliance frameworks.', img: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&h=300&fit=crop&crop=face' },
  { name: 'Anita Desai', role: 'Recruitment Specialist', bio: 'Placed 2,000+ professionals across IT, finance, and healthcare. Known for innovative sourcing strategies.', img: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300&h=300&fit=crop&crop=face' },
  { name: 'Vikram Iyer', role: 'Performance Coach', bio: 'Executive coach to CXOs. Certified in 360-degree feedback and leadership development methodologies.', img: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop&crop=face' },
];

interface AboutProps {
  onExplorePlans: () => void;
}

export default function About({ onExplorePlans }: AboutProps) {
  return (
    <div style={{ background: 'var(--cream)' }}>
      {/* Hero */}
      <section style={{
        background: '#080F1E', position: 'relative', overflow: 'hidden',
        padding: 'clamp(3rem,8vw,5rem) 1.5rem clamp(3rem,6vw,4rem)', textAlign: 'center',
      }}>
        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none',
          background: 'radial-gradient(ellipse 70% 55% at 50% -10%, rgba(200,168,75,.14) 0%, transparent 70%)' }} />
        <div style={{ position: 'relative', zIndex: 1, maxWidth: 700, margin: '0 auto' }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 7,
            background: 'rgba(200,168,75,.12)', border: '1px solid rgba(200,168,75,.28)',
            color: '#C8A84B', padding: '6px 16px', borderRadius: 50,
            fontSize: 12.5, fontWeight: 500, letterSpacing: '.03em', marginBottom: '1.75rem',
          }}>
            <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#C8A84B', animation: 'pulse-dot 2s infinite' }} />
            Learning Portal for Professionals
          </div>
          <h1 className="font-serif" style={{ fontSize: 'clamp(2.2rem,5.5vw,3.6rem)', fontWeight: 700, color: '#fff', lineHeight: 1.15, marginBottom: '1rem' }}>
            About <span style={{ color: '#C8A84B' }}>SkillEdge</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,.55)', fontSize: 'clamp(15px,2vw,17px)', maxWidth: 520, margin: '0 auto', lineHeight: 1.7, fontWeight: 300 }}>
            Empowering professionals through industry-led skills training — accelerating careers with real-world, expert-driven education.
          </p>
        </div>
      </section>

      {/* Mission + Vision */}
      <section style={{ padding: 'clamp(3rem,6vw,5rem) 0', background: '#F5F0E8' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', padding: '0 max(1.5rem,3vw)', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: '2.5rem', alignItems: 'stretch' }}>
          {/* Our Mission */}
          <div className="cbox">
            <div className="cbox-title"><Target size={19} style={{ color: 'var(--edge)' }} /> Our Mission</div>
            <p style={{ color: '#4E5F7A', lineHeight: 1.75, fontSize: 14.5, marginBottom: '1rem' }}>
              At SkillEdge, we believe that professional growth should never be limited by geography, schedule, or access to quality mentorship. Our mission is to democratise high-impact career education — delivering world-class training that transforms ambitious professionals into industry leaders.
            </p>
            <p style={{ color: '#4E5F7A', lineHeight: 1.75, fontSize: 14.5 }}>
              Every course we build is rooted in real-world application. We partner with practitioners who have shaped organisations, led teams, and navigated the very challenges our learners face daily. The result is a learning experience that doesn't just add knowledge — it accelerates careers.
            </p>
          </div>
          {/* Our Vision */}
          <div className="cbox">
            <div className="cbox-title"><Eye size={19} style={{ color: 'var(--edge)' }} /> Our Vision</div>
            <p style={{ color: '#4E5F7A', lineHeight: 1.75, fontSize: 14.5, marginBottom: '1rem' }}>
              We envision a future where every working professional — whether in a metro or a tier-3 city — has equal access to the skills, mentorship, and credentials needed to thrive in the modern economy.
            </p>
            <p style={{ color: '#4E5F7A', lineHeight: 1.75, fontSize: 14.5 }}>
              Our vision is to become India's most trusted professional upskilling platform, measured not by enrolment numbers but by the tangible career outcomes our graduates achieve — promotions, role transitions, and leadership positions.
            </p>
          </div>
        </div>
      </section>

      {/* Image strip */}
      <section style={{ background: '#0D1629', padding: '2rem 0' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', padding: '0 max(1.5rem,3vw)', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem' }}>
          <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)' }}>
            <img src="https://images.unsplash.com/photo-1497366216548-37526070297c?w=400&h=260&fit=crop" alt="Modern workspace" style={{ width: '100%', height: 180, objectFit: 'cover', display: 'block' }} loading="lazy" />
          </div>
          <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)' }}>
            <img src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?w=400&h=260&fit=crop" alt="Team collaboration" style={{ width: '100%', height: 180, objectFit: 'cover', display: 'block' }} loading="lazy" />
          </div>
          <div style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.06)' }}>
            <img src="https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=400&h=260&fit=crop" alt="Tech professionals" style={{ width: '100%', height: 180, objectFit: 'cover', display: 'block' }} loading="lazy" />
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section style={{ padding: 'clamp(3rem,6vw,5rem) 0', background: '#F5F0E8' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', padding: '0 max(1.5rem,3vw)' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: 'rgba(200,168,75,.12)', border: '1px solid rgba(200,168,75,.25)', color: '#C8A84B', padding: '5px 14px', borderRadius: 50, fontSize: 12, fontWeight: 500, letterSpacing: '.03em', marginBottom: '.8rem' }}>Why SkillEdge</div>
            <h2 className="font-serif" style={{ fontSize: 'clamp(1.6rem,3.5vw,2.2rem)', fontWeight: 700, color: 'var(--ink)', marginBottom: '.4rem' }}>The SkillEdge Advantage</h2>
            <p style={{ color: 'var(--muted)', fontSize: 15 }}>Built for results, not just completion rates</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 320px), 1fr))', gap: '1.25rem' }}>
            {values.map((v, i) => (
              <div key={i} style={{
                background: 'var(--white)', borderRadius: 14, padding: '1.5rem',
                border: '1px solid var(--cream-3)', transition: 'transform .18s',
              }}>
                <div style={{ width: 42, height: 42, borderRadius: 10, background: 'rgba(200,168,75,.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '.8rem', color: 'var(--edge)' }}>{v.icon}</div>
                <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--ink)', marginBottom: '.4rem' }}>{v.title}</div>
                <div style={{ fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.6 }}>{v.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Expert Instructors */}
      <section style={{ padding: 'clamp(3rem,6vw,5rem) 0', background: '#EDE7DC' }}>
        <div style={{ maxWidth: 1120, margin: '0 auto', padding: '0 max(1.5rem,3vw)' }}>
          <div style={{ textAlign: 'center', marginBottom: '2.5rem' }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 7, background: 'rgba(200,168,75,.12)', border: '1px solid rgba(200,168,75,.25)', color: '#C8A84B', padding: '5px 14px', borderRadius: 50, fontSize: 12, fontWeight: 500, letterSpacing: '.03em', marginBottom: '.8rem' }}>Meet the Team</div>
            <h2 className="font-serif" style={{ fontSize: 'clamp(1.6rem,3.5vw,2.2rem)', fontWeight: 700, color: 'var(--ink)', marginBottom: '.4rem' }}>Expert Instructors</h2>
            <p style={{ color: 'var(--muted)', fontSize: 15 }}>Learn from professionals who've been where you want to go</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))', gap: '1.5rem' }}>
            {instructors.map((inst, i) => (
              <div key={i} style={{
                background: 'var(--white)', borderRadius: 14, padding: '1.75rem 1.5rem',
                border: '1px solid var(--cream-3)', textAlign: 'center', transition: 'transform .18s',
              }}>
                <img src={inst.img} alt={inst.name} style={{ width: 80, height: 80, borderRadius: '50%', objectFit: 'cover', margin: '0 auto .8rem', border: '2px solid var(--cream-3)' }} loading="lazy" />
                <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--ink)', marginBottom: '.15rem' }}>{inst.name}</div>
                <div style={{ fontSize: 12, color: 'var(--edge)', fontWeight: 500, marginBottom: '.5rem' }}>{inst.role}</div>
                <div style={{ fontSize: 13, color: 'var(--muted)', lineHeight: 1.55 }}>{inst.bio}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section style={{ padding: 'clamp(3rem,6vw,4.5rem) 0', background: '#080F1E', textAlign: 'center' }}>
        <div style={{ maxWidth: 500, margin: '0 auto', padding: '0 1.5rem' }}>
          <h2 className="font-serif" style={{ fontSize: 'clamp(1.6rem,3.5vw,2.2rem)', fontWeight: 700, color: '#fff', marginBottom: '.6rem' }}>Ready to Transform Your Career?</h2>
          <p style={{ color: 'rgba(255,255,255,.45)', fontSize: 15, marginBottom: '1.8rem' }}>Join thousands of professionals who chose to invest in themselves.</p>
          <button className="btn-gold" onClick={onExplorePlans}>Explore Plans</button>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ padding: '1.5rem 1.5rem', textAlign: 'center', borderTop: '1px solid rgba(255,255,255,.06)', background: '#080F1E' }}>
        <span className="font-serif" style={{ fontWeight: 600, color: '#fff' }}>Skill<span style={{ color: '#C8A84B' }}>Edge</span></span>
        <span style={{ color: 'rgba(255,255,255,.25)', fontSize: 13, marginLeft: 8 }}>LMS — Empowering Professionals</span>
      </footer>
    </div>
  );
}
