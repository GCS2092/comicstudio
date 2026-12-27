import { renderCharacter } from './character'
import { INK, tone } from './color'
import type { Character, Expression, Panel, RenderMode } from './schema'

const nu = (v: string) => v.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
const FENETRE = /en bas de l.immeuble|\d+ ?(e|eme) etage|en bas de chez|sous (sa|la) fenetre|(regard|fix|observ|devant|vers|yeux)[^.!?]*fenetre|fenetre[^.!?]*(allumee|eclairee)/
const PORTE = /(sonne|frappe|toque) (a (la|sa) porte|chez)|ouvre (la |sa )?porte|qui sonne/

export function sceneRecit(panel: Panel, characters: Character[], w: number, h: number, mode: RenderMode): string | null {
  if (panel.background === 'restaurant') return table(panel, characters, w, h, mode)
  if (estDispute(panel) && characters.length > 1) return dispute(panel, characters, w, h, mode)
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
      r(0.36, 0.5, 0.025, 0.05, '#E8C34A') + perso(visiteur, 0.22, 0.95, 0.7, 'worried')
    )
  }
  const haut = w > h * 1.2 ? h * 0.22 : 0
  h -= haut
  const n = Math.min(12, Math.max(1, Number(/(\d+) ?(?:e|er|eme) etage/.exec(t)?.[1] ?? 8)))
  const bas = 0.74
  const u = Math.min(w, h)
  const fh = 0.6 / (n + 1)
  const cible = bas - (n + 1) * fh
  const trait = `stroke="${c(INK)}" stroke-width="3"`
  const rond = (x: number, y: number, rad: number, col: string, op = 1) =>
    `<circle cx="${x * w}" cy="${y * h}" r="${rad * u}" fill="${c(col)}" opacity="${op}"/>`
  const texte = (x: number, y: number, mot: string, taille: number, col: string) =>
    `<text x="${x * w}" y="${y * h}" text-anchor="middle" font-family="Comic Sans MS, sans-serif" font-size="${taille * u}" fill="${c(col)}">${mot}</text>`

  let s = r(0, 0, 1, 1, '#1F2A4A')
  for (let i = 0; i < 40; i++) s += rond(((i * 37) % 101) / 101, ((i * 23) % 47) / 100, 0.004, '#FFFFFF', 0.7)
  s += rond(0.12, 0.17, 0.11, '#F5EFC0', 0.15) + rond(0.12, 0.17, 0.065, '#F5EFC0')

  const voisins = [[-0.02, 0.2, 0.4], [0.17, 0.22, 0.26], [0.7, 0.17, 0.3], [0.86, 0.16, 0.42]] as const
  voisins.forEach(([x, large, haut], b) => {
    s += r(x, bas - haut, large, haut, b % 2 ? '#343B63' : '#2C3357')
    for (let e = 0; e < Math.floor(haut / 0.07); e++) {
      for (let k = 0; k < 3; k++) {
        s += r(x + large * (0.12 + k * 0.3), bas - haut + 0.02 + e * 0.065, large * 0.18, 0.035, (e * 5 + k * 3 + b) % 7 === 0 ? '#E8C97A' : '#1B2140')
      }
    }
  })

  s += r(0.4, cible - 0.02, 0.3, bas - cible + 0.02, '#4A4468') + r(0.39, cible - 0.035, 0.32, 0.018, '#5B5480')
  for (let e = 0; e <= n; e++) {
    for (let k = 0; k < 4; k++) {
      const elle = e === n && k === 2
      if (elle) s += rond(0.582, cible + fh / 2, 0.055, '#FFD98A', 0.3)
      s += r(0.42 + k * 0.07, bas - (e + 1) * fh + fh * 0.2, 0.045, fh * 0.6, elle ? '#FFD98A' : '#2A2F4F')
    }
  }
  s += r(0.515, bas - fh * 0.9, 0.07, fh * 0.9, '#8B5A3C')

  s += `<path d="M${0.605 * w} ${(cible + fh / 2) * h} L${0.73 * w} ${0.27 * h}" stroke="${c('#FFD98A')}" stroke-width="3" stroke-dasharray="8 8"/>`
  s += r(0.715, 0.12, 0.27, 0.335, '#FFFFFF') + r(0.73, 0.13, 0.24, 0.29, '#4A4468') + r(0.75, 0.155, 0.2, 0.23, '#FFD98A')
  s += `<path d="M${0.75 * w} ${0.155 * h} H${0.84 * w} Q${0.79 * w} ${0.27 * h} ${0.825 * w} ${0.385 * h} H${0.75 * w} Z" fill="${c('#C9635B')}" ${trait}/>`
  s += r(0.855, 0.155, 0.008, 0.23, '#8B5A3C')
  s += `<path d="M${0.95 * w} ${0.155 * h} L${0.915 * w} ${0.18 * h} V${0.41 * h} L${0.95 * w} ${0.385 * h} Z" fill="${c('#BFE3F5')}" ${trait}/>`
  s += r(0.73, 0.42, 0.24, 0.022, '#8B5A3C')

  s += r(0, bas, 1, 0.035, '#77777F') + r(0, 0.775, 1, 0.115, '#2F2F36') + r(0, 0.89, 1, 0.11, '#8C8C94') + r(0, 0.89, 1, 0.015, '#C9C5BC')
  for (let i = 1; i < 6; i++) s += r(i / 6, 0.905, 0.004, 0.095, '#6F6F78')
  for (let i = 0; i < 6; i++) s += r(0.04 + i * 0.17, 0.83, 0.08, 0.008, '#FFFFFF')
  for (const x of [0.05, 0.66]) {
    s += rond(x, 0.56, 0.11, '#FFE27A', 0.18) + rond(x, 0.56, 0.06, '#FFE27A', 0.3)
    s += r(x - 0.005, 0.57, 0.01, bas - 0.54, '#8C8C94') + rond(x, 0.56, 0.022, '#FFF3B0')
  }
  const voiture = (x: number, y: number, col: string, sens: number) =>
    `<g transform="translate(${x * w} ${y * h}) scale(${(sens * u) / 600} ${u / 600})">` +
    `<path d="M75 -20 L230 -45 V15 Z" fill="${c('#FFF3B0')}" opacity="0.3"/>` +
    `<path d="M-160 -35 H-105 M-175 -18 H-105 M-150 -2 H-105" stroke="${c('#AAB4C2')}" stroke-width="4" stroke-linecap="round"/>` +
    `<path d="M-90 0 V-32 L-55 -38 L-32 -68 H32 L58 -38 L88 -32 V0 Z" fill="${c(col)}" ${trait}/>` +
    `<path d="M-30 -62 H-3 V-40 H-46 Z M5 -62 H30 L48 -40 H5 Z" fill="${c('#BFE3F5')}" ${trait}/>` +
    `<circle cx="-52" cy="2" r="17" fill="${c('#111118')}" ${trait}/><circle cx="52" cy="2" r="17" fill="${c('#111118')}" ${trait}/></g>`
  s += voiture(0.55, 0.84, '#3B7DD8', 1) + voiture(0.85, 0.872, '#C9463D', -1)

  const tenue = visiteur.outfits[Object.keys(visiteur.outfits)[0]!]!
  const bloc = (x: number, y: number, ww: number, hh: number, col: string) =>
    `<rect x="${x}" y="${y}" width="${ww}" height="${hh}" rx="9" fill="${c(col)}" ${trait}/>`
  s += `<g transform="translate(${0.2 * w} ${0.965 * h}) scale(${h / 620})">` +
    `<ellipse cx="0" cy="2" rx="52" ry="9" fill="${c('#111118')}" opacity="0.4"/>` +
    bloc(-24, -62, 18, 62, tenue.bottom) + bloc(6, -62, 18, 62, tenue.bottom) +
    bloc(-52, -136, 18, 70, tenue.top) + bloc(-36, -142, 72, 88, tenue.top) +
    bloc(32, -118, 40, 18, tenue.top) + bloc(64, -138, 22, 36, '#22222A') + bloc(68, -133, 14, 24, '#BFE3F5') +
    `<circle cx="-36" cy="-170" r="8" fill="${c(visiteur.skin)}" ${trait}/><circle cx="36" cy="-170" r="8" fill="${c(visiteur.skin)}" ${trait}/>` +
    `<ellipse cx="0" cy="-176" rx="36" ry="38" fill="${c(visiteur.hair.color)}" ${trait}/>` +
    (visiteur.hair.style === 'long' ? bloc(-38, -176, 76, 66, visiteur.hair.color) : '') + `</g>`

  s += `<ellipse cx="${0.19 * w}" cy="${0.52 * h}" rx="${0.17 * u}" ry="${0.065 * u}" fill="${c('#FFFFFF')}" ${trait}/>`
  s += rond(0.205, 0.575, 0.016, '#FFFFFF') + rond(0.21, 0.595, 0.01, '#FFFFFF') + texte(0.19, 0.53, /est.il/.test(t) ? 'Est-il là ?' : /est.elle/.test(t) ? 'Est-elle là ?' : 'Tu es là ?', 0.04, INK)
  s += `<path d="M${0.2 * w + h * 0.121} ${0.771 * h} L${0.68 * w} ${0.67 * h}" stroke="${c('#FFFFFF')}" stroke-width="3" stroke-dasharray="8 8"/>`
  s += r(0.675, 0.59, 0.32, 0.15, '#FFFFFF') + r(0.69, 0.6, 0.29, 0.13, '#22222A') + r(0.705, 0.615, 0.26, 0.055, '#FFFFFF')
  s += texte(0.835, 0.652, 'Je suis en bas…', 0.031, INK) + texte(0.835, 0.71, 'Envoyer ?', 0.031, '#7FB2E5')
  return '<rect width="' + w + '" height="' + (h + haut) + '" fill="' + c('#1F2A4A') + '"/><g transform="translate(0 ' + haut + ')">' + s + '</g>'
}

