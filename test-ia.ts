import { analyzeStory, listOllamaModels } from './apps/server/src/analyze'

const text = `Léo : J'ai une bague pour toi.
Mia : Elle est magnifique !
Il pleut dans la rue.
Mia : Adieu, Léo.`

const modele = (await listOllamaModels())[0]?.name
if (!modele) throw new Error('Aucun modele Ollama local')
console.log('Modele :', modele)
const r = await analyzeStory({
  text, known: [], model: modele, signal: new AbortController().signal,
  emit: (e) => { if (e.type === 'warning') console.log('AVERTISSEMENT :', e.message) },
})
r.panels.forEach((p, i) => console.log('Case', i + 1, p.background, (p.dialogues ?? []).map((d) => (d.who || 'recit') + ' : ' + d.text).join(' | ')))
