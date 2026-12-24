import type { RenderMode } from './schema'
import { INK, n, tone } from './color'

export function renderExtra(id: string, w: number, h: number, mode: RenderMode): string | null {
  const t = (col: string) => tone(col, mode)
  const line = `stroke="${t(INK)}" stroke-width="2"`
  const r = (x: number, y: number, ww: number, hh: number, col: string) =>
    `<rect x="${n(x * w)}" y="${n(y * h)}" width="${n(ww * w)}" height="${n(hh * h)}" fill="${t(col)}" ${line}/>`
  const o = (x: number, y: number, rad: number, col: string) =>
    `<circle cx="${n(x * w)}" cy="${n(y * h)}" r="${n(rad * Math.min(w, h))}" fill="${t(col)}" ${line}/>`
  const room = (wall: string, floor: string) => r(0, 0, 1, 1, wall) + r(0, 0.78, 1, 0.22, floor)
  const many = (count: number, draw: (i: number) => string) => Array.from({ length: count }, (_, i) => draw(i)).join('')
  const windows = (sky: string) => many(4, (i) => r(0.06 + i * 0.235, 0.1, 0.18, 0.35, sky))
  const chair = (x: number) =>
    r(x, 0.48, 0.03, 0.4, '#8A5A3B') + r(x, 0.68, 0.14, 0.05, '#A8743F') + r(x + 0.11, 0.73, 0.03, 0.15, '#8A5A3B')
  const tv = (x: number) =>
    r(x, 0.3, 0.26, 0.24, '#22222A') + r(x + 0.02, 0.33, 0.22, 0.18, '#6FB7D6') + r(x + 0.11, 0.54, 0.04, 0.05, '#22222A') +
    r(x - 0.01, 0.59, 0.28, 0.2, '#8A6A48')
  const stars = () => many(14, (i) => o(((i * 37) % 97) / 100, ((i * 23) % 35) / 100, 0.008, '#FFFFFF')) + o(0.85, 0.14, 0.08, '#F5EFC0')
  const nightstand = (x: number) =>
    r(x, 0.55, 0.12, 0.08, '#8A5A3B') + r(x + 0.01, 0.52, 0.04, 0.05, '#7A4A2B') + r(x + 0.02, 0.45, 0.06, 0.04, '#F5D97A')
  const bed = (x: number, flipped: boolean) => {
    const bx = flipped ? 1 - x - 0.4 : x
    return (
      r(bx, 0.5, 0.4, 0.15, '#C9A77C') +
      r(bx + 0.02, 0.52, 0.36, 0.11, '#FFFFFF') +
      r(bx + 0.05, 0.54, 0.08, 0.07, '#8FB3D9') +
      r(bx + 0.28, 0.54, 0.08, 0.07, '#8FB3D9') +
      r(bx, 0.65, 0.4, 0.02, '#A67C52') +
      r(bx + 0.02, 0.67, 0.36, 0.08, '#A67C52')
    )
  }
  const sofa = (x: number) =>
    r(x, 0.45, 0.5, 0.25, '#C9635B') +
    r(x, 0.35, 0.5, 0.12, '#B4524C') +
    r(x + 0.05, 0.47, 0.4, 0.03, '#D97A6E') +
    r(x + 0.42, 0.35, 0.08, 0.35, '#C9635B')
  const coffeetable = (x: number) =>
    r(x, 0.62, 0.25, 0.06, '#8A5A3B') + r(x + 0.02, 0.58, 0.04, 0.08, '#7A4A2B')
  const carpet = (x: number, y: number, w: number, h: number) =>
    r(x, y, w, h, '#A67C52')

  switch (id) {
    case 'bathroom':
      return room('#D6ECF0', '#B9C9CE') + many(9, (i) => r(i / 9, 0.5, 1 / 9, 0.14, i % 2 ? '#A9D3DC' : '#C4E3E9')) + r(0.06, 0.12, 0.2, 0.34, '#E8F6FF') + r(0.07, 0.64, 0.18, 0.06, '#FFFFFF') + r(0.14, 0.7, 0.04, 0.14, '#FFFFFF') + r(0.8, 0.3, 0.12, 0.26, '#E86A4A')
    case 'taxi':
      return r(0, 0, 1, 1, '#E8B923') + r(0.05, 0.08, 0.9, 0.52, '#CFE6F5') + r(0.05, 0.44, 0.9, 0.16, '#77777F') +
        many(4, (i) => r(0.1 + i * 0.22, 0.51, 0.11, 0.02, '#FFFFFF')) + r(0, 0.66, 1, 0.34, '#4A4A55')
    case 'kitchen':
      return (
        room('#F6E7C8', '#B98D62') +
        chair(0.85) +
        r(0, 0.45, 0.7, 0.08, '#D9D3C7') +
        r(0.72, 0.35, 0.08, 0.18, '#E8EEF2') +
        many(3, (i) => r(0.06 + i * 0.22, 0.1, 0.2, 0.2, '#C98B5B')) +
        r(0.06, 0.58, 0.22, 0.15, '#8A5A3B') +
        o(0.18, 0.53, 0.04, '#3FA796') +
        r(0.35, 0.58, 0.22, 0.15, '#8A5A3B') +
        o(0.47, 0.53, 0.04, '#E86A4A')
      )
    case 'bedroom':
      return (
        room('#F2E3D3', '#C9A77C') +
        r(0.35, 0.1, 0.22, 0.3, '#BFD8F0') +
        r(0.5, 0.1, 0.02, 0.25, '#A8743F') +
        r(0.6, 0.12, 0.2, 0.25, '#8FB3D9') +
        bed(0.15, false) +
        nightstand(0.65) +
        r(0.67, 0.48, 0.06, 0.06, '#F5D97A') +
        r(0.82, 0.48, 0.06, 0.06, '#F5D97A')
      )
    case 'living':
      return (
        room('#E9DCCB', '#A67C52') +
        carpet(0.1, 0.5, 0.8, 0.25) +
        r(0.4, 0.1, 0.24, 0.2, '#9CC7E0') +
        tv(0.03) +
        sofa(0.1) +
        coffeetable(0.2) +
        r(0.28, 0.61, 0.1, 0.05, '#6FB7D6')
      )
    case 'classroom':
      return (
        room('#EFE6D2', '#B98D62') +
        chair(0.85) +
        r(0.18, 0.1, 0.64, 0.34, '#2F6B4F') +
        r(0.5, 0.45, 0.25, 0.12, '#3A7A5F') +
        many(3, (i) => r(0.08 + i * 0.31, 0.66, 0.22, 0.06, '#C9965F') + r(0.17 + i * 0.31, 0.72, 0.04, 0.14, '#7A5A3B'))
      )
    case 'office':
      return (
        room('#DDE5EA', '#8C8C94') +
        chair(0.85) +
        windows('#BFD8F0') +
        r(0.05, 0.62, 0.4, 0.06, '#8A6A48') +
        r(0.15, 0.48, 0.16, 0.13, '#33333B') +
        r(0.78, 0.45, 0.16, 0.35, '#A8B0B8') +
        r(0.82, 0.48, 0.1, 0.06, '#8C8C94')
      )
    case 'mall':
      return room('#F4F0EA', '#D5CFC4') + r(0, 0.14, 1, 0.08, '#7B61C9') +
        many(4, (i) => r(0.04 + i * 0.245, 0.28, 0.2, 0.5, '#BFD8F0') + r(0.04 + i * 0.245, 0.28, 0.2, 0.09, ['#E86A4A', '#3FA796', '#E0B22E', '#D9577A'][i]))
    case 'restaurant':
      return room('#8E4B45', '#5B3A2E') + chair(0.85) + many(3, (i) => o(0.2 + i * 0.3, 0.2, 0.06, '#F5D97A')) +
        many(2, (i) => r(0.08 + i * 0.54, 0.62, 0.3, 0.07, '#FFFFFF') + r(0.21 + i * 0.54, 0.69, 0.04, 0.2, '#7A5A3B'))
    case 'market':
      return room('#CFE6F5', '#C9A77C') +
        many(3, (i) => r(0.04 + i * 0.33, 0.22, 0.28, 0.12, ['#E86A4A', '#3FA796', '#E0B22E'][i]) +
          r(0.06 + i * 0.33, 0.6, 0.24, 0.2, '#A8743F') + many(4, (k) => o(0.1 + i * 0.33 + k * 0.055, 0.58, 0.03, k % 2 ? '#E0772E' : '#7FA65A')))
    case 'hospital':
      return (
        room('#E6F2F0', '#B9C9CE') +
        chair(0.85) +
        r(0.78, 0.14, 0.12, 0.05, '#D64545') +
        r(0.815, 0.09, 0.05, 0.15, '#D64545') +
        r(0.15, 0.5, 0.35, 0.15, '#FFFFFF') +
        r(0.16, 0.47, 0.33, 0.05, '#BFD8F0') +
        r(0.55, 0.55, 0.12, 0.06, '#8C8C94') +
        r(0.6, 0.58, 0.2, 0.12, '#E6F2F0')
      )
    case 'park':
      return room('#CFE6F5', '#7FA65A') + many(2, (i) => r(0.1 + i * 0.75, 0.45, 0.05, 0.35, '#8A5A3B') + o(0.125 + i * 0.75, 0.38, 0.16, '#4F8A4B')) +
        r(0.34, 0.66, 0.32, 0.05, '#A8743F') + r(0.36, 0.71, 0.03, 0.12, '#5B4A3F') + r(0.61, 0.71, 0.03, 0.12, '#5B4A3F') + o(0.6, 0.14, 0.08, '#F5D34A')
    case 'beach':
      return r(0, 0, 1, 1, '#BFE3F5') + r(0, 0.45, 1, 0.3, '#3C9CC9') + r(0, 0.72, 1, 0.28, '#EBD29A') + o(0.82, 0.17, 0.1, '#F5D34A')
    case 'bus':
      return r(0, 0, 1, 1, '#3B7DD8') + windows('#CFE6F5') + many(3, (i) => r(0.06 + i * 0.32, 0.56, 0.22, 0.44, '#35455E'))
    case 'plane':
      return r(0, 0, 1, 1, '#E4E7EC') + many(4, (i) => o(0.14 + i * 0.24, 0.28, 0.1, '#9CC7E0')) +
        many(3, (i) => r(0.06 + i * 0.32, 0.55, 0.24, 0.45, '#5B6FA8'))
    case 'forest_night':
      return r(0, 0, 1, 1, '#1F2A4A') + stars() + r(0, 0.76, 1, 0.24, '#2E4A36') +
        many(5, (i) => r(0.08 + i * 0.2, 0.52, 0.04, 0.28, '#4A3328') + o(0.1 + i * 0.2, 0.46, 0.13, '#24452F'))
    case 'street_night':
      return r(0, 0, 1, 1, '#1F2A4A') + stars() +
        many(5, (i) => r(i * 0.2, 0.35 + (i % 2) * 0.1, 0.2, 0.45 - (i % 2) * 0.1, '#3D3A5C') + r(i * 0.2 + 0.07, 0.55, 0.06, 0.08, '#F5D97A')) +
        r(0, 0.8, 1, 0.2, '#3A3A42')
    default:
      return null
  }
}