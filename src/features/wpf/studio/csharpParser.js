// Parser podzbioru C# używany przez WPF Studio: analizę błędów, IntelliSense i symulację w przeglądarce.
// Każdy węzeł ma: k (rodzaj), s i e (pozycje w tekście) oraz line (numer linii od 1).

const RESERVED = new Set(('abstract as base bool break byte case catch char checked class const continue decimal default delegate do double else enum event explicit extern false finally fixed float for foreach goto if implicit in int interface internal is lock long namespace new null object operator out override params private protected public readonly ref return sbyte sealed short sizeof stackalloc static string struct switch this throw true try typeof uint ulong unchecked unsafe ushort using virtual void volatile while').split(' '))
export const PREDEFINED = new Set('bool byte char decimal double float int long object sbyte short string uint ulong ushort void'.split(' '))
const MODIFIERS = new Set('public private protected internal static readonly const virtual override abstract sealed partial async extern new unsafe volatile required event'.split(' '))
const OPERATORS = ['??=', '<<=', '...', '=>', '==', '!=', '<=', '>=', '&&', '||', '??', '?.', '?[', '++', '--', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '->', '::', '..', '<<',
  '{', '}', '(', ')', '[', ']', ';', ',', '.', ':', '?', '+', '-', '*', '/', '%', '=', '<', '>', '!', '~', '&', '|', '^', '@', '$', '#']
const ESCAPES = { n: '\n', t: '\t', r: '\r', 0: '\0', '\\': '\\', '"': '"', "'": "'", a: '\x07', b: '\b', f: '\f', v: '\v' }

export class CsSyntaxError extends Error {
  constructor(code, message, s, e) { super(message); this.code = code; this.s = s; this.e = e }
}

function unescapeText(text) {
  return text.replace(/\\(u[0-9a-fA-F]{4}|x[0-9a-fA-F]{1,4}|[\s\S])/g, (_, code) => code.length > 1 ? String.fromCharCode(parseInt(code.slice(1), 16)) : ESCAPES[code] ?? code)
}

export function lineStartsOf(text) {
  const starts = [0]
  for (let index = text.indexOf('\n'); index !== -1; index = text.indexOf('\n', index + 1)) starts.push(index + 1)
  return starts
}

export function positionAt(starts, offset) {
  let low = 0
  let high = starts.length - 1
  while (low < high) {
    const middle = (low + high + 1) >> 1
    if (starts[middle] <= offset) low = middle
    else high = middle - 1
  }
  return { line: low + 1, column: offset - starts[low] + 1 }
}

