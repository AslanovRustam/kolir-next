// Блоки загальної сторінки /services (ітерація 12.2026): послуги — стос карток із
// власним візуалом, портфоліо — великі обкладинки, задачі — картки з входом у послугу,
// етапи — шлях одного знака від брифу до носіїв. Стилі — site-css/services-hub.css.
import { CASES } from '../../data/cases'
import { CASE_COVERS } from '../../data/caseCovers'
import { HUB, SERVICES, localizeService, type Card, type ServiceSlug, type Step } from '../../data/services'
import { allowedCaseIds } from '../../lib/caseLocales'
import type { Locale } from '../../lib/locale'
import { localeHref } from '../../lib/localeHref'
import { localizeCase } from '../../lib/localizeCase'
import { catsLine } from '../portfolio/i18n'
import { SectionHead, UI } from './ServiceBlocks'
import DotField from './DotField'
import ServiceDeck from './ServiceDeck'
import StepsFlow from './StepsFlow'
import TaskPile from './TaskPile'
import WorkCursor from './WorkCursor'

const T = {
  uk: {
    deck: 'Що ми робимо',
    more: 'Детальніше',
    all: 'Усі роботи',
    view: 'Дивитись кейс',
    start: 'Стане в пригоді',
    prev: 'Попередня задача',
    next: 'Наступна задача',
    steps: 'Етапи роботи',
    prevStep: 'Попередній етап',
    nextStep: 'Наступний етап',
  },
  en: {
    deck: 'What we do',
    more: 'Learn more',
    all: 'All our work',
    view: 'View case',
    start: 'Start with',
    prev: 'Previous task',
    next: 'Next task',
    steps: 'Work stages',
    prevStep: 'Previous stage',
    nextStep: 'Next stage',
  },
}

const HERO_THREADS = { base: 'rgba(190,140,255,.2)', one: '#FDCC0D', two: '#9B4DFF', light: '#FFF3BF' }

/** Поле точок із зіркою на першому екрані. */
export function HeroDots() {
  return <DotField className="sp-hero-dots" set="hero" cols={27} rows={25} threads={HERO_THREADS} />
}

/** Поле точок праворуч у контактах — рідня першому екрану. */
export function ContactDots() {
  return <DotField className="sp-contact-stitch" set="tall" cols={21} rows={33} threads={HERO_THREADS} />
}

export function Deck({ locale }: { locale: Locale }) {
  return (
    <section className="about-band sp-section" id="what-we-do">
      <SectionHead title={T[locale].deck} />
      <ServiceDeck
        more={T[locale].more}
        items={SERVICES.map((s) => {
          const l = localizeService(s, locale)
          return {
            slug: s.slug,
            href: localeHref(`/services/${s.slug}`, locale),
            name: s.meta[locale].name,
            text: l.hubText,
            tags: l.included.slice(0, 6).map((c) => c.title),
          }
        })}
      />
    </section>
  )
}

export function HubCases({ locale }: { locale: Locale }) {
  const t = T[locale]
  const allowed = allowedCaseIds(locale)
  const open = CASES.filter((c) => allowed.includes(c.id))
  const works = HUB.cases
    .flatMap((id) => open.find((c) => c.id === id) ?? [])
    .slice(0, 4)
    .map((c) => localizeCase(c, locale))
  // «Усі роботи»: мініатюри наступних кейсів, які не показані вище
  const rest = open.filter((c) => CASE_COVERS[c.id] && !works.some((w) => w.id === c.id)).slice(0, 5)
  return (
    <section className="about-band sp-section">
      <div className="about-inner">
        <SectionHead title={UI[locale].casesTitle} />
        <WorkCursor label={t.view}>
          <ul className="sp-works-grid">
            {works.map((w) => (
              <li key={w.id}>
                <a className="sp-work" href={localeHref(`/portfolio/${w.id}`, locale)}>
                  <span className="sp-work-pic" data-view>
                    <img src={CASE_COVERS[w.id]} alt="" width={808} height={632} loading="lazy" decoding="async" />
                  </span>
                  <span className="sp-work-cap">
                    <span className="sp-work-title">{w.title}</span>
                    <span className="sp-work-cats">{catsLine(w.categories, locale)}</span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </WorkCursor>
        <a className="sp-allworks" href={localeHref('/portfolio', locale)}>
          <span className="sp-allworks-title">
            {t.all} <span className="sp-allworks-num">{open.length}</span>
          </span>
          <span className="sp-allworks-fan" aria-hidden="true">
            {rest.map((c) => (
              <img key={c.id} src={CASE_COVERS[c.id]} alt="" width={808} height={632} loading="lazy" decoding="async" />
            ))}
          </span>
          <span className="sp-allworks-go" aria-hidden="true" />
        </a>
      </div>
    </section>
  )
}

/** З якої послуги почати — у порядку HUB.scenarios. */
const ROUTES: ServiceSlug[][] = [
  ['positioning', 'identity'],
  ['identity', 'web-design'],
  ['positioning', 'identity'],
  ['graphic-design', 'motion-design'],
]

export function HubTasks({ items, locale }: { items: Card[]; locale: Locale }) {
  return (
    <section className="about-band sp-section">
      <div className="about-inner">
        <SectionHead title={UI[locale].scenariosTitle} />
        <TaskPile
          labels={T[locale]}
          items={items.map((c, i) => ({
            ...c,
            links: SERVICES.filter((s) => ROUTES[i]?.includes(s.slug)).map((s) => ({
              label: s.meta[locale].name,
              href: localeHref(`/services/${s.slug}`, locale),
            })),
          }))}
        />
      </div>
    </section>
  )
}

export function HubSteps({ items, locale }: { items: Step[]; locale: Locale }) {
  const t = T[locale]
  return (
    <section className="about-band sp-section">
      <SectionHead title={UI[locale].stepsTitle} />
      <StepsFlow items={items} labels={{ list: t.steps, prev: t.prevStep, next: t.nextStep }} />
    </section>
  )
}
