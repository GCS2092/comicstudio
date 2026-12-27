import { objetsAmbiance } from './ambiances'
import type { Panel, Prop, RenderMode, Weather } from './schema'
import { INK, tone } from './color'
import type { Interaction } from './schema'

const METEO: [Weather, RegExp][] = [
  ['storm', /\b(orage|tonnerre|eclairs?|tempete)\b/],
  ['snow', /\b(neige|neiger|flocons?)\b/],
  ['rain', /\b(pluie|pleut|pleuvait|averse)\b/],
  ['cold', /\b(fait (tres |trop )?froid|glacial|on gele|je gele)\b/],
  ['hot', /\b(fait (tres |trop )?chaud|canicule|chaleur)\b/],
  ['wind', /\b(vent|venteux|bourrasque)\b/],
  ['sunny', /(?<!lunettes de |coucher de |coucher du )\b(soleil|ensoleille|fait beau)\b/],
]

const OBJETS: [Prop, RegExp][] = [
  ['buildings', /\b(immeubles?|batiments?|quartier|ville)\b/],
  ['houses', /\b(maisons?|village)\b/],
  ['traffic_light', /\bfeu (rouge|vert|orange|tricolore|de (signalisation|circulation))\b/],
  ['taxi', /\btaxi\b/],
  ['car', /\bvoitures?\b/],
  ['streetlight', /\b(lampadaire|reverbere)s?\b/],
  ['tree', /\barbres?\b/],
  ['bench', /\bbanc\b/],
  ['chair', /\bchaises?\b/],
  ['table', /\btable\b/],
  ['bed', /\blit\b/],
  ['sofa', /\b(canape|sofa)\b/],
  ['sunset', /coucher (de |du )?soleil|crepuscule/],
  ['candles', /chandelles?|bougies?/],
  ['station', /\b(gare|quai)\b/],
  ['crosswalk', /\bpassage (pour )?pietons?\b/],
  ['shops', /\b(boutiques?|magasins?|commerces?)\b/],
  ['sign', /\bpanneaux?\b/],
  ['bus', /\bbus\b/],
  ['lamp', /\blampes?\b/],
  ['tv', /\b(tele|television|televiseur)\b/],
  ['plant', /\b(une|la|des|les) plantes?\b|\bplantes? vertes?\b/],
  ['bookshelf', /\b(bibliotheques?|etageres?)\b/],
  ['clock', /\b(horloges?|pendule)\b/],
]

export function detectScene(text: string): { weather?: Weather; props: Prop[]; interaction?: Interaction } {
  const t = text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  return {
    weather: METEO.find(([, re]) => re.test(t))?.[0],
    interaction: /embrass|\bbaiser|bisou/.test(t) ? 'kiss' : /enlac|calin|dans (ses|les|tes|mes) bras/.test(t) ? 'hug' : /main dans la main|(tien|pren)\w* (par )?la main/.test(t) ? 'hands' : undefined,
    props: [...new Set([...OBJETS.filter(([, re]) => re.test(t)).map(([p]) => p), ...objetsAmbiance(t)])],
  }
}

const INTERIEUR = ['hallway', 'bedroom', 'attic', 'taxi', 'kitchen', 'living', 'classroom', 'office', 'mall', 'restaurant', 'hospital', 'bus', 'plane', 'bathroom']

function outils(mode: RenderMode) {
  const ink = tone(INK, mode)
  const c = (col: string) => tone(col, mode)
  const bord = `stroke="${ink}" stroke-width="3"`
  return {
    c,
    r: (x: number, y: number, w: number, h: number, col: string) =>
      `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="${c(col)}" ${bord}/>`,
    o: (x: number, y: number, rad: number, col: string) =>
      `<circle cx="${x}" cy="${y}" r="${rad}" fill="${c(col)}" ${bord}/>`,
    l: (d: string, col: string, ep = 3) =>
      `<path d="${d}" fill="none" stroke="${c(col)}" stroke-width="${ep}" stroke-linecap="round"/>`,
    p: (d: string, col: string) => `<path d="${d}" fill="${c(col)}" ${bord} stroke-linejoin="round"/>`,
  }
}

