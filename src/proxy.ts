import { NextResponse, type NextRequest } from 'next/server'

// Продакшн-хости. На будь-якому іншому (*.vercel.app, staging, localhost) кожна
// сторінка отримує X-Robots-Tag: noindex — бекстоп до Disallow у robots.ts.
const CANONICAL_HOSTS = ['www.kolir.agency', 'kolir.agency']

// Двомовність через URL: EN живе під /en, UK — на корені без префікса. Сторінки
// лежать у app/(frontend)/[lang], тож proxy лише вирівнює URL під цей сегмент:
//   /x      → rewrite на /uk/x (адреса в браузері не змінюється);
//   /en/x   → без змін ([lang]=en);
//   /uk/x   → 308 на /x — щоб uk-сторінки не мали дубля з префіксом.
// Локаль приходить у сторінку через params, тож сторінки статичні (ISR), а не
// рендеряться на кожен запит. Заголовок x-locale лишаємо лише для глобального 404.
export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl

  // Великі літери в шляху → 308 на lowercase (/Portfolio → /portfolio).
  // Порівнюємо ДЕКОДОВАНИЙ шлях: hex-цифри %D0-escape інакше «скачуть» між
  // регістрами й дають redirect-петлю. Битий %-escape — 404, а не 500.
  let decoded: string
  try {
    decoded = decodeURIComponent(pathname)
  } catch {
    return new NextResponse(null, { status: 404 })
  }
  if (decoded !== decoded.toLowerCase()) {
    const url = req.nextUrl.clone()
    url.pathname = decoded.toLowerCase()
    return NextResponse.redirect(url, 308)
  }

  if (pathname === '/uk' || pathname.startsWith('/uk/')) {
    const url = req.nextUrl.clone()
    url.pathname = pathname.slice(3) || '/'
    return NextResponse.redirect(url, 308)
  }

  const isEn = pathname === '/en' || pathname.startsWith('/en/')
  const headers = new Headers(req.headers)
  headers.set('x-locale', isEn ? 'en' : 'uk')

  let res: NextResponse
  if (isEn) {
    res = NextResponse.next({ request: { headers } })
  } else {
    const url = req.nextUrl.clone()
    url.pathname = pathname === '/' ? '/uk' : `/uk${pathname}`
    res = NextResponse.rewrite(url, { request: { headers } })
  }

  const host = req.headers.get('host')?.toLowerCase().split(':')[0] ?? ''
  if (!CANONICAL_HOSTS.includes(host)) res.headers.set('X-Robots-Tag', 'noindex, nofollow')
  return res
}

// Не чіпаємо адмінку, API, службові рути, внутрішні файли Next і будь-які
// статичні файли (з розширенням: /img/..., /video/..., favicon.svg, sitemap.xml).
export const config = {
  matcher: ['/((?!_next|admin|api|forms|.*\\.).*)'],
}
