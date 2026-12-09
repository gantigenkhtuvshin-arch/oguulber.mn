import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart } from 'lucide-react';

type Pop = { id: number; x: number; y: number; size: number; rot: number; color: string };
const COLORS = ['#ff2e63', '#ff5c8a', '#ff8fb0', '#e84393'];

export default function ClickHearts() {
  const [pops, setPops] = useState<Pop[]>([]);

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const id = Math.random();
      const pop: Pop = {
        id,
        x: e.clientX,
        y: e.clientY,
        size: 13 + Math.random() * 12,
        rot: Math.random() * 36 - 18,
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
      };
      setPops((p) => [...p.slice(-12), pop]);
      window.setTimeout(() => setPops((p) => p.filter((q) => q.id !== id)), 950);
    };
    window.addEventListener('pointerdown', onDown, { passive: true });
    return () => window.removeEventListener('pointerdown', onDown);
  }, []);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[45] overflow-hidden">
      <AnimatePresence>
        {pops.map((p) => (
          <motion.span
            key={p.id}
            className="absolute"
            style={{ left: p.x, top: p.y, color: p.color }}
            initial={{ opacity: 0.95, scale: 0.3, y: 0, x: '-50%', rotate: 0 }}
            animate={{ opacity: 0, scale: 1.25, y: -86, x: '-50%', rotate: p.rot }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
          >
            <Heart size={p.size} fill="currentColor" strokeWidth={0} />
          </motion.span>
        ))}
      </AnimatePresence>
    </div>
  );
}
