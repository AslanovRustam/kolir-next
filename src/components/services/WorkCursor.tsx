'use client'

import { useEffect, useRef, type ReactNode } from 'react'

/** Жовтий кружок із підписом, що плавно йде за мишею над обкладинками
    (елементи з data-view). Для дотику й клавіатури його немає. */
export default function WorkCursor({ label, children }: { label: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const dot = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const host = box.current
    const el = dot.current
    if (!host || !el) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let x = 0
    let y = 0
    let tx = 0
    let ty = 0
    let raf = 0
    let shown = false

    const step = () => {
      x += (tx - x) * (still ? 1 : 0.2)
      y += (ty - y) * (still ? 1 : 0.2)
      el.style.translate = `${x}px ${y}px`
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(step) : 0
    }
    const show = (on: boolean) => {
      shown = on
      el.classList.toggle('is-on', on)
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      const over = (e.target as Element).closest('[data-view]') !== null
      const r = host.getBoundingClientRect()
      tx = e.clientX - r.left
      ty = e.clientY - r.top
      if (over && !shown) {
        // зʼявляється просто під курсором, а не прилітає здалеку
        x = tx
        y = ty
      }
      if (over !== shown) show(over)
      if (!raf) raf = requestAnimationFrame(step)
    }
    const leave = () => show(false)
    host.addEventListener('pointermove', move)
    host.addEventListener('pointerleave', leave)
    return () => {
      host.removeEventListener('pointermove', move)
      host.removeEventListener('pointerleave', leave)
      cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className="sp-works" ref={box}>
      {children}
      <span className="sp-works-cursor" ref={dot} aria-hidden="true">
        <b>{label}</b>
      </span>
    </div>
  )
}
