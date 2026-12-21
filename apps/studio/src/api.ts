import { ProjectSchema } from '@comicstudio/engine'
import type { Project } from '@comicstudio/engine'

export interface ProjectInfo {
  slug: string
  title: string
}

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