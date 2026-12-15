// Analiza kodu przed uruchomieniem: typy, importy, wartości null, argumenty i zgodność z plikami zasobów.
// Gdy typ nie jest znany, sprawdzanie milknie — lepiej pominąć błąd, niż zgłosić fałszywy.
import { DEFAULT_IMPORTS, api, simpleName, userIndex } from './apiIndex.js'
import { positionAt, walk } from './kotlinParser.js'
import { parseFile } from './androidCore.js'
import { JAVA, MANIFEST, ProjectResources, RES, attrOf, parseXml, readManifest } from './resources.js'
import { applyAttribute, applyLayoutParam, initView, kindsOf, viewClassName } from './views.js'

const T = (c, a = [], nul = false) => ({ c, a, nul })
const FN = (p, r, recv = null, nul = false) => ({ fn: true, p, r, recv, nul })
const NOTHING = { nothing: true }
const nullable = (type) => type && !type.nothing ? { ...type, nul: true } : type
const solid = (type) => type?.nul ? { ...type, nul: false } : type
const NUMBERS = ['Byte', 'Short', 'Int', 'Long', 'Float', 'Double']
// Funkcje z lambdą, które nie są inline: „return” wewnątrz nich wymaga etykiety.
const NOT_INLINE = new Set(['lazy', 'thread', 'generateSequence', 'compareBy', 'compareByDescending', 'thenBy', 'launch', 'async', 'withContext', 'registerForActivityResult', 'observe', 'doAfterTextChanged'])

// Biblioteki, których symulacja nie ma. Komunikat mówi od razu, czego użyć zamiast nich.
const MISSING = [
  [/^(Fragment|FragmentManager|FragmentTransaction|FragmentContainerView|supportFragmentManager|parentFragmentManager|childFragmentManager|requireContext|requireActivity|DialogFragment|BottomSheetDialogFragment|NavController|findNavController|FragmentStateAdapter|ViewPager2?)$/, 'fragmentów', 'Użyj osobnych aktywności.'],
  [/^(SQLiteOpenHelper|SQLiteDatabase|ContentValues|Cursor|RoomDatabase|Room|Dao|PrimaryKey|writableDatabase|readableDatabase|openOrCreateDatabase)$/, 'baz danych', 'Dane zapiszesz w SharedPreferences albo w pliku (openFileOutput).'],
  [/^(Composable|setContent|Modifier|Scaffold|MaterialTheme|mutableStateOf)$/, 'Jetpack Compose', 'Wygląd opisz w pliku XML.'],
  [/^(Canvas|Bitmap|BitmapFactory|SurfaceView|invalidate|drawCircle)$/, 'rysowania na Canvas', 'Użyj widoków albo pliku w res/drawable.'],
  [/^(Retrofit|OkHttpClient|HttpURLConnection|URL|Volley|RequestQueue|JsonObjectRequest|StringRequest|Glide|Picasso|WebView)$/, 'połączeń z internetem', 'Dane wpisz w kodzie albo w zasobach.'],
  [/^(JSONObject|JSONArray|Gson)$/, 'danych JSON', 'Dane wpisz w kodzie, np. jako listę obiektów.'],
  [/^(MediaPlayer|SoundPool|ToneGenerator|MediaRecorder|VideoView|MediaController|TextToSpeech)$/, 'dźwięku i wideo', ''],
  [/^(SensorManager|SensorEventListener|Vibrator|VibrationEffect|LocationManager|CameraManager|NotificationCompat|NotificationChannel|NotificationManager|AlarmManager|BroadcastReceiver|WorkManager)$/, 'czujników, powiadomień i usług systemu', ''],
  [/^(MutableStateFlow|StateFlow|SharedFlow|MutableSharedFlow|flowOf)$/, 'Flow', 'Użyj LiveData.'],
]
function missingNote(name) { const found = MISSING.find(([pattern]) => pattern.test(name)); return found ? `Symulacja nie obsługuje ${found[1]}. ${found[2]}`.trim() : '' }

class Scope { constructor(up, extra = {}) { this.up = up; this.vars = new Map(); this.narrow = null; Object.assign(this, extra) } }

export class Checker {
  constructor(parsed, res = null, probe = null) {
    this.files = parsed.map((entry) => entry.file)
    this.index = userIndex(this.files)
    this.api = api()
    this.res = res
    this.probe = probe
    this.problems = []
    this.known = {}
    for (const name of ['Any', 'Unit', 'Int', 'Long', 'Double', 'Float', 'Boolean', 'Char', 'String', 'Pair', 'List', 'Array', 'IntRange', 'CharRange', 'LongRange', 'Short', 'Byte', 'IntProgression']) this.known[name] = T(this.api.find(name))
  }

  report(code, message, s, e, extra = {}) {
    const { starts, name, path } = this.file
    const key = `${code}:${s}:${path}`
    if ((this.seen ||= new Set()).has(key)) return
    this.seen.add(key)
    if (code === 'UNRESOLVED_REFERENCE' && !extra.importPath) { const note = missingNote(this.file.text?.slice(s, e) || ''); if (note) message = note }
    this.problems.push({ code, message, file: path || name, s, e, ...positionAt(starts, s), end: positionAt(starts, Math.max(e, s + 1)), severity: 'error', ...extra })
  }
  name(type) {
    if (!type) return '?'
    if (type.nothing) return 'Nothing'
    if (type.fn) return `(${type.p.map((entry) => this.name(entry)).join(', ')}) -> ${this.name(type.r)}${type.nul ? '?' : ''}`
    return `${type.c?.path || type.v || '?'}${type.a?.length ? `<${type.a.map((entry) => entry ? this.name(entry) : '*').join(', ')}>` : ''}${type.nul ? '?' : ''}`
  }
  isA(type, name) { return Boolean(type && !type.fn && type.c && this.inherits(type.c, name)) }
  inherits(info, name) { if (info.name === name || info.path === name) return true; return info.supers.some((entry) => { const parent = this.superOf(info, entry.type); return parent && this.inherits(parent, name) }) }
  superOf(info, type) { return this.classNamed(type.name, info) }
  classNamed(name, from = null) { for (let outer = from; outer; outer = outer.outer) { const nested = outer.nested?.get(name); if (nested) return nested; if (outer.name === name) return outer } const local = this.locals?.find((entry) => entry.name === name); if (local) return local; const alias = this.index.aliases.get(name); if (alias) return this.index.find(alias.name); if (from && !from.user) return this.api.find(name) || null; return this.index.find(name) }

  // --- widoczność ---
  visible(pkg, name, user = false) {
    if (!pkg || DEFAULT_IMPORTS.has(pkg) || pkg === this.file.pkg || pkg === 'kotlin.reflect') return true
    if (user && pkg === this.file.pkg) return true
    if (this.file.qualified?.has(`${pkg}.${name}`)) return true
    return this.file.imports.some((entry) => entry.star ? entry.path === pkg : entry.path === `${pkg}.${name}` && (!entry.alias || entry.alias === name))
  }
  importedNested(name) { for (const entry of this.file.imports) if (!entry.star && simpleName(entry.path) === name) { const info = this.index.byFq.get(entry.path) || this.api.byFq.get(entry.path); if (info) return info } else if (entry.star) { const outer = this.index.byFq.get(entry.path) || this.api.byFq.get(entry.path); if (outer?.nested.get(name)) return outer.nested.get(name) } return null }
  // Klasa zapisana w typie albo użyta jako wartość; zgłasza brak importu.
  resolveClass(name, scope, s, e, quiet = false) {
    const first = name.split('.')[0]
    for (let current = scope; current; current = current.up) if (current.cls) for (let outer = current.cls; outer; outer = outer.outer) { let found = this.nestedIn(outer, first) || (outer.name === first ? outer : null); for (const part of name.split('.').slice(1)) found = found?.nested.get(part) || null; if (found) return found }
    const local = this.locals?.find((entry) => entry.name === name)
    if (local) return local
    const nested = this.importedNested(name)
    if (nested) return nested
    if (name === 'Map.Entry' || name === 'MutableMap.MutableEntry') return this.api.find('MapEntry')
    if (this.file.imports.some((entry) => entry.alias === name)) { const entry = this.file.imports.find((item) => item.alias === name); return this.index.byFq.get(entry.path) || this.api.byFq.get(entry.path) || 'unknown' }
    const full = name.includes('.') ? this.index.byFq.get(name) || this.api.byFq.get(name) : null
    if (full) return full
    const info = this.index.find(name)
    const top = info && (() => { let outer = info; while (outer.outer) outer = outer.outer; return outer })()
    if (info && this.visible(top.pkg, top.name, top.user)) return info
    if (/Binding$/.test(name) && this.res && this.res.values.layout.has(name.replace(/Binding$/, '').replace(/([a-z\d])([A-Z])/g, '$1_$2').toLowerCase())) return 'unknown'
    if (this.file.imports.some((entry) => !entry.star && simpleName(entry.path) === first)) return 'unknown'
    if (!quiet) this.report('UNRESOLVED_REFERENCE', `Nie znaleziono nazwy „${first}” (Unresolved reference).${info ? ` Dodaj import ${top.fq}.` : ''}`, s, e ?? s + first.length, info ? { importPath: top.fq } : {})
    return null
  }
  nestedIn(info, name) { if (info.nested.get(name)) return info.nested.get(name); for (const entry of info.supers) { const parent = this.superOf(info, entry.type); const found = parent && this.nestedIn(parent, name); if (found) return found } return null }
  type(node, scope, quiet = false) {
    if (!node) return null
    if (node.k === 'funType') return FN(node.params.map((entry) => this.type(entry, scope, quiet)), this.type(node.result, scope, quiet), node.receiver ? this.type(node.receiver, scope, quiet) : null, node.nullable)
    for (let current = scope; current; current = current.up) if (current.types?.includes(node.name)) return { v: node.name, a: [], nul: node.nullable }
    if (node.name === '*') return null
    if (this.index.aliases.has(node.name)) return this.type(this.index.aliases.get(node.name), scope, quiet)
    const info = this.resolveClass(node.name, scope, node.s, node.s + node.name.length, quiet)
    if (!info || info === 'unknown') return null
    if (info.typeParams.length && !node.args.length && !quiet) this.report('WRONG_NUMBER_OF_TYPE_ARGUMENTS', `Typ ${info.name} wymaga argumentu, np. ${info.name}<${info.name === 'AdapterView' ? '*' : info.typeParams.map(() => 'String').join(', ')}>.`, node.s, node.e)
    return T(info, node.args.map((entry) => entry.name === '*' ? null : this.type(entry, scope, quiet)), node.nullable)
  }
  // Typ z deklaracji biblioteki; env podstawia parametry typów (T, R…).
  apiType(node, env, info = null) {
    if (!node) return null
    if (node.k === 'funType') return FN(node.params.map((entry) => this.apiType(entry, env, info)), this.apiType(node.result, env, info), node.receiver ? this.apiType(node.receiver, env, info) : null, node.nullable)
    if (env && env.has(node.name)) { const own = env.get(node.name); return own ? node.nullable ? nullable(own) : own : { v: node.name, open: true, a: [], nul: node.nullable } }
    if (node.name === '*') return null
    const found = this.classNamed(node.name, info) || (info?.user ? null : this.api.find(node.name))
    return found ? T(found, node.args.map((entry) => this.apiType(entry, env, info)), node.nullable) : null
  }
  subst(type, env) { if (!type || !env) return type; if (type.v && env.has(type.v)) { const own = env.get(type.v); return own ? type.nul ? nullable(own) : own : null } if (type.fn) return FN(type.p.map((entry) => this.subst(entry, env)), this.subst(type.r, env), this.subst(type.recv, env), type.nul); if (type.a?.length) return { ...type, a: type.a.map((entry) => this.subst(entry, env)) }; return type.v && type.open ? null : type }
  closed(type) { return type && type.v && type.open ? null : type }

  // --- składowe ---
  envOf(info, type) { const env = new Map(); info.typeParams.forEach((param, index) => env.set(param.name, type?.a?.[index] ?? null)); return env }
  *chain(info, type, seen = new Set()) { if (!info || seen.has(info)) return; seen.add(info); const env = this.envOf(info, type); yield { info, env }; for (const entry of info.supers) { const parent = this.superOf(info, entry.type); if (parent) yield* this.chain(parent, T(parent, (entry.type.args || []).map((arg) => this.apiType(arg, env, info))), seen) } if (!info.supers.length && info.name !== 'Any') yield { info: this.known.Any.c, env: new Map() } }
  funsOf(type, name) { const list = []; if (type?.c) for (const { info, env } of this.chain(type.c, type)) for (const node of info.funs.get(name) || []) list.push({ node, info, env }); return list }
  propOf(type, name) { if (!type?.c) return null; for (const { info, env } of this.chain(type.c, type)) { const node = info.props.get(name); if (node) return { node, info, env } } return null }
  propType(entry, scope) {
    const { node, info } = entry
    if (node.type) return this.closed(info?.user ? this.subst(this.userType(node.type, info), entry.env) : this.apiType(node.type, entry.env, info))
    if (node.inferred !== undefined && node.inferredBy === this) return node.inferred
    node.inferred = null
    node.inferredBy = this
    const value = node.value || node.by || node.get?.expr
    if (value && node.k === 'prop') { const saved = this.problems; const { file, seen, probe } = this; this.problems = []; this.seen = new Set(); this.probe = null; const own = info?.file || entry.file; this.file = this.files.find((item) => item.name === own) || this.file; const inner = info ? this.classScope(info, true) : new Scope(null); for (const param of info?.node.params || []) inner.vars.set(param.name, { type: this.type(param.type, inner, true) }); let type = this.ev(value, inner); if (node.by) type = type?.c?.name === 'Lazy' ? type.a[0] : null; this.problems = saved; this.file = file; this.seen = seen; this.probe = probe; node.inferred = type && type.lit ? { ...type, lit: false } : type }
    void scope
    return node.inferred
  }
  userType(node, info) { const { file } = this; const own = this.ownerFile(info); if (own) this.file = own; const type = this.type(node, this.classScope(info, true), true); this.file = file; return type }
  ownerFile(info) { let outer = info; while (outer?.outer) outer = outer.outer; return this.files.find((entry) => entry.name === outer?.file) || null }
  classScope(info, instance) { const chain = []; for (let outer = info; outer; outer = outer.outer) chain.unshift(outer); let scope = null; for (const entry of chain) scope = new Scope(scope, { cls: entry, types: entry.typeParams.map((param) => param.name), self: instance && (entry === info || info.mods.includes('inner')) ? T(entry, entry.typeParams.map((param) => ({ v: param.name, a: [] }))) : entry.kind === 'object' ? T(entry) : null }); return scope }
  // Typ wyniku funkcji bez zapisanego typu, np. fun pole() = a * b.
  funType(entry) {
    const { node, info, env } = entry
    if (node.type) return this.closed(info?.user ? this.subst(this.userType(node.type, info), env) : entry.user ? this.inFile(entry.file, () => this.type(node.type, new Scope(null, { types: node.typeParams.map((param) => param.name) }), true)) : this.apiType(node.type, env, info))
    if (!node.expr) return this.known.Unit
    if (node.inferred !== undefined && node.inferredBy === this) return node.inferred
    node.inferred = null; node.inferredBy = this
    const saved = this.problems; const { file, seen, probe } = this; this.problems = []; this.seen = new Set(); this.probe = null
    this.file = (info ? this.ownerFile(info) : this.files.find((item) => item.name === entry.file)) || file
    const scope = new Scope(info ? this.classScope(info, true) : null, { types: node.typeParams.map((param) => param.name) })
    if (node.receiver) scope.self = this.type(node.receiver, scope, true)
    for (const param of node.params) scope.vars.set(param.name, { type: this.paramType(param, scope) })
    const type = this.ev(node.expr, scope)
    this.problems = saved; this.file = file; this.seen = seen; this.probe = probe
    node.inferred = type?.lit ? { ...type, lit: false } : type
    return node.inferred
  }
  inFile(name, run) { const { file } = this; this.file = this.files.find((entry) => entry.name === name) || file; const result = run(); this.file = file; return result }
  paramType(param, scope) { const type = this.type(param.type, scope, true); if (!param.vararg) return type; const name = { Int: 'IntArray', Double: 'DoubleArray', Long: 'LongArray', Char: 'CharArray', Boolean: 'BooleanArray' }[param.type.name]; return name ? T(this.api.find(name)) : T(this.known.Array.c, [type]) }

