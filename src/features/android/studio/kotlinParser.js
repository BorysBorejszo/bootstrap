// Lekser i parser Kotlina. Błędy składni trafiają na listę, a parser próbuje czytać dalej, żeby podpowiedzi działały w niedokończonym kodzie.
const KEYWORDS = new Set(['as', 'break', 'class', 'continue', 'do', 'else', 'false', 'for', 'fun', 'if', 'in', 'interface', 'is', 'null', 'object', 'package', 'return', 'super', 'this', 'throw', 'true', 'try', 'typealias', 'val', 'var', 'when', 'while'])
export const MODIFIERS = new Set(['public', 'private', 'protected', 'internal', 'open', 'abstract', 'final', 'override', 'data', 'enum', 'sealed', 'inner', 'companion', 'lateinit', 'const', 'suspend', 'operator', 'infix', 'inline', 'vararg', 'annotation', 'tailrec', 'external', 'noinline', 'crossinline', 'reified', 'value', 'fun'])
const OPS = ['?::', '...', '===', '!==', '..<', '?.', '?:', '::', '->', '..', '++', '--', '+=', '-=', '*=', '/=', '%=', '==', '!=', '<=', '>=', '&&', '||', '!!', '+', '-', '*', '/', '%', '=', '<', '>', '!', '?', ':', ';', ',', '.', '(', ')', '{', '}', '[', ']', '@', '&', '|']

export const lineStartsOf = (text) => { const starts = [0]; for (let i = text.indexOf('\n'); i !== -1; i = text.indexOf('\n', i + 1)) starts.push(i + 1); return starts }
export function positionAt(starts, offset) { let low = 0; let high = starts.length - 1; while (low < high) { const middle = (low + high + 1) >> 1; if (starts[middle] <= offset) low = middle; else high = middle - 1 } return { line: low + 1, column: offset - starts[low] + 1 } }

// Token: { t: 'id'|'kw'|'num'|'str'|'char'|'op'|'eof', v, s, e, nl } — nl oznacza nowy wiersz przed tokenem.
export function tokenize(text, from = 0, to = text.length, errors = []) {
  const tokens = []
  let i = from
  let nl = false
  const push = (t, v, s, extra) => { tokens.push({ t, v, s, e: i, nl, ...extra }); nl = false }
  while (i < to) {
    const c = text[i]
    if (c === '\n') { nl = true; i += 1; continue }
    if (c === ' ' || c === '\t' || c === '\r') { i += 1; continue }
    if (c === '/' && text[i + 1] === '/') { while (i < to && text[i] !== '\n') i += 1; continue }
    if (c === '/' && text[i + 1] === '*') { let depth = 1; const s = i; i += 2; while (i < to && depth) { if (text.startsWith('/*', i)) { depth += 1; i += 2 } else if (text.startsWith('*/', i)) { depth -= 1; i += 2 } else { if (text[i] === '\n') nl = true; i += 1 } } if (depth) errors.push({ s, e: s + 2, message: 'Komentarz nie ma zakończenia „*/”.' }); continue }
    const s = i
    if (/[\p{L}_]/u.test(c)) { i += 1; while (i < to && /[\p{L}\p{Nd}_]/u.test(text[i])) i += 1; const v = text.slice(s, i); push(KEYWORDS.has(v) ? 'kw' : 'id', v, s); continue }
    if (c === '`') { const end = text.indexOf('`', i + 1); i = end === -1 ? to : end + 1; push('id', text.slice(s + 1, i - 1), s); continue }
    if (/\d/.test(c) || (c === '.' && /\d/.test(text[i + 1] || ''))) {
      const match = /^(0[xX][\da-fA-F_]+|0[bB][01_]+|(?:\d[\d_]*)?\.\d[\d_]*(?:[eE][+-]?\d+)?|\d[\d_]*(?:[eE][+-]?\d+)?)([uU]?[lL]|[fF])?/.exec(text.slice(i, i + 60))
      i += match[0].length
      const raw = match[1].replace(/_/g, '')
      const real = !/^0[xXbB]/.test(raw) && /[.eE]/.test(raw)
      const suffix = (match[2] || '').toLowerCase()
      push('num', raw, s, { kind: suffix === 'f' ? 'Float' : real ? 'Double' : suffix.endsWith('l') ? 'Long' : 'Int' })
      continue
    }
    if (text.startsWith('"""', i)) { i = readString(text, i, to, true, errors, push); continue }
    if (c === '"') { i = readString(text, i, to, false, errors, push); continue }
    if (c === "'") {
      let value
      i += 1
      if (text[i] === '\\') { const escape = readEscape(text, i, errors); value = escape.value; i = escape.next } else { value = text[i]; i += 1 }
      if (text[i] === "'") i += 1; else { errors.push({ s, e: i, message: 'Znak w apostrofach musi być jeden. Tekst zapisz w cudzysłowie.' }); while (i < to && text[i] !== "'" && text[i] !== '\n') i += 1; if (text[i] === "'") i += 1 }
      push('char', value ?? '', s)
      continue
    }
    const op = OPS.find((entry) => text.startsWith(entry, i))
    if (!op) { i += 1; errors.push({ s, e: i, message: `Nieoczekiwany znak „${c}”.` }); continue }
    if (op === '?::') { i += 1; push('op', '?', s); continue }
    i += op.length
    push('op', op, s)
  }
  tokens.push({ t: 'eof', v: '', s: to, e: to, nl: true })
  return tokens

  function readString(source, start, limit, raw, problems, add) {
    const parts = []
    let buffer = ''
    let at = start + (raw ? 3 : 1)
    const flush = () => { if (buffer) parts.push(buffer); buffer = '' }
    for (;;) {
      if (at >= limit || (!raw && source[at] === '\n')) { problems.push({ s: start, e: Math.min(at, limit), message: 'Tekst nie ma zamykającego cudzysłowu.' }); break }
      if (raw && source.startsWith('"""', at)) { at += 3; while (source[at] === '"') { buffer += '"'; at += 1 } break }
      if (!raw && source[at] === '"') { at += 1; break }
      if (!raw && source[at] === '\\') { const escape = readEscape(source, at, problems); buffer += escape.value; at = escape.next; continue }
      if (source[at] === '$' && source[at + 1] === '{') {
        flush()
        const inner = at + 2
        let depth = 1
        let end = inner
        while (end < limit && depth) { const char = source[end]; if (char === '"') { const sub = []; const save = i; const saveNl = nl; end = readString(source, end, limit, source.startsWith('"""', end), sub, () => {}); i = save; nl = saveNl; continue } if (char === '{') depth += 1; if (char === '}') depth -= 1; if (char === '\n' && !raw) break; end += 1 }
        if (depth) { problems.push({ s: at, e: at + 2, message: 'Wyrażenie ${…} w tekście nie ma zamykającej klamry.' }); at = end; continue }
        parts.push({ from: inner, to: end - 1 })
        at = end
        continue
      }
      const simple = source[at] === '$' && /^[\p{L}_][\p{L}\p{Nd}_]*/u.exec(source.slice(at + 1, at + 80))
      if (simple) { flush(); parts.push({ from: at + 1, to: at + 1 + simple[0].length }); at += 1 + simple[0].length; continue }
      buffer += source[at]
      at += 1
    }
    flush()
    i = at
    add('str', parts, start, { raw })
    return at
  }
}
function readEscape(text, at, errors) {
  const char = text[at + 1]
  const map = { n: '\n', t: '\t', r: '\r', b: '\b', '"': '"', "'": "'", '\\': '\\', $: '$' }
  if (char === 'u' && /^[\da-fA-F]{4}/.test(text.slice(at + 2, at + 6))) return { value: String.fromCharCode(parseInt(text.slice(at + 2, at + 6), 16)), next: at + 6 }
  if (map[char] === undefined) { errors.push({ s: at, e: at + 2, message: 'Nieznany znak specjalny po „\\”.' }); return { value: char || '', next: at + 2 } }
  return { value: map[char], next: at + 2 }
}

