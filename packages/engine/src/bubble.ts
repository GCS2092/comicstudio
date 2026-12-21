import type { BubbleKind, RenderMode } from './schema'
import { FONT, INK, clamp, esc, n, tone } from './color'

export const FONT_SIZE = 22
const LINE_H = FONT_SIZE * 1.2
const PAD = 14

export interface Measured {
  lines: string[]
  w: number
  h: number
}

export function wrapText(text: string, maxChars: number): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let cur = ''
  for (const word of words) {
    if (cur && (cur + ' ' + word).length > maxChars) {
      lines.push(cur)
      cur = word
    } else {
      cur = cur ? cur + ' ' + word : word
    }
  }
  if (cur) lines.push(cur)
  return lines.length ? lines : ['']
}

export function measureBubble(text: string, kind: BubbleKind, maxW: number): Measured {
  const t = kind === 'shout' ? text.toUpperCase() : text
  const cw = FONT_SIZE * (kind === 'shout' ? 0.68 : 0.55)
  const maxChars = Math.max(6, Math.floor((maxW - 2 * PAD) / cw))
  const lines = wrapText(t, maxChars)
  const longest = Math.max(...lines.map((l) => l.length))
  return { lines, w: Math.min(maxW, longest * cw + 2 * PAD), h: lines.length * LINE_H + 2 * PAD - 4 }
}

export function drawBubble(
  b: { x: number; y: number; w: number; h: number },
  m: Measured,
  kind: BubbleKind,
  tail: { x: number; y: number } | null,
  mode: RenderMode,
): string {
  const ink = tone(INK, mode)
  const fill = tone(kind === 'caption' ? '#FFF3B0' : '#FFFFFF', mode)
  const sw = kind === 'shout' ? 4.5 : 2.5
  const { x, y, w, h } = b
  let shape: string
  let extra = ''
  if (kind === 'thought') {
    shape = `<ellipse cx="${n(x + w / 2)}" cy="${n(y + h / 2)}" rx="${n(w / 2 + 8)}" ry="${n(h / 2 + 6)}" fill="${fill}" stroke="${ink}" stroke-width="${sw}"/>`
    if (tail) {
      const sx = x + w / 2
      const sy = y + h + 6
      const radii = [7, 5, 3.5]
      extra = [0.3, 0.6, 0.85]
        .map(
          (k, i) =>
            `<circle cx="${n(sx + (tail.x - sx) * k)}" cy="${n(sy + (tail.y - sy) * k)}" r="${radii[i]}" fill="${fill}" stroke="${ink}" stroke-width="2"/>`,
        )
        .join('')
    }
  } else {
    const rx = kind === 'speech' ? n(Math.min(h / 2, 22)) : kind === 'shout' ? 4 : 2
    shape = `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}" rx="${rx}" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>`
    if (tail && kind !== 'caption') {
      const c = clamp(tail.x, x + 22, x + w - 22)
      const by = y + h
      extra =
        `<path d="M${n(c - 10)} ${n(by - 1)} L${n(tail.x)} ${n(tail.y)} L${n(c + 10)} ${n(by - 1)} Z" fill="${fill}" stroke="${ink}" stroke-width="${sw}" stroke-linejoin="round"/>` +
        `<line x1="${n(c - 9)}" y1="${n(by)}" x2="${n(c + 9)}" y2="${n(by)}" stroke="${fill}" stroke-width="${sw + 1}"/>`
    }
  }
  const cap = kind === 'caption'
  const tx = cap ? x + 12 : x + w / 2
  const startY = y + (h - m.lines.length * LINE_H) / 2
  const text = m.lines
    .map(
      (l, i) =>
        `<text x="${n(tx)}" y="${n(startY + LINE_H * (i + 0.78))}" text-anchor="${cap ? 'start' : 'middle'}" font-family="${FONT}" font-size="${FONT_SIZE}" font-weight="${kind === 'shout' ? 700 : 400}" fill="${tone('#1F1F1F', mode)}">${esc(l)}</text>`,
    )
    .join('')
  return shape + extra + text
}