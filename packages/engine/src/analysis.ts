import { BACKGROUNDS, BUBBLE_KINDS, EXPRESSIONS, HAIR_STYLES, POSES, SHOTS } from './schema'
import type { Background, BubbleKind, Character, Expression, Layout, Page, Panel, Pose, Shot } from './schema'

export interface RawPanel {
  shot?: string
  background?: string
  characters?: { name?: string; pose?: string; expression?: string }[]
  dialogues?: { who?: string | null; text?: string; kind?: string }[]
}

export interface RawAnalysis {
  panels: RawPanel[]
}

export interface NormalizeResult {
  newCharacters: Character[]
  panels: Panel[]
  warnings: string[]
}

export const ANALYSIS_JSON_SCHEMA = {
  type: 'object',
  properties: {
    panels: {
      type: 'array',
      minItems: 1,
      maxItems: 4,
      items: {
        type: 'object',
        properties: {
          shot: { type: 'string', enum: [...SHOTS] },
          background: { type: 'string', enum: [...BACKGROUNDS] },
          characters: {
            type: 'array',
            maxItems: 3,
            items: {
              type: 'object',
              properties: {
                name: { type: 'string' },
                pose: { type: 'string', enum: [...POSES] },
                expression: { type: 'string', enum: [...EXPRESSIONS] },
              },
              required: ['name', 'pose', 'expression'],
            },
          },
          dialogues: {
            type: 'array',
            maxItems: 4,
            items: {
              type: 'object',
              properties: {
                who: { type: 'string' },
                text: { type: 'string' },
                kind: { type: 'string', enum: [...BUBBLE_KINDS] },
              },
              required: ['who', 'text', 'kind'],
            },
          },
        },
        required: ['shot', 'background', 'characters', 'dialogues'],
      },
    },
  },
  required: ['panels'],
}

export function fold(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2018\u2019]/g, "'")
    .toLowerCase()
    .trim()
}

function slugify(name: string): string {
  return (
    fold(name)
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 30) || 'perso'
  )
}

function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

function pick<T extends string>(v: unknown, list: readonly T[], fallback: T): T {
  if (typeof v !== 'string') return fallback
  const k = v.trim().toLowerCase()
  const hit = list.find((x) => x === k)
  return hit ?? fallback
}

function chunkArray<T>(arr: T[], size: number): T[][] {
  const out: T[][] = []
  for (let i = 0; i < arr.length; i += size) out.push(arr.slice(i, i + size))
  return out
}

export function splitText(text: string, max = 110): string[] {
  const t = text.replace(/\s+/g, ' ').trim()
  if (t.length === 0) return []
  if (t.length <= max) return [t]
  const out: string[] = []
  let cur = ''
  const flush = () => {
    if (cur) out.push(cur)
    cur = ''
  }
  for (let s of t.split(/(?<=[.!?\u2026])\s+/)) {
    while (s.length > max) {
      const cut = s.lastIndexOf(' ', max)
      const at = cut > 20 ? cut : max
      flush()
      out.push(s.slice(0, at).trim())
      s = s.slice(at).trim()
    }
    if (!s) continue
    if (cur && (cur + ' ' + s).length > max) flush()
    cur = cur ? cur + ' ' + s : s
  }
  flush()
  return out
}

export function splitStory(text: string, max = 450): string[] {
  const paras = text
    .replace(/\r/g, '')
    .split('\n')
    .map((p) => p.trim())
    .filter(Boolean)
  const pieces: string[] = []
  for (const p of paras) {
    if (p.length <= max) pieces.push(p)
    else pieces.push(...splitText(p, max))
  }
  const chunks: string[] = []
  let cur = ''
  for (const piece of pieces) {
    if (cur && (cur + '\n' + piece).length > max) {
      chunks.push(cur)
      cur = piece
    } else {
      cur = cur ? cur + '\n' + piece : piece
    }
  }
  if (cur) chunks.push(cur)
  return chunks
}

// ---------- mode rapide (sans IA) ----------

