import { renderPage } from '@comicstudio/engine'
import type { Project } from '@comicstudio/engine'
import { useEffect, useRef, useState } from 'react'
import { css } from './style'
import { telecharger } from './partage'

type Album = { slug: string; titre: string; projet: Project }
type Mode = 'color' | 'bw'


async function lire<T>(url: string): Promise<T> {
  const r = await fetch(url)
  if (!r.ok) throw new Error('Erreur ' + r.status)
  return (await r.json()) as T
}

async function chargerAlbums(): Promise<Album[]> {
  const d = await lire<any>('/api/projects')
  const liste: { slug: string; title: string }[] = Array.isArray(d) ? d : d.projects
  const albums = await Promise.all(
    liste.map(async (p) => {
      try {
        const brut = await lire<any>('/api/projects/' + p.slug)
        return { slug: p.slug, titre: p.title, projet: (brut.project ?? brut) as Project }
      } catch {
        return null
      }
    }),
  )
  return albums.filter((a): a is Album => a !== null && a.projet.pages?.length > 0)
}

function Planche({ album, index, mode, id }: { album: Album; index: number; mode: Mode; id: string }) {
  try {
    const svg = renderPage(album.projet.pages[index]!, album.projet.characters, { mode, id })
    return <div dangerouslySetInnerHTML={{ __html: svg }} />
  } catch {
    return <p>Cette page ne peut pas être affichée. Ouvre-la dans le studio.</p>
  }
}

function Lecture({ album, fermer }: { album: Album; fermer: () => void }) {
  const [page, setPage] = useState(0)
  const [mode, setMode] = useState<Mode>('color')
  const total = album.projet.pages.length
  const debut = useRef(0)
  const aller = (pas: number) => setPage((p) => Math.min(total - 1, Math.max(0, p + pas)))
  useEffect(() => {
    const touche = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') aller(1)
      if (e.key === 'ArrowLeft') aller(-1)
      if (e.key === 'Escape') fermer()
    }
    window.addEventListener('keydown', touche)
    return () => window.removeEventListener('keydown', touche)
  })
  return (
    <main>
      <nav>
        <button onClick={fermer}>Retour aux BD</button>
        <button onClick={() => aller(-1)} disabled={page === 0}>Page précédente</button>
        <span>{page + 1} / {total}</span>
        <button onClick={() => aller(1)} disabled={page === total - 1}>Page suivante</button>
        <button onClick={() => setMode(mode === 'color' ? 'bw' : 'color')}>{mode === 'color' ? 'Noir et blanc' : 'Couleur'}</button>
        <button onClick={() => telecharger(album.titre, album.projet, mode)}>Télécharger pour envoyer</button>
      </nav>
      <div className="page" onTouchStart={(e) => (debut.current = e.touches[0]!.clientX)} onTouchEnd={(e) => {
        const ecart = e.changedTouches[0]!.clientX - debut.current
        if (Math.abs(ecart) > 50) aller(ecart < 0 ? 1 : -1)
      }}><Planche album={album} index={page} mode={mode} id="lecture" /></div>
    </main>
  )
}

export default function App() {
  const [albums, setAlbums] = useState<Album[] | null>(null)
  const [ouvert, setOuvert] = useState<Album | null>(null)
  const [erreur, setErreur] = useState('')
  useEffect(() => {
    chargerAlbums().then(setAlbums).catch(() => setErreur('Serveur injoignable. Lance start.ps1 puis recharge la page.'))
  }, [])
  return (
    <>
      <style>{css}</style>
      {ouvert ? (
        <Lecture album={ouvert} fermer={() => setOuvert(null)} />
      ) : (
        <main>
          <h1>Mes BD</h1>
          {erreur && <p>{erreur}</p>}
          {!albums && !erreur && <p>Chargement...</p>}
          {albums?.length === 0 && <p>Aucune BD pour le moment. Crée une histoire dans le studio.</p>}
          <div className="etagere">
            {albums?.map((a) => (
              <button className="album" key={a.slug} onClick={() => setOuvert(a)}>
                <Planche album={a} index={0} mode="color" id={'c-' + a.slug} />
                <span>{a.titre}</span>
              </button>
            ))}
          </div>
        </main>
      )}
    </>
  )
}
