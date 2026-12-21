import { describe, expect, it } from 'vitest'
import {
  ANALYSIS_JSON_SCHEMA,
  BACKGROUNDS,
  BUBBLE_KINDS,
  EXPRESSIONS,
  POSES,
  PageSchema,
  ProjectSchema,
  SHOTS,
  createEmptyProject,
  normalizeAnalysis,
  paginate,
  quickAnalyze,
  renderPage,
  splitStory,
  splitText,
} from './index'
import type { Panel } from './index'

const LEO = 'L\u00e9o'

function known() {
  return createEmptyProject('T').characters
}

function mk(shot: Panel['shot'] = 'medium'): Panel {
  return { shot, background: 'plain', characters: [], dialogues: [] }
}

function panels(n: number, firstShot: Panel['shot'] = 'medium'): Panel[] {
  return Array.from({ length: n }, (_, i) => mk(i === 0 ? firstShot : 'medium'))
}

describe('decoupage du texte', () => {
  it('coupe un long texte en extraits de taille raisonnable', () => {
    const para = 'Une phrase assez longue pour remplir. '.repeat(3).trim()
    const text = Array.from({ length: 10 }, () => para).join('\n\n')
    const chunks = splitStory(text, 450)
    expect(chunks.length).toBeGreaterThan(1)
    for (const c of chunks) expect(c.length).toBeLessThanOrEqual(450)
  })

  it('coupe un texte de bulle trop long', () => {
    const pieces = splitText('Phrase courte. '.repeat(20), 110)
    expect(pieces.length).toBeGreaterThan(1)
    for (const p of pieces) expect(p.length).toBeLessThanOrEqual(110)
  })

  it('le schema envoye a Ollama reprend exactement le vocabulaire du moteur', () => {
    const items = ANALYSIS_JSON_SCHEMA.properties.panels.items.properties
    expect(items.shot.enum).toEqual([...SHOTS])
    expect(items.background.enum).toEqual([...BACKGROUNDS])
    expect(items.characters.items.properties.expression.enum).toEqual([...EXPRESSIONS])
    expect(items.characters.items.properties.pose.enum).toEqual([...POSES])
    expect(items.dialogues.items.properties.kind.enum).toEqual([...BUBBLE_KINDS])
  })

  it('un ancien projet sans script recoit un script vide', () => {
    expect(ProjectSchema.parse({ title: 'x', characters: [], pages: [] }).script).toBe('')
  })
})

describe('mode rapide', () => {
  it('transforme un recit en cartouches avec decor et expression', () => {
    const raw = quickAnalyze(
      "Pendant que je dormais, j'ai fait un reve dans lequel je me trouvais dans un avion. Soudain, l'avion a commence a perdre de l'altitude.",
      [{ name: 'Perso 1' }],
    )
    expect(raw.panels.length).toBeGreaterThanOrEqual(2)
    expect(raw.panels[0].characters?.[0]?.name).toBe('Perso 1')
    expect(raw.panels.every((p) => (p.dialogues ?? []).some((d) => d.kind === 'caption'))).toBe(true)
    expect(raw.panels[1].characters?.[0]?.expression).toBe('surprise')
  })

  it('regroupe un echange Nom : replique dans une case', () => {
    const raw = quickAnalyze('Mia : Salut ' + LEO + ' !\n' + LEO + ' : Salut Mia !', [{ name: 'Mia' }])
    expect(raw.panels.length).toBe(1)
    expect(raw.panels[0].characters?.map((c) => c.name)).toEqual(['Mia', LEO])
    expect(raw.panels[0].dialogues?.map((d) => d.who)).toEqual(['Mia', LEO])
  })

  it('reconnait pensees et cris', () => {
    const raw = quickAnalyze('Mia : (Hmm...)\nMia : ATTENTION !!!', [{ name: 'Mia' }])
    expect(raw.panels[0].dialogues?.map((d) => d.kind)).toEqual(['thought', 'shout'])
  })

  it('traite "Il dit : ..." comme du texte narratif', () => {
    const raw = quickAnalyze('Il dit : bonjour', [{ name: 'Mia' }])
    expect(raw.panels[0].dialogues?.[0]?.kind).toBe('caption')
  })
})

