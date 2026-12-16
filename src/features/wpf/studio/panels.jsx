// Panele WPF Studio: Toolbox, struktura dokumentu, Eksplorator rozwiązań, Właściwości i okna debugowania.
import React, { useEffect, useState } from 'react'
import { ATTACHED, BRUSHES, DEFAULT_EVENT, DOCS, ENUMS, TOOLBOX, typeInfo } from './controls.js'
import { attr, nameOf, pathOf } from './xaml.js'
import { cssColor } from './wpfCore.js'
import { isSelectable } from './Designer.jsx'
import { REQUIRED_IDS } from './project.js'

export function Toolbox({ onInsert }) {
  const [search, setSearch] = useState('')
  const [closed, setClosed] = useState({})
  const query = search.trim().toLowerCase()
  return <div className="ws-toolbox"><input className="ws-search" type="search" aria-label="Przeszukaj przybornik" placeholder="Przeszukaj przybornik" value={search} onChange={(event) => setSearch(event.target.value)} />
    {Object.entries(TOOLBOX).map(([group, entries]) => { const names = Object.keys(entries).filter((name) => name.toLowerCase().includes(query)); const open = query || !closed[group]; return names.length ? <section key={group}><button type="button" className="ws-group" aria-expanded={Boolean(open)} onClick={() => setClosed((current) => ({ ...current, [group]: !current[group] }))}><i>{open ? '▾' : '▸'}</i>{group}</button>
      {open && names.map((name) => <button type="button" key={name} className="ws-tool" draggable title="Przeciągnij na okno albo kliknij dwukrotnie" onDragStart={(event) => { event.dataTransfer.setData('application/x-wpf-control', name); event.dataTransfer.effectAllowed = 'copy' }} onDoubleClick={() => onInsert(name)} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); onInsert(name) } }}><i aria-hidden="true">{ICONS[name] || '▭'}</i>{name}</button>)}</section> : null })}
  </div>
}
const ICONS = { Button: '▣', TextBox: '▤', TextBlock: 'T', Label: 'A', CheckBox: '☑', RadioButton: '◉', ComboBox: '▾', ListBox: '☰', ListView: '☷', DataGrid: '▦', Grid: '▦', StackPanel: '▥', Canvas: '◫', DockPanel: '◧', WrapPanel: '▩', Border: '□', Image: '▨', Slider: '⊸', ProgressBar: '▰', TabControl: '▭', TreeView: '⋔', Menu: '≡', Calendar: '▦', DatePicker: '▦', Ellipse: '○', Rectangle: '▭', Line: '╱', Polygon: '△', PasswordBox: '∗', Expander: '▾', GroupBox: '▢', ScrollViewer: '⇕', Separator: '─', StatusBar: '▁', ToolBar: '▔', ToggleButton: '◨', UniformGrid: '▦', Viewbox: '⤢', RichTextBox: '¶', RepeatButton: '↻', GridSplitter: '┃' }

export function Outline({ root, selection, onSelect }) {
  if (!root) return <p className="ws-hint">Brak elementów.</p>
  const draw = (node, level) => { const path = pathOf(node); const items = node.children.flatMap((child) => child.local.includes('.') ? (/(Definitions|Triggers|Resources|Template|Style)$/.test(child.local) ? [] : child.children) : [child]).filter(isSelectable); return <React.Fragment key={path || 'root'}><button type="button" className={`ws-outline ${selection.includes(path) ? 'ws-selected' : ''}`} style={{ paddingLeft: 8 + level * 14 }} onClick={(event) => onSelect(event.ctrlKey ? [...selection, path] : [path])}><i aria-hidden="true">{ICONS[node.local] || '▭'}</i>{nameOf(node) ? <><strong>{nameOf(node)}</strong><small>{node.local}</small></> : `[${node.local}]`}</button>{items.map((child) => draw(child, level + 1))}</React.Fragment> }
  return <div className="ws-outline-list">{draw(root, 0)}</div>
}

