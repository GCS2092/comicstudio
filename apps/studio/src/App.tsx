import { useEffect, useState } from 'react'
import { createProject, listProjects, loadProject, saveProject } from './api'
import type { ProjectInfo } from './api'
import { useStore } from './store'
import { btn, btnOn } from './ui'
import { Toolbar } from './components/Toolbar'
import { PageList } from './components/PageList'
import { Canvas } from './components/Canvas'
import { PanelInspector } from './components/PanelInspector'
import { CharacterEditor } from './components/CharacterEditor'
import { WriteView } from './components/WriteView'

async function openProject(slug: string): Promise<void> {
  const p = await loadProject(slug)
  useStore.getState().load(slug, p)
  try {
    localStorage.setItem('comicstudio.last', slug)
  } catch {
    // stockage indisponible : ignore
  }
}

export default function App() {
  const slug = useStore((s) => s.slug)
  const project = useStore((s) => s.project)
  const status = useStore((s) => s.status)
  const tab = useStore((s) => s.tab)
  const view = useStore((s) => s.view)
  const setTab = useStore((s) => s.setTab)
  const [error, setError] = useState<string | null>(null)
  const [projects, setProjects] = useState<ProjectInfo[]>([])

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const list = await listProjects()
        if (cancelled) return
        setProjects(list)
        let last: string | null = null
        try {
          last = localStorage.getItem('comicstudio.last')
        } catch {
          last = null
        }
        const target = list.find((p) => p.slug === last) ?? list[0]
        if (target && !cancelled) await openProject(target.slug)
      } catch (e) {
        if (!cancelled) {
          setError(
            'Impossible de joindre le serveur local (lance npm run dev). ' + (e instanceof Error ? e.message : String(e)),
          )
        }
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    if (!slug || !project || status !== 'dirty') return
    const t = setTimeout(async () => {
      useStore.getState().setStatus('saving')
      try {
        await saveProject(slug, project)
        if (useStore.getState().project === project) useStore.getState().setStatus('saved')
      } catch {
        useStore.getState().setStatus('error')
      }
    }, 800)
    return () => clearTimeout(t)
  }, [project, status, slug])

  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (useStore.getState().status !== 'saved') e.preventDefault()
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null
      const tag = el?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (!(e.ctrlKey || e.metaKey)) return
      const k = e.key.toLowerCase()
      if (k === 'z' && !e.shiftKey) {
        e.preventDefault()
        useStore.getState().undo()
      } else if (k === 'y' || (k === 'z' && e.shiftKey)) {
        e.preventDefault()
        useStore.getState().redo()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const guardSaved = (): boolean => {
    if (useStore.getState().status === 'saved') return true
    window.alert("Attends la fin de l'enregistrement avant de changer de projet.")
    return false
  }

  const onOpen = async (next: string) => {
    if (!guardSaved()) return
    try {
      await openProject(next)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  const onNew = async () => {
    if (!guardSaved()) return
    const title = window.prompt('Titre du nouveau projet ?')
    if (!title || !title.trim()) return
    try {
      const info = await createProject(title.trim())
      setProjects(await listProjects())
      await openProject(info.slug)
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e))
    }
  }

  return (
    <div className="flex h-screen flex-col">
      <Toolbar projects={projects} onOpen={onOpen} onNew={onNew} />
      {error ? <p className="bg-red-100 p-3 text-sm text-red-700">{error}</p> : null}
      {!project ? (
        <p className="p-4 text-gray-600">Chargement...</p>
      ) : view === 'write' ? (
        <WriteView />
      ) : (
        <div className="min-h-0 flex-1 overflow-y-auto md:grid md:grid-cols-[180px_minmax(0,1fr)_340px] md:overflow-hidden">
          <aside className="overflow-y-auto border-r bg-gray-50 p-2">
            <PageList />
          </aside>
          <main className="overflow-y-auto bg-gray-100 p-4">
            <Canvas />
          </main>
          <aside className="overflow-y-auto border-l bg-white">
            <div className="flex gap-2 border-b p-2">
              <button className={tab === 'page' ? btnOn : btn} onClick={() => setTab('page')}>
                Page et cases
              </button>
              <button className={tab === 'characters' ? btnOn : btn} onClick={() => setTab('characters')}>
                Personnages
              </button>
            </div>
            {tab === 'page' ? <PanelInspector /> : <CharacterEditor />}
          </aside>
        </div>
      )}
    </div>
  )
}