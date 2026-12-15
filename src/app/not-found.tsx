import Link from 'next/link'
// Глобальний 404 для НЕсопоставлених URL. У проєкті кілька root-layout, тож для
// невідомих маршрутів Next рендерить власний DefaultLayout з <html>/<body> —
// тому ТУТ <html>/<body> НЕ додаємо (інакше вкладені html/body → hydration error).
// Рендеримо лише вміст; глобальні стилі підключаються імпортом, хедер/футер — вручну.
import '../site-css/style.css'
import '../site-css/brife.css'
import '../site-css/animations.css'
import '../site-css/redesign.css'
import '../site-css/override.css'

import HeaderServer from '../components/HeaderServer'
import Footer from '../components/Footer'
import { LOCALES, type Locale } from '../lib/locale'
import { localeHref } from '../lib/localeHref'
import { makeT } from '../lib/t'

export const metadata = { title: '404 — сторінку не знайдено · Kolir' }

// Сюди потрапляє БУДЬ-ЯКИЙ невідомий шлях (/nope, /en/nope, /portfolio/nope —
// dynamicParams=false у [lang]/layout). Сторінка статична, тож мову з запиту
// (headers()) тут читати не можна: Next рендерить цей компонент у дереві КОЖНОЇ
// сторінки, і headers() робив увесь сайт динамічним (саме так було до ISR).
// Тому рендеримо обидві мовні версії, а інлайн-скрипт ДО першого кадру за
// location.pathname показує потрібну й ставить <html lang>. Статус 404 від мови не
// залежить; для пошуковиків вміст 404 не важливий.
const PICK_LOCALE = `(function(){var p=location.pathname,en=p==='/en'||p.indexOf('/en/')===0,d=document.documentElement;d.setAttribute('data-nf',en?'en':'uk');d.lang=en?'en':'uk';})()`

export default async function GlobalNotFound() {
  return (
    <div className="kolir-body">
      <script dangerouslySetInnerHTML={{ __html: PICK_LOCALE }} />
      <style>{`
        .nf-en{ display:none; }
        html[data-nf="en"] .nf-en{ display:contents; }
        html[data-nf="en"] .nf-uk{ display:none; }
        .nf-uk{ display:contents; }
        .error404{ min-height:70vh; display:grid; place-items:center; text-align:center; padding:6rem 2rem; background:#5E00CF; color:#fff; }
        .error404 .code{ font-size:clamp(8rem,22vw,18rem); font-weight:700; line-height:.9; letter-spacing:-.03em; }
        .error404 h1{ font-size:clamp(2rem,4vw,3.2rem); margin:1rem 0 .6rem; font-weight:600; }
        .error404 p{ font-size:1.6rem; opacity:.85; margin:0 0 2.6rem; }
        .error404 a.home{ display:inline-block; background:#FFCB45; color:#1c1340; font-weight:600; font-size:1.5rem; padding:1.3rem 3rem; border-radius:999px; text-decoration:none; transition:transform .25s, filter .25s; }
        .error404 a.home:hover{ filter:brightness(1.05); }
      `}</style>
      {LOCALES.map((locale) => (
        <NotFoundVersion key={locale} locale={locale} />
      ))}
    </div>
  )
}

async function NotFoundVersion({ locale }: { locale: Locale }) {
  const t = makeT(locale)
  return (
    <div className={`nf-${locale}`} lang={locale}>
      <HeaderServer locale={locale} />
      <section className="error404">
        <div>
          <div className="code">404</div>
          <h1>{t('Сторінку не знайдено')}</h1>
          <p>{t('Можливо, сторінку переміщено або вона більше не існує.')}</p>
          <Link className="home" href={localeHref('/', locale)}>
            {t('На головну')}
          </Link>
        </div>
      </section>
      <Footer locale={locale} />
    </div>
  )
}