function tokenize(text, from, to, starts, errors) {
  const tokens = []
  let i = from
  const push = (t, v, s, extra) => tokens.push({ t, v, s, e: i, line: positionAt(starts, s).line, ...extra })
  const error = (code, message, s, e) => errors.push({ code, message, s, e: Math.max(e, s + 1) })
  while (i < to) {
    const c = text[i]
    if (/\s|﻿/.test(c)) { i += 1; continue }
    if (c === '/' && text[i + 1] === '/') { while (i < to && text[i] !== '\n') i += 1; continue }
    if (c === '/' && text[i + 1] === '*') {
      const end = text.indexOf('*/', i + 2)
      if (end === -1) { error('CS1035', 'Nie znaleziono końca komentarza „*/”.', i, to); i = to } else i = end + 2
      continue
    }
    if (c === '#' && /(^|\n)\s*$/.test(text.slice(Math.max(from, i - 80), i))) { while (i < to && text[i] !== '\n') i += 1; continue }
    const s = i
    if (/[A-Za-z_À-￿]/.test(c) || (c === '@' && /[A-Za-z_]/.test(text[i + 1] || ''))) {
      const escaped = c === '@'
      if (escaped) i += 1
      const start = i
      while (i < to && /[\wÀ-￿]/.test(text[i])) i += 1
      const word = text.slice(start, i)
      push(!escaped && RESERVED.has(word) ? 'kw' : 'id', word, s)
      continue
    }
    if (/\d/.test(c) || (c === '.' && /\d/.test(text[i + 1] || ''))) {
      const match = /^(?:0[xX][\da-fA-F_]+|0[bB][01_]+|(?:\d[\d_]*)?(?:\.\d[\d_]*)?(?:[eE][+-]?\d+)?)([fFdDmM]|[uU]?[lL]?[uU]?)/.exec(text.slice(i, Math.min(to, i + 60)))
      i += match[0].length
      const suffix = match[1].toLowerCase()
      const body = match[0].slice(0, match[0].length - match[1].length).replace(/_/g, '')
      const hex = /^0[xXbB]/.test(body)
      const value = Number(body)
      const type = suffix === 'f' ? 'float' : suffix === 'd' ? 'double' : suffix === 'm' ? 'decimal' : suffix.includes('l') ? 'long' : !hex && /[.eE]/.test(body) ? 'double' : value > 2147483647 ? 'long' : 'int'
      push('num', value, s, { type, scale: type === 'decimal' ? (body.split('.')[1] || '').length : undefined })
      continue
    }
    if (c === "'") {
      const match = /^'((?:\\(?:u[0-9a-fA-F]{4}|x[0-9a-fA-F]{1,4}|.))|[^'\\\n])'/.exec(text.slice(i, i + 12))
      if (match) { i += match[0].length; push('char', unescapeText(match[1]).charCodeAt(0), s); continue }
      while (i < to && text[i] !== '\n' && text[i] !== ';' && !(i > s && text[i] === "'")) i += 1
      if (text[i] === "'") i += 1
      error('CS1012', 'Literał znakowy może zawierać tylko jeden znak. Dla tekstu użyj cudzysłowu.', s, i)
      push('char', 63, s)
      continue
    }
    const stringStart = /^(?:\$@|@\$|\$|@)?"/.exec(text.slice(i, i + 3))
    if (stringStart) {
      const prefix = stringStart[0]
      const interpolated = prefix.includes('$')
      const verbatim = prefix.includes('@')
      i += prefix.length
      if (!verbatim && text.startsWith('""', i)) {
        if (text[i + 2] !== undefined && text.slice(i - 1, i + 2) === '"""') {
          const end = text.indexOf('"""', i + 2)
          if (end !== -1 && end < to) {
            let raw = text.slice(i + 2, end)
            if (raw.includes('\n')) {
              const lines = raw.replace(/\r/g, '').split('\n').slice(1)
              const indent = lines.pop().length
              raw = lines.map((line) => line.slice(indent)).join('\n')
            }
            i = end + 3
            push('str', raw, s)
            continue
          }
        }
      }
      const parts = []
      let chunk = ''
      let closed = false
      const flush = () => { if (chunk) parts.push(verbatim ? chunk : unescapeText(chunk)); chunk = '' }
      while (i < to) {
        const ch = text[i]
        if (verbatim && ch === '"' && text[i + 1] === '"') { chunk += '"'; i += 2; continue }
        if (ch === '"') { i += 1; closed = true; break }
        if (!verbatim && ch === '\n') break
        if (!verbatim && ch === '\\') { chunk += ch + (text[i + 1] ?? ''); i += 2; continue }
        if (interpolated && (ch === '{' || ch === '}') && text[i + 1] === ch) { chunk += ch; i += 2; continue }
        if (interpolated && ch === '{') {
          flush()
          const start = i + 1
          let depth = 0
          let colon = -1
          let comma = -1
          i += 1
          while (i < to) {
            const inner = text[i]
            if (inner === '"' || inner === "'") {
              const quote = inner
              i += 1
              while (i < to && text[i] !== quote && text[i] !== '\n') i += text[i] === '\\' ? 2 : 1
            } else if ('([{'.includes(inner)) depth += 1
            else if (inner === '}' && depth === 0) break
            else if (')]}'.includes(inner)) depth -= 1
            else if (inner === ':' && depth === 0 && colon === -1) { colon = i; while (i < to && text[i] !== '}') i += 1; break }
            else if (inner === ',' && depth === 0 && comma === -1) comma = i
            i += 1
          }
          const end = comma !== -1 ? comma : colon !== -1 ? colon : i
          if (!text.slice(start, end).trim()) error('CS1733', 'Oczekiwano wyrażenia w nawiasach { }.', start - 1, i + 1)
          else parts.push({ from: start, to: end, align: comma !== -1 ? Number(text.slice(comma + 1, colon !== -1 ? colon : i)) || 0 : 0, format: colon !== -1 ? text.slice(colon + 1, i) : '' })
          i += 1
          continue
        }
        chunk += ch
        i += 1
      }
      flush()
      if (!closed) error('CS1010', 'Brak zamykającego cudzysłowu w tekście.', s, i)
      if (interpolated) push('interp', parts, s)
      else push('str', parts.join(''), s)
      continue
    }
    const operator = OPERATORS.find((entry) => text.startsWith(entry, i))
    if (!operator) { i += 1; error('CS1056', `Nieoczekiwany znak „${c}”.`, s, i); continue }
    // „a ?.5 : b” to operator warunkowy, a nie ?.
    const op = operator === '?.' && /\d/.test(text[i + 2] || '') ? '?' : operator
    i += op.length
    push('op', op, s)
  }
  tokens.push({ t: 'eof', v: '<koniec pliku>', s: Math.min(to, text.length), e: Math.min(to, text.length), line: positionAt(starts, Math.max(0, to - 1)).line })
  return tokens
}

const BINARY = [['??'], ['||'], ['&&'], ['|'], ['^'], ['&'], ['==', '!='], ['<', '>', '<=', '>=', 'is', 'as'], ['<<', '>>'], ['+', '-'], ['*', '/', '%']]
const ASSIGNMENTS = new Set(['=', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '??=', '<<=', '>>='])

class Parser {
  constructor(text, from, to, starts, errors) {
    this.text = text
    this.starts = starts
    this.errors = errors
    this.tokens = tokenize(text, from, to, starts, errors)
    this.p = 0
  }

  get tok() { return this.tokens[this.p] }
  peek(offset = 1) { return this.tokens[Math.min(this.p + offset, this.tokens.length - 1)] }
  is(value, offset = 0) { const token = this.peek(offset); return (token.t === 'op' || token.t === 'kw') && token.v === value }
  word(value, offset = 0) { const token = this.peek(offset); return (token.t === 'id' || token.t === 'kw') && token.v === value }
  next() { const token = this.tok; if (this.p < this.tokens.length - 1) this.p += 1; return token }
  eat(value) { if (this.is(value)) { this.next(); return true } return false }
  fail(code, message, token = this.tok) { throw new CsSyntaxError(code, message, token.s, Math.max(token.e, token.s + 1)) }
  previousEnd() { return this.p > 0 ? this.tokens[this.p - 1].e : 0 }

  expect(value) {
    if (this.is(value)) return this.next()
    const end = this.previousEnd()
    if (value === ';' && (this.is('}') || this.tok.t === 'eof' || positionAt(this.starts, Math.max(0, end - 1)).line < this.tok.line)) {
      this.errors.push({ code: 'CS1002', message: 'Oczekiwano „;”.', s: Math.max(0, end - 1), e: Math.max(1, end) })
      return this.tok
    }
    // Brak klamry na końcu pliku nie może odrzucić całej klasy — podpowiedzi muszą działać podczas pisania.
    if (value === '}' && this.tok.t === 'eof') {
      if (!this.errors.some((error) => error.code === 'CS1513')) this.errors.push({ code: 'CS1513', message: 'Oczekiwano „}”.', s: Math.max(0, end - 1), e: Math.max(1, end) })
      return this.tok
    }
    const codes = { ';': 'CS1002', ')': 'CS1026', '}': 'CS1513', '{': 'CS1514', ']': 'CS1003' }
    throw new CsSyntaxError(codes[value] || 'CS1003', `Oczekiwano „${value}”.`, Math.max(0, end - 1), Math.max(1, end))
  }

