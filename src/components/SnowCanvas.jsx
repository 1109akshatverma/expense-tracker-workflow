import { useEffect, useRef } from 'react';

export default function SnowCanvas({ enabled }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !canvas.getContext) return;
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    let rafId = null;
    const flakes = [];
    const FLAKE_COUNT = 46;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seed() {
      flakes.length = 0;
      for (let i = 0; i < FLAKE_COUNT; i++) {
        flakes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          r: 1.1 + Math.random() * 2.4,
          speedY: 0.25 + Math.random() * 0.55,
          drift: (Math.random() - 0.5) * 0.3,
          phase: Math.random() * Math.PI * 2,
          alpha: 0.25 + Math.random() * 0.45,
          gold: i % 9 === 0
        });
      }
    }

    function frame() {
      ctx.clearRect(0, 0, w, h);
      if (!enabled) {
        rafId = null;
        return;
      }
      const isDark = document.documentElement.classList.contains('dark');
      for (const f of flakes) {
        f.phase += 0.008;
        f.y += f.speedY;
        f.x += f.drift + Math.sin(f.phase) * 0.22;
        if (f.y > h + 6) {
          f.y = -6;
          f.x = Math.random() * w;
        }
        if (f.x < -6) f.x = w + 6;
        if (f.x > w + 6) f.x = -6;

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        if (f.gold) {
          ctx.fillStyle = isDark
            ? `rgba(253, 224, 71, ${(f.alpha * 0.55).toFixed(2)})`
            : `rgba(217, 119, 6, ${(f.alpha * 0.28).toFixed(2)})`;
        } else {
          ctx.fillStyle = isDark
            ? `rgba(224, 242, 254, ${(f.alpha * 0.72).toFixed(2)})`
            : `rgba(125, 185, 232, ${(f.alpha * 0.55).toFixed(2)})`;
        }
        ctx.fill();
      }
      rafId = window.requestAnimationFrame(frame);
    }

    resize();
    seed();
    window.addEventListener('resize', resize);

    if (enabled) {
      rafId = window.requestAnimationFrame(frame);
    } else {
      ctx.clearRect(0, 0, w, h);
    }

    return () => {
      window.removeEventListener('resize', resize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
      aria-hidden="true"
    />
  );
}
