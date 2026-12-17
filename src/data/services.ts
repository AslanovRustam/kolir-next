// Сторінки послуг (/services і /services/[slug]). Чернетка текстів від клієнта
// (17.12.2026), каркас з 11 блоків — за ТЗ «Kolir | Website - services pages».
// UA-тексти — в об'єктах нижче, EN — у словнику EN наприкінці файлу
// (localizeService / localizeHub).
//
// Блок 7 (ціни і терміни) на всіх сторінках приховано за рішенням клієнта.
// Блок 8 (відгук) — лише де є відгук саме про цю послугу; ім'я шукаємо серед
// відгуків CMS (global home-testimonials), тексти не дублюємо.

export type ServiceSlug = 'positioning' | 'identity' | 'graphic-design' | 'web-design' | 'motion-design'

export type Card = { title: string; text: string }
export type Step = { title: string; time?: string; text: string }
export type Faq = { q: string; a: string }
export type Link = { label: string; href: string }

export type ServiceMeta = {
  title: string
  description: string
  h1: string
  /** Коротка назва для крихт і карток. */
  name: string
}

export type Service = {
  slug: ServiceSlug
  meta: { uk: ServiceMeta; en: ServiceMeta }
  /** Рядок для блоку «Інші послуги» і карток на /services. */
  short: string
  hubText: string
  lead: string
  primary: Link
  included: Card[]
  scenarios: Card[]
  steps: Step[]
  stepsTotal?: string
  /** Id кейсів з data/cases.ts. Порожньо → блок кейсів приховано. */
  cases: string[]
  /** Фільтр портфоліо для «Усі кейси» (#hash, див. PortfolioListing). */
  casesFilter?: string
  /** Імена авторів відгуків з CMS. Порожньо → блок 8 приховано. */
  reviews: string[]
  faq: Faq[]
  /** Кнопки в блоці 11. */
  cta: Link[]
}

