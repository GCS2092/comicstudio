import type { Character, Expression, Pose, RenderMode } from './schema'
import { INK, tone } from './color'
import { retouche } from './emotions'

export interface CharacterState {
  bras?: { armL?: number; armR?: number }
  pose: Pose
  expression: Expression
  outfit: string
}

const ANGLES: Record<Pose, { legL: number; legR: number; armL: number; armR: number }> = {
  stand: { legL: 0, legR: 0, armL: 0, armR: 0 },
  walk: { legL: 16, legR: -16, armL: -20, armR: 20 },
  arms_up: { legL: 0, legR: 0, armL: 150, armR: -150 },
  point: { legL: 0, legR: 0, armL: 0, armR: -90 },
  sit: { legL: 0, legR: 0, armL: 0, armR: 0 },
  lie_down: { legL: 0, legR: 0, armL: 0, armR: 0 },
  run: { legL: 30, legR: -30, armL: -40, armR: 40 },
  jump: { legL: -20, legR: -20, armL: -120, armR: 120 },
  crouch: { legL: 0, legR: 0, armL: 0, armR: 0 },
  kneel: { legL: 0, legR: 0, armL: 0, armR: 0 },
  lean: { legL: 0, legR: 0, armL: 0, armR: 0 },
  wave: { legL: 0, legR: 0, armL: 0, armR: -140 },
  clap: { legL: 0, legR: 0, armL: -30, armR: 30 },
  cross_arms: { legL: 0, legR: 0, armL: 20, armR: -20 },
  shrug: { legL: 0, legR: 0, armL: 60, armR: -60 },
  facepalm: { legL: 0, legR: 0, armL: 0, armR: -90 },
  hands_on_hips: { legL: 0, legR: 0, armL: 35, armR: -35 },
  reach: { legL: 0, legR: 0, armL: 0, armR: -120 },
  carry: { legL: 0, legR: 0, armL: 30, armR: -30 },
  push: { legL: 0, legR: 0, armL: -60, armR: 60 },
  pull: { legL: 0, legR: 0, armL: 60, armR: -60 },
  punch: { legL: 0, legR: 0, armL: 0, armR: -160 },
  kick: { legL: 0, legR: 60, armL: 0, armR: 0 },
  fall: { legL: 0, legR: 0, armL: 0, armR: 0 },
  climb: { legL: 20, legR: 40, armL: -60, armR: 60 },
  swim: { legL: 20, legR: -20, armL: -30, armR: 30 },
  fly: { legL: 0, legR: 0, armL: -150, armR: 150 },
}

