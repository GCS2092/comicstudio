import type { Character, Expression, Pose, RenderMode } from './schema'
import { INK, tone } from './color'

export interface CharacterState {
  pose: Pose
  expression: Expression
  outfit: string
}

const ANGLES: Record<Pose, { legL: number; legR: number; armL: number; armR: number }> = {
  stand: { legL: 0, legR: 0, armL: 0, armR: 0 },
  walk: { legL: 16, legR: -16, armL: -20, armR: 20 },
  arms_up: { legL: 0, legR: 0, armL: 150, armR: -150 },
  point: { legL: 0, legR: 0, armL: 0, armR: -90 },
}

const BROWS: Record<Expression, [string, string]> = {
  neutral: ['M-22 -180 Q-14 -184 -6 -181', 'M6 -181 Q14 -184 22 -180'],
  joy: ['M-22 -182 Q-14 -187 -6 -184', 'M6 -184 Q14 -187 22 -182'],
  sad: ['M-22 -178 L-6 -184', 'M6 -184 L22 -178'],
  anger: ['M-22 -186 L-6 -178', 'M6 -178 L22 -186'],
  surprise: ['M-22 -188 Q-14 -194 -6 -188', 'M6 -188 Q14 -194 22 -188'],
  fear: ['M-22 -187 Q-14 -192 -6 -186', 'M6 -186 Q14 -192 22 -187'],
  tired: ['M-22 -179 L-6 -179', 'M6 -179 L22 -179'],
  thinking: ['M-22 -180 Q-14 -184 -6 -181', 'M6 -190 Q14 -194 22 -188'],
}

function arm(sx: number, rot: number, fill: string, hand: string, ink: string): string {
  return (
    `<g transform="rotate(${rot} ${sx} -98)">` +
    `<rect x="${sx - 8}" y="-102" width="16" height="48" rx="8" fill="${fill}" stroke="${ink}" stroke-width="3"/>` +
    `<circle cx="${sx}" cy="-50" r="8" fill="${hand}" stroke="${ink}" stroke-width="3"/></g>`
  )
}

function leg(hx: number, rot: number, fill: string, shoe: string, ink: string): string {
  return (
    `<g transform="rotate(${rot} ${hx} -44)">` +
    `<rect x="${hx - 7.5}" y="-44" width="15" height="44" rx="6" fill="${fill}" stroke="${ink}" stroke-width="3"/>` +
    `<ellipse cx="${hx}" cy="2" rx="13" ry="6" fill="${shoe}" stroke="${ink}" stroke-width="3"/></g>`
  )
}

function mouth(e: Expression, ink: string, white: string, dark: string): string {
  const line = (d: string) =>
    `<path d="${d}" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`
  switch (e) {
    case 'joy':
      return `<path d="M-16 -147 Q0 -128 16 -147 Z" fill="${white}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`
    case 'sad':
      return line('M-12 -139 Q0 -149 12 -139')
    case 'surprise':
      return `<ellipse cx="0" cy="-141" rx="6" ry="8" fill="${dark}" stroke="${ink}" stroke-width="3"/>`
    case 'anger':
      return `<path d="M-12 -144 L12 -144 L10 -136 L-10 -136 Z" fill="${white}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`
    case 'fear':
      return line('M-12 -142 Q-6 -148 0 -142 Q6 -136 12 -142')
    case 'tired':
      return line('M-8 -143 L8 -143')
    case 'thinking':
      return line('M-8 -143 Q4 -148 12 -141')
    default:
      return line('M-10 -144 L10 -144')
  }
}

