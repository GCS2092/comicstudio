import { ENGINE_VERSION } from '@comicstudio/engine'
import type { ProjectInfo } from '../api'
import { useStore } from '../store'
import type { SaveStatus } from '../store'
import { btn, btnOn, input } from '../ui'

const STATUS: Record<SaveStatus, string> = {
  saved: 'Enregistré',
  dirty: 'Modifications en attente...',
  saving: 'Enregistrement...',
  error: "Erreur d'enregistrement",
}

export function Toolbar({
  projects,
  onOpen,
  onNew,
}: {
  projects: ProjectInfo[]
  onOpen: (slug: string) => void
  onNew: () => void
}) {
  const slug = useStore((s) => s.slug)
  const project = useStore((s) => s.project)
  const canUndo = useStore((s) => s.past.length > 0)
  const canRedo = useStore((s) => s.future.length > 0)
  const status = useStore((s) => s.status)
  const mode = useStore((s) => s.mode)
  const undo = useStore((s) => s.undo)
  const redo = useStore((s) => s.redo)
  const setMode = useStore((s) => s.setMode)
  const setStatus = useStore((s) => s.setStatus)
  const commit = useStore((s) => s.commit)

  return (
    <header className="flex flex-wrap items-center gap-3 border-b bg-white px-4 py-2">
      <strong className="text-lg">ComicStudio</strong>
      <span className="text-xs text-gray-500">v{ENGINE_VERSION}</span>
      <select
        className="rounded border border-gray-300 bg-white px-2 py-1 text-sm"
        value={slug ?? ''}
        onChange={(e) => onOpen(e.target.value)}
      >
        {projects.map((p) => (
          <option key={p.slug} value={p.slug}>
            {p.title || p.slug}
          </option>
        ))}
      </select>
      <button className={btn} onClick={onNew}>
        Nouveau projet
      </button>
      {project ? (
        <input
          className={input + ' max-w-xs'}
          value={project.title}
          placeholder="Titre du projet"
          onChange={(e) =>
            commit('title', (d) => {
              d.title = e.target.value
            })
          }
        />
      ) : null}
      <div className="ml-auto flex flex-wrap items-center gap-2">
        <button className={btn} disabled={!canUndo} onClick={undo}>
          Annuler
        </button>
        <button className={btn} disabled={!canRedo} onClick={redo}>
          Refaire
        </button>
        <button className={mode === 'color' ? btnOn : btn} onClick={() => setMode('color')}>
          Couleur
        </button>
        <button className={mode === 'bw' ? btnOn : btn} onClick={() => setMode('bw')}>
          Noir et blanc
        </button>
        <span className={'text-sm ' + (status === 'error' ? 'text-red-600' : 'text-gray-600')}>{STATUS[status]}</span>
        {status === 'error' ? (
          <button className={btn} onClick={() => setStatus('dirty')}>
            Réessayer
          </button>
        ) : null}
      </div>
    </header>
  )
}