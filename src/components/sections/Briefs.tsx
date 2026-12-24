'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { localeHref } from '../../lib/localeHref'
import type { Locale } from '../../lib/locale'

type Tab = {
  label: string
  tag: string
  title: string
  desc: string
  /** для табів поза CMS (playable на /services): свій бриф і своя іконка сфери */
  href?: string
  sphere?: number
}
type Anim = { from: number; to: number; start: number; dur: number }

export type BriefTab = Tab
export type BriefsContent = {
  titleLine1: string
  titleLine2: string
  lead: string
  kicker: string
  ctaLabel: string
  /** друга кнопка (лише yellow) — веде до форми контактів */
  altLabel?: string
  tabs: BriefTab[]
}

// href — структурний, не контент: зіставляємо з табами CMS за індексом
const HREFS = [
  '/brief/logobook',
  '/brief/website',
  '/brief/brandbook',
  '/brief/landing-page',
  '/brief/video',
  '/brief/banner',
]

// ── 3D-сфера: PNG-секвенції (по 48 кадрів) — кожна папка = свій бік сфери з
// потрібною іконкою. Іконка дивиться в кадр на середині секвенції (кадр REST).
// Порядок папок збігається з порядком табів/HREFS вище. ──
const SPHERE_FOLDERS = [
  'Kolir', // logobook
  'WEB', // website
  'Brandbook', // brandbook
  'mobile', // landing-page
  'Video', // video
  // banner. НЕ називати папку «Baner»/«banner»/«ads»: блокувальники реклами
  // (uBlock/AdBlock/Brave, фільтри EasyList) ріжуть такі шляхи — кадри не
  // вантажились, і на табі «Банери» сфера лишалась без іконки.
  'Mockup',
]
const SPHERE_FRAMES = 48
const SPHERE_REST = 25 // кадр (1-based), де іконка дивиться прямо в кадр
const SPHERE_BASE = '/images/3D Renders for Kolir'
const sphereFrameSrc = (seq: number, frame: number) =>
  encodeURI(`${SPHERE_BASE}/${SPHERE_FOLDERS[seq]}/${String(frame).padStart(4, '0')}.webp`)