  // --- zgodność typów ---
  assignable(from, to) {
    if (!from || !to || from.nothing || to.v || from.v) return true
    if (from.isNull) return Boolean(to.nul)
    if (from.nul && !to.nul) return false
    if (to.fn) { if (from.fn) return from.p.length === to.p.length || from.p.length === to.p.length + (to.recv ? 1 : 0); return Boolean(from.c?.user && this.funsOf(from, 'invoke').length) }
    if (from.fn) return to.c === this.known.Any.c || Boolean(to.c.sam)
    if (to.c === this.known.Any.c) return true
    if (from.lit && ['Long', 'Short', 'Byte'].includes(to.c.name) && from.c.name === 'Int') return true
    if (to.c.name === 'Comparable') return from.c.isEnum || this.inherits(from.c, 'Comparable')
    for (const { info, env } of this.chain(from.c, from)) if (info === to.c) { if (!['List', 'Set', 'Map', 'Iterable', 'Collection', 'Pair', 'MutableList', 'ArrayList', 'Array'].includes(to.c.name)) return true; return to.a.every((arg, index) => { const own = env.get(info.typeParams[index]?.name); return !own || !arg || (['MutableList', 'ArrayList', 'Array'].includes(to.c.name) ? own.c === arg.c || !own.c || !arg.c || arg.c === this.known.Any.c : this.assignable(own.lit ? { ...own, lit: false } : own, arg)) }) }
    return false
  }
  unify(param, arg, env) {
    if (!param || !arg) return
    if (arg.isNull) { if (param.v && env.get(param.v)) env.set(param.v, nullable(env.get(param.v))); return }
    if (param.v && env.has(param.v)) { const own = env.get(param.v); let next = arg.lit ? { ...arg, lit: false } : arg; if (param.nul) next = solid(next); if (!own || own.nothing) env.set(param.v, next); else if (!this.assignable(next, own)) env.set(param.v, this.join(own, next)); else if (next.nul && !own.nul) env.set(param.v, nullable(own)); return }
    if (param.fn) { if (arg.fn) { param.p.forEach((entry, index) => this.unify(entry, arg.p[index], env)); this.unify(param.r, arg.r, env) } return }
    if (param.a?.length && arg.c) for (const { info, env: own } of this.chain(arg.c, arg)) if (info === param.c) { param.a.forEach((entry, index) => this.unify(entry, own.get(info.typeParams[index]?.name), env)); return }
  }
  join(a, b) {
    if (!a || !b) return null
    if (a.nothing) return b
    if (b.nothing) return a
    if (a.isNull) return nullable(b)
    if (b.isNull) return nullable(a)
    if (this.assignable(b, a)) return a
    if (this.assignable(a, b)) return b
    if (a.fn || b.fn || !a.c || !b.c) return null
    if (this.assignable(solid(b), solid(a))) return nullable(a)
    if (this.assignable(solid(a), solid(b))) return nullable(b)
    const own = [...this.chain(a.c, a)].find(({ info }) => info.name !== 'Any' && info.name !== 'Comparable' && info.name !== 'Number' && this.inherits(b.c, info.name))
    return own ? T(own.info, [], a.nul || b.nul) : { ...this.known.Any, nul: a.nul || b.nul }
  }
  expect(type, want, node, what = '') {
    if (this.assignable(type, want)) return true
    const from = this.name(type.isNull ? { ...this.known.Any, isNull: true } : type)
    if (type.isNull) this.report('NULL_FOR_NONNULL_TYPE', `null nie pasuje do typu ${this.name(want)}, który nie dopuszcza null.`, node.s, node.e)
    else if (type.nul && this.assignable(solid(type), want)) this.report('TYPE_MISMATCH', `Wartość może być null: jest ${from}, a oczekiwano ${this.name(want)}${what}.`, node.s, node.e)
    else this.report('TYPE_MISMATCH', `Niezgodny typ: jest ${from}, a oczekiwano ${this.name(want)}${what} (Type mismatch).${want.c?.name === 'Editable' && type.c?.name === 'String' ? ' Użyj setText(…).' : want.c?.name === 'String' && type.c?.name === 'Editable' ? ' Dodaj .toString().' : ''}`, node.s, node.e)
    return false
  }

  // --- sprawdzanie plików ---
  run() {
    for (const file of this.files) {
      this.file = file
      for (const entry of file.imports) this.checkImport(entry)
      const names = new Map()
      for (const decl of file.decls) { if (decl.k === 'class') this.checkClass(this.index.classes.get(decl.name)?.node === decl ? this.index.classes.get(decl.name) : null, decl, null); else if (decl.k === 'fun') this.checkFun(decl, null); else if (decl.k === 'prop') this.checkProp(decl, new Scope(null), null); if (decl.k !== 'fun' && !decl.receiver) { if (names.has(decl.name)) this.report('REDECLARATION', `Nazwa „${decl.name}” jest zadeklarowana dwa razy.`, decl.nameS, decl.nameE); names.set(decl.name, decl) } }
    }
    return this.problems
  }
  checkImport(entry) {
    const { path, star } = entry
    const pkg = path.slice(0, path.lastIndexOf('.'))
    const name = simpleName(path)
    const known = (index) => index.byFq.has(path) || [...index.byFq.values()].some((info) => info.pkg === path) || ['funs', 'props', 'exts', 'extProps'].some((kind) => star ? [...index[kind].values()].flat().some((item) => item.pkg === path) : (index[kind].get(name) || []).some((item) => item.pkg === pkg))
    if (known(this.index) || known(this.api)) return
    const enumEntry = this.index.byFq.get(pkg) || this.api.byFq.get(pkg)
    if (enumEntry && (enumEntry.entries.includes(name) || enumEntry.companion || enumEntry.kind === 'object')) return
    if (/\.R$/.test(path) || /databinding/.test(path) || /^com\.example/.test(path) === false && /^(android|androidx|kotlinx?|java|javax|com\.google)\./.test(path)) { if (!/\.R$|databinding/.test(path)) this.report('UNSUPPORTED_IMPORT', missingNote(name) || `Symulacja nie zna ${path}. Import zostanie pominięty, a użycie tej nazwy się nie uruchomi.`, entry.s, entry.e, { severity: 'warning' }); return }
    this.report('UNRESOLVED_REFERENCE', `Nie znaleziono ${path} (Unresolved reference).`, entry.s, entry.e)
  }
  checkClass(info, node, outerScope) {
    if (!info) return
    const base = outerScope || null
    const scope = new Scope(base, { cls: info, types: info.typeParams.map((param) => param.name), self: T(info, info.typeParams.map((param) => ({ v: param.name, a: [] }))) })
    if (base && !info.mods.includes('inner') && !info.local) { /* klasa zagnieżdżona nie widzi pól klasy zewnętrznej */ let hidden = null; for (let outer = info.outer; outer; outer = outer.outer) hidden = new Scope(hidden, { cls: outer, types: [], self: null }); scope.up = hidden }
    const ctor = new Scope(scope)
    for (const param of node.params || []) { ctor.vars.set(param.name, { type: this.paramType(param, scope), s: param.nameS }); this.type(param.type, scope); if (param.value) this.expect(this.ev(param.value, ctor, this.type(param.type, scope, true)), this.type(param.type, scope, true), param.value) }
    let parentClass = null
    for (const entry of node.supers) {
      const type = this.type(entry.type, scope)
      if (!type?.c) { if (entry.args) entry.args.forEach((arg) => this.ev(arg.value, ctor)); continue }
      if (type.c.isInterface) { if (entry.args) this.report('NO_CONSTRUCTOR', `${type.c.name} to interfejs, więc nie ma nawiasów konstruktora.`, entry.s, entry.e); continue }
      parentClass = type.c
      if (!entry.args && !node.members.some((member) => member.k === 'ctor') && node.k === 'class' && info.kind !== 'interface') this.report('SUPERTYPE_NOT_INITIALIZED', `Po nazwie klasy bazowej dodaj nawiasy: ${type.c.name}().`, entry.s, entry.e)
      if (!['open', 'abstract', 'sealed'].some((mod) => type.c.mods.includes(mod)) && info.kind !== 'interface') this.report('FINAL_SUPERTYPE', `Po klasie ${type.c.name} nie można dziedziczyć. Dodaj do niej słowo open.`, entry.s, entry.e)
      if (entry.args) this.callCandidates(type.c.ctors.map((ctorNode) => ({ node: { ...ctorNode, name: type.c.name, typeParams: [] }, info: type.c, env: this.envOf(type.c, type) })), entry.args, ctor, entry, type.c.name)
    }
    for (const entry of node.entries || []) { if (info.ctors.length) this.callCandidates(info.ctors.map((ctorNode) => ({ node: { ...ctorNode, name: info.name, typeParams: [] }, info, env: new Map() })), entry.args, scope, entry, info.name); if (entry.members) for (const member of entry.members) if (member.k === 'fun') this.checkFun(member, scope) }
    this.checkMembers(info, node, scope, ctor, parentClass)
  }
  checkMembers(info, node, scope, ctor) {
    const names = new Map()
    for (const member of node.members) {
      if (member.k === 'prop') { if (names.has(member.name) || (node.params || []).some((param) => param.field && param.name === member.name)) this.report('REDECLARATION', `Nazwa „${member.name}” jest zadeklarowana dwa razy.`, member.nameS, member.nameE); names.set(member.name, member); this.checkProp(member, ctor, info) }
      else if (member.k === 'fun') this.checkFun(member, scope, info)
      else if (member.k === 'init') this.block(member.body, new Scope(ctor))
      else if (member.k === 'class') this.checkClass(member.mods.includes('companion') ? info.companion : info.nested.get(member.name), member, scope)
      else if (member.k === 'ctor') { const own = new Scope(scope); for (const param of member.params) own.vars.set(param.name, { type: this.paramType(param, scope) }); if (member.delegate) { const parent = member.delegate.which === 'this' ? info : info.supers.map((entry) => this.superOf(info, entry.type)).find((entry) => entry && !entry.isInterface); if (parent) this.callCandidates(parent.ctors.map((ctorNode) => ({ node: { ...ctorNode, name: parent.name, typeParams: [] }, info: parent, env: new Map() })), member.delegate.args, own, member, parent.name) } if (member.body) this.block(member.body, own) }
    }
    if (info.isInterface || info.mods.includes('abstract') || info.mods.includes('sealed') || (info.isEnum && node.entries?.some((entry) => entry.members))) return
    // Metody abstrakcyjne z klas bazowych i interfejsów muszą mieć treść.
    const missing = []
    const done = new Set()
    for (const { info: parent } of this.chain(info, T(info))) for (const [name, list] of parent.funs) for (const fn of list) { const key = `${name}/${fn.params.length}`; const open = parent !== info && !fn.body && !fn.expr && (parent.user ? parent.isInterface || fn.mods.includes('abstract') : parent.isInterface ? !['Comparable', 'Any', 'CharSequence', 'Iterable', 'Iterator'].includes(parent.name) || fn.name === 'compareTo' : fn.mods.includes('abstract')); if (!open) done.add(key); else if (!done.has(key)) { done.add(key); missing.push({ fn, parent }) } }
    for (const { info: parent } of this.chain(info, T(info))) if (parent !== info && parent.user) for (const prop of parent.props.values()) if (!prop.value && !prop.get && !prop.by && (parent.isInterface || prop.mods.includes('abstract')) && !info.props.has(prop.name) && this.propOf(T(info), prop.name)?.node === prop) missing.push({ fn: prop, parent })
    if (missing.length) { const [{ fn, parent }] = missing; const at = node.k === 'object' ? { s: node.s, e: node.s + 6 } : { s: node.nameS, e: node.nameE }; this.report('ABSTRACT_MEMBER_NOT_IMPLEMENTED', `Brakuje metody ${fn.name}${fn.k === 'prop' ? '' : '()'} z ${parent.name}${missing.length > 1 ? ` (i jeszcze ${missing.length - 1})` : ''}.`, at.s, at.e, { implement: missing.map((entry) => this.stub(entry.fn, entry.parent)), node }) }
  }
  stub(fn, parent) { const text = (type) => type ? type.k === 'funType' ? `(${type.params.map(text).join(', ')}) -> ${text(type.result)}` : `${simpleName(type.name)}${type.args?.length ? `<${type.args.map(text).join(', ')}>` : ''}${type.nullable ? '?' : ''}` : 'Unit'; if (fn.k === 'prop') return `override val ${fn.name}: ${text(fn.type)}\n    get() = TODO()`; void parent; return `override fun ${fn.name}(${fn.params.map((param) => `${param.name}: ${text(param.type)}`).join(', ')})${fn.type ? `: ${text(fn.type)}` : ''} {\n    TODO("Uzupełnij")\n}` }
  checkProp(node, scope, info) {
    const want = this.type(node.type, scope)
    if (node.receiver) { const inner = new Scope(scope, { self: this.type(node.receiver, scope) }); if (node.get?.expr) this.ev(node.get.expr, inner); if (node.get?.body) this.fnBody(node.get.body, inner, want, node); return }
    if (node.value) { const type = this.ev(node.value, scope, want); if (want) this.expect(type, want, node.value) }
    if (node.by) this.ev(node.by, scope)
    const isAbstract = node.mods.includes('abstract') || info?.isInterface || node.mods.includes('external')
    if (!node.value && !node.by && !node.get && !node.mods.includes('lateinit') && !isAbstract && !(info && info.node.members.some((member) => (member.k === 'init' && assigns(member.body, node.name)) || member.k === 'ctor'))) this.report('MUST_BE_INITIALIZED', `Nadaj wartość polu „${node.name}” albo oznacz je jako lateinit.`, node.nameS, node.nameE)
    if (node.mods.includes('lateinit')) { if (node.kind === 'val') this.report('INAPPLICABLE_LATEINIT_MODIFIER', 'lateinit działa tylko z var.', node.s, node.nameE); else if (want && (want.nul || ['Int', 'Double', 'Boolean', 'Long', 'Float', 'Char'].includes(want.c?.name))) this.report('INAPPLICABLE_LATEINIT_MODIFIER', `lateinit nie działa z typem ${this.name(want)}. Nadaj wartość początkową.`, node.s, node.nameE) }
    const own = new Scope(scope)
    const type = want || this.propType({ node, info, env: new Map() })
    own.vars.set('field', { type, mut: true })
    for (const kind of ['get', 'set']) { const accessor = node[kind]; if (!accessor) continue; const inner = new Scope(own); if (accessor.param) inner.vars.set(accessor.param, { type }); if (accessor.expr) this.ev(accessor.expr, inner, kind === 'get' ? type : null); if (accessor.body) this.fnBody(accessor.body, inner, kind === 'get' ? type : this.known.Unit, node) }
    if (info && !node.mods.includes('override') && !node.mods.includes('private')) { const parent = this.parentMember(info, (item) => item.props.get(node.name)); if (parent && parent.info.user) this.report('VIRTUAL_MEMBER_HIDDEN', `„${node.name}” jest już w ${parent.info.name}. Dodaj override.`, node.nameS, node.nameE) }
  }
  parentMember(info, pick) { for (const { info: parent } of this.chain(info, T(info))) if (parent !== info) { const found = pick(parent); if (found) return { info: parent, node: found } } return null }
  checkFun(node, up, info = null) {
    const scope = new Scope(up, { types: node.typeParams.map((param) => param.name), suspend: node.mods.includes('suspend'), fnNode: node })
    if (node.receiver) scope.self = this.type(node.receiver, scope)
    for (const param of node.params) { this.type(param.type, scope); const type = this.paramType(param, scope); scope.vars.set(param.name, { type, param: true, s: param.nameS }); if (param.value) this.expect(this.ev(param.value, scope, type), type, param.value) }
    const want = this.type(node.type, scope)
    if (info) {
      const same = (parent) => (parent.funs.get(node.name) || []).find((fn) => fn.params.length === node.params.length)
      const parent = this.parentMember(info, same)
      if (node.mods.includes('override')) {
        if (!parent) this.report('NOTHING_TO_OVERRIDE', `Metoda ${node.name}() niczego nie nadpisuje. Sprawdź nazwę i parametry.`, node.nameS, node.nameE)
        else {
          if (parent.info.user && !parent.info.isInterface && !['open', 'abstract', 'override'].some((mod) => parent.node.mods.includes(mod))) this.report('OVERRIDING_FINAL_MEMBER', `Metodę ${node.name}() z ${parent.info.name} trzeba oznaczyć jako open.`, node.nameS, node.nameE)
          const env = [...this.chain(info, T(info))].find((entry) => entry.info === parent.info)?.env
          node.params.forEach((param, index) => { const own = this.type(param.type, scope, true); const theirs = parent.info.user ? this.subst(this.userType(parent.node.params[index].type, parent.info), env) : this.apiType(parent.node.params[index].type, env, parent.info); if (own && theirs && own.c && theirs.c && own.c !== theirs.c) this.report('NOTHING_TO_OVERRIDE', `Parametr „${param.name}” metody ${node.name}() powinien mieć typ ${this.name(theirs)}.`, param.s, param.e) })
          const theirs = parent.node.type && (parent.info.user ? this.subst(this.userType(parent.node.type, parent.info), env) : this.apiType(parent.node.type, env, parent.info))
          if (want && theirs && !this.assignable(want, theirs)) this.report('RETURN_TYPE_MISMATCH_ON_OVERRIDE', `Metoda ${node.name}() powinna zwracać ${this.name(theirs)}.`, node.type.s, node.type.e)
          if (!want && node.body && theirs && theirs.c !== this.known.Unit.c) this.report('RETURN_TYPE_MISMATCH_ON_OVERRIDE', `Dopisz typ wyniku metody ${node.name}(): ${this.name(theirs)}.`, node.nameS, node.nameE)
        }
      } else if (parent && !node.mods.includes('private')) this.report('VIRTUAL_MEMBER_HIDDEN', `Metoda ${node.name}() jest już w ${parent.info.name}. Dodaj override.`, node.nameS, node.nameE)
    }
    if (node.expr) { const type = this.ev(node.expr, new Scope(scope, { ret: want, fnToken: node }), want); if (want) this.expect(type, want, node.expr) } else if (node.body) this.fnBody(node.body, scope, want || this.known.Unit, node)
    else if (!node.mods.includes('abstract') && !info?.isInterface && !node.mods.includes('external')) this.report('NON_ABSTRACT_FUNCTION_WITH_NO_BODY', `Funkcja ${node.name}() nie ma treści.`, node.nameS, node.nameE)
  }
  fnBody(body, scope, want, node) { const inner = new Scope(scope, { ret: want, fnToken: node }); this.block(body, inner); if (want && !want.nothing && want.c !== this.known.Unit.c && !this.ends(body)) this.report('NO_RETURN_IN_FUNCTION_WITH_BLOCK_BODY', `Funkcja zwraca ${this.name(want)}, więc na końcu potrzebuje return.`, body.e - 1, body.e) }
  ends(node) {
    if (!node) return false
    switch (node.k) {
      case 'return': case 'throw': return true
      case 'block': return node.body.some((entry) => this.ends(entry))
      case 'if': return Boolean(node.then && node.other && this.ends(node.then) && this.ends(node.other))
      case 'when': return (node.branches.some((branch) => !branch.conds) || node.exhaustive) && node.branches.every((branch) => this.ends(branch.body))
      case 'try': return (node.final && this.ends(node.final)) || (this.ends(node.body) && node.catches.every((entry) => this.ends(entry.body)))
      case 'while': { if (node.cond.k !== 'bool' || !node.cond.value) return false; let leaves = false; walk(node.body, (entry) => { if (entry.k === 'break') leaves = true }); return !leaves }
      case 'call': return (node.fn.k === 'name' && (node.fn.name === 'error' || node.fn.name === 'TODO')) 
      default: return false
    }
  }

