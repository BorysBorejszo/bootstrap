// Interpreter Kotlina na generatorach. Dzięki nim program można zatrzymać na punkcie przerwania, uśpić (delay, sleep) i przerwać po przekroczeniu czasu.
import { parseExpression } from './kotlinParser.js'
import { simpleName, runtimeIndex } from './apiIndex.js'
import { Builder, Chr, ClassRef, Dbl, KArray, KEntry, KFun, KList, KMap, KRange, KSet, KtThrow, Obj, UNIT, UNSET, chr, dbl, flt, identity, isNumber, num, rangeValues, realText, stringHash, toLong } from './values.js'
import { EXT, FUN, NATIVE, PROP } from './kotlinLibrary.js'

class Ret { constructor(token, value) { this.token = token; this.value = value } }
class Jump { constructor(kind, label) { this.kind = kind; this.label = label } }
const isGenerator = (value) => value !== null && typeof value === 'object' && typeof value.next === 'function' && typeof value.throw === 'function'
const EXPR_DEPTH = 1400

// Klasa w czasie działania; opis pochodzi z apiIndex.js.
class Cls {
  constructor(info, rt) {
    this.info = info; this.name = info.name; this.fq = info.fq; this.user = info.user
    this.superCls = null; this.interfaces = []
    for (const entry of info.supers) { const cls = rt.cls(entry.type.name, info); if (!cls) continue; if (cls.info.isInterface) this.interfaces.push(cls); else this.superCls = cls }
    if (info.isEnum) this.superEnum = true
    this.native = NATIVE[info.path] || null
    this.members = new Map()
    this.state = 0
  }
  get parents() { return this.superCls ? [this.superCls, ...this.interfaces] : this.interfaces }
  is(other) { return this === other || other.name === 'Any' || this.parents.some((parent) => parent.is(other)) || (other.name === 'Comparable' && this.superEnum) }
  // Nadpisane metody są widoczne od klasy pochodnej w górę.
  funs(name) { let list = this.members.get(name); if (!list) { list = []; const own = this.info.funs.get(name); if (own) for (const node of own) list.push({ node, cls: this }); for (const parent of this.parents) list.push(...parent.funs(name)); this.members.set(name, list) } return list }
  prop(name) { const own = this.info.props.get(name); if (own) return { node: own, cls: this }; for (const parent of this.parents) { const found = parent.prop(name); if (found) return found } return null }
  nativeOf(kind, name) { if (this.native?.[kind] && Object.hasOwn(this.native[kind], name)) return this.native[kind][name]; for (const parent of this.parents) { const found = parent.nativeOf(kind, name); if (found) return found } return null }
  get base() { return this.user ? this.superCls?.base || null : this }
}

class Scope {
  constructor(up, extra) { this.up = up; this.vars = null; this.self = undefined; this.cls = null; this.token = up ? up.token : null; this.frame = up ? up.frame : null; if (extra) Object.assign(this, extra) }
  set(name, value, type = null, mutable = false) { (this.vars ||= new Map()).set(name, { v: value, type, mutable }) }
}

export class Interpreter {
  constructor(files, host = {}) {
    this.files = files
    this.host = host
    this.index = runtimeIndex(files)
    this.classes = new Map()
    this.globals = new Map()
    this.frames = []
    this.ticks = 0
    this.deadline = Infinity
    this.debug = null
    this.random = Math.random
  }

  cls(name, from = null) {
    for (let outer = from?.info || from; outer; outer = outer.outer) { const nested = outer.nested?.get(name) || (outer.name === name ? outer : null); if (nested) return this.wrap(nested) }
    const info = this.index.find(name)
    return info ? this.wrap(info) : null
  }
  wrap(info) { let cls = this.classes.get(info); if (!cls) { cls = new Cls(info, this); this.classes.set(info, cls) } return cls }

  // --- wyjątki ---
  make(type, message = null, cause = null) { const obj = new Obj(this.cls(type) || this.cls('RuntimeException')); obj.n = { message, cause, trace: this.trace() }; return obj }
  throw(type, message, cause) { throw new KtThrow(this.make(type, message, cause)) }
  trace() { return [...this.frames].reverse().slice(0, 40).map((frame) => ({ at: frame.name, file: frame.file, line: frame.line })) }

  // --- typy ---
  clsOf(value) {
    if (value === null || value === undefined) return null
    if (value instanceof Obj) return value.cls
    const name = typeof value === 'number' ? 'Int' : typeof value === 'string' ? 'String' : typeof value === 'boolean' ? 'Boolean' : typeof value === 'bigint' ? 'Long'
      : value instanceof Dbl ? value.float ? 'Float' : 'Double' : value instanceof Chr ? 'Char' : value instanceof KList ? value.kind || (value.mutable ? 'ArrayList' : 'List') : value instanceof KMap ? value.mutable ? 'LinkedHashMap' : 'Map' : value instanceof KSet ? value.mutable ? 'LinkedHashSet' : 'Set'
        : value instanceof KArray ? value.type : value instanceof KRange ? value.plain ? `${value.type}Range` : `${value.type}Progression` : value instanceof KEntry ? 'MapEntry' : value instanceof Builder ? 'StringBuilder' : value === UNIT ? 'Unit' : value instanceof ClassRef ? 'KClass' : 'Any'
    return this.cls(name)
  }
  typeName(value) { if (value === null) return 'null'; if (value instanceof KFun) return value.sam?.name || 'Function'; return this.clsOf(value)?.name || 'Any' }
  isType(value, type, from = null) {
    if (!type) return true
    if (value === null || value === undefined) return type.nullable || type.name === '*'
    if (type.k === 'funType') return value instanceof KFun
    const { name } = type
    if (name === 'Any' || name === '*') return true
    const cls = this.cls(name, from)
    if (!cls) return true
    if (value instanceof KFun) return value.sam ? value.sam.is(cls) : Boolean(cls.info.sam)
    if (value instanceof Builder) return name === 'StringBuilder' || name === 'CharSequence'
    if (value instanceof KList) return ['List', 'Collection', 'Iterable', 'Sequence'].includes(name) || (value.mutable && ['MutableList', 'ArrayList', 'MutableCollection', 'ArrayDeque'].includes(name))
    if (value instanceof KSet) return ['Set', 'Collection', 'Iterable'].includes(name) || (value.mutable && ['MutableSet', 'HashSet', 'LinkedHashSet', 'MutableCollection'].includes(name))
    if (value instanceof KMap) return name === 'Map' || (value.mutable && ['MutableMap', 'HashMap', 'LinkedHashMap'].includes(name))
    const own = this.clsOf(value)
    return Boolean(own && (own === cls || own.is(cls)))
  }
  // Literał Int trafia do zmiennej Long, a Double do Float bez zapisu konwersji.
  coerce(value, type) {
    if (!type || value === null || (typeof value !== 'number' && !(value instanceof Dbl))) return value
    const name = this.index.aliases.get(type.name)?.name || type.name
    if (typeof value === 'number') { if (name === 'Long') return BigInt(value); if (name === 'Double') return dbl(value); if (name === 'Float') return flt(value) }
    return value
  }

