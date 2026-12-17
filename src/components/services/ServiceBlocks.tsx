// Блоки сторінок послуг (/services, /services/[slug]). Серверні компоненти:
// увесь текст — у HTML (SEO, скрінрідери), FAQ — нативні <details>.
// Візуальна мова — як у /about (about.css): смуги, пілюлі, кнопки, закорючки;
// нові елементи — у site-css/services.css (префікс sp-).
import { getPayload } from 'payload'
import config from '../../payload.config'
import { CASES } from '../../data/cases'
import { CASE_COVERS } from '../../data/caseCovers'
import { localizeCase } from '../../lib/localizeCase'
import { allowedCaseIds } from '../../lib/caseLocales'
import { localeHref } from '../../lib/localeHref'
import { catsLine } from '../portfolio/i18n'
import type { Locale } from '../../lib/locale'
import type { Card, Faq, Link, Step } from '../../data/services'

// Підписи інтерфейсу. Тексти самих послуг поки лише українською (див. data/services.ts).
export const UI = {
  uk: {
    home: 'Головна',
    services: 'Послуги',
    included: 'Що входить',
    includedTitle: 'Що ви отримуєте',
    scenarios: 'Задачі',
    scenariosTitle: 'Які задачі вирішуємо',
    steps: 'Процес',
    stepsTitle: 'Етапи роботи',
    cases: 'Кейси',
    casesTitle: 'Роботи з портфоліо',
    allCases: 'Усі кейси',
    reviews: 'Відгуки',
    reviewsTitle: 'Що кажуть клієнти',
    faq: 'FAQ',
    faqTitle: 'Часті запитання',
    other: 'Інші послуги',
    otherTitle: 'Що ще ми робимо',
    seeCases: 'Дивитися кейси',
    ctaTitle: 'Розкажіть, що задумали',
    ctaText: 'Заповніть бриф або напишіть нам. Подивимось на задачу і запропонуємо, з чого почати.',
    breadcrumbs: 'Навігаційний ланцюжок',
  },
  en: {
    home: 'Home',
    services: 'Services',
    included: 'What’s included',
    includedTitle: 'What you get',
    scenarios: 'Tasks',
    scenariosTitle: 'What we help with',
    steps: 'Process',
    stepsTitle: 'How we work',
    cases: 'Cases',
    casesTitle: 'From the portfolio',
    allCases: 'All cases',
    reviews: 'Reviews',
    reviewsTitle: 'What clients say',
    faq: 'FAQ',
    faqTitle: 'Frequently asked questions',
    other: 'Other services',
    otherTitle: 'What else we do',
    seeCases: 'See case studies',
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

export function SectionHead({ kicker, title }: { kicker: string; title: string }) {
  return (
    <div className="about-section-head">
      <span className="about-pill">{kicker}</span>
      <h2 className="about-section-title">{title}</h2>
    </div>
  )
}

export function Hero({
  crumbs,
  kicker,
  h1,
  lead,
  buttons,
  visual,
  locale,
}: {
  crumbs: React.ReactNode
  kicker: string
  h1: string
  lead: string
  buttons: Link[]
  visual?: { src: string; caption: string } | null
  locale: Locale
}) {
  return (
    <section className="about-band about-hero sp-hero">
      <span className="about-hero-swirl" aria-hidden="true" />
      <div className="about-inner sp-hero-grid">
        <div className="sp-hero-copy">
          {crumbs}
          <span className="about-pill">{kicker}</span>
          <h1 className="about-hero-title sp-hero-title">{h1}</h1>
          <p className="about-hero-lead">{lead}</p>
          <div className="sp-hero-cta">
            {buttons.map((b, i) => (
              <a
                key={b.href}
                className={i === 0 ? 'about-btn about-btn--yellow' : 'about-btn'}
                href={href(b.href, locale)}
              >
                {b.label}
              </a>
            ))}
          </div>
        </div>
        {visual ? (
          <figure className="sp-hero-visual">
            {/* LCP-зображення: без lazy, фіксоване співвідношення (без зсуву верстки) */}
            <img src={visual.src} alt={visual.caption} width={800} height={640} fetchPriority="high" />
            <figcaption>{visual.caption}</figcaption>
          </figure>
        ) : null}
      </div>
    </section>
  )
}

export function Stats({ items }: { items: { num: string; label: string }[] }) {
  return (
    <section className="about-stats sp-stats">
      <div className="about-band">
        <div className="about-inner">
          {items.map((s) => (
            <div className="about-stat" key={s.label}>
              <div className="about-stat-num">{s.num}</div>
              <div className="about-stat-label">{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Included({ items, locale }: { items: Card[]; locale: Locale }) {
  return (
    <section className="about-band sp-section">
      <div className="about-inner">
        <SectionHead kicker={UI[locale].included} title={UI[locale].includedTitle} />
        <div className="sp-included">
          {items.map((c, i) => (
            <article className="about-card sp-included-card" key={c.title}>
              <span className="about-card-swirl" aria-hidden="true" />
              <span className="about-card-num">{String(i + 1).padStart(2, '0')}</span>
              <h3 className="about-card-title">{c.title}</h3>
              <p className="about-card-text">{c.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

/** Картки-посилання на сторінки послуг (загальна сторінка). */
export function ServiceLinks({
  items,
  locale,
  kicker,
  title,
}: {
  items: { title: string; text: string; href: string }[]
  locale: Locale
  kicker: string
  title: string
}) {
  return (
    <section className="about-band sp-section">
      <div className="about-inner">
        <SectionHead kicker={kicker} title={title} />
        <ul className="sp-links">
          {items.map((s) => (
            <li key={s.href}>
              <a className="sp-link-card" href={localeHref(s.href, locale)}>
                <h3 className="sp-link-title">{s.title}</h3>
                <p className="sp-link-text">{s.text}</p>
                <span className="sp-link-arrow" aria-hidden="true">
                  ↗
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function Scenarios({ items, locale }: { items: Card[]; locale: Locale }) {
  return (
    <section className="about-band sp-section">
      <div className="about-inner">
        <SectionHead kicker={UI[locale].scenarios} title={UI[locale].scenariosTitle} />
        <div className="sp-scenarios">
          {items.map((c) => (
            <article className="sp-scenario" key={c.title}>
              <h3 className="sp-scenario-title">{c.title}</h3>
              <p className="sp-scenario-text">{c.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Steps({ items, total, locale }: { items: Step[]; total?: string; locale: Locale }) {
  return (
    <section className="about-band sp-section">
      <div className="about-inner">
        <SectionHead kicker={UI[locale].steps} title={UI[locale].stepsTitle} />
        <ol className="sp-steps">
          {items.map((s, i) => (
            <li className="sp-step" key={s.title}>
              <span className="sp-step-num" aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div className="sp-step-body">
                <h3 className="sp-step-title">{s.title}</h3>
                <p className="sp-step-text">{s.text}</p>
              </div>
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
        <div className="sp-head-row">
          <SectionHead kicker={UI[locale].cases} title={UI[locale].casesTitle} />
          <a className="about-btn sp-all" href={localeHref(all, locale)}>
            {UI[locale].allCases}
          </a>
        </div>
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
      </div>
    </section>
  )
}

type Review = { name: string; role: string; rate: string; text: string }

/** Відгуки з CMS (home-testimonials) за іменами. Нема збігів → блок не рендеримо. */
export async function Reviews({ names, locale }: { names: string[]; locale: Locale }) {
  if (!names.length) return null
  const payload = await getPayload({ config })
  const d = (await payload.findGlobal({ slug: 'home-testimonials', locale })) as { reviews?: Partial<Review>[] }
  const all = (d.reviews ?? []).filter((r): r is Review => Boolean(r?.name && r?.text))
  const picked = names
    .map((n) => all.find((r) => r.name.trim().toLowerCase() === n.toLowerCase()))
    .filter((r): r is Review => Boolean(r))
  if (!picked.length) return null
  return (
    <section className="about-band sp-section">
      <div className="about-inner">
        <SectionHead kicker={UI[locale].reviews} title={UI[locale].reviewsTitle} />
        <div className={`sp-reviews${picked.length === 1 ? ' sp-reviews--one' : ''}`}>
          {picked.map((r) => (
            <figure className="sp-review" key={r.name}>
              <blockquote className="sp-review-text">{r.text}</blockquote>
              <figcaption className="sp-review-who">
                <span className="sp-review-name">{r.name}</span>
                <span className="sp-review-role">{r.role}</span>
                {r.rate ? <span className="sp-review-rate">{r.rate}</span> : null}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

export function FaqList({ items, locale }: { items: Faq[]; locale: Locale }) {
  return (
    <section className="about-band sp-section">
      <div className="about-inner sp-faq-grid">
        <SectionHead kicker={UI[locale].faq} title={UI[locale].faqTitle} />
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

export function OtherServices({
  items,
  locale,
}: {
  items: { name: string; short: string; href: string }[]
  locale: Locale
}) {
  return (
    <section className="about-band sp-section">
      <div className="about-inner">
        <SectionHead kicker={UI[locale].other} title={UI[locale].otherTitle} />
        <ul className="sp-other">
          {items.map((s) => (
            <li key={s.href}>
              <a className="sp-other-card" href={localeHref(s.href, locale)}>
                <span className="sp-other-name">{s.name}</span>
                <span className="sp-other-text">{s.short}</span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

export function Cta({
  title,
  text,
  buttons,
  chips,
  locale,
}: {
  title: string
  text: string
  buttons?: Link[]
  chips?: Link[]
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
          {buttons?.length ? (
            <div className="sp-cta-btns">
              {buttons.map((b, i) => (
                <a
                  key={b.href}
                  className={i === 0 ? 'about-btn about-btn--yellow' : 'about-btn'}
                  href={href(b.href, locale)}
                >
                  {b.label}
                </a>
              ))}
            </div>
          ) : null}
          {chips?.length ? (
            <ul className="sp-chips">
              {chips.map((c) => (
                <li key={c.href}>
                  <a className="sp-chip" href={localeHref(c.href, locale)}>
                    {c.label}
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
    </section>
  )
}