// Прокручувана 3D-сфера: при зміні табу секвенція доходить до «шва» (кадр 1 чи 48,
// де сфера без іконки), безшовно підміняє папку й докручує до іконки нового табу.
export function Sphere3D({ idx, className = 'briefs2-ball' }: { idx: number; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const imagesRef = useRef<(HTMLImageElement | null)[][]>(
    SPHERE_FOLDERS.map(() => Array<HTMLImageElement | null>(SPHERE_FRAMES).fill(null)),
  )
  const loaded = useRef<Set<number>>(new Set())
  const curSeq = useRef(idx)
  const curFrame = useRef(SPHERE_REST)
  const prevIdx = useRef(idx)
  const rafRef = useRef(0)

  // Один кадр: перевикористовуємо вже створений Image (навіть якщо він ще вантажиться),
  // щоб не дублювати запити між loadSeq і пріоритетним кадром з іконкою.
  // Кадр, що не завантажився (обрив мережі, ERR_INSUFFICIENT_RESOURCES на мобілці),
  // викидаємо з кешу — інакше битий Image жив вічно, draw() його мовчки пропускав,
  // і сфера назавжди лишалась на кадрі-«шві» без іконки (баг з «Банерами»).
  const ensureFrame = useCallback(
    (seq: number, frame: number) =>
      new Promise<boolean>((resolve) => {
        let img = imagesRef.current[seq][frame - 1]
        if (!img) {
          img = new Image()
          img.src = sphereFrameSrc(seq, frame)
          imagesRef.current[seq][frame - 1] = img
        }
        const el = img
        const fail = () => {
          if (imagesRef.current[seq][frame - 1] === el) imagesRef.current[seq][frame - 1] = null
          resolve(false)
        }
        if (el.complete) return el.naturalWidth ? resolve(true) : fail()
        el.addEventListener('load', () => resolve(true), { once: true })
        el.addEventListener('error', fail, { once: true })
      }),
    [],
  )

  const loadSeq = useCallback(
    async (seq: number) => {
      if (loaded.current.has(seq)) return
      const ok = await Promise.all(Array.from({ length: SPHERE_FRAMES }, (_, i) => ensureFrame(seq, i + 1)))
      // «завантаженою» вважаємо секвенцію лише якщо прийшли ВСІ кадри
      if (ok.every(Boolean)) loaded.current.add(seq)
    },
    [ensureFrame],
  )

  const draw = useCallback((seq: number, frame: number) => {
    const canvas = canvasRef.current
    const img = imagesRef.current[seq]?.[frame - 1]
    if (!canvas || !img || !img.complete || !img.naturalWidth) return false
    const ctx = canvas.getContext('2d')
    if (!ctx) return false
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
    curSeq.current = seq
    curFrame.current = frame
    return true
  }, [])

  // Гарантовано показати кадр з іконкою: якщо його ще немає (або він упав) —
  // довантажити (з кількома спробами) і намалювати, поки таб не змінився.
  const drawRest = useCallback(
    async (seq: number, isStale: () => boolean) => {
      for (let attempt = 0; attempt < 3; attempt++) {
        if (isStale()) return
        if (draw(seq, SPHERE_REST)) return
        await ensureFrame(seq, SPHERE_REST)
      }
      if (!isStale()) draw(seq, SPHERE_REST)
    },
    [draw, ensureFrame],
  )

  // mount: завантажити активну сферу, показати кадр з іконкою, потім фоном
  // дотягнути решту секвенцій (по черзі, щоб не забивати мережу)
  useEffect(() => {
    let alive = true
    ;(async () => {
      await loadSeq(idx)
      if (!alive) return
      // поки вантажилась перша секвенція, таб могли вже перемкнути — тоді
      // сферу веде ефект зміни табу, і тут не перемальовуємо її старою іконкою
      if (prevIdx.current === idx && !rafRef.current) await drawRest(idx, () => !alive || prevIdx.current !== idx)
      for (let s = 0; s < SPHERE_FOLDERS.length; s++) {
        if (s === idx) continue
        if (!alive) return
        await loadSeq(s)
      }
    })()
    return () => {
      alive = false
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // зміна табу → прокрутка сфери до іконки нового табу
  useEffect(() => {
    const from = prevIdx.current
    const to = idx
    prevIdx.current = idx
    if (from === to) return

    let cancelled = false
    const isStale = () => cancelled
    // попередній перекат зупиняємо одразу, а не коли довантажиться нова секвенція —
    // інакше він домальовував іконку ПОПЕРЕДНЬОГО табу під новим підписом
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    rafRef.current = 0
    ;(async () => {
      if (!loaded.current.has(to)) {
        // Повільна мережа / швидкі кліки: секвенція ще не вся. Не чекаємо 48 кадрів —
        // беремо пріоритетно кадр з іконкою і показуємо його без перекату; решта
        // кадрів довантажується, наступні перемикання вже будуть з анімацією.
        await drawRest(to, isStale)
        void loadSeq(to)
        return
      }
      if (cancelled) return

      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (reduce) {
        await drawRest(to, isStale)
        return
      }

      const forward = to > from
      const seqOut = curSeq.current
      const outFrom = curFrame.current
      const outTo = forward ? SPHERE_FRAMES : 1 // докрутити до «шва»
      // кадр-«шов» (48 поточної папки ≈ 1 наступної — той самий ракурс), тож
      // вхідну фазу починаємо з наступного кадру, інакше ракурс дублюється → ривок
      const inFrom = forward ? 2 : SPHERE_FRAMES - 1
      const inTo = SPHERE_REST

      // Єдина крива швидкості на всю прокрутку (вихід+вхід): easeInOutCubic —
      // старт із паузи, повна швидкість на шві, м'яке «осідання» на іконці.
      // Час ділимо пропорційно дистанції кадрів, тож швидкість на шві неперервна
      // (без провалу, який давав окремий ізинг на кожну фазу).
      const dOut = Math.abs(outTo - outFrom)
      const dIn = Math.abs(inTo - inFrom)
      const total = dOut + dIn || 1
      const split = dOut / total
      const DURATION = 920 // мс на весь перекат
      const easeInOutCubic = (p: number) =>
        p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
      const start = performance.now()

      const loop = (now: number) => {
        const t = Math.min(1, (now - start) / DURATION)
        const q = easeInOutCubic(t)
        if (q <= split && split > 0) {
          const lp = q / split
          draw(seqOut, Math.round(outFrom + (outTo - outFrom) * lp))
        } else {
          const lp = split < 1 ? (q - split) / (1 - split) : 1
          draw(to, Math.round(inFrom + (inTo - inFrom) * lp))
        }
        if (t < 1) {
          rafRef.current = requestAnimationFrame(loop)
        } else {
          rafRef.current = 0
          // якщо кадр з іконкою не намалювався (не довантажився) — не лишаємо
          // сферу на «шві», а дотягуємо кадр і малюємо його
          if (!draw(to, SPHERE_REST)) void drawRest(to, isStale)
        }
      }
      rafRef.current = requestAnimationFrame(loop)
    })()

    return () => {
      cancelled = true
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
      rafRef.current = 0
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idx])

  return <canvas ref={canvasRef} width={500} height={500} className={className} aria-hidden="true" />
}

export default function Briefs({
  content: c,
  locale = 'uk',
  variant,
}: {
  content: BriefsContent
  locale?: Locale
  /** yellow — жовта смуга на /services (там одразу під нею фіолетові контакти) */
  variant?: 'yellow'
}) {
  const TABS = c.tabs
  const hrefAt = (i: number) => {
    const href = TABS[i]?.href ?? HREFS[i]
    return href ? localeHref(href, locale) : '#'
  }
  const [idx, setIdx] = useState(0)
  const yellow = variant === 'yellow'
  // На /services блок у самому низу сторінки: ~290 кадрів сфери вантажимо лише
  // коли до нього доскролили. На головній — одразу, як і було.
  const rootRef = useRef<HTMLElement>(null)
  const [near, setNear] = useState(!yellow)
  useEffect(() => {
    const el = rootRef.current
    if (near || !el) return
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '600px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [near])
  const cardRef = useRef<HTMLDivElement>(null)
  const fromH = useRef<number | null>(null)
  const tabsRef = useRef<HTMLDivElement>(null)
  const svgRef = useRef<SVGSVGElement>(null)
  const pathRef = useRef<SVGPathElement>(null)
  const t = TABS[idx]

  // Морфінг-індикатор активного табу (десктоп): біла фігура, що «перетікає»
  // між вкладками — ведучий край рушає швидше за задній (без GSAP, через rAF).
  const stateRef = useRef({ L: 0, R: 0 })
  const animsRef = useRef<{ L: Anim | null; R: Anim | null }>({ L: null, R: null })
  const rafRef = useRef(0)
  const firstRef = useRef(true)

  const drawPath = useCallback(() => {
    const tabs = tabsRef.current,
      path = pathRef.current
    if (!tabs || !path) return
    const H = tabs.clientHeight
    const R = Math.max(8, H * 0.42)
    const E = Math.max(10, H * 0.34)
    const ox = stateRef.current.L
    const w = Math.max(1, stateRef.current.R - stateRef.current.L)
    const r = Math.min(R, w / 2, H / 2),
      e = E,
      x2 = ox + w
    const f = (n: number) => Math.round(n * 100) / 100
    path.setAttribute(
      'd',
      [
        'M', f(ox - e), f(H),
        'A', f(e), f(e), 0, 0, 0, f(ox), f(H - e),
        'L', f(ox), f(r),
        'A', f(r), f(r), 0, 0, 1, f(ox + r), 0,
        'L', f(x2 - r), 0,
        'A', f(r), f(r), 0, 0, 1, f(x2), f(r),
        'L', f(x2), f(H - e),
        'A', f(e), f(e), 0, 0, 0, f(x2 + e), f(H),
        'Z',
      ].join(' '),
    )
  }, [])

  const tick = useCallback(() => {
    const now = performance.now()
    const a = animsRef.current
    let running = false
    ;(['L', 'R'] as const).forEach((k) => {
      const an = a[k]
      if (!an) return
      const tt = Math.min(1, (now - an.start) / an.dur)
      const eased = 1 - Math.pow(1 - tt, 3) // power3.out
      stateRef.current[k] = an.from + (an.to - an.from) * eased
      if (tt < 1) running = true
      else a[k] = null
    })
    drawPath()
    rafRef.current = running ? requestAnimationFrame(tick) : 0
  }, [drawPath])

  const placeIndicator = useCallback(
    (animate: boolean) => {
      const tabs = tabsRef.current,
        svg = svgRef.current
      if (!tabs || !svg) return
      if (!window.matchMedia('(min-width: 768px)').matches) return
      const btn = tabs.querySelectorAll<HTMLElement>('.briefs-tab')[idx]
      if (!btn) return
      svg.setAttribute('viewBox', `0 0 ${tabs.clientWidth} ${tabs.clientHeight}`)
      const nL = btn.offsetLeft,
        nR = btn.offsetLeft + btn.offsetWidth
      const s = stateRef.current
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      if (!animate || reduce) {
        s.L = nL
        s.R = nR
        drawPath()
        return
      }
      const movingRight = nL > s.L
      const now = performance.now()
      animsRef.current.L = { from: s.L, to: nL, start: now, dur: movingRight ? 720 : 460 }
      animsRef.current.R = { from: s.R, to: nR, start: now, dur: movingRight ? 460 : 720 }
      if (!rafRef.current) rafRef.current = requestAnimationFrame(tick)
    },
    [idx, drawPath, tick],
  )

  useLayoutEffect(() => {
    const animate = !firstRef.current
    firstRef.current = false
    placeIndicator(animate)
  }, [placeIndicator])

  // mount-only: ресайз + перерахунок після завантаження шрифтів (через ref на
  // актуальний placeIndicator, щоб НЕ снапати анімацію при кожній зміні табу)
  const placeRef = useRef(placeIndicator)
  placeRef.current = placeIndicator
  useEffect(() => {
    const onR = () => placeRef.current(false)
    window.addEventListener('resize', onR)
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => placeRef.current(false))
    return () => {
      window.removeEventListener('resize', onR)
      if (rafRef.current) cancelAnimationFrame(rafRef.current)
    }
  }, [])

  // Зміна мови: із сервера приходить новий масив табів (інші лейбли → інша
  // ширина активного табу). idx не змінюється, тож головний ефект не спрацює —
  // переставляємо індикатор під нову ширину БЕЗ анімації (снап). Ключ = лейбли,
  // тож при кліку табів (той самий масив) ефект не зайвий.
  const tabsKey = TABS.map((t) => t.label).join('|')
  const firstTabsRef = useRef(true)
  useLayoutEffect(() => {
    if (firstTabsRef.current) {
      firstTabsRef.current = false
      return
    }
    placeRef.current(false)
  }, [tabsKey])

  const go = (i: number) => {
    const next = ((i % TABS.length) + TABS.length) % TABS.length
    if (next === idx) return
    // yellow: тексти всіх табів лежать в одній клітинці, висота картки стала
    fromH.current = yellow ? null : (cardRef.current?.offsetHeight ?? null)
    setIdx(next)
  }

  // yellow: стрілки на табах і свайп по картці
  const onTabKey = (e: React.KeyboardEvent) => {
    const to =
      e.key === 'ArrowRight' ? idx + 1
      : e.key === 'ArrowLeft' ? idx - 1
      : e.key === 'Home' ? 0
      : e.key === 'End' ? TABS.length - 1
      : null
    if (to === null) return
    e.preventDefault()
    go(to)
    const n = TABS.length
    tabsRef.current?.querySelectorAll<HTMLElement>('.briefs-tab')[(to + n) % n]?.focus()
  }
  const touch = useRef<{ x: number; y: number } | null>(null)
  const swipe = {
    onTouchStart: (e: React.TouchEvent) => {
      touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
    },
    onTouchEnd: (e: React.TouchEvent) => {
      const s = touch.current
      touch.current = null
      if (!s) return
      const dx = e.changedTouches[0].clientX - s.x
      const dy = e.changedTouches[0].clientY - s.y
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.5) go(idx + (dx < 0 ? 1 : -1))
    },
  }

  // плавна анімація висоти білої плашки при зміні табу (FLIP по height)
  useLayoutEffect(() => {
    const card = cardRef.current
    if (!card || fromH.current == null) return
    const from = fromH.current
    fromH.current = null
    card.style.height = 'auto'
    const to = card.offsetHeight
    if (Math.abs(to - from) < 1) {
      card.style.height = ''
      return
    }
    card.style.height = from + 'px'
    void card.offsetHeight
    card.style.transition = 'height .4s cubic-bezier(.4,0,.2,1)'
    card.style.height = to + 'px'
    const onEnd = (e: TransitionEvent) => {
      if (e.target !== card || e.propertyName !== 'height') return
      card.style.transition = ''
      card.style.height = ''
      card.removeEventListener('transitionend', onEnd)
    }
    card.addEventListener('transitionend', onEnd)
  }, [idx])

  return (
    <section
      className={`briefs briefs--v2${yellow ? ' briefs--yellow' : ''}`}
      id="briefs"
      aria-label="Briefs"
      ref={rootRef}
    >
      <div className="briefs2">
        <div className="briefs2-decor" aria-hidden="true">
          <img
            className="briefs2-ribbon briefs2-ribbon--left"
            src={yellow ? '/img/hero/ribbon-yellow.webp' : '/img/hero/ribbon.webp'}
            alt=""
          />
          <img
            className="briefs2-ribbon briefs2-ribbon--right"
            src={yellow ? '/img/hero/ribbon-right-yellow.webp' : '/img/hero/ribbon-right.webp'}
            alt=""
          />
        </div>

        <div className="briefs2-head" data-reveal="up">
          <h2 className="briefs2-title">
            {c.titleLine1}
            <br />
            {c.titleLine2}
          </h2>
          <span className="briefs2-vline" aria-hidden="true" />
          <p className="briefs2-lead">{c.lead}</p>
          <div className="briefs2-kicker" aria-hidden="true">
            <span>{c.kicker}</span>
            <span className="briefs2-kline" />
          </div>
        </div>

        <div className="briefs2-component">
          <div className="briefs-tabs has-tab-ind" role="tablist" aria-label="Briefs categories" ref={tabsRef} onKeyDown={yellow ? onTabKey : undefined}>
            <svg className="briefs-ind-svg" aria-hidden="true" preserveAspectRatio="none" ref={svgRef}>
              <path ref={pathRef} />
            </svg>
            {TABS.map((tab, i) => (
              <button
                key={tab.label}
                className={`briefs-tab${i === idx ? ' is-active' : ''}`}
                type="button"
                role="tab"
                aria-selected={i === idx}
                tabIndex={yellow && i !== idx ? -1 : undefined}
                onClick={() => go(i)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Мобільний навігатор брифів: стрілки + назва поточної категорії */}
          {/* На мобілці пілюлі-таби display:none, тож цей навігатор — ЄДИНА навігація
              по брифах: без aria-hidden (інакше скрінрідер/AI-агент її не бачать, а
              кнопки лишались фокусованими всередині aria-hidden — помилка Lighthouse).
              На десктопі блок display:none — і так прихований від усіх. */}
          <div className="briefs2-tabnav">
            <button className="briefs2-tabarrow briefs2-tabarrow--prev" type="button" aria-label={locale === 'en' ? 'Previous brief' : 'Попередній бриф'} onClick={() => go(idx - 1)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M15 5l-7 7 7 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            {/* aria-live: після натискання стрілки скрінрідер озвучить нову категорію */}
            <span className="briefs2-tabnav-label" aria-live="polite">{t.label}</span>
            <button className="briefs2-tabarrow briefs2-tabarrow--next" type="button" aria-label={locale === 'en' ? 'Next brief' : 'Наступний бриф'} onClick={() => go(idx + 1)}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                <path d="M9 5l7 7-7 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          </div>

          <div className="briefs2-card" role="tabpanel" ref={cardRef} {...(yellow ? swipe : null)}>
            {yellow ? (
              <div className="briefs2-stack">
                {TABS.map((tab, i) => (
                  <div className={`briefs2-left${i === idx ? ' is-on' : ''}`} key={tab.label} inert={i !== idx}>
                    <h3 className="briefs2-h3">{tab.title}</h3>
                    <p className="briefs2-desc">{tab.desc}</p>
                    <div className="briefs2-acts">
                      <a className="briefs2-btn" href={hrefAt(i)}>
                        {c.ctaLabel}
                      </a>
                      {c.altLabel ? (
                        <a className="briefs2-alt" href="#contact">
                          {c.altLabel}
                        </a>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="briefs2-left">
                <span className="briefs2-tag">{t.tag}</span>
                <h3 className="briefs2-h3">{t.title}</h3>
                <p className="briefs2-desc">{t.desc}</p>
                <a className="briefs2-btn" href={hrefAt(idx)} data-magnetic="0.2">
                  {c.ctaLabel}
                </a>
              </div>
            )}
            {/* yellow: клік по сфері — наступний бриф (для миші; з клавіатури є таби) */}
            <div className="briefs2-visual" aria-hidden="true" onClick={yellow ? () => go(idx + 1) : undefined}>
              <span className="briefs2-yellow" />
              {near ? <Sphere3D idx={t.sphere ?? idx} /> : null}
            </div>
          </div>

          {yellow ? null : (
            <div className="briefs2-dots" aria-hidden="true">
              {TABS.map((_, i) => (
                <span key={i} className={i === idx ? 'is-active' : ''} onClick={() => go(i)} />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
