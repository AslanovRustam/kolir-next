import React from 'react'
import Script from 'next/script'
// Self-hosted Unbounded (@font-face) — замість зовнішнього render-blocking Google Fonts
import '../../../site-css/unbounded.css'
// Кирилиця Stolzl: набір Adobe Fonts її не містить (див. коментар у файлі)
import '../../../site-css/stolzl-cyrillic.css'
// Глобальні стилі сайту (порядок як у статиці: style → brife → animations → redesign)
import '../../../site-css/style.css'
import '../../../site-css/brife.css'
import '../../../site-css/animations.css'
import '../../../site-css/redesign.css'
import '../../../site-css/override.css'

import HeaderServer from '../../../components/HeaderServer'
import Footer from '../../../components/Footer'
import GoogleAnalytics from '../../../components/GoogleAnalytics'
import { LOCALES, localeFromParams } from '../../../lib/locale'

// Кешування: усі сторінки (uk + en) збираються статично на білді й живуть як ISR.
//  - generateStaticParams + dynamicParams=false (успадковується дочірніми сегментами):
//    збираються лише /uk/* і /en/* (proxy переписує /x → /uk/x); будь-який невідомий
//    шлях, мова чи slug кейса — «не знайдений роут» → глобальний app/not-found.tsx.
//    Свідомо НЕ через notFound() зі сторінки: у цій конфігурації (root layout у route
//    group) Next віддає тоді HTML-оболонку __next_error__ без контенту, а глобальний
//    404 рендериться на сервері повністю;
//  - revalidate — страховка: раз на добу сторінка перезбирається у фоні. Основне
//    оновлення — миттєве, з хука afterChange глобалів Payload (lib/revalidate.ts).
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }))
}
export const dynamicParams = false
export const revalidate = 86400
// Запобіжник: якщо щось у дереві сторінок викличе headers()/cookies()/searchParams,
// збірка впаде з назвою роуту — замість того, щоб мовчки зробити весь сайт динамічним
// (так уже було: глобальний 404 з headers() вимикав кеш для КОЖНОЇ сторінки).
export const dynamic = 'error'

export const metadata = {
  // Базовий домен для абсолютних URL (canonical, OG, sitemap-посилання)
  metadataBase: new URL('https://www.kolir.agency'),
  // Уніфікований розділник бренду: сторінка задає лише ключ, «| Kolir» додається шаблоном
  title: {
    default: 'Брендингова агенція та дизайн-студія в Україні | Kolir',
    template: '%s | Kolir',
  },
  description:
    'Kolir — брендингова агенція та дизайн-студія: назви, айдентика, сайти та digital для брендів, що зростають.',
  icons: {
    icon: { url: '/favicon.svg', type: 'image/svg+xml' },
    apple: '/apple-touch-icon.png',
  },
  openGraph: {
    type: 'website',
    locale: 'uk_UA',
    siteName: 'Kolir',
    images: [{ url: '/img/og/default.jpg', width: 1200, height: 630, alt: 'Kolir' }],
  },
  twitter: {
    card: 'summary_large_image',
    images: ['/img/og/default.jpg'],
  },
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}) {
  const locale = await localeFromParams(params)
  return (
    <html lang={locale}>
      <head>
        {/* Adobe Fonts (Typekit): Stolzl замість self-hosted файлів з /fonts */}
        <link rel="preconnect" href="https://use.typekit.net" crossOrigin="" />
        <link rel="preconnect" href="https://p.typekit.net" crossOrigin="" />
        <link rel="stylesheet" href="https://use.typekit.net/acq3mav.css" />
      </head>
      <body className="kolir-body">
        <GoogleAnalytics />
        <HeaderServer />
        {children}
        <Footer />
        {/* Pulse live chat (CRM). lazyOnload — вантажиться в простій після інтерактиву,
            щоб не бити по LCP/INP. next/script сам ставить async. */}
        <Script
          src="https://cdn.pulse.is/livechat/loader.js"
          data-live-chat-id="6a708ac104ed02b3a70dabb2"
          strategy="lazyOnload"
        />
      </body>
    </html>
  )
}
