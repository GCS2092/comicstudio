import type { Prop } from './schema'

export const AMBIANCES: { phrase: string; motif: RegExp; objets: Prop[] }[] = [
  { phrase: 'dîner aux chandelles', motif: /diner (romantique|aux chandelles)|saint.valentin/, objets: ['table', 'candles'] },
  { phrase: 'fait ses devoirs', motif: /\b(devoirs|revise[rsz]?|revisions?|examen)\b/, objets: ['table', 'chair', 'bookshelf', 'lamp'] },
  { phrase: 'regarde un film', motif: /(regard\w*|soiree) (un |une )?(film|serie|match)/, objets: ['sofa', 'tv', 'lamp'] },
  { phrase: 'va dormir', motif: /\b(dormir|endormie?|insomnie|cauchemar)\b|s.endort/, objets: ['bed', 'lamp'] },
  { phrase: 'attend le train', motif: /attend\w* (le |son )?train/, objets: ['station', 'bench'] },
  { phrase: 'attend le bus', motif: /attend\w* (le |son )?bus/, objets: ['bus', 'sign', 'bench'] },
  { phrase: 'pique-nique dans le parc', motif: /pique.nique|promen\w* (au|dans le) parc/, objets: ['tree', 'bench'] },
  { phrase: 'rentre tard le soir', motif: /rentr\w* tard|rue deserte/, objets: ['buildings', 'streetlight'] },
  { phrase: 'est en retard', motif: /en retard/, objets: ['clock'] },
  { phrase: 'boit un café en terrasse', motif: /terrasse|boi\w* un (cafe|verre)/, objets: ['table', 'chair'] },
]

const nu = (s: string): string => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')

export function objetsAmbiance(texte: string): Prop[] {
  const t = nu(texte)
  return AMBIANCES.filter((a) => a.motif.test(t)).flatMap((a) => a.objets)
}

export function completer(texte: string, max = 5): { phrase: string; texte: string }[] {
  const mots = [...texte.matchAll(/\S+/g)]
  for (let n = Math.min(4, mots.length); n > 0; n--) {
    const debut = mots[mots.length - n]!.index
    const fin = nu(texte.slice(debut).trimEnd())
    if (fin.length < 3) continue
    const trouvees = AMBIANCES.filter((a) => nu(a.phrase).startsWith(fin) && nu(a.phrase) !== fin)
    if (trouvees.length > 0) return trouvees.slice(0, max).map((a) => ({ phrase: a.phrase, texte: texte.slice(0, debut) + a.phrase }))
  }
  return []
}