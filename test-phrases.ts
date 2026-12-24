import { quickAnalyze } from './packages/engine/src/analysis'

const phrases = [
  'Mia a été déçue.',
  'Léo est joyeux.',
  'Mia a peur.',
  'Léo est furieux.',
  'Mia est inquiète.',
]
for (const phrase of phrases) {
  const r = quickAnalyze(phrase, [{ name: 'Mia' }, { name: 'Léo' }])
  console.log(phrase, '->', r.panels[0]?.characters?.map((c) => c.name + ' : ' + c.expression).join(', '))
}