function table(panel: Panel, characters: Character[], w: number, h: number, mode: RenderMode): string {
  const c = (col: string) => tone(col, mode)
  const r = (x: number, y: number, ww: number, hh: number, col: string) =>
    '<rect x="' + x * w + '" y="' + y * h + '" width="' + ww * w + '" height="' + hh * h + '" rx="6" fill="' + c(col) + '" stroke="' + c(INK) + '" stroke-width="3"/>'
  const rond = (x: number, y: number, rad: number, col: string, op = 1) =>
    '<circle cx="' + x * w + '" cy="' + y * h + '" r="' + rad * h + '" fill="' + c(col) + '" opacity="' + op + '"/>'
  const k = Math.min((h * 0.8) / 250, w / 370)
  let s = r(0, 0, 1, 1, '#8E4B45')
  for (const x of [0.1, 0.5, 0.9]) s += rond(x, 0.3, 0.09, '#F5D97A', 0.25) + rond(x, 0.3, 0.04, '#F5D97A')
  for (const x of panel.characters.length > 1 ? panel.characters.map((p) => p.x) : [0.3, 0.7]) s += r(x - 0.11, 0.55, 0.22, 0.45, '#7A4A2B')
  for (const p of panel.characters) {
    const ch = characters.find((x) => x.id === p.id)
    if (!ch) continue
    const perso = { ...ch, accessories: [...new Set([...(ch.accessories ?? []), ...(p.accessories ?? [])])] }
    const x = panel.characters.length > 1 ? p.x : 0.3
    s += '<g transform="translate(' + x * w + ' ' + 1.02 * h + ') scale(' + k + ')">' + renderCharacter(perso, { pose: 'stand', expression: p.expression, outfit: p.outfit }, mode) + '</g>'
  }
  s += r(0.08, 0.87, 0.84, 0.16, '#FFFFFF') + r(0.2, 0.89, 0.14, 0.025, '#BFE3F5') + r(0.66, 0.89, 0.14, 0.025, '#BFE3F5')
  return s + r(0.492, 0.76, 0.016, 0.11, '#FFF3E0') + rond(0.5, 0.73, 0.07, '#FFB627', 0.3) + rond(0.5, 0.73, 0.025, '#FFB627')
}

