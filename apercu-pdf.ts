import { readdirSync, readFileSync, copyFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { exportProject } from './apps/server/src/export'
import { normalizeAnalysis, paginate, quickAnalyze } from './packages/engine/src/analysis'

const histoire = /const histoire = `([\s\S]*?)`/.exec(readFileSync('apercu-histoire.ts', 'utf8'))![1]!
const f = JSON.parse(readFileSync('projects/f/project.json', 'utf8'))
const persos = f.characters.filter((c: any) => c.name === 'Léo' || c.name === 'Mia')
const r = normalizeAnalysis(quickAnalyze(histoire, persos), persos)
const projet = { title: 'Histoire', script: histoire, characters: [...persos, ...r.newCharacters], pages: paginate(r.panels) }

const res = await exportProject('apercu-histoire', projet, 'color')
const dossier = resolve(res.dir)
const pdf = readdirSync(dossier).find((n) => n.endsWith('.pdf'))
if (pdf) copyFileSync(join(dossier, pdf), 'histoire.pdf')
console.log(r.panels.length, 'cases,', projet.pages.length, 'pages')
console.log(pdf ? 'PDF cree : histoire.pdf' : 'Pas de PDF, voir le dossier ' + dossier)
