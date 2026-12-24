const fs = require('fs')
const f = 'apps/server/src/analyze.ts'
let t = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n')
const repere = 'for (const p of raw.panels) {\n      panels.push(p)'
if (t.includes('const lieu =')) console.log('Deja fait')
else if (!t.includes(repere)) console.log('Repere introuvable')
else {
  t = t.replace(repere, () => `for (const p of raw.panels) {
      const recit = (p.dialogues ?? []).filter((d) => d.kind === 'caption').map((d) => d.text ?? '').join(' ')
      const lieu = recit ? quickAnalyze(recit, []).panels[0]?.background : undefined
      if (!p.background || p.background === 'plain') p.background = lieu && lieu !== 'plain' ? lieu : lastBg
      panels.push(p)`)
  fs.writeFileSync(f, t)
  console.log('OK : decor deduit du recit')
}
