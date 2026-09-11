// Структура заповненого брифу — спільний контракт клієнта й сервера.
// Клієнт (BriefForm) збирає її з DOM форми, сервер (/forms/submit) рендерить
// із неї PDF. Тримаємо тут, щоб типи не розʼїхались між двома половинами.

export type BriefItem = {
  /** Питання так, як воно написане на сторінці брифу */
  label: string
  /** Відповідь користувача: текст, вибрана опція або перелік відмічених */
  value: string
  /**
   * Підпис узятий із підзаголовка групи (.brief__subtitle__brifes), напр.
   * «Оформлення соціальних мереж:». Це рівень між секцією і полем — у PDF
   * такі підписи більші й темніші за звичайні.
   */
  group?: boolean
  /**
   * Прев'ю вибраних варіантів — там, де чекбокс має картинку-приклад
   * (у логобуці це типи й стилі логотипів). У PDF малюються сіткою під
   * відповіддю. src — шлях у /public, як він стоїть у розмітці.
   */
  images?: BriefImage[]
}

export type BriefImage = {
  /** Шлях від кореня сайту, напр. /img/checkboxes/logo/1.webp */
  src: string
  /** Підпис варіанта («Інтегрований», «Емблема») */
  caption?: string
}

export type BriefSection = {
  /** Заголовок секції (h2 на сторінці); '' — поля до першої секції */
  title: string
  items: BriefItem[]
}

export type BriefDoc = {
  /** Заголовок сторінки брифу (h1) */
  title: string
  /** Технічний тип брифу (brandbook / website / …) — з прихованого brief_type */
  briefType: string
  sections: BriefSection[]
  /** Імена прикріплених користувачем файлів */
  files: string[]
}

export const isBriefDoc = (v: unknown): v is BriefDoc => {
  if (!v || typeof v !== 'object') return false
  const d = v as Partial<BriefDoc>
  return typeof d.title === 'string' && Array.isArray(d.sections)
}
