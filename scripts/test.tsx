/**
 * oguulber.mn — хэвлэлтээс өмнөх тест
 * Ажиллуулах: npx tsx scripts/test.tsx
 */
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToString } from 'react-dom/server';

/* ── Browser орчинг хиймэл байдлаар бүтээнэ ── */
const noop = () => {};
const mem = new Map<string, string>();

const doc = {
  addEventListener: noop,
  removeEventListener: noop,
  documentElement: { style: {}, clientWidth: 1280, clientHeight: 800 },
  body: { appendChild: noop, removeChild: noop, style: {} },
  visibilityState: 'visible',
  createElement: () => ({
    style: {},
    setAttribute: noop,
    appendChild: noop,
    remove: noop,
    click: noop,
    getContext: () => null,
  }),
};

const win = {
  document: doc,
  localStorage: {
    getItem: (k: string) => (mem.has(k) ? (mem.get(k) as string) : null),
    setItem: (k: string, v: string) => {
      mem.set(k, String(v));
    },
    removeItem: (k: string) => {
      mem.delete(k);
    },
    clear: () => {
      mem.clear();
    },
  },
  location: { origin: 'https://oguulber.mn', pathname: '/', href: 'https://oguulber.mn/', search: '' },
  addEventListener: noop,
  removeEventListener: noop,
  matchMedia: () => ({ matches: false, addEventListener: noop, removeEventListener: noop }),
  requestAnimationFrame: (cb: (t: number) => number) => setTimeout(() => cb(Date.now()), 0),
  cancelAnimationFrame: (id: ReturnType<typeof setTimeout>) => clearTimeout(id),
  getComputedStyle: () => ({ getPropertyValue: () => '' }),
  innerWidth: 1280,
  innerHeight: 800,
};

(globalThis as unknown as { window: typeof win }).window = win;
(globalThis as unknown as { document: typeof doc }).document = doc;

const passed: string[] = [];
function ok(name: string, cond: boolean) {
  assert.ok(cond, `✗ ${name}`);
  passed.push(`  ✓ ${name}`);
}

/* ── Модули ── */
const { PRICE, OWNER, UNLOCK_HASHES, verifyUnlockCode } = await import('../src/lib/payment.ts');
const { makeSlug, saveDraft, loadDraft, saveSite, getSite, buildSiteUrl } = await import('../src/lib/storage.ts');
const { DEFAULT_DRAFT, fillTokens } = await import('../src/types.ts');

/* 1. Үнэ */
ok('Үнэ 9,900₮ байна', PRICE === 9900);

/* 2. Банкны мэдээлэл */
ok('Нэр: Gantig Enkhtuvshin', OWNER.name === 'Gantig Enkhtuvshin');
ok('Данс: 385100158455', OWNER.account === '385100158455');
ok('IBAN: 850034', OWNER.iban === '850034');
ok('Хуулга илгээх хаяг: Oguulber.mn', OWNER.receiptTo === 'Oguulber.mn');

/* 3. Нээх кодын систем
   ⚠ Жинхэнэ нууц код энд ФАЙЛД БИЧИЖ БОЛОХГҮЙ — зөвхөн UNLOCK_CODE
     орчны хувьсагчаар дамжуулж шалгана (нээлттэй эх сурвалжид гарахгүй). */
ok('Хэшүүд тохируулагдсан', UNLOCK_HASHES.length > 0);
ok('Хэшүүд формат зөв (64 hex)', UNLOCK_HASHES.every((h) => /^[0-9a-f]{64}$/.test(h)));
const bad = await verifyUnlockCode('WRONG-CODE');
ok('Буруу код хаагддаг', bad.ok === false && Boolean(bad.error));
const empty = await verifyUnlockCode('   ');
ok('Хоосон код хаагддаг', empty.ok === false);
const oldCode = await verifyUnlockCode('TEST-OGUUL');
ok('Хуучин кодууд хүчингүй', oldCode.ok === false);
const rotated = await verifyUnlockCode('060500');
ok('Эргэлзээгүйгээр хуучин код хүчингүй', rotated.ok === false);

