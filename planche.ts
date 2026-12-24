import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { renderCharacter } from './packages/engine/src/character'
import { ACCESSORIES } from './packages/engine/src/schema'

const base: any = {
  id: 'test', name: 'Test', skin: '#D9A06B', blush: false,
  hair: { style: 'short', color: '#3B2A20' },
  outfits: { default: { top: '#3FA796', bottom: '#34495E', shoes: '#FFFFFF' } },
}

function cell(title: string, ch: any, pose: any = 'stand') {
  const outfit = Object.keys(ch.outfits)[0]
  const svg = renderCharacter(ch, { pose, expression: 'neutral', outfit }, 'color' as any)
  return `<figure><svg viewBox="-90 -260 180 295" width="180" height="295">${svg}</svg><figcaption>${title}</figcaption></figure>`
}

function findCharacters(x: any): any[] {
  if (!x || typeof x !== 'object') return []
  if (x.hair && x.outfits) return [x]
  return Object.values(x).flatMap(findCharacters)
}

const cells = [cell('aucun', base)]
for (const acc of ACCESSORIES) cells.push(cell(acc, { ...base, accessories: [acc] }))
cells.push(cell('assis + lunettes', { ...base, accessories: ['glasses'] }, 'sit'))
cells.push(cell('accroupi + casquette', { ...base, accessories: ['cap'] }, 'crouch'))

console.log('Accessoires disponibles : ' + ACCESSORIES.join(', '))
for (const slug of readdirSync('projects')) {
  const file = `projects/${slug}/project.json`
  if (!existsSync(file)) continue
  for (const ch of findCharacters(JSON.parse(readFileSync(file, 'utf8')))) {
    const list = (ch.accessories ?? []).join(', ') || 'aucun'
    console.log(`${slug} / ${ch.name} : ${list}`)
    cells.push(cell(`${slug} / ${ch.name}<br>${list}`, ch))
  }
}

writeFileSync('planche.html', `<!doctype html><meta charset="utf-8"><title>Planche</title>
<style>body{font-family:sans-serif;display:flex;flex-wrap:wrap;gap:8px}figure{margin:0;border:1px solid #ccc;text-align:center;background:#F5EDE0;width:200px}</style>
${cells.join('')}`)