import type { BriefDoc, BriefItem, BriefSection } from './briefDoc'

// Збір відповідей брифу з DOM форми.
//
// Навіщо окремий прохід по DOM, а не звичайний FormData: у листі потрібні
// ЛЮДСЬКІ підписи («Якого типу сайт вам потрібен» → «Інтернет магазин»), а не
// технічні name/value (website_type → ecommerce). Підписи живуть поруч із
// полями у розмітці брифів, тож беремо їх звідти:
//   • секція        — <h2> у .brief__title__brifes
//   • питання       — .brief__field-name__brifes у блоці поля,
//                     або найближчий попередній .brief__subtitle__brifes
//                     (так зроблено групи чекбоксів у брендбуці)
//   • опція         — .brief__field-checkbox-name__brifes / -radio-name__brifes
// Порядок обходу — документний, тож PDF повторює порядок питань на сторінці.

const CONTROL = 'input, select, textarea'
const SKIP_TYPES = new Set(['submit', 'reset', 'button', 'image'])

/** Екрануємо значення для селектора атрибута (CSS.escape є не в кожному DOM). */
const q = (v: string) => v.replace(/["\\]/g, '\\$&')

const text = (el: Element | null | undefined) =>
  (el?.textContent ?? '').replace(/\s+/g, ' ').trim()

type Control = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement

/** Підпис групи (питання). Для чекбоксів у брендбуці питання — у підзаголовку. */
function questionFor(
  el: Control,
  lastSubtitle: string,
  isOption = false,
): { label: string; group?: boolean } {
  // У чекбокса/радіо <label for> описує САМУ опцію («Інтегрований»), а не
  // питання — у логобуці саме так. Тому для груп цю гілку пропускаємо.
  const byFor = !isOption && el.id ? el.form?.querySelector(`label[for="${q(el.id)}"]`) : null
  if (byFor) return { label: text(byFor) }

  // Блоки полів бувають вкладені: зовнішній .brief__field__brifes тримає
  // питання, а кожна опція чекбокса — свій вкладений .brief__field__brifes.
  // Тому піднімаємось, доки не знайдемо підпис.
  let wrap: Element | null = el.closest('.brief__field__brifes')
  while (wrap) {
    const own = wrap.querySelector(':scope > .brief__field-name__brifes')
    if (own) return { label: text(own) }
    wrap = wrap.parentElement?.closest('.brief__field__brifes') ?? null
  }

  // Групи чекбоксів у брендбуці підписані загальним підзаголовком секції
  return lastSubtitle ? { label: lastSubtitle, group: true } : { label: el.name }
}

/** Підпис однієї опції чекбокса/радіо (те, що бачить користувач). */
function optionLabel(el: HTMLInputElement): string {
  const box = el.closest('label')
  const name = box?.querySelector(
    '.brief__field-checkbox-name__brifes, .brief__field-radio-name__brifes',
  )
  return text(name) || el.value
}

/** Картинка-приклад біля опції (логобук: типи й стилі логотипів). */
function optionImage(el: HTMLInputElement): string {
  const img = el.closest('label')?.querySelector('.brief__field-pic__brifes img')
  // getAttribute, а не .src — потрібен шлях від кореня, а не абсолютний URL
  return img?.getAttribute('src') ?? ''
}

export type CollectResult = {
  doc: BriefDoc
  /** Плоскі дані «як надіслав користувач» — для колекції submissions */
  data: Record<string, string>
  files: File[]
  /** Поля, що не пройшли required-перевірку (для підсвітки .is-invalid) */
  invalid: Control[]
}

export function collectBrief(form: HTMLFormElement): CollectResult {
  const sections: BriefSection[] = []
  const data: Record<string, string> = {}
  const files: File[] = []
  const invalid: Control[] = []
  const fileNames: string[] = []
  const seenGroups = new Set<string>()

  let title = text(form.querySelector('.brief__heading__brifes h1')) || 'Бриф'
  // Секції створюємо одразу, порожні відсіюємо наприкінці
  let current: BriefSection = { title: '', items: [] }
  sections.push(current)
  let lastSubtitle = ''

  const push = (item: BriefItem) => {
    if (item.value) current.items.push(item)
  }

  const nodes = form.querySelectorAll(
    `.brief__heading__brifes h1, .brief__title__brifes h2, .brief__subtitle__brifes, ${CONTROL}`,
  )

  nodes.forEach((node) => {
    if (node instanceof HTMLHeadingElement) {
      if (node.tagName === 'H1') {
        title = text(node) || title
        return
      }
      current = { title: text(node), items: [] }
      sections.push(current)
      lastSubtitle = ''
      return
    }

    if (!(node instanceof HTMLInputElement) && !(node instanceof HTMLSelectElement) && !(node instanceof HTMLTextAreaElement)) {
      // .brief__subtitle__brifes — підзаголовок над групою чекбоксів
      lastSubtitle = text(node)
      return
    }

    const el = node as Control
    if (!el.name) return
    const type = el instanceof HTMLInputElement ? el.type : el.tagName.toLowerCase()
    if (SKIP_TYPES.has(type)) return

    // ── Групи: чекбокси й радіо обробляємо один раз на name ──────────────
    if (type === 'checkbox' || type === 'radio') {
      if (seenGroups.has(el.name)) return
      seenGroups.add(el.name)

      const group = Array.from(
        form.querySelectorAll<HTMLInputElement>(
          `input[type="${type}"][name="${q(el.name)}"]`,
        ),
      )
      const checked = group.filter((i) => i.checked)
      data[el.name] = checked.map((i) => i.value).join(', ')
      const images = checked
        .map((i) => ({ src: optionImage(i), caption: optionLabel(i) }))
        .filter((i) => i.src)
      push({
        ...questionFor(el, lastSubtitle, true),
        value: checked.map(optionLabel).join(', '),
        ...(images.length ? { images } : {}),
      })
      return
    }

    // ── Файли: у дані пишемо імена, самі File збираємо окремо ────────────
    if (type === 'file') {
      const picked = Array.from((el as HTMLInputElement).files ?? [])
      picked.forEach((f) => {
        files.push(f)
        fileNames.push(f.name)
      })
      data[el.name] = picked.map((f) => f.name).join(', ')
      if (el.hasAttribute('required') && picked.length === 0) invalid.push(el)
      return
    }

    const value = typeof el.value === 'string' ? el.value.trim() : ''
    data[el.name] = value
    if (el.hasAttribute('required') && !value) invalid.push(el)

    // Приховані поля (brief_type, honeypot) потрібні бекенду, але не в PDF
    if (type === 'hidden' || el.name === '_hp') return

    // У <select> цінність має підпис опції, а не value
    const shown =
      el instanceof HTMLSelectElement ? text(el.selectedOptions[0]) || value : value
    push({ ...questionFor(el, lastSubtitle), value: shown })
  })

  return {
    doc: {
      title,
      briefType: data.brief_type || '',
      sections: sections.filter((s) => s.items.length > 0),
      files: fileNames,
    },
    data,
    files,
    invalid,
  }
}
