import { useEffect, useRef } from 'react';

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  size: number;
  color: string;
  shape: 'heart' | 'dot';
  life: number;
  maxLife: number;
  grav: number;
  swing: number;
};

const COLORS = ['#ff2e63', '#ff5c8a', '#ff8fb0', '#ffb3c9', '#e84393', '#ffd9e8', '#ff7a9e'];

function drawHeart(ctx: CanvasRenderingContext2D, s: number) {
  ctx.beginPath();
  ctx.moveTo(0, s * 0.32);
  ctx.bezierCurveTo(s * 0.5, -s * 0.45, s * 1.25, s * 0.3, 0, s * 1.15);
  ctx.bezierCurveTo(-s * 1.25, s * 0.3, -s * 0.5, -s * 0.45, 0, s * 0.32);
  ctx.closePath();
}

export default function Confetti({ trigger }: { trigger: number }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particles = useRef<Particle[]>([]);

  const spawn = (cx: number, cy: number, count: number, power = 1) => {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = (2.5 + Math.random() * 7.5) * power;
      const life = 100 + Math.random() * 90;
      particles.current.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 4.5 * power,
        rot: Math.random() * Math.PI * 2,
        vr: (Math.random() - 0.5) * 0.22,
        size: 5 + Math.random() * 9,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        shape: Math.random() < 0.62 ? 'heart' : 'dot',
        life,
        maxLife: life,
        grav: 0.1 + Math.random() * 0.06,
        swing: Math.random() * Math.PI * 2,
      });
    }
    if (particles.current.length > 600) {
      particles.current.splice(0, particles.current.length - 600);
    }
  };
  const spawnRef = useRef(spawn);
  spawnRef.current = spawn;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const tick = () => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      particles.current = particles.current.filter((p) => p.life > 0 && p.y < window.innerHeight + 60);

      for (const p of particles.current) {
        p.vy += p.grav;
        p.vx *= 0.99;
        p.vy *= 0.995;
        p.x += p.vx + Math.sin((p.maxLife - p.life) * 0.07 + p.swing) * 0.6;
        p.y += p.vy;
        p.rot += p.vr;
        p.life -= 1;

        const alpha = Math.min(1, p.life / 45);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        if (p.shape === 'heart') {
          drawHeart(ctx, p.size);
          ctx.fill();
        } else {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.42, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onDown = (e: PointerEvent) => {
      spawnRef.current(e.clientX, e.clientY, 22, 0.85);
    };
    window.addEventListener('pointerdown', onDown, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerdown', onDown);
    };
  }, []);

  useEffect(() => {
    const w = window.innerWidth;
    const h = window.innerHeight;
    const timers: number[] = [];
    const fire = (x: number, y: number, n: number, p: number, delay: number) =>
      timers.push(window.setTimeout(() => spawnRef.current(x, y, n, p), delay));

    fire(w * 0.5, h * 0.3, 64, 1.25, 60);
    fire(w * 0.18, h * 0.45, 40, 1.0, 380);
    fire(w * 0.82, h * 0.42, 40, 1.0, 650);
    let pops = 0;
    const iv = window.setInterval(() => {
      spawnRef.current(Math.random() * w, h * (0.15 + Math.random() * 0.25), 18, 0.8);
      pops += 1;
      if (pops >= 6) window.clearInterval(iv);
    }, 1500);

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      window.clearInterval(iv);
    };
  }, []);

  useEffect(() => {
    if (trigger > 0) {
      spawnRef.current(window.innerWidth / 2, window.innerHeight * 0.32, 70, 1.3);
    }
  }, [trigger]);

  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none fixed inset-0 z-[55]" />;
}
