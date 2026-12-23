import type { GlobalConfig } from 'payload'

/** «ʼ» (U+02BC) → «’» (U+2019). У Stolzl немає гліфа U+02BC, тож браузер підставляв
    для нього системний шрифт («Імʼя», «звʼяжемося»). Виглядають вони однаково. */
export function fixApostrophes<T>(v: T): T {
  if (typeof v === 'string') return v.replace(/\u02BC/g, '\u2019') as T
  if (Array.isArray(v)) return v.map(fixApostrophes) as T
  // лише звичайні об'єкти: Date та інші екземпляри лишаємо як є
  if (v && typeof v === 'object' && Object.getPrototypeOf(v) === Object.prototype) {
    return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fixApostrophes(x)])) as T
  }
  return v
}

/** Тексти з адмінки: заміна при читанні — і наявних записів, і майбутніх. */
export const withFixedApostrophes = (g: GlobalConfig): GlobalConfig => ({
  ...g,
  hooks: { ...g.hooks, afterRead: [...(g.hooks?.afterRead ?? []), ({ doc }) => fixApostrophes(doc)] },
})
