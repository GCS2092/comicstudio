import { writeFileSync } from 'node:fs'
import { renderCharacter } from './packages/engine/src/character'
import { EXPRESSIONS } from './packages/engine/src/schema'

const ch: any = { id: 't', name: 'T', skin: '#D9A06B', blush: false, hair: { style: 'short', color: '#3B2A20' },
  outfits: { default: { top: '#3FA796', bottom: '#34495E', shoes: '#FFFFFF' } } }
const cases = EXPRESSIONS.map((e: any) =>
  `<figure><svg viewBox="-80 -245 160 140" width="240" height="210">${renderCharacter(ch, { pose: 'stand', expression: e, outfit: 'default' }, 'color' as any)}</svg><figcaption>${e}</figcaption></figure>`)
writeFileSync('expressions.html', `<meta charset="utf-8"><style>body{display:flex;flex-wrap:wrap;font-family:sans-serif;text-align:center}</style>${cases.join('')}`)