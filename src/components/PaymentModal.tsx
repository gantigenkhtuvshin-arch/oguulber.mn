import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, KeyRound, Lock, Wallet, X } from 'lucide-react';
import { OWNER, PRICE, verifyUnlockCode } from '../lib/payment';

type Props = {
  open: boolean;
  onClose: () => void;
  /** Код зөв бол дуудагдана */
  onPaid: (ref: string) => void;
};

function CopyRow({ label, value }: { label: string; value: string }) {
  const [done, setDone] = useState(false);

  const copy = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
      } else {
        const ta = document.createElement('textarea');
        ta.value = value;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      setDone(true);
      window.setTimeout(() => setDone(false), 1800);
    } catch {
      window.prompt(`${label}:`, value);
    }
  };

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-[#ffe0ec] bg-white px-3.5 py-2.5">
      <div className="min-w-0">
        <p className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#c98aa0]">{label}</p>
        <p className="truncate font-display text-sm font-bold text-plum">{value}</p>
      </div>
      <button
        type="button"
        onClick={copy}
        aria-label={`${label} хуулах`}
        className="flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-[#fff0f5] text-[#ff2e63] transition-all hover:bg-[#ffd9e8] active:scale-95"
      >
        {done ? <Check size={16} /> : <Copy size={16} />}
      </button>
    </div>
  );
}

export default function PaymentModal({ open, onClose, onPaid }: Props) {
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async () => {
    setLoading(true);
    setError('');
    try {
      const result = await verifyUnlockCode(code);
      if (result.ok) {
        onPaid(result.ref);
        setCode('');
      } else {
        setError(result.error || 'Код буруу байна.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[90] flex items-center justify-center overflow-y-auto bg-[#54182e]/30 p-4 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
        >
          <motion.div className="absolute inset-0" onClick={onClose} aria-hidden />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="pay-title"
            className="relative my-auto w-full max-w-md rounded-[2rem] bg-white p-6 text-left shadow-[0_40px_110px_-30px_rgba(84,24,46,0.55)] ring-1 ring-[#ffd9e8] sm:p-7"
            initial={{ opacity: 0, y: 30, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 260, damping: 23 }}
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Хаах"
              className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#fff0f5] text-[#a05a72] transition-colors hover:bg-[#ffd9e8] hover:text-[#ff2e63]"
            >
              <X size={18} />
            </button>

            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ff5c8a] to-[#ff2e63] text-white shadow-lg shadow-rose-400/40">
              <Wallet size={22} />
            </span>

            <h2 id="pay-title" className="mt-4 font-display text-2xl font-bold text-plum">
              Төлбөр хийх
            </h2>
            <p className="mt-1 text-sm font-semibold text-[#a05a72]">
              Холбоос болон QR зөвхөн төлсний дараа нээгдэнэ
            </p>

            <div className="mt-4 flex items-baseline justify-between rounded-2xl bg-gradient-to-r from-[#fff0f5] to-[#fff7f3] px-5 py-4 ring-1 ring-[#ffe3ee]">
              <span className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-[#c1667f]">
                Нэг удаагийн төлбөр
              </span>
              <span className="font-display text-3xl font-bold text-[#ff2e63]">
                {PRICE.toLocaleString('mn-MN')}₮
              </span>
            </div>

            {/* ——— 1-р алхам: банкны шилжүүлэлт ——— */}
            <div className="mt-5">
              <div className="mb-2.5 flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.24em] text-[#ff2e63]">
                <Lock size={13} />
                1-р алхам · Шилжүүлээрэй
              </div>
              <div className="space-y-2">
                <CopyRow label="Нэр" value={OWNER.name} />
                <CopyRow label="Данс / IBAN" value={OWNER.account} />
                <CopyRow label="Нэмэлт IBAN" value={OWNER.iban} />
              </div>
            </div>

            {/* ——— 2-р алхам: хуулга илгээх ——— */}
            <div className="mt-5">
              <div className="mb-2.5 flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.24em] text-[#ff2e63]">
                <KeyRound size={13} />
                2-р алхам · Код аваарай
              </div>
              <p className="rounded-xl border border-dashed border-[#ffd0e2] bg-[#fffafd] px-4 py-3 text-sm font-semibold leading-relaxed text-[#a05a72]">
                Гүйлгээний хуулгаа <b className="text-plum">{OWNER.receiptTo}</b> рүү илгээгээд
                баталгаажуулалтын код аваарай.
              </p>
            </div>

            {/* ——— 3-р алхам: код бичих ——— */}
            <div className="mt-5">
              <div className="mb-2.5 flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.24em] text-[#ff2e63]">
                <Check size={13} />
                3-р алхам · Код бичээд нээ
              </div>
              <div className="flex gap-2">
                <input
                  value={code}
                  onChange={(e) => {
                    setCode(e.target.value);
                    if (error) setError('');
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') void submit();
                  }}
                  placeholder="Баталгаажуулалтын код"
                  autoCapitalize="characters"
                  autoComplete="off"
                  spellCheck={false}
                  className="min-w-0 flex-1 rounded-xl border-2 border-[#ffe0ec] bg-white px-4 py-3 font-display font-bold tracking-widest text-plum placeholder:font-semibold placeholder:tracking-normal placeholder:text-[#dca9bd] focus:border-[#ff8fb0] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={submit}
                  disabled={loading}
                  className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#ff5c8a] to-[#ff2e63] px-5 py-3 font-display text-sm font-bold text-white shadow-lg shadow-rose-400/30 transition-all hover:brightness-105 active:scale-95 disabled:opacity-70"
                >
                  {loading ? (
                    <motion.span
                      className="h-4 w-4 rounded-full border-2 border-white/40 border-t-white"
                      animate={{ rotate: 360 }}
                      transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                    />
                  ) : (
                    'Нээх'
                  )}
                </button>
              </div>
              {error && <p className="mt-2.5 text-sm font-bold text-[#ff2e63]">{error}</p>}
            </div>

            <p className="mt-5 border-t border-[#ffe0ec] pt-4 text-[11px] font-semibold leading-relaxed text-[#c98aa0]">
              Баталгаажуулалтын код зөвхөн төлбөр хийсэн хэрэглэгчид өгөгдөнө. QPay / SocialPay QR төлбөр дараагийн
              шатанд нэмэгдэнэ.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
