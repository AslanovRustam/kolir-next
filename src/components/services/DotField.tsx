'use client'

import { useEffect, useRef } from 'react'
import { SERVICE_FRAMES, HERO_FRAMES, TALL_FRAMES, TASK_FRAMES, type Frame } from './motifs'

export type Threads = {
  /** Точка без візерунка. */
  base: string
  one: string
  two: string
  /** Відблиск на точках візерунка під курсором. */
  light: string
}

const SETS: Record<string, Frame[]> = { ...SERVICE_FRAMES, ...TASK_FRAMES, hero: HERO_FRAMES, tall: TALL_FRAMES }

const HOLD = 2200 // скільки стоїть готова фігура
const STEP = 150 // пауза на проміжному кадрі
const TURN = 900 // за скільки мс точка змінює колір
const TINT = 900 // зміна ниток (картка перевертає кольори)
const RADIUS = 0.31 // радіус точки в частках кроку: між точками завжди є повітря

const { hypot, max, min, floor } = Math
type Rgba = [number, number, number, number]
const rgba = (s: string): Rgba => {
  if (s[0] === '#') return [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16)).concat(1) as Rgba
  return s.match(/[\d.]+/g)!.map(Number) as Rgba
}
/** Стабільний псевдовипадок 0…1. */
const hash = (a: number, b: number) => {
  const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453
  return v - floor(v)
}

/** Поле точок: усі однакові й стоять на місці, візерунок робить лише колір.
    Край поля рваний, тож прямокутника полотна не видно. Мотиви йдуть по колу:
    проміжні кадри швидко, готова фігура трохи стоїть (з breathe по ньому від центра повільно йде мʼяке світло); точки під
    курсором загоряються. Нові threads поле приймає плавно. Декоративне (aria-hidden); малює, лише коли видиме. */
