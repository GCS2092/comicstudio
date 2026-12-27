import { expect, test } from 'vitest'
import { AMBIANCES, completer } from './ambiances'
import { detectScene } from './scene'

test('chaque phrase proposee compose son decor', () => {
  for (const a of AMBIANCES) expect(detectScene(a.phrase).props).toEqual(expect.arrayContaining(a.objets))
})

test('completion de la fin du texte', () => {
  expect(completer('Lina regarde un')[0]?.texte).toBe('Lina regarde un film')
  expect(completer('Bonjour')).toEqual([])
})