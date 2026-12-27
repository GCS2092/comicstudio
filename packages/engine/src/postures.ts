import type { Character, Panel, RenderMode } from './schema'
import { INK, tone } from './color'
import { choisirLieu, choisirMoment, renderLieu } from './lieux'

type Pt = [number, number]
type Action = 'canape' | 'lit' | 'devoirs' | 'film' | 'manger' | 'lire' | 'courir' | 'danser' | 'pleurer'

const REPOS = "(dor[st]|dorment|s.endort|s.endorment|endormie?s?|sieste|somnol\\w*|allongee?s?|couchee?s?|etendue?s?|affalee?s?|avachie?s?|(se|me) repose\\w*)"

const REGLES: [Action, RegExp][] = [
  ['pleurer', /(\bpleur\w*|\bsanglot\w*|\blarmes\b).*(par terre|au sol|sur le sol|plancher)|(par terre|au sol|sur le sol|plancher).*(\bpleur\w*|\bsanglot\w*|\blarmes\b)/],
  ['canape', new RegExp('\\b' + REPOS + '\\b.*\\b(canape|sofa|divan)\\b|\\b(canape|sofa|divan)\\b.*\\b' + REPOS + '\\b')],
  ['lit', new RegExp('\\b' + REPOS + '\\b.*\\b((dans|sur) (son|le|un|leur) lit|au lit)\\b|\\b((dans|sur) (son|le|un|leur) lit|au lit)\\b.*\\b' + REPOS + '\\b|\\b(va|vont) (se coucher|au lit|dormir)\\b|\\b(dor[st]|dorment|s.endort|s.endorment)\\b')],
  ['devoirs', /\bdevoirs\b|\b(fait|font) (ses|des|leurs) exercices\b|\b(revise|revisent|etudie|etudient)\b|\b(travaille|travaillent|bosse|bossent) (sur )?(ses|les|des|leurs) (cours|maths|lecons|exercices)\b/],
  ['film', /\b(regard|mate|visionn)\w*( \w+){0,3} (film|serie|match|tele|television|emission|dessin anime)s?\b|\bdevant (la tele|la television|un film|une serie)\b/],
  ['lire', /\b(lit|lisent) (un |une |son |sa |ses |le |la |des )(\w+ )?(livre|roman|bd|magazine|journal|lettre|bouquin|histoire)s?\b|\b(bouquine|bouquinent|feuillette|feuillettent)\b|\bplongee?s? dans (un|son) (livre|roman|bouquin)\b/],
  ['manger', /\b(mange|mangent|boit|boivent|dine|dinent|dejeune|dejeunent|savoure|savourent)\b|\bpetit.dejeune|\b(prend|prennent) (son|sa|un|une|le|leur) (repas|cafe|gouter|petit.dejeuner|the)\b/],
  ['courir', /(?<!\b(un|le|de|tres|trop) )\b(court|courent)\b|\b(jogging|footing|sprinte|sprintent|galope|galopent)\b/],
  ['danser', /(?<!\b(la|de|une|cours de) )\b(danse|dansent)\b|\bse (tremousse|dehanche)/],
]

