// Okna narzędziowe: projekt, paleta, drzewo widoków, atrybuty, zasoby, problemy, Logcat i debugger.
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { ATTRIBUTES, PALETTE, attributeGroups, prefixOf } from './layoutInfo.js'
import { pathOf } from '../../wpf/studio/xaml.js'
import { JAVA, MANIFEST, ProjectResources, RES, attrOf, cssOf, drawableOf } from './resources.js'
import { Drawable } from './AndroidView.jsx'
import { isImage } from './project.js'
import { idOf } from './designModel.js'
import { Chr, ClassRef, Dbl, KArray, KEntry, KFun, KList, KMap, KSet, Obj } from './values.js'

const folderOf = (name) => name.slice(0, name.lastIndexOf('/'))
export const baseName = (name) => name.slice(name.lastIndexOf('/') + 1)
const badge = (name) => name.endsWith('.kt') ? <i className="as-badge as-kt">K</i> : /\.kts$/.test(name) ? <i className="as-badge as-gradle">G</i> : isImage(name) ? <i className="as-badge as-img">▣</i> : <i className="as-badge as-xml">&lt;&gt;</i>

// Widok „Android” grupuje pliki według rodzaju, a „Project” pokazuje foldery na dysku.
export function ProjectTree({ files, active, problems, onOpen, onMenu, mode, setMode }) {
  const [closed, setClosed] = useState({})
  const bad = useMemo(() => new Set(problems.filter((entry) => entry.severity === 'error').map((entry) => entry.file)), [problems])
  const file = (entry, level) => <button type="button" key={entry.name} role="treeitem" aria-selected={entry.name === active} className={`as-node ${entry.name === active ? 'as-selected' : ''} ${bad.has(entry.name) ? 'as-bad' : ''}`} style={{ paddingLeft: 10 + level * 14 }} title={entry.name} onClick={() => onOpen(entry.name)} onContextMenu={(event) => { event.preventDefault(); onMenu(event, { file: entry.name }) }}>{badge(entry.name)}{baseName(entry.name).replace(/\.kt$/, '')}</button>
  const folder = (key, title, level, children, target, icon = '▸') => { const open = !closed[key]; return <React.Fragment key={key}><button type="button" role="treeitem" aria-expanded={open} className="as-node as-folder" style={{ paddingLeft: 10 + level * 14 }} onClick={() => setClosed({ ...closed, [key]: open })} onContextMenu={(event) => { event.preventDefault(); onMenu(event, target || {}) }}><span className={`as-caret ${open ? 'as-open' : ''}`}>{icon}</span>{title}</button>{open && children}</React.Fragment> }
  const sorted = [...files].sort((a, b) => a.name.localeCompare(b.name))
  let tree
  if (mode === 'android') {
    const kotlin = sorted.filter((entry) => entry.name.endsWith('.kt'))
    const packages = [...new Set(kotlin.map((entry) => folderOf(entry.name)))]
    const resources = [...new Set(sorted.filter((entry) => entry.name.startsWith(RES)).map((entry) => folderOf(entry.name).slice(RES.length)))]
    tree = <>{folder('app', <b>app</b>, 0, <>
      {folder('manifests', 'manifests', 1, sorted.filter((entry) => entry.name === MANIFEST).map((entry) => file(entry, 2)))}
      {folder('java', 'kotlin+java', 1, packages.map((path) => folder(path, path.slice(JAVA.length).replace(/\//g, '.'), 2, kotlin.filter((entry) => folderOf(entry.name) === path).map((entry) => file(entry, 3)), { kind: 'kotlin' })), { kind: 'kotlin' })}
      {folder('res', 'res', 1, resources.map((name) => folder(`res/${name}`, name, 2, sorted.filter((entry) => folderOf(entry.name) === RES + name).map((entry) => file(entry, 3)), { kind: name.split('-')[0] })), { kind: 'res' })}</>)}
      {folder('gradle', 'Gradle Scripts', 0, sorted.filter((entry) => entry.name.endsWith('.kts')).map((entry) => file(entry, 1)))}</>
  } else {
    const draw = (prefix, level) => { const names = [...new Set(sorted.filter((entry) => entry.name.startsWith(prefix)).map((entry) => entry.name.slice(prefix.length).split('/')[0]))]; return names.map((name) => { const own = sorted.find((entry) => entry.name === prefix + name); return own ? file(own, level) : folder(`p:${prefix}${name}`, name, level, draw(`${prefix}${name}/`, level + 1)) }) }
    tree = folder('p:', <b>MojaAplikacja</b>, 0, draw('', 1))
  }
  return <section className="as-tool" aria-label="Project"><header><select aria-label="Widok projektu" value={mode} onChange={(event) => setMode(event.target.value)}><option value="android">Android</option><option value="project">Project</option></select><button type="button" title="Nowy plik" aria-label="Nowy plik" onClick={(event) => onMenu(event, { kind: 'new' })}>＋</button></header><div className="as-tree" role="tree">{tree}</div></section>
}

export function Palette({ onInsert }) {
  const [group, setGroup] = useState(0)
  const [query, setQuery] = useState('')
  const text = query.trim().toLowerCase()
  const items = PALETTE.flatMap((entry, at) => entry.items.map((item, index) => ({ ...item, key: `${at}.${index}`, at }))).filter((item) => text ? item.title.toLowerCase().includes(text) : item.at === group)
  return <section className="as-palette" aria-label="Palette"><header><b>Palette</b><input type="search" placeholder="Szukaj widoku" aria-label="Szukaj widoku" value={query} onChange={(event) => setQuery(event.target.value)} /></header><div>{!text && <nav aria-label="Grupy widoków">{PALETTE.map((entry, index) => <button type="button" key={entry.name} aria-pressed={index === group} onClick={() => setGroup(index)}>{entry.name}</button>)}</nav>}<ul>{items.map((item) => <li key={item.key}><button type="button" draggable title="Przeciągnij na ekran albo kliknij dwa razy" onDragStart={(event) => { event.dataTransfer.setData('application/x-android-view', item.key); event.dataTransfer.effectAllowed = 'copy' }} onDoubleClick={() => onInsert(item.key)} onKeyDown={(event) => { if (event.key === 'Enter') onInsert(item.key) }}><i aria-hidden="true">{item.icon}</i>{item.title}</button></li>)}{!items.length && <li><p>Nie ma takiego widoku.</p></li>}</ul></div></section>
}
export const paletteItem = (key) => { const [group, index] = key.split('.').map(Number); return PALETTE[group].items[index] }

export function ComponentTree({ root, selection, problems, onSelect, onContext }) {
  const draw = (node, level) => { const path = pathOf(node); const id = idOf(node); const short = node.name.split('.').at(-1); const own = problems.filter((entry) => entry.s >= node.start && entry.s < (node.openEnd || node.end)); const text = attrOf(node, 'android:text'); return <React.Fragment key={path || 'root'}><button type="button" role="treeitem" aria-selected={selection.includes(path)} className={`as-node ${selection.includes(path) ? 'as-selected' : ''}`} style={{ paddingLeft: 10 + level * 14 }} onClick={(event) => onSelect(event.ctrlKey ? [...selection, path] : [path])} onContextMenu={(event) => { event.preventDefault(); onSelect([path]); onContext(event) }}><span>{id || short}</span><small>{text ? `"${text}"` : id ? short : ''}</small>{own.length > 0 && <b className={own.some((entry) => entry.severity === 'error') ? 'as-error' : 'as-warning'} title={own[0].message}>{own.some((entry) => entry.severity === 'error') ? '●' : '▲'}</b>}</button>{node.children.map((child) => draw(child, level + 1))}</React.Fragment> }
  return <section className="as-component-tree" aria-label="Component Tree"><header><b>Component Tree</b></header><div className="as-tree" role="tree">{root ? draw(root, 0) : <p>Popraw błędy w XML, żeby zobaczyć widoki.</p>}</div></section>
}

function Value({ name, value, options, onChange, res }) {
  const [draft, setDraft] = useState(value ?? '')
  useEffect(() => setDraft(value ?? ''), [value])
  const commit = () => { if (draft !== (value ?? '')) onChange(draft === '' ? null : draft) }
  const meta = ATTRIBUTES[name] || {}
  if (meta.type === 'bool') return <select aria-label={name} value={value ?? ''} onChange={(event) => onChange(event.target.value || null)}><option value="" />{['true', 'false'].map((entry) => <option key={entry}>{entry}</option>)}</select>
  const list = meta.values || options
  const color = meta.type === 'color' ? res.color(value) : null
  return <span className="as-value"><input aria-label={name} value={draft} list={list?.length ? `as-${name}` : undefined} placeholder={meta.type === 'size' ? meta.hint === 'sp' ? '16sp' : '16dp' : ''} onChange={(event) => setDraft(event.target.value)} onBlur={commit} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); commit() } if (event.key === 'Escape') setDraft(value ?? ''); event.stopPropagation() }} />{list?.length > 0 && <datalist id={`as-${name}`}>{list.map((entry) => <option key={entry} value={entry} />)}</datalist>}{meta.type === 'color' && <input type="color" aria-label={`${name} — wybór koloru`} value={color === null ? '#ffffff' : `#${(color & 0xffffff).toString(16).padStart(6, '0')}`} onChange={(event) => onChange(event.target.value.toUpperCase())} />}</span>
}
export function Attributes({ node, text, res, onChange }) {
  const [query, setQuery] = useState('')
  const [all, setAll] = useState(false)
  if (!node) return <section className="as-attributes" aria-label="Attributes"><header><b>Attributes</b></header><p className="as-empty">Zaznacz widok, żeby zobaczyć jego atrybuty.</p></section>
  const filter = query.trim().toLowerCase()
  const ids = [...text.matchAll(/@\+id\/([\w.]+)/g)].map((match) => `@id/${match[1]}`).filter((entry) => entry !== `@id/${idOf(node)}`)
  const optionsFor = (name) => { const { type } = ATTRIBUTES[name] || {}; if (type === 'dimension') return ['match_parent', 'wrap_content', '0dp']; if (type === 'anchor') return /^layout_constraint/.test(name) ? ['parent', ...ids] : ids; if (['string', 'color', 'drawable', 'menu', 'array'].includes(type)) return [...(res.values[type]?.keys() || [])].map((entry) => `@${type}/${entry}`).concat(type === 'drawable' ? [...res.values.mipmap.keys()].map((entry) => `@mipmap/${entry}`) : []); if (type === 'size') return [...res.values.dimen.keys()].map((entry) => `@dimen/${entry}`); return null }
  const valueOf = (name) => attrOf(node, `${prefixOf(name)}${name}`)
  const groups = attributeGroups(node.name, node.parent?.name)
  const known = new Set(groups.flatMap(([, names]) => names))
  const others = node.attrs.filter((entry) => !entry.name.startsWith('xmlns') && !known.has(entry.name.replace(/^(android|app):/, '')))
  const row = (name, full = name) => { const value = full === name ? valueOf(name) : attrOf(node, full); const problem = value === undefined ? '' : 'as-set'; return <label key={full} className={`as-attribute ${problem}`}><span title={full}>{name}</span><Value name={name} value={value} options={optionsFor(name)} res={res} onChange={(next) => onChange({ [full]: next })} /></label> }
  const set = groups.flatMap(([, names]) => names).filter((name, index, list) => valueOf(name) !== undefined && list.indexOf(name) === index)
  return <section className="as-attributes" aria-label="Attributes"><header><b>Attributes</b><input type="search" placeholder="Szukaj atrybutu" aria-label="Szukaj atrybutu" value={query} onChange={(event) => setQuery(event.target.value)} /></header>
    <div className="as-attribute-list"><p className="as-kind"><b>{node.name.split('.').at(-1)}</b></p>{row('id')}
      {filter ? groups.flatMap(([, names]) => names).filter((name, index, list) => name.toLowerCase().includes(filter) && list.indexOf(name) === index && name !== 'id').map((name) => row(name)) : <>
        <h4>Declared Attributes</h4>{set.filter((name) => name !== 'id').map((name) => row(name))}{others.map((entry) => row(entry.name, entry.name))}
        {groups.filter(([title]) => title !== 'Declared').map(([title, names]) => { const rest = names.filter((name) => !set.includes(name)); const short = all ? rest : rest.slice(0, title === 'Common' ? 6 : 8); return rest.length > 0 && <React.Fragment key={title}><h4>{title}</h4>{short.map((name) => row(name))}</React.Fragment> })}
        <button type="button" className="as-more" aria-pressed={all} onClick={() => setAll(!all)}>{all ? 'Pokaż mniej' : 'Pokaż wszystkie atrybuty'}</button></>}
    </div></section>
}

export function ResourceManager({ files, onOpen, onImport, onAdd }) {
  const [tab, setTab] = useState('drawable')
  const res = useMemo(() => new ProjectResources(files), [files])
  const input = useRef(null)
  const names = [...res.values[tab].keys()].sort()
  const fileOf = { color: `${RES}values/colors.xml`, string: `${RES}values/strings.xml`, dimen: `${RES}values/dimens.xml` }[tab]
  return <section className="as-tool" aria-label="Resource Manager"><header><b>Resource Manager</b>{tab === 'drawable' ? <button type="button" title="Importuj obraz" aria-label="Importuj obraz" onClick={() => input.current.click()}>＋</button> : <button type="button" title="Dodaj zasób" aria-label="Dodaj zasób" onClick={() => onAdd(tab)}>＋</button>}<input ref={input} type="file" accept="image/png,image/jpeg,image/webp,image/gif" multiple hidden onChange={(event) => { onImport([...event.target.files]); event.target.value = '' }} /></header>
    <nav className="as-tabs">{['drawable', 'color', 'string', 'dimen', 'layout', 'menu'].map((name) => <button type="button" key={name} aria-pressed={tab === name} onClick={() => setTab(name)}>{name}</button>)}</nav>
    <ul className="as-resources">{names.map((name) => <li key={name}><button type="button" title={`@${tab}/${name}`} onClick={() => onOpen(fileOf || res.values[tab].get(name).name)}>{tab === 'drawable' && <span className="as-thumb"><Drawable drawable={drawableOf(res, `@drawable/${name}`)} fit="FIT_CENTER" /></span>}{tab === 'color' && <span className="as-thumb" style={{ background: cssOf(res.color(`@color/${name}`) ?? 0) }} />}<b>{name}</b>{['string', 'color', 'dimen'].includes(tab) && <small>{res.values[tab].get(name)}</small>}</button></li>)}{!names.length && <li><p>Nie ma jeszcze zasobów tego rodzaju.</p></li>}</ul></section>
}

export function Structure({ file, onGo }) {
  if (!file) return <section className="as-tool"><header><b>Structure</b></header><p className="as-empty">Otwórz plik Kotlina.</p></section>
  const draw = (decl, level) => ['class', 'fun', 'prop'].includes(decl.k) && <React.Fragment key={`${decl.s}-${decl.name}`}><button type="button" className="as-node" style={{ paddingLeft: 10 + level * 14 }} onClick={() => onGo(decl.line)}><i className={`as-badge as-${decl.k}`}>{{ class: decl.kind === 'interface' ? 'I' : decl.kind === 'object' ? 'O' : 'C', fun: 'm', prop: 'p' }[decl.k]}</i>{decl.name}{decl.k === 'fun' && `(${decl.params.map((param) => param.type.name || '…').join(', ')})`}</button>{decl.members?.map((member) => draw(member, level + 1))}</React.Fragment>
  return <section className="as-tool" aria-label="Structure"><header><b>Structure</b></header><div className="as-tree">{file.decls.map((decl) => draw(decl, 0))}</div></section>
}

export function Problems({ problems, onGo, fixesFor }) {
  const groups = [...new Set(problems.map((entry) => entry.file))]
  if (!problems.length) return <p className="as-empty">Nie ma problemów w projekcie.</p>
  return <div className="as-problems">{groups.map((file) => <React.Fragment key={file}><h4>{baseName(file)} <small>{problems.filter((entry) => entry.file === file).length}</small></h4>{problems.filter((entry) => entry.file === file).map((entry, index) => { const [fix] = fixesFor(entry); return <div key={index} className="as-problem"><button type="button" onClick={() => onGo(entry)}><b className={entry.severity === 'error' ? 'as-error' : 'as-warning'}>{entry.severity === 'error' ? '●' : '▲'}</b><span>{entry.message}</span><small>:{entry.line}</small></button>{fix && <button type="button" className="as-fix" onClick={fix.run}>{fix.title}</button>}</div> })}</React.Fragment>)}</div>
}

const LEVELS = [['V', 'Verbose'], ['D', 'Debug'], ['I', 'Info'], ['W', 'Warn'], ['E', 'Error']]
export function Logcat({ entries, running, clear, onGo }) {
  const [level, setLevel] = useState('V')
  const [query, setQuery] = useState('')
  const [follow, setFollow] = useState(true)
  const list = useRef(null)
  const order = LEVELS.map(([key]) => key)
  // Filtr jak w Logcat: tag:Nazwa, message:tekst albo zwykły tekst.
  const tests = query.match(/(?:tag|message|level):"[^"]*"|(?:[^\s"]|"[^"]*")+/g)?.map((part) => { const [, key, value] = /^(tag|message|level):"?([^"]*)"?$/.exec(part) || [null, '', part.replace(/"/g, '')]; return (entry) => key === 'tag' ? entry.tag.toLowerCase().includes(value.toLowerCase()) : key === 'level' ? order.indexOf(entry.level) >= order.indexOf(value[0]?.toUpperCase()) : key === 'message' ? entry.message.toLowerCase().includes(value.toLowerCase()) : `${entry.tag} ${entry.message}`.toLowerCase().includes(value.toLowerCase()) }) || []
  const shown = entries.filter((entry) => order.indexOf(entry.level) >= order.indexOf(level) && tests.every((test) => test(entry)))
  useEffect(() => { if (follow && list.current) list.current.scrollTop = list.current.scrollHeight }, [shown.length, follow])
  const line = (text) => text.split('\n').map((row, index) => { const at = /\(([\w]+\.kt):(\d+)\)/.exec(row); return <React.Fragment key={index}>{index > 0 && '\n'}{at ? <>{row.slice(0, at.index + 1)}<button type="button" className="as-link" onClick={() => onGo(at[1], Number(at[2]))}>{at[1]}:{at[2]}</button>{row.slice(at.index + at[0].length - 1)}</> : row}</React.Fragment> })
  const time = (value) => { const date = new Date(value); return `${date.toLocaleTimeString('pl-PL', { hour12: false })}.${String(date.getMilliseconds()).padStart(3, '0')}` }
  return <div className="as-logcat"><div className="as-bar"><input type="search" aria-label="Filtr Logcat" placeholder="Filtr, np. tag:MainActivity" value={query} onChange={(event) => setQuery(event.target.value)} /><select aria-label="Najniższy poziom" value={level} onChange={(event) => setLevel(event.target.value)}>{LEVELS.map(([key, name]) => <option key={key} value={key}>{name}</option>)}</select><button type="button" aria-pressed={follow} onClick={() => setFollow(!follow)}>Przewijaj</button><button type="button" onClick={clear}>Wyczyść</button></div><div className="as-log" ref={list} role="log" tabIndex={0}>{shown.map((entry, index) => <div key={index} className={`as-log-${entry.level}`}><time>{time(entry.time)}</time><b title={entry.tag}>{entry.tag}</b><i>{entry.level}</i><pre>{line(entry.message)}</pre></div>)}{!shown.length && <p className="as-empty">{entries.length ? 'Żaden wpis nie pasuje do filtra.' : running ? 'Aplikacja działa i nie zapisała jeszcze żadnego wpisu.' : 'Uruchom aplikację, żeby zobaczyć wpisy.'}</p>}</div></div>
}

// --- debugger ---
export function childrenOf(rt, value) {
  if (value instanceof KList || value instanceof KArray) return value.a.slice(0, 100).map((entry, index) => [`[${index}]`, entry])
  if (value instanceof KSet) return [...value.m.values()].slice(0, 100).map((entry, index) => [`[${index}]`, entry])
  if (value instanceof KMap) return [...value.m.values()].slice(0, 100).map((entry) => [rt.str(entry.key), entry.value])
  if (value instanceof KEntry) return [['key', value.key], ['value', value.value]]
  if (value instanceof Obj) return value.kinds ? [['id', value.n.idName], ['text', value.n.text], ['visibility', value.n.visibility]].filter(([, entry]) => entry) : Object.entries(value.f).filter(([, entry]) => !entry?.unset)
  return []
}
export function showValue(rt, value) {
  if (value === null || value === undefined) return 'null'
  if (value?.unset) return 'bez wartości'
  if (typeof value === 'string') return `"${value.length > 120 ? `${value.slice(0, 120)}…` : value}"`
  if (value instanceof Chr) return `'${value.c}'`
  if (value instanceof KList || value instanceof KArray) return `size = ${value.a.length}`
  if (value instanceof KSet || value instanceof KMap) return `size = ${value.m.size}`
  if (value instanceof KFun) return 'lambda'
  if (value instanceof ClassRef) return value.cls.name
  if (value instanceof Obj && value.kinds) return `{${value.cls.name}${value.n.idName ? ` id/${value.n.idName}` : ''}}`
  if (value instanceof Obj && !value.cls.info?.mods?.includes('data') && !value.cls.superEnum) return `{${value.cls.name}}`
  try { return rt.str(value) } catch { return '{…}' }
}
const typeOf = (rt, value) => value === null || value === undefined ? '' : value instanceof Dbl ? value.float ? 'Float' : 'Double' : value?.unset ? '' : rt.typeName(value)
function ValueRow({ rt, name, value, level = 0, remove }) {
  const [open, setOpen] = useState(false)
  const items = childrenOf(rt, value)
  return <><div className="as-value-row" style={{ paddingLeft: 8 + level * 14 }}><button type="button" aria-expanded={items.length ? open : undefined} onClick={() => setOpen(!open)} disabled={!items.length}><span className={`as-caret ${open ? 'as-open' : ''}`}>{items.length ? '▸' : ''}</span><b>{name}</b> = <span>{showValue(rt, value)}</span><small>{typeOf(rt, value)}</small></button>{remove && <button type="button" aria-label="Usuń wyrażenie" onClick={remove}>×</button>}</div>{open && items.map(([key, entry]) => <ValueRow key={key} rt={rt} name={key} value={entry} level={level + 1} />)}</>
}
export function DebugPanel({ paused, frame, setFrame, watches, setWatches, onGo }) {
  const [text, setText] = useState('')
  if (!paused) return <p className="as-empty">Kliknij numer wiersza, aby ustawić punkt przerwania, i wybierz Debug. Tutaj zobaczysz zmienne.</p>
  const { rt, frames } = paused
  const list = [...frames].reverse()
  const own = list[frame] || list[0]
  const variables = []
  const seen = new Set()
  for (let scope = own.env; scope; scope = scope.up) { if (scope.self !== undefined && scope.self !== null && !seen.has('this')) { seen.add('this'); variables.unshift(['this', scope.self]) } if (scope.vars) for (const [name, cell] of scope.vars) if (!seen.has(name) && !cell.local) { seen.add(name); variables.push([name, cell.v]) } }
  const evaluate = (expression) => { try { return { value: rt.evaluate(expression, own) } } catch (error) { return { error: error.message } } }
  return <div className="as-debug"><section aria-label="Frames"><h4>Frames</h4>{list.map((entry, index) => <button type="button" key={index} className={`as-node ${index === frame ? 'as-selected' : ''}`} onClick={() => { setFrame(index); onGo(entry.file, index === 0 ? paused.line : entry.line) }}>{entry.name.split('.').slice(-2).join('.')}<small>:{index === 0 ? paused.line : entry.line}</small></button>)}</section>
    <section aria-label="Variables"><h4>Variables</h4><form onSubmit={(event) => { event.preventDefault(); if (text.trim()) { setWatches([...watches, text.trim()]); setText('') } }}><input aria-label="Wyrażenie" placeholder="Wyrażenie, np. lista.size" value={text} onChange={(event) => setText(event.target.value)} /></form>{watches.map((expression, index) => { const result = evaluate(expression); const remove = () => setWatches(watches.filter((_, at) => at !== index)); return result.error ? <div key={index} className="as-value-row"><button type="button" disabled><span className="as-caret" /><b>{expression}</b> = <span className="as-error">{result.error}</span></button><button type="button" aria-label="Usuń wyrażenie" onClick={remove}>×</button></div> : <ValueRow key={index} rt={rt} name={expression} value={result.value} remove={remove} /> })}{variables.map(([name, value]) => <ValueRow key={name} rt={rt} name={name} value={value} />)}</section></div>
}
