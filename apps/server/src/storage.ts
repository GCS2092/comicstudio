import { copyFile, mkdir, readdir, readFile, rename, stat, unlink, writeFile } from 'node:fs/promises'
import { dirname, join, resolve } from 'node:path'
import { randomUUID } from 'node:crypto'
import { fileURLToPath } from 'node:url'
import { ProjectSchema, SAMPLE_PROJECT } from '@comicstudio/engine'
import type { Project } from '@comicstudio/engine'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..')
export const projectsDir = join(root, 'projects')
const SLUG = /^[a-z0-9][a-z0-9-]{0,60}$/

export const isSlug = (s: string): boolean => SLUG.test(s)
const projectFile = (slug: string): string => join(projectsDir, slug, 'project.json')

export interface ProjectInfo {
  slug: string
  title: string
}

export async function listProjects(): Promise<ProjectInfo[]> {
  await mkdir(projectsDir, { recursive: true })
  const entries = await readdir(projectsDir, { withFileTypes: true })
  const out: ProjectInfo[] = []
  for (const e of entries) {
    if (!e.isDirectory() || !isSlug(e.name)) continue
    try {
      const data = JSON.parse(await readFile(projectFile(e.name), 'utf8'))
      out.push({ slug: e.name, title: String(data.title || e.name) })
    } catch {
      // dossier sans project.json : ignore
    }
  }
  return out.sort((a, b) => a.title.localeCompare(b.title))
}

export async function readProjectText(slug: string): Promise<string | null> {
  try {
    return await readFile(projectFile(slug), 'utf8')
  } catch {
    return null
  }
}

async function backup(dir: string, target: string): Promise<void> {
  const bdir = join(dir, 'backups')
  await mkdir(bdir, { recursive: true })
  const names = (await readdir(bdir)).filter((f) => /^\d+\.json$/.test(f)).sort()
  const last = names.length ? Number(names[names.length - 1].replace('.json', '')) : 0
  if (Date.now() - last < 5 * 60 * 1000) return
  await copyFile(target, join(bdir, Date.now() + '.json'))
  const excess = names.length + 1 - 30
  for (const old of names.slice(0, Math.max(0, excess))) {
    await unlink(join(bdir, old)).catch(() => {})
  }
}

export async function writeProject(slug: string, project: Project): Promise<void> {
  const dir = join(projectsDir, slug)
  await mkdir(dir, { recursive: true })
  const target = projectFile(slug)
  let exists = false
  try {
    await stat(target)
    exists = true
  } catch {
    exists = false
  }
  if (exists) await backup(dir, target)
  const tmp = target + '.' + randomUUID() + '.tmp'
  await writeFile(tmp, JSON.stringify(project, null, 2), 'utf8')
  await rename(tmp, target)
}

export async function uniqueSlug(title: string): Promise<string> {
  const base =
    title
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40) || 'projet'
  const existing = new Set((await listProjects()).map((p) => p.slug))
  let slug = base
  let i = 2
  while (existing.has(slug)) slug = base + '-' + i++
  return slug
}

export async function ensureSeed(): Promise<void> {
  const list = await listProjects()
  if (list.length === 0) await writeProject('exemple', SAMPLE_PROJECT)
}
export async function listBackups(slug: string): Promise<{ id: string; date: string }[]> {
  try {
    const names = await readdir(join(projectsDir, slug, 'backups'))
    return names
      .filter((f) => /^\d+\.json$/.test(f))
      .sort()
      .reverse()
      .map((f) => ({ id: f.slice(0, -5), date: new Date(Number(f.slice(0, -5))).toISOString() }))
  } catch {
    return []
  }
}

export async function restoreBackup(slug: string, id: string): Promise<boolean> {
  if (!/^\d+$/.test(id)) return false
  const bdir = join(projectsDir, slug, 'backups')
  let project: Project
  try {
    const parsed = ProjectSchema.safeParse(JSON.parse(await readFile(join(bdir, id + '.json'), 'utf8')))
    if (!parsed.success) return false
    project = parsed.data
  } catch {
    return false
  }
  await copyFile(projectFile(slug), join(bdir, Date.now() + '.json'))
  await writeProject(slug, project)
  return true
}