import { useEffect, useRef, useCallback } from 'react';

/**
 * InteractiveBackground — a full-viewport animated canvas layer.
 *
 * Features:
 *  • Floating particles that drift gently
 *  • Lines connecting nearby particles
 *  • Mouse-reactive: particles gently push away from cursor
 *  • Subtle gradient orbs that pulse & float (CSS-based, overlaid)
 *  • Fully responsive — resizes with the window
 *
 * Props:
 *  particleCount  — number of particles  (default 60)
 *  lineDistance    — max distance for connecting lines (default 140)
 *  particleColor  — base rgb string, e.g. "13,148,136" (default teal)
 *  speed          — drift speed multiplier (default 0.4)
 *  className      — extra className for the wrapper
 *  showOrbs       — render the CSS gradient orbs (default true)
 */
export default function InteractiveBackground({
  particleCount = 60,
  lineDistance = 140,
  particleColor = '13,148,136',
  speed = 0.4,
  className = '',
  showOrbs = true,
}) {
  const canvasRef = useRef(null);
  const mouse = useRef({ x: -1000, y: -1000 });
  const particles = useRef([]);
  const animId = useRef(null);

  /* ── initialise particles ─────────────────────── */
  const initParticles = useCallback((w, h) => {
    particles.current = Array.from({ length: particleCount }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * speed,
      vy: (Math.random() - 0.5) * speed,
      r: Math.random() * 2.2 + 0.8,
      opacity: Math.random() * 0.5 + 0.15,
    }));
  }, [particleCount, speed]);

  /* ── animation loop ───────────────────────────── */
  const animate = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const mx = mouse.current.x;
    const my = mouse.current.y;

    ctx.clearRect(0, 0, w, h);

    const pts = particles.current;

    // update positions
    for (const p of pts) {
      // drift
      p.x += p.vx;
      p.y += p.vy;

      // mouse repulsion
      const dx = p.x - mx;
      const dy = p.y - my;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < 120) {
        const force = (120 - dist) / 120 * 0.8;
        p.x += (dx / dist) * force;
        p.y += (dy / dist) * force;
      }

      // wrap around edges
      if (p.x < -10) p.x = w + 10;
      if (p.x > w + 10) p.x = -10;
      if (p.y < -10) p.y = h + 10;
      if (p.y > h + 10) p.y = -10;
    }

    // draw lines between nearby particles
    for (let i = 0; i < pts.length; i++) {
      for (let j = i + 1; j < pts.length; j++) {
        const dx = pts[i].x - pts[j].x;
        const dy = pts[i].y - pts[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < lineDistance) {
          const alpha = (1 - dist / lineDistance) * 0.15;
          ctx.beginPath();
          ctx.moveTo(pts[i].x, pts[i].y);
          ctx.lineTo(pts[j].x, pts[j].y);
          ctx.strokeStyle = `rgba(${particleColor},${alpha})`;
          ctx.lineWidth = 0.6;
          ctx.stroke();
        }
      }
    }

    // draw particles
    for (const p of pts) {
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${particleColor},${p.opacity})`;
      ctx.fill();
    }

    animId.current = requestAnimationFrame(animate);
  }, [lineDistance, particleColor]);

  /* ── lifecycle ────────────────────────────────── */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const parent = canvas.parentElement;
      canvas.width = parent.offsetWidth;
      canvas.height = parent.offsetHeight;
      initParticles(canvas.width, canvas.height);
    };

    const handleMouse = (e) => {
      const rect = canvas.getBoundingClientRect();
      mouse.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const handleLeave = () => {
      mouse.current = { x: -1000, y: -1000 };
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('mousemove', handleMouse);
    window.addEventListener('mouseleave', handleLeave);

    animId.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('resize', resize);
      window.removeEventListener('mousemove', handleMouse);
      window.removeEventListener('mouseleave', handleLeave);
      cancelAnimationFrame(animId.current);
    };
  }, [animate, initParticles]);

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`} style={{ zIndex: 0 }}>
      {/* Canvas for particles */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
        style={{ pointerEvents: 'none' }}
      />

      {/* Animated gradient orbs (CSS) */}
      {showOrbs && (
        <>
          <div
            className="ib-orb ib-orb-1"
            style={{
              position: 'absolute',
              top: '10%',
              left: '5%',
              width: '400px',
              height: '400px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(13,148,136,0.12) 0%, transparent 70%)',
              filter: 'blur(60px)',
              animation: 'ibFloat1 12s ease-in-out infinite',
            }}
          />
          <div
            className="ib-orb ib-orb-2"
            style={{
              position: 'absolute',
              bottom: '5%',
              right: '10%',
              width: '500px',
              height: '500px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(2,132,199,0.10) 0%, transparent 70%)',
              filter: 'blur(80px)',
              animation: 'ibFloat2 15s ease-in-out infinite',
            }}
          />
          <div
            className="ib-orb ib-orb-3"
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '350px',
              height: '350px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(245,158,11,0.07) 0%, transparent 70%)',
              filter: 'blur(70px)',
              animation: 'ibFloat3 18s ease-in-out infinite',
            }}
          />

          {/* Mesh grid overlay */}
          <div
            className="ib-mesh"
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: `
                linear-gradient(rgba(13,148,136,0.03) 1px, transparent 1px),
                linear-gradient(90deg, rgba(13,148,136,0.03) 1px, transparent 1px)
              `,
              backgroundSize: '60px 60px',
              maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 70%)',
              WebkitMaskImage: 'radial-gradient(ellipse at center, black 30%, transparent 70%)',
            }}
          />
        </>
      )}
    </div>
  );
}