describe('normalisation', () => {
  it('retrouve un personnage sans tenir compte des accents ni de la casse', () => {
    const chars = known()
    chars.push({ ...chars[0], id: 'leo', name: LEO })
    const res = normalizeAnalysis({ panels: [{ characters: [{ name: 'leo' }, { name: 'L\u00c9O' }] }] }, chars)
    expect(res.newCharacters.length).toBe(0)
    expect(res.panels[0].characters.map((c) => c.id)).toEqual(['leo'])
  })

  it('cree un personnage inconnu et lui rattache ses repliques', () => {
    const res = normalizeAnalysis(
      { panels: [{ characters: [{ name: 'Zoe' }], dialogues: [{ who: 'Zoe', text: 'Salut', kind: 'speech' }] }] },
      known(),
    )
    expect(res.newCharacters.map((c) => c.id)).toEqual(['zoe'])
    expect(res.panels[0].dialogues[0].who).toBe('zoe')
  })

  it('remplace les valeurs inconnues par des valeurs sures', () => {
    const res = normalizeAnalysis(
      {
        panels: [
          {
            shot: 'zoom',
            background: 'moon',
            characters: [{ name: 'Perso 1', pose: 'fly', expression: 'happy' }],
          },
        ],
      },
      known(),
    )
    const p = res.panels[0]
    expect([p.shot, p.background, p.characters[0].pose, p.characters[0].expression]).toEqual([
      'medium',
      'plain',
      'stand',
      'neutral',
    ])
  })

  it('un gros plan a plusieurs personnages devient un plan moyen', () => {
    const res = normalizeAnalysis({ panels: [{ shot: 'close', characters: [{ name: 'Perso 1' }, { name: 'Zoe' }] }] }, known())
    expect(res.panels[0].shot).toBe('medium')
  })

  it('ignore les pronoms et ajoute le heros quand personne n est nomme', () => {
    const res = normalizeAnalysis({ panels: [{ shot: 'medium', characters: [{ name: 'Il' }] }] }, known())
    expect(res.newCharacters.length).toBe(0)
    expect(res.panels[0].characters.map((c) => c.id)).toEqual(['perso-1'])
  })

  it('repartit plus de 3 bulles sur plusieurs cases', () => {
    const dialogues = ['a', 'b', 'c', 'd', 'e'].map((t) => ({ who: 'Perso 1', text: t, kind: 'speech' }))
    const res = normalizeAnalysis({ panels: [{ characters: [{ name: 'Perso 1' }], dialogues }] }, known())
    expect(res.panels.map((p) => p.dialogues.length)).toEqual([3, 2])
  })
})

describe('pages', () => {
  it('repartit les cases de facon equilibree', () => {
    expect(paginate(panels(5)).map((p) => p.panels.length)).toEqual([3, 2])
    expect(paginate(panels(9)).map((p) => p.layout)).toEqual(['strips3', 'strips3', 'strips3'])
    expect(paginate([])).toEqual([])
  })

  it('choisit le modele selon le plan d ouverture', () => {
    expect(paginate(panels(4, 'wide'))[0].layout).toBe('one_two_one')
    expect(paginate(panels(4))[0].layout).toBe('grid2x2')
    expect(paginate(panels(1))[0].layout).toBe('single')
  })
})

describe('de l ecriture aux pages', () => {
  it('produit des pages valides et affichables', () => {
    const project = createEmptyProject('T')
    const story = [
      "Il est tard dans le couloir de l'ecole.",
      "Mia : Tu as vu l'annonce ?",
      'Leo : Non, quelle annonce ?',
      'Mia : On fait une BD !',
      'Le lendemain, dans la rue, Mia sourit.',
      'Leo : (Je me demande si ca va marcher...)',
    ].join('\n')
    const res = normalizeAnalysis(quickAnalyze(story, project.characters), project.characters)
    const pages = paginate(res.panels)
    const chars = [...project.characters, ...res.newCharacters]
    expect(res.newCharacters.map((c) => c.id)).toEqual(['mia', 'leo'])
    expect(pages.length).toBeGreaterThanOrEqual(1)
    for (const pg of pages) {
      expect(() => PageSchema.parse(pg)).not.toThrow()
      expect(renderPage(pg, chars)).not.toMatch(/NaN|undefined/)
    }
  })
})