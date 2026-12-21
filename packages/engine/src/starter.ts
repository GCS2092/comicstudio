import { ProjectSchema } from './schema'
import type { Project } from './schema'

export function createEmptyProject(title: string): Project {
  return ProjectSchema.parse({
    title,
    characters: [
      {
        id: 'perso-1',
        name: 'Perso 1',
        skin: '#F2C39B',
        hair: { style: 'short', color: '#3B2A20' },
        outfits: { default: { top: '#3B7DD8', bottom: '#35455E', shoes: '#FFFFFF' } },
      },
    ],
    pages: [
      {
        layout: 'single',
        panels: [{ shot: 'medium', background: 'plain', characters: [{ id: 'perso-1' }], dialogues: [] }],
      },
    ],
  })
}