const EXPR_RULES: { expr: Expression; re: RegExp }[] = [
  { expr: 'surprise', re: /soudain|tout a coup|surpris|incroyable|stupefait|\?!|!\?/ },
  { expr: 'fear', re: /peur|effray|terrifi|panique|danger|perd(?:s|it|re)? de l'altitude|s'ecrase/ },
  { expr: 'anger', re: /colere|furieu|enerv|fache|\brage\b/ },
  { expr: 'sad', re: /triste|pleur|larme|chagrin|desole|malheureu/ },
  { expr: 'tired', re: /fatigu|sommeil|dor[tm]|endormi|baille|epuise/ },
  { expr: 'thinking', re: /pense|reflechi|idee|se demande|hmm|\.\.\./ },
  { expr: 'joy', re: /content|heureu|sourit|souri|\brit\b|rire|genial|super|enfin|merci|bravo|youpi|hourra/ },
]

const POSE_RULES: { pose: Pose; re: RegExp }[] = [
  { pose: 'arms_up', re: /saute|victoire|leve les bras|bras en l'air|hourra/ },
  { pose: 'walk', re: /marche|court|avance|se promene|se dirige|entre dans|arrive/ },
  { pose: 'point', re: /montre|pointe|designe/ },
]

const BG_RULES: { bg: Background; re: RegExp }[] = [
  { bg: 'plain', re: /avion|reve|espace|nuage|ciel|train|bateau|fusee/ },
  { bg: 'bedroom', re: /chambre|\blit\b|reveil|dormi|dort|endormi|couette|oreiller/ },
  { bg: 'hallway', re: /couloir|ecole|classe|college|lycee|casier|bureau|maison|cuisine|salon/ },
  { bg: 'street', re: /\brue\b|dehors|ville|parc|jardin|route|trottoir|exterieur|plage|foret/ },
]

function expressionFor(f: string): Expression {
  return EXPR_RULES.find((r) => r.re.test(f))?.expr ?? 'neutral'
}
function poseFor(f: string): Pose {
  return POSE_RULES.find((r) => r.re.test(f))?.pose ?? 'stand'
}
function detectBackground(f: string): Background | null {
  return BG_RULES.find((r) => r.re.test(f))?.bg ?? null
}

function dialogueKind(t: string): { text: string; kind: BubbleKind } {
  const s = t.trim()
  if (/^\(.*\)$/.test(s)) return { text: s.slice(1, -1).trim(), kind: 'thought' }
  const letters = s.replace(/[^A-Za-z\u00c0-\u00ff]/g, '')
  if (/!{2,}/.test(s) || (letters.length >= 3 && letters === letters.toUpperCase() && /!/.test(s))) {
    return { text: s, kind: 'shout' }
  }
  return { text: s, kind: 'speech' }
}

const LABEL = /^(\p{Lu}[\p{L}\p{N}'\u2019-]*(?: [\p{L}\p{N}'\u2019-]+)?)\s*:\s*(.+)$/u
const PRONOUN = /^(il|elle|on|je|tu|nous|vous|ils|elles|le|la|les|un|une)(\s|$)/i

interface QPanel {
  shot: string
  background: string
  characters: { name: string; pose: string; expression: string }[]
  dialogues: { who: string; text: string; kind: string }[]
}

