// Czyta deklaracje API i buduje spis klas, funkcji i rozszerzeń. Takie same opisy powstają z kodu ucznia.
import { parseKotlin } from './kotlinParser.js'
import { DEFAULT_IMPORTS, KOTLIN_API } from './apiKotlin.js'
import { ANDROID_API } from './apiAndroid.js'
import { EXTRA_API } from './apiExtra.js'

export { DEFAULT_IMPORTS }
export const simpleName = (name) => name.slice(name.lastIndexOf('.') + 1)

export class ClassInfo {
  constructor(node, pkg, outer = null, user = false) {
    this.node = node; this.pkg = pkg; this.outer = outer; this.user = user
    this.name = node.name
    this.path = outer ? `${outer.path}.${node.name}` : node.name
    this.fq = pkg ? `${pkg}.${this.path}` : this.path
    this.kind = node.kind
    this.mods = node.mods
    this.typeParams = node.typeParams || []
    this.supers = node.supers || []
    this.funs = new Map()
    this.props = new Map()
    this.nested = new Map()
    this.ctors = []
    this.companion = null
    this.java = !user && /^(android|java|com\.google)/.test(pkg)
    if (node.params) { this.ctors.push({ params: node.params, primary: true }); for (const param of node.params) if (param.field) this.props.set(param.name, { ...param, k: 'prop', kind: param.field, mods: param.mods, value: param, fromCtor: true }) }
    for (const member of node.members) {
      if (member.k === 'fun' && !member.receiver) { if (!this.funs.has(member.name)) this.funs.set(member.name, []); this.funs.get(member.name).push(member) }
      if (member.k === 'prop' && !member.receiver) this.props.set(member.name, member)
      if (member.k === 'ctor') this.ctors.push({ params: member.params, node: member })
      if (member.k === 'class') { const info = new ClassInfo(member, pkg, this, user); if (member.mods.includes('companion')) this.companion = info; else this.nested.set(member.name, info) }
    }
    if (!this.ctors.length && this.kind === 'class') this.ctors.push({ params: [], primary: true })
    this.entries = (node.entries || []).map((entry) => entry.name)
  }
  get isInterface() { return this.kind === 'interface' }
  get isEnum() { return this.mods.includes('enum') }
  get isAbstract() { return this.kind === 'interface' || this.mods.includes('abstract') || this.mods.includes('sealed') }
  // Jedyna metoda interfejsu funkcyjnego (np. OnClickListener.onClick).
  get sam() { if (!this.isInterface || !(this.mods.includes('fun') || this.java)) return null; const list = [...this.funs.values()].flat().filter((fn) => !fn.body && !fn.expr); return list.length === 1 && this.mods.includes('fun') ? list[0] : null }
}

export class Index {
  constructor(parent = null) { this.parent = parent; this.classes = new Map(); this.byFq = new Map(); this.funs = new Map(); this.props = new Map(); this.exts = new Map(); this.extProps = new Map(); this.aliases = new Map() }
  addClass(info) { if (!this.classes.has(info.name)) this.classes.set(info.name, info); this.byFq.set(info.fq, info); for (const nested of info.nested.values()) this.addNested(nested) }
  addNested(info) { this.byFq.set(info.fq, info); for (const nested of info.nested.values()) this.addNested(nested) }
  add(decl, pkg, user, file = '') {
    const put = (map, entry) => { if (!map.has(decl.name)) map.set(decl.name, []); map.get(decl.name).push(entry) }
    const entry = { node: decl, pkg, user, file }
    if (decl.k === 'class') this.addClass(Object.assign(new ClassInfo(decl, pkg, null, user), { file }))
    else if (decl.k === 'fun') put(decl.receiver ? this.exts : this.funs, entry)
    else if (decl.k === 'prop') put(decl.receiver ? this.extProps : this.props, entry)
    else if (decl.k === 'typealias') this.aliases.set(decl.name, decl.type)
  }
  // Szuka klasy po krótkiej nazwie, ścieżce zagnieżdżonej albo pełnej nazwie z pakietem.
  find(name) {
    if (!name) return null
    const own = this.classes.get(name) || this.byFq.get(name)
    if (own) return own
    if (name.includes('.')) { const parts = name.split('.'); let info = this.classes.get(parts[0]) || this.parent?.classes.get(parts[0]); for (let index = 1; info && index < parts.length; index += 1) info = info.nested.get(parts[index]); if (info) return info }
    return this.parent?.find(name) || null
  }
  list(kind, name) { return [...this[kind].get(name) || [], ...this.parent?.list(kind, name) || []] }
}

function sections(text) {
  return text.split(/^\/\/! /m).slice(1).map((section) => {
    const end = section.indexOf('\n')
    const pkg = section.slice(0, end).trim()
    const { file, errors } = parseKotlin(section.slice(end + 1), pkg)
    if (errors.length) throw new Error(`Błąd w opisie API ${pkg}, wiersz ${errors[0].line}: ${errors[0].message}`)
    return { pkg, decls: file.decls }
  })
}
let extra = null
const extraSections = () => extra ||= sections(EXTRA_API)
let cache = null
export function api() {
  if (cache) return cache
  cache = new Index()
  for (const { pkg, decls } of [...sections(KOTLIN_API), ...sections(ANDROID_API), ...extraSections()]) for (const decl of decls) cache.add(decl, pkg, false)
  return cache
}
export function userIndex(files) { const index = new Index(api()); for (const file of files) for (const decl of file.decls) index.add(decl, file.pkg, true, file.name); return index }
// Spis dla interpretera: klasy z apiExtra.js mają działanie zapisane w Kotlinie, więc wykonują się jak kod projektu.
export function runtimeIndex(files) { const index = userIndex(files); for (const { pkg, decls } of extraSections()) for (const decl of decls) index.add(decl, pkg, true, ''); return index }