  // --- tekst, równość, porządek ---
  str(value) {
    if (value === null || value === undefined) return 'null'
    switch (typeof value) { case 'string': return value; case 'number': case 'bigint': case 'boolean': return String(value); default: }
    if (value instanceof Dbl) return realText(value)
    if (value instanceof Chr) return value.c
    if (value instanceof Builder) return value.s
    if (value instanceof KList) return `[${value.a.map((entry) => entry === value ? '(this Collection)' : this.str(entry)).join(', ')}]`
    if (value instanceof KSet) return `[${[...value.m.values()].map((entry) => this.str(entry)).join(', ')}]`
    if (value instanceof KMap) return `{${[...value.m.values()].map((entry) => this.str(entry)).join(', ')}}`
    if (value instanceof KEntry) return `${this.str(value.key)}=${this.str(value.value)}`
    if (value instanceof KRange) { const text = (bound) => value.type === 'Char' ? String.fromCharCode(bound) : String(bound); return value.plain ? `${text(value.from)}..${text(value.to)}` : `${text(value.from)} ${value.step > 0 ? '..' : 'downTo'} ${text(value.to)} step ${Math.abs(value.step)}` }
    if (value === UNIT) return 'kotlin.Unit'
    if (value instanceof KArray) return `[${{ IntArray: 'I', DoubleArray: 'D', LongArray: 'J', BooleanArray: 'Z', CharArray: 'C', ByteArray: 'B' }[value.type] || `L${this.javaName(this.clsOf(value.a[0]) || this.cls('Any'))};`}@${identity(value).toString(16)}`
    if (value instanceof KFun) return value.sam ? `${value.sam.name}$$Lambda@${identity(value).toString(16)}` : `Function${value.params?.length || 0}<>`
    if (value instanceof ClassRef) return `class ${this.javaName(value.cls)}`
    if (value instanceof Obj) {
      const own = value.cls.funs('toString').find((entry) => entry.cls.user)
      if (own) return this.sync(this.invokeUser(own, value, { pos: [], named: null }))
      const native = value.cls.nativeOf('call', 'toString')
      if (native) return native(this, value, [])
      if (value.cls.superEnum) return value.n.name
      if (value.cls.info.mods.includes('data')) return `${value.cls.name}(${value.cls.info.ctors[0].params.filter((param) => param.field).map((param) => `${param.name}=${this.str(this.fieldOf(value, param.name))}`).join(', ')})`
      if (value.cls.is(this.cls('Throwable'))) return `${this.javaName(value.cls)}${value.n.message === null || value.n.message === undefined ? '' : `: ${value.n.message}`}`
      return `${this.javaName(value.cls)}@${identity(value).toString(16)}`
    }
    return String(value)
  }
  javaName(cls) {
    const known = { Any: 'java.lang.Object', String: 'java.lang.String', Int: 'java.lang.Integer', Double: 'java.lang.Double', Boolean: 'java.lang.Boolean', Pair: 'kotlin.Pair' }
    if (known[cls.name] && !cls.user) return known[cls.name]
    if (!cls.user && cls.info.pkg === 'kotlin' && cls.is(this.cls('Throwable'))) return ['UninitializedPropertyAccessException', 'NotImplementedError'].includes(cls.name) ? `kotlin.${cls.name}` : `java.lang.${cls.name}`
    return (cls.info.pkg ? `${cls.info.pkg}.` : '') + cls.info.path.replace(/\./g, '$')
  }
  eq(a, b) {
    if (a === b) return true
    if (a === null || b === null || a === undefined || b === undefined) return false
    if (a instanceof Dbl) return b instanceof Dbl && a.v === b.v
    if (a instanceof Chr) return b instanceof Chr && a.c === b.c
    if (a instanceof KList) return b instanceof KList && a.a.length === b.a.length && a.a.every((entry, index) => this.eq(entry, b.a[index]))
    if (a instanceof KSet) return b instanceof KSet && a.m.size === b.m.size && [...a.m.keys()].every((key) => b.m.has(key))
    if (a instanceof KMap) return b instanceof KMap && a.m.size === b.m.size && [...a.m].every(([key, entry]) => b.m.has(key) && this.eq(entry.value, b.m.get(key).value))
    if (a instanceof KEntry) return b instanceof KEntry && this.eq(a.key, b.key) && this.eq(a.value, b.value)
    if (a instanceof KRange) return b instanceof KRange && a.from === b.from && a.to === b.to && a.step === b.step
    if (a instanceof ClassRef) return b instanceof ClassRef && a.cls === b.cls
    if (a instanceof Obj) {
      const own = a.cls.funs('equals').find((entry) => entry.cls.user)
      if (own) return this.sync(this.invokeUser(own, a, { pos: [b], named: null }))
      if (a.cls.native?.eq) return a.cls.native.eq(this, a, b)
      if (a.cls.info.mods.includes('data') && b instanceof Obj && a.cls === b.cls) return a.cls.info.ctors[0].params.filter((param) => param.field).every((param) => this.eq(this.fieldOf(a, param.name), this.fieldOf(b, param.name)))
    }
    return false
  }
  hash(value) {
    if (value === null) return 0
    if (typeof value === 'number') return value
    if (typeof value === 'string') return stringHash(value)
    if (typeof value === 'boolean') return value ? 1231 : 1237
    if (value instanceof Chr) return value.c.charCodeAt(0)
    if (value instanceof KList) return value.a.reduce((sum, entry) => (Math.imul(31, sum) + this.hash(entry)) | 0, 1)
    if (value instanceof Obj) { const own = value.cls.funs('hashCode').find((entry) => entry.cls.user); if (own) return this.sync(this.invokeUser(own, value, { pos: [], named: null })); if (value.cls.info.mods.includes('data')) return value.cls.info.ctors[0].params.filter((param) => param.field).reduce((sum, param) => (Math.imul(31, sum) + this.hash(this.fieldOf(value, param.name))) | 0, 0) }
    if (typeof value === 'bigint' || value instanceof Dbl || value instanceof KSet || value instanceof KMap) return stringHash(this.key(value))
    return identity(value)
  }
  // Klucz do map i zbiorów: równe wartości mają ten sam napis.
  key(value) {
    if (value === null) return 'n'
    switch (typeof value) { case 'number': return `i${value}`; case 'string': return `s${value}`; case 'boolean': return `b${value}`; case 'bigint': return `l${value}`; default: }
    if (value instanceof Dbl) return `d${value.v}`
    if (value instanceof Chr) return `c${value.c}`
    if (value instanceof KList) return `[${value.a.map((entry) => { const text = this.key(entry); return `${text.length}:${text}` }).join(',')}]`
    if (value instanceof KSet) return `{${[...value.m.keys()].sort().join('\u0001')}}`
    if (value instanceof KEntry) return `e${this.key(value.key)}=${this.key(value.value)}`
    if (value instanceof Obj) {
      if (value.cls.funs('hashCode').some((entry) => entry.cls.user)) return `h${this.hash(value)}`
      if (value.cls.info.mods.includes('data')) return `o${value.cls.fq}(${value.cls.info.ctors[0].params.filter((param) => param.field).map((param) => { const text = this.key(this.fieldOf(value, param.name)); return `${text.length}:${text}` }).join(',')})`
      if (value.cls.name === 'Pair' || value.cls.name === 'Triple') return `p(${Object.values(value.f).map((entry) => { const text = this.key(entry); return `${text.length}:${text}` }).join(',')})`
    }
    return `#${identity(value)}`
  }
  cmp(a, b) {
    if (a === null || b === null) return a === b ? 0 : a === null ? -1 : 1
    if (typeof a === 'number' && typeof b === 'number') return a < b ? -1 : a > b ? 1 : 0
    if (isNumber(a) && isNumber(b)) { const x = typeof a === 'bigint' ? a : num(a); const y = typeof b === 'bigint' ? b : num(b); if (Number.isNaN(x) || Number.isNaN(y)) return Number.isNaN(x) ? Number.isNaN(y) ? 0 : 1 : -1; return x < y ? -1 : x > y ? 1 : 0 }
    if (typeof a === 'string' || a instanceof Builder) { const x = this.str(a); const y = this.str(b); if (x === y) return 0; const size = Math.min(x.length, y.length); for (let index = 0; index < size; index += 1) if (x.charCodeAt(index) !== y.charCodeAt(index)) return x.charCodeAt(index) - y.charCodeAt(index); return x.length - y.length }
    if (a instanceof Chr) return a.c.charCodeAt(0) - num(b)
    if (typeof a === 'boolean') return Number(a) - Number(b)
    if (a instanceof Obj) {
      const own = a.cls.funs('compareTo').find((entry) => entry.cls.user)
      if (own) return this.sync(this.invokeUser(own, a, { pos: [b], named: null }))
      const native = a.cls.nativeOf('call', 'compareTo')
      if (native) return native(this, a, [b])
      if (a.cls.superEnum || a.n.ordinal !== undefined) return a.n.ordinal - b.n.ordinal
    }
    return this.throw('ClassCastException', `${this.javaName(this.clsOf(a))} cannot be cast to java.lang.Comparable`)
  }
  arith(op, a, b) {
    if (typeof a === 'number' && typeof b === 'number') {
      switch (op) {
        case '+': return (a + b) | 0
        case '-': return (a - b) | 0
        case '*': return Math.imul(a, b)
        case '/': if (b === 0) this.throw('ArithmeticException', 'divide by zero'); return (a / b) | 0
        case '%': if (b === 0) this.throw('ArithmeticException', 'divide by zero'); return (a % b) | 0
        default:
      }
    }
    if (isNumber(a) && isNumber(b)) {
      if (a instanceof Dbl || b instanceof Dbl) {
        const x = num(a); const y = num(b)
        const v = op === '+' ? x + y : op === '-' ? x - y : op === '*' ? x * y : op === '/' ? x / y : x % y
        return (a instanceof Dbl && !a.float) || (b instanceof Dbl && !b.float) ? dbl(v) : flt(v)
      }
      const x = BigInt(a); const y = BigInt(b)
      if ((op === '/' || op === '%') && y === 0n) this.throw('ArithmeticException', 'divide by zero')
      return BigInt.asIntN(64, op === '+' ? x + y : op === '-' ? x - y : op === '*' ? x * y : op === '/' ? x / y : x % y)
    }
    if (a instanceof Chr) { if (op === '-' && b instanceof Chr) return num(a) - num(b); if (typeof b === 'number') return chr(String.fromCharCode(op === '+' ? num(a) + b : num(a) - b)) }
    if (op === '+') {
      if (typeof a === 'string') return a + this.str(b)
      if (a instanceof KList || a instanceof KSet || a instanceof KMap) return EXT.collection.plus(this, a, [b])
      if (a instanceof KRange || a instanceof KArray) return EXT.collection.plus(this, new KList(this.listOf(a)), [b])
    }
    if (op === '-' && (a instanceof KList || a instanceof KSet || a instanceof KMap || a instanceof KRange)) return EXT.collection.minus(this, a instanceof KRange ? new KList(this.listOf(a)) : a, [b])
    const name = { '+': 'plus', '-': 'minus', '*': 'times', '/': 'div', '%': 'rem' }[op]
    return this.sync(this.callMethod(a, name, { pos: [b], named: null }))
  }

  // --- kolekcje ---
  listOf(value) {
    if (value instanceof KList || value instanceof KArray) return value.a
    if (value instanceof KSet || value instanceof KMap) return [...value.m.values()]
    if (value instanceof KRange) return [...rangeValues(value)]
    if (typeof value === 'string') return [...Array(value.length)].map((_, index) => chr(value[index]))
    if (value instanceof Builder) return this.listOf(value.s)
    if (value instanceof Obj) {
      if (value.n.list) return value.n.list()
      const list = []
      const iterator = this.sync(this.callMethod(value, 'iterator', { pos: [], named: null }))
      if (iterator instanceof Obj && iterator.n.iterate) return iterator.n.iterate()
      while (this.sync(this.callMethod(iterator, 'hasNext', { pos: [], named: null }))) { list.push(this.sync(this.callMethod(iterator, 'next', { pos: [], named: null }))); if (list.length > 1e6) break }
      return list
    }
    return this.throw('IllegalStateException', `Nie można przejść po wartości typu ${this.typeName(value)}.`)
  }
  set(values, mutable = false) { const set = new KSet(mutable); for (const value of values) { const key = this.key(value); if (!set.m.has(key)) set.m.set(key, value) } return set }
  map(pairs, mutable = false) { const map = new KMap(mutable); for (const [key, value] of pairs) this.put(map, key, value); return map }
  put(map, key, value) { const id = this.key(key); const old = map.m.get(id); if (old) { const previous = old.value; old.value = value; return previous } map.m.set(id, new KEntry(key, value, map)); return null }
  pair(a, b) { const obj = new Obj(this.cls('Pair')); obj.f.first = a; obj.f.second = b; return obj }
  component(value, number) {
    if (value instanceof KEntry) return number === 1 ? value.key : value.value
    if (value instanceof KList || value instanceof KArray) { if (number > value.a.length) this.throw('IndexOutOfBoundsException', `Index: ${number - 1}, Size: ${value.a.length}`); return value.a[number - 1] }
    if (value instanceof Obj) {
      if (value.cls.info.mods.includes('data')) { const fields = value.cls.info.ctors[0].params; return this.fieldOf(value, fields[number - 1].name) }
      if (['Pair', 'Triple'].includes(value.cls.name)) return value.f[['first', 'second', 'third'][number - 1]]
      if (value.cls.name === 'IndexedValue') return number === 1 ? value.f.index : value.f.value
    }
    return this.sync(this.callMethod(value, `component${number}`, { pos: [], named: null }))
  }

