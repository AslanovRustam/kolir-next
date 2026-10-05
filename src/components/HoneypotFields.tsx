'use client'

import { useEffect, useRef } from 'react'

// Дві пастки проти ботів, спільні для всіх форм сайту:
//
// 1. _hp — honeypot. Людина поля не бачить (винесене за екран, приховане від
//    скрінрідерів і з фокусу), а бот, який заповнює все підряд, впишеться.
//    Ховаємо НЕ через display:none — найпростіші боти таке вміють розпізнати.
// 2. _t — час, коли форма з'явилась у браузері. Бот надсилає майже миттєво,
//    людині на бриф потрібні хвилини; сервер відсікає надто швидкі заявки.
//
// Час проставляємо в DOM уже після монтування (на SSR його знати нізвідки, та
// й гідратація розійшлася б). Полю НЕ передаємо ні value, ні defaultValue:
// інакше React на кожному ре-рендері повертав би порожній проп назад в атрибут
// і мітка часу зникала б після першого ж надсилання.

/** Чи заповнив хтось пастку — перевірка на клієнті, ще до запиту. */
export const isHoneypotFilled = (form: HTMLFormElement): boolean =>
  Boolean(form.querySelector<HTMLInputElement>('input[name="_hp"]')?.value.trim())

export default function HoneypotFields() {
  const timeRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const el = timeRef.current
    if (!el) return
    const stamp = String(Date.now())
    // defaultValue — щоб значення пережило form.reset() після надсилання
    el.defaultValue = stamp
    el.value = stamp
  }, [])

  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        left: '-9999px',
        top: 'auto',
        width: '1px',
        height: '1px',
        overflow: 'hidden',
      }}
    >
      <label htmlFor="_hp_field">Не заповнюйте це поле</label>
      <input
        id="_hp_field"
        type="text"
        name="_hp"
        tabIndex={-1}
        autoComplete="off"
        defaultValue=""
      />
      <input ref={timeRef} type="hidden" name="_t" />
    </div>
  )
}
