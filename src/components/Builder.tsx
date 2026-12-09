import { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Copy, ExternalLink, Phone, QrCode, Sparkles } from 'lucide-react';
import Ambient from './Ambient';
import ClickHearts from './ClickHearts';
import PaymentModal from './PaymentModal';
import QrCodeModal from './QrCodeModal';
import QuestionScreen from './QuestionScreen';
import YesScreen from './YesScreen';
import { DEFAULT_DRAFT, type Draft, type SiteConfig } from '../types';
import { buildSiteUrl, getSite, loadDraft, makeSlug, saveDraft, saveSite } from '../lib/storage';
import { PRICE } from '../lib/payment';

const inputCls =
  'w-full rounded-xl border-2 border-[#ffe0ec] bg-white px-4 py-3 font-semibold text-plum transition-colors placeholder:font-medium placeholder:text-[#dca9bd] focus:border-[#ff8fb0] focus:outline-none';

function Field({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
        <span className="text-[11px] font-extrabold uppercase tracking-[0.24em] text-[#ff2e63]">{label}</span>
        {hint && <span className="text-[11px] font-semibold text-[#c98aa0]">{hint}</span>}
      </span>
      {children}
    </label>
  );
}

function Card({ n, title, children }: { n: string; title: string; children: ReactNode }) {
  return (
    <section className="rounded-3xl border border-[#ffd9e8] bg-white p-6 shadow-[0_24px_60px_-38px_rgba(255,46,99,0.5)] md:p-7">
      <div className="mb-5 flex items-center gap-3">
        <span className="flex h-9 w-9 -rotate-6 items-center justify-center rounded-xl bg-gradient-to-br from-[#ff5c8a] to-[#ff2e63] font-display text-sm font-bold text-white shadow-md shadow-rose-300">
          {n}
        </span>
        <h2 className="font-display text-lg font-bold text-plum">{title}</h2>
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Logo() {
  return (
    <svg viewBox="0 0 24 24" className="h-9 w-9" aria-hidden>
      <defs>
        <linearGradient id="hl" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ff5c8a" />
          <stop offset="1" stopColor="#ff2e63" />
        </linearGradient>
      </defs>
      <path
        fill="url(#hl)"
        d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
      />
      <path
        fill="none"
        stroke="#fff"
        strokeWidth="1.6"
        strokeLinecap="round"
        d="M8.6 9.1a2.4 2.4 0 0 1 3.4-1.7m3.4 3.4a2.4 2.4 0 0 1-3.4 1.7"
      />
    </svg>
  );
}

/** Утасны дэлгэцэн дээрх амьд урьдчилан харах */
function PhonePreview({ draft }: { draft: Draft }) {
  const [stage, setStage] = useState<'ask' | 'yes'>('ask');
  const [noCount, setNoCount] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);

  const site: SiteConfig = { ...draft, slug: 'preview', paid: true, createdAt: 0 };

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: 0 });
  }, [stage]);

  const chip = (active: boolean) =>
    `cursor-pointer rounded-full px-4 py-2 text-xs font-extrabold transition-all ${
      active
        ? 'bg-gradient-to-r from-[#ff5c8a] to-[#ff2e63] text-white shadow-md shadow-rose-300'
        : 'border border-[#ffd0e2] bg-white text-[#a05a72] hover:border-[#ff8fb0]'
    }`;

  return (
    <div>
      <div className="mb-4 flex items-center justify-center gap-2">
        <button type="button" className={chip(stage === 'ask')} onClick={() => setStage('ask')}>
          Асуулт
        </button>
        <button type="button" className={chip(stage === 'yes')} onClick={() => setStage('yes')}>
          Баярлалын хуудас
        </button>
      </div>

      <div className="relative mx-auto w-full max-w-[340px]">
        <div className="h-[640px] overflow-hidden rounded-[2.5rem] border-[10px] border-[#1e293b] bg-cream shadow-[0_36px_80px_-30px_rgba(84,24,46,0.5)]">
          <div ref={scrollRef} className="relative h-full overflow-y-auto">
            <div className="pointer-events-none absolute left-1/2 top-0 z-30 h-5 w-28 -translate-x-1/2 rounded-b-2xl bg-[#1e293b]" />
            {stage === 'ask' ? (
              <QuestionScreen
                site={site}
                noCount={noCount}
                onNo={() => setNoCount((c) => c + 1)}
                onYes={() => setStage('yes')}
                containerClass="min-h-[560px]"
              />
            ) : (
              <YesScreen
                site={site}
                noCount={noCount}
                onCelebrate={() => undefined}
                containerClass="min-h-[560px]"
              />
            )}
          </div>
        </div>
        <p className="mt-3 text-center text-[11px] font-bold uppercase tracking-[0.22em] text-[#c98aa0]">
          Амьд урьдчилан харах
        </p>
      </div>
    </div>
  );
}

