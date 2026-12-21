import { mkdir, readdir, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { Resvg } from '@resvg/resvg-js'
import sharp from 'sharp'
import { SAMPLE_PROJECT, renderCharacterSheet, renderPage } from '@comicstudio/engine'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')
const fontsDir = join(root, 'assets', 'fonts')
const outDir = join(root, 'projects', 'exemple', 'exports')

async function main() {
  const fontFiles = (await readdir(fontsDir)).filter((f) => f.toLowerCase().endsWith('.ttf')).map((f) => join(fontsDir, f))
  console.log('polices chargees : ' + fontFiles.length)
  await mkdir(outDir, { recursive: true })
  const page = SAMPLE_PROJECT.pages[0]
  const jobs = [
    { name: 'page-1-couleur', svg: renderPage(page, SAMPLE_PROJECT.characters, { mode: 'color', id: 'p1' }) },
    { name: 'page-1-nb', svg: renderPage(page, SAMPLE_PROJECT.characters, { mode: 'bw', id: 'p1' }) },
    ...SAMPLE_PROJECT.characters.map((c) => ({ name: 'fiche-' + c.id, svg: renderCharacterSheet(c, 'color') })),
  ]
  for (const j of jobs) {
    const resvg = new Resvg(j.svg, {
      font: { fontFiles, loadSystemFonts: false, defaultFontFamily: 'Comic Neue' },
      fitTo: { mode: 'width', value: 1200 },
    })
    const png = resvg.render().asPng()
    await writeFile(join(outDir, j.name + '.svg'), j.svg, 'utf8')
    await writeFile(join(outDir, j.name + '.png'), png)
    await sharp(png).webp({ quality: 85 }).toFile(join(outDir, j.name + '.webp'))
    console.log('ecrit : ' + j.name + ' (.svg .png .webp)')
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})