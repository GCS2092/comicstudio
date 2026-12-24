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
    out += box(hx - 75 * k, hy - 85 * k, 22 * k, 150 * k, '#8B5A3C') + box(hx - 55 * k, hy + 20 * k, 270 * k, 45 * k, '#A67C52')
    out += box(hx - 52 * k, hy - 40 * k, 75 * k, 75 * k, '#FFFFFF')
    out += `<g transform="translate(${hx + 166 * k} ${hy}) rotate(-90) scale(${k})">${renderCharacter(ch, { pose: 'stand', expression: 'relieved', outfit: premier.outfit }, mode)}</g>`
    out += box(hx + 45 * k, hy - 48 * k, 175 * k, 95 * k, '#7FB2E5')
    const reve = characters.filter((x) => x.id !== ch.id).at(-1)
    if (reve && /revoi|reve|pense a/.test(t)) {
      const cx = w * 0.77
      const cy = h * 0.66
      const r = h * 0.23
      out += rond(cx - r * 1.5, cy + r * 0.6, r * 0.12, '#FFFFFF') + rond(cx - r * 1.2, cy + r * 0.35, r * 0.18, '#FFFFFF') + rond(cx, cy, r, '#FFFFFF')
      out += `<svg x="${cx - r * 0.75}" y="${cy - r * 0.75}" width="${r * 1.5}" height="${r * 1.5}" viewBox="-60 -230 120 120">${renderCharacter(reve, { pose: 'stand', expression: 'joy', outfit: Object.keys(reve.outfits)[0]! }, mode)}</svg>`
    }
  }
  if (/brosse\w* (les |ses )?dents/.test(t)) {
    out += ici(box(2, -147, 62, 8, '#3B7DD8') + box(-4, -153, 20, 7, '#FFFFFF') + rond(-10, -140, 6, '#FFFFFF') + rond(-2, -134, 4, '#FFFFFF'))
  }
  if (/\bdouche\b/.test(t)) {
    let eau = ''
    for (let i = -4; i <= 4; i++) eau += `<path d="M${i * 9} -262 l${i * 4} ${28 + (Math.abs(i) % 2) * 14}" stroke="${c('#3B7DD8')}" stroke-width="4" stroke-linecap="round"/>`
    out += ici(box(-6, -300, 12, 30, '#8C8C94') + box(-42, -275, 84, 12, '#8C8C94') + eau)
    out += ici(`<rect x="-95" y="-112" width="190" height="160" rx="8" fill="${c('#BFE3F5')}" ${sw}/>` + box(-100, -118, 200, 10, '#8C8C94'))
  }
  if (/\bchant(e|es|ent)\b|la la/.test(t)) {
    out += ici([[-80, -200, '&#9834;'], [75, -215, '&#9835;'], [95, -150, '&#9834;']].map(([nx, ny, note]) => `<text x="${nx}" y="${ny}" font-size="46" text-anchor="middle" fill="${c('#7B61C9')}">${note}</text>`).join(''))
  }
  return out
}