const realCode = process.env.UNLOCK_CODE;
if (realCode) {
  const good = await verifyUnlockCode(realCode);
  ok('Жинхэнэ код нээдэг (UNLOCK_CODE)', good.ok === true);
  const spaced = await verifyUnlockCode(`  ${realCode}  `);
  ok('Кодын форматыг зөвшөөрнө', spaced.ok === true);
} else {
  passed.push('  – Жинхэнэ кодын тестийг орхисон (UNLOCK_CODE өгөөгүй)');
}

/* 4. Холбоос үүсгэх (слаг) */
const s1 = makeSlug('Narantuya');
ok('slug: narantuya-xxxx', /^narantuya-[a-z0-9]{4}$/.test(s1));
const s2 = makeSlug('Намуунзул');
ok('Кирилл нэр → site-xxxx', /^site-[a-z0-9]{4}$/.test(s2));
ok('Слаг давтагдахгүй', s1 !== makeSlug('Narantuya'));

/* 5. Нэвтрүүлэг хадгалах */
saveDraft({ ...DEFAULT_DRAFT, name: 'Тест' });
const d = loadDraft();
ok('Draft хадгалагдаж байна', d?.name === 'Тест');

/* 6. Хуудас хадгалах / авах */
const smoke = { ...DEFAULT_DRAFT, slug: 'smoke-1', paid: true, createdAt: 1, name: 'Амраг' };
saveSite(smoke);
ok('Төлсөн хуудас авч байна', getSite('smoke-1')?.name === 'Амраг');
ok('Танигдаагүй slug → null', getSite('yol-1234') === null);
saveSite({ ...DEFAULT_DRAFT, slug: 'nopay-1', paid: false, createdAt: 2, name: 'Төлөөгүй' });
ok('Төлөөгүй хуудас хадгалагдсан', getSite('nopay-1')?.paid === false);

/* 7. Холбоос формат */
ok('Холбоос формат', buildSiteUrl('smoke-1') === 'https://oguulber.mn/?p=smoke-1');

/* 8. {name} токен */
ok('{name} ордог', fillTokens('Уулзъя, {name}!', 'Амраг') === 'Уулзъя, Амраг!');

/* 9. Анхны загварууд бүрэн */
ok('Асуулт бэлэн', DEFAULT_DRAFT.question.length > 0 && DEFAULT_DRAFT.questionAccent.length > 0);
ok('Үгүй үгс байна (≥5)', DEFAULT_DRAFT.noLabels.length >= 5);
ok('Caption-ууд байна (≥3)', DEFAULT_DRAFT.captions.length >= 3);
ok('Тэмдэглэл бэлэн', DEFAULT_DRAFT.noteTitle.length > 0 && DEFAULT_DRAFT.noteBody.length > 0);

/* ── 10. UI утааны тест (бодит JSX) ── */
const { default: App } = await import('../src/App.tsx');
const { default: PublishedSite } = await import('../src/components/PublishedSite.tsx');
const { default: PaymentModal } = await import('../src/components/PaymentModal.tsx');

const homeHtml = renderToString(createElement(App));
ok('Нүүр хуудас гарч байна (oguulber.mn)', homeHtml.includes('oguulber.mn'));
ok('Үнэ дэлгэцэнд гарна', homeHtml.includes('9,900') || homeHtml.includes('9900'));
ok('Асуултын хэсэг байна', homeHtml.includes('Асуулт болон хариултууд'));
ok('Төлбөрийн товч байна', homeHtml.includes('Хуудас бэлэн болгох'));

/* Холбоо барих мэдээлэл */
ok('Instagram холбоос байна', homeHtml.includes('instagram.com/oguulber.mn'));
ok('TikTok холбоос байна', homeHtml.includes('tiktok.com/@oguulber.mn'));
ok('Утасны дугаар байна', homeHtml.includes('+976 95657778'));

