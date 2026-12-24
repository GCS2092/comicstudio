import { expect, test } from 'vitest'
import { normalizeAnalysis, quickAnalyze } from './analysis'

test('coucher de soleil : debout, main dans la main, sans meteo', () => {
  const texte = 'Leo : Salut.\nMia : Salut.\nIl pleut.\nLeo et Mia se tiennent la main au coucher de soleil.'
  const p = normalizeAnalysis(quickAnalyze(texte, []), []).panels.at(-1)!
  expect(p.characters.map((c) => c.pose)).toEqual(['stand', 'stand'])
  expect(p.interaction).toBe('hands')
  expect(p.weather).toBeUndefined()
})
