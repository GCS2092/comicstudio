import { readFileSync, writeFileSync } from 'node:fs'
import { normalizeAnalysis, paginate, quickAnalyze } from './packages/engine/src/analysis'
import { renderPage } from './packages/engine/src/page'

const histoire = `Léo est en bas de l'immeuble et regarde la fenêtre au 8ème étage. Est-elle là ?
Mia attend sous la fenêtre de Léo, au 3e étage, sans oser l'appeler.
Léo sonne à la porte et Mia ouvre, surprise de le voir.`

const projet = JSON.parse(readFileSync('projects/f/project.json', 'utf8'))
const r = normalizeAnalysis(quickAnalyze(histoire, projet.characters), projet.characters)
const persos = [...projet.characters, ...r.newCharacters]
const pages = paginate(r.panels)
const svg = pages.map((p, i) => renderPage(p, persos, { mode: 'color', id: 'p' + i }))
writeFileSync('scenes.html', `<meta charset="utf-8"><style>svg{display:block;width:100%;max-width:700px;height:auto;margin:20px auto}</style>${svg.join('')}`)
console.log(r.panels.length, 'cases sur', pages.length, 'pages')



