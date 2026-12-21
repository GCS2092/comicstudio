import type { RenderMode } from './schema'

export const INK = '#3A2A22'
export const FONT = "'Comic Neue', 'Comic Sans MS', sans-serif"

export function tone(hex: string, mode: RenderMode): string {
  if (mode === 'color') return hex
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  const l = Math.round(0.299 * r + 0.587 * g + 0.114 * b)
  const h = l.toString(16).padStart(2, '0')
  return '#' + h + h + h
}

export function esc(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function n(v: number): number {
  return Math.round(v * 10) / 10
}

export function r3(v: number): number {
  return Math.round(v * 1000) / 1000
}

export function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v))
}