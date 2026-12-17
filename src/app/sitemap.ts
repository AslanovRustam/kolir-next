import type { MetadataRoute } from 'next'
import { CASES } from '../data/cases'
import { caseLocales } from '../lib/caseLocales'
import { SERVICES } from '../data/services'

const SITE = 'https://www.kolir.agency'

// URL сторінки для локалі: uk — на корені, en — під /en. Корінь БЕЗ завершального
// слеша — так само, як Next рендерить canonical головної.
const ukUrl = (path: string) => `${SITE}${path}`
const enUrl = (path: string) => `${SITE}/en${path}`

// /sitemap.xml — усі індексовані сторінки фронтенду, кожна локаль окремим <loc>.
// Свідомо БЕЗ:
//  - priority / changefreq — Google їх ігнорує;
//  - lastmod — справжньої дати зміни контенту немає (new Date() = час збірки,
//    і Google перестає довіряти lastmod сайту, якщо він «бреше»);
//  - xhtml:link alternates — hreflang уже є в <head> кожної сторінки.
export default function sitemap(): MetadataRoute.Sitemap {
  // Статичні сторінки існують в обох локалях.
  const staticPaths = [
    '', // головна
    '/portfolio',
    '/about',
    '/support',
    '/volunteer',
    '/spilnota',
    '/privacy',
    '/brief/logobook',
    '/brief/website',
    '/brief/brandbook',
    '/brief/landing-page',
    '/brief/video',
    '/brief/banner',
    '/brief/playable',
  ]

  const entries: MetadataRoute.Sitemap = []

  for (const path of staticPaths) {
    entries.push({ url: ukUrl(path) }, { url: enUrl(path) })
  }

  // Сторінки послуг — поки лише uk: EN-тексти не перекладені (noindex на /en).
  for (const path of ['/services', ...SERVICES.map((s) => `/services/${s.slug}`)]) {
    entries.push({ url: ukUrl(path) })
  }

  // Кейси — лише в тих локалях, де кейс видимий (є картинки).
  for (const c of CASES) {
    const avail = caseLocales(c)
    const path = `/portfolio/${c.id}`
    if (avail.uk) entries.push({ url: ukUrl(path) })
    if (avail.en) entries.push({ url: enUrl(path) })
  }

  return entries
}
