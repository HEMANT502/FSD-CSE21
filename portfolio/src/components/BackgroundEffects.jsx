import { useEffect, useRef } from 'react';

export default function BackgroundEffects() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (motionQuery.matches) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    let animationFrameId = 0;
    let resizeTimer = 0;
    let isDisposed = false;
    let width = window.innerWidth;
    let height = window.innerHeight;
    let particles = [];

    const createParticles = () => {
      const isCompact = width < 768;
      const maxCount = isCompact ? 20 : 46;
      const minCount = isCompact ? 12 : 22;
      const count = Math.min(maxCount, Math.max(minCount, Math.floor((width * height) / 30000)));

      particles = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * (isCompact ? 0.2 : 0.28),
        vy: (Math.random() - 0.5) * (isCompact ? 0.2 : 0.28),
        radius: Math.random() * 1.7 + 0.7,
        hue: Math.random() > 0.45 ? '139, 92, 246' : '59, 130, 246',
        alpha: Math.random() * 0.42 + 0.18,
      }));
    };

    const configureCanvas = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles();
    };

    const handleResize = () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(configureCanvas, 160);
    };

    const stopLoop = () => {
      if (animationFrameId) {
        window.cancelAnimationFrame(animationFrameId);
        animationFrameId = 0;
      }
    };

    const render = () => {
      if (isDisposed || document.hidden || motionQuery.matches) {
        stopLoop();
        return;
      }

      ctx.clearRect(0, 0, width, height);
      const connectionDist = width < 768 ? 105 : 132;

      for (let i = 0; i < particles.length; i += 1) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;

        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.hue}, ${p.alpha})`;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j += 1) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const dist = Math.hypot(dx, dy);

          if (dist < connectionDist) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle = `rgba(139, 92, 246, ${(1 - dist / connectionDist) * 0.12})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      animationFrameId = window.requestAnimationFrame(render);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (!animationFrameId && !motionQuery.matches) {
        render();
      }
    };

    const handleMotionChange = (event) => {
      if (event.matches) {
        stopLoop();
        ctx.clearRect(0, 0, width, height);
      } else if (!document.hidden && !animationFrameId) {
        render();
      }
    };

    configureCanvas();
    window.addEventListener('resize', handleResize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    motionQuery.addEventListener?.('change', handleMotionChange);
    render();

    return () => {
      isDisposed = true;
      window.clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      motionQuery.removeEventListener?.('change', handleMotionChange);
      stopLoop();
    };
  }, []);

  return (
    <div className="bg-canvas" aria-hidden="true">
      <div className="bg-orb bg-orb--purple" />
      <div className="bg-orb bg-orb--blue" />
      <div className="bg-orb bg-orb--violet" />
      <div className="bg-grid" />
      <div className="bg-vignette" />
      <canvas ref={canvasRef} className="bg-particles" />
    </div>
  );
}