class SyntaxStop extends Error {}

export function parseKotlin(text, fileName = 'Main.kt') {
  const errors = []
  const starts = lineStartsOf(text)
  const file = { k: 'file', name: fileName, pkg: '', pkgNode: null, imports: [], decls: [], text, starts }
  const parser = new Parser(text, starts, errors)
  parser.file(file)
  qualify(file)
  return finish(file, errors, starts)
}
// Wyrażenie wpisane w oknie debuggera.
export function parseExpression(text) {
  const errors = []
  const starts = lineStartsOf(text)
  const parser = new Parser(text, starts, errors)
  let node = null
  try { node = parser.statement(); if (parser.tok.t !== 'eof') parser.fail('Nieoczekiwany dalszy ciąg wyrażenia.') } catch (error) { if (!(error instanceof SyntaxStop)) throw error }
  return { node, ...finish({}, errors, starts) }
}
// Wywołanie z pełną nazwą pakietu, np. java.util.Date(), zamieniamy na zwykłe Date() z zapamiętaną ścieżką.
const ROOTS = new Set(['java', 'javax', 'kotlin', 'kotlinx', 'android', 'androidx', 'com'])
function qualify(file) {
  const names = new Set()
  walk(file.decls, (node) => {
    if (node.k !== 'call' || node.fn?.k !== 'member' || node.fn.safe) return
    const parts = []
    let current = node.fn.obj
    while (current?.k === 'member' && !current.safe) { parts.unshift(current.name); current = current.obj }
    if (current?.k !== 'name' || !parts.length || !ROOTS.has(current.name) || parts.some((part) => /^[A-Z]/.test(part))) return
    const { name, nameS, nameE, line } = node.fn
    names.add([current.name, ...parts, name].join('.'))
    node.fn = { k: 'name', name, s: nameS, e: nameE, line }
  })
  if (names.size) file.qualified = names
}
function finish(file, errors, starts) {
  const seen = new Set()
  const list = errors.sort((a, b) => a.s - b.s).filter((entry) => { const { line } = positionAt(starts, entry.s); if (seen.has(line)) return false; seen.add(line); return true })
  return { file, errors: list.map((entry) => ({ code: 'Składnia', ...entry, ...positionAt(starts, entry.s), end: positionAt(starts, Math.max(entry.e, entry.s + 1)), severity: 'error' })) }
}

const ASSIGN = new Set(['=', '+=', '-=', '*=', '/=', '%='])
const NAMED_INFIX = /^[\p{L}_]/u
export class Parser {
  constructor(text, starts, errors, from = 0, to = text.length) {
    this.text = text; this.starts = starts; this.errors = errors
    this.toks = tokenize(text, from, to, errors)
    this.p = 0
    this.noLambda = 0
  }