/* Төлбөрийн цонхны шинэ текст */
const payHtml = renderToString(
  createElement(PaymentModal, { open: true, onClose: noop, onPaid: noop }),
);
ok('Төлбөрийн цонх нээгдэнэ', payHtml.includes('Төлбөр хийх'));
ok('9,900₮ харуулна', payHtml.includes('9,900'));
ok('Хуулгын заавар шинэчлэгдсэн', payHtml.includes('Гүйлгээний хуулгаа'));
ok('Oguulber.mn рүү илгээх', payHtml.includes('Oguulber.mn'));
ok('Туршилтын кодын текстийг устгасан', !payHtml.includes('Туршилтын код'));
ok('Кодын талбарын заавар байна', payHtml.includes('Баталгаажуулалтын код'));
if (realCode) {
  ok('Нууц код төлбөрийн цонхонд гарч байхгүй', !payHtml.includes(realCode));
  ok('Нууц код нүүр хуудас дээр гарч байхгүй', !homeHtml.includes(realCode));
}

const paidHtml = renderToString(createElement(PublishedSite, { slug: 'smoke-1' }));
ok('Төлсөн хуудас нээгдэнэ', paidHtml.includes('Амраг') && paidHtml.includes('-д зориуллаа'));
ok('Асуулт харагдана', paidHtml.includes('Маргааш надтай'));
if (realCode) {
  ok('Нууц код хуудас дээр гарч байхгүй', !paidHtml.includes(realCode));
}

const unpaidHtml = renderToString(createElement(PublishedSite, { slug: 'nopay-1' }));
ok('Төлөөгүй хуудас хаагдсан', unpaidHtml.includes('Төлбөр хийгдээгүй'));

const missingHtml = renderToString(createElement(PublishedSite, { slug: 'olssonhue-1' }));
ok('Олдоогүй хуудас → мэдэгдэл', missingHtml.includes('олдсонгүй'));

win.location.search = '?p=smoke-1';
const routed = renderToString(createElement(App));
ok('?p=slug → хуудас руу замд орно', routed.includes('Амраг') && routed.includes('болзох уу'));

win.location.search = '';
const backHome = renderToString(createElement(App));
ok('?гүй → Builder руу буцна', backHome.includes('Хуудас бэлэн болгох'));

/* 11. Төлсөн хуудасны 2 минутын хугацаа */
mem.set('heartlink.revealUntil.v1', String(Date.now() + 120000));
const revealHtml = renderToString(createElement(App));
ok('Идэвхтэй үед reveal харуулна', revealHtml.includes('Төлсөн · Хуудас идэвхтэй'));
ok('Анхааруулга текст байна', revealHtml.includes('2 минутын дараа алга болох'));
ok('qr, линкээ хурдан татна уу гэсэн байна', revealHtml.includes('qr, линк ээ хурдан татаж аваарай'));
const flatReveal = revealHtml.replace(/<!--\s*-->/g, '');
ok('Хугацааны тооцоо гарч байна (02:00 → 00:00)', /\d{2}:[0-5]\d/.test(flatReveal));

mem.set('heartlink.revealUntil.v1', String(Date.now() - 1000));
const expiredHtml = renderToString(createElement(App));
ok('Хугацаа дуусвал төлбөрийн хэсэг буцна', expiredHtml.includes('Хуудас бэлэн болгох'));
ok('Дууссаны дараа reveal алга болно', !expiredHtml.includes('Төлсөн · Хуудас идэвхтэй'));
mem.delete('heartlink.revealUntil.v1');

/* 12. Шинэчилсэн текстүүд */
ok('website тай текст шинэчлэгдсэн', homeHtml.includes('Хэрэглэгч бүр өөрийн website тай'));
ok('Хуучин текст устсан', !homeHtml.includes('өөрийн хуудастай'));
ok('Линк, QR текст шинэчлэгдсэн', homeHtml.includes('Линк, QR'));
ok('Асуулт,хариулт үгсээ бичээд текст', homeHtml.includes('Асуулт,хариулт үгсээ бичээд'));

/* ── Дүн ── */
console.log('\noguulber.mn — тестийн үр дүн\n' + '─'.repeat(40));
console.log(passed.join('\n'));
console.log('─'.repeat(40));
console.log(`✅ Бүх ${passed.length} тест амжилттай!\n`);
