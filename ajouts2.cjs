const fs = require('fs')
const A = 'packages/engine/src/actions.ts'
const P = 'packages/engine/src/panel.ts'
const src = {}
for (const f of [A, P]) src[f] = fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
let ok = !src[A].includes('renderFond')
function changer(f, repere, nouveau) {
  const avant = src[f]
  src[f] = avant.replace(repere, () => nouveau)
  if (src[f] === avant) { ok = false; console.log('Repere introuvable :', String(repere)) }
}

changer(A, '    out += box(hx - 75 * k', `    out += box(0, 0, w, h, '#C9BFD8') + box(0, h * 0.82, w, h * 0.18, '#8A6A48')
    out += box(w * 0.4, h * 0.22, w * 0.2, h * 0.32, '#1F2A4A') + rond(w * 0.53, h * 0.32, h * 0.05, '#F5EFC0')
    out += box(hx - 75 * k`)
changer(A, '    const reve = ', `    out += '<rect width="' + w + '" height="' + h + '" fill="' + c('#1F2A4A') + '" opacity="0.22"/>'
    out += ['z', 'z', 'Z'].map((z, i) => '<text x="' + (hx + (30 + i * 28) * k) + '" y="' + (hy - (50 + i * 24) * k) + '" font-size="' + (22 + i * 8) * k + '" fill="' + c('#FFFFFF') + '">' + z + '</text>').join('')
    const reve = `)
changer(A, /  if \(\/brosse.*\n.*\n  \}\n/, `  if (brosse(t)) {
    out += ici('<path d="M2 -142 L80 -127" stroke="' + c('#3B7DD8') + '" stroke-width="7" stroke-linecap="round"/>' + box(-6, -150, 18, 7, '#FFFFFF') + rond(-9, -138, 6, '#FFFFFF') + rond(-1, -133, 4, '#FFFFFF') + rond(73, -129, 9, ch.skin))
  }
`)
changer(A, /    let eau = ''[\s\S]*?box\(-100, -118, 200, 10, '#8C8C94'\)\)\n/, `    let eau = ''
    for (let i = 0; i < 6; i++) eau += '<path d="M' + (-72 + i * 6) + ' -238 l' + (6 + i * 9) + ' ' + (55 - i * 3) + '" stroke="' + c('#3B7DD8') + '" stroke-width="4" stroke-dasharray="10 7" stroke-linecap="round"/>'
    out += ici(box(-122, -262, 10, 160, '#8C8C94') + box(-122, -262, 52, 10, '#8C8C94') + box(-84, -258, 34, 18, '#8C8C94') + eau)
    out += ici(box(-95, -112, 190, 160, '#BFE3F5') + box(-102, -120, 204, 11, '#8C8C94'))
`)
src[A] += `
const brosse = (t: string) => /brosse\\w* (les |ses )?dents/.test(t)
const reveil = (p: Panel) => p.background === 'bedroom' && !auLit(p) && /reveil|se leve\\b/.test(texte(p))

export function planAction(p: Panel) {
  if (/\\bdouche\\b/.test(texte(p)) || reveil(p)) return 'wide' as const
  return brosse(texte(p)) ? ('medium' as const) : undefined
}

export function brasAction(p: Panel) {
  if (reveil(p)) return { armL: 140, armR: -140 }
  return brosse(texte(p)) ? { armR: -130 } : undefined
}

export function renderFond(p: Panel, w: number, h: number, mode: RenderMode): string {
  const c = (col: string) => tone(col, mode)
  if (reveil(p)) return '<circle cx="' + w * 0.43 + '" cy="' + h * 0.3 + '" r="' + h * 0.08 + '" fill="' + c('#FFD23F') + '"/>'
  if (!/\\bdouche\\b/.test(texte(p))) return ''
  let s = '<rect width="' + w + '" height="' + h + '" fill="' + c('#C4E3E9') + '"/>'
  for (let i = 1; i < 10; i++) s += '<path d="M' + (w * i) / 10 + ' 0 V' + h + ' M0 ' + (h * i) / 7 + ' H' + w + '" stroke="' + c('#FFFFFF') + '" stroke-width="2"/>'
  return s
}
`
changer(P, 'import { auLit, renderActions }', 'import { auLit, brasAction, planAction, renderActions, renderFond }')
changer(P, ': CAM[panel.shot]', ': CAM[planAction(panel) ?? panel.shot]')
changer(P, 'bras: lien?.bras }', 'bras: lien?.bras ?? brasAction(panel) }')
changer(P, "(auLit(panel) ? '' : placed", "renderFond(panel, w, h, mode) + (auLit(panel) ? '' : placed")
if (ok) { for (const f in src) fs.writeFileSync(f, src[f]); console.log('OK : ameliorations appliquees') }
else console.log('Rien n a ete modifie')
