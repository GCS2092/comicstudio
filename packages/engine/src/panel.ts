import { renderPosture } from './postures'
import { renderAllonge } from './allonge'
import { estDispute, sceneRecit } from './scenes-recit'
import type { Character, Panel, RenderMode, Shot } from './schema'
import { clamp, n, r3 } from './color'
import { renderBackground } from './background'
import { renderCharacter } from './character'
import { drawBubble, measureBubble } from './bubble'
import { liens, coeurBaiser } from './interactions'
import { renderSceneBack, renderSceneFront } from './scene'
import { auLit, brasAction, planAction, renderActions, renderFond, sansPense } from './actions'

const CAM: Record<Shot, { bottomLocal: number; bf: number; tf: number }> = {
  wide: { bottomLocal: 0, bf: 0.93, tf: 0.34 },
  medium: { bottomLocal: -60, bf: 1, tf: 0.26 },
  close: { bottomLocal: -108, bf: 1, tf: 0.4 },
  extreme_close: { bottomLocal: -150, bf: 1.2, tf: 0.5 },
  over_shoulder: { bottomLocal: -80, bf: 1, tf: 0.35 },
  dutch_angle: { bottomLocal: -60, bf: 1, tf: 0.26 },
  birds_eye: { bottomLocal: 30, bf: 0.9, tf: 0.2 },
  worms_eye: { bottomLocal: -120, bf: 1.1, tf: 0.45 },
  two_shot: { bottomLocal: -40, bf: 0.95, tf: 0.28 },
  three_shot: { bottomLocal: -30, bf: 0.92, tf: 0.25 },
}

interface Box {
  x: number
  y: number
  w: number
  h: number
}

export function renderPanel(panel: Panel, characters: Character[], w: number, h: number, mode: RenderMode, id: string): string {
  const tient = panel.characters.some((pc) => (pc.accessories?.length ?? 0) > 0)
  panel = sansPense(panel, characters)
  const canape = panel.background === 'plain' && panel.characters.length === 1 && panel.characters[0]?.pose === 'lie_down' && (panel.props?.includes('sofa') ?? false)
  const cam = canape ? CAM.wide : panel.interaction && panel.characters.length > 1 ? CAM.wide : tient && panel.shot === 'medium' ? { ...CAM.medium, bottomLocal: -30 } : CAM[planAction(panel) ?? panel.shot]
  const hauteur = ((cam.bf - cam.tf) * h) / (cam.bottomLocal + 220)
  const nb = panel.characters.length
  const s = cam === CAM.wide && panel.props?.length ? Math.min(hauteur, w / Math.max(nb * 185, 500)) : nb > 1 ? Math.min(hauteur, w / (nb * 185)) : hauteur
  const feetY = s < hauteur ? h * 0.93 : cam.bf * h - cam.bottomLocal * s

  const placed = panel.characters
    .map((pc) => {
      const ch = characters.find((c) => c.id === pc.id)
      if (!ch) throw new Error('Personnage inconnu : ' + pc.id)
      const lien = liens(panel, pc.id, w, s)
      const cx = lien?.cx ?? pc.x * w
      const scale = (pc.scale ?? 1) * s
      const rotation = lien?.rotation ?? pc.rotation ?? 0
      const svg =
        `<g transform="translate(${n(canape ? cx + 111 * scale : cx)} ${n(canape ? feetY - 92 * s : feetY)}) rotate(${canape ? -90 : rotation}) scale(${r3(!lien && pc.flip ? -scale : scale)} ${r3(scale)})">` +
        renderCharacter({ ...ch, accessories: [...new Set([...(ch.accessories ?? []), ...(pc.accessories ?? [])])] }, { pose: canape ? 'stand' : pc.pose, expression: lien?.expression ?? pc.expression, outfit: pc.outfit, bras: lien?.bras ?? brasAction(panel) }, mode) +
        '</g>'
      return { id: pc.id, cx, svg: canape ? renderAllonge(panel, ch, pc, w, feetY, s, mode) : svg, zIndex: pc.zIndex ?? 0 }
    })
    .sort((a, b) => a.zIndex - b.zIndex)

  const speciale = renderPosture(panel, characters, w, h, mode) ?? (canape ? null : sceneRecit(panel, characters, w, h, mode))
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
    const tail = spk && !isCap && (!speciale || panel.background === 'restaurant' || estDispute(panel)) ? { x: spk.cx, y: Math.max(feetY - 222 * s - 2, y + m.h + 8) } : null
    return drawBubble({ x, y, w: m.w, h: m.h }, m, d.kind, tail, mode)
  })

  return (
    `<clipPath id="${id}"><rect width="${n(w)}" height="${n(h)}"/></clipPath>` +
    `<g clip-path="url(#${id})">` +
    (speciale ?? (renderBackground(panel.background, w, h, mode) + renderSceneBack(panel, w, h, feetY, s, mode) +
    renderFond(panel, w, h, mode) + (!canape && auLit(panel) ? '' : placed.map((p) => p.svg).join('')) + (canape ? '' : renderActions(panel, characters, w, h, feetY, s, mode)) + renderSceneFront(panel, w, h, feetY, s, mode) + coeurBaiser(panel, w, feetY, s, mode))) +
    bubbles.join('') +
    '</g>'
  )
}