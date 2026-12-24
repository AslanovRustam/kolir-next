// Блоки сторінок послуг (/services, /services/[slug]). Серверні компоненти:
// увесь текст — у HTML (SEO, скрінрідери), FAQ — нативні <details>.
// Візуальна мова — як у /about (about.css): смуги, пілюлі, кнопки, закорючки;
// нові елементи — у site-css/services.css (префікс sp-).
import { CASES } from '../../data/cases'
import { CASE_COVERS } from '../../data/caseCovers'
import { localizeCase } from '../../lib/localizeCase'
import { allowedCaseIds } from '../../lib/caseLocales'
import { localeHref } from '../../lib/localeHref'
import { catsLine } from '../portfolio/i18n'
import type { Locale } from '../../lib/locale'
import { SERVICES, localizeService, type Card, type Faq, type Link, type ServiceSlug, type Step } from '../../data/services'
import Services from '../sections/Services'
import TestimonialsServer from '../sections/TestimonialsServer'

// Підписи інтерфейсу. Тексти послуг — у data/services.ts (uk + EN-словник).
// Без «кейсів»/«FAQ» в UA (англіцизми — правка клієнта): «портфоліо», «Часті запитання».
export const UI = {
  uk: {
    home: 'Головна',
    services: 'Послуги',
    includedTitle: 'Що ви отримуєте',
    scenariosTitle: 'Які задачі вирішуємо',
    stepsTitle: 'Етапи роботи',
    casesTitle: 'Роботи з портфоліо',
    casesCta: 'Хочете переглянути всі приклади робіт?',
    toPortfolio: 'До портфоліо',
    faqTitle: 'Часті запитання',
    otherTitle: 'Що ще ми робимо',
    seeCases: 'Дивитися портфоліо',
    ctaTitle: 'Розкажіть, що задумали',
    ctaText: 'Заповніть бриф або напишіть нам. Подивимось на задачу і запропонуємо, з чого почати.',
    breadcrumbs: 'Навігаційний ланцюжок',
  },
  en: {
    home: 'Home',
    services: 'Services',
    includedTitle: 'What you get',
    scenariosTitle: 'What we help with',
    stepsTitle: 'How we work',
    casesTitle: 'From the portfolio',
    casesCta: 'Want to see all our work?',
    toPortfolio: 'To portfolio',
    faqTitle: 'Frequently asked questions',
    otherTitle: 'What else we do',
    seeCases: 'See our work',
    ctaTitle: 'Tell us what you have in mind',
    ctaText: 'Fill in a brief or write to us. We’ll look at the task and suggest where to start.',
    breadcrumbs: 'Breadcrumbs',
  },
}

/** Внутрішнє посилання з урахуванням локалі; якорі (#contact) — як є. */
export const href = (h: string, locale: Locale) => (h.startsWith('#') ? h : localeHref(h, locale))

