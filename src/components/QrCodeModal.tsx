import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Copy, Download, Heart, X } from 'lucide-react';
import QRCode from 'qrcode';

type QrData = ReturnType<typeof QRCode.create>;

type Props = {
  open: boolean;
  onClose: () => void;
  /** QR-д шиврэх холбоос */
  url: string;
  /** Гарчиг (жишээ: "Narantuya-д зориулсан QR код") */
  title: string;
  /** Татаж авах файлын нэр */
  filename?: string;
};

const QR_BG = '#fff7f3';

function roundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.arcTo(x + width, y, x + width, y + r, r);
  ctx.lineTo(x + width, y + height - r);
  ctx.arcTo(x + width, y + height, x + width - r, y + height, r);
  ctx.lineTo(x + r, y + height);
  ctx.arcTo(x, y + height, x, y + height - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

function drawHeart(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  ctx.beginPath();
  ctx.moveTo(cx, cy + size * 0.9);
  ctx.bezierCurveTo(cx - size * 1.4, cy + size * 0.1, cx - size * 0.8, cy - size * 0.9, cx, cy - size * 0.25);
  ctx.bezierCurveTo(cx + size * 0.8, cy - size * 0.9, cx + size * 1.4, cy + size * 0.1, cx, cy + size * 0.9);
  ctx.closePath();
}

function drawCustomQr(qr: QrData, canvas: HTMLCanvasElement, pixels: number) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  canvas.width = pixels;
  canvas.height = pixels;

  const size = qr.modules.size;
  const quietZone = 4;
  const scale = pixels / (size + quietZone * 2);

  ctx.clearRect(0, 0, pixels, pixels);
  ctx.fillStyle = QR_BG;
  ctx.fillRect(0, 0, pixels, pixels);

  const ink = ctx.createLinearGradient(0, 0, pixels, pixels);
  ink.addColorStop(0, '#54182e');
  ink.addColorStop(0.55, '#8f1d49');
  ink.addColorStop(1, '#c22558');

  const isFinder = (x: number, y: number) =>
    (x < 7 && y < 7) || (x >= size - 7 && y < 7) || (x < 7 && y >= size - 7);

  ctx.fillStyle = ink;
  const inset = scale * 0.055;
  const moduleSize = scale - inset * 2;
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      if (!qr.modules.data[y * size + x] || isFinder(x, y)) continue;
      roundedRect(
        ctx,
        (x + quietZone) * scale + inset,
        (y + quietZone) * scale + inset,
        moduleSize,
        moduleSize,
        scale * 0.26,
      );
      ctx.fill();
    }
  }

  const drawFinder = (moduleX: number, moduleY: number) => {
    const x = (moduleX + quietZone) * scale;
    const y = (moduleY + quietZone) * scale;

    ctx.fillStyle = ink;
    roundedRect(ctx, x, y, scale * 7, scale * 7, scale * 1.55);
    ctx.fill();

    ctx.fillStyle = QR_BG;
    roundedRect(ctx, x + scale, y + scale, scale * 5, scale * 5, scale * 1.05);
    ctx.fill();

    ctx.fillStyle = ink;
    roundedRect(ctx, x + scale * 2, y + scale * 2, scale * 3, scale * 3, scale * 0.72);
    ctx.fill();
  };

  drawFinder(0, 0);
  drawFinder(size - 7, 0);
  drawFinder(0, size - 7);

  const logoSize = pixels * 0.19;
  const logoX = (pixels - logoSize) / 2;
  const logoY = logoX;
  ctx.save();
  ctx.shadowColor = 'rgba(84, 24, 46, 0.16)';
  ctx.shadowBlur = pixels * 0.012;
  ctx.shadowOffsetY = pixels * 0.004;
  ctx.fillStyle = '#ffffff';
  roundedRect(ctx, logoX, logoY, logoSize, logoSize, logoSize * 0.3);
  ctx.fill();
  ctx.restore();

  ctx.strokeStyle = '#ffd9e8';
  ctx.lineWidth = Math.max(1, pixels * 0.003);
  roundedRect(ctx, logoX, logoY, logoSize, logoSize, logoSize * 0.3);
  ctx.stroke();

  const heartGradient = ctx.createLinearGradient(logoX, logoY, logoX + logoSize, logoY + logoSize);
  heartGradient.addColorStop(0, '#ff5c8a');
  heartGradient.addColorStop(1, '#ff2e63');
  ctx.fillStyle = heartGradient;
  drawHeart(ctx, pixels / 2, pixels / 2 - logoSize * 0.015, logoSize * 0.255);
  ctx.fill();
}