export function quickAnalyze(text: string, known: { name: string }[]): RawAnalysis {
  const seen: string[] = known.map((k) => k.name).filter((n) => n.trim() !== '')
  const panels: QPanel[] = []
  let bg = 'plain'
  let lastChars: string[] = seen.slice(0, 1)
  let cur: QPanel | null = null

  const sameName = (a: string, b: string): boolean => fold(a) === fold(b)
  const addSeen = (name: string): void => {
    if (!seen.some((s) => sameName(s, name))) seen.push(name)
  }
  const mentioned = (f: string): string[] =>
    seen.filter((n) => {
      const k = fold(n)
      return k !== '' && new RegExp('\\b' + escapeRe(k) + '\\b').test(f)
    })
  const start = (chars: string[], expr: string, pose: string, newBg: string): QPanel => {
    const list = chars.slice(0, 2)
    const p: QPanel = {
      shot: panels.length === 0 || newBg !== bg ? 'wide' : 'medium',
      background: newBg,
      characters: list.map((name) => ({ name, pose, expression: expr })),
      dialogues: [],
    }
    bg = newBg
    if (list.length > 0) lastChars = list
    panels.push(p)
    return p
  }

  const lines = text
    .replace(/\r/g, '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)

  for (const line of lines) {
    const m = LABEL.exec(line)
    if (m && !PRONOUN.test(m[1])) {
      const who = m[1].trim()
      addSeen(who)
      const d = dialogueKind(m[2])
      const expr = expressionFor(fold(m[2]))
      const present = cur !== null && cur.characters.some((c) => sameName(c.name, who))
      if (cur === null || cur.dialogues.length >= 2 || (!present && cur.characters.length >= 2)) {
        cur = start([who, ...lastChars.filter((n) => !sameName(n, who))], expr, 'stand', bg)
      } else if (!present) {
        cur.characters.push({ name: who, pose: 'stand', expression: expr })
      }
      const me = cur.characters.find((c) => sameName(c.name, who))
      if (me && expr !== 'neutral') me.expression = expr
      for (const piece of splitText(d.text, 110)) cur.dialogues.push({ who, text: piece, kind: d.kind })
      lastChars = [who, ...cur.characters.map((c) => c.name).filter((n) => !sameName(n, who))]
      continue
    }
    for (const piece of splitText(line, 110)) {
      const pf = fold(piece)
      const here = mentioned(pf)
      const chars = here.length > 0 ? here : lastChars
      const p = start(chars, expressionFor(pf), poseFor(pf), detectBackground(pf) ?? bg)
      p.dialogues.push({ who: '', text: piece, kind: 'caption' })
      cur = p
    }
  }
  return { panels }
}

// ---------- normalisation (IA ou rapide) ----------

const SKINS = ['#F2C39B', '#E0AC82', '#C68863', '#8D5A3C', '#F7D7BE']
const HAIRS = ['#3B2A20', '#8A3B2E', '#2E2A3A', '#C9A227', '#6B4226', '#1F1F1F']
const TOPS = ['#3FA796', '#E86A4A', '#7B61C9', '#E0B22E', '#3B7DD8', '#D9577A']
const BOTTOMS = ['#4A6FB5', '#35455E', '#5B4A3F', '#2F3B4C']
const NAME_STOP = /^(narrateur|narratrice|voix|personne|inconnu|inconnue|il|elle|on|je|tu|nous|vous|ils|elles|moi|lui)$/

function makeCharacter(id: string, name: string, index: number): Character {
  return {
    id,
    name,
    skin: SKINS[index % SKINS.length],
    hair: { style: HAIR_STYLES[index % HAIR_STYLES.length], color: HAIRS[index % HAIRS.length] },
    blush: index % 3 === 1,
    outfits: {
      default: { top: TOPS[index % TOPS.length], bottom: BOTTOMS[index % BOTTOMS.length], shoes: '#FFFFFF' },
    },
  }
}

export function normalizeAnalysis(raw: RawAnalysis, known: Character[]): NormalizeResult {
  const warnings: string[] = []
  const all: Character[] = [...known]
  const newCharacters: Character[] = []

  const resolve = (name: string): string | null => {
    const f = fold(name)
    if (!f || NAME_STOP.test(f)) return null
    const exact = all.find((c) => fold(c.name) === f || fold(c.id) === f || c.id === slugify(name))
    if (exact) return exact.id
    const words = f.split(' ')
    const partial = all.find((c) => fold(c.name) !== '' && words.includes(fold(c.name)))
    if (partial) return partial.id
    const base = slugify(name)
    let id = base
    let k = 2
    while (all.some((c) => c.id === id)) id = base + '-' + k++
    const trimmed = name.trim()
    const ch = makeCharacter(id, trimmed.charAt(0).toUpperCase() + trimmed.slice(1), all.length)
    all.push(ch)
    newCharacters.push(ch)
    warnings.push('Nouveau personnage cr\u00e9\u00e9 : ' + ch.name + ' (apparence modifiable dans l\u2019onglet Personnages).')
    return id
  }

  const outfitOf = (id: string): string => {
    const c = all.find((x) => x.id === id)
    if (!c) return 'default'
    return 'default' in c.outfits ? 'default' : (Object.keys(c.outfits)[0] ?? 'default')
  }

  type D = { who?: string; text: string; kind: BubbleKind }
  const panels: Panel[] = []

  for (const rp of raw.panels ?? []) {
    const ids: { id: string; pose: Pose; expression: Expression }[] = []
    for (const rc of rp.characters ?? []) {
      const id = resolve(String(rc?.name ?? ''))
      if (!id || ids.some((x) => x.id === id)) continue
      ids.push({ id, pose: pick(rc.pose, POSES, 'stand'), expression: pick(rc.expression, EXPRESSIONS, 'neutral') })
    }

    const dialogues: D[] = []
    for (const rd of rp.dialogues ?? []) {
      const text = String(rd?.text ?? '').trim()
      if (!text) continue
      const kind = pick(rd.kind, BUBBLE_KINDS, 'speech')
      let who: string | undefined
      if (kind !== 'caption' && rd.who) {
        const id = resolve(String(rd.who))
        if (id) who = id
      }
      for (const piece of splitText(text, 110)) dialogues.push({ who, text: piece, kind })
    }

    for (const d of dialogues) {
      if (d.who && !ids.some((x) => x.id === d.who) && ids.length < 3) {
        ids.push({ id: d.who, pose: 'stand', expression: 'neutral' })
      }
    }
    const firstSpeaker = dialogues.find((d) => d.who)?.who
    if (firstSpeaker) {
      const i = ids.findIndex((x) => x.id === firstSpeaker)
      if (i > 0) {
        const moved = ids.splice(i, 1)
        ids.unshift(...moved)
      }
    }
    ids.splice(3)

    let shot: Shot = pick(rp.shot, SHOTS, 'medium')
    const background: Background = pick(rp.background, BACKGROUNDS, 'plain')
    if (ids.length === 0 && shot !== 'wide' && all.length > 0) {
      ids.push({ id: all[0].id, pose: 'stand', expression: 'neutral' })
    }
    if (shot === 'close' && ids.length > 1) shot = 'medium'

    const xs = ids.length <= 1 ? [0.5] : ids.length === 2 ? [0.3, 0.7] : [0.2, 0.5, 0.8]
    const characters = ids.map((c, i) => {
      const x = xs[i] ?? 0.5
      return { id: c.id, pose: c.pose, expression: c.expression, outfit: outfitOf(c.id), x, flip: x > 0.55 }
    })

    const groups: D[][] = dialogues.length > 0 ? chunkArray(dialogues, 3) : [[]]
    groups.forEach((g, gi) => {
      panels.push({
        shot: gi === 0 ? shot : 'medium',
        background,
        characters: characters.map((c) => ({ ...c })),
        dialogues: g,
      })
    })
  }

  if (panels.length === 0) warnings.push('Aucune case n\u2019a pu \u00eatre produite \u00e0 partir de ce texte.')
  return { newCharacters, panels, warnings }
}

// ---------- pages ----------

export function layoutFor(panels: Panel[]): Layout {
  const n = panels.length
  if (n <= 1) return 'single'
  if (n === 2) return 'strips2'
  if (n === 3) return 'strips3'
  return panels[0].shot === 'wide' ? 'one_two_one' : 'grid2x2'
}

export function paginate(panels: Panel[]): Page[] {
  if (panels.length === 0) return []
  const count = Math.ceil(panels.length / 4)
  const base = Math.floor(panels.length / count)
  const extra = panels.length % count
  const pages: Page[] = []
  let i = 0
  for (let p = 0; p < count; p++) {
    const size = base + (p < extra ? 1 : 0)
    const slice = panels.slice(i, i + size)
    i += size
    pages.push({ layout: layoutFor(slice), panels: slice })
  }
  return pages
}