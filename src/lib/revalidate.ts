import { revalidatePath } from 'next/cache'
import type { GlobalAfterChangeHook } from 'payload'

// Сторінки сайту статичні (ISR) і беруть тексти з глобалів Payload. Після
// збереження в адмінці скидаємо кеш УСІХ сторінок обох мов: хедер і футер є на
// кожній сторінці, тож точкове скидання тут не дає виграшу. Нова версія
// збирається у фоні на першому ж запиті.
//
// Поза Next-сервером (payload migrate, seed через tsx) revalidatePath кидає
// помилку — там кешу немає, тож просто пропускаємо.
function revalidateSite(payload: { logger: { warn: (msg: string) => void } }) {
  try {
    revalidatePath('/', 'layout')
  } catch (err) {
    payload.logger.warn(`revalidatePath пропущено (не в Next-сервері): ${String(err)}`)
  }
}

export const revalidateSiteAfterGlobal: GlobalAfterChangeHook = ({ doc, req }) => {
  revalidateSite(req.payload)
  return doc
}
