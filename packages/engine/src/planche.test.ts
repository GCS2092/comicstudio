import { expect, test } from 'vitest'
import { detectAccessories } from './analysis'
import { renderCharacter } from './character'
import { ACCESSORIES, POSES } from './schema'

const phrases: Record<string, string> = {
  glasses: 'ses lunettes', sunglasses: 'des lunettes noires', cap: 'une casquette',
  headphones: 'un casque audio', watch: 'une montre', backpack: 'un sac a dos',
  skates: 'des rollers', skateboard: 'un skateboard', phone: 'un telephone',
  book: 'un livre', ball: 'un ballon', crown: 'une couronne', beanie: 'un bonnet', hairclip: 'une barrette', mask: 'un masque', necklace: 'un collier', tie: 'une cravate', bowtie: 'un noeud papillon', gloves: 'des gants', boots: 'des bottes', guitar: 'une guitare', cup: 'une tasse', flower: 'une fleur', suitcase: 'une valise', camera: 'un appareil photo', ring: 'une bague', letter: 'une lettre', gift: 'un cadeau', tissue: 'un mouchoir', photo: 'une photo', torn_photo: 'une photo dechiree', umbrella: 'un parapluie', scarf: 'une echarpe', handbag: 'un sac a main', earrings: "des boucles d'oreilles",
}

const perso: any = {
  id: 't', name: 'Test', skin: '#D9A06B', blush: false,
  hair: { style: 'short', color: '#3B2A20' },
  outfits: { default: { top: '#3FA796', bottom: '#34495E', shoes: '#FFFFFF' } },
}

const dessin = (accessories: string[], pose: any = 'stand') =>
  renderCharacter({ ...perso, accessories }, { pose, expression: 'neutral', outfit: 'default' }, 'color' as any)

test.each([...ACCESSORIES])('%s : detecte et dessine', (acc) => {
  expect(detectAccessories(phrases[acc] ?? '')).toEqual([acc])
  expect(dessin([acc]).length).toBeGreaterThan(dessin([]).length)
})

test.each([...POSES])('pose %s : dessin valide', (pose) => {
  expect(dessin([...ACCESSORIES], pose)).not.toMatch(/undefined|NaN/)
})