// Interpreter C# dla WPF Studio. Wykonanie to generatory, dzięki czemu debugger może zatrzymać program na dowolnej instrukcji.
import { parseCSharp, PREDEFINED } from './csharpParser.js'
import { Num, Char, EnumValue, TypeRef, NamespaceRef, CsObject, Native, Delegate, Multicast, CsTuple, CsList, CsGrid, CsDict, CsTask, NUMERIC, isNumber, isNumeric, raw, numberType, num, dbl, arithmetic, keyOf, identity, dateOf, spanOf } from './csharpValues.js'
import { builtinMember, builtinCall, staticMember, staticCall, createBuiltin, STATIC_TYPES, stringify } from './csharpLibrary.js'

const BREAK = { signal: 'break' }
const CONTINUE = { signal: 'continue' }
const MISS = Symbol('brak')
const MAX_DEPTH = 220

export class CsThrow extends Error {
  constructor(value, trace) { super('Wyjątek C#'); this.value = value; this.trace = trace }
}

const EXCEPTIONS = 'SystemException:Exception ArgumentException:SystemException ArgumentNullException:ArgumentException ArgumentOutOfRangeException:ArgumentException InvalidOperationException:SystemException FormatException:SystemException ArithmeticException:SystemException OverflowException:ArithmeticException DivideByZeroException:ArithmeticException NullReferenceException:SystemException IndexOutOfRangeException:SystemException InvalidCastException:SystemException NotImplementedException:SystemException NotSupportedException:SystemException KeyNotFoundException:SystemException InsufficientExecutionStackException:SystemException ApplicationException:Exception IOException:SystemException FileNotFoundException:IOException TimeoutException:SystemException UnauthorizedAccessException:SystemException OperationCanceledException:SystemException'
const PRELUDE = `namespace System;
public class Exception { public string Message { get; set; } = "Exception of type was thrown."; public Exception InnerException { get; set; } public string StackTrace => ""; public string Source { get; set; }
  public Exception() { } public Exception(string message) { Message = message; } public Exception(string message, Exception inner) { Message = message; InnerException = inner; }
  public override string ToString() => GetType().FullName + ": " + Message; }
public class EventArgs { public static readonly EventArgs Empty = new EventArgs(); }
public class RoutedEventArgs : EventArgs { public bool Handled { get; set; } public object Source { get; set; } public object OriginalSource { get; set; } }
public class CancelEventArgs : EventArgs { public bool Cancel { get; set; } }
public class PropertyChangedEventArgs : EventArgs { public string PropertyName { get; set; } public PropertyChangedEventArgs(string name) { PropertyName = name; } }
public interface INotifyPropertyChanged { } public interface ICommand { } public interface IValueConverter { } public interface IDisposable { } public interface IComparable { } public interface IEquatable { }
${EXCEPTIONS.split(' ').map((entry) => { const [name, base] = entry.split(':'); return `public class ${name} : ${base} { public ${name}() { } public ${name}(string message) : base(message) { } public ${name}(string message, Exception inner) : base(message, inner) { } }` }).join('\n')}`
let preludeUnit = null

export class ClassInfo {
  constructor(decl, file) {
    this.name = decl.name
    this.decl = decl
    this.base = null
    this.nativeBase = null
    this.interfaces = []
    this.fields = []
    this.props = new Map()
    this.methods = new Map()
    this.ctors = []
    this.statics = new Map()
    this.staticFields = []
    this.staticCtors = []
    this.ready = false
    this.file = file
    this.parts = []
  }

  addPart(decl, file) {
    this.parts.push({ decl, file })
    for (const member of decl.members) {
      const isStatic = member.modifiers?.includes('static') || member.modifiers?.includes('const')
      member.file = file
      if (member.k === 'field') for (const item of member.items) (isStatic ? this.staticFields : this.fields).push({ name: item.name, type: member.type, init: item.init, file })
      else if (member.k === 'prop') {
        this.props.set(member.name, { ...member, isStatic })
        if (member.auto) (isStatic ? this.staticFields : this.fields).push({ name: member.name, type: member.type, init: member.init, file })
      } else if (member.k === 'method') {
        if (!this.methods.has(member.name)) this.methods.set(member.name, [])
        this.methods.get(member.name).push({ ...member, isStatic, owner: this })
      } else if (member.k === 'ctor') (isStatic ? this.staticCtors : this.ctors).push({ ...member, owner: this })
    }
    if (decl.primary) for (const param of decl.primary) this.fields.push({ name: param.name, type: param.type, init: null, file })
  }

  findMethod(name) { for (let cls = this; cls; cls = cls.base) if (cls.methods.has(name)) return cls.methods.get(name); return null }
  findProp(name) { for (let cls = this; cls; cls = cls.base) if (cls.props.has(name)) return cls.props.get(name); return null }
  isA(name) { for (let cls = this; cls; cls = cls.base) if (cls.name === name || cls.nativeBase === name || cls.interfaces.includes(name)) return true; return name === 'Object' || name === 'object' }
}

class Scope {
  constructor(parent) { this.parent = parent; this.vars = new Map() }
  find(name) { for (let scope = this; scope; scope = scope.parent) { const cell = scope.vars.get(name); if (cell) return cell } return null }
}

const typeName = (type) => type ? type.name : 'object'

export class Interpreter {
  // host: { typeRef(name), create(name, args, interp), isA(value, name), staticMember(type, name), staticCall(type, name, args) }
  constructor(files, host = {}) {
    this.host = host
    this.classes = new Map()
    this.enums = new Map()
    this.errors = []
    this.frames = []
    this.pending = []
    this.lastNode = null
    this.culture = 'pl'
    preludeUnit ||= parseCSharp(PRELUDE)
    this.load(preludeUnit, '[System]')
    this.userNames = new Set()
    for (const file of files) {
      const unit = file.unit || parseCSharp(file.content)
      this.errors.push(...unit.errors.map((error) => ({ ...error, file: file.name })))
      this.load(unit, file.name)
      const visit = (types) => { for (const type of types) { this.userNames.add(type.name); if (type.members) visit(type.members.filter((member) => member.k === 'class' || member.k === 'enum')) } }
      visit(unit.types)
    }
    for (const cls of this.classes.values()) this.link(cls)
  }

  load(unit, file) {
    const visit = (types) => {
      for (const type of types) {
        if (type.k === 'enum') { this.enums.set(type.name, { decl: type, values: null }); continue }
        let cls = this.classes.get(type.name)
        if (!cls || (cls.file === '[System]' && file !== '[System]')) { cls = new ClassInfo(type, file); this.classes.set(type.name, cls) }
        cls.addPart(type, file)
        visit(type.members.filter((member) => member.k === 'class' || member.k === 'enum'))
      }
    }
    visit(unit.types)
  }

  link(cls) {
    for (const { decl } of cls.parts) decl.bases.forEach((base) => {
      const target = this.classes.get(base.name)
      if (target && target !== cls) { if (target.decl.kind === 'interface') cls.interfaces.push(base.name, ...target.decl.bases.map((entry) => entry.name)); else cls.base = target }
      else if (/^I[A-Z]/.test(base.name)) cls.interfaces.push(base.name)
      else { cls.nativeBase = base.name; cls.nativeArgs = base.args }
    })
  }

  // --- wyjątki ---
  exception(name, message) {
    const value = new CsObject(this.classes.get(name) || this.classes.get('Exception'))
    for (let cls = value.cls; cls; cls = cls.base) for (const field of cls.fields) value.f[field.name] = { v: null }
    value.f.Message.v = message
    return value
  }

  trace() { return this.frames.map((frame) => ({ ...frame, scope: frame.scope })) }
  fail = (name, message) => { throw new CsThrow(this.exception(name, message), this.trace()) }
  nullRef() { this.fail('NullReferenceException', 'Object reference not set to an instance of an object.') }

  // --- typy ---
  enumInfo(name) {
    const info = this.enums.get(name)
    if (!info) return null
    if (!info.values) {
      info.values = new Map()
      let next = 0
      for (const entry of info.decl.values) {
        if (entry.value) next = raw(this.runSync(this.ev(entry.value, this.frame(null, null, name))))
        info.values.set(entry.name, new EnumValue(name, entry.name, next))
        next += 1
      }
    }
    return info
  }

  resolveType(name, args = []) {
    if (this.classes.has(name)) return new TypeRef(name, this.classes.get(name), args)
    if (this.enums.has(name)) return new TypeRef(name, this.enumInfo(name), args)
    if (PREDEFINED.has(name) || STATIC_TYPES.has(name)) return new TypeRef(name, null, args)
    return this.host.typeRef?.(name) ? new TypeRef(name, null, args) : null
  }

