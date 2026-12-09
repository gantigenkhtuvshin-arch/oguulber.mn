// Хэрэглэгч бүрийн хуудасны мөрийн загвар (data model)

export type SiteFields = {
  /** Хэнд зориулж байгаа болох (нэр) */
  name: string;
  /** Дээд талын нэмэлт үг (заавал биш) */
  topMotto: string;
  /** Асуултын эхний мөр */
  question: string;
  /** Асуултын онцгой (gradient) мөр */
  questionAccent: string;
  /** Тийм товчлуурын үг */
  yesLabel: string;
  /** Үгүй товчлуурын ээлжит үгс (нэг мөрт) */
  noLabels: string[];
  /** Шоу нэрийн тэмдэглэгээнүүд (нэг мөрт) */
  captions: string[];
  /** Баярын гарчиг */
  celebrateTitle: string;
  /** Баярын мөр ({name} = нэр орно) */
  celebrateLine: string;
  /** Баярын товч */
  celebrateBtn: string;
  /** Товч мэдээлэл (ж: Маргааш · 19:00) */
  meta: string;
  /** Чухал тэмдэглэлийн гарчиг */
  noteTitle: string;
  /** Чухал тэмдэглэлийн тайлбар */
  noteBody: string;
  /** Гарын үсэг */
  signoff: string;
};

export type SiteConfig = SiteFields & {
  slug: string;
  paid: boolean;
  createdAt: number;
};

export type Draft = SiteFields & {
  slug: string;
};

export const DEFAULT_DRAFT: Draft = {
  slug: '',
  name: 'Намуунзул',
  topMotto: '',
  question: 'Маргааш надтай',
  questionAccent: 'болзох уу?',
  yesLabel: 'Тийм ээ',
  noLabels: [
    'Үгүй',
    'Итгэлтэй юу?',
    'Үнэхээр үү?',
    'Дахиад бодооч',
    'Битгий тэгээрэй',
    'Сэтгэл минь хэмхэрлээ',
    'Гуйя, тийм гэдээ',
    'Сүүлчийн боломж шүү',
    'Тийм гэдээ кк',
  ],
  captions: [
    'Сайн бодоод хариулаарай кк…',
    'Ээ бусдаа…',
    'Хөөх, зөрүүд байна шүү…',
    '«Тийм» товчлуур улам том болчихлоо…',
    'Ок, одоо «Тийм»-ээс өөр сонголт үлдээгүй кк',
  ],
  celebrateTitle: 'Ураааа!',
  celebrateLine: 'Маргааш уулзъя, {name}',
  celebrateBtn: 'Бас нэг тэмдэглэе',
  meta: 'Маргааш сургуулийн дараа',
  noteTitle: 'Гадаа хэв хүйтэн, сав салхитай байж магадгүй юм байна',
  noteBody: 'Тийм болохоор дулаан хувцаслаарай — малгай, бээлийгээ ч мартав аа.',
  signoff: 'Уулзахыг тэсгэлгүй хүлээнэ',
};

export function fillTokens(text: string, name: string): string {
  return text.replace(/\{name\}/g, name);
}