  identifier() {
    if (this.tok.t === 'id') return this.next()
    return this.fail('CS1001', this.tok.t === 'kw' ? `Oczekiwano nazwy, a „${this.tok.v}” to słowo kluczowe.` : 'Oczekiwano nazwy (identyfikatora).')
  }

  node(k, start, props) { return { k, s: start.s, e: this.previousEnd(), line: start.line, ...props } }

  attempt(callback) {
    const position = this.p
    const errorCount = this.errors.length
    try {
      const result = callback()
      if (result) return result
    } catch (error) { if (!(error instanceof CsSyntaxError)) throw error }
    this.p = position
    this.errors.length = errorCount
    return null
  }

  // --- typy ---
  type() {
    const start = this.tok
    let name
    let args = []
    if (this.eat('(')) {
      const items = []
      do { items.push({ type: this.type(), name: this.tok.t === 'id' ? this.next().v : '' }) } while (this.eat(','))
      this.expect(')')
      name = 'ValueTuple'
      args = items.map((item) => item.type)
      args.names = items.map((item) => item.name)
    } else if (start.t === 'kw' && PREDEFINED.has(start.v)) name = this.next().v
    else {
      name = this.identifier().v
      if (this.is('<')) args = this.typeArguments()
      while (this.is('.') || this.is('::')) {
        this.next()
        name = this.identifier().v
        if (this.is('<')) args = this.typeArguments()
      }
    }
    let type = this.node('type', start, { name, args })
    while (true) {
      if (this.is('?') && !this.is('?', 1)) { this.next(); type = { ...type, nullable: true, e: this.previousEnd() }; continue }
      if (this.is('[') && (this.is(']', 1) || this.is(',', 1))) {
        this.next()
        let rank = 1
        while (this.eat(',')) rank += 1
        this.expect(']')
        type = this.node('type', start, { name: 'Array', args: [type], rank })
        continue
      }
      return type
    }
  }

  typeArguments() {
    this.expect('<')
    const args = []
    if (!this.is('>')) do { args.push(this.type()) } while (this.eat(','))
    this.expect('>')
    return args
  }

  // --- wyrażenia ---
  expression() {
    const start = this.tok
    const lambda = this.lambda()
    if (lambda) return lambda
    const left = this.conditional()
    if (this.tok.t === 'op' && ASSIGNMENTS.has(this.tok.v)) {
      const op = this.next().v
      const right = this.expression()
      if (!['name', 'member', 'index', 'tuple', 'declaration'].includes(left.k)) this.errors.push({ code: 'CS0131', message: 'Po lewej stronie przypisania musi być zmienna, właściwość lub indeksator.', s: left.s, e: left.e })
      return this.node('assign', start, { op, left, right })
    }
    return left
  }

  lambda() {
    const start = this.tok
    const position = this.p
    const isAsync = this.word('async') && (this.is('(', 1) || (this.peek().t === 'id' && this.is('=>', 2)))
    if (isAsync) this.next()
    let params = null
    if (this.tok.t === 'id' && this.is('=>', 1)) params = [{ name: this.next().v }]
    else if (this.is('(')) {
      let depth = 0
      let offset = 0
      do {
        const token = this.peek(offset)
        if (token.t === 'eof') break
        if (this.is('(', offset)) depth += 1
        if (this.is(')', offset)) depth -= 1
        offset += 1
      } while (depth > 0)
      if (this.is('=>', offset)) {
        this.next()
        params = []
        if (!this.is(')')) do {
          if (this.is('ref') || this.is('out')) this.next()
          if (this.tok.t === 'id' && (this.is(',', 1) || this.is(')', 1))) params.push({ name: this.next().v })
          else { const type = this.type(); params.push({ type, name: this.identifier().v }) }
        } while (this.eat(','))
        this.expect(')')
      }
    }
    if (!params) { this.p = position; return null }
    this.expect('=>')
    const body = this.is('{') ? this.block() : this.expression()
    return this.node('lambda', start, { params, body, isAsync })
  }

  conditional() {
    const start = this.tok
    const test = this.binary(0)
    if (!this.is('?')) return test
    this.next()
    const yes = this.expression()
    this.expect(':')
    const no = this.expression()
    return this.node('cond', start, { test, yes, no })
  }

  binary(level) {
    if (level === BINARY.length) return this.unary()
    const start = this.tok
    let left = this.binary(level + 1)
    while (true) {
      const token = this.tok
      let op = token.t === 'op' || token.t === 'kw' ? token.v : ''
      if (op === '>' && this.is('>', 1) && this.peek().s === token.e) op = '>>'
      if (!BINARY[level].includes(op)) {
        if (level === 7 && token.t === 'id' && token.v === 'switch') break
        break
      }
      if (op === '>' && this.is('>=', 1) && this.peek().s === token.e) break
      this.next()
      if (op === '>>') this.next()
      if (op === 'is') left = this.node('is', start, { left, pattern: this.pattern() })
      else if (op === 'as') left = this.node('as', start, { left, type: this.type() })
      else {
        const right = op === '??' ? (this.is('throw') ? this.unary() : this.binary(level)) : this.binary(level + 1)
        left = this.node('bin', start, { op, left, right })
      }
    }
    return left
  }

  pattern() {
    const start = this.tok
    let left = this.patternUnit()
    while (this.word('or') || this.word('and')) {
      const op = this.next().v
      left = this.node('pattern', start, { kind: op, left, right: this.patternUnit() })
    }
    return left
  }

