import { expect, test } from 'vitest'
import { normalizeAnalysis, quickAnalyze } from './analysis'

test('Sam pense : pensee de Sam', () => {
  const r = normalizeAnalysis(quickAnalyze('Sam pense : Je suis perdu.', []), [])
  expect(r.newCharacters.map((c) => c.name)).toEqual(['Sam'])
  expect(r.panels[0].dialogues[0].kind).toBe('thought')
})

test('accessoire detecte dans le recit', () => {
  const leo = normalizeAnalysis(quickAnalyze('L\u00e9o : Salut !', []), []).newCharacters
  normalizeAnalysis(quickAnalyze('L\u00e9o met sa casquette.', leo), leo)
  expect(leo[0].accessories).toEqual(['cap'])
})