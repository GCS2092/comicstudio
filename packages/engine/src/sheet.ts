import type { Character, RenderMode } from './schema'
import { EXPRESSIONS, POSES } from './schema'
import { FONT, esc, tone } from './color'
import { renderCharacter } from './character'

export function renderCharacterSheet(ch: Character, mode: RenderMode = 'color', outfit = 'default'): string {
  const label = (x: number, y: number, t: string) =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-family="${FONT}" font-size="14" fill="${tone('#444444', mode)}">${esc(t)}</text>`
  const cells: string[] = []
  EXPRESSIONS.forEach((e, i) => {
    const x = 50 + i * 100
    cells.push(
      `<g transform="translate(${x} 240)">${renderCharacter(ch, { pose: 'stand', expression: e, outfit }, mode)}</g>`,
      label(x, 266, e),
    )
  })
  POSES.forEach((p, i) => {
    const x = 100 + i * 200
    cells.push(
      `<g transform="translate(${x} 520)">${renderCharacter(ch, { pose: p, expression: 'neutral', outfit }, mode)}</g>`,
      label(x, 546, p),
    )
  })
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 560" width="800" height="560">` +
    `<rect width="800" height="560" fill="${tone('#FFFFFF', mode)}"/>` +
    cells.join('') +
    '</svg>'
  )
}