export default function Builder() {
  const [draft, setDraft] = useState<Draft>(() => loadDraft() ?? { ...DEFAULT_DRAFT });
  const [payOpen, setPayOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  // Төлсөн хуудасны идэвхийн хугацаа — 2 минут
  const REVEAL_MS = 2 * 60 * 1000;
  const REVEAL_KEY = 'heartlink.revealUntil.v1';

  const [revealUntil, setRevealUntil] = useState<number | null>(() => {
    try {
      const raw = window.localStorage.getItem(REVEAL_KEY);
      const value = raw ? Number(raw) : 0;
      return value > Date.now() ? value : null;
    } catch {
      return null;
    }
  });
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    if (revealUntil === null) return;
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [revealUntil]);

  useEffect(() => {
    if (revealUntil !== null && now >= revealUntil) {
      setRevealUntil(null);
      setQrOpen(false);
      try {
        window.localStorage.removeItem(REVEAL_KEY);
      } catch {
        // хадгалах боломжгүй үед тооцохгүй
      }
    }
  }, [revealUntil, now]);

  useEffect(() => {
    saveDraft(draft);
  }, [draft]);

  // Төлсөн хуудас байвал өөрчлөлтүүд шууд шинэчлэгдэнэ
  useEffect(() => {
    if (!draft.slug) return;
    const existing = getSite(draft.slug);
    if (existing?.paid) {
      saveSite({ ...draft, paid: true, createdAt: existing.createdAt });
    }
  }, [draft]);

  const paidSite = draft.slug ? getSite(draft.slug) : null;
  const isPaid = Boolean(paidSite?.paid);
  const link = isPaid ? buildSiteUrl(draft.slug) : '';

  const revealActive = revealUntil !== null && now < revealUntil;
  const remainingMs = revealUntil ? Math.max(0, revealUntil - now) : 0;
  const mm = String(Math.floor(remainingMs / 60000)).padStart(2, '0');
  const ss = String(Math.floor((remainingMs % 60000) / 1000)).padStart(2, '0');

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) =>
    setDraft((prev) => ({ ...prev, [key]: value }));

  const lines = (value: string[]) => value.join('\n');
  const toLines = (value: string) =>
    value
      .split('\n')
      .map((v) => v.trim())
      .filter(Boolean);

  const handlePaid = () => {
    const slug = draft.slug || makeSlug(draft.name);
    const existing = getSite(slug);
    saveSite({ ...draft, slug, paid: true, createdAt: existing?.createdAt ?? Date.now() });
    setDraft((prev) => ({ ...prev, slug }));
    setPayOpen(false);

    // Төлсөн хуудас 2 минут идэвхтэй байна
    const until = Date.now() + REVEAL_MS;
    setNow(Date.now());
    setRevealUntil(until);
    try {
      window.localStorage.setItem(REVEAL_KEY, String(until));
    } catch {
      // хадгалах боломжгүй үед тооцохгүй
    }
  };

  const copyLink = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(link);
      } else {
        throw new Error('no clipboard');
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt('Холбоосыг хуулна уу:', link);
    }
  };

  const reset = () => {
    if (window.confirm('Бүх өөрчлөлтөө устгаж шинээр эхлэх үү?')) {
      setDraft({ ...DEFAULT_DRAFT });
    }
  };

  return (
    <div className="relative min-h-dvh bg-cream font-sans text-plum antialiased">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(1200px_820px_at_50%_-12%,#ffe3ee,transparent_62%),radial-gradient(920px_720px_at_102%_100%,#ffe8d9,transparent_55%),radial-gradient(920px_720px_at_-2%_100%,#ffe3ee,transparent_55%)]"
      />
      <Ambient />

      {/* header */}
      <header className="relative z-20 border-b border-[#ffd9e8] bg-white/70 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3.5">
          <div className="flex items-center gap-2.5">
            <Logo />
            <div className="text-left">
              <p className="font-display text-base font-bold leading-none tracking-tight text-plum md:text-lg">
                oguulber.mn
              </p>
              <p className="mt-0.5 text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#c98aa0]">
                хайрын хуудас үүсгэгч
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={reset}
              className="cursor-pointer rounded-full border border-[#ffd0e2] bg-white px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#a05a72] transition-colors hover:border-[#ff8fb0] hover:text-[#ff2e63]"
            >
              Шинээр эхлэх
            </button>
            <span className="hidden rounded-full bg-[#fff0f5] px-3.5 py-2 text-[10px] font-extrabold uppercase tracking-[0.18em] text-[#c1667f] sm:inline">
              Туршилтын горим
            </span>
          </div>
        </div>
      </header>

      <main className="relative z-10 mx-auto max-w-6xl px-5 pb-24 pt-12">
        {/* hero */}
        <motion.div
          initial={{ opacity: 0, y: 26 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-10 max-w-3xl"
        >
          <p className="flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-[0.3em] text-[#ff2e63]">
            <Sparkles size={14} />
            Хэрэглэгч бүр өөрийн website тай
          </p>
          <h1 className="mt-4 font-display text-[clamp(1.9rem,5vw,3.3rem)] font-bold leading-[1.15] text-plum">
            Асуулт,хариулт үгсээ бичээд
            <br className="hidden sm:block" />{' '}
            <span className="bg-gradient-to-r from-[#ff2e63] to-[#ff8fb0] bg-clip-text text-transparent">
              Линк, QR
            </span>{' '}
            аваарай
          </h1>
          <p className="mt-4 max-w-xl text-base font-semibold leading-relaxed text-[#a05a72]">
            Бүх үгсийг өөрчилж болно. Хэрэглэгч бүрт өөр линк, өөр QR код үүснэ — зөвхөн төлбөр хийсний дараа нээгдэнэ.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {['1. Үгсээ бич', '2. Амьд хар', '3. Төлбөр', '4. Холбоос + QR'].map((step) => (
              <span
                key={step}
                className="rounded-full border border-[#ffd9e8] bg-white/80 px-3.5 py-1.5 text-xs font-extrabold text-[#b76a82] shadow-sm"
              >
                {step}
              </span>
            ))}
          </div>
        </motion.div>

        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
          {/* ——— forms ——— */}
          <div className="space-y-6">
            <Card n="1" title="Хэнд зориулж байгаа вэ?">
              <Field label="Нэр" hint="Энд нэрийг нь бич">
                <input
                  className={inputCls}
                  value={draft.name}
                  maxLength={40}
                  onChange={(e) => set('name', e.target.value)}
                  placeholder="Ж: Намуунзул"
                />
              </Field>
              <Field label="Дээд талын үг" hint="заавал биш">
                <input
                  className={inputCls}
                  value={draft.topMotto}
                  maxLength={120}
                  onChange={(e) => set('topMotto', e.target.value)}
                  placeholder="Ж: Хайр нь бүх зүйлийг ойлгож, уучлаарай"
                />
              </Field>
            </Card>

            <Card n="2" title="Асуулт болон хариултууд">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Асуултын эхний мөр">
                  <input
                    className={inputCls}
                    value={draft.question}
                    maxLength={90}
                    onChange={(e) => set('question', e.target.value)}
                    placeholder="Ж: Маргааш надтай"
                  />
                </Field>
                <Field label="Онцгой (тод) мөр" hint="улаан өнгөөр">
                  <input
                    className={inputCls}
                    value={draft.questionAccent}
                    maxLength={60}
                    onChange={(e) => set('questionAccent', e.target.value)}
                    placeholder="Ж: болзох уу?"
                  />
                </Field>
              </div>
              <Field label="«Тийм» товчлуурын үг">
                <input
                  className={inputCls}
                  value={draft.yesLabel}
                  maxLength={40}
                  onChange={(e) => set('yesLabel', e.target.value)}
                  placeholder="Ж: Тийм ээ"
                />
              </Field>
              <Field label="«Үгүй» товчлуурын ээлжит үгс" hint="нэг мөрт — тус бүр нь даралтанд ээлжлэнэ">
                <textarea
                  className={`${inputCls} min-h-44 resize-y font-mono text-sm leading-relaxed`}
                  value={lines(draft.noLabels)}
                  onChange={(e) => set('noLabels', toLines(e.target.value))}
                  placeholder={'Үгүй\nИтгэлтэй юу?'}
                />
              </Field>
              <Field label="Томъёолол (caption)" hint="нэг мөрт">
                <textarea
                  className={`${inputCls} min-h-32 resize-y font-mono text-sm leading-relaxed`}
                  value={lines(draft.captions)}
                  onChange={(e) => set('captions', toLines(e.target.value))}
                  placeholder={'Сайн бодоорой кк…\nЗөрүүд байна шүү…'}
                />
              </Field>
            </Card>

            <Card n="3" title="Баярлалын хуудас">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Гарчиг">
                  <input
                    className={inputCls}
                    value={draft.celebrateTitle}
                    maxLength={20}
                    onChange={(e) => set('celebrateTitle', e.target.value)}
                    placeholder="Ж: Ураааа!"
                  />
                </Field>
                <Field label="Товч мэдээлэл">
                  <input
                    className={inputCls}
                    value={draft.meta}
                    maxLength={60}
                    onChange={(e) => set('meta', e.target.value)}
                    placeholder="Ж: Бямба гариг · 19:00"
                  />
                </Field>
              </div>
              <Field label="Баярын мөр" hint="{name} = нэр орно">
                <input
                  className={inputCls}
                  value={draft.celebrateLine}
                  maxLength={120}
                  onChange={(e) => set('celebrateLine', e.target.value)}
                  placeholder="Ж: Уулзъя, {name}"
                />
              </Field>
              <Field label="Тэмдэглэх товч">
                <input
                  className={inputCls}
                  value={draft.celebrateBtn}
                  maxLength={40}
                  onChange={(e) => set('celebrateBtn', e.target.value)}
                  placeholder="Ж: Бас нэг тэмдэглэе"
                />
              </Field>
            </Card>

            <Card n="4" title="Чухал тэмдэглэл">
              <Field label="Гарчиг">
                <input
                  className={inputCls}
                  value={draft.noteTitle}
                  maxLength={120}
                  onChange={(e) => set('noteTitle', e.target.value)}
                  placeholder="Ж: Гадаа хүйтэн байна шүү"
                />
              </Field>
              <Field label="Тайлбар">
                <textarea
                  className={`${inputCls} min-h-28 resize-y leading-relaxed`}
                  value={draft.noteBody}
                  maxLength={400}
                  onChange={(e) => set('noteBody', e.target.value)}
                  placeholder="Ж: Дулаан хувцаслаарай — малгай, бээлийгээ ч мартав аа."
                />
              </Field>
              <Field label="Гарын үсэг" hint="{name} = нэр орно">
                <input
                  className={inputCls}
                  value={draft.signoff}
                  maxLength={120}
                  onChange={(e) => set('signoff', e.target.value)}
                  placeholder="Ж: Тэсгэлгүй хүлээнэ — {name}"
                />
              </Field>
            </Card>

            {/* ——— payment / reveal ——— */}
            {!revealActive ? (
              <section className="rounded-3xl border-2 border-dashed border-[#ff8fb0] bg-gradient-to-br from-[#fff0f5] via-white to-[#fff7f3] p-6 shadow-[0_24px_60px_-38px_rgba(255,46,99,0.5)] md:p-7">
                <div className="flex flex-wrap items-end justify-between gap-4">
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.26em] text-[#ff2e63]">
                      4-р шатлал · Төлбөр
                    </p>
                    <p className="mt-2 font-display text-4xl font-bold text-plum">
                      {PRICE.toLocaleString('mn-MN')}
                      <span className="text-[#ff8fb0]">₮</span>
                    </p>
                    <p className="mt-1 text-sm font-semibold text-[#a05a72]">
                      Төлсний дараа л холбоос болон QR нээгдэнэ
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPayOpen(true)}
                    className="flex cursor-pointer items-center gap-2.5 rounded-full bg-gradient-to-b from-[#ff5c8a] to-[#ff2e63] px-7 py-4 font-display text-base font-bold text-white shadow-[0_20px_45px_-14px_rgba(255,46,99,0.6)] transition-all hover:brightness-105 active:scale-95"
                  >
                    Хуудас бэлэн болгох
                    <ArrowRight size={18} />
                  </button>
                </div>
                <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-dashed border-[#ffd0e2] pt-4 text-xs font-bold text-[#b76a82]">
                  <span>✓ Өөрийн линк</span>
                  <span>✓ QR код (PNG)</span>
                  <span>✓ Хязгааргүй өөрчлөлт</span>
                </div>
              </section>
            ) : (
              <motion.section
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-3xl border-2 border-[#86efac] bg-white p-6 shadow-[0_24px_60px_-38px_rgba(16,185,129,0.4)] md:p-7"
              >
                <span className="inline-flex items-center gap-2 rounded-full bg-[#ecfdf5] px-4 py-2 text-[11px] font-extrabold uppercase tracking-[0.2em] text-[#059669] ring-1 ring-[#a7f3d0]">
                  <Check size={14} />
                  Төлсөн · Хуудас идэвхтэй
                </span>

                {/* 2 минутын хугацаатай анхааруулга */}
                <div className="mt-4 flex items-start gap-3 rounded-2xl border border-[#ffd9e8] bg-[#fff7f3] px-4 py-3">
                  <span className="shrink-0 rounded-full bg-[#ff2e63] px-2.5 py-1 font-mono text-xs font-extrabold tabular-nums text-white shadow-sm">
                    {mm}:{ss}
                  </span>
                  <p className="text-xs font-bold leading-relaxed text-[#c1667f]">
                    Энэ хуудас 2 минутын дараа алга болох тул qr, линк ээ хурдан татаж аваарай🤗
                  </p>
                </div>

                <p className="mt-5 text-[11px] font-extrabold uppercase tracking-[0.24em] text-[#ff2e63]">
                  Таны холбоос
                </p>
                <div className="mt-2 flex gap-2">
                  <input
                    readOnly
                    value={link}
                    onFocus={(e) => e.target.select()}
                    className="min-w-0 flex-1 rounded-xl border-2 border-[#ffe0ec] bg-[#fffafd] px-4 py-3 text-sm font-bold text-plum focus:border-[#ff8fb0] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={copyLink}
                    aria-label="Холбоос хуулах"
                    className="flex h-[46px] w-[46px] shrink-0 cursor-pointer items-center justify-center rounded-xl bg-gradient-to-b from-[#ff5c8a] to-[#ff2e63] text-white shadow-md shadow-rose-300 transition-transform hover:scale-105 active:scale-95"
                  >
                    {copied ? <Check size={19} /> : <Copy size={19} />}
                  </button>
                </div>

                <div className="mt-3 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setQrOpen(true)}
                    className="flex cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#ffd0e2] bg-white px-4 py-3 text-sm font-extrabold text-[#a05a72] transition-all hover:bg-[#fff7f3] active:scale-95"
                  >
                    <QrCode size={17} />
                    QR үзэх
                  </button>
                  <a
                    href={link}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center justify-center gap-2 rounded-full border-2 border-[#ffd0e2] bg-white px-4 py-3 text-sm font-extrabold text-[#a05a72] transition-all hover:bg-[#fff7f3] active:scale-95"
                  >
                    <ExternalLink size={17} />
                    Нээх
                  </a>
                </div>

                <p className="mt-4 text-[11px] font-semibold leading-relaxed text-[#c98aa0]">
                  Туршилтын горим: хуудас одоогоор таны хөтөч дээр хадгалагдаж байна — сервер холболт дараагийн шатанд
                  (төлбөрийн процесстэй хамт) холбогдоно.
                </p>
              </motion.section>
            )}
          </div>

          {/* ——— preview rail ——— */}
          <aside className="lg:sticky lg:top-6 lg:self-start">
            <PhonePreview draft={draft} />
          </aside>
        </div>
      </main>

      <footer className="relative z-10 border-t border-[#ffd9e8] bg-white/70 py-6 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-5 sm:flex-row sm:justify-between">
          <p className="text-center text-xs font-bold uppercase tracking-[0.24em] text-[#c98aa0] sm:text-left">
            oguulber.mn · хайрын хуудас үүсгэгч
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <a
              href="https://www.instagram.com/oguulber.mn"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-full border border-[#ffd0e2] bg-white px-3.5 py-2 text-xs font-extrabold text-[#a05a72] transition-all hover:border-[#ff8fb0] hover:text-[#ff2e63]"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zm0 10.162a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
              </svg>
              oguulber.mn
            </a>

            <a
              href="https://www.tiktok.com/@oguulber.mn"
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-2 rounded-full border border-[#ffd0e2] bg-white px-3.5 py-2 text-xs font-extrabold text-[#a05a72] transition-all hover:border-[#ff8fb0] hover:text-[#ff2e63]"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" fill="currentColor" aria-hidden="true">
                <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />
              </svg>
              oguulber.mn
            </a>

            <a
              href="tel:+97695657778"
              className="flex items-center gap-2 rounded-full border border-[#ffd0e2] bg-white px-3.5 py-2 text-xs font-extrabold text-[#a05a72] transition-all hover:border-[#ff8fb0] hover:text-[#ff2e63]"
            >
              <Phone size={15} />
              +976 95657778
            </a>
          </div>
        </div>
      </footer>

      <PaymentModal open={payOpen} onClose={() => setPayOpen(false)} onPaid={handlePaid} />

      <QrCodeModal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        url={link}
        title={`${draft.name || 'Таны'}-д зориулсан QR код`}
        filename={`${draft.slug || 'qr'}-qr-code.png`}
      />

      <ClickHearts />
      <div aria-hidden className="grain pointer-events-none fixed inset-0 z-[70]" />
    </div>
  );
}
