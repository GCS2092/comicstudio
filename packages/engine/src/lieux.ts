import { INK, tone } from './color'
import type { RenderMode } from './schema'

export type Lieu = 'chambre' | 'cuisine' | 'salon' | 'bureau' | 'terrasse' | 'parc' | 'rue' | 'plage' | 'foret'
export type Moment = 'matin' | 'jour' | 'nuit'

export function choisirLieu(t: string, decor: string, action: string): Lieu {
  if (/\bcuisine\b/.test(t)) return 'cuisine'
  if (/\bchambre\b/.test(t)) return 'chambre'
  if (/\bsalon\b/.test(t)) return 'salon'
  if (/\bbureau\b|\bclasse\b|bibliotheque/.test(t)) return 'bureau'
  if (/terrasse|au cafe\b/.test(t)) return 'terrasse'
  if (/\bplage\b|bord de mer|a la mer/.test(t)) return 'plage'
  if (/\bforet\b|les bois/.test(t)) return 'foret'
  if (/\brue\b|trottoir|en ville/.test(t)) return 'rue'
  if (/\bparc\b|jardin|dehors/.test(t)) return 'parc'
  const connus: Record<string, Lieu> = { kitchen: 'cuisine', bedroom: 'chambre', living: 'salon', office: 'bureau', classroom: 'bureau', park: 'parc', street: 'rue', street_night: 'rue', beach: 'plage', forest: 'foret', forest_night: 'foret' }
  const parAction: Record<string, Lieu> = { lit: 'chambre', pleurer: 'chambre', devoirs: 'bureau', manger: 'cuisine', courir: 'parc' }
  return connus[decor] ?? parAction[action] ?? 'salon'
}

export function choisirMoment(t: string, action: string): Moment {
  if (/\bmatin\b|reveil|petit.dejeune|aube/.test(t)) return 'matin'
  if (/\bnuit\b|\bsoir\b|minuit|soiree/.test(t)) return 'nuit'
  if (/\bmidi\b|apres.midi|sieste|journee/.test(t)) return 'jour'
  return action === 'lit' && /\bdor|endor|se coucher/.test(t) ? 'nuit' : 'jour'
}

