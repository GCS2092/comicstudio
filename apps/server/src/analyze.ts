import { ANALYSIS_JSON_SCHEMA, fold, quickAnalyze, splitStory } from '@comicstudio/engine'
import type { RawAnalysis, RawPanel } from '@comicstudio/engine'

const OLLAMA = 'http://127.0.0.1:11434'

export type Emit = (event: Record<string, unknown>) => void

export interface OllamaModel {
  name: string
  sizeGB: number
}

export async function listOllamaModels(): Promise<OllamaModel[]> {
  const r = await fetch(OLLAMA + '/api/tags', { signal: AbortSignal.timeout(3000) })
  if (!r.ok) throw new Error('Ollama indisponible')
  const data = (await r.json()) as {
    models?: { name?: string; model?: string; size?: number; remote_host?: string }[]
  }
  return (data.models ?? [])
    .filter((m) => !m.remote_host && !(m.name ?? '').includes('cloud'))
    .map((m) => ({ name: m.name ?? m.model ?? '', sizeGB: Math.round(((m.size ?? 0) / 1e9) * 10) / 10 }))
    .filter((m) => m.name !== '')
}

export function buildSystemPrompt(names: string[], lastBackground: string): string {
  return [
    "Tu es un storyboarder de bande dessinee. Tu recois un extrait d'une histoire ecrite en francais et tu le decoupes en cases de BD.",
    'Reponds UNIQUEMENT avec un objet JSON valide qui respecte le schema fourni, sans aucun autre texte.',
    '',
    'Regles :',
    "- Produis entre 1 et 4 cases pour l'extrait. Une case = un moment visuel precis.",
    '- Maximum 2 personnages par case (3 seulement si indispensable).',
    "- name = le prenom exact du personnage tel qu'il est ecrit dans le texte. Reutilise les noms connus. Si le narrateur parle de lui a la premiere personne (je), utilise le premier nom connu.",
    '- Les repliques sont reprises MOT POUR MOT depuis le texte, sans guillemets, avec kind = speech (cri : shout, pensee : thought).',
    '- Le texte narratif devient un cartouche : kind = caption, who = chaine vide, 100 caracteres maximum, garde les mots importants du texte (lieux, objets, actions, prenoms).',
    '- who = nom du personnage qui parle, ou chaine vide pour un cartouche.',
    '- shot : wide pour presenter un lieu ou une scene, medium par defaut, close pour une emotion forte d un seul personnage.',
    '- background : choisis le lieu le plus proche parmi les valeurs du schema (salon = living, cuisine = kitchen, plage = beach, parc = park). plain si aucun ne convient.',
    '- Garde TOUTES les repliques, meme tres courtes. S il y en a plus de 4, ajoute une case.',
    '- expression : in_love (amour, je t aime), jealous (jalousie), disappointed (deception, rupture).',
    '- expression et pose : choisis la valeur qui correspond a ce que ressent et fait le personnage.',
    '- Ne decris jamais les couleurs, les vetements ou le style : seul le sens de la scene compte.',
    '- accessories : seulement les accessoires que le texte donne a ce personnage (ring = bague, letter = lettre, gift = cadeau, tissue = mouchoir, torn_photo = photo dechiree, flower = fleur).',
    '',
    'Personnages deja connus : ' + (names.length > 0 ? names.join(', ') : '(aucun)'),
    'Dernier decor utilise : ' + lastBackground + ' (garde-le si le lieu ne change pas).',
  ].join('\n')
}

async function chatJson(
  model: string,
  system: string,
  user: string,
  signal: AbortSignal,
  temperature: number,
  onToken: (count: number) => void,
): Promise<string> {
  const build = (withThink: boolean): string =>
    JSON.stringify({
      model,
      stream: true,
      keep_alive: '30m',
      format: ANALYSIS_JSON_SCHEMA,
      ...(withThink ? { think: false } : {}),
      options: { temperature, num_ctx: 4096, num_predict: 900 },
      messages: [
        { role: 'system', content: system },
        { role: 'user', content: user },
      ],
    })
  const post = (withThink: boolean): Promise<Response> =>
    fetch(OLLAMA + '/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: build(withThink),
      signal,
    })

  let res = await post(true)
  if (!res.ok) {
    const msg = await res.text()
    if (!/think/i.test(msg)) throw new Error('Ollama : ' + msg.slice(0, 300))
    res = await post(false)
  }
  if (!res.ok || !res.body) throw new Error('Ollama : ' + (await res.text()).slice(0, 300))

  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  let buf = ''
  let content = ''
  let count = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    buf += decoder.decode(value, { stream: true })
    let nl = buf.indexOf('\n')
    while (nl >= 0) {
      const line = buf.slice(0, nl).trim()
      buf = buf.slice(nl + 1)
      nl = buf.indexOf('\n')
      if (!line) continue
      const part = JSON.parse(line) as { message?: { content?: string }; error?: string }
      if (part.error) throw new Error('Ollama : ' + part.error)
      if (part.message?.content) {
        content += part.message.content
        count++
        onToken(count)
      }
    }
  }
  return content
}