const BROWS: Record<Expression, [string, string]> = {
  neutral: ['M-22 -180 Q-14 -184 -6 -181', 'M6 -181 Q14 -184 22 -180'],
  joy: ['M-22 -182 Q-14 -187 -6 -184', 'M6 -184 Q14 -187 22 -182'],
  sad: ['M-22 -178 L-6 -184', 'M6 -184 L22 -178'],
  surprise: ['M-22 -188 Q-14 -194 -6 -188', 'M6 -188 Q14 -194 22 -188'],
  anger: ['M-22 -186 L-6 -178', 'M6 -178 L22 -186'],
  fear: ['M-22 -187 Q-14 -192 -6 -186', 'M6 -186 Q14 -192 22 -187'],
  tired: ['M-22 -179 L-6 -179', 'M6 -179 L22 -179'],
  thinking: ['M-22 -180 Q-14 -184 -6 -181', 'M6 -190 Q14 -194 22 -188'],
  disgusted: ['M-22 -186 Q-14 -184 -6 -188', 'M6 -188 Q14 -184 22 -186'],
  proud: ['M-22 -184 Q-14 -180 -6 -184', 'M6 -184 Q14 -180 22 -184'],
  confused: ['M-22 -184 Q-14 -190 -6 -184', 'M6 -184 Q14 -190 22 -184'],
  embarrassed: ['M-22 -182 Q-14 -186 -6 -182', 'M6 -182 Q14 -186 22 -182'],
  excited: ['M-22 -184 Q-14 -178 -6 -184', 'M6 -184 Q14 -178 22 -184'],
  bored: ['M-22 -180 L-6 -180', 'M6 -180 L22 -180'],
  suspicious: ['M-22 -186 L-6 -182', 'M6 -182 L22 -186'],
  hopeful: ['M-22 -182 Q-14 -186 -6 -182', 'M6 -182 Q14 -186 22 -182'],
  disappointed: ['M-22 -178 Q-14 -182 -6 -178', 'M6 -178 Q14 -182 22 -178'],
  worried: ['M-22 -187 Q-14 -184 -6 -187', 'M6 -187 Q14 -184 22 -187'],
  shocked: ['M-22 -190 Q-14 -196 -6 -190', 'M6 -190 Q14 -196 22 -190'],
  impatient: ['M-22 -184 L-6 -184', 'M6 -184 L22 -184'],
  guilty: ['M-22 -182 Q-14 -186 -6 -184', 'M6 -184 Q14 -186 22 -182'],
  in_love: ['M-22 -184 Q-14 -189 -6 -185', 'M6 -185 Q14 -189 22 -184'],
  jealous: ['M-22 -186 L-6 -180', 'M6 -180 L22 -182'],
  relieved: ['M-22 -180 Q-14 -178 -6 -180', 'M6 -180 Q14 -178 22 -180'],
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

function jambeAssise(cote: number, fill: string, shoe: string, ink: string): string {
  const sw = `stroke="${ink}" stroke-width="3"`
  return (
    `<rect x="${cote * 20 - 7.5}" y="-30" width="15" height="30" rx="6" fill="${fill}" ${sw}/>` +
    `<rect x="${cote < 0 ? -28 : 2}" y="-40" width="26" height="17" rx="8" fill="${fill}" ${sw}/>` +
    `<ellipse cx="${cote * 20}" cy="2" rx="13" ry="6" fill="${shoe}" ${sw}/>`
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
    case 'disgusted':
      return line('M-10 -142 Q0 -146 10 -142')
    case 'proud':
      return `<path d="M-12 -146 Q0 -138 12 -146 Z" fill="${white}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`
    case 'confused':
      return line('M-10 -143 Q-4 -147 0 -143 Q4 -139 10 -143')
    case 'embarrassed':
      return line('M-8 -145 Q0 -142 8 -145')
    case 'excited':
      return `<path d="M-14 -146 Q0 -124 14 -146 Z" fill="${white}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`
    case 'bored':
      return line('M-6 -144 L6 -144')
    case 'suspicious':
      return line('M-10 -144 Q0 -148 10 -144')
    case 'hopeful':
      return `<path d="M-10 -146 Q0 -140 10 -146 Z" fill="${white}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`
    case 'disappointed':
      return line('M-10 -142 Q0 -148 10 -142')
    case 'jealous': case 'worried':
      return line('M-10 -142 Q-4 -146 0 -142 Q4 -138 10 -142')
    case 'shocked':
      return `<ellipse cx="0" cy="-141" rx="8" ry="10" fill="${dark}" stroke="${ink}" stroke-width="3"/>`
    case 'impatient':
      return line('M-6 -145 L6 -145')
    case 'guilty':
      return line('M-8 -145 Q0 -142 8 -145')
    case 'relieved':
      return `<path d="M-10 -146 Q0 -140 10 -146 Z" fill="${white}" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`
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
    case 'excited':
    case 'proud':
    case 'hopeful':
    case 'relieved':
      eyes = [-14, 14]
        .map(
          (cx) =>
            `<path d="M${cx - 6} -165 Q${cx} -174 ${cx + 6} -165" fill="none" stroke="${ink}" stroke-width="3" stroke-linecap="round"/>`,
        )
        .join('')
      break
    case 'surprise':
    case 'fear':
    case 'shocked':
      eyes = eye(-14, 0, 0, 9) + eye(14, 0, 0, 9)
      break
    case 'tired':
    case 'bored':
      eyes = eye(-14, 0, 2, 7) + lid(-14) + eye(14, 0, 2, 7) + lid(14)
      break
    case 'thinking':
    case 'confused':
    case 'jealous': case 'worried':
    case 'suspicious':
      eyes = eye(-14, 2, -2, 7) + eye(14, 2, -2, 7)
      break
    default:
      eyes = eye(-14, 0, 0, 7) + eye(14, 0, 0, 7)
  }
  const brows = BROWS[e]
    .map((d) => `<path d="${d}" fill="none" stroke="${hair}" stroke-width="5" stroke-linecap="round"/>`)
    .join('')
  const nose = `<path d="M0 -162 Q-4 -154 1 -153" fill="none" stroke="${tone('#C98F64', mode)}" stroke-width="2.5" stroke-linecap="round"/>`
  const cheeks = blush
    ? `<circle cx="-28" cy="-152" r="6" fill="${tone('#F08A7A', mode)}" opacity="0.55"/><circle cx="28" cy="-152" r="6" fill="${tone('#F08A7A', mode)}" opacity="0.55"/>`
    : ''
  const goutte = (x: number, y: number) =>
    `<path d="M${x} ${y} q-9 13 0 18 q9 -5 0 -18 Z" fill="${tone('#5BB8F0', mode)}" stroke="${ink}" stroke-width="2"/>`
  const trait = (d: string, col: string) =>
    `<path d="${d}" fill="none" stroke="${tone(col, mode)}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`
  const rouge = (x: number) => `<ellipse cx="${x}" cy="-151" rx="10" ry="6" fill="${tone('#E8505B', mode)}" opacity="0.6"/>`
  const alerte = trait('M58 -228 L58 -206 M58 -194 L58 -193', '#E8901A')
  const coeur = (x: number, y: number, k: number) =>
    `<path d="M${x} ${y + 7 * k} C${x - 14 * k} ${y - 3 * k} ${x - 6 * k} ${y - 12 * k} ${x} ${y - 4 * k} C${x + 6 * k} ${y - 12 * k} ${x + 14 * k} ${y - 3 * k} ${x} ${y + 7 * k} Z" fill="${tone('#E5484D', mode)}" stroke="${ink}" stroke-width="2"/>`
  const signes: Partial<Record<Expression, string>> = {
    in_love: coeur(-14, -167, 1) + coeur(14, -167, 1) + coeur(56, -212, 1.2) + coeur(-58, -198, 0.8),
    jealous: trait('M44 -218 q7 -12 14 0 t14 0', '#3E8E4A'),
    disappointed: coeur(56, -212, 1.6) + `<path d="M56 -218 l-5 8 l8 5 l-4 9" fill="none" stroke="${tone('#FFFFFF', mode)}" stroke-width="3"/>`,
    sad: goutte(-22, -158) + goutte(22, -158),
    fear: goutte(52, -208) + goutte(-52, -200),
    worried: goutte(52, -205),
    embarrassed: rouge(-27) + rouge(27) + goutte(52, -200),
    anger: trait('M44 -218 l7 8 l-7 8 M66 -218 l-7 8 l7 8', '#D62F2F'),
    surprise: alerte,
    shocked: alerte,
    confused: trait('M50 -220 q3 -12 14 -8 q9 7 -5 15 l0 6 M59 -195 l0 1', '#7B61C9'),
    tired: trait('M46 -224 h14 l-14 14 h14', '#3B7DD8'),
  }
  const bouche = `<g transform="translate(0 -143) scale(1.3) translate(0 143)">${mouth(e, ink, white, dark)}</g>`
  const r = retouche(e, { ink, skin, white, pupil, hair, rose: tone('#F08A7A', mode), rouge: tone('#E5484D', mode) })
  return (r.joues ?? cheeks) + (r.sourcils ?? brows) + (r.yeux ?? eyes) + nose + (r.bouche ?? bouche) + (r.signe ?? signes[e] ?? '')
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
  const a = { ...ANGLES[st.pose], ...st.bras }
  const sw = `stroke="${ink}" stroke-width="3"`
  const out: string[] = []
  const [bas, angle] = ({ sad: [9, 9], disappointed: [7, -8], fear: [6, 0], joy: [0, 5], in_love: [2, 11] } as Partial<Record<Expression, number[]>>)[st.expression] ?? [0, 0]
  const penche = 'translate(0 ' + bas + ') rotate(' + angle + ' 0 -125)'

  const porte = (ch.accessories ?? []) as string[]
  const caches = [
    ['ring', 'torn_photo', 'photo', 'tissue', 'umbrella', 'cup', 'phone'],
    ['letter', 'gift', 'flower', 'suitcase', 'handbag', 'book'],
  ].flatMap((main) => main.filter((x) => porte.includes(x)).slice(1))
  const has = (x: string) => porte.includes(x) && !caches.includes(x)
  const box = (x: number, y: number, w: number, h: number, col: string) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="4" fill="${tone(col, mode)}" ${sw}/>`
  const dot = (x: number, y: number, rad: number, col: string) =>
    `<circle cx="${x}" cy="${y}" r="${rad}" fill="${tone(col, mode)}" ${sw}/>`
  const turn = (deg: number, x: number, y: number, svg: string) => `<g transform="rotate(${deg} ${x} ${y})">${svg}</g>`

  // Special poses
  const isSitting = st.pose === 'sit'
  const isLying = st.pose === 'lie_down'
  const isCrouching = st.pose === 'crouch' || st.pose === 'kneel'
  const dy = isSitting ? 18 : isCrouching ? 28 : 0
  const pied = isSitting ? 20 : 10

  if (isLying) {
    out.push(`<g transform="rotate(90 0 -60)">`)
  }

  // Hair
  out.push(`<g transform="translate(0 ${dy}) ${penche}">`)
  if (ch.hair.style === 'long') {
    out.push(`<path d="M-48 -168 Q-56 -110 -34 -90 L34 -90 Q56 -110 48 -168 Z" fill="${hair}" ${sw} stroke-linejoin="round"/>`)
  } else if (ch.hair.style === 'curly') {
    out.push(`<circle cx="-40" cy="-160" r="18" fill="${hair}" ${sw}/><circle cx="40" cy="-160" r="18" fill="${hair}" ${sw}/><circle cx="0" cy="-195" r="20" fill="${hair}" ${sw}/>`)
  } else if (ch.hair.style === 'wavy') {
    out.push(`<path d="M-48 -170 Q-56 -130 -34 -100 Q0 -90 34 -100 Q56 -130 48 -170" fill="${hair}" ${sw} stroke-linejoin="round"/>`)
  } else if (ch.hair.style === 'ponytail') {
    out.push(`<path d="M-48 -168 Q-56 -110 -34 -90 L34 -90 Q56 -110 48 -168 Z" fill="${hair}" ${sw} stroke-linejoin="round"/>`)
    out.push(`<ellipse cx="0" cy="-75" rx="12" ry="25" fill="${hair}" ${sw}/>`)
  } else if (ch.hair.style === 'pigtails') {
    out.push(`<ellipse cx="-48" cy="-140" rx="15" ry="30" fill="${hair}" ${sw}/><ellipse cx="48" cy="-140" rx="15" ry="30" fill="${hair}" ${sw}/>`)
  } else if (ch.hair.style === 'bun') {
    out.push(`<circle cx="0" cy="-210" rx="18" fill="${hair}" ${sw}/>`)
  } else if (ch.hair.style === 'mohawk') {
    out.push(`<path d="M-8 -200 L-12 -160 L8 -160 L12 -200 Z" fill="${hair}" ${sw}/>`)
  } else if (ch.hair.style === 'afro') {
    out.push(`<circle cx="0" cy="-175" rx="50" ry="45" fill="${hair}" ${sw}/>`)
  } else if (ch.hair.style === 'spiky') {
    out.push(`<path d="M-30 -200 L-20 -160 L-10 -195 L0 -160 L10 -195 L20 -160 L30 -200" fill="${hair}" ${sw} stroke-linejoin="round"/>`)
  } else if (ch.hair.style === 'braids') {
    out.push(`<path d="M-50 -150 Q-55 -100 -45 -60" fill="none" stroke="${hair}" stroke-width="12" stroke-linecap="round"/>`)
    out.push(`<path d="M50 -150 Q55 -100 45 -60" fill="none" stroke="${hair}" stroke-width="12" stroke-linecap="round"/>`)
  } else if (ch.hair.style === 'bald') {
    // No hair
  }

  out.push('</g>')
  if (has('backpack')) out.push(box(-44, -110 + dy, 88, 62, '#C9463D'))

  // Legs
  if (isSitting) {
    out.push(jambeAssise(-1, bottom, shoes, ink), jambeAssise(1, bottom, shoes, ink))
  } else if (isCrouching) {
    out.push(leg(-10, 45, bottom, shoes, ink), leg(10, -45, bottom, shoes, ink))
  } else {
    out.push(leg(-10, a.legL, bottom, shoes, ink), leg(10, a.legR, bottom, shoes, ink))
  }

  // Arms
  out.push(`<g transform="translate(0 ${dy})">`, arm(-36, a.armL, top, skin, ink), arm(36, a.armR, top, skin, ink), '</g>')

  // Body
  const bodyY = isSitting ? -90 : isCrouching ? -80 : -108
  out.push(`<rect x="-28" y="${bodyY}" width="56" height="${dy ? 56 : 70}" rx="14" fill="${top}" ${sw}/>`)
  out.push(`<rect x="-8" y="${bodyY - 12}" width="16" height="16" fill="${skin}" ${sw}/>`)

  out.push(`<g transform="translate(0 ${dy}) ${penche}">`)
  // Head
  const headY = -172
  out.push(`<circle cx="-44" cy="${headY + 8}" r="8" fill="${skin}" ${sw}/><circle cx="44" cy="${headY + 8}" r="8" fill="${skin}" ${sw}/>`)
  out.push(`<ellipse cx="0" cy="${headY + 6}" rx="44" ry="46" fill="${skin}" ${sw}/>`)

  // Hair base
  if (ch.hair.style !== 'bald') {
    const cap =
      ch.hair.style === 'long' || ch.hair.style === 'ponytail' || ch.hair.style === 'pigtails' || ch.hair.style === 'afro'
        ? 'M-44 -174 Q-44 -218 0 -220 Q44 -218 44 -174 Q34 -198 14 -202 Q-8 -184 -44 -174 Z'
        : 'M-44 -174 Q-48 -218 0 -220 Q48 -218 44 -174 Q32 -196 8 -196 Q-20 -198 -44 -174 Z'
    out.push(`<path d="${cap}" fill="${hair}" ${sw} stroke-linejoin="round"/>`)
  }
  if (ch.hair.style === 'quiff' || ch.hair.style === 'spiky') {
    out.push(`<ellipse cx="14" cy="-214" rx="22" ry="11" fill="${hair}" ${sw}/>`)
  }

  out.push(face(st.expression, skin, hair, ch.blush, mode))
  out.push('</g>')

  if (has('backpack')) out.push(box(-24, -108 + dy, 7, 46, '#C9463D'), box(17, -108 + dy, 7, 46, '#C9463D'))
  out.push(`<g transform="translate(0 ${dy}) ${penche}">`)
  if (has('glasses') || has('sunglasses')) {
    const fill = has('sunglasses') ? tone('#22222A', mode) : 'none'
    out.push([-14, 14].map((x) => `<circle cx="${x}" cy="-167" r="11" fill="${fill}" ${sw}/>`).join(''))
    out.push(`<path d="M-3 -168 L3 -168 M-25 -168 L-43 -172 M25 -168 L43 -172" ${sw}/>`)
  }
  if (has('cap')) out.push(`<path d="M-45 -194 Q-44 -232 0 -232 Q44 -232 45 -194 Z" fill="${tone('#2F6FD0', mode)}" ${sw}/>`, box(8, -200, 56, 9, '#2F6FD0'))
  if (has('headphones')) out.push(`<path d="M-48 -170 Q-50 -228 0 -228 Q50 -228 48 -170" fill="none" ${sw}/>`, box(-56, -182, 15, 28, '#44444F'), box(41, -182, 15, 28, '#44444F'))
  out.push('</g>')
  out.push(`<g transform="translate(0 ${dy})">`); if (has('umbrella')) out.push(`<path d="M36 -50 L36 -250" ${sw}/><path d="M-20 -232 Q36 -290 92 -232 Z" fill="${tone('#D9577A', mode)}" ${sw}/>`)
  if (has('scarf')) out.push(box(-20, -119, 40, 14, '#E5484D'), box(5, -108, 12, 34, '#E5484D'))
  if (has('handbag')) out.push(turn(a.armL, -36, -98, `<path d="M-50 -38 Q-36 -62 -28 -38" fill="none" ${sw}/>` + box(-56, -40, 32, 24, '#8B5A3C')))
  if (has('earrings')) out.push('<g transform="' + penche + '">', dot(-44, -150, 5, '#E8C34A'), dot(44, -150, 5, '#E8C34A'), '</g>')
  const forme = (d: string, col: string) => `<path d="${d}" fill="${tone(col, mode)}" ${sw} stroke-linejoin="round"/>`
  if (has('crown')) out.push('<g transform="' + penche + '">', forme('M-30 -214 L-30 -246 L-15 -230 L0 -250 L15 -230 L30 -246 L30 -214 Z', '#E8C34A'), '</g>')
  if (has('beanie')) out.push('<g transform="' + penche + '">', forme('M-46 -188 Q-46 -236 0 -236 Q46 -236 46 -188 Z', '#7B61C9'), box(-48, -196, 96, 12, '#5B46A0'), dot(0, -240, 9, '#FFFFFF'), '</g>')
  if (has('hairclip')) out.push('<g transform="' + penche + '">', forme('M30 -212 L14 -224 L14 -200 Z M30 -212 L46 -224 L46 -200 Z', '#E86AA0'), dot(30, -212, 5, '#E86AA0'), '</g>')
  if (has('mask')) out.push('<g transform="' + penche + '">', `<path d="M-22 -150 L-43 -166 M22 -150 L43 -166" ${sw}/>`, box(-22, -156, 44, 30, '#BFE3F5'), '</g>')
  if (has('necklace')) out.push(`<path d="M-15 -108 Q0 -82 15 -108" fill="none" stroke="${tone('#E8C34A', mode)}" stroke-width="4"/>`, dot(0, -95, 5, '#E8C34A'))
  if (has('tie')) out.push(forme('M-5 -108 L5 -108 L9 -64 L0 -52 L-9 -64 Z', '#C9302C'))
  if (has('bowtie')) out.push(forme('M0 -104 L-16 -114 L-16 -94 Z M0 -104 L16 -114 L16 -94 Z', '#C9302C'))
  if (has('gloves')) out.push(turn(a.armL, -36, -98, dot(-36, -50, 10, '#8B3A62')), turn(a.armR, 36, -98, dot(36, -50, 10, '#8B3A62')))
  if (has('camera')) out.push(`<path d="M-18 -108 L-10 -82 M18 -108 L10 -82" ${sw}/>`, box(-16, -84, 32, 22, '#44444F'), dot(0, -73, 7, '#BFE3F5'))
  if (has('guitar')) out.push(turn(-30, 0, -65, box(8, -69, 52, 8, '#8B5A3C') + dot(-18, -65, 19, '#D99A4E') + dot(2, -65, 14, '#D99A4E') + dot(-10, -65, 5, '#3B2A20')))
  if (has('cup')) out.push(turn(a.armR, 36, -98, box(36, -60, 16, 18, '#FFFFFF') + `<path d="M52 -56 q9 5 0 10" fill="none" ${sw}/>`))
  if (has('flower')) out.push(turn(a.armL, -36, -98, `<path d="M-37 -48 L-50 -82" fill="none" stroke="${tone('#3E8E4A', mode)}" stroke-width="4"/>` + dot(-51, -86, 10, '#E86AA0') + dot(-51, -86, 4, '#FFD23F')))
  if (has('suitcase')) out.push(turn(a.armL, -36, -98, `<path d="M-46 -38 Q-38 -58 -30 -38" fill="none" ${sw}/>` + box(-58, -40, 40, 30, '#3B7DD8')))
  if (has('ring')) out.push(turn(a.armR, 36, -98, box(26, -66, 22, 14, '#8B1E3F') + `<circle cx="37" cy="-71" r="6" fill="none" stroke="${tone('#E8C34A', mode)}" stroke-width="4"/>` + dot(37, -79, 3, '#BFE3F5')))
  if (has('letter')) out.push(turn(a.armL, -36, -98, box(-56, -62, 32, 22, '#FFFFFF') + `<path d="M-56 -62 L-40 -49 L-24 -62" fill="none" ${sw}/>` + dot(-40, -49, 4, '#E5484D')))
  if (has('gift')) out.push(turn(a.armL, -36, -98, box(-56, -62, 30, 28, '#7B61C9') + box(-44, -62, 6, 28, '#FFD23F') + box(-56, -51, 30, 6, '#FFD23F')))
  if (has('tissue')) out.push(turn(a.armR, 36, -98, forme('M26 -54 L46 -60 L52 -40 L40 -44 L32 -36 Z', '#FFFFFF')))
  if (has('photo') || has('torn_photo')) out.push(turn(a.armR, 36, -98, box(24, -82, 30, 34, '#FFFFFF') + box(28, -78, 22, 22, '#BFE3F5') + dot(39, -67, 5, '#D9A06B') + (has('torn_photo') ? `<path d="M39 -82 L34 -72 L43 -64 L36 -56 L40 -48" fill="none" stroke="${tone('#C9302C', mode)}" stroke-width="4"/>` : '')))
  if (has('watch')) out.push(turn(a.armL, -36, -98, box(-46, -66, 20, 9, '#222222') + dot(-36, -61, 6, '#E8C34A')))
  if (has('phone')) out.push(turn(a.armR, 36, -98, box(31, -62, 14, 24, '#22222A')))
  if (has('book')) out.push(turn(a.armL, -36, -98, box(-54, -60, 28, 22, '#8B3A62')))
  const doigts = (sx: number, rot: number) =>
    turn(rot, sx, -98, `<rect x="${sx - 8}" y="-52" width="16" height="11" rx="5" fill="${has('gloves') ? tone('#8B3A62', mode) : skin}" ${sw}/><path d="M${sx - 3} -50 v7 M${sx + 3} -50 v7" stroke="${ink}" stroke-width="1.5"/>`)
  if (['ring', 'torn_photo', 'photo', 'tissue', 'umbrella', 'cup', 'phone'].some(has)) out.push(doigts(36, a.armR))
  if (['letter', 'gift', 'flower', 'suitcase', 'handbag', 'book'].some(has)) out.push(doigts(-36, a.armL))
  out.push('</g>'); if (has('skates')) for (const [x, deg] of [[-pied, a.legL], [pied, a.legR]]) out.push(turn(deg, x, -44, box(x - 12, -6, 24, 10, '#E86A4A') + dot(x - 7, 9, 4, '#333333') + dot(x + 7, 9, 4, '#333333')))
  if (has('skateboard')) out.push(box(-40, 8, 80, 7, '#E0B22E'), dot(-26, 19, 4, '#333333'), dot(26, 19, 4, '#333333'))
  if (has('boots')) for (const [x, deg] of [[-pied, a.legL], [pied, a.legR]]) out.push(turn(deg, x, -44, box(x - 10, -22, 20, 24, '#6B4226') + box(x - 13, -4, 26, 10, '#6B4226')))
  if (has('ball')) out.push(dot(52, -10, 14, '#F08A2A'))

  if (isLying) {
    out.push(`</g>`)
  }

  return out.join('')
}