import { NextResponse } from 'next/server'
import { getPayload, type Payload } from 'payload'
import config from '../../../payload.config'
import { isBriefDoc, type BriefDoc } from '../../../lib/briefDoc'
import { renderBriefPdf } from '../../../lib/briefPdf'
import {
  checkRequest,
  clientIp,
  normalizeEmail,
  EMAIL_DAILY_LIMIT,
  IP_WINDOW_MS,
  type SpamVerdict,
} from '../../../lib/antiSpam'

// Приймає всі форми сайту (бриф / контакт / волонтер):
// 1) зберігає заявку в колекції `submissions` (видно в адмінці),
// 2) шле лист-сповіщення на MAIL_TO.
// Для брифів лист короткий (хто/контакти/вкладення), а самі відповіді — у
// PDF-вкладенні: таблиця з технічних name/value була нечитабельна.
// Шлях НЕ під /api — там catch-all Payload.
const MAIL_TO = process.env.MAIL_TO || 'hello@kolir.agency'

type Kind = 'brief' | 'contact' | 'volunteer'
type Body = { kind: Kind; briefType?: string; data: Record<string, string>; doc?: BriefDoc }

const esc = (s: string) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const subjectOf = (kind: Kind, briefType: string | undefined, name: string) => {
  const who = name ? ` — ${name}` : ''
  if (kind === 'brief') return `Бриф: ${briefType || '—'}${who}`
  if (kind === 'volunteer') return `Волонтер${who}`
  return `Контакт-форма${who}`
}

type Attachment = { filename: string; content: Buffer; contentType?: string }

/**
 * Ліміт частоти — рахуємо вже збережені заявки (разом із відсіяними), тож
 * бот, якого фільтрують, сам же тримає своє вікно зайнятим.
 */
async function checkRate(
  payload: Payload,
  ip: string,
  emailNormalized: string,
): Promise<SpamVerdict> {
  const now = Date.now()

  if (ip) {
    const { totalDocs } = await payload.count({
      collection: 'submissions',
      overrideAccess: true,
      where: {
        and: [
          { ip: { equals: ip } },
          { createdAt: { greater_than: new Date(now - IP_WINDOW_MS).toISOString() } },
        ],
      },
    })
    if (totalDocs > 0) return { spam: true, reason: 'rate-ip', rateLimited: true }
  }

  if (emailNormalized) {
    const { totalDocs } = await payload.count({
      collection: 'submissions',
      overrideAccess: true,
      where: {
        and: [
          { emailNormalized: { equals: emailNormalized } },
          { createdAt: { greater_than: new Date(now - 24 * 60 * 60 * 1000).toISOString() } },
        ],
      },
    })
    if (totalDocs >= EMAIL_DAILY_LIMIT) {
      return { spam: true, reason: 'rate-email', rateLimited: true }
    }
  }

  return { spam: false }
}

