'use client'

import { useEffect, useRef, useState } from 'react'
import type { Step } from '../../data/services'
import StepsScene from './StepsScene'

/** Етапи — шлях одного знака: бриф, пошук, ескіз, готовий логотип, носії. Етапи
    змінюються самі, поки блок видно; обраний етап показується повністю, і показ
    іде далі з нього. Тексти всіх етапів — у HTML. */
export default function StepsFlow({
  items,
  labels,
}: {
  items: Step[]
  labels: { list: string; prev: string; next: string }
}) {
  // turn росте з кожною зміною — смужка заповнюється спочатку навіть для того самого етапу
  const [{ cur, turn }, setAt] = useState({ cur: 0, turn: 0 })
  const [auto, setAuto] = useState(false)
  const [seen, setSeen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const n = items.length

  useEffect(() => {
    const el = box.current
    if (!el) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const io = new IntersectionObserver(
      ([e]) => {
        setSeen(e.isIntersecting)
        if (e.isIntersecting && !still) setAuto(true)
      },
      { threshold: 0.35 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const pick = (i: number) => setAt((s) => ({ cur: i, turn: s.turn + 1 }))
  const onKey = (e: React.KeyboardEvent) => {
    const to =
      e.key === 'ArrowRight' ? (cur + 1) % n
      : e.key === 'ArrowLeft' ? (cur + n - 1) % n
      : e.key === 'Home' ? 0
      : e.key === 'End' ? n - 1
      : -1
    if (to < 0) return
    e.preventDefault()
    pick(to)
    tabs.current[to]?.focus()
  }

  return (
    <div className={`sp-stages${auto ? ' is-auto' : ''}${seen ? '' : ' is-paused'}`} ref={box}>
      <StepsScene step={cur} />
      <div className="sp-stages-panels">
        {items.map((s, i) => (
          <div
            key={s.title}
            id={`step-panel-${i}`}
            role="tabpanel"
            aria-labelledby={`step-tab-${i}`}
            className={i === cur ? 'sp-stages-panel is-on' : 'sp-stages-panel'}
            inert={i !== cur}
          >
            <h3 className="sp-stages-title">{s.title}</h3>
            <p className="sp-stages-text">{s.text}</p>
            {s.time ? <span className="sp-stages-time">{s.time}</span> : null}
          </div>
        ))}
      </div>
      <div className="sp-stages-bar">
        <div className="sp-stages-tabs" role="tablist" aria-label={labels.list} onKeyDown={onKey}>
          {items.map((s, i) => (
            <button
              key={s.title}
              ref={(el) => {
                tabs.current[i] = el
              }}
              type="button"
              role="tab"
              id={`step-tab-${i}`}
              aria-controls={`step-panel-${i}`}
              aria-selected={i === cur}
              tabIndex={i === cur ? 0 : -1}
              className={i === cur ? 'sp-stages-tab is-on' : i < cur ? 'sp-stages-tab is-done' : 'sp-stages-tab'}
              onClick={() => pick(i)}
            >
              <span className="sp-stages-line" aria-hidden="true">
                <i key={i === cur ? turn : 'off'} onAnimationEnd={() => pick((cur + 1) % n)} />
              </span>
              <span className="sp-stages-label">{s.title}</span>
            </button>
          ))}
        </div>
        <div className="sp-stages-nav">
          <button type="button" className="sp-arrow" aria-label={labels.prev} onClick={() => pick((cur + n - 1) % n)} />
          <button type="button" className="sp-arrow sp-arrow--next" aria-label={labels.next} onClick={() => pick((cur + 1) % n)} />
        </div>
      </div>
    </div>
  )
}