  isType(value, type) {
    if (value === null || value === undefined) return false
    const name = typeName(type)
    if (value instanceof CsObject) return value.cls.isA(name) || (value.native !== null && this.isType(value.native, type))
    switch (name) {
      case 'object': case 'Object': return true
      case 'string': case 'String': return typeof value === 'string'
      case 'bool': case 'Boolean': return typeof value === 'boolean'
      case 'char': return value instanceof Char
      case 'Array': return (value instanceof CsList && value.kind === 'Array') || value instanceof CsGrid
      case 'Dictionary': return value instanceof CsDict
      case 'IEnumerable': case 'IList': case 'ICollection': return value instanceof CsList || value instanceof CsDict || typeof value === 'string'
    }
    if (NUMERIC[name]) return isNumber(value) && numberType(value) === name
    if (value instanceof CsList) return value.kind === name
    if (value instanceof EnumValue || value instanceof Native) return value.type === name
    return Boolean(this.host.isA?.(value, name))
  }

  defaultOf(type) {
    if (!type || type.nullable) return null
    if (type.name === 'int') return 0
    if (NUMERIC[type.name]) return num(0, type.name)
    if (type.name === 'bool') return false
    if (type.name === 'char') return new Char(0)
    if (type.name === 'DateTime') return dateOf(-62135596800000)
    if (type.name === 'TimeSpan') return spanOf(0)
    if (type.name === 'ValueTuple') return new CsTuple(type.args.map((entry) => this.defaultOf(entry)), type.args.names)
    const info = this.enumInfo(type.name)
    if (info) return [...info.values.values()].find((entry) => entry.value === 0) || new EnumValue(type.name, '0', 0)
    const cls = this.classes.get(type.name)
    if (cls?.decl.kind === 'struct') return this.allocate(cls)
    return this.host.defaultOf?.(type.name) ?? null
  }

  coerce(value, type) {
    if (value === null || value === undefined) return null
    if (value instanceof CsObject && value.cls.decl.kind === 'struct') return this.copy(value)
    if (!type) return value
    const name = type.name
    if (NUMERIC[name] && isNumeric(value)) return numberType(value) === name && !(value instanceof Char) ? value : num(raw(value), name, name === 'decimal' ? value.scale ?? 0 : undefined)
    if (value instanceof CsList && value.kind === 'Literal') {
      const element = type.args[0]
      const kind = name === 'Array' ? 'Array' : /^(I?List|IEnumerable|ICollection|IReadOnlyList)$/.test(name) ? 'List' : name
      return new CsList(kind, value.a.map((entry) => this.coerce(entry, element)), element)
    }
    if (value instanceof CsTuple && name === 'ValueTuple') return new CsTuple(value.items.map((entry, index) => this.coerce(entry, type.args[index])), type.args.names?.some(Boolean) ? type.args.names : value.names)
    return value
  }

  copy(value) {
    const result = new CsObject(value.cls)
    for (const [name, cell] of Object.entries(value.f)) result.f[name] = { v: cell.v, t: cell.t }
    result.native = value.native
    return result
  }

  cast(value, type) {
    const name = type.name
    if (value === null) { if ((NUMERIC[name] || name === 'bool') && !type.nullable) this.nullRef(); return null }
    if (NUMERIC[name] && (isNumeric(value) || value instanceof EnumValue)) {
      const source = raw(value)
      if (['double', 'float', 'decimal'].includes(name)) return num(source, name)
      if (name === 'int' && !Number.isFinite(source)) return -2147483648
      return num(Math.trunc(source), name)
    }
    if (name === 'char' && isNumeric(value)) return new Char(raw(value) & 65535)
    if (this.enums.has(name) && isNumeric(value)) return [...this.enumInfo(name).values.values()].find((entry) => entry.value === raw(value)) || new EnumValue(name, String(raw(value)), raw(value))
    if (['var', 'object', 'dynamic', 'T'].includes(name) || this.isType(value, type) || (type.nullable && this.isType(value, { ...type, nullable: false }))) return value
    if (/^(IEnumerable|IList|List|Array|ICollection|ObservableCollection)$/.test(name) && value instanceof CsList) return value
    if (!this.resolveType(name) ) return value
    return this.fail('InvalidCastException', `Unable to cast object of type '${this.typeNameOf(value)}' to type '${name}'.`)
  }

  typeNameOf(value) {
    if (value === null || value === undefined) return 'null'
    if (typeof value === 'string') return 'String'
    if (typeof value === 'boolean') return 'Boolean'
    if (isNumber(value)) return { int: 'Int32', double: 'Double', decimal: 'Decimal', long: 'Int64', float: 'Single', byte: 'Byte', short: 'Int16' }[numberType(value)] || numberType(value)
    if (value instanceof Char) return 'Char'
    if (value instanceof CsObject) return value.cls.name
    if (value instanceof CsList) return value.kind === 'Array' ? `${value.element?.name || 'Object'}[]` : `${value.kind}\`1`
    if (value instanceof CsDict) return 'Dictionary`2'
    if (value instanceof EnumValue || value instanceof Native) return value.type
    if (value instanceof CsTuple) return 'ValueTuple'
    if (value instanceof CsTask) return 'Task'
    if (value instanceof Delegate || value instanceof Multicast) return 'Action'
    return value.csType || value.type || 'Object'
  }

  equals(a, b) {
    if (a === b) return true
    if (a === null || b === null || a === undefined || b === undefined) return (a ?? null) === (b ?? null)
    if (isNumeric(a) && isNumeric(b)) return raw(a) === raw(b)
    if (a instanceof EnumValue && b instanceof EnumValue) return a.type === b.type && a.value === b.value
    if (a instanceof CsObject && b instanceof CsObject) return a.cls === b.cls && a.cls.decl.kind === 'record' && keyOf(a) === keyOf(b)
    if (a instanceof CsObject) return a.native !== null && a.native === b
    if (b instanceof CsObject) return b.native !== null && b.native === a
    if (a instanceof Delegate && b instanceof Delegate) return Boolean(a.key) && a.key === b.key && a.target === b.target
    if ((a instanceof Native && b instanceof Native) || (a instanceof CsTuple && b instanceof CsTuple)) return keyOf(a) === keyOf(b)
    if (a instanceof TypeRef && b instanceof TypeRef) return a.name === b.name
    return false
  }

  // --- ramki ---
  frame(cls, self, method, file = cls?.file) { return { cls, self, method, file, scope: new Scope(null), line: 0 } }

  // Uruchamia generator do końca bez debuggera (gettery w bindingach, ToString itp.).
  runSync(generator) {
    let steps = 0
    let result = generator.next()
    while (!result.done) {
      if (result.value.y === 'wait') throw new Error('Operacji oczekującej nie można wykonać w tym miejscu.')
      if ((steps += 1) > 200000) throw new Error('Zbyt długie wykonanie właściwości lub konwertera.')
      result = generator.next()
    }
    return result.value
  }

  *prepare(cls) {
    if (cls.ready) return
    cls.ready = true
    if (cls.base) yield* this.prepare(cls.base)
    for (const field of cls.staticFields) cls.statics.set(field.name, { v: this.defaultOf(field.type), t: field.type })
    for (const field of cls.staticFields) if (field.init) cls.statics.get(field.name).v = yield* this.typed(field.init, this.frame(cls, null, '.cctor', field.file), field.type)
    for (const ctor of cls.staticCtors) yield* this.invoke(ctor, null, [], cls)
  }

  allocate(cls) {
    const self = new CsObject(cls)
    for (let current = cls; current; current = current.base) {
      if (current.nativeBase) self.native = this.host.create?.(current.nativeBase, [], this, self, current.nativeArgs) ?? createBuiltin(current.nativeBase, [], current.nativeArgs, this) ?? null
      for (const field of current.fields) self.f[field.name] ||= { v: this.defaultOf(field.type), t: field.type }
    }
    return self
  }

  *construct(cls, args) {
    yield* this.prepare(cls)
    if (cls.decl.modifiers.includes('abstract') || cls.decl.kind === 'interface') this.fail('InvalidOperationException', `Nie można utworzyć instancji typu abstrakcyjnego ${cls.name}.`)
    const self = this.allocate(cls)
    yield* this.initialize(cls, self, args)
    return self
  }

  *initialize(cls, self, args) {
    for (const field of cls.fields) if (field.init) self.f[field.name].v = yield* this.typed(field.init, this.frame(cls, self, '.ctor', field.file), field.type)
    if (cls.decl.primary) {
      if (args.length !== cls.decl.primary.length && cls.ctors.length) { yield* this.runConstructor(cls, self, args); return }
      cls.decl.primary.forEach((param, index) => { self.f[param.name].v = this.coerce(args[index]?.value ?? null, param.type) })
      if (cls.base) {
        const frame = this.frame(cls, self, '.ctor')
        cls.decl.primary.forEach((param) => frame.scope.vars.set(param.name, self.f[param.name]))
        yield* this.initialize(cls.base, self, yield* this.args(cls.decl.baseArgs || [], frame))
      }
      return
    }
    yield* this.runConstructor(cls, self, args)
  }

