import type { Metadata } from 'next'
import { localeFromParams } from '../../../../lib/locale'
import { pageMeta } from '../../../../lib/seo'
import JsonLd from '../../../../components/JsonLd'
import { breadcrumbLd } from '../../../../lib/jsonld'
import { HUB, SERVICES, localizeHub, localizeService } from '../../../../data/services'
import BriefsServer from '../../../../components/sections/BriefsServer'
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
import '../../../../site-css/about.css'
import '../../../../site-css/services.css'

// Сьомий бриф: на головній (CMS home-briefs) його немає. Окремого рендера сфери
// для playable теж немає — показуємо іконку «play» від відео (індекс 4).
const PLAYABLE_TAB = {
  uk: {
    label: 'Playable',
    tag: 'Дизайн',
    title: 'Розробляємо playable-рекламу, яка дає спробувати гру чи застосунок ще до встановлення.',
    desc: 'Продумуємо сценарій, механіку й технічні вимоги до старту розробки.',
    href: '/brief/playable',
    sphere: 4,
  },
  en: {
    label: 'Playable',
    tag: 'Design',
    title: 'We build playable ads that let people try a game or app before installing it.',
    desc: 'We plan the scenario, mechanics and technical requirements before development starts.',
    href: '/brief/playable',
    sphere: 4,
  },
}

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
      {/* 11. Заклик до дії: таби брифів з головної (іконка + опис кожної послуги) */}
      <div className="shell sp-briefs" id="briefs-list">
        <BriefsServer
          variant="yellow"
          head={
            locale === 'en'
              ? {
                  titleLine1: 'Not sure',
                  titleLine2: 'where to start?',
                  lead: 'Pick the brief closest to your task, or write to us and we’ll help.',
                }
              : {
                  titleLine1: 'Не знаєте,',
                  titleLine2: 'з\u00a0чого почати?',
                  lead: 'Оберіть бриф, найближчий до вашої задачі, або напишіть нам, і ми підкажемо.',
                }
          }
          extraTabs={[PLAYABLE_TAB[locale]]}
        />
      </div>
      <div className="shell sp-contact">
        <ContactServer />
      </div>
    </main>
  )
}
