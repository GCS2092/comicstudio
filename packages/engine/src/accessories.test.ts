import { expect, test } from 'vitest'
import { detectAccessories } from './analysis'

test('detection des accessoires', () => {
  expect(detectAccessories('mes lunettes de soleil')).toEqual(['sunglasses'])
  expect(detectAccessories('mon t\u00e9l\u00e9phone et mon cartable')).toEqual(['backpack', 'phone'])
  expect(detectAccessories('une revue sacr\u00e9e')).toEqual([])
})