  get tok() { return this.toks[this.p] }
  peek(n = 1) { return this.toks[Math.min(this.p + n, this.toks.length - 1)] }
  next() { const token = this.toks[this.p]; if (token.t !== 'eof') this.p += 1; return token }
  is(v) { const { t, v: value } = this.tok; return value === v && (t === 'op' || t === 'kw') }
  isId(v) { return this.tok.t === 'id' && (v === undefined || this.tok.v === v) }
  accept(v) { if (this.is(v)) return this.next(); return null }
  describe(token = this.tok) { return token.t === 'eof' ? 'koniec pliku' : `„${this.text.slice(token.s, Math.min(token.e, token.s + 20))}”` }
  error(message, token = this.tok) { this.errors.push({ s: token.s, e: token.e, message }) }
  fail(message, token = this.tok) { this.error(message, token); throw new SyntaxStop(message) }
  expect(v, what = `„${v}”`) {
    if (this.is(v)) return this.next()
    // Brak znaku zaznaczamy na końcu poprzedniego tokenu, bo tam trzeba go dopisać.
    const previous = this.toks[this.p - 1]
    if (previous && this.tok.nl) { this.errors.push({ s: Math.max(previous.s, previous.e - 1), e: previous.e, message: `Oczekiwano ${what}.` }); throw new SyntaxStop('') }
    return this.fail(`Oczekiwano ${what}, a jest ${this.describe()}.`)
  }
  ident(what = 'nazwy') { if (this.tok.t === 'id') return this.next(); return this.fail(this.tok.t === 'kw' ? `Słowo „${this.tok.v}” jest zastrzeżone i nie może być nazwą.` : `Oczekiwano ${what}, a jest ${this.describe()}.`) }
  node(k, s, extra) { const start = typeof s === 'number' ? s : s.s; const end = this.toks[this.p - 1]?.e ?? start; return { k, s: start, e: end, line: positionAt(this.starts, start).line, ...extra } }
  semis() { while (this.is(';')) this.next() }

  // Po błędzie pomija tokeny do początku następnej deklaracji albo instrukcji.
  recover(inBlock) {
    let depth = 0
    while (this.tok.t !== 'eof') {
      if (depth === 0 && this.tok.nl && this.p > this.failAt) return
      if (this.is('{')) depth += 1
      if (this.is('}')) { if (depth === 0) { if (inBlock) return } else depth -= 1 }
      this.next()
    }
  }
  guarded(run, inBlock) {
    const start = this.p
    const saved = this.noLambda
    try { return run() } catch (error) {
      if (!(error instanceof SyntaxStop)) throw error
      this.noLambda = saved
      this.failAt = start
      if (this.p === start && !(inBlock && this.is('}'))) this.next()
      this.recover(inBlock)
      return null
    }
  }

  file(file) {
    this.semis()
    while (this.is('@') && this.peek().v === 'file') { this.next(); this.next(); this.expect(':'); this.type() }
    if (this.accept('package')) this.guarded(() => { const s = this.tok.s; file.pkg = this.path(); file.pkgNode = { s, e: this.toks[this.p - 1].e } })
    this.semis()
    while (this.isId('import')) this.guarded(() => { const start = this.next(); const parts = [this.ident().v]; let star = false; while (this.accept('.')) { if (this.accept('*')) { star = true; break } parts.push(this.ident().v) } const alias = this.accept('as') ? this.ident().v : null; file.imports.push(this.node('import', start, { path: parts.join('.'), star, alias })); this.semis() })
    while (this.tok.t !== 'eof') { const before = this.p; const decl = this.guarded(() => { if (this.is('}')) this.fail('Ta klamra „}” nie ma otwierającej.'); const found = this.declaration(); if (!found) this.fail(this.isId('import') ? 'Importy muszą stać na początku pliku.' : 'Poza klasą mogą stać tylko deklaracje: fun, val, var, class, object albo interface.'); return found }); if (decl) file.decls.push(decl); this.semis(); if (this.p === before) this.next() }
  }
  path() { const parts = [this.ident().v]; while (this.accept('.')) parts.push(this.ident().v); return parts.join('.') }