  // --- instrukcje ---
  block(node, scope, value = false, want = null) {
    let last = this.known.Unit
    let dead = false
    node.body.forEach((statement, index) => {
      if (dead) { this.report('UNREACHABLE_CODE', 'Ten kod nigdy się nie wykona.', statement.s, statement.e, { severity: 'warning' }); dead = false }
      last = this.statement(statement, scope, value && index === node.body.length - 1, want)
      if (['return', 'throw', 'break', 'continue'].includes(statement.k)) dead = true
      // if (x == null) return — dalej x nie jest null.
      if (statement.k === 'if' && !statement.other && statement.then && (this.ends(statement.then) || ['break', 'continue'].includes(statement.then.k) || ['break', 'continue'].includes(statement.then.body?.at(-1)?.k))) this.narrowBy(statement.cond, scope, false)
    })
    if (this.probe && this.file === this.probe.file && node.s < this.probe.at && this.probe.at <= node.e && (!this.probe.scope || this.probe.size >= node.e - node.s)) { this.probe.scope = scope; this.probe.size = node.e - node.s }
    for (const [name, entry] of scope.vars) if (entry.local && !entry.used && entry.s !== undefined && !this.probe) this.report('UNUSED_VARIABLE', `Zmienna „${name}” nie jest używana.`, entry.s, entry.e, { severity: 'warning' })
    return last
  }
  declare(scope, name, entry, s, e) { if (name === '_') return; if (scope.vars.has(name) && scope.vars.get(name).local) this.report('REDECLARATION', `Zmienna „${name}” już istnieje w tym bloku.`, s, e); scope.vars.set(name, { ...entry, s, e }) }
  statement(node, scope, value = false, want = null) {
    switch (node.k) {
      case 'prop': {
        const own = this.type(node.type, scope)
        let type = own
        if (node.by) { const lazy = this.ev(node.by, scope); if (!own) type = lazy?.c?.name === 'Lazy' ? lazy.a[0] : null } else if (node.value) { const found = this.ev(node.value, scope, own); if (own) this.expect(found, own, node.value); else type = found?.isNull ? { ...this.api.find('Nothing') && NOTHING, isNull: true } : found?.lit ? { ...found, lit: false } : found } else if (!own) this.report('VARIABLE_WITH_NO_TYPE_NO_INITIALIZER', `Zmienna „${node.name}” potrzebuje typu albo wartości.`, node.nameS, node.nameE)
        if (type?.isNull) type = null
        this.declare(scope, node.name, { type, mut: node.kind === 'var', local: true, unset: !node.value && !node.by && !node.mods.includes('lateinit') }, node.nameS, node.nameE)
        if (own?.nul && node.value && node.kind === 'val' && !own.fn) { const found = node.value.k !== 'null' && this.lastType; if (found && !found.nul && found.c) scope.narrow = new Map([...(scope.narrow || []), [node.name, solid(own)]]) }
        return this.known.Unit
      }
      case 'destructure': { const type = this.ev(node.value, scope); node.names.forEach((entry, index) => this.declare(scope, entry.name, { type: this.component(type, index + 1, entry), mut: node.kind === 'var', local: true }, entry.s, entry.e)); return this.known.Unit }
      case 'assign': this.assign(node, scope); return this.known.Unit
      case 'for': {
        const source = this.ev(node.iterable, scope)
        const inner = new Scope(scope)
        const item = this.itemOf(source)
        if (source && !source.nothing && source.c && !item.ok) this.report('ITERATOR_MISSING', source.nul ? 'Kolekcja może być null. Sprawdź to przed pętlą.' : `Po wartości typu ${this.name(source)} nie można przejść pętlą for.${source.c.name === 'Int' ? ' Użyj zakresu, np. 0 until n.' : ''}`, node.iterable.s, node.iterable.e)
        if (Array.isArray(node.names)) node.names.forEach((entry, index) => inner.vars.set(entry.name, { type: this.component(item.type, index + 1, entry) })); else inner.vars.set(node.names.name, { type: item.type })
        if (node.body) this.inner(node.body, inner)
        return this.known.Unit
      }
      case 'while': { this.condition(node.cond, scope); const inner = new Scope(scope); this.narrowBy(node.cond, inner, true); if (node.body) this.inner(node.body, inner); return this.known.Unit }
      case 'do': { const inner = new Scope(scope); if (node.body) this.inner(node.body, inner); this.condition(node.cond, inner); return this.known.Unit }
      case 'fun': { const entry = { node, env: new Map(), local: true, user: true, file: this.file.name }; scope.vars.set(node.name, { type: null, fun: entry }); this.checkFun(node, scope); return this.known.Unit }
      case 'class': { const info = new (this.known.Any.c.constructor)(node, this.file.pkg, null, true); info.local = true; info.file = this.file.name; (this.locals ||= []).push(info); this.checkClass(info, node, scope); return this.known.Unit }
      default: return this.ev(node, scope, want, !value)
    }
  }
  inner(node, scope, value = false, want = null) { return node.k === 'block' ? this.block(node, new Scope(scope), value, want) : this.statement(node, scope, value, want) }
  itemOf(type) { if (!type || type.v) return { ok: true, type: null }; if (type.nul) return { ok: false, type: null }; const name = type.c?.name; if (['String', 'CharSequence', 'StringBuilder', 'CharArray'].includes(name)) return { ok: true, type: this.known.Char }; if (name === 'Array') return { ok: true, type: type.a[0] }; const array = { IntArray: 'Int', DoubleArray: 'Double', LongArray: 'Long', BooleanArray: 'Boolean' }[name]; if (array) return { ok: true, type: this.known[array] }; if (type.c) for (const { info, env } of this.chain(type.c, type)) { if (info.name === 'Iterable') return { ok: true, type: env.get('T') }; if (info.name === 'Map') return { ok: true, type: T(this.api.find('MapEntry'), [env.get('K'), env.get('V')]) } } if (this.funsOf(type, 'iterator').length) return { ok: true, type: null }; return { ok: !type.c, type: null } }
  component(type, number, node) {
    if (!type || type.nothing || type.v) return null
    if (type.c?.mods.includes('data')) { const param = type.c.ctors[0].params[number - 1]; if (!param) { this.report('COMPONENT_FUNCTION_MISSING', `${type.c.name} ma tylko ${type.c.ctors[0].params.length} pola.`, node.s, node.e); return null } return this.userType(param.type, type.c) }
    if (type.c?.name === 'List' || this.isA(type, 'List') || type.c?.name === 'Array') return this.itemOf(type).type
    const fn = this.funsOf(type, `component${number}`)[0]
    if (!fn && type.c) { this.report('COMPONENT_FUNCTION_MISSING', `Typu ${this.name(type)} nie można rozłożyć na ${number} wartości.`, node.s, node.e); return null }
    return fn ? this.funType(fn) : null
  }
  condition(node, scope) { const type = this.ev(node, scope, this.known.Boolean); if (type && !type.nothing && !type.v && type.c !== this.known.Boolean.c) this.report('TYPE_MISMATCH', `Warunek musi mieć typ Boolean, a jest ${this.name(type)}.`, node.s, node.e); else if (type?.nul) this.report('TYPE_MISMATCH', 'Warunek może być null. Porównaj go z true, np. x == true.', node.s, node.e) }
  // Zapamiętuje, że po sprawdzeniu zmienna nie jest null albo ma węższy typ.
  narrowBy(cond, scope, positive) {
    const put = (node, type) => { const key = pathKey(node); if (key && type) { scope.narrow ||= new Map(); scope.narrow.set(key, type) } }
    if (cond.k === 'paren') { this.narrowBy(cond.value, scope, positive); return }
    if (cond.k === 'unary' && cond.op === '!') { this.narrowBy(cond.value, scope, !positive); return }
    if (cond.k === 'binary') {
      if ((cond.op === '&&' && positive) || (cond.op === '||' && !positive)) { this.narrowBy(cond.left, scope, positive); this.narrowBy(cond.right, scope, positive); return }
      const other = cond.right.k === 'null' ? cond.left : cond.left.k === 'null' ? cond.right : null
      if (other && ((['!=', '!=='].includes(cond.op) && positive) || (['==', '==='].includes(cond.op) && !positive))) put(other, solid(this.quiet(other, scope)))
      // a?.b == wartość oznacza, że a nie jest null.
      return
    }
    if (cond.k === 'is' && cond.negate !== positive) put(cond.value, this.type(cond.type, scope, true))
    if (cond.k === 'call' && cond.fn.k === 'member' && ['isNullOrEmpty', 'isNullOrBlank'].includes(cond.fn.name) && !positive) put(cond.fn.obj, solid(this.quiet(cond.fn.obj, scope)))
  }
  quiet(node, scope) { const { problems, seen, probe } = this; this.problems = []; this.seen = new Set(); this.probe = null; const type = this.ev(node, scope); this.problems = problems; this.seen = seen; this.probe = probe; return type }
  narrowed(key, scope) { for (let current = scope; current; current = current.up) { if (current.narrow?.has(key)) return current.narrow.get(key); if (current.vars.has(key)) return null } return null }

