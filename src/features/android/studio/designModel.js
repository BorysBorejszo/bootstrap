// Model projektanta: podgląd układu bez uruchamiania kodu oraz edycje pliku XML.
import { api } from './apiIndex.js'
import { LayoutEngine, roughText } from './androidLayout.js'
import { ProjectResources, attrOf, parseXml, readManifest } from './resources.js'
import { InflateError, applyAttribute, attach, inflate, initView, viewClassName } from './views.js'
import { ATTRIBUTES, isContainerTag, isKind, prefixOf, shortTag, tagInfo } from './layoutInfo.js'
import { encodeXml, insertEdit as insertXaml, pathOf } from '../../wpf/studio/xaml.js'

// Atrybuty w plikach Androida stoją o cztery spacje głębiej niż znacznik, a kod wspólny z XAML wyrównuje je do znacznika.
export function insertEdit(text, parent, snippet, before = null) {
  const lines = snippet.replace(/\r/g, '').split('\n')
  const indents = lines.slice(1).filter((line) => line.trim()).map((line) => /^[ \t]*/.exec(line)[0].length)
  const closing = /^\s*<\//.test(lines.at(-1))
  const base = indents.length ? closing ? indents.at(-1) : Math.min(...indents) - 4 : 0
  const body = lines.map((line, index) => index && line.trim() ? ' '.repeat(Math.max(0, /^[ \t]*/.exec(line)[0].length - base)) + line.trimStart() : line.trimStart()).join('\n')
  return insertXaml(text, parent, body, before).map((edit) => {
    if (!indents.length) return edit
    // Wcięcie docelowe to wcięcie pierwszego wiersza wstawianego fragmentu.
    const own = before ? /[^\n]*$/.exec(text.slice(0, before.start))[0] : /\n([ \t]*)<[^/]/.exec(edit.text)?.[1] ?? ''
    const placed = body.split('\n').map((line, index) => line.trim() ? (index || !before ? own : '') + line : '').join('\n')
    if (before) return { ...edit, text: `${placed}\n${own}` }
    const tail = /\n([ \t]*(?:<\/[\w.]+>)?)$/.exec(edit.text)[1]
    return { ...edit, text: `${parent.selfClosing ? '>' : ''}\n${placed}\n${tail}` }
  })
}

const classes = new Map()
function viewClass(name) { if (classes.has(name)) return classes.get(name); const info = api().find(name); if (!info) return null; const parents = info.supers.map((entry) => api().find(entry.type.name)).filter((entry) => entry && !entry.isInterface); const cls = { name: info.name, superCls: parents.length ? viewClass(parents[0].path) : null }; classes.set(name, cls); return cls }

