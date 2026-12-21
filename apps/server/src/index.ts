import { Hono } from 'hono'
import { serve } from '@hono/node-server'
import { ENGINE_VERSION } from '@comicstudio/engine'

const app = new Hono()

app.get('/api/health', async (c) => {
  let ollama = 'arrete'
  try {
    const r = await fetch('http://localhost:11434', { signal: AbortSignal.timeout(1500) })
    ollama = r.ok ? 'actif' : 'erreur'
  } catch {}
  return c.json({ ok: true, engine: ENGINE_VERSION, ollama })
})

serve({ fetch: app.fetch, port: 3001 }, (info) => {
  console.log('Serveur local sur http://localhost:' + info.port)
})