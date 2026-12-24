import { expect, test } from 'vitest'
import { quickAnalyze } from './analysis'

const expression = (texte: string) => quickAnalyze(texte, []).panels[0]?.characters?.[0]?.expression

test('amoureux', () => {
  expect(expression("L\u00e9o : Je t'aime !")).toBe('in_love')
})

test('jaloux', () => {
  expect(expression('Mia : Je suis jalouse.')).toBe('jealous')
})