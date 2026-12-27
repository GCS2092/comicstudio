import { renderCharacter } from './character'
import { INK, tone } from './color'
import type { Character, Panel, RenderMode } from './schema'

const texte = (p: Panel) => p.dialogues.map((d) => d.text).join(' ').toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')

export const auLit = (p: Panel) => p.background === 'bedroom' && p.characters.some((c) => c.pose === 'lie_down')

export function renderActions(panel: Panel, characters: Character[], w: number, h: number, feetY: number, s: number, mode: RenderMode): string {
  const t = texte(panel)
  const c = (col: string) => tone(col, mode)
  const sw = `stroke="${c(INK)}" stroke-width="3"`
  const box = (x: number, y: number, ww: number, hh: number, col: string) =>
    `<rect x="${x}" y="${y}" width="${ww}" height="${hh}" rx="6" fill="${c(col)}" ${sw}/>`
  const rond = (x: number, y: number, r: number, col: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c(col)}" ${sw}/>`
  const premier = panel.characters[0]
  const ch = characters.find((x) => x.id === premier?.id)
  if (!premier || !ch) return ''
  const x = premier.x * w
  const ici = (svg: string) => `<g transform="translate(${x} ${feetY}) scale(${s})">${svg}</g>`
  let out = ''

  if (auLit(panel)) {
    const k = h / 360
    const hx = w * 0.24
    const hy = h * 0.74
    out += box(0, 0, w, h, '#C9BFD8') + box(0, h * 0.82, w, h * 0.18, '#8A6A48')
    out += box(w * 0.4, h * 0.22, w * 0.2, h * 0.32, '#1F2A4A') + rond(w * 0.53, h * 0.32, h * 0.05, '#F5EFC0')
    out += box(hx - 75 * k, hy - 85 * k, 22 * k, 150 * k, '#8B5A3C') + box(hx - 55 * k, hy + 20 * k, 270 * k, 45 * k, '#A67C52')
    out += box(hx - 52 * k, hy - 40 * k, 75 * k, 75 * k, '#FFFFFF')
    out += `<g transform="translate(${hx + 166 * k} ${hy}) rotate(-90) scale(${k})">${renderCharacter(ch, { pose: 'stand', expression: 'relieved', outfit: premier.outfit }, mode)}</g>`
    out += box(hx + 45 * k, hy - 48 * k, 175 * k, 95 * k, '#7FB2E5')
    out += '<rect width="' + w + '" height="' + h + '" fill="' + c('#1F2A4A') + '" opacity="0.22"/>'
    out += ['z', 'z', 'Z'].map((z, i) => '<text x="' + (hx + (30 + i * 28) * k) + '" y="' + (hy - (50 + i * 24) * k) + '" font-size="' + (22 + i * 8) * k + '" fill="' + c('#FFFFFF') + '">' + z + '</text>').join('')
    const reve = characters.filter((x) => x.id !== ch.id).at(-1)
    if (reve && /revoi|reve|pense a/.test(t)) {
      const cx = w * 0.77
      const cy = h * 0.66
      const r = Math.min(h * 0.23, w * 0.17)
      out += rond(cx - r * 1.5, cy + r * 0.6, r * 0.12, '#FFFFFF') + rond(cx - r * 1.2, cy + r * 0.35, r * 0.18, '#FFFFFF') + rond(cx, cy, r, '#FFFFFF')
      out += `<svg x="${cx - r * 0.75}" y="${cy - r * 0.75}" width="${r * 1.5}" height="${r * 1.5}" viewBox="-60 -230 120 120">${renderCharacter(reve, { pose: 'stand', expression: 'joy', outfit: Object.keys(reve.outfits)[0]! }, mode)}</svg>`
    }
  }
  if (brosse(t)) {
    out += ici('<path d="M2 -142 L80 -127" stroke="' + c('#3B7DD8') + '" stroke-width="7" stroke-linecap="round"/>' + box(-6, -150, 18, 7, '#FFFFFF') + rond(-9, -138, 6, '#FFFFFF') + rond(-1, -133, 4, '#FFFFFF') + rond(73, -129, 9, ch.skin))
  }
  if (/\bdouche\b/.test(t)) {
    let eau = ''
    for (let i = 0; i < 6; i++) eau += '<path d="M' + (-72 + i * 6) + ' -238 l' + (6 + i * 9) + ' ' + (55 - i * 3) + '" stroke="' + c('#3B7DD8') + '" stroke-width="4" stroke-dasharray="10 7" stroke-linecap="round"/>'
    out += ici(box(-122, -262, 10, 160, '#8C8C94') + box(-122, -262, 52, 10, '#8C8C94') + box(-84, -258, 34, 18, '#8C8C94') + eau)
    out += ici(box(-95, -112, 190, 160, '#BFE3F5') + box(-102, -120, 204, 11, '#8C8C94'))
  }
  if (/\bchant(e|es|ent)\b|la la/.test(t)) {
    out += ici(note(-80, -200, 46, c('#7B61C9')) + note(75, -215, 46, c('#7B61C9')) + note(95, -150, 46, c('#7B61C9')))
  }
  if (enVoiture(t)) {
    out += '<path d="M' + (x - h * 0.13) + ' ' + h * 0.74 + ' L' + (x + h * 0.12) + ' ' + h + '" stroke="' + c('#22222A') + '" stroke-width="' + h * 0.035 + '"/>'
    if (/au volant|je conduis|ma voiture/.test(t)) {
      out += '<ellipse cx="' + x + '" cy="' + h * 1.02 + '" rx="' + h * 0.42 + '" ry="' + h * 0.16 + '" fill="none" stroke="' + c('#22222A') + '" stroke-width="14"/>'
    } else {
      const k = w * 0.14
      out += '<g transform="translate(' + k + ' ' + h + ') scale(1.3) translate(' + -k + ' ' + -h + ')">'
      out += '<ellipse cx="' + k + '" cy="' + h * 0.95 + '" rx="' + h * 0.2 + '" ry="' + h * 0.06 + '" fill="none" stroke="' + c('#22222A') + '" stroke-width="10"/>'
      out += box(k - h * 0.17, h * 0.9, h * 0.34, h * 0.2, '#2F3B4C') + rond(k - h * 0.09, h * 0.91, h * 0.025, '#E0AC82') + rond(k + h * 0.09, h * 0.91, h * 0.025, '#E0AC82')
      out += rond(k, h * 0.83, h * 0.09, '#3B2A20') + box(k - h * 0.1, h * 0.73, h * 0.2, h * 0.06, '#22335A') + '</g>'
    }
    if (/retroviseur/.test(t)) {
      out += box(w * 0.68, h * 0.33, w * 0.27, h * 0.19, '#22222A')
      out += '<svg x="' + w * 0.69 + '" y="' + h * 0.34 + '" width="' + w * 0.25 + '" height="' + h * 0.17 + '" viewBox="-45 -198 90 56" preserveAspectRatio="xMidYMid meet">' + renderCharacter(ch, { pose: 'stand', expression: premier.expression, outfit: premier.outfit }, mode) + '</svg>'
    }
  }
  if (/musique|radio|chanson/.test(t)) {
    out += box(w * 0.74, h * 0.76, w * 0.2, h * 0.14, '#33333B') + rond(w * 0.78, h * 0.83, h * 0.035, '#8C8C94')
    out += [[0.66, 0.66], [0.8, 0.62], [0.9, 0.7]].map(([a, b]) => note(w * a, h * b, h * 0.13, c('#7B61C9'))).join('')
  }
  const nu = (v: string) => v.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  const absent = characters.find((p) => p.id !== ch.id && new RegExp('(pens|revoi|rev)\\w* (a |de )?' + nu(p.name) + '\\b').test(t))
  if (absent && !auLit(panel)) {
    const r = Math.min(h * 0.18, w * 0.15)
    const cx = w * 0.17
    const cy = h * 0.42
    out += rond(cx + r * 1.45, cy - r * 0.1, r * 0.1, '#FFFFFF') + rond(cx + r * 1.15, cy, r * 0.15, '#FFFFFF') + rond(cx, cy, r, '#FFFFFF')
    out += '<svg x="' + (cx - r * 0.75) + '" y="' + (cy - r * 0.75) + '" width="' + r * 1.5 + '" height="' + r * 1.5 + '" viewBox="-60 -230 120 120">' + renderCharacter(absent, { pose: 'stand', expression: 'joy', outfit: Object.keys(absent.outfits)[0]! }, mode) + '</svg>'
  }
  return out
}

