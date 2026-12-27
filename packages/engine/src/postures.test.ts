import { expect, test } from 'vitest'
import { detecterAction } from './postures'

const cas: [string, string | undefined][] = [
 ['Lina fait la sieste sur le sofa.','canape'],['Sur le divan, Lina somnole.','canape'],['Lina s\u2019est affal\u00e9e sur le canap\u00e9.','canape'],
 ['Lina va se coucher.','lit'],['Lina s\u2019endort.','lit'],['Au lit, Lina se repose.','lit'],['Lina dort dans son lit.','lit'],
 ['Lina r\u00e9vise son contr\u00f4le.','devoirs'],['Lina bosse ses maths.','devoirs'],['Lina \u00e9tudie.','devoirs'],
 ['Lina mate une super s\u00e9rie.','film'],['Lina est devant la t\u00e9l\u00e9.','film'],['Lina regarde un vieux film.','film'],
 ['Lina bouquine.','lire'],['Lina lit un bon roman.','lire'],['Lina d\u00e9jeune.','manger'],['Lina prend son caf\u00e9.','manger'],
 ['Lina fait son footing.','courir'],['Lina court.','courir'],['Lina se d\u00e9hanche.','danser'],['Lina est en larmes sur le sol.','pleurer'],['Par terre, Lina sanglote.','pleurer'],
 ['Lina ne dort pas.',undefined],['Un court instant plus tard.',undefined],['Lina va \u00e0 son cours de danse.',undefined],['D\u00eener aux chandelles : ils mangent.',undefined],['Lina attend le train.',undefined],
]

test('les formulations proches sont reconnues', () => {
  for (const [phrase, action] of cas) expect(detecterAction(phrase), phrase).toBe(action)
})