// Мотиви для DotField. Кожен мотив — функція від координат точки відносно центру
// поля (цілі числа): 0 — порожньо, 1 — основний колір, 2 — другий. Мотиви навмисно
// зібрані: одна фігура з деталями посеред поля й повітря довкола, без рапорту на всю площу.
export type Stitch = 0 | 1 | 2
export type Motif = (x: number, y: number) => Stitch
/** step — проміжний кадр: фігура ще складається, поле йде далі майже без паузи. */
export type Frame = { m: Motif; step?: boolean }

const { abs, floor, max, round } = Math

const ring = (x: number, y: number, r: number) => abs(x) + abs(y) === r
const plus = (x: number, y: number) => abs(x) + abs(y) <= 1
/** Восьмикутна зірка: вісім ромбів k×k з просвітами по осях і діагоналях (розмах ±2k). */
export const inStar = (x: number, y: number, k: number) => {
  const a = max(abs(x), abs(y))
  const b = abs(x) + abs(y) - a
  return b >= 1 && b <= k && a >= b + 1 && a <= b + k
}
/** Зірка: контур пелюсток — 1, серединки й центр — 2. */
export const star =
  (k: number): Motif =>
  (x, y) => {
    if (x === 0 && y === 0) return 2
    if (!inStar(x, y, k)) return 0
    const a = max(abs(x), abs(y))
    const b = abs(x) + abs(y) - a
    return b > 1 && b < k && a > b + 1 && a < b + k ? 2 : 1
  }

// ── Послуги (поле 19×19) ────────────────────────────────────────────────────
// Кожна — коротка сценка по колу: фігура складається кроками, стоїть готова,
// перебудовується в другу, і все спочатку.

/** Позиціонування: ціль — і бренд, що займає своє місце серед інших. */
const target: Motif = (x, y) =>
  ring(x, y, 8) ? (x % 2 === 0 ? 1 : 0) : ring(x, y, 5) ? 1 : ring(x, y, 3) ? 2 : plus(x, y) ? 1 : 0
const among: Motif = (x, y) => {
  if (ring(x, y, 4) || plus(x, y)) return 1
  if (ring(abs(x) - 6, abs(y) - 5, 1)) return 2
  return (y === 0 && abs(x) === 7) || (x === 0 && abs(y) === 7) ? 2 : 0
}
const aim1: Motif = (x, y) => (plus(x, y) ? 1 : ring(x, y, 3) ? 2 : 0)
const aim2: Motif = (x, y) => aim1(x, y) || (ring(x, y, 5) ? 1 : 0)
/** Айдентика: зірка-«ружа» з кутиками — і знак із чотирьох ромбів. */
const rose: Motif = (x, y) => star(3)(x, y) || (plus(abs(x) - 6, abs(y) - 6) ? 2 : 0)
const mark: Motif = (x, y) => {
  if (plus(x, y)) return 2
  if (ring(abs(x) - 5, y, 3) || ring(x, abs(y) - 5, 3)) return 1
  return plus(abs(x) - 5, y) || plus(x, abs(y) - 5) ? 2 : 0
}
const bud: Motif = (x, y) => (x === 0 && y === 0 ? 2 : ring(x, y, 2) ? 1 : 0)
/** Графічний дизайн: чотири ромби-плахти — і віяло макетів. */
const quad: Motif = (x, y) => {
  const a = abs(x) - 4
  const b = abs(y) - 4
  if (x === 0 && y === 0) return 2
  if (ring(a, b, 3)) return 1
  return plus(a, b) ? 2 : (x === 0 && abs(y) === 8) || (y === 0 && abs(x) === 8) ? 2 : 0
}
const layers: Motif = (x, y) => {
  if (abs(x) + abs(y) < 5) return plus(x, y) ? 1 : ring(x, y, 3) ? 2 : 0
  if (ring(x, y, 5)) return 2
  return ring(abs(x) - 3, y, 5) || (x === 0 && abs(y) === 7) ? 1 : 0
}
const sheet: Motif = (x, y) => (plus(x, y) ? 1 : ring(x, y, 3) ? 2 : 0)
const sheets: Motif = (x, y) => sheet(x, y) || (ring(x, y, 5) ? 2 : 0)
/** Вебдизайн: сторінка з шапкою, картинкою й текстом — і курсор. */
const page: Motif = (x, y) => {
  if (abs(x) > 7 || abs(y) > 6 || abs(x) + abs(y) > 11) return 0 // зрізані кути
  if (abs(x) + abs(y) === 11) return 1
  if (abs(x) === 7 || abs(y) === 6 || y === -2) return 1
  if (y === -4) return x === -5 || x === -3 || x === -1 ? 2 : 0
  if (y < 0 || y > 4) return 0
  if (x >= -5 && x <= -1) return 2
  return x >= 1 && y % 2 === 0 && x <= (y === 4 ? 3 : 5) ? 1 : 0
}
/** Сторінка складається: каркас → шапка й картинка → текст. */
const wire: Motif = (x, y) => (page(x, y) && (y <= -5 || y >= 5 || abs(x) >= 6 || y === -2) ? 1 : 0)
const filled: Motif = (x, y) => (x > 0 && x < 6 && y >= 0 && y < 5 ? 0 : page(x, y))
const cursor: Motif = (x, y) => {
  const px = x + 4
  const py = y + 7
  if (py >= 10 && py <= 12) return px === 4 + floor((py - 9) / 2) || px === 5 + floor((py - 9) / 2) ? 1 : 0
  if (px < 0 || py < 0 || px > py || py > 9) return 0
  return px === 0 || px === py || py === 9 ? 1 : px >= 2 && px <= py - 2 && py <= 7 ? 2 : 0
}
/** Моушн: знак летить і лишає за собою сліди — і росте від кадру до кадру. */
const kite = (x: number, y: number): Stitch => {
  const d = abs(x) + abs(y)
  return d > 5 || d === 4 ? 0 : d === 2 ? 2 : 1
}
const fly1: Motif = (x, y) => kite(x + 4, y)
const fly2: Motif = (x, y) => (abs(x) + abs(y) <= 5 ? kite(x, y) : x <= 0 && ring(x + 3, y, 5) ? 2 : 0)
const flight: Motif = (x, y) => {
  const d = abs(x - 3) + abs(y)
  if (d <= 5) return d === 2 ? 2 : d === 4 ? 0 : 1
  if (x <= 3 && ring(x, y, 5)) return 2
  return x <= -3 && ring(x + 3, y, 5) && y % 2 === 0 ? 2 : 0 // дальший слід рідший
}
const grow: Motif = (x, y) => (plus(x + 6, y - 5) || (x === -2 && y === 2) ? 2 : ring(x + 2, y - 2, 2) ? 1 : 0)
const growth: Motif = (x, y) => {
  if (plus(x + 6, y - 5)) return 2
  if (ring(x + 2, y - 2, 2)) return 1
  if (ring(x - 4, y + 3, 4) || ring(x - 4, y + 3, 2)) return 1
  return (x === -2 && y === 2) || (x === 4 && y === -3) ? 2 : 0
}