  patternUnit() {
    const start = this.tok
    if (this.word('not')) { this.next(); return this.node('pattern', start, { kind: 'not', inner: this.patternUnit() }) }
    if (this.tok.t === 'id' && this.tok.v === '_') { this.next(); return this.node('pattern', start, { kind: 'any' }) }
    if (['<', '>', '<=', '>='].includes(this.tok.v) && this.tok.t === 'op') { const op = this.next().v; return this.node('pattern', start, { kind: 'relation', op, value: this.binary(8) }) }
    if (this.is('(')) { this.next(); const inner = this.pattern(); this.expect(')'); return inner }
    if (this.is('null') || this.is('true') || this.is('false') || ['num', 'str', 'char'].includes(start.t) || this.is('-')) return this.node('pattern', start, { kind: 'const', value: this.binary(8) })
    if (this.is('{')) return this.propertyPattern(start, null)
    if (this.word('var')) { this.next(); return this.node('pattern', start, { kind: 'type', type: null, name: this.identifier().v }) }
    const type = this.type()
    if (this.is('{')) return this.propertyPattern(start, type)
    const name = this.tok.t === 'id' && !['or', 'and', 'when'].includes(this.tok.v) ? this.next().v : ''
    const source = this.text.slice(start.s, this.previousEnd())
    return this.node('pattern', start, { kind: 'type', type, name, source, dotted: source.includes('.') ? this.sub(start.s, type.e) : null })
  }

  propertyPattern(start, type) {
    this.expect('{')
    const fields = []
    while (!this.is('}')) {
      const name = this.identifier().v
      this.expect(':')
      fields.push({ name, pattern: this.pattern() })
      if (!this.eat(',')) break
    }
    this.expect('}')
    const name = this.tok.t === 'id' && !['or', 'and', 'when'].includes(this.tok.v) ? this.next().v : ''
    return this.node('pattern', start, { kind: 'props', type, fields, name })
  }

  sub(from, to) { return new Parser(this.text, from, to, this.starts, this.errors).expression() }

  unary() {
    const start = this.tok
    if (start.t === 'op' && ['!', '-', '+', '~', '++', '--'].includes(start.v)) {
      this.next()
      const value = this.unary()
      return this.node(start.v === '++' || start.v === '--' ? 'update' : 'unary', start, { op: start.v, value, prefix: true })
    }
    if (this.is('^')) { this.next(); return this.node('fromEnd', start, { value: this.unary() }) }
    if (this.word('await') && start.t === 'id' && !this.is('=', 1) && !this.is(';', 1)) { this.next(); return this.node('await', start, { value: this.unary() }) }
    if (this.is('throw')) { this.next(); return this.node('throwExpr', start, { value: this.expression() }) }
    if (this.is('(')) {
      const cast = this.attempt(() => {
        this.next()
        const type = this.type()
        if (!this.eat(')')) return null
        const token = this.tok
        const predefined = PREDEFINED.has(type.name) || type.name === 'Array' || type.nullable
        const operand = ['id', 'num', 'str', 'char', 'interp'].includes(token.t) || this.is('(') || this.is('!') || this.is('~') || (token.t === 'kw' && !['is', 'as'].includes(token.v))
        return operand || (predefined && (this.is('-') || this.is('+'))) ? type : null
      })
      if (cast) return this.node('cast', start, { type: cast, value: this.unary() })
    }
    return this.postfix(this.primary())
  }

  arguments(close) {
    const args = []
    if (!this.is(close)) do {
      const start = this.tok
      let name = ''
      if (this.tok.t === 'id' && this.is(':', 1) && !this.is(':', 2)) { name = this.next().v; this.next() }
      if (this.is('out') || this.is('ref') || this.is('in')) {
        const mode = this.next().v
        const declaration = this.attempt(() => {
          const type = this.type()
          const id = this.identifier().v
          return this.is(',') || this.is(')') ? this.node('declaration', start, { type, name: id }) : null
        })
        args.push({ name, mode, value: declaration || this.expression() })
      } else args.push({ name, value: this.expression() })
    } while (this.eat(','))
    this.expect(close)
    return args
  }

  postfix(initial) {
    let left = initial
    const start = { s: initial.s, line: initial.line }
    while (true) {
      const token = this.tok
      if (this.is('.') || this.is('?.')) {
        this.next()
        const name = this.identifier()
        const typeArgs = this.is('<') ? this.attempt(() => { const list = this.typeArguments(); return this.is('(') ? list : null }) : null
        left = this.node('member', start, { left, name: name.v, ns: name.s, line: name.line, typeArgs, optional: token.v === '?.' })
      } else if (this.is('(')) {
        this.next()
        left = this.node('call', start, { callee: left, args: this.arguments(')'), line: left.line })
      } else if (this.is('[') || this.is('?[')) {
        this.next()
        left = this.node('index', start, { left, args: this.arguments(']'), optional: token.v === '?[' })
      } else if ((this.is('++') || this.is('--'))) {
        this.next()
        left = this.node('update', start, { op: token.v, value: left, prefix: false })
      } else if (this.is('!') && (this.is('.', 1) || this.is(';', 1) || this.is(')', 1) || this.is(',', 1) || this.is('[', 1))) this.next()
      else if (this.word('switch') && token.t === 'kw' && this.is('{', 1)) {
        this.next(); this.next()
        const arms = []
        while (!this.is('}')) {
          const armStart = this.tok
          const pattern = this.pattern()
          let guard = null
          if (this.word('when')) { this.next(); guard = this.expression() }
          this.expect('=>')
          arms.push(this.node('arm', armStart, { pattern, guard, value: this.expression() }))
          if (!this.eat(',')) break
        }
        this.expect('}')
        left = this.node('switchExpr', start, { value: left, arms })
      } else if (token.t === 'id' && token.v === 'with' && this.is('{', 1)) {
        this.next()
        left = this.node('with', start, { value: left, init: this.initializer() })
      } else return left
    }
  }

