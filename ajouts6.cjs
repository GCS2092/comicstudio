const fs = require('fs')
const src = {}
let ok = true
function changer(f, ancien, nouveau) {
  src[f] ??= fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
  if (!src[f].includes(ancien)) { ok = false; console.log('Repere introuvable :', f, ancien); return }
  src[f] = src[f].replace(ancien, () => nouveau)
}
const A = 'packages/engine/src/actions.ts'
changer(A, String.raw`h * 0.87 + '" rx="' + h * 0.2`, String.raw`h * 0.95 + '" rx="' + h * 0.2`)
changer(A, 'rond(k - h * 0.09, h * 0.85', 'rond(k - h * 0.09, h * 0.91')
changer(A, 'rond(k + h * 0.09, h * 0.85', 'rond(k + h * 0.09, h * 0.91')
changer(A, 'viewBox="-40 -192 80 46" preserveAspectRatio="xMidYMid slice"', 'viewBox="-45 -198 90 56" preserveAspectRatio="xMidYMid meet"')
changer(A, 'const r = h * 0.2\n', 'const r = h * 0.18\n')
changer(A, 'const cy = h * 0.44\n', 'const cy = h * 0.42\n')
changer('packages/engine/src/analysis.ts', 'pense|reflechi', 'pense|pensant|reflechi')
if (ok) { for (const f in src) fs.writeFileSync(f, src[f]); console.log('OK : defauts corriges') }
else console.log('Rien n a ete modifie')
