import { ENGINE_VERSION } from '@comicstudio/engine'

export default function App() {
  return (
    <main className="p-8">
      <h1 className="text-3xl font-bold">Lecteur ComicStudio</h1>
      <p className="mt-2 text-gray-600">Moteur v{ENGINE_VERSION}</p>
    </main>
  )
}