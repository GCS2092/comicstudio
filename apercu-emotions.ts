import { readFileSync, writeFileSync } from 'node:fs'
import { renderCharacter } from './packages/engine/src/character'
const p = JSON.parse(readFileSync('projects/f/project.json', 'utf8'))
const ch = p.characters.find((c: any) => c.name === 'Mia') ?? p.characters[0]
const outfit = Object.keys(ch.outfits)[0]!
const liste = [['neutral', 'Neutre'], ['in_love', 'Amour'], ['joy', 'Joie'], ['sad', 'Tristesse'], ['disappointed', 'Deception']] as const
const cases = liste.map(([e, nom]) => `<figure><svg width="220" height="220" viewBox="-75 -245 150 150">${renderCharacter(ch, { pose: 'stand', expression: e, outfit }, 'color')}</svg><figcaption>${nom}</figcaption></figure>`)
writeFileSync('emotions.html', `<meta charset="utf-8"><body style="display:flex;flex-wrap:wrap;font-family:sans-serif;text-align:center">${cases.join('')}`)
