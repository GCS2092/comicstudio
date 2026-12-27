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
  disgusted: 'Dégoût',
  proud: 'Fierté',
  confused: 'Confusion',
  embarrassed: 'Gêne',
  excited: 'Excitation',
  bored: 'Ennui',
  suspicious: 'Soupçon',
  hopeful: 'Espoir',
  disappointed: 'Déception',
  worried: 'Inquiétude',
  shocked: 'Choc',
  impatient: 'Impatience',
  guilty: 'Culpabilité',
  relieved: 'Soulagement', in_love: 'Amoureux', jealous: 'Jaloux',
}
export const L_POSE: Record<Pose, string> = {
  stand: 'Debout',
  walk: 'Marche',
  arms_up: 'Bras levés',
  point: 'Pointe du doigt',
  sit: 'Assis',
  lie_down: 'Allongé',
  run: 'Course',
  jump: 'Saut',
  crouch: 'Accroupi',
  kneel: 'À genoux',
  lean: 'Penché',
  wave: 'Fait signe',
  clap: 'Applaudit',
  cross_arms: 'Bras croisés',
  shrug: 'Hausse les épaules',
  facepalm: 'Facepalm',
  hands_on_hips: 'Mains sur les hanches',
  reach: 'Tend la main',
  carry: 'Porte',
  push: 'Pousse',
  pull: 'Tire',
  punch: 'Coup de poing',
  kick: 'Coup de pied',
  fall: 'Tombe',
  climb: 'Grimpe',
  swim: 'Nage',
  fly: 'Vole',
}
export const L_SHOT: Record<Shot, string> = {
  wide: 'Plan large',
  medium: 'Plan moyen',
  close: 'Gros plan',
  extreme_close: 'Très gros plan',
  over_shoulder: 'Par-dessus l\'épaule',
  dutch_angle: 'Angle hollandais',
  birds_eye: 'Vue plongeante',
  worms_eye: 'Vue contre-plongeante',
  two_shot: 'Plan à deux',
  three_shot: 'Plan à trois',
}
export const L_BACKGROUND: Record<Background, string> = {
  bathroom: 'Salle de bain',
  plain: 'Uni',
  hallway: 'Couloir',
  bedroom: 'Chambre',
  kitchen: 'Cuisine', living: 'Salon', classroom: 'Classe', office: 'Bureau', mall: 'Centre commercial', restaurant: 'Restaurant', market: 'Marché', hospital: 'Hôpital', park: 'Parc', beach: 'Plage', bus: 'Bus', plane: 'Avion', forest_night: 'Forêt de nuit', street_night: 'Rue de nuit', street: 'Rue', forest: 'Forêt', attic: 'Grenier', taxi: 'Taxi',
}
export const L_BUBBLE: Record<BubbleKind, string> = {
  speech: 'Parole',
  thought: 'Pensée',
  shout: 'Cri',
  caption: 'Cartouche',
  whisper: 'Chuchotement',
  scream: 'Hurlement',
  effect: 'Effet/Onomatopée',
  radio: 'Radio/Téléphone',
  internal_monologue: 'Monologue intérieur',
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
  curly: 'Bouclés',
  wavy: 'Ondulés',
  bald: 'Chauve',
  ponytail: 'Queue de cheval',
  pigtails: 'Nattes',
  bun: 'Chignon',
  mohawk: 'Mohawk',
  afro: 'Afro',
  spiky: 'Hérissés',
  braids: 'Tresses',
  side_part: 'Raie sur le côté',
  center_part: 'Raie au milieu',
}
export const L_PART = { top: 'Haut', bottom: 'Bas', shoes: 'Chaussures' } as const
export const L_WEATHER = { '': 'Aucune', sunny: 'Soleil', hot: 'Chaleur', cold: 'Froid', rain: 'Pluie', snow: 'Neige', storm: 'Orage', wind: 'Vent' } as const
export const L_PROP = { buildings: 'Immeubles', houses: 'Maisons', traffic_light: 'Feu tricolore', taxi: 'Taxi', car: 'Voiture', streetlight: 'Lampadaire', tree: 'Arbre', bench: 'Banc', chair: 'Chaise', table: 'Table', bed: 'Lit', sofa: 'Canapé', crosswalk: 'Passage piéton', shops: 'Boutiques', sign: 'Panneau', bus: 'Bus', sunset: 'Coucher de soleil', candles: 'Chandelles', station: 'Gare', lamp: 'Lampe', tv: 'T\u00e9l\u00e9', plant: 'Plante', bookshelf: 'Biblioth\u00e8que', clock: 'Horloge' } as const
export const L_OBJET = { ring: 'Bague', letter: 'Lettre', gift: 'Cadeau', tissue: 'Mouchoir', photo: 'Photo', torn_photo: 'Photo déchirée', flower: 'Fleur', cup: 'Tasse', suitcase: 'Valise', umbrella: 'Parapluie', phone: 'Téléphone', book: 'Livre', ball: 'Ballon', camera: 'Appareil photo', guitar: 'Guitare', skateboard: 'Skateboard' } as const
export const L_INTER = { '': 'Aucun', hands: 'Se tenir la main', hug: 'S\'enlacer', kiss: 'S\'embrasser' } as const