  assign(node, scope) {
    const { target, op } = node
    if (target.k === 'name') {
      const found = this.lookup(target.name, scope)
      if (found?.kind === 'var') { found.entry.used ||= op !== '='; if (op === '=' && found.entry.unset) found.entry.unset = false; else if (!found.entry.mut) { const listOp = op !== '=' && this.mutableCollection(found.type); if (!listOp) this.report('VAL_REASSIGNMENT', found.entry.param ? `Parametru „${target.name}” nie można zmienić.` : `„${target.name}” to val, więc nie można zmienić wartości. Użyj var.`, target.s, target.e) } }
      if (found?.kind === 'prop' && found.prop.node.kind === 'val' && !(op !== '=' && this.mutableCollection(found.type)) && !this.inInit(scope, found.prop)) this.report('VAL_REASSIGNMENT', `„${target.name}” to val, więc nie można zmienić wartości.`, target.s, target.e)
      const want = found ? found.declared ?? found.type : this.ev(target, scope)
      const type = this.ev(node.value, scope, op === '=' ? want : null)
      if (op === '=') { if (want) this.expect(type, want, node.value); const { narrow } = scope; for (let current = scope; current; current = current.up) current.narrow?.delete(target.name); if (type && want?.nul && !type.nul && !type.isNull && type.c) scope.narrow = new Map([...(narrow || []), [target.name, solid(want)]]) } else this.operator(op[0], found?.type ?? want, type, node, true)
      if (found?.kind === 'var') found.entry.used ||= false
      return
    }
    if (target.k === 'member') {
      const obj = this.ev(target.obj, scope)
      if (obj?.nul && !target.safe) { this.unsafe(target, obj); this.ev(node.value, scope); return }
      const prop = this.propOf(solid(obj), target.name)
      // Java nie mówi, czy tekst widoku może być null, więc Kotlin pozwala go przypisać.
      const declared = prop ? this.setterType(prop, obj) : null
      const want = declared && target.name === 'text' && prop.info?.name === 'TextView' ? nullable(declared) : declared
      if (prop && prop.node.kind === 'val' && !(op !== '=' && this.mutableCollection(this.propType(prop))) && !(target.obj.k === 'this' && this.inInit(scope, prop))) this.report('VAL_REASSIGNMENT', `„${target.name}” to val, więc nie można zmienić wartości.`, target.nameS, target.nameE)
      if (!prop) this.member(target, scope, obj)
      const type = this.ev(node.value, scope, want)
      if (op === '=') { if (want && prop) this.expect(type, want, node.value) } else if (prop) { const result = this.operator(op[0], this.propType(prop), type, node, true); if (want && result && prop.node.kind === 'var' && !this.mutableCollection(want)) this.expect(result, want, node) }
      return
    }
    const obj = this.ev(target.obj, scope)
    if (obj?.nul) this.unsafe({ ...target, name: '[]', nameS: target.obj.e, nameE: target.e }, obj)
    target.index.forEach((entry) => this.ev(entry, scope))
    const value = this.ev(node.value, scope)
    if (obj?.c && ['List', 'Map', 'Set'].includes(obj.c.name)) this.report('NO_SET_METHOD', `${obj.c.name} jest tylko do odczytu. Użyj ${obj.c.name === 'Map' ? 'mutableMapOf' : 'mutableListOf'}.`, target.s, target.e)
    else if (obj?.c?.name === 'String') this.report('NO_SET_METHOD', 'Tekstu nie można zmieniać znak po znaku. Użyj StringBuilder.', target.s, target.e)
    else if (op === '=' && obj?.c) { const item = this.isA(obj, 'Map') ? obj.a[1] : this.itemOf(solid(obj)).type; if (item && value && !this.isA(obj, 'Map')) this.expect(value, item, node.value) }
  }
  setterType(prop) { return this.propType(prop) }
  inInit(scope, prop) { if (prop.node.value || prop.node.fromCtor) return false; for (let current = scope; current; current = current.up) if (current.fnNode || current.fnToken) return false; return true }
  mutableCollection(type) { return ['MutableList', 'MutableSet', 'MutableMap', 'MutableCollection'].some((name) => this.isA(type, name)) }
  unsafe(node, type) { this.report('UNSAFE_CALL', `Wartość typu ${this.name(type)} może być null. Użyj ?. albo sprawdź ją przed „${node.name}” (Only safe (?.) or non-null asserted (!!.) calls are allowed).`, node.nameS, Math.max(node.nameE, node.nameS + 1)) }

  // --- nazwy ---
  lookup(name, scope) {
    for (let current = scope; current; current = current.up) {
      const entry = current.vars.get(name)
      if (entry) { entry.used = true; return { kind: 'var', entry, type: this.narrowed(name, scope) || entry.type, declared: entry.type } }
      for (const self of [current.self]) { if (!self) continue; const prop = this.propOf(solid(self), name); if (prop) { const type = this.propType(prop); return { kind: 'prop', prop, type: this.narrowed(name, scope) || type, declared: type } } if (self.c?.isEnum && (name === 'name' || name === 'ordinal')) return { kind: 'ext', type: name === 'name' ? this.known.String : this.known.Int }; const ext = this.extProp(self, name); if (ext && !ext.hidden) return { kind: 'ext', type: ext.type } }
      for (let cls = current.cls; cls; cls = cls.supers.map((item) => this.superOf(cls, item.type)).find((item) => item && !item.isInterface)) {
        if (cls.entries.includes(name)) return { kind: 'static', type: T(cls) }
        if (cls.isEnum && name === 'entries') return { kind: 'static', type: T(this.known.List.c, [T(cls)]) }
        if (cls.companion) { const prop = this.propOf(T(cls.companion), name); if (prop) { const type = this.propType(prop); return { kind: 'prop', prop, type, declared: type } } }
        const nested = cls.nested.get(name)
        if (nested) return nested.kind === 'object' ? { kind: 'object', type: T(nested) } : { kind: 'class', cls: nested }
      }
    }
    const user = this.index.props.get(name)
    if (user) { const prop = { node: user[0].node, info: null, env: new Map(), file: user[0].file }; const type = prop.node.type ? this.inFile(user[0].file, () => this.type(prop.node.type, new Scope(null), true)) : this.propType(prop); return { kind: 'prop', prop, type: this.narrowed(name, scope) || type, declared: type } }
    const library = (this.api.props.get(name) || []).find((entry) => this.visible(entry.pkg, name))
    if (library) return { kind: 'static', type: this.apiType(library.node.type, new Map()) }
    return null
  }
  extProp(self, name) { const list = [...(this.index.extProps.get(name) || []).map((entry) => ({ ...entry, user: true })), ...this.api.extProps.get(name) || []]; for (const entry of list) { const env = new Map(entry.node.typeParams?.map((param) => [param.name, null]) || []); const params = new Map(['T', 'K', 'V'].map((param) => [param, null])); const receiver = entry.user ? this.inFile(entry.file, () => this.type(entry.node.receiver, new Scope(null), true)) : this.apiType(entry.node.receiver, params); if (!this.assignable(entry.node.receiver.nullable ? self : solid(self), receiver)) continue; if (!this.visible(entry.pkg, name, entry.user)) return { type: null, hidden: entry }; void env; return { type: entry.user ? entry.node.type ? this.inFile(entry.file, () => this.type(entry.node.type, new Scope(null), true)) : null : this.apiType(entry.node.type, params) } } return null }

