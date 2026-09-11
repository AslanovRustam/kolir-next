import fs from 'node:fs/promises'
import path from 'node:path'
import fontkit from '@pdf-lib/fontkit'
import { PDFDocument, rgb } from 'pdf-lib'
import type { PDFFont, PDFPage } from 'pdf-lib'
import sharp from 'sharp'
import type { BriefDoc } from './briefDoc'

// Рендер заповненого брифу у PDF (щоб лист читався, а не був таблицею
// технічних name/value). pdf-lib замість pdfkit: чистий JS без читання
// службових .afm з диска — на serverless це на один клас проблем менше.
//
// Шрифт: Noto Sans (OFL) — потрібна кирилиця, а вбудовані в PDF шрифти
// (Helvetica й ко) її не мають. Лежить у src/assets/fonts і додається в
// бандл функції через outputFileTracingIncludes у next.config.ts.

const FONT_DIR = path.join(process.cwd(), 'src', 'assets', 'fonts')

const COLORS = {
  purple: rgb(0x5e / 255, 0x00 / 255, 0xcf / 255),
  deep: rgb(0x38 / 255, 0x02 / 255, 0x79 / 255),
  yellow: rgb(0xfd / 255, 0xcc / 255, 0x0d / 255),
  ink: rgb(0x16 / 255, 0x16 / 255, 0x16 / 255),
  muted: rgb(0x5b / 255, 0x5b / 255, 0x5b / 255),
  hair: rgb(0.87, 0.87, 0.87),
  white: rgb(1, 1, 1),
}

const PAGE = { w: 595.28, h: 841.89 }
const M = { left: 48, right: 48, top: 56, bottom: 52 }
const CONTENT_W = PAGE.w - M.left - M.right

// Noto Sans покриває латиницю/кирилицю/пунктуацію; емодзі та інші екзотичні
// символи pdf-lib малювати не вміє й кидає помилку — вирізаємо їх заздалегідь.
const SUPPORTED = /[^\n -ɏͰ-ӿ‐-⁞₠-₿№]/g
const clean = (s: string) => String(s ?? '').replace(/\r\n?/g, '\n').replace(SUPPORTED, '')

let fontsPromise: Promise<{ regular: Uint8Array; bold: Uint8Array }> | null = null
const loadFonts = () => {
  fontsPromise ??= (async () => {
    const [regular, bold] = await Promise.all([
      fs.readFile(path.join(FONT_DIR, 'NotoSans-Regular.ttf')),
      fs.readFile(path.join(FONT_DIR, 'NotoSans-Bold.ttf')),
    ])
    return { regular: new Uint8Array(regular), bold: new Uint8Array(bold) }
  })()
  return fontsPromise
}

/** Розбиває текст на рядки по ширині; поважає явні переноси з textarea. */
function wrap(value: string, font: PDFFont, size: number, maxWidth: number): string[] {
  const out: string[] = []
  for (const paragraph of clean(value).split('\n')) {
    if (!paragraph.trim()) {
      out.push('')
      continue
    }
    let line = ''
    for (const word of paragraph.split(/\s+/)) {
      const next = line ? `${line} ${word}` : word
      if (font.widthOfTextAtSize(next, size) <= maxWidth) {
        line = next
        continue
      }
      if (line) out.push(line)
      // Слово довше за рядок (довгий URL) — ріжемо посимвольно
      if (font.widthOfTextAtSize(word, size) > maxWidth) {
        let chunk = ''
        for (const ch of word) {
          if (font.widthOfTextAtSize(chunk + ch, size) > maxWidth) {
            out.push(chunk)
            chunk = ch
          } else chunk += ch
        }
        line = chunk
      } else line = word
    }
    if (line) out.push(line)
  }
  return out
}

// ── Прев'ю вибраних варіантів ────────────────────────────────────────────
// Картинки приходять від клієнта (шлях із розмітки), тож шлях суворо
// валідуємо: тільки /img/**, без виходу вгору по дереву й лише растр.
const THUMB_PX = 220 // растр під ~2x від розміру в документі
const THUMB = { w: 92, gap: 8, cols: 5, capLead: 9, capSize: 7, capMaxLines: 2 }
const thumbCache = new Map<string, Uint8Array | null>()

const safeSrc = (src: string) =>
  /^\/img\/[\w./-]+\.(webp|png|jpe?g|avif)$/i.test(src) && !src.includes('..') ? src : null

/** Читає картинку з public (на Vercel його немає в бандлі → фолбек по URL)
 *  і переганяє у PNG: pdf-lib вміє лише PNG/JPEG, а в розмітці webp. */