  // --- uruchamianie ---
  // Krótkie wywołania z kodu biblioteki: bez zatrzymywania i bez usypiania.
  sync(generator) {
    if (!isGenerator(generator)) return generator
    const { debug } = this
    this.debug = null
    try { for (;;) { const step = generator.next(); if (step.done) return step.value; if (step.value?.op === 'wait') throw new Error('W tym miejscu nie można czekać.'); if (step.value?.op === 'tick' && performance.now() > this.hardDeadline) throw new Error('Kod działa zbyt długo.') } } finally { this.debug = debug }
  }
  *call(fn, args = [], self = undefined) {
    if (fn instanceof KFun) return yield* this.invoke(fn, args, self)
    if (fn instanceof Obj && fn.cls.funs('invoke').length) return yield* this.callMethod(fn, 'invoke', { pos: args, named: null })
    return this.throw('NullPointerException', 'Wywołano wartość, która nie jest funkcją.')
  }
  // Wywołuje słuchacza zapisanego jako lambda albo obiekt z metodą interfejsu.
  *listener(target, method, args) {
    if (target === null || target === undefined) return null
    if (target instanceof KFun) return yield* this.invoke(target, args)
    return yield* this.callMethod(target, method, { pos: args, named: null })
  }
  *invoke(fn, args, self) {
    if (fn.native) { const result = fn.native(args, self); return isGenerator(result) ? yield* result : result }
    if (fn.bound) return yield* fn.bound(args)
    const { node, env } = fn
    const params = node.params || []
    let values = args
    let receiver = self
    // Lambdę z odbiorcą można też wywołać, podając odbiorcę jako pierwszy argument.
    if (fn.receiver && self === undefined && args.length > params.length) { receiver = args[0]; values = args.slice(1) }
    const token = node.k === 'anonFun' ? {} : env.token
    const scope = new Scope(env, { token })
    if (receiver !== undefined) { scope.self = receiver; scope.recvLabel = node.label || fn.label }
    const own = {}
    scope.lambda = { token: own, labels: [node.label, fn.label], up: env.lambda }
    if (!node.params && values.length >= 1) scope.set('it', values[0])
    params.forEach((param, index) => { const value = index < values.length ? values[index] : null; if (param.names) param.names.forEach((name, position) => { if (name.name !== '_') scope.set(name.name, this.component(value, position + 1)) }); else if (param.name !== '_') scope.set(param.name, this.coerce(value, param.type), param.type) })
    const frame = this.frames.at(-1)
    const line = frame?.line
    if (node.k === 'anonFun') { try { if (node.expr) return yield* this.ev(node.expr, scope); yield* this.block(node.body, scope); return UNIT } catch (signal) { if (signal instanceof Ret && signal.token === token) return signal.value; throw signal } }
    const pushed = fn.detached || !frame
    if (pushed) this.push({ name: `${env.frame?.name || fn.owner || 'lambda'}$lambda`, file: env.frame?.file || fn.file || '', line: node.line, env: scope, cls: env.frame?.cls })
    try { return yield* this.body(node.body, scope) } catch (signal) { if (signal instanceof Ret && signal.token === own) return signal.value; throw signal } finally { if (pushed) this.frames.pop(); else if (frame) frame.line = line }
  }
  push(frame) { if (this.frames.length > EXPR_DEPTH) this.throw('StackOverflowError', 'stack size 8192KB'); this.frames.push(frame) }

  // Dopasowuje argumenty do parametrów; zwraca null, gdy to nie ta wersja funkcji.
  bind(params, args) {
    const values = new Array(params.length).fill(UNSET)
    const count = args.pos.length
    const rest = params.findIndex((param) => param.vararg)
    let index = 0
    const limit = args.trailing ? count - 1 : count
    for (let position = 0; position < limit; position += 1) {
      if (rest !== -1 && index === rest) { (values[rest] === UNSET ? (values[rest] = []) : values[rest]).push(args.pos[position]); continue }
      if (index >= params.length) return null
      values[index] = args.pos[position]
      index += 1
    }
    if (args.trailing) { const last = params.length - 1; if (last < 0 || (values[last] !== UNSET && !params[last].vararg)) return null; if (params[last].vararg) (values[last] === UNSET ? (values[last] = []) : values[last]).push(args.pos[count - 1]); else values[last] = args.pos[count - 1] }
    if (args.named) for (const [name, value] of args.named) { const at = params.findIndex((param) => param.name === name); if (at === -1) return null; values[at] = params[at].vararg ? this.listOf(value) : value }
    if (rest !== -1 && values[rest] === UNSET) values[rest] = []
    for (let at = 0; at < params.length; at += 1) if (values[at] === UNSET && !params[at].value) return null
    return values
  }
  score(params, values, cls) { let total = 0; for (let index = 0; index < params.length; index += 1) { const value = values[index]; const { type } = params[index]; if (value === UNSET) continue; const list = params[index].vararg ? value : [value]; for (const entry of list) { if (this.isType(entry, type, cls)) { if (value !== null && type.name && this.clsOf(entry)?.name === type.name.slice(type.name.lastIndexOf('.') + 1)) total += 2; else total += 1 } else if (typeof entry === 'number' && ['Long', 'Short', 'Byte'].includes(type.name)) total += 1; else if (this.cls(type.name, cls)) return -1 } } return total }
  choose(list, args, cls = null) {
    let best = null
    for (const entry of list) { const params = entry.node.params || entry.params || []; const values = this.bind(params, args); if (!values) continue; const score = list.length === 1 ? 0 : this.score(params, values, cls); if (score >= 0 && (!best || score > best.score)) best = { entry, values, score, params } }
    if (best) return best
    for (const entry of list) { const params = entry.node.params || entry.params || []; const values = this.bind(params, args); if (values) return { entry, values, params, loose: true } }
    return null
  }

  *invokeUser(entry, self, args, env = null, extension = false) {
    const { node } = entry
    const values = args.values || this.bind(node.params, args)
    if (!values) this.throw('IllegalArgumentException', `Nieprawidłowe argumenty funkcji ${node.name}.`)
    const cls = entry.cls || null
    const token = {}
    const scope = new Scope(env || (cls ? this.clsEnv(cls, self) : null), { token })
    if (extension) { scope.self = self; scope.recvLabel = node.name }
    const file = entry.file || cls?.info.file || this.fileOf(cls)
    const frame = { name: `${cls ? `${this.javaName(cls)}.` : ''}${node.name}`, file, line: node.line, env: scope, cls }
    scope.frame = frame
    this.push(frame)
    try {
      for (let index = 0; index < node.params.length; index += 1) { const param = node.params[index]; let value = values[index]; if (value === UNSET) value = yield* this.ev(param.value, scope); else if (param.vararg) value = new KArray(value.map((item) => this.coerce(item, param.type)), { Int: 'IntArray', Double: 'DoubleArray', Long: 'LongArray', Char: 'CharArray', Boolean: 'BooleanArray' }[param.type.name] || 'Array'); if (value instanceof KFun && param.type.k === 'funType' && param.type.receiver) value.receiver = true; scope.set(param.name, param.vararg ? value : this.coerce(value, param.type), param.type) }
      if (node.expr) return this.coerce(yield* this.ev(node.expr, scope), node.type)
      if (!node.body) this.throw('AbstractMethodError', `abstract method "${node.name}"`)
      yield* this.block(node.body, scope)
      return UNIT
    } catch (signal) { if (signal instanceof Ret && signal.token === token) return this.coerce(signal.value, node.type); throw signal } finally { this.frames.pop() }
  }
  fileOf(cls) { for (let info = cls?.info; info; info = info.outer) if (info.file) return info.file; return '' }
  clsEnv(cls, self) { const outer = cls.env || (cls.info.outer ? this.outerEnv(cls, self) : null); return new Scope(outer, { self: self ?? undefined, cls, token: null, frame: null }) }
  outerEnv(cls, self) { const outer = this.wrap(cls.info.outer); return self instanceof Obj && self.n.outer ? this.clsEnv(outer, self.n.outer) : new Scope(outer.info.outer ? this.outerEnv(outer, null) : null, { cls: outer }) }

  // --- tworzenie obiektów ---
  *instantiate(cls, args, outer = null) {
    if (!cls.user) { const made = cls.nativeOf('make', 'new'); const target = cls.info.ctors.length ? this.choose(cls.info.ctors.map((ctor) => ({ node: ctor })), args, cls) : null; const values = target ? target.values.map((value) => value === UNSET ? undefined : value) : args.pos; if (!made) { const obj = new Obj(cls); yield* this.construct(obj, cls, args); return obj } const result = made(this, cls, values, target?.params || []); return isGenerator(result) ? yield* result : result }
    if (cls.info.isAbstract) this.throw('InstantiationException', `Nie można utworzyć obiektu klasy abstrakcyjnej ${cls.name}.`)
    const obj = new Obj(cls)
    if (outer) obj.n.outer = outer
    yield* this.construct(obj, cls, args)
    return obj
  }
  *construct(obj, cls, args) {
    if (!cls.user) {
      const init = cls.nativeOf('make', 'init')
      const list = cls.info.ctors.length ? cls.info.ctors : [{ params: [] }]
      const target = this.choose(list.map((ctor) => ({ node: ctor })), args, cls)
      const values = (target?.values || args.pos).map((value) => value === UNSET ? undefined : value)
      if (init) { const result = init(this, obj, values, cls); if (isGenerator(result)) yield* result } else if (cls.is(this.cls('Throwable'))) Object.assign(obj.n, { message: values[0] ?? null, cause: values[1] ?? null, trace: this.trace() }); else target?.params.forEach((param, index) => { if (param.name) obj.f[param.name] = values[index] ?? null })
      return
    }
    const { info } = cls
    const env = this.clsEnv(cls, obj)
    const ctors = info.ctors.length ? info.ctors : [{ params: [], primary: true }]
    const target = this.choose(ctors.map((ctor) => ({ node: ctor })), args, cls)
    if (!target) this.throw('IllegalArgumentException', `Nieprawidłowe argumenty konstruktora ${cls.name}.`)
    const ctor = target.entry.node
    const scope = new Scope(env, { token: {} })
    const frame = { name: `${this.javaName(cls)}.<init>`, file: this.fileOf(cls), line: ctor.node?.line || info.node.line, env: scope, cls }
    scope.frame = frame
    this.push(frame)
    try {
      for (let index = 0; index < ctor.params.length; index += 1) { const param = ctor.params[index]; let value = target.values[index]; if (value === UNSET) value = yield* this.ev(param.value, scope); else if (param.vararg) value = new KArray(value); value = this.coerce(value, param.type); if (value instanceof KFun && param.type.k === 'funType' && param.type.receiver) value.receiver = true; scope.set(param.name, value, param.type) }
      if (ctor.node) {
        const { delegate, body } = ctor.node
        if (delegate?.which === 'this') yield* this.construct(obj, cls, yield* this.args(delegate.args, scope))
        else { if (cls.superCls) yield* this.construct(obj, cls.superCls, delegate ? yield* this.args(delegate.args, scope) : { pos: [], named: null }); yield* this.fields(obj, cls, env) }
        if (body) yield* this.block(body, scope)
        return
      }
      // Pola z konstruktora są gotowe, zanim klasa bazowa wywoła nadpisane metody.
      for (const param of ctor.params) if (param.field) obj.f[param.name] = scope.vars.get(param.name).v
      const parent = info.supers.find((entry) => entry.args)
      if (cls.superCls) yield* this.construct(obj, cls.superCls, parent ? yield* this.args(parent.args, scope) : { pos: [], named: null })
      yield* this.fields(obj, cls, scope)
    } catch (signal) { if (!(signal instanceof Ret && signal.token === scope.token)) throw signal } finally { this.frames.pop() }
  }
  *fields(obj, cls, env) {
    const frame = this.frames.at(-1)
    for (const member of cls.info.node.members) {
      if (member.k === 'prop' && !member.receiver) {
        frame.line = member.line
        if (member.by) obj.f[member.name] = yield* this.delegate(member, env, obj)
        else if (member.value) obj.f[member.name] = this.coerce(yield* this.ev(member.value, env), member.type)
        else if (!member.get && !member.mods.includes('abstract')) obj.f[member.name] = UNSET
      } else if (member.k === 'init') yield* this.block(member.body, env)
    }
  }
  *delegate(member, env, obj) { const value = yield* this.ev(member.by, env); if (value instanceof Obj && value.cls.name === 'Lazy') { value.n.lazy = true; value.n.type = member.type; value.n.owner = obj || value.n.owner; return value } return value }
  *anonymous(node, env) {
    if (!node.info) node.info = userClass(node, env, this)
    const cls = new Cls(node.info, this)
    cls.env = env
    const obj = new Obj(cls)
    obj.n.anonymous = true
    const parent = node.supers.find((entry) => entry.args)
    const scope = this.clsEnv(cls, obj)
    scope.token = env.token
    if (cls.superCls) yield* this.construct(obj, cls.superCls, parent ? yield* this.args(parent.args, env) : { pos: [], named: null })
    this.push({ name: `${this.javaName(cls)}.<init>`, file: env.frame?.file || '', line: node.line, env: scope, cls })
    try { yield* this.fields(obj, cls, scope) } finally { this.frames.pop() }
    return obj
  }
  // Obiekt towarzyszący, object oraz wpisy enum powstają przy pierwszym użyciu.
  statics(cls) {
    if (cls.state) return cls
    cls.state = 1
    cls.entries = []
    this.sync(this.initStatics(cls))
    return cls
  }
  *initStatics(cls) {
    const { info } = cls
    const env = new Scope(info.outer ? this.outerEnv(cls, null) : null, { cls })
    for (const [ordinal, entry] of (info.node.entries || []).entries()) {
      let own = cls
      if (entry.members) { const node = { ...info.node, name: info.name, members: entry.members, entries: [], params: null, mods: ['enum'], supers: [], nameS: entry.s }; own = new Cls(Object.assign(userClass(node, env, this), { path: info.path, fq: info.fq }), this); own.superCls = cls; own.superEnum = true }
      const obj = new Obj(own)
      obj.n = { name: entry.name, ordinal }
      if (cls.user) { yield* this.construct(obj, cls, yield* this.args(entry.args, env)); if (own !== cls) yield* this.fields(obj, own, this.clsEnv(own, obj)) }
      cls.entries.push(obj)
    }
    if (info.companion) { const companion = this.wrap(info.companion); const obj = new Obj(companion); cls.companion = obj; if (companion.user) yield* this.construct(obj, companion, { pos: [], named: null }) }
  }
  singleton(cls) { if (!cls.instance) { cls.instance = new Obj(cls); this.sync(this.construct(cls.instance, cls, { pos: [], named: null })) } return cls.instance }

