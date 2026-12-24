import type { Character, Panel, RenderMode, Shot } from './schema'
import { clamp, n, r3 } from './color'
import { renderBackground } from './background'
import { renderCharacter } from './character'
import { drawBubble, measureBubble } from './bubble'

const CAM: Record<Shot, { bottomLocal: number; bf: number; tf: number }> = {
  wide: { bottomLocal: 0, bf: 0.93, tf: 0.34 },
  medium: { bottomLocal: -60, bf: 1, tf: 0.26 },
  close: { bottomLocal: -108, bf: 1, tf: 0.22 },
}

interface Box {
  x: number
  y: number
  w: number
  h: number
}

export function renderPanel(panel: Panel, characters: Character[], w: number, h: number, mode: RenderMode, id: string): string {
  const cam = CAM[panel.shot]
  const s = ((cam.bf - cam.tf) * h) / (cam.bottomLocal + 220)
  const feetY = cam.bf * h - cam.bottomLocal * s

  const placed = panel.characters.map((pc) => {
    const ch = characters.find((c) => c.id === pc.id)
    if (!ch) throw new Error('Personnage inconnu : ' + pc.id)
    const cx = pc.x * w
    const svg =
      `<g transform="translate(${n(cx)} ${n(feetY)}) scale(${r3(pc.flip ? -s : s)} ${r3(s)})">` +
      renderCharacter(ch, { pose: pc.pose, expression: pc.expression, outfit: pc.outfit }, mode) +
      '</g>'
    return { id: pc.id, cx, svg }
  })

  const boxes: Box[] = []
  const bubbles = panel.dialogues.filter((d) => d.text.trim() !== '').map((d) => {
    const isCap = d.kind === 'caption'
    const m = measureBubble(d.text, d.kind, isCap ? w - 16 : w * 0.55)
    const spk = placed.find((p) => p.id === d.who)
    const cx = spk ? spk.cx : w / 2
    const x = isCap ? 8 : clamp(cx - m.w / 2, 8, w - m.w - 8)
    let y = 8
    for (let i = 0; i < 20; i++) {
      const yy = y
      const hit = boxes.find((b) => x < b.x + b.w + 6 && x + m.w + 6 > b.x && yy < b.y + b.h + 6 && yy + m.h + 6 > b.y)
      if (!hit) break
      y = hit.y + hit.h + 8
    }
    boxes.push({ x, y, w: m.w, h: m.h })
    const tail = spk && !isCap ? { x: spk.cx, y: Math.max(feetY - 222 * s - 2, y + m.h + 8) } : null
    return drawBubble({ x, y, w: m.w, h: m.h }, m, d.kind, tail, mode)
  })

  return (
    `<clipPath id="${id}"><rect width="${n(w)}" height="${n(h)}"/></clipPath>` +
    `<g clip-path="url(#${id})">` +
    renderBackground(panel.background, w, h, mode) +
    placed.map((p) => p.svg).join('') +
    bubbles.join('') +
    '</g>'
  )
}