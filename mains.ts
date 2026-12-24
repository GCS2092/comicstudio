import { writeFileSync } from 'node:fs'
import { renderCharacter } from './packages/engine/src/character'

const ch: any = { id: 't', name: 'T', skin: '#D9A06B', blush: false, hair: { style: 'short', color: '#3B2A20' },
  outfits: { default: { top: '#3FA796', bottom: '#34495E', shoes: '#FFFFFF' } } }
const essais: [any, string[]][] = [['stand', ['ring', 'flower']], ['stand', ['photo', 'gift']], ['stand', ['umbrella', 'suitcase']], ['sit', []], ['sit', ['cup', 'letter']], ['sit', ['boots']]]
const cases = essais.map(([pose, accessories]) =>
  `<svg viewBox="-90 -270 230 305" width="300" height="440">${renderCharacter({ ...ch, accessories }, { pose, expression: 'neutral', outfit: 'default' }, 'color' as any)}</svg>`)
writeFileSync('mains.html', `<meta charset="utf-8"><body style="display:flex;flex-wrap:wrap">${cases.join('')}`)