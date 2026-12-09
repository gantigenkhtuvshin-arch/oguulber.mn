import { motion } from 'framer-motion';
import {
  CalendarDays,
  ChevronDown,
  Coffee,
  Heart,
  HeartCrack,
  PartyPopper,
  Sparkles,
  Wind,
} from 'lucide-react';
import { fillTokens, type SiteConfig } from '../types';

type Props = {
  site: SiteConfig;
  noCount: number;
  onCelebrate: () => void;
  containerClass?: string;
};

export default function YesScreen({ site, noCount, onCelebrate, containerClass = 'min-h-dvh' }: Props) {
  const letters = (site.celebrateTitle || 'Ураааа!').split('');
  const line = fillTokens(site.celebrateLine, site.name);

  return (
    <motion.div
      key="yes"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.5, delay: 0.15 } }}
      exit={{ opacity: 0 }}
      className="relative z-10"
    >
      {/* ————— section 1: the YAY ————— */}
      <section className={`relative flex ${containerClass} flex-col items-center justify-center px-5 py-16 text-center`}>
        <motion.div
          initial={{ scale: 0, rotate: 12 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 160, damping: 14, delay: 0.25 }}
        >
          <motion.div
            animate={{ y: [0, -9, 0], rotate: [0, -2, 0, 2, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="h-36 w-36 overflow-hidden rounded-full bg-[#fff7f3] shadow-2xl shadow-rose-300/50 ring-4 ring-white md:h-44 md:w-44"
          >
            <img
              src="/images/bear-yay.png"
              alt="Баярлаж буй бамбарууш"
              className="h-full w-full object-cover"
              draggable={false}
            />
          </motion.div>
        </motion.div>

        <h1
          aria-label={site.celebrateTitle}
          className="mt-8 flex items-baseline justify-center font-display text-[clamp(3.4rem,13vw,8rem)] font-bold leading-none"
        >
          {letters.map((ch, i) => (
            <motion.span
              key={i}
              className="inline-block bg-gradient-to-br from-[#ff2e63] via-[#ff5c8a] to-[#ff8fb0] bg-clip-text text-transparent drop-shadow-[0_10px_24px_rgba(255,46,99,0.25)]"
              initial={{ opacity: 0, y: 70, rotate: (i % 2 === 0 ? -1 : 1) * 14 }}
              animate={{ opacity: 1, y: 0, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 210, damping: 15, delay: 0.35 + i * 0.07 }}
            >
              <motion.span
                className="inline-block"
                animate={{ y: [0, -9, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut', delay: 1.4 + i * 0.09 }}
              >
                {ch}
              </motion.span>
            </motion.span>
          ))}
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.9 }}
          className="mt-6 flex flex-wrap items-center justify-center gap-2.5 font-display text-lg font-bold text-plum md:text-2xl"
        >
          {line}
          <Heart className="size-6 shrink-0 text-[#ff2e63]" fill="currentColor" strokeWidth={0} />
        </motion.p>

        {/* товч мэдээлэл */}
        {site.meta.trim() !== '' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 1.05 }}
            className="mt-6 flex flex-wrap items-center justify-center gap-3"
          >
            <span className="flex items-center gap-2 rounded-full bg-white/70 px-4 py-2.5 text-sm font-extrabold text-[#a05a72] shadow-sm ring-1 ring-[#ffd9e8] backdrop-blur">
              <CalendarDays size={16} className="shrink-0 text-[#ff2e63]" />
              {site.meta}
            </span>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 1.2 }}
          className="mt-5 flex items-center gap-2.5 rounded-full bg-white/70 px-5 py-2.5 text-sm font-bold text-[#a05a72] shadow-sm ring-1 ring-[#ffd9e8] backdrop-blur"
        >
          {noCount > 0 ? (
            <>
              <HeartCrack size={16} className="shrink-0 text-[#ff8fb0]" />
              «Үгүй» гэж {noCount} удаа дарсан ч сүүлдээ хамгийн зөв хариуг өглөө
            </>
          ) : (
            <>
              <Heart size={16} className="shrink-0 text-[#ff8fb0]" fill="currentColor" />
              Шууд л «тийм» гэсэн — хамгийн сайхан хариу
            </>
          )}
        </motion.div>

        <motion.button
          type="button"
          onClick={onCelebrate}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 1.35 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.94 }}
          className="mt-9 flex cursor-pointer items-center gap-2.5 rounded-full border-2 border-[#ffd0e2] bg-white/70 px-6 py-3 font-display text-sm font-bold text-[#ff2e63] shadow-sm backdrop-blur transition-colors hover:bg-white"
        >
          <PartyPopper size={17} />
          {site.celebrateBtn}
        </motion.button>

        {/* scroll cue */}
        <motion.button
          type="button"
          onClick={() => document.getElementById('note')?.scrollIntoView({ behavior: 'smooth' })}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.7, duration: 0.6 }}
          className="absolute bottom-7 flex cursor-pointer flex-col items-center gap-1.5 text-[#c98aa0] transition-colors hover:text-[#ff2e63]"
          aria-label="Доош гүйлгэх"
        >
          <span className="text-[11px] font-extrabold uppercase tracking-[0.3em]">Доош гүйлгээрэй</span>
          <motion.span animate={{ y: [0, 7, 0] }} transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}>
            <ChevronDown size={22} />
          </motion.span>
        </motion.button>
      </section>

      {/* ————— section 2: the important note ————— */}
      <section id="note" className={`relative flex ${containerClass} flex-col items-center justify-center px-5 py-20`}>
        <motion.div
          initial={{ opacity: 0, y: 56, scale: 0.97 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: true, amount: 0.35 }}
          transition={{ type: 'spring', stiffness: 90, damping: 16 }}
          className="w-full max-w-xl rounded-[2.4rem] bg-white/75 p-8 text-center shadow-[0_40px_90px_-30px_rgba(255,46,99,0.3)] ring-1 ring-white backdrop-blur-xl md:p-12"
        >
          <span className="inline-flex items-center gap-2 rounded-full bg-[#ff2e63] px-5 py-2 text-[11px] font-extrabold uppercase tracking-[0.26em] text-white shadow-lg shadow-rose-500/30">
            <Sparkles size={13} />
            Чухал тэмдэглэл
          </span>

          <div className="mt-8 flex items-center justify-center gap-4">
            {[Wind, Coffee, Heart].map((Icon, i) => (
              <motion.span
                key={i}
                className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fff0f5] text-[#ff2e63] ring-1 ring-[#ffd9e8] md:h-16 md:w-16"
                animate={{ y: [0, -7, 0] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut', delay: i * 0.35 }}
              >
                <Icon size={27} />
              </motion.span>
            ))}
          </div>

          <h2 className="mt-8 font-display text-2xl font-bold leading-snug text-plum md:text-[1.75rem]">
            {site.noteTitle}
          </h2>

          <p className="mt-4 text-lg font-semibold leading-relaxed text-[#7d4256]">{site.noteBody}</p>

          <div className="mt-9 flex items-center justify-center gap-2 border-t border-[#ffd9e8] pt-7 text-sm font-extrabold text-[#c1667f]">
            <Heart size={14} fill="currentColor" className="shrink-0 text-[#ff8fb0]" strokeWidth={0} />
            {fillTokens(site.signoff, site.name)}
            <Heart size={14} fill="currentColor" className="shrink-0 text-[#ff8fb0]" strokeWidth={0} />
          </div>
        </motion.div>
      </section>
    </motion.div>
  );
}
