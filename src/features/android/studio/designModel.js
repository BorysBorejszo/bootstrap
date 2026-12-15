// Model projektanta: podgląd układu bez uruchamiania kodu oraz edycje pliku XML.
import { api } from './apiIndex.js'
import { LayoutEngine, roughText } from './androidLayout.js'
import { ProjectResources, attrOf, parseXml, readManifest } from './resources.js'
import { InflateError, applyAttribute, attach, inflate, initView, viewClassName } from './views.js'
import { ATTRIBUTES, isContainerTag, prefixOf, tagInfo } from './layoutInfo.js'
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
export function* views(view) { yield view; for (const child of view.n.children) yield* views(child) }
export const isSelectable = (node) => Boolean(node && node.name !== 'requestFocus')
export function containerOf(node) { for (let current = node; current; current = current.parent) if (isContainerTag(current.name) && !(/ScrollView$/.test(current.name) && current.children.length)) return current; return null }
export const idOf = (node) => /\/([\w.]+)$/.exec(attrOf(node, 'android:id') || '')?.[1] || ''
export const fullName = (name) => `${prefixOf(name)}${name}`

// Nowe atrybuty trafiają do osobnych wierszy, tak jak formatuje je Android Studio.
export function setAttributes(text, node, values) {
  const edits = []
  let added = ''
  const last = node.attrs.at(-1)
  const lineOf = (offset) => text.slice(text.lastIndexOf('\n', offset - 1) + 1, offset)
  const own = last && /^\s*$/.test(lineOf(last.start)) ? lineOf(last.start) : `${/^[ \t]*/.exec(lineOf(node.start))[0]}    `
  for (const [name, value] of Object.entries(values)) {
    const key = name.includes(':') || name === 'style' ? name : fullName(name)
    const existing = node.attrs.find((entry) => entry.name === key)
    if (value === null || value === undefined || value === '') { if (existing) { let s = existing.start; while (/\s/.test(text[s - 1])) s -= 1; edits.push({ s, e: existing.end, text: '' }) } continue }
    if (existing) { if (existing.value !== String(value)) edits.push({ s: existing.valueStart, e: existing.valueEnd, text: encodeXml(value) }); continue }
    if (key === 'android:id' && node.attrs.length) { const first = node.attrs.find((entry) => !entry.name.startsWith('xmlns')) || node.attrs[0]; edits.push({ s: first.start, e: first.start, text: `${key}="${encodeXml(value)}"\n${own}` }); continue }
    added += `\n${own}${key}="${encodeXml(value)}"`
  }
  const at = last?.end ?? node.nameEnd
  // Usunięcie ostatniego atrybutu i dopisanie nowego nie mogą na siebie zachodzić.
  if (added) { const tail = edits.find((edit) => edit.text === '' && edit.e === at); if (tail) tail.text = added; else edits.push({ s: at, e: at, text: added }) }
  return edits
}
export function freeId(text, base) { const used = new Set([...text.matchAll(/@\+?id\/([\w.]+)/g)].map((match) => match[1])); if (!used.has(base)) return base; let number = 2; while (used.has(`${base}${number}`)) number += 1; return `${base}${number}` }
const round = (value) => Math.max(0, Math.round(value))
export function insertView(text, container, item, { x = 16, y = 16, before = null } = {}) {
  const short = viewClassName(item.tag)
  const base = short[0].toLowerCase() + short.slice(1)
  const id = item.tag === 'include' ? null : freeId(text, /^EditText/.test(short) ? 'editText' : base)
  let snippet = item.snippet
  // Wstawiany fragment może mieć własne id (np. opcje RadioGroup), które w układzie już istnieją.
  for (const match of [...snippet.matchAll(/@\+id\/(\w+)/g)]) { const next = freeId(text, match[1]); if (next !== match[1]) snippet = snippet.replaceAll(`@+id/${match[1]}`, `@+id/${next}`) }
  const parsed = parseXml(snippet).root
  const values = id ? { id: `@+id/${id}` } : {}
  if (/ConstraintLayout$/.test(container.name) && !/Guideline$/.test(item.tag)) {
    Object.assign(values, { layout_constraintStart_toStartOf: 'parent', layout_constraintTop_toTopOf: 'parent', layout_marginStart: x ? `${round(x)}dp` : null, layout_marginTop: y ? `${round(y)}dp` : null })
    if (attrOf(parsed, 'android:layout_width') === 'match_parent') Object.assign(values, { layout_width: '0dp', layout_constraintEnd_toEndOf: 'parent', layout_marginEnd: values.layout_marginStart })
    if (attrOf(parsed, 'android:layout_height') === 'match_parent') Object.assign(values, { layout_height: '0dp', layout_constraintBottom_toBottomOf: 'parent' })
  }
  const edits = setAttributes(snippet, parsed, values)
  const body = apply(snippet, edits)
  return { edits: insertEdit(text, container, body, before), id }
}
const apply = (text, edits) => [...edits].sort((a, b) => b.s - a.s).reduce((result, edit) => result.slice(0, edit.s) + edit.text + result.slice(edit.e), text)
export function ensureNamespace(text, root) { const edits = []; for (const [prefix, url] of [['app', 'http://schemas.android.com/apk/res-auto'], ['tools', 'http://schemas.android.com/tools']]) if (new RegExp(`\\s${prefix}:`).test(text) && !root.attrs.some((entry) => entry.name === `xmlns:${prefix}`)) { const at = root.attrs.find((entry) => entry.name === 'xmlns:android')?.end ?? root.nameEnd; edits.push({ s: at, e: at, text: `\n    xmlns:${prefix}="${url}"` }) } return edits }

