import type { Expression, Panel, RenderMode } from './schema'
import { INK, tone } from './color'

export function liens(panel: Panel, id: string, w: number, s: number) {
  if (!panel.interaction || panel.characters.length < 2) return undefined
  const i = panel.characters.slice(0, 2).sort((a, b) => a.x - b.x).findIndex((c) => c.id === id)
  if (i < 0) return undefined
  const cote = i === 0 ? -1 : 1
  const ecart = { hands: 120, hug: 80, kiss: 120 }[panel.interaction]
  const angle = { hands: 30, hug: 90, kiss: 30 }[panel.interaction]
  const expression: Expression | undefined = panel.interaction === 'kiss' || panel.interaction === 'hands' ? 'relieved' : undefined
  return {
    cx: w / 2 + (cote * ecart * s) / 2,
    rotation: panel.interaction === 'kiss' ? -cote * 7 : 0,
    bras: i === 0 ? { armR: -angle } : { armL: angle },
    expression,
  }
}

export function coeurBaiser(panel: Panel, w: number, feetY: number, s: number, mode: RenderMode): string {
  if (panel.interaction !== 'kiss' || panel.characters.length < 2) return ''
  return `<g transform="translate(${w / 2} ${feetY - 245 * s}) scale(${s * 2})"><path d="M0 7 C-14 -3 -6 -12 0 -4 C6 -12 14 -3 0 7 Z" fill="${tone('#E5484D', mode)}" stroke="${tone(INK, mode)}" stroke-width="2"/></g>`
}