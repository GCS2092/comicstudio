import { renderPage } from '@comicstudio/engine'
import type { Project } from '@comicstudio/engine'

export function telecharger(titre: string, projet: Project, mode: 'color' | 'bw') {
  const nom = titre.replace(/[&<>"]/g, '')
  const pages = projet.pages.map((p, i) => renderPage(p, projet.characters, { mode, id: 'p' + i })).join('')
  const html = `<!doctype html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${nom}</title>
<style>body{margin:0;padding:16px;background:#24325c;color:#fff;font-family:sans-serif;text-align:center}svg{display:block;width:100%;max-width:700px;height:auto;margin:0 auto 24px;background:#fff}</style></head>
<body><h1>${nom}</h1>${pages}</body></html>`
  const lien = document.createElement('a')
  lien.href = URL.createObjectURL(new Blob([html], { type: 'text/html' }))
  lien.download = (nom.replace(/[\\/:*?|]/g, '') || 'ma-bd') + '.html'
  lien.click()
  setTimeout(() => URL.revokeObjectURL(lien.href), 1000)
}
