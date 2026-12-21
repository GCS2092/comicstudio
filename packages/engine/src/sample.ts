import { ProjectSchema } from './schema'

const raw = {
  title: 'Exemple',
  characters: [
    {
      id: 'mia',
      name: 'Mia',
      skin: '#F2C39B',
      hair: { style: 'long', color: '#8A3B2E' },
      blush: true,
      outfits: { default: { top: '#3FA796', bottom: '#4A6FB5', shoes: '#FFFFFF' } },
    },
    {
      id: 'leo',
      name: 'Leo',
      skin: '#F2C39B',
      hair: { style: 'quiff', color: '#3B2A20' },
      outfits: { default: { top: '#E86A4A', bottom: '#35455E', shoes: '#FFFFFF' } },
    },
  ],
  pages: [
    {
      layout: 'one_two_one',
      panels: [
        {
          shot: 'wide',
          background: 'hallway',
          characters: [
            { id: 'mia', pose: 'walk', expression: 'joy', x: 0.27 },
            { id: 'leo', pose: 'stand', expression: 'joy', x: 0.73, flip: true },
          ],
          dialogues: [
            { who: 'mia', text: 'Salut L\u00e9o !' },
            { who: 'leo', text: 'Salut Mia !' },
          ],
        },
        {
          shot: 'close',
          background: 'plain',
          characters: [{ id: 'mia', expression: 'thinking', x: 0.5 }],
          dialogues: [{ who: 'mia', text: "J'ai une id\u00e9e...", kind: 'thought' }],
        },
        {
          shot: 'close',
          background: 'plain',
          characters: [{ id: 'leo', expression: 'surprise', x: 0.5 }],
          dialogues: [{ who: 'leo', text: "Je t'\u00e9coute !" }],
        },
        {
          shot: 'medium',
          background: 'street',
          characters: [
            { id: 'mia', pose: 'arms_up', expression: 'joy', x: 0.3 },
            { id: 'leo', pose: 'point', expression: 'joy', x: 0.7 },
          ],
          dialogues: [
            { text: 'Quelques minutes plus tard...', kind: 'caption' },
            { who: 'mia', text: 'Faisons une BD !' },
            { who: 'leo', text: 'Oui !', kind: 'shout' },
          ],
        },
      ],
    },
  ],
}

export const SAMPLE_PROJECT = ProjectSchema.parse(raw)