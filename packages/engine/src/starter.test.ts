import { describe, expect, it } from 'vitest'
import { PageSchema, ProjectSchema, createEmptyProject, renderPage } from './index'

describe('projet de depart', () => {
  it('cree un projet vide valide et affichable', () => {
    const p = createEmptyProject('Mon histoire')
    expect(() => ProjectSchema.parse(p)).not.toThrow()
    expect(renderPage(p.pages[0], p.characters)).toContain('<svg')
  })

  it('ignore une bulle dont le texte est vide', () => {
    const p = createEmptyProject('Test')
    const page = PageSchema.parse({
      layout: 'single',
      panels: [{ characters: [{ id: 'perso-1' }], dialogues: [{ who: 'perso-1', text: '' }] }],
    })
    expect(renderPage(page, p.characters)).not.toContain('<text')
  })

  it('accepte un titre et un nom vides (champs en cours de saisie)', () => {
    const p = createEmptyProject('Test')
    p.title = ''
    p.characters[0].name = ''
    expect(() => ProjectSchema.parse(p)).not.toThrow()
  })
})