export const SERVICE_FRAMES: Record<string, Frame[]> = {
  positioning: [{ m: aim1, step: true }, { m: aim2, step: true }, { m: target }, { m: among }],
  identity: [{ m: bud, step: true }, { m: star(2), step: true }, { m: rose }, { m: mark }],
  'graphic-design': [{ m: sheet, step: true }, { m: sheets, step: true }, { m: layers }, { m: quad }],
  'web-design': [{ m: wire, step: true }, { m: filled, step: true }, { m: page }, { m: cursor }],
  'motion-design': [
    { m: fly1, step: true }, { m: fly2, step: true }, { m: flight },
    { m: grow, step: true }, { m: growth },
  ],
}

// ── Перший екран (27×25) і контакти (21×33) ─────────────────────────────────

const hero: Motif = (x, y) => star(4)(x, y) || (plus(abs(x) - 8, abs(y) - 8) ? 2 : 0)
export const HERO_FRAMES: Frame[] = [{ m: hero }]

const tall: Motif = (x, y) => {
  if (abs(y) <= 8) return star(4)(x, y)
  const v = abs(y) - 13
  return plus(x, v) ? 2 : ring(x, v, 3) ? 1 : 0
}
export const TALL_FRAMES: Frame[] = [{ m: tall }]

// ── Задачі (21×13): кадр 0 — «як є», кадр 1 — «як стане» ────────────────────

/** Запуск: одна точка → знак. */
const seed: Motif = (x, y) => (plus(x, y) ? 1 : 0)
const born: Motif = (x, y) => star(3)(x, y) || (plus(abs(x) - 8, y) ? 2 : 0)
/** Образ відстав: маленький знак → він же у більшому. */
const small: Motif = (x, y) => (ring(x, y, 2) ? 1 : x === 0 && y === 0 ? 2 : 0)
const grown: Motif = (x, y) =>
  ring(x, y, 6) ? 1 : ring(x, y, 4) ? 2 : ring(x, y, 2) ? 1 : x === 0 && y === 0 ? 2 : plus(abs(x) - 8, y) ? 2 : 0
/** Новий ринок: знак ліворуч → по обидва боки, між ними шлях. */
const rhomb: Motif = (x, y) => (ring(x, y, 4) ? 1 : ring(x, y, 2) ? 2 : x === 0 && y === 0 ? 1 : 0)
const oneSide: Motif = (x, y) => rhomb(x + 5, y)
const bothSides: Motif = (x, y) => rhomb(abs(x) - 5, y) || (x === 0 && abs(y) % 2 === 0 && abs(y) <= 4 ? 2 : 0)
/** Постійний підрядник: знаки врозкид → рівний ритм. */
const tile: Motif = (x, y) => (ring(x, y, 2) ? 1 : x === 0 && y === 0 ? 2 : 0)
const uneven: Motif = (x, y) => tile(x + 7, y + 2) || tile(x - 1, y - 3) || tile(x - 7, y + 1)
const even: Motif = (x, y) => tile(x + 6, y) || tile(x, y) || tile(x - 6, y) || (abs(y) === 4 && abs(x) <= 6 && x % 2 === 0 ? 2 : 0)

export const TASK_FRAMES: Record<string, Frame[]> = {
  'task-0': [{ m: seed }, { m: born }],
  'task-1': [{ m: small }, { m: grown }],
  'task-2': [{ m: oneSide }, { m: bothSides }],
  'task-3': [{ m: uneven }, { m: even }],
}
