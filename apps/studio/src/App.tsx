import { useEffect, useState } from 'react'
import { ENGINE_VERSION } from '@comicstudio/engine'

export default function App() {
  const [server, setServer] = useState('verification...')
  useEffect(() => {
    fetch('/api/health')
      .then((r) => r.json())
      .then((d) => setServer('serveur OK (ollama : ' + d.ollama + ')'))
      .catch(() => setServer('serveur injoignable'))
  }, [])
  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">ComicStudio</h1>
      <p className="mt-2 text-gray-600">Moteur v{ENGINE_VERSION} - {server}</p>
    </main>
  )
}