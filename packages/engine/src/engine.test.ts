import { describe, expect, it } from 'vitest'
import {
  BACKGROUNDS,
  EXPRESSIONS,
  LAYOUTS,
  LAYOUT_CAPACITY,
  POSES,
  PageSchema,
  PanelSchema,
  ProjectSchema,
  SAMPLE_PROJECT,
  SHOTS,
  renderCharacter,
  renderCharacterSheet,
  renderPage,
} from './index'

const mia = SAMPLE_PROJECT.characters[0]
const chars = SAMPLE_PROJECT.characters
const page0 = SAMPLE_PROJECT.pages[0]

function singlePage(panel: unknown) {
  return PageSchema.parse({ layout: 'single', panels: [panel] })
}

describe('schemas', () => {
  it('le projet exemple est valide', () => {
    expect(() => ProjectSchema.parse(SAMPLE_PROJECT)).not.toThrow()
  })

  it('refuse trop de cases pour un modele de page', () => {
    for (const layout of LAYOUTS) {
      const cap = LAYOUT_CAPACITY[layout]
      expect(() => PageSchema.parse({ layout, panels: Array.from({ length: cap }, () => ({})) })).not.toThrow()
      expect(() => PageSchema.parse({ layout, panels: Array.from({ length: cap + 1 }, () => ({})) })).toThrow()
    }
  })
})

describe('rendu', () => {
  it('rend la page exemple en SVG', () => {
    const svg = renderPage(page0, chars)
    expect(svg.startsWith('<svg')).toBe(true)
    expect(svg).toContain('clipPath')
    expect(svg).toContain('Salut Mia')
  })

  it('ne produit ni NaN ni undefined', () => {
    for (const mode of ['color', 'bw'] as const) {
      expect(renderPage(page0, chars, { mode })).not.toMatch(/NaN|undefined/)
    }
  })

  it('le mode noir et blanc ne contient que des gris', () => {
    const svg = renderPage(page0, chars, { mode: 'bw' })
    const colors = svg.match(/#[0-9a-fA-F]{6}/g) ?? []
    expect(colors.length).toBeGreaterThan(10)
    for (const c of colors) {
      expect(c.slice(1, 3).toLowerCase()).toBe(c.slice(3, 5).toLowerCase())
      expect(c.slice(3, 5).toLowerCase()).toBe(c.slice(5, 7).toLowerCase())
    }
  })

  it('echappe le texte des bulles', () => {
    const page = singlePage({
      shot: 'close',
      characters: [{ id: 'mia' }],
      dialogues: [{ who: 'mia', text: '<b> & "x"' }],
    })
    expect(renderPage(page, chars)).toContain('&lt;b&gt; &amp; &quot;x&quot;')
  })

  it('refuse un personnage ou une tenue inconnus', () => {
    expect(() => renderPage(singlePage({ characters: [{ id: 'zzz' }] }), chars)).toThrow()
    expect(() => renderPage(singlePage({ characters: [{ id: 'mia', outfit: 'nope' }] }), chars)).toThrow()
  })

  it('rend toutes les expressions et toutes les poses', () => {
    for (const expression of EXPRESSIONS) {
      for (const pose of POSES) {
        const svg = renderCharacter(mia, { pose, expression, outfit: 'default' }, 'color')
        expect(svg).not.toMatch(/NaN|undefined/)
      }
    }
  })

  it('rend tous les plans et tous les decors', () => {
    for (const shot of SHOTS) {
      for (const background of BACKGROUNDS) {
        const panel = PanelSchema.parse({ shot, background, characters: [{ id: 'mia' }] })
        expect(() => renderPage(singlePage(panel), chars)).not.toThrow()
      }
    }
  })

  it('la fiche personnage liste les expressions et les poses', () => {
    const svg = renderCharacterSheet(mia)
    for (const name of [...EXPRESSIONS, ...POSES]) expect(svg).toContain('>' + name + '<')
  })
})