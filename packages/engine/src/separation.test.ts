import { expect, test } from 'vitest'
import { normalizeAnalysis, quickAnalyze } from './analysis'

const phrases = ['Lina fait ses devoirs.', 'Lina regarde un film.', 'Lina attend le train.', 'Lina rentre tard le soir.']

test('une case avec quatre activites donne quatre decors', () => {
  const dialogues = phrases.map((text) => ({ who: '', text, kind: 'caption' }))
  const { panels } = normalizeAnalysis({ panels: [{ dialogues }] }, [])
  expect(panels.length).toBe(4)
  expect(panels[1]?.props).toContain('sofa')
  expect(panels[1]?.props).not.toContain('station')
})

test('les phrases sur une seule ligne sont aussi separees', () => {
  expect(normalizeAnalysis(quickAnalyze(phrases.join(' '), []), []).panels.length).toBe(4)
})