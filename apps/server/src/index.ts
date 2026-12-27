import { mkdir, rename } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { Hono } from 'hono'
import { serve } from '@hono/node-server'
import { stream } from 'hono/streaming'
import { ENGINE_VERSION, ProjectSchema, createEmptyProject } from '@comicstudio/engine'
import type { RenderMode } from '@comicstudio/engine'
import { analyzeStory, listOllamaModels } from './analyze'
import { exportProject } from './export'
import { ensureSeed, isSlug, listProjects, readProjectText, uniqueSlug, writeProject, listBackups, restoreBackup } from './storage'

const app = new Hono()

app.get('/api/health', async (c) => {
  let ollama = 'arrete'
  try {
    const r = await fetch('http://127.0.0.1:11434', { signal: AbortSignal.timeout(1500) })
    ollama = r.ok ? 'actif' : 'erreur'
  } catch {
    ollama = 'arrete'
  }
  return c.json({ ok: true, engine: ENGINE_VERSION, ollama })
})

app.get('/api/ollama/models', async (c) => {
  try {
    return c.json(await listOllamaModels())
  } catch {
    return c.json({ error: 'Ollama injoignable' }, 503)
  }
})

app.post('/api/analyze', async (c) => {
  const body = (await c.req.json().catch(() => null)) as { text?: unknown; model?: unknown; known?: unknown } | null
  const text = typeof body?.text === 'string' ? body.text : ''
  const model = typeof body?.model === 'string' ? body.model : ''
  if (!text.trim() || !model) return c.json({ error: 'Texte et modele requis' }, 400)
  const rawKnown = body?.known
  const known: { id: string; name: string }[] = Array.isArray(rawKnown)
    ? (rawKnown as unknown[]).flatMap((k) => {
        const o = k as { id?: unknown; name?: unknown }
        return typeof o?.name === 'string' && o.name !== '' ? [{ id: String(o.id ?? ''), name: o.name }] : []
      })
    : []

  c.header('Content-Type', 'application/x-ndjson; charset=utf-8')
  c.header('Cache-Control', 'no-store')
  return stream(c, async (s) => {
    const ctrl = new AbortController()
    s.onAbort(() => ctrl.abort())
    const emit = (e: Record<string, unknown>): void => {
      void s.write(JSON.stringify(e) + '\n')
    }
    try {
      const raw = await analyzeStory({ text, known, model, signal: ctrl.signal, emit })
      emit({ type: 'done', raw })
    } catch (e) {
      if (!ctrl.signal.aborted) emit({ type: 'error', message: e instanceof Error ? e.message : String(e) })
    }
  })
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

app.post('/api/projects/:slug/export', async (c) => {
  const slug = c.req.param('slug')
  if (!isSlug(slug)) return c.json({ error: 'Nom invalide' }, 400)
  const text = await readProjectText(slug)
  if (text === null) return c.json({ error: 'Projet introuvable' }, 404)
  const body = (await c.req.json().catch(() => null)) as { mode?: unknown } | null
  const mode: RenderMode = body?.mode === 'bw' ? 'bw' : 'color'
  const parsed = ProjectSchema.safeParse(JSON.parse(text))
  if (!parsed.success) return c.json({ error: 'Projet invalide' }, 400)
  try {
    const result = await exportProject(slug, parsed.data, mode)
    if (process.platform === 'win32') {
      spawn('explorer.exe', [result.dir], { detached: true, stdio: 'ignore' }).unref()
    }
    return c.json(result)
  } catch (e) {
    return c.json({ error: e instanceof Error ? e.message : String(e) }, 500)
  }
})

app.delete('/api/projects/:slug', async (c) => {
  const slug = c.req.param('slug')
  if (!isSlug(slug)) return c.json({ error: 'Nom invalide' }, 400)
  if ((await readProjectText(slug)) === null) return c.json({ error: 'Projet introuvable' }, 404)
  const trash = new URL('../../../corbeille/', import.meta.url)
  await mkdir(trash, { recursive: true })
  await rename(new URL('../../../projects/' + slug, import.meta.url), new URL(slug + '-' + Date.now(), trash))
  return c.json({ ok: true })
})

app.get('/api/projects/:slug/backups', async (c) => {
  const slug = c.req.param('slug')
  if (!isSlug(slug)) return c.json({ error: 'Nom invalide' }, 400)
  return c.json(await listBackups(slug))
})

app.post('/api/projects/:slug/backups/:id/restore', async (c) => {
  const slug = c.req.param('slug')
  if (!isSlug(slug)) return c.json({ error: 'Nom invalide' }, 400)
  if (!(await restoreBackup(slug, c.req.param('id')))) return c.json({ error: 'Sauvegarde introuvable ou invalide' }, 404)
  return c.json({ ok: true })
})

app.onError((e, c) => {
  console.error(e)
  return c.json({ error: 'Erreur interne du serveur' }, 500)
})

serve({ fetch: app.fetch, port: 3001, hostname: '127.0.0.1' }, (info) => {
  console.log('Serveur local sur http://127.0.0.1:' + info.port)
})