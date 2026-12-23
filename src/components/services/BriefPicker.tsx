'use client'

// «Не знаєте, з чого почати?» на /services: брифи-кнопки + 3D-сфера з головної,
// яка прокручується до іконки брифа під курсором/фокусом. Поки до блоку не
// торкались, сфера сама проходить усі брифи один раз і зупиняється.
import { useEffect, useRef, useState } from 'react'
import { Sphere3D } from '../sections/Briefs'

export type BriefChip = { label: string; href: string; path: string }

// Бриф → іконка на сфері (індекс SPHERE_FOLDERS у Briefs.tsx).
// Для playable окремого рендера немає — показуємо іконку «play» від відео.
const SPHERE_BY_PATH: Record<string, number> = {
  '/brief/logobook': 0,
  '/brief/website': 1,
  '/brief/brandbook': 2,
  '/brief/landing-page': 3,
  '/brief/video': 4,
  '/brief/banner': 5,
  '/brief/playable': 4,
}
const STEP_MS = 2600

export default function BriefPicker({
  title,
  text,
  chips,
}: {
  title: string
  text: string
  chips: BriefChip[]
}) {
  const rootRef = useRef<HTMLElement>(null)
  const [active, setActive] = useState(0)
  const [near, setNear] = useState(false) // блок поруч → можна вантажити кадри сфери
  const [visible, setVisible] = useState(false)
  const [touched, setTouched] = useState(false)

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const nearIo = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        setNear(true)
        nearIo.disconnect()
      },
      { rootMargin: '600px 0px' },
    )
    const visIo = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.4 })
    nearIo.observe(el)
    visIo.observe(el)
    return () => {
      nearIo.disconnect()
      visIo.disconnect()
    }
  }, [])

  // автопоказ: одне коло по всіх брифах і назад до першого
  const shown = useRef(0)
  useEffect(() => {
    if (!visible || touched || shown.current >= chips.length) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const id = window.setInterval(() => {
      shown.current += 1
      setActive(shown.current % chips.length)
      if (shown.current >= chips.length) window.clearInterval(id)
    }, STEP_MS)
    return () => window.clearInterval(id)
  }, [visible, touched, chips.length])

  const pick = (i: number) => {
    setTouched(true)
    setActive(i)
  }

  return (
    <section className="about-cta sp-start" ref={rootRef}>
      <div className="about-band">
        <span className="sp-start-clip" aria-hidden="true">
          <span className="sp-start-swirl" />
        </span>
        <div className="about-inner">
          <div className="sp-start-copy">
            <h2 className="about-cta-title">{title}</h2>
            <p className="sp-cta-text">{text}</p>
            <ul className="sp-chips">
              {chips.map((c, i) => (
                <li key={c.path}>
                  <a
                    className={i === active ? 'sp-chip is-active' : 'sp-chip'}
                    href={c.href}
                    onPointerEnter={() => pick(i)}
                    onFocus={() => pick(i)}
                  >
                    <span>{c.label}</span>
                    {/* лінія 1.4 на 16px — як штрих Stolzl Regular у підписі */}
                    <svg className="sp-chip-ico" viewBox="0 0 12 12" fill="none" aria-hidden="true" focusable="false">
                      <path d="M2 10 10 2M3.5 2H10v6.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="sp-start-visual" aria-hidden="true">
            {/* статичний кадр до завантаження секвенцій (і без JS) */}
            <img
              className="sp-start-ball"
              src="/images/3D%20Renders%20for%20Kolir/Kolir/0025.webp"
              alt=""
              width={500}
              height={500}
              loading="lazy"
              decoding="async"
            />
            {near ? <Sphere3D idx={SPHERE_BY_PATH[chips[active].path] ?? 0} className="sp-start-ball" /> : null}
          </div>
        </div>
      </div>
    </section>
  )
}