export function renderSceneBack(panel: Panel, w: number, h: number, feetY: number, s: number, mode: RenderMode): string {
  const { c, r, o, l, p } = outils(mode)
  const dehors = !INTERIEUR.includes(panel.background)
  const out: string[] = []
  const at = (x: number, svg: string) => out.push(`<g transform="translate(${x} ${feetY}) scale(${s})">${svg}</g>`)
  const props = panel.props ?? []
  if (panel.background === 'plain' && props.some((x) => ['sofa', 'tv', 'lamp', 'bookshelf', 'bed'].includes(x)) && !props.some((x) => ['station', 'buildings', 'tree', 'sunset'].includes(x))) {
    const sol = feetY - 25 * s
    out.push(`<rect width="${w}" height="${h}" fill="${c('#DCE8E4')}"/>`)
    out.push(r(0, sol, w, h - sol, '#C99A6B'), r(0, sol - 10 * s, w, 10 * s, '#F5F0E6'))
    for (let k = 1; k < 8; k++) out.push(l(`M${(w * k) / 8} ${sol} V${h}`, '#A87B50', 2))
    out.push(r(w * 0.68, feetY - 235 * s, 70 * s, 55 * s, '#8B5A3C'), r(w * 0.68 + 7 * s, feetY - 228 * s, 56 * s, 41 * s, '#BFE3F5'))
  }
  const ombre = (rx: number) => `<ellipse cx="0" cy="0" rx="${rx}" ry="${rx * 0.12}" fill="${c('#000000')}" opacity="0.18"/>`

  if (props.includes('sunset') && dehors) {
    const sol = feetY - 25 * s
    out.push(`<rect width="${w}" height="${h}" fill="${c('#FF9E5E')}"/><rect y="${h * 0.4}" width="${w}" height="${h * 0.6}" fill="${c('#FFC97A')}"/>`)
    out.push(o(w * 0.8, sol - h * 0.3, Math.min(w, h) * 0.17, '#FFD23F'))
    out.push(p(`M0 ${sol} Q${w * 0.2} ${sol - h * 0.22} ${w * 0.45} ${sol} Q${w * 0.75} ${sol - h * 0.18} ${w} ${sol - h * 0.06} L${w} ${h} L0 ${h} Z`, '#8A5A76'))
  }
  if (props.includes('station')) {
    const sol = feetY - 25 * s
    out.push(`<rect width="${w}" height="${h}" fill="${c(props.includes('sunset') ? '#FFC97A' : '#BFD9EE')}"/>`)
    at(w * 0.5, r(-600, -185, 1200, 150, '#3B7DD8') + [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4].map((i) => r(i * 90 + 15, -165, 60, 55, '#E8F4FF')).join('') + l('M-600 -80 H600', '#FFD23F', 8))
    out.push(r(0, sol, w, h - sol, '#C9C5BC'), l(`M0 ${sol + 8 * s} H${w}`, '#FFD23F', 5))
    out.push(r(0, h * 0.14, w, h * 0.06, '#8B5A3C'), r(w * 0.06, h * 0.2, w * 0.02, sol - h * 0.2, '#55555F'))
    out.push(o(w * 0.86, h * 0.31, h * 0.08, '#FFFFFF'), l(`M${w * 0.86} ${h * 0.26} V${h * 0.31} H${w * 0.86 + h * 0.04}`, '#222222'))
    out.push(r(w * 0.11, h * 0.24, w * 0.17, h * 0.12, '#1F3A68'), `<text x="${w * 0.195}" y="${h * 0.33}" text-anchor="middle" font-family="sans-serif" font-size="${Math.min(h * 0.08, w * 0.055)}" fill="${c('#FFFFFF')}">GARE</text>`)
  }
  if (dehors && !props.includes('sunset') && (panel.weather === 'sunny' || panel.weather === 'hot')) {
    out.push(o(w * 0.86, h * 0.16, Math.min(w, h) * 0.08, '#FFD23F'))
  }
  if (dehors && (panel.weather === 'rain' || panel.weather === 'storm' || panel.weather === 'snow')) {
    for (const x of [0.2, 0.55, 0.85]) {
      out.push(`<ellipse cx="${w * x}" cy="${h * 0.1}" rx="${w * 0.17}" ry="${h * 0.06}" fill="${c('#AAB4C2')}"/>`)
    }
  }

  if (props.includes('buildings') && !props.includes('station')) {
    const hauteurs = [230, 300, 190, 270, 210]
    const couleurs = ['#C9BBA8', '#A9B8C9', '#D9A58A', '#B7C4A8', '#C2B2CF']
    hauteurs.forEach((ht, i) => {
      const bw = w / 5
      const y = feetY - ht * s
      out.push(r(i * bw, y, bw, ht * s, couleurs[i]))
      for (let k = 0; k < 4; k++) {
        out.push(r(i * bw + bw * 0.18, y + (20 + k * 45) * s, bw * 0.22, 24 * s, '#FFF3B0'))
        out.push(r(i * bw + bw * 0.6, y + (20 + k * 45) * s, bw * 0.22, 24 * s, '#FFF3B0'))
      }
    })
  }
  if (props.includes('houses')) {
    for (const x of [0.18, 0.82]) at(w * x, r(-60, -130, 120, 130, '#F1D9B5') + p('M-72 -130 L0 -190 L72 -130 Z', '#C9573D') + r(-16, -60, 32, 60, '#8B5A3C') + r(-48, -105, 26, 26, '#BFE3F5') + r(22, -105, 26, 26, '#BFE3F5'))
  }
  if (props.includes('tree')) at(w * 0.1, ombre(70) + p('M-16 0 L-9 -115 L9 -115 L16 0 Z', '#8B5A3C') + o(-34, -135, 36, '#4F8A4B') + o(34, -138, 38, '#4F8A4B') + o(0, -172, 46, '#5E9E5A') + o(-14, -148, 30, '#6FB06A') + l('M0 -60 L-22 -105 M2 -80 L24 -112', '#6E4630', 6))
  if (props.includes('streetlight')) at(w * 0.92, r(-4, -250, 8, 250, '#55555F') + o(0, -256, 14, '#FFE27A'))
  if (props.includes('traffic_light')) at(w * 0.09, r(-4, -130, 8, 130, '#55555F') + r(-20, -240, 40, 110, '#2F2F36') + o(0, -218, 12, '#E5484D') + o(0, -185, 12, '#F5A524') + o(0, -152, 12, '#46A758'))

  if (props.includes('shops')) {
    for (const [x, col] of [[0.22, '#3FA796'], [0.78, '#E86A4A']] as const) at(w * x, r(-70, -150, 140, 150, '#F5E6CC') + r(-78, -165, 156, 30, col) + r(-55, -110, 60, 70, '#BFE3F5') + r(18, -95, 36, 95, '#8B5A3C'))
  }
  if (props.includes('crosswalk')) at(w * 0.5, [-140, -80, -20, 40, 100].map((x) => r(x, -8, 40, 30, '#FFFFFF')).join(''))
  if (props.includes('sign')) at(w * 0.93, r(-4, -170, 8, 170, '#55555F') + o(0, -190, 28, '#3B7DD8') + l('M-12 -190 H12', '#FFFFFF', 7))
  if (props.includes('bus') && panel.background !== 'bus') at(w * 0.5, r(-150, -190, 300, 170, '#E0B22E') + [-130, -65, 0, 65].map((x) => r(x, -170, 52, 55, '#BFE3F5')).join('') + o(-95, -18, 22, '#333333') + o(95, -18, 22, '#333333'))

  if (props.includes('bookshelf')) {
    const livres = ['#E86A4A', '#3FA796', '#E0B22E', '#7B61C9', '#3B7DD8']
    let meuble = r(-55, -190, 110, 190, '#8B5A3C')
    for (let k = 0; k < 3; k++) for (let i = 0; i < 5; i++) meuble += r(-45 + i * 18, -178 + k * 62, 14, 48, livres[(i + k) % 5]!)
    at(w * (panel.background === 'office' ? 0.86 : 0.13), meuble)
  }
  if (props.includes('lamp')) at(w * 0.08, `<circle cx="0" cy="-180" r="68" fill="${c('#FFE27A')}" opacity="0.25"/>` + ombre(34) + r(-4, -170, 8, 170, '#55555F') + r(-24, -8, 48, 8, '#55555F') + p('M-32 -165 L-18 -205 L18 -205 L32 -165 Z', '#FFE27A'))
  if (props.includes('tv')) at(w * (props.includes('sofa') ? 0.86 : 0.73), r(-60, -40, 120, 40, '#8B5A3C') + r(-55, -120, 110, 75, '#22222A') + r(-47, -112, 94, 59, '#8FB3D9'))
  if (props.includes('plant')) at(w * 0.94, ombre(30) + p('M0 -40 Q-44 -62 -34 -98 Q-6 -78 0 -40 Z', '#4F8A4B') + p('M0 -40 Q44 -66 32 -104 Q5 -80 0 -40 Z', '#4F8A4B') + p('M0 -40 Q-18 -90 3 -122 Q22 -86 0 -40 Z', '#5E9E5A') + p('M-22 -40 L22 -40 L16 0 L-16 0 Z', '#C9573D') + r(-25, -45, 50, 9, '#B24A32'))
  if (props.includes('clock')) {
    const x = w * (panel.background === 'living' ? 0.6 : 0.9)
    const y = h * 0.3
    const rayon = Math.min(w, h) * 0.07
    out.push(o(x, y, rayon, '#FFFFFF'), l('M' + x + ' ' + (y - rayon * 0.7) + ' V' + y + ' H' + (x + rayon * 0.5), '#222222'))
  }

  const voiture = (col: string, taxi: boolean) =>
    p('M-90 -20 L-90 -55 L-55 -60 L-35 -95 L35 -95 L60 -60 L90 -55 L90 -20 Z', col) +
    r(-30, -88, 28, 26, '#BFE3F5') + r(6, -88, 28, 26, '#BFE3F5') +
    (taxi ? r(-18, -110, 36, 15, '#FFFFFF') + l('M-10 -102 H10', '#222222') : '') +
    o(-55, -18, 18, '#333333') + o(55, -18, 18, '#333333')
  if (props.includes('taxi') && panel.background !== 'taxi') at(w * 0.8, voiture('#FFC93C', true))
  if (props.includes('car')) at(w * 0.2, voiture('#4C86D9', false))

  if (props.includes('sofa') && panel.background !== 'living') at(w * 0.5, ombre(140) + r(-105, -112, 210, 62, '#8E5FD0') + r(-102, -58, 101, 34, '#B58BEB') + r(1, -58, 101, 34, '#B58BEB') + r(-128, -78, 28, 66, '#7E52BC') + r(100, -78, 28, 66, '#7E52BC') + r(-100, -26, 200, 16, '#7E52BC') + r(-118, -12, 10, 12, '#5A3A28') + r(108, -12, 10, 12, '#5A3A28') + (panel.characters.some((pc) => pc.pose === 'lie_down') ? r(-122, -118, 66, 62, '#F5E6CC') : ''))
  if (props.includes('bed') && panel.background !== 'bedroom') at(w * 0.78, r(-80, -90, 14, 90, '#8B5A3C') + r(-66, -50, 150, 30, '#7FB2E5') + r(-62, -68, 45, 18, '#FFFFFF') + r(70, -20, 10, 20, '#8B5A3C'))
  if (props.includes('bench') && panel.background !== 'park') at(w * 0.8, r(-70, -55, 140, 14, '#B9784A') + r(-70, -90, 140, 14, '#B9784A') + r(-60, -41, 10, 41, '#55555F') + r(50, -41, 10, 41, '#55555F'))
  if (props.includes('table')) {
    let svg = ombre(95)
    if (!props.includes('chair') && panel.characters.every((pc) => pc.pose !== 'sit')) {
      for (const d of [-1, 1]) svg += r(d * 112 - 5, -100, 10, 100, '#8B5A3C') + r(d * 92 - 24, -42, 48, 9, '#B9784A') + r(d * 74 - 4, -33, 8, 33, '#8B5A3C')
    }
    svg += r(-60, -43, 10, 43, '#8B5A3C') + r(50, -43, 10, 43, '#8B5A3C') + r(-74, -55, 148, 12, '#B9784A')
    for (const x of [-52, 38]) svg += r(x, -70, 14, 15, '#FFFFFF') + l('M' + (x + 14) + ' -66 q8 4 0 8', '#FFFFFF')
    at(w * 0.5, svg)
  }
  if (props.includes('candles')) at(w * 0.5, r(-26, -61, 52, 6, '#8B1E3F') + [-14, 14].map((x) => r(x - 4, -92, 8, 31, '#FFF3E0') + o(x, -101, 6, '#FFB627')).join(''))

  const chaise = r(-38, -105, 76, 70, '#B9784A') + r(-42, -38, 84, 10, '#8B5A3C') + r(-38, -28, 8, 28, '#8B5A3C') + r(30, -28, 8, 28, '#8B5A3C')
  const assis = panel.characters.filter((pc) => pc.pose === 'sit')
  if (panel.background !== 'living' && !props.includes('sofa')) for (const pc of assis) at(pc.x * w, chaise)
  if (props.includes('chair') && assis.length === 0) at(w * 0.88, chaise)

  return out.join('')
}