const SIDES = { start: ['layout_constraintStart_toStartOf', 'layout_constraintStart_toEndOf'], end: ['layout_constraintEnd_toEndOf', 'layout_constraintEnd_toStartOf'], top: ['layout_constraintTop_toTopOf', 'layout_constraintTop_toBottomOf'], bottom: ['layout_constraintBottom_toBottomOf', 'layout_constraintBottom_toTopOf'] }
const MARGIN = { start: 'layout_marginStart', end: 'layout_marginEnd', top: 'layout_marginTop', bottom: 'layout_marginBottom' }
export const constraintOf = (node, side) => { for (const [index, name] of SIDES[side].entries()) { const value = attrOf(node, `app:${name}`); if (value) return { name, target: value === 'parent' ? 'parent' : /\/([\w.]+)$/.exec(value)?.[1] || '', edge: index === 0 ? side : { start: 'end', end: 'start', top: 'bottom', bottom: 'top' }[side] } } return null }
// Łączy bok widoku z bokiem innego widoku albo rodzica; target === null usuwa połączenie.
export function connect(side, target, edge) { const [same, cross] = SIDES[side]; if (!target) return { [same]: null, [cross]: null, [MARGIN[side]]: null }; const value = target === 'parent' ? 'parent' : `@id/${target}`; return edge === side ? { [same]: value, [cross]: null, [MARGIN[side]]: null } : { [cross]: value, [same]: null, [MARGIN[side]]: null } }
// Przesunięcie widoku w ConstraintLayout: przy jednym połączeniu zmienia margines, przy dwóch — przesunięcie (bias).
export function moveIn(node, view, dx, dy) {
  const values = {}
  const { lp, box } = view.n
  const parent = view.n.parent.n.box
  for (const [low, high, delta, near, far, size, total, bias, key] of [['start', 'end', dx, 'ml', 'mr', box.w, parent.w, 'layout_constraintHorizontal_bias', 'hBias'], ['top', 'bottom', dy, 'mt', 'mb', box.h, parent.h, 'layout_constraintVertical_bias', 'vBias']]) {
    if (!delta) continue
    const first = constraintOf(node, low)
    const last = constraintOf(node, high)
    if (first && last) { const room = total - size - (lp[near] || 0) - (lp[far] || 0); if (room > 1) { const next = Math.max(0, Math.min(1, (lp.c?.[key] ?? 0.5) + delta / room)); values[bias] = Math.abs(next - 0.5) < 0.01 ? null : next.toFixed(3).replace(/0+$/, '').replace(/\.$/, '') } } else if (last) values[MARGIN[high]] = dpOrNull((lp[far] || 0) - delta)
    else { if (!first) Object.assign(values, connect(low, 'parent', low)); values[MARGIN[low]] = dpOrNull((first ? lp[near] || 0 : low === 'start' ? box.x : box.y) + delta) }
  }
  if (attrOf(node, 'android:layout_margin') && Object.keys(values).some((name) => name.startsWith('layout_margin'))) { const all = Math.round(lp.ml || 0); values.layout_margin = null; for (const [side, own] of [['Start', lp.ml], ['End', lp.mr], ['Top', lp.mt], ['Bottom', lp.mb]]) values[`layout_margin${side}`] ??= own ? `${Math.round(own ?? all)}dp` : null }
  return values
}
const dpOrNull = (value) => Math.round(value) > 0 ? `${Math.round(value)}dp` : null
export { SIDES, MARGIN, ATTRIBUTES, applyAttribute, pathOf, tagInfo }