export class DesignHost {
  constructor(files, { device, landscape = false, dark = false, theme = null, measureText = roughText } = {}) {
    this.files = files; this.base = device; this.landscape = landscape; this.dark = dark
    this.manifest = readManifest(files)
    this.res = new ProjectResources(files, { dark, landscape })
    this.res.setTheme(theme || this.manifest.theme)
    this.engine = new LayoutEngine(measureText)
    this.focused = null
    this.version = 0
    this.problems = []
    this.top = null
  }
  get device() { const { width, height } = this.base; return this.landscape ? { width: height, height: width } : { width, height } }
  now() { return Date.now() }
  changed() {}
  refresh() {}
  barHeight() { return this.res.actionBar && this.top && !this.top.partial ? 56 : 0 }
  layoutScreen() { const { width, height } = this.device; const { view } = this.top; const room = { width, height: height - 48 - this.barHeight() }; const { w, h } = view.n.lp; this.engine.measure(view, { mode: w === -2 ? 1 : 2, size: w > 0 ? w : width }, { mode: h === -2 ? 1 : 2, size: h > 0 ? h : room.height }); this.engine.place(view, 0, 0, view.n.mw, view.n.mh); return room }
  *createView(name) {
    const short = name.slice(name.lastIndexOf('.') + 1)
    let cls = viewClass(short)
    if (!cls) for (const file of this.files) { const match = file.name.endsWith('.kt') && new RegExp(`class\\s+${short}\\b[^{]*:\\s*(\\w+)\\s*\\(`).exec(file.content); if (match) cls = viewClass(match[1]) }
    if (!cls) return null
    const view = { cls, n: {} }
    initView(this, view)
    if (!view.kinds.has('View')) return null
    return view
  }
  load(text, title) {
    this.problems = []
    this.error = ''
    try {
      const run = inflate(this, text, { design: true, problems: this.problems })
      let step = run.next()
      while (!step.done) step = run.next()
      const view = step.value
      view.n.lp = { ...view.n.lp }
      for (const entry of views(view)) if (entry.kinds.has('Spinner')) { const row = { cls: viewClass('TextView'), n: {} }; initView(this, row); row.n.text = entry.n.entries?.[0] ?? 'Item 1'; row.n.textSize = 16; row.n.pad = [8, 0, 8, 0]; attach(entry, row) }
      const activity = this.manifest.launcher
      this.top = { view, title: title || this.res.string(activity?.label || this.manifest.label) || '', partial: view.n.lp.h === -2 }
      this.layoutScreen()
    } catch (error) { if (!(error instanceof InflateError)) throw error; this.error = error.message }
    return this
  }
}
// Ścieżki widoków w pliku XML: mapa widok → ścieżka i odwrotnie, razem z położeniem względem rodzica.
export class ViewMap {
  constructor(host) {
    this.host = host
    this.paths = new Map()
    if (host?.top) for (const view of views(host.top.view)) if (view.n.node) { let node = view.n.node; const parts = []; while (node.parent) { parts.unshift(node.parent.children.indexOf(node)); node = node.parent } this.paths.set(view, parts.join('.')) }
    this.byPath = new Map([...this.paths].map(([view, path]) => [path, view]))
  }
  view(node) { return this.byPath.get(typeof node === 'string' ? node : pathOf(node)) }
  // Położenie w rodzicu (dp) oraz wysokość linii bazowej.
  box(node) { const view = this.view(node); if (!view?.n.box) return null; const { x, y, w, h } = view.n.box; return { x: Math.round(x), y: Math.round(y), w: Math.round(w), h: Math.round(h), view, base: this.host.engine.baseline(view) } }
  widgets(container) { return container.children.flatMap((node) => { const box = this.box(node); return box ? [{ ...box, node, path: pathOf(node) }] : [] }) }
}
// Rozmiar nowego widoku przed wstawieniem — do podglądu przeciągania i wyśrodkowania pod kursorem.
export function measureItem(files, options, item, container) {
  const host = new DesignHost(files, options).load(item.snippet.startsWith('<include') ? '<View android:layout_width="200dp" android:layout_height="100dp" />' : `<FrameLayout xmlns:android="http://schemas.android.com/apk/res/android" xmlns:app="http://schemas.android.com/apk/res-auto" android:layout_width="match_parent" android:layout_height="match_parent">${item.snippet}</FrameLayout>`)
  const box = host.top?.view.n.children[0]?.n.box
  return box ? { w: Math.min(Math.round(box.w), container?.w || 9999), h: Math.min(Math.round(box.h), container?.h || 9999) } : { w: 48, h: 48 }
}
// Pola siatki GridLayout, także puste za ostatnią kolumną i wierszem.
export function gridCell(view, x, y) { const { colW = [], rowH = [] } = view.n.tracks || {}; const [l, t] = view.n.pad; const find = (sizes, at, end) => { let from = 0; for (const [index, size] of sizes.entries()) { if (at < from + size) return [index, from, size]; from += size } return [sizes.filter(Boolean).length ? sizes.length : 0, from, Math.max(0, end - from)] }; const [column, left, w] = find(view.n.children.length ? colW : [], x - l, view.n.box.w - l); const [row, top, h] = find(view.n.children.length ? rowH : [], y - t, view.n.box.h - t); return { row, column, rect: { x: left + l, y: top + t, w, h } } }
export function* views(view) { yield view; for (const child of view.n.children) yield* views(child) }
export const isSelectable = (node) => Boolean(node && node.name !== 'requestFocus')
export function containerOf(node) { for (let current = node; current; current = current.parent) if (isContainerTag(current.name) && !(/ScrollView$/.test(current.name) && current.children.length)) return current; return null }
export const idOf = (node) => /\/([\w.]+)$/.exec(attrOf(node, 'android:id') || '')?.[1] || ''
export const fullName = (name) => `${prefixOf(name)}${name}`

