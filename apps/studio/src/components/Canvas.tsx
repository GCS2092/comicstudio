import { useMemo } from 'react'
import { PAGE_H, PAGE_W, layoutRects, renderPage } from '@comicstudio/engine'
import { useStore } from '../store'

export function Canvas() {
  const project = useStore((s) => s.project)
  const pageIdx = useStore((s) => s.page)
  const panelIdx = useStore((s) => s.panel)
  const mode = useStore((s) => s.mode)
  const select = useStore((s) => s.select)
  const page = project?.pages[pageIdx]
  const characters = project?.characters

  const view = useMemo((): { svg: string; error: string | null } => {
    if (!page || !characters) return { svg: '', error: null }
    try {
      return { svg: renderPage(page, characters, { mode, id: 'main' }), error: null }
    } catch (e) {
      return { svg: '', error: e instanceof Error ? e.message : String(e) }
    }
  }, [page, characters, mode])

  if (!page) return null
  const rects = layoutRects(page.layout).slice(0, page.panels.length)

  return (
    <div className="mx-auto w-full max-w-[560px]">
      {view.error ? <p className="mb-2 rounded bg-red-100 p-2 text-sm text-red-700">{view.error}</p> : null}
      <div className="relative border bg-white shadow">
        <div className="[&>svg]:block [&>svg]:h-auto [&>svg]:w-full" dangerouslySetInnerHTML={{ __html: view.svg }} />
        {rects.map((r, i) => (
          <button
            key={i}
            aria-label={'Case ' + (i + 1)}
            onClick={() => select(pageIdx, i)}
            className={
              i === panelIdx
                ? 'absolute ring-4 ring-inset ring-blue-500'
                : 'absolute ring-inset hover:ring-2 hover:ring-blue-300'
            }
            style={{
              left: (r.x / PAGE_W) * 100 + '%',
              top: (r.y / PAGE_H) * 100 + '%',
              width: (r.w / PAGE_W) * 100 + '%',
              height: (r.h / PAGE_H) * 100 + '%',
            }}
          >
            {i === panelIdx ? (
              <span className="absolute left-1 top-1 rounded bg-blue-600 px-1 text-xs text-white">Case {i + 1}</span>
            ) : null}
          </button>
        ))}
      </div>
      <p className="mt-2 text-center text-xs text-gray-500">Clique une case pour la modifier à droite.</p>
    </div>
  )
}