export const SERVICES: Service[] = [
  {
    slug: 'positioning',
    meta: {
      uk: {
        title: 'Позиціонування бренду і стратегія бренду',
        description:
          'Визначимо, хто ви, для кого і чим відрізняєтесь. Дослідження ринку, платформа бренду, голос, ключові меседжі і назва, коли вона потрібна.',
        h1: 'Позиціонування бренду: чому обирають саме вас',
        name: 'Позиціонування брендів',
      },
      en: {
        title: 'Brand Positioning and Strategy',
        description:
          'We define who you are, who you serve and why you are different: market research, brand platform, voice, key messages and naming when needed.',
        h1: 'Brand positioning: why people choose you',
        name: 'Brand Positioning',
      },
    },
    short: 'Хто ви, для кого і чим відрізняєтесь, і назва, коли вона потрібна.',
    hubText: 'Визначаємо, хто ви, для кого і чим відрізняєтесь, а за потреби даємо бренду назву.',
    lead: 'Чітко пояснюємо, хто ви, для кого і чим відрізняєтесь, щоб бренд обирали свідомо. Досліджуємо ринок і аудиторію, формулюємо позицію і даємо команді слова, якими про неї говорити.',
    // Брифу для позиціонування ще нема — ведемо на форму контактів унизу сторінки.
    primary: { label: 'Обговорити задачу', href: '#contact' },
    included: [
      { title: 'Дослідження ринку й аудиторії', text: 'Дивимось, що пропонують конкуренти і чого насправді хочуть ваші клієнти.' },
      { title: 'Позиціонування', text: 'Коротко формулюємо, для кого бренд і чим він кращий за альтернативи.' },
      { title: 'Місія і цінності', text: 'Навіщо бренд існує і на що спирається в рішеннях.' },
      { title: 'Голос бренду', text: 'Як бренд говорить: тон, слова, чого уникаємо.' },
      { title: 'Ключові меседжі', text: 'Що кажемо різним аудиторіям і в яких каналах.' },
      { title: 'Комунікаційна платформа', text: 'Одна основа для сайту, соцмереж, реклами і продажів.' },
      { title: 'Сторітелінг', text: 'Історія бренду, яку легко переказати.' },
      { title: 'Неймінг, коли потрібна назва', text: 'Варіанти з поясненнями, перевірка доменів і соцмереж.' },
    ],
    scenarios: [
      { title: 'Запуск нового бренду', text: 'Спершу визначаємо позицію, потім назву, логотип і сайт. Так усе працює на одну ідею.' },
      { title: 'Ребрендинг', text: 'Компанія виросла, а бренд досі розповідає про те, якою вона була.' },
      { title: 'Вихід на новий ринок', text: 'Перевіряємо, як позиція, меседжі й назва звучать для нової аудиторії та іншою мовою.' },
      { title: 'Бренд губиться серед конкурентів', text: 'Шукаємо відмінність, яку клієнти помітять і запам’ятають.' },
    ],
    steps: [
      { title: 'Бриф', time: '1–2 дні', text: 'Розбираємось у бізнесі, аудиторії і планах.' },
      { title: 'Дослідження', time: '1–2 тижні', text: 'Ринок, конкуренти, розмови з командою і клієнтами.' },
      { title: 'Стратегічна сесія', time: '1 день', text: 'Разом з вами обираємо напрям позиціонування.' },
      { title: 'Платформа бренду', time: '1–2 тижні', text: 'Позиціонування, місія, цінності, голос, меседжі. Назва, якщо вона входить у задачу.' },
      { title: 'Презентація і передача', time: '2–3 дні', text: 'Документ, з яким працюватимуть команда, дизайнери й підрядники.' },
    ],
    stepsTotal: 'Загалом близько 4–6 тижнів, з неймінгом довше.',
    // «МурМурчик» і платформи для Міноборони в портфоліо сайту поки нема.
    cases: [],
    reviews: [],
    faq: [
      { q: 'Чим позиціонування відрізняється від айдентики?', a: 'Позиціонування визначає, що бренд каже і кому. Айдентика показує це візуально: логотипом, кольорами, шрифтами. Спершу зміст, потім форма, тому позиціонування зазвичай іде першим.' },
      { q: 'Ви придумуєте назви?', a: 'Так, якщо бренду потрібна нова назва або стара заважає. Назву шукаємо після позиціонування, щоб вона передавала вже визначену ідею. Перевіряємо домени, соцмережі і робимо попередню перевірку торговельної марки.' },
      { q: 'Що я отримаю в результаті?', a: 'Документ платформи бренду: позиціонування, місія, цінності, голос, ключові меседжі і приклади текстів. Його можна передати дизайнерам, маркетологам і відділу продажів.' },
      { q: 'Можна замовити позиціонування разом з айдентикою і сайтом?', a: 'Так, і це найзручніше: одна команда веде бренд від ідеї до запуску. Дивіться сторінки «Візуальна айдентика» і «Вебдизайн».' },
    ],
    cta: [{ label: 'Обговорити задачу', href: '#contact' }],
  },
  {
    slug: 'identity',
    meta: {
      uk: {
        title: 'Розробка логотипу і фірмового стилю',
        description:
          'Логотип, кольори, шрифти і брендбук, які працюють на сайті, в соцмережах і на друці. Дивіться кейси і заповніть бриф.',
        h1: 'Візуальна айдентика: логотип і фірмовий стиль',
        name: 'Візуальна айдентика',
      },
      en: {
        title: 'Logo Design & Visual Identity',
        description:
          'Logo, colours, typography and a brand book that work on the website, in social media and in print. See the case studies and fill in the brief.',
        h1: 'Visual identity and logo design',
        name: 'Visual Identity',
      },
    },
    short: 'Логотип і система, що працює на кожному носії.',
    hubText: 'Логотип, кольори, шрифти і правила, щоб бренд виглядав однаково впевнено всюди.',
    lead: 'Логотип — це лише початок. Створюємо систему: знак, кольори, шрифти і правила, щоб бренд виглядав однаково впевнено на сайті, в соцмережах, на упаковці й на шевроні.',
    primary: { label: 'Заповнити бриф', href: '/brief/logobook' },
    included: [
      { title: 'Логотип', text: 'Знак і написання, що читаються і в іконці застосунку, і на білборді.' },
      { title: 'Палітра', text: 'Основні й допоміжні кольори з кодами для екрана і друку.' },
      { title: 'Шрифти', text: 'Пара шрифтів для заголовків і тексту з правилами використання.' },
      { title: 'Графічні елементи', text: 'Патерни, іконки, форми, які роблять стиль впізнаваним без логотипа.' },
      { title: 'Логобук', text: 'Базовий набір правил для старту: логотип, кольори і шрифти.' },
      { title: 'Брендбук', text: 'Повна система: правила, приклади, заборонені варіанти.' },
      { title: 'Носії', text: 'Візитки, соцмережі, мерч, вивіски, шеврони.' },
    ],
    scenarios: [
      { title: 'Запускаєте бізнес', text: 'Потрібен образ, з яким не соромно вийти до клієнтів та інвесторів і який не доведеться міняти через рік.' },
      { title: 'Бренд виріс, а логотип ні', text: 'Компанія вже інша, а лого лишилось зі старту. Оновлюємо, зберігаючи те, що впізнають клієнти.' },
      { title: 'Злиття або нова лінійка', text: 'Потрібно зібрати кілька брендів в одну систему або виділити новий напрям.' },
      { title: 'Військовий підрозділ чи громадська ініціатива', text: 'Символіка, шеврони і сайт, що об’єднують людей і викликають довіру. Маємо такий досвід: 252 ОШБ, Перший медичний батальйон, First International Legion.' },
    ],
    steps: [
      { title: 'Бриф', time: '1–2 дні', text: 'Цілі, аудиторія, конкуренти, побажання.' },
      { title: 'Дослідження і мудборд', time: '3–5 днів', text: 'Визначаємо візуальний напрям.' },
      { title: 'Концепції логотипу', time: '1–2 тижні', text: 'Показуємо кілька варіантів з поясненнями.' },
      { title: 'Доопрацювання', time: 'близько тижня', text: 'Доводимо обраний варіант.' },
      { title: 'Система і брендбук', time: '1–2 тижні', text: 'Кольори, шрифти, графіка, носії, правила.' },
      { title: 'Передача', time: '1–2 дні', text: 'Усі файли у потрібних форматах.' },
    ],
    stepsTotal: 'Загалом від 4 тижнів.',
    cases: ['vyriy', '252b', 'med-bat', 'hc', 'nakotne', 'cqc'],
    casesFilter: 'branding',
    reviews: ['Віген'],
    faq: [
      { q: 'Чим логобук відрізняється від брендбука?', a: 'Логобук містить основу: логотип, кольори, шрифти і базові правила. Його вистачає для старту. Брендбук описує всю систему: графічні елементи, носії, приклади і заборонені варіанти. Він потрібен, коли з брендом працює багато людей і підрядників.' },
      { q: 'Скільки концепцій логотипу ви показуєте?', a: 'На етапі концепцій показуємо кілька різних напрямів, кожен з поясненням ідеї і прикладами на носіях. Обраний доводимо до фіналу.' },
      { q: 'Скільки правок входить?', a: 'Кількість кіл правок фіксуємо в оцінці до старту, зазвичай до 3 ітерацій. Цього вистачає, бо ключові рішення ми погоджуємо на кожному етапі.' },
      { q: 'У яких форматах ви передаєте файли?', a: 'Векторні файли для друку, растрові для екрана, версії для світлого і темного фону. Усе структуровано, щоб ваша команда знайшла потрібне за хвилину.' },
      { q: 'Чи можна замовити лише логотип?', a: 'Так. Але радимо хоча б логобук: без кольорів і шрифтів кожен новий носій виглядатиме інакше, і бренд швидко розмиється.' },
      { q: 'Що впливає на вартість?', a: 'Кількість концепцій, склад брендбука і кількість носіїв. Після брифу надсилаємо оцінку з переліком робіт і строками.' },
    ],
    cta: [
      { label: 'Заповнити бриф на логобук', href: '/brief/logobook' },
      { label: 'Бриф на брендбук', href: '/brief/brandbook' },
    ],
  },
  {
    slug: 'graphic-design',
    meta: {
      uk: {
        title: 'Графічний дизайн для бізнесу: банери, презентації, поліграфія',
        description:
          'Банери, рекламні креативи, презентації, друк і пакування в одному стилі з вашим брендом. Заповніть бриф.',
        h1: 'Графічний дизайн для бізнесу',
        name: 'Графічний дизайн',
      },
      en: {
        title: 'Graphic Design Services for Brands',
        description:
          'Banners, ad creatives, presentations, print and packaging in one style with your brand. Fill in the brief.',
        h1: 'Graphic design for brands',
        name: 'Graphic Design',
      },
    },
    short: 'Банери, презентації і друк в одному стилі.',
    hubText: 'Банери, креативи, презентації і друк, що говорять мовою вашого бренду.',
    lead: 'Кожен банер, презентація чи листівка або підсилює бренд, або розмиває його. Робимо матеріали, що говорять однією мовою і доводять людину до дії.',
    primary: { label: 'Заповнити бриф', href: '/brief/banner' },
    included: [
      { title: 'Банери і креативи', text: 'Серії під рекламні мережі й соцмережі в усіх потрібних форматах.' },
      { title: 'Дизайн для соцмереж', text: 'Шаблони постів і сторіз, обкладинки, хайлайти.' },
      { title: 'Презентації', text: 'Для інвесторів, продажів і виступів: зрозуміла структура і чистий дизайн.' },
      { title: 'Поліграфія', text: 'Візитки, листівки, буклети, файли, готові до друку.' },
      { title: 'Пакування й етикетки', text: 'Від ідеї до макета для виробництва.' },
      { title: 'Видавничий дизайн', text: 'Книги, журнали, спецпроєкти.' },
    ],
    scenarios: [
      { title: 'Рекламна кампанія', text: 'Потрібна серія креативів під різні формати і майданчики, і всі мають виглядати як одна кампанія.' },
      { title: 'Запуск продукту', text: 'Презентація, банери, пакування і пости до однієї дати.' },
      { title: 'Постійний дизайн-підрядник', text: 'Беремо на себе потік задач, щоб ваш маркетинг не чекав на дизайн.' },
      { title: 'Книга чи спецпроєкт', text: 'Верстка й оформлення, де важлива кожна сторінка, як у проєкті «15 кроків до єдності» і для Буковеля.' },
    ],
    steps: [
      { title: 'Бриф', time: '1 день', text: 'Задача, формати, дедлайн.' },
      { title: 'Ключовий візуал', time: '3–5 днів', text: 'Концепція, на якій тримається вся серія.' },
      { title: 'Адаптації', time: '2–5 днів', text: 'Розкладаємо на всі потрібні формати.' },
      { title: 'Підготовка до друку чи запуску', time: '1–2 дні', text: 'Перевірка і передача файлів.' },
    ],
    stepsTotal: 'Загалом від 1 тижня.',
    // Лакталіс і Буковель у портфоліо сайту поки нема.
    cases: ['15-krokiv', 'mits', 'kylon'],
    reviews: ['MADDATA Agency'],
    faq: [
      { q: 'Чи робите разові задачі?', a: 'Так, можна замовити один банер чи одну презентацію. Для регулярного потоку задач зручніше домовитись про постійну співпрацю.' },
      { q: 'Чи можете працювати в нашому стилі, якщо його робили не ви?', a: 'Так. Вивчаємо ваш брендбук і робимо матеріали за ним. Якщо брендбука нема, допоможемо зафіксувати базові правила, щоб усе було послідовно.' },
      { q: 'Чи готуєте файли до друку?', a: 'Так. Готуємо макети з урахуванням вимог друкарні: вильоти, колірна модель, роздільна здатність. Якщо потрібно, спілкуємося з друкарнею напряму.' },
      { q: 'Чи адаптуєте креативи під усі формати?', a: 'Так. Після погодження ключового візуалу розкладаємо його на всі формати, які потрібні для кампанії.' },
      { q: 'Що впливає на вартість?', a: 'Кількість макетів і форматів, складність ілюстрацій і терміни. Після брифу надсилаємо оцінку.' },
    ],
    cta: [{ label: 'Заповнити бриф', href: '/brief/banner' }],
  },
  {
    slug: 'web-design',
    meta: {
      uk: {
        title: 'Розробка і дизайн сайтів для бізнесу',
        description:
          'Корпоративні сайти й лендінги: структура, дизайн, адаптив, анімації і розробка. Сайт, що продає і виглядає як ваш бренд.',
        h1: 'Вебдизайн і розробка сайтів',
        name: 'Вебдизайн',
      },
      en: {
        title: 'Website Design & Development',
        description:
          'Corporate websites and landing pages: structure, design, responsive layout, animation and development. A site that sells and looks like your brand.',
        h1: 'Website design and development',
        name: 'Web Design',
      },
    },
    short: 'Сайт, що продає і виглядає як ваш бренд.',
    hubText: 'Сайти й лендінги від структури до запуску, які пояснюють і продають.',
    lead: 'Сайт — це місце, де бренд зустрічає клієнта. Проєктуємо структуру, дизайн і анімації, а потім запускаємо, щоб людині було зрозуміло, а бізнесу вигідно.',
    primary: { label: 'Заповнити бриф', href: '/brief/website' },
    included: [
      { title: 'Структура і прототип', text: 'Визначаємо, що і в якому порядку бачить відвідувач.' },
      { title: 'UI-дизайн', text: 'Сторінки у стилі вашого бренду.' },
      { title: 'Адаптив', text: 'Сайт зручний на телефоні так само, як на ноутбуці.' },
      { title: 'Анімації', text: 'Рух, що веде увагу, а не відволікає.' },
      { title: 'Розробка', text: 'На WordPress, власному рішенні або з AI-автоматизацією.' },
      { title: 'Базове SEO', text: 'Структура заголовків, мета-теги, швидкість.' },
      { title: 'Лендінги', text: 'Одна сторінка під одну мету: продаж, реєстрація, заявка.' },
    ],
    scenarios: [
      { title: 'Перший сайт', text: 'Бізнес працює, а показати в інтернеті нема що. Робимо сайт, який пояснює, хто ви і чому вам варто довіряти.' },
      { title: 'Редизайн', text: 'Сайт застарів, повільний або не дає заявок. Переробляємо структуру і дизайн, зберігаючи те, що працює.' },
      { title: 'Лендінг під кампанію', text: 'Сторінка під рекламу, подію чи запуск продукту, де все веде до однієї дії.' },
      { title: 'Продукт чи застосунок', text: 'UX/UI для сервісів і платформ, як у проєктах Strichka, ICE Dating, Education LMS.' },
    ],
    steps: [
      { title: 'Бриф і аналітика', time: '2–3 дні', text: 'Цілі, аудиторія, конкуренти.' },
      { title: 'Структура і прототип', time: 'близько тижня', text: 'Карта сторінок і чорновий макет.' },
      { title: 'Дизайн', time: '2–3 тижні', text: 'Головна, потім решта сторінок і адаптив.' },
      { title: 'Розробка', time: '2–4 тижні', text: 'Верстка, анімації, підключення форм.' },
      { title: 'Тест і запуск', time: '3–5 днів', text: 'Перевірка на пристроях, публікація.' },
    ],
    stepsTotal: 'Лендінг загалом від 3 тижнів, корпоративний сайт від 6.',
    cases: ['strichka', 'vyriy', 'hc', 'sls', 'citf', 'ice-dating'],
    casesFilter: 'web',
    reviews: ['Juli Bela', 'Віген'],
    faq: [
      { q: 'Скільки часу займає сайт?', a: 'Лендінг зазвичай займає від 3 тижнів, багатосторінковий сайт від 6. Точні строки називаємо після брифу, бо вони залежать від кількості сторінок, анімацій і того, наскільки готові тексти.' },
      { q: 'Хто пише тексти?', a: 'Можемо працювати з вашими текстами або підготувати їх самі. Структуру сторінок і заголовки проєктуємо в будь-якому разі, бо від них залежить, чи зрозуміють сайт.' },
      { q: 'Чи зможу я сам редагувати сайт?', a: 'Так. Можемо зробити власну адмін-панель або підключити готову CMS на кшталт WordPress. Перед запуском показуємо, як оновлювати контент.' },
      { q: 'Чи робите лише дизайн без розробки?', a: 'Так. Передаємо макети у Figma з анімаціями і поясненнями для вашого розробника.' },
      { q: 'Чи займаєтесь SEO?', a: 'На етапі розробки закладаємо базу: структуру заголовків, мета-теги, швидкість і адаптив. Повноцінне просування — це окрема послуга.' },
      { q: 'Що впливає на вартість?', a: 'Кількість сторінок і унікальних шаблонів, анімації, інтеграції і мовні версії. Після брифу надсилаємо оцінку.' },
    ],
    cta: [
      { label: 'Заповнити бриф на сайт', href: '/brief/website' },
      { label: 'Бриф на лендінг', href: '/brief/landing-page' },
    ],
  },
  {
    slug: 'motion-design',
    meta: {
      uk: {
        title: 'Моушн-дизайн: анімація логотипу і рекламні відео',
        description:
          'Анімація логотипу, промо-ролики, анімація для сайтів і соцмереж, playable-реклама. Подивіться кейси і заповніть бриф.',
        h1: 'Моушн-дизайн для брендів',
        name: 'Моушн-дизайн',
      },
      en: {
        title: 'Motion Design & Brand Animation',
        description:
          'Logo animation, promo videos, animation for websites and social media, playable ads. See the case studies and fill in the brief.',
        h1: 'Motion design for brands',
        name: 'Motion Design',
      },
    },
    short: 'Анімація і відео, які дають бренду рух.',
    hubText: 'Анімація логотипу, промо-ролики і playable-реклама, що запам’ятовуються з перших секунд.',
    lead: 'Рух помічають раніше за статику. Оживляємо логотипи, робимо промо-ролики й анімацію для сайтів і реклами, щоб бренд запам’ятовувався з перших секунд.',
    primary: { label: 'Заповнити бриф', href: '/brief/video' },
    included: [
      { title: 'Анімація логотипу', text: 'Короткий ролик-підпис для відео, сайту і презентацій.' },
      { title: 'Промо- і рекламні ролики', text: 'Від сценарію до готового відео під потрібні майданчики.' },
      { title: 'Анімація для соцмереж', text: 'Пости, сторіз і шаблони, які легко оновлювати.' },
      { title: 'Анімація для сайтів і застосунків', text: 'Мікровзаємодії та переходи.' },
      { title: 'Playable ads', text: 'Інтерактивна реклама для мобільних застосунків та ігор.' },
      { title: 'Генеративні візуали', text: 'Відео з використанням генеративних інструментів, як у кейсах «ЗАЗ 968» і «Серце України».' },
    ],
    scenarios: [
      { title: 'Запуск продукту', text: 'Ролик, що за 15–30 секунд пояснює, що це і навіщо.' },
      { title: 'Контент для соцмереж', text: 'Анімовані шаблони, щоб стрічка виглядала живо і впізнавано.' },
      { title: 'Реклама в застосунках', text: 'Playable ads, які дають спробувати продукт ще до встановлення.' },
      { title: 'Кампанія з характером', text: 'Нестандартні візуали, що виділяють бренд серед схожої реклами.' },
    ],
    steps: [
      { title: 'Бриф', time: '1–2 дні', text: 'Мета, майданчики, тривалість.' },
      { title: 'Сценарій і сторіборд', time: '3–5 днів', text: 'Що і в якому порядку відбувається.' },
      { title: 'Стилфрейми', time: '3–5 днів', text: 'Ключові кадри у фінальному стилі.' },
      { title: 'Анімація', time: '1–3 тижні', text: 'Збираємо ролик.' },
      { title: 'Звук і адаптації', time: '2–3 дні', text: 'Музика, формати під майданчики.' },
    ],
    stepsTotal: 'Загалом від 2 тижнів.',
    cases: ['kylon', 'mits', 'zaz', 'planty', 'dotpay', 'citf'],
    casesFilter: 'motion',
    reviews: [],
    faq: [
      { q: 'Якої тривалості ролики ви робите?', a: 'Від анімації логотипу на кілька секунд до промо-ролика на хвилину і більше. Для реклами в соцмережах радимо 15–30 секунд: так ролик додивляться до кінця.' },
      { q: 'Чи робите звук і озвучку?', a: 'Підбираємо музику і звукові ефекти.' },
      { q: 'Що таке playable ads?', a: 'Це інтерактивна міні-реклама, у якій людина може коротко спробувати гру чи застосунок прямо в рекламному блоці. Вона дає більше залучення, ніж звичайне відео.' },
      { q: 'Чи можна анімувати логотип, якщо його робили не ви?', a: 'Так. Нам знадобиться векторний файл логотипа і, якщо є, брендбук, щоб анімація відповідала стилю.' },
      { q: 'Що впливає на вартість?', a: 'Тривалість, складність анімації, 2D чи 3D, кількість форматів і звук. Після брифу надсилаємо оцінку.' },
    ],
    cta: [
      { label: 'Заповнити бриф на відео', href: '/brief/video' },
      { label: 'Бриф на playable', href: '/brief/playable' },
    ],
  },
]

