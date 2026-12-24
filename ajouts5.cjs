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
changer('packages/engine/src/analysis.ts', "replace(/coucher (de |du )?soleil/g, '')", () => "replace(/coucher (de |du )?soleil/g, '').replace(/\\bvolant\\b/g, '')")
changer(A, 'export function brasAction(p: Panel) {\n', (m) => m + "  if (/au volant|je conduis/.test(texte(p))) return { armL: -28, armR: 28 }\n")
changer(A, /^  if \(enVoiture\(texte\(p\)\)\) return (.*)$/m, (m, avant) => '  if (enVoiture(texte(p))) return ' + avant + ' + paysage(w, h, c)')
changer(A, '  if (enVoiture(t)) {\n', (m) => m + "    out += '<path d=\"M' + (x - h * 0.13) + ' ' + h * 0.74 + ' L' + (x + h * 0.12) + ' ' + h + '\" stroke=\"' + c('#22222A') + '\" stroke-width=\"' + h * 0.035 + '\"/>'\n")
changer(A, 'const k = w * 0.14\n', (m) => m + "      out += '<g transform=\"translate(' + k + ' ' + h + ') scale(1.3) translate(' + -k + ' ' + -h + ')\">'\n")
changer(A, "box(k - h * 0.1, h * 0.73, h * 0.2, h * 0.06, '#22335A')", (m) => m + " + '</g>'")
changer(A, 'h * 0.22, w * 0.27, h * 0.19', () => 'h * 0.33, w * 0.27, h * 0.19')
changer(A, 'h * 0.23 + ', () => 'h * 0.34 + ')
changer(A, 'const cy = h * 0.5\n', () => 'const cy = h * 0.44\n')
if (ok) {
  src[A] += `
function paysage(w: number, h: number, c: (col: string) => string) {
  const r = (x: number, y: number, ww: number, hh: number, col: string, rx = 0) =>
    '<rect x="' + w * x + '" y="' + h * y + '" width="' + w * ww + '" height="' + h * hh + '" rx="' + rx + '" fill="' + c(col) + '"/>'
  let s = r(0.035, 0.48, 0.93, 0.19, '#8FBF6B') + r(0.035, 0.59, 0.93, 0.08, '#8C8C94')
  for (let i = 0; i < 6; i++) s += r(0.07 + i * 0.16, 0.625, 0.07, 0.012, '#FFFFFF')
  for (const x of [0.09, 0.29, 0.73, 0.9]) s += r(x - 0.008, 0.45, 0.016, 0.11, '#8A5A3B') + '<circle cx="' + w * x + '" cy="' + h * 0.43 + '" r="' + h * 0.065 + '" fill="' + c('#4F8A4B') + '"/>'
  return s + r(0.36, 0.56, 0.28, 0.44, '#3A4157', 30)
}
`
  for (const f in src) fs.writeFileSync(f, src[f])
  console.log('OK : voiture plus realiste')
} else console.log('Rien n a ete modifie')
