import fs from 'node:fs/promises'
import path from 'node:path'
import fontkit from '@pdf-lib/fontkit'
import { PDFDocument, rgb } from 'pdf-lib'
import type { PDFFont, PDFPage } from 'pdf-lib'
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

export type BriefPdfMeta = {
  /** Людська назва типу брифу для шапки */
  briefLabel: string
  email?: string
  name?: string
  phone?: string
  submittedAt: Date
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
      need(48)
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
      const blockH = labelLines.length * labelLead + valueLines.length * 14 + 12

      // Короткий блок не рвемо між сторінками, довгий — переносимо порядково
      if (blockH < 140) need(blockH)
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
