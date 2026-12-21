import { useMemo } from 'react'
import { renderPage } from '@comicstudio/engine'
import type { Character, Page, RenderMode } from '@comicstudio/engine'
import { useStore } from '../store'
import { btn } from '../ui'

function Thumb({
  page,
  characters,
  mode,
  id,
}: {
  page: Page
  characters: Character[]
  mode: RenderMode
  id: string
}) {
  const html = useMemo(() => {
    try {
      return renderPage(page, characters, { mode, id })
    } catch {
      return ''
    }
  }, [page, characters, mode, id])
  return <div className="bg-white [&>svg]:block [&>svg]:h-auto [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: html }} />
}

export function PageList() {
  const project = useStore((s) => s.project)
  const current = useStore((s) => s.page)
  const mode = useStore((s) => s.mode)
  const select = useStore((s) => s.select)
  const addPage = useStore((s) => s.addPage)
  const duplicatePage = useStore((s) => s.duplicatePage)
  const deletePage = useStore((s) => s.deletePage)
  const movePage = useStore((s) => s.movePage)
  if (!project) return null

  return (
    <div className="space-y-2">
      <div className="grid grid-cols-2 gap-1">
        <button className={btn} onClick={addPage}>
          + Page
        </button>
        <button className={btn} onClick={duplicatePage}>
          Dupliquer
        </button>
        <button
          className={btn}
          disabled={project.pages.length <= 1}
          onClick={() => {
            if (window.confirm('Supprimer cette page ? (Annuler possible)')) deletePage()
          }}
        >
          Supprimer
        </button>
        <span className="flex gap-1">
          <button className={btn + ' flex-1'} disabled={current <= 0} onClick={() => movePage(-1)} title="Monter">
            &uarr;
          </button>
          <button
            className={btn + ' flex-1'}
            disabled={current >= project.pages.length - 1}
            onClick={() => movePage(1)}
            title="Descendre"
          >
            &darr;
          </button>
        </span>
      </div>
      {project.pages.map((pg, i) => (
        <button
          key={i}
          onClick={() => select(i, 0)}
          className={
            'block w-full text-left ' + (i === current ? 'border-2 border-blue-500' : 'border border-gray-300')
          }
        >
          <Thumb page={pg} characters={project.characters} mode={mode} id={'t' + i} />
          <div className="bg-gray-100 px-1 text-center text-xs">Page {i + 1}</div>
        </button>
      ))}
    </div>
  )
}