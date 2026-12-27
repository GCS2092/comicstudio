export const ENGINE_VERSION = '0.3.0'

export * from './schema'
export { tone } from './color'
export { renderCharacter } from './character'
export type { CharacterState } from './character'
export { renderBackground } from './background'
export { renderPanel } from './panel'
export { renderPage, layoutRects, PAGE_W, PAGE_H } from './page'
export { renderCharacterSheet } from './sheet'
export { SAMPLE_PROJECT } from './sample'
export { createEmptyProject } from './starter'
export {
  ANALYSIS_JSON_SCHEMA,
  fold,
  layoutFor,
  normalizeAnalysis,
  paginate,
  quickAnalyze,
  splitStory,
  splitText,
} from './analysis'
export type { NormalizeResult, RawAnalysis, RawPanel } from './analysis'
export * from './ambiances'