async function copyText(text: string) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  const copied = document.execCommand('copy');
  textarea.remove();
  if (!copied) throw new Error('Copy failed');
}

export default function QrCodeModal({ open, onClose, url, title, filename = 'qr-code.png' }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [copyStatus, setCopyStatus] = useState<'idle' | 'copied' | 'error'>('idle');
  const qr = useMemo(() => (open ? QRCode.create(url, { errorCorrectionLevel: 'H' }) : null), [open, url]);

  useEffect(() => {
    if (!open || !qr) return;
    if (canvasRef.current) drawCustomQr(qr, canvasRef.current, 640);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose, qr]);

  const handleCopy = async () => {
    try {
      await copyText(url);
      setCopyStatus('copied');
    } catch {
      setCopyStatus('error');
    }
    window.setTimeout(() => setCopyStatus('idle'), 2200);
  };

  const handleDownload = () => {
    if (!qr) return;
    const exportCanvas = document.createElement('canvas');
    drawCustomQr(qr, exportCanvas, 1200);
    exportCanvas.toBlob((blob) => {
      if (!blob) return;
      const objectUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = objectUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    }, 'image/png');
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[80] flex items-center justify-center overflow-y-auto bg-[#54182e]/25 p-4 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.22 }}
        >
          <motion.div
            className="absolute inset-0"
            onClick={onClose}
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="qr-title"
            className="relative my-auto w-full max-w-sm rounded-[2rem] bg-white/95 p-6 text-center shadow-[0_35px_100px_-25px_rgba(84,24,46,0.5)] ring-1 ring-white sm:p-7"
            initial={{ opacity: 0, y: 28, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ type: 'spring', stiffness: 260, damping: 23 }}
          >
            <button
              type="button"
              onClick={onClose}
              autoFocus
              aria-label="Хаах"
              className="absolute right-4 top-4 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#fff0f5] text-[#a05a72] transition-colors hover:bg-[#ffd9e8] hover:text-[#ff2e63]"
            >
              <X size={18} />
            </button>

            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[#fff0f5] text-[#ff2e63]">
              <Heart size={21} fill="currentColor" strokeWidth={0} />
            </span>
            <h2 id="qr-title" className="mt-4 font-display text-xl font-bold text-plum">
              {title}
            </h2>
            <p className="mt-2 text-sm font-semibold leading-relaxed text-[#a05a72]">
              Утасныхаа камераар уншуулаад шууд энэ хуудас руу орж болно.
            </p>

            <div className="mx-auto mt-5 max-w-[290px] rounded-[1.6rem] bg-white p-3 shadow-lg shadow-rose-200/40 ring-1 ring-[#ffd9e8]">
              <canvas
                ref={canvasRef}
                role="img"
                aria-label="Вэбсайтын QR код"
                className="block aspect-square w-full rounded-[1.1rem]"
              />
            </div>

            <p
              className="mx-auto mt-4 max-w-full truncate rounded-full bg-[#fff7f3] px-4 py-2 text-xs font-bold text-[#b76a82]"
              title={url}
            >
              {url.replace(/^https?:\/\//, '')}
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={handleDownload}
                className="flex cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-b from-[#ff5c8a] to-[#ff2e63] px-4 py-3 text-sm font-extrabold text-white shadow-lg shadow-rose-500/25 transition-transform hover:scale-[1.03] active:scale-95"
              >
                <Download size={17} />
                PNG татах
              </button>
              <button
                type="button"
                onClick={handleCopy}
                aria-live="polite"
                className="flex cursor-pointer items-center justify-center gap-2 rounded-full border-2 border-[#ffd0e2] bg-white px-4 py-3 text-sm font-extrabold text-[#a05a72] transition-all hover:bg-[#fff7f3] active:scale-95"
              >
                {copyStatus === 'copied' ? <Check size={17} className="text-[#ff2e63]" /> : <Copy size={17} />}
                {copyStatus === 'copied' ? 'Хууллаа' : copyStatus === 'error' ? 'Дахин оролдоорой' : 'Холбоос хуулах'}
              </button>
            </div>

            <p className="mt-4 text-[11px] font-semibold leading-relaxed text-[#c98aa0]">
              Код нь энэ холбоос руу чиглэнэ.
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