  *runConstructor(cls, self, args) {
    if (!cls.ctors.length) {
      if (args.length) this.fail('InvalidOperationException', `Klasa ${cls.name} nie ma konstruktora z ${args.length} argumentami.`)
      if (cls.base) yield* this.initialize(cls.base, self, [])
      return
    }
    const ctor = this.overload(cls.ctors, args, `${cls.name}.${cls.name}`)
    yield* this.invoke(ctor, self, args, cls)
  }

  overload(candidates, args, label) {
    const fits = (method) => {
      const params = method.params
      const variadic = params.at(-1)?.mode === 'params'
      if (args.length > params.length && !variadic) return -1
      let score = 0
      for (let index = 0; index < params.length; index += 1) {
        const param = params[index]
        const arg = args.find((entry) => entry.name === param.name) || (args[index]?.name ? undefined : args[index])
        if (!arg) { if (!param.init && param.mode !== 'params') return -1; continue }
        if (param.mode === 'params') continue
        const value = arg.value
        if (arg.ref) { score += param.mode ? 3 : 0; continue }
        if (value === null) { if (NUMERIC[param.type.name] && !param.type.nullable) return -1; score += 1; continue }
        if (this.isType(value, param.type)) score += param.type.name === 'object' ? 1 : 3
        else if (isNumeric(value) && NUMERIC[param.type.name]) { if (NUMERIC[numberType(value)] > NUMERIC[param.type.name]) return -1; score += 2 }
        else if (this.resolveType(param.type.name) && !/^(Func|Action|Predicate|EventHandler|IEnumerable|IList|ICollection)/.test(param.type.name) && (typeof value === 'string' || isNumber(value) || typeof value === 'boolean')) return -1
      }
      return score + (args.length === params.length ? 0.5 : 0)
    }
    if (candidates.length === 1 && fits(candidates[0]) >= 0) return candidates[0]
    let best = null
    let bestScore = -1
    for (const candidate of candidates) { const score = fits(candidate); if (score > bestScore) { best = candidate; bestScore = score } }
    if (!best) this.fail('InvalidOperationException', `Żadna wersja metody ${label} nie pasuje do podanych argumentów (${args.length}).`)
    return best
  }

  *invoke(method, self, args, cls = method.owner, parentScope = null) {
    if (this.frames.length > MAX_DEPTH) this.fail('InsufficientExecutionStackException', `Zbyt głęboka rekurencja w metodzie ${method.name} (w .NET: StackOverflowException).`)
    const frame = { cls, self, method: method.name === cls?.name ? '.ctor' : method.name, file: method.file ?? cls?.file, scope: new Scope(parentScope), line: method.line }
    const vars = frame.scope.vars
    for (let index = 0; index < method.params.length; index += 1) {
      const param = method.params[index]
      const arg = args.find((entry) => entry.name === param.name) || (args[index]?.name ? undefined : args[index])
      if (param.mode === 'params') {
        const rest = args.slice(index)
        const direct = rest.length === 1 && (rest[0].value instanceof CsList || rest[0].value === null)
        vars.set(param.name, { v: direct ? rest[0].value : new CsList('Array', rest.map((entry) => this.coerce(entry.value, param.type.args[0])), param.type.args[0]), t: param.type })
      } else if (arg?.ref) vars.set(param.name, arg.ref)
      else vars.set(param.name, { v: arg ? this.coerce(arg.value, param.type) : param.caller ? (this.frames.at(-1)?.method || '').replace(/\.[gs]et$/, '') : param.init ? yield* this.typed(param.init, frame, param.type) : null, t: param.type })
    }
    if (method.modifiers?.includes('async')) return yield* this.startAsync(this.body(method, frame), method)
    return yield* this.body(method, frame)
  }

  *body(method, frame) {
    this.frames.push(frame)
    try {
      if (method.k === 'ctor' && !method.modifiers.includes('static')) {
        const chain = method.chain
        const args = chain ? yield* this.args(chain.args, frame) : []
        if (chain?.kind === 'this') yield* this.runConstructor(frame.cls, frame.self, args)
        else if (frame.cls.base) yield* this.initialize(frame.cls.base, frame.self, args)
        else if (args.length && frame.cls.nativeBase === 'ObservableCollection') frame.self.native.a.push(...this.iterate(args[0].value))
      }
      if (!method.body) return null
      if (method.arrow) {
        this.lastNode = method.body
        frame.line = method.body.line
        yield { y: 'stmt', node: method.body, frame }
        const value = yield* this.typed(method.body, frame, method.type)
        return method.k === 'ctor' || method.type?.name === 'void' ? null : this.coerce(value, this.resultType(method))
      }
      const signal = yield* this.exec(method.body, frame)
      return signal?.signal === 'return' ? this.coerce(signal.value, this.resultType(method)) : null
    } finally { this.frames.pop() }
  }

  resultType(method) { const type = method.type || method.returnType; return method.modifiers?.includes('async') && type?.name === 'Task' ? type.args[0] : type }

  // async: ciało biegnie synchronicznie do pierwszego await na nieukończonym zadaniu, potem przejmuje je planista.
  *startAsync(generator, method) {
    const task = new CsTask()
    task.isVoid = method.type?.name === 'void'
    const base = this.frames.length
    let sent
    try {
      while (true) {
        const step = generator.next(sent)
        if (step.done) { task.finish(step.value); return task }
        if (step.value.y === 'wait' && !step.value.modal) {
          this.host.spawn?.(this.resume(generator, step.value, task), this.frames.slice(base))
          this.frames.length = base
          return task
        }
        sent = yield step.value
      }
    } catch (error) {
      if (!(error instanceof CsThrow) || task.isVoid) throw error
      task.finish(null, error)
      return task
    }
  }

  *resume(generator, wait, task) {
    try {
      let value = yield wait
      while (true) {
        const step = generator.next(value)
        if (step.done) { task.finish(step.value); return step.value }
        value = yield step.value
      }
    } catch (error) {
      if (!(error instanceof CsThrow)) throw error
      if (task.isVoid) throw error
      task.finish(null, error)
      return null
    }
  }

  *callDelegate(delegate, values) {
    if (delegate === null || delegate === undefined) this.nullRef()
    if (delegate instanceof Multicast) { let result = null; for (const entry of [...delegate.list]) result = yield* this.callDelegate(entry, values); return result }
    if (delegate instanceof CsObject && delegate.native) return yield* this.callDelegate(delegate.native, values)
    if (!(delegate instanceof Delegate)) this.fail('InvalidOperationException', 'Wartość nie jest metodą ani delegatem.')
    const result = delegate.run(values)
    return result && typeof result.next === 'function' ? yield* result : result ?? null
  }

  methodGroup(self, methods, name) {
    const run = (values) => { const args = values.map((value) => ({ value })); const method = this.virtual(self, methods, name); return this.invoke(this.overload(method, args.length > method[0].params.length ? args.slice(0, method[0].params.length) : args, name), self, args.slice(0, Math.max(...method.map((entry) => entry.params.length)))) }
    const delegate = new Delegate(run, name, self, methods[0])
    delegate.arity = methods[0].params.length
    return delegate
  }

  virtual(self, methods, name) { return self instanceof CsObject ? self.cls.findMethod(name) || methods : methods }

