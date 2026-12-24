import { expect, test } from 'vitest'
import { normalizeAnalysis, quickAnalyze } from './analysis'

const analyser = (texte: string, connus: any[] = []) => normalizeAnalysis(quickAnalyze(texte, connus), connus)

test('la bague reste dans la case, les lunettes sur le personnage', () => {
  const r = analyser("L\u00e9o : J'ai une bague et des lunettes.")
  expect(r.newCharacters[0]?.accessories).toEqual(['glasses'])
  expect(r.panels[0]?.characters[0]?.accessories).toEqual(['ring'])
})

test('la case suivante ne garde pas la bague', () => {
  const leo = analyser("L\u00e9o : J'ai une bague.").newCharacters
  expect(analyser('L\u00e9o : Salut !', leo).panels[0]?.characters[0]?.accessories).toBeUndefined()
})