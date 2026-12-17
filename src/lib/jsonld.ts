// Білдери структурованих даних (schema.org, JSON-LD).
// Organization і WebSite мають стабільні @id — інші сутності посилаються на них,
// а не дублюють дані. Усе, що залежить від мови, будується під поточну локаль.
import type { CaseItem } from '../data/cases'
import { CASE_SEO } from '../data/caseSeo'
import type { Locale } from './locale'

export const SITE = 'https://www.kolir.agency'
const ORG_ID = `${SITE}/#organization`
const WEBSITE_ID = `${SITE}/#website`
// Посилання на організацію з інших сторінок: @id + name/url, бо Google не завжди
// розвʼязує @id між різними сторінками.
const ORG_REF = { '@type': 'Organization', '@id': ORG_ID, name: 'Kolir', url: `${SITE}/` }

/** Абсолютний URL сторінки в локалі: uk — на корені, en — під /en. */
export function absUrl(path: string, locale: Locale): string {
  const p = path === '/' ? '' : path
  return locale === 'en' ? `${SITE}/en${p}` : `${SITE}${p || '/'}`
}

/** JSON для <script type="application/ld+json">: екрануємо <, >, & — інакше рядок
 *  з «</script>» у даних закриє тег і стане XSS. */
export function jsonLdString(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
}

const ORG_DESCRIPTION: Record<Locale, string> = {
  uk: 'Брендингова агенція повного циклу: нейминг, візуальна айдентика, вебдизайн і моушн.',
  en: 'Full-cycle branding agency: naming, visual identity, web design and motion.',
}

// Organization (ProfessionalService) + WebSite (головна) — один @graph зі спільними @id.
export function homeGraphLd(locale: Locale) {
  const en = locale === 'en'
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'ProfessionalService',
        '@id': ORG_ID,
        name: 'Kolir',
        alternateName: ['Kolir Agency', 'Колір', 'Kreyda'],
        url: `${SITE}/`,
        logo: {
          '@type': 'ImageObject',
          url: `${SITE}/img/Logo%20-%20Kolir%20UA.svg`,
        },
        image: `${SITE}/img/og/default.jpg`,
        description: ORG_DESCRIPTION[locale],
        email: 'hello@kolir.agency',
        contactPoint: {
          '@type': 'ContactPoint',
          contactType: 'customer service',
          email: 'hello@kolir.agency',
          availableLanguage: ['uk', 'en'],
        },
        address: {
          '@type': 'PostalAddress',
          streetAddress: en ? '66/2 Frantsuzkyi Boulevard' : 'Французький бульвар, 66/2',
          addressLocality: en ? 'Odesa' : 'Одеса',
          addressRegion: en ? 'Odesa Oblast' : 'Одеська область',
          postalCode: '65062',
          addressCountry: 'UA',
        },
        areaServed: 'UA',
        founder: { '@type': 'Person', name: en ? 'Oleksandr Lymarchuk' : 'Олександр Лимарчук' },
        sameAs: [
          'https://www.behance.net/kolir_agency',
          'https://dribbble.com/kolir_agency',
          'https://www.linkedin.com/company/koliragency/',
          'https://www.instagram.com/kolir_agency/',
          'https://www.facebook.com/kolir.agency',
          'https://x.com/kolir_agency',
          'https://www.threads.net/@kolir_agency',
        ],
      },
      // Без SearchAction — пошуку на сайті немає.
      {
        '@type': 'WebSite',
        '@id': WEBSITE_ID,
        name: 'Kolir',
        url: `${SITE}/`,
        inLanguage: ['uk', 'en'],
        publisher: { '@id': ORG_ID },
      },
    ],
  }
}

const HOME_NAME: Record<Locale, string> = { uk: 'Головна', en: 'Home' }

// BreadcrumbList. Головну додаємо самі — сторінка передає лише свої рівні.
export function breadcrumbLd(locale: Locale, items: { name: string; path: string }[]) {
  const all = [{ name: HOME_NAME[locale], path: '/' }, ...items]
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: all.map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: absUrl(it.path, locale),
    })),
  }
}

// Послуги кейса зі списку категорій (для CreativeWork.about)
const CAT: Record<Locale, Record<string, string>> = {
  uk: {
    Branding: 'брендинг',
    Web: 'вебдизайн',
    Product: 'продуктовий дизайн',
    Motion: 'моушн',
    Editorial: 'едиторіал-дизайн',
  },
  en: {
    Branding: 'branding',
    Web: 'web design',
    Product: 'product design',
    Motion: 'motion',
    Editorial: 'editorial design',
  },
}

/** Назва кейса для розмітки/крихт у локалі. */
export function caseName(work: CaseItem, locale: Locale): string {
  const seo = CASE_SEO[(work as { id: string }).id]
  return (locale === 'en' ? seo?.en?.title : seo?.title) ?? work.title
}

// CreativeWork (сторінка кейса)
export function caseCreativeWorkLd(work: CaseItem, locale: Locale) {
  const id = (work as { id: string }).id
  const services = work.categories.map((c) => CAT[locale][c] ?? c)
  const about = services.length ? services.join(', ').replace(/^./, (m) => m.toUpperCase()) : undefined
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: caseName(work, locale),
    creator: ORG_REF,
    ...(about ? { about } : {}),
    url: absUrl(`/portfolio/${id}`, locale),
    image: `${SITE}/img/og/cases/${id}.jpg`,
    inLanguage: locale,
  }
}

/** Service для сторінки послуги: провайдер — організація (за @id). */
export function serviceLd(locale: Locale, s: { name: string; description: string; path: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: s.name,
    description: s.description,
    url: absUrl(s.path, locale),
    serviceType: s.name,
    provider: ORG_REF,
    areaServed: 'Worldwide',
    inLanguage: locale === 'en' ? 'en' : 'uk',
  }
}
