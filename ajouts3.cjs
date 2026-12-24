const fs = require('fs')
const src = {}
let ok = true
function changer(f, repere, nouveau) {
  src[f] ??= fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n')
  if (!src[f].includes(repere)) { ok = false; console.log('Repere introuvable :', f, repere); return }
  src[f] = src[f].replace(repere, () => nouveau)
}
const A = 'packages/engine/src/actions.ts'
const N = 'packages/engine/src/analysis.ts'
const regles = 'const BG_RULES: { bg: Background; re: RegExp }[] = ['
changer(N, regles, regles + "\n  { bg: 'taxi', re: /retroviseur|au volant/ },")
changer(N, 'const here = mentioned(pf)\n      const chars = here.length > 0 ? here : lastChars', String.raw`const pense = /(?:pens|revoi|rev)\w* (?:a |de )?(\p{L}+)/u.exec(pf)?.[1] ?? ''
      const here = mentioned(pf).filter((n) => fold(n) !== pense)
      const moi = /(^|\W)(je |j['\u2019])/.test(pf) ? lastChars.filter((n) => fold(n) !== pense).slice(0, 1) : lastChars
      const chars = here.length > 0 ? here : moi`)
changer(A, "  if (reveil(p)) return '<circle", String.raw`  if (enVoiture(texte(p))) return '<rect width="' + w + '" height="' + h + '" fill="' + c('#55607A') + '"/><rect x="' + w * 0.03 + '" y="' + h * 0.06 + '" width="' + w * 0.94 + '" height="' + h * 0.62 + '" rx="30" fill="' + c('#BFD8F0') + '" stroke="' + c(INK) + '" stroke-width="4"/>'
  if (reveil(p)) return '<circle`)
changer(A, '  return out\n}', String.raw`  if (enVoiture(t)) {
    out += '<ellipse cx="' + x + '" cy="' + h * 1.02 + '" rx="' + h * 0.42 + '" ry="' + h * 0.16 + '" fill="none" stroke="' + c('#22222A') + '" stroke-width="14"/>'
    if (/retroviseur/.test(t)) {
      out += box(w * 0.68, h * 0.22, w * 0.27, h * 0.19, '#22222A')
      out += '<svg x="' + w * 0.69 + '" y="' + h * 0.23 + '" width="' + w * 0.25 + '" height="' + h * 0.17 + '" viewBox="-40 -192 80 46" preserveAspectRatio="xMidYMid slice">' + renderCharacter(ch, { pose: 'stand', expression: premier.expression, outfit: premier.outfit }, mode) + '</svg>'
    }
  }
  if (/musique|radio|chanson/.test(t)) {
    out += box(w * 0.74, h * 0.76, w * 0.2, h * 0.14, '#33333B') + rond(w * 0.78, h * 0.83, h * 0.035, '#8C8C94')
    out += [[0.66, 0.66], [0.8, 0.62], [0.9, 0.7]].map(([a, b]) => '<text x="' + w * a + '" y="' + h * b + '" font-size="' + h * 0.13 + '" fill="' + c('#7B61C9') + '">&#9835;</text>').join('')
  }
  const nu = (v: string) => v.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  const absent = characters.find((p) => p.id !== ch.id && new RegExp('(pens|revoi|rev)\\w* (a |de )?' + nu(p.name) + '\\b').test(t))
  if (absent && !auLit(panel)) {
    const r = h * 0.2
    const cx = w * 0.17
    const cy = h * 0.5
    out += rond(cx + r * 1.45, cy - r * 0.1, r * 0.1, '#FFFFFF') + rond(cx + r * 1.15, cy, r * 0.15, '#FFFFFF') + rond(cx, cy, r, '#FFFFFF')
    out += '<svg x="' + (cx - r * 0.75) + '" y="' + (cy - r * 0.75) + '" width="' + r * 1.5 + '" height="' + r * 1.5 + '" viewBox="-60 -230 120 120">' + renderCharacter(absent, { pose: 'stand', expression: 'joy', outfit: Object.keys(absent.outfits)[0]! }, mode) + '</svg>'
  }
  return out
}`)
changer(A, "return brosse(texte(p)) ? ('medium' as const) : undefined", "return brosse(texte(p)) || enVoiture(texte(p)) ? ('medium' as const) : undefined")
if (ok) {
  src[A] += "\nconst enVoiture = (t: string) => /retroviseur|au volant|dans (la|ma|sa) voiture/.test(t)\n"
  for (const f in src) fs.writeFileSync(f, src[f])
  console.log('OK : scenes en voiture ajoutees')
} else console.log('Rien n a ete modifie')