  // --- instrukcje ---
  *exec(node, f) {
    if (node.k === 'block') {
      const outer = f.scope
      f.scope = new Scope(outer)
      try {
        for (const entry of node.body) if (entry.k === 'function') this.declareFunction(entry, f)
        for (const entry of node.body) { const signal = yield* this.exec(entry, f); if (signal) return signal }
      } finally { f.scope = outer }
      return undefined
    }
    if (node.k === 'function' || node.k === 'empty') return undefined
    f.line = node.line
    this.lastNode = node
    yield { y: 'stmt', node, frame: f }
    switch (node.k) {
      case 'expr': yield* this.ev(node.value, f); return undefined
      case 'local': {
        for (const item of node.items) {
          const type = node.type.name === 'var' ? null : node.type
          const value = item.init ? this.coerce(yield* this.typed(item.init, f, type), type) : this.defaultOf(node.type)
          f.scope.vars.set(item.name, { v: value instanceof CsList && value.kind === 'Literal' ? new CsList('List', value.a) : value, t: type })
        }
        return undefined
      }
      case 'deconstruct': {
        const value = yield* this.ev(node.value, f)
        const items = this.deconstruct(value)
        node.names.forEach((name, index) => f.scope.vars.set(name, { v: items[index] ?? null, t: null }))
        return undefined
      }
      case 'if': return (yield* this.truth(node.test, f)) ? yield* this.exec(node.yes, f) : node.no ? yield* this.exec(node.no, f) : undefined
      case 'while':
        while (yield* this.truth(node.test, f)) {
          const signal = yield* this.exec(node.body, f)
          if (signal === BREAK) break
          if (signal && signal !== CONTINUE) return signal
          this.lastNode = node; f.line = node.line
          yield { y: 'stmt', node, frame: f }
        }
        return undefined
      case 'do':
        do {
          const signal = yield* this.exec(node.body, f)
          if (signal === BREAK) break
          if (signal && signal !== CONTINUE) return signal
          yield { y: 'tick' }
        } while (yield* this.truth(node.test, f))
        return undefined
      case 'for': {
        const outer = f.scope
        f.scope = new Scope(outer)
        try {
          for (const entry of node.init) if (entry.k === 'local') for (const item of entry.items) f.scope.vars.set(item.name, { v: this.coerce(item.init ? yield* this.ev(item.init, f) : null, entry.type.name === 'var' ? null : entry.type), t: entry.type.name === 'var' ? null : entry.type }); else yield* this.ev(entry, f)
          while (!node.test || (yield* this.truth(node.test, f))) {
            const signal = yield* this.exec(node.body, f)
            if (signal === BREAK) break
            if (signal && signal !== CONTINUE) return signal
            f.line = node.line
            this.lastNode = node
            yield { y: 'stmt', node, frame: f }
            for (const entry of node.step) yield* this.ev(entry, f)
          }
        } finally { f.scope = outer }
        return undefined
      }
      case 'foreach': {
        const source = yield* this.ev(node.source, f)
        if (source === null) this.nullRef()
        const items = this.iterate(source)
        const size = source instanceof CsList && source.kind !== 'Array' ? source.a.length : null
        const outer = f.scope
        try {
          for (const item of items) {
            f.scope = new Scope(outer)
            if (node.names) this.deconstruct(item).forEach((value, index) => { if (node.names[index]) f.scope.vars.set(node.names[index], { v: value, t: null }) })
            else f.scope.vars.set(node.name, { v: node.type.name === 'var' ? item : this.cast(item, node.type), t: null })
            const signal = yield* this.exec(node.body, f)
            if (signal === BREAK) break
            if (signal && signal !== CONTINUE) return signal
            if (size !== null && source.a.length !== size) this.fail('InvalidOperationException', 'Collection was modified; enumeration operation may not execute.')
            f.line = node.line
            yield { y: 'stmt', node, frame: f }
          }
        } finally { f.scope = outer }
        return undefined
      }
      case 'return': return { signal: 'return', value: node.value ? yield* this.ev(node.value, f) : null }
      case 'break': return BREAK
      case 'continue': return CONTINUE
      case 'throw': {
        if (!node.value) throw f.caught
        const value = yield* this.ev(node.value, f)
        throw new CsThrow(value, this.trace())
      }
      case 'switch': {
        const value = yield* this.ev(node.value, f)
        const outer = f.scope
        f.scope = new Scope(outer)
        try {
          let chosen = null
          for (const section of node.sections) {
            for (const label of section.labels) if (!label.any && (yield* this.match(value, label.pattern, f)) && (!label.guard || (yield* this.truth(label.guard, f)))) { chosen = section; break }
            if (chosen) break
          }
          chosen ||= node.sections.find((section) => section.labels.some((label) => label.any))
          if (chosen) for (const entry of chosen.body) { const signal = yield* this.exec(entry, f); if (signal === BREAK) break; if (signal) return signal }
        } finally { f.scope = outer }
        return undefined
      }
      case 'try': {
        let signal
        const depth = this.frames.length
        const outer = f.scope
        try { signal = yield* this.exec(node.body, f) } catch (thrown) {
          const error = thrown instanceof RangeError ? new CsThrow(this.exception('InsufficientExecutionStackException', 'Przepełnienie stosu.'), this.trace()) : thrown
          if (!(error instanceof CsThrow)) throw error
          this.frames.length = depth
          f.scope = outer
          let handled = false
          for (const entry of node.catches) {
            if (entry.type && !this.isType(error.value, entry.type)) continue
            f.scope = new Scope(outer)
            if (entry.name) f.scope.vars.set(entry.name, { v: error.value, t: null })
            if (entry.guard && !(yield* this.truth(entry.guard, f))) { f.scope = outer; continue }
            const previous = f.caught
            f.caught = error
            handled = true
            try { signal = yield* this.exec(entry.body, f) } finally { f.caught = previous; f.scope = outer }
            break
          }
          if (!handled) throw error
        } finally {
          if (node.final) { const last = yield* this.exec(node.final, f); if (last) signal = last }
        }
        return signal
      }
      case 'using': {
        const outer = f.scope
        f.scope = new Scope(outer)
        try {
          let resource
          if (node.resource.k === 'local') { const item = node.resource.items[0]; resource = yield* this.ev(item.init, f); f.scope.vars.set(item.name, { v: resource, t: null }) } else resource = yield* this.ev(node.resource, f)
          const signal = yield* this.exec(node.body, f)
          if (resource instanceof CsObject && resource.cls.findMethod('Dispose')) yield* this.callMember(resource, 'Dispose', [], f)
          return signal
        } finally { f.scope = outer }
      }
      default: throw new Error(`Nieobsługiwana instrukcja ${node.k}`)
    }
  }

  declareFunction(node, f) {
    const scope = f.scope
    const method = { ...node, type: node.returnType, owner: f.cls, file: f.file }
    const delegate = new Delegate((values) => this.invoke(method, f.self, values.map((value) => value && value.isArg ? value : { value }), f.cls, scope), node.name)
    delegate.method = method
    scope.vars.set(node.name, { v: delegate, t: null })
  }

  deconstruct(value) {
    if (value instanceof CsTuple) return value.items
    if (value instanceof Native && value.type === 'KeyValuePair') return [value.f.Key, value.f.Value]
    if (value instanceof CsObject && value.cls.decl.primary) return value.cls.decl.primary.map((param) => value.f[param.name].v)
    return this.fail('InvalidOperationException', 'Tej wartości nie można rozłożyć na części.')
  }

  iterate(value) {
    if (value instanceof CsList) return value.kind === 'Stack' ? [...value.a].reverse() : [...value.a]
    if (typeof value === 'string') return Array.from({ length: value.length }, (_, index) => new Char(value.charCodeAt(index)))
    if (value instanceof CsDict) return [...value.m.values()].map(([key, entry]) => new Native('KeyValuePair', { Key: key, Value: entry }))
    if (value instanceof CsGrid) return [...value.a]
    if (value instanceof CsObject && value.native) return this.iterate(value.native)
    if (value === null) this.nullRef()
    const items = this.host.iterate?.(value)
    if (items) return items
    return this.fail('InvalidOperationException', `Po wartości typu ${this.typeNameOf(value)} nie można iterować.`)
  }

  *truth(node, f) {
    const value = yield* this.ev(node, f)
    if (typeof value !== 'boolean') { if (value === null) this.fail('InvalidOperationException', 'Nullable object must have a value.'); this.fail('InvalidCastException', 'Warunek musi mieć typ bool.') }
    return value
  }

  *match(value, pattern, f) {
    switch (pattern.kind) {
      case 'any': return true
      case 'not': return !(yield* this.match(value, pattern.inner, f))
      case 'or': return (yield* this.match(value, pattern.left, f)) || (yield* this.match(value, pattern.right, f))
      case 'and': return (yield* this.match(value, pattern.left, f)) && (yield* this.match(value, pattern.right, f))
      case 'const': return this.equals(value, yield* this.ev(pattern.value, f))
      case 'relation': return value !== null && this.compare(pattern.op, value, yield* this.ev(pattern.value, f))
      case 'type': {
        if (pattern.type && !pattern.name) {
          const constant = pattern.dotted ? yield* this.ev(pattern.dotted, f) : this.resolveType(pattern.type.name) ? null : yield* this.name({ name: pattern.type.name, s: pattern.s, e: pattern.e, line: pattern.line }, f)
          if (constant !== null && !(constant instanceof TypeRef)) return this.equals(value, constant)
        }
        if (pattern.type && !this.isType(value, pattern.type)) return false
        if (pattern.name && pattern.name !== '_') f.scope.vars.set(pattern.name, { v: value, t: null })
        return true
      }
      case 'props': {
        if (value === null || (pattern.type && !this.isType(value, pattern.type))) return false
        for (const field of pattern.fields) if (!(yield* this.match(yield* this.getMember(value, field.name, f), field.pattern, f))) return false
        if (pattern.name) f.scope.vars.set(pattern.name, { v: value, t: null })
        return true
      }
      default: return false
    }
  }

  compare(op, a, b) {
    if (a === null || b === null) return false
    let left
    let right
    if (isNumeric(a) && isNumeric(b)) { left = raw(a); right = raw(b) }
    else if (a instanceof Native && b instanceof Native && a.f.ms !== undefined) { left = a.f.ms; right = b.f.ms }
    else if (a instanceof EnumValue && b instanceof EnumValue) { left = a.value; right = b.value }
    else return this.fail('InvalidOperationException', `Operatora „${op}” nie można użyć z typami ${this.typeNameOf(a)} i ${this.typeNameOf(b)}.`)
    return op === '<' ? left < right : op === '>' ? left > right : op === '<=' ? left <= right : left >= right
  }