export function SolutionExplorer({ files, active, onOpen, onAdd, onRename, onDelete }) {
  const [search, setSearch] = useState('')
  const [menu, setMenu] = useState(null)
  const [renaming, setRenaming] = useState(null)
  const badge = (name) => name.endsWith('.xaml') ? <i className="ws-badge ws-xaml">◇</i> : name.endsWith('.cs') ? <i className="ws-badge ws-cs">C#</i> : <i className="ws-badge">≣</i>
  const visible = files.filter((file) => file.name.toLowerCase().includes(search.toLowerCase()))
  useEffect(() => { if (!menu) return undefined; const close = () => setMenu(null); window.addEventListener('pointerdown', close); return () => window.removeEventListener('pointerdown', close) }, [menu])
  const entry = (file, level) => <div key={file.id} className="ws-file-row">{renaming === file.id ? <input className="ws-rename" autoFocus defaultValue={file.name} style={{ marginLeft: level * 14 }} aria-label="Nowa nazwa pliku" onFocus={(event) => event.target.setSelectionRange(0, file.name.indexOf('.'))} onBlur={(event) => { onRename(file, event.target.value.trim()); setRenaming(null) }} onKeyDown={(event) => { if (event.key === 'Enter') event.target.blur(); if (event.key === 'Escape') { event.target.value = file.name; event.target.blur() } }} /> : <button type="button" className={`ws-file ${active === file.id ? 'ws-selected' : ''}`} style={{ paddingLeft: 8 + level * 14 }} onClick={() => onOpen(file.id)} onKeyDown={(event) => { if (REQUIRED_IDS.has(file.id)) return; if (event.key === 'F2') setRenaming(file.id); if (event.key === 'Delete') onDelete(file) }} onContextMenu={(event) => { event.preventDefault(); setMenu({ file, x: event.clientX, y: event.clientY }) }}>{badge(file.name)}{file.name}</button>}</div>
  const tops = visible.filter((file) => !file.name.endsWith('.xaml.cs') || !files.some((other) => `${other.name}.cs` === file.name) || !visible.some((other) => `${other.name}.cs` === file.name))
  return <div className="ws-solution"><input className="ws-search" type="search" aria-label="Szukaj w rozwiązaniu" placeholder="Szukaj w Eksploratorze rozwiązań" value={search} onChange={(event) => setSearch(event.target.value)} />
    <div className="ws-node">▾ Rozwiązanie „WpfCourse” (1 projekt)</div><div className="ws-node ws-project"><span>▾ <i className="ws-badge ws-cs">C#</i> WpfCourse</span><button type="button" title="Dodaj nowy element" aria-label="Dodaj nowy element" onClick={onAdd}>＋</button></div>
    {tops.map((file) => <React.Fragment key={file.id}>{entry(file, 2)}{visible.filter((other) => other.name === `${file.name}.cs`).map((other) => entry(other, 3))}</React.Fragment>)}
    {menu && <div className="ws-menu ws-context" role="menu" style={{ left: menu.x, top: menu.y }} onPointerDown={(event) => event.stopPropagation()}><button type="button" onClick={() => { onOpen(menu.file.id); setMenu(null) }}>Otwórz</button><button type="button" disabled={REQUIRED_IDS.has(menu.file.id)} title={REQUIRED_IDS.has(menu.file.id) ? 'Wymagany plik projektu' : undefined} onClick={() => { setRenaming(menu.file.id); setMenu(null) }}>Zmień nazwę<kbd>F2</kbd></button><button type="button" disabled={REQUIRED_IDS.has(menu.file.id)} title={REQUIRED_IDS.has(menu.file.id) ? 'Wymagany plik projektu' : undefined} onClick={() => { onDelete(menu.file); setMenu(null) }}>Usuń<kbd>Del</kbd></button></div>}
  </div>
}

const CATEGORIES = [
  ['Pędzel', /^(Background|Foreground|BorderBrush|Fill|Stroke|OpacityMask|CaretBrush|SelectionBrush|RowBackground|AlternatingRowBackground)$/],
  ['Układ', /^(Width|Height|Margin|HorizontalAlignment|VerticalAlignment|Grid\.|Canvas\.|DockPanel\.|Panel\.|Orientation|Min(Width|Height)|Max(Width|Height)|Padding|(Horizontal|Vertical)ContentAlignment|LastChildFill|Rows|Columns|Item(Width|Height)|SizeToContent)/],
  ['Tekst', /^(Font|Text(?!$)|LineHeight|CharacterCasing)/],
  ['Wygląd', /^(Opacity|Visibility|BorderThickness|CornerRadius|StrokeThickness|Radius|Effect|Window(Style|State)|ResizeMode|AllowsTransparency|Stretch)/],
  ['Typowe', /^(Content|Text|Header|Title|IsEnabled|IsChecked|IsReadOnly|Value|Minimum|Maximum|ToolTip|Cursor|Source|Items?|ItemsSource|SelectedIndex|IsDefault|IsCancel|GroupName|MaxLength|AcceptsReturn|Password|DisplayMemberPath|SelectionMode|WindowStartupLocation|AutoGenerateColumns|Icon|Command|IsExpanded|Points|Data|X1|Y1|X2|Y2|Tag|SelectedDate|IsEditable|TabIndex|IsIndeterminate|TickFrequency|IsSnapToTickEnabled|ClickMode|Topmost|ShowInTaskbar)$/],
]
const HIDDEN = new Set(['Name', 'OpacityMask', 'ActualWidth', 'ActualHeight', 'Children', 'Parent', 'Items', 'Inlines', 'IsMouseOver', 'IsFocused', 'IsVisible', 'IsLoaded', 'RowDefinitions', 'ColumnDefinitions', 'Resources', 'Triggers', 'TemplatedParent', 'SelectedItems', 'HasItems', 'HasContent', 'IsPressed', 'Child', 'Document', 'InputBindings', 'CommandBindings', 'LineCount', 'SelectedText', 'SelectionStart', 'SelectionLength', 'CaretIndex', 'IsItemsHost', 'IsActive', 'DialogResult', 'Owner'])