  // --- deklaracje ---
  modifiers() {
    const list = []
    const annotations = []
    for (;;) {
      if (this.is('@')) { const at = this.next(); if (this.tok.t === 'id' && this.peek().v === ':') { this.next(); this.next() } const name = this.path(); let args = []; if (this.is('(') && !this.tok.nl) args = this.args(); annotations.push(this.node('annotation', at, { name, args })); continue }
      const { tok } = this
      if (tok.t === 'id' && MODIFIERS.has(tok.v)) {
        const after = this.peek()
        const ok = after.t === 'id' || after.v === '@' || ['class', 'fun', 'val', 'var', 'object', 'interface', 'constructor', 'typealias', 'in'].includes(after.v)
        if (ok && !(after.nl && after.t !== 'id' && after.t !== 'kw')) { list.push(this.next().v); continue }
      }
      if (tok.v === 'fun' && this.peek().v === 'interface') { this.next(); list.push('fun'); continue }
      return { mods: list, annotations }
    }
  }
  declaration(local = false) {
    const start = this.tok
    const mark = this.p
    const { mods, annotations } = this.modifiers()
    const { tok } = this
    const base = { mods, annotations, doc: start.s }
    if (tok.v === 'class' && tok.t === 'kw') return this.classDecl(start, base, 'class')
    if (tok.v === 'interface' && tok.t === 'kw') return this.classDecl(start, base, 'interface')
    if (tok.v === 'object' && tok.t === 'kw' && (this.peek().t === 'id' || mods.includes('companion'))) return this.classDecl(start, base, 'object')
    if (tok.v === 'fun' && tok.t === 'kw') { if (local && (this.peek().v === '(' )) { this.p = mark; return null } return this.funDecl(start, base) }
    if ((tok.v === 'val' || tok.v === 'var') && tok.t === 'kw') return this.property(start, base, local)
    if (tok.v === 'typealias' && tok.t === 'kw') { this.next(); const name = this.ident(); this.typeParams(); this.expect('='); const type = this.type(); return this.node('typealias', start, { name: name.v, type }) }
    if (tok.v === 'constructor' && tok.t === 'id' && !local) { this.next(); const params = this.params(); let delegate = null; if (this.accept(':')) { const which = this.next(); delegate = { which: which.v, args: this.args(), line: positionAt(this.starts, which.s).line } } const body = this.is('{') ? this.block() : null; return this.node('ctor', start, { ...base, params, delegate, body }) }
    if (tok.v === 'init' && tok.t === 'id' && this.peek().v === '{' && !local) { this.next(); const body = this.block(); return this.node('init', start, { body }) }
    if (mods.length || annotations.length) { if (!local) this.fail('Po modyfikatorze oczekiwano deklaracji: fun, val, var albo class.'); this.p = mark }
    return null
  }
  typeParams() {
    if (!this.is('<')) return []
    this.next()
    const list = []
    while (!this.is('>')) { this.modifiers(); this.accept('in'); if (this.isId('out')) this.next(); const name = this.ident(); list.push({ name: name.v, bound: this.accept(':') ? this.type() : null }); if (!this.accept(',')) break }
    this.expect('>')
    return list
  }
  where() { if (this.isId('where')) { this.next(); do { this.ident(); this.expect(':'); this.type() } while (this.accept(',')) } }
  params() {
    this.expect('(')
    const list = []
    while (!this.is(')')) {
      const start = this.tok
      const { mods } = this.modifiers()
      const field = this.is('val') || this.is('var') ? this.next().v : null
      const name = this.ident('nazwy parametru')
      const type = this.accept(':') ? this.type() : this.fail(`Parametr „${name.v}” musi mieć typ, np. ${name.v}: Int.`, name)
      const value = this.accept('=') ? this.expression() : null
      list.push(this.node('param', start, { name: name.v, nameS: name.s, nameE: name.e, type, value, mods, field, vararg: mods.includes('vararg') }))
      if (!this.accept(',')) break
    }
    this.expect(')')
    return list
  }
  classDecl(start, base, kind) {
    this.next()
    const anonymous = kind === 'object' && this.tok.t !== 'id'
    const name = anonymous ? { v: 'Companion', s: start.s, e: start.e } : this.ident('nazwy klasy')
    const node = this.node('class', start, { ...base, kind, name: name.v, nameS: name.s, nameE: name.e, typeParams: this.typeParams(), params: null, supers: [], members: [], entries: [] })
    if (kind === 'class') { const ctorMods = this.p; const { mods } = this.modifiers(); if (this.isId('constructor')) this.next(); else if (mods.length) this.p = ctorMods; if (this.is('(') && (!this.tok.nl || this.toks[this.p - 1].v === 'constructor')) node.params = this.params() }
    if (this.accept(':')) node.supers = this.supers()
    this.where()
    if (this.is('{')) this.classBody(node, base.mods.includes('enum'))
    node.e = this.toks[this.p - 1].e
    return node
  }
  supers() { const list = []; do { const start = this.tok; const type = this.type(); const call = this.is('(') && !this.tok.nl ? this.args() : null; const by = this.isId('by') ? (this.next(), this.expression()) : null; list.push(this.node('super', start, { type, args: call, by })) } while (this.accept(',')); return list }
  classBody(node, isEnum) {
    const open = this.expect('{')
    node.bodyS = open.s
    if (isEnum) {
      while (this.tok.t === 'id' && !(MODIFIERS.has(this.tok.v) && (this.peek().t === 'kw' || this.peek().t === 'id'))) { const name = this.next(); const args = this.is('(') ? this.args() : []; let members = null; if (this.is('{')) { const body = { members: [], entries: [] }; this.classBody(body, false); members = body.members } node.entries.push(this.node('entry', name, { name: name.v, args, members })); if (!this.accept(',')) break }
      this.accept(';')
    }
    this.semis()
    while (!this.is('}') && this.tok.t !== 'eof') {
      const before = this.p
      const member = this.guarded(() => this.declaration() || this.fail(this.tok.t === 'id' && this.peek().v === '(' ? `Wywołanie „${this.tok.v}” musi stać wewnątrz funkcji, a nie bezpośrednio w klasie.` : 'W klasie mogą stać tylko deklaracje: fun, val, var, init, class albo object.'), true)
      if (member) node.members.push(member)
      this.semis()
      if (this.p === before && !this.is('}')) this.next()
    }
    if (!this.accept('}')) this.errors.push({ s: open.s, e: open.e, message: 'Ta klamra „{” nie ma zamykającej.' })
    node.bodyE = this.toks[this.p - 1].e
  }
  funDecl(start, base) {
    this.next()
    const typeParams = this.typeParams()
    let receiver = null
    const mark = this.p
    // Funkcja rozszerzająca: typ przed ostatnią kropką.
    if (this.tok.t === 'id' && !(this.peek().v === '(')) { try { const count = this.errors.length; receiver = this.receiverType(); if (!this.accept('.')) { this.errors.length = count; receiver = null; this.p = mark } } catch (error) { if (!(error instanceof SyntaxStop)) throw error; receiver = null; this.p = mark } }
    const name = this.ident('nazwy funkcji')
    const params = this.params()
    const type = this.accept(':') ? this.type() : null
    this.where()
    let body = null
    let expr = null
    if (this.is('{')) body = this.block(); else if (this.accept('=')) expr = this.expression()
    return this.node('fun', start, { ...base, name: name.v, nameS: name.s, nameE: name.e, typeParams, receiver, params, type, body, expr })
  }
  // Czyta „String” z „String.nazwa(”, „List<Int>” z „List<Int>.suma(” i „Wynik.Companion” z dłuższych ścieżek.
  receiverType() {
    const start = this.tok
    const parts = [this.ident().v]
    let args = []
    if (this.is('<')) args = this.typeArgs()
    while (this.is('.') && this.peek().t === 'id' && ['.', '<', '?'].includes(this.peek(2).v)) { this.next(); parts.push(this.ident().v); if (this.is('<')) args = this.typeArgs() }
    const nullable = Boolean(this.accept('?'))
    if (this.is('?.')) { const token = this.tok; token.v = '.'; return this.node('type', start, { name: parts.join('.'), args, nullable: true }) }
    return this.node('type', start, { name: parts.join('.'), args, nullable })
  }
  property(start, base, local) {
    const kind = this.next().v
    this.typeParams()
    if (this.is('(')) { this.next(); const names = []; while (!this.is(')')) { const name = this.ident(); const type = this.accept(':') ? this.type() : null; names.push({ name: name.v, s: name.s, e: name.e, type }); if (!this.accept(',')) break } this.expect(')'); this.expect('='); const value = this.expression(); return this.node('destructure', start, { kind, names, value }) }
    let receiver = null
    if (!local) { const mark = this.p; if (this.tok.t === 'id' && ['.', '<', '?', '?.'].includes(this.peek().v)) { try { receiver = this.receiverType(); if (!this.accept('.')) { receiver = null; this.p = mark } } catch (error) { if (!(error instanceof SyntaxStop)) throw error; receiver = null; this.p = mark } } }
    const name = this.ident('nazwy zmiennej')
    const type = this.accept(':') ? this.type() : null
    const value = this.accept('=') ? this.expression() : null
    const by = !value && this.isId('by') ? (this.next(), this.expression()) : null
    const node = this.node('prop', start, { ...base, kind, name: name.v, nameS: name.s, nameE: name.e, receiver, type, value, by, get: null, set: null, local })
    if (!local) for (;;) {
      const mark = this.p
      this.semis()
      const { mods } = this.modifiers()
      const accessor = this.tok
      if (this.tok.t === 'id' && (accessor.v === 'get' || accessor.v === 'set') && !node[accessor.v]) {
        this.next()
        if (!this.is('(')) { if (accessor.v === 'set' || mods.length) { node[`${accessor.v}Mods`] = mods; continue } this.p = mark; break }
        this.next()
        const param = accessor.v === 'set' ? this.ident().v : null
        if (param && this.accept(':')) this.type()
        this.expect(')')
        if (this.accept(':')) this.type()
        const body = this.is('{') ? this.block() : null
        const expr = !body && this.accept('=') ? this.expression() : null
        node[accessor.v] = this.node('accessor', accessor, { param, body, expr })
        node.e = this.toks[this.p - 1].e
        continue
      }
      this.p = mark
      break
    }
    return node
  }

