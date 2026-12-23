import type { Metadata } from 'next'
import { localeFromParams } from '../../../../lib/locale'
import { pageMeta } from '../../../../lib/seo'
import JsonLd from '../../../../components/JsonLd'
import { breadcrumbLd } from '../../../../lib/jsonld'
import { HUB, SERVICES, localizeHub, localizeService } from '../../../../data/services'
import ContactServer from '../../../../components/sections/ContactServer'
import Services from '../../../../components/sections/Services'
import { localeHref } from '../../../../lib/localeHref'
import {
  UI,
  Breadcrumbs,
  Hero,
  Scenarios,
  Steps,
  Cases,
  Reviews,
  FaqList,
} from '../../../../components/services/ServiceBlocks'
import BriefPicker from '../../../../components/services/BriefPicker'
import '../../../../site-css/about.css'
import '../../../../site-css/services.css'

export async function generateMetadata({ params }: { params: Promise<{ lang: string }> }): Promise<Metadata> {
  const locale = await localeFromParams(params)
  const m = HUB.meta[locale]
  // Бренд уже в title → absoluteTitle (без суфікса «| Kolir»).
  return pageMeta({ title: m.title, description: m.description, path: '/services', locale, absoluteTitle: true })
}

export default async function ServicesPage({ params }: { params: Promise<{ lang: string }> }) {
  const locale = await localeFromParams(params)
  const ui = UI[locale]
  const m = HUB.meta[locale]
  const hub = localizeHub(locale)

  return (
    <main className="kolir-page about-page sp-page">
      <JsonLd data={breadcrumbLd(locale, [{ name: ui.services, path: '/services' }])} />

      {/* 1–2. Крихти + перший екран */}
      <Hero
        locale={locale}
        crumbs={<Breadcrumbs locale={locale} items={[{ name: ui.home, path: '' }, { name: ui.services }]} />}
        h1={m.h1}
        lead={hub.lead}
        buttons={[
          { label: locale === 'en' ? 'Fill in a brief' : 'Заповнити бриф', href: '#briefs-list' },
          { label: ui.seeCases, href: '/portfolio' },
        ]}
      />

      {/* 3. Послуги — та сама жовта плитка, що на головній (ховер, стрілка, опис),
          кожна картка веде на свою сторінку */}
      <div className="shell sp-svc">
        <Services
          id="what-we-do"
          content={{
            title: locale === 'en' ? 'What we do' : 'Що ми робимо',
            kicker: ui.services,
            cards: SERVICES.map((s) => ({ title: s.meta[locale].name, desc: localizeService(s, locale).hubText })),
          }}
          hrefs={SERVICES.map((s) => localeHref(`/services/${s.slug}`, locale))}
        />
      </div>
      {/* 4. Задачі */}
      <Scenarios items={hub.scenarios} locale={locale} />
      {/* 5. Як ми працюємо */}
      <Steps items={hub.steps} locale={locale} />
      {/* 6. Кейси різних послуг */}
      <Cases ids={HUB.cases} locale={locale} />
      {/* 8. Відгук */}
      <Reviews names={HUB.reviews} />
      {/* 9. FAQ */}
      <FaqList items={hub.faq} locale={locale} />
      {/* 11. Заклик до дії: усі 7 брифів */}
      <div id="briefs-list">
        <BriefPicker
          title={locale === 'en' ? 'Not sure where to start?' : 'Не знаєте, з\u00a0чого почати?'}
          text={
            locale === 'en'
              ? 'Pick the brief closest to your task, or write to us and we’ll help.'
              : 'Оберіть бриф, найближчий до вашої задачі, або напишіть нам, і ми підкажемо.'
          }
          chips={hub.briefs.map((b) => ({ label: b.label, href: localeHref(b.href, locale), path: b.href }))}
        />
      </div>
      <div className="shell sp-contact">
        <ContactServer />
      </div>
    </main>
  )
}
