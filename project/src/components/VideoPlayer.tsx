import { useEffect, useRef } from 'react';
import { Lock, ShieldCheck, X } from 'lucide-react';
import type { Video } from '../types';

interface VideoPlayerProps {
  video: Video | null;
  onClose: () => void;
  adminApproved: boolean;
}

export default function VideoPlayer({ video, onClose, adminApproved }: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const overlayRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!video) return;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, [video]);

  if (!video) return null;

  function play() {
    if (!adminApproved) return;
    if (overlayRef.current) overlayRef.current.style.display = 'none';
    videoRef.current?.play().catch(() => {});
  }

  function close() {
    if (videoRef.current) { videoRef.current.pause(); videoRef.current.currentTime = 0; }
    document.body.style.overflow = '';
    onClose();
  }

  function handleContextMenu(e: React.MouseEvent) {
    e.preventDefault();
    e.stopPropagation();
    return false;
  }

  return (
    <div
      ref={containerRef}
      onContextMenu={handleContextMenu}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(8,15,30,0.97)',
        zIndex: 600,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: '1rem',
      }}
      role="dialog" aria-modal="true" aria-label="Video player"
    >
      {/* Header */}
      <div style={{
        width: '100%', maxWidth: 820,
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
        padding: '.75rem 1rem', marginBottom: '.5rem',
      }}>
        <span style={{
          color: '#fff', fontFamily: "'Cormorant Garamond', serif",
          fontSize: '1.1rem', fontWeight: 600,
        }}>{video.title}</span>
        <button onClick={close} style={{
          background: 'rgba(255,255,255,0.08)', border: 'none',
          color: 'rgba(255,255,255,0.6)', fontSize: 20, cursor: 'pointer',
          width: 36, height: 36, borderRadius: '50%',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'all .18s',
        }} aria-label="Close video player">
          <X size={18} />
        </button>
      </div>

      {/* Player area */}
      <div style={{
        width: '100%', maxWidth: 820,
        aspectRatio: '16/9', background: '#000',
        borderRadius: 18, overflow: 'hidden', position: 'relative',
      }}>
        {!adminApproved ? (
          /* LOCKED — admin has not approved */
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(8,15,30,0.95)', gap: 16, padding: '2rem',
          }}>
            <div style={{
              width: 64, height: 64, borderRadius: '50%',
              background: 'rgba(196,58,42,0.1)', border: '1px solid rgba(196,58,42,0.2)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <Lock size={28} style={{ color: '#C43A2A' }} />
            </div>
            <div className="font-serif" style={{ fontSize: '1.4rem', fontWeight: 700, color: '#fff' }}>
              Video Access Locked
            </div>
            <div style={{ fontSize: 14, color: 'rgba(255,255,255,0.4)', textAlign: 'center', maxWidth: 380, lineHeight: 1.65 }}>
              Your admin has not yet approved video playback for your account. Please contact your administrator or batch coordinator to unlock access.
            </div>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block' }}
              controlsList="nodownload nofullscreen noremoteplayback"
              disablePictureInPicture
              onContextMenu={handleContextMenu}
              aria-label="Secure video player"
              controls
              src={video.video_url || undefined}
            />
            {/* Play overlay */}
            <div ref={overlayRef} style={{
              position: 'absolute', inset: 0,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'rgba(0,0,0,0.35)',
            }}>
              <button onClick={play} style={{
                width: 68, height: 68, borderRadius: '50%',
                background: '#C8A84B', border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                color: '#080F1E', fontSize: 26,
                transition: 'all .2s',
                boxShadow: '0 8px 30px rgba(200,168,75,0.5)',
              }} aria-label="Play video">
                <i className="ti ti-player-play-filled" aria-hidden="true" />
              </button>
            </div>
          </>
        )}
      </div>

      {/* Security note */}
      <div style={{
        marginTop: '.9rem', fontSize: 12,
        color: 'rgba(255,255,255,0.3)', display: 'flex', alignItems: 'center', gap: 6,
      }}>
        <ShieldCheck size={14} style={{ color: '#C8A84B' }} />
        This video is protected. Download &amp; screen recording disabled.
      </div>
    </div>
  );
}
