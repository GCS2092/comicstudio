const fs = require('fs')
const src = {}
let ok = true
function changer(f, repere, nouveau) {
  src[f] ??= fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
  const avant = src[f]
  src[f] = avant.replace(repere, nouveau)
  if (src[f] === avant) { ok = false; console.log('Repere introuvable :', f, String(repere)) }
}
const A = 'packages/engine/src/actions.ts'
changer(A, /^ {4}out \+= '<ellipse cx="' \+ x .*$/m, (volant) => String.raw`    if (/au volant|je conduis|ma voiture/.test(t)) {
  ` + volant + String.raw`
    } else {
      const k = w * 0.14
      out += '<ellipse cx="' + k + '" cy="' + h * 0.87 + '" rx="' + h * 0.2 + '" ry="' + h * 0.06 + '" fill="none" stroke="' + c('#22222A') + '" stroke-width="10"/>'
      out += box(k - h * 0.17, h * 0.9, h * 0.34, h * 0.2, '#2F3B4C') + rond(k - h * 0.09, h * 0.85, h * 0.025, '#E0AC82') + rond(k + h * 0.09, h * 0.85, h * 0.025, '#E0AC82')
      out += rond(k, h * 0.83, h * 0.09, '#3B2A20') + box(k - h * 0.1, h * 0.73, h * 0.2, h * 0.06, '#22335A')
    }`)
changer(A, 'retroviseur|au volant|dans', () => 'retroviseur|au volant|chauffeur|m.emmen|je conduis|dans')
changer('packages/engine/src/analysis.ts', 're: /retroviseur|au volant/', () => 're: /retroviseur|au volant|chauffeur|m.emmen|je conduis/')
if (ok) { for (const f in src) fs.writeFileSync(f, src[f]); console.log('OK : passager et conducteur') }
else console.log('Rien n a ete modifie')
