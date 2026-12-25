import { renderCharacter } from './character'
import { INK, tone } from './color'
import type { Character, Expression, Panel, RenderMode } from './schema'

const nu = (v: string) => v.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
const FENETRE = /en bas de l.immeuble|\d+ ?(e|eme) etage|en bas de chez|sous (sa|la) fenetre|(regard|fix|observ|devant|vers|yeux)[^.!?]*fenetre|fenetre[^.!?]*(allumee|eclairee)/
const PORTE = /(sonne|frappe|toque) (a (la|sa) porte|chez)|ouvre (la |sa )?porte|qui sonne/

export function sceneRecit(panel: Panel, characters: Character[], w: number, h: number, mode: RenderMode): string | null {
  const t = nu(panel.dialogues.map((d) => d.text).join(' '))
  const porte = PORTE.test(t)
  if (!porte && !FENETRE.test(t)) return null
  const chez = characters.find((c) => new RegExp('(chez|fenetre de|porte de) ' + nu(c.name) + '\\b|\\b' + nu(c.name) + ' (lui )?ouvre').test(t))
  const ici = panel.characters.map((p) => characters.find((c) => c.id === p.id)).filter((c): c is Character => !!c)
  const visiteur = ici.find((c) => c.id !== chez?.id) ?? characters.find((c) => c.id !== chez?.id)
  const hote = chez ?? characters.filter((c) => c.id !== visiteur?.id).at(-1)
  if (!visiteur || !hote) return null

  const c = (col: string) => tone(col, mode)
  const r = (x: number, y: number, ww: number, hh: number, col: string) =>
    `<rect x="${x * w}" y="${y * h}" width="${ww * w}" height="${hh * h}" fill="${c(col)}" stroke="${c(INK)}" stroke-width="3"/>`
  const perso = (p: Character, x: number, y: number, k: number, expression: Expression) =>
    `<g transform="translate(${x * w} ${y * h}) scale(${(k * h) / 250})">${renderCharacter(p, { pose: 'stand', expression, outfit: Object.keys(p.outfits)[0]! }, mode)}</g>`

  if (porte) {
    return (
      r(0, 0, 1, 1, '#3D4A73') + r(0, 0.86, 1, 0.14, '#55555F') +
      r(0.42, 0.14, 0.32, 0.74, '#FFD98A') + perso(hote, 0.58, 0.87, 0.66, 'surprise') +
      r(0.74, 0.14, 0.1, 0.74, '#8B5A3C') + r(0.755, 0.5, 0.015, 0.03, '#E8C34A') +
      r(0.36, 0.5, 0.025, 0.05, '#E8C34A') + perso(visiteur, 0.22, 0.95, 0.7, 'hopeful')
    )
  }
  const n = Math.min(12, Math.max(1, Number(/(\d+) ?(?:e|er|eme) etage/.exec(t)?.[1] ?? 8)))
  const bas = 0.92
  const fh = 0.7 / (n + 1)
  const cible = bas - (n + 1) * fh
  let s = r(0, 0, 1, 1, '#1F2A4A') + r(0, bas, 1, 1 - bas, '#2F2F36') + r(0.4, cible - 0.02, 0.3, bas - cible + 0.02, '#4A4468')
  for (let e = 0; e <= n; e++) {
    for (let k = 0; k < 4; k++) {
      s += r(0.42 + k * 0.07, bas - (e + 1) * fh + fh * 0.2, 0.045, fh * 0.6, e === n && k === 2 ? '#FFD98A' : '#2A2F4F')
    }
  }
  s += `<path d="M${0.605 * w} ${(cible + fh / 2) * h} L${0.74 * w} ${0.45 * h}" stroke="${c('#FFD98A')}" stroke-width="3" stroke-dasharray="8 8"/>`
  s += r(0.74, 0.28, 0.23, 0.36, '#4A4468') + r(0.76, 0.31, 0.19, 0.29, '#FFD98A')
  s += `<path d="M${0.76 * w} ${0.31 * h} H${0.84 * w} Q${0.8 * w} ${0.45 * h} ${0.83 * w} ${0.6 * h} H${0.76 * w} Z" fill="${c('#C9635B')}" stroke="${c(INK)}" stroke-width="3"/>`
  s += r(0.855, 0.31, 0.008, 0.29, '#8B5A3C')
  s += `<path d="M${0.95 * w} ${0.31 * h} L${0.915 * w} ${0.34 * h} V${0.63 * h} L${0.95 * w} ${0.6 * h} Z" fill="${c('#BFE3F5')}" stroke="${c(INK)}" stroke-width="3"/>`
  s += r(0.74, 0.64, 0.23, 0.03, '#8B5A3C')

  const tenue = visiteur.outfits[Object.keys(visiteur.outfits)[0]!]!
  const k = h / 420
  const trait = `stroke="${c(INK)}" stroke-width="3"`
  s += `<g transform="translate(${0.2 * w} ${0.95 * h}) scale(${k})">` +
    `<rect x="-24" y="-62" width="18" height="62" rx="6" fill="${c(tenue.bottom)}" ${trait}/><rect x="6" y="-62" width="18" height="62" rx="6" fill="${c(tenue.bottom)}" ${trait}/>` +
    `<rect x="-36" y="-142" width="72" height="88" rx="20" fill="${c(tenue.top)}" ${trait}/>` +
    `<circle cx="-36" cy="-170" r="8" fill="${c(visiteur.skin)}" ${trait}/><circle cx="36" cy="-170" r="8" fill="${c(visiteur.skin)}" ${trait}/>` +
    `<ellipse cx="0" cy="-176" rx="36" ry="38" fill="${c(visiteur.hair.color)}" ${trait}/></g>`
  s += `<circle cx="${0.25 * w}" cy="${0.55 * h}" r="${h * 0.015}" fill="${c('#FFFFFF')}"/><circle cx="${0.27 * w}" cy="${0.5 * h}" r="${h * 0.025}" fill="${c('#FFFFFF')}"/>`
  s += `<ellipse cx="${0.23 * w}" cy="${0.38 * h}" rx="${w * 0.15}" ry="${h * 0.09}" fill="${c('#FFFFFF')}" ${trait}/>`
  s += `<text x="${0.23 * w}" y="${0.4 * h}" text-anchor="middle" font-size="${Math.min(h * 0.06, w * 0.04)}" fill="${c(INK)}">Est-elle là ?</text>`
  return s
}
