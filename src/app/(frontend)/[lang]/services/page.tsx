import type { Metadata } from 'next'
import { localeFromParams } from '../../../../lib/locale'
import { pageMeta } from '../../../../lib/seo'
import JsonLd from '../../../../components/JsonLd'
import { breadcrumbLd } from '../../../../lib/jsonld'
import { HUB, SERVICES } from '../../../../data/services'
import ContactServer from '../../../../components/sections/ContactServer'
import {
  UI,
  Breadcrumbs,
  Hero,
  Stats,
  ServiceLinks,
  Scenarios,
  Steps,
  Cases,
  Reviews,
  FaqList,
  Cta,
} from '../../../../components/services/ServiceBlocks'
import '../../../../site-css/about.css'
import '../../../../site-css/services.css'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const locale = await localeFromParams(params)
  const m = HUB.meta[locale]
  const meta = pageMeta({
    title: m.title,
    description: m.description,
    path: '/services',
    locale,
    avail: { uk: true, en: false },
    absoluteTitle: true, // бренд уже в title
  })
  // EN-тексти ще не перекладені → EN-версію не індексуємо.
  return locale === 'en' ? { ...meta, robots: { index: false, follow: true } } : meta
}

export default async function ServicesPage({ params }: { params: Promise<{ lang: string }> }) {
  const locale = await localeFromParams(params)
  const ui = UI[locale]
  const m = HUB.meta[locale]

  return (
    <main className="kolir-page about-page sp-page">
      <JsonLd data={breadcrumbLd(locale, [{ name: ui.services, path: '/services' }])} />

      {/* 1–2. Крихти + перший екран */}
      <Hero
        locale={locale}
        crumbs={<Breadcrumbs locale={locale} items={[{ name: ui.home, path: '' }, { name: ui.services }]} />}
        kicker={ui.services}
        h1={m.h1}
        lead={HUB.lead}
        buttons={[
          { label: locale === 'en' ? 'Fill in a brief' : 'Заповнити бриф', href: '#briefs-list' },
          { label: ui.seeCases, href: '/portfolio' },
        ]}
      />
      <Stats items={HUB.stats} />

      {/* 3. Послуги — кожна картка веде на свою сторінку */}
      <ServiceLinks
        locale={locale}
        kicker={ui.services}
        title={locale === 'en' ? 'What we do' : 'Що ми робимо'}
        items={SERVICES.map((s) => ({ title: s.meta[locale].name, text: s.hubText, href: `/services/${s.slug}` }))}
      />
      {/* 4. Задачі */}
      <Scenarios items={HUB.scenarios} locale={locale} />
      {/* 5. Як ми працюємо */}
      <Steps items={HUB.steps} locale={locale} />
      {/* 6. Кейси різних послуг */}
      <Cases ids={HUB.cases} locale={locale} />
      {/* 8. Відгук */}
      <Reviews names={HUB.reviews} locale={locale} />
      {/* 9. FAQ */}
      <FaqList items={HUB.faq} locale={locale} />
      {/* 11. Заклик до дії: усі 7 брифів */}
      <div id="briefs-list">
        <Cta
          locale={locale}
          title={locale === 'en' ? 'Not sure where to start?' : 'Не знаєте, з чого почати?'}
          text={
            locale === 'en'
              ? 'Pick the brief closest to your task, or write to us and we’ll help.'
              : 'Оберіть бриф, найближчий до вашої задачі, або напишіть нам, і ми підкажемо.'
          }
          chips={HUB.briefs}
        />
      </div>
      <div className="shell sp-contact">
        <ContactServer />
      </div>
    </main>
  )
}