const brosse = (t: string) => /brosse\w* (les |ses )?dents/.test(t)
const reveil = (p: Panel) => p.background === 'bedroom' && !auLit(p) && /reveil|se leve\b/.test(texte(p))

export function sansPense(panel: Panel, characters: Character[]): Panel {
  const t = texte(panel)
  if (!enVoiture(t)) return panel
  const nu = (v: string) => v.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  const pense = characters.find((p) => new RegExp('(pens|revoi|rev)\\w* (a |de )?' + nu(p.name) + '\\b').test(t))
  const autre = characters.find((p) => p.id !== pense?.id)
  const premier = panel.characters[0]
  if (!pense || !autre) return panel
  const passager = panel.characters.find((p) => p.id !== pense.id) ?? { pose: 'stand' as const, expression: 'sad' as const, scale: 1, rotation: 0, zIndex: 0, ...(premier as Partial<typeof premier> | undefined), id: autre.id, outfit: Object.keys(autre.outfits)[0]! }
  return { ...panel, interaction: undefined, characters: [{ ...passager, x: 0.5, flip: false }] }
}

export function planAction(p: Panel) {
  if (/\bdouche\b/.test(texte(p)) || reveil(p)) return 'wide' as const
  return brosse(texte(p)) || enVoiture(texte(p)) ? ('medium' as const) : undefined
}

