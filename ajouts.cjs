const fs = require('fs')
const fichiers = {}
let ok = true
function changer(f, ancien, nouveau) {
  fichiers[f] ??= fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n')
  if (!fichiers[f].includes(ancien)) { console.log('Repere introuvable :', f, ancien); ok = false; return }
  fichiers[f] = fichiers[f].replace(ancien, () => nouveau)
}
const e = 'packages/engine/src/'
changer(e + 'schema.ts', "'street_night'] as const", "'street_night', 'bathroom'] as const")
changer('apps/studio/src/labels.ts', 'export const L_BACKGROUND: Record<Background, string> = {', "export const L_BACKGROUND: Record<Background, string> = {\n  bathroom: 'Salle de bain',")
const regles = 'const BG_RULES: { bg: Background; re: RegExp }[] = ['
changer(e + 'analysis.ts', regles, regles + String.raw`
  { bg: 'bathroom', re: /salle de bains?|\bdouche\b|brosse\w* (les |ses )?dents|baignoire|lavabo/ },`)
changer(e + 'analysis.ts', '|reve|espace', String.raw`|\breves?\b|espace`)
changer(e + 'analysis.ts', 'youpi|hourra', 'youpi|hourra|enchantee?')
changer(e + 'scene.ts', "'bus', 'plane']", "'bus', 'plane', 'bathroom']")
changer(e + 'background-extra.ts', "switch (id) {\n", "switch (id) {\n    case 'bathroom':\n      return room('#D6ECF0', '#B9C9CE') + many(9, (i) => r(i / 9, 0.5, 1 / 9, 0.14, i % 2 ? '#A9D3DC' : '#C4E3E9')) + r(0.06, 0.12, 0.2, 0.34, '#E8F6FF') + r(0.07, 0.64, 0.18, 0.06, '#FFFFFF') + r(0.14, 0.7, 0.04, 0.14, '#FFFFFF') + r(0.8, 0.3, 0.12, 0.26, '#E86A4A')\n")
const p = e + 'panel.ts'
changer(p, "import { renderSceneBack, renderSceneFront } from './scene'", "import { renderSceneBack, renderSceneFront } from './scene'\nimport { auLit, renderActions } from './actions'")
changer(p, "placed.map((p) => p.svg).join('') + renderSceneFront(panel, w, h, feetY, s, mode)", "(auLit(panel) ? '' : placed.map((p) => p.svg).join('')) + renderActions(panel, characters, w, h, feetY, s, mode) + renderSceneFront(panel, w, h, feetY, s, mode)")
if (ok) { for (const f in fichiers) fs.writeFileSync(f, fichiers[f]); console.log('OK : ajouts appliques') }
else console.log('Rien n a ete modifie')