  // --- odczyt i zapis właściwości ---
  fieldOf(obj, name) { const value = obj.f[name]; if (value instanceof Obj && value.n.lazy) return this.sync(this.force(value)); if (value === UNSET) this.throw('UninitializedPropertyAccessException', `lateinit property ${name} has not been initialized`); return value }
  *force(lazy) { if (!lazy.n.ready) { lazy.n.value = lazy.n.create ? yield* lazy.n.create(lazy) : yield* this.call(lazy.n.initializer); lazy.n.ready = true } return lazy.n.value }
  accessor(entry, self, kind, value) {
    const { node, cls } = entry
    const accessor = node[kind]
    const token = {}
    const scope = new Scope(cls ? this.clsEnv(cls, self) : null, { token, field: { obj: self, name: node.name, entry } })
    if (!cls || node.receiver) { scope.self = self; scope.recvLabel = node.name }
    if (kind === 'set') scope.set(accessor.param, value, node.type)
    const { rt } = { rt: this }
    return (function* run() {
      rt.push({ name: `${cls ? `${rt.javaName(cls)}.` : ''}${kind}${node.name[0].toUpperCase()}${node.name.slice(1)}`, file: entry.file || rt.fileOf(cls), line: accessor.line, env: scope, cls })
      scope.frame = rt.frames.at(-1)
      try { if (accessor.expr) return rt.coerce(yield* rt.ev(accessor.expr, scope), node.type); yield* rt.block(accessor.body, scope); return UNIT } catch (signal) { if (signal instanceof Ret && signal.token === token) return rt.coerce(signal.value, node.type); throw signal } finally { rt.frames.pop() }
    })()
  }
  // Zwraca UNSET, gdy wartość nie ma takiej właściwości.
  read(value, name) {
    if (value instanceof Obj) {
      const { cls } = value
      if (cls.user) {
        const entry = cls.prop(name)
        if (entry?.cls.user) { if (entry.node.get) return this.sync(this.accessor(entry, value, 'get')); if (name in value.f) return this.unwrap(value, name) }
        for (let current = cls; current?.user; current = current.superCls) if (current.info.node.k === 'object' && name in value.f) return this.unwrap(value, name)
      } else if (name in value.f) return value.f[name]
      if (cls.superEnum && (name === 'name' || name === 'ordinal')) return value.n[name]
      if (value.n.delegate && (name === 'value')) return value.n.delegate.get()
      const native = cls.nativeOf('get', name)
      if (native) { const result = native(this, value); return isGenerator(result) ? this.sync(result) : result }
      // Akcesory Javy widoczne w Kotlinie jako właściwości.
      const getter = /^is[A-Z]/.test(name) ? name : `get${name[0]?.toUpperCase()}${name.slice(1)}`
      const own = cls.funs(getter).find((entry) => entry.cls.user && !entry.node.params.length)
      if (own && cls.base) return this.sync(this.invokeUser(own, value, { pos: [], named: null }))
      if (cls.is(this.cls('Throwable'))) { if (name === 'message' || name === 'localizedMessage') return value.n.message ?? null; if (name === 'cause') return value.n.cause ?? null }
    }
    if (value instanceof ClassRef) { const found = this.staticMember(value.cls, name); if (found !== UNSET) return found }
    const found = PROP[name]?.(this, value)
    if (found !== undefined) return found
    for (const entry of this.index.extProps.get(name) || []) if (this.isType(value, entry.node.receiver)) return this.sync(this.accessor({ node: entry.node, cls: null, file: entry.file }, value, 'get'))
    if (value instanceof Obj) { const native = PROP.$ui?.(this, value, name); if (native !== undefined) return native }
    return UNSET
  }
  unwrap(obj, name) { const value = obj.f[name]; if (value instanceof Obj && value.n.lazy && obj.cls.prop(name)?.node.by) return this.sync(this.force(value)); if (value === UNSET) { const entry = obj.cls.prop(name); if (entry?.node.mods?.includes('lateinit')) this.throw('UninitializedPropertyAccessException', `lateinit property ${name} has not been initialized`); return null } return value }
  getProp(value, name) {
    const found = this.read(value, name)
    if (found !== UNSET) return found
    if (value === null) return this.throw('NullPointerException', `Attempt to read '${name}' on a null object reference`)
    return this.throw('NoSuchFieldError', `Brak właściwości ${name} w typie ${this.typeName(value)}.`)
  }
  setProp(value, name, next) {
    if (value === null) this.throw('NullPointerException', `Attempt to write '${name}' on a null object reference`)
    if (value instanceof Obj) {
      const { cls } = value
      if (cls.user) {
        const entry = cls.prop(name)
        if (entry?.cls.user) { if (entry.node.set && !entry.node.setMods) { this.sync(this.accessor(entry, value, 'set', this.coerce(next, entry.node.type))); return } value.f[name] = this.coerce(next, entry.node.type); return }
      } else if (name in value.f && !cls.nativeOf('set', name)) { value.f[name] = this.coerce(next, cls.prop(name)?.node.type); return }
      const native = cls.nativeOf('set', name)
      if (native) { const result = native(this, value, this.coerce(next, cls.prop(name)?.node.type)); if (isGenerator(result)) this.sync(result); return }
    }
    if (value instanceof ClassRef) { const companion = this.statics(value.cls).companion; if (companion) { this.setProp(companion, name, next); return } }
    for (const entry of this.index.extProps.get(name) || []) if (entry.node.set && this.isType(value, entry.node.receiver)) { this.sync(this.accessor({ node: entry.node, cls: null, file: entry.file }, value, 'set', next)); return }
    if (PROP.$set?.(this, value, name, next)) return
    this.throw('NoSuchFieldError', `Nie można ustawić właściwości ${name} w typie ${this.typeName(value)}.`)
  }
  staticMember(cls, name) {
    this.statics(cls)
    const entry = cls.entries.find((item) => item.n.name === name)
    if (entry) return entry
    if (name === 'entries' && cls.superEnum) return new KList(cls.entries)
    if (cls.native?.statics && Object.hasOwn(cls.native.statics, name)) { const value = cls.native.statics[name]; return typeof value === 'function' && value.get ? value(this) : value }
    if (cls.companion) { const found = cls.companion.cls.user ? this.read(cls.companion, name) : UNSET; if (found !== UNSET) return found; if (name === cls.companion.cls.name || name === 'Companion') return cls.companion }
    const nested = cls.info.nested.get(name)
    if (nested) { const inner = this.wrap(nested); return inner.info.kind === 'object' ? this.singleton(inner) : new ClassRef(inner) }
    if (cls.info.kind === 'object') return this.read(this.singleton(cls), name)
    return UNSET
  }

  // --- nazwy ---
  cell(name, env) { for (let scope = env; scope; scope = scope.up) if (scope.vars) { const cell = scope.vars.get(name); if (cell) return cell } return null }
  lookup(name, env) {
    for (let scope = env; scope; scope = scope.up) {
      if (scope.vars) { const cell = scope.vars.get(name); if (cell) { if (cell.lazy) return this.sync(this.force(cell.v)); if (cell.v === UNSET) this.throw('UninitializedPropertyAccessException', `lateinit property ${name} has not been initialized`); return cell.v } }
      if (scope.field && name === 'field') { const value = scope.field.obj.f[scope.field.name]; return value === UNSET ? null : value }
      if (scope.self !== undefined) { const found = this.read(scope.self, name); if (found !== UNSET) return found }
      for (let cls = scope.cls; cls; cls = cls.superCls) { if (cls.local) break; const found = this.staticMember(cls, name); if (found !== UNSET) return found }
    }
    return this.global(name)
  }
  global(name) {
    const known = this.globals.get(name)
    if (known) return known.v
    const prop = this.index.props.get(name)?.[0]
    if (prop) {
      if (prop.node.get) return this.sync(this.accessor({ node: prop.node, cls: null, file: prop.file }, null, 'get'))
      const cell = { v: UNSET, type: prop.node.type }
      this.globals.set(name, cell)
      const env = new Scope(null, {})
      if (prop.node.by) { const lazy = this.sync(this.delegate(prop.node, env)); cell.v = this.sync(this.force(lazy)) } else if (prop.node.value) cell.v = this.coerce(this.sync(this.ev(prop.node.value, env)), prop.node.type)
      return cell.v
    }
    const cls = this.cls(name)
    if (cls) return cls.info.kind === 'object' ? this.singleton(cls) : new ClassRef(cls)
    const alias = this.index.aliases.get(name)
    if (alias) return new ClassRef(this.cls(alias.name))
    const host = this.host.global?.(name, this)
    if (host !== undefined) return host
    const constant = FUN.constants[name]
    if (constant !== undefined) return constant
    return UNSET
  }