  initializer() {
    const start = this.next()
    const items = []
    while (!this.is('}') && this.tok.t !== 'eof') {
      const itemStart = this.tok
      if (this.tok.t === 'id' && this.is('=', 1)) {
        const name = this.next().v
        this.next()
        items.push(this.node('init', itemStart, { name, value: this.is('{') ? this.initializer() : this.expression() }))
      } else if (this.is('[')) {
        this.next()
        const key = this.expression()
        this.expect(']')
        this.expect('=')
        items.push(this.node('initIndex', itemStart, { key, value: this.expression() }))
      } else if (this.is('{')) items.push(this.initializer())
      else items.push(this.expression())
      if (!this.eat(',')) break
    }
    this.expect('}')
    return this.node('initializer', start, { items })
  }

  primary() {
    const token = this.tok
    const start = token
    if (token.t === 'num') { this.next(); return this.node('num', start, { value: token.v, type: token.type, scale: token.scale }) }
    if (token.t === 'str') { this.next(); return this.node('str', start, { value: token.v }) }
    if (token.t === 'char') { this.next(); return this.node('char', start, { value: token.v }) }
    if (token.t === 'interp') {
      this.next()
      return this.node('interp', start, { parts: token.v.map((part) => typeof part === 'string' ? part : { value: this.sub(part.from, part.to), align: part.align, format: part.format }) })
    }
    if (token.t === 'id') {
      this.next()
      const typeArgs = this.is('<') ? this.attempt(() => { const list = this.typeArguments(); return this.is('(') || this.is('.') ? list : null }) : null
      return this.node('name', start, { name: token.v, typeArgs })
    }
    if (token.t === 'kw') {
      if (PREDEFINED.has(token.v)) { this.next(); return this.node('name', start, { name: token.v, predefined: true }) }
      if (['true', 'false', 'null', 'this', 'base'].includes(token.v)) { this.next(); return this.node(token.v === 'true' || token.v === 'false' ? 'bool' : token.v, start, { value: token.v === 'true' }) }
      if (token.v === 'typeof') { this.next(); this.expect('('); const type = this.type(); this.expect(')'); return this.node('typeof', start, { type }) }
      if (token.v === 'default') {
        this.next()
        let type = null
        if (this.eat('(')) { type = this.type(); this.expect(')') }
        return this.node('default', start, { type })
      }
      if (token.v === 'checked' || token.v === 'unchecked') { this.next(); this.expect('('); const value = this.expression(); this.expect(')'); return value }
      if (token.v === 'new') return this.creation()
    }
    if (this.is('(')) {
      this.next()
      const items = [this.expression()]
      while (this.eat(',')) items.push(this.expression())
      this.expect(')')
      return items.length > 1 ? this.node('tuple', start, { items }) : { ...items[0], s: start.s, e: this.previousEnd(), parenthesized: true }
    }
    if (this.is('[')) {
      this.next()
      const items = []
      while (!this.is(']') && this.tok.t !== 'eof') { if (this.eat('..')) items.push({ k: 'spread', value: this.expression() }); else items.push(this.expression()); if (!this.eat(',')) break }
      this.expect(']')
      return this.node('collection', start, { items })
    }
    if (token.t === 'eof' || [';', ')', '}', ']', ','].includes(token.v)) {
      const end = this.previousEnd()
      throw new CsSyntaxError('CS1525', `Brakuje wyrażenia przed „${token.v}”.`, Math.max(0, end - 1), Math.max(end, 1))
    }
    return this.fail('CS1525', `Nieprawidłowe wyrażenie: „${token.v}”.`)
  }

  creation() {
    const start = this.next()
    if (this.is('{')) return this.node('anonymous', start, { init: this.anonymousMembers() })
    if (this.is('(')) {
      this.next()
      const args = this.arguments(')')
      return this.node('new', start, { type: null, args, init: this.is('{') ? this.initializer() : null })
    }
    if (this.is('[')) {
      this.next()
      this.expect(']')
      return this.node('newArray', start, { type: null, sizes: [], init: this.initializer() })
    }
    const typeStart = this.tok
    let name
    let args = []
    if (this.tok.t === 'kw' && PREDEFINED.has(this.tok.v)) name = this.next().v
    else {
      name = this.identifier().v
      if (this.is('<')) args = this.typeArguments()
      while (this.eat('.')) { name = this.identifier().v; if (this.is('<')) args = this.typeArguments() }
    }
    const type = this.node('type', typeStart, { name, args })
    if (this.is('[')) {
      this.next()
      const sizes = []
      let rank = 1
      if (!this.is(']') && !this.is(',')) sizes.push(this.expression())
      while (this.eat(',')) { rank += 1; if (!this.is(']') && !this.is(',')) sizes.push(this.expression()) }
      this.expect(']')
      let element = type
      while (this.is('[') && this.is(']', 1)) { this.next(); this.next(); element = { ...element, k: 'type', name: 'Array', args: [element] } }
      return this.node('newArray', start, { type: element, sizes, rank, init: this.is('{') ? this.initializer() : null })
    }
    const callArgs = this.eat('(') ? this.arguments(')') : null
    if (!callArgs && !this.is('{')) this.expect('(')
    return this.node('new', start, { type, args: callArgs || [], init: this.is('{') ? this.initializer() : null })
  }

  anonymousMembers() {
    this.expect('{')
    const items = []
    while (!this.is('}')) {
      if (this.tok.t === 'id' && this.is('=', 1)) { const name = this.next().v; this.next(); items.push({ name, value: this.expression() }) }
      else { const value = this.expression(); items.push({ name: value.name, value }) }
      if (!this.eat(',')) break
    }
    this.expect('}')
    return items
  }

