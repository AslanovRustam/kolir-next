import type { GlobalConfig } from 'payload'
import { revalidateSiteAfterGlobal } from '../lib/revalidate'

// CMS-зріз блоку «Наші послуги». Тексти локалізовані (uk/en).
const t = (name: string) => ({ name, type: 'text' as const, localized: true })

export const HomeServices: GlobalConfig = {
  slug: 'home-services',
  label: 'Головна · Послуги',
  access: { read: () => true },
  // Скидає ISR-кеш сторінок після збереження (lib/revalidate.ts)
  hooks: { afterChange: [revalidateSiteAfterGlobal] },
  fields: [
    t('title'),
    t('kicker'),
    {
      name: 'cards',
      type: 'array',
      localized: true,
      fields: [t('title'), t('desc')],
    },
  ],
}