export const getService = (slug: string) => SERVICES.find((s) => s.slug === slug)

// ── Загальна сторінка /services ──────────────────────────────────────────────
export const HUB = {
  meta: {
    uk: {
      // Бренд уже в title → absoluteTitle (без суфікса «| Kolir»).
      title: 'Послуги брендингової агенції Kolir: позиціонування, айдентика, вебдизайн',
      description:
        'Kolir створює позиціонування, айдентику, сайти й анімацію для брендів, що зростають. 250+ проєктів, 10+ років досвіду. Оберіть послугу і заповніть бриф.',
      h1: 'Послуги брендингової агенції',
      name: 'Послуги',
    },
    en: {
      title: 'Branding Agency Services: Positioning, Identity, Web Design | Kolir',
      description:
        'Kolir builds positioning, visual identity, websites and motion for growing brands. 250+ projects, 10+ years of experience. Pick a service and fill in the brief.',
      h1: 'Branding agency services',
      name: 'Services',
    },
  },
  lead: 'Від стратегії до сайту й анімації. Робимо бренд цілісним: одна ідея і одна мова на кожному носії. Оберіть послугу або розкажіть про задачу, а ми підкажемо, з чого почати.',
  stats: [
    { num: '10+', label: 'років на ринку' },
    { num: '250+', label: 'реалізованих проєктів' },
    { num: '80+', label: 'брендів по світу' },
    { num: '15', label: 'країн-клієнтів' },
  ],
  scenarios: [
    { title: 'Запускаєте бізнес', text: 'Потрібно все з нуля: назва, логотип, сайт. Збираємо бренд як одну систему, щоб не переробляти через пів року.' },
    { title: 'Бренд виріс, а образ ні', text: 'Логотип і сайт залишились зі старту і вже не відповідають рівню компанії. Оновлюємо, зберігаючи те, що впізнають клієнти.' },
    { title: 'Виходите на новий ринок', text: 'Перевіряємо, як назва і стиль сприймаються в іншій країні, і адаптуємо бренд під нову аудиторію.' },
    { title: 'Потрібен постійний підрядник', text: 'Беремо на себе дизайн для реклами, соцмереж і сайту, щоб усе виглядало послідовно.' },
  ] as Card[],
  steps: [
    { title: 'Бриф і знайомство', time: '1–2 дні', text: 'Розбираємось у бізнесі, цілях і обмеженнях.' },
    { title: 'Дослідження', time: '3–5 днів', text: 'Ринок, конкуренти, аудиторія. Формуємо гіпотези.' },
    { title: 'Концепція', time: '1–2 тижні', text: 'Показуємо напрям і пояснюємо, чому саме він.' },
    { title: 'Розробка', time: 'від 2 тижнів', text: 'Доводимо обране рішення до деталей.' },
    { title: 'Передача і супровід', text: 'Віддаємо файли й правила, допомагаємо з запуском.' },
  ] as Step[],
  cases: ['vyriy', 'strichka', 'med-bat', 'mits', 'hc', 'citf'],
  reviews: ['Будь у Курсі'],
  faq: [
    { q: 'Чи працюєте з клієнтами з інших міст і країн?', a: 'Так. Наш офіс в Одесі, але працюємо дистанційно з клієнтами з 15 країн. Зустрічі проводимо онлайн, а всі матеріали й погодження ведемо в спільних документах.' },
    { q: 'Скільки коштують ваші послуги?', a: 'Ціна залежить від обсягу: кількості носіїв, сторінок, концепцій і термінів. Після брифу ми надсилаємо оцінку з переліком робіт і строками, щоб ви бачили, за що платите.' },
    { q: 'Що потрібно від нас для старту?', a: 'Заповнений бриф, контактна особа, яка ухвалює рішення, і матеріали, що вже є: логотип, тексти, приклади, які подобаються. Решту з’ясуємо на першій зустрічі.' },
  ] as Faq[],
  briefs: [
    { label: 'Логобук', href: '/brief/logobook' },
    { label: 'Брендбук', href: '/brief/brandbook' },
    { label: 'Сайт', href: '/brief/website' },
    { label: 'Лендінг', href: '/brief/landing-page' },
    { label: 'Відео', href: '/brief/video' },
    { label: 'Банери', href: '/brief/banner' },
    { label: 'Playable', href: '/brief/playable' },
  ] as Link[],
}