  // --- instrukcje ---
  synchronize() {
    let depth = 0
    while (this.tok.t !== 'eof') {
      if (this.is(';') && depth === 0) { this.next(); return }
      if (this.is('{')) depth += 1
      if (this.is('}')) { if (depth === 0) return; depth -= 1; if (depth === 0) { this.next(); return } }
      this.next()
    }
  }

  // Po brakującym średniku wystarczy przejść dalej od bieżącego tokenu.
  recover(error) {
    if (!(error instanceof CsSyntaxError)) throw error
    this.errors.push({ code: error.code, message: error.message, s: error.s, e: error.e })
    if (error.code === 'CS1002' && this.tok.line > positionAt(this.starts, Math.max(0, this.previousEnd() - 1)).line) return
    this.synchronize()
  }

  block() {
    const start = this.expect('{')
    const body = []
    while (!this.is('}') && this.tok.t !== 'eof') {
      const position = this.p
      try { body.push(this.statement()) } catch (error) { this.recover(error) }
      if (this.p === position) this.next()
    }
    this.expect('}')
    return this.node('block', start, { body, endLine: this.tokens[this.p - 1].line })
  }

  localDeclaration() {
    const start = this.tok
    if (this.word('var') && this.is('(', 1)) {
      this.next(); this.next()
      const names = []
      do { names.push(this.identifier().v) } while (this.eat(','))
      this.expect(')')
      this.expect('=')
      return this.node('deconstruct', start, { names, value: this.expression() })
    }
    const isConst = this.is('const')
    if (isConst) this.next()
    const type = this.attempt(() => {
      const parsed = this.type()
      return this.tok.t === 'id' && (['=', ';', ',', ')'].some((value) => this.is(value, 1)) || this.peek().t === 'eof' || (this.peek().line > this.tok.line && !this.is('.', 1) && !this.is('(', 1) && !this.is('{', 1) && !this.is('<', 1))) ? parsed : null
    })
    if (!type) return null
    const items = []
    do {
      const nameToken = this.identifier()
      items.push({ name: nameToken.v, s: nameToken.s, e: nameToken.e, init: this.eat('=') ? (this.is('{') ? this.initializer() : this.expression()) : null })
    } while (this.eat(','))
    return this.node('local', start, { type, items, isConst })
  }

  statement() {
    const start = this.tok
    if (this.is('{')) return this.block()
    if (this.is(';')) { this.next(); return this.node('empty', start, {}) }
    if (start.t === 'kw') switch (start.v) {
      case 'if': {
        this.next(); this.expect('(')
        const test = this.expression()
        this.expect(')')
        const yes = this.statement()
        const no = this.is('else') ? (this.next(), this.statement()) : null
        return this.node('if', start, { test, yes, no })
      }
      case 'while': { this.next(); this.expect('('); const test = this.expression(); this.expect(')'); return this.node('while', start, { test, body: this.statement() }) }
      case 'do': {
        this.next()
        const body = this.statement()
        this.expect('while'); this.expect('(')
        const test = this.expression()
        this.expect(')'); this.expect(';')
        return this.node('do', start, { test, body })
      }
      case 'for': {
        this.next(); this.expect('(')
        const init = []
        if (!this.is(';')) { const local = this.localDeclaration(); if (local) init.push(local); else do { init.push(this.expression()) } while (this.eat(',')) }
        this.expect(';')
        const test = this.is(';') ? null : this.expression()
        this.expect(';')
        const step = []
        if (!this.is(')')) do { step.push(this.expression()) } while (this.eat(','))
        this.expect(')')
        return this.node('for', start, { init, test, step, body: this.statement() })
      }
      case 'foreach': {
        this.next(); this.expect('(')
        let names = null
        let type = null
        let name = ''
        if ((this.word('var') && this.is('(', 1))) { this.next(); this.next(); names = []; do { if (this.peek().t === 'id') this.type(); names.push(this.identifier().v) } while (this.eat(',')); this.expect(')') }
        else if (this.is('(')) { this.next(); names = []; do { this.type(); names.push(this.identifier().v) } while (this.eat(',')); this.expect(')') }
        else { type = this.type(); name = this.identifier().v }
        this.expect('in')
        const source = this.expression()
        this.expect(')')
        return this.node('foreach', start, { type, name, names, source, body: this.statement() })
      }
      case 'return': { this.next(); const value = this.is(';') ? null : this.expression(); this.expect(';'); return this.node('return', start, { value }) }
      case 'break': this.next(); this.expect(';'); return this.node('break', start, {})
      case 'continue': this.next(); this.expect(';'); return this.node('continue', start, {})
      case 'throw': { this.next(); const value = this.is(';') ? null : this.expression(); this.expect(';'); return this.node('throw', start, { value }) }
      case 'switch': {
        this.next(); this.expect('(')
        const value = this.expression()
        this.expect(')'); this.expect('{')
        const sections = []
        while (!this.is('}') && this.tok.t !== 'eof') {
          const labels = []
          while (this.is('case') || (this.is('default') && this.is(':', 1))) {
            if (this.next().v === 'default') labels.push({ any: true })
            else { const pattern = this.pattern(); const guard = this.word('when') ? (this.next(), this.expression()) : null; labels.push({ pattern, guard }) }
            this.expect(':')
          }
          if (!labels.length) this.fail('CS1513', 'W instrukcji switch oczekiwano „case” lub „default”.')
          const body = []
          while (!this.is('case') && !(this.is('default') && this.is(':', 1)) && !this.is('}') && this.tok.t !== 'eof') {
            const position = this.p
            try { body.push(this.statement()) } catch (error) { this.recover(error) }
            if (this.p === position) this.next()
          }
          sections.push({ labels, body })
        }
        this.expect('}')
        return this.node('switch', start, { value, sections })
      }
      case 'try': {
        this.next()
        const body = this.block()
        const catches = []
        while (this.is('catch')) {
          const catchStart = this.next()
          let type = null
          let name = ''
          let guard = null
          if (this.eat('(')) { type = this.type(); if (this.tok.t === 'id') name = this.next().v; this.expect(')') }
          if (this.word('when')) { this.next(); this.expect('('); guard = this.expression(); this.expect(')') }
          catches.push(this.node('catch', catchStart, { type, name, guard, body: this.block() }))
        }
        const final = this.is('finally') ? (this.next(), this.block()) : null
        if (!catches.length && !final) this.errors.push({ code: 'CS1524', message: 'Po bloku try oczekiwano catch lub finally.', s: start.s, e: start.e })
        return this.node('try', start, { body, catches, final })
      }
      case 'using': {
        this.next()
        if (this.eat('(')) {
          const resource = this.localDeclaration() || this.expression()
          this.expect(')')
          return this.node('using', start, { resource, body: this.statement() })
        }
        const resource = this.localDeclaration()
        if (!resource) this.fail('CS1003', 'Oczekiwano deklaracji po using.')
        this.expect(';')
        return resource
      }
      case 'lock': { this.next(); this.expect('('); this.expression(); this.expect(')'); return this.statement() }
      case 'else': this.fail('CS8641', 'Instrukcja else musi występować po if.')
    }
    if (this.is('static') || this.word('async') || (this.tok.t === 'id' || PREDEFINED.has(this.tok.v) || this.is('('))) {
      const local = this.attempt(() => {
        const modifiers = []
        while (this.is('static') || this.word('async')) modifiers.push(this.next().v)
        const returnType = this.type()
        if (this.tok.t !== 'id' || !(this.is('(', 1) || this.is('<', 1))) return null
        const name = this.next().v
        if (this.is('<')) this.typeArguments()
        const params = this.parameters()
        if (!this.is('{') && !this.is('=>')) return null
        return { modifiers, returnType, name, params }
      })
      if (local) return this.node('function', start, { ...local, ...this.methodBody() })
    }
    const declaration = this.localDeclaration()
    if (declaration) { this.expect(';'); return { ...declaration, e: this.previousEnd() } }
    const value = this.expression()
    if (!['assign', 'call', 'update', 'await', 'new', 'throwExpr'].includes(value.k) && !(value.k === 'member' && value.optional)) this.errors.push({ code: 'CS0201', message: 'Jako instrukcji można użyć tylko przypisania, wywołania, inkrementacji, await lub new.', s: value.s, e: value.e })
    this.expect(';')
    return this.node('expr', start, { value })
  }

