import { useState } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Heart, QrCode } from 'lucide-react';
import Ambient from './Ambient';
import ClickHearts from './ClickHearts';
import Confetti from './Confetti';
import QuestionScreen from './QuestionScreen';
import QrCodeModal from './QrCodeModal';
import YesScreen from './YesScreen';
import { buildSiteUrl, getSite } from '../lib/storage';

function StatusScreen({ title, body }: { title: string; body: string }) {
  return (
    <div className="relative flex min-h-dvh flex-col items-center justify-center px-5 text-center">
      <Ambient />
      <div className="relative z-10 w-full max-w-md rounded-[2rem] bg-white/80 p-10 shadow-[0_30px_80px_-30px_rgba(255,46,99,0.35)] ring-1 ring-white backdrop-blur-xl">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fff0f5] text-[#ff2e63]">
          <Heart size={26} fill="currentColor" strokeWidth={0} />
        </span>
        <h1 className="mt-5 font-display text-2xl font-bold text-plum">{title}</h1>
        <p className="mt-3 font-semibold leading-relaxed text-[#a05a72]">{body}</p>
      </div>
      <div aria-hidden className="grain pointer-events-none fixed inset-0 z-[70]" />
    </div>
  );
}

/** Хэрэглэгчийн өөрийн хуудас (?p=slug) */
export default function PublishedSite({ slug }: { slug: string }) {
  const site = getSite(slug);

  const [stage, setStage] = useState<'ask' | 'yes'>('ask');
  const [noCount, setNoCount] = useState(0);
  const [burst, setBurst] = useState(0);
  const [qrOpen, setQrOpen] = useState(false);

  if (!site) {
    return (
      <StatusScreen
        title="Хуудас олдсонгүй"
        body="Энэ холбоос буруу байж магадгүй. Хуудасаа үүсгэсэн хүнээс зөв холбоосыг аваарай."
      />
    );
  }

  if (!site.paid) {
    return (
      <StatusScreen
        title="Төлбөр хийгдээгүй байна"
        body="Энэ хуудас одоогоор нээгдээгүй байна. Хуудас эзэмшигч төлбөрөө хийсний дараа нээгдэнэ."
      />
    );
  }

  const sayYes = () => {
    window.scrollTo({ top: 0 });
    setStage('yes');
    setBurst((b) => b + 1);
  };

  return (
    <div className="relative min-h-dvh bg-cream font-sans text-plum antialiased">
      <div
        aria-hidden
        className="pointer-events-none fixed inset-0 z-0 bg-[radial-gradient(1200px_820px_at_50%_-12%,#ffe3ee,transparent_62%),radial-gradient(920px_720px_at_102%_100%,#ffe8d9,transparent_55%),radial-gradient(920px_720px_at_-2%_100%,#ffe3ee,transparent_55%)]"
      />

      <Ambient />

      <AnimatePresence mode="wait">
        {stage === 'ask' ? (
          <QuestionScreen key="ask" site={site} noCount={noCount} onNo={() => setNoCount((c) => c + 1)} onYes={sayYes} />
        ) : (
          <YesScreen key="yes" site={site} noCount={noCount} onCelebrate={() => setBurst((b) => b + 1)} />
        )}
      </AnimatePresence>

      <button
        type="button"
        onClick={() => setQrOpen(true)}
        aria-haspopup="dialog"
        className="fixed right-4 top-4 z-40 flex cursor-pointer items-center gap-2 rounded-full border border-white/80 bg-white/70 px-4 py-2.5 text-xs font-extrabold text-[#a05a72] shadow-sm backdrop-blur-md transition-all hover:scale-105 hover:bg-white hover:text-[#ff2e63] active:scale-95"
      >
        <QrCode size={17} />
        QR код
      </button>

      <QrCodeModal
        open={qrOpen}
        onClose={() => setQrOpen(false)}
        url={buildSiteUrl(slug)}
        title={`${site.name}-д зориулсан QR код`}
        filename={`${slug}-qr-code.png`}
      />

      {stage === 'yes' && <Confetti trigger={burst} />}

      <ClickHearts />
      <div aria-hidden className="grain pointer-events-none fixed inset-0 z-[70]" />
    </div>
  );
}
