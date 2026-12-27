import { expect, test } from 'vitest'
import { renderPanel } from './panel'
import { PanelSchema } from './schema'
import { detectScene } from './scene'
import { createEmptyProject } from './starter'

test('nouveaux objets detectes', () => {
  expect(detectScene('Une lampe, la tele, une plante verte, une etagere et une horloge.').props).toEqual(['lamp', 'tv', 'plant', 'bookshelf', 'clock'])
  expect(detectScene('Mon telephone.').props).toEqual([])
})

test('nouveaux objets dessines', () => {
  const persos = createEmptyProject('T').characters
  const vide = PanelSchema.parse({ background: 'living', characters: [{ id: 'perso-1' }] })
  const plein = { ...vide, props: detectScene('lampe tele la plante etagere horloge').props }
  const svg = renderPanel(plein, persos, 700, 400, 'color', 'a')
  expect(svg.length).toBeGreaterThan(renderPanel(vide, persos, 700, 400, 'color', 'a').length)
  expect(svg).not.toMatch(/NaN|undefined/)
})