function face(e: Expression, skin: string, hair: string, blush: boolean, mode: RenderMode): string {
  const ink = tone(INK, mode)
  const white = tone('#FFFFFF', mode)
  const pupil = tone('#2B2B2B', mode)
  const dark = tone('#5A2A2A', mode)
  const eye = (cx: number, px: number, py: number, ry: number) =>
    `<ellipse cx="${cx}" cy="-167" rx="6" ry="${ry}" fill="${white}" stroke="${ink}" stroke-width="3"/>` +
    `<circle cx="${cx + px}" cy="${-167 + py}" r="3.5" fill="${pupil}"/>`
  const lid = (cx: number) =>
    `<path d="M${cx - 6} -167 A6 7 0 0 1 ${cx + 6} -167 Z" fill="${skin}" stroke="${ink}" stroke-width="3"/>`
  let eyes: string
  switch (e) {
    case 'joy':
      eyes = [-14, 14]
        .map(
          (cx) =>
            `<path d="M${cx - 6} -165 Q${cx} -174 ${cx + 6} -165" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`,
        )
        .join('')
      break
    case 'surprise':
    case 'fear':
      eyes = eye(-14, 0, 0, 9) + eye(14, 0, 0, 9)
      break
    case 'tired':
      eyes = eye(-14, 0, 2, 7) + lid(-14) + eye(14, 0, 2, 7) + lid(14)
      break
    case 'thinking':
      eyes = eye(-14, 2, -2, 7) + eye(14, 2, -2, 7)
      break
    default:
      eyes = eye(-14, 0, 0, 7) + eye(14, 0, 0, 7)
  }
  const brows = BROWS[e]
    .map((d) => `<path d="${d}" fill="none" stroke="${hair}" stroke-width="3.5" stroke-linecap="round"/>`)
    .join('')
  const nose = `<path d="M0 -162 Q-4 -154 1 -153" fill="none" stroke="${tone('#C98F64', mode)}" stroke-width="2.5" stroke-linecap="round"/>`
  const cheeks = blush
    ? `<circle cx="-28" cy="-152" r="6" fill="${tone('#F08A7A', mode)}" opacity="0.55"/><circle cx="28" cy="-152" r="6" fill="${tone('#F08A7A', mode)}" opacity="0.55"/>`
    : ''
  return cheeks + brows + eyes + nose + mouth(e, ink, white, dark)
}

export function renderCharacter(ch: Character, st: CharacterState, mode: RenderMode): string {
  const outfit = ch.outfits[st.outfit]
  if (!outfit) throw new Error('Tenue inconnue : ' + ch.id + '/' + st.outfit)
  const ink = tone(INK, mode)
  const skin = tone(ch.skin, mode)
  const hair = tone(ch.hair.color, mode)
  const top = tone(outfit.top, mode)
  const bottom = tone(outfit.bottom, mode)
  const shoes = tone(outfit.shoes, mode)
  const a = ANGLES[st.pose]
  const sw = `stroke="${ink}" stroke-width="3"`
  const out: string[] = []

  if (ch.hair.style === 'long') {
    out.push(`<path d="M-48 -168 Q-56 -110 -34 -90 L34 -90 Q56 -110 48 -168 Z" fill="${hair}" ${sw} stroke-linejoin="round"/>`)
  }
  out.push(leg(-10, a.legL, bottom, shoes, ink), leg(10, a.legR, bottom, shoes, ink))
  out.push(arm(-36, a.armL, top, skin, ink), arm(36, a.armR, top, skin, ink))
  out.push(`<rect x="-28" y="-108" width="56" height="70" rx="14" fill="${top}" ${sw}/>`)
  out.push(`<rect x="-8" y="-120" width="16" height="16" fill="${skin}" ${sw}/>`)
  out.push(`<circle cx="-44" cy="-168" r="8" fill="${skin}" ${sw}/><circle cx="44" cy="-168" r="8" fill="${skin}" ${sw}/>`)
  out.push(`<ellipse cx="0" cy="-170" rx="44" ry="46" fill="${skin}" ${sw}/>`)

  const cap =
    ch.hair.style === 'long'
      ? 'M-44 -174 Q-44 -218 0 -220 Q44 -218 44 -174 Q34 -198 14 -202 Q-8 -184 -44 -174 Z'
      : 'M-44 -174 Q-48 -218 0 -220 Q48 -218 44 -174 Q32 -196 8 -196 Q-20 -198 -44 -174 Z'
  out.push(`<path d="${cap}" fill="${hair}" ${sw} stroke-linejoin="round"/>`)
  if (ch.hair.style === 'quiff') {
    out.push(`<ellipse cx="14" cy="-214" rx="22" ry="11" fill="${hair}" ${sw}/>`)
  }
  out.push(face(st.expression, skin, hair, ch.blush, mode))
  return out.join('')
}