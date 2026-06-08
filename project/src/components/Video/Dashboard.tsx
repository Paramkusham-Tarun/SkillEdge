import { useState } from 'react';
import { Lock, Play, ChevronRight, Clock, Tag, Search, BookOpen, Zap } from 'lucide-react';
import { videos, canAccess, PLAN_ORDER, type Plan, type VideoItem } from '../../data/videos';
import Navbar from '../Nav/Navbar';

interface DashboardProps {
  userPlan: Plan;
  onUpgrade: () => void;
}

const PLAN_COLORS: Record<Plan, string> = {
  Basic: '#818cf8',
  Pro: '#a78bfa',
  Premium: '#fbbf24',
};

export default function Dashboard({ userPlan, onUpgrade }: DashboardProps) {
  const [activeVideo, setActiveVideo] = useState<VideoItem | null>(null);
  const [filter, setFilter] = useState<Plan | 'All'>('All');
  const [search, setSearch] = useState('');

  const filtered = videos.filter(v => {
    const matchPlan = filter === 'All' || v.plan === filter;
    const matchSearch = search === '' || v.title.toLowerCase().includes(search.toLowerCase()) || v.tags.some(t => t.toLowerCase().includes(search.toLowerCase()));
    return matchPlan && matchSearch;
  });

  const accessible = filtered.filter(v => canAccess(userPlan, v.plan));
  const locked = filtered.filter(v => !canAccess(userPlan, v.plan));

  return (
    <div className="min-h-screen" style={{ background: '#08080f' }}>
      <Navbar userPlan={userPlan} onUpgrade={onUpgrade} />

      <div className="pt-16 flex h-screen overflow-hidden">
        {/* Sidebar */}
        <aside className="w-64 flex-shrink-0 hidden lg:flex flex-col h-full overflow-y-auto"
          style={{ background: 'rgba(255,255,255,0.02)', borderRight: '1px solid rgba(255,255,255,0.05)' }}>
          <div className="p-5">
            <div className="text-xs font-semibold text-white/30 uppercase tracking-widest mb-4">Browse</div>

            {/* Plan filter */}
            <div className="space-y-1">
              {(['All', 'Basic', 'Pro', 'Premium'] as const).map(p => {
                const active = filter === p;
                const locked = p !== 'All' && PLAN_ORDER[p as Plan] > PLAN_ORDER[userPlan];
                return (
                  <button key={p} onClick={() => setFilter(p)}
                    className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-all"
                    style={{
                      background: active ? 'rgba(99,102,241,0.15)' : 'transparent',
                      color: active ? '#818cf8' : 'rgba(255,255,255,0.45)',
                    }}>
                    <div className="flex items-center gap-2.5">
                      {p !== 'All' && <div className="w-2 h-2 rounded-full" style={{ background: p === 'All' ? '#fff' : PLAN_COLORS[p as Plan] }} />}
                      {p === 'All' && <BookOpen size={14} />}
                      <span>{p === 'All' ? 'All Courses' : `${p} Plan`}</span>
                    </div>
                    {locked && <Lock size={12} className="text-white/20" />}
                  </button>
                );
              })}
            </div>

            {/* Upgrade CTA in sidebar */}
            {userPlan !== 'Premium' && (
              <button onClick={onUpgrade}
                className="mt-6 w-full flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-semibold transition-all hover:scale-[1.02]"
                style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.2), rgba(139,92,246,0.2))', border: '1px solid rgba(99,102,241,0.25)', color: '#a78bfa' }}>
                <Zap size={15} />
                Upgrade Plan
                <ChevronRight size={14} className="ml-auto" />
              </button>
            )}
          </div>

          {/* Stats */}
          <div className="px-5 mt-auto pb-6">
            <div className="p-4 rounded-xl space-y-3" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
              <div className="text-xs text-white/30 font-medium">Your Progress</div>
              <div className="flex justify-between text-xs">
                <span className="text-white/50">Available</span>
                <span className="text-white font-medium">{videos.filter(v => canAccess(userPlan, v.plan)).length} courses</span>
              </div>
              <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.06)' }}>
                <div className="h-full rounded-full" style={{ background: 'linear-gradient(90deg, #6366f1, #8b5cf6)', width: `${(videos.filter(v => canAccess(userPlan, v.plan)).length / videos.length) * 100}%` }} />
              </div>
              <div className="text-xs text-white/30">{videos.length - videos.filter(v => canAccess(userPlan, v.plan)).length} locked — upgrade to unlock</div>
            </div>
          </div>
        </aside>

        {/* Main */}
        <main className="flex-1 overflow-y-auto">
          {activeVideo ? (
            <VideoView video={activeVideo} userPlan={userPlan} onBack={() => setActiveVideo(null)} onUpgrade={onUpgrade} />
          ) : (
            <CourseGrid
              accessible={accessible}
              locked={locked}
              search={search}
              onSearch={setSearch}
              onPlay={setActiveVideo}
              onUpgrade={onUpgrade}
              userPlan={userPlan}
            />
          )}
        </main>
      </div>
    </div>
  );
}

