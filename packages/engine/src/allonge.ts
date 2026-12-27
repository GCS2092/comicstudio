import type { Character, Panel, RenderMode } from "./schema"
import { INK, tone } from "./color"

export function renderAllonge(panel: Panel, ch: Character, pc: { expression: string; outfit: string }, w: number, feetY: number, s: number, mode: RenderMode): string {
  const c = (col: string) => tone(col, mode)
  const bord = `stroke="${tone(INK, mode)}" stroke-width="3" stroke-linejoin="round"`
  const p = (d: string, col: string) => `<path d="${d}" fill="${c(col)}" ${bord}/>`
  const o = (x: number, y: number, r: number, col: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c(col)}" ${bord}/>`
  const trait = (d: string) => `<path d="${d}" fill="none" ${bord} stroke-linecap="round"/>`
  const tenue = ch.outfits[pc.outfit] ?? Object.values(ch.outfits)[0]!
  const t = panel.dialogues.map((d) => d.text).join(" ").toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")
  const reve = /\breve(s|nt|r)?\b/.test(t)
  const pense = /\bpense(s|nt|r)?\b|\bsonge|reflechi/.test(t)
  const ouverts = /yeux (grands )?ouverts/.test(t)
  const fermes = !ouverts && (reve || pc.expression === "tired" || /yeux fermes|ferme\w* les yeux|\bdor[st]\b|endormi/.test(t))

  let svg = p("M28 -82 L66 -104 L104 -68 L100 -58 L68 -84 L40 -58 Z", tenue.bottom)
  svg += p("M28 -80 L104 -76 L104 -58 L28 -58 Z", tenue.bottom)
  svg += p("M102 -92 Q120 -94 118 -58 L102 -58 Z", tenue.shoes)
  svg += p("M-40 -90 Q-5 -100 34 -84 L34 -58 L-40 -58 Z", tenue.top)
  svg += p("M-28 -86 Q-8 -112 16 -96 L12 -86 Q-6 -98 -18 -78 Z", tenue.top) + o(17, -90, 8, ch.skin)
  svg += o(-68, -90, 31, ch.skin)
  svg += p("M-62 -120 Q-55 -136 -48 -114 Z", ch.skin)
  svg += p("M-80 -119 A31 31 0 0 0 -58 -61 Q-84 -70 -80 -90 Q-70 -104 -80 -119 Z", ch.hair.color)
  svg += o(-70, -84, 7, ch.skin)
  svg += fermes ? trait("M-74 -106 q8 7 15 0") : o(-67, -108, 6, "#FFFFFF") + o(-67, -111, 2.5, INK)
  svg += trait("M-48 -103 q-6 3 -9 -2")
  if (ch.accessories?.includes("glasses")) svg += `<circle cx="-67" cy="-108" r="11" fill="none" ${bord}/>`

  if (reve || pense) {
    svg += o(-62, -146, 6, "#FFFFFF") + o(-50, -164, 10, "#FFFFFF")
    svg += p("M-70 -190 Q-95 -215 -62 -230 Q-55 -258 -22 -246 Q5 -268 28 -244 Q66 -246 58 -216 Q80 -192 46 -182 Q30 -166 4 -178 Q-24 -164 -40 -180 Q-64 -172 -70 -190 Z", "#FFFFFF")
    svg += reve
      ? p("M-28 -232 Q-52 -212 -32 -192 Q-10 -186 -2 -202 Q-32 -200 -28 -232 Z", "#FFD23F") + o(14, -224, 4, "#FFD23F") + o(36, -208, 3, "#FFD23F")
      : o(-30, -212, 6, "#8A94A6") + o(-4, -212, 6, "#8A94A6") + o(22, -212, 6, "#8A94A6")
  }
  return `<g transform="translate(${w * 0.5} ${feetY}) scale(${s})">${svg}</g>`
}