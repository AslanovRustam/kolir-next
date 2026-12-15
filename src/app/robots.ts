import type { MetadataRoute } from 'next'
import { headers } from 'next/headers'

const SITE = 'https://www.kolir.agency'
// Продакшн-хост задаємо явно, а не виводимо з env: на превʼю/staging-домені
// (*.vercel.app тощо) robots інакше запросив би Google індексувати копію сайту.
const CANONICAL_HOSTS = ['www.kolir.agency', 'kolir.agency']

// /robots.txt: продакшн — індексуємо все, крім адмінки і API Payload;
// будь-який інший хост — Disallow: / (бекстоп — X-Robots-Tag у proxy.ts).
export default async function robots(): Promise<MetadataRoute.Robots> {
  const host = (await headers()).get('host')?.toLowerCase().split(':')[0] ?? ''
  if (!CANONICAL_HOSTS.includes(host)) {
    return { rules: [{ userAgent: '*', disallow: '/' }] }
  }
  return {
    rules: [
      {
        userAgent: '*',
        // Allow з довшим префіксом перебиває Disallow: /api — файли медіа Payload
        // лежать у /api/media/file/ і мають індексуватись як картинки.
        // /img/ та /video/ відкриті (потрібні для індексації зображень).
        allow: ['/', '/api/media/file/'],
        disallow: ['/admin', '/api/', '/forms/'],
      },
    ],
    sitemap: `${SITE}/sitemap.xml`,
  }
}
