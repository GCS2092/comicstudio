import type { Background, RenderMode } from './schema'
import { INK, n, tone } from './color'

export function renderBackground(id: Background, w: number, h: number, mode: RenderMode): string {
  const t = (c: string) => tone(c, mode)
  const ink = t(INK)
  const rect = (x: number, y: number, ww: number, hh: number, fill: string, extra = '') =>
    `<rect x="${n(x)}" y="${n(y)}" width="${n(ww)}" height="${n(hh)}" fill="${t(fill)}" ${extra}/>`
  switch (id) {
    case 'hallway': {
      let s = rect(0, 0, w, h, '#CFE8E4') + rect(0, h * 0.3, w, h * 0.45, '#5FA8C8') + rect(0, h * 0.75, w, h * 0.25, '#E9D9B8')
      for (let i = 1; i < 8; i++) {
        const x = n((w / 8) * i)
        s += `<line x1="${x}" y1="${n(h * 0.3)}" x2="${x}" y2="${n(h * 0.75)}" stroke="${t('#3C86A6')}" stroke-width="2"/>`
      }
      return s
    }
    case 'bedroom':
      return (
        rect(0, 0, w, h, '#F2E3D3') +
        rect(0, h * 0.8, w, h * 0.2, '#C9A77C') +
        rect(w * 0.62, h * 0.12, w * 0.26, h * 0.34, '#BFD8F0', `stroke="${ink}" stroke-width="3"`) +
        `<line x1="${n(w * 0.75)}" y1="${n(h * 0.12)}" x2="${n(w * 0.75)}" y2="${n(h * 0.46)}" stroke="${ink}" stroke-width="3"/>` +
        `<line x1="${n(w * 0.62)}" y1="${n(h * 0.29)}" x2="${n(w * 0.88)}" y2="${n(h * 0.29)}" stroke="${ink}" stroke-width="3"/>` +
        rect(w * 0.04, h * 0.52, w * 0.46, h * 0.3, '#8FB3D9', `rx="8" stroke="${ink}" stroke-width="3"`) +
        rect(w * 0.06, h * 0.45, w * 0.14, h * 0.1, '#FFFFFF', `rx="6" stroke="${ink}" stroke-width="3"`)
      )
    case 'street': {
      const hs = [0.55, 0.7, 0.45, 0.62, 0.5]
      const cols = ['#B8A9C9', '#E3B7A0', '#A9C6B0', '#C9B8DA', '#E8CFA0']
      let s = rect(0, 0, w, h, '#CFE6F5')
      hs.forEach((k, i) => {
        s += rect((w / 5) * i, h * 0.8 - h * k, w / 5, h * k, cols[i], `stroke="${ink}" stroke-width="2"`)
      })
      s += rect(0, h * 0.8, w, h * 0.2, '#8C8C94')
      for (let i = 0; i < 4; i++) s += rect(w * (0.08 + i * 0.24), h * 0.9, w * 0.12, h * 0.02, '#FFFFFF')
      return s
    }
    default:
      return rect(0, 0, w, h, '#F4EDE0')
  }
}