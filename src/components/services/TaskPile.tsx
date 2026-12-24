'use client'

import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import DotField from './DotField'

export type Task = { title: string; text: string; links: { label: string; href: string }[] }

const THREADS = { base: 'rgba(109,0,241,.12)', one: '#6D00F1', two: '#A966FF', light: '#C79BFF' }
/** Сусідні картки фіолетові — нитки світлі. */
const SIDE = { base: 'rgba(255,255,255,.13)', one: '#FFFFFF', two: '#FFFFFF', light: '#FFFFFF' }

const PHONE = '(max-width: 767px)'
const watchPhone = (cb: () => void) => {
  const m = window.matchMedia(PHONE)
  m.addEventListener('change', cb)
  return () => m.removeEventListener('change', cb)
}
/** Політ картки на мобайлі: out — вбік і під низ, in — з-під низу нагору (кнопка «назад»),
    pull — палець відпустив її на півдорозі, лягає нагору, back — не дотягнули, їде назад. */
type Fly = 'out' | 'in' | 'pull' | 'back'

/** Задачі — віяло карток (на мобайлі стопка). Перемикаються перетягуванням, стрілками
    або натисканням на сусідню картку. На активній візерунок «як є» переходить у
    «як стане». Розкладка — у services-hub.css. */
export default function TaskPile({
  items,
  labels,
}: {
  items: Task[]
  labels: { start: string; prev: string; next: string }
}) {
  const [top, setTop] = useState(0)
  const [seen, setSeen] = useState(false)
  const [done, setDone] = useState(-1) // чий візерунок уже «як стане»
  const [open, setOpen] = useState(false) // віяло розсунулось (один раз, коли блок побачили)
  const [fly, setFly] = useState<Record<number, Fly>>({}) // мобайл: які картки зараз у польоті
  const phone = useSyncExternalStore(watchPhone, () => window.matchMedia(PHONE).matches, () => false)
  const box = useRef<HTMLDivElement>(null)
  const pile = useRef<HTMLDivElement>(null)
  const timers = useRef<Record<number, number>>({})
  const turned = useRef(0)
  const drag = useRef<{ x: number; id: number; dx: number; p: number } | null>(null)
  const n = items.length
  const last = (top - 1 + n) % n // попередня картка, вона ж найнижча в стопці

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      setSeen(e.isIntersecting)
      if (e.isIntersecting) setOpen(true)
    }, { threshold: 0.35 })
    if (box.current) io.observe(box.current)
    return () => io.disconnect()
  }, [])
  useEffect(() => {
    if (!seen) return
    const t = window.setTimeout(() => setDone(top), 1300)
    return () => window.clearTimeout(t)
  }, [seen, top])

  /** Запускає політ картки; самі рухи — у CSS за data-fly, from — звідки її відпустили. */
  const launch = (i: number, kind: Fly, from: string) => {
    const card = pile.current?.children[i] as HTMLElement | undefined
    card?.style.setProperty('--from', from)
    window.clearTimeout(timers.current[i])
    setFly((f) => ({ ...f, [i]: kind }))
    timers.current[i] = window.setTimeout(() => land(i), 900)
  }
  const land = (...ids: number[]) =>
    setFly((f) => (ids.some((i) => f[i]) ? Object.fromEntries(Object.entries(f).filter(([k]) => !ids.includes(+k))) : f))

  const go = (d: number) => {
    if (phone) {
      const now = performance.now()
      if (now - turned.current < 320) return // інакше картки наздоганяють одна одну
      turned.current = now
      if (d > 0) launch(top, 'out', '0px')
      else launch(last, 'in', '0')
    }
    setTop((t) => (t + d + n) % n)
  }

  const move = (e: React.PointerEvent<HTMLElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    const el = e.currentTarget
    d.dx = e.clientX - d.x
    if (Math.abs(d.dx) > 6 && !el.classList.contains('is-drag')) {
      el.classList.add('is-drag')
      el.setPointerCapture(e.pointerId)
      land(top, last) // палець перехоплює картку, що ще летить
    }
    // мобайл, праворуч: верхня лежить, а попередня виїжджає зліва за пальцем (--p: 0 → 1)
    const pull = phone && d.dx > 0
    d.p = pull ? Math.min(1, (d.dx * 1.4) / el.clientWidth) : 0
    el.classList.toggle('is-pull', pull && el.classList.contains('is-drag'))
    el.style.setProperty('--p', `${d.p}`)
    el.style.setProperty('--dx', pull ? '0px' : `${d.dx}px`)
  }

  const end = (e: React.PointerEvent<HTMLElement>) => {
    const d = drag.current
    if (!d || d.id !== e.pointerId) return
    drag.current = null
    const el = e.currentTarget
    const dragged = el.classList.contains('is-drag')
    el.classList.remove('is-drag', 'is-pull')
    el.style.removeProperty('--dx')
    el.style.removeProperty('--p')
    if (!dragged) return
    // куди потягнули, туди картка й іде: ліворуч — наступна, праворуч — попередня
    const turn = e.type === 'pointerup' && Math.abs(d.dx) > 56
    if (phone) {
      if (d.dx > 0) launch(last, turn ? 'pull' : 'back', `${d.p}`)
      else if (turn) launch(top, 'out', `${d.dx}px`)
      if (turn) turned.current = performance.now()
    }
    if (turn) setTop((t) => (t + (d.dx < 0 ? 1 : -1) + n) % n)
  }

  return (
    <div className="sp-tasks2" ref={box}>
      <div
        ref={pile}
        className={open ? 'sp-needs' : 'sp-needs is-shut'}
        onPointerDown={(e) => {
          const t = e.target as HTMLElement
          if (e.button !== 0 || !t.closest('[data-pos="0"]') || t.closest('a')) return
          drag.current = { x: e.clientX, id: e.pointerId, dx: 0, p: 0 }
        }}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
      >
        {items.map((c, i) => {
          const pos = (i - top + n) % n
          const face = pos === 0 || fly[i] === 'out' // лицем догори
          // у стопці вміст нижніх карток схований, тож нитки одразу кольорові
          return (
            <article className="sp-need" key={c.title} data-pos={pos} data-fly={fly[i]}>
              <div className="sp-need-in" inert={pos !== 0}>
                <DotField
                  className="sp-need-stitch"
                  set={`task-${i % 4}`}
                  cols={21}
                  rows={13}
                  threads={face || phone ? THREADS : SIDE}
                  breathe={pos === 0 && seen}
                  active={pos !== 2}
                  frame={face && done === i ? 1 : 0}
                />
                <h3 className="sp-need-title">{c.title}</h3>
                <p className="sp-need-text">{c.text}</p>
                <div className="sp-need-go">
                  <span>{labels.start}</span>
                  <ul>
                    {c.links.map((l) => (
                      <li key={l.href}>
                        <a href={l.href}>{l.label}</a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
              {/* сусідня картка — велика кнопка; для клавіатури є стрілки під віялом */}
              {pos === 1 || pos === n - 1 ? (
                <button type="button" className="sp-need-pick" tabIndex={-1} aria-hidden="true" onClick={() => setTop(i)} />
              ) : null}
            </article>
          )
        })}
      </div>
      <div className="sp-pile-nav">
        <button type="button" className="sp-pile-btn" aria-label={labels.prev} onClick={() => go(-1)} />
        <span className="sp-pile-count" aria-live="polite">
          {top + 1} / {n}
        </span>
        <button type="button" className="sp-pile-btn sp-pile-btn--next" aria-label={labels.next} onClick={() => go(1)} />
      </div>
    </div>
  )
}
