import { renderExtra } from './background-extra'
import type { Background, RenderMode } from './schema'
import { INK, n, tone } from './color'

export function renderBackground(id: Background, w: number, h: number, mode: RenderMode): string {
  const extra = renderExtra(id, w, h, mode)
  if (extra) return extra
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
      s += rect(w * 0.05, h * 0.4, w * 0.18, h * 0.3, '#D9C9B0', `stroke="${ink}" stroke-width="2"`)
      s += rect(w * 0.77, h * 0.4, w * 0.18, h * 0.3, '#D9C9B0', `stroke="${ink}" stroke-width="2"`)
      return s
    }

    case 'street': {
      const hs = [0.55, 0.7, 0.45, 0.62, 0.5]
      const cols = ['#B8A9C9', '#E3B7A0', '#A9C6B0', '#C9B8DA', '#E8CFA0']
      let s = rect(0, 0, w, h, '#CFE6F5')
      hs.forEach((k, i) => {
        s += rect((w / 5) * i, h * 0.8 - h * k, w / 5, h * k, cols[i], `stroke="${ink}" stroke-width="2"`)
      })
      s += rect(0, h * 0.8, w, h * 0.2, '#8C8C94')
      for (let i = 0; i < 4; i++) s += rect(w * (0.08 + i * 0.24), h * 0.9, w * 0.12, h * 0.02, '#FFFFFF')
      s += rect(w * 0.12, h * 0.5, w * 0.08, h * 0.28, '#4A4A55', `stroke="${ink}" stroke-width="2"`)
      s += rect(w * 0.78, h * 0.55, w * 0.08, h * 0.23, '#4A4A55', `stroke="${ink}" stroke-width="2"`)
      return s
    }
    case 'forest': {
      let s = rect(0, 0, w, h, '#CFE6F5') + rect(0, h * 0.75, w, h * 0.25, '#7FA65A')
      for (let i = 0; i < 5; i++) {
        const x = w * (0.1 + i * 0.2)
        s += rect(x - w * 0.02, h * 0.5, w * 0.04, h * 0.3, '#8A5A3B', `stroke="${ink}" stroke-width="2"`)
        s += `<circle cx="${n(x)}" cy="${n(h * 0.4)}" r="${n(w * 0.11)}" fill="${t('#4F8A4B')}" stroke="${ink}" stroke-width="2"/>`
      }
      return s
    }
    case 'attic': {
      let s = rect(0, 0, w, h, '#C9A77C') + rect(0, h * 0.78, w, h * 0.22, '#8A6A48')
      s += `<polyline points="0,${n(h * 0.35)} ${n(w / 2)},0 ${n(w)},${n(h * 0.35)}" fill="none" stroke="${t('#6B4A2F')}" stroke-width="14"/>`
      s += rect(w * 0.05, h * 0.58, w * 0.2, h * 0.22, '#B5824F', `stroke="${ink}" stroke-width="3"`)
      s += rect(w * 0.76, h * 0.64, w * 0.18, h * 0.16, '#A8743F', `stroke="${ink}" stroke-width="3"`)
      return s
    }
    case 'taxi': {
      let s = rect(0, 0, w, h, '#E8B923')
      s += rect(w * 0.05, h * 0.08, w * 0.9, h * 0.52, '#CFE6F5', `rx="18" stroke="${ink}" stroke-width="4"`)
      for (let i = 0; i < 4; i++) s += rect(w * (0.1 + i * 0.22), h * (i % 2 ? 0.2 : 0.26), w * 0.13, h * (i % 2 ? 0.24 : 0.18), '#B8A9C9', `stroke="${ink}" stroke-width="2"`)
      s += rect(w * 0.05, h * 0.44, w * 0.9, h * 0.16, '#77777F')
      for (let i = 0; i < 4; i++) s += rect(w * (0.1 + i * 0.22), h * 0.51, w * 0.11, h * 0.02, '#FFFFFF')
      s += rect(0, h * 0.66, w, h * 0.34, '#4A4A55', `rx="14" stroke="${ink}" stroke-width="3"`)
      return s
    }
    default:
      return rect(0, 0, w, h, '#F4EDE0')
  }
}