  // --- wyrażenia ---
  ev(node, scope, want = null, statement = false) {
    const type = this.eval(node, scope, want, statement)
    if (this.probe && this.file === this.probe.file && node.s <= this.probe.at && this.probe.at <= node.e) (this.probe.types ||= []).push({ node, type, scope })
    this.lastType = type
    return type
  }
  eval(node, scope, want, statement) {
    const K = this.known
    switch (node.k) {
      case 'num': return { ...K[node.kind], lit: true }
      case 'char': return K.Char
      case 'bool': return K.Boolean
      case 'null': return { ...K.Any, nul: true, isNull: true }
      case 'str': node.parts.forEach((part) => { if (typeof part !== 'string') this.ev(part, scope) }); return K.String
      case 'paren': return this.ev(node.value, scope, want)
      case 'name': return this.nameExpr(node, scope)
      case 'this': { for (let current = scope; current; current = current.up) if (current.self && (!node.label || current.cls?.name === node.label || current.label === node.label)) return current.self; if (!node.label) this.report('NO_THIS', 'W tym miejscu nie ma „this”.', node.s, node.e); return null }
      case 'super': return null
      case 'unary': { const type = this.ev(node.value, scope); if (node.op === '!') { if (type?.c && type.c !== K.Boolean.c && !this.funsOf(type, 'not').length) this.report('UNRESOLVED_REFERENCE', `Operator ! działa tylko na Boolean, a jest ${this.name(type)}.`, node.s, node.e); return K.Boolean } return type?.c?.user ? this.result(this.funsOf(type, 'unaryMinus')[0]) : type }
      case 'notNull': return solid(this.ev(node.value, scope))
      case 'is': this.ev(node.value, scope); this.type(node.type, scope); return K.Boolean
      case 'as': { this.ev(node.value, scope); const type = this.type(node.type, scope); return node.safe ? nullable(type) : type }
      case 'in': { this.ev(node.value, scope); this.ev(node.range, scope); return K.Boolean }
      case 'elvis': { const left = this.ev(node.left, scope, want ? nullable(want) : null); const right = this.ev(node.right, scope, want); if (left?.isNull) return right; return this.join(solid(left), right) }
      case 'binary': return this.binary(node, scope)
      case 'step': { const type = this.ev(node.target, scope); if (node.target.k === 'name') { const found = this.lookup(node.target.name, scope); if (found && ((found.kind === 'var' && !found.entry.mut) || (found.kind === 'prop' && found.prop.node.kind === 'val'))) this.report('VAL_REASSIGNMENT', `„${node.target.name}” to val, więc nie można zmienić wartości. Użyj var.`, node.target.s, node.target.e) } if (type?.nul) this.report('UNSAFE_CALL', `Wartość typu ${this.name(type)} może być null.`, node.s, node.e); return type?.lit ? { ...type, lit: false } : type }
      case 'index': return this.index2(node, scope)
      case 'member': return this.memberExpr(node, scope)
      case 'call': return this.call(node, scope, want)
      case 'lambda': return this.lambda(node, scope, want?.fn ? want : want?.c?.sam ? this.samType(want) : null)
      case 'anonFun': { const inner = new Scope(scope, { fnToken: node, ret: this.type(node.type, scope) }); for (const param of node.params) inner.vars.set(param.name, { type: this.type(param.type, scope) }); const type = node.expr ? this.ev(node.expr, inner) : (this.block(node.body, inner), this.type(node.type, scope, true) || K.Unit); return FN(node.params.map((param) => this.type(param.type, scope, true)), type) }
      case 'if': {
        this.condition(node.cond, scope)
        const yes = new Scope(scope); this.narrowBy(node.cond, yes, true)
        const no = new Scope(scope); this.narrowBy(node.cond, no, false)
        const a = node.then ? this.inner(node.then, yes, !statement, want) : K.Unit
        const b = node.other ? this.inner(node.other, no, !statement, want) : null
        if (!statement && !node.other) { this.report('INVALID_IF_AS_EXPRESSION', 'if użyte jako wartość musi mieć else.', node.s, node.s + 2); return null }
        return statement ? K.Unit : this.join(this.ends(node.then) ? NOTHING : a, this.ends(node.other) ? NOTHING : b)
      }
      case 'when': return this.whenExpr(node, scope, want, statement)
      case 'try': { const a = this.block(node.body, new Scope(scope), !statement, want); let type = this.ends(node.body) ? NOTHING : a; for (const entry of node.catches) { const inner = new Scope(scope); const error = this.type(entry.type, scope); if (error?.c && !this.inherits(error.c, 'Throwable')) this.report('TYPE_MISMATCH', `W catch potrzebny jest typ wyjątku, np. Exception.`, entry.type.s, entry.type.e); inner.vars.set(entry.name, { type: error }); const b = this.block(entry.body, inner, !statement, want); type = this.join(type, this.ends(entry.body) ? NOTHING : b) } if (node.final) this.block(node.final, new Scope(scope)); return statement ? K.Unit : type }
      case 'throw': { const type = this.ev(node.value, scope); if (type?.c && !this.inherits(type.c, 'Throwable')) this.report('TYPE_MISMATCH', 'throw wymaga wyjątku, np. IllegalArgumentException("…").', node.value.s, node.value.e); return NOTHING }
      case 'return': return this.returnExpr(node, scope)
      case 'break': case 'continue': return NOTHING
      case 'object': { const info = node.checkInfo ||= new (K.Any.c.constructor)({ ...node, name: '<object>', typeParams: [], params: null }, this.file.pkg, null, true); info.local = true; info.file = this.file.name; const own = new Scope(scope, { cls: info, types: [], self: T(info) }); for (const entry of node.supers) { const type = this.type(entry.type, scope); if (entry.args && type?.c) this.callCandidates(type.c.ctors.map((ctor) => ({ node: { ...ctor, name: type.c.name, typeParams: [] }, info: type.c, env: new Map() })), entry.args, scope, entry, type.c.name) } this.checkMembers(info, { ...node, nameS: node.s, nameE: node.s + 6 }, own, own); const parent = node.supers[0] && this.type(node.supers[0].type, scope, true); return parent?.c ? { ...T(info), parent } : T(info) }
      case 'classRef': { const path = dottedPath(node.obj); if (path) { const local = this.lookup(path[0], scope); if (!local || local.kind === 'class') { const info = this.resolveClass(path.join('.'), scope, node.obj.s, node.obj.e); return T(this.api.find('KClass'), [info && info !== 'unknown' ? T(info) : null]) } } this.ev(node.obj, scope); return T(this.api.find('KClass'), [null]) }
      case 'ref': return this.refExpr(node, scope)
      case 'block': return this.block(node, new Scope(scope), !statement, want)
      case 'assign': case 'for': case 'while': case 'do': case 'prop': case 'destructure': case 'fun': case 'class': return this.statement(node, scope)
      default: return null
    }
  }
  samType(type) { const { sam } = type.c; return sam ? FN(sam.params.map((param) => type.c.user ? this.userType(param.type, type.c) : this.apiType(param.type, this.envOf(type.c, type), type.c)), sam.type ? type.c.user ? this.userType(sam.type, type.c) : this.apiType(sam.type, this.envOf(type.c, type), type.c) : this.known.Unit) : null }
  nameExpr(node, scope) {
    if (node.name === 'R' || node.name === 'BuildConfig') return null
    const found = this.lookup(node.name, scope)
    if (found) { if (found.kind === 'class') return { classOf: found.cls }; if (found.kind === 'var' && found.entry.unset && found.entry.local && !found.entry.mut) this.report('UNINITIALIZED_VARIABLE', `Zmienna „${node.name}” nie ma jeszcze wartości.`, node.s, node.e); return found.type }
    for (let current = scope; current; current = current.up) if (current.self?.c) { const ext = this.extProp(solid(current.self), node.name); if (ext?.hidden) { this.hidden(ext.hidden, node); return null } }
    if (node.name === 'it') { this.report('UNRESOLVED_REFERENCE', 'Nazwa „it” działa tylko w lambdzie z jednym parametrem.', node.s, node.e); return null }
    const info = this.resolveClass(node.name, scope, node.s, node.e)
    if (!info || info === 'unknown') return null
    return info.kind === 'object' ? T(info) : { classOf: info }
  }
  returnExpr(node, scope) {
    let lambda = null
    for (let current = scope; current; current = current.up) {
      if (current.lambda && (!lambda || node.label)) { if (node.label && current.labels.includes(node.label)) { if (node.value) { const type = this.ev(node.value, scope, current.lambda.want); (current.returns ||= []).push(type) } return NOTHING } if (!lambda && !current.inline) lambda = current }
      if (current.fnToken) {
        if (!node.label && lambda) { this.report('RETURN_NOT_ALLOWED', `W tej lambdzie użyj return@${lambda.labels[0] || 'nazwa'} zamiast return.`, node.s, node.s + 6); if (node.value) this.ev(node.value, scope); return NOTHING }
        const want = current.ret
        if (node.value) { const type = this.ev(node.value, scope, want); if (want) { if (want.c === this.known.Unit.c && type && type.c !== this.known.Unit.c && !type.nothing) this.report('TYPE_MISMATCH', 'Ta funkcja nie zwraca wartości. Dopisz jej typ wyniku.', node.value.s, node.value.e); else this.expect(type, want, node.value) } } else if (want && want.c && want.c !== this.known.Unit.c) this.report('RETURN_TYPE_MISMATCH', `Funkcja zwraca ${this.name(want)}, więc return potrzebuje wartości.`, node.s, node.s + 6)
        return NOTHING
      }
    }
    if (node.value) this.ev(node.value, scope)
    return NOTHING
  }
  whenExpr(node, scope, want, statement) {
    const subject = node.subject ? this.ev(node.subject, scope) : null
    const own = new Scope(scope)
    if (node.binding) own.vars.set(node.binding.name, { type: subject })
    let type = null
    let first = true
    const covered = new Set()
    for (const branch of node.branches) {
      const inner = new Scope(own)
      for (const cond of branch.conds || []) {
        if (cond.k === 'whenIn') this.ev(cond.range, own)
        else if (cond.k === 'whenIs') { const test = this.type(cond.type, own); if (test?.c) covered.add(test.c.name); if (branch.conds.length === 1 && !cond.negate && node.subject) { const key = node.binding ? node.binding.name : pathKey(node.subject); if (key && test) inner.narrow = new Map([[key, test]]) } } else {
          const value = this.ev(cond, own, subject)
          if (!node.subject) { if (value?.c && value.c !== this.known.Boolean.c) this.report('TYPE_MISMATCH', `Warunek musi mieć typ Boolean, a jest ${this.name(value)}.`, cond.s, cond.e); this.narrowBy(cond, inner, true) } else { this.comparable(subject, value, cond); covered.add(cond.k === 'member' || cond.k === 'name' ? cond.name : cond.k === 'bool' ? String(cond.value) : cond.k === 'null' ? 'null' : ''); if (cond.k === 'null') { const key = node.binding ? node.binding.name : pathKey(node.subject); if (key) own.narrow = new Map([[key, solid(subject)]]) } }
        }
      }
      const result = this.inner(branch.body, inner, !statement, want)
      const part = this.ends(branch.body) ? NOTHING : result
      type = first ? part : this.join(type, part)
      first = false
    }
    const all = subject?.c?.isEnum ? subject.c.entries : subject?.c === this.known.Boolean.c ? ['true', 'false'] : subject?.c?.mods.includes('sealed') ? [...this.index.byFq.values()].filter((info) => info !== subject.c && info.supers.some((entry) => this.superOf(info, entry.type) === subject.c)).map((info) => info.name) : null
    node.exhaustive = Boolean(all?.length) && all.every((name) => covered.has(name)) && (!subject.nul || covered.has('null'))
    if (!node.branches.some((branch) => !branch.conds) && !node.exhaustive && (!statement || all?.length)) { const missing = all?.filter((name) => !covered.has(name)) || []; if (!statement || subject) this.report('NO_ELSE_IN_WHEN', `when musi obsłużyć każdy przypadek. Dodaj else${missing.length ? ` albo: ${missing.join(', ')}` : ''}.`, node.s, node.s + 4) }
    return statement ? this.known.Unit : type
  }
  comparable(a, b, node) {
    if (!a || !b || a.nothing || b.nothing || a.v || b.v || a.fn || b.fn || a.isNull || b.isNull || !a.c || !b.c || a.classOf || b.classOf) return
    const basic = (type) => ['Int', 'Long', 'Double', 'Float', 'Boolean', 'Char', 'String', 'Editable', 'Short', 'Byte'].includes(type.c.name) || type.c.isEnum
    if (basic(a) && basic(b) && a.c !== b.c && !(b.lit && a.c.name === 'Long')) this.report('EQUALITY_NOT_APPLICABLE', `Nie można porównać ${this.name(a)} z ${this.name(b)}.${[a, b].some((type) => type.c.name === 'Editable') ? ' Użyj text.toString().' : ''}`, node.s, node.e)
  }
  binary(node, scope) {
    const K = this.known
    if (node.op === '&&' || node.op === '||') { this.condition(node.left, scope); const inner = new Scope(scope); this.narrowBy(node.left, inner, node.op === '&&'); this.condition(node.right, inner); return K.Boolean }
    const a = this.ev(node.left, scope)
    const b = this.ev(node.right, scope)
    if (['==', '!=', '===', '!=='].includes(node.op)) { this.comparable(a, b, node); return K.Boolean }
    if (['<', '>', '<=', '>='].includes(node.op)) {
      if (a?.nul && !a.isNull) this.report('UNSAFE_OPERATOR_CALL', `Wartość typu ${this.name(a)} może być null. Sprawdź ją przed porównaniem.`, node.left.s, node.left.e)
      else if (a?.c && b?.c && !a.classOf && !b.classOf) { const numeric = (type) => NUMBERS.includes(type.c.name); if (b.nul) this.report('TYPE_MISMATCH', `Wartość typu ${this.name(b)} może być null.`, node.right.s, node.right.e); else if (numeric(a) !== numeric(b) && (numeric(a) || numeric(b)) && !this.funsOf(a, 'compareTo').some((entry) => entry.info.user)) this.report('TYPE_MISMATCH', `Nie można porównać ${this.name(a)} z ${this.name(b)}.`, node.s, node.e) }
      return K.Boolean
    }
    if (node.op === '..' || node.op === '..<') { if (a?.c?.name === 'Char') return K.CharRange; if (a?.c?.name === 'Int' && b?.c?.name === 'Int') return K.IntRange; if (a?.c?.name === 'Long' || b?.c?.name === 'Long') return K.LongRange; return a?.c ? T(this.api.find('ClosedRange'), [a]) : null }
    return this.operator(node.op, a, b, node)
  }
  operator(op, a, b, node) {
    const K = this.known
    if (!a || !b || a.nothing || b.nothing || a.v || b.v || a.classOf) return null
    if (a.fn || b.fn) return null
    if (a.nul && !(op === '+' && a.c.name === 'String')) { this.report('UNSAFE_OPERATOR_CALL', `Wartość typu ${this.name(a)} może być null. Sprawdź ją przed działaniem ${op}.`, node.left?.s ?? node.s, node.left?.e ?? node.e); return null }
    const name = { '+': 'plus', '-': 'minus', '*': 'times', '/': 'div', '%': 'rem' }[op]
    const x = a.c.name
    const y = b.c?.name
    if (NUMBERS.includes(x) && NUMBERS.includes(y)) { if (b.nul) { this.report('TYPE_MISMATCH', `Wartość typu ${this.name(b)} może być null.`, node.right?.s ?? node.s, node.right?.e ?? node.e); return null } const rank = Math.max(NUMBERS.indexOf(x), NUMBERS.indexOf(y), 2); return { ...K[NUMBERS[rank]], lit: Boolean(a.lit && b.lit) } }
    if (x === 'String' && op === '+') return K.String
    if (x === 'Char') { if (op === '-' && y === 'Char') return K.Int; if ((op === '+' || op === '-') && y === 'Int') return K.Char; if (op === '+' && y === 'String') return K.String }
    if (['+', '-'].includes(op) && ['Iterable', 'Map', 'Array'].some((entry) => this.isA(a, entry) || x === entry)) return this.isA(a, 'Map') ? T(this.api.find('Map'), [...a.a]) : T(K.List.c, [this.itemOf(a).type])
    const own = this.funsOf(a, name)[0] || (this.index.exts.get(name) || []).find((entry) => simpleName(entry.node.receiver.name) === x)
    if (own) return own.info ? this.funType(own) : this.funType({ ...own, env: new Map(), user: true })
    this.report('UNRESOLVED_REFERENCE', NUMBERS.includes(x) && y === 'String' ? `Do liczby nie można dodać tekstu. Zamień ją na tekst albo użyj szablonu "\${…}".` : `Operator ${op} nie działa dla ${this.name(a)} i ${this.name(b)}.`, node.opS ?? node.s, node.opS ? node.opS + 1 : node.e)
    return null
  }
  index2(node, scope) {
    const obj = this.ev(node.obj, scope)
    const keys = node.index.map((entry) => this.ev(entry, scope))
    if (!obj || obj.v || obj.nothing || obj.fn) return null
    if (obj.nul) { this.unsafe({ name: '[]', nameS: node.obj.e, nameE: node.e }, obj); return null }
    for (const { info, env } of this.chain(obj.c, obj)) { if (info.name === 'Map') return nullable(env.get('V')) }
    const item = this.itemOf(obj)
    if (item.ok && (item.type || this.isA(obj, 'List'))) { if (keys[0]?.c && !['Int', 'Short', 'Byte'].includes(keys[0].c.name)) this.report('TYPE_MISMATCH', `Indeks musi być liczbą Int, a jest ${this.name(keys[0])}.`, node.index[0].s, node.index[0].e); return item.type }
    const fn = this.funsOf(obj, 'get')[0]
    return fn ? this.funType(fn) : null
  }
  memberExpr(node, scope) {
    const path = dottedPath(node)
    if (path && path[0] === 'R' && path.length === 3 && !this.lookup('R', scope)) return this.resource(node, path)
    if (path && path[0] === 'android' && path[1] === 'R') return this.known.Int
    if (path && path.length > 2 && !this.lookup(path[0], scope) && !this.index.find(path[0])) { for (let size = path.length; size > 1; size -= 1) { const info = this.index.byFq.get(path.slice(0, size).join('.')) || this.api.byFq.get(path.slice(0, size).join('.')); if (info) { if (size === path.length) return info.kind === 'object' ? T(info) : { classOf: info }; let type = { classOf: info }; let current = node; const chain = []; while (chain.length < path.length - size) { chain.unshift(current); current = current.obj } for (const part of chain) type = this.member(part, scope, type); return type } } }
    if (node.obj.k === 'super') { const self = this.ev({ k: 'this', s: node.obj.s, e: node.obj.e }, scope); const parent = self?.c?.supers.map((entry) => this.superOf(self.c, entry.type)).find(Boolean); return parent ? this.member(node, scope, T(parent)) : null }
    const obj = this.ev(node.obj, scope)
    if (node.safe) { const type = this.member(node, scope, solid(obj)); return obj?.nul ? nullable(type) : type }
    const key = pathKey(node)
    return (key && this.narrowed(key, scope)) || this.member(node, scope, obj)
  }
  resource(node, [, type, name]) {
    if (!this.res) return this.known.Int
    const ids = this.res.ids[type]
    const at = { s: node.nameS, e: node.nameE }
    if (!ids) this.report('UNRESOLVED_REFERENCE', `R.${type} nie istnieje.`, node.obj.s, node.obj.e)
    else if (!ids.has(name)) this.report('UNRESOLVED_REFERENCE', { id: `Żaden układ nie ma widoku z id „${name}”.`, layout: `Nie ma pliku res/layout/${name}.xml.`, string: `W strings.xml nie ma tekstu „${name}”.`, drawable: `W res/drawable nie ma „${name}”.`, color: `W colors.xml nie ma koloru „${name}”.`, menu: `Nie ma pliku res/menu/${name}.xml.` }[type] || `Zasób R.${type}.${name} nie istnieje.`, at.s, at.e)
    return this.known.Int
  }
  hidden(entry, node) { this.report('UNRESOLVED_REFERENCE', `Nie znaleziono nazwy „${node.name}” (Unresolved reference). Dodaj import ${entry.pkg}.${node.name}.`, node.nameS ?? node.s, node.nameE ?? node.e, { importPath: `${entry.pkg}.${node.name}` }) }
  member(node, scope, obj) {
    if (this.probe && node.nameS <= this.probe.at && this.probe.at <= node.nameE && this.file === this.probe.file) this.probe.member = { obj, scope, safe: node.safe }
    if (!obj || obj.nothing || obj.v) return null
    if (!node.name) return null
    if (obj.classOf) {
      const info = obj.classOf
      if (info.entries.includes(node.name)) return T(info)
      if (info.isEnum && node.name === 'entries') return T(this.known.List.c, [T(info)])
      const nested = info.nested.get(node.name)
      if (nested) return nested.kind === 'object' ? T(nested) : { classOf: nested }
      for (let current = info; current; current = current.supers.map((entry) => this.superOf(current, entry.type)).find((entry) => entry && !entry.isInterface)) if (current.companion) { const prop = this.propOf(T(current.companion), node.name); if (prop) return this.propType(prop) }
      if (info.companion && node.name === info.companion.name) return T(info.companion)
      this.report('UNRESOLVED_REFERENCE', this.propOf(T(info), node.name) ? `„${node.name}” należy do obiektu, a nie do klasy ${info.name}.` : `${info.name} nie ma „${node.name}” (Unresolved reference).`, node.nameS, node.nameE)
      return null
    }
    if (obj.fn) return null
    if (obj.nul && !node.safe) { const ext = this.extProp(obj, node.name); if (ext) return ext.type; this.unsafe(node, obj); return null }
    const prop = this.propOf(obj, node.name)
    if (prop) { if (prop.node.mods?.includes('private') && !this.inside(prop.info, scope)) this.report('INVISIBLE_MEMBER', `„${node.name}” jest prywatne w ${prop.info.name}.`, node.nameS, node.nameE); return this.propType(prop) }
    if (obj.c.isEnum || obj.c.supers.some((entry) => this.superOf(obj.c, entry.type)?.isEnum)) { if (node.name === 'name') return this.known.String; if (node.name === 'ordinal') return this.known.Int }
    const ext = this.extProp(obj, node.name)
    if (ext?.hidden) { this.hidden(ext.hidden, node); return null }
    if (ext) return ext.type
    const getter = this.funsOf(obj, `get${node.name[0].toUpperCase()}${node.name.slice(1)}`)[0] || (/^is[A-Z]/.test(node.name) ? this.funsOf(obj, node.name)[0] : null)
    if (getter?.info.java || (getter && !getter.info.user)) return this.funType(getter)
    const method = this.funsOf(obj, node.name).length || this.extensions(obj, node.name).length
    this.report(method ? 'FUNCTION_CALL_EXPECTED' : 'UNRESOLVED_REFERENCE', method ? `${node.name} to funkcja, więc potrzebuje nawiasów: ${node.name}().` : `Typ ${this.name(obj)} nie ma „${node.name}” (Unresolved reference).`, node.nameS, node.nameE)
    return null
  }
  inside(info, scope) { for (let current = scope; current; current = current.up) if (current.cls) for (let outer = current.cls; outer; outer = outer.outer) if (outer === info || outer.companion === info || info.outer === outer) return true; return false }
  extensions(obj, name) {
    const list = []
    for (const entry of this.index.exts.get(name) || []) { const receiver = this.inFile(entry.file, () => this.type(entry.node.receiver, new Scope(null, { types: entry.node.typeParams.map((param) => param.name) }), true)); if (this.assignable(obj, receiver)) list.push({ ...entry, env: new Map(entry.node.typeParams.map((param) => [param.name, null])), receiver, user: true }) }
    for (const entry of this.api.exts.get(name) || []) { const env = new Map(entry.node.typeParams.map((param) => [param.name, null])); const receiver = this.apiType(entry.node.receiver, env); if (obj.fn && !receiver?.v) continue; if (receiver?.v || this.assignable(obj, receiver) || (['Iterable', 'Collection', 'List'].includes(receiver?.c?.name) && /Array$/.test(obj.c?.name || ''))) { this.unify(receiver, receiver?.v && obj.nul && !entry.node.receiver.nullable && !['let', 'also', 'apply', 'run', 'takeIf', 'takeUnless', 'to', 'toString'].includes(name) ? solid(obj) : /Array$/.test(obj.c?.name || '') && receiver?.a?.length && receiver.c.name !== 'Array' ? T(this.known.List.c, [this.itemOf(solid(obj)).type]) : obj, env); list.push({ ...entry, env, receiver }) } }
    return list
  }

