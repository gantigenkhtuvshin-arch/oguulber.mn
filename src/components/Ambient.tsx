import { useEffect, useMemo } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { Heart } from 'lucide-react';

const COLORS = ['#ff8fb0', '#ffb3c9', '#ff5c8a', '#ffc9d9', '#ff6f9c', '#f9a8c1'];

export default function Ambient() {
  const mx = useMotionValue(-600);
  const my = useMotionValue(-600);
  const sx = useSpring(mx, { stiffness: 50, damping: 18, mass: 0.6 });
  const sy = useSpring(my, { stiffness: 50, damping: 18, mass: 0.6 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      mx.set(e.clientX);
      my.set(e.clientY);
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, [mx, my]);

  const hearts = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        id: i,
        left: Math.random() * 100,
        size: 13 + Math.random() * 24,
        duration: 14 + Math.random() * 16,
        delay: -Math.random() * 24,
        sway: 18 + Math.random() * 46,
        color: COLORS[i % COLORS.length],
        opacity: 0.12 + Math.random() * 0.26,
      })),
    [],
  );

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      {/* soft drifting pastel blobs */}
      <motion.div
        className="absolute -left-44 -top-44 h-[36rem] w-[36rem] rounded-full bg-[#ffd9e8] opacity-70 blur-3xl"
        animate={{ x: [0, 40, 0], y: [0, 26, 0] }}
        transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -right-48 top-1/3 h-[32rem] w-[32rem] rounded-full bg-[#ffe3d1] opacity-60 blur-3xl"
        animate={{ x: [0, -34, 0], y: [0, 30, 0] }}
        transition={{ duration: 26, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -bottom-56 left-1/4 h-[30rem] w-[30rem] rounded-full bg-[#ffe9f2] opacity-80 blur-3xl"
        animate={{ x: [0, 30, 0], y: [0, -24, 0] }}
        transition={{ duration: 24, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* cursor glow */}
      <motion.div
        className="absolute left-0 top-0 -ml-[280px] -mt-[280px] h-[560px] w-[560px] rounded-full"
        style={{
          x: sx,
          y: sy,
          background:
            'radial-gradient(closest-side, rgba(255,143,176,0.32), rgba(255,217,232,0.14) 55%, transparent 75%)',
        }}
      />

      {/* rising floating hearts */}
      {hearts.map((h) => (
        <motion.span
          key={h.id}
          className="absolute top-0"
          style={{ left: `${h.left}%`, color: h.color }}
          initial={{ y: '112vh' }}
          animate={{
            y: '-14vh',
            x: [0, h.sway, -h.sway * 0.8, h.sway * 0.5, 0],
            rotate: [0, 10, -9, 7, 0],
          }}
          transition={{ duration: h.duration, delay: h.delay, repeat: Infinity, ease: 'linear' }}
        >
          <Heart size={h.size} fill="currentColor" strokeWidth={0} style={{ opacity: h.opacity }} />
        </motion.span>
      ))}
    </div>
  );
}
