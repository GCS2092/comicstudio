import { useEffect, useMemo, useRef, useState } from 'react'
import { normalizeAnalysis, paginate, quickAnalyze, renderPage, completer, AMBIANCES } from '@comicstudio/engine'
import type { RawAnalysis } from '@comicstudio/engine'
import { analyzeStream, listModels } from '../api'
import type { OllamaModel } from '../api'
import { useStore } from '../store'
import { btn, btnOn, Field, input, Select } from '../ui'

const PLACEHOLDER =
  "Écris ton histoire (mode IA).\n\n(Lieu. Qui fait quoi, avec quelle émotion.)\nPrénom : ce qu'il dit\nPrénom pense : ce qu'il pense"

function Generated({ start, count, onOpen }: { start: number; count: number; onOpen: (pageIndex: number) => void }) {
  const project = useStore((s) => s.project)
  const mode = useStore((s) => s.mode)
  const pages = useMemo(() => {
    if (!project) return []
    return project.pages.slice(start, start + count).map((pg, i) => {
      try {
        return renderPage(pg, project.characters, { mode, id: 'g' + i })
      } catch {
        return ''
      }
    })
  }, [project, mode, start, count])
  return (
    <div className="grid grid-cols-2 gap-2">
      {pages.map((svg, i) => (
        <button key={i} onClick={() => onOpen(start + i)} className="border border-gray-300 text-left">
          <div className="bg-white [&>svg]:block [&>svg]:h-auto [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: svg }} />
          <div className="bg-gray-100 px-1 text-center text-xs">Page {start + i + 1}</div>
        </button>
      ))}
    </div>
  )
}

function Progression({ step, tokens }: { step: string; tokens: number }) {
  const [secondes, setSecondes] = useState(0)
  useEffect(() => {
    const debut = Date.now()
    const t = setInterval(() => setSecondes(Math.floor((Date.now() - debut) / 1000)), 1000)
    return () => clearInterval(t)
  }, [])
  const [, i, total] = /(\d+) \/ (\d+)/.exec(step) ?? ['', '1', '1']
  const part = Math.min(tokens / 150, 0.95)
  const pct = step ? Math.round(((Number(i) - 1 + part) / Number(total)) * 100) : 0
  return (
    <div className="space-y-1 text-sm text-gray-700">
      <div className="h-3 overflow-hidden rounded-full bg-gray-200">
        <div className="h-full animate-pulse bg-indigo-600 transition-all" style={{ width: Math.max(pct, 3) + '%' }} />
      </div>
      <p>{step || 'Chargement du modèle...'} - environ {pct} %</p>
      <p>Temps écoulé : {Math.floor(secondes / 60)} min {secondes % 60} s</p>
    </div>
  )
}

