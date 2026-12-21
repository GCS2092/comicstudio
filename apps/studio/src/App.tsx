import { useEffect, useMemo, useState } from 'react'
import { ENGINE_VERSION, SAMPLE_PROJECT, renderCharacterSheet, renderPage } from '@comicstudio/engine'
import type { RenderMode } from '@comicstudio/engine'

export default function App() {
  const [mode, setMode] = useState<RenderMode>('color')
  const [server, setServer] = useState('verification...')

  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setServer('serveur OK (ollama : ' + d.ollama + ')'))
      .catch(() => setServer('serveur injoignable'))
  }, [])

  const page = useMemo(
    () => renderPage(SAMPLE_PROJECT.pages[0], SAMPLE_PROJECT.characters, { mode, id: 'p1' }),
    [mode],
  )
  const sheets = useMemo(
    () => SAMPLE_PROJECT.characters.map((c) => ({ id: c.id, name: c.name, svg: renderCharacterSheet(c, mode) })),
    [mode],
  )

  const btn = (m: RenderMode, label: string) => (
    <button
      onClick={() => setMode(m)}
      className={'rounded border px-3 py-1 text-sm ' + (mode === m ? 'bg-black text-white' : 'bg-white')}
    >
      {label}
    </button>
  )

  return (
    <main className="mx-auto max-w-5xl p-6">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold">ComicStudio</h1>
          <p className="text-sm text-gray-600">
            Moteur v{ENGINE_VERSION} - {server}
          </p>
        </div>
        <div className="flex gap-2">
          {btn('color', 'Couleur')}
          {btn('bw', 'Noir et blanc')}
        </div>
      </header>
      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,420px)_1fr]">
        <div
          className="border bg-white [&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
          dangerouslySetInnerHTML={{ __html: page }}
        />
        <div className="space-y-6">
          {sheets.map((s) => (
            <section key={s.id}>
              <h2 className="mb-2 text-lg font-semibold">{s.name}</h2>
              <div
                className="border bg-white [&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
                dangerouslySetInnerHTML={{ __html: s.svg }}
              />
            </section>
          ))}
        </div>
      </div>
    </main>
  )
}