  // --- wyrażenia ---
  *typed(node, f, type) {
    if (node.k === 'new' && !node.type) return yield* this.create(type, node, f)
    if (node.k === 'initializer') return yield* this.array(type?.args?.[0], null, node, f)
    if (node.k === 'default' && !node.type) return this.defaultOf(type)
    if (node.k === 'cond') return (yield* this.truth(node.test, f)) ? yield* this.typed(node.yes, f, type) : yield* this.typed(node.no, f, type)
    return yield* this.ev(node, f)
  }

  *ev(node, f) {
    switch (node.k) {
      case 'num': return node.type === 'int' ? node.value : (node.cached ||= num(node.value, node.type, node.scale))
      case 'str': return node.value
      case 'bool': return node.value
      case 'null': return null
      case 'char': return new Char(node.value)
      case 'name': { const cell = f.scope.find(node.name); return cell ? cell.v : yield* this.name(node, f) }
      case 'interp': {
        let text = ''
        for (const part of node.parts) {
          if (typeof part === 'string') { text += part; continue }
          const value = yield* this.text(yield* this.ev(part.value, f), part.format)
          text += part.align > 0 ? value.padStart(part.align) : part.align < 0 ? value.padEnd(-part.align) : value
        }
        return text
      }
      case 'this': return f.self
      case 'bin': return yield* this.binary(node, f)
      case 'unary': {
        const value = yield* this.ev(node.value, f)
        if (node.op === '!') return !value
        if (value === null) return null
        if (node.op === '-') return value instanceof CsObject ? yield* this.operator('-', [value], f) : typeof value === 'number' ? -value | 0 : value instanceof Native ? spanOf(-value.f.ms) : new Num(-raw(value), numberType(value), value.scale)
        if (node.op === '~') return num(~raw(value), numberType(value))
        return value
      }
      case 'update': {
        const place = yield* this.place(node.value, f)
        const before = yield* place.get()
        const after = before instanceof Char ? new Char(before.c + (node.op === '++' ? 1 : -1)) : arithmetic(node.op[0], before, before instanceof Num ? num(1, before.t, 0) : 1, this.fail)
        yield* place.set(after)
        return node.prefix ? after : before
      }
      case 'assign': return yield* this.assign(node, f)
      case 'cond': return (yield* this.truth(node.test, f)) ? yield* this.ev(node.yes, f) : yield* this.ev(node.no, f)
      case 'member': {
        const left = yield* this.target(node, f)
        if (left === MISS) return null
        return yield* this.getMember(left, node.name, f, node)
      }
      case 'call': return yield* this.call(node, f)
      case 'index': {
        const left = yield* this.ev(node.left, f)
        if (left === null && node.optional) return null
        if (left === null) this.nullRef()
        const args = yield* this.args(node.args, f)
        return yield* this.getIndex(left, args.map((arg) => arg.value), f)
      }
      case 'fromEnd': return new Native('Index', { fromEnd: raw(yield* this.ev(node.value, f)) })
      case 'lambda': {
        const scope = f.scope
        const method = { k: 'lambda', name: 'lambda', params: node.params.map((param) => ({ mode: '', type: null, ...param })), body: node.body, arrow: node.body.k !== 'block', modifiers: node.isAsync ? ['async'] : [], line: node.line, owner: f.cls, file: f.file }
        const delegate = new Delegate((values) => this.invoke(method, f.self, values.slice(0, method.params.length).map((value) => ({ value })), f.cls, scope))
        delegate.arity = method.params.length
        return delegate
      }
      case 'cast': return this.cast(yield* this.typed(node.value, f, node.type), node.type)
      case 'is': return yield* this.match(yield* this.ev(node.left, f), node.pattern, f)
      case 'as': { const value = yield* this.ev(node.left, f); return this.isType(value, node.type) ? value : null }
      case 'new': return yield* this.create(node.type, node, f)
      case 'newArray': return yield* this.array(node.type, node, node.init, f)
      case 'collection': {
        const items = []
        for (const item of node.items) if (item.k === 'spread') items.push(...this.iterate(yield* this.ev(item.value, f))); else items.push(yield* this.ev(item, f))
        return new CsList('Literal', items)
      }
      case 'initializer': return yield* this.array(null, null, node, f)
      case 'with': {
        const source = yield* this.ev(node.value, f)
        if (source === null) this.nullRef()
        const copy = this.copy(source)
        yield* this.fill(copy, node.init, f)
        return copy
      }
      case 'anonymous': {
        const value = new CsObject({ name: 'AnonymousType', decl: { kind: 'record', modifiers: [] }, isA: (name) => name === 'object', findMethod: () => null, findProp: () => null, fields: node.init.map((item) => ({ name: item.name })), props: new Map(node.init.map((item) => [item.name, { name: item.name, modifiers: ['public'] }])), statics: new Map(), base: null })
        for (const item of node.init) value.f[item.name] = { v: yield* this.ev(item.value, f) }
        return value
      }
      case 'tuple': { const items = []; for (const item of node.items) items.push(yield* this.ev(item, f)); return new CsTuple(items, node.items.map((item) => item.name || '')) }
      case 'switchExpr': {
        const value = yield* this.ev(node.value, f)
        for (const arm of node.arms) if ((yield* this.match(value, arm.pattern, f)) && (!arm.guard || (yield* this.truth(arm.guard, f)))) return yield* this.ev(arm.value, f)
        return this.fail('InvalidOperationException', 'Non-exhaustive switch expression failed to match its input.')
      }
      case 'await': {
        const task = yield* this.ev(node.value, f)
        if (!(task instanceof CsTask)) return task
        if (!task.done) yield { y: 'wait', task }
        if (task.error) throw task.error
        return task.value
      }
      case 'throwExpr': throw new CsThrow(yield* this.ev(node.value, f), this.trace())
      case 'typeof': return new TypeRef(node.type.name, this.classes.get(node.type.name) || null, node.type.args)
      case 'default': return this.defaultOf(node.type)
      case 'base': return f.self
      case 'declaration': { const cell = { v: this.defaultOf(node.type), t: node.type.name === 'var' ? null : node.type }; f.scope.vars.set(node.name, cell); return cell.v }
      default: throw new Error(`Nieobsługiwane wyrażenie ${node.k}`)
    }
  }

  *name(node, f) {
    const name = node.name
    const self = f.self
    if (self instanceof CsObject) {
      const own = yield* this.ownMember(self, name, f)
      if (own !== MISS) return own
    }
    for (let cls = f.cls; cls; cls = cls.base) {
      yield* this.prepare(cls)
      if (cls.statics.has(name)) return cls.statics.get(name).v
      const prop = cls.props.get(name)
      if (prop?.isStatic) return yield* this.getter(prop, null, cls)
      const methods = cls.methods.get(name)
      if (methods) return this.methodGroup(self, methods, name)
    }
    if (self instanceof CsObject && self.native) {
      const value = this.nativeGet(self.native, name)
      if (value !== undefined) return value
    }
    const type = this.resolveType(name, node.typeArgs || [])
    if (type) return type
    if (/^(System|Microsoft)$/.test(name) || name === this.namespace) return new NamespaceRef(name)
    for (const cls of this.classes.values()) if (cls.decl.members?.length && cls.parts.some((part) => part.decl.members.some((member) => member === f.cls?.decl)) && cls.statics.has(name)) return cls.statics.get(name).v
    return this.fail('InvalidOperationException', `CS0103: Nazwa „${name}” nie istnieje w tym kontekście.`)
  }

  *ownMember(self, name) {
    const prop = self.cls.findProp(name)
    if (prop && !prop.isStatic && !prop.auto) return yield* this.getter(prop, self, self.cls)
    if (name in self.f) return self.f[name].v
    return MISS
  }

  *getter(prop, self, cls) {
    if (prop.auto) return cls.statics.get(prop.name).v
    if (!prop.get) this.fail('InvalidOperationException', `Właściwość ${prop.name} nie ma akcesora get.`)
    const owner = this.ownerOf(prop, cls)
    return yield* this.invoke({ k: 'method', name: `${prop.name}.get`, params: [], modifiers: [], type: prop.type, body: prop.get.body, arrow: prop.get.arrow, line: prop.line, file: prop.file }, self, [], owner)
  }

  ownerOf(member, cls) { for (let current = cls; current; current = current.base) if (current.props?.get(member.name)?.s === member.s && current.props.get(member.name).file === member.file) return current; return cls }

  *setter(prop, self, cls, value) {
    if (!prop.set) this.fail('InvalidOperationException', `Właściwość ${prop.name} jest tylko do odczytu.`)
    const param = { name: 'value', mode: '', type: prop.type }
    yield* this.invoke({ k: 'method', name: `${prop.name}.set`, params: [param], modifiers: [], body: prop.set.body, arrow: prop.set.arrow, type: { name: 'void' }, line: prop.line, file: prop.file }, self, [{ value }], this.ownerOf(prop, cls))
  }