export async function POST(req: Request) {
  try {
    // Форми з файлами шлють multipart/form-data, без файлів — JSON.
    const ct = req.headers.get('content-type') || ''
    let body: Body
    const attachments: Attachment[] = []

    if (ct.includes('multipart/form-data')) {
      const fd = await req.formData()
      const rawDoc = fd.get('doc') ? JSON.parse(String(fd.get('doc'))) : undefined
      body = {
        kind: String(fd.get('kind') || '') as Kind,
        briefType: fd.get('briefType') ? String(fd.get('briefType')) : undefined,
        data: JSON.parse(String(fd.get('data') || '{}')),
        doc: isBriefDoc(rawDoc) ? rawDoc : undefined,
      }
      for (const entry of fd.getAll('files')) {
        if (entry instanceof File && entry.size > 0) {
          attachments.push({
            filename: entry.name,
            content: Buffer.from(await entry.arrayBuffer()),
            contentType: entry.type || undefined,
          })
        }
      }
    } else {
      body = (await req.json()) as Body
    }

    if (!body?.kind || !body?.data || typeof body.data !== 'object') {
      return NextResponse.json({ ok: false, error: 'bad request' }, { status: 400 })
    }

    const data = body.data
    const now = new Date()
    const host = req.headers.get('x-forwarded-host') || req.headers.get('host')
    const ip = clientIp(req.headers)
    const userAgent = req.headers.get('user-agent') || ''
    const name = data.name || data.fullname || ''
    const email = data.email || (data.contact?.includes('@') ? data.contact : '') || ''
    const phone = data.phone || data.tel || ''
    // Структуру з підписами шле лише бриф-форма; решта форм — як раніше
    const doc = body.kind === 'brief' ? body.doc : undefined
    // Заголовок брифу з h1 сторінки читабельніший за технічний briefType
    const subject = doc?.title
      ? `${doc.title}${name ? ` — ${name}` : ''}`
      : subjectOf(body.kind, body.briefType, name)

    const payload = await getPayload({ config })
    const emailNormalized = email ? normalizeEmail(email) : ''

    // 1) Антиспам: спершу дешеві перевірки (пастки й Origin), далі частота.
    //    Відсіяне НЕ пишемо в базу — слід лишається тільки в логах.
    let verdict: SpamVerdict = checkRequest(req.headers, data, host)
    if (!verdict.spam) verdict = await checkRate(payload, ip, emailNormalized)

    if (verdict.spam) {
      console.warn('[forms/submit] відсіяно:', verdict.reason, { ip, email })
      // Ботові віддаємо звичайне «ок», щоб він не підбирав обхід; людині,
      // що натиснула двічі, — зрозумілий статус 429.
      return verdict.rateLimited
        ? NextResponse.json({ ok: false, error: 'rate' }, { status: 429 })
        : NextResponse.json({ ok: true })
    }

    // 2) Зберігаємо заявку (навіть якщо лист не піде — лід не втрачено).
    //    ip і нормалізована пошта потрібні для лімітів частоти.
    //    Службові поля антиспаму в заявці зберігати нема сенсу.
    const { _hp, _t, ...cleanData } = data
    void _hp
    void _t

    // Збій запису (напр. не накотилась міграція) не має коштувати заявки:
    // лист усе одно піде, а слід лишиться в логах.
    try {
      await payload.create({
        collection: 'submissions',
        overrideAccess: true,
        data: {
          kind: body.kind,
          briefType: body.briefType || undefined,
          subject,
          name: name || undefined,
          email: email || undefined,
          phone: phone || undefined,
          data: cleanData,
          ip: ip || undefined,
          emailNormalized: emailNormalized || undefined,
          userAgent: userAgent || undefined,
        },
      })
    } catch (err) {
      console.error('[forms/submit] не вдалося зберегти заявку:', err)
    }

    // 2) Бриф → PDF у вкладенні. Якщо рендер упаде, лист усе одно піде —
    //    нижче спрацює запасний варіант із таблицею відповідей.
    let pdfName = ''
    if (doc) {
      try {
        // Прев'ю варіантів PDF бере з /public; там, де public не лежить поруч
        // із функцією (Vercel), він добирає їх по URL сайту — звідси baseUrl.
        const host = req.headers.get('x-forwarded-host') || req.headers.get('host')
        const proto = req.headers.get('x-forwarded-proto') || 'https'
        const pdf = await renderBriefPdf(doc, {
          briefLabel: body.briefType || '',
          name: name || undefined,
          email: email || undefined,
          phone: phone || undefined,
          submittedAt: now,
          baseUrl: host ? `${proto}://${host}` : undefined,
        })
        pdfName = `brief-${(body.briefType || 'kolir').replace(/[^\w-]+/g, '')}-${now
          .toISOString()
          .slice(0, 10)}.pdf`
        attachments.unshift({
          filename: pdfName,
          content: pdf,
          contentType: 'application/pdf',
        })
      } catch (err) {
        console.error('[forms/submit] pdf failed:', err)
      }
    }

    // 3) Лист-сповіщення
    // _hp і _t — службові поля антиспаму, у листі їм робити нічого
    const rows = Object.entries(data).filter(
      ([k, v]) => k !== '_hp' && k !== '_t' && String(v).trim() !== '',
    )
    const fileList = attachments.map((a) => a.filename)
    const contacts = [
      ['Ім’я', name],
      ['E-mail', email],
      ['Телефон', phone],
      ['Тип брифу', body.briefType || ''],
    ].filter(([, v]) => v) as [string, string][]

    const text = pdfName
      ? [
          subject,
          '',
          ...contacts.map(([k, v]) => `${k}: ${v}`),
          '',
          `Відповіді — у вкладенні: ${pdfName}`,
          fileList.length > 1 ? `Файли від клієнта: ${fileList.slice(1).join(', ')}` : '',
        ]
          .filter(Boolean)
          .join('\n')
      : rows.map(([k, v]) => `${k}: ${v}`).join('\n')

    const html = pdfName
      ? `<h2 style="font:600 18px/1.3 Arial,sans-serif;margin:0 0 12px">${esc(subject)}</h2>` +
        `<table cellpadding="4" style="border-collapse:collapse;font:14px/1.5 Arial,sans-serif">` +
        contacts
          .map(
            ([k, v]) =>
              `<tr><td style="color:#5b5b5b">${esc(k)}</td><td><b>${esc(v)}</b></td></tr>`,
          )
          .join('') +
        `</table>` +
        `<p style="font:14px/1.5 Arial,sans-serif">Усі відповіді — у PDF: <b>${esc(pdfName)}</b>.</p>` +
        (fileList.length > 1
          ? `<p style="font:14px/1.5 Arial,sans-serif">Файли від клієнта: ${fileList
              .slice(1)
              .map((f) => esc(f))
              .join(', ')}</p>`
          : '')
      : `<h2>${esc(subject)}</h2><table cellpadding="6" style="border-collapse:collapse">` +
        rows
          .map(
            ([k, v]) =>
              `<tr><td style="border:1px solid #ddd;vertical-align:top"><b>${esc(k)}</b></td>` +
              `<td style="border:1px solid #ddd;white-space:pre-wrap">${esc(v)}</td></tr>`,
          )
          .join('') +
        '</table>'

    try {
      await payload.sendEmail({
        to: MAIL_TO,
        replyTo: email || undefined,
        subject,
        text,
        html,
        ...(attachments.length ? { attachments } : {}),
      })
    } catch (err) {
      // Заявку вже збережено — не валимо відповідь користувачу.
      console.error('[forms/submit] email failed:', err)
    }

    return NextResponse.json({ ok: true })
  } catch (err) {
    console.error('[forms/submit] error:', err)
    return NextResponse.json({ ok: false }, { status: 500 })
  }
}
