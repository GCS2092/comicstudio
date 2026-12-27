import { objetsAmbiance } from './ambiances'
import { ACCESSORIES, BACKGROUNDS, BUBBLE_KINDS, EXPRESSIONS, HAIR_STYLES, POSES, SHOTS } from './schema'
import type { Background, BubbleKind, Character, Expression, Layout, Page, Panel, Pose, Shot } from './schema'

import { detectScene } from './scene'
import type { Weather } from './schema'

export interface RawPanel {
  shot?: string
  background?: string
  characters?: { name?: string; pose?: string; expression?: string; accessories?: string[] }[]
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
                accessories: { type: 'array', items: { type: 'string', enum: [...ACCESSORIES] } },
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
  { expr: 'in_love', re: /amoureu|je t'aime|coup de foudre|tellement manque|tu m.as manque/ },
  { expr: 'jealous', re: /jalou/ },
  { expr: 'disappointed', re: /\bdecue?s?\b|c(oe|\u0153)ur brise|trahi|rupture|je te quitte/ },
  { expr: 'surprise', re: /soudain|tout a coup|surpris|incroyable|stupefait|\?!|!\?/ },
  { expr: 'fear', re: /peur|effray|terrifi|panique|danger|perd(?:s|it|re)? de l'altitude|s'ecrase/ },
  { expr: 'anger', re: /colere|furieu|enerv|fache|\brage\b/ },
  { expr: 'sad', re: /triste|pleur|larme|chagrin|desole|malheureu|adieu/ },
  { expr: 'tired', re: /fatigu|sommeil|dor[tm]|endormi|baille|epuise/ },
  { expr: 'thinking', re: /pense|pensant|reflechi|idee|se demande|hmm|\.\.\./ },
  { expr: 'joy', re: /content|heureu|sourit|souri|\brit\b|rire|genial|super|enfin|merci|bravo|youpi|hourra|\bsalut\b|enchantee?|(bague|cadeau|fleur|bouquet)s? pour toi|\bjoie\b|joyeu|magnifique|merveill|adore/ },
  { expr: 'disgusted', re: /degoût|degout|beurk|dégout|ecœuré|rebut|nauseabond/ },
  { expr: 'proud', re: /fier|fierte|orgueilleux|vainqueur|triomphe/ },
  { expr: 'confused', re: /confus|perdu|comprends pas|ne comprends pas|etonnement|bizarre/ },
  { expr: 'embarrassed', re: /gene|gêne|rougit|honte|mal a l'aise|confortable/ },
  { expr: 'excited', re: /excite|euphorique|enthousiasme|impatient|vibrant/ },
  { expr: 'bored', re: /ennui|ennuye|s'ennuie|lasser|fatigu|rien a faire/ },
  { expr: 'suspicious', re: /soupcon|mefiant|doute|suspect|curieux|espion/ },
  { expr: 'hopeful', re: /espoir|confiant|optimiste|crois|c'est possible/ },
  { expr: 'disappointed', re: /deception|deçu|triste|echec|raté|n'a pas marché/ },
  { expr: 'worried', re: /inquiet|inquiétude|angoisse|preoccupe|stresse|nerveux/ },
  { expr: 'shocked', re: /choque|choqué|sidere|bouleverse|stupéfait|incroyable/ },
  { expr: 'impatient', re: /impatient|\bpressee?s?\b|attendre pas|vite|dépeche|dépêche/ },
  { expr: 'guilty', re: /coupable|culpabilite|remord|mauvaise conscience|desole|pardon/ },
  { expr: 'relieved', re: /soulage|soulagé|ouf|heureux que c'est fini|calme/ },
]

const POSE_RULES: { pose: Pose; re: RegExp }[] = [
  { pose: 'arms_up', re: /saute|victoire|leve les bras|bras en l'air|hourra/ },
  { pose: 'walk', re: /marche|court|avance|se promene|se dirige|entre dans|arrive/ },
  { pose: 'point', re: /montre|pointe|designe/ },
  { pose: 'sit', re: /assis|s'assoit|s'asseoir|assis sur|chaise|canape|banc/ },
  { pose: 'lie_down', re: /allonge|allongé|couche|couché|au lit|dort|endormi|sommeil/ },
  { pose: 'run', re: /court|course|s'enfuit|fuit|rapidement|vite/ },
  { pose: 'jump', re: /saute|saut|bond|plonge|saute en l'air/ },
  { pose: 'crouch', re: /accroupi|s'accroupit|se cache|caché|se baisse/ },
  { pose: 'kneel', re: /genoux|à genoux|prie|s'agenouille/ },
  { pose: 'lean', re: /penche|s'appuie|se penche|s'appuyer|contre/ },
  { pose: 'wave', re: /fait signe|salue|au revoir|bonjour|bye|adieu/ },
  { pose: 'clap', re: /applaudit|applaudir|bravo|ovation/ },
  { pose: 'cross_arms', re: /bras croises|croise les bras|boude|bouder/ },
  { pose: 'shrug', re: /hausse les épaules|je ne sais pas|inconnu|bof/ },
  { pose: 'facepalm', re: /facepalm|se frappe le front|desespere|désespéré/ },
  { pose: 'hands_on_hips', re: /mains sur les hanches|attitude|confiant/ },
  { pose: 'reach', re: /tend la main|atteint|tend|étendre/ },
  { pose: 'carry', re: /porte|transporte|tient|souleve|charge/ },
  { pose: 'push', re: /pousse|pousser|bouscule|bousculer/ },
  { pose: 'pull', re: /tire|tirer|attrape|attraper/ },
  { pose: 'punch', re: /coup de poing|frappe|tape|tape|assomme/ },
  { pose: 'kick', re: /coup de pied|botte|donne un coup de pied/ },
  { pose: 'fall', re: /tombe|tombé|chute|chuter|perd l'équilibre/ },
  { pose: 'climb', re: /grimpe|escalade|monte|monter|échelle/ },
  { pose: 'swim', re: /nage|nager|eau|piscine|mer/ },
  { pose: 'fly', re: /vole|vol|aile|ciel|plane/ },
]

const BG_RULES: { bg: Background; re: RegExp }[] = [
  { bg: 'taxi', re: /retroviseur|au volant|chauffeur|m.emmen|je conduis/ },
  { bg: 'bathroom', re: /salle de bains?|\bdouche\b|brosse\w* (les |ses )?dents|baignoire|lavabo/ },
  { bg: 'forest_night', re: /foret.*\bnuit\b|\bnuit\b.*foret/ },
  { bg: 'street_night', re: /\brue\b.*\bnuit\b|\bnuit\b.*\brue\b/ },
  { bg: 'taxi', re: /taxi|voiture/ },
  { bg: 'mall', re: /centre commercial|boutique|magasin/ },
  { bg: 'kitchen', re: /cuisine/ },
  { bg: 'living', re: /salon|canape/ },
  { bg: 'classroom', re: /classe|salle de cours/ },
  { bg: 'office', re: /bureau/ },
  { bg: 'restaurant', re: /restaurant|\bcafe\b/ },
  { bg: 'market', re: /marche (central|aux)|au marche/ },
  { bg: 'hospital', re: /hopital|clinique/ },
  { bg: 'park', re: /\bparc\b|jardin/ },
  { bg: 'beach', re: /plage|\bmer\b/ },
  { bg: 'bus', re: /\bbus\b/ },
  { bg: 'plane', re: /avion/ },
  { bg: 'attic', re: /grenier|combles/ },
  { bg: 'forest', re: /foret|\bbois\b|\bchene\b|\barbres?\b/ },
  { bg: 'plain', re: /avion|\breves?\b|espace|nuage|ciel|train|bateau|fusee/ },
  { bg: 'bedroom', re: /chambre|\blit\b|reveil|dormi|dort|endormi|couette|oreiller/ },
  { bg: 'hallway', re: /couloir|ecole|classe|college|lycee|casier|bureau|maison|cuisine|salon/ },
  { bg: 'street', re: /\brue\b|dehors|ville|parc|jardin|route|trottoir|exterieur|plage/ },
]

type Accessory = (typeof ACCESSORIES)[number]

const ACCESSORY_RULES: { acc: Accessory; re: RegExp }[] = [
  { acc: 'glasses', re: /\blunettes\b(?! de soleil| noires)|\bmyope\b/ },
  { acc: 'sunglasses', re: /\blunettes (de soleil|noires)\b/ },
  { acc: 'cap', re: /\b(casquette|beret|chapeau)s?\b/ },
  { acc: 'headphones', re: /\b(casque audio|ecouteurs|mp3|podcast)\b|\becoute (de la |sa )?musique\b/ },
  { acc: 'watch', re: /\b(sa|ma|ta|une) montre\b/ },
  { acc: 'backpack', re: /\b(sacs? a dos|cartable)\b/ },
  { acc: 'skates', re: /\b(rollers?|patins?)\b/ },
  { acc: 'skateboard', re: /\b(skate|skateboard|planche a roulettes)\b/ },
  { acc: 'phone', re: /\b(telephone|smartphone)\b|(?<!ordinateur )\bportable\b/ },
  { acc: 'book', re: /\b(livres?|romans?|bd|magazine|journal|bande dessinee)\b/ },
  { acc: 'ball', re: /\b(ballons?|balles?)\b/ },
  { acc: 'umbrella', re: /\bparapluies?\b/ },
  { acc: 'scarf', re: /\becharpes?\b/ },
  { acc: 'handbag', re: /\bsacs? a main\b/ },
  { acc: 'earrings', re: /\bboucles? d.oreilles?\b/ },
  { acc: 'crown', re: /\bcouronnes?\b/ },
  { acc: 'beanie', re: /\bbonnets?\b/ },
  { acc: 'hairclip', re: /\b(barrettes?|serre-tete)\b/ },
  { acc: 'mask', re: /\bmasques?\b/ },
  { acc: 'necklace', re: /\bcolliers?\b/ },
  { acc: 'tie', re: /\bcravates?\b/ },
  { acc: 'bowtie', re: /\bn(oe|\u0153)ud papillon\b/ },
  { acc: 'gloves', re: /\bgants?\b/ },
  { acc: 'boots', re: /\bbottes?\b/ },
  { acc: 'guitar', re: /\bguitares?\b/ },
  { acc: 'cup', re: /\b(tasses?|mug|gobelet)\b/ },
  { acc: 'flower', re: /\b(fleurs?|bouquet)\b/ },
  { acc: 'suitcase', re: /\bvalises?\b/ },
  { acc: 'camera', re: /\bappareil photo\b/ },
  { acc: 'ring', re: /\b(bagues?|alliances?)\b/ },
  { acc: 'letter', re: /\b(une|la|sa|ma|ta) lettre\b/ },
  { acc: 'gift', re: /\bcadeau(x)?\b/ },
  { acc: 'tissue', re: /\bmouchoirs?\b/ },
  { acc: 'photo', re: /(?<!appareil )\bphotos?\b(?! dechiree)/ },
  { acc: 'torn_photo', re: /\bphotos? dechiree/ },
]

function expressionFor(f: string): Expression {
  return EXPR_RULES.find((r) => r.re.test(f))?.expr ?? 'neutral'
}
function poseFor(texte: string): Pose {
  const f = texte.replace(/coucher (de |du )?soleil/g, '').replace(/\bvolant\b/g, '')
  return POSE_RULES.find((r) => new RegExp('\\b(?:' + r.re.source + ')(?:s|e|es|nt|ent|r|ait|ant)?\\b').test(f))?.pose ?? 'stand'
}
function detectBackground(f: string): Background | null {
  return BG_RULES.find((r) => r.re.test(f))?.bg ?? null
}

export function detectAccessories(f: string): Accessory[] {
  const found: Accessory[] = []
  const t = f.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '')
  for (const rule of ACCESSORY_RULES) {
    if (rule.re.test(t) && !found.includes(rule.acc)) {
      found.push(rule.acc)
    }
  }
  return found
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
  characters: { name: string; pose: string; expression: string; accessories?: string[] }[]
  dialogues: { who: string; text: string; kind: string }[]
}

export function quickAnalyze(text: string, known: { name: string }[]): RawAnalysis {
  const seen: string[] = known.map((k) => k.name).filter((n) => n.trim() !== '' && !/ pense$/i.test(n))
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

  const voix = [...new Set(lines.map((l) => LABEL.exec(l)).map((m) => (m?.[1] ?? '').replace(/ pense$/i, '').trim()).filter((n) => n !== '' && !PRONOUN.test(n)))]
  if (voix.length > 1) lastChars = voix.slice(0, 2)

  for (const line of lines) {
    const m = LABEL.exec(line)
    if (m && !PRONOUN.test(m[1])) {
      const who = m[1].replace(/ pense$/i, '').trim()
      addSeen(who)
      const d = dialogueKind(m[2])
      if (/ pense$/i.test(m[1])) d.kind = 'thought'
      const expr = expressionFor(fold(m[2]))
      const present = cur !== null && cur.characters.some((c) => sameName(c.name, who))
      if (cur === null || cur.dialogues.length >= 2 || (!present && (cur.characters.length >= 2 || cur.dialogues.some((x) => x.kind === 'caption')))) {
        const dit = fold(m[2])
        const appele = mentioned(dit).filter((n) => !sameName(n, who) && new RegExp('(^|,\\s*)' + escapeRe(fold(n)) + '\\s*([,!?.]|$)').test(dit))
        cur = start([who, ...appele, ...lastChars.filter((n) => !sameName(n, who))], 'neutral', 'stand', bg === 'bathroom' ? 'plain' : bg)
      } else if (!present) {
        cur.characters.push({ name: who, pose: 'stand', expression: expr })
      }
      const me = cur.characters.find((c) => sameName(c.name, who))
      if (me && expr !== 'neutral') me.expression = expr
      for (const piece of splitText(d.text, 110)) {
        cur.dialogues.push({ who, text: piece, kind: d.kind })
        // Detect accessories from dialogue
        const accs = detectAccessories(fold(piece))
        if (accs.length > 0 && me) {
          me.accessories = [...(me.accessories ?? []), ...accs.filter((a) => !(me.accessories ?? []).includes(a))]
        }
      }
      lastChars = [who, ...cur.characters.map((c) => c.name).filter((n) => !sameName(n, who))]
      continue
    }
    for (const piece of splitText(line, 110)) {
      const pf = fold(piece)
      const pense = /(?:pens|revoi|rev)\w* (?:a |de )?(\p{L}+)/u.exec(pf)?.[1] ?? ''
      const here = mentioned(pf).filter((n) => fold(n) !== pense)
      const moi = /(^|\W)(je |j['\u2019])/.test(pf) ? lastChars.filter((n) => fold(n) !== pense).slice(0, 1) : lastChars
      const chars = here.length > 0 ? here : moi
      const p = start(chars, expressionFor(pf), poseFor(pf), detectBackground(pf) ?? (/coucher (de |du )?soleil/.test(pf) ? 'park' : bg))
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

function seulNomme(texte: string, chars: Character[]): string | undefined {
  const t = fold(texte)
  const trouves = chars.filter((c) => fold(c.name) !== '' && new RegExp('\\b' + escapeRe(fold(c.name)) + '\\b').test(t))
  return trouves.length === 1 ? trouves[0].id : undefined
}

const TEMPORAIRES: readonly string[] = ['ring', 'letter', 'gift', 'tissue', 'photo', 'torn_photo', 'flower', 'cup', 'suitcase', 'umbrella', 'phone', 'book', 'ball', 'camera', 'guitar', 'skateboard']

function makeCharacter(id: string, name: string, index: number): Character {
  return {
    id,
    name,
    skin: SKINS[index % SKINS.length],
    hair: { style: HAIR_STYLES[index % HAIR_STYLES.length], color: HAIRS[index % HAIRS.length] },
    blush: index % 3 === 1,
    accessories: [],
    outfits: {
      default: { top: TOPS[index % TOPS.length], bottom: BOTTOMS[index % BOTTOMS.length], shoes: '#FFFFFF' },
    },
  }
}

function separerDecors(p: RawPanel): RawPanel[] {
  const groupes: NonNullable<RawPanel['dialogues']>[] = [[]]
  let lieu = ''
  for (const d of p.dialogues ?? []) {
    const recit = d.kind === 'caption'
    const phrases = recit ? String(d.text ?? '').split(/(?<=[.!?\u2026])\s+/) : [d.text]
    for (const text of phrases) {
      const cle = recit ? objetsAmbiance(String(text ?? '')).sort().join() : ''
      if (cle && lieu && cle !== lieu) groupes.push([])
      if (cle) lieu = cle
      groupes[groupes.length - 1]!.push({ ...d, text })
    }
  }
  return groupes.length === 1 ? [p] : groupes.map((dialogues) => ({ ...p, dialogues }))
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
  const panelAccessories: Map<string, Accessory[]> = new Map()

  let meteo: Weather | undefined
  for (const rp of (raw.panels ?? []).flatMap(separerDecors)) {
    const ids: { id: string; pose: Pose; expression: Expression }[] = []
    for (const rc of rp.characters ?? []) {
      const id = resolve(String(rc?.name ?? ''))
      if (!id || ids.some((x) => x.id === id)) continue
      ids.push({ id, pose: pick(rc.pose, POSES, 'stand'), expression: pick(rc.expression, EXPRESSIONS, 'neutral') })
      // Apply accessories from AI analysis
      const accs = (rc.accessories ?? []).filter((a): a is Accessory => (ACCESSORIES as readonly string[]).includes(a))
      if (accs.length > 0) {
        const character = all.find((ch) => ch.id === id)
        if (character) {
          const current = character.accessories ?? []
          for (const acc of accs) {
            if (!current.includes(acc) && !TEMPORAIRES.includes(acc)) {
              current.push(acc)
            }
          }
          character.accessories = current
        }
      }
    }

    const dialogues: D[] = []
    for (const rd of rp.dialogues ?? []) {
      const brut = String(rd?.text ?? '').trim()
      const m = /^(\p{Lu}[\p{L}'-]*)( pense)?\s*:\s*(.+)$/u.exec(brut)
      const noms = [...all.map((x) => x.name), ...(rp.characters ?? []).map((x) => String(x?.name ?? ''))]
      const prefixe = m && noms.some((x) => fold(x) === fold(m[1])) ? m : null
      const text = prefixe ? prefixe[3] : brut
      if (!text) continue
      const kind = prefixe ? (prefixe[2] ? 'thought' : 'speech') : pick(rd.kind, BUBBLE_KINDS, 'speech')
      let who: string | undefined
      if (kind !== 'caption' && (prefixe || rd.who)) {
        const id = resolve(String(prefixe ? prefixe[1] : rd.who))
        if (id) who = id
      }
      for (const piece of splitText(text, 110)) {
        dialogues.push({ who, text: piece, kind })
        // Detect accessories from dialogue text
        const cible = who ?? (kind === 'caption' ? seulNomme(piece, all) : undefined)
        if (cible) {
          const accs = detectAccessories(fold(piece))
          const existing = panelAccessories.get(cible) ?? []
          for (const acc of accs) {
            if (!existing.includes(acc)) existing.push(acc)
          }
          panelAccessories.set(cible, existing)
        }
      }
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
    if (ids.some((c) => c.pose === 'walk' || all.find((x) => x.id === c.id)?.accessories?.some((a) => a === 'skates' || a === 'skateboard'))) shot = 'wide'

    const xs = ids.length <= 1 ? [0.5] : ids.length === 2 ? [0.3, 0.7] : [0.2, 0.5, 0.8]
    const characters = ids.map((c, i) => {
      const x = xs[i] ?? 0.5
      const char = { id: c.id, pose: c.pose, expression: c.expression, outfit: outfitOf(c.id), x, flip: x > 0.55, scale: 1, rotation: 0, zIndex: 0 }
      // Apply detected accessories to character
      const detectedAccs = panelAccessories.get(c.id) ?? []
      if (detectedAccs.length > 0) {
        const character = all.find((ch) => ch.id === c.id)
        if (character) {
          const current = character.accessories ?? []
          for (const acc of detectedAccs) {
            if (!current.includes(acc) && !TEMPORAIRES.includes(acc)) {
              current.push(acc)
            }
          }
          character.accessories = current
        }
      }
      return char
    })

    const scene = detectScene(dialogues.map((d) => d.text).join(' '))
    meteo = scene.props.includes('sunset') ? undefined : scene.weather ?? meteo
    const tenus = (qui: string, bulles: D[]) => {
      const liste = [...new Set([
        ...(rp.characters ?? []).filter((rc) => resolve(String(rc?.name ?? '')) === qui).flatMap((rc) => rc.accessories ?? []),
        ...bulles
          .filter((d) => (d.who ?? (d.kind === 'caption' ? seulNomme(d.text, all) : undefined)) === qui)
          .flatMap((d) => detectAccessories(d.text)),
      ])].filter((a): a is Accessory => TEMPORAIRES.includes(a))
      return liste.length > 0 ? liste : undefined
    }
    const allonge = scene.props.includes('sofa') && /\b(allonge|couche)e?s?\b/.test(fold(dialogues.map((d) => d.text).join(' ')))
    const groups: D[][] = dialogues.length > 0 ? chunkArray(dialogues, 3) : [[]]
    groups.forEach((g, gi) => {
      panels.push({
        shot: gi === 0 ? shot : 'medium',
        background: allonge ? 'plain' : background,
        characters: characters.map((c) => ({ ...c, pose: allonge && c.id === characters[0]?.id ? 'lie_down' : c.pose === 'stand' && (scene.props.includes('sofa') || scene.props.includes('chair')) ? 'sit' : c.pose, accessories: tenus(c.id, g) })),
        dialogues: g,
        weather: meteo,
        props: scene.props,
        interaction: scene.interaction,
      })
    })
  }

  const reactions: Partial<Record<Expression, Expression>> = { joy: 'joy', in_love: 'in_love', sad: 'worried', guilty: 'worried', anger: 'worried', disappointed: 'sad' }
  panels.forEach((p, i) => {
    if (p.characters.length !== 2 || !p.dialogues.some((d) => d.who)) return
    p.characters.forEach((moi, k) => {
      const autre = p.characters[1 - k]!
      if (moi.expression !== 'neutral') return
      const fache = panels[i - 1]?.characters.find((c) => c.id === moi.id)?.expression === 'anger'
      moi.expression = fache ? 'disappointed' : (reactions[autre.expression] ?? 'neutral')
    })
  })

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
  const count = Math.ceil(panels.length / 3)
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