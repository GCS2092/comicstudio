import { z } from 'zod'

export const EXPRESSIONS = ['neutral', 'joy', 'sad', 'surprise', 'anger', 'fear', 'tired', 'thinking', 'disgusted', 'proud', 'confused', 'embarrassed', 'excited', 'bored', 'suspicious', 'hopeful', 'disappointed', 'worried', 'shocked', 'impatient', 'guilty', 'relieved', 'in_love', 'jealous'] as const
export const POSES = ['stand', 'walk', 'arms_up', 'point', 'sit', 'lie_down', 'run', 'jump', 'crouch', 'kneel', 'lean', 'wave', 'clap', 'cross_arms', 'shrug', 'facepalm', 'hands_on_hips', 'reach', 'carry', 'push', 'pull', 'punch', 'kick', 'fall', 'climb', 'swim', 'fly'] as const
export const SHOTS = ['wide', 'medium', 'close', 'extreme_close', 'over_shoulder', 'dutch_angle', 'birds_eye', 'worms_eye', 'two_shot', 'three_shot'] as const
export const BACKGROUNDS = ['plain', 'hallway', 'bedroom', 'street', 'forest', 'attic', 'taxi', 'kitchen', 'living', 'classroom', 'office', 'mall', 'restaurant', 'market', 'hospital', 'park', 'beach', 'bus', 'plane', 'forest_night', 'street_night', 'bathroom'] as const
export const HAIR_STYLES = ['short', 'quiff', 'long', 'curly', 'wavy', 'bald', 'ponytail', 'pigtails', 'bun', 'mohawk', 'afro', 'spiky', 'braids', 'side_part', 'center_part'] as const
export const BUBBLE_KINDS = ['speech', 'thought', 'shout', 'caption', 'whisper', 'scream', 'effect', 'radio', 'internal_monologue'] as const
export const LAYOUTS = ['single', 'strips2', 'strips3', 'grid2x2', 'one_two_one'] as const

export const LAYOUT_CAPACITY: Record<(typeof LAYOUTS)[number], number> = {
  single: 1,
  strips2: 2,
  strips3: 3,
  grid2x2: 4,
  one_two_one: 4,
}

export const WEATHER = ['sunny', 'hot', 'cold', 'rain', 'snow', 'storm', 'wind'] as const
export const PROPS = ['buildings', 'houses', 'traffic_light', 'taxi', 'car', 'streetlight', 'tree', 'bench', 'chair', 'table', 'bed', 'sofa', 'crosswalk', 'shops', 'sign', 'bus', 'sunset', 'candles', 'station', 'lamp', 'tv', 'plant', 'bookshelf', 'clock'] as const
export type Weather = (typeof WEATHER)[number]
export type Prop = (typeof PROPS)[number]

export const INTERACTIONS = ['hands', 'hug', 'kiss'] as const
export type Interaction = (typeof INTERACTIONS)[number]

const Hex = z.string().regex(/^#[0-9a-fA-F]{6}$/)

export const OutfitSchema = z.object({ top: Hex, bottom: Hex, shoes: Hex })

export const ACCESSORIES = ['glasses', 'sunglasses', 'cap', 'headphones', 'watch', 'backpack', 'skates', 'skateboard', 'phone', 'book', 'ball', 'umbrella', 'scarf', 'handbag', 'earrings', 'crown', 'beanie', 'hairclip', 'mask', 'necklace', 'tie', 'bowtie', 'gloves', 'boots', 'guitar', 'cup', 'flower', 'suitcase', 'camera', 'ring', 'letter', 'gift', 'tissue', 'photo', 'torn_photo'] as const

export const CharacterSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  skin: Hex,
  hair: z.object({ style: z.enum(HAIR_STYLES), color: Hex }),
  blush: z.boolean().default(false),
  accessories: z.array(z.enum(ACCESSORIES)).default([]),
  outfits: z.record(z.string(), OutfitSchema),
})

export const PanelCharacterSchema = z.object({
  id: z.string().min(1),
  pose: z.enum(POSES).default('stand'),
  expression: z.enum(EXPRESSIONS).default('neutral'),
  outfit: z.string().default('default'),
  x: z.number().min(0).max(1).default(0.5),
  flip: z.boolean().default(false),
  scale: z.number().min(0.5).max(2).default(1),
  rotation: z.number().min(-45).max(45).default(0),
  zIndex: z.number().min(0).max(10).default(0),
  accessories: z.array(z.enum(ACCESSORIES)).optional(),
})

export const DialogueSchema = z.object({
  who: z.string().optional(),
  text: z.string(),
  kind: z.enum(BUBBLE_KINDS).default('speech'),
})

export const PanelSchema = z.object({
  shot: z.enum(SHOTS).default('medium'),
  background: z.enum(BACKGROUNDS).default('plain'),
  characters: z.array(PanelCharacterSchema).default([]),
  dialogues: z.array(DialogueSchema).default([]),
  weather: z.enum(WEATHER).optional(),
  interaction: z.enum(INTERACTIONS).optional(),
  props: z.array(z.enum(PROPS)).optional(),
})

export const PageSchema = z
  .object({
    layout: z.enum(LAYOUTS),
    panels: z.array(PanelSchema).min(1),
  })
  .refine((p) => p.panels.length <= LAYOUT_CAPACITY[p.layout], {
    message: 'Trop de cases pour ce modele de page',
  })

export const ProjectSchema = z.object({
  title: z.string(),
  characters: z.array(CharacterSchema),
  pages: z.array(PageSchema),
  script: z.string().default(''),
})

export type Expression = (typeof EXPRESSIONS)[number]
export type Pose = (typeof POSES)[number]
export type Shot = (typeof SHOTS)[number]
export type Background = (typeof BACKGROUNDS)[number]
export type BubbleKind = (typeof BUBBLE_KINDS)[number]
export type Layout = (typeof LAYOUTS)[number]
export type RenderMode = 'color' | 'bw'
export type Character = z.infer<typeof CharacterSchema>
export type Panel = z.infer<typeof PanelSchema>
export type Page = z.infer<typeof PageSchema>
export type Project = z.infer<typeof ProjectSchema>