// Android Studio układa atrybuty w stałej kolejności: przestrzenie nazw, id, name, style, rozmiar, layout_*, android:*, app:*, tools:*.
const RANKS = [/^xmlns:android$/, /^xmlns/, /^android:id$/, /:id$/, /^android:name$/, /^name$/, /^style$/, /^android:layout_width$/, /^android:layout_height$/, /^android:layout_/, /^android:(width|height)$/, /^android:/, /^app:/, /^tools:/]
const rank = (name) => { const at = RANKS.findIndex((pattern) => pattern.test(name)); return at < 0 ? 6 : at }
const SIDE_ORDER = ['Width', 'Height', 'InParent', 'Horizontal', 'Vertical', 'Baseline', 'Start', 'Left', 'Top', 'End', 'Right', 'Bottom']
const plain = (name) => { const side = SIDE_ORDER.find((entry) => name.includes(entry)); return [side ? name.replace(side, '') : name, side ? SIDE_ORDER.indexOf(side) : -1] }
export function compareAttributes(a, b) { const first = rank(a) - rank(b); if (first) return first; if (!a.startsWith('android:')) return a < b ? -1 : a > b ? 1 : 0; const [left, right] = [plain(a), plain(b)]; return left[0] < right[0] ? -1 : left[0] > right[0] ? 1 : left[1] - right[1] }
export const attributeKey = (name) => name.includes(':') || name === 'style' || name === 'layout' || name === 'class' ? name : fullName(name)
// Nowe atrybuty trafiają do osobnych wierszy, tak jak formatuje je Android Studio.
export function setAttributes(text, node, values) {
  const edits = []
  const added = new Map()
  const last = node.attrs.at(-1)
  const lineOf = (offset) => text.slice(text.lastIndexOf('\n', offset - 1) + 1, offset)
  const own = last && /^\s*$/.test(lineOf(last.start)) ? lineOf(last.start) : `${/^[ \t]*/.exec(lineOf(node.start))[0]}    `
  for (const [name, value] of Object.entries(values)) {
    const key = attributeKey(name)
    const existing = node.attrs.find((entry) => entry.name === key)
    if (value === null || value === undefined || value === '') { if (existing) { let s = existing.start; while (/\s/.test(text[s - 1])) s -= 1; edits.push({ s, e: existing.end, text: '' }) } continue }
    if (existing) { if (existing.value !== String(value)) edits.push({ s: existing.valueStart, e: existing.valueEnd, text: encodeXml(value) }); continue }
    // Miejsce nowego atrybutu: za ostatnim, który w kolejności Androida stoi przed nim.
    let after = null
    for (const entry of node.attrs) if (compareAttributes(entry.name, key) < 0) after = entry
    const at = after?.end ?? node.nameEnd
    if (!added.has(at)) added.set(at, [])
    added.get(at).push([key, value])
  }
  for (const [at, entries] of added) {
    const code = entries.sort(([a], [b]) => compareAttributes(a, b)).map(([key, value]) => `\n${own}${key}="${encodeXml(value)}"`).join('')
    // Atrybut stojący w wierszu znacznika przechodzi do nowego wiersza.
    const next = node.attrs.find((entry) => entry.start > at)
    const tail = at === node.nameEnd && next && !/\n/.test(text.slice(at, next.start)) ? `\n${own}` : ''
    const removed = edits.find((edit) => edit.text === '' && edit.e === at)
    if (removed) removed.text = code
    else if (tail) edits.push({ s: at, e: next.start, text: code + tail })
    else edits.push({ s: at, e: at, text: code })
  }
  return edits
}
export function freeId(text, base) { const used = new Set([...text.matchAll(/@\+?id\/([\w.]+)/g)].map((match) => match[1])); if (!used.has(base)) return base; let number = 2; while (used.has(`${base}${number}`)) number += 1; return `${base}${number}` }
// Nazwa id nowego widoku: z nazwy znacznika, a przy polach tekstowych także z rodzaju danych (editTextPhone). Układy nie dostają id.
const KEYWORDS = new Set(['switch', 'include'])
export function baseId(tag, inputType = '') { const short = shortTag(tag); const name = short[0].toLowerCase() + short.slice(1); return short === 'EditText' && inputType ? `editText${inputType[0].toUpperCase()}${inputType.slice(1).split('|')[0]}` : name }
// Widoki, które Android Studio traktuje jak kontenery: bez id i z rozmiarem na całe dostępne miejsce.
const isGroup = (tag) => isKind(tag, 'ViewGroup') && !/^(Spinner|NumberPicker|DatePicker|TimePicker|Toolbar|MaterialToolbar)$/.test(shortTag(tag))
export const needsId = (tag) => !/^(include|merge|Space|requestFocus)$/.test(shortTag(tag)) && !isGroup(tag)
export function newId(text, tag, inputType) { const base = baseId(tag, inputType); if (!KEYWORDS.has(base)) return freeId(text, base); const used = new Set([...text.matchAll(/@\+?id\/([\w.]+)/g)].map((match) => match[1])); let number = 1; while (used.has(`${base}${number}`)) number += 1; return `${base}${number}` }

