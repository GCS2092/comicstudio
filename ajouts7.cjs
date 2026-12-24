const fs = require('fs')
const f = 'apps/server/src/analyze.ts'
let t = fs.readFileSync(f, 'utf8').replace(/\r\n/g, '\n')
let ok = !t.includes('completerRepliques')
function changer(repere, nouveau) {
  const avant = t
  t = t.replace(repere, () => nouveau)
  if (t === avant) { ok = false; console.log('Repere introuvable :', String(repere)) }
}
changer('reformule si besoin.', 'garde les mots importants du texte (lieux, objets, actions, prenoms).')
changer(/    const oubliees = raw \? [\s\S]*?raw = null\n    \}\n/, `    const oubliees = raw ? repliquesManquantes(chunks[i] ?? '', raw) : []
    if (raw && oubliees.length > 0) {
      try {
        const content = await chatJson(opts.model, system, user + '\\n\\nN oublie pas ces repliques : ' + oubliees.join(' | '), opts.signal, 0, () => {})
        const essai = parseRaw(content)
        if (essai && repliquesManquantes(chunks[i] ?? '', essai).length < oubliees.length) raw = essai
      } catch (e) {
        if (opts.signal.aborted) throw e
      }
      const ajoutees = completerRepliques(chunks[i] ?? '', raw)
      if (ajoutees > 0) opts.emit({ type: 'warning', message: 'Extrait ' + (i + 1) + ' : ' + ajoutees + ' replique(s) oubliee(s) par l IA, ajoutee(s) automatiquement.' })
    }
`)
changer('export async function analyzeStory', `export function completerRepliques(extrait: string, raw: RawAnalysis): number {
  const nu = (s: string) => fold(s).replace(/[^\\p{L}\\p{N}]/gu, '')
  const manquantes = new Set(repliquesManquantes(extrait, raw))
  let dernier = 0
  let ajoutees = 0
  for (const ligne of extrait.split(/\\r?\\n/)) {
    const m = /^(\\p{Lu}[\\p{L}'-]*)( pense)?\\s*:\\s*(.+)$/u.exec(ligne.trim())
    if (!m) continue
    const texte = m[3] ?? ''
    if (manquantes.has(texte)) {
      const panel = raw.panels[dernier]
      if (!panel) continue
      panel.dialogues = [...(panel.dialogues ?? []), { who: m[1], text: texte, kind: m[2] ? 'thought' : 'speech' }]
      ajoutees++
    } else {
      const k = raw.panels.findIndex((p) => (p.dialogues ?? []).some((d) => nu(d.text ?? '').includes(nu(texte))))
      if (k >= 0) dernier = k
    }
  }
  return ajoutees
}

export async function analyzeStory`)
if (ok) { fs.writeFileSync(f, t); console.log('OK : mode IA corrige') }
else console.log('Rien n a ete modifie')
