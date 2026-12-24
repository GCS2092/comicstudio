import { readFileSync, writeFileSync } from 'node:fs'
import { normalizeAnalysis, paginate, quickAnalyze } from './packages/engine/src/analysis'
import { renderPage } from './packages/engine/src/page'

const histoire = `Léo : Tu pars vraiment ?
Lee : Oui, adieu.
Le chauffeur m'emmenait, je regardais par le rétroviseur en pensant à Lee, le cœur triste.
J'étais au volant, j'écoutais la radio en pensant à Lee.`

const projet = JSON.parse(readFileSync('projects/f/project.json', 'utf8'))
const r = normalizeAnalysis(quickAnalyze(histoire, []), [])
const persos = [...r.newCharacters]
const pages = paginate(r.panels)
const svg = pages.map((p, i) => renderPage(p, persos, { mode: 'color', id: 'p' + i }))
writeFileSync('voiture.html', `<meta charset="utf-8"><style>svg{display:block;width:100%;max-width:700px;height:auto;margin:20px auto}</style>${svg.join('')}`)
console.log(r.panels.length, 'cases sur', pages.length, 'pages')