export const isConstraintLayout = (node) => /ConstraintLayout$/.test(node?.name || '')
const px = (value) => `${Math.trunc(value)}dp`
const attributesOf = (node) => Object.fromEntries(node.attrs.map((entry) => [entry.name, entry.value]))
// Rozmiar nowego widoku w LinearLayout: kontenery wypełniają miejsce, a w pionowym układzie zwykłe widoki dostają pełną szerokość.
function linearValues(tag, values, container) {
  const vertical = attrOf(container, 'android:orientation') === 'vertical' || /^(RadioGroup|TableLayout)$/.test(shortTag(container.name))
  const result = {}
  if (isGroup(tag)) { result.layout_width = 'match_parent'; result.layout_height = 'match_parent' } else if (vertical) result.layout_width = 'match_parent'; else result.layout_weight = '1'
  const weights = container.children.map((child) => attrOf(child, 'android:layout_weight') || '')
  if (weights.length && weights[0] && Number(weights[0]) && weights.every((weight) => weight === weights[0])) {
    result.layout_weight = weights[0]
    const size = vertical ? 'layout_height' : 'layout_width'
    if (container.children.every((child) => /^0(dp|dip|px)?$/.test(attrOf(child, `android:${size}`) || ''))) result[size] = '0dp'
  }
  return { ...values, ...result }
}
// Wartości zależne od kontenera, do którego trafia widok. place.x i place.y to położenie w kontenerze w dp.
export function placeValues(tag, current, container, { x = 0, y = 0, row, column, guide, fill } = {}) {
  const parent = shortTag(container.name)
  if (/^Guideline$/.test(shortTag(tag))) return guide === undefined ? { layout_constraintGuide_begin: '20dp' } : { layout_constraintGuide_begin: px(Math.max(0, guide)) }
  if (/^(Barrier|Group)$/.test(shortTag(tag))) return {}
  if (/ConstraintLayout$/.test(parent)) {
    // Widok wypełniający rodzica zajmuje wolne miejsce z odstępem 1 dp. Ograniczenia dodaje się samemu.
    const values = { 'tools:layout_editor_absoluteX': px(x), 'tools:layout_editor_absoluteY': px(y) }
    if (current['android:layout_width'] === 'match_parent' && fill) { values.layout_width = px(fill.w); values['tools:layout_editor_absoluteX'] = px(fill.x) }
    if (current['android:layout_height'] === 'match_parent' && fill) { values.layout_height = px(fill.h); values['tools:layout_editor_absoluteY'] = px(fill.y) }
    return values
  }
  if (parent === 'GridLayout') return row === undefined ? {} : { layout_row: String(row), layout_column: String(column) }
  if (/^(LinearLayout|RadioGroup|TableRow|TableLayout)$/.test(parent)) return linearValues(tag, {}, container)
  if (/ScrollView$/.test(parent)) return parent === 'HorizontalScrollView' ? { layout_width: 'wrap_content', layout_height: 'match_parent' } : { layout_width: 'match_parent', layout_height: 'wrap_content' }
  return {}
}
export function insertView(text, container, item, { before = null, values: extra = {}, ...place } = {}) {
  let snippet = item.snippet
  // Wstawiany fragment może mieć własne id, które w układzie już istnieją.
  for (const match of [...snippet.matchAll(/@\+id\/(\w+)/g)]) { const next = freeId(text, match[1]); if (next !== match[1]) snippet = snippet.replaceAll(`@+id/${match[1]}`, `@+id/${next}`) }
  const parsed = parseXml(snippet).root
  const current = attributesOf(parsed)
  const given = /\/(\w+)$/.exec(current['android:id'] || '')?.[1]
  const id = given || (needsId(item.tag) ? newId(text, item.tag, current['android:inputType']) : null)
  const edits = setAttributes(snippet, parsed, { ...(id && !given ? { id: `@+id/${id}` } : {}), ...(item.tag === 'include' ? {} : placeValues(item.tag, current, container, place)), ...extra })
  return { edits: insertEdit(text, container, apply(snippet, edits), before), id }
}
const apply = (text, edits) => [...edits].sort((a, b) => b.s - a.s).reduce((result, edit) => result.slice(0, edit.s) + edit.text + result.slice(edit.e), text)
export function ensureNamespace(text, root) { const edits = []; for (const [prefix, url] of [['app', 'http://schemas.android.com/apk/res-auto'], ['tools', 'http://schemas.android.com/tools']]) if (new RegExp(`\\s${prefix}:`).test(text) && !root.attrs.some((entry) => entry.name === `xmlns:${prefix}`)) { const at = root.attrs.find((entry) => entry.name === 'xmlns:android')?.end ?? root.nameEnd; edits.push({ s: at, e: at, text: `\n    xmlns:${prefix}="${url}"` }) } return edits }

