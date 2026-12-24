const fs = require('fs')
const f = 'packages/engine/src/character.ts'
const brut = fs.readFileSync(f, 'utf8')
let t = brut.replace(/\r\n/g, '\n')
if (t.includes('const penche')) { console.log('Deja fait'); process.exit() }
const G = 'out.push(`<g transform="translate(0 ${dy})">`)'
const P = 'out.push(`<g transform="translate(0 ${dy}) ${penche}">`)'
for (const suite of ['\n  if (ch.hair.style', '\n  // Head', "\n  if (has('glasses')"]) {
  if (!t.includes(G + suite)) { console.log('NON APPLIQUE, repere introuvable :', suite); process.exit() }
  t = t.replace(G + suite, () => P + suite)
}
t = t.replace('const out: string[] = []', () => `const out: string[] = []
  const [bas, angle] = ({ sad: [9, 9], disappointed: [7, -8], fear: [6, 0], joy: [0, 5], in_love: [2, 11] } as Partial<Record<Expression, number[]>>)[st.expression] ?? [0, 0]
  const penche = 'translate(0 ' + bas + ') rotate(' + angle + ' 0 -125)'`)
t = t.replace(/(if \(has\('(?:earrings|crown|beanie|hairclip|mask)'\)\) out\.push\()(.*)\)$/gm, (m, debut, contenu) => debut + "'<g transform=\"' + penche + '\">', " + contenu + ", '</g>')")
fs.writeFileSync(f, brut.includes('\r\n') ? t.replace(/\n/g, '\r\n') : t)
console.log('OK : posture ajoutee')
