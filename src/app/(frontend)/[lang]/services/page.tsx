import type { Metadata } from 'next'
import { localeFromParams } from '../../../../lib/locale'
import { pageMeta } from '../../../../lib/seo'
import JsonLd from '../../../../components/JsonLd'
import { breadcrumbLd } from '../../../../lib/jsonld'
import { HUB, localizeHub } from '../../../../data/services'
import BriefsServer from '../../../../components/sections/BriefsServer'
import ContactServer from '../../../../components/sections/ContactServer'
import { UI, Breadcrumbs, Hero, Reviews, FaqList } from '../../../../components/services/ServiceBlocks'
import { ContactDots, Deck, HeroDots, HubCases, HubSteps, HubTasks } from '../../../../components/services/HubBlocks'
import '../../../../site-css/about.css'
import '../../../../site-css/services.css'
import '../../../../site-css/services-hub.css'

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
        visual={<HeroDots />}
        buttons={[
          { label: locale === 'en' ? 'Fill in a brief' : 'Заповнити бриф', href: '#briefs-list' },
          { label: ui.seeCases, href: '/portfolio' },
        ]}
      />

      {/* 3. Послуги: стос карток, у кожної свій візуал */}
      <Deck locale={locale} />
      {/* 4. Портфоліо — одразу після послуг */}
      <HubCases locale={locale} />
      {/* 5. Задачі → з якої послуги почати */}
      <HubTasks items={hub.scenarios} locale={locale} />
      {/* 6. Етапи: шлях одного знака від брифу до носіїв */}
      <HubSteps items={hub.steps} locale={locale} />
      {/* 7. Відгуки */}
      <Reviews names={HUB.reviews} />
      {/* 8. FAQ */}
      <FaqList items={hub.faq} locale={locale} />
      {/* 9. Заклик до дії: таби брифів з головної (іконка + опис кожної послуги) */}
      <div className="shell sp-briefs" id="briefs-list">
        <BriefsServer
          variant="yellow"
          head={
            locale === 'en'
              ? {
                  titleLine1: 'Not sure',
                  titleLine2: 'where to start?',
                  lead: 'Pick the brief closest to your task, or write to us and we’ll help.',
                  ctaLabel: 'Fill in the brief',
                  altLabel: 'Write to us',
                }
              : {
                  titleLine1: 'Не знаєте,',
                  titleLine2: 'з\u00a0чого почати?',
                  lead: 'Оберіть бриф, найближчий до вашої задачі, або напишіть нам, і ми підкажемо.',
                  ctaLabel: 'Заповнити бриф',
                  altLabel: 'Написати нам',
                }
          }
          extraTabs={[PLAYABLE_TAB[locale]]}
        />
      </div>
      <div className="shell sp-contact">
        <ContactServer art={<ContactDots />} />
      </div>
    </main>
  )
}
