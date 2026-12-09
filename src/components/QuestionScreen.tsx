import { motion, AnimatePresence } from 'framer-motion';
import { Heart, HeartCrack, Sparkles } from 'lucide-react';
import type { SiteConfig } from '../types';

type Props = {
  site: SiteConfig;
  noCount: number;
  onNo: () => void;
  onYes: () => void;
  /** Урьдчилан үзүүлэлт дээр өөр өндөр өгч болно */
  containerClass?: string;
};

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.09, delayChildren: 0.15 } },
};

const item = {
  hidden: { opacity: 0, y: 34, filter: 'blur(6px)' },
  show: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { type: 'spring' as const, stiffness: 120, damping: 17 },
  },
};

export default function QuestionScreen({ site, noCount, onNo, onYes, containerClass = 'min-h-dvh' }: Props) {
  // the yes button grows every time "no" is pressed
  const fs = Math.min(19 + noCount * 3.4, 38);
  const padX = Math.min(32 + noCount * 9, 68);
  const padY = Math.min(16 + noCount * 4.5, 36);
  const noScale = Math.max(1 - noCount * 0.07, 0.42);

  const noLabels = site.noLabels.length > 0 ? site.noLabels : ['Үгүй'];
  const captions = site.captions.length > 0 ? site.captions : ['Сайн бодоорой кк…'];

  const noLabel = noLabels[Math.min(noCount, noLabels.length - 1)];
  const caption =
    noCount === 0
      ? captions[0]
      : noCount < 3
        ? captions[Math.min(noCount, 2)]
        : noCount < 6
          ? captions[3] ?? captions[captions.length - 1]
          : captions[captions.length - 1];

  return (
    <motion.section
      key="ask"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.4 } }}
      exit={{ opacity: 0, y: -36, scale: 0.96, transition: { duration: 0.35, ease: 'easeIn' } }}
      className={`relative z-10 flex ${containerClass} flex-col items-center justify-center px-5 py-14 text-center`}
    >
      <motion.div variants={container} initial="hidden" animate="show" className="flex w-full flex-col items-center">
        {/* дээд талын нэмэлт үг */}
        {site.topMotto.trim() !== '' && (
          <motion.p
            variants={item}
            className="mb-7 max-w-lg font-display text-sm font-bold leading-relaxed text-[#b76a82] md:text-base"
          >
            <Sparkles className="mx-auto mb-2 size-4 text-[#ff8fb0]" />
            «{site.topMotto.trim()}»
          </motion.p>
        )}

        {/* cute couple bear with the letter */}
        <motion.div variants={item} className="relative">
          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
            className="h-36 w-36 overflow-hidden rounded-full bg-[#fff7f3] shadow-2xl shadow-rose-300/40 ring-4 ring-white md:h-44 md:w-44"
          >
            <img
              src="/images/bear-letter.png"
              alt="Захиа атгасан бамбарууш"
              className="h-full w-full object-cover"
              draggable={false}
            />
          </motion.div>
          <motion.span
            className="absolute -right-2 -top-1 text-rosepop"
            animate={{ scale: [1, 1.25, 1], rotate: [0, 12, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Heart size={30} fill="currentColor" strokeWidth={0} />
          </motion.span>
        </motion.div>

        {/* dedication eyebrow */}
        <motion.p
          variants={item}
          className="mt-8 flex flex-wrap items-center justify-center gap-2.5 text-[11px] font-extrabold uppercase tracking-[0.32em] text-[#ff2e63] md:text-xs"
        >
          <Heart size={13} fill="currentColor" strokeWidth={0} />
          {site.name}-д зориуллаа
          <Heart size={13} fill="currentColor" strokeWidth={0} />
        </motion.p>

        {/* the big question */}
        <motion.h1
          variants={item}
          className="mt-5 max-w-4xl font-display text-[clamp(1.75rem,6.2vw,3.85rem)] font-bold leading-[1.18] text-plum"
        >
          {site.question}
          <br className="hidden sm:block" />{' '}
          <span className="relative inline-block whitespace-nowrap">
            <span className="bg-gradient-to-r from-[#ff2e63] to-[#ff8fb0] bg-clip-text text-transparent">
              {site.questionAccent}
            </span>
            <motion.svg viewBox="0 0 320 14" className="absolute -bottom-1.5 left-0 w-full text-[#ff8fb0]" fill="none">
              <motion.path
                d="M4 10 Q 80 2, 160 8 T 316 6"
                stroke="currentColor"
                strokeWidth="5"
                strokeLinecap="round"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.9, delay: 1, ease: 'easeOut' }}
              />
            </motion.svg>
          </span>
        </motion.h1>

        {/* playful caption */}
        <motion.div variants={item} className="mt-6 flex min-h-7 items-center justify-center">
          <AnimatePresence mode="wait">
            <motion.p
              key={caption}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="flex items-center gap-2 font-semibold text-[#b76a82]"
            >
              <Sparkles size={16} className="shrink-0 text-[#ff8fb0]" />
              {caption}
            </motion.p>
          </AnimatePresence>
        </motion.div>

        {/* the buttons */}
        <motion.div
          variants={item}
          className="mt-10 flex max-w-4xl flex-wrap items-center justify-center gap-x-5 gap-y-6"
        >
          <motion.button
            type="button"
            layout
            onClick={onYes}
            animate={{ fontSize: fs, paddingLeft: padX, paddingRight: padX, paddingTop: padY, paddingBottom: padY }}
            transition={{ type: 'spring', stiffness: 240, damping: 19 }}
            whileHover={{ scale: 1.045 }}
            whileTap={{ scale: 0.95 }}
            className="cursor-pointer rounded-full border border-white/40 bg-gradient-to-b from-[#ff5c8a] to-[#ff2e63] font-display font-bold text-white shadow-[0_22px_45px_-14px_rgba(255,46,99,0.55)] transition-[filter] hover:brightness-105 active:brightness-95"
          >
            <span className="flex items-center justify-center gap-[0.45em]">
              <Heart className="size-[1.05em]" fill="currentColor" strokeWidth={0} />
              {site.yesLabel}
            </span>
          </motion.button>

          <motion.button
            type="button"
            layout
            onClick={onNo}
            animate={{ scale: noScale }}
            transition={{ type: 'spring', stiffness: 300, damping: 18 }}
            whileHover={{ scale: noScale * 0.97 }}
            whileTap={{ scale: noScale * 0.92 }}
            className="cursor-pointer rounded-full border-2 border-[#ffd0e2] bg-white/70 px-7 py-3.5 font-display text-lg font-bold text-[#a05a72] shadow-sm backdrop-blur transition-colors hover:bg-white"
          >
            <motion.span
              key={noCount}
              className="block whitespace-nowrap"
              initial={{ rotate: 0 }}
              animate={{ rotate: [0, -3.5, 3.5, -2, 0] }}
              transition={{ duration: 0.4 }}
            >
              {noLabel}
            </motion.span>
          </motion.button>
        </motion.div>

        {/* little stat */}
        <motion.div variants={item} className="mt-9 flex min-h-6 items-center justify-center">
          <AnimatePresence mode="wait">
            {noCount > 0 && (
              <motion.p
                key={noCount}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2 }}
                className="flex items-center gap-2 text-sm font-bold text-[#c98aa0]"
              >
                <HeartCrack size={16} className="shrink-0 text-[#ff8fb0]" />
                «Үгүй» гэж {noCount} удаа дарчихлаа шүү…
              </motion.p>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </motion.section>
  );
}