async function loadThumb(src: string, baseUrl?: string): Promise<Uint8Array | null> {
  const safe = safeSrc(src)
  if (!safe) return null
  const cached = thumbCache.get(safe)
  if (cached !== undefined) return cached

  let input: Buffer | null = null
  try {
    input = await fs.readFile(path.join(process.cwd(), 'public', safe))
  } catch {
    if (baseUrl) {
      try {
        const res = await fetch(new URL(safe, baseUrl))
        if (res.ok) input = Buffer.from(await res.arrayBuffer())
      } catch {
        /* нижче віддамо null — PDF просто піде без прев'ю */
      }
    }
  }

  let out: Uint8Array | null = null
  if (input) {
    try {
      const png = await sharp(input)
        .resize(THUMB_PX, THUMB_PX, { fit: 'inside', withoutEnlargement: true })
        .flatten({ background: '#ffffff' })
        .png()
        .toBuffer()
      out = new Uint8Array(png)
    } catch (err) {
      console.error('[briefPdf] thumb failed:', safe, err)
    }
  }
  thumbCache.set(safe, out)
  return out
}

export type BriefPdfMeta = {
  /** Людська назва типу брифу для шапки */
  briefLabel: string
  email?: string
  name?: string
  phone?: string
  submittedAt: Date
  /** Базовий URL сайту — щоб дістати прев'ю, якщо public немає на диску */
  baseUrl?: string
}