/* ── Course Grid ─────────────────────────────────────────────────────────── */
function CourseGrid({ accessible, locked, search, onSearch, onPlay, onUpgrade, userPlan }: {
  accessible: VideoItem[];
  locked: VideoItem[];
  search: string;
  onSearch: (s: string) => void;
  onPlay: (v: VideoItem) => void;
  onUpgrade: () => void;
  userPlan: Plan;
}) {
  return (
    <div className="p-6 lg:p-8">
      {/* Search */}
      <div className="flex items-center gap-3 mb-8">
        <div className="flex-1 relative max-w-md">
          <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" />
          <input value={search} onChange={e => onSearch(e.target.value)}
            placeholder="Search courses…"
            className="w-full pl-10 pr-4 py-2.5 rounded-xl text-sm text-white placeholder-white/25 outline-none"
            style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }} />
        </div>
        <div className="text-sm text-white/30">{accessible.length + locked.length} courses</div>
      </div>

      {/* Accessible courses */}
      {accessible.length > 0 && (
        <section className="mb-10">
          <h2 className="text-lg font-bold text-white mb-5">
            Available to You
            <span className="ml-2 text-sm font-normal text-white/30">({accessible.length})</span>
          </h2>
          <div className="grid sm:grid-cols-2 xl:grid-cols-2 gap-5">
            {accessible.map(v => <CourseCard key={v.id} video={v} onPlay={() => onPlay(v)} userPlan={userPlan} />)}
          </div>
        </section>
      )}

      {/* Locked courses */}
      {locked.length > 0 && (
        <section>
          <h2 className="text-lg font-bold text-white/50 mb-5">
            Locked Content
            <span className="ml-2 text-sm font-normal text-white/25">({locked.length}) — upgrade to unlock</span>
          </h2>
          <div className="grid sm:grid-cols-2 xl:grid-cols-2 gap-5">
            {locked.map(v => <LockedCard key={v.id} video={v} onUpgrade={onUpgrade} />)}
          </div>
        </section>
      )}

      {accessible.length === 0 && locked.length === 0 && (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <Search size={40} className="text-white/15 mb-4" />
          <div className="text-white/40 font-medium">No courses found</div>
          <div className="text-sm text-white/25 mt-1">Try a different search term</div>
        </div>
      )}
    </div>
  );
}

/* ── Course Card ─────────────────────────────────────────────────────────── */
function CourseCard({ video, onPlay, userPlan }: { video: VideoItem; onPlay: () => void; userPlan: Plan }) {
  return (
    <div className="group rounded-2xl overflow-hidden cursor-pointer transition-all hover:-translate-y-1 hover:shadow-2xl"
      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}
      onClick={onPlay}>
      {/* Thumbnail */}
      <div className="relative aspect-video overflow-hidden">
        <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover transition-transform group-hover:scale-105" loading="lazy"
          onError={e => { (e.currentTarget as HTMLImageElement).src = `https://images.pexels.com/photos/574071/pexels-photo-574071.jpeg?w=480&h=270&fit=crop`; }} />
        <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-all" />
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
          <div className="w-14 h-14 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(99,102,241,0.9)', backdropFilter: 'blur(8px)' }}>
            <Play size={20} className="text-white ml-1" />
          </div>
        </div>
        <span className="absolute bottom-2 right-2 text-xs font-medium px-2 py-0.5 rounded-md"
          style={{ background: 'rgba(0,0,0,0.7)', color: '#fff' }}>
          {video.duration}
        </span>
        <span className="absolute top-2 left-2 text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{ background: PLAN_COLORS[video.plan] + '20', color: PLAN_COLORS[video.plan], border: `1px solid ${PLAN_COLORS[video.plan]}40` }}>
          {video.plan}
        </span>
      </div>
      {/* Info */}
      <div className="p-4">
        <h3 className="font-semibold text-white text-sm leading-snug mb-2 line-clamp-2">{video.title}</h3>
        <p className="text-xs text-white/40 line-clamp-2 mb-3">{video.description}</p>
        <div className="flex items-center gap-3 flex-wrap">
          <span className="flex items-center gap-1 text-xs text-white/35">
            <Clock size={11} />
            {video.duration}
          </span>
          <span className="flex items-center gap-1 text-xs text-white/35">
            <Tag size={11} />
            {video.category}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ── Locked Card ─────────────────────────────────────────────────────────── */
function LockedCard({ video, onUpgrade }: { video: VideoItem; onUpgrade: () => void }) {
  return (
    <div className="group rounded-2xl overflow-hidden opacity-60 transition-opacity hover:opacity-80"
      style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
      <div className="relative aspect-video overflow-hidden">
        <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover grayscale blur-[2px]" loading="lazy"
          onError={e => { (e.currentTarget as HTMLImageElement).src = `https://images.pexels.com/photos/574071/pexels-photo-574071.jpeg?w=480&h=270&fit=crop`; }} />
        {/* Lock overlay */}
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2"
          style={{ background: 'rgba(8,10,20,0.7)', backdropFilter: 'blur(4px)' }}>
          <div className="w-12 h-12 rounded-full flex items-center justify-center"
            style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.12)' }}>
            <Lock size={20} className="text-white/60" />
          </div>
          <button onClick={onUpgrade}
            className="text-xs font-semibold px-3 py-1.5 rounded-full transition-all hover:scale-105"
            style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', color: '#fff' }}>
            Upgrade to unlock
          </button>
        </div>
        <span className="absolute top-2 left-2 text-xs font-semibold px-2 py-0.5 rounded-full"
          style={{ background: PLAN_COLORS[video.plan] + '20', color: PLAN_COLORS[video.plan], border: `1px solid ${PLAN_COLORS[video.plan]}40` }}>
          {video.plan}
        </span>
      </div>
      <div className="p-4">
        <h3 className="font-semibold text-white/40 text-sm leading-snug mb-1 line-clamp-2">{video.title}</h3>
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-xs text-white/20">
            <Clock size={11} />
            {video.duration}
          </span>
        </div>
      </div>
    </div>
  );
}