export function renderSceneFront(panel: Panel, w: number, h: number, feetY: number, s: number, mode: RenderMode): string {
  const { c, l, o, p } = outils(mode)
  const meteo = panel.weather
  if (!meteo) return ''
  const dehors = !INTERIEUR.includes(panel.background)
  const out: string[] = []
  const voile = (col: string, op: number) => out.push(`<rect width="${w}" height="${h}" fill="${c(col)}" opacity="${op}"/>`)
  const points = (nb: number) => Array.from({ length: nb }, (_, i) => [((i * 97) % 101) / 101 * w, ((i * 53) % 89) / 89 * h])

  if (meteo === 'hot') voile('#FF9F1C', 0.12)
  if (meteo === 'cold') voile('#5BB8F0', 0.18)
  if (dehors && (meteo === 'rain' || meteo === 'storm')) {
    voile('#3B4A66', meteo === 'storm' ? 0.25 : 0.1)
    for (const [x, y] of points(60)) out.push(l(`M${x} ${y} l-5 14`, '#3B7DD8', 2))
  }
  if (dehors && meteo === 'storm') out.push(p(`M${w * 0.82} 0 L${w * 0.72} ${h * 0.25} L${w * 0.8} ${h * 0.24} L${w * 0.74} ${h * 0.45} L${w * 0.92} ${h * 0.18} L${w * 0.83} ${h * 0.19} Z`, '#FFE14D'))
  if (dehors && meteo === 'snow') for (const [x, y] of points(55)) out.push(o(x, y, 3, '#FFFFFF'))
  if (dehors && meteo === 'wind') {
    for (const [x, y] of points(9)) out.push(l(`M${x} ${y} q20 -10 40 0 t40 0`, '#8A94A6', 2))
  }

  if (meteo === 'hot' || meteo === 'cold') {
    for (const pc of panel.characters) {
      const k = s * (pc.scale ?? 1)
      const svg = meteo === 'hot'
        ? p('M52 -205 q-9 13 0 18 q9 -5 0 -18 Z', '#5BB8F0') + p('M-52 -190 q-9 13 0 18 q9 -5 0 -18 Z', '#5BB8F0')
        : l('M-58 -110 l-8 8 l8 8 l-8 8 M58 -110 l8 8 l-8 8 l8 8', '#2F6FD0') + o(34, -138, 7, '#FFFFFF') + o(50, -144, 10, '#FFFFFF')
      out.push(`<g transform="translate(${pc.x * w} ${feetY}) scale(${k})">${svg}</g>`)
    }
  }
  return out.join('')
}