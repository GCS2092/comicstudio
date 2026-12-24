import { LAYOUTS, LAYOUT_CAPACITY } from '@comicstudio/engine'
import type { Character, Panel } from '@comicstudio/engine'
import { useStore } from '../store'
import { btn, Field, input, Section, Select } from '../ui'
import { L_BACKGROUND, L_BUBBLE, L_EXPRESSION, L_LAYOUT, L_POSE, L_SHOT, L_WEATHER, L_PROP, L_OBJET, L_INTER, opts } from '../labels'

const firstOutfit = (c: Character): string =>
  'default' in c.outfits ? 'default' : (Object.keys(c.outfits)[0] ?? 'default')

export function PanelInspector() {
  const project = useStore((s) => s.project)
  const pageIdx = useStore((s) => s.page)
  const panelIdx = useStore((s) => s.panel)
  const commit = useStore((s) => s.commit)
  const select = useStore((s) => s.select)
  if (!project) return null
  const page = project.pages[pageIdx]
  if (!page) return null
  const panel = page.panels[panelIdx]
  const cap = LAYOUT_CAPACITY[page.layout]

  const editPanel = (key: string, fn: (p: Panel) => void) =>
    commit(key, (d) => {
      const p = d.pages[pageIdx]?.panels[panelIdx]
      if (p) fn(p)
    })

  const addPanel = () => {
    commit('', (d) => {
      d.pages[pageIdx].panels.push({ shot: 'medium', background: 'plain', characters: [], dialogues: [] })
    })
    select(pageIdx, page.panels.length)
  }
  const removePanel = () => {
    if (page.panels.length <= 1) return
    commit('', (d) => {
      d.pages[pageIdx].panels.splice(panelIdx, 1)
    })
    select(pageIdx, Math.max(0, panelIdx - 1))
  }
  const movePanel = (dir: -1 | 1) => {
    const j = panelIdx + dir
    if (j < 0 || j >= page.panels.length) return
    commit('', (d) => {
      const arr = d.pages[pageIdx].panels
      const [x] = arr.splice(panelIdx, 1)
      arr.splice(j, 0, x)
    })
    select(pageIdx, j)
  }
  const moveDialogue = (i: number, dir: -1 | 1) =>
    editPanel('', (p) => {
      const j = i + dir
      if (j < 0 || j >= p.dialogues.length) return
      const [x] = p.dialogues.splice(i, 1)
      p.dialogues.splice(j, 0, x)
    })

  return (
    <div>
      <Section title={'Page ' + (pageIdx + 1)}>
        <Field label="Modèle de page">
          <Select
            value={page.layout}
            options={LAYOUTS.map((l) => ({
              value: l,
              label: L_LAYOUT[l],
              disabled: LAYOUT_CAPACITY[l] < page.panels.length,
            }))}
            onChange={(v) =>
              commit('', (d) => {
                d.pages[pageIdx].layout = v
              })
            }
          />
        </Field>
        <div className="flex flex-wrap gap-2">
          <button className={btn} disabled={page.panels.length >= cap} onClick={addPanel}>
            + Case
          </button>
          <button className={btn} disabled={page.panels.length <= 1} onClick={removePanel}>
            Supprimer la case
          </button>
          <button className={btn} disabled={panelIdx <= 0} onClick={() => movePanel(-1)} title="Case précédente">
            &larr;
          </button>
          <button
            className={btn}
            disabled={panelIdx >= page.panels.length - 1}
            onClick={() => movePanel(1)}
            title="Case suivante"
          >
            &rarr;
          </button>
        </div>
        <p className="text-xs text-gray-500">
          {page.panels.length} / {cap} cases dans ce modèle
        </p>
      </Section>

      {!panel ? null : (
        <>
          <Section title={'Case ' + (panelIdx + 1)}>
            <div className="grid grid-cols-2 gap-2">
              <Field label="Geste à deux">
                <Select
                  value={panel.interaction ?? ''}
                  options={opts(L_INTER)}
                  onChange={(v) =>
                    editPanel('', (p) => {
                      p.interaction = v === '' ? undefined : v
                    })
                  }
                />
              </Field>
              <Field label="Météo">
                <Select
                  value={panel.weather ?? ''}
                  options={opts(L_WEATHER)}
                  onChange={(v) =>
                    editPanel('', (p) => {
                      p.weather = v === '' ? undefined : v
                    })
                  }
                />
              </Field>
              <Field label="Plan">
                <Select
                  value={panel.shot}
                  options={opts(L_SHOT)}
                  onChange={(v) =>
                    editPanel('', (p) => {
                      p.shot = v
                    })
                  }
                />
              </Field>
              <Field label="Décor">
                <Select
                  value={panel.background}
                  options={opts(L_BACKGROUND)}
                  onChange={(v) =>
                    editPanel('', (p) => {
                      p.background = v
                    })
                  }
                />
              </Field>
            </div>
          </Section>

          <Section title="Objets du décor">
            <div className="grid grid-cols-2 gap-1">
              {opts(L_PROP).map((o) => (
                <label key={o.value} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={panel.props?.includes(o.value) ?? false}
                    onChange={(e) => {
                      const on = e.target.checked
                      editPanel('', (p) => {
                        const autres = (p.props ?? []).filter((x) => x !== o.value)
                        p.props = on ? [...autres, o.value] : autres
                      })
                    }}
                  />
                  {o.label}
                </label>
              ))}
            </div>
          </Section>

          <Section title="Personnages dans la case">
            {panel.characters.map((pc, i) => {
              const ch = project.characters.find((c) => c.id === pc.id)
              const outfitKeys = ch ? Object.keys(ch.outfits) : ['default']
              return (
                <div key={i} className="space-y-2 rounded border p-2">
                  <div className="flex items-center justify-between">
                    <strong className="text-sm">{ch ? ch.name || ch.id : pc.id}</strong>
                    <button
                      className={btn}
                      onClick={() =>
                        editPanel('', (p) => {
                          p.characters.splice(i, 1)
                        })
                      }
                    >
                      Retirer
                    </button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Field label="Pose">
                      <Select
                        value={pc.pose}
                        options={opts(L_POSE)}
                        onChange={(v) =>
                          editPanel('', (p) => {
                            p.characters[i].pose = v
                          })
                        }
                      />
                    </Field>
                    <Field label="Expression">
                      <Select
                        value={pc.expression}
                        options={opts(L_EXPRESSION)}
                        onChange={(v) =>
                          editPanel('', (p) => {
                            p.characters[i].expression = v
                          })
                        }
                      />
                    </Field>
                    <Field label="Tenue">
                      <Select
                        value={pc.outfit}
                        options={outfitKeys.map((k) => ({ value: k, label: k }))}
                        onChange={(v) =>
                          editPanel('', (p) => {
                            p.characters[i].outfit = v
                          })
                        }
                      />
                    </Field>
                    <label className="flex items-end gap-2 pb-1 text-sm">
                      <input
                        type="checkbox"
                        checked={pc.flip}
                        onChange={(e) =>
                          editPanel('', (p) => {
                            p.characters[i].flip = e.target.checked
                          })
                        }
                      />
                      Miroir
                    </label>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <Field label="Taille">
                      <input
                        type="range"
                        min={0.5}
                        max={2}
                        step={0.1}
                        value={pc.scale ?? 1}
                        className="w-full"
                        onChange={(e) =>
                          editPanel('scale-' + pageIdx + '-' + panelIdx + '-' + i, (p) => {
                            p.characters[i].scale = Number(e.target.value)
                          })
                        }
                      />
                    </Field>
                    <Field label="Rotation">
                      <input
                        type="range"
                        min={-45}
                        max={45}
                        step={5}
                        value={pc.rotation ?? 0}
                        className="w-full"
                        onChange={(e) =>
                          editPanel('rot-' + pageIdx + '-' + panelIdx + '-' + i, (p) => {
                            p.characters[i].rotation = Number(e.target.value)
                          })
                        }
                      />
                    </Field>
                    <Field label="Profondeur">
                      <input
                        type="range"
                        min={0}
                        max={10}
                        step={1}
                        value={pc.zIndex ?? 0}
                        className="w-full"
                        onChange={(e) =>
                          editPanel('z-' + pageIdx + '-' + panelIdx + '-' + i, (p) => {
                            p.characters[i].zIndex = Number(e.target.value)
                          })
                        }
                      />
                    </Field>
                  </div>
                  <div>
                    <p className="text-sm font-medium">Objets dans cette case</p>
                    <div className="grid grid-cols-2 gap-1">
                      {opts(L_OBJET).map((o) => (
                        <label key={o.value} className="flex items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            checked={pc.accessories?.includes(o.value) ?? false}
                            onChange={(e) => {
                              const on = e.target.checked
                              editPanel('', (p) => {
                                const c = p.characters[i]
                                if (!c) return
                                const autres = (c.accessories ?? []).filter((x) => x !== o.value)
                                c.accessories = on ? [...autres, o.value] : autres
                              })
                            }}
                          />
                          {o.label}
                        </label>
                      ))}
                    </div>
                  </div>
                  <Field label="Position horizontale">
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.01}
                      value={pc.x}
                      className="w-full"
                      onChange={(e) =>
                        editPanel('x-' + pageIdx + '-' + panelIdx + '-' + i, (p) => {
                          p.characters[i].x = Number(e.target.value)
                        })
                      }
                    />
                  </Field>
                </div>
              )
            })}
            <div className="flex flex-wrap gap-2">
              {project.characters.map((c) => (
                <button
                  key={c.id}
                  className={btn}
                  onClick={() =>
                    editPanel('', (p) => {
                      p.characters.push({
                        id: c.id,
                        pose: 'stand',
                        expression: 'neutral',
                        outfit: firstOutfit(c),
                        x: 0.5,
                        flip: false,
                        scale: 1,
                        rotation: 0,
                        zIndex: 0,
                      })
                    })
                  }
                >
                  + {c.name || c.id}
                </button>
              ))}
            </div>
          </Section>

          <Section title="Bulles et textes">
            {panel.dialogues.map((dl, i) => (
              <div key={i} className="space-y-2 rounded border p-2">
                <div className="grid grid-cols-2 gap-2">
                  <Field label="Type">
                    <Select
                      value={dl.kind}
                      options={opts(L_BUBBLE)}
                      onChange={(v) =>
                        editPanel('', (p) => {
                          p.dialogues[i].kind = v
                        })
                      }
                    />
                  </Field>
                  <Field label="Qui parle">
                    <Select
                      value={dl.who ?? ''}
                      options={[
                        { value: '', label: '(personne)' },
                        ...project.characters.map((c) => ({ value: c.id, label: c.name || c.id })),
                      ]}
                      onChange={(v) =>
                        editPanel('', (p) => {
                          p.dialogues[i].who = v === '' ? undefined : v
                        })
                      }
                    />
                  </Field>
                </div>
                <textarea
                  className={input}
                  rows={2}
                  value={dl.text}
                  onChange={(e) =>
                    editPanel('txt-' + pageIdx + '-' + panelIdx + '-' + i, (p) => {
                      p.dialogues[i].text = e.target.value
                    })
                  }
                />
                <div className="flex gap-2">
                  <button className={btn} disabled={i === 0} onClick={() => moveDialogue(i, -1)} title="Monter">
                    &uarr;
                  </button>
                  <button
                    className={btn}
                    disabled={i >= panel.dialogues.length - 1}
                    onClick={() => moveDialogue(i, 1)}
                    title="Descendre"
                  >
                    &darr;
                  </button>
                  <button
                    className={btn}
                    onClick={() =>
                      editPanel('', (p) => {
                        p.dialogues.splice(i, 1)
                      })
                    }
                  >
                    Supprimer
                  </button>
                </div>
              </div>
            ))}
            <button
              className={btn}
              onClick={() =>
                editPanel('', (p) => {
                  p.dialogues.push({ kind: 'speech', text: 'Nouveau texte', who: p.characters[0]?.id })
                })
              }
            >
              + Bulle
            </button>
          </Section>
        </>
      )}
    </div>
  )
}