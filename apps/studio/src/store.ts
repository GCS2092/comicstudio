import { create } from 'zustand'
import type { Character, Page, Project, RenderMode } from '@comicstudio/engine'

export type SaveStatus = 'saved' | 'dirty' | 'saving' | 'error'
export type Tab = 'page' | 'characters'
export type View = 'write' | 'edit'

function clampSel(p: Project, page: number, panel: number): { page: number; panel: number } {
  const pg = Math.max(0, Math.min(page, p.pages.length - 1))
  const count = p.pages[pg]?.panels.length ?? 1
  return { page: pg, panel: Math.max(0, Math.min(panel, count - 1)) }
}

interface State {
  slug: string | null
  project: Project | null
  past: Project[]
  future: Project[]
  lastKey: string
  lastTime: number
  status: SaveStatus
  page: number
  panel: number
  mode: RenderMode
  tab: Tab
  view: View
  load: (slug: string, project: Project) => void
  commit: (key: string, mutate: (draft: Project) => void) => void
  undo: () => void
  redo: () => void
  select: (page: number, panel?: number) => void
  setMode: (m: RenderMode) => void
  setTab: (t: Tab) => void
  setView: (v: View) => void
  setStatus: (s: SaveStatus) => void
  addPage: () => void
  duplicatePage: () => void
  deletePage: () => void
  movePage: (dir: -1 | 1) => void
  applyGenerated: (newChars: Character[], pages: Page[], replace: boolean) => number
}

export const useStore = create<State>((set, get) => ({
  slug: null,
  project: null,
  past: [],
  future: [],
  lastKey: '',
  lastTime: 0,
  status: 'saved',
  page: 0,
  panel: 0,
  mode: 'color',
  tab: 'page',
  view: 'write',

  load: (slug, project) =>
    set({ slug, project, past: [], future: [], lastKey: '', lastTime: 0, status: 'saved', page: 0, panel: 0 }),

  commit: (key, mutate) => {
    const s = get()
    if (!s.project) return
    const next = structuredClone(s.project)
    mutate(next)
    const now = Date.now()
    const merge = key !== '' && key === s.lastKey && now - s.lastTime < 700
    set({
      project: next,
      past: merge ? s.past : [...s.past, s.project].slice(-100),
      future: [],
      lastKey: key,
      lastTime: now,
      status: 'dirty',
      ...clampSel(next, s.page, s.panel),
    })
  },

  undo: () => {
    const s = get()
    if (!s.project || s.past.length === 0) return
    const prev = s.past[s.past.length - 1]
    set({
      project: prev,
      past: s.past.slice(0, -1),
      future: [s.project, ...s.future],
      lastKey: '',
      status: 'dirty',
      ...clampSel(prev, s.page, s.panel),
    })
  },

  redo: () => {
    const s = get()
    if (!s.project || s.future.length === 0) return
    const nxt = s.future[0]
    set({
      project: nxt,
      past: [...s.past, s.project],
      future: s.future.slice(1),
      lastKey: '',
      status: 'dirty',
      ...clampSel(nxt, s.page, s.panel),
    })
  },

  select: (page, panel = 0) => set({ page, panel }),
  setMode: (mode) => set({ mode }),
  setTab: (tab) => set({ tab }),
  setView: (view) => set({ view }),
  setStatus: (status) => set({ status }),

  addPage: () => {
    const p = get().project
    if (!p) return
    get().commit('', (d) => {
      d.pages.push({
        layout: 'single',
        panels: [{ shot: 'medium', background: 'plain', characters: [], dialogues: [] }],
      })
    })
    set({ page: p.pages.length, panel: 0 })
  },

  duplicatePage: () => {
    const s = get()
    if (!s.project) return
    const i = s.page
    s.commit('', (d) => {
      d.pages.splice(i + 1, 0, structuredClone(d.pages[i]))
    })
    set({ page: i + 1, panel: 0 })
  },

  deletePage: () => {
    const s = get()
    if (!s.project || s.project.pages.length <= 1) return
    const i = s.page
    const len = s.project.pages.length
    s.commit('', (d) => {
      d.pages.splice(i, 1)
    })
    set({ page: Math.max(0, Math.min(i, len - 2)), panel: 0 })
  },

  movePage: (dir) => {
    const s = get()
    if (!s.project) return
    const i = s.page
    const j = i + dir
    if (j < 0 || j >= s.project.pages.length) return
    s.commit('', (d) => {
      const [x] = d.pages.splice(i, 1)
      d.pages.splice(j, 0, x)
    })
    set({ page: j })
  },

  applyGenerated: (newChars, pages, replace) => {
    const s = get()
    if (!s.project || pages.length === 0) return 0
    const start = replace ? 0 : s.project.pages.length
    s.commit('', (d) => {
      d.characters.push(...structuredClone(newChars))
      if (replace) d.pages = structuredClone(pages)
      else d.pages.push(...structuredClone(pages))
    })
    set({ page: start, panel: 0 })
    return start
  },
}))