import { readFileSync, writeFileSync } from 'node:fs'
import { normalizeAnalysis, paginate, quickAnalyze } from './packages/engine/src/analysis'
import { renderPage } from './packages/engine/src/page'

const histoire = `Léo et Mia se rencontrent au parc.
Léo : Salut, moi c'est Léo.
Mia : Enchantée, moi c'est Mia !
Léo pense : Elle est magnifique.
Le soir, Léo s'est endormi dans son lit.
Léo pense : Je revois son sourire, je suis amoureux.
Le matin, Léo se réveille dans sa chambre, tout heureux.
Léo se lève et se brosse les dents.
Léo prend sa douche et chante joyeux.
Léo : La la la, je vais revoir Mia !`

const projet = JSON.parse(readFileSync('projects/f/project.json', 'utf8'))
const r = normalizeAnalysis(quickAnalyze(histoire, projet.characters), projet.characters)
const persos = [...projet.characters, ...r.newCharacters]
const pages = paginate(r.panels)
const svg = pages.map((p, i) => renderPage(p, persos, { mode: 'color', id: 'p' + i }))
writeFileSync('nuit.html', `<meta charset="utf-8"><style>svg{display:block;width:100%;max-width:700px;height:auto;margin:20px auto}</style>${svg.join('')}`)
console.log(r.panels.length, 'cases sur', pages.length, 'pages')

