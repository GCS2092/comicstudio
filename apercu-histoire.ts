import { readFileSync, writeFileSync } from 'node:fs'
import { normalizeAnalysis, paginate, quickAnalyze } from './packages/engine/src/analysis'
import { renderPage } from './packages/engine/src/page'

const histoire = `Léo et Mia se rencontrent au parc, grâce à des amis.
Léo : Salut, moi c'est Léo.
Mia : Enchantée, moi c'est Mia !
Le soir, Léo s'est endormi dans son lit.
Léo pense : Je revois son sourire.
Le matin, Léo se réveille dans sa chambre, tout heureux.
Léo se lève et se brosse les dents.
Léo prend sa douche et chante joyeux.
Au restaurant, Léo est très stressé pour son premier rendez-vous.
Mia : Tu as l'air nerveux !
Léo : J'ai une fleur pour toi.
Mia : Elle est magnifique !
Léo et Mia se tiennent la main au coucher de soleil.
Léo et Mia s'embrassent.
Dans le salon, Mia est en colère.
Mia : Tu ne m'as même pas écrit !
Léo : Je suis désolé.
Il pleut dans la rue, Mia est très triste.
Mia : Adieu, Léo.
Le chauffeur m'emmenait, je regardais par le rétroviseur en pensant à Mia, triste.
Léo est en bas de l'immeuble et regarde la fenêtre au 8ème étage. Est-elle là ?
Léo sonne à la porte et Mia ouvre, surprise de le voir.
Dans le salon, sur le canapé, Léo et Mia parlent du bon vieux temps.
Léo : Pardon pour tout.
Mia : Tu m'as tellement manqué.
Léo et Mia s'embrassent sur le quai de la gare.`

const projet = JSON.parse(readFileSync('projects/f/project.json', 'utf8'))
projet.characters = projet.characters.filter((c: any) => c.name === 'Léo' || c.name === 'Mia')
const r = normalizeAnalysis(quickAnalyze(histoire, projet.characters), projet.characters)
const persos = [...projet.characters, ...r.newCharacters]
const pages = paginate(r.panels)
const svg = pages.map((p, i) => renderPage(p, persos, { mode: 'color', id: 'p' + i }))
writeFileSync('histoire.html', `<meta charset="utf-8"><style>svg{display:block;width:100%;max-width:700px;height:auto;margin:20px auto}</style>${svg.join('')}`)
console.log(r.panels.length, 'cases sur', pages.length, 'pages')

