import type { Background, BubbleKind, Character, Expression, Layout, Pose, Shot } from '@comicstudio/engine'

export function opts<T extends string>(labels: Record<T, string>): { value: T; label: string }[] {
  return (Object.keys(labels) as T[]).map((k) => ({ value: k, label: labels[k] }))
}

export const L_EXPRESSION: Record<Expression, string> = {
  neutral: 'Neutre',
  joy: 'Joie',
  sad: 'Tristesse',
  surprise: 'Surprise',
  anger: 'Colère',
  fear: 'Peur',
  tired: 'Fatigue',
  thinking: 'Réflexion',
}
export const L_POSE: Record<Pose, string> = {
  stand: 'Debout',
  walk: 'Marche',
  arms_up: 'Bras levés',
  point: 'Pointe du doigt',
}
export const L_SHOT: Record<Shot, string> = { wide: 'Plan large', medium: 'Plan moyen', close: 'Gros plan' }
export const L_BACKGROUND: Record<Background, string> = {
  plain: 'Uni',
  hallway: 'Couloir',
  bedroom: 'Chambre',
  street: 'Rue',
}
export const L_BUBBLE: Record<BubbleKind, string> = {
  speech: 'Parole',
  thought: 'Pensée',
  shout: 'Cri',
  caption: 'Cartouche',
}
export const L_LAYOUT: Record<Layout, string> = {
  single: '1 case',
  strips2: '2 bandes',
  strips3: '3 bandes',
  grid2x2: 'Grille 2 x 2',
  one_two_one: '1 - 2 - 1',
}
export const L_HAIR: Record<Character['hair']['style'], string> = {
  short: 'Courts',
  quiff: 'Houppe',
  long: 'Longs',
}
export const L_PART = { top: 'Haut', bottom: 'Bas', shoes: 'Chaussures' } as const