'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import DotField, { type Threads } from './DotField'

export type DeckItem = { slug: string; href: string; name: string; text: string; tags: string[] }

/** Нитки під колір кожної картки (порядок — як у .sp-deck-card:nth-child). */
const THREADS: Threads[] = [
  { base: 'rgba(140,60,0,.13)', one: '#6D00F1', two: '#FFF1B8', light: '#A966FF' },
  { base: 'rgba(109,0,241,.12)', one: '#6D00F1', two: '#FDCC0D', light: '#B98AFF' },
  { base: 'rgba(255,255,255,.16)', one: '#FDCC0D', two: '#C79BFF', light: '#FFF3BF' },
  { base: 'rgba(140,60,0,.12)', one: '#6D00F1', two: '#A966FF', light: '#C79BFF' },
  { base: 'rgba(190,140,255,.18)', one: '#FFE373', two: '#9B4DFF', light: '#FFFFFF' },
]

const clamp = (v: number) => Math.min(1, Math.max(0, v))
/** Положення скролу → номер картки: біля цілих значень картка стоїть відкритою,
    між ними наступна плавно наїжджає зверху. */
const settle = (r: number) => {
  const k = Math.floor(r)
  const t = clamp((r - k - 0.22) / 0.56)
  return k + t * t * (3 - 2 * t)
}

/** Послуги — стос кольорових карток. Блок «прилипає» до екрана, і картки
    розкриваються одна за одною від скролу; натискання на назву прокручує до неї.
    На дотикових екранах картка йде за пальцем: один змах — рівно одна картка.
    На низькому екрані та з prefers-reduced-motion блок не прилипає (див. CSS),
    картки відкриваються натисканням. */