  nativeGet(native, name) {
    if (native.csGet) return native.csGet(name, this)
    return builtinMember(native, name, this)
  }

  // Obiekt po lewej stronie kropki, z regułą „Color Color” (Visibility.Visible wewnątrz okna).
  *target(node, f) {
    const left = node.left
    if (left.k === 'name' && !f.scope.find(left.name) && !(f.self instanceof CsObject && left.name in f.self.f)) {
      const type = this.resolveType(left.name, left.typeArgs || [])
      if (type && (type.info?.values?.has(node.name) || this.host.staticMember?.(left.name, node.name, this) !== undefined || (STATIC_TYPES.has(left.name) && !f.cls?.findProp(left.name)))) return type
    }
    const value = yield* this.ev(left, f)
    if (value === null && node.optional) return MISS
    if (value === null && left.optional) return MISS
    return value
  }

  *getMember(target, name, f, node = null) {
    if (target === null || target === undefined) {
      if (name === 'HasValue') return false
      if (name === 'Value' && node) this.fail('InvalidOperationException', 'Nullable object must have a value.')
      this.nullRef()
    }
    if (target instanceof CsObject) {
      const own = yield* this.ownMember(target, name, f)
      if (own !== MISS) return own
      const methods = target.cls.findMethod(name)
      if (methods) return this.methodGroup(target, methods, name)
      if (target.native) { const value = this.nativeGet(target.native, name); if (value !== undefined) return value }
    } else if (target instanceof TypeRef) {
      if (target.info?.values) { const value = target.info.values.get(name); if (value) return value }
      else if (target.info) for (let cls = target.info; cls; cls = cls.base) {
        yield* this.prepare(cls)
        if (cls.statics.has(name)) return cls.statics.get(name).v
        const prop = cls.props.get(name)
        if (prop?.isStatic) return yield* this.getter(prop, null, cls)
        if (cls.methods.has(name)) return this.methodGroup(null, cls.methods.get(name), name)
      }
      const value = this.host.staticMember?.(target.name, name, this) ?? staticMember(target.name, name, this)
      if (value !== undefined) return value
      if (['Name', 'FullName'].includes(name)) return name === 'FullName' && target.info && !this.userNames.has(target.name) ? `System.${target.name}` : target.name
      if (this.classes.has(name) || this.enums.has(name)) return this.resolveType(name)
      if (STATIC_CALLABLE(target.name, name)) return new Delegate((values) => staticCall(target.name, name, values, [], this), name)
    } else if (target instanceof NamespaceRef) return this.resolveType(name, node?.typeArgs || []) || new NamespaceRef(`${target.path}.${name}`)
    else {
      const value = this.nativeGet(target, name)
      if (value !== undefined) return value
    }
    return this.fail('InvalidOperationException', `CS1061: Typ „${target instanceof TypeRef ? target.name : this.typeNameOf(target)}” nie ma składowej „${name}”.`)
  }

  *setMember(target, name, value, f) {
    if (target === null || target === undefined) this.nullRef()
    if (target instanceof CsObject) {
      const prop = target.cls.findProp(name)
      if (prop && !prop.auto) { yield* this.setter(prop, target, target.cls, value); return }
      if (name in target.f) { const cell = target.f[name]; cell.v = this.coerce(value, cell.t); return }
      if (target.native) { yield* this.setNative(target.native, name, value); return }
    } else if (target instanceof TypeRef && target.info?.statics) {
      for (let cls = target.info; cls; cls = cls.base) {
        yield* this.prepare(cls)
        if (cls.statics.has(name)) { const cell = cls.statics.get(name); cell.v = this.coerce(value, cell.t); return }
        const prop = cls.props.get(name)
        if (prop?.isStatic) { yield* this.setter(prop, null, cls, value); return }
      }
    } else { yield* this.setNative(target, name, value, f); return }
    this.fail('InvalidOperationException', `CS1061: Typ „${this.typeNameOf(target)}” nie ma składowej „${name}”.`)
  }

  *setNative(native, name, value) {
    if (native.csSet) { if (native.csSet(name, value, this) === false) this.fail('InvalidOperationException', `CS1061: Typ „${this.typeNameOf(native)}” nie ma właściwości „${name}” do zapisu.`); yield* this.drain(); return }
    if (native instanceof Native) {
      if (name in native.f) { native.f[name] = value; return }
    }
    this.fail('InvalidOperationException', `Właściwość ${name} typu ${this.typeNameOf(native)} jest tylko do odczytu.`)
  }

  // Zdarzenia zgłoszone przez kontrolki w trakcie działania kodu (np. TextChanged po zmianie Text).
  *drain() {
    while (this.pending.length) { const [delegate, values] = this.pending.shift(); yield* this.callDelegate(delegate, values) }
  }

  *getIndex(target, keys, f) {
    if (target instanceof CsObject) {
      const prop = target.cls.findProp('this[]')
      if (prop) return yield* this.invoke({ k: 'method', name: 'this[].get', params: prop.params, modifiers: [], type: prop.type, body: prop.get.body, arrow: prop.get.arrow, file: prop.file, line: prop.line }, target, keys.map((value) => ({ value })), target.cls)
      if (target.native) return yield* this.getIndex(target.native, keys, f)
    }
    if (target instanceof CsDict) {
      if (!target.has(keys[0])) this.fail('KeyNotFoundException', `The given key '${stringify(keys[0], this)}' was not present in the dictionary.`)
      return target.get(keys[0])
    }
    if (target instanceof CsGrid) return target.a[this.gridIndex(target, keys)]
    if (target.csIndex) return target.csIndex(keys, this)
    const length = typeof target === 'string' ? target.length : target instanceof CsList ? target.a.length : null
    if (length === null) this.fail('InvalidOperationException', `Nie można użyć indeksu [] na typie ${this.typeNameOf(target)}.`)
    const index = keys[0] instanceof Native && keys[0].type === 'Index' ? length - keys[0].f.fromEnd : raw(keys[0])
    this.checkIndex(index, length, target)
    return typeof target === 'string' ? new Char(target.charCodeAt(index)) : target.a[index]
  }

  checkIndex(index, length, target) {
    if (index >= 0 && index < length) return
    if (typeof target === 'string' || (target instanceof CsList && target.kind === 'Array')) this.fail('IndexOutOfRangeException', 'Index was outside the bounds of the array.')
    this.fail('ArgumentOutOfRangeException', "Index was out of range. Must be non-negative and less than the size of the collection. (Parameter 'index')")
  }

  gridIndex(grid, keys) {
    let index = 0
    grid.dims.forEach((size, dimension) => { const key = raw(keys[dimension]); if (key < 0 || key >= size) this.fail('IndexOutOfRangeException', 'Index was outside the bounds of the array.'); index = index * size + key })
    return index
  }

  *setIndex(target, keys, value, f) {
    if (target === null) this.nullRef()
    if (target instanceof CsObject) {
      const prop = target.cls.findProp('this[]')
      if (prop?.set) { yield* this.invoke({ k: 'method', name: 'this[].set', params: [...prop.params, { name: 'value', mode: '', type: prop.type }], modifiers: [], type: { name: 'void' }, body: prop.set.body, arrow: prop.set.arrow, file: prop.file, line: prop.line }, target, [...keys, value].map((entry) => ({ value: entry })), target.cls); return }
      if (target.native) { yield* this.setIndex(target.native, keys, value, f); return }
    }
    if (target instanceof CsDict) { target.set(keys[0], this.coerce(value, target.valueType)); return }
    if (target instanceof CsGrid) { target.a[this.gridIndex(target, keys)] = this.coerce(value, target.element); return }
    if (target.csSetIndex) { target.csSetIndex(keys, value, this); yield* this.drain(); return }
    if (!(target instanceof CsList)) this.fail('InvalidOperationException', `Nie można przypisać elementu typu ${this.typeNameOf(target)}.`)
    const index = keys[0] instanceof Native ? target.a.length - keys[0].f.fromEnd : raw(keys[0])
    this.checkIndex(index, target.a.length, target)
    target.a[index] = this.coerce(value, target.element)
    target.changed()
  }