export function Breadcrumbs({ items, locale }: { items: { name: string; path?: string }[]; locale: Locale }) {
  return (
    <nav className="sp-crumbs" aria-label={UI[locale].breadcrumbs}>
      <ol>
        {items.map((it, i) => (
          <li key={it.name}>
            {it.path !== undefined && i < items.length - 1 ? (
              <a href={localeHref(it.path || '/', locale)}>{it.name}</a>
            ) : (
              <span aria-current="page">{it.name}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** Заголовок секції — по центру, без пілюлі-кікера (як «Що ми робимо» на головній). */
export function SectionHead({ title, sub }: { title: string; sub?: string }) {
  return (
    <div className="sp-head">
      <h2 className="about-section-title">{title}</h2>
      {sub ? <p className="sp-head-sub">{sub}</p> : null}
    </div>
  )
}

export function Hero({
  crumbs,
  h1,
  lead,
  buttons,
  locale,
  visual,
}: {
  crumbs: React.ReactNode
  h1: string
  lead: string
  buttons: Link[]
  locale: Locale
  /** Власна графіка замість закорючки (вишивка на /services). */
  visual?: React.ReactNode
}) {
  return (
    <section className={visual ? 'about-band about-hero sp-hero sp-hero--stitch' : 'about-band about-hero sp-hero'}>
      {visual ?? <span className="about-hero-swirl" aria-hidden="true" />}
      <div className="about-inner">
        <div className="sp-hero-copy">
          {crumbs}
          <h1 className="about-hero-title sp-hero-title">{h1}</h1>
          <p className="about-hero-lead">{lead}</p>
          <div className="sp-hero-cta">
            {buttons.map((b, i) => (
              <a
                key={b.href}
                className={i === 0 ? 'about-btn about-btn--yellow' : 'about-btn'}
                href={href(b.href, locale)}
                data-magnetic="0.2"
              >
                {b.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

/** Колонок на десктопі — щоб не лишалось «хвоста» з однієї-двох плиток. */
const cols = (n: number) => (n % 4 === 0 ? 4 : n % 3 === 0 ? 3 : n === 5 ? 5 : 4)
const colsStyle = (n: number) => ({ '--cols': cols(n) }) as React.CSSProperties

/** Біла плитка «Що ви отримуєте». */
function Tile({ num, title, text }: { num: number; title: string; text: string }) {
  return (
    <article className="about-card sp-tile">
      <span className="about-card-swirl" aria-hidden="true" />
      <span className="about-card-num">{String(num).padStart(2, '0')}</span>
      <h3 className="about-card-title">{title}</h3>
      <p className="about-card-text">{text}</p>
    </article>
  )
}

export function Included({ items, locale }: { items: Card[]; locale: Locale }) {
  return (
    <section className="about-band sp-section">
      <div className="about-inner">
        <SectionHead title={UI[locale].includedTitle} />
        <div className="sp-tiles" style={colsStyle(items.length)}>
          {items.map((c, i) => (
            <Tile key={c.title} num={i + 1} title={c.title} text={c.text} />
          ))}
        </div>
      </div>
    </section>
  )
}

/** Задачі — чотири білі картки різної ширини (7/5 + 5/7) з жовтим візерунком
    із кружків (той самий, що у кейса Strichka на головній). */
export function Scenarios({ items, locale }: { items: Card[]; locale: Locale }) {
  return (
    <section className="about-band sp-section">
      <div className="about-inner">
        <SectionHead title={UI[locale].scenariosTitle} />
        <div className="sp-tasks">
          {items.map((c) => (
            <article className="sp-task" key={c.title}>
              {/* вишивка: великий ромб + два малі, розкладка по картках — у services.css */}
              <span className="sp-task-orn" aria-hidden="true">
                <i />
                <i />
                <i />
              </span>
              <h3 className="sp-task-title">{c.title}</h3>
              <p className="sp-task-text">{c.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

/** Етапи — темні плитки, як відгуки на головній: номер — ледь помітна велика
    цифра в куті (порядок для скрінрідерів дає <ol>), терміни — на одній лінії внизу. */
export function Steps({ items, total, locale }: { items: Step[]; total?: string; locale: Locale }) {
  return (
    <section className="about-band sp-section">
      <div className="about-inner">
        <SectionHead title={UI[locale].stepsTitle} />
        <ol className={items.length === 5 ? 'sp-tiles sp-steps sp-steps--5' : 'sp-tiles sp-steps'} style={colsStyle(items.length)}>
          {items.map((s, i) => (
            <li className="sp-step" key={s.title}>
              <span className="sp-step-num" aria-hidden="true">
                {i + 1}
              </span>
              <h3 className="sp-step-title">{s.title}</h3>
              <p className="sp-step-text">{s.text}</p>
              {s.time ? <span className="sp-step-time">{s.time}</span> : null}
            </li>
          ))}
        </ol>
        {total ? <p className="sp-steps-total">{total}</p> : null}
      </div>
    </section>
  )
}

export function Cases({ ids, filter, locale }: { ids: string[]; filter?: string; locale: Locale }) {
  const allowed = allowedCaseIds(locale)
  const works = ids
    .filter((id) => allowed.includes(id))
    .map((id) => CASES.find((c) => c.id === id))
    .filter((c): c is (typeof CASES)[number] => Boolean(c))
    .map((c) => localizeCase(c, locale))
  if (!works.length) return null
  const all = `/portfolio${filter ? `#${filter}` : ''}`
  return (
    <section className="about-band sp-section">
      <div className="about-inner">
        <SectionHead title={UI[locale].casesTitle} />
        <ul className="sp-cases">
          {works.map((w) => (
            <li key={w.id}>
              <a className="sp-case" href={localeHref(`/portfolio/${w.id}`, locale)}>
                <span className="sp-case-img">
                  <img src={CASE_COVERS[w.id]} alt="" width={500} height={400} loading="lazy" decoding="async" />
                </span>
                <span className="sp-case-row">
                  <span className="sp-case-title">{w.title}</span>
                  <span className="sp-case-year">{w.year}</span>
                </span>
                <span className="sp-case-cats">{catsLine(w.categories, locale)}</span>
              </a>
            </li>
          ))}
        </ul>
        {/* Заклик під сіткою — як на головній («Хочете переглянути всі приклади робіт?») */}
        <div className="sp-cases-cta">
          <span className="sp-cases-cta-text">{UI[locale].casesCta}</span>
          <a className="about-btn about-btn--yellow" href={localeHref(all, locale)} data-magnetic="0.2">
            {UI[locale].toPortfolio}
          </a>
        </div>
      </div>
    </section>
  )
}

/** Відгуки — та сама секція, що на головній (заголовок, телефон, слайдер,
    крапки), з усіма відгуками CMS; `names` — відгуки саме про цю послугу,
    вони йдуть першими. */
export function Reviews({ names }: { names: string[] }) {
  return (
    <div className="shell sp-svc sp-testi">
      <TestimonialsServer first={names} />
    </div>
  )
}

export function FaqList({ items, locale }: { items: Faq[]; locale: Locale }) {
  return (
    <section className="about-band sp-section">
      <div className="about-inner">
        <SectionHead title={UI[locale].faqTitle} />
        <div className="sp-faq">
          {items.map((f) => (
            <details className="sp-faq-item" key={f.q}>
              <summary className="sp-faq-q">
                <h3>{f.q}</h3>
                <span className="sp-faq-ico" aria-hidden="true" />
              </summary>
              <p className="sp-faq-a">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

/** Інші послуги — та сама жовта плитка-«рейка», що на головній і на /services. */
export function OtherServices({ current, locale }: { current: ServiceSlug; locale: Locale }) {
  const others = SERVICES.filter((o) => o.slug !== current)
  return (
    <div className="shell sp-svc">
      <Services
        id="other-services"
        content={{
          title: UI[locale].otherTitle,
          kicker: UI[locale].services,
          cards: others.map((o) => ({ title: o.meta[locale].name, desc: localizeService(o, locale).hubText })),
        }}
        hrefs={others.map((o) => localeHref(`/services/${o.slug}`, locale))}
      />
    </div>
  )
}

/** Заклик на сторінці послуги. Біла картка: стоїть між жовтою рейкою послуг і
    фіолетовими контактами, тож не зливається з жодною. */
export function Cta({
  title,
  text,
  buttons,
  locale,
}: {
  title: string
  text: string
  buttons: Link[]
  locale: Locale
}) {
  return (
    <section className="about-cta sp-cta">
      <div className="about-band">
        <span className="about-cta-swirl" aria-hidden="true" />
        <div className="about-inner">
          <div className="sp-cta-copy">
            <h2 className="about-cta-title">{title}</h2>
            <p className="sp-cta-text">{text}</p>
          </div>
          <div className="sp-cta-btns">
            {buttons.map((b, i) => (
              <a
                key={b.href}
                className={i === 0 ? 'about-btn' : 'about-btn sp-btn-line'}
                href={href(b.href, locale)}
                data-magnetic="0.2"
              >
                {b.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
