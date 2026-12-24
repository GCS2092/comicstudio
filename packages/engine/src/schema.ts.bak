import { z } from 'zod'

export const EXPRESSIONS = ['neutral', 'joy', 'sad', 'surprise', 'anger', 'fear', 'tired', 'thinking'] as const
export const POSES = ['stand', 'walk', 'arms_up', 'point'] as const
export const SHOTS = ['wide', 'medium', 'close'] as const
export const BACKGROUNDS = ['plain', 'hallway', 'bedroom', 'street'] as const
export const HAIR_STYLES = ['short', 'quiff', 'long'] as const
export const BUBBLE_KINDS = ['speech', 'thought', 'shout', 'caption'] as const
export const LAYOUTS = ['single', 'strips2', 'strips3', 'grid2x2', 'one_two_one'] as const

export const LAYOUT_CAPACITY: Record<(typeof LAYOUTS)[number], number> = {
  single: 1,
  strips2: 2,
  strips3: 3,
  grid2x2: 4,
  one_two_one: 4,
}

const Hex = z.string().regex(/^#[0-9a-fA-F]{6}$/)

export const OutfitSchema = z.object({ top: Hex, bottom: Hex, shoes: Hex })

export const CharacterSchema = z.object({
  id: z.string().min(1),
  name: z.string(),
  skin: Hex,
  hair: z.object({ style: z.enum(HAIR_STYLES), color: Hex }),
  blush: z.boolean().default(false),
  outfits: z.record(z.string(), OutfitSchema),
})

export const PanelCharacterSchema = z.object({
  id: z.string().min(1),
  pose: z.enum(POSES).default('stand'),
  expression: z.enum(EXPRESSIONS).default('neutral'),
  outfit: z.string().default('default'),
  x: z.number().min(0).max(1).default(0.5),
  flip: z.boolean().default(false),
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