  // --- typy ---
  typeArgs() { this.expect('<'); const list = []; while (!this.is('>')) { if (this.accept('*')) list.push({ k: 'type', name: '*', args: [], s: 0, e: 0 }); else { this.accept('in'); if (this.isId('out') && this.peek().t === 'id') this.next(); list.push(this.type()) } if (!this.accept(',')) break } this.expect('>'); return list }
  type() {
    const start = this.tok
    while (this.is('@')) { this.next(); this.path() }
    if (this.isId('suspend')) this.next()
    let node
    if (this.is('(')) {
      const mark = this.p
      this.next()
      const params = []
      while (!this.is(')')) { if (this.tok.t === 'id' && this.peek().v === ':') { this.next(); this.next() } params.push(this.type()); if (!this.accept(',')) break }
      this.expect(')')
      if (this.accept('->')) { const result = this.type(); return this.node('funType', start, { params, result, receiver: null, nullable: false }) }
      if (params.length !== 1) { this.p = mark; this.fail('Oczekiwano typu.') }
      node = params[0]
      if (this.accept('?')) node = { ...node, nullable: true }
      return node
    }
    const parts = [this.ident('nazwy typu').v]
    let args = []
    if (this.is('<')) args = this.typeArgs()
    while (this.is('.') && this.peek().t === 'id') { this.next(); parts.push(this.ident().v); if (this.is('<')) args = this.typeArgs() }
    node = this.node('type', start, { name: parts.join('.'), args, nullable: false })
    if (this.is('.') && this.peek().v === '(') { this.next(); const inner = this.type(); if (inner.k === 'funType') return { ...inner, receiver: node, s: start.s } }
    while (this.is('?')) { this.next(); node.nullable = true; node.e = this.toks[this.p - 1].e }
    return node
  }

  // --- instrukcje ---
  block() {
    const open = this.expect('{')
    const saved = this.noLambda
    this.noLambda = 0
    const body = this.statements()
    this.noLambda = saved
    if (!this.accept('}')) this.errors.push({ s: open.s, e: open.e, message: 'Ta klamra „{” nie ma zamykającej.' })
    return this.node('block', open, { body })
  }
  statements() {
    const body = []
    this.semis()
    while (!this.is('}') && this.tok.t !== 'eof') {
      const before = this.p
      const statement = this.guarded(() => {
        const parsed = this.statement()
        if (!this.is('}') && !this.is(';') && this.tok.t !== 'eof' && !this.tok.nl) this.fail(`Nieoczekiwany fragment ${this.describe()}. Każdą instrukcję zapisz w osobnym wierszu.`)
        return parsed
      }, true)
      if (statement) body.push(statement)
      this.semis()
      if (this.p === before && !this.is('}')) this.next()
    }
    return body
  }
  statement() {
    const start = this.tok
    if (start.t === 'id' && this.peek().v === '@' && this.peek().s === start.e) { this.next(); this.next(); const body = this.statement(); return { ...body, label: start.v } }
    if (start.t === 'kw') {
      if (start.v === 'for') return this.forLoop()
      if (start.v === 'while') { this.next(); this.expect('('); const cond = this.expression(); this.expect(')'); const body = this.is(';') ? (this.next(), null) : this.body(); return this.node('while', start, { cond, body }) }
      if (start.v === 'do') { this.next(); const body = this.body(); this.expect('while'); this.expect('('); const cond = this.expression(); this.expect(')'); return this.node('do', start, { cond, body }) }
    }
    const decl = this.declaration(true)
    if (decl) return decl
    const target = this.expression()
    if (this.tok.t === 'op' && ASSIGN.has(this.tok.v) && !this.tok.nl) {
      const op = this.next()
      if (!['name', 'member', 'index'].includes(target.k)) this.fail('Po lewej stronie przypisania musi stać zmienna.', { s: target.s, e: target.e })
      const value = this.expression()
      return this.node('assign', start, { op: op.v, target, value })
    }
    return target
  }
  body() { return this.is('{') ? this.block() : this.statement() }
  forLoop() {
    const start = this.next()
    this.expect('(')
    this.modifiers()
    let names
    if (this.accept('(')) { names = []; while (!this.is(')')) { const name = this.ident(); if (this.accept(':')) this.type(); names.push({ name: name.v, s: name.s, e: name.e }); if (!this.accept(',')) break } this.expect(')') } else { const name = this.ident('nazwy zmiennej'); names = { name: name.v, s: name.s, e: name.e }; if (this.accept(':')) this.type() }
    this.expect('in')
    const iterable = this.expression()
    this.expect(')')
    const body = this.is(';') ? (this.next(), null) : this.body()
    return this.node('for', start, { names, iterable, body })
  }