export function brasAction(p: Panel) {
  if (/au volant|je conduis/.test(texte(p))) return { armL: -28, armR: 28 }
  if (reveil(p)) return { armL: 140, armR: -140 }
  return brosse(texte(p)) ? { armR: -130 } : undefined
}

export function renderFond(p: Panel, w: number, h: number, mode: RenderMode): string {
  const c = (col: string) => tone(col, mode)
  if (enVoiture(texte(p))) return '<rect width="' + w + '" height="' + h + '" fill="' + c('#55607A') + '"/><rect x="' + w * 0.03 + '" y="' + h * 0.06 + '" width="' + w * 0.94 + '" height="' + h * 0.62 + '" rx="30" fill="' + c('#BFD8F0') + '" stroke="' + c(INK) + '" stroke-width="4"/>' + paysage(w, h, c)
  if (reveil(p)) return '<circle cx="' + w * 0.43 + '" cy="' + h * 0.3 + '" r="' + h * 0.08 + '" fill="' + c('#FFD23F') + '"/>'
  if (!/\bdouche\b/.test(texte(p))) return ''
  let s = '<rect width="' + w + '" height="' + h + '" fill="' + c('#C4E3E9') + '"/>'
  for (let i = 1; i < 10; i++) s += '<path d="M' + (w * i) / 10 + ' 0 V' + h + ' M0 ' + (h * i) / 7 + ' H' + w + '" stroke="' + c('#FFFFFF') + '" stroke-width="2"/>'
  return s
}

const enVoiture = (t: string) => /retroviseur|au volant|chauffeur|m.emmen|je conduis|dans (la|ma|sa) voiture/.test(t)

function paysage(w: number, h: number, c: (col: string) => string) {
  const r = (x: number, y: number, ww: number, hh: number, col: string, rx = 0) =>
    '<rect x="' + w * x + '" y="' + h * y + '" width="' + w * ww + '" height="' + h * hh + '" rx="' + rx + '" fill="' + c(col) + '"/>'
  let s = r(0.035, 0.48, 0.93, 0.19, '#8FBF6B') + r(0.035, 0.59, 0.93, 0.08, '#8C8C94')
  for (let i = 0; i < 6; i++) s += r(0.07 + i * 0.16, 0.625, 0.07, 0.012, '#FFFFFF')
  for (const x of [0.09, 0.29, 0.73, 0.9]) s += r(x - 0.008, 0.45, 0.016, 0.11, '#8A5A3B') + '<circle cx="' + w * x + '" cy="' + h * 0.43 + '" r="' + h * 0.065 + '" fill="' + c('#4F8A4B') + '"/>'
  return s + r(0.36, 0.56, 0.28, 0.44, '#3A4157', 30)
}

function note(x: number, y: number, k: number, col: string) {
  return '<g transform="translate(' + x + ' ' + y + ') scale(' + k / 46 + ')" fill="' + col + '" stroke="' + col + '" stroke-width="4">' +
    '<ellipse cx="-9" cy="0" rx="7" ry="5"/><ellipse cx="15" cy="-5" rx="7" ry="5"/><path d="M-3 0 V-30 L21 -35 V-5" fill="none"/></g>'
}
