import { useRef, useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';

/**
 * VideoMarquee — infinite horizontal scrolling rows of video cards.
 *
 * OPTIMIZATIONS:
 * • IntersectionObserver lazy-loads video src only when card enters viewport
 * • preload="none" prevents initial bandwidth drain
 * • 2x duplication (minimum for seamless loop) instead of 3x
 * • will-change: transform on scroll container for GPU compositing
 * • Videos pause when off-screen
 */

const ROW_1_CLIPS = [
  '/videos/robo1.mp4',
  '/videos/robo2.mp4',
  '/videos/robo3.mp4',
  '/videos/robo4.mp4',
  '/videos/robo5.mp4',
  '/videos/robo8.mp4',
];

const ROW_2_CLIPS = [
  '/videos/robo6.mp4',
  '/videos/robo7.mp4',  
  '/videos/robo8.mp4',
  '/videos/robo1.mp4',
  '/videos/robo2.mp4',
  '/videos/robo3.mp4',
];

function LazyVideoCard({ src }) {
  const cardRef = useRef(null);
  const videoRef = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          // Once visible, start playing
          if (videoRef.current) {
            videoRef.current.play().catch(() => {});
          }
        } else {
          // Pause when off-screen to save resources
          if (videoRef.current && !videoRef.current.paused) {
            videoRef.current.pause();
          }
        }
      },
      { rootMargin: '200px', threshold: 0 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={cardRef}
      className="video-marquee-card"
      style={{
        flex: '0 0 auto',
        width: '280px',
        height: '360px',
        borderRadius: '20px',
        overflow: 'hidden',
        position: 'relative',
        background: '#f1f5f9',
        boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
        border: '1px solid rgba(226,232,240,0.6)',
      }}
    >
      {isVisible ? (
        <video
          ref={videoRef}
          src={src}
          autoPlay
          muted
          loop
          playsInline
          preload="none"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      ) : (
        /* Placeholder shimmer while not yet visible */
        <div className="skeleton" style={{ width: '100%', height: '100%', borderRadius: 0 }} />
      )}
      {/* Subtle gradient overlay at bottom */}
      <div
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '80px',
          background: 'linear-gradient(transparent, rgba(0,0,0,0.15))',
          pointerEvents: 'none',
        }}
      />
    </div>
  );
}

function MarqueeRow({ clips, direction = 'left', speed = 35 }) {
  const [paused, setPaused] = useState(false);

  // 2x duplication is enough for seamless looping
  const allClips = [...clips, ...clips];

  return (
    <div
      className="video-marquee-row"
      style={{
        overflow: 'hidden',
        width: '100%',
        position: 'relative',
      }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Fade edges */}
      <div style={{
        position: 'absolute', left: 0, top: 0, bottom: 0, width: '100px',
        background: 'linear-gradient(to right, var(--bg, #fff), transparent)',
        zIndex: 2, pointerEvents: 'none',
      }} />
      <div style={{
        position: 'absolute', right: 0, top: 0, bottom: 0, width: '100px',
        background: 'linear-gradient(to left, var(--bg, #fff), transparent)',
        zIndex: 2, pointerEvents: 'none',
      }} />

      <div
        style={{
          display: 'flex',
          gap: '20px',
          width: 'max-content',
          willChange: 'transform',
          animation: `${direction === 'left' ? 'marqueeScrollLeft' : 'marqueeScrollRight'} ${speed}s linear infinite`,
          animationPlayState: paused ? 'paused' : 'running',
        }}
      >
        {allClips.map((src, i) => (
          <LazyVideoCard key={`${direction}-${i}`} src={src} />
        ))}
      </div>
    </div>
  );
}

export default function VideoMarquee() {
  const containerRef = useRef(null);
  const [inView, setInView] = useState(false);

  // Only render marquee rows when the container is near the viewport
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setInView(true); },
      { rootMargin: '400px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.8, delay: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="video-marquee-container"
      style={{
        width: '100vw',
        marginLeft: 'calc(-50vw + 50%)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
        paddingTop: '8px',
        paddingBottom: '8px',
        minHeight: '760px', /* reserve space to prevent layout shift */
      }}
    >
      {inView ? (
        <>
          <MarqueeRow clips={ROW_1_CLIPS} direction="left" speed={40} />
          <MarqueeRow clips={ROW_2_CLIPS} direction="right" speed={45} />
        </>
      ) : (
        /* Skeleton rows while off-screen */
        <>
          <div style={{ display: 'flex', gap: '20px', overflow: 'hidden' }}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton" style={{ flex: '0 0 auto', width: '280px', height: '360px', borderRadius: '20px' }} />
            ))}
          </div>
          <div style={{ display: 'flex', gap: '20px', overflow: 'hidden' }}>
            {[...Array(6)].map((_, i) => (
              <div key={i} className="skeleton" style={{ flex: '0 0 auto', width: '280px', height: '360px', borderRadius: '20px' }} />
            ))}
          </div>
        </>
      )}
    </motion.div>
  );
}
