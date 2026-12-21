import type { Character, Layout, Page, RenderMode } from './schema'
import { INK, n, tone } from './color'
import { renderPanel } from './panel'

export const PAGE_W = 800
export const PAGE_H = 1200
const MARGIN = 24
const GUTTER = 16

export interface Rect {
  x: number
  y: number
  w: number
  h: number
}

function rows(fracs: number[]): { y: number; h: number }[] {
  const total = PAGE_H - 2 * MARGIN - GUTTER * (fracs.length - 1)
  let y = MARGIN
  return fracs.map((f) => {
    const r = { y, h: total * f }
    y += total * f + GUTTER
    return r
  })
}

function cols(count: number): { x: number; w: number }[] {
  const w = (PAGE_W - 2 * MARGIN - GUTTER * (count - 1)) / count
  return Array.from({ length: count }, (_, i) => ({ x: MARGIN + i * (w + GUTTER), w }))
}

export function layoutRects(layout: Layout): Rect[] {
  const full = (r: { y: number; h: number }): Rect => ({ x: MARGIN, y: r.y, w: PAGE_W - 2 * MARGIN, h: r.h })
  switch (layout) {
    case 'single':
      return rows([1]).map(full)
    case 'strips2':
      return rows([0.5, 0.5]).map(full)
    case 'strips3':
      return rows([1 / 3, 1 / 3, 1 / 3]).map(full)
    case 'grid2x2': {
      const c = cols(2)
      return rows([0.5, 0.5]).flatMap((r) => c.map((k) => ({ x: k.x, y: r.y, w: k.w, h: r.h })))
    }
    default: {
      const r = rows([0.3, 0.3, 0.4])
      const c = cols(2)
      return [full(r[0]), { x: c[0].x, y: r[1].y, w: c[0].w, h: r[1].h }, { x: c[1].x, y: r[1].y, w: c[1].w, h: r[1].h }, full(r[2])]
    }
  }
}

export function renderPage(page: Page, characters: Character[], opts: { mode?: RenderMode; id?: string } = {}): string {
  const mode = opts.mode ?? 'color'
  const id = opts.id ?? 'p'
  const ink = tone(INK, mode)
  const rects = layoutRects(page.layout)
  const parts = page.panels.slice(0, rects.length).map((panel, i) => {
    const r = rects[i]
    return (
      `<g transform="translate(${n(r.x)} ${n(r.y)})">` +
      renderPanel(panel, characters, r.w, r.h, mode, id + '-' + i) +
      `<rect width="${n(r.w)}" height="${n(r.h)}" fill="none" stroke="${ink}" stroke-width="3"/></g>`
    )
  })
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${PAGE_W} ${PAGE_H}" width="${PAGE_W}" height="${PAGE_H}">` +
    `<rect width="${PAGE_W}" height="${PAGE_H}" fill="${tone('#FFFFFF', mode)}"/>` +
    parts.join('') +
    '</svg>'
  )
}