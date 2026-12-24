import { useMemo, useState } from 'react'
import { renderCharacterSheet } from '@comicstudio/engine'
import type { Character } from '@comicstudio/engine'
import { useStore } from '../store'
import { btn, btnOn, Field, input, Section, Select } from '../ui'
import { L_HAIR, L_PART, opts } from '../labels'

export function CharacterEditor() {
  const project = useStore((s) => s.project)
  const mode = useStore((s) => s.mode)
  const commit = useStore((s) => s.commit)
  const [sel, setSel] = useState(0)
  const [previewOutfit, setPreviewOutfit] = useState('default')
  const [newOutfit, setNewOutfit] = useState('')

  const idx = project ? Math.max(0, Math.min(sel, project.characters.length - 1)) : 0
  const ch = project?.characters[idx]
  const outfitKeys = ch ? Object.keys(ch.outfits) : []
  const outfit = outfitKeys.includes(previewOutfit) ? previewOutfit : (outfitKeys[0] ?? 'default')

  const sheet = useMemo(() => {
    if (!ch) return ''
    try {
      return renderCharacterSheet(ch, mode, outfit)
    } catch {
      return ''
    }
  }, [ch, mode, outfit])

  if (!project || !ch) return null

  const edit = (key: string, fn: (c: Character) => void) =>
    commit(key, (d) => {
      const c = d.characters[idx]
      if (c) fn(c)
    })

  const addCharacter = () => {
    commit('', (d) => {
      const ids = new Set(d.characters.map((c) => c.id))
      let n = d.characters.length + 1
      while (ids.has('perso-' + n)) n++
      d.characters.push({
        id: 'perso-' + n,
        name: 'Perso ' + n,
        skin: '#F2C39B',
        hair: { style: 'short', color: '#3B2A20' },
        blush: false, accessories: [],
        outfits: { default: { top: '#3B7DD8', bottom: '#35455E', shoes: '#FFFFFF' } },
      })
    })
    setSel(project.characters.length)
  }

  const removeCharacter = () => {
    if (project.characters.length <= 1) return
    if (!window.confirm('Supprimer ce personnage et le retirer de toutes les cases ? (Annuler possible)')) return
    const id = ch.id
    commit('', (d) => {
      d.characters.splice(idx, 1)
      for (const pg of d.pages) {
        for (const pn of pg.panels) {
          pn.characters = pn.characters.filter((c) => c.id !== id)
          for (const dl of pn.dialogues) if (dl.who === id) dl.who = undefined
        }
      }
    })
    setSel(Math.max(0, idx - 1))
  }

  const addOutfit = () => {
    const name = newOutfit.trim()
    if (!name || outfitKeys.includes(name)) return
    edit('', (c) => {
      const base = c.outfits[outfitKeys[0]] ?? { top: '#3B7DD8', bottom: '#35455E', shoes: '#FFFFFF' }
      c.outfits[name] = { ...base }
    })
    setNewOutfit('')
    setPreviewOutfit(name)
  }

  const removeOutfit = (k: string) => {
    if (k === 'default') return
    const id = ch.id
    commit('', (d) => {
      const c = d.characters[idx]
      delete c.outfits[k]
      const fallback = Object.keys(c.outfits)[0] ?? 'default'
      for (const pg of d.pages) {
        for (const pn of pg.panels) {
          for (const pc of pn.characters) if (pc.id === id && pc.outfit === k) pc.outfit = fallback
        }
      }
    })
  }

  return (
    <div>
      <Section title="Personnages">
        <div className="flex flex-wrap gap-2">
          {project.characters.map((c, i) => (
            <button key={c.id} className={i === idx ? btnOn : btn} onClick={() => setSel(i)}>
              {c.name || c.id}
            </button>
          ))}
          <button className={btn} onClick={addCharacter}>
            + Nouveau
          </button>
        </div>
      </Section>

      <Section title="Aperçu">
        {outfitKeys.length > 1 ? (
          <Field label="Tenue affichée">
            <Select
              value={outfit}
              options={outfitKeys.map((k) => ({ value: k, label: k }))}
              onChange={(v) => setPreviewOutfit(v)}
            />
          </Field>
        ) : null}
        <div
          className="border bg-white [&>svg]:block [&>svg]:h-auto [&>svg]:w-full"
          dangerouslySetInnerHTML={{ __html: sheet }}
        />
      </Section>

      <Section title="Apparence">
        <Field label="Nom">
          <input
            className={input}
            value={ch.name}
            onChange={(e) =>
              edit('name-' + idx, (c) => {
                c.name = e.target.value
              })
            }
          />
        </Field>
        <div className="grid grid-cols-2 gap-2">
          <Field label="Couleur de peau">
            <input
              type="color"
              className="h-8 w-full"
              value={ch.skin}
              onChange={(e) =>
                edit('skin-' + idx, (c) => {
                  c.skin = e.target.value
                })
              }
            />
          </Field>
          <Field label="Couleur des cheveux">
            <input
              type="color"
              className="h-8 w-full"
              value={ch.hair.color}
              onChange={(e) =>
                edit('hair-' + idx, (c) => {
                  c.hair.color = e.target.value
                })
              }
            />
          </Field>
          <Field label="Coiffure">
            <Select
              value={ch.hair.style}
              options={opts(L_HAIR)}
              onChange={(v) =>
                edit('', (c) => {
                  c.hair.style = v
                })
              }
            />
          </Field>
          <label className="flex items-end gap-2 pb-1 text-sm">
            <input
              type="checkbox"
              checked={ch.blush}
              onChange={(e) =>
                edit('', (c) => {
                  c.blush = e.target.checked
                })
              }
            />
            Joues roses
          </label>
        </div>
      </Section>

      <Section title="Accessoires">
        <div className="grid grid-cols-2 gap-1">
          {([['glasses', 'Lunettes'], ['sunglasses', 'Lunettes de soleil'], ['cap', 'Casquette'], ['headphones', 'Casque audio'], ['watch', 'Montre'], ['backpack', 'Sac à dos'], ['skates', 'Rollers'], ['skateboard', 'Skateboard'], ['phone', 'Téléphone'], ['book', 'Livre'], ['ball', 'Ballon'], ['umbrella', 'Parapluie'], ['scarf', 'Écharpe'], ['handbag', 'Sac à main'], ['earrings', 'Boucles d’oreilles'], ['crown', 'Couronne'], ['beanie', 'Bonnet'], ['hairclip', 'Barrette'], ['mask', 'Masque'], ['necklace', 'Collier'], ['tie', 'Cravate'], ['bowtie', 'Nœud papillon'], ['gloves', 'Gants'], ['boots', 'Bottes'], ['guitar', 'Guitare'], ['cup', 'Tasse'], ['flower', 'Fleur'], ['suitcase', 'Valise'], ['camera', 'Appareil photo'], ['ring', 'Bague'], ['letter', 'Lettre'], ['gift', 'Cadeau'], ['tissue', 'Mouchoir'], ['photo', 'Photo'], ['torn_photo', 'Photo déchirée']] as const).map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={ch.accessories?.includes(key) ?? false}
                onChange={(e) => {
                  const on = e.target.checked
                  edit('', (c) => {
                    const others = (c.accessories ?? []).filter((x) => x !== key)
                    c.accessories = on ? [...others, key] : others
                  })
                }}
              />
              {label}
            </label>
          ))}
        </div>
      </Section>

      <Section title="Tenues">
        {outfitKeys.map((k) => (
          <div key={k} className="rounded border p-2">
            <div className="mb-1 flex items-center justify-between text-sm font-medium">
              <span>{k}</span>
              <button className={btn} disabled={k === 'default'} onClick={() => removeOutfit(k)}>
                Supprimer
              </button>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['top', 'bottom', 'shoes'] as const).map((part) => (
                <Field key={part} label={L_PART[part]}>
                  <input
                    type="color"
                    className="h-8 w-full"
                    value={ch.outfits[k][part]}
                    onChange={(e) =>
                      edit('o-' + idx + '-' + k + '-' + part, (c) => {
                        c.outfits[k][part] = e.target.value
                      })
                    }
                  />
                </Field>
              ))}
            </div>
          </div>
        ))}
        <div className="flex gap-2">
          <input
            className={input}
            placeholder="Nom de la nouvelle tenue"
            value={newOutfit}
            onChange={(e) => setNewOutfit(e.target.value)}
          />
          <button className={btn} onClick={addOutfit}>
            Ajouter
          </button>
        </div>
      </Section>

      <Section title="Zone sensible">
        <button className={btn} disabled={project.characters.length <= 1} onClick={removeCharacter}>
          Supprimer ce personnage
        </button>
      </Section>
    </div>
  )
}