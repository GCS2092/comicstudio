import { analyzeStory, listOllamaModels } from './apps/server/src/analyze'

const text = `Le soir, Léo s'est endormi dans son lit.
Léo pense : Je revois son sourire.
Le matin, Léo prend sa douche et chante joyeux.
Mia : Je suis revenue !
Léo : Quelle joie !`

const modele = (await listOllamaModels())[0]?.name
if (!modele) throw new Error('Aucun modele Ollama local')
const r = await analyzeStory({ text, known: [], model: modele, signal: new AbortController().signal, emit: (e) => { if (e.type === 'warning') console.log(e.message) } })
r.panels.forEach((p, i) => console.log('Case', i + 1, p.background, (p.dialogues ?? []).map((d) => (d.who || 'recit') + ' : ' + d.text).join(' | ')))
