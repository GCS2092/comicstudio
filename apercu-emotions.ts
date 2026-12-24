import { readFileSync, writeFileSync } from 'node:fs'
import { quickAnalyze } from './packages/engine/src/analysis'
import { renderCharacter } from './packages/engine/src/character'

const essais = [
  ['in_love', 'est amoureuse'], ['jealous', 'est jalouse'], ['disappointed', 'est déçue'],
  ['surprise', 'est surprise'], ['fear', 'a peur'], ['anger', 'est en colère'],
  ['sad', 'est triste'], ['tired', 'est fatiguée'], ['thinking', 'réfléchit'],
  ['joy', 'est heureuse'], ['disgusted', 'est dégoûtée'], ['proud', 'est fière'],
  ['confused', 'est confuse'], ['embarrassed', 'est gênée'], ['excited', 'est excitée'],
  ['bored', "s'ennuie"], ['suspicious', 'est méfiante'], ['hopeful', "a de l'espoir"],
  ['worried', 'est inquiète'], ['shocked', 'est choquée'], ['impatient', 'est pressée'],
  ['guilty', 'se sent coupable'], ['relieved', 'est soulagée'],
] as const

const p = JSON.parse(readFileSync('projects/f/project.json', 'utf8'))
const ch = p.characters.find((c: any) => c.name === 'Mia') ?? p.characters[0]
const outfit = Object.keys(ch.outfits)[0]!
let erreurs = 0
const cases = essais.map(([attendu, fin]) => {
  const phrase = 'Mia ' + fin + '.'
  const obtenu = quickAnalyze(phrase, [{ name: 'Mia' }]).panels[0]?.characters?.[0]?.expression
  if (obtenu !== attendu) { erreurs++; console.log('ERREUR :', phrase, 'attendu', attendu, 'obtenu', obtenu) }
  return `<figure><svg width="160" height="160" viewBox="-75 -245 150 150">${renderCharacter(ch, { pose: 'stand', expression: attendu, outfit }, 'color')}</svg><figcaption>${phrase}</figcaption></figure>`
})
console.log(essais.length - erreurs, 'phrases reconnues sur', essais.length)
writeFileSync('emotions.html', `<meta charset="utf-8"><body style="display:flex;flex-wrap:wrap;font-family:sans-serif;text-align:center">${cases.join('')}`)