function PropertyEditor({ name, type, value, onChange }) {
  const [draft, setDraft] = useState(value ?? '')
  useEffect(() => setDraft(value ?? ''), [value])
  const commit = () => { if (draft !== (value ?? '')) onChange(draft === '' ? null : draft) }
  const list = type === 'bool' ? ['True', 'False'] : ENUMS[type]
  if (list && !(value || '').startsWith('{')) return <select aria-label={name} value={list.find((entry) => entry.toLowerCase() === (value || '').toLowerCase()) ?? ''} onChange={(event) => onChange(event.target.value || null)}><option value="">(domyślnie)</option>{list.map((entry) => <option key={entry}>{entry}</option>)}</select>
  const input = <input aria-label={name} value={draft} list={type === 'Brush' ? 'ws-brushes' : undefined} placeholder={type === 'Thickness' ? '0,0,0,0' : type === 'double' && /Width|Height/.test(name) ? 'Auto' : ''} onChange={(event) => setDraft(event.target.value)} onBlur={commit} onKeyDown={(event) => { event.stopPropagation(); if (event.key === 'Enter') commit(); if (event.key === 'Escape') setDraft(value ?? ''); if (type === 'double' && /Arrow(Up|Down)/.test(event.key) && Number.isFinite(Number(draft || 0))) { event.preventDefault(); const next = String(Number(draft || 0) + (event.key === 'ArrowUp' ? 1 : -1)); setDraft(next); onChange(next) } }} />
  if (type !== 'Brush') return input
  const css = cssColor(value || '') || '#ffffff'
  return <span className="ws-brush"><input type="color" aria-label={`${name} — wybór koloru`} value={/^#[\da-f]{6}/i.test(css) ? css.slice(0, 7) : '#ffffff'} onChange={(event) => { const hex = event.target.value.toUpperCase(); onChange(Object.keys(BRUSHES).find((entry) => BRUSHES[entry].toUpperCase() === hex) || hex) }} />{input}</span>
}

export function Properties({ node, count, onChange, onEvent, onGoEvent }) {
  const [tab, setTab] = useState('properties')
  const [search, setSearch] = useState('')
  const [closed, setClosed] = useState({ Różne: true })
  if (!node) return <p className="ws-hint">Zaznacz kontrolkę w projektancie, aby zobaczyć jej właściwości.</p>
  const info = typeInfo(node.local)
  const query = search.trim().toLowerCase()
  const parent = node.parent?.local
  const attached = Object.entries(ATTACHED).filter(([name]) => name.startsWith(`${parent}.`) || name === 'Panel.ZIndex' && parent)
  const entries = info ? [...Object.entries(info.props), ...attached].filter(([name]) => !HIDDEN.has(name) && name.toLowerCase().includes(query)) : node.attrs.filter((entry) => !/^(xmlns|x:)/.test(entry.name)).map((entry) => [entry.name, 'string'])
  const grouped = new Map([...CATEGORIES.map(([label]) => [label, []]), ['Różne', []]])
  for (const entry of entries) grouped.get(CATEGORIES.find(([, pattern]) => pattern.test(entry[0]))?.[0] || 'Różne').push(entry)
  return <div className="ws-properties">
    <div className="ws-property-head"><label>Nazwa<input aria-label="Nazwa kontrolki" key={pathOf(node) + nameOf(node)} defaultValue={nameOf(node)} placeholder="<Brak nazwy>" onBlur={(event) => { if (event.target.value !== nameOf(node)) onChange('x:Name', event.target.value.trim() || null) }} onKeyDown={(event) => { if (event.key === 'Enter') event.target.blur() }} /></label><span>Typ <b>{node.name}</b>{count > 1 && ` (zaznaczono ${count})`}</span><div className="ws-segment" role="tablist"><button type="button" role="tab" aria-selected={tab === 'properties'} title="Właściwości" onClick={() => setTab('properties')}>🔧</button><button type="button" role="tab" aria-selected={tab === 'events'} title="Zdarzenia" onClick={() => setTab('events')}>⚡</button></div></div>
    <input className="ws-search" type="search" aria-label="Wyszukaj właściwości" placeholder="Wyszukaj" value={search} onChange={(event) => setSearch(event.target.value)} />
    {tab === 'properties' ? [...grouped].filter(([, list]) => list.length).map(([label, list]) => <section key={label}><button type="button" className="ws-group" aria-expanded={!closed[label] || Boolean(query)} onClick={() => setClosed((current) => ({ ...current, [label]: !current[label] }))}><i>{closed[label] && !query ? '▸' : '▾'}</i>{label}</button>
      {(!closed[label] || query) && list.sort((a, b) => Number(attr(node, b[0]) !== undefined) - Number(attr(node, a[0]) !== undefined)).map(([name, type]) => { const value = attr(node, name); return <div className={`ws-property ${value !== undefined ? 'ws-set' : ''}`} key={name} title={DOCS[name] || type}><span>{name}</span><PropertyEditor name={name} type={type} value={value} onChange={(next) => onChange(name, next)} /><button type="button" aria-label={`Zresetuj ${name}`} title="Zresetuj" disabled={value === undefined} onClick={() => onChange(name, null)}>■</button></div> })}</section>)
      : <section>{(info?.events || []).filter((name) => name.toLowerCase().includes(query)).sort((a, b) => Number(attr(node, b) !== undefined) - Number(attr(node, a) !== undefined) || Number(b === DEFAULT_EVENT[node.local]) - Number(a === DEFAULT_EVENT[node.local])).map((name) => <div className={`ws-property ws-event ${attr(node, name) ? 'ws-set' : ''}`} key={name}><span>{name}</span><input aria-label={`Metoda dla ${name}`} key={attr(node, name) || ''} defaultValue={attr(node, name) || ''} placeholder="Kliknij dwukrotnie" onDoubleClick={() => attr(node, name) ? onGoEvent(attr(node, name)) : onEvent(name)} onBlur={(event) => { const value = event.target.value.trim(); if (value !== (attr(node, name) || '')) { if (value) onEvent(name, value); else onChange(name, null) } }} onKeyDown={(event) => { if (event.key === 'Enter') { if (event.target.value.trim()) event.target.blur(); else onEvent(name) } }} /></div>)}</section>}
    <datalist id="ws-brushes">{Object.keys(BRUSHES).map((name) => <option key={name} value={name} />)}</datalist>
  </div>
}

export function ErrorList({ problems, onGo }) {
  const [show, setShow] = useState({ error: true, warning: true })
  const count = (severity) => problems.filter((problem) => problem.severity === severity).length
  return <div className="ws-errors"><div className="ws-error-filters"><button type="button" aria-pressed={show.error} onClick={() => setShow((current) => ({ ...current, error: !current.error }))}><i className="ws-error-icon">✕</i> Błędy: {count('error')}</button><button type="button" aria-pressed={show.warning} onClick={() => setShow((current) => ({ ...current, warning: !current.warning }))}><i className="ws-warning-icon">!</i> Ostrzeżenia: {count('warning')}</button></div>
    <div className="ws-table-wrap"><table><thead><tr><th /><th>Kod</th><th>Opis</th><th>Plik</th><th>Wiersz</th></tr></thead><tbody>{problems.filter((problem) => show[problem.severity]).map((problem, index) => <tr key={index} tabIndex={0} onClick={() => onGo(problem)} onKeyDown={(event) => { if (event.key === 'Enter') onGo(problem) }}><td><i className={problem.severity === 'error' ? 'ws-error-icon' : 'ws-warning-icon'}>{problem.severity === 'error' ? '✕' : '!'}</i></td><td>{problem.code}</td><td>{problem.message}</td><td>{problem.file}</td><td>{problem.line}</td></tr>)}</tbody></table>{!problems.length && <p className="ws-hint">Brak błędów i ostrzeżeń.</p>}</div></div>
}

export function ValueRow({ name, value, type, children, level = 0, onEdit }) {
  const [open, setOpen] = useState(false)
  const nested = open ? children?.() || [] : []
  return <><tr><td style={{ paddingLeft: 8 + level * 14 }}><button type="button" className="ws-expand" style={{ visibility: children ? 'visible' : 'hidden' }} aria-label={open ? 'Zwiń' : 'Rozwiń'} onClick={() => setOpen(!open)}>{open ? '▾' : '▸'}</button>{name}</td><td title={value}>{onEdit ? <input key={value} defaultValue={value} aria-label={`Wartość ${name}`} onKeyDown={(event) => { event.stopPropagation(); if (event.key === 'Enter') onEdit(event.target.value) }} /> : value}</td><td>{type}</td></tr>{nested.map((child, index) => <ValueRow key={`${child.name}${index}`} {...child} level={level + 1} />)}</>
}
