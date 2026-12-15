import { cache } from 'react'
import { notFound } from 'next/navigation'

export type Locale = 'uk' | 'en'
export const LOCALES: Locale[] = ['uk', 'en']

export const isLocale = (v: unknown): v is Locale => v === 'uk' || v === 'en'

// Локаль — із сегмента app/(frontend)/[lang] (proxy переписує /x → /uk/x, /en/x
// лишає як є). Раніше її читали з заголовка запиту через headers(), і це робило
// КОЖНУ сторінку динамічною (no-store, рендер на кожен запит). Тепер сторінки
// статичні/ISR, а локаль передається так:
//   - layout і page беруть її з params через localeFromParams() — і кладуть у
//     сховище запиту (React cache — один обʼєкт на рендер);
//   - вкладені серверні компоненти (HeaderServer, Footer, секції) читають її
//     звідти через getLocale(), без prop-drilling.
// Layout і page обидва ставлять локаль, бо при soft-навігації Next рендерить
// сторінку без спільного layout.
const store = cache(() => ({ locale: null as Locale | null }))

export function setRequestLocale(locale: Locale) {
  store().locale = locale
}

/** Локаль поточного рендеру. Викликати лише під layout/page, що вже поставили її. */
export async function getLocale(): Promise<Locale> {
  const l = store().locale
  if (!l) {
    throw new Error(
      'getLocale(): локаль не встановлена — у layout/page виклич localeFromParams(params)',
    )
  }
  return l
}

/** Для layout/page/generateMetadata: локаль із params + запис у сховище запиту. */
export async function localeFromParams(params: Promise<{ lang: string }>): Promise<Locale> {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  setRequestLocale(lang)
  return lang
}