  // --- wywołania ---
  *args(list, env, label = null) {
    const pos = []
    let named = null
    let trailing = false
    for (const arg of list) {
      let value
      if (arg.value.k === 'lambda') value = this.closure(arg.value, env, label); else value = yield* this.ev(arg.value, env)
      if (arg.spread) { pos.push(...this.listOf(value)); continue }
      if (arg.name) { (named ||= []).push([arg.name, value]); continue }
      if (arg.trailing) trailing = true
      pos.push(value)
    }
    return { pos, named, trailing }
  }
  closure(node, env, label) { return new KFun({ node, env, label, params: node.params, detached: true, file: env.frame?.file }) }
  *callMethod(obj, name, args, env = null, typeArgs = []) {
    if (obj instanceof Obj) {
      const { cls } = obj
      const all = cls.user || cls.info.user ? cls.funs(name).filter((entry) => entry.cls.user && (entry.node.body || entry.node.expr)) : []
      if (all.length) { const target = this.choose(all, args, cls); if (target && !(target.loose && (this.index.exts.get(name) || []).some((entry) => this.isType(obj, entry.node.receiver)))) return yield* this.invokeUser(target.entry, obj, { values: target.values }) }
      const native = cls.nativeOf('call', name)
      if (native) { const target = this.choose(cls.funs(name).filter((entry) => !entry.cls.user), args, cls); const result = native(this, obj, target ? target.values.map((value) => value === UNSET ? undefined : value) : args.pos, { typeArgs, params: target?.params, env }); return isGenerator(result) ? yield* result : result }
      const builtin = this.builtin(obj, name, args)
      if (builtin !== UNSET) return isGenerator(builtin) ? yield* builtin : builtin
    }
    if (obj instanceof ClassRef) {
      const { cls } = obj
      this.statics(cls)
      if (cls.superEnum && name === 'values') return new KArray([...cls.entries])
      if (cls.superEnum && name === 'valueOf') return cls.entries.find((entry) => entry.n.name === args.pos[0]) || this.throw('IllegalArgumentException', `No enum constant ${this.javaName(cls)}.${args.pos[0]}`)
      const native = cls.native?.static?.[name]
      if (native) { const target = this.choose((cls.info.companion?.funs.get(name) || []).map((node) => ({ node })), args, cls); const result = native(this, target ? target.values.map((value) => value === UNSET ? undefined : value) : args.pos, { typeArgs, params: target?.params, env }); return isGenerator(result) ? yield* result : result }
      const nested = cls.info.nested.get(name)
      if (nested) return yield* this.construction(this.wrap(nested), args, env)
      if (cls.companion && (cls.companion.cls.funs(name).length || this.index.exts.get(name)?.some((entry) => entry.node.receiver.name.endsWith('.Companion')))) return yield* this.callMethod(cls.companion, name, args, env, typeArgs)
      const held = this.staticMember(cls, name)
      if (held instanceof KFun) return yield* this.invokeArgs(held, args)
    }
    if (obj instanceof KFun && (name === 'invoke' || (obj.sam && obj.sam.info.sam?.name === name) || (!EXT.any[name] && !this.index.exts.get(name)))) return yield* this.invoke(obj, args.pos)
    if (obj !== null && obj !== undefined) {
      // Rozszerzenia napisane w projekcie mają pierwszeństwo przed bibliotecznymi.
      const own = (this.index.exts.get(name) || []).filter((entry) => this.isType(obj, entry.node.receiver) || (obj instanceof Obj && entry.node.receiver.name.endsWith('.Companion') && obj.cls.info.mods.includes('companion') && entry.node.receiver.name.startsWith(`${obj.cls.info.outer?.name}.`)))
      if (own.length) { const target = this.choose(own, args); if (target) return yield* this.invokeUser({ node: target.entry.node, file: target.entry.file }, obj, { values: target.values }, new Scope(null, {}), true) }
    } else { const own = (this.index.exts.get(name) || []).filter((entry) => entry.node.receiver.nullable); if (own.length) { const target = this.choose(own, args); if (target) return yield* this.invokeUser({ node: target.entry.node, file: target.entry.file }, obj, { values: target.values }, new Scope(null, {}), true) } }
    const library = this.libraryExt(obj, name)
    if (library && obj instanceof Obj && obj.cls.name === 'Editable' && !Object.hasOwn(EXT.any, name)) obj = this.str(obj)
    if (library) {
      const target = this.bindLibrary(obj, name, args)
      const result = library(this, obj, target ? target.values.map((value) => value === UNSET ? undefined : value) : args.pos, { typeArgs, params: target?.params, env })
      return isGenerator(result) ? yield* result : result
    }
    if (obj !== null && obj !== undefined) {
      const held = this.read(obj, name)
      if (held instanceof KFun || (held instanceof Obj && held.cls.funs('invoke').length)) return yield* this.invokeArgs(held, args)
      const property = /^(get|set|is)([A-Z].*)$/.exec(name)
      if (property && obj instanceof Obj) {
        const plain = property[2][0].toLowerCase() + property[2].slice(1)
        if (property[1] === 'get' && !args.pos.length) { for (const candidate of [plain, property[2]]) { const value = this.read(obj, candidate); if (value !== UNSET) return value } }
        if (property[1] === 'set' && args.pos.length === 1) { const candidate = [plain, `is${property[2]}`].find((entry) => obj.cls.nativeOf('set', entry) || entry in obj.f || PROP.$has?.(this, obj, entry)); if (candidate) { this.setProp(obj, candidate, args.pos[0]); return UNIT } }
        if (property[1] === 'is' && !args.pos.length) { const value = this.read(obj, name); if (value !== UNSET) return value }
      }
    }
    if (obj === null || obj === undefined) return this.throw('NullPointerException', `Attempt to invoke '${name}()' on a null object reference`)
    return this.throw('NoSuchMethodError', `Symulacja nie zna metody ${name}() w typie ${this.typeName(obj)}.`)
  }
  *invokeArgs(target, args) { return yield* this.call(target, args.named ? [...args.pos, ...args.named.map(([, value]) => value)] : args.pos) }
  libraryExt(obj, name) {
    const kinds = obj === null || obj === undefined ? ['any'] : typeof obj === 'string' || obj instanceof Builder || (obj instanceof Obj && obj.cls.name === 'Editable') ? ['text', 'any'] : obj instanceof KMap ? ['map', 'collection', 'iterable', 'any'] : obj instanceof KList || obj instanceof KSet || obj instanceof KArray ? ['collection', 'iterable', 'any'] : obj instanceof KRange ? ['range', 'iterable', 'any'] : isNumber(obj) ? ['number', 'any'] : obj instanceof Chr ? ['char', 'any'] : typeof obj === 'boolean' ? ['bool', 'any'] : obj instanceof Obj && (obj.n.list || obj.cls.funs('iterator').length) ? ['object', 'iterable', 'any'] : ['object', 'any']
    for (const kind of kinds) if (Object.hasOwn(EXT[kind], name)) return EXT[kind][name]
    return null
  }
  bindLibrary(obj, name, args) {
    const list = []
    const cls = this.clsOf(obj)
    if (cls && !cls.user) list.push(...cls.funs(name).filter((entry) => !entry.cls.user))
    const exts = this.index.parent.exts.get(name) || []
    list.push(...exts.filter((entry) => { const { receiver } = entry.node; return obj === null || this.isType(obj, receiver) || !this.index.find(receiver.name) || (obj instanceof KArray && ['Iterable', 'Collection', 'List'].includes(receiver.name)) }))
    return list.length ? this.choose(list, args) : null
  }
  builtin(obj, name, args) {
    const { cls } = obj
    if (name === 'copy' && cls.info.mods.includes('data')) { const { params } = cls.info.ctors[0]; const copy = new Obj(cls); Object.assign(copy.f, obj.f); copy.n = { ...obj.n }; args.pos.forEach((value, index) => { copy.f[params[index].name] = this.coerce(value, params[index].type) }); for (const [key, value] of args.named || []) copy.f[key] = this.coerce(value, params.find((param) => param.name === key)?.type); return copy }
    if (/^component\d$/.test(name) && cls.info.mods.includes('data')) return this.component(obj, Number(name.at(-1)))
    if (name === 'toString' && !args.pos.length) return this.str(obj)
    if (name === 'hashCode') return this.hash(obj)
    if (name === 'equals') return this.eq(obj, args.pos[0])
    if (name === 'compareTo' && cls.superEnum) return obj.n.ordinal - args.pos[0].n.ordinal
    if (cls.is(this.cls('Throwable'))) { if (name === 'printStackTrace') { this.host.trace?.(obj); return UNIT } if (name === 'stackTraceToString') return this.traceText(obj); if (name === 'getMessage') return obj.n.message }
    return UNSET
  }
  traceText(error) { return [this.str(error), ...(error.n.trace || []).map((frame) => `\tat ${frame.at}(${frame.file}:${frame.line})`), ...error.n.cause ? [`Caused by: ${this.traceText(error.n.cause)}`] : []].join('\n') }
  *construction(cls, args, env) {
    if (cls.info.isInterface && args.pos[0] instanceof KFun) { args.pos[0].sam = cls; return args.pos[0] }
    let outer = null
    if (cls.user && cls.info.mods.includes('inner')) for (let scope = env; scope && !outer; scope = scope.up) if (scope.self instanceof Obj && scope.self.cls.is(this.wrap(cls.info.outer))) outer = scope.self
    return yield* this.instantiate(cls, args, outer)
  }
  *callNamed(node, env) {
    const { fn, args: list, typeArgs } = node
    const { name } = fn
    // 1. zmienna przechowująca funkcję
    for (let scope = env; scope; scope = scope.up) {
      const cell = scope.vars?.get(name)
      if (cell) { if (cell.local) { const args = yield* this.args(list, env, name); return yield* this.invokeUser(cell.local, null, args, cell.env) } const target = cell.v; const args = yield* this.args(list, env, name); return target instanceof ClassRef ? yield* this.construction(target.cls, args, env) : yield* this.invokeArgs(target, args) }
      if (scope.self !== undefined && scope.self !== null && this.hasMethod(scope.self, name)) return yield* this.callMethod(scope.self, name, yield* this.args(list, env, name), env, typeArgs)
      for (let { cls } = scope; cls; cls = cls.superCls) {
        if (cls.info.nested.get(name)) return yield* this.construction(this.wrap(cls.info.nested.get(name)), yield* this.args(list, env, name), env)
        if (cls.user) { this.statics(cls); if (cls.companion && this.hasMethod(cls.companion, name)) return yield* this.callMethod(cls.companion, name, yield* this.args(list, env, name), env, typeArgs); if (cls.superEnum && (name === 'values' || name === 'valueOf')) return yield* this.callMethod(new ClassRef(cls), name, yield* this.args(list, env, name), env) }
      }
    }
    const args = yield* this.args(list, env, name)
    const own = this.index.funs.get(name)
    if (own) { const target = this.choose(own, args); if (target) return yield* this.invokeUser({ node: target.entry.node, file: target.entry.file }, null, { values: target.values }) }
    // 2. funkcja biblioteczna, a potem konstruktor
    const native = Object.hasOwn(FUN, name) ? FUN[name] : null
    if (native) { const target = this.choose(this.index.parent.funs.get(name) || [], args); const result = native(this, target ? target.values.map((value) => value === UNSET ? undefined : value) : args.pos, { typeArgs, params: target?.params, env }); return isGenerator(result) ? yield* result : result }
    const cls = this.cls(this.index.aliases.get(name)?.name || name)
    if (cls) return yield* this.construction(cls, args, env)
    for (let scope = env; scope; scope = scope.up) if (scope.self !== undefined && scope.self !== null && (this.libraryExt(scope.self, name) || (this.index.exts.get(name) || []).some((entry) => this.isType(scope.self, entry.node.receiver)))) return yield* this.callMethod(scope.self, name, args, env, typeArgs)
    const held = this.lookup(name, env)
    if (held !== UNSET) return yield* this.invokeArgs(held, args)
    for (let scope = env; scope; scope = scope.up) if (scope.self instanceof Obj && /^(get|set|is)[A-Z]/.test(name)) return yield* this.callMethod(scope.self, name, args, env, typeArgs)
    return this.throw('NoSuchMethodError', `Nie ma funkcji ${name}().`)
  }
  hasMethod(self, name) {
    if (self instanceof Obj) return self.cls.funs(name).some((entry) => entry.cls.user || self.cls.nativeOf('call', name)) || (this.index.exts.get(name) || []).some((entry) => this.isType(self, entry.node.receiver)) || (['copy', 'toString', 'hashCode', 'equals'].includes(name) && self.cls.user) || (PROP.$methods?.(this, self, name) ?? false)
    if (self instanceof ClassRef || self instanceof KFun) return false
    return Boolean(!Object.hasOwn(FUN, name) && this.libraryExt(self, name)) || (this.index.exts.get(name) || []).some((entry) => this.isType(self, entry.node.receiver))
  }
  *callNode(node, env) {
    const { fn } = node
    if (fn.k === 'name') return yield* this.callNamed(node, env)
    if (fn.k === 'member') {
      if (fn.obj.k === 'super') {
        const args = yield* this.args(node.args, env, fn.name)
        let scope = env
        while (scope && !(scope.cls && scope.self !== undefined)) scope = scope.up
        const self = scope.self
        const parents = scope.cls.parents
        for (const parent of parents) { const target = this.choose(parent.funs(fn.name).filter((entry) => entry.cls.user && (entry.node.body || entry.node.expr)), args, parent); if (target) return yield* this.invokeUser(target.entry, self, { values: target.values }) }
        for (const parent of parents) { const native = parent.nativeOf('call', fn.name); if (native) { const target = this.choose(parent.funs(fn.name), args, parent); const result = native(this, self, target ? target.values.map((value) => value === UNSET ? undefined : value) : args.pos, { base: true }); return isGenerator(result) ? yield* result : result } }
        if (['toString', 'hashCode', 'equals'].includes(fn.name)) return fn.name === 'toString' ? `${this.javaName(self.cls)}@${identity(self).toString(16)}` : fn.name === 'hashCode' ? identity(self) : self === args.pos[0]
        return UNIT
      }
      const obj = yield* this.evTarget(fn.obj, env)
      if (obj === null && fn.safe) return null
      if (obj === null && !node.infix && !EXT.any[fn.name] && !(this.index.exts.get(fn.name) || []).some((entry) => entry.node.receiver.nullable)) return this.throw('NullPointerException', `Attempt to invoke '${fn.name}()' on a null object reference`)
      const args = yield* this.args(node.args, env, fn.name)
      // Rozszerzenie zadeklarowane w klasie albo funkcja lokalna też może być wywołane z odbiorcą.
      for (let scope = env; scope; scope = scope.up) {
        const cell = scope.vars?.get(fn.name)
        if (cell?.v instanceof KFun && cell.v.receiver && !this.hasMethod(obj, fn.name)) return yield* this.invoke(cell.v, args.pos, obj)
        if (scope.cls?.user) { const member = scope.cls.info.node.members.find((entry) => entry.k === 'fun' && entry.receiver && entry.name === fn.name && this.isType(obj, entry.receiver)); if (member) return yield* this.invokeUser({ node: member, cls: scope.cls }, obj, args, this.clsEnv(scope.cls, scope.self), true) }
      }
      return yield* this.callMethod(obj, fn.name, args, env, node.typeArgs)
    }
    const target = yield* this.ev(fn, env)
    return yield* this.invokeArgs(target, yield* this.args(node.args, env))
  }
  // Odbiorca wywołania może być też nazwą pakietu, np. android.graphics.Color.
  *evTarget(node, env) {
    const path = dotted(node)
    if (path && path.length > 2 && this.host.path?.(path) !== undefined) return this.host.path(path)
    if (path && this.lookupSafe(path[0], env) === UNSET) { for (let size = path.length; size > 1; size -= 1) { const cls = this.cls(path.slice(0, size).join('.')); if (cls) { let value = cls.info.kind === 'object' ? this.singleton(cls) : new ClassRef(cls); for (const name of path.slice(size)) value = this.getProp(value, name); return value } } }
    return yield* this.ev(node, env)
  }
  lookupSafe(name, env) { try { return this.lookup(name, env) } catch (error) { if (error instanceof KtThrow) return null; throw error } }

