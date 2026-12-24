import { expect, test } from 'vitest'
import { quickAnalyze } from './analysis'

test('la personne interpellee apparait', () => {
  const r = quickAnalyze('L\u00e9o : Mia, salut !', [{ name: 'Paul' }, { name: 'Mia' }])
  expect(r.panels[0]?.characters?.map((c) => c.name)).toEqual(['L\u00e9o', 'Mia'])
})