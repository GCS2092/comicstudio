import { ProjectSchema } from '@comicstudio/engine'
import type { Project, RawAnalysis, RenderMode } from '@comicstudio/engine'

export interface ProjectInfo {
  slug: string
  title: string
}

export interface OllamaModel {
  name: string
  sizeGB: number
}

export interface ExportResult {
  dir: string
  files: string[]
}

export type AnalyzeEvent =
  | { type: 'chunk'; index: number; total: number }
  | { type: 'tokens'; chunk: number; tokens: number }
  | { type: 'warning'; message: string }
  | { type: 'done'; raw: RawAnalysis }
  | { type: 'error'; message: string }

async function json<T>(r: Response): Promise<T> {
  if (!r.ok) throw new Error(await r.text())
  return (await r.json()) as T
}

export async function listProjects(): Promise<ProjectInfo[]> {
  return json<ProjectInfo[]>(await fetch('/api/projects'))
}

export async function loadProject(slug: string): Promise<Project> {
  const data = await json<unknown>(await fetch('/api/projects/' + slug))
  return ProjectSchema.parse(data)
}

export async function saveProject(slug: string, project: Project): Promise<void> {
  const r = await fetch('/api/projects/' + slug, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(project),
  })
  if (!r.ok) throw new Error(await r.text())
}

export async function createProject(title: string): Promise<ProjectInfo> {
  const r = await fetch('/api/projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title }),
  })
  return json<ProjectInfo>(r)
}

export async function listModels(): Promise<OllamaModel[]> {
  return json<OllamaModel[]>(await fetch('/api/ollama/models'))
}

export async function exportProject(slug: string, mode: RenderMode): Promise<ExportResult> {
  const r = await fetch('/api/projects/' + slug + '/export', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode }),
  })
  return json<ExportResult>(r)
}

export async function analyzeStream(
  body: { text: string; model: string; known: { id: string; name: string }[] },
  onEvent: (e: AnalyzeEvent) => void,
  signal: AbortSignal,
): Promise<void> {
  const r = await fetch('/api/analyze', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  })
  if (!r.ok || !r.body) throw new Error(await r.text())
  const reader = r.body.getReader()
  const decoder = new TextDecoder()
  let buf = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    buf += decoder.decode(value, { stream: true })
    let nl = buf.indexOf('\n')
    while (nl >= 0) {
      const line = buf.slice(0, nl).trim()
      buf = buf.slice(nl + 1)
      nl = buf.indexOf('\n')
      if (line) onEvent(JSON.parse(line) as AnalyzeEvent)
    }
  }
}