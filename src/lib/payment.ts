// ═══════════════════════════════════════════════════════════════
//  ТӨЛБӨРИЙН ДАВХАРГА — oguulber.mn
// ═══════════════════════════════════════════════════════════════
//
//  АЖИЛЛАЛАГА (одоогоор):
//  1) Хэрэглэгч банкны шилжүүлгээр 9,900₮ төлнө
//  2) Гүйлгээний хуулгаа Oguulber.mn рүү илгэээд код авна
//  3) Кодоо сайт дээр бичнэ → кодын SHA-256 хэштэй таарвал хуудас нээгдэнэ
//
//  ⚠ НУУЦ КОДЫГ ЭНД ФАЙЛД БИЧИЖ БОЛОХГҮЙ.
//    Зөвхөн хэш (SHA-256) нь жагсаалтанд байна — хэшээс кодыг ухарч гаргах боломжгүй.
//
//  ШИНЭ КОД ҮҮСГЭХ (эзэмшигч хийнэ үү):
//    1. Шинэ кодоо өөрөө сонгоно (жишээ: шинэ нууц код)
//    2. Chrome дээр Console нээж дараахыг бичээд Enter дарна уу:
//       crypto.subtle.digest('SHA-256', new TextEncoder().encode('КОДОО ЭНД БИЧ'))
//         .then(h => console.log([...new Uint8Array(h)].map(b => b.toString(16).padStart(2,'0')).join('')))
//    3. Гарсан 32-н утгыг доорх UNLOCK_HASHES жагсаалтад нэмнэ үү (хуучнаа устгана)
//    4. npm run build → шинэ код ажиллана, хуучин код хүчингүй болно
//
//  ДАРААГИЙН ШАТАНД (таны хэлсэн төлбөрийн процесс холбогдох үед):
//    • QPay Merchant V2 API — Монголын бүх банкны QR (1% хураамж,
//      утас/вэбсайтанд анх удаа 300,000₮). Server шаардлагатай
//      (callback баталгаажуулалт). payment.ts-ийг л солиорой.
//    • SocialPay invoice — утасны дугаараар нэхэмжлэх илгээх.
//    • Гадаад карт: Stripe Монголд нээлттэй биш. Paddle/LemonSqueezy
//      (merchant of record) сонголт боловч MNT-д тохирохгүй.
//      Монгол хэрэглэгчдэд QPay хамгийн зөв.
// ═══════════════════════════════════════════════════════════════

export type PaymentResult = {
  ok: boolean;
  ref: string;
};

/** Төлбөрийн үнэ (₮) */
export const PRICE = 9900;

/** Эзэмшигчийн мэдээлэл — банкны шилжүүлэлтэд харуулна */
export const OWNER = {
  name: 'Gantig Enkhtuvshin',
  account: '385100158455',
  iban: '850034',
  /** Гүйлгээний хуулгаа илгээх хаяг */
  receiptTo: 'Oguulber.mn',
  /** Холбоо барих хаяг (жишээ: '@gantig' Telegram) */
  contact: '',
};

/**
 * Баталгаажуулалтын нууц кодуудын SHA-256 хэш жагсаалт.
 * Нууц код энд тэмдэглэгдэхгүй — зөвхөн хэш нь байна.
 */
export const UNLOCK_HASHES: string[] = [
  '5467dd81019f6073db917adfba2578eb050837a0819b5d6ee9dc342dda94b567',
];

/** Кодын хэш үүсгэнэ (эзэмшигч шинэ код бүртгэхэд ашиглана) */
export async function hashCode(text: string): Promise<string> {
  const data = new TextEncoder().encode(text.trim().toUpperCase().replace(/\s+/g, ''));
  const digest = await crypto.subtle.digest('SHA-256', data);
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function sha256Hex(text: string): Promise<string> {
  return hashCode(text);
}

/** Кодыг шалгана — зөв бол хуудас нээгдэнэ */
export async function verifyUnlockCode(input: string): Promise<PaymentResult & { error?: string }> {
  const code = input.trim().toUpperCase().replace(/\s+/g, '');
  if (!code) return { ok: false, ref: '', error: 'Кодоо бичнэ үү.' };
  if (UNLOCK_HASHES.length === 0) {
    return { ok: false, ref: '', error: 'Код баталгаажуулах систем тохируулагдаагүй байна.' };
  }
  if (!globalThis.crypto?.subtle) {
    return { ok: false, ref: '', error: 'Хөтөч дээр https шаардлагатай (нууцлалын горим).' };
  }
  try {
    const hash = await sha256Hex(code);
    if (UNLOCK_HASHES.includes(hash)) {
      return { ok: true, ref: `UNLOCK-${hash.slice(0, 8).toUpperCase()}` };
    }
    return { ok: false, ref: '', error: 'Код буруу байна эсвэл хүчингүй байна.' };
  } catch {
    return { ok: false, ref: '', error: 'Баталгаажуулахад алдаа гарлаа. Дахин оролдоно уу.' };
  }
}