/** Порядок карток на головній (CMS home-services) → сторінки послуг. */
export const HOME_CARD_SLUGS: ServiceSlug[] = ['positioning', 'identity', 'graphic-design', 'web-design', 'motion-design']

// ── Англійські тексти ────────────────────────────────────────────────────────
// Той самий порядок карток / етапів / питань, що в UA. Мета і H1 — у meta.en.
type ServiceText = {
  short: string
  hubText: string
  lead: string
  primaryLabel: string
  included: Card[]
  scenarios: Card[]
  steps: Step[]
  stepsTotal?: string
  faq: Faq[]
  ctaLabels: string[]
}

const EN: Record<ServiceSlug, ServiceText> = {
  positioning: {
    short: 'Who you are, who you serve and how you differ, plus a name when you need one.',
    hubText: 'We define who you are, who you serve and how you differ, and give the brand a name if it needs one.',
    lead: 'We explain clearly who you are, who you serve and how you differ, so people choose your brand on purpose. We research the market and the audience, put your position into words and give your team the language to talk about it.',
    primaryLabel: 'Discuss your project',
    included: [
      { title: 'Market and audience research', text: 'We look at what competitors offer and what your customers actually want.' },
      { title: 'Positioning', text: 'A short statement of who the brand is for and why it beats the alternatives.' },
      { title: 'Mission and values', text: 'Why the brand exists and what guides its decisions.' },
      { title: 'Brand voice', text: 'How the brand speaks: tone, words, and what to avoid.' },
      { title: 'Key messages', text: 'What we say to each audience and in which channels.' },
      { title: 'Communication platform', text: 'One foundation for the website, social media, ads and sales.' },
      { title: 'Storytelling', text: 'A brand story that is easy to retell.' },
      { title: 'Naming, when you need a name', text: 'Options with a rationale, plus domain and social handle checks.' },
    ],
    scenarios: [
      { title: 'Launching a new brand', text: 'First we define the position, then the name, logo and website, so everything works toward one idea.' },
      { title: 'Rebranding', text: 'The company has grown, but the brand still describes what it used to be.' },
      { title: 'Entering a new market', text: 'We test how your position, messages and name sound to a new audience and in another language.' },
      { title: 'Lost among competitors', text: 'We find the difference customers will notice and remember.' },
    ],
    steps: [
      { title: 'Brief', time: '1–2 days', text: 'We get to know your business, audience and plans.' },
      { title: 'Research', time: '1–2 weeks', text: 'Market, competitors, interviews with your team and customers.' },
      { title: 'Strategy session', time: '1 day', text: 'Together we choose the positioning direction.' },
      { title: 'Brand platform', time: '1–2 weeks', text: 'Positioning, mission, values, voice, messages. Plus a name if it is part of the task.' },
      { title: 'Presentation and handover', time: '2–3 days', text: 'A document your team, designers and contractors will work from.' },
    ],
    stepsTotal: 'About 4–6 weeks in total, longer with naming.',
    faq: [
      { q: 'How is positioning different from visual identity?', a: 'Positioning defines what the brand says and to whom. Visual identity expresses it through the logo, colours and typography. Meaning comes before form, so positioning usually goes first.' },
      { q: 'Do you come up with names?', a: 'Yes, if the brand needs a new name or the current one holds it back. We look for a name after positioning, so it carries an idea that is already defined. We check domains and social handles and run a preliminary trademark search.' },
      { q: 'What do I get at the end?', a: 'A brand platform document: positioning, mission, values, voice, key messages and sample copy. You can hand it to designers, marketers and your sales team.' },
      { q: 'Can I order positioning together with identity and a website?', a: 'Yes, and it is the most convenient option: one team takes the brand from idea to launch. See the Visual Identity and Web Design pages.' },
    ],
    ctaLabels: ['Discuss your project'],
  },
  identity: {
    short: 'A logo and a system that works on every touchpoint.',
    hubText: 'Logo, colours, typography and rules, so the brand looks equally confident everywhere.',
    lead: 'A logo is only the start. We build a system: mark, colours, typography and rules, so the brand looks equally confident on the website, in social media, on packaging and on a military patch.',
    primaryLabel: 'Fill in the brief',
    included: [
      { title: 'Logo', text: 'A mark and wordmark that read well both as an app icon and on a billboard.' },
      { title: 'Colour palette', text: 'Primary and secondary colours with codes for screen and print.' },
      { title: 'Typography', text: 'A pair of typefaces for headings and body text, with usage rules.' },
      { title: 'Graphic elements', text: 'Patterns, icons and shapes that make the style recognisable even without the logo.' },
      { title: 'Logobook', text: 'A basic rule set to get started: logo, colours and typography.' },
      { title: 'Brand book', text: 'The complete system: rules, examples and incorrect uses.' },
      { title: 'Applications', text: 'Business cards, social media, merch, signage, patches.' },
    ],
    scenarios: [
      { title: 'Starting a business', text: 'You need an image you can confidently show clients and investors, and won’t have to replace in a year.' },
      { title: 'The brand has grown, the logo hasn’t', text: 'The company has changed, but the logo is still from day one. We update it and keep what customers recognise.' },
      { title: 'Merger or new product line', text: 'Several brands need to become one system, or a new line needs its own identity.' },
      { title: 'Military unit or civic initiative', text: 'Symbols, patches and a website that bring people together and build trust. We have done this for the 252nd Assault Battalion, the First Medical Battalion and the First International Legion.' },
    ],
    steps: [
      { title: 'Brief', time: '1–2 days', text: 'Goals, audience, competitors, preferences.' },
      { title: 'Research and moodboard', time: '3–5 days', text: 'We set the visual direction.' },
      { title: 'Logo concepts', time: '1–2 weeks', text: 'We present several options and explain each one.' },
      { title: 'Refinement', time: 'about a week', text: 'We polish the chosen option.' },
      { title: 'System and brand book', time: '1–2 weeks', text: 'Colours, typography, graphics, applications, rules.' },
      { title: 'Handover', time: '1–2 days', text: 'All files in the formats you need.' },
    ],
    stepsTotal: 'From 4 weeks in total.',
    faq: [
      { q: 'What is the difference between a logobook and a brand book?', a: 'A logobook covers the basics: logo, colours, typography and core rules. It is enough to get started. A brand book describes the whole system: graphic elements, applications, examples and incorrect uses. You need one when many people and contractors work with the brand.' },
      { q: 'How many logo concepts do you show?', a: 'At the concept stage we present several distinct directions, each with the idea explained and shown in use. We then take the chosen one to the final version.' },
      { q: 'How many revisions are included?', a: 'We agree the number of revision rounds in the estimate before we start, usually up to 3. That is enough, because we sign off key decisions at every stage.' },
      { q: 'What file formats do you deliver?', a: 'Vector files for print, raster files for screens, versions for light and dark backgrounds. Everything is organised so your team can find what they need in a minute.' },
      { q: 'Can I order just a logo?', a: 'Yes. But we recommend at least a logobook: without set colours and typography every new item will look different, and the brand will quickly blur.' },
      { q: 'What affects the price?', a: 'The number of concepts, the scope of the brand book and the number of applications. After the brief we send an estimate with the list of work and timelines.' },
    ],
    ctaLabels: ['Fill in the logobook brief', 'Brand book brief'],
  },
  'graphic-design': {
    short: 'Banners, presentations and print in one style.',
    hubText: 'Banners, creatives, presentations and print that speak your brand’s language.',
    lead: 'Every banner, presentation or flyer either strengthens your brand or dilutes it. We create materials that speak one language and move people to act.',
    primaryLabel: 'Fill in the brief',
    included: [
      { title: 'Banners and ad creatives', text: 'Series for ad networks and social media in every format you need.' },
      { title: 'Social media design', text: 'Post and story templates, covers, highlights.' },
      { title: 'Presentations', text: 'For investors, sales and talks: a clear structure and clean design.' },
      { title: 'Print', text: 'Business cards, flyers, brochures, print-ready files.' },
      { title: 'Packaging and labels', text: 'From idea to production-ready artwork.' },
      { title: 'Editorial design', text: 'Books, magazines, special projects.' },
    ],
    scenarios: [
      { title: 'Ad campaign', text: 'You need a series of creatives for different formats and platforms, and they all have to look like one campaign.' },
      { title: 'Product launch', text: 'Presentation, banners, packaging and posts, all ready by one date.' },
      { title: 'An ongoing design partner', text: 'We take on the flow of tasks so your marketing never waits for design.' },
      { title: 'A book or special project', text: 'Layout and design where every page matters, as in “15 Steps to Unity” and our work for Bukovel.' },
    ],
    steps: [
      { title: 'Brief', time: '1 day', text: 'Task, formats, deadline.' },
      { title: 'Key visual', time: '3–5 days', text: 'The concept the whole series rests on.' },
      { title: 'Adaptations', time: '2–5 days', text: 'We roll it out to every format you need.' },
      { title: 'Print or launch prep', time: '1–2 days', text: 'Final checks and file handover.' },
    ],
    stepsTotal: 'From 1 week in total.',
    faq: [
      { q: 'Do you take one-off tasks?', a: 'Yes, you can order a single banner or one presentation. For a regular flow of tasks, an ongoing partnership is more convenient.' },
      { q: 'Can you work in our style if you didn’t create it?', a: 'Yes. We study your brand book and design to it. If there is no brand book, we will help you set down basic rules so everything stays consistent.' },
      { q: 'Do you prepare files for print?', a: 'Yes. We prepare artwork to the printer’s requirements: bleeds, colour model, resolution. If needed, we talk to the printer directly.' },
      { q: 'Do you adapt creatives to all formats?', a: 'Yes. Once the key visual is approved, we roll it out to every format the campaign needs.' },
      { q: 'What affects the price?', a: 'The number of layouts and formats, the complexity of illustrations and the deadline. After the brief we send an estimate.' },
    ],
    ctaLabels: ['Fill in the brief'],
  },
  'web-design': {
    short: 'A website that sells and looks like your brand.',
    hubText: 'Websites and landing pages from structure to launch that explain and sell.',
    lead: 'Your website is where the brand meets the customer. We design the structure, visuals and animation, then launch it, so it is clear for people and profitable for the business.',
    primaryLabel: 'Fill in the brief',
    included: [
      { title: 'Structure and prototype', text: 'We decide what visitors see and in what order.' },
      { title: 'UI design', text: 'Pages in your brand’s style.' },
      { title: 'Responsive layout', text: 'The site is as easy to use on a phone as on a laptop.' },
      { title: 'Animation', text: 'Motion that guides attention rather than distracting from it.' },
      { title: 'Development', text: 'On WordPress, a custom build, or with AI automation.' },
      { title: 'Basic SEO', text: 'Heading structure, meta tags, speed.' },
      { title: 'Landing pages', text: 'One page for one goal: a sale, a sign-up, a lead.' },
    ],
    scenarios: [
      { title: 'Your first website', text: 'The business is running, but there is nothing to show online. We build a site that explains who you are and why people should trust you.' },
      { title: 'Redesign', text: 'The site is outdated, slow or doesn’t bring leads. We rework the structure and design and keep what works.' },
      { title: 'Campaign landing page', text: 'A page for an ad, event or product launch where everything leads to one action.' },
      { title: 'Product or app', text: 'UX/UI for services and platforms, as in Strichka, ICE Dating and Education LMS.' },
    ],
    steps: [
      { title: 'Brief and analysis', time: '2–3 days', text: 'Goals, audience, competitors.' },
      { title: 'Structure and prototype', time: 'about a week', text: 'Sitemap and wireframes.' },
      { title: 'Design', time: '2–3 weeks', text: 'The home page first, then the other pages and responsive versions.' },
      { title: 'Development', time: '2–4 weeks', text: 'Front-end build, animation, form integration.' },
      { title: 'Testing and launch', time: '3–5 days', text: 'Device testing and going live.' },
    ],
    stepsTotal: 'A landing page takes from 3 weeks, a corporate website from 6.',
    faq: [
      { q: 'How long does a website take?', a: 'A landing page usually takes from 3 weeks, a multi-page site from 6. We give exact timelines after the brief, as they depend on the number of pages, the animation and how ready the copy is.' },
      { q: 'Who writes the copy?', a: 'We can work with your copy or write it ourselves. Either way, we design the page structure and headings, because they decide whether people understand the site.' },
      { q: 'Will I be able to edit the site myself?', a: 'Yes. We can build a custom admin panel or set up a ready-made CMS such as WordPress. Before launch we show you how to update the content.' },
      { q: 'Do you do design only, without development?', a: 'Yes. We hand over Figma files with animation and notes for your developer.' },
      { q: 'Do you do SEO?', a: 'During development we lay the groundwork: heading structure, meta tags, speed and responsive layout. Full-scale promotion is a separate service.' },
      { q: 'What affects the price?', a: 'The number of pages and unique templates, animation, integrations and language versions. After the brief we send an estimate.' },
    ],
    ctaLabels: ['Fill in the website brief', 'Landing page brief'],
  },
  'motion-design': {
    short: 'Animation and video that set your brand in motion.',
    hubText: 'Logo animation, promo videos and playable ads that stick from the first seconds.',
    lead: 'Motion gets noticed before anything static. We animate logos and make promo videos and animation for websites and ads, so your brand is remembered from the first seconds.',
    primaryLabel: 'Fill in the brief',
    included: [
      { title: 'Logo animation', text: 'A short sign-off clip for videos, the website and presentations.' },
      { title: 'Promo and ad videos', text: 'From script to finished video for the platforms you need.' },
      { title: 'Social media animation', text: 'Posts, stories and templates that are easy to update.' },
      { title: 'Website and app animation', text: 'Micro-interactions and transitions.' },
      { title: 'Playable ads', text: 'Interactive ads for mobile apps and games.' },
      { title: 'Generative visuals', text: 'Videos made with generative tools, as in the ZAZ 968 and Heart of Ukraine cases.' },
    ],
    scenarios: [
      { title: 'Product launch', text: 'A video that explains what it is and why it matters in 15–30 seconds.' },
      { title: 'Social media content', text: 'Animated templates that keep your feed lively and recognisable.' },
      { title: 'In-app advertising', text: 'Playable ads that let people try the product before installing it.' },
      { title: 'A campaign with character', text: 'Unconventional visuals that set the brand apart from look-alike ads.' },
    ],
    steps: [
      { title: 'Brief', time: '1–2 days', text: 'Goal, platforms, length.' },
      { title: 'Script and storyboard', time: '3–5 days', text: 'What happens and in what order.' },
      { title: 'Style frames', time: '3–5 days', text: 'Key frames in the final style.' },
      { title: 'Animation', time: '1–3 weeks', text: 'We put the video together.' },
      { title: 'Sound and adaptations', time: '2–3 days', text: 'Music and formats for each platform.' },
    ],
    stepsTotal: 'From 2 weeks in total.',
    faq: [
      { q: 'How long are your videos?', a: 'From a few-second logo animation to a promo video of a minute or more. For social media ads we recommend 15–30 seconds, so people watch to the end.' },
      { q: 'Do you do sound and voice-over?', a: 'We select music and sound effects.' },
      { q: 'What are playable ads?', a: 'Interactive mini-ads in which people can briefly try a game or app right inside the ad. They drive more engagement than a regular video.' },
      { q: 'Can you animate a logo you didn’t design?', a: 'Yes. We will need the vector logo file and, if you have one, the brand book, so the animation matches your style.' },
      { q: 'What affects the price?', a: 'Length, animation complexity, 2D or 3D, the number of formats and sound. After the brief we send an estimate.' },
    ],
    ctaLabels: ['Fill in the video brief', 'Playable ad brief'],
  },
}

