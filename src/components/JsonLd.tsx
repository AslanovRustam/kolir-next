import { jsonLdString } from '../lib/jsonld'

// Рендерить один або кілька JSON-LD блоків у <script type="application/ld+json">.
// jsonLdString екранує <, >, & — дані з CMS/кейсів не можуть закрити тег.
export default function JsonLd({ data }: { data: object | object[] }) {
  const items = Array.isArray(data) ? data : [data]
  return (
    <>
      {items.map((d, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(d) }}
        />
      ))}
    </>
  )
}