export function detecterAction(texte: string): Action | undefined {
  const t = texte.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/\u2019/g, "'")
  if (/(\bne\b|\bn')[^.!?]*\b(pas|plus|jamais)\b/.test(t)) return undefined
  if (/chandelle|bougie|romantique/.test(t)) return undefined
  return REGLES.find(([, re]) => re.test(t))?.[0]
}

const norme = (t: string): string => t.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')

export function renderPosture(panel: Panel, characters: Character[], w: number, h: number, mode: RenderMode): string | null {
  const t = norme(panel.dialogues.filter((d) => d.kind === 'caption').map((d) => d.text).join(' '))
  const action = detecterAction(t)
  const acteurs = panel.characters.slice(0, 2).flatMap((pc) => {
    const ch = characters.find((x) => x.id === pc.id)
    return ch ? [{ ch: { ...ch, accessories: [...new Set([...ch.accessories, ...(pc.accessories ?? [])])] }, tenue: ch.outfits[pc.outfit] ?? Object.values(ch.outfits)[0]! }] : []
  })
  if (!action || acteurs.length === 0 || panel.interaction || panel.background === 'restaurant') return null

  const c = (col: string) => tone(col, mode)
  const ink = tone(INK, mode)
  const bord = `stroke="${ink}" stroke-width="3" stroke-linejoin="round"`
  const r = (x: number, y: number, lw: number, lh: number, col: string) => `<rect x="${x}" y="${y}" width="${lw}" height="${lh}" rx="4" fill="${c(col)}" ${bord}/>`
  const o = (x: number, y: number, rad: number, col: string) => `<circle cx="${x}" cy="${y}" r="${rad}" fill="${c(col)}" ${bord}/>`
  const p = (d: string, col: string) => `<path d="${d}" fill="${c(col)}" ${bord}/>`
  const trait = (d: string) => `<path d="${d}" fill="none" ${bord} stroke-linecap="round"/>`
  const membre = (pts: Pt[], col: string, ep: number) => {
    const d = 'M' + pts.map((q) => q.join(' ')).join(' L')
    const style = 'fill="none" stroke-linecap="round" stroke-linejoin="round"'
    return `<path d="${d}" ${style} stroke="${ink}" stroke-width="${ep + 6}"/><path d="${d}" ${style} stroke="${c(col)}" stroke-width="${ep}"/>`
  }

  const reve = /\breve(nt)?\b/.test(t)
  const pense = /\bpense(nt)?\b|reflechi/.test(t)
  const ouverts = /yeux (grands )?ouverts/.test(t)
  const fermes = !ouverts && (/yeux fermes|ferme\w* les yeux/.test(t) || action === 'pleurer' || ((action === 'lit' || action === 'canape') && (reve || /\bdor|endor|sieste|somnol/.test(t))))

  const tete = (ch: Character, x: number, y: number, rot: number, face: boolean) => {
    const col = ch.hair.color
    const style: string = ch.hair.style
    const porte: string[] = ch.accessories
    const a = (nom: string) => porte.includes(nom)
    const chauve = style === 'bald'
    const triste = action === 'pleurer'
    const oeil = (ex: number, ey: number) => (fermes ? trait(`M${ex - 7} ${ey} q7 7 14 0`) : o(ex, ey, 6, '#FFFFFF') + `<circle cx="${ex + (face ? 0 : 2)}" cy="${ey}" r="2.8" fill="${ink}"/>`)
    const rond = (px: number, py: number, rad: number) => o(px, py, rad, col)

    if (face) {
      const enTete = (svg: string) => `<g transform="scale(0.76) translate(0 166)">${svg}</g>`
      let fond = ''
      if (style === 'long' || style === 'ponytail') fond = p('M-48 -168 Q-56 -110 -34 -90 L34 -90 Q56 -110 48 -168 Z', col)
      if (style === 'ponytail') fond += `<ellipse cx="0" cy="-75" rx="12" ry="25" fill="${c(col)}" ${bord}/>`
      if (style === 'wavy') fond = p('M-48 -170 Q-56 -130 -34 -100 Q0 -90 34 -100 Q56 -130 48 -170', col)
      if (style === 'curly') fond = rond(-40, -160, 18) + rond(40, -160, 18) + rond(0, -205, 22)
      if (style === 'pigtails') fond = [-48, 48].map((px) => `<ellipse cx="${px}" cy="-140" rx="15" ry="30" fill="${c(col)}" ${bord}/>`).join('')
      if (style === 'bun') fond = rond(0, -224, 18)
      if (style === 'afro') fond = `<ellipse cx="0" cy="-180" rx="62" ry="56" fill="${c(col)}" ${bord}/>`
      if (style === 'braids') fond = membre([[-46, -150], [-52, -105], [-44, -68]], col, 12) + membre([[46, -150], [52, -105], [44, -68]], col, 12)
      let devant = ''
      if (!chauve) {
        const court = ['long', 'ponytail', 'pigtails', 'afro'].includes(style)
        devant += p(court ? 'M-44 -174 Q-44 -218 0 -220 Q44 -218 44 -174 Q34 -198 14 -202 Q-8 -184 -44 -174 Z' : 'M-44 -174 Q-48 -218 0 -220 Q48 -218 44 -174 Q32 -196 8 -196 Q-20 -198 -44 -174 Z', col)
      }
      if (style === 'quiff' || style === 'spiky') devant += `<ellipse cx="14" cy="-214" rx="22" ry="11" fill="${c(col)}" ${bord}/>`
      if (style === 'mohawk') devant += p('M-10 -196 L-14 -244 L14 -244 L10 -196 Z', col)
      if (style === 'spiky') devant += p('M-34 -204 L-24 -236 L-12 -214 L0 -242 L12 -214 L24 -236 L34 -204 Z', col)

      let svg = enTete(fond) + o(0, 0, 34, ch.skin) + enTete(devant) + oeil(-12, -2) + oeil(12, -2) + trait(triste ? 'M-8 20 q8 -7 16 0' : 'M-8 16 q8 6 16 0')
      let acc = ''
      if (a('glasses') || a('sunglasses')) acc += [-16, 16].map((px) => `<circle cx="${px}" cy="-168" r="12" fill="${a('sunglasses') ? c('#22222A') : 'none'}" ${bord}/>`).join('') + trait('M-4 -168 L4 -168')
      if (a('cap')) acc += p('M-45 -194 Q-44 -232 0 -232 Q44 -232 45 -194 Z', '#2F6FD0') + r(8, -200, 56, 9, '#2F6FD0')
      if (a('beanie')) acc += p('M-46 -188 Q-46 -236 0 -236 Q46 -236 46 -188 Z', '#7B61C9') + r(-48, -196, 96, 12, '#5B46A0') + o(0, -240, 9, '#FFFFFF')
      if (a('headphones')) acc += trait('M-48 -170 Q-50 -228 0 -228 Q50 -228 48 -170') + r(-56, -182, 15, 28, '#44444F') + r(41, -182, 15, 28, '#44444F')
      if (a('earrings')) acc += o(-44, -150, 5, '#E8C34A') + o(44, -150, 5, '#E8C34A')
      if (a('crown')) acc += p('M-30 -214 L-30 -246 L-15 -230 L0 -250 L15 -230 L30 -246 L30 -214 Z', '#E8C34A')
      if (a('hairclip')) acc += p('M30 -212 L14 -224 L14 -200 Z M30 -212 L46 -224 L46 -200 Z', '#E86AA0')
      if (a('mask')) acc += r(-22, -156, 44, 30, '#BFE3F5')
      return `<g transform="translate(${x} ${y}) rotate(${rot})">${svg + enTete(acc)}</g>`
    }

    let fond = ''
    if (style === 'long') fond = p('M-28 -20 Q-54 14 -40 60 L-6 54 Q-20 22 -6 -10 Z', col)
    if (style === 'wavy') fond = p('M-28 -20 Q-56 -4 -42 14 Q-58 34 -36 46 Q-40 62 -10 52 Q-24 34 -12 24 Q-24 8 -6 -10 Z', col)
    if (style === 'ponytail') fond = p('M-28 -16 Q-68 -12 -56 44 Q-38 20 -22 6 Z', col)
    if (style === 'bun') fond = rond(-28, -30, 16)
    if (style === 'afro') fond = rond(-8, -12, 47)
    let devant = ''
    if (!chauve && style !== 'mohawk') devant = p('M-34 6 C-42 -36 6 -50 30 -18 Q4 -22 -6 -6 Q-14 12 -34 6 Z', col)
    if (style === 'quiff') devant += `<ellipse cx="14" cy="-34" rx="19" ry="10" fill="${c(col)}" ${bord}/>`
    if (style === 'spiky') devant += p('M-30 -20 L-32 -50 L-16 -34 L-8 -56 L4 -36 L20 -52 L24 -24 Z', col)
    if (style === 'mohawk') devant = p('M-30 -14 Q-24 -62 24 -30 L18 -22 Q-10 -40 -20 -8 Z', col)
    if (style === 'side_part') devant += trait('M-6 -35 Q10 -28 24 -19')
    if (style === 'center_part') devant += trait('M4 -35 L6 -23')
    if (style === 'curly') devant += rond(-30, 6, 12) + rond(-30, -15, 13) + rond(-18, -31, 13) + rond(1, -37, 13) + rond(19, -29, 11)
    if (style === 'pigtails') devant += `<ellipse cx="-28" cy="26" rx="12" ry="22" fill="${c(col)}" ${bord}/>`
    if (style === 'braids') devant += membre([[-22, 0], [-34, 28], [-28, 56]], col, 10)

    let svg = fond + o(0, 0, 34, ch.skin) + p('M31 -6 Q46 4 31 10 Z', ch.skin) + devant
    svg += o(-8, 4, 7, ch.skin) + oeil(18, -6) + trait(triste ? 'M18 22 q6 -5 11 -1' : 'M18 19 q6 3 11 -2')
    if (a('glasses') || a('sunglasses')) svg += `<circle cx="18" cy="-6" r="10" fill="${a('sunglasses') ? c('#22222A') : 'none'}" ${bord}/>` + trait('M8 -6 L-6 1')
    if (a('cap')) svg += p('M-34 -10 Q-32 -50 8 -42 Q28 -36 31 -18 Z', '#2F6FD0') + r(22, -22, 26, 7, '#2F6FD0')
    if (a('beanie')) svg += p('M-35 -8 Q-36 -56 4 -48 Q30 -40 31 -18 Z', '#7B61C9') + trait('M-35 -8 Q0 -30 31 -18') + o(-12, -50, 8, '#FFFFFF')
    if (a('headphones')) svg += trait('M-8 -6 Q-16 -48 12 -37') + r(-17, -7, 17, 23, '#44444F')
    if (a('earrings')) svg += o(-8, 15, 4, '#E8C34A')
    if (a('crown')) svg += p('M-18 -30 L-24 -58 L-10 -46 L0 -62 L8 -44 L22 -52 L16 -28 Z', '#E8C34A')
    if (a('hairclip')) svg += p('M-16 -26 L-28 -34 L-28 -18 Z M-16 -26 L-4 -34 L-4 -18 Z', '#E86AA0')
    if (a('mask')) svg += trait('M14 10 L-6 4') + r(14, 8, 24, 19, '#BFE3F5')
    return `<g transform="translate(${x} ${y}) rotate(${rot})">${svg}</g>`
  }

  const corps = (a: (typeof acteurs)[number], q: { hanche: Pt; epaule: Pt; tete: Pt; rot?: number; face?: boolean; jambes: [Pt, Pt][]; bras: [Pt, Pt][]; devant?: boolean }) => {
    const porte: string[] = a.ch.accessories
    const av = (nom: string) => porte.includes(nom)
    const jambe = ([genou, pied]: [Pt, Pt]) => {
      const px = pied[0] + (q.face ? 0 : 6)
      const botte = av('boots') ? membre([[(genou[0] + pied[0]) / 2, (genou[1] + pied[1]) / 2], pied], '#6B4226', 20) : ''
      return membre([q.hanche, genou, pied], a.tenue.bottom, 18) + botte + o(px, pied[1], 11, av('boots') ? '#6B4226' : a.tenue.shoes)
    }
    const bras = ([coude, main]: [Pt, Pt]) => membre([q.epaule, coude, main], a.tenue.top, 13) + o(main[0], main[1], 8, a.ch.skin)
    const [loin, pres] = [q.bras[0]!, q.bras[1]!]
    const haut = tete(a.ch, q.tete[0], q.tete[1], q.rot ?? 0, q.face ?? false)
    const [ex, ey] = q.epaule
    const sac = av('backpack') ? membre([[ex - 26, ey + 10], [(ex + q.hanche[0]) / 2 - 26, (ey + q.hanche[1]) / 2]], '#C9463D', 20) : ''
    let tronc = sac + membre([q.hanche, q.epaule], a.tenue.top, 36)
    const dx = q.face ? 0 : 8
    if (av('tie')) tronc += p(`M${ex + dx - 4} ${ey} L${ex + dx + 4} ${ey} L${ex + dx + 7} ${ey + 34} L${ex + dx} ${ey + 42} L${ex + dx - 7} ${ey + 34} Z`, '#C9302C')
    if (av('necklace')) tronc += membre([[ex + dx - 10, ey], [ex + dx, ey + 14], [ex + dx + 10, ey]], '#E8C34A', 2) + o(ex + dx, ey + 16, 4, '#E8C34A')
    if (av('scarf')) tronc += membre([[ex - 12, ey - 2], [ex + 14, ey - 2]], '#E5484D', 10) + membre([[ex + dx, ey], [ex + dx + 4, ey + 30]], '#E5484D', 8)
    if (av('bowtie')) tronc += p(`M${ex + dx} ${ey + 4} l-13 -8 v16 Z M${ex + dx} ${ey + 4} l13 -8 v16 Z`, '#C9302C')
    const montre = av('watch') ? o(pres[1][0] - (pres[1][0] - pres[0][0]) * 0.2, pres[1][1] - (pres[1][1] - pres[0][1]) * 0.2, 5, '#E8C34A') : ''
    const tenu = (liste: string[]) => liste.find((x) => av(x) && !(action === 'lire' && x === 'book') && !(action === 'manger' && x === 'cup'))
    const objet = (nom: string | undefined, [x, y]: Pt) => {
      if (nom === 'phone') return r(x - 5, y - 20, 13, 24, '#22222A') + r(x - 2, y - 16, 7, 14, '#8FB3D9')
      if (nom === 'umbrella') return membre([[x, y], [x, y - 120]], '#55555F', 3) + p(`M${x - 62} ${y - 106} Q${x} ${y - 180} ${x + 62} ${y - 106} Z`, '#D9577A')
      if (nom === 'cup') return r(x - 4, y - 16, 15, 17, '#FFFFFF')
      if (nom === 'ring') return o(x + 3, y - 12, 6, '#E8C34A') + o(x + 3, y - 19, 3, '#BFE3F5')
      if (nom === 'tissue') return p(`M${x - 8} ${y - 2} L${x + 14} ${y - 8} L${x + 18} ${y + 14} L${x + 2} ${y + 8} Z`, '#FFFFFF')
      if (nom === 'photo' || nom === 'torn_photo') return r(x - 6, y - 26, 24, 28, '#FFFFFF') + r(x - 2, y - 22, 16, 16, '#BFE3F5') + (nom === 'torn_photo' ? trait(`M${x + 6} ${y - 26} l-4 9 l7 8 l-5 11`) : '')
      if (nom === 'letter') return r(x - 14, y - 12, 30, 20, '#FFFFFF') + trait(`M${x - 14} ${y - 12} l15 11 l15 -11`)
      if (nom === 'gift') return r(x - 13, y - 22, 28, 26, '#7B61C9') + r(x - 2, y - 22, 6, 26, '#FFD23F')
      if (nom === 'flower') return trait(`M${x} ${y} l10 -30`) + o(x + 11, y - 34, 9, '#E86AA0') + o(x + 11, y - 34, 3, '#FFD23F')
      if (nom === 'suitcase') return r(x - 18, y + 8, 38, 30, '#3B7DD8') + trait(`M${x - 8} ${y + 8} q8 -16 18 0`)
      if (nom === 'handbag') return r(x - 13, y + 10, 28, 22, '#8B5A3C') + trait(`M${x - 8} ${y + 10} q8 -18 18 0`)
      if (nom === 'book') return r(x - 12, y - 18, 24, 22, '#8B3A62')
      return ''
    }
    const objets = objet(tenu(['ring', 'torn_photo', 'photo', 'tissue', 'umbrella', 'cup', 'phone']), pres[1]) + objet(tenu(['letter', 'gift', 'flower', 'suitcase', 'handbag', 'book']), loin[1])
      + (av('camera') ? r(ex - 4, ey + 16, 26, 18, '#44444F') + o(ex + 10, ey + 25, 6, '#BFE3F5') : '') + (av('ball') ? o(q.hanche[0] + 76, -14, 14, '#F08A2A') : '')
    if (q.devant) return q.jambes.map(jambe).join('') + tronc + haut + bras(loin) + bras(pres) + montre + objets
    return jambe(q.jambes[0]!) + bras(loin) + jambe(q.jambes[1]!) + tronc + haut + bras(pres) + montre + objets
  }

  const nuage = (x: number, y: number) => {
    if (!reve && !pense) return ''
    const contenu = reve
      ? p('M-10 -20 Q-34 0 -14 20 Q8 26 16 10 Q-14 12 -10 -20 Z', '#FFD23F') + o(24, -8, 4, '#FFD23F') + o(36, 8, 3, '#FFD23F')
      : o(-22, 0, 6, '#8A94A6') + o(2, 0, 6, '#8A94A6') + o(26, 0, 6, '#8A94A6')
    return `<g transform="translate(${x} ${y})">` + o(-46, 52, 6, '#FFFFFF') + o(-32, 36, 10, '#FFFFFF') + p('M-50 8 Q-72 -16 -40 -28 Q-34 -54 -2 -40 Q28 -60 46 -34 Q80 -32 68 -4 Q84 22 50 26 Q34 42 8 30 Q-20 44 -36 24 Q-60 24 -50 8 Z', '#FFFFFF') + contenu + '</g>'
  }

  const chaise = r(-54, -122, 12, 72, '#8B5A3C') + r(-52, -54, 74, 10, '#B9784A') + r(-48, -44, 9, 44, '#8B5A3C') + r(10, -44, 9, 44, '#8B5A3C')
  const assis = (a: (typeof acteurs)[number], bras: [Pt, Pt][], rot: number) =>
    corps(a, { hanche: [-10, -62], epaule: [-10, -126], tete: [-4, -168], rot, jambes: [[[30, -66], [30, -12]], [[40, -60], [44, -10]]], bras })
  const a0 = acteurs[0]!
  const a1 = acteurs[1]
  const place = (x: number, miroir: boolean, svg: string) => `<g transform="translate(${x} 0)${miroir ? ' scale(-1 1)' : ''}">${svg}</g>`
  const aTable = (dessin: (a: typeof a0) => string) => {
    const x0 = a1 ? -82 : -62
    const table = r(a1 ? -60 : -40, -94, 120, 11, '#B9784A') + r(a1 ? -5 : 58, -83, 10, 83, '#8B5A3C')
    let svg = place(x0, false, chaise) + (a1 ? place(82, true, chaise) : '')
    svg += place(x0, false, dessin(a0)) + (a1 ? place(82, true, dessin(a1)) : '')
    return svg + table
  }

  let scene = ''
  if (action === 'devoirs') {
    scene = aTable((a) => assis(a, [[[10, -92], [40, -100]], [[16, -96], [62, -100]]], 14))
    for (const x of a1 ? [-34, 34] : [2]) scene += r(x - 20, -100, 40, 6, '#FFFFFF') + membre([[x - 2, -100], [x + 14, -120]], '#E0B22E', 4)
  } else if (action === 'manger') {
    scene = aTable((a) => assis(a, [[[8, -92], [40, -98]], [[30, -98], [34, -136]]], 0) + r(30, -150, 17, 19, '#FFFFFF'))
    for (const x of a1 ? [-28, 28] : [10]) scene += `<ellipse cx="${x}" cy="-97" rx="22" ry="5" fill="${c('#FFFFFF')}" ${bord}/>` + o(x, -103, 7, '#E86A4A')
  } else if (action === 'lire') {
    const livre = p('M24 -104 L38 -138 L52 -130 L38 -98 Z', '#3FA796') + p('M38 -98 L52 -130 L62 -126 L50 -94 Z', '#FFFFFF')
    scene = (a1 ? place(-82, false, chaise) + place(82, true, chaise) : place(-20, false, chaise))
    const lecteur = (a: typeof a0) => assis(a, [[[2, -90], [30, -100]], [[8, -86], [40, -100]]], 12) + livre
    scene += a1 ? place(-82, false, lecteur(a0)) + place(82, true, lecteur(a1)) : place(-20, false, lecteur(a0))
  } else if (action === 'film') {
    const x0 = a1 ? -28 : -60
    scene = r(a1 ? -172 : -126, -124, 28, 104, '#7E52BC') + r(a1 ? -160 : -114, -58, a1 ? 176 : 100, 34, '#9C6ADE') + r(a1 ? -156 : -110, -24, 12, 24, '#5A3A28')
    scene += p(`M150 -150 L${x0 + 20} -180 L${x0 + 20} -110 L150 -80 Z`, '#FFF3B0').replace('<path ', '<path opacity="0.35" ')
    scene += r(120, -52, 66, 52, '#8B5A3C') + r(146, -66, 14, 16, '#22222A') + r(144, -160, 20, 96, '#22222A') + r(140, -154, 6, 84, '#8FB3D9')
    const spectateur = (a: typeof a0) => assis(a, [[[-4, -90], [24, -68]], [[0, -86], [32, -66]]], -4)
    if (a1) scene += place(-102, false, spectateur(a1))
    scene += place(x0, false, spectateur(a0))
  } else if (action === 'canape') {
    scene = r(-150, -116, 300, 74, '#8E5FD0') + r(-134, -54, 134, 30, '#B58BEB') + r(0, -54, 134, 30, '#B58BEB') + r(-140, -26, 280, 16, '#7E52BC') + r(-130, -10, 12, 10, '#5A3A28') + r(118, -10, 12, 10, '#5A3A28')
    scene += r(-166, -86, 30, 76, '#7E52BC') + p('M-138 -56 Q-146 -96 -108 -92 Q-70 -90 -72 -56 Z', '#F5E6CC')
    scene += membre([[-60, -68], [6, -66]], a0.tenue.top, 30)
    scene += membre([[6, -60], [58, -64], [106, -62]], a0.tenue.bottom, 16) + membre([[6, -66], [52, -108], [94, -66]], a0.tenue.bottom, 18) + o(112, -62, 11, a0.tenue.shoes) + o(102, -66, 11, a0.tenue.shoes)
    scene += tete(a0.ch, -94, -90, -90, false) + membre([[-48, -74], [-22, -56], [4, -78]], a0.tenue.top, 13) + o(4, -78, 8, a0.ch.skin)
    scene += r(136, -86, 30, 76, '#7E52BC')
    if (fermes && !reve && !pense) scene += `<text x="-58" y="-140" font-family="sans-serif" font-size="30" font-weight="bold" fill="${ink}">z Z</text>`
  } else if (action === 'lit' && a1) {
    scene = r(-132, -186, 264, 150, '#8B5A3C') + r(-122, -60, 244, 52, '#F5F0E6') + r(-118, -8, 14, 8, '#5A3A28') + r(104, -8, 14, 8, '#5A3A28')
    scene += r(-112, -150, 100, 50, '#FFFFFF') + r(12, -150, 100, 50, '#FFFFFF')
    scene += tete(a0.ch, -62, -114, -8, true) + tete(a1.ch, 62, -114, 8, true)
    scene += p('M-126 -76 Q-62 -98 0 -78 Q62 -98 126 -76 L130 -10 L-130 -10 Z', '#7FB2E5') + trait('M0 -76 Q-6 -46 2 -14')
    scene += membre([[-96, -68], [-62, -50], [-30, -54]], a0.tenue.top, 13) + o(-30, -54, 8, a0.ch.skin) + membre([[96, -68], [62, -50], [30, -54]], a1.tenue.top, 13) + o(30, -54, 8, a1.ch.skin)
    if (fermes && !reve && !pense) scene += `<text x="-18" y="-196" font-family="sans-serif" font-size="30" font-weight="bold" fill="${ink}">z Z</text>`
  } else if (action === 'lit') {
    scene = r(-156, -112, 18, 112, '#8B5A3C') + r(-140, -52, 280, 28, '#F5F0E6') + r(-134, -24, 12, 24, '#5A3A28') + r(122, -24, 12, 24, '#5A3A28') + r(-136, -74, 76, 22, '#FFFFFF')
    scene += tete(a0.ch, -88, -88, -90, false)
    scene += p('M-58 -26 L-58 -82 Q-30 -100 20 -84 Q62 -74 98 -88 Q138 -82 140 -26 Z', '#7FB2E5')
    scene += membre([[-48, -78], [-14, -66], [22, -76]], a0.tenue.top, 13) + o(22, -76, 8, a0.ch.skin)
    if (fermes && !reve && !pense) scene += `<text x="-52" y="-136" font-family="sans-serif" font-size="30" font-weight="bold" fill="${ink}">z Z</text>`
  } else {
    const dessiner = (a: typeof a0) => {
      if (action === 'courir') return corps(a, { hanche: [0, -90], epaule: [18, -150], tete: [30, -192], jambes: [[[-24, -54], [-66, -48]], [[44, -72], [30, -20]]], bras: [[[-16, -134], [-32, -102]], [[46, -118], [68, -148]]] }) + trait('M-70 -160 h-40 M-80 -120 h-46 M-92 -84 h-30')
      if (action === 'danser') return corps(a, { hanche: [0, -90], epaule: [0, -150], tete: [0, -192], face: true, jambes: [[[-18, -50], [-30, -10]], [[28, -58], [56, -36]]], bras: [[[-44, -160], [-52, -206]], [[46, -130], [76, -158]]] }) + o(-80, -196, 8, '#7B61C9') + trait('M-72 -196 v-34 q10 2 16 12') + o(72, -224, 8, '#7B61C9') + trait('M80 -224 v-34 q10 2 16 12')
      const jambes = membre([[-34, -18], [20, -74], [44, -10]], a.tenue.bottom, 18) + o(52, -10, 11, a.tenue.shoes)
      const dos = membre([[-34, -20], [-22, -80]], a.tenue.top, 36)
      const visage = tete(a.ch, 0, -112, 28, false)
      const bras = membre([[-20, -80], [20, -72], [20, -104]], a.tenue.top, 13) + o(20, -106, 10, a.ch.skin)
      const porte: string[] = a.ch.accessories
      const auSol = (porte.includes('torn_photo') || porte.includes('photo') ? r(74, -30, 28, 30, '#FFFFFF') + r(78, -26, 20, 18, '#BFE3F5') + (porte.includes('torn_photo') ? trait('M88 -30 l-5 10 l8 8 l-5 12') : '') : '') + (porte.includes('tissue') ? p('M-72 -16 L-52 -22 L-46 -4 L-66 0 Z', '#FFFFFF') : '')
      return auSol + dos + jambes + visage + bras + p('M34 -98 q-9 14 0 18 q9 -4 0 -18 Z', '#5BB8F0') + p('M52 -70 q-9 14 0 18 q9 -4 0 -18 Z', '#5BB8F0')
    }
    scene = a1 ? place(-92, false, dessiner(a0)) + place(92, true, dessiner(a1)) : dessiner(a0)
  }

  const nx = action === 'lit' ? (a1 ? 10 : -20) : action === 'canape' ? -20 : action === 'film' ? 20 : a1 && action !== 'courir' && action !== 'danser' && action !== 'pleurer' ? 0 : 66
  const ny = action === 'lit' ? (a1 ? -250 : -200) : action === 'canape' ? -200 : action === 'pleurer' ? -205 : -262

  const s = Math.min(w / 400, (h * 0.8) / 320)
  const feetY = h * 0.92
  const fond = renderLieu(choisirLieu(t, panel.background, action), choisirMoment(t, action), w, h, feetY, s, mode)

  return fond + `<g transform="translate(${w / 2} ${feetY}) scale(${s})">` + `<ellipse cx="0" cy="0" rx="150" ry="12" fill="${ink}" opacity="0.15"/>` + scene + nuage(nx, ny) + '</g>'
}