import { getPayload } from 'payload'
import config from '../payload.config'
import { getLocale, type Locale } from '../lib/locale'
import Header, { type HeaderLabels } from './Header'

// Серверна обгортка: тягне лейбли хедера з CMS за локаллю. URL-версії для перемикача
// мови рахує клієнтський Header через usePathname() (щоб не «замерзали» на soft-навігації).
// locale — явно лише з глобального 404 (там немає [lang] і сховища локалі).
export default async function HeaderServer({ locale: forced }: { locale?: Locale } = {}) {
  const locale = forced ?? (await getLocale())

  const payload = await getPayload({ config })
  const h = await payload.findGlobal({ slug: 'header', locale })

  const labels: HeaderLabels = {
    services: h.navServices || 'Сервіси',
    portfolio: h.navPortfolio || 'Портфоліо',
    brief: h.navBrief || 'Бріф',
    contact: h.navContact || 'Контакти',
    help: h.navHelp || 'Допомога Україні',
    cta: h.cta || 'Розпочати проєкт',
  }

  return <Header labels={labels} locale={locale} />
}