export async function renderBriefPdf(doc: BriefDoc, meta: BriefPdfMeta): Promise<Buffer> {
  const { regular, bold } = await loadFonts()
  const pdf = await PDFDocument.create()
  pdf.registerFontkit(fontkit)
  const fRegular = await pdf.embedFont(regular, { subset: true })
  const fBold = await pdf.embedFont(bold, { subset: true })

  const pages: PDFPage[] = []
  let page = pdf.addPage([PAGE.w, PAGE.h])
  pages.push(page)
  let y = PAGE.h - M.top

  const newPage = () => {
    page = pdf.addPage([PAGE.w, PAGE.h])
    pages.push(page)
    y = PAGE.h - M.top
  }
  const need = (h: number) => {
    if (y - h < M.bottom) newPage()
  }
  const line = (t: string, opts: { font: PDFFont; size: number; color: ReturnType<typeof rgb>; x?: number }) => {
    page.drawText(t, { x: opts.x ?? M.left, y, size: opts.size, font: opts.font, color: opts.color })
  }

  // ── Шапка ────────────────────────────────────────────────────────────
  const headH = 104
  page.drawRectangle({ x: 0, y: PAGE.h - headH, width: PAGE.w, height: headH, color: COLORS.purple })
  page.drawRectangle({ x: 0, y: PAGE.h - headH, width: PAGE.w, height: 4, color: COLORS.yellow })

  y = PAGE.h - 44
  const titleLines = wrap(doc.title, fBold, 18, CONTENT_W)
  for (const t of titleLines.slice(0, 2)) {
    line(t, { font: fBold, size: 18, color: COLORS.white })
    y -= 22
  }
  const metaBits = [
    meta.submittedAt.toLocaleString('uk-UA', { dateStyle: 'medium', timeStyle: 'short' }),
    meta.name,
    meta.email,
    meta.phone,
  ].filter(Boolean) as string[]
  y = PAGE.h - headH + 20
  line(clean(metaBits.join('  ·  ')), { font: fRegular, size: 9.5, color: COLORS.white })

  y = PAGE.h - headH - 34

  // ── Секції ───────────────────────────────────────────────────────────
  for (const section of doc.sections) {
    if (!section.items.length) continue

    if (section.title) {
      // Заголовок секції не має лишатися сам унизу сторінки — резервуємо
      // місце під нього й початок першого блоку (з прев'ю він високий)
      need(48 + (section.items[0]?.images?.length ? THUMB.w + 40 : 40))
      const heading = wrap(section.title, fBold, 13, CONTENT_W)
      for (const t of heading) {
        line(t, { font: fBold, size: 13, color: COLORS.deep })
        y -= 17
      }
      y -= 4
      page.drawRectangle({ x: M.left, y, width: CONTENT_W, height: 1.4, color: COLORS.yellow })
      y -= 16
    }

    for (const item of section.items) {
      // Підзаголовок групи («Оформлення соціальних мереж:») — окремий рівень
      // між секцією і полем: більший кегль і темніший колір
      const labelSize = item.group ? 11.5 : 9.5
      const labelLead = item.group ? 16 : 13
      const labelColor = item.group ? COLORS.ink : COLORS.muted

      const labelLines = wrap(item.label, fBold, labelSize, CONTENT_W)
      const valueLines = wrap(item.value, fRegular, 10.5, CONTENT_W)
      const headH = labelLines.length * labelLead + valueLines.length * 14
      const blockH = headH + 12

      if (item.images?.length) {
        // Питання не має відриватися від своїх прев'ю: тримаємо разом
        // підпис, відповідь і перший ряд картинок
        need(headH + THUMB.w + THUMB.capMaxLines * THUMB.capLead + 18)
      } else if (blockH < 140) {
        // Короткий блок не рвемо між сторінками, довгий — переносимо порядково
        need(blockH)
      }
      if (item.group) y -= 6 // повітря перед групою

      for (const t of labelLines) {
        need(labelLead)
        line(t, { font: fBold, size: labelSize, color: labelColor })
        y -= labelLead
      }
      for (const t of valueLines) {
        need(14)
        line(t, { font: fRegular, size: 10.5, color: COLORS.ink })
        y -= 14
      }

      // Прев'ю вибраних варіантів (типи/стилі логотипів у логобуці)
      if (item.images?.length) {
        const { w: TW, gap: GAP, cols: COLS, capLead: CAP } = THUMB

        const thumbs: { png: Awaited<ReturnType<typeof pdf.embedPng>>; caption: string }[] = []
        for (const im of item.images) {
          const bytes = await loadThumb(im.src, meta.baseUrl)
          if (bytes) thumbs.push({ png: await pdf.embedPng(bytes), caption: im.caption ?? '' })
        }

        for (let i = 0; i < thumbs.length; i += COLS) {
          const row = thumbs.slice(i, i + COLS)
          // Підпис під картинкою — не більше двох рядків, довше обрізаємо
          const captions = row.map((t) => {
            const lines = wrap(t.caption, fRegular, THUMB.capSize, TW)
            if (lines.length <= THUMB.capMaxLines) return lines
            const kept = lines.slice(0, THUMB.capMaxLines)
            kept[THUMB.capMaxLines - 1] = `${kept[THUMB.capMaxLines - 1].replace(/[\s-]+$/, '')}…`
            return kept
          })
          const capH = Math.max(0, ...captions.map((c) => c.length)) * CAP

          y -= 6
          need(TW + capH + 12)
          const top = y

          row.forEach((t, c) => {
            const x = M.left + c * (TW + GAP)
            page.drawRectangle({
              x,
              y: top - TW,
              width: TW,
              height: TW,
              color: COLORS.white,
              borderColor: COLORS.hair,
              borderWidth: 0.6,
            })
            // вписуємо картинку в квадрат, зберігаючи пропорції
            const k = Math.min((TW - 8) / t.png.width, (TW - 8) / t.png.height)
            const w = t.png.width * k
            const h = t.png.height * k
            page.drawImage(t.png, {
              x: x + (TW - w) / 2,
              y: top - TW + (TW - h) / 2,
              width: w,
              height: h,
            })

            let cy = top - TW - CAP
            for (const cap of captions[c]) {
              page.drawText(cap, {
                x,
                y: cy,
                size: THUMB.capSize,
                font: fRegular,
                color: COLORS.muted,
              })
              cy -= CAP
            }
          })

          y = top - TW - capH - 6
        }
      }

      y -= 8
    }
    y -= 10
  }

  // ── Вкладення ────────────────────────────────────────────────────────
  if (doc.files.length) {
    // Заголовок + лінійка + перші рядки списку — щоб блок не зривався на
    // наступну сторінку, коли внизу ще є місце
    need(37 + Math.min(doc.files.length, 3) * 14)
    line('Прикріплені файли', { font: fBold, size: 13, color: COLORS.deep })
    y -= 21
    page.drawRectangle({ x: M.left, y, width: CONTENT_W, height: 1.4, color: COLORS.yellow })
    y -= 16
    for (const f of doc.files) {
      for (const t of wrap(`• ${f}`, fRegular, 10.5, CONTENT_W)) {
        need(14)
        line(t, { font: fRegular, size: 10.5, color: COLORS.ink })
        y -= 14
      }
    }
  }

  // ── Колонтитул ───────────────────────────────────────────────────────
  pages.forEach((p, i) => {
    const footer = 'Kolir Agency · kolir.agency'
    const num = `${i + 1} / ${pages.length}`
    p.drawRectangle({ x: M.left, y: M.bottom - 14, width: CONTENT_W, height: 0.7, color: COLORS.hair })
    p.drawText(footer, { x: M.left, y: M.bottom - 28, size: 8, font: fRegular, color: COLORS.muted })
    p.drawText(num, {
      x: PAGE.w - M.right - fRegular.widthOfTextAtSize(num, 8),
      y: M.bottom - 28,
      size: 8,
      font: fRegular,
      color: COLORS.muted,
    })
  })

  pdf.setTitle(clean(doc.title))
  pdf.setProducer('kolir.agency')
  pdf.setCreationDate(meta.submittedAt)

  return Buffer.from(await pdf.save())
}
