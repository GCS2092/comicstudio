import { expect, test } from 'vitest'
import { detectScene } from './scene'

test('objets de la ville', () => {
  expect(detectScene('Une boutique, un passage pieton, un panneau et un bus').props).toEqual(['crosswalk', 'shops', 'sign', 'bus'])
})