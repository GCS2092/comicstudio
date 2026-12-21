import { mkdir, readdir, rm, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Resvg } from '@resvg/resvg-js'
import sharp from 'sharp'
import { PDFDocument } from 'pdf-lib'
import { renderPage } from '@comicstudio/engine'
import type { Project, RenderMode } from '@comicstudio/engine'
import { projectsDir } from './storage'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')
const fontsDir = join(root, 'assets', 'fonts')

export interface ExportResult {
  dir: string
  files: string[]
}

export async function exportProject(slug: string, project: Project, mode: RenderMode): Promise<ExportResult> {
  const fontFiles = (await readdir(fontsDir)).filter((f) => f.toLowerCase().endsWith('.ttf')).map((f) => join(fontsDir, f))
  const dir = join(projectsDir, slug, 'exports')
  await mkdir(dir, { recursive: true })
  for (const f of await readdir(dir)) {
    if (/^page-\d+\.(png|webp)$/.test(f) || f.endsWith('.pdf')) await rm(join(dir, f))
  }

  const files: string[] = []
  const pdf = await PDFDocument.create()
  pdf.setTitle(project.title || slug)

  for (let i = 0; i < project.pages.length; i++) {
    const svg = renderPage(project.pages[i], project.characters, { mode, id: 'e' + i })
    const resvg = new Resvg(svg, {
      font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'Comic Neue' },
      fitTo: { mode: 'width', value: 1600 },
    })
    const png = resvg.render().asPng()
    const name = 'page-' + String(i + 1).padStart(2, '0')
    await writeFile(join(dir, name + '.png'), png)
    await sharp(png).webp({ quality: 85 }).toFile(join(dir, name + '.webp'))
    files.push(name + '.png', name + '.webp')
    const img = await pdf.embedPng(png)
    const page = pdf.addPage([600, 900])
    page.drawImage(img, { x: 0, y: 0, width: 600, height: 900 })
  }

  const pdfName = slug + (mode === 'bw' ? '-nb' : '') + '.pdf'
  await writeFile(join(dir, pdfName), await pdf.save())
  files.push(pdfName)
  return { dir, files }
}