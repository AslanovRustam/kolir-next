import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { localeFromParams } from '../../../../../lib/locale'
import { pageMeta } from '../../../../../lib/seo'
import JsonLd from '../../../../../components/JsonLd'
import { breadcrumbLd, serviceLd } from '../../../../../lib/jsonld'
import { SERVICES, getService, localizeService } from '../../../../../data/services'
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
  return pageMeta({ title: m.title, description: m.description, path: `/services/${s.slug}`, locale })
}

export default async function ServicePage({ params }: { params: Params }) {
  const locale = await localeFromParams(params)
  const found = getService((await params).slug)
  if (!found) notFound()
  const s = localizeService(found, locale)
  const ui = UI[locale]
  const m = s.meta[locale]
  const path = `/services/${s.slug}`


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
        h1={m.h1}
        lead={s.lead}
        buttons={[s.primary, { label: ui.seeCases, href: s.cases.length ? '#cases' : '/portfolio' }]}
      />

      {/* 3. Що входить */}
      <Included items={s.included} locale={locale} />
      {/* 4. Які задачі вирішуємо */}
      <Scenarios items={s.scenarios} locale={locale} />
      {/* 5. Етапи */}
      <Steps items={s.steps} total={s.stepsTotal} locale={locale} />
      {/* 6. Портфоліо (якір для кнопки «Дивитися портфоліо») */}
      <div id="cases">
        <Cases ids={s.cases} filter={s.casesFilter} locale={locale} />
      </div>
      {/* 7. Ціни і терміни — приховано за рішенням клієнта. 8. Відгуки */}
      <Reviews names={s.reviews} locale={locale} />
      {/* 9. FAQ */}
      <FaqList items={s.faq} locale={locale} />
      {/* 10. Інші послуги */}
      <OtherServices current={s.slug} locale={locale} />
      {/* 11. Заклик до дії + контакти з головної (#contact) */}
      <Cta title={ui.ctaTitle} text={ui.ctaText} buttons={s.cta} locale={locale} />
      <div className="shell sp-contact">
        <ContactServer />
      </div>
    </main>
  )
}
