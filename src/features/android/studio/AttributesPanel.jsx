// Okno Attributes: te same części, kolejność pozycji i edytory co w Android Studio.
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { TEXT_ROWS, allAttributes, commonAttributes, isKind, layoutRows, shortTag, specOf } from './layoutInfo.js'
import { Draft, cleanup, disconnect, idOf, isConstraintLayout, isGuideline } from './designModel.js'
import { attrOf, cssOf, drawableOf } from './resources.js'
import { Drawable } from './AndroidView.jsx'
import ResourcePicker, { resourceTypes } from './ResourcePicker.jsx'

const STATE_KEY = 'android-attributes-v1'
const read = () => { try { return JSON.parse(localStorage.getItem(STATE_KEY)) || {} } catch { return {} } }
const local = (full) => full.slice(full.indexOf(':') + 1)
const SIZES = ['8sp', '10sp', '12sp', '14sp', '16sp', '20sp', '24sp', '34sp', '48sp', '60sp', '96sp']
const FONTS = ['sans-serif-thin', 'sans-serif-light', 'sans-serif', 'sans-serif-medium', 'sans-serif-black', 'sans-serif-condensed-light', 'sans-serif-condensed', 'sans-serif-condensed-medium', 'serif', 'serif-monospace', 'monospace', 'casual', 'cursive', 'sans-serif-smallcaps']
const APPEARANCES = ['Body1', 'Body2', 'Display1', 'Display2', 'Display3', 'Display4', 'Large', 'Medium', 'Small']
const STYLES = { Button: ['Widget.Material3.Button', 'Widget.Material3.Button.OutlinedButton', 'Widget.Material3.Button.TextButton', 'Widget.Material3.Button.TonalButton', 'Widget.Material3.Button.ElevatedButton'], ProgressBar: ['?android:attr/progressBarStyle', '?android:attr/progressBarStyleHorizontal', '?android:attr/progressBarStyleSmall', '?android:attr/progressBarStyleLarge'], SeekBar: ['Widget.AppCompat.SeekBar', 'Widget.AppCompat.SeekBar.Discrete'], TextInputLayout: ['Widget.Material3.TextInputLayout.OutlinedBox', 'Widget.Material3.TextInputLayout.FilledBox'], RatingBar: ['?android:attr/ratingBarStyle', '?android:attr/ratingBarStyleIndicator', '?android:attr/ratingBarStyleSmall'] }
const TRANSFORMS = ['rotation', 'rotationX', 'rotationY', 'scaleX', 'scaleY', 'translationX', 'translationY', 'translationZ', 'alpha'].map((name) => `android:${name}`)
const MARGINS = ['0', '8', '16', '24', '32']

// Lista pod polem: wszystkie wartości naraz, bez zawężania do wpisanego tekstu. Jest przyklejona do okna, więc panel jej nie przycina.
export function Combo({ label, value, options, placeholder = '', onChange, plain = false, small = false, swatch = null, browse = null }) {
  const [draft, setDraft] = useState(value ?? '')
  const [open, setOpen] = useState(null)
  const [mark, setMark] = useState(-1)
  const own = useRef(null)
  const list = useRef(null)
  useEffect(() => setDraft(value ?? ''), [value])
  const names = options?.map((entry) => typeof entry === 'string' ? { value: entry, label: entry } : entry) || []
  const commit = (next) => { if (next !== (value ?? '')) onChange(next === '' ? null : next) }
  const show = () => { const box = own.current.getBoundingClientRect(); const room = window.innerHeight - box.bottom; setMark(names.findIndex((entry) => entry.value === value)); setOpen({ left: Math.min(box.left, window.innerWidth - Math.max(box.width, 150) - 8), width: Math.max(box.width, 150), ...(room < 240 && box.top > room ? { bottom: window.innerHeight - box.top } : { top: box.bottom }) }) }
  useEffect(() => { if (!open) return undefined; const close = (event) => { if (event.type === 'scroll' ? !list.current?.contains(event.target) : !own.current?.contains(event.target) && !list.current?.contains(event.target)) setOpen(null) }; window.addEventListener('pointerdown', close, true); window.addEventListener('scroll', close, true); return () => { window.removeEventListener('pointerdown', close, true); window.removeEventListener('scroll', close, true) } }, [open])
  useEffect(() => { if (open && mark >= 0) list.current?.children[mark]?.scrollIntoView({ block: 'nearest' }) }, [open, mark])
  const choose = (entry) => { setOpen(null); if (entry.run) entry.run(); else if (!entry.head) { setDraft(entry.value); commit(entry.value) } }
  const keys = (event) => {
    event.stopPropagation()
    if (event.key === 'Enter') { event.preventDefault(); if (open && mark >= 0) choose(names[mark]); else { commit(draft); setOpen(null) } }
    if (event.key === 'Escape') { if (open) setOpen(null); else setDraft(value ?? '') }
    if ((event.key === 'ArrowDown' || event.key === 'ArrowUp') && names.length) { event.preventDefault(); if (!open) show(); else setMark((current) => (current + (event.key === 'ArrowDown' ? 1 : names.length - 1)) % names.length) }
  }
  return <span ref={own} className={`as-combo ${small ? 'as-small' : ''}`}>{swatch}<input aria-label={label} role={names.length ? 'combobox' : undefined} aria-expanded={names.length ? Boolean(open) : undefined} value={draft} placeholder={placeholder} spellCheck={false} readOnly={plain} onClick={() => { if (plain) show() }} onChange={(event) => { setDraft(event.target.value); setMark(-1) }} onBlur={() => { if (!open) commit(draft) }} onKeyDown={keys} />{names.length > 0 && <button type="button" tabIndex={-1} className="as-combo-open" aria-label={`Wartości: ${label}`} onClick={() => open ? setOpen(null) : show()}>▾</button>}{browse && <button type="button" className="as-browse" title="Pick a Resource: wybierz zasób" aria-label={`Wybierz zasób: ${label}`} onClick={browse}>▯</button>}
    {open && <ul ref={list} className="as-combo-list" role="listbox" style={open}>{names.map((entry, index) => <li key={`${entry.label}-${index}`}><button type="button" role="option" aria-selected={index === mark} tabIndex={-1} disabled={entry.head} onPointerDown={(event) => event.preventDefault()} onClick={() => choose(entry)}>{entry.label || ' '}</button></li>)}</ul>}</span>
}
// Pole logiczne: brak wartości, tak albo nie. W Declared i Transforms tylko dwa stany.
function ThreeState({ label, value, onChange, two }) {
  if (value && !/^(true|false)$/.test(value)) return <Combo label={label} value={value} onChange={onChange} />
  const next = value === undefined ? 'true' : value === 'true' ? 'false' : two ? 'true' : null
  return <button type="button" role="checkbox" aria-label={label} aria-checked={value === undefined ? 'mixed' : value === 'true'} className="as-three" title={value === undefined ? 'Nie ustawiono' : value} onClick={() => onChange(next)}>{value === undefined ? '−' : value === 'true' ? '✓' : ''}</button>
}