const SIDES = { start: ['layout_constraintStart_toStartOf', 'layout_constraintStart_toEndOf'], end: ['layout_constraintEnd_toEndOf', 'layout_constraintEnd_toStartOf'], top: ['layout_constraintTop_toTopOf', 'layout_constraintTop_toBottomOf'], bottom: ['layout_constraintBottom_toBottomOf', 'layout_constraintBottom_toTopOf'] }
const MARGIN = { start: 'layout_marginStart', end: 'layout_marginEnd', top: 'layout_marginTop', bottom: 'layout_marginBottom' }
export const constraintOf = (node, side) => { for (const [index, name] of SIDES[side].entries()) { const value = attrOf(node, `app:${name}`); if (value) return { name, target: value === 'parent' ? 'parent' : /\/([\w.]+)$/.exec(value)?.[1] || '', edge: index === 0 ? side : { start: 'end', end: 'start', top: 'bottom', bottom: 'top' }[side] } } return null }

// --- ConstraintLayout: te same reguły co w projektancie Android Studio ---
const C = (name) => `app:layout_constraint${name}`
const LEGACY = { start: ['Left_toLeftOf', 'Left_toRightOf'], end: ['Right_toRightOf', 'Right_toLeftOf'] }
const PAIRS = { start: ['Start_toStartOf', 'Start_toEndOf'], end: ['End_toEndOf', 'End_toStartOf'], top: ['Top_toTopOf', 'Top_toBottomOf'], bottom: ['Bottom_toBottomOf', 'Bottom_toTopOf'], baseline: ['Baseline_toBaselineOf'] }
const OPPOSITE = { start: 'end', end: 'start', top: 'bottom', bottom: 'top' }
const SIDE_MARGIN = { start: ['android:layout_marginStart', 'android:layout_marginLeft'], end: ['android:layout_marginEnd', 'android:layout_marginRight'], top: ['android:layout_marginTop'], bottom: ['android:layout_marginBottom'] }
export const targetName = (value) => value === 'parent' ? 'parent' : /\/([\w.]+)$/.exec(value || '')?.[1] || ''
// Zmiany atrybutów widoku zbierane przed zapisem: odczyt widzi już nowe wartości.
export class Draft {
  constructor(node, box = { x: 0, y: 0, w: 0, h: 0 }) { this.node = node; this.box = box; this.values = {} }
  get(name) { return Object.hasOwn(this.values, name) ? this.values[name] ?? undefined : attrOf(this.node, name) }
  set(name, value) { const now = attrOf(this.node, name); if ((value ?? undefined) === now) delete this.values[name]; else this.values[name] = value ?? null; return this }
  clear(...names) { names.forEach((name) => this.set(name, null)); return this }
  has(side) { return Boolean(this.link(side)) }
  link(side) { for (const [index, name] of [...PAIRS[side], ...(LEGACY[side] || [])].entries()) { const value = this.get(C(name)); if (value) return { name: C(name), target: targetName(value), edge: side === 'baseline' ? 'baseline' : index % 2 ? OPPOSITE[side] : side } } return null }
  unlink(side) { this.clear(...[...PAIRS[side], ...(LEGACY[side] || [])].map(C)); return this }
  margin(side) { for (const name of [...(SIDE_MARGIN[side] || []), side === 'start' || side === 'end' ? 'android:layout_marginHorizontal' : 'android:layout_marginVertical', 'android:layout_margin']) { const value = this.get(name); if (value) return Number.parseFloat(value) || 0 } return 0 }
  setMargin(side, value) { const [own, old] = SIDE_MARGIN[side]; if (old) this.set(old, null); this.set(own, value ? typeof value === 'string' ? value : px(value) : null); return this }
  connect(side, target, edge = side) {
    const name = side === 'baseline' ? PAIRS.baseline[0] : PAIRS[side][edge === side ? 0 : 1]
    this.unlink(side).set(C(name), target === 'parent' ? 'parent' : `@+id/${target}`)
    return this
  }
}
const X = 'tools:layout_editor_absoluteX'
const Y = 'tools:layout_editor_absoluteY'
const BIAS = { h: 'app:layout_constraintHorizontal_bias', v: 'app:layout_constraintVertical_bias' }
// Usuwa atrybuty bez znaczenia: marginesy boków bez połączenia, bias bez dwóch połączeń i położenie edytora przy ograniczeniach.
export function cleanup(draft) {
  const { node } = draft
  if (/^(Guideline|Barrier|Group)$/.test(shortTag(node.name))) return draft.clear(X, Y)
  const all = draft.get('android:layout_margin') || draft.get('android:layout_marginHorizontal') || draft.get('android:layout_marginVertical')
  for (const side of ['start', 'end', 'top', 'bottom']) { const [own] = SIDE_MARGIN[side]; if (!draft.has(side) || (draft.get(own) === '0dp' && !all)) draft.clear(...SIDE_MARGIN[side]); else if (draft.get(own) && SIDE_MARGIN[side][1]) draft.clear(SIDE_MARGIN[side][1]) }
  if (!(draft.has('start') && draft.has('end'))) draft.clear(BIAS.h)
  if (!(draft.has('top') && draft.has('bottom'))) draft.clear(BIAS.v)
  if (draft.has('start') || draft.has('end')) draft.clear(X); else { if (!draft.get(X)) draft.set(X, px(draft.box.x)); draft.clear('app:layout_constraintHorizontal_chainStyle') }
  if (draft.has('top') || draft.has('bottom') || draft.has('baseline')) draft.clear(Y); else { if (!draft.get(Y)) draft.set(Y, px(draft.box.y)); draft.clear('app:layout_constraintVertical_chainStyle') }
  return draft
}
export function disconnect(node, box, side) { const draft = new Draft(node, box).unlink(side); if (side !== 'baseline') { draft.clear(...SIDE_MARGIN[side]); draft.clear(side === 'start' || side === 'end' ? BIAS.h : BIAS.v) } return cleanup(draft).values }
export function clearConstraints(node, box) { const draft = new Draft(node, box); for (const entry of node.attrs) if (/^app:layout_(constraint(?!Guide)|constrained|goneMargin)/.test(entry.name)) draft.set(entry.name, null); for (const side of ['start', 'end', 'top', 'bottom']) draft.clear(...SIDE_MARGIN[side]); draft.set(X, px(box.x)).set(Y, px(box.y)); return cleanup(draft).values }
// Połączenie punktu zaczepienia. margin to domyślny margines z paska narzędzi; distance podaje rzeczywistą odległość (z Ctrl).
export function connect(node, box, side, target, edge, { margin = 0, distance = null } = {}) {
  const draft = new Draft(node, box)
  if (side === 'baseline') { draft.unlink('top').unlink('bottom').clear(BIAS.v, ...SIDE_MARGIN.top, ...SIDE_MARGIN.bottom).connect('baseline', target); return cleanup(draft).values }
  if (side === 'top' || side === 'bottom') draft.unlink('baseline')
  draft.connect(side, target, edge)
  const other = draft.link(OPPOSITE[side])
  if (other && other.target === target) draft.clear(...SIDE_MARGIN[OPPOSITE[side]])
  else draft.setMargin(side, distance === null ? margin : Math.max(0, distance))
  return cleanup(draft).values
}
const SNAP = 4
// Przesunięcie widoku w ConstraintLayout do punktu x, y (w układzie rodzica): dwa połączenia zmieniają bias, jedno margines, a brak połączeń położenie w edytorze.
// edgeOf(nazwa, krawędź) zwraca położenie krawędzi innego widoku albo rodzica (z uwzględnieniem paddingu).
export function moveTo(node, box, x, y, edgeOf, chained = {}) {
  const draft = new Draft(node, box)
  for (const [low, high, at, size, bias, key, chain] of [['start', 'end', x, box.w, BIAS.h, X, 'h'], ['top', 'bottom', y, box.h, BIAS.v, Y, 'v']]) {
    const first = draft.link(low)
    const last = draft.link(high)
    const from = first && edgeOf(first.target, first.edge)
    const to = last && edgeOf(last.target, last.edge)
    if (first && last) { if (chained[chain]) continue; const begin = from + draft.margin(low); const room = to - draft.margin(high) - begin - size; const value = Math.trunc(Math.max(0, Math.min(1, (at - begin) / room)) * 1000) / 1000; draft.set(bias, Number.isNaN(value) || value === 0.5 ? null : String(value)) } else if (first) draft.setMargin(low, Math.trunc(Math.max(0, at - from) / SNAP) * SNAP)
    else if (last) draft.setMargin(high, Math.trunc(Math.max(0, to - (at + size)) / SNAP) * SNAP)
    else if (!(chain === 'v' && draft.has('baseline'))) draft.set(key, px(at))
  }
  return cleanup(draft).values
}
// Prowadnica przesuwa się w tej samej jednostce, w której jest zapisana: od początku, od końca albo w procentach.
export function moveGuideline(node, position, size) {
  const at = Math.round(position)
  if (attrOf(node, 'app:layout_constraintGuide_end') && !attrOf(node, 'app:layout_constraintGuide_begin')) return { layout_constraintGuide_end: px(size - at) }
  if (attrOf(node, 'app:layout_constraintGuide_percent') && !attrOf(node, 'app:layout_constraintGuide_begin')) return { layout_constraintGuide_percent: String(Math.round(Math.max(0, Math.min(1, at / size)) * 100) / 100) }
  return { layout_constraintGuide_begin: px(at) }
}
export function cycleGuideline(node, position, size) { const at = Math.round(position); const names = ['begin', 'end', 'percent'].map((name) => `layout_constraintGuide_${name}`); const now = names.findIndex((name) => attrOf(node, `app:${name}`)); const next = (now + 1) % 3; return { [names[0]]: null, [names[1]]: null, [names[2]]: null, [names[next]]: next === 0 ? px(at) : next === 1 ? px(size - at) : String(Math.round(at / size * 100) / 100) } }
// Atrybuty, które tracą sens po przeniesieniu do innego kontenera.
export function leaveParent(node, parent) {
  const name = shortTag(parent.name)
  const pattern = /ConstraintLayout$/.test(name) ? /^(app:layout_(constraint|constrained|goneMargin)|tools:layout_editor_absolute)/ : name === 'RelativeLayout' ? /^android:layout_(below|above|to|align|center)/ : name === 'GridLayout' ? /^android:layout_(row|column)/ : /^(LinearLayout|RadioGroup|TableRow|TableLayout)$/.test(name) ? /^android:layout_(weight|column|span)$/ : null
  return pattern ? Object.fromEntries(node.attrs.filter((entry) => pattern.test(entry.name)).map((entry) => [entry.name, null])) : {}
}
// Po usunięciu widoku połączenia do niego też znikają, a widok zostaje w tym samym miejscu ekranu.
export function forgetTargets(node, box, names) { const draft = new Draft(node, box); let changed = false; for (const side of ['start', 'end', 'top', 'bottom', 'baseline']) { const link = draft.link(side); if (link && names.has(link.target)) { draft.unlink(side); changed = true } } return changed ? cleanup(draft).values : {} }

