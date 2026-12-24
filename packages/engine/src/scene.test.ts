import { expect, test } from 'vitest'
import { normalizeAnalysis, quickAnalyze } from './analysis'
import { renderPanel } from './panel'
import { detectScene } from './scene'

test('meteo et objets', () => {
  expect(detectScene('Il neige en ville, au feu rouge.')).toEqual({ weather: 'snow', props: ['buildings', 'traffic_light'] })
})

test('lunettes de soleil : pas de meteo', () => {
  expect(detectScene('Mes lunettes de soleil').weather).toBeUndefined()
})

test('la case est dessinee', () => {
  const r = normalizeAnalysis(quickAnalyze('L\u00e9o : Il fait froid dans ce quartier !', []), [])
  expect(r.panels[0].weather).toBe('cold')
  expect(renderPanel(r.panels[0], r.newCharacters, 400, 500, 'color', 'a')).not.toMatch(/undefined|NaN/)
})