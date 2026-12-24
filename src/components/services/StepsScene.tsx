import { inStar, star } from './motifs'

/** Знак із точок — той самий, що на першому екрані, у меншій сітці. */
const cells = (k: number) => {
  const out: { x: number; y: number; two: boolean }[] = []
  for (let y = -2 * k; y <= 2 * k; y++)
    for (let x = -2 * k; x <= 2 * k; x++) if (inStar(x, y, k)) out.push({ x, y, two: star(k)(x, y) === 2 })
  return out
}
const SIGN = cells(3)
const SMALL = cells(2)

/** Варіанти знака на етапі пошуку; порожнє місце — для того, що обрали. */
const TILES: ([number, number][] | null)[] = [
  [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]],
  [[0, 0], [1, 1], [-1, -1], [1, -1], [-1, 1], [2, 2], [-2, -2], [2, -2], [-2, 2]],
  [[-2, 0], [-1, -1], [0, 0], [1, 1], [2, 0]],
  [[-2, 0], [-1, -1], [0, -2], [1, -1], [2, 0], [1, 1], [0, 2], [-1, 1]],
  null,
  [[-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [-1, 1], [0, 1], [1, 1]],
]

const Mini = ({ at }: { at: string }) => (
  <g transform={at}>
    {SMALL.map((c) => (
      <circle key={`${c.x},${c.y}`} cx={c.x} cy={c.y} r=".38" />
    ))}
    <circle r=".38" />
  </g>
)

/** Ілюстрація етапів: один і той самий знак росте від точки в брифі до носіїв.
    Стан задає data-step, рух — у CSS (services-hub.css, «Сцена етапів»). */
export default function StepsScene({ step }: { step: number }) {
  return (
    <svg className="sp-scene" data-step={step} viewBox="0 0 600 440" aria-hidden="true">
      {/* 0. Бриф: аркуш із нотатками, головне позначено маркером */}
      <g className="sc sc-0">
        <rect className="sc-back" x="186" y="56" width="244" height="318" rx="26" transform="rotate(8 308 215)" />
        <g transform="rotate(-4 300 220)">
          <rect className="sc-sheet" x="178" y="56" width="244" height="328" rx="26" />
          <rect className="sc-ln is-head" x="210" y="94" width="120" height="16" rx="8" />
          <rect className="sc-ln" x="210" y="136" width="180" height="9" rx="4.5" />
          <rect className="sc-ln" x="210" y="160" width="150" height="9" rx="4.5" />
          <rect className="sc-mark" x="202" y="193" width="196" height="54" rx="16" />
          <rect className="sc-ln is-key" x="254" y="206" width="122" height="10" rx="5" />
          <rect className="sc-ln is-key" x="254" y="226" width="84" height="10" rx="5" />
          <rect className="sc-ln" x="210" y="274" width="180" height="9" rx="4.5" />
          <rect className="sc-ln" x="210" y="298" width="166" height="9" rx="4.5" />
          <rect className="sc-ln" x="210" y="322" width="104" height="9" rx="4.5" />
        </g>
      </g>

      {/* 1. Дослідження: варіанти знака, лупа зупиняється на потрібному */}
      <g className="sc sc-1">
        {TILES.map((t, i) => (
          <g key={i} transform={`translate(${148 + (i % 3) * 152} ${134 + Math.floor(i / 3) * 152})`}>
            <g className={t ? 'sc-tile' : 'sc-tile is-pick'}>
              <rect x="-66" y="-66" width="132" height="132" rx="26" />
              {t?.map(([x, y]) => (
                <circle key={`${x},${y}`} cx={x * 17} cy={y * 17} r="6.4" />
              ))}
            </g>
          </g>
        ))}
        <g className="sc-lens">
          <circle r="62" />
          <path d="M45 45 84 84" />
        </g>
      </g>

      {/* 2. Концепція: побудова */}
      <g className="sc sc-2">
        <path className="sc-axis" d="M300 14V426M94 220H506M154 74 446 366M446 74 154 366" />
        <circle className="sc-circle" cx="300" cy="220" r="194" pathLength="1" />
        <circle className="sc-circle" cx="300" cy="220" r="104" pathLength="1" />
      </g>

      {/* 3. Розробка: кольори й шрифт */}
      <g className="sc sc-3">
        {['#FDCC0D', '#8B35FF', '#C79BFF'].map((c, i) => (
          <circle key={c} className="sc-chip" cx="72" cy={148 + i * 72} r="22" fill={c} />
        ))}
        <text className="sc-aa" x="532" y="240" textAnchor="middle">
          Аа
        </text>
      </g>

      {/* 4. Передача: носії */}
      <g className="sc sc-4">
        <g className="sc-item">
          <g transform="rotate(-7 122 240)">
            <rect x="26" y="176" width="200" height="126" rx="22" fill="#FDCC0D" />
            <g fill="#6D00F1">
              <Mini at="translate(76 239) scale(8)" />
              <rect x="126" y="220" width="74" height="10" rx="5" />
              <rect x="126" y="242" width="48" height="10" rx="5" />
            </g>
          </g>
        </g>
        <g className="sc-item">
          <path d="M452 166v-26a34 34 0 0 1 68 0v26" fill="none" stroke="#C79BFF" strokeWidth="10" strokeLinecap="round" />
          <path d="M404 158h164l10 196a22 22 0 0 1-22 24H416a22 22 0 0 1-22-24Z" fill="#EDE1FF" />
          <g fill="#6D00F1">
            <Mini at="translate(486 270) scale(13)" />
          </g>
        </g>
        <g className="sc-item">
          <rect x="216" y="34" width="174" height="372" rx="36" fill="#161616" />
          <rect x="222" y="40" width="162" height="360" rx="30" fill="#6D00F1" />
          <rect x="276" y="54" width="54" height="14" rx="7" fill="#161616" />
          <rect x="250" y="316" width="106" height="12" rx="6" fill="#EDE1FF" />
          <rect x="270" y="340" width="66" height="12" rx="6" fill="#B98AFF" />
        </g>
      </g>

      {/* сам знак — спільний для всіх етапів */}
      <g className="sc-sign">
        {SIGN.map((c) => (
          <g key={`${c.x},${c.y}`} transform={`translate(${c.x} ${c.y})`}>
            <circle className={c.two ? 'sc-pt is-two' : 'sc-pt'} r=".38" style={{ '--p': Math.round(Math.hypot(c.x, c.y) * 10) / 10 } as React.CSSProperties} />
          </g>
        ))}
        <circle className="sc-dot" r=".38" />
      </g>
    </svg>
  )
}