/** Послуга з текстами потрібної мови (UA — як є, EN — з EN-словника вище). */
export function localizeService(s: Service, locale: 'uk' | 'en'): Service {
  if (locale !== 'en') return s
  const e = EN[s.slug]
  return {
    ...s,
    short: e.short,
    hubText: e.hubText,
    lead: e.lead,
    primary: { ...s.primary, label: e.primaryLabel },
    included: e.included,
    scenarios: e.scenarios,
    steps: e.steps,
    stepsTotal: e.stepsTotal,
    faq: e.faq,
    cta: s.cta.map((c, i) => ({ ...c, label: e.ctaLabels[i] ?? c.label })),
  }
}

const HUB_EN = {
  lead: 'From strategy to website and animation. We make your brand whole: one idea and one language on every touchpoint. Pick a service or tell us about your task, and we will suggest where to start.',
  stats: ['years in the market', 'projects delivered', 'brands worldwide', 'client countries'],
  scenarios: [
    { title: 'Starting a business', text: 'You need everything from scratch: a name, logo and website. We build the brand as one system, so you won’t have to redo it in six months.' },
    { title: 'The brand has grown, its image hasn’t', text: 'The logo and website are from day one and no longer match the company. We update them and keep what customers recognise.' },
    { title: 'Entering a new market', text: 'We check how your name and style come across in another country and adapt the brand for the new audience.' },
    { title: 'You need an ongoing partner', text: 'We take on design for ads, social media and the website, so everything looks consistent.' },
  ] as Card[],
  steps: [
    { title: 'Brief and introduction', time: '1–2 days', text: 'We learn about your business, goals and constraints.' },
    { title: 'Research', time: '3–5 days', text: 'Market, competitors, audience. We form hypotheses.' },
    { title: 'Concept', time: '1–2 weeks', text: 'We show the direction and explain why we chose it.' },
    { title: 'Development', time: 'from 2 weeks', text: 'We work the chosen solution out in detail.' },
    { title: 'Handover and support', text: 'We hand over files and guidelines and help with the launch.' },
  ] as Step[],
  faq: [
    { q: 'Do you work with clients from other cities and countries?', a: 'Yes. Our office is in Odesa, but we work remotely with clients from 15 countries. Meetings are online, and all materials and approvals live in shared documents.' },
    { q: 'How much do your services cost?', a: 'The price depends on the scope: the number of applications, pages, concepts and the timeline. After the brief we send an estimate with the list of work and timelines, so you can see what you are paying for.' },
    { q: 'What do you need from us to start?', a: 'A completed brief, a contact person who makes decisions, and any materials you already have: logo, copy, examples you like. We will clarify the rest at the first meeting.' },
  ] as Faq[],
  briefs: ['Logobook', 'Brand book', 'Website', 'Landing page', 'Video', 'Banners', 'Playable'],
}

/** Загальна сторінка /services у потрібній мові. */
export function localizeHub(locale: 'uk' | 'en') {
  if (locale !== 'en') return HUB
  return {
    ...HUB,
    lead: HUB_EN.lead,
    stats: HUB.stats.map((s, i) => ({ ...s, label: HUB_EN.stats[i] })),
    scenarios: HUB_EN.scenarios,
    steps: HUB_EN.steps,
    faq: HUB_EN.faq,
    briefs: HUB.briefs.map((b, i) => ({ ...b, label: HUB_EN.briefs[i] })),
  }
}
