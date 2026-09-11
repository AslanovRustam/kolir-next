// Підпис під полем «прикріпити файл»: користувач має бачити, що файл
// справді додався. Інпут у брифах прихований (клікає по всьому блоку), тож
// без такої підказки стан вибору ніяк не видно.
//
// Живе окремо від BriefForm, бо розмітка брифів серверна: React нею не
// керує, і підпис ми домальовуємо в DOM самі — тут, в одному місці на всі
// сім брифів.

const CHOSEN_CLASS = 'brief__file-chosen'

export type FileLabels = {
  /** «Файл прикріплено» */
  attached: string
  kb: string
  mb: string
}

const formatSize = (bytes: number, l: FileLabels) =>
  bytes >= 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1)} ${l.mb}`
    : `${Math.max(1, Math.round(bytes / 1024))} ${l.kb}`

/** Показує/оновлює назву обраного файла під конкретним file-інпутом. */
export function showPickedFile(input: HTMLInputElement, labels: FileLabels): void {
  const box =
    input.closest('.brief__field-name__brifes') ??
    input.closest('.brief__field-input--file__brifes')?.querySelector('.brief__field-name__brifes')
  if (!box) return

  const files = Array.from(input.files ?? [])
  let chosen = box.querySelector<HTMLElement>(`.${CHOSEN_CLASS}`)

  if (!files.length) {
    chosen?.remove()
    return
  }

  if (!chosen) {
    chosen = input.ownerDocument.createElement('p')
    chosen.className = CHOSEN_CLASS
    box.appendChild(chosen)
  }
  // textContent, а не innerHTML: назва файла — дані користувача
  chosen.textContent = `${labels.attached}: ${files
    .map((f) => `${f.name} · ${formatSize(f.size, labels)}`)
    .join(', ')}`
}

/** Прибирає підписи (після reset форми або успішного надсилання). */
export function clearPickedFiles(form: HTMLElement): void {
  form.querySelectorAll(`.${CHOSEN_CLASS}`).forEach((el) => el.remove())
}
