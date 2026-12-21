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
import { SERVICES, localizeService, type Card, type Faq, type Link, type ServiceSlug, type Step } from '../../data/services'
import Services from '../sections/Services'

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
    reviewsTitle: 'Відгуки',
    reviewsSub: 'Ми цінуємо чіткість, комунікацію та довгострокову співпрацю — і наші клієнти це відзначають.',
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
    reviewsTitle: 'Reviews',
    reviewsSub: 'We value clarity, communication and long-term partnership — and our clients notice it.',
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
}: {
  crumbs: React.ReactNode
  h1: string
  lead: string
  buttons: Link[]
  locale: Locale
}) {
  return (
    <section className="about-band about-hero sp-hero">
      <span className="about-hero-swirl" aria-hidden="true" />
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

/** Біла плитка (як «Що ви отримуєте»): номер — опційно, тег терміну — опційно. */
function Tile({ num, title, text, time }: { num?: number; title: string; text: string; time?: string }) {
  return (
    <article className="about-card sp-tile">
      <span className="about-card-swirl" aria-hidden="true" />
      {num ? <span className="about-card-num">{String(num).padStart(2, '0')}</span> : null}
      <h3 className="about-card-title">{title}</h3>
      <p className="about-card-text">{text}</p>
      {time ? <span className="sp-tile-time">{time}</span> : null}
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

export function Scenarios({ items, locale }: { items: Card[]; locale: Locale }) {
  return (
    <section className="about-band sp-section">
      <div className="about-inner">
        <SectionHead title={UI[locale].scenariosTitle} />
        <div className="sp-tiles" style={colsStyle(items.length)}>
          {items.map((c) => (
            <Tile key={c.title} title={c.title} text={c.text} />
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
        <SectionHead title={UI[locale].stepsTitle} />
        <ol className="sp-tiles sp-steps" style={colsStyle(items.length)}>
          {items.map((s, i) => (
            <li key={s.title}>
              <Tile num={i + 1} title={s.title} text={s.text} time={s.time} />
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

type Review = { name: string; role: string; rate: string; text: string }

const NAME_ALIASES: Record<string, string[]> = { Віген: ['Vihen'] }

/** Відгуки з CMS (home-testimonials) за іменами. Нема збігів → блок не рендеримо.
    Картка — та сама темна .t-card, що на головній (ім'я, роль, зірка з оцінкою). */
export async function Reviews({ names, locale }: { names: string[]; locale: Locale }) {
  if (!names.length) return null
  const payload = await getPayload({ config })
  const d = (await payload.findGlobal({ slug: 'home-testimonials', locale })) as { reviews?: Partial<Review>[] }
  const all = (d.reviews ?? []).filter((r): r is Review => Boolean(r?.name && r?.text))
  // Ім'я автора в EN-версії CMS може бути транслітероване (Віген → Vihen).
  const picked = names
    .map((n) => [n, ...(NAME_ALIASES[n] ?? [])].map((x) => x.toLowerCase()))
    .map((keys) => all.find((r) => keys.includes(r.name.trim().toLowerCase())))
    .filter((r): r is Review => Boolean(r))
  if (!picked.length) return null
  return (
    <section className="about-band sp-section">
      <div className="about-inner">
        <SectionHead title={UI[locale].reviewsTitle} sub={UI[locale].reviewsSub} />
        <div className={`sp-reviews${picked.length === 1 ? ' sp-reviews--one' : ''}`}>
          {picked.map((r) => (
            <article className="t-card sp-review" key={r.name}>
              <div className="t-card-top">
                <div className="t-meta">
                  <div className="t-name">{r.name}</div>
                  <div className="t-role">{r.role}</div>
                </div>
                {r.rate ? (
                  <div className="t-rate">
                    <span>{r.rate}</span>
                  </div>
                ) : null}
              </div>
              <p className="t-text">{r.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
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

const CHIP_ARROW =
  'M1.25027 13.7507C0.559943 13.7507 8.25672e-06 13.1908 -3.26415e-05 12.5004L0.000398584 1.25034C0.00040735 0.56 0.559922 0.000485181 1.25027 0.000476415L12.5004 4.48312e-05C13.1907 8.52922e-05 13.7506 0.560021 13.7507 1.25034C13.7507 1.94067 13.1907 2.5006 12.5004 2.50064L4.2679 2.50021L12.7584 10.9908C13.2466 11.4789 13.2466 12.2704 12.7584 12.7585C12.2703 13.2467 11.4788 13.2467 10.9907 12.7585L2.50013 4.26798L2.50056 12.5004C2.50052 13.1908 1.9406 13.7507 1.25027 13.7507Z'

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
                  data-magnetic="0.2"
                >
                  {b.label}
                </a>
              ))}
            </div>
          ) : null}
          {chips?.length ? (
            /* Брифи — залиті кнопки зі стрілкою (не «теги»): видно, що на них можна натиснути */
            <ul className="sp-chips">
              {chips.map((c) => (
                <li key={c.href}>
                  <a className="sp-chip" href={localeHref(c.href, locale)} data-magnetic="0.2">
                    <span>{c.label}</span>
                    <svg className="sp-chip-ico" width="12" height="12" viewBox="0 0 14 14" aria-hidden="true" focusable="false">
                      <path d={CHIP_ARROW} fill="currentColor" transform="rotate(90 7 7)" />
                    </svg>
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