  // --- instrukcje ---
  *block(node, env) { const scope = new Scope(env, null); this.carry(scope, env); return yield* this.body(node, scope) }
  carry(scope, env) { scope.lambda = env.lambda }
  *body(node, scope) {
    let last = UNIT
    const frame = this.frames.at(-1)
    for (const statement of node.body) {
      if (frame) { frame.line = statement.line; frame.env = scope }
      if ((this.ticks += 1) % 256 === 0 && performance.now() > this.deadline) yield { op: 'tick' }
      if (this.debug) { const stop = this.debug.check(statement, frame, this); if (stop) yield stop }
      last = yield* this.exec(statement, scope)
    }
    if (frame) frame.env = scope
    return last
  }
  *exec(node, env) {
    switch (node.k) {
      case 'prop': { if (node.by) { const value = yield* this.delegate(node, env, null); env.set(node.name, value, node.type, true); if (value instanceof Obj && value.n.lazy) env.vars.get(node.name).lazy = true; return UNIT } const value = node.value ? node.value.k === 'lambda' ? this.closure(node.value, env) : yield* this.ev(node.value, env) : UNSET; if (value instanceof KFun && node.type?.receiver) value.receiver = true; env.set(node.name, this.coerce(value, node.type), node.type, node.kind === 'var'); return UNIT }
      case 'destructure': { const value = yield* this.ev(node.value, env); node.names.forEach((entry, index) => { if (entry.name !== '_') env.set(entry.name, this.component(value, index + 1), entry.type, node.kind === 'var') }); return UNIT }
      case 'assign': yield* this.assign(node, env); return UNIT
      case 'for': yield* this.loopFor(node, env); return UNIT
      case 'while': case 'do': yield* this.loopWhile(node, env); return UNIT
      case 'fun': { env.set(node.name, null); const cell = env.vars.get(node.name); cell.local = { node, cls: null, file: env.frame?.file }; cell.env = env; cell.v = new KFun({ bound: (args) => this.invokeUser(cell.local, null, { pos: args, named: null }, env), params: node.params }); return UNIT }
      case 'class': { const info = userClass(node, env, this); const cls = this.wrap(info); cls.env = env; cls.local = true; env.set(node.name, new ClassRef(cls)); return UNIT }
      case 'block': return yield* this.block(node, env)
      default: return yield* this.ev(node, env)
    }
  }
  *loopBody(node, env) { if (!node.body) return true; try { if (node.body.k === 'block') yield* this.body(node.body, env); else { const frame = this.frames.at(-1); if (frame) { frame.line = node.body.line; frame.env = env } if ((this.ticks += 1) % 256 === 0 && performance.now() > this.deadline) yield { op: 'tick' }; if (this.debug) { const stop = this.debug.check(node.body, frame, this); if (stop) yield stop } yield* this.exec(node.body, env) } return true } catch (signal) { if (signal instanceof Jump && (!signal.label || signal.label === node.label)) return signal.kind === 'continue'; throw signal } }
  *loopFor(node, env) {
    const iterable = yield* this.ev(node.iterable, env)
    const { names } = node
    const list = iterable instanceof KList ? iterable.a : null
    const holder = iterable instanceof KMap || iterable instanceof KSet ? iterable.m : null
    const size = list ? list.length : holder?.size
    const values = iterable instanceof KRange ? rangeValues(iterable) : list ? live(list) : this.listOf(iterable)
    let index = 0
    for (const value of values) {
      const scope = new Scope(env, null)
      scope.lambda = env.lambda
      if (Array.isArray(names)) names.forEach((entry, position) => { if (entry.name !== '_') scope.set(entry.name, this.component(value, position + 1)) }); else scope.set(names.name, value)
      if (!(yield* this.loopBody(node, scope))) break
      index += 1
      // Zmiana listy w trakcie pętli kończy się tak jak w iteratorze Javy.
      const now = list ? list.length : holder?.size
      if (now !== size) { if (index === now) break; this.throw('ConcurrentModificationException', null) }
      if ((this.ticks += 1) % 256 === 0 && performance.now() > this.deadline) yield { op: 'tick' }
    }
    function* live(items) { for (let position = 0; position < items.length; position += 1) yield items[position] }
  }
  *loopWhile(node, env) {
    let first = node.k === 'do'
    for (;;) {
      if (!first && !(yield* this.ev(node.cond, env))) break
      first = false
      const scope = new Scope(env, null)
      scope.lambda = env.lambda
      if (!(yield* this.loopBody(node, scope))) break
      if ((this.ticks += 1) % 256 === 0 && performance.now() > this.deadline) yield { op: 'tick' }
      if (node.k === 'do') { if (!(yield* this.ev(node.cond, scope))) break; first = true }
    }
  }
  *assign(node, env) {
    const { target, op } = node
    const value = node.value.k === 'lambda' ? this.closure(node.value, env) : null
    const unwrapped = target
    if (unwrapped.k === 'name') {
      const right = value || (yield* this.ev(node.value, env))
      if (op === '=') this.assignName(unwrapped.name, right, env); else { const current = this.lookup(unwrapped.name, env); if (this.mutate(current, op, right)) return; this.assignName(unwrapped.name, this.arith(op[0], current, right), env) }
      return
    }
    if (unwrapped.k === 'member') {
      const obj = yield* this.evTarget(unwrapped.obj, env)
      if (obj === null && unwrapped.safe) return
      const right = value || (yield* this.ev(node.value, env))
      if (op === '=') { this.setProp(obj, unwrapped.name, right); return }
      const current = this.getProp(obj, unwrapped.name)
      if (!this.mutate(current, op, right)) this.setProp(obj, unwrapped.name, this.arith(op[0], current, right))
      return
    }
    const obj = yield* this.ev(unwrapped.obj, env)
    const index = []
    for (const entry of unwrapped.index) index.push(yield* this.ev(entry, env))
    const right = value || (yield* this.ev(node.value, env))
    if (op === '=') this.setIndex(obj, index, right); else { const current = this.getIndex(obj, index); if (!this.mutate(current, op, right)) this.setIndex(obj, index, this.arith(op[0], current, right)) }
  }
  // lista += element zmienia listę w miejscu, gdy jest modyfikowalna.
  mutate(current, op, right) {
    if ((op !== '+=' && op !== '-=') || !((current instanceof KList && current.mutable) || (current instanceof KSet && current.mutable) || (current instanceof KMap && current.mutable))) { if (current instanceof Obj && current.cls.user) { const name = { '+=': 'plusAssign', '-=': 'minusAssign' }[op]; if (name && current.cls.funs(name).length) { this.sync(this.callMethod(current, name, { pos: [right], named: null })); return true } } return false }
    if (current instanceof KMap) { if (op === '+=') { if (right instanceof KMap) for (const entry of right.m.values()) this.put(current, entry.key, entry.value); else this.put(current, right.f.first, right.f.second) } else current.m.delete(this.key(right)); return true }
    const many = right instanceof KList || right instanceof KSet || right instanceof KArray || right instanceof KRange ? this.listOf(right) : [right]
    for (const entry of [...many]) EXT.collection[op === '+=' ? 'add' : 'remove'](this, current, [entry])
    return true
  }
  assignName(name, value, env) {
    for (let scope = env; scope; scope = scope.up) {
      const cell = scope.vars?.get(name)
      if (cell) { cell.v = this.coerce(value, cell.type); return }
      if (scope.field && name === 'field') { scope.field.obj.f[scope.field.name] = value; return }
      if (scope.self !== undefined && scope.self !== null && this.canSet(scope.self, name)) { this.setProp(scope.self, name, value); return }
      for (let { cls } = scope; cls; cls = cls.superCls) { this.statics(cls); if (cls.companion && name in cls.companion.f) { this.setProp(cls.companion, name, value); return } }
    }
    const prop = this.index.props.get(name)?.[0]
    if (prop) { if (prop.node.set) { this.sync(this.accessor({ node: prop.node, cls: null, file: prop.file }, null, 'set', value)); return } this.global(name); this.globals.get(name).v = this.coerce(value, prop.node.type); return }
    this.throw('NoSuchFieldError', `Nie ma zmiennej ${name}.`)
  }
  canSet(self, name) { return (self instanceof Obj && (name in self.f || Boolean(self.cls.prop(name)) || Boolean(self.cls.nativeOf('set', name)))) || Boolean(PROP.$has?.(this, self, name)) }
  getIndex(obj, [index, ...rest]) {
    if (obj instanceof KList || obj instanceof KArray) { if (typeof index !== 'number') index = num(index); if (index < 0 || index >= obj.a.length) { if (obj instanceof KArray) this.throw('ArrayIndexOutOfBoundsException', `length=${obj.a.length}; index=${index}`); this.throw('IndexOutOfBoundsException', obj.a.length === 0 && !obj.mutable ? `Empty list doesn't contain element at index ${index}.` : `Index ${index} out of bounds for length ${obj.a.length}`) } return obj.a[index] }
    if (obj instanceof KMap) return obj.m.get(this.key(index))?.value ?? null
    if (typeof obj === 'string' || obj instanceof Builder) { const text = this.str(obj); if (index < 0 || index >= text.length) this.throw('StringIndexOutOfBoundsException', `length=${text.length}; index=${index}`); return chr(text[index]) }
    return this.sync(this.callMethod(obj, 'get', { pos: [index, ...rest], named: null }))
  }
  setIndex(obj, index, value) {
    if (obj instanceof KList || obj instanceof KArray) { if (obj instanceof KList && !obj.mutable) this.throw('UnsupportedOperationException', null); this.getIndex(obj, index); obj.a[num(index[0])] = { DoubleArray: () => this.coerce(value, { name: 'Double' }), LongArray: () => this.coerce(value, { name: 'Long' }) }[obj.type]?.() ?? value; return }
    if (obj instanceof KMap) { this.put(obj, index[0], value); return }
    if (obj instanceof Builder) { obj.s = obj.s.slice(0, index[0]) + this.str(value) + obj.s.slice(index[0] + 1); return }
    this.sync(this.callMethod(obj, 'set', { pos: [...index, value], named: null }))
  }