  // --- wyrażenia ---
  expression() { return this.binary(0) }
  // Poziomy od najsłabszego wiązania.
  binary(level) {
    const LEVELS = [['||'], ['&&'], ['==', '!=', '===', '!=='], ['<', '>', '<=', '>='], ['in', '!in', 'is', '!is'], ['?:'], ['infix'], ['..', '..<'], ['+', '-'], ['*', '/', '%'], ['as']]
    if (level === LEVELS.length) return this.unary()
    let left = this.binary(level + 1)
    const ops = LEVELS[level]
    for (;;) {
      const { tok } = this
      const start = left.s
      if (ops[0] === 'infix') {
        if (tok.t !== 'id' || tok.nl || !NAMED_INFIX.test(tok.v) || ['by', 'where'].includes(tok.v) || this.peek().v === '@' && this.peek().s === tok.e) return left
        this.next()
        const right = this.binary(level + 1)
        left = this.node('call', start, { fn: { k: 'member', obj: left, name: tok.v, nameS: tok.s, nameE: tok.e, s: start, e: tok.e, line: positionAt(this.starts, tok.s).line }, args: [{ value: right, name: null }], typeArgs: [], infix: true })
        continue
      }
      if (ops[0] === 'as') { if (!this.is('as') || tok.nl) return left; this.next(); const safe = Boolean(this.accept('?')); const type = this.type(); left = this.node('as', start, { value: left, type, safe }); continue }
      if (ops[0] === 'in') {
        let negate = false
        if (this.is('!') && !tok.nl && ['in', 'is'].includes(this.peek().v) && this.peek().s === tok.e) { negate = true; this.next() }
        if (this.is('is') && (negate || !tok.nl)) { this.next(); const type = this.type(); left = this.node('is', start, { value: left, type, negate }); continue }
        if (this.is('in') && (negate || !tok.nl)) { this.next(); const right = this.binary(level + 1); left = this.node('in', start, { value: left, range: right, negate }); continue }
        return left
      }
      if (tok.t !== 'op' || !ops.includes(tok.v) || (tok.nl && !['&&', '||', '?:'].includes(tok.v))) return left
      this.next()
      const right = this.binary(level + 1)
      left = ops[0] === '?:' ? this.node('elvis', start, { left, right }) : this.node('binary', start, { op: tok.v, left, right, opS: tok.s })
    }
  }
  unary() {
    const { tok } = this
    if (tok.t === 'op') {
      if (tok.v === '-' || tok.v === '+' || tok.v === '!') { this.next(); const value = this.unary(); if (tok.v === '-' && value.k === 'num' && !value.neg) return { ...value, value: negate(value.value), neg: true, s: tok.s }; return this.node('unary', tok, { op: tok.v, value }) }
      if (tok.v === '++' || tok.v === '--') { this.next(); const target = this.unary(); return this.node('step', tok, { op: tok.v, target, prefix: true }) }
      if (tok.v === '@') { this.modifiers(); return this.unary() }
    }
    return this.postfix(this.primary())
  }
  args() {
    this.expect('(')
    const saved = this.noLambda
    this.noLambda = 0
    const list = []
    while (!this.is(')')) { let name = null; if (this.tok.t === 'id' && this.peek().v === '=') { name = this.next(); this.next() } const spread = Boolean(this.accept('*')); const value = this.expression(); list.push({ name: name?.v || null, nameS: name?.s, nameE: name?.e, value, spread }); if (!this.accept(',')) break }
    this.noLambda = saved
    this.expect(')')
    return list
  }
  // „<” jest początkiem argumentów typu tylko wtedy, gdy po „>” stoi nawias, klamra albo kropka.
  callTypeArgs() {
    if (!this.is('<')) return null
    const mark = this.p
    const count = this.errors.length
    try { const list = this.typeArgs(); if (this.is('(') || this.is('{') || this.is('.') || this.is('::')) return list } catch (error) { if (!(error instanceof SyntaxStop)) throw error }
    this.p = mark
    this.errors.length = count
    return null
  }
  postfix(value) {
    let node = value
    for (;;) {
      const { tok } = this
      const start = node.s
      if (tok.t !== 'op') return node
      if (tok.v === '.' || tok.v === '?.') {
        if (tok.v === '.' && this.peek().t === 'eof') { this.next(); this.errors.push({ s: tok.s, e: tok.e, message: 'Po kropce oczekiwano nazwy.' }); return this.node('member', start, { obj: node, name: '', nameS: tok.e, nameE: tok.e, safe: false }) }
        this.next()
        if (this.tok.t !== 'id' && !(this.tok.t === 'kw' && this.tok.v === 'class') || this.tok.nl) {
          // Niedokończone „obiekt.” zostaje w drzewie, żeby podpowiedzi znały typ obiektu.
          this.errors.push({ s: tok.s, e: tok.e, message: 'Po kropce oczekiwano nazwy.' })
          return this.node('member', start, { obj: node, name: '', nameS: tok.e, nameE: tok.e, safe: tok.v === '?.' })
        }
        const name = this.next()
        node = this.node('member', start, { obj: node, name: name.v, nameS: name.s, nameE: name.e, safe: tok.v === '?.' })
        node.line = positionAt(this.starts, name.s).line
        continue
      }
      if (tok.v === '!!') { if (tok.nl) return node; this.next(); node = this.node('notNull', start, { value: node }); continue }
      if (tok.v === '++' || tok.v === '--') { if (tok.nl) return node; this.next(); node = this.node('step', start, { op: tok.v, target: node, prefix: false }); continue }
      if (tok.v === '[') { if (tok.nl) return node; this.next(); const index = [this.expression()]; while (this.accept(',')) index.push(this.expression()); this.expect(']'); node = this.node('index', start, { obj: node, index }); continue }
      if (tok.v === '::') { this.next(); if (this.accept('class')) { node = this.node('classRef', start, { obj: node }); continue } const name = this.ident(); node = this.node('ref', start, { obj: node, name: name.v, nameS: name.s, nameE: name.e }); continue }
      const callable = ['name', 'member', 'call', 'index', 'paren', 'notNull', 'lambda', 'super'].includes(node.k)
      if (callable && !tok.nl) {
        const typeArgs = tok.v === '<' && (node.k === 'name' || node.k === 'member') ? this.callTypeArgs() : null
        if (typeArgs && (this.is('.') || this.is('::'))) { node.typeArgs = typeArgs; continue }
        if (this.is('(') && !this.tok.nl) { const args = this.args(); this.trailing(args); node = this.node('call', start, { fn: node, args, typeArgs: typeArgs || [] }); continue }
        if (this.is('{') && !this.tok.nl && !this.noLambda && (node.k === 'name' || node.k === 'member')) { const args = []; this.trailing(args); node = this.node('call', start, { fn: node, args, typeArgs: typeArgs || [] }); continue }
      }
      return node
    }
  }
  trailing(args) {
    if (this.noLambda) return
    let label = null
    if (this.tok.t === 'id' && !this.tok.nl && this.peek().v === '@' && this.peek(2).v === '{') { label = this.next().v; this.next() }
    if (this.is('{') && !this.tok.nl) args.push({ name: null, value: { ...this.lambda(), label }, trailing: true })
  }
  lambda() {
    const open = this.expect('{')
    const saved = this.noLambda
    this.noLambda = 0
    const mark = this.p
    const count = this.errors.length
    let params = null
    try {
      const list = []
      while (!this.is('->')) {
        const start = this.tok
        if (this.accept('(')) { const names = []; while (!this.is(')')) { const name = this.ident(); if (this.accept(':')) this.type(); names.push({ name: name.v, s: name.s, e: name.e }); if (!this.accept(',')) break } this.expect(')'); list.push({ names }) } else { const name = this.ident(); list.push({ name: name.v, s: start.s, e: name.e, type: this.accept(':') ? this.type() : null }) }
        if (!this.accept(',')) break
      }
      if (!this.accept('->')) throw new SyntaxStop('')
      params = list
    } catch (error) { if (!(error instanceof SyntaxStop)) throw error; this.p = mark; this.errors.length = count }
    const body = this.statements()
    this.noLambda = saved
    if (!this.accept('}')) this.errors.push({ s: open.s, e: open.e, message: 'Ta klamra „{” nie ma zamykającej.' })
    return this.node('lambda', open, { params, body: { k: 'block', body, s: open.s, e: this.toks[this.p - 1].e, line: positionAt(this.starts, open.s).line } })
  }
  template(token) {
    const parts = token.v.map((part) => {
      if (typeof part === 'string') return part
      const inner = new Parser(this.text, this.starts, this.errors, part.from, part.to)
      if (inner.tok.t === 'eof') { this.errors.push({ s: part.from - 2, e: part.to + 1, message: 'Puste wyrażenie ${} w tekście.' }); return '' }
      try { const node = inner.tok.v === 'this' && inner.peek().t === 'eof' ? (inner.next(), inner.node('this', part.from, {})) : inner.expression(); if (inner.tok.t !== 'eof') inner.fail(`Nieoczekiwany fragment ${inner.describe()} w tekście.`); return node } catch (error) { if (!(error instanceof SyntaxStop)) throw error; return '' }
    })
    return this.node('str', token, { parts, raw: token.raw })
  }
  primary() {
    const token = this.tok
    if (token.t === 'num') {
      this.next()
      let value
      if (token.kind === 'Int' || token.kind === 'Long') { value = BigInt(token.v); let kind = token.kind; if (kind === 'Int' && value > 2147483647n) kind = value === 2147483648n ? 'Int' : 'Long'; return this.node('num', token, { kind, value: kind === 'Int' ? Number(value) : value }) }
      return this.node('num', token, { kind: token.kind, value: Number(token.v) })
    }
    if (token.t === 'str') { this.next(); return this.template(token) }
    if (token.t === 'char') { this.next(); return this.node('char', token, { value: token.v }) }
    if (token.t === 'id') { this.next(); return this.node('name', token, { name: token.v }) }
    if (token.t === 'kw') switch (token.v) {
      case 'true': case 'false': this.next(); return this.node('bool', token, { value: token.v === 'true' })
      case 'null': this.next(); return this.node('null', token)
      case 'this': { this.next(); const label = this.is('@') && this.tok.s === token.e ? (this.next(), this.ident().v) : null; return this.node('this', token, { label }) }
      case 'super': { this.next(); if (this.is('<')) this.typeArgs(); if (this.is('@') && this.tok.s === token.e) { this.next(); this.ident() } return this.node('super', token) }
      case 'if': { this.next(); this.expect('(', 'nawiasu „(” z warunkiem'); const cond = this.inParens(() => this.expression()); this.expect(')'); if (this.is(';')) this.next(); const then = this.is('else') ? null : this.body(); const mark = this.p; this.semis(); let other = null; if (this.accept('else')) other = this.body(); else this.p = mark; return this.node('if', token, { cond, then, other }) }
      case 'when': return this.when()
      case 'try': { this.next(); const body = this.block(); const catches = []; while (this.isId('catch')) { const start = this.next(); this.expect('('); const name = this.ident(); this.expect(':'); const type = this.type(); this.expect(')'); catches.push(this.node('catch', start, { name: name.v, nameS: name.s, nameE: name.e, type, body: this.block() })) } const final = this.isId('finally') ? (this.next(), this.block()) : null; if (!catches.length && !final) this.fail('Po bloku try musi stać catch albo finally.'); return this.node('try', token, { body, catches, final }) }
      case 'throw': { this.next(); const value = this.expression(); return this.node('throw', token, { value }) }
      case 'return': { this.next(); const label = this.label(token); const value = this.tok.nl || this.is('}') || this.is(')') || this.is(';') || this.is(',') || this.is('else') || this.tok.t === 'eof' ? null : this.expression(); return this.node('return', token, { label, value }) }
      case 'break': case 'continue': this.next(); return this.node(token.v, token, { label: this.label(token) })
      case 'object': { this.next(); const node = this.node('object', token, { supers: [], members: [], mods: [], kind: 'object', name: '', entries: [] }); if (this.accept(':')) node.supers = this.supers(); this.classBody(node, false); node.e = this.toks[this.p - 1].e; return node }
      case 'fun': { this.next(); const params = this.params(); const type = this.accept(':') ? this.type() : null; const body = this.is('{') ? this.block() : null; const expr = !body && this.accept('=') ? this.expression() : null; return this.node('anonFun', token, { params, type, body, expr }) }
      default:
    }
    if (token.t === 'op') {
      if (token.v === '(') { this.next(); const value = this.inParens(() => this.expression()); this.expect(')'); return this.node('paren', token, { value }) }
      if (token.v === '{') return this.lambda()
      if (token.v === '::') { this.next(); const name = this.ident(); return this.node('ref', token, { obj: null, name: name.v, nameS: name.s, nameE: name.e }) }
      if (token.v === '[') this.fail('Listę w Kotlinie tworzy listOf(…), a nie nawias kwadratowy.')
    }
    return this.fail(`Oczekiwano wyrażenia, a jest ${this.describe()}.`)
  }
  inParens(run) { const saved = this.noLambda; this.noLambda = 0; const value = run(); this.noLambda = saved; return value }
  label(token) { if (this.is('@') && this.tok.s === token.e) { this.next(); return this.ident().v } return null }
  when() {
    const start = this.next()
    let subject = null
    let binding = null
    if (this.accept('(')) { if (this.is('val')) { this.next(); const name = this.ident(); binding = { name: name.v, s: name.s, e: name.e }; if (this.accept(':')) this.type(); this.expect('=') } subject = this.inParens(() => this.expression()); this.expect(')') }
    const open = this.expect('{')
    const branches = []
    const saved = this.noLambda
    this.noLambda = 0
    this.semis()
    while (!this.is('}') && this.tok.t !== 'eof') {
      const before = this.p
      this.guarded(() => {
        const at = this.tok
        let conds = null
        if (this.is('else')) this.next(); else {
          conds = []
          do {
            if (this.is('->')) break
            const from = this.tok
            const negate = this.is('!') && ['in', 'is'].includes(this.peek().v) ? Boolean(this.next()) : false
            if (this.accept('in')) conds.push(this.node('whenIn', from, { negate, range: this.binary(5) })); else if (this.accept('is')) conds.push(this.node('whenIs', from, { negate, type: this.type() })); else conds.push(this.expression())
          } while (this.accept(','))
        }
        this.expect('->')
        const body = this.body()
        branches.push(this.node('branch', at, { conds, body }))
      }, true)
      this.semis()
      if (this.p === before && !this.is('}')) this.next()
    }
    this.noLambda = saved
    if (!this.accept('}')) this.errors.push({ s: open.s, e: open.e, message: 'Ta klamra „{” nie ma zamykającej.' })
    return this.node('when', start, { subject, binding, branches })
  }
}
const negate = (value) => -value

// Przechodzi przez wszystkie węzły drzewa.
// Pomijane są też pola, w których interpreter i analiza zapamiętują swoje wyniki.
const SKIP = new Set(['text', 'starts', 'info', 'checkInfo', 'inferred', 'inferredBy', 'path', 'konst'])
export function walk(node, visit, parent = null) {
  if (!node || typeof node !== 'object') return
  if (Array.isArray(node)) { for (const entry of node) walk(entry, visit, parent); return }
  if (node.k && visit(node, parent) === false) return
  for (const key of Object.keys(node)) { const value = node[key]; if (value && typeof value === 'object' && !SKIP.has(key)) walk(value, visit, node.k ? node : parent) }
}
