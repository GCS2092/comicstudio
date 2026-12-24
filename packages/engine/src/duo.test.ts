import { expect, test } from 'vitest'
import { normalizeAnalysis, quickAnalyze } from './analysis'
import { renderPanel } from './panel'

const analyser = (t: string) => normalizeAnalysis(quickAnalyze(t, []), [])

test('baiser a la gare', () => {
  const r = analyser('L\u00e9o : Salut.\nMia : Salut.\nL\u00e9o et Mia s\u2019embrassent sur le quai de la gare.')
  const p = r.panels.find((x) => x.interaction === 'kiss')
  expect(p?.props).toContain('station')
  if (p) expect(renderPanel(p, r.newCharacters, 400, 500, 'color', 'a')).not.toMatch(/undefined|NaN/)
})

test('seul celui qui parle prend l\u2019\u00e9motion', () => {
  const persos = analyser('L\u00e9o : Je suis triste.\nMia : Ah.').panels[0]?.characters
  expect(persos?.map((c) => c.expression)).toEqual(['sad', 'neutral'])
})

test('cadeau ne fait pas nager', () => {
  expect(quickAnalyze('Un cadeau.', []).panels[0]?.characters?.[0]?.pose ?? 'stand').toBe('stand')
})