  // --- deklaracje ---
  parameters() {
    this.expect('(')
    const params = []
    if (!this.is(')')) do {
      const caller = this.is('[') && this.word('CallerMemberName', 1)
      this.attributes()
      const start = this.tok
      let mode = ''
      while (['ref', 'out', 'in', 'params', 'this'].some((value) => this.is(value))) mode = this.next().v
      const type = this.type()
      const name = this.identifier().v
      params.push(this.node('param', start, { mode, type, name, caller, init: this.eat('=') ? this.expression() : null }))
    } while (this.eat(','))
    this.expect(')')
    return params
  }

  methodBody() {
    if (this.is('=>')) { this.next(); const body = this.expression(); this.expect(';'); return { body, arrow: true } }
    if (this.is(';')) { this.next(); return { body: null } }
    return { body: this.block() }
  }

  attributes() {
    while (this.is('[') ) {
      let depth = 0
      do { if (this.is('[')) depth += 1; if (this.is(']')) depth -= 1; this.next() } while (depth > 0 && this.tok.t !== 'eof')
    }
  }

  member(owner) {
    this.attributes()
    const start = this.tok
    const modifiers = []
    while (MODIFIERS.has(this.tok.v) && (this.tok.t === 'kw' || this.tok.t === 'id') && !(this.tok.t === 'id' && (this.is('(', 1) || this.is('=', 1) || this.is(';', 1)))) modifiers.push(this.next().v)
    if (['class', 'struct', 'interface', 'enum', 'delegate'].some((value) => this.is(value)) || (this.word('record') && (this.peek().t === 'id' || this.is('class', 1) || this.is('struct', 1)))) return this.typeDeclaration(start, modifiers)
    if (this.is('~')) { this.next(); this.identifier(); this.parameters(); this.methodBody(); return null }
    if (this.tok.t === 'id' && this.is('(', 1)) {
      const name = this.next()
      const params = this.parameters()
      let chain = null
      if (this.eat(':')) { const kind = this.next().v; this.expect('('); chain = { kind, args: this.arguments(')') } }
      if (name.v !== owner) this.errors.push({ code: 'CS1520', message: `Metoda „${name.v}” musi mieć typ zwracany, np. void.`, s: name.s, e: name.e })
      return this.node('ctor', start, { modifiers, name: name.v, ns: name.s, params, chain, ...this.methodBody() })
    }
    const type = this.type()
    if (this.is('operator')) {
      this.next()
      const op = this.next().v
      const params = this.parameters()
      return this.node('method', start, { modifiers, type, name: `op_${op}`, ns: start.s, params, ...this.methodBody() })
    }
    if (this.is('this') && this.is('[', 1)) {
      this.next(); this.next()
      const paramType = this.type()
      const params = [{ k: 'param', type: paramType, name: this.identifier().v, mode: '' }]
      this.expect(']')
      return this.node('prop', start, { modifiers, type, name: 'this[]', ns: start.s, params, ...this.accessors() })
    }
    let name = this.identifier()
    while (this.eat('.')) name = this.identifier()
    if (this.is('(') || this.is('<')) {
      let typeParams = []
      if (this.is('<')) typeParams = this.typeArguments().map((entry) => entry.name)
      const params = this.parameters()
      this.constraints()
      return this.node('method', start, { modifiers, type, name: name.v, ns: name.s, typeParams, params, ...this.methodBody() })
    }
    if (this.is('{') || this.is('=>')) return this.node('prop', start, { modifiers, type, name: name.v, ns: name.s, ...this.accessors() })
    const items = [{ name: name.v, s: name.s, init: this.eat('=') ? (this.is('{') ? this.initializer() : this.expression()) : null }]
    while (this.eat(',')) { const extra = this.identifier(); items.push({ name: extra.v, s: extra.s, init: this.eat('=') ? this.expression() : null }) }
    this.expect(';')
    return this.node('field', start, { modifiers, type, items, isEvent: modifiers.includes('event') })
  }