export function renderLieu(lieu: Lieu, moment: Moment, w: number, h: number, feetY: number, s: number, mode: RenderMode): string {
  const c = (col: string) => tone(col, mode)
  const bord = `stroke="${tone(INK, mode)}" stroke-width="3" stroke-linejoin="round"`
  const r = (x: number, y: number, lw: number, lh: number, col: string) => `<rect x="${x}" y="${y}" width="${lw}" height="${lh}" rx="3" fill="${c(col)}" ${bord}/>`
  const o = (x: number, y: number, rad: number, col: string) => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${c(col)}" ${bord}/>`
  const p = (d: string, col: string) => `<path d="${d}" fill="${c(col)}" ${bord}/>`
  const plat = (x: number, y: number, lw: number, lh: number, col: string) => `<rect x="${x}" y="${y}" width="${lw}" height="${lh}" fill="${c(col)}"/>`
  const nuit = moment === 'nuit'
  const ciel = nuit ? '#27345C' : moment === 'matin' ? '#FFD9A8' : '#BFE3F5'
  const astre = (x: number, y: number) =>
    nuit
      ? o(x, y, 11, '#F5F0C8') + [[-22, -10], [18, 14], [-12, 18]].map(([a, b]) => `<circle cx="${x + a!}" cy="${y + b!}" r="2" fill="${c('#FFFFFF')}"/>`).join('')
      : o(x, moment === 'matin' ? y + 14 : y, 12, moment === 'matin' ? '#FF9E5E' : '#FFD23F')
  const fenetre = (x: number, y: number) => r(x, y, 78, 74, ciel) + astre(x + 52, y + 24) + `<path d="M${x + 39} ${y} v74 M${x} ${y + 37} h78" ${bord}/>`
  const cadre = (x: number, y: number) => r(x, y, 52, 40, '#8B5A3C') + plat(x + 7, y + 7, 38, 26, '#BFE3F5') + p(`M${x + 7} ${y + 33} l14 -18 l10 12 l6 -6 l8 12 Z`, '#5E9E5A')
  const livres = (x: number, y: number) => ['#E86A4A', '#3FA796', '#E0B22E', '#7B61C9', '#3B7DD8'].map((col, i) => r(x + i * 13, y - 34 + (i % 2) * 5, 11, 34 - (i % 2) * 5, col)).join('') + r(x - 8, y, 82, 7, '#8B5A3C')
  const plante = (x: number) => p(`M${x} -52 Q${x - 30} -70 ${x - 22} -100 Q${x - 2} -84 ${x} -52 Z`, '#4F8A4B') + p(`M${x} -52 Q${x + 28} -74 ${x + 18} -106 Q${x - 2} -86 ${x} -52 Z`, '#5E9E5A') + p(`M${x - 14} -52 h28 l-5 30 h-18 Z`, '#C9573D')
  const sol = feetY - 22 * s
  const groupe = (svg: string) => `<g transform="translate(${w / 2} ${feetY}) scale(${s})">${svg}</g>`
  const interieur = (mur: string, plancher: string) => plat(0, 0, w, h, mur) + r(0, sol, w, h - sol, plancher) + r(0, sol - 10 * s, w, 10 * s, '#F5F0E6')

  let fond = ''
  if (lieu === 'rue') {
    fond = plat(0, 0, w, h, ciel)
    const couleurs = ['#C9BBA8', '#A9B8C9', '#D9A58A', '#B7C4A8', '#C2B2CF']
    couleurs.forEach((col, i) => {
      const lw = w / 5
      const haut = (200 + (i % 3) * 40) * s
      fond += r(i * lw, sol - haut, lw, haut, col)
      for (let k = 0; k < 3; k++) for (const dx of [0.18, 0.6]) fond += r(i * lw + lw * dx, sol - haut + (22 + k * 52) * s, lw * 0.22, 28 * s, nuit ? '#FFE27A' : '#BFE3F5')
    })
    fond += r(0, sol, w, h - sol, '#B9B2A8') + plat(0, sol + 26 * s, w, h, '#6B6B73') + groupe(astre(120, -292) + r(-182, -230, 8, 210, '#55555F') + o(-178, -236, 14, '#FFE27A'))
  } else if (lieu === 'plage') {
    fond = plat(0, 0, w, h, ciel) + plat(0, sol - 70 * s, w, 70 * s, '#4C9BD9') + r(0, sol, w, h - sol, '#F2D79B')
    for (let i = 0; i < 6; i++) fond += `<path d="M${(w * i) / 6 + 10} ${sol - (i % 2 ? 48 : 24) * s} q12 -8 24 0 t24 0" fill="none" stroke="${c('#FFFFFF')}" stroke-width="3"/>`
    fond += groupe(astre(110, -270) + r(-176, -170, 7, 150, '#8B5A3C') + p('M-222 -160 Q-172 -222 -122 -160 Z', '#E86A4A') + o(172, -30, 16, '#F08A2A'))
  } else if (lieu === 'foret') {
    fond = plat(0, 0, w, h, ciel) + r(0, sol, w, h - sol, '#6E9A55')
    const sapin = (x: number, k: number, col: string) => plat(x - 6 * k, sol - 30 * k, 12 * k, 34 * k, '#6E4630') + p(`M${x} ${sol - 200 * k} L${x + 46 * k} ${sol - 110 * k} L${x + 24 * k} ${sol - 110 * k} L${x + 56 * k} ${sol - 28 * k} L${x - 56 * k} ${sol - 28 * k} L${x - 24 * k} ${sol - 110 * k} L${x - 46 * k} ${sol - 110 * k} Z`, col)
    for (let i = 0; i <= 8; i++) fond += sapin((w * i) / 8, s * 0.8, '#7FAE7A')
    for (const x of [0.04, 0.16, 0.86, 0.97]) fond += sapin(w * x, s * 1.15, '#3F7A45')
    fond += groupe(astre(100, -290))
  } else if (lieu === 'parc') {
    fond = plat(0, 0, w, h, ciel) + p(`M0 ${sol} Q${w * 0.25} ${sol - 80 * s} ${w * 0.55} ${sol} Q${w * 0.8} ${sol - 60 * s} ${w} ${sol} Z`, '#A8CF8E') + r(0, sol, w, h - sol, '#8CBF6B')
    const arbre = (x: number) => r(x - 7, -110, 14, 90, '#8B5A3C') + o(x - 22, -122, 28, '#4F8A4B') + o(x + 22, -124, 28, '#4F8A4B') + o(x, -150, 36, '#5E9E5A')
    fond += groupe(arbre(-170) + arbre(175) + astre(110, -270))
  } else if (lieu === 'terrasse') {
    fond = plat(0, 0, w, h, ciel) + r(w * 0.04, h * 0.2, w * 0.92, sol - h * 0.2, '#E9C9A0') + r(0, sol, w, h - sol, '#B9B2A8')
    for (let i = 0; i < 10; i++) fond += p(`M${(w * i) / 10} ${h * 0.14} h${w / 10} v${h * 0.08} q${-w / 20} ${h * 0.04} ${-w / 10} 0 Z`, i % 2 ? '#F5F0E6' : '#C9463D')
    fond += groupe(r(-190, -200, 60, 90, nuit ? '#FFE27A' : '#BFE3F5') + r(130, -200, 60, 90, nuit ? '#FFE27A' : '#BFE3F5') + plante(-175) + plante(178))
  } else if (lieu === 'cuisine') {
    fond = interieur('#F6E7C1', '#D9B48F')
    for (let x = 0; x < w; x += 40 * s) fond += `<path d="M${x} ${sol} v${h - sol}" stroke="${c('#B9936E')}" stroke-width="2"/>`
    fond += groupe(fenetre(-130, -272) + [58, 104, 150].map((x) => r(x, -282, 44, 58, '#7FB2A0') + o(x + 36, -252, 3, '#F5F0E6')).join('') + r(-200, -192, 56, 170, '#E8EEF2') + `<path d="M-200 -130 h56 M-154 -175 v30 M-154 -115 v40" ${bord}/>` + r(146, -92, 56, 70, '#7FB2A0') + r(140, -100, 66, 10, '#F5F0E6') + r(158, -120, 26, 20, '#C9573D'))
  } else if (lieu === 'chambre') {
    fond = interieur('#D9D3EC', '#C99A6B')
    fond += groupe(fenetre(-188, -268) + p('M-200 -276 h18 q-4 50 -18 96 Z M-98 -276 h-18 q4 50 18 96 Z', '#9C6ADE') + cadre(96, -262) + r(156, -74, 40, 52, '#8B5A3C') + p('M162 -116 h28 l-6 -28 h-16 Z', '#FFE27A') + r(173, -116, 6, 42, '#55555F'))
  } else if (lieu === 'bureau') {
    fond = interieur('#D5E3EE', '#B9905F')
    fond += groupe(fenetre(-188, -268) + livres(108, -226) + livres(120, -170) + r(-70, -282, 92, 56, '#D9A46B') + r(-60, -272, 26, 30, '#FFFFFF') + r(-24, -266, 34, 24, '#FFF3B0') + plante(176))
  } else {
    fond = interieur('#DCE8E4', '#C99A6B')
    fond += groupe(fenetre(-188, -268) + cadre(-48, -280) + livres(112, -228) + r(-186, -160, 6, 138, '#55555F') + p('M-204 -158 l10 -34 h22 l10 34 Z', '#FFE27A'))
  }

  if (nuit) {
    fond += `<rect width="${w}" height="${h}" fill="${c('#141C3C')}" opacity="0.28"/>`
    if (lieu === 'chambre') fond += groupe(`<circle cx="176" cy="-128" r="62" fill="${c('#FFE27A')}" opacity="0.3"/>`)
    if (lieu === 'salon') fond += groupe(`<circle cx="-183" cy="-168" r="66" fill="${c('#FFE27A')}" opacity="0.3"/>`)
  }
  return fond
}