export function WriteView() {
  const project = useStore((s) => s.project)
  const commit = useStore((s) => s.commit)
  const setView = useStore((s) => s.setView)
  const select = useStore((s) => s.select)
  const applyGenerated = useStore((s) => s.applyGenerated)

  const [engine, setEngine] = useState<'ai' | 'quick'>('quick')
  const [models, setModels] = useState<OllamaModel[]>([])
  const [model, setModel] = useState('')
  const [modelError, setModelError] = useState('')
  const [replace, setReplace] = useState(false)
  const [running, setRunning] = useState(false)
  const [step, setStep] = useState('')
  const [tokens, setTokens] = useState(0)
  const [warnings, setWarnings] = useState<string[]>([])
  const [error, setError] = useState('')
  const [range, setRange] = useState<{ start: number; count: number; panels: number } | null>(null)
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => {
    let off = false
    listModels()
      .then((list) => {
        if (off) return
        setModels(list)
        let saved = ''
        try {
          saved = localStorage.getItem('comicstudio.model') ?? ''
        } catch {
          saved = ''
        }
        const chosen = list.find((m) => m.name === saved) ?? list.find((m) => m.name.startsWith('qwen2.5')) ?? list[0]
        if (chosen) setModel(chosen.name)
        if (list.length === 0) setModelError("Aucun modèle installé dans Ollama.")
      })
      .catch(() => {
        if (!off) setModelError('Ollama injoignable : lance-le, ou utilise le mode rapide.')
      })
    return () => {
      off = true
    }
  }, [])

  if (!project) return null
  const suggestions = completer(project.script)
  const ecrire = (texte: string) =>
    commit('script', (d) => {
      d.script = texte
    })
  const extracts = Math.max(1, Math.ceil(project.script.length / 450))

  const run = async () => {
    const p = useStore.getState().project
    if (!p) return
    const text = p.script.trim()
    if (!text) return
    if (replace && !window.confirm('Remplacer toutes les pages par le résultat ? (Annuler possible)')) return
    setRunning(true)
    setWarnings([])
    setError('')
    setStep('')
    setTokens(0)
    setRange(null)
    try {
      let raw: RawAnalysis
      if (engine === 'quick') {
        raw = quickAnalyze(text, p.characters.map((c) => ({ name: c.name })))
      } else {
        if (!model) throw new Error('Aucun modèle Ollama sélectionné.')
        const ctrl = new AbortController()
        abortRef.current = ctrl
        const out: { raw: RawAnalysis | null } = { raw: null }
        await analyzeStream(
          { text, model, known: p.characters.map((c) => ({ id: c.id, name: c.name })) },
          (e) => {
            if (e.type === 'chunk') {
              setStep('Extrait ' + e.index + ' / ' + e.total)
              setTokens(0)
            } else if (e.type === 'tokens') setTokens(e.tokens)
            else if (e.type === 'warning') setWarnings((w) => [...w, e.message])
            else if (e.type === 'error') throw new Error(e.message)
            else if (e.type === 'done') out.raw = e.raw
          },
          ctrl.signal,
        )
        if (!out.raw) throw new Error("L'analyse s'est terminée sans résultat.")
        raw = out.raw
      }
      const res = normalizeAnalysis(raw, p.characters)
      const pages = paginate(res.panels.map((c) => ({ ...c, shot: 'wide' as const })))
      if (pages.length === 0) throw new Error("Rien n'a pu être généré à partir de ce texte.")
      const start = applyGenerated(res.newCharacters, pages, replace)
      setWarnings((w) => [...w, ...res.warnings])
      setRange({ start, count: pages.length, panels: res.panels.length })
    } catch (e) {
      if (e instanceof DOMException && e.name === 'AbortError') setError('Génération annulée.')
      else setError(e instanceof Error ? e.message : String(e))
    } finally {
      abortRef.current = null
      setRunning(false)
    }
  }

  const open = (pageIndex: number) => {
    select(pageIndex, 0)
    setView('edit')
  }

  return (
    <div className="grid min-h-0 flex-1 grid-cols-[minmax(0,1fr)_380px]">
      <main className="flex min-h-0 flex-col p-4">
        <h2 className="mb-2 text-lg font-semibold">Ton histoire</h2>
        <textarea
          className={input + ' min-h-0 flex-1 resize-none p-3 text-base leading-relaxed'}
          placeholder={PLACEHOLDER}
          value={project.script}
          onKeyDown={(e) => {
            const premiere = suggestions[0]
            if (e.key === 'Tab' && !e.shiftKey && premiere && e.currentTarget.selectionStart === project.script.length) {
              e.preventDefault()
              ecrire(premiere.texte)
            }
          }}
          onChange={(e) =>
            commit('script', (d) => {
              d.script = e.target.value
            })
          }
        />
        <div className="mt-2 flex flex-wrap items-center gap-2 text-sm">
          {suggestions.map((s, i) => (
            <button key={s.phrase} className={btn} onClick={() => ecrire(s.texte)}>
              {s.phrase}
              {i === 0 ? ' (Tab)' : ''}
            </button>
          ))}
          <select className={input + ' w-auto'} value="" onChange={(e) => ecrire((project.script.trimEnd() + '\n' + e.target.value).trimStart())}>
            <option value="">Idées de scènes...</option>
            {AMBIANCES.map((a) => (
              <option key={a.phrase} value={a.phrase}>{a.phrase}</option>
            ))}
          </select>
        </div>
        <p className="mt-2 text-xs text-gray-500">{project.script.length} caractères, enregistrés automatiquement.</p>
      </main>

      <aside className="space-y-4 overflow-y-auto border-l bg-white p-3">
        <section className="space-y-2">
          <h3 className="text-sm font-semibold">Générer les pages</h3>
          <div className="flex gap-2">
            <button className={engine === 'quick' ? btnOn : btn} onClick={() => setEngine('quick')}>
              Rapide (sans IA)
            </button>
            <button className={engine === 'ai' ? btnOn : btn} onClick={() => setEngine('ai')}>
              IA (Ollama)
            </button>
          </div>
          {engine === 'quick' ? (
            <p className="text-xs text-gray-600">
              Instantané. Règles simples : « Nom : réplique » devient une bulle, le reste devient un cartouche, des
              mots-clés règlent décor et expression.
            </p>
          ) : (
            <div className="space-y-2">
              {modelError ? (
                <p className="text-xs text-red-600">{modelError}</p>
              ) : (
                <Field label="Modèle">
                  <Select
                    value={model}
                    options={models.map((m) => ({ value: m.name, label: m.name + ' (' + m.sizeGB + ' Go)' }))}
                    onChange={(v) => {
                      setModel(v)
                      try {
                        localStorage.setItem('comicstudio.model', v)
                      } catch {
                        // stockage indisponible : ignore
                      }
                    }}
                  />
                </Field>
              )}
              <p className="text-xs text-gray-600">
                Comprend mieux le texte, mais sur ce PC compte plusieurs minutes par extrait ({extracts} extrait
                {extracts > 1 ? 's' : ''} pour ce texte). Teste d'abord avec 2 ou 3 phrases.
              </p>
            </div>
          )}
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={replace} onChange={(e) => setReplace(e.target.checked)} />
            Remplacer toutes les pages (sinon : ajout à la fin)
          </label>
          <div className="flex gap-2">
            <button
              className={btnOn + ' disabled:opacity-40'}
              disabled={running || project.script.trim() === '' || (engine === 'ai' && !model)}
              onClick={run}
            >
              {running ? 'Génération...' : 'Générer'}
            </button>
            {running && engine === 'ai' ? (
              <button className={btn} onClick={() => abortRef.current?.abort()}>
                Annuler
              </button>
            ) : null}
          </div>
          {running && engine === 'ai' ? <Progression step={step} tokens={tokens} /> : null}
          {error ? <p className="rounded bg-red-100 p-2 text-sm text-red-700">{error}</p> : null}
          {warnings.length > 0 ? (
            <ul className="list-disc space-y-1 pl-4 text-xs text-amber-700">
              {warnings.map((w, i) => (
                <li key={i}>{w}</li>
              ))}
            </ul>
          ) : null}
        </section>

        {range ? (
          <section className="space-y-2">
            <h3 className="text-sm font-semibold">
              Résultat : {range.panels} cases sur {range.count} page{range.count > 1 ? 's' : ''}
            </h3>
            <Generated start={range.start} count={range.count} onOpen={open} />
            <button className={btn} onClick={() => open(range.start)}>
              Ouvrir dans l'éditeur
            </button>
          </section>
        ) : null}

        <section className="space-y-1 text-xs text-gray-600">
          <h3 className="text-sm font-semibold text-black">Conseils d'écriture</h3>
          <ul className="list-disc space-y-1 pl-4">
            <li>Une phrase = un moment visuel. Des phrases courtes se découpent mieux.</li>
            <li>Renomme d'abord « Perso 1 » (onglet Personnages de l'éditeur) avec le nom de ton héros.</li>
            <li>Les nouveaux noms créent automatiquement de nouveaux personnages.</li>
            <li>Décors : précisez le lieu entre parenthèses (taxi, cuisine, plage, forêt la nuit...).</li>
            <li>Tout se corrige ensuite dans l'éditeur. Annuler ramène l'état d'avant la génération.</li>
          </ul>
        </section>
      </aside>
    </div>
  )
}