import type { Metadata } from 'next'
import PortfolioListing from '../../../../components/portfolio/PortfolioListing'
import { localeFromParams } from '../../../../lib/locale'
import { allowedCaseIds } from '../../../../lib/caseLocales'
import { pageMeta } from '../../../../lib/seo'
import JsonLd from '../../../../components/JsonLd'
import { breadcrumbLd } from '../../../../lib/jsonld'

const META = {
  uk: {
    title: 'Портфоліо — кейси брендингу та вебдизайну',
    description:
      'Кейси Kolir: брендинг, айдентика, сайти та моушн для фінтеху, медицини, освіти й оборонних проєктів. 19+ реалізованих робіт.',
  },
  en: {
    title: 'Portfolio — Branding & Web Design Case Studies',
    description:
      'Kolir case studies: branding, identity, websites and motion for fintech, healthcare, education and defence. 19+ delivered projects.',
  },
}

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const locale = await localeFromParams(params)
  return pageMeta({ ...META[locale], path: '/portfolio', locale, ogImage: '/img/og/portfolio.jpg' })
}

export default async function PortfolioPage({ params }: { params: Promise<{ lang: string }> }) {
  const locale = await localeFromParams(params)
  // Показуємо лише кейси, у яких є картинки для поточної локалі (uk/en).
  const allowedIds = allowedCaseIds(locale)
  return (
    <>
      <JsonLd
        data={breadcrumbLd(locale, [{ name: locale === 'en' ? 'Portfolio' : 'Портфоліо', path: '/portfolio' }])}
      />
      {/* Єдиний H1 сторінки. У макеті лістингу видимого заголовка немає, тож H1
          візуально приховано (sr-only) — для пошуковиків і скрінрідерів. */}
      <h1 className="sr-only">{locale === 'en' ? 'Kolir Portfolio — Branding & Web Design Case Studies' : 'Портфоліо Kolir — кейси брендингу та вебдизайну'}</h1>
      <PortfolioListing locale={locale} allowedIds={allowedIds} />
    </>
  )
}
