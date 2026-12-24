import { readFileSync, writeFileSync } from 'node:fs'
import { renderCharacter } from './packages/engine/src/character'
const p = JSON.parse(readFileSync('projects/f/project.json', 'utf8'))
const ch = p.characters.find((c: any) => c.name === 'Mia') ?? p.characters[0]
const outfit = Object.keys(ch.outfits)[0]!
const liste = ['neutral', 'sad', 'disappointed', 'fear', 'joy', 'in_love'] as const
const cases = liste.map((e) => `<figure><svg width="200" height="330" viewBox="-80 -255 160 270">${renderCharacter(ch, { pose: 'stand', expression: e, outfit }, 'color')}</svg><figcaption>${e}</figcaption></figure>`)
writeFileSync('posture.html', `<meta charset="utf-8"><body style="display:flex;flex-wrap:wrap;font-family:sans-serif;text-align:center">${cases.join('')}`)