  // --- wyrażenia ---
  // Wyrażenia bez wywołań liczymy bez generatorów, co kilkakrotnie przyspiesza pętle.
  simple(node) {
    if (node.sm !== undefined) return node.sm
    let result = false
    switch (node.k) {
      case 'num': case 'char': case 'bool': case 'null': case 'name': case 'this': result = true; break
      case 'str': result = node.parts.every((part) => typeof part === 'string' || this.simple(part)); break
      case 'paren': case 'unary': case 'notNull': case 'is': case 'as': result = this.simple(node.value); break
      case 'binary': case 'elvis': result = this.simple(node.left) && this.simple(node.right); break
      case 'in': result = this.simple(node.value) && this.simple(node.range); break
      case 'member': result = this.simple(node.obj); break
      case 'index': result = this.simple(node.obj) && node.index.every((entry) => this.simple(entry)); break
      default:
    }
    node.sm = result
    return result
  }
  evS(node, env) {
    switch (node.k) {
      case 'num': return node.konst ??= node.kind === 'Double' ? dbl(node.value) : node.kind === 'Float' ? flt(node.value) : node.value
      case 'char': return node.konst ??= chr(node.value)
      case 'bool': return node.value
      case 'null': return null
      case 'name': { const value = this.lookup(node.name, env); if (value === UNSET) { const ref = this.host.name?.(node.name, this); if (ref !== undefined) return ref; this.throw('NoSuchFieldError', `Nie znaleziono nazwy ${node.name}.`) } return value }
      case 'this': return this.self(env, node.label)
      case 'str': { let text = ''; for (const part of node.parts) text += typeof part === 'string' ? part : this.str(this.evS(part, env)); return text }
      case 'paren': return this.evS(node.value, env)
      case 'unary': return this.unary(node.op, this.evS(node.value, env))
      case 'notNull': return this.notNull(this.evS(node.value, env))
      case 'is': return this.isType(this.evS(node.value, env), node.type, this.infoOf(env)) !== node.negate
      case 'as': return this.cast(this.evS(node.value, env), node, env)
      case 'binary': { if (node.op === '&&') return this.evS(node.left, env) && this.evS(node.right, env); if (node.op === '||') return this.evS(node.left, env) || this.evS(node.right, env); return this.binary(node.op, this.evS(node.left, env), this.evS(node.right, env)) }
      case 'elvis': { const left = this.evS(node.left, env); return left === null ? this.evS(node.right, env) : left }
      case 'in': return this.contains(this.evS(node.range, env), this.evS(node.value, env)) !== node.negate
      case 'member': return this.member(node, env)
      case 'index': return this.getIndex(this.evS(node.obj, env), node.index.map((entry) => this.evS(entry, env)))
      default: throw new Error(`Nieznane wyrażenie ${node.k}`)
    }
  }
  member(node, env) {
    const path = node.path === undefined ? (node.path = dotted(node)) : node.path
    if (path && path.length > 2) { const own = this.host.path?.(path); if (own !== undefined) return own }
    if (path && path.length > 2 && this.lookupSafe(path[0], env) === UNSET) { for (let size = path.length; size > 1; size -= 1) { const cls = this.cls(path.slice(0, size).join('.')); if (cls) { let value = cls.info.kind === 'object' ? this.singleton(cls) : new ClassRef(cls); for (const name of path.slice(size)) value = this.getProp(value, name); return value } } }
    if (node.obj.k === 'super') { let scope = env; while (scope && scope.self === undefined) scope = scope.up; const entry = scope.self.cls.superCls?.prop(node.name); if (entry?.cls.user) return entry.node.get ? this.sync(this.accessor(entry, scope.self, 'get')) : this.unwrap(scope.self, node.name); return this.getProp(scope.self, node.name) }
    const obj = this.evS(node.obj, env)
    if (obj === null) { if (node.safe) return null; const found = PROP[node.name]?.(this, null); if (found !== undefined) return found; const own = (this.index.extProps.get(node.name) || []).find((entry) => entry.node.receiver.nullable); if (own) return this.sync(this.accessor({ node: own.node, cls: null, file: own.file }, null, 'get')); return this.throw('NullPointerException', `Attempt to read '${node.name}' on a null object reference`) }
    if (node.name === 'isInitialized') return true
    return this.getProp(obj, node.name)
  }
  infoOf(env) { for (let scope = env; scope; scope = scope.up) if (scope.cls) return scope.cls.info; return null }
  self(env, label) {
    for (let scope = env; scope; scope = scope.up) if (scope.self !== undefined && (!label || scope.recvLabel === label || (scope.cls && scope.cls.name === label) || (scope.self instanceof Obj && !scope.recvLabel && scope.cls?.name === label))) return scope.self
    return this.throw('IllegalStateException', 'W tym miejscu nie ma „this”.')
  }
  notNull(value) { if (value === null) this.throw('NullPointerException', null); return value }
  cast(value, node, env) {
    if (this.isType(value, node.type, this.infoOf(env))) return value
    if (node.safe) return null
    if (value === null) this.throw('NullPointerException', `null cannot be cast to non-null type ${node.type.name}`)
    const target = this.cls(node.type.name, this.infoOf(env))
    return this.throw('ClassCastException', `${this.javaName(this.clsOf(value))} cannot be cast to ${target ? this.javaName(target) : node.type.name}`)
  }
  unary(op, value) {
    if (op === '!') return typeof value === 'boolean' ? !value : this.sync(this.callMethod(value, 'not', { pos: [], named: null }))
    if (op === '+') return value
    if (typeof value === 'number') return -value | 0
    if (typeof value === 'bigint') return BigInt.asIntN(64, -value)
    if (value instanceof Dbl) return new Dbl(-value.v, value.float)
    return this.sync(this.callMethod(value, 'unaryMinus', { pos: [], named: null }))
  }
  binary(op, a, b) {
    switch (op) {
      case '==': return this.eq(a, b)
      case '!=': return !this.eq(a, b)
      case '===': return a === b || (a instanceof Chr && this.eq(a, b))
      case '!==': return a !== b && !(a instanceof Chr && this.eq(a, b))
      case '<': case '>': case '<=': case '>=': { if (a instanceof Dbl && Number.isNaN(a.v)) return false; if (b instanceof Dbl && Number.isNaN(b.v)) return false; const order = this.cmp(a, b); return op === '<' ? order < 0 : op === '>' ? order > 0 : op === '<=' ? order <= 0 : order >= 0 }
      case '..': return this.range(a, b)
      case '..<': return typeof a === 'number' ? new KRange(a, b - 1) : this.range(a, chr(String.fromCharCode(num(b) - 1)))
      default: return this.arith(op, a, b)
    }
  }
  range(a, b) {
    if (a instanceof Chr) return new KRange(num(a), num(b), 1, 'Char')
    if (typeof a === 'number' && typeof b === 'number') return new KRange(a, b)
    if (typeof a === 'bigint' || typeof b === 'bigint') return new KRange(Number(a), Number(b), 1, 'Long')
    const obj = new Obj(this.cls('ClosedRange'))
    obj.f = { start: a, endInclusive: b }
    return obj
  }
  contains(range, value) {
    if (range instanceof KRange) { if (value === null) return false; const at = num(value); const { from, to, step } = range; return step > 0 ? at >= from && at <= to && (at - from) % step === 0 : at <= from && at >= to && (from - at) % -step === 0 }
    if (range instanceof Obj && range.cls.name === 'ClosedRange') return this.cmp(value, range.f.start) >= 0 && this.cmp(value, range.f.endInclusive) <= 0
    if (typeof range === 'string' || range instanceof Builder) return this.str(range).includes(this.str(value))
    if (range instanceof KMap || range instanceof KSet) return range.m.has(this.key(value))
    if (range instanceof KList || range instanceof KArray) return range.a.some((entry) => this.eq(entry, value))
    return this.sync(this.callMethod(range, 'contains', { pos: [value], named: null }))
  }
  *ev(node, env) {
    if (this.simple(node)) return this.evS(node, env)
    switch (node.k) {
      case 'call': return yield* this.callNode(node, env)
      case 'str': { let text = ''; for (const part of node.parts) text += typeof part === 'string' ? part : this.str(yield* this.ev(part, env)); return text }
      case 'paren': return yield* this.ev(node.value, env)
      case 'unary': return this.unary(node.op, yield* this.ev(node.value, env))
      case 'notNull': return this.notNull(yield* this.ev(node.value, env))
      case 'is': return this.isType(yield* this.ev(node.value, env), node.type, this.infoOf(env)) !== node.negate
      case 'as': return this.cast(yield* this.ev(node.value, env), node, env)
      case 'binary': { const left = yield* this.ev(node.left, env); if (node.op === '&&') return left && (yield* this.ev(node.right, env)); if (node.op === '||') return left || (yield* this.ev(node.right, env)); return this.binary(node.op, left, yield* this.ev(node.right, env)) }
      case 'elvis': { const left = yield* this.ev(node.left, env); return left === null ? yield* this.ev(node.right, env) : left }
      case 'in': { const value = yield* this.ev(node.value, env); return this.contains(yield* this.ev(node.range, env), value) !== node.negate }
      case 'member': { if (node.obj.k === 'super') return this.member(node, env); const obj = yield* this.evTarget(node.obj, env); if (obj === null) { if (node.safe) return null; const found = PROP[node.name]?.(this, null); if (found !== undefined) return found; return this.throw('NullPointerException', `Attempt to read '${node.name}' on a null object reference`) } if (node.obj.k === 'ref' && node.name === 'isInitialized') return obj.initialized(); return this.getProp(obj, node.name) }
      case 'index': { const obj = yield* this.ev(node.obj, env); const index = []; for (const entry of node.index) index.push(yield* this.ev(entry, env)); return this.getIndex(obj, index) }
      case 'step': {
        const current = yield* this.ev(node.target, env)
        const next = current instanceof Dbl || typeof current !== 'object' ? this.arith(node.op[0], current, 1) : current instanceof Chr ? this.arith(node.op[0], current, 1) : this.sync(this.callMethod(current, node.op === '++' ? 'inc' : 'dec', { pos: [], named: null }))
        if (node.target.k === 'name') this.assignName(node.target.name, next, env); else if (node.target.k === 'member') this.setProp(yield* this.ev(node.target.obj, env), node.target.name, next); else { const index = []; for (const entry of node.target.index) index.push(yield* this.ev(entry, env)); this.setIndex(yield* this.ev(node.target.obj, env), index, next) }
        return node.prefix ? next : current
      }
      case 'lambda': { const fn = this.closure(node, env); return fn }
      case 'anonFun': return new KFun({ node, env, params: node.params, detached: true, file: env.frame?.file })
      case 'if': { if (yield* this.ev(node.cond, env)) return node.then ? yield* this.branch(node.then, env) : UNIT; return node.other ? yield* this.branch(node.other, env) : UNIT }
      case 'when': return yield* this.when(node, env)
      case 'try': return yield* this.try(node, env)
      case 'throw': { const value = yield* this.ev(node.value, env); if (value === null) this.throw('NullPointerException', null); throw new KtThrow(value) }
      case 'return': { const value = node.value ? yield* this.ev(node.value, env) : UNIT; if (node.label) { for (let { lambda } = env; lambda; lambda = lambda.up) if (lambda.labels.includes(node.label)) throw new Ret(lambda.token, value) } throw new Ret(env.token, value) }
      case 'break': case 'continue': throw new Jump(node.k, node.label)
      case 'object': return yield* this.anonymous(node, env)
      case 'classRef': { const path = dotted(node.obj); const cls = path && this.cls(path.join('.'), this.infoOf(env)); return new ClassRef(cls || this.clsOf(yield* this.ev(node.obj, env))) }
      case 'ref': return yield* this.reference(node, env)
      case 'block': return yield* this.block(node, env)
      case 'assign': case 'for': case 'while': case 'do': case 'prop': case 'destructure': case 'fun': case 'class': return yield* this.exec(node, env)
      default: throw new Error(`Symulacja nie obsługuje konstrukcji ${node.k}.`)
    }
  }
  *branch(node, env) {
    if (node.k === 'block') return yield* this.block(node, env)
    const frame = this.frames.at(-1)
    if (frame && frame.line !== node.line) { frame.line = node.line; if (this.debug) { const stop = this.debug.check(node, frame, this); if (stop) yield stop } }
    return yield* this.exec(node, env)
  }
  *when(node, env) {
    let scope = env
    const has = Boolean(node.subject)
    const subject = has ? yield* this.ev(node.subject, env) : null
    if (node.binding) { scope = new Scope(env, null); this.carry(scope, env); scope.set(node.binding.name, subject) }
    for (const branch of node.branches) {
      if (!branch.conds) return yield* this.branch(branch.body, scope)
      for (const cond of branch.conds) {
        let ok
        if (cond.k === 'whenIn') ok = this.contains(yield* this.ev(cond.range, scope), subject) !== cond.negate
        else if (cond.k === 'whenIs') ok = this.isType(subject, cond.type, this.infoOf(env)) !== cond.negate
        else { const value = yield* this.ev(cond, scope); ok = has ? this.eq(subject, value) : value === true }
        if (ok) return yield* this.branch(branch.body, scope)
      }
    }
    return UNIT
  }
  *try(node, env) {
    const depth = this.frames.length
    try { return yield* this.block(node.body, env) } catch (signal) {
      const error = this.wrapError(signal)
      if (!(error instanceof KtThrow)) throw signal
      this.frames.length = depth
      for (const entry of node.catches) if (this.isType(error.value, entry.type, this.infoOf(env))) { const scope = new Scope(env, null); this.carry(scope, env); scope.set(entry.name, error.value, entry.type); return yield* this.block(entry.body, scope) }
      throw error
    } finally { if (node.final) yield* this.block(node.final, env) }
  }
  // Przepełnienie stosu JS widać w programie jako StackOverflowError.
  wrapError(error) { if (error instanceof RangeError && /call stack/i.test(error.message)) { this.frames.length = Math.min(this.frames.length, 50); return new KtThrow(this.make('StackOverflowError', 'stack size 8192KB')) } return error }
  *reference(node, env) {
    const { name } = node
    if (node.obj) {
      const path = dotted(node.obj)
      const cls = path && this.lookupSafe(path[0], env) instanceof ClassRef ? this.cls(path.join('.'), this.infoOf(env)) : null
      if (cls) { if (cls.prop(name) || !cls.funs(name).length) { const isExt = this.libraryExt(sample(cls.name), name); if (!cls.prop(name) && isExt) return new KFun({ bound: ([self, ...args]) => this.callMethod(self, name, { pos: args, named: null }, env), params: [] }); return new KFun({ native: ([self]) => this.getProp(self, name), params: [] }) } return new KFun({ bound: ([self, ...args]) => this.callMethod(self, name, { pos: args, named: null }, env), params: [] }) }
      const obj = yield* this.ev(node.obj, env)
      const ref = new KFun({ bound: (args) => this.callMethod(obj, name, { pos: args, named: null }, env), params: [] })
      ref.initialized = () => obj.f[name] !== UNSET
      return ref
    }
    const self = (() => { for (let scope = env; scope; scope = scope.up) if (scope.self instanceof Obj && name in scope.self.f) return scope.self; return null })()
    const ref = new KFun({ bound: (args) => this.callRef(name, args, env), params: [] })
    ref.initialized = () => self?.f[name] !== UNSET
    return ref
  }
  *callRef(name, pos, env) {
    const args = { pos, named: null, trailing: false }
    for (let scope = env; scope; scope = scope.up) { const cell = scope.vars?.get(name); if (cell) return yield* this.call(cell.v, pos); if (scope.self instanceof Obj && this.hasMethod(scope.self, name)) return yield* this.callMethod(scope.self, name, args, env) }
    const own = this.index.funs.get(name)
    if (own) { const target = this.choose(own, args); if (target) return yield* this.invokeUser({ node: target.entry.node, file: target.entry.file }, null, { values: target.values }) }
    if (Object.hasOwn(FUN, name)) { const result = FUN[name](this, pos, { typeArgs: [] }); return isGenerator(result) ? yield* result : result }
    const cls = this.cls(name)
    if (cls) return yield* this.construction(cls, args, env)
    return this.throw('NoSuchMethodError', `Nie ma funkcji ${name}().`)
  }

