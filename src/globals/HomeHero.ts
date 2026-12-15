import type { GlobalConfig } from 'payload'
import { revalidateSiteAfterGlobal } from '../lib/revalidate'

// Перший CMS-зріз: контент героя головної. Усі текстові поля локалізовані
// (uk/en) — Payload зберігає окреме значення на кожну локаль.
export const HomeHero: GlobalConfig = {
  slug: 'home-hero',
  label: 'Головна · Герой',
  access: { read: () => true },
  // Скидає ISR-кеш сторінок після збереження (lib/revalidate.ts)
  hooks: { afterChange: [revalidateSiteAfterGlobal] },
  fields: [
    { name: 'pill', type: 'text', localized: true },
    { name: 'titleLine1', type: 'text', localized: true },
    { name: 'titleLine2', type: 'text', localized: true },
    { name: 'desc', type: 'textarea', localized: true },
    { name: 'ctaLabel', type: 'text', localized: true },
  ],
}