export default function ServiceDeck({ items, more }: { items: DeckItem[]; more: string }) {
  const [open, setOpen] = useState(0)
  const track = useRef<HTMLDivElement>(null)
  const deck = useRef<HTMLDivElement>(null)
  const pick = useRef<(i: number) => void>(() => {})
  const last = items.length - 1

  const mount = useCallback(() => {
    const tr = track.current
    const dk = deck.current
    if (!tr || !dk) return
    const cards = [...dk.children] as HTMLElement[]
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let pos = 0
    let goal = 0
    let raf = 0
    let first = true
    // дотик: start — початок жесту; drag — жест гортає картку (сторінка стоїть);
    // hold — жест прокручує сторінку, і біля цієї картки інерцію треба спинити
    let start: { x: number; y: number; t: number; cur: number; pos: number; inside: boolean } | null = null
    let drag = false
    let hold: number | null = null
    let holdTimer = 0

    const paint = () => {
      raf = 0
      const d = goal - pos
      pos = still || first || drag || Math.abs(d) < 0.002 ? goal : pos + d * 0.18
      first = false
      cards.forEach((c, j) => {
        c.style.setProperty('--shift', String(clamp(j - pos)))
        c.toggleAttribute('data-under', pos >= j + 1) // накрита наступною: зайве обрізає CSS
      })
      setOpen(Math.round(pos))
      if (pos !== goal) raf = requestAnimationFrame(paint)
    }
    const run = () => (tr.offsetHeight - dk.offsetHeight) / last // 0 — блок не прилипає
    const scrolled = () => dk.getBoundingClientRect().top - tr.getBoundingClientRect().top
    const stick = () => parseFloat(getComputedStyle(dk).top) || 0
    const gone = () => stick() - tr.getBoundingClientRect().top // скільки прокручено від моменту прилипання
    const inside = () => gone() > 0 && gone() < run() * last
    /** Миттєво стати на картку i. Стос прилиплий, тож на екрані нічого не рухається. */
    const park = (i: number) => {
      const len = run() * last
      const by = { top: Math.min(len - 1, Math.max(1, i * run())) - gone(), behavior: 'instant' as const }
      if (Math.abs(by.top) < 1) return
      window.scrollBy(by)
      document.body.scrollBy(by)
    }
    /** Спинити інерцію на картці hold: без цього сильний змах пролітав увесь стос. */
    const brake = () => {
      const el = getComputedStyle(document.documentElement).overflowY === 'hidden' ? document.body : document.documentElement
      if (!holdTimer) {
        el.style.overflowY = 'hidden' // iOS гасить інерцію лише так
        requestAnimationFrame(() => requestAnimationFrame(() => el.style.removeProperty('overflow-y')))
      }
      if (hold !== null) park(hold)
      window.clearTimeout(holdTimer)
      holdTimer = window.setTimeout(release, 250)
    }
    const release = () => {
      window.clearTimeout(holdTimer)
      holdTimer = 0
      hold = null
    }

    const onStart = (e: TouchEvent) => {
      release()
      drag = false
      start = null
      if (e.touches.length > 1 || run() < 1) return
      const cur = Math.min(last, Math.max(0, Math.round(gone() / run())))
      start = { x: e.touches[0].clientX, y: e.touches[0].clientY, t: e.timeStamp, cur, pos, inside: inside() }
    }
    const onMove = (e: TouchEvent) => {
      if (!start) return
      const dx = e.touches[0].clientX - start.x
      const dy = e.touches[0].clientY - start.y
      if (!drag) {
        if (hold !== null || (!dx && !dy)) return
        const next = start.cur + (dy < 0 ? 1 : -1)
        const mine = start.inside && dk.contains(e.target as Node) && Math.abs(dy) > Math.abs(dx) && next >= 0 && next <= last
        if (!mine || !e.cancelable) {
          if (Math.abs(dy) > 8) hold = start.cur
          return
        }
        drag = true
      }
      e.preventDefault()
      const travel = cards[0].querySelector<HTMLElement>('.sp-deck-body')?.offsetHeight || 300
      const near = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
      goal = near(start.pos - dy / travel, near(start.cur - 1, 0, last), near(start.cur + 1, 0, last))
      if (!raf) raf = requestAnimationFrame(paint)
    }
    const onFar = (e: TouchEvent) => {
      if (!dk.contains(e.target as Node)) onMove(e)
    }
    const onEnd = (e: TouchEvent) => {
      const s = start
      start = null
      if (!s) return
      if (!drag) {
        if (hold !== null && inside()) brake()
        return
      }
      const dy = e.changedTouches[0].clientY - s.y
      const quick = Math.abs(dy) / Math.max(1, e.timeStamp - s.t) > 0.3
      const go = e.type === 'touchend' && (Math.abs(dy) > 60 || (quick && Math.abs(dy) > 16))
      goal = Math.min(last, Math.max(0, s.cur + (go ? (dy < 0 ? 1 : -1) : 0)))
      drag = false
      park(goal)
      if (!raf) raf = requestAnimationFrame(paint)
    }

    const sync = () => {
      const step = run()
      if (step < 1 || drag) return
      if (hold !== null && inside()) {
        goal = hold
        if (goal !== pos && !raf) raf = requestAnimationFrame(paint)
        if (!start) brake()
        return
      }
      goal = settle(Math.min(last, Math.max(0, scrolled() / step)))
      if (goal !== pos && !raf) raf = requestAnimationFrame(paint)
    }

    pick.current = (i) => {
      const step = run()
      if (step < 1) {
        goal = i
        if (!raf) raf = requestAnimationFrame(paint)
        return
      }
      // відстань до моменту, коли картка i стоїть відкритою (+1px, щоб блок уже прилип)
      const by = { top: i * step + 1 - gone(), behavior: 'smooth' as const }
      window.scrollBy(by)
      document.body.scrollBy(by) // на мобайлі сторінку прокручує body
    }

    sync()
    // capture — ловимо скрол і вікна, і body
    window.addEventListener('scroll', sync, { capture: true, passive: true })
    window.addEventListener('resize', sync)
    window.addEventListener('touchstart', onStart, { passive: true })
    window.addEventListener('touchend', onEnd)
    window.addEventListener('touchcancel', onEnd)
    dk.addEventListener('touchmove', onMove, { passive: false }) // лише тут жест можна перехопити
    window.addEventListener('touchmove', onFar, { passive: true })
    return () => {
      release()
      window.removeEventListener('touchstart', onStart)
      window.removeEventListener('touchend', onEnd)
      window.removeEventListener('touchcancel', onEnd)
      dk.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchmove', onFar)
      window.removeEventListener('scroll', sync, { capture: true })
      window.removeEventListener('resize', sync)
      cancelAnimationFrame(raf)
    }
  }, [last])
  useEffect(() => mount(), [mount])

  return (
    <div className="sp-deck" ref={track} style={{ '--n': items.length } as React.CSSProperties}>
      <div className="sp-deck-pile" ref={deck}>
        {items.map((s, i) => {
          const on = i === open
          return (
            <article
              className={on ? 'sp-deck-card is-open' : 'sp-deck-card'}
              key={s.slug}
              style={{ '--i': i, '--shift': i ? 1 : 0 } as React.CSSProperties}
            >
              <h3 className="sp-deck-h">
                <button
                  type="button"
                  className="sp-deck-btn"
                  aria-expanded={on}
                  aria-controls={`deck-${s.slug}`}
                  onClick={() => pick.current(i)}
                >
                  <span className="sp-deck-name">{s.name}</span>
                  <span className="sp-deck-ico" aria-hidden="true" />
                </button>
              </h3>
              <div className="sp-deck-body" id={`deck-${s.slug}`} inert={!on}>
                {/* \u2060 — щоб рядок не рвався на дефісі («playable-реклама») */}
                <p className="sp-deck-text">{s.text.replace(/-(?=\S)/g, '-\u2060')}</p>
                <ul className="sp-deck-tags">
                  {s.tags.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
                <a className="about-btn sp-deck-more" href={s.href}>
                  {more}
                  <span className="sp-sr">: {s.name}</span>
                </a>
              </div>
              <DotField className="sp-deck-stitch" set={s.slug} cols={19} rows={19} threads={THREADS[i % THREADS.length]} active={on} breathe={on} />
            </article>
          )
        })}
      </div>
    </div>
  )
}