  // Wyrażenie z okna debuggera, liczone w zakresie wybranej ramki.
  evaluate(text, frame) {
    const { node, errors } = parseExpression(text)
    if (errors.length) throw new Error(errors[0].message)
    const depth = this.frames.length
    try { return this.sync(this.exec(node, frame?.env || new Scope(null, null))) } catch (error) { throw error instanceof KtThrow ? new Error(this.str(error.value)) : error } finally { this.frames.length = depth }
  }
}
export { Scope, Ret }
const dotted = (node) => { const parts = []; for (let current = node; ; current = current.obj) { if (current.k === 'name') { parts.unshift(current.name); return parts } if (current.k !== 'member' || current.safe) return null; parts.unshift(current.name) } }
const sample = (name) => ({ String: '', Int: 0, Double: dbl(0), Char: chr(' '), Boolean: false, Long: 0n })[name] ?? (/List|Set|Collection|Iterable/.test(name) ? new KList([]) : new Obj({ name, funs: () => [], user: false }))

import { ClassInfo } from './apiIndex.js'
function userClass(node, env, rt) {
  const outer = rt.infoOf(env)
  const info = new ClassInfo({ ...node, name: node.name || `${outer?.name || 'Main'}$1`, members: node.members, entries: node.entries || [] }, outer?.pkg || rt.files[0]?.pkg || '', null, true)
  info.file = env.frame?.file || ''
  info.node.k = node.k
  return info
}