  // --- wywołania ---
  call(node, scope, want) {
    const { fn } = node
    if (fn.k === 'name') return this.callName(node, scope, want)
    if (fn.k === 'member') {
      if (fn.obj.k === 'super') {
        const self = this.ev({ k: 'this', s: fn.obj.s, e: fn.obj.e }, scope)
        const list = []
        for (const entry of self?.c?.supers || []) { const parent = this.superOf(self.c, entry.type); if (parent) list.push(...this.funsOf(T(parent, (entry.type.args || []).map((arg) => this.type(arg, scope, true))), fn.name)) }
        if (!list.length) { this.args(node.args, scope); if (self?.c?.supers.every((entry) => this.superOf(self.c, entry.type))) this.report('UNRESOLVED_REFERENCE', `Klasa bazowa nie ma metody ${fn.name}().`, fn.nameS, fn.nameE); return null }
        return this.callCandidates(list, node.args, scope, fn, fn.name, want)
      }
      const path = dottedPath(fn.obj)
      let obj = null
      const pathInfo = path && path.length > 1 && !this.lookup(path[0], scope) ? this.index.byFq.get(path.join('.')) || this.api.byFq.get(path.join('.')) : null
      obj = pathInfo ? pathInfo.kind === 'object' ? T(pathInfo) : { classOf: pathInfo } : this.ev(fn.obj, scope)
      if (!obj || obj.nothing || obj.v) { this.args(node.args, scope); if (obj?.v && ['toString', 'hashCode'].includes(fn.name)) return fn.name === 'toString' ? this.known.String : this.known.Int; if (obj?.v) { const list = this.extensions(obj, fn.name).filter((entry) => entry.receiver?.v); if (list.length) return this.callCandidates(list, node.args, scope, fn, fn.name, want) } return null }
      const result = this.callMember(node, fn, obj, scope, want)
      return fn.safe && obj.nul ? nullable(result) : result
    }
    const type = this.ev(fn, scope)
    if (type?.fn) return this.callFnType(type, node, scope)
    this.args(node.args, scope)
    return null
  }
  // Przy nieznanej funkcji lambda dostaje najluźniejsze zasady, żeby nie mnożyć błędów.
  args(list, scope) { return list.map((arg) => arg.value.k === 'lambda' ? this.lambda(arg.value, scope, null, { inline: true, suspend: true }) : this.ev(arg.value, scope)) }
  callFnType(type, node, scope) { const want = type.recv && node.args.length === type.p.length + 1 ? [type.recv, ...type.p] : type.p; if (node.args.length !== want.length) this.report('WRONG_ARGUMENT_COUNT', `Oczekiwano ${want.length} argumentów, a podano ${node.args.length}.`, node.s, node.e); node.args.forEach((arg, index) => { const own = this.ev(arg.value, scope, want[index]); if (want[index]) this.expect(own, want[index], arg.value) }); return type.r }
  callMember(node, fn, obj, scope, want) {
    const { name } = fn
    if (this.probe && fn.nameS <= this.probe.at && this.probe.at <= fn.nameE && this.file === this.probe.file) this.probe.member = { obj, scope, safe: fn.safe }
    if (!name) { this.args(node.args, scope); return null }
    if (obj.classOf) {
      const info = obj.classOf
      if (info.nested.get(name)) return this.construct(info.nested.get(name), node, scope, want)
      if (info.isEnum && name === 'values') return T(this.known.Array.c, [T(info)])
      if (info.isEnum && name === 'valueOf') { this.args(node.args, scope); return T(info) }
      for (let current = info; current; current = current.supers.map((entry) => this.superOf(current, entry.type)).find((entry) => entry && !entry.isInterface)) if (current.companion) { const list = [...this.funsOf(T(current.companion), name), ...(this.index.exts.get(name) || []).filter((entry) => entry.node.receiver.name === `${current.name}.Companion`).map((entry) => ({ ...entry, user: true, env: new Map() }))]; if (list.length) return this.callCandidates(list, node.args, scope, fn, name, want, node.typeArgs); const prop = this.propOf(T(current.companion), name); const held = prop && this.propType(prop); if (held?.fn) return this.callFnType(held, node, scope) }
      this.args(node.args, scope)
      this.report('UNRESOLVED_REFERENCE', this.funsOf(T(info), name).length ? `Metodę ${name}() wywołuje się na obiekcie, a nie na klasie ${info.name}.` : `${info.name} nie ma metody ${name}() (Unresolved reference).`, fn.nameS, fn.nameE)
      return null
    }
    if (obj.fn) { if (name === 'invoke') return this.callFnType(obj, node, scope); const list = this.extensions(obj, name); if (list.length) return this.callCandidates(list, node.args, scope, fn, name, want, node.typeArgs, obj); this.args(node.args, scope); return null }
    const solidObj = solid(obj)
    const members = this.funsOf(solidObj, name)
    if (obj.nul && !fn.safe) {
      const list = this.extensions(obj, name).filter((entry) => entry.node.receiver.nullable || entry.receiver?.v)
      const visible = list.filter((entry) => entry.receiver?.v ? ['let', 'also', 'apply', 'run', 'to', 'takeIf', 'takeUnless', 'toString'].includes(name) : true)
      if (name === 'toString' || name === 'equals' || name === 'hashCode') { this.args(node.args, scope); return name === 'toString' ? this.known.String : name === 'equals' ? this.known.Boolean : this.known.Int }
      if (visible.length) return this.callCandidates(visible, node.args, scope, fn, name, want, node.typeArgs, obj)
      this.unsafe(fn, obj)
      this.args(node.args, scope)
      return null
    }
    if (members.length) {
      const [first] = members
      if (first.node.mods?.includes('private') && !this.inside(first.info, scope)) this.report('INVISIBLE_MEMBER', `Metoda ${name}() jest prywatna w ${first.info.name}.`, fn.nameS, fn.nameE)
      const all = this.extensions(solidObj, name)
      const own = all.filter((entry) => this.visible(entry.pkg, name, entry.user))
      // Lambda, której nie przyjmie żadna metoda klasy, oznacza brak importu rozszerzenia, np. prefs.edit { }.
      const lambda = (param) => param?.type && (param.type.k === 'funType' || Boolean(this.api.find(param.type.name)?.sam) || Boolean(this.index.find(param.type.name)?.sam))
      if (!own.length && all.length && node.args.at(-1)?.trailing && !members.some((entry) => lambda(entry.node.params.at(-1)))) { this.args(node.args, scope); this.hidden(all[0], fn); return null }
      return this.callCandidates([...members, ...own], node.args, scope, fn, name, want, node.typeArgs, solidObj)
    }
    if (solidObj.c.mods.includes('data') && name === 'copy') { const params = solidObj.c.ctors[0].params.map((param) => ({ ...param, value: param })); return this.callCandidates([{ node: { name, params, typeParams: [], type: null, resultType: solidObj }, info: solidObj.c, env: this.envOf(solidObj.c, solidObj) }], node.args, scope, fn, name) }
    if (/^component\d$/.test(name)) return this.component(solidObj, Number(name.at(-1)), fn)
    const exts = this.extensions(solidObj, name)
    if (exts.length) { const visible = exts.filter((entry) => this.visible(entry.pkg, name, entry.user)); if (!visible.length) { this.args(node.args, scope); this.hidden(exts[0], fn); return null } return this.callCandidates(visible, node.args, scope, fn, name, want, node.typeArgs, solidObj) }
    // Rozszerzenie zadeklarowane w klasie.
    for (let current = scope; current; current = current.up) { const member = current.cls?.node.members.find((entry) => entry.k === 'fun' && entry.receiver && entry.name === name); if (member) return this.callCandidates([{ node: member, info: current.cls, env: new Map() }], node.args, scope, fn, name, want) }
    const prop = this.propOf(solidObj, name)
    const held = prop && this.propType(prop)
    if (prop) { if (held?.fn) return this.callFnType(held, node, scope); this.args(node.args, scope); if (held) this.report('FUNCTION_EXPECTED', `„${name}” to właściwość, a nie funkcja. Usuń nawiasy.`, fn.nameS, fn.nameE); return null }
    const local = this.lookup(name, scope)
    if (local?.type?.fn && local.type.recv) return this.callFnType(local.type, node, scope)
    const accessor = /^(get|set|is)([A-Z].*)$/.exec(name)
    if (accessor && this.inheritsJava(solidObj.c)) {
      const plain = accessor[2][0].toLowerCase() + accessor[2].slice(1)
      const found = this.propOf(solidObj, accessor[1] === 'is' ? name : plain) || this.propOf(solidObj, `is${accessor[2]}`) || this.propOf(solidObj, accessor[2])
      if (found) { const type = this.propType(found); if (accessor[1] === 'set') { node.args.forEach((arg) => { const own = this.ev(arg.value, scope, type); this.expect(own, type, arg.value) }); return this.known.Unit } return type }
    }
    this.args(node.args, scope)
    this.report('UNRESOLVED_REFERENCE', `Typ ${this.name(solidObj)} nie ma metody ${name}() (Unresolved reference).`, fn.nameS, fn.nameE)
    return null
  }
  inheritsJava(info) { for (const entry of this.chain(info, T(info))) if (entry.info.java) return true; return false }
  construct(info, node, scope, want) {
    if (info.isInterface) { if (info.sam && node.args.length === 1) { this.ev(node.args[0].value, scope, this.samType(T(info))); return T(info) } this.args(node.args, scope); this.report('INTERFACE_AS_FUNCTION', `${info.name} to interfejs. Użyj object : ${info.name} { … }.`, node.fn.s, node.fn.e); return null }
    if (info.mods.includes('abstract') || info.mods.includes('sealed')) { this.args(node.args, scope); this.report('CREATING_AN_INSTANCE_OF_ABSTRACT_CLASS', `${info.name} to klasa abstrakcyjna. Użyj object : ${info.name}(…) { … } albo własnej klasy.`, node.fn.s, node.fn.e); return T(info) }
    if (!info.ctors.length && !info.user) { this.args(node.args, scope); this.report('INVISIBLE_MEMBER', `Nie można utworzyć ${info.name} przez konstruktor.`, node.fn.s, node.fn.e); return T(info) }
    const env = new Map(info.typeParams.map((param, index) => [param.name, node.typeArgs[index] ? this.type(node.typeArgs[index], scope) : null]))
    if (want?.c === info) info.typeParams.forEach((param, index) => { if (!env.get(param.name) && want.a[index]) env.set(param.name, want.a[index]) })
    const list = info.ctors.map((ctor) => ({ node: { ...ctor, name: info.name, typeParams: [] }, info, env: new Map(env), ctor: true }))
    const chosen = this.callCandidates(list, node.args, scope, node.fn, info.name, want, [], null, true)
    const result = chosen?.env || env
    return T(info, info.typeParams.map((param) => result.get(param.name) ?? null))
  }
  callName(node, scope, want) {
    const { fn } = node
    const { name } = fn
    const held = []
    for (let current = scope; current; current = current.up) {
      const entry = current.vars.get(name)
      if (entry) { entry.used = true; if (entry.fun) return this.callCandidates([entry.fun], node.args, scope, fn, name, want); if (entry.type?.fn) return this.callFnType(solid(entry.type), node, scope); if (!entry.type) { this.args(node.args, scope); return null } if (this.funsOf(entry.type, 'invoke').length) return this.callCandidates(this.funsOf(entry.type, 'invoke'), node.args, scope, fn, name, want); held.push(entry) }
      if (current.self && !current.self.fn) {
        const list = this.funsOf(solid(current.self), name)
        if (list.length) return this.callCandidates(list, node.args, scope, fn, name, want, node.typeArgs, current.self)
        const prop = this.propOf(solid(current.self), name)
        const type = prop && this.propType(prop)
        if (type?.fn) return this.callFnType(type, node, scope)
        if (name === 'copy' && current.self.c?.mods.includes('data')) return this.callMember(node, { ...fn, name, nameS: fn.s, nameE: fn.e }, current.self, scope, want)
      }
      for (let cls = current.cls; cls; cls = cls.supers.map((entryType) => this.superOf(cls, entryType.type)).find((item) => item && !item.isInterface)) {
        if (cls.nested.get(name)) return this.construct(cls.nested.get(name), node, scope, want)
        if (cls.companion) { const list = this.funsOf(T(cls.companion), name).filter((item) => item.info === cls.companion); if (list.length) return this.callCandidates(list, node.args, scope, fn, name, want) }
        if (cls.isEnum && name === 'values') return T(this.known.Array.c, [T(cls)])
        if (cls.isEnum && name === 'valueOf') { this.args(node.args, scope); return T(cls) }
      }
    }
    const user = this.index.funs.get(name)
    if (user) return this.callCandidates(user.map((entry) => ({ ...entry, env: new Map(entry.node.typeParams.map((param) => [param.name, null])), user: true })), node.args, scope, fn, name, want, node.typeArgs)
    const local = this.locals?.find((entry) => entry.name === name)
    const userClass = local || this.index.classes.get(name)
    if (userClass) return this.construct(userClass, node, scope, want)
    const library = this.api.funs.get(name) || []
    const visible = library.filter((entry) => this.visible(entry.pkg, name))
    if (visible.length) return this.callCandidates(visible.map((entry) => ({ ...entry, env: new Map(entry.node.typeParams.map((param) => [param.name, null])) })), node.args, scope, fn, name, want, node.typeArgs)
    // Rozszerzenie wywołane na domyślnym odbiorcy, np. launch { } wewnątrz korutyny.
    let hiddenExt = null
    for (let current = scope; current; current = current.up) if (current.self && !current.self.fn) { const list = this.extensions(current.self, name).filter((entry) => !entry.receiver?.v || ['apply', 'also', 'let'].includes(name) === false); const shown = list.filter((entry) => this.visible(entry.pkg, name, entry.user)); if (shown.length) return this.callCandidates(shown, node.args, scope, fn, name, want, node.typeArgs, current.self); hiddenExt ||= list[0] }
    const info = this.resolveClass(name, scope, fn.s, fn.e, true)
    if (info && info !== 'unknown') return this.construct(info, node, scope, want)
    if (info === 'unknown') { this.args(node.args, scope); return null }
    for (let current = scope; current; current = current.up) if (current.self?.c) { const accessor = /^(get|set)([A-Z].*)$/.exec(name); const prop = accessor && this.inheritsJava(current.self.c) && this.propOf(current.self, accessor[2][0].toLowerCase() + accessor[2].slice(1)); if (prop) { const type = this.propType(prop); this.args(node.args, scope); return accessor[1] === 'get' ? type : this.known.Unit } }
    this.args(node.args, scope)
    const apiClass = this.api.find(name)
    const source = library[0] || hiddenExt || (apiClass && !apiClass.outer ? { pkg: apiClass.pkg } : null)
    if (held.length) this.report('FUNCTION_EXPECTED', `„${name}” nie jest funkcją.`, fn.s, fn.e)
    else if (source) this.hidden(source, fn)
    else this.report('UNRESOLVED_REFERENCE', `Nie znaleziono funkcji ${name}() (Unresolved reference).`, fn.s, fn.e)
    return null
  }
  paramOf(entry, param) { const { info, env } = entry; return info?.user ? this.subst(this.userType(param.type, info), env) : entry.user ? this.inFile(entry.file, () => { const types = new Scope(entry.local ? null : null, { types: (entry.node.typeParams || []).map((item) => item.name) }); return this.type(param.type, types, true) }) : this.apiType(param.type, env, info) }
  result(entry) { return entry ? this.funType(entry) : null }
  // Wybiera wersję funkcji, sprawdza argumenty i ustala typ wyniku.
  callCandidates(list, args, scope, at, name, want = null, typeArgs = [], self = null, whole = false) {
    const place = { s: at.nameS ?? at.s, e: at.nameE ?? at.e }
    if (this.probe && this.file === this.probe.file && args.call !== false && place.e <= this.probe.at) (this.probe.calls ||= []).push({ list, name, e: place.e, args })
    const plain = new Map()
    const typeOf = (arg) => { if (arg.value.k === 'lambda' || arg.value.k === 'anonFun' || (arg.value.k === 'ref')) return undefined; if (!plain.has(arg)) plain.set(arg, this.ev(arg.value, scope)); return plain.get(arg) }
    let best = null
    let failure = null
    const options = []
    for (const entry of list) {
      const { params } = entry.node
      const bound = this.match(params, args)
      if (typeof bound === 'string') { failure ||= { text: bound, entry }; continue }
      options.push({ entry, bound })
    }
    const env0 = (entry) => { const env = new Map(entry.env || []); (entry.node.typeParams || []).forEach((param, index) => { if (!env.has(param.name)) env.set(param.name, null); if (typeArgs[index]) env.set(param.name, this.type(typeArgs[index], scope)) }); return env }
    for (const option of options) {
      const { entry, bound } = option
      const env = env0(entry)
      let score = entry.receiver?.c && self?.c === entry.receiver.c ? 1 : 0
      let ok = true
      for (const { arg, param } of bound) {
        const wanted = this.paramOf({ ...entry, env }, param)
        const own = typeOf(arg)
        if (own === undefined) { if (wanted && !wanted.fn && !wanted.v && !(wanted.c?.sam) && wanted.c !== this.known.Any.c) ok = false; else if (wanted?.fn && arg.value.k === 'lambda' && arg.value.params && arg.value.params.length !== wanted.p.length) ok = false; else if (wanted?.fn) score += 1; continue }
        if (arg.spread) continue
        const free = !typeArgs.length && param.type.k === 'type' && (entry.node.typeParams || []).some((item) => item.name === param.type.name && !item.bound)
        if (!free && !this.assignable(own, this.loose(wanted, env))) { ok = false; option.bad ||= { arg, own, wanted: this.loose(wanted, env) } } else if (own?.c && wanted?.c === own.c) score += 2
        this.unify(wanted, own, env)
      }
      option.score = score
      if (ok && (!best || score > best.score)) best = option
    }
    if (!best) {
      if (options.length) {
        const [option] = options
        for (const { arg } of option.bound) if (typeOf(arg) === undefined) this.ev(arg.value, scope, null)
        if (option.bad && options.length === 1) this.expect(option.bad.own, option.bad.wanted, option.bad.arg.value, ` w ${name}()`)
        else if (option.bad) { if (option.bad.own?.nul && options.every((item) => item.bad)) this.expect(option.bad.own, option.bad.wanted, option.bad.arg.value, ` w ${name}()`); else this.report('NONE_APPLICABLE', `Żadna wersja ${name}() nie przyjmuje takich argumentów: ${args.map((arg) => this.name(plain.get(arg))).join(', ')}.`, place.s, place.e) } else this.report('NONE_APPLICABLE', `Lambda nie pasuje do parametrów ${name}().`, place.s, place.e)
        best = null
        return whole ? null : this.funReturn(options[0].entry, env0(options[0].entry))
      }
      args.forEach((arg) => { if (typeOf(arg) === undefined) this.ev(arg.value, scope) })
      this.report(failure?.text.startsWith('Brakuje') ? 'NO_VALUE_FOR_PARAMETER' : 'TOO_MANY_ARGUMENTS', `${name}(): ${failure?.text || 'nieprawidłowe argumenty'}`, place.s, place.e)
      return whole ? null : list.length === 1 ? this.funReturn(list[0], env0(list[0])) : null
    }
    const { entry, bound } = best
    const env = env0(entry)
    if (entry.receiver && self) this.unify(entry.receiver, self, env)
    for (const { arg, param } of bound) if (plain.has(arg)) this.unify(this.paramOf({ ...entry, env }, param), plain.get(arg), env)
    const returned = this.paramless(entry, env)
    if (want && returned?.v && !env.get(returned.v)) { /* typ wyniku z oczekiwania, np. findViewById */ if (!bound.some(({ arg }) => arg.value.k === 'lambda')) env.set(returned.v, solid(want)) }
    if (want?.a?.length && returned?.a?.length && returned.c && (want.c === returned.c || this.inherits(returned.c, want.c.name))) returned.a.forEach((part, index) => { if (part?.v && env.has(part.v) && (!env.get(part.v) || this.assignable(env.get(part.v), want.a[index])) && want.a[index]) env.set(part.v, want.a[index]) })
    const inline = entry.user || entry.info?.user ? entry.node.mods?.includes('inline') : entry.pkg?.startsWith('kotlin') && !entry.pkg.startsWith('kotlinx') && !NOT_INLINE.has(name)
    for (const { arg, param } of bound) {
      if (plain.has(arg)) continue
      const wanted = this.paramOf({ ...entry, env }, param)
      const fnType = wanted?.fn ? wanted : wanted?.c?.sam ? this.samType(wanted) : null
      const suspend = param.type.k === 'funType' && ['launch', 'async', 'withContext'].includes(name)
      const own = arg.value.k === 'lambda' ? this.lambda(arg.value, scope, fnType && this.open(fnType, env), { inline, label: name, suspend }) : this.ev(arg.value, scope, fnType)
      if (wanted) this.unify(fnType || wanted, own, env)
      if (fnType && own?.fn && fnType.r && own.r) { const result = this.loose(fnType.r, env); if (result && result.c !== this.known.Unit.c && !result.v && !this.assignable(own.r, result)) this.report('TYPE_MISMATCH', `Lambda powinna zwracać ${this.name(result)}, a zwraca ${this.name(own.r)}.`, arg.value.body?.body.at(-1)?.s ?? arg.value.s, arg.value.body?.body.at(-1)?.e ?? arg.value.e) }
    }
    if (entry.node.mods?.includes('suspend') && !this.inSuspend(scope)) this.report('ILLEGAL_SUSPEND_FUNCTION_CALL', `${name}() wolno wywołać tylko w korutynie, np. w lifecycleScope.launch { … }, albo w funkcji suspend.`, place.s, place.e)
    if (name === 'findViewById' && !whole) { const type = env.get('T'); if (!type && typeArgs.length) return null; const [arg] = args; const id = arg && dottedPath(arg.value); if (!type && !want) return T(this.api.find('View')); if (type?.c && id?.[0] === 'R' && this.layoutTypes) this.checkViewType(type, id[2], at) ; return type || null }
    if (whole) return { env }
    return this.funReturn(entry, env)
  }
  // Rodzaj widoku w układzie musi pasować do typu w kodzie; inaczej aplikacja zgłosi ClassCastException.
  checkViewType(type, id, at) { const kinds = this.layoutTypes.get(id); if (!kinds || !kinds.length) return; if (!kinds.some((name) => { const info = this.index.find(name); return !info || this.assignable(T(info), T(type.c)) })) this.report('VIEW_TYPE', `W układzie „${id}” to ${kinds[0]}, a nie ${type.c.name}. Aplikacja zgłosi ClassCastException.`, at.nameS ?? at.s, at.nameE ?? at.e, { severity: 'warning' }) }
  inSuspend(scope) { for (let current = scope; current; current = current.up) { if (current.suspend) return true; if (current.lambda && !current.inline) return false; if (current.fnNode) return Boolean(current.suspend) } return false }
  paramless(entry, env) { const { node, info } = entry; if (!node.type) return node.resultType || null; return info?.user ? this.userType(node.type, info) : entry.user ? this.inFile(entry.file, () => this.type(node.type, new Scope(null, { types: node.typeParams.map((param) => param.name) }), true)) : this.apiTypeOpen(node.type, env, info) }
  apiTypeOpen(node, env, info) { const open = new Map([...env].map(([name, type]) => [name, (entry => entry)(type ? null : null)])); return this.apiType(node, open, info) }
  loose(type, env) { return this.subst(type, env) && !this.subst(type, env)?.open ? this.subst(type, env) : null }
  open(type, env) { return this.subst(type, env) || type }
  funReturn(entry, env) { const { node } = entry; if (node.resultType) return node.resultType; if (!node.type) return this.funType({ ...entry, env }); const type = this.paramless(entry, env); return this.finish(this.subst(type, env)) }
  finish(type) { if (!type) return null; if (type.v && type.open) return null; if (type.a?.length) return { ...type, a: type.a.map((entry) => this.finish(entry)) }; return type }
  match(params, args) {
    const used = new Set()
    const bound = []
    let index = 0
    const last = params.length - 1
    for (const arg of args) {
      if (arg.name) { const param = params.find((entry) => entry.name === arg.name); if (!param) return `nie ma parametru „${arg.name}”.`; used.add(param); bound.push({ arg, param }); continue }
      if (arg.trailing) { if (last < 0 || (used.has(params[last]) && !params[last].vararg)) return `za dużo argumentów (oczekiwano ${params.length}).`; used.add(params[last]); bound.push({ arg, param: params[last] }); continue }
      const param = params[index]
      if (!param) return `za dużo argumentów (oczekiwano ${params.length}).`
      used.add(param)
      bound.push({ arg, param })
      if (!param.vararg) index += 1
    }
    const missing = params.find((param) => !used.has(param) && !param.value && !param.vararg)
    return missing ? `Brakuje argumentu „${missing.name}”.` : bound
  }
  lambda(node, scope, want, { inline = false, label = null, suspend = false } = {}) {
    const inner = new Scope(scope, { lambda: { want: want?.r && !want.r.v ? want.r : null }, labels: [node.label, label].filter(Boolean), inline, suspend })
    if (want?.recv) { inner.self = this.finish(want.recv); inner.label = label }
    const types = want?.p?.map((entry) => this.finish(entry)) || []
    if (node.params) { if (want && node.params.length !== want.p.length && !(node.params.length === 2 && want.p.length === 1)) this.report('EXPECTED_PARAMETERS_NUMBER_MISMATCH', `Lambda powinna mieć ${want.p.length} ${want.p.length === 1 ? 'parametr' : 'parametry'}.`, node.s, node.s + 1); node.params.forEach((param, index) => { if (param.names) param.names.forEach((entry, position) => { if (entry.name !== '_') inner.vars.set(entry.name, { type: this.component(types[index], position + 1, entry) }) }); else if (param.name !== '_') inner.vars.set(param.name, { type: this.type(param.type, scope) || types[index] || null }) }) } else if (!want || want.p.length === 1) inner.vars.set('it', { type: types[0] || null })
    const unit = want?.r && want.r.c === this.known.Unit.c
    const result = this.block(node.body, inner, !unit, want?.r && !want.r.v ? want.r : null)
    const lastNode = node.body.body.at(-1)
    let type = unit ? this.known.Unit : lastNode && this.ends(lastNode) ? NOTHING : lastNode ? result : this.known.Unit
    if (lastNode && type?.c) lastNode.resultType = type.c.name
    for (const entry of inner.returns || []) type = this.join(type, entry)
    return FN(node.params ? node.params.map((param, index) => param.type ? this.type(param.type, scope, true) : types[index] || null) : want ? types : [null], type, want?.recv || null)
  }
  refExpr(node, scope) {
    if (!node.obj) { const found = this.lookup(node.name, scope); if (found) return null; for (let current = scope; current; current = current.up) if (current.self?.c) { const list = this.funsOf(current.self, node.name); if (list.length) return FN(list[0].node.params.map((param) => this.paramOf(list[0], param)), this.funType(list[0])) } const user = this.index.funs.get(node.name); if (user) { const entry = { ...user[0], env: new Map(), user: true }; return FN(entry.node.params.map((param) => this.paramOf(entry, param)), this.funType(entry)) } if (this.api.funs.has(node.name) || this.resolveClass(node.name, scope, node.nameS, node.nameE, true)) return null; this.report('UNRESOLVED_REFERENCE', `Nie znaleziono „${node.name}”.`, node.nameS, node.nameE); return null }
    const obj = this.ev(node.obj, scope)
    const type = obj?.classOf ? T(obj.classOf) : obj
    if (!type?.c) return null
    const prop = this.propOf(type, node.name)
    if (prop && obj.classOf) return FN([type], this.propType(prop))
    const [fn] = this.funsOf(type, node.name)
    if (fn) return FN([...obj.classOf ? [type] : [], ...fn.node.params.map((param) => this.paramOf(fn, param))], this.funType(fn))
    return null
  }
}
const assigns = (node, name) => { let found = false; walk(node, (entry) => { if (entry.k === 'assign' && ((entry.target.k === 'name' && entry.target.name === name) || (entry.target.k === 'member' && entry.target.obj.k === 'this' && entry.target.name === name))) found = true }); return found }
export const dottedPath = (node) => { const parts = []; for (let current = node; ; current = current.obj) { if (current?.k === 'name') { parts.unshift(current.name); return parts } if (current?.k !== 'member' || current.safe) return null; parts.unshift(current.name) } }
const pathKey = (node) => { if (node.k === 'paren') return pathKey(node.value); if (node.k === 'member' && node.obj.k === 'this') return node.name; return dottedPath(node)?.join('.') || null }

