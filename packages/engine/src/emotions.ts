import type { Expression } from './schema'

interface Couleurs { ink: string; skin: string; white: string; pupil: string; hair: string; rose: string; rouge: string }
interface Retouche { joues?: string; sourcils?: string; yeux?: string; bouche?: string; signe?: string }

export function retouche(e: Expression, c: Couleurs): Retouche {
  const trait = (d: string, col = c.ink, ep = 3.5) =>
    `<path d="${d}" fill="none" stroke="${col}" stroke-width="${ep}" stroke-linecap="round"/>`
  const sourcils = (g: string, d: string) => trait(g, c.hair, 5) + trait(d, c.hair, 5)
  const joues = [-27, 27].map((x) => `<ellipse cx="${x}" cy="-152" rx="9" ry="6" fill="${c.rose}" opacity="0.65"/>`).join('')
  const oeil = (x: number, py: number, r: number) =>
    `<ellipse cx="${x}" cy="-167" rx="7" ry="8" fill="${c.white}" stroke="${c.ink}" stroke-width="3"/>` +
    `<circle cx="${x}" cy="${-167 + py}" r="${r}" fill="${c.pupil}"/>` +
    `<circle cx="${x + 2}" cy="${-169 + py}" r="1.6" fill="${c.white}"/>`
  const paupiere = (x: number, dehors: number) =>
    `<path d="M${x - 8} ${-167 + (dehors < 0 ? 1 : -3)} L${x + 8} ${-167 + (dehors > 0 ? 1 : -3)} L${x + 8} -177 L${x - 8} -177 Z" fill="${c.skin}"/>` +
    trait(`M${x - 8} ${-167 + (dehors < 0 ? 1 : -3)} L${x + 8} ${-167 + (dehors > 0 ? 1 : -3)}`)
  const baisses = oeil(-14, 2, 3.5) + paupiere(-14, -1) + oeil(14, 2, 3.5) + paupiere(14, 1)
  const coeur = (x: number, y: number, k: number) =>
    `<path d="M${x} ${y + 7 * k} C${x - 14 * k} ${y - 3 * k} ${x - 6 * k} ${y - 12 * k} ${x} ${y - 4 * k} C${x + 6 * k} ${y - 12 * k} ${x + 14 * k} ${y - 3 * k} ${x} ${y + 7 * k} Z" fill="${c.rouge}" stroke="${c.ink}" stroke-width="2"/>`

  if (e === 'in_love') return {
    joues,
    sourcils: sourcils('M-23 -181 Q-14 -189 -5 -184', 'M5 -184 Q14 -189 23 -181'),
    yeux: oeil(-14, 0, 5) + oeil(14, 0, 5),
    bouche: trait('M-14 -147 Q0 -132 14 -147'),
    signe: coeur(56, -212, 1.3) + coeur(-58, -198, 0.9),
  }
  if (e === 'joy') return { joues }
  if (e === 'sad') return {
    sourcils: sourcils('M-24 -176 Q-14 -178 -5 -189', 'M5 -189 Q14 -178 24 -176'),
    yeux: baisses,
    bouche: trait('M-13 -136 Q0 -152 13 -136'),
  }
  if (e === 'disappointed') return {
    sourcils: sourcils('M-23 -178 Q-14 -180 -5 -186', 'M5 -186 Q14 -180 23 -178'),
    yeux: oeil(-14, 3, 3.5) + paupiere(-14, -1) + oeil(14, 3, 3.5) + paupiere(14, 1),
    bouche: trait('M-11 -139 Q0 -147 11 -139'),
  }
  return {}
}
