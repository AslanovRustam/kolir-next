'use client'

import { useRef, useState } from 'react'
import { makeT, type Locale } from '../lib/t'
import { track } from '../lib/gtag'
import { collectBrief } from '../lib/briefCollect'
import { clearPickedFiles, showPickedFile } from '../lib/briefFilePreview'
import HoneypotFields, { isHoneypotFilled } from './HoneypotFields'

// Демо-обробка бриф-форми (без бекенду): валідація + UI-стани, як у статичному forms.js / kolir-briefs.js.
// Рендерить серверну розмітку брифу (children) усередині клієнтської <form>.
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)

type Props = {
  className?: string
  locale: Locale
  children: React.ReactNode
} & React.FormHTMLAttributes<HTMLFormElement>

export default function BriefForm({ className, locale, children, ...rest }: Props) {
  const t = makeT(locale)
  const MSG = {
    sending: t('Надсилаємо…'),
    ok: t('Дякуємо! Бриф надіслано. Ми зв’яжемось найближчим часом.'),
    err: t('Заповніть, будь ласка, обов’язкові поля.'),
    bad: t('Перевірте правильність email.'),
    fail: t('Не вдалося надіслати. Спробуйте ще раз або напишіть на hello@kolir.agency.'),
    tooBig: t('Файли завеликі (максимум 4 МБ). Надішліть їх на hello@kolir.agency.'),
    tooOften: t('Забагато спроб поспіль. Зачекайте хвилину й надішліть ще раз.'),
  }
  // Підпис під полем вибору файла (інпут прихований — інакше не видно, що файл додано)
  const FILE_LABELS = { attached: t('Файл прикріплено'), kb: t('КБ'), mb: t('МБ') }
  // Ліміт тіла запиту на Vercel ≈ 4.5 МБ — тримаємо запас.
  const MAX_FILES_BYTES = 4 * 1024 * 1024
  const [status, setStatus] = useState<{ text: string; cls: string }>({ text: '', cls: '' })
  // form.reset() у success-гілці синхронно тригерить onReset — гард, щоб він НЕ
  // стирав повідомлення про успіх (тільки ручний reset-кнопка чистить статус).
  const skipReset = useRef(false)

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget

    // Пастку заповнює лише бот — обриваємо тут, не займаючи ні мережу, ні базу.
    // Показуємо звичайний «успіх», щоб бот не шукав обхід.
    if (isHoneypotFilled(form)) {
      skipReset.current = true
      form.reset()
      setStatus({ text: MSG.ok, cls: 'is-ok' })
      return
    }

    // collectBrief читає не лише значення, а й підписи питань із розмітки —
    // з них бекенд збирає PDF, який летить у листі замість таблиці name/value.
    const { doc, data, files, invalid } = collectBrief(form)

    form.querySelectorAll('.is-invalid').forEach((el) => el.classList.remove('is-invalid'))
    invalid.forEach((el) => el.classList.add('is-invalid'))

    if (invalid.length) {
      setStatus({ text: MSG.err, cls: 'is-error' })
      return
    }
    if (data.email && !isEmail(data.email)) {
      setStatus({ text: MSG.bad, cls: 'is-error' })
      return
    }
    if (files.reduce((sum, f) => sum + f.size, 0) > MAX_FILES_BYTES) {
      setStatus({ text: MSG.tooBig, cls: 'is-error' })
      return
    }

    setStatus({ text: MSG.sending, cls: '' })
    try {
      // multipart — щоб файли реально доїхали й прикріпились до листа
      const fd = new FormData()
      fd.append('kind', 'brief')
      fd.append('briefType', data.brief_type ?? '')
      fd.append('data', JSON.stringify(data))
      fd.append('doc', JSON.stringify(doc))
      files.forEach((file) => fd.append('files', file, file.name))

      const res = await fetch('/forms/submit', { method: 'POST', body: fd })
      // 429 — спрацював ліміт частоти (антиспам), це не помилка надсилання
      if (res.status === 429) {
        setStatus({ text: MSG.tooOften, cls: 'is-error' })
        return
      }
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      track('brief_submit', { brief_type: data.brief_type })
      skipReset.current = true
      form.reset()
      setStatus({ text: MSG.ok, cls: 'is-ok' })
    } catch (err) {
      console.error('[brief] submit failed:', err)
      setStatus({ text: MSG.fail, cls: 'is-error' })
    }
  }

  // Розмітка брифів серверна, тож підпис із назвою файла домальовуємо в DOM
  const onChange = (e: React.ChangeEvent<HTMLFormElement>) => {
    const el = e.target
    if (el instanceof HTMLInputElement && el.type === 'file') showPickedFile(el, FILE_LABELS)
  }

  const onReset = (e: React.FormEvent<HTMLFormElement>) => {
    // reset чистить input.files без події change — прибираємо підписи самі
    clearPickedFiles(e.currentTarget)
    if (skipReset.current) {
      skipReset.current = false
      return
    }
    setStatus({ text: '', cls: '' })
  }

  return (
    <form
      className={className}
      onSubmit={onSubmit}
      onReset={onReset}
      onChange={onChange}
      noValidate
      {...rest}
    >
      {children}
      <HoneypotFields />
      <p className={`kform-status ${status.cls}`.trim()} role="status" aria-live="polite">
        {status.text}
      </p>
    </form>
  )
}