// --- pliki XML ---
const REF_TYPES = { string: 'strings.xml', color: 'colors.xml', dimen: 'dimens.xml' }
const ATTRIBUTE_PROBE = new Map()
function viewProbe(name, index, res) {
  const key = name
  let entry = ATTRIBUTE_PROBE.get(key)
  if (!entry || entry.res !== res) {
    const info = index.find(name)
    if (!info) return null
    const build = (current) => ({ name: current.name, superCls: current.supers.map((item) => index.find(item.type.name)).filter((item) => item && !item.isInterface).map(build)[0] || null })
    const cls = build(info)
    if (!kindsOf(cls).has('View')) return null
    const view = { cls, n: {} }
    entry = { res, view }
    initView({ res, now: () => 0 }, view)
    ATTRIBUTE_PROBE.set(key, entry)
  }
  return entry.view
}
function checkXml(file, res, context) {
  const { root, errors, starts } = parseXml(file.content)
  const problems = errors.map((entry) => ({ ...entry, file: file.name }))
  const report = (message, s, e, severity = 'error', extra = {}) => problems.push({ code: 'XML', message, file: file.name, s, e, ...positionAt(starts, s), end: positionAt(starts, e), severity, ...extra })
  if (!root) return problems
  const at = (entry) => [entry.valueStart, entry.valueEnd]
  const reference = (entry) => {
    const ref = res.reference(entry.value)
    if (!ref || ref.android || ref.create) return
    if (ref.type === 'id') { if (!res.ids.id.has(ref.name)) report(`Nie ma widoku z id „${ref.name}”.`, ...at(entry)); return }
    if (res.values[ref.type] && !res.values[ref.type].has(ref.name) && !(ref.type === 'mipmap') && !(ref.type === 'drawable' && res.values.mipmap.has(ref.name)) && !(ref.type === 'style' && /^(Widget|Theme|TextAppearance|ThemeOverlay|ShapeAppearance|Base)\./.test(ref.name)) && !(ref.type === 'xml')) report(`Zasób @${ref.type}/${ref.name} nie istnieje.${REF_TYPES[ref.type] ? ` Dodaj go w ${REF_TYPES[ref.type]}.` : ''}`, ...at(entry), 'error', { missing: ref })
  }
  const folder = file.name.startsWith(RES) ? file.name.slice(RES.length).split('/')[0].split('-')[0] : ''
  const each = (node, parent) => {
    node.attrs.forEach(reference)
    if (folder === 'layout') {
      const name = viewClassName(node.name)
      if (['include', 'merge', 'requestFocus', 'tag'].includes(node.name)) { node.children.forEach((child) => each(child, node)); return }
      const probe = viewProbe(name, context.index, res) || (node.name === 'CheckedTextView' ? viewProbe('TextView', context.index, res) : null)
      if (!probe) report(/^(?:WebView|VideoView|CalendarView|TextClock|ViewFlipper|ViewSwitcher|SurfaceView|TabHost|fragment|.*\.(?:BottomNavigationView|NavigationView|NavigationRailView|TabLayout|TabItem|Chip|ChipGroup|ViewPager2?|DrawerLayout|CollapsingToolbarLayout|SwipeRefreshLayout|FragmentContainerView|MotionLayout|PlayerView|MapView))$/.test(node.name) ? `Symulacja nie obsługuje widoku ${simpleName(node.name)}, choć istnieje on w Androidzie.` : `Symulacja nie zna widoku <${node.name}>. Sprawdź pisownię nazwy.`, node.nameStart, node.nameEnd)
      else if (!node.name.includes('.') && !['android.widget', 'android.view', 'android.webkit'].includes(context.index.find(name)?.pkg) && node.name !== 'CheckedTextView') report(`Podaj pełną nazwę klasy: <${context.index.find(name).fq}>.`, node.nameStart, node.nameEnd)
      const seen = (key) => attrOf(node, `android:${key}`) !== undefined
      for (const key of ['layout_width', 'layout_height']) if (!seen(key) && !['TableRow'].includes(parent?.name) && node.name !== 'TableRow') report(`Brakuje atrybutu android:${key}.`, node.nameStart, node.nameEnd)
      for (const entry of node.attrs) {
        const [prefix, key] = entry.name.includes(':') ? entry.name.split(':') : ['', entry.name]
        if (prefix === 'xmlns' || prefix === 'tools' || key === 'style' || entry.name === 'xmlns') continue
        if (!prefix) { report(`Atrybut „${key}” potrzebuje przedrostka android: albo app:.`, entry.start, entry.end); continue }
        if (!['android', 'app'].includes(prefix)) continue
        if (!root.attrs.some((item) => item.name === `xmlns:${prefix}`)) { report(`Przedrostek „${prefix}” nie jest zadeklarowany w elemencie głównym.`, entry.start, entry.end); continue }
        if (/^layout_(width|height)$/.test(key) && !/^(match_parent|fill_parent|wrap_content)$/.test(entry.value) && res.dimen(entry.value) === null) report(`„${entry.value}” to nieprawidłowy rozmiar. Podaj np. 100dp, wrap_content albo match_parent.`, ...at(entry))
        const copy = probe ? { ...probe, n: { ...probe.n, lp: {}, on: {}, children: [] } } : null
        if (copy && !(key.startsWith('layout_') && applyLayoutParam(res, copy.n.lp, key, entry.value)) && applyAttribute({ res }, copy, key, entry.value, { design: true }) === false) report(`Nieznany atrybut ${entry.name}.`, entry.start, entry.start + entry.name.length)
        if (prefix === 'android' && /^layout_constraint/.test(key)) report(`Ograniczenia mają przedrostek app:, a nie android:.`, entry.start, entry.start + entry.name.length)
        if (['textColor', 'background', 'backgroundTint'].includes(key) && /^#/.test(entry.value) && res.color(entry.value) === null) report(`„${entry.value}” nie jest kolorem. Użyj zapisu #RRGGBB.`, ...at(entry))
        if (/(textSize|padding|margin|Size)/i.test(key) && /^-?[\d.]+$/.test(entry.value) && !['minTextSize', 'stepSize', 'fabSize'].includes(key)) report(`Dodaj jednostkę, np. ${entry.value}${key === 'textSize' ? 'sp' : 'dp'}.`, ...at(entry))
        if (key === 'onClick' && context.methods && !context.methods.has(entry.value)) report(`W kodzie aktywności nie ma metody ${entry.value}(view: View).`, ...at(entry))
        if (/^layout_constraint.*_to.*Of$/.test(key) && entry.value !== 'parent') { const ref = res.reference(entry.value); if (!ref) report('Podaj id widoku, np. @id/przycisk, albo parent.', ...at(entry)) }
      }
      if (parent && /ConstraintLayout$/.test(parent.name) && !/(Guideline|Barrier|Group)$/.test(node.name)) { const has = (pattern) => node.attrs.some((entry) => pattern.test(entry.name)); if (!has(/layout_constraint(Start|End|Left|Right)_to/) && attrOf(node, 'android:layout_width') !== 'match_parent') report('Widok nie ma ograniczeń w poziomie, więc w aplikacji trafi do lewej krawędzi.', node.nameStart, node.nameEnd, 'warning'); if (!has(/layout_constraint(Top|Bottom|Baseline)_to/) && attrOf(node, 'android:layout_height') !== 'match_parent') report('Widok nie ma ograniczeń w pionie, więc w aplikacji trafi do górnej krawędzi.', node.nameStart + 1, node.nameEnd, 'warning') }
      if (/(ScrollView|CardView)$/.test(node.name) && /ScrollView$/.test(node.name) && node.children.length > 1) report(`${name} może mieć tylko jedno dziecko. Wstaw widoki do LinearLayout.`, node.nameStart, node.nameEnd)
      if (probe && !probe.kinds.has('ViewGroup') && node.children.length) report(`${name} nie może zawierać innych widoków.`, node.nameStart, node.nameEnd)
    }
    node.children.forEach((child) => each(child, node))
  }
  each(root, null)
  if (folder === 'layout') { const ids = new Map(); for (const match of file.content.matchAll(/android:id="@\+id\/([\w.]+)"/g)) { if (ids.has(match[1])) report(`Id „${match[1]}” powtarza się w tym układzie.`, match.index, match.index + match[0].length); ids.set(match[1], true) } }
  if (file.name === MANIFEST) {
    const manifest = readManifest([file])
    for (const entry of manifest.activities) { const name = entry.name.split('.').at(-1); const value = entry.node.attrs.find((item) => item.name === 'android:name'); const info = context.index.classes.get(name); if (!info?.user && value) report(`Nie ma klasy ${name}.`, ...at(value)); else if (value && entry.launcher && entry.exported !== 'true') report('Aktywność startowa musi mieć android:exported="true".', entry.node.nameStart, entry.node.nameEnd) }
    if (!manifest.launcher) report('Brakuje aktywności startowej z filtrem MAIN i LAUNCHER.', root.nameStart, root.nameEnd)
  }
  return problems
}

export function analyze(files) {
  const res = new ProjectResources(files)
  const kotlin = files.filter((file) => file.name.endsWith('.kt')).map((file) => ({ ...parseFile(file), path: file.name }))
  const problems = kotlin.flatMap((entry) => entry.errors.map((error) => ({ ...error, file: entry.path })))
  const checker = new Checker(kotlin, res)
  checker.layoutTypes = layoutTypes(files)
  if (!problems.length) problems.push(...checker.run())
  const methods = new Set(checker.files.flatMap((file) => file.decls.filter((decl) => decl.k === 'class').flatMap((decl) => decl.members.filter((member) => member.k === 'fun').map((member) => member.name))))
  const manifest = readManifest(files)
  for (const file of files) if (file.name.endsWith('.xml')) problems.push(...checkXml(file, res, { index: checker.index, methods }))
  for (const file of checker.files) for (const decl of file.decls) if (decl.k === 'class' && checker.inherits(checker.index.classes.get(decl.name), 'Activity') && !decl.mods.includes('abstract') && !manifest.activities.some((entry) => entry.name.split('.').at(-1) === decl.name)) problems.push({ code: 'MANIFEST', message: `Dodaj ${decl.name} do AndroidManifest.xml, inaczej nie da się jej otworzyć.`, file: file.path, s: decl.nameS, e: decl.nameE, ...positionAt(file.starts, decl.nameS), end: positionAt(file.starts, decl.nameE), severity: 'warning', manifest: decl.name })
  const order = { error: 0, warning: 1 }
  return { res, problems: problems.sort((a, b) => order[a.severity] - order[b.severity] || (a.file < b.file ? -1 : a.file > b.file ? 1 : a.s - b.s)), checker }
}
export function layoutTypes(files) { const map = new Map(); for (const file of files) if (/\/res\/layout[^/]*\//.test(file.name)) for (const match of file.content.matchAll(/<([\w.]+)((?:"[^"]*"|'[^']*'|[^'">])*)>/g)) { const id = /android:id="@\+?id\/([\w.]+)"/.exec(match[2]); if (id) { if (!map.has(id[1])) map.set(id[1], []); map.get(id[1]).push(viewClassName(match[1])) } } return map }
// Dopisuje import w kolejności alfabetycznej.
export function addImport(text, path) {
  if (new RegExp(`^import ${path.replace(/\./g, '\\.')}\\s*$`, 'm').test(text)) return null
  const lines = text.split('\n')
  const imports = lines.map((line, index) => [line, index]).filter(([line]) => /^import /.test(line))
  const after = imports.filter(([line]) => line.trim() < `import ${path}`).at(-1)
  const pkg = lines.findIndex((line) => /^package /.test(line))
  const at = after ? after[1] + 1 : imports.length ? imports[0][1] : pkg + 1
  return { line: at, text: `${!imports.length && pkg !== -1 ? '\n' : ''}import ${path}\n${!imports.length && lines[at]?.trim() ? '\n' : ''}` }
}
export function withImports(files) {
  let current = files
  for (let round = 0; round < 6; round += 1) {
    const missing = analyze(current).problems.filter((entry) => entry.importPath)
    if (!missing.length) break
    current = current.map((file) => { let { content } = file; for (const path of new Set(missing.filter((entry) => entry.file === file.name).map((entry) => entry.importPath))) { const edit = addImport(content, path); if (edit) { const lines = content.split('\n'); content = [...lines.slice(0, edit.line), ...edit.text.replace(/\n$/, '').split('\n'), ...lines.slice(edit.line)].join('\n') } } return { ...file, content } })
  }
  return current
}
export { T, JAVA, nullable, solid }