  accessors() {
    if (this.is('=>')) { this.next(); const value = this.expression(); this.expect(';'); return { get: { body: value, arrow: true }, set: null, auto: false } }
    this.expect('{')
    const result = { get: null, set: null, auto: false }
    while (!this.is('}') && this.tok.t !== 'eof') {
      const modifiers = []
      while (MODIFIERS.has(this.tok.v)) modifiers.push(this.next().v)
      const name = this.identifier()
      if (!['get', 'set', 'init', 'add', 'remove'].includes(name.v)) this.fail('CS1014', 'Oczekiwano akcesora get lub set.', name)
      const key = name.v === 'get' ? 'get' : 'set'
      if (this.eat(';')) { result.auto = true; result[key] = { auto: true, modifiers } }
      else result[key] = { modifiers, ...this.methodBody() }
    }
    this.expect('}')
    if (this.eat('=')) { result.init = this.expression(); this.expect(';') }
    return result
  }

  constraints() { while (this.word('where')) { this.next(); this.identifier(); this.expect(':'); do { if (this.is('new')) { this.next(); this.expect('('); this.expect(')') } else if (this.is('class') || this.is('struct')) this.next(); else this.type() } while (this.eat(',')) } }

  typeDeclaration(start, modifiers) {
    let kind = this.next().v
    if (kind === 'record' && (this.is('class') || this.is('struct'))) this.next()
    if (kind === 'delegate') { this.type(); const name = this.identifier(); if (this.is('<')) this.typeArguments(); this.parameters(); this.expect(';'); return this.node('class', start, { kind, name: name.v, ns: name.s, modifiers, bases: [], members: [] }) }
    const name = this.identifier()
    if (kind === 'enum') {
      if (this.eat(':')) this.type()
      this.expect('{')
      const values = []
      while (!this.is('}')) { this.attributes(); const entry = this.identifier(); values.push({ name: entry.v, value: this.eat('=') ? this.expression() : null }); if (!this.eat(',')) break }
      this.expect('}')
      this.eat(';')
      return this.node('enum', start, { name: name.v, ns: name.s, modifiers, values })
    }
    const typeParams = this.is('<') ? this.typeArguments().map((entry) => entry.name) : []
    const primary = this.is('(') ? this.parameters() : null
    const bases = []
    let baseArgs = null
    if (this.eat(':')) do { bases.push(this.type()); if (this.eat('(')) baseArgs = this.arguments(')') } while (this.eat(','))
    this.constraints()
    const members = []
    if (!(kind === 'record' && this.eat(';'))) {
      this.expect('{')
      while (!this.is('}') && this.tok.t !== 'eof') {
        const position = this.p
        try { const member = this.member(name.v); if (member) members.push(member) } catch (error) { this.recover(error); if (this.is(';')) this.next() }
        if (this.p === position) this.next()
      }
      this.expect('}')
      this.eat(';')
    }
    return this.node('class', start, { kind, name: name.v, ns: name.s, ne: name.e, modifiers, typeParams, primary, bases, baseArgs, members })
  }

  unit() {
    const result = { usings: [], types: [], namespace: '', loose: [] }
    const scan = (inside) => {
      while (this.tok.t !== 'eof' && !(inside && this.is('}'))) {
        const position = this.p
        try {
          this.attributes()
          if (this.word('global')) this.next()
          if (this.is('using')) {
            const start = this.next()
            this.eat('static')
            const from = this.tok.s
            if (this.tok.t === 'id' && this.is('=', 1)) { this.next(); this.next() }
            this.type()
            result.usings.push(this.node('usingDirective', start, { name: this.text.slice(from, this.previousEnd()) }))
            this.expect(';')
          } else if (this.is('namespace')) {
            this.next()
            const from = this.tok.s
            this.type()
            result.namespace = this.text.slice(from, this.previousEnd())
            if (this.eat('{')) { scan(true); this.expect('}') } else this.expect(';')
          } else {
            const member = this.member('')
            if (member?.k === 'class' || member?.k === 'enum') result.types.push(member)
            else if (member) result.loose.push(member)
          }
        } catch (error) { this.recover(error); if (this.is('}') && !inside) this.next() }
        if (this.p === position) this.next()
      }
    }
    scan(false)
    return result
  }
}

export function parseCSharp(text) {
  const errors = []
  const starts = lineStartsOf(text)
  const unit = new Parser(text, 0, text.length, starts, errors).unit()
  for (const member of unit.loose) errors.push({ code: 'CS0116', message: 'Metody i pola muszą znajdować się wewnątrz klasy.', s: member.s, e: Math.min(member.e, member.s + 40) })
  return { ...unit, starts, errors: errors.map((error) => ({ ...error, ...positionAt(starts, error.s), end: positionAt(starts, error.e) })).sort((a, b) => a.s - b.s) }
}

export function parseExpression(text) {
  const errors = []
  const parser = new Parser(text, 0, text.length, lineStartsOf(text), errors)
  const value = parser.expression()
  if (parser.tok.t !== 'eof') parser.fail('CS1002', `Nieoczekiwany fragment „${parser.tok.v}”.`)
  if (errors.length) throw new CsSyntaxError(errors[0].code, errors[0].message, errors[0].s, errors[0].e)
  return value
}