  *place(node, f) {
    const interp = this
    if (node.k === 'name') {
      const cell = f.scope.find(node.name) || (f.self instanceof CsObject && !f.self.cls.findProp(node.name)?.set?.body && node.name in f.self.f ? f.self.f[node.name] : null)
      if (cell) return { *get() { return cell.v }, *set(value) { cell.v = interp.coerce(value, cell.t) } }
      const self = f.self
      if (self instanceof CsObject && (self.cls.findProp(node.name) && !self.cls.findProp(node.name).isStatic)) return this.memberPlace(self, node.name, f)
      for (let cls = f.cls; cls; cls = cls.base) if (cls.staticFields.some((field) => field.name === node.name) || cls.props.get(node.name)?.isStatic) return this.memberPlace(new TypeRef(cls.name, cls), node.name, f)
      if (self instanceof CsObject && self.native) return this.memberPlace(self, node.name, f)
      this.fail('InvalidOperationException', `CS0103: Nazwa „${node.name}” nie istnieje w tym kontekście.`)
    }
    if (node.k === 'member') {
      const target = yield* this.target(node, f)
      if (target === null || target === MISS) this.nullRef()
      return this.memberPlace(target, node.name, f)
    }
    if (node.k === 'index') {
      const target = yield* this.ev(node.left, f)
      const keys = (yield* this.args(node.args, f)).map((arg) => arg.value)
      return { *get() { if (target === null) interp.nullRef(); return yield* interp.getIndex(target, keys, f) }, *set(value) { yield* interp.setIndex(target, keys, value, f) } }
    }
    if (node.k === 'declaration') { yield* this.ev(node, f); const cell = f.scope.find(node.name); return { *get() { return cell.v }, *set(value) { cell.v = value } } }
    return this.fail('InvalidOperationException', 'Nie można przypisać wartości do tego wyrażenia.')
  }

  memberPlace(target, name, f) {
    const interp = this
    return { *get() { return yield* interp.getMember(target, name, f) }, *set(value) { yield* interp.setMember(target, name, value, f) }, target, name }
  }

  *assign(node, f) {
    if (node.left.k === 'tuple') {
      const value = yield* this.ev(node.right, f)
      const items = this.deconstruct(value)
      for (let index = 0; index < node.left.items.length; index += 1) { const item = node.left.items[index]; if (item.name !== '_') yield* (yield* this.place(item, f)).set(items[index]) }
      return value
    }
    if (node.left.k === 'name' && node.left.name === '_' && !f.scope.find('_')) return yield* this.ev(node.right, f)
    const place = yield* this.place(node.left, f)
    if (node.op === '=') {
      const type = node.left.k === 'name' ? (f.scope.find(node.left.name) || f.self?.f?.[node.left.name])?.t : place.target instanceof CsObject ? place.target.f[place.name]?.t || place.target.cls.findProp(place.name)?.type : null
      const value = yield* this.typed(node.right, f, type)
      yield* place.set(value)
      return value
    }
    const right = yield* this.ev(node.right, f)
    if (node.op === '+=' || node.op === '-=') {
      const native = place.target instanceof CsObject ? (place.name in place.target.f ? null : place.target.native) : place.target
      if (native && (right instanceof Delegate || right instanceof Multicast) && native.csEvent) {
        if (!native.csEvent(place.name, right, node.op === '+=', this)) this.fail('InvalidOperationException', `CS1061: Typ „${this.typeNameOf(native)}” nie ma zdarzenia „${place.name}”.`)
        return null
      }
    }
    const left = yield* place.get()
    if (node.op === '??=') { if (left !== null) return left; yield* place.set(right); return right }
    let value
    if (right instanceof Delegate || right instanceof Multicast || left instanceof Delegate || left instanceof Multicast) value = this.combine(left, right, node.op === '+=')
    else value = yield* this.operate(node.op.slice(0, -1), left, right, f)
    if (left instanceof Char && isNumeric(value)) value = new Char(raw(value))
    else if (isNumber(left) && isNumber(value)) value = num(raw(value), numberType(left), value.scale)
    yield* place.set(value)
    return value
  }

  combine(left, right, add) {
    const list = left instanceof Multicast ? [...left.list] : left ? [left] : []
    const items = right instanceof Multicast ? right.list : right ? [right] : []
    for (const item of items) {
      if (add) { list.push(item); continue }
      const index = list.findLastIndex((entry) => entry === item || this.equals(entry, item))
      if (index !== -1) list.splice(index, 1)
    }
    return list.length === 0 ? null : list.length === 1 ? list[0] : new Multicast(list)
  }

  *binary(node, f) {
    const op = node.op
    const left = yield* this.ev(node.left, f)
    if (op === '&&') return left === false ? false : yield* this.truth(node.right, f)
    if (op === '||') return left === true ? true : yield* this.truth(node.right, f)
    if (op === '??') return left !== null ? left : yield* this.ev(node.right, f)
    const right = yield* this.ev(node.right, f)
    return yield* this.operate(op, left, right, f)
  }

  *operator(op, values, f) {
    for (const value of values) if (value instanceof CsObject) {
      const methods = value.cls.findMethod(`op_${op}`)?.filter((method) => method.params.length === values.length)
      if (methods?.length) { const args = values.map((entry) => ({ value: entry })); return yield* this.invoke(this.overload(methods, args, op), null, args) }
    }
    void f
    return MISS
  }

  *operate(op, a, b, f) {
    if (a instanceof CsObject || b instanceof CsObject) {
      const custom = yield* this.operator(op, [a, b], f)
      if (custom !== MISS) return custom
    }
    if (op === '==') return this.equals(a, b)
    if (op === '!=') return !this.equals(a, b)
    if (op === '+' && (typeof a === 'string' || typeof b === 'string')) return (yield* this.text(a)) + (yield* this.text(b))
    if (typeof a === 'boolean' && typeof b === 'boolean') return op === '&' ? a && b : op === '|' ? a || b : op === '^' ? a !== b : this.fail('InvalidOperationException', `Operatora „${op}” nie można użyć z wartościami bool.`)
    if (a === null || b === null) return ['<', '>', '<=', '>='].includes(op) ? false : null
    if (['<', '>', '<=', '>='].includes(op)) return this.compare(op, a, b)
    if (isNumeric(a) && isNumeric(b)) return arithmetic(op, a instanceof Char ? a.c : a, b instanceof Char ? b.c : b, this.fail)
    if (a instanceof Native && b instanceof Native && a.f.ms !== undefined && b.f.ms !== undefined) {
      if (op === '-' && a.type === b.type) return spanOf(a.f.ms - b.f.ms)
      const value = op === '-' ? a.f.ms - b.f.ms : a.f.ms + b.f.ms
      return a.type === 'DateTime' ? dateOf(value) : spanOf(value)
    }
    if (a instanceof EnumValue && b instanceof EnumValue && ['|', '&', '^'].includes(op)) { const value = raw(arithmetic(op, a.value, b.value, this.fail)); const info = this.enumInfo(a.type); return info ? [...info.values.values()].find((entry) => entry.value === value) || new EnumValue(a.type, String(value), value) : this.host.enumOf?.(a.type, value) || new EnumValue(a.type, String(value), value) }
    if ((a instanceof Delegate || a instanceof Multicast) && (b instanceof Delegate || b instanceof Multicast)) return this.combine(a, b, op === '+')
    return this.fail('InvalidOperationException', `CS0019: Operatora „${op}” nie można użyć z typami ${this.typeNameOf(a)} i ${this.typeNameOf(b)}.`)
  }

  *text(value, format = '') {
    if (value instanceof CsObject) {
      const method = value.cls.findMethod('ToString')?.find((entry) => entry.params.length === 0)
      if (method) return yield* this.invoke(method, value, [])
      if (value.cls.decl.kind === 'record') {
        const parts = []
        for (const field of value.cls.fields) parts.push(`${field.name} = ${yield* this.text(value.f[field.name].v)}`)
        return value.cls.name === 'AnonymousType' ? `{ ${parts.join(', ')} }` : `${value.cls.name} { ${parts.join(', ')} }`
      }
      return `${this.namespace ? `${this.namespace}.` : ''}${value.cls.name}`
    }
    return stringify(value, this, format)
  }

  *args(list, f) {
    const result = []
    for (const arg of list) {
      if (arg.mode === 'out' || arg.mode === 'ref') {
        let cell = null
        if (arg.value.k === 'name' && arg.value.name === '_') cell = { v: null, t: null }
        else if (arg.value.k === 'declaration') { yield* this.ev(arg.value, f); cell = f.scope.find(arg.value.name) } else if (arg.value.k === 'name') cell = f.scope.find(arg.value.name) || (f.self instanceof CsObject ? f.self.f[arg.value.name] : null) || f.cls?.statics.get(arg.value.name)
        if (!cell) { const place = yield* this.place(arg.value, f); const interp = this; cell = { t: null, get v() { return interp.runSync(place.get()) }, set v(value) { interp.runSync(place.set(value)) } } }
        result.push({ name: arg.name, ref: cell, value: cell.v })
      } else result.push({ name: arg.name, value: yield* this.ev(arg.value, f) })
    }
    return result
  }