export default function DotField({
  set,
  cols,
  rows,
  threads,
  active = true,
  frame,
  breathe = false,
  className,
}: {
  set: string
  cols: number
  rows: number
  threads: Threads
  /** false — стоїть на місці (закрита картка). */
  active?: boolean
  /** Керований кадр; без нього мотиви змінюються самі. */
  frame?: number
  /** Постійне повільне світіння мотиву. */
  breathe?: boolean
  className?: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const api = useRef<{ on: (v: boolean) => void; go: (f: number) => void; tint: () => void } | null>(null)
  const live = useRef(active)
  const want = useRef(frame)
  const { base, one, two, light } = threads
  const hues = useRef([base, one, two, light])
  const glowing = useRef(breathe)

  useEffect(() => {
    const cv = ref.current
    const ctx = cv?.getContext('2d')
    const host = cv?.parentElement
    if (!cv || !ctx || !host) return
    const frames = SETS[set]
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const lag = frames.some((f) => f.step) ? 45 : 90 // хвиля від центра, мс на крок поля
    const start = still ? Math.max(0, frames.findIndex((f) => !f.step)) : 0 // без руху — одразу готова фігура
    const cx = (cols - 1) / 2
    const cy = (rows - 1) / 2
    // нитки: порожня точка, основний, другий, світло; old → next за TINT
    let old = hues.current.map(rgba)
    let next = old
    let colors = old
    let tintAt = -1e6
    let amp = 0 // сила світіння: наростає і згасає плавно
    let last = 0

    // точки: мотив цілком + поле навколо нього з рваним краєм
    const dots: { x: number; y: number; d: number; pale: number; heat: number; from: number; to: number; at: number }[] = []
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c - cx
        const y = r - cy
        const round = hypot(x / (cx + 0.5), y / (cy + 0.5))
        const torn = 0.26 * hash(r * 1.7, floor((c + (r % 3)) / 2)) + 0.16 * hash(c, r)
        if (round + torn > 1.12 && !frames.some((f) => f.m(x, y))) continue
        // до краю поле ще й блідне
        const k = min(1, max(0, (round - 0.45) / 0.6))
        dots.push({ x, y, d: hypot(x, y), pale: 1 - k * k * (3 - 2 * k) * 0.75, heat: 0, from: 0, to: 0, at: 0 })
      }
    }
    const far = max(...dots.map((p) => p.d))

    let idx = -1
    let end = 0
    let raf = 0
    let timer = 0
    let visible = false
    let on = live.current
    let pitch = 0
    let ox = 0
    let oy = 0
    let mouse: { x: number; y: number } | null = null

    const go = (f: number) => {
      idx = f
      const now = performance.now()
      for (const p of dots) {
        p.from = p.to
        p.to = frames[f].m(p.x, p.y)
        p.at = still ? -1e6 : now + p.d * lag
      }
      end = now + far * lag + TURN
      window.clearTimeout(timer)
      kick()
    }

    const draw = (now: number) => {
      raf = 0
      ctx.clearRect(0, 0, cv.clientWidth, cv.clientHeight)
      let warm = false
      const c = min(1, (now - tintAt) / TINT)
      const e = c * c * (3 - 2 * c)
      colors = c < 1 ? old.map((o, i) => o.map((v, j) => v + (next[i][j] - v) * e) as Rgba) : next
      const glow = colors[3]
      const aim = glowing.current && !still ? 1 : 0
      amp += (aim - amp) * (1 - Math.exp(-min(64, now - last) / 500))
      if (!aim && amp < 0.01) amp = 0
      last = now
      for (const p of dots) {
        const px = ox + p.x * pitch
        const py = oy + p.y * pitch
        let f = 0 // спалах під курсором
        if (mouse) {
          const near = 1 - hypot(mouse.x - px, mouse.y - py) / (pitch * 2.6)
          if (near > 0) p.heat = max(p.heat, near)
        }
        if (p.heat > 0.02) {
          f = p.heat * 0.6
          p.heat *= 0.95
          warm = true
        } else p.heat = 0
        // світло розходиться від центра, повний цикл — близько 5,5 с
        const h = amp && amp * 0.6 * (0.5 + 0.5 * Math.sin(now * 0.00115 - p.d * 0.5))

        const u = min(1, max(0, (now - p.at) / TURN))
        const t = u * u * (3 - 2 * u)
        const a = colors[p.from]
        const b = colors[p.to]
        // точка без візерунка під курсором лише густішає: чужий колір на ній виглядав би брудно
        const lit = t < 0.5 ? p.from : p.to
        const g = lit ? glow : [a[0], a[1], a[2], min(1, colors[0][3] + 0.3)]
        // кольори не змішуємо навпростець (фіолетовий із жовтим дав би сірий): поява і зникнення —
        // через прозорість, а зміна кольору — через коротке пригасання посередині
        const swap = p.from && p.to && p.from !== p.to
        const alpha = swap
          ? (lit === p.to ? b[3] : a[3]) * (0.12 + 0.88 * Math.abs(1 - 2 * t))
          : a[3] + (b[3] - a[3]) * t
        const share = swap ? (t < 0.5 ? 0 : 1) : alpha ? (b[3] * t) / alpha : t
        const mix = (i: number) => {
          let v = i < 3 ? a[i] + (b[i] - a[i]) * share : alpha
          v += (g[i] - v) * f
          // основний колір світлішає, другий стає прозорішим (чужий відтінок його забруднив би),
          // порожні точки ледь густішають
          const s = lit === 1 ? g[i] : i < 3 ? v : lit ? 0.35 : colors[0][3] * 1.5
          return v + (s - v) * h
        }
        ctx.fillStyle = `rgba(${mix(0) | 0},${mix(1) | 0},${mix(2) | 0},${(mix(3) * (p.from ? 1 : p.pale) * (1 - t) + mix(3) * (p.to ? 1 : p.pale) * t).toFixed(3)})`
        ctx.beginPath()
        ctx.arc(px, py, pitch * RADIUS, 0, Math.PI * 2)
        ctx.fill()
      }
      const moving = now < end
      if (!moving && end) {
        end = 0
        plan()
      }
      if (visible && (moving || warm || mouse || c < 1 || amp || aim)) raf = requestAnimationFrame(draw)
    }
    function kick() {
      if (!raf && visible) raf = requestAnimationFrame(draw)
    }
    /** Наступний мотив — лише коли поле видно і картка відкрита. */
    function plan() {
      window.clearTimeout(timer)
      if (still || want.current !== undefined || frames.length < 2 || !visible || !on) return
      timer = window.setTimeout(() => go((idx + 1) % frames.length), frames[idx]?.step ? STEP : HOLD)
    }

    const size = () => {
      const dpr = min(2, window.devicePixelRatio || 1)
      const w = cv.clientWidth
      const h = cv.clientHeight
      if (!w || !h) return
      cv.width = Math.round(w * dpr)
      cv.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      pitch = min(w / cols, h / rows)
      ox = w / 2
      oy = h / 2
      cancelAnimationFrame(raf)
      draw(performance.now()) // зміна розміру очищає полотно
    }
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return
      const r = cv.getBoundingClientRect()
      mouse = { x: e.clientX - r.left, y: e.clientY - r.top }
      kick()
    }
    const onLeave = () => {
      mouse = null
      kick()
    }

    const ro = new ResizeObserver(size)
    ro.observe(cv)
    const io = new IntersectionObserver(
      ([e]) => {
        visible = e.isIntersecting
        if (!visible) window.clearTimeout(timer)
        else if (idx < 0 && on) go(want.current ?? start) // закрита картка чекає: мотив проступить, коли її відкриють
        else {
          kick()
          if (!end) plan()
        }
      },
      { threshold: 0.15 },
    )
    io.observe(cv)
    if (!still) {
      host.addEventListener('pointermove', onMove)
      host.addEventListener('pointerleave', onLeave)
    }
    api.current = {
      tint: () => {
        const to = hues.current.map(rgba)
        if (to.every((h, i) => h.every((v, j) => v === next[i][j]))) return
        old = colors
        next = to
        tintAt = still ? -1e6 : performance.now()
        kick()
      },
      go: (f) => {
        if (idx >= 0 && f !== idx) go(f)
      },
      on: (v) => {
        on = v
        if (!v) window.clearTimeout(timer)
        else if (idx < 0) {
          if (visible) go(want.current ?? start)
        } else {
          kick()
          if (!end) plan()
        }
      },
    }
    return () => {
      api.current = null
      ro.disconnect()
      io.disconnect()
      cancelAnimationFrame(raf)
      window.clearTimeout(timer)
      host.removeEventListener('pointermove', onMove)
      host.removeEventListener('pointerleave', onLeave)
    }
  }, [set, cols, rows])

  useEffect(() => {
    hues.current = [base, one, two, light]
    glowing.current = breathe
    api.current?.tint()
    if (breathe) api.current?.on(live.current)
  }, [base, one, two, light, breathe])

  useEffect(() => {
    live.current = active
    api.current?.on(active)
  }, [active])
  useEffect(() => {
    want.current = frame
    if (frame !== undefined) api.current?.go(frame)
  }, [frame])

  return <canvas ref={ref} className={className} aria-hidden="true" />
}
