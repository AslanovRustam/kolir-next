import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { localeFromParams, type Locale } from '../../../../../lib/locale'
import { pageMeta } from '../../../../../lib/seo'
import JsonLd from '../../../../../components/JsonLd'
import { breadcrumbLd, serviceLd } from '../../../../../lib/jsonld'
import { SERVICES, getService, type Service } from '../../../../../data/services'
import { CASES } from '../../../../../data/cases'
import { CASE_COVERS } from '../../../../../data/caseCovers'
import { allowedCaseIds } from '../../../../../lib/caseLocales'
import { localizeCase } from '../../../../../lib/localizeCase'
import ContactServer from '../../../../../components/sections/ContactServer'
import {
  UI,
  Breadcrumbs,
  Hero,
  Included,
  Scenarios,
  Steps,
  Cases,
  Reviews,
  FaqList,
  OtherServices,
  Cta,
} from '../../../../../components/services/ServiceBlocks'
import '../../../../../site-css/about.css'
import '../../../../../site-css/services.css'

type Params = Promise<{ lang: string; slug: string }>

// 5 сторінок, усі статичні (ISR успадковано з [lang]/layout). Невідомий slug → 404.
export function generateStaticParams() {
  return SERVICES.map((s) => ({ slug: s.slug }))
}
export const dynamicParams = false

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const locale = await localeFromParams(params)
  const s = getService((await params).slug)
  if (!s) return {}
  const m = s.meta[locale]
  const meta = pageMeta({
    title: m.title,
    description: m.description,
    path: `/services/${s.slug}`,
    locale,
    // EN-тексти ще не перекладені → EN-версію не індексуємо і не оголошуємо в hreflang.
    avail: { uk: true, en: false },
  })
  return locale === 'en' ? { ...meta, robots: { index: false, follow: true } } : meta
}

/** Обкладинка першого доступного кейса — візуал першого екрана. */
function heroVisual(s: Service, locale: Locale) {
  const allowed = allowedCaseIds(locale)
  const id = s.cases.find((c) => allowed.includes(c) && CASE_COVERS[c])
  const work = id ? CASES.find((c) => c.id === id) : undefined
  if (!id || !work) return null
  const title = localizeCase(work, locale).title
  return { src: CASE_COVERS[id], caption: locale === 'en' ? `Case: ${title}` : `Кейс: ${title}` }
}

export default async function ServicePage({ params }: { params: Params }) {
  const locale = await localeFromParams(params)
  const s = getService((await params).slug)
  if (!s) notFound()
  const ui = UI[locale]
  const m = s.meta[locale]
  const path = `/services/${s.slug}`

  const others = SERVICES.filter((o) => o.slug !== s.slug).map((o) => ({
    name: o.meta[locale].name,
    short: o.short,
    href: `/services/${o.slug}`,
  }))

  return (
    <main className="kolir-page about-page sp-page">
      <JsonLd
        data={breadcrumbLd(locale, [
          { name: ui.services, path: '/services' },
          { name: m.name, path },
        ])}
      />
      <JsonLd data={serviceLd(locale, { name: m.name, description: m.description, path })} />

      {/* 1–2. Крихти + перший екран */}
      <Hero
        locale={locale}
        crumbs={
          <Breadcrumbs
            locale={locale}
            items={[
              { name: ui.home, path: '' },
              { name: ui.services, path: '/services' },
              { name: m.name },
            ]}
          />
        }
        kicker={ui.services}
        h1={m.h1}
        lead={s.lead}
        buttons={[s.primary, { label: ui.seeCases, href: s.cases.length ? '#cases' : '/portfolio' }]}
        visual={heroVisual(s, locale)}
      />

      {/* 3. Що входить */}
      <Included items={s.included} locale={locale} />
      {/* 4. Які задачі вирішуємо */}
      <Scenarios items={s.scenarios} locale={locale} />
      {/* 5. Етапи */}
      <Steps items={s.steps} total={s.stepsTotal} locale={locale} />
      {/* 6. Кейси (якір для кнопки «Дивитися кейси») */}
      <div id="cases">
        <Cases ids={s.cases} filter={s.casesFilter} locale={locale} />
      </div>
      {/* 7. Ціни і терміни — приховано за рішенням клієнта. 8. Відгуки */}
      <Reviews names={s.reviews} locale={locale} />
      {/* 9. FAQ */}
      <FaqList items={s.faq} locale={locale} />
      {/* 10. Інші послуги */}
      <OtherServices items={others} locale={locale} />
      {/* 11. Заклик до дії + контакти з головної (#contact) */}
      <Cta title={ui.ctaTitle} text={ui.ctaText} buttons={s.cta} locale={locale} />
      <div className="shell sp-contact">
        <ContactServer />
      </div>
    </main>
  )
}