  *call(node, f) {
    const callee = node.callee
    if (callee.k === 'name') {
      if (callee.name === 'nameof') { const target = node.args[0].value; return target.name || '' }
      const cell = f.scope.find(callee.name)
      const args = yield* this.args(node.args, f)
      if (cell) {
        if (cell.v?.method) return yield* this.invoke(cell.v.method, f.self, args, f.cls, f.scope)
        return yield* this.callDelegate(cell.v, args.map((arg) => arg.value))
      }
      for (let cls = f.self instanceof CsObject ? f.self.cls : f.cls; cls; cls = cls.base) if (cls.methods.has(callee.name)) return yield* this.callMethods(f.self, f.self instanceof CsObject ? this.virtual(f.self, cls.methods.get(callee.name), callee.name) : cls.methods.get(callee.name), callee.name, args)
      for (let cls = f.cls; cls; cls = cls.base) if (cls.methods.has(callee.name)) return yield* this.callMethods(null, cls.methods.get(callee.name), callee.name, args)
      if (f.self instanceof CsObject) {
        if (callee.name in f.self.f) return yield* this.callDelegate(f.self.f[callee.name].v, args.map((arg) => arg.value))
        if (f.self.cls.findProp(callee.name)) return yield* this.callDelegate(yield* this.getMember(f.self, callee.name, f), args.map((arg) => arg.value))
        return yield* this.callMember(f.self, callee.name, args, f, callee.typeArgs)
      }
      return this.fail('InvalidOperationException', `CS0103: Metoda „${callee.name}” nie istnieje w tym kontekście.`)
    }
    if (callee.k === 'member') {
      if (callee.left.k === 'base') {
        const args = yield* this.args(node.args, f)
        for (let cls = f.cls?.base; cls; cls = cls.base) if (cls.methods.has(callee.name)) { const method = this.overload(cls.methods.get(callee.name), args, callee.name); return yield* this.invoke(method, f.self, args, cls) }
        return f.self.native ? yield* this.callNative(f.self.native, callee.name, args, callee.typeArgs) : callee.name === 'ToString' ? f.self.cls.name : null
      }
      const target = yield* this.target(callee, f)
      if (target === MISS) return null
      if (target === null) this.nullRef()
      const args = yield* this.args(node.args, f)
      return yield* this.callMember(target, callee.name, args, f, callee.typeArgs)
    }
    const delegate = yield* this.ev(callee, f)
    return yield* this.callDelegate(delegate, (yield* this.args(node.args, f)).map((arg) => arg.value))
  }

  *callMethods(self, methods, name, args) {
    const method = this.overload(methods, args, name)
    const result = yield* this.invoke(method, method.isStatic ? null : self, args)
    if (result instanceof CsTask && method.type?.name === 'void') { result.isVoid = true; if (result.error) throw result.error; return null }
    return result
  }

  *callMember(target, name, args, f, typeArgs = null) {
    const values = args.map((arg) => arg.value)
    if (target instanceof CsObject) {
      const methods = target.cls.findMethod(name)
      if (methods) return yield* this.callMethods(target, methods, name, args)
      if (name in target.f && (target.f[name].v === null || target.f[name].v instanceof Delegate || target.f[name].v instanceof Multicast)) return yield* this.callDelegate(target.f[name].v, values)
      if (target.cls.findProp(name)) return yield* this.callDelegate(yield* this.getMember(target, name, f), values)
      if (name === 'GetType') return new TypeRef(target.cls.name, target.cls)
      if (name === 'ToString') return yield* this.text(target)
      if (name === 'Equals' || name === 'ReferenceEquals') return this.equals(target, values[0])
      if (name === 'GetHashCode') return identity(target)
      const extension = this.extension(name)
      if (extension) return yield* this.callMethods(null, extension, name, [{ value: target }, ...args])
      if (target.native) return yield* this.callNative(target.native, name, args, typeArgs)
    } else if (target instanceof TypeRef) {
      if (target.info && !target.info.values) {
        for (let cls = target.info; cls; cls = cls.base) { yield* this.prepare(cls); if (cls.methods.has(name)) return yield* this.callMethods(null, cls.methods.get(name), name, args); if (cls.statics.has(name)) return yield* this.callDelegate(cls.statics.get(name).v, values) }
      }
      const host = this.host.staticCall?.(target.name, name, values, this)
      const result = host !== undefined ? host : staticCall(target.name, name, args, typeArgs || target.args, this)
      if (result === undefined) this.fail('InvalidOperationException', `CS0117: Typ „${target.name}” nie zawiera metody „${name}” (lub symulacja jej nie obsługuje).`)
      const value = result && typeof result.next === 'function' ? yield* result : result?.wait ? yield { y: 'wait', task: result.wait, modal: true } : result
      yield* this.drain()
      return value
    } else return yield* this.callNative(target, name, args, typeArgs)
    return this.fail('InvalidOperationException', `CS1061: Typ „${this.typeNameOf(target)}” nie ma metody „${name}”.`)
  }

  // Metody rozszerzające użytkownika: static string Dwa(this string s).
  extension(name) {
    for (const cls of this.classes.values()) if (cls.decl.modifiers.includes('static')) { const methods = cls.methods.get(name)?.filter((method) => method.params[0]?.mode === 'this'); if (methods?.length) return methods }
    return null
  }

  *callNative(target, name, args, typeArgs) {
    const extension = this.extension(name)
    if (extension) return yield* this.callMethods(null, extension, name, [{ value: target }, ...args])
    if ((target instanceof Delegate || target instanceof Multicast) && (name === 'Invoke' || name === 'DynamicInvoke')) return yield* this.callDelegate(target, args.map((arg) => arg.value))
    let result = target.csCall ? target.csCall(name, args.map((arg) => arg.value), this, args) : undefined
    if (result === undefined) result = builtinCall(target, name, args, typeArgs || [], this)
    if (result === undefined) {
      const member = this.nativeGet(target, name)
      if (member instanceof Delegate || member instanceof Multicast) result = this.callDelegate(member, args.map((arg) => arg.value))
      else this.fail('InvalidOperationException', `CS1061: Typ „${this.typeNameOf(target)}” nie ma metody „${name}” (lub symulacja jej nie obsługuje).`)
    }
    if (result && typeof result.next === 'function') result = yield* result
    else if (result?.wait) result = yield { y: 'wait', task: result.wait, modal: true }
    yield* this.drain()
    return result ?? null
  }

  *create(type, node, f) {
    if (!type) this.fail('InvalidOperationException', 'Nie można ustalić typu dla new().')
    const args = yield* this.args(node.args || [], f)
    const cls = this.classes.get(type.name)
    let value
    if (cls) value = yield* this.construct(cls, args)
    else {
      const values = args.map((arg) => arg.value)
      const created = this.host.create?.(type.name, values, this, null, type.args) ?? createBuiltin(type.name, values, type.args, this)
      value = created && typeof created.next === 'function' ? yield* created : created
      if (value === undefined || value === null) this.fail('InvalidOperationException', `CS0246: Nie znaleziono typu „${type.name}” (lub symulacja go nie obsługuje).`)
    }
    if (node.init) yield* this.fill(value, node.init, f)
    return value
  }

  *fill(value, init, f) {
    for (const item of init.items) {
      if (item.k === 'init') {
        if (item.value.k === 'initializer') { yield* this.fill(yield* this.getMember(value, item.name, f), item.value, f); continue }
        const type = value instanceof CsObject ? value.f[item.name]?.t || value.cls.findProp(item.name)?.type : null
        yield* this.setMember(value, item.name, yield* this.typed(item.value, f, type), f)
      } else if (item.k === 'initIndex') yield* this.setIndex(value, [yield* this.ev(item.key, f)], yield* this.ev(item.value, f), f)
      else if (item.k === 'initializer') { const args = []; for (const entry of item.items) args.push({ value: yield* this.ev(entry, f) }); yield* this.callMember(value, 'Add', args, f) }
      else yield* this.callMember(value, 'Add', [{ value: yield* this.typed(item, f, value.element) }], f)
    }
  }

  *array(element, node, init, f) {
    const sizes = []
    for (const size of node?.sizes || []) sizes.push(raw(yield* this.ev(size, f)))
    if (sizes.some((size) => size < 0)) this.fail('OverflowException', 'Arithmetic operation resulted in an overflow.')
    if ((node?.rank || 1) > 1 || (init && init.items[0]?.k === 'initializer' && element?.name !== 'Array')) {
      const items = []
      const dims = sizes.length ? sizes : [init.items.length, init.items[0]?.items.length || 0]
      if (init) for (const row of init.items) for (const item of row.items) items.push(this.coerce(yield* this.ev(item, f), element))
      else for (let index = 0; index < dims.reduce((a, b) => a * b, 1); index += 1) items.push(this.defaultOf(element))
      return new CsGrid(dims, items, element)
    }
    if (init) { const items = []; for (const item of init.items) items.push(this.coerce(yield* this.typed(item, f, element), element)); return new CsList('Array', items, element) }
    return new CsList('Array', Array.from({ length: sizes[0] || 0 }, () => this.defaultOf(element)), element)
  }
}

const STATIC_CALLABLE = (type, name) => /^(int|double|decimal|string|Math|Convert|char|MessageBox|Console|Debug)$/.test(type) && /^[A-Z]/.test(name)
export { dbl }
