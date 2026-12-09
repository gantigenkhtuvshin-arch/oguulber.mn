import Builder from './components/Builder';
import PublishedSite from './components/PublishedSite';

/**
 * Нэг л хуудас — хоёр зам:
 *  ?p=slug  → хэрэглэгчийн үүсгэсэн хуудас (төлсөн бол нээгдэнэ)
 *  үгүй     → хуудас үүсгэгч Builder (асуулт бичих, төлбөр, холбоос + QR)
 */
export default function App() {
  const slug = new URLSearchParams(window.location.search).get('p');

  if (slug) {
    return <PublishedSite slug={slug} />;
  }

  return <Builder />;
}
