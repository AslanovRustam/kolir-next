import type { GlobalConfig } from 'payload'
import { revalidateSiteAfterGlobal } from '../lib/revalidate'

// Футер. Локалізовані текстові поля (uk/en).
export const FooterG: GlobalConfig = {
  slug: 'footer',
  label: 'Футер',
  access: { read: () => true },
  // Скидає ISR-кеш сторінок після збереження (lib/revalidate.ts)
  hooks: { afterChange: [revalidateSiteAfterGlobal] },
  fields: [
    { name: 'copy', type: 'text', localized: true },
    { name: 'legal', type: 'textarea', localized: true },
    { name: 'privacyLink', type: 'text', localized: true },
  ],
}