const LETTERS = { bold: ['B', 'Bold: pogrubienie'], italic: ['I', 'Italics: pochylenie'], caps: ['AA', 'All Caps: wielkie litery'] }
const ALIGN = [['viewStart', 'Align Start of View', 'M3 4v16M7 7h9M7 12h6M7 17h9'], ['textStart', 'Align Start of Text', 'M4 6h14M4 10h9M4 14h14M4 18h9'], ['center', 'Align Center', 'M5 6h14M8 10h8M5 14h14M8 18h8'], ['textEnd', 'Align End of Text', 'M6 6h14M11 10h9M6 14h14M11 18h9'], ['viewEnd', 'Align End of View', 'M21 4v16M8 7h9M11 12h6M8 17h9']]

function Section({ id, title, start = true, state, setState, actions, children, always = false }) {
  const open = always || (state[id] ?? start)
  return <section className="as-section"><header><button type="button" aria-expanded={open} onClick={() => setState(id, !open)}><i className={`as-caret ${open ? 'as-open' : ''}`}>▸</i>{title}</button>{open && actions}</header>{open && children}</section>
}

// Kwadrat ograniczeń: marginesy boków, sposób ustalania rozmiaru, przesunięcie (bias), proporcje i linia bazowa.
function ConstraintWidget({ node, box, onChange, onAttach, pickDimension, remembered }) {
  const draft = () => new Draft(node, box)
  const now = draft()
  const sizeOf = (name) => { const value = attrOf(node, `android:${name}`); return value === 'wrap_content' ? 'wrap' : /^0(dp|dip|px)?$/.test(value || '') ? 'match' : 'fixed' }
  const cycle = (name, size) => { const value = attrOf(node, `android:${name}`); if (sizeOf(name) === 'fixed' && /dp$/.test(value || '')) remembered.current.set(`${node.start}${name}`, value); const next = { fixed: '0dp', match: 'wrap_content', wrap: remembered.current.get(`${node.start}${name}`) || `${Math.round(size)}dp` }[sizeOf(name)]; onChange({ [name]: next }) }
  const ratio = attrOf(node, 'app:layout_constraintDimensionRatio')
  const flexible = sizeOf('layout_width') === 'match' || sizeOf('layout_height') === 'match'
  const SIDE = { start: 'Left Margin', end: 'Right Margin', top: 'Top Margin', bottom: 'Bottom Margin' }
  const side = (name) => {
    const link = now.link(name)
    const both = now.link({ start: 'end', end: 'start', top: 'bottom', bottom: 'top' }[name])
    const raw = { start: 'layout_marginStart', end: 'layout_marginEnd', top: 'layout_marginTop', bottom: 'layout_marginBottom' }[name]
    const value = attrOf(node, `android:${raw}`)
    const set = (next) => { const text = next === null ? '0' : String(next).trim(); const change = draft(); change.setMargin(name, /^@/.test(text) ? text : Number.parseInt(text, 10) || null); onChange(cleanup(change).values) }
    return <div key={name} className={`as-side as-side-${name} ${both ? 'as-spring' : ''}`}>{link ? <><i aria-hidden="true" /><button type="button" className="as-kill" title={`Usuń połączenie: ${name} → ${link.target}`} aria-label={`Usuń połączenie: ${name}`} onClick={() => onChange(disconnect(node, box, name))} /><Combo small label={SIDE[name]} value={/^@/.test(value || '') ? value : String(Math.round(now.margin(name)))} options={[...MARGINS, { label: '@ ...', value: '@', run: () => pickDimension(value, set) }]} onChange={set} /></> : <button type="button" className="as-plus" title={`Połącz bok ${name} z najbliższym widokiem`} aria-label={`Dodaj połączenie: ${name}`} onClick={() => onAttach(name)}>+</button>}</div>
  }
  const mode = { wrap: ['Wrap Content', 'M2 4l5 5-5 5M8 4l5 5-5 5M14 4l5 5-5 5'], match: ['Match Constraints', 'M1 9h3l2-6 3 12 3-12 3 12 2-6h3'], fixed: ['Fixed', 'M2 3v12M18 3v12M2 9h16'] }
  const glyph = (name, flip) => <svg viewBox="0 0 20 18" aria-hidden="true" style={flip ? { transform: flip } : undefined}><path d={mode[name][1]} /></svg>
  const bias = (axis) => { const enabled = axis === 'h' ? now.has('start') && now.has('end') : now.has('top') && now.has('bottom'); const name = axis === 'h' ? 'app:layout_constraintHorizontal_bias' : 'app:layout_constraintVertical_bias'; const value = Math.round((Number(attrOf(node, name)) || (attrOf(node, name) ? 0 : 0.5)) * 100); const set = (next) => onChange({ [name]: next === 50 ? null : String(next / 100) }); return <Bias key={axis} axis={axis} enabled={enabled} value={value} onChange={set} /> }
  const width = sizeOf('layout_width'); const height = sizeOf('layout_height')
  return <div className="as-constraint" role="group" aria-label="Constraint Widget">
    <div className="as-constraint-box">{['top', 'start', 'end', 'bottom'].map(side)}
      <div className="as-square">
        {flexible && <button type="button" className="as-ratio" aria-pressed={Boolean(ratio)} title="Toggle Aspect Ratio Constraint: stałe proporcje" aria-label="Proporcje" onClick={() => onChange({ layout_constraintDimensionRatio: ratio ? null : '1:1' })} />}
        <button type="button" className="as-mode as-mode-v" title={`layout_height: ${mode[height][0]}. Kliknij, aby zmienić`} aria-label={`Wysokość: ${mode[height][0]}`} onClick={() => cycle('layout_height', box.h)}>{glyph(height, 'rotate(90deg)')}{glyph(height, height === 'wrap' ? 'rotate(-90deg)' : 'rotate(90deg)')}</button>
        <button type="button" className="as-mode as-mode-h" title={`layout_width: ${mode[width][0]}. Kliknij, aby zmienić`} aria-label={`Szerokość: ${mode[width][0]}`} onClick={() => cycle('layout_width', box.w)}>{glyph(width)}{glyph(width, width === 'wrap' ? 'scaleX(-1)' : undefined)}</button>
      </div>
      {now.has('baseline') && <button type="button" className="as-baseline-kill" title="Usuń połączenie linii bazowej" aria-label="Usuń połączenie linii bazowej" onClick={() => onChange(disconnect(node, box, 'baseline'))} />}
      {bias('v')}</div>
    {bias('h')}
    {ratio && <label className="as-ratio-text">ratio<Combo small label="ratio" value={ratio} onChange={(next) => onChange({ layout_constraintDimensionRatio: next })} /></label>}
  </div>
}
function Bias({ axis, enabled, value, onChange }) {
  const [draft, setDraft] = useState(null)
  const shown = draft ?? value
  const finish = () => { if (draft !== null && draft !== value) onChange(draft); setDraft(null) }
  return <label className={`as-bias as-bias-${axis}`} title="Dwukrotne kliknięcie ustawia 50"><input type="range" min="0" max="100" disabled={!enabled} value={shown} aria-label={axis === 'h' ? 'Horizontal Bias' : 'Vertical Bias'} onChange={(event) => setDraft(Number(event.target.value))} onPointerUp={finish} onKeyUp={finish} onBlur={finish} onDoubleClick={() => { setDraft(null); onChange(50) }} /><output>{enabled ? shown : ''}</output></label>
}
const CONSTRAINT_ROWS = [['Start → StartOf', 'Start_toStartOf', 'Start'], ['Start → EndOf', 'Start_toEndOf', 'Start'], ['End → StartOf', 'End_toStartOf', 'End'], ['End → EndOf', 'End_toEndOf', 'End'], ['Left → LeftOf', 'Left_toLeftOf', 'Left'], ['Left → RightOf', 'Left_toRightOf', 'Left'], ['Right → LeftOf', 'Right_toLeftOf', 'Right'], ['Right → RightOf', 'Right_toRightOf', 'Right'], ['Top → TopOf', 'Top_toTopOf', 'Top'], ['Top → BottomOf', 'Top_toBottomOf', 'Top'], ['Bottom → TopOf', 'Bottom_toTopOf', 'Bottom'], ['Bottom → BottomOf', 'Bottom_toBottomOf', 'Bottom'], ['Baseline → BaselineOf', 'Baseline_toBaselineOf', null]].map(([title, name, margin]) => ({ title, name: `app:layout_constraint${name}`, margin }))
const VALUE_ROWS = [['Vertical Bias', 'layout_constraintVertical_bias'], ['Horizontal Bias', 'layout_constraintHorizontal_bias'], ['Dimension Ratio', 'layout_constraintDimensionRatio'], ['Constraint Circle', 'layout_constraintCircle'], ['Guideline Begin', 'layout_constraintGuide_begin'], ['Guideline End', 'layout_constraintGuide_end'], ['Guideline %', 'layout_constraintGuide_percent'], ['Orientation', 'android:orientation'], ['Constraint Width', 'layout_constrainedWidth'], ['Constraint Width Default', 'layout_constraintWidth_default'], ['Constraint Width Min', 'layout_constraintWidth_min'], ['Constraint Width Max', 'layout_constraintWidth_max'], ['Constraint Width Percent', 'layout_constraintWidth_percent'], ['Constraint Width Weight', 'layout_constraintHorizontal_weight'], ['Min Width', 'android:minWidth'], ['Max Width', 'android:maxWidth'], ['Constraint Height', 'layout_constrainedHeight'], ['Constraint Height Default', 'layout_constraintHeight_default'], ['Constraint Height Min', 'layout_constraintHeight_min'], ['Constraint Height Max', 'layout_constraintHeight_max'], ['Constraint Height Percent', 'layout_constraintHeight_percent'], ['Constraint Height Weight', 'layout_constraintVertical_weight'], ['Min Height', 'android:minHeight'], ['Max Height', 'android:maxHeight'], ['Horizontal Chain Style', 'layout_constraintHorizontal_chainStyle'], ['Vertical Chain Style', 'layout_constraintVertical_chainStyle'], ['Barrier Allows Gone Widgets', 'barrierAllowsGoneWidgets'], ['Constraint Referenced Ids', 'constraint_referenced_ids'], ['Barrier Direction', 'barrierDirection']].map(([title, name]) => ({ title, name: name.includes(':') ? name : `app:${name}` }))
export const SIDE_OF = (name) => ({ Start: 'start', Left: 'start', End: 'end', Right: 'end', Top: 'top', Bottom: 'bottom', Baseline: 'baseline' }[/layout_constraint(Start|Left|End|Right|Top|Bottom|Baseline)_to/.exec(name)?.[1]] || null)
function ConstraintList({ node, box, state, setState, chosen, setChosen, onChange }) {
  const items = [...CONSTRAINT_ROWS, ...VALUE_ROWS].filter((entry) => attrOf(node, entry.name))
  const draft = new Draft(node, box)
  const plain = isGuideline(node) || /^(Barrier|Group)$/.test(shortTag(node.name))
  const warnings = plain ? [] : [!draft.has('start') && !draft.has('end') && 'Not Horizontally Constrained', !draft.has('top') && !draft.has('bottom') && !draft.has('baseline') && 'Not Vertically Constrained', CONSTRAINT_ROWS.some((row, index) => index % 2 === 0 && CONSTRAINT_ROWS[index + 1]?.margin === row.margin && attrOf(node, row.name) && attrOf(node, CONSTRAINT_ROWS[index + 1].name)) && 'Over Constrained'].filter(Boolean)
  const side = chosen?.side
  const open = state.constraints ?? false
  const shown = open || Boolean(side)
  const remove = (entry) => { const own = SIDE_OF(entry.name); onChange(own ? disconnect(node, box, own) : { [entry.name]: null }); setChosen(null) }
  return <div className="as-constraint-list"><button type="button" className={`as-constraint-title ${!shown && warnings.length ? 'as-wavy' : ''}`} aria-expanded={shown} onClick={() => { setState('constraints', !shown); setChosen(null) }}><i className={`as-caret ${shown ? 'as-open' : ''}`}>▸</i><span>Constraints</span>{!shown && <small>({items.length})</small>}</button>
    {shown && <ul>{items.map((entry) => { const target = entry.margin !== undefined; const own = SIDE_OF(entry.name); const value = attrOf(node, entry.name); return <li key={entry.name}><button type="button" aria-pressed={Boolean(own) && own === side} title="Delete usuwa tę pozycję" onClick={() => setChosen(own ? { side: own } : null)} onKeyDown={(event) => { if (event.key === 'Delete' || event.key === 'Backspace') { event.preventDefault(); remove(entry) } if (event.key === 'Escape') setChosen(null) }}><span>{entry.title}</span>{target ? <><b>{value.replace(/^@\+?id\//, '')}</b>{entry.margin && <small>({attrOf(node, 'android:layout_margin') || attrOf(node, `android:layout_margin${entry.margin}`) || '0dp'})</small>}</> : <small>({value})</small>}</button></li> })}{warnings.map((text) => <li key={text} className="as-missing" title={text === 'Over Constrained' ? 'Bok ma dwa połączenia naraz.' : 'Widok ma tylko położenie w edytorze. Po uruchomieniu trafi do krawędzi, dopóki nie dodasz ograniczeń.'}><b>●</b>{text}</li>)}</ul>}</div>
}

const cells = (value) => value ?? '?'
export default function Attributes({ nodes, text, res, host, files, boxOf, constraint, setConstraint, onChange, onAttach }) {
  const [state, setAll] = useState(read)
  const [query, setQuery] = useState('')
  const [picker, setPicker] = useState(null)
  const [chosen, setChosen] = useState(null)
  const [fresh, setFresh] = useState(null)
  const remembered = useRef(new Map())
  const setState = (key, value) => setAll((current) => { const next = { ...current, [key]: value }; try { localStorage.setItem(STATE_KEY, JSON.stringify(next)) } catch { /* Brak miejsca nie przeszkadza w pracy. */ } return next })
  const [node] = nodes
  const tag = node?.name || ''
  const parent = node?.parent?.name || ''
  useEffect(() => { setFresh(null); setChosen(null) }, [node?.start, tag])
  const all = useMemo(() => { if (!tag) return []; const lists = [...new Map(nodes.map((entry) => [`${entry.name} ${entry.parent?.name || ''}`, entry])).values()].map((entry) => allAttributes(entry.name, entry.parent?.name || '')); return lists[0].filter((full) => lists.every((list) => list.includes(full))) }, [tag, parent, nodes.length]) // eslint-disable-line react-hooks/exhaustive-deps -- lista zależy od znaczników
  const known = useMemo(() => new Set(all), [all])
  const methods = useMemo(() => files.filter((file) => file.name.endsWith('.kt')).flatMap((file) => { const list = [...file.content.matchAll(/fun\s+(\w+)\s*\(\s*\w+\s*:\s*View\s*\)/g)].map((match) => match[1]); return list.length ? [{ label: file.name.split('/').at(-1).replace('.kt', ''), value: '', head: true }, ...list] : [] }), [files])
  if (!node) return <section className="as-attributes" aria-label="Attributes"><header><b>Attributes</b></header><div className="as-nothing"><p>No component selected.</p><p>Select a component in the Component Tree or on the Design Surface.</p></div></section>

  const box = boxOf(node) || { x: 0, y: 0, w: 0, h: 0 }
  const valueOf = (full) => { const first = attrOf(node, full); return nodes.every((entry) => attrOf(entry, full) === first) ? first : undefined }
  const change = (values) => onChange(values)
  const set = (full) => (value) => change({ [full]: value && /^android:(textSize)$/.test(full) && /^[\d.]+$/.test(value) ? `${value}sp` : value && specOf(full)?.types.join() === 'dimension' && /^-?[\d.]+$/.test(value) ? `${value}dp` : value })
  const ids = [...new Set([...text.matchAll(/android:id="@\+id\/([\w.]+)"/g)].map((match) => match[1]))].filter((name) => name !== idOf(node))
  const view = nodes.length === 1 ? boxOf(node)?.view : null
  const hintOf = (name) => view && { textSize: view.n.textSize && `${view.n.textSize}sp`, visibility: 'visible', orientation: view.n.orientation, scaleType: view.n.scaleType && view.n.scaleType.toLowerCase().replace(/_(\w)/g, (_, char) => char.toUpperCase()), max: view.n.max !== undefined && String(view.n.max), progress: view.n.progress !== undefined && String(view.n.progress) }[name] || ''
  const optionsFor = (full) => {
    const name = local(full)
    const spec = specOf(full)
    if (name === 'layout_width' || name === 'layout_height') return isConstraintLayout(node.parent) ? [{ value: '0dp', label: '0dp (match constraint)' }, 'wrap_content'] : ['match_parent', 'wrap_content']
    if (name === 'dropDownWidth' || name === 'dropDownHeight') return ['match_parent', 'wrap_content']
    if (name === 'textSize' || name === 'lineSpacingExtra') return SIZES
    if (name === 'fontFamily') return FONTS
    if (name === 'typeface') return ['normal', 'sans', 'serif', 'monospace']
    if (/(textAppearance|TextAppearance)$/.test(name)) return APPEARANCES.map((entry) => ({ label: entry, value: `@style/TextAppearance.AppCompat.${entry}` }))
    if (name === 'style') return [...[...res.values.style.keys()].filter((entry) => !/^(Theme|Base)\./.test(entry)).map((entry) => `@style/${entry}`), ...(STYLES[shortTag(tag)] || []).map((entry) => ({ label: entry.replace(/^\?android:attr\//, ''), value: entry[0] === '?' ? entry : `@style/${entry}` }))]
    if (name === 'onClick') return methods
    if (/^layout_constraint\w+_to\w+Of$|^layout_constraintCircle$/.test(name)) return [...ids.map((entry) => ({ label: entry, value: `@+id/${entry}` })), 'parent']
    if (/^(layout_(below|above|alignBaseline|toStartOf|toEndOf|toLeftOf|toRightOf|alignStart|alignEnd|alignLeft|alignRight|alignTop|alignBottom|anchor)|checkedButton|labelFor|nextFocus\w*|accessibilityTraversal\w*)$/.test(name)) return ids.map((entry) => ({ label: entry, value: `@id/${entry}` }))
    if (spec?.types.includes('enum') && spec.values) return spec.values
    return null
  }
  const pick = (full, value) => setPicker({ types: resourceTypes(full, specOf(full)), value, done: set(full) })
  const editor = (full, two = false) => {
    const value = valueOf(full)
    const spec = specOf(full)
    const name = local(full)
    if (name === 'id') return <Combo label="id" value={value?.replace(/^@\+?id\//, '')} onChange={(next) => change({ id: next ? `@+id/${next.replace(/^@\+?id\//, '').replace(/\W/g, '_')}` : null })} />
    if (spec?.types.includes('boolean') && spec.types.length === 1) return <ThreeState label={full} value={value} two={two} onChange={set(full)} />
    const types = resourceTypes(full, spec)
    const color = types.includes('color') ? res.color(value) : null
    const art = types.includes('drawable') && value && color === null ? drawableOf(res, value) : null
    const swatch = types.includes('color') || types.includes('drawable') ? <button type="button" className="as-swatch" tabIndex={-1} aria-label={`Wybierz: ${full}`} style={color === null ? undefined : { background: cssOf(color) }} onClick={() => pick(full, value)}>{art && <Drawable drawable={art} fit="FIT_CENTER" />}</button> : null
    return <Combo label={full} value={value} placeholder={hintOf(name)} options={optionsFor(full)} onChange={set(full)} swatch={swatch} browse={types.length ? () => pick(full, value) : null} />
  }
  const label = (full) => <span title={full}>{full.startsWith('tools:') && <i className="as-tools" title="tools: widoczne tylko w edytorze">🔧</i>}{local(full)}</span>
  // Atrybut z flagami rozwija się do listy pól wyboru.
  const flags = (full, key, level) => {
    const spec = specOf(full)
    const parts = new Set((valueOf(full) || '').split('|').filter(Boolean))
    const open = state[key]
    return <React.Fragment key={key}><div className={`as-attribute as-level-${level} ${valueOf(full) === undefined ? '' : 'as-set'}`}><span title={full}><button type="button" className="as-flag-open" aria-expanded={Boolean(open)} aria-label={`Rozwiń ${full}`} onClick={() => setState(key, !open)}><i className={`as-caret ${open ? 'as-open' : ''}`}>▸</i></button>{local(full)}</span><Combo label={full} value={valueOf(full)} onChange={set(full)} /></div>{open && <div className="as-flags">{spec.values.map((name) => <label key={name}><input type="checkbox" checked={parts.has(name)} onChange={(event) => { const next = new Set(parts); if (event.target.checked) next.add(name); else next.delete(name); set(full)(spec.values.filter((entry) => next.has(entry)).join('|') || null) }} />{name}</label>)}</div>}</React.Fragment>
  }
  const row = (full, { two = false, key = full, level = 0 } = {}) => {
    const spec = specOf(full)
    if (spec?.types.includes('flags') && spec.values) return flags(full, `flags.${key}`, level)
    return <div key={key} className={`as-attribute as-level-${level} ${valueOf(full) === undefined ? '' : 'as-set'}`}>{label(full)}{editor(full, two)}</div>
  }
  const styleParts = new Set((valueOf('android:textStyle') || '').split('|').filter((entry) => entry && entry !== 'normal'))
  const textRow = (name) => {
    if (name === 'textStyle') return <div key={name} className={`as-attribute as-level-1 ${valueOf('android:textStyle') === undefined ? '' : 'as-set'}`}><span title="android:textStyle">textStyle</span><span className="as-toggles">{['bold', 'italic'].map((entry) => <button type="button" key={entry} className={`as-letter-${entry}`} title={LETTERS[entry][1]} aria-label={LETTERS[entry][1]} aria-pressed={styleParts.has(entry)} onClick={() => { const next = new Set(styleParts); if (next.has(entry)) next.delete(entry); else next.add(entry); change({ textStyle: ['bold', 'italic'].filter((part) => next.has(part)).join('|') || null }) }}>{LETTERS[entry][0]}</button>)}<button type="button" title={LETTERS.caps[1]} aria-label={LETTERS.caps[1]} aria-pressed={valueOf('android:textAllCaps') === 'true'} onClick={() => change({ textAllCaps: valueOf('android:textAllCaps') === 'true' ? null : 'true' })}>AA</button></span></div>
    if (name === 'textAlignment') return <div key={name} className={`as-attribute as-level-1 ${valueOf('android:textAlignment') === undefined ? '' : 'as-set'}`}><span title="android:textAlignment">textAlignment</span><span className="as-toggles">{ALIGN.map(([value, title, path]) => <button type="button" key={value} title={title} aria-label={title} aria-pressed={valueOf('android:textAlignment') === value} onClick={() => change({ textAlignment: valueOf('android:textAlignment') === value ? null : value })}><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d={path} /></svg></button>)}</span></div>
    return row(`android:${name}`, { key: `text.${name}`, level: 1 })
  }

  const filter = query.trim().toLowerCase()
  const declared = [...new Set(nodes.flatMap((entry) => entry.attrs.map((item) => item.name)))].filter((name) => !name.startsWith('xmlns') && name !== 'xmlns' && nodes.every((entry) => attrOf(entry, name) !== undefined)).sort((a, b) => local(a) < local(b) ? -1 : 1)
  const sorted = [...all].sort((a, b) => local(a).toLowerCase() < local(b).toLowerCase() ? -1 : local(a).toLowerCase() > local(b).toLowerCase() ? 1 : a < b ? -1 : 1)
  const hasText = isKind(tag, 'TextView') && !isKind(tag, 'ToggleButton')
  const hasProgress = isKind(tag, 'ProgressBar') && !isKind(tag, 'RatingBar') && !isKind(tag, 'SeekBar')
  const common = shortTag(tag) === 'TextView' || hasProgress ? [] : commonAttributes(tag, known).filter((full) => !['android:visibility', 'android:alpha'].includes(full))
  const spinning = valueOf('android:indeterminate') !== 'false' && !/orizontal/.test(valueOf('style') || '')
  const constrained = nodes.length === 1 && isConstraintLayout(node.parent)

  const side = (name) => valueOf(`android:${name}`)
  const summary = { padding: [['padding'], ['paddingLeft', 'paddingStart', 'paddingHorizontal'], ['paddingTop', 'paddingVertical'], ['paddingRight', 'paddingEnd', 'paddingHorizontal'], ['paddingBottom', 'paddingVertical']], layout_margin: [['layout_margin'], ['layout_marginLeft', 'layout_marginStart', 'layout_marginHorizontal'], ['layout_marginTop', 'layout_marginVertical'], ['layout_marginRight', 'layout_marginEnd', 'layout_marginHorizontal'], ['layout_marginBottom', 'layout_marginVertical']] }
  const groupOf = (full) => /^android:padding/.test(full) ? 'padding' : /^android:layout_margin/.test(full) ? 'layout_margin' : /^app:layout_(constraint|constrained|goneMargin|marginBaseline)/.test(full) ? 'layout_constraints' : null
  const table = []
  const seen = new Set()
  for (const full of sorted) { const name = groupOf(full); if (!name) table.push(full); else if (!seen.has(name)) { seen.add(name); table.push({ name }) } }
  table.sort((a, b) => { const left = (a.name || local(a)).toLowerCase(); const right = (b.name || local(b)).toLowerCase(); return left < right ? -1 : left > right ? 1 : 0 })
  const group = ({ name }) => { const open = state[`group.${name}`]; const members = sorted.filter((full) => groupOf(full) === name); const count = members.filter((full) => valueOf(full) !== undefined).length; return <React.Fragment key={`group-${name}`}><div className="as-attribute as-group"><span><button type="button" className="as-flag-open" aria-expanded={Boolean(open)} aria-label={`Rozwiń ${name}`} onClick={() => setState(`group.${name}`, !open)}><i className={`as-caret ${open ? 'as-open' : ''}`}>▸</i></button>{name}</span><em>{summary[name] ? `[${summary[name].map((names) => cells(names.map(side).find((value) => value !== undefined))).join(', ')}]` : count ? `(${count})` : ''}</em></div>{open && members.map((full) => row(full, { key: `all.${full}`, level: 1 }))}</React.Fragment> }
  const found = filter ? [...new Set([...declared, ...sorted])].filter((full) => local(full).toLowerCase().includes(filter)) : []
  const addNew = () => { setState('declared', true); setFresh({ name: '', value: '' }) }
  const commitNew = (name, value) => { const full = name.includes(':') || name === 'style' ? name : sorted.find((entry) => local(entry) === name) || `android:${name}`; if (name && value) { change({ [full]: value }); setFresh(null) } }

  return <section className="as-attributes" aria-label="Attributes"><header><b>Attributes</b><input type="search" placeholder="Szukaj atrybutu" aria-label="Szukaj atrybutu" value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => event.stopPropagation()} /></header>
    <div className="as-attribute-list">
      <div className="as-component"><span><i aria-hidden="true">{hasText ? 'Ab' : isKind(tag, 'ViewGroup') ? '▤' : '▢'}</i>{nodes.length > 1 ? shortTag(tag) : shortTag(tag) || tag}</span><b>{nodes.length > 1 ? '<multiple>' : idOf(node) || '<unnamed>'}</b></div>
      {nodes.length === 1 && <div className="as-attribute as-id"><span>id</span>{editor('android:id')}</div>}
      {filter ? <div role="group" aria-label="Wyniki">{found.map((full) => row(full, { key: `found.${full}` }))}{!found.length && <p className="as-empty">Nie ma takiego atrybutu.</p>}</div> : <>
        <Section id="declared" title="Declared Attributes" start={false} state={state} setState={setState} actions={<><button type="button" title="Add attribute" aria-label="Add attribute" onClick={addNew}>+</button><button type="button" title="Remove selected attribute" aria-label="Remove selected attribute" disabled={!chosen} onClick={() => { change({ [chosen]: null }); setChosen(null) }}>−</button></>}>
          <div className="as-table">{declared.map((full) => <div key={full} className={chosen === full ? 'as-chosen' : ''} onPointerDown={() => setChosen(full)} onFocus={() => setChosen(full)}>{row(full, { two: true, key: `declared.${full}` })}</div>)}
            {fresh && <div className="as-attribute as-new"><Combo label="Nazwa atrybutu" value={fresh.name} placeholder="nazwa" options={sorted.filter((full) => !declared.includes(full)).map((full) => ({ label: local(full), value: full }))} onChange={(name) => { if (name) { setFresh({ ...fresh, name }); commitNew(name, fresh.value) } }} /><Combo key={fresh.name} label="Wartość atrybutu" value={fresh.value} placeholder="wartość" options={fresh.name ? optionsFor(fresh.name.includes(':') ? fresh.name : `android:${fresh.name}`) : null} onChange={(value) => { setFresh({ ...fresh, value: value || '' }); if (value) commitNew(fresh.name, value) }} /></div>}</div>
        </Section>
        <Section id="layout" title="Layout" state={state} setState={setState}>
          {constrained && !isGuideline(node) && <ConstraintWidget node={node} box={box} onChange={change} onAttach={onAttach} pickDimension={(value, done) => setPicker({ types: ['dimen'], value, done, title: 'Pick a Dimension' })} remembered={remembered} />}
          {constrained && <ConstraintList node={node} box={box} state={state} setState={setState} chosen={constraint} setChosen={setConstraint} onChange={change} />}
          {['android:layout_width', 'android:layout_height', ...layoutRows(parent), 'android:visibility', 'tools:visibility'].map((full) => row(full, { key: `layout.${full}` }))}
        </Section>
        <Section id="transforms" title="Transforms" state={state} setState={setState}><Transforms valueOf={valueOf} onChange={change} />{TRANSFORMS.map((full) => row(full, { two: true, key: `transforms.${full}` }))}</Section>
        <Section id="common" title="Common Attributes" state={state} setState={setState}>
          {common.map((full) => row(full, { key: `common.${full}` }))}
          {hasText && <>{['android:text', 'tools:text', 'android:contentDescription'].map((full) => row(full, { key: `common.${full}` }))}<div className={`as-attribute ${valueOf('android:textAppearance') ? 'as-set' : ''}`}><span title="android:textAppearance"><button type="button" className="as-flag-open" aria-expanded={Boolean(state.appearance)} aria-label="Rozwiń textAppearance" onClick={() => setState('appearance', !state.appearance)}><i className={`as-caret ${state.appearance ? 'as-open' : ''}`}>▸</i></button>textAppearance</span>{editor('android:textAppearance')}</div>{state.appearance && TEXT_ROWS.map(textRow)}</>}
          {hasProgress && ['style', ...(spinning ? ['android:indeterminateDrawable', 'android:indeterminateTint'] : ['android:progressDrawable', 'android:progressTint', 'android:max', 'android:progress']), 'android:indeterminate'].map((full) => row(full, { key: `common.${full}` }))}
          {row('android:alpha', { key: 'common.alpha' })}
        </Section>
        <Section id="all" title="All Attributes" start={false} state={state} setState={setState}><div className="as-table">{table.map((entry) => entry.name ? group(entry) : row(entry, { key: `all.${entry}` }))}</div></Section>
      </>}
    </div>
    {picker && <ResourcePicker types={picker.types} value={picker.value} title={picker.title} res={host?.res || res} close={() => setPicker(null)} onPick={picker.done} />}
  </section>
}
function Transforms({ valueOf, onChange }) {
  const [draft, setDraft] = useState({})
  const of = (name) => draft[name] ?? (Number(valueOf(`android:${name}`)) || 0)
  const finish = (name) => { if (draft[name] === undefined) return; const value = draft[name]; setDraft({}); if (value !== (Number(valueOf(`android:${name}`)) || 0)) onChange({ [name]: value ? String(value) : null }) }
  return <div className="as-transforms"><div className="as-transform-view" aria-hidden="true"><i style={{ transform: `perspective(260px) rotateX(${of('rotationX')}deg) rotateY(${of('rotationY')}deg) rotate(${of('rotation')}deg)` }} /></div><b>Rotation</b>{[['x', 'rotationX'], ['y', 'rotationY'], ['z', 'rotation']].map(([title, name]) => <label key={name} title="Dwukrotne kliknięcie ustawia 0">{title}<input type="range" min="-360" max="360" value={of(name)} aria-label={`Obrót ${title}`} onChange={(event) => setDraft({ ...draft, [name]: Number(event.target.value) })} onPointerUp={() => finish(name)} onKeyUp={() => finish(name)} onBlur={() => finish(name)} onDoubleClick={() => { setDraft({}); onChange({ [name]: null }) }} /><output>{of(name)}</output></label>)}</div>
}

