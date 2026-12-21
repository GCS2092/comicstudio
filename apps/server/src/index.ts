import { Hono } from 'hono'
import { serve } from '@hono/node-server'
import { ENGINE_VERSION, ProjectSchema, createEmptyProject } from '@comicstudio/engine'
import { ensureSeed, isSlug, listProjects, readProjectText, uniqueSlug, writeProject } from './storage'

const app = new Hono()

app.get('/api/health', async (c) => {
  let ollama = 'arrete'
  try {
    const r = await fetch('http://localhost:11434', { signal: AbortSignal.timeout(1500) })
    ollama = r.ok ? 'actif' : 'erreur'
  } catch {
    ollama = 'arrete'
  }
  return c.json({ ok: true, engine: ENGINE_VERSION, ollama })
})

app.get('/api/projects', async (c) => {
  await ensureSeed()
  return c.json(await listProjects())
})

app.post('/api/projects', async (c) => {
  const body = await c.req.json().catch(() => null)
  const title = typeof (body as { title?: unknown } | null)?.title === 'string' ? (body as { title: string }).title.trim() : ''
  if (!title) return c.json({ error: 'Titre requis' }, 400)
  const slug = await uniqueSlug(title)
  await writeProject(slug, createEmptyProject(title))
  return c.json({ slug, title })
})

app.get('/api/projects/:slug', async (c) => {
  const slug = c.req.param('slug')
  if (!isSlug(slug)) return c.json({ error: 'Nom invalide' }, 400)
  const text = await readProjectText(slug)
  if (text === null) return c.json({ error: 'Projet introuvable' }, 404)
  return new Response(text, { headers: { 'Content-Type': 'application/json; charset=utf-8' } })
})

app.put('/api/projects/:slug', async (c) => {
  const slug = c.req.param('slug')
  if (!isSlug(slug)) return c.json({ error: 'Nom invalide' }, 400)
  const body = await c.req.json().catch(() => null)
  const parsed = ProjectSchema.safeParse(body)
  if (!parsed.success) return c.json({ error: 'Projet invalide', issues: parsed.error.issues }, 400)
  await writeProject(slug, parsed.data)
  return c.json({ ok: true })
})

serve({ fetch: app.fetch, port: 3001, hostname: '127.0.0.1' }, (info) => {
  console.log('Serveur local sur http://127.0.0.1:' + info.port)
})