/* ── Video View ─────────────────────────────────────────────────────────── */
function VideoView({ video, userPlan, onBack, onUpgrade }: { video: VideoItem; userPlan: Plan; onBack: () => void; onUpgrade: () => void }) {
  const accessible = canAccess(userPlan, video.plan);

  return (
    <div className="p-6 lg:p-8 max-w-4xl">
      {/* Back */}
      <button onClick={onBack}
        className="flex items-center gap-2 text-sm text-white/40 hover:text-white/80 transition-colors mb-6">
        <ChevronRight size={16} className="rotate-180" />
        Back to courses
      </button>

      {/* Player */}
      <div className="relative w-full rounded-2xl overflow-hidden mb-6"
        style={{ aspectRatio: '16/9', background: '#000', border: '1px solid rgba(255,255,255,0.06)' }}>
        {accessible ? (
          <iframe
            src={`https://www.youtube.com/embed/${video.youtubeId}?autoplay=1&rel=0&modestbranding=1`}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 w-full h-full"
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 p-8 text-center"
            style={{ background: 'rgba(8,10,20,0.95)' }}>
            <div className="w-16 h-16 rounded-full flex items-center justify-center"
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}>
              <Lock size={28} className="text-white/40" />
            </div>
            <div>
              <div className="text-xl font-bold text-white mb-2">Premium Content</div>
              <div className="text-sm text-white/45 mb-6 max-w-xs">This course requires the <span className="font-semibold" style={{ color: PLAN_COLORS[video.plan] }}>{video.plan} Plan</span> or higher.</div>
              <button onClick={onUpgrade}
                className="flex items-center gap-2 mx-auto px-6 py-3 rounded-xl font-semibold text-sm text-white transition-all hover:scale-105"
                style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                <Zap size={16} />
                Upgrade Now
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Meta */}
      <div className="mb-4">
        <div className="flex items-center gap-2 flex-wrap mb-2">
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full"
            style={{ background: PLAN_COLORS[video.plan] + '18', color: PLAN_COLORS[video.plan], border: `1px solid ${PLAN_COLORS[video.plan]}30` }}>
            {video.plan}
          </span>
          <span className="text-xs text-white/35">{video.category}</span>
          <span className="flex items-center gap-1 text-xs text-white/35">
            <Clock size={11} />
            {video.duration}
          </span>
        </div>
        <h1 className="text-2xl font-bold text-white mb-2">{video.title}</h1>
        <div className="text-sm text-white/45 mb-4">by {video.instructor}</div>
        <p className="text-white/55 text-sm leading-relaxed">{video.description}</p>
      </div>

      {/* Tags */}
      <div className="flex flex-wrap gap-2">
        {video.tags.map(tag => (
          <span key={tag} className="text-xs px-2.5 py-1 rounded-full"
            style={{ background: 'rgba(255,255,255,0.05)', color: 'rgba(255,255,255,0.4)', border: '1px solid rgba(255,255,255,0.07)' }}>
            {tag}
          </span>
        ))}
      </div>
    </div>
  );
}
