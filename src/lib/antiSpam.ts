// Антиспам для /forms/submit.
//
// Приводом стали дві хвилі в жовтні 2026: один бот надсилав бриф логобука
// кожні 12–16 секунд (45 і 24 заявки за кілька хвилин), заповнюючи всі поля
// випадковими латинськими рядками з однієї gmail-адреси, розставляючи крапки
// в локальній частині, щоб адреси виглядали різними.
//
// Рівні захисту (кожен дешевий окремо, разом перекривають одне одного):
//   • honeypot  — приховане поле _hp, яке заповнює лише бот;
//   • час       — _t із часом появи форми: надто швидка відправка = бот;
//   • Origin    — відсікає POST повз сайт;
//   • частота   — не більше однієї заявки з IP за хвилину і кількох на добу
//                 з однієї (нормалізованої) пошти.

/** Мінімальний час на заповнення форми, мс */
const MIN_FILL_MS = 3500
/** Не більше однієї заявки з одного IP за цей проміжок */
export const IP_WINDOW_MS = 60_000
/** Добовий ліміт на одну пошту */
export const EMAIL_DAILY_LIMIT = 5

export type SpamVerdict =
  | { spam: false }
  | { spam: true; reason: string; /** 429 замість тихого «ок» */ rateLimited?: boolean }

/** IP клієнта з заголовків проксі (Vercel/nginx). */
export function clientIp(headers: Headers): string {
  const fwd = headers.get('x-forwarded-for')
  if (fwd) return fwd.split(',')[0]!.trim()
  return headers.get('x-real-ip')?.trim() || ''
}

/**
 * Нормалізована пошта для порівняння: gmail ігнорує крапки й усе після «+»,
 * тож e.k.axaz.i5.41@gmail.com і ekaxazi541@gmail.com — один ящик.
 */
export function normalizeEmail(email: string): string {
  const value = String(email || '')
    .trim()
    .toLowerCase()
  const at = value.lastIndexOf('@')
  if (at < 1) return value

  let local = value.slice(0, at)
  const domain = value.slice(at + 1)
  const plus = local.indexOf('+')
  if (plus > 0) local = local.slice(0, plus)
  if (domain === 'gmail.com' || domain === 'googlemail.com') local = local.replace(/\./g, '')
  return `${local}@${domain}`
}

/** Перевірки, що не потребують звернення до бази. */
export function checkRequest(
  headers: Headers,
  data: Record<string, string>,
  host: string | null,
): SpamVerdict {
  // 1. Honeypot
  if (String(data._hp ?? '').trim()) return { spam: true, reason: 'honeypot' }

  // 2. Час заповнення
  const started = Number(data._t)
  if (!Number.isFinite(started) || started <= 0) return { spam: true, reason: 'no-timestamp' }
  const elapsed = Date.now() - started
  if (elapsed < MIN_FILL_MS) return { spam: true, reason: `too-fast:${Math.max(0, elapsed)}ms` }

  // 3. Звідки прийшов запит. Браузер надсилає Origin на кожен POST; якщо його
  //    немає — дивимось Referer, і лише коли немає обох, вважаємо підозрілим.
  const origin = headers.get('origin')
  const referer = headers.get('referer')
  const source = origin || referer
  if (!source) return { spam: true, reason: 'no-origin' }
  if (host) {
    try {
      if (new URL(source).host !== host) return { spam: true, reason: 'foreign-origin' }
    } catch {
      return { spam: true, reason: 'bad-origin' }
    }
  }

  return { spam: false }
}