// Linie, do których widok przyciąga się podczas przeciągania: środek i odstęp 16 dp rodzica oraz krawędzie sąsiadów.
export function notches(size, parent, others) {
  const list = { x: [], y: [] }
  for (const [axis, at, wide, own] of [['x', 'x', 'w', size.w], ['y', 'y', 'h', size.h]]) {
    const total = parent[wide]
    list[axis].push({ value: Math.trunc(total / 2) - Math.trunc(own / 2), line: total / 2, gap: 8, kind: 'center' }, { value: 16, line: 16, gap: 8, kind: 'low' }, { value: total - own - 16, line: total - 16, gap: 8, kind: 'high' })
    for (const box of others) { const low = box[at]; const high = low + box[wide]; list[axis].push({ value: low, line: low, gap: 6, box }, { value: high, line: high, gap: 6, box }, { value: low - own, line: low, gap: 6, box }, { value: high - own, line: high, gap: 6, box }) }
  }
  return list
}
export const snapTo = (value, list) => { let best = null; for (const notch of list) { const distance = Math.abs(value - notch.value); if (distance <= notch.gap && (!best || distance < best.distance)) best = { ...notch, distance } } return best }
// Włączone automatyczne łączenie dodaje ograniczenia do rodzica, gdy widok przyciągnął się do jego środka albo marginesu.
export function autoConnect(draft, snapped) {
  for (const [notch, low, high] of [[snapped.x, 'start', 'end'], [snapped.y, 'top', 'bottom']]) {
    if (!notch?.kind || draft.has(low) || draft.has(high) || (low === 'top' && draft.has('baseline'))) continue
    if (notch.kind === 'center') draft.connect(low, 'parent').connect(high, 'parent').clear(...SIDE_MARGIN[low], ...SIDE_MARGIN[high])
    else { const side = notch.kind === 'low' ? low : high; draft.connect(side, 'parent').setMargin(side, 16) }
  }
  return cleanup(draft)
}
export const isGuideline = (node) => shortTag(node.name) === 'Guideline'
export const isVerticalGuide = (node) => attrOf(node, 'android:orientation') === 'vertical'
export { SIDES, MARGIN, ATTRIBUTES, applyAttribute, pathOf, tagInfo }
