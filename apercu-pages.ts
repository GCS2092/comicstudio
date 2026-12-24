import { readFileSync, writeFileSync } from 'node:fs'
import { normalizeAnalysis, paginate, quickAnalyze } from './packages/engine/src/analysis'
import { renderPage } from './packages/engine/src/page'

const histoire = `Léo : Bonjour, je crois que c'est le coup de foudre.
Mia : Moi aussi, je suis amoureuse !
Léo : J'ai une bague pour toi.
Mia : Elle est magnifique !
Mia : Je suis déçue, j'ai vu la photo.
Léo pense : Je suis triste.
Il pleut dans la rue.
Mia : Adieu, Léo.
Léo et Mia se tiennent la main au coucher de soleil.
Léo et Mia s'embrassent sur le quai de la gare.`

const projet = JSON.parse(readFileSync('projects/f/project.json', 'utf8'))
const r = normalizeAnalysis(quickAnalyze(histoire, projet.characters), projet.characters)
const persos = [...projet.characters, ...r.newCharacters]
const pages = paginate(r.panels)
const svg = pages.map((p, i) => renderPage(p, persos, { mode: 'color', id: 'p' + i }))
writeFileSync('pages.html', `<meta charset="utf-8"><style>svg{display:block;width:100%;max-width:700px;height:auto;margin:20px auto}</style>${svg.join('')}`)
console.log(r.panels.length, 'cases sur', pages.length, 'pages')