export function estDispute(panel: Panel): boolean {
  const t = nu(panel.dialogues.map((d) => d.text).join(' '))
  const a = (e: Expression) => panel.characters.some((p) => p.expression === e)
  return a('anger') || /se disputent|dispute entre/.test(t) || (a('disappointed') && /desole|pardon/.test(t))
}

function dispute(panel: Panel, characters: Character[], w: number, h: number, mode: RenderMode): string {
  const c = (col: string) => tone(col, mode)
  const trait = 'stroke="' + c(INK) + '" stroke-width="3"'
  const bloc = (x: number, y: number, ww: number, hh: number, col: string) =>
    '<rect x="' + x + '" y="' + y + '" width="' + ww + '" height="' + hh + '" rx="8" fill="' + c(col) + '" ' + trait + '/>'
  const ici = panel.characters.flatMap((p) => {
    const ch = characters.find((x) => x.id === p.id)
    return ch ? [{ p, ch, x: p.x }] : []
  })
  if (ici.length === 1) {
    const autre = characters.find((x) => x.id !== ici[0]!.ch.id)!
    ici.push({ p: { ...ici[0]!.p, id: autre.id, expression: 'sad', outfit: Object.keys(autre.outfits)[0]! }, ch: autre, x: 0.85 })
  }
  const dos = ici.find((v) => v.p.expression === 'disappointed') ?? ici.find((v) => v.p.expression !== 'anger') ?? ici[1]!
  const k = Math.min((h * 0.7) / 230, w / 330)

  let s = bloc(0, 0, w, h, '#8F879E') + bloc(0, h * 0.8, w, h * 0.2, '#5E4A3E')
  s += bloc(w * 0.04, h * 0.3, w * 0.16, h * 0.28, '#2C3357')
  for (let i = 0; i < 7; i++) s += '<path d="M' + w * (0.06 + i * 0.019) + ' ' + h * (0.33 + (i % 3) * 0.06) + ' l-5 ' + h * 0.05 + '" stroke="' + c('#8FB3D9') + '" stroke-width="2"/>'
  s += '<path d="M' + w * 0.52 + ' ' + h * 0.3 + ' l' + -w * 0.035 + ' ' + h * 0.17 + ' l' + w * 0.05 + ' ' + h * 0.1 + ' l' + -w * 0.045 + ' ' + h * 0.2 + ' l' + w * 0.03 + ' ' + h * 0.23 + '" fill="none" stroke="' + c('#3A2A40') + '" stroke-width="6" stroke-linejoin="round"/>'

  for (const v of ici) {
    const tenue = v.ch.outfits[v.p.outfit] ?? v.ch.outfits[Object.keys(v.ch.outfits)[0]!]!
    const dessin = v === dos
      ? bloc(-24, -62, 18, 62, tenue.bottom) + bloc(6, -62, 18, 62, tenue.bottom) + bloc(-52, -136, 18, 70, tenue.top) + bloc(34, -136, 18, 70, tenue.top) + bloc(-36, -142, 72, 88, tenue.top) +
        '<ellipse cx="0" cy="-168" rx="38" ry="36" fill="' + c(v.ch.hair.color) + '" ' + trait + '/>' + (v.ch.hair.style === 'long' ? bloc(-40, -172, 80, 70, v.ch.hair.color) : '')
      : renderCharacter(v.ch, { pose: v.p.expression === 'anger' ? 'cross_arms' : 'reach', expression: v.p.expression, outfit: v.p.outfit }, mode)
    s += '<g transform="translate(' + v.x * w + ' ' + h * 0.95 + ') scale(' + k + ')">' + dessin + '</g>'
  }

  if (/ecri|message|appel|repond/.test(nu(panel.dialogues.map((d) => d.text).join(' ')))) {
    s += bloc(w * 0.03, h * 0.66, w * 0.2, h * 0.14, '#22222A') +
      '<text x="' + w * 0.13 + '" y="' + h * 0.745 + '" text-anchor="middle" font-family="sans-serif" font-size="' + Math.min(h * 0.045, w * 0.024) + '" fill="' + c('#FFFFFF') + '">Aucun message</text>'
  }
  return s
}