function parseRaw(content: string): RawAnalysis | null {
  try {
    const data = JSON.parse(content) as { panels?: unknown }
    if (!data || !Array.isArray(data.panels) || data.panels.length === 0) return null
    return { panels: data.panels as RawPanel[] }
  } catch {
    return null
  }
}

export function repliquesManquantes(extrait: string, raw: RawAnalysis): string[] {
  const nu = (s: string) => fold(s).replace(/[^\p{L}\p{N}]/gu, '')
  const rendu = nu(raw.panels.flatMap((p) => (p.dialogues ?? []).map((d) => d.text ?? '')).join(' '))
  return extrait
    .split(/\r?\n/)
    .map((l) => /^\p{Lu}[\p{L}'-]*(?: pense)?\s*:\s*(.+)$/u.exec(l.trim())?.[1] ?? '')
    .filter((t) => nu(t) !== '' && !rendu.includes(nu(t)))
}

export function completerRepliques(extrait: string, raw: RawAnalysis): number {
  const nu = (s: string) => fold(s).replace(/[^\p{L}\p{N}]/gu, '')
  const manquantes = new Set(repliquesManquantes(extrait, raw))
  let dernier = 0
  let ajoutees = 0
  for (const ligne of extrait.split(/\r?\n/)) {
    const m = /^(\p{Lu}[\p{L}'-]*)( pense)?\s*:\s*(.+)$/u.exec(ligne.trim())
    if (!m) continue
    const texte = m[3] ?? ''
    if (manquantes.has(texte)) {
      const panel = raw.panels[dernier]
      if (!panel) continue
      panel.dialogues = [...(panel.dialogues ?? []), { who: m[1], text: texte, kind: m[2] ? 'thought' : 'speech' }]
      ajoutees++
    } else {
      const k = raw.panels.findIndex((p) => (p.dialogues ?? []).some((d) => nu(d.text ?? '').includes(nu(texte))))
      if (k >= 0) dernier = k
    }
  }
  return ajoutees
}

function separerRepliques(raw: RawAnalysis | null): RawAnalysis | null {
  for (const p of raw?.panels ?? []) {
    p.dialogues = (p.dialogues ?? []).flatMap((d) =>
      (d.text ?? '').split(/\s+(?=\p{Lu}[\p{L}'-]*(?: pense)?\s*:)/u).map((part) => {
        const m = /^(\p{Lu}[\p{L}'-]*)( pense)?\s*:\s*(.+)$/u.exec(part)
        return m ? { who: m[1], text: m[3], kind: m[2] ? 'thought' : 'speech' } : { ...d, text: part }
      }),
    )
  }
  return raw
}

function completerRecit(extrait: string, raw: RawAnalysis, names: string[]): void {
  let dernier = -1
  for (const ligne of extrait.split(/\r?\n/).map((l) => l.trim()).filter(Boolean)) {
    const replique = /^\p{Lu}[\p{L}'-]*(?: pense)?\s*:\s*(.+)$/u.exec(ligne)?.[1]
    const mots = fold(replique ?? ligne).split(/[^\p{L}]+/u).filter((m) => m.length >= 4)
    if (mots.length === 0) continue
    const k = raw.panels.findIndex((p) => {
      const rendu = fold((p.dialogues ?? []).map((d) => d.text ?? '').join(' '))
      return mots.filter((m) => rendu.includes(m)).length >= mots.length / 2
    })
    if (k >= 0) dernier = k
    else if (!replique) {
      const ajout = quickAnalyze(ligne, names.map((n) => ({ name: n }))).panels
      raw.panels.splice(dernier + 1, 0, ...ajout)
      dernier += ajout.length
    }
  }
}

function separerRecit(p: RawPanel): RawPanel[] {
  const d = (p.dialogues ?? []).map((x) => (x.who ? x : { ...x, kind: 'caption' }))
  const k = d.findIndex((x, i) => i > 0 && x.kind === 'caption' && d[i - 1]?.kind !== 'caption')
  if (k < 0) return [{ ...p, dialogues: d }]
  return [
    { ...p, background: 'plain', dialogues: d.slice(0, k) },
    ...separerRecit({ ...p, background: 'plain', dialogues: d.slice(k) }),
  ]
}

function rejoindreReve(avant: RawPanel | undefined, p: RawPanel): boolean {
  const d = p.dialogues ?? []
  const texte = fold((avant?.dialogues ?? []).map((x) => x.text ?? '').join(' '))
  if (!avant || d.length === 0 || !d.every((x) => x.kind === 'thought') || !/endormi|s.endort|dans (son|mon) lit/.test(texte)) return false
  avant.dialogues = [...(avant.dialogues ?? []), ...d]
  return true
}

export async function analyzeStory(opts: {
  text: string
  known: { id: string; name: string }[]
  model: string
  signal: AbortSignal
  emit: Emit
}): Promise<RawAnalysis> {
  const blocs = opts.text.split(/\r?\n(?=\s*\()/).map((b) => b.trim()).filter(Boolean)
  const chunks = /^\s*\(/m.test(opts.text) ? blocs : splitStory(opts.text, 450)
  const names = opts.known.map((k) => k.name).filter((n) => n.trim() !== '')
  const panels: RawPanel[] = []
  let lastBg = 'plain'

  for (let i = 0; i < chunks.length; i++) {
    if (opts.signal.aborted) throw new Error('Annule')
    opts.emit({ type: 'chunk', index: i + 1, total: chunks.length })
    const system = buildSystemPrompt(names, lastBg)
    const user = 'Extrait ' + (i + 1) + '/' + chunks.length + ' :\n' + chunks[i]

    let raw: RawAnalysis | null = null
    let lastError = 'reponse JSON invalide'
    for (let attempt = 0; attempt < 2 && raw === null; attempt++) {
      try {
        const content = await chatJson(
          opts.model,
          system,
          attempt === 0 ? user : user + '\n\nReponds uniquement avec du JSON valide.',
          opts.signal,
          attempt === 0 ? 0.2 : 0,
          (n) => {
            if (n % 10 === 0) opts.emit({ type: 'tokens', chunk: i + 1, tokens: n })
          },
        )
        raw = separerRepliques(parseRaw(content))
      } catch (e) {
        if (opts.signal.aborted) throw e
        lastError = e instanceof Error ? e.message : String(e)
      }
    }
    const oubliees = raw ? repliquesManquantes(chunks[i] ?? '', raw) : []
    if (raw && oubliees.length > 0) {
      try {
        const content = await chatJson(opts.model, system, user + '\n\nN oublie pas ces repliques : ' + oubliees.join(' | '), opts.signal, 0, () => {})
        const essai = separerRepliques(parseRaw(content))
        if (essai && repliquesManquantes(chunks[i] ?? '', essai).length < oubliees.length) raw = essai
      } catch (e) {
        if (opts.signal.aborted) throw e
      }
      const ajoutees = completerRepliques(chunks[i] ?? '', raw)
      if (ajoutees > 0) opts.emit({ type: 'warning', message: 'Extrait ' + (i + 1) + ' : ' + ajoutees + ' replique(s) oubliee(s) par l IA, ajoutee(s) automatiquement.' })
    }
    if (raw === null) {
      opts.emit({
        type: 'warning',
        message: 'Extrait ' + (i + 1) + ' : reponse IA inutilisable (' + lastError + '), mode rapide utilise pour cet extrait.',
      })
      raw = quickAnalyze(chunks[i], names.map((n) => ({ name: n })))
    }

    completerRecit(chunks[i] ?? '', raw, names)

    raw.panels = raw.panels.flatMap(separerRecit)

    for (const p of raw.panels) {
      const recit = (p.dialogues ?? []).filter((d) => d.kind === 'caption').map((d) => d.text ?? '').join(' ')
      const lieu = recit ? quickAnalyze(recit, []).panels[0]?.background : undefined
      if (!p.background || p.background === 'plain') p.background = lieu && lieu !== 'plain' ? lieu : lastBg
      if (!recit && p.background === 'bathroom') p.background = 'plain'
      if (rejoindreReve(panels.at(-1), p)) continue
      panels.push(p)
      for (const c of p.characters ?? []) {
        const nm = c?.name
        if (nm && !names.some((n) => fold(n) === fold(nm))) names.push(nm)
      }
      if (p.background) lastBg = p.background
    }
  }
  return { panels }
}