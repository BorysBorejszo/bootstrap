// Reprezentacja wartości C# w symulacji. int to zwykła liczba JS, pozostałe typy liczbowe to Num.
export class Num { constructor(v, t, scale) { this.v = v; this.t = t; if (t === 'decimal') this.scale = scale } }
export class Char { constructor(c) { this.c = c } }
export class EnumValue { constructor(type, name, value) { this.type = type; this.name = name; this.value = value } }
export class TypeRef { constructor(name, info = null, args = []) { this.name = name; this.info = info; this.args = args } }
export class NamespaceRef { constructor(path) { this.path = path } }
export class CsObject { constructor(cls) { this.cls = cls; this.f = Object.create(null); this.native = null } }
// Struktury i małe obiekty biblioteki (Thickness, SolidColorBrush, DateTime…).
export class Native { constructor(type, f) { this.type = type; this.f = f } }
export class Delegate { constructor(run, name = 'lambda', target = null, key = null) { this.run = run; this.name = name; this.target = target; this.key = key } }
export class Multicast { constructor(list) { this.list = list } }
export class CsTuple { constructor(items, names = []) { this.items = items; this.names = names } }
export class CsList {
  constructor(kind, a, element = null) { this.kind = kind; this.a = a; this.element = element; this.listeners = null }
  changed() { if (this.listeners) for (const listener of [...this.listeners]) listener() }
}
export class CsGrid { constructor(dims, a, element) { this.dims = dims; this.a = a; this.element = element } }
export class CsDict {
  constructor() { this.m = new Map() }
  get(key) { return this.m.get(keyOf(key))?.[1] }
  has(key) { return this.m.has(keyOf(key)) }
  set(key, value) { this.m.set(keyOf(key), [key, value]) }
  delete(key) { return this.m.delete(keyOf(key)) }
}
export class CsTask {
  constructor() { this.done = false; this.error = null; this.value = null; this.waiters = [] }
  finish(value, error = null) { if (this.done) return; this.done = true; this.value = value; this.error = error; for (const waiter of this.waiters) waiter() }
  then(callback) { if (this.done) callback(); else this.waiters.push(callback) }
}

const ids = new WeakMap()
let nextId = 1
export function identity(object) { if (!ids.has(object)) ids.set(object, nextId++); return ids.get(object) }

export function keyOf(value) {
  if (value === null || value === undefined) return 'null'
  if (typeof value === 'string') return `s${value}`
  if (typeof value === 'number') return `n${value}`
  if (typeof value === 'boolean') return `b${value}`
  if (value instanceof Num) return `n${value.v}`
  if (value instanceof Char) return `c${value.c}`
  if (value instanceof EnumValue) return `e${value.type}.${value.value}`
  if (value instanceof Native) return `v${value.type}${JSON.stringify(value.f)}`
  if (value instanceof CsTuple) return `t${value.items.map(keyOf).join('|')}`
  if (value instanceof CsObject && value.cls.decl.kind === 'record') return `r${value.cls.name}${Object.values(value.f).map((cell) => keyOf(cell.v)).join('|')}`
  return `o${identity(value)}`
}

export const NUMERIC = { byte: 1, sbyte: 1, short: 1, ushort: 1, int: 2, uint: 3, long: 4, ulong: 5, float: 6, double: 7, decimal: 8 }
export const isNumber = (value) => typeof value === 'number' || value instanceof Num
export const isNumeric = (value) => isNumber(value) || value instanceof Char
export const raw = (value) => typeof value === 'number' ? value : value instanceof Num ? value.v : value instanceof Char ? value.c : value instanceof EnumValue ? value.value : Number(value)
export const numberType = (value) => value instanceof Num ? value.t : 'int'
const scaleOf = (value) => value instanceof Num && value.t === 'decimal' ? value.scale ?? 0 : 0

export function num(value, type, scale) {
  switch (type) {
    case 'int': return Math.trunc(value) | 0
    case 'byte': return new Num(Math.trunc(value) & 255, type)
    case 'sbyte': return new Num((Math.trunc(value) << 24) >> 24, type)
    case 'short': return new Num((Math.trunc(value) << 16) >> 16, type)
    case 'ushort': return new Num(Math.trunc(value) & 65535, type)
    case 'uint': return new Num(Math.trunc(value) >>> 0, type)
    case 'float': return new Num(Math.fround(value), type)
    case 'double': return new Num(value, type)
    case 'decimal': { const v = Number(value.toPrecision(15)); return new Num(v, type, scale ?? Math.min(28, (String(v).split('.')[1] || '').length)) }
    default: return new Num(Math.trunc(value), type)
  }
}
export const dbl = (value) => new Num(value, 'double')

export function arithmetic(op, a, b, fail) {
  const ta = numberType(a)
  const tb = numberType(b)
  let type = NUMERIC[ta] >= NUMERIC[tb] ? ta : tb
  if (NUMERIC[type] < 2) type = 'int'
  const x = raw(a)
  const y = raw(b)
  switch (op) {
    case '+': return num(x + y, type, Math.max(scaleOf(a), scaleOf(b)))
    case '-': return num(x - y, type, Math.max(scaleOf(a), scaleOf(b)))
    case '*': return type === 'int' ? Math.imul(x, y) : num(x * y, type, scaleOf(a) + scaleOf(b))
    case '/':
      if (y === 0 && type !== 'double' && type !== 'float') fail('DivideByZeroException', 'Attempted to divide by zero.')
      return num(x / y, type)
    case '%':
      if (y === 0 && type !== 'double' && type !== 'float') fail('DivideByZeroException', 'Attempted to divide by zero.')
      return num(x % y, type)
    case '&': return num(type === 'int' ? x & y : Number(BigInt(x) & BigInt(y)), type)
    case '|': return num(type === 'int' ? x | y : Number(BigInt(x) | BigInt(y)), type)
    case '^': return num(type === 'int' ? x ^ y : Number(BigInt(x) ^ BigInt(y)), type)
    case '<<': return num(type === 'int' ? x << y : x * 2 ** y, type)
    case '>>': return num(type === 'int' ? x >> y : Math.floor(x / 2 ** y), type)
    default: throw new Error(`Nieznany operator ${op}`)
  }
}

// --- formatowanie; polska kultura, tak jak na polskim Windowsie ---
const group = (digits, separator) => digits.replace(/\B(?=(\d{3})+(?!\d))/g, separator)

// Zaokrąglanie dziesiętne „od zera” na zapisie tekstowym, bez błędu binarnego toFixed.
export function fixed(value, digits) {
  const negative = value < 0
  const shifted = Math.round(Number(`${Math.abs(value)}e${digits}`.replace(/e([+-]?\d+)e(\d+)/, (_, a, b) => `e${Number(a) + Number(b)}`)))
  const text = Number.isFinite(shifted) && shifted < 1e21 ? String(shifted).padStart(digits + 1, '0') : Math.abs(value).toFixed(digits).replace('.', '')
  const result = digits ? `${text.slice(0, -digits)}.${text.slice(-digits)}` : text
  return negative && /[1-9]/.test(result) ? `-${result}` : result
}

function plainNumber(value) {
  const v = raw(value)
  const type = numberType(value)
  if (Number.isNaN(v)) return 'NaN'
  if (!Number.isFinite(v)) return v > 0 ? '∞' : '-∞'
  if (type === 'decimal') return value.scale ? fixed(v, value.scale) : String(v)
  let text = String(v)
  if (type === 'float') for (let digits = 1; digits < 10; digits += 1) { const short = Number(v.toPrecision(digits)); if (Math.fround(short) === v) { text = String(short); break } }
  if ((type === 'double' || type === 'float') && v !== 0) {
    const limit = type === 'double' ? 1e15 : 1e7
    if (Math.abs(v) >= limit || Math.abs(v) < 1e-4) {
      const [mantissa, exponent] = Number(text).toExponential().split('e')
      return `${mantissa}E${exponent[0]}${exponent.slice(1).padStart(2, '0')}`
    }
  }
  return text
}

export function formatNumber(value, format = '', invariant = false) {
  const decimal = invariant ? '.' : ','
  const thousands = invariant ? ',' : '\u00A0'
  if (!format) return plainNumber(value).replace('.', decimal)
  const v = raw(value)
  const standard = /^([A-Za-z])(\d*)$/.exec(format)
  if (standard) {
    const kind = standard[1].toUpperCase()
    const digits = standard[2] === '' ? null : Number(standard[2])
    const parts = (number, count) => { const [whole, fraction] = fixed(Math.abs(number), count).split('.'); return [whole, fraction ? decimal + fraction : ''] }
    const sign = (text) => v < 0 && /[1-9]/.test(text) ? `-${text}` : text
    if (kind === 'F') return sign(parts(v, digits ?? 2).join(''))
    if (kind === 'N') { const [whole, fraction] = parts(v, digits ?? 2); return sign(group(whole, thousands) + fraction) }
    if (kind === 'C') { const [whole, fraction] = parts(v, digits ?? 2); return sign(invariant ? `¤${group(whole, thousands)}${fraction}` : `${group(whole, thousands)}${fraction} zł`) }
    if (kind === 'P') { const [whole, fraction] = parts(v * 100, digits ?? 2); return sign(`${group(whole, thousands)}${fraction}${invariant ? ' ' : ''}%`) }
    if (kind === 'D') return sign(String(Math.abs(v)).padStart(digits ?? 0, '0'))
    if (kind === 'X') { const text = (v < 0 ? v >>> 0 : v).toString(16).padStart(digits ?? 0, '0'); return standard[1] === 'X' ? text.toUpperCase() : text }
    if (kind === 'E') { const [m, e] = v.toExponential(digits ?? 6).split('e'); return `${m.replace('.', decimal)}E${e[0]}${e.slice(1).padStart(3, '0')}` }
    if (kind === 'G' || kind === 'R') return digits ? String(Number(v.toPrecision(digits))).replace('.', decimal) : plainNumber(value).replace('.', decimal)
  }
  const section = format.split(';')
  const pattern = v < 0 && section[1] ? section[1] : v === 0 && section[2] ? section[2] : section[0]
  const core = /[0#][0#,.]*/.exec(pattern)
  if (!core) return pattern.replace(/['"\\]/g, '')
  const percent = pattern.includes('%')
  const [whole, fraction = ''] = core[0].split('.')
  const required = (fraction.match(/0/g) || []).length
  let [integer, decimals = ''] = fixed(Math.abs(percent ? v * 100 : v), fraction.length).split('.')
  while (decimals.length > required && decimals.endsWith('0')) decimals = decimals.slice(0, -1)
  const minimum = (whole.match(/0/g) || []).length
  integer = integer.replace(/^0+/, '').padStart(minimum, '0')
  if (whole.includes(',')) integer = group(integer, thousands)
  const body = integer + (decimals ? decimal + decimals : '')
  return (v < 0 && !section[1] && /[1-9]/.test(body) ? '-' : '') + pattern.slice(0, core.index).replace(/['"\\]/g, '') + body + pattern.slice(core.index + core[0].length).replace(/['"\\]/g, '')
}

export function parseNumber(text, type, invariant = false) {
  if (text === null || text === undefined) return null
  let value = String(text).trim().replace(/[\u00A0\u202F]/g, ' ')
  const integer = !['double', 'float', 'decimal'].includes(type)
  if (integer) { if (!/^[+-]?\d+$/.test(value)) return null }
  else {
    // W polskiej kulturze kropka nie jest separatorem dziesiętnym — dokładnie jak na polskim Windowsie.
    value = invariant ? value.replace(/,/g, '') : value.includes('.') ? '?' : value.replace(/ /g, '').replace(',', '.')
    if (!/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(value)) return null
  }
  const number = Number(value)
  const limits = { int: [-2147483648, 2147483647], byte: [0, 255], short: [-32768, 32767], uint: [0, 4294967295], ushort: [0, 65535], sbyte: [-128, 127], ulong: [0, 18446744073709551615] }[type]
  if (limits && (number < limits[0] || number > limits[1])) return undefined
  return num(number, type, type === 'decimal' ? (value.split('.')[1] || '').length : undefined)
}

const MONTHS = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia']
const MONTHS_NOMINATIVE = ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień']
const DAYS = ['niedziela', 'poniedziałek', 'wtorek', 'środa', 'czwartek', 'piątek', 'sobota']
export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

// DateTime trzyma czas lokalny jako milisekundy „udające” UTC, żeby nie zależeć od zmian czasu.
export function formatDate(ms, format = 'G') {
  const date = new Date(ms)
  const two = (value) => String(value).padStart(2, '0')
  const standard = { d: 'dd.MM.yyyy', D: 'dddd, d MMMM yyyy', t: 'HH:mm', T: 'HH:mm:ss', g: 'dd.MM.yyyy HH:mm', G: 'dd.MM.yyyy HH:mm:ss', f: 'dddd, d MMMM yyyy HH:mm', F: 'dddd, d MMMM yyyy HH:mm:ss', s: "yyyy-MM-dd'T'HH:mm:ss", M: 'd MMMM', Y: 'MMMM yyyy' }
  const pattern = standard[format || 'G'] || format
  const day = /(^|[^d])d{1,2}([^d]|$)/.test(pattern)
  return pattern.replace(/'([^']*)'|"([^"]*)"|\\(.)|y{4}|yy|M{1,4}|d{1,4}|H{1,2}|h{1,2}|m{1,2}|s{1,2}|f{1,7}/g, (token, single, double, escaped) => {
    if (single !== undefined) return single
    if (double !== undefined) return double
    if (escaped !== undefined) return escaped
    switch (token) {
      case 'yyyy': return String(date.getUTCFullYear()).padStart(4, '0')
      case 'yy': return two(date.getUTCFullYear() % 100)
      case 'MMMM': return (day ? MONTHS : MONTHS_NOMINATIVE)[date.getUTCMonth()]
      case 'MMM': return ['sty', 'lut', 'mar', 'kwi', 'maj', 'cze', 'lip', 'sie', 'wrz', 'paź', 'lis', 'gru'][date.getUTCMonth()]
      case 'MM': return two(date.getUTCMonth() + 1)
      case 'M': return String(date.getUTCMonth() + 1)
      case 'dddd': return DAYS[date.getUTCDay()]
      case 'ddd': return ['niedz.', 'pon.', 'wt.', 'śr.', 'czw.', 'pt.', 'sob.'][date.getUTCDay()]
      case 'dd': return two(date.getUTCDate())
      case 'd': return String(date.getUTCDate())
      case 'HH': return two(date.getUTCHours())
      case 'H': return String(date.getUTCHours())
      case 'hh': return two(date.getUTCHours() % 12 || 12)
      case 'h': return String(date.getUTCHours() % 12 || 12)
      case 'mm': return two(date.getUTCMinutes())
      case 'm': return String(date.getUTCMinutes())
      case 'ss': return two(date.getUTCSeconds())
      case 's': return String(date.getUTCSeconds())
      default: return String(date.getUTCMilliseconds()).padStart(3, '0').padEnd(7, '0').slice(0, token.length)
    }
  })
}

export function formatSpan(ms, format = '') {
  const total = Math.abs(ms)
  const pad = (value, size = 2) => String(value).padStart(size, '0')
  const days = Math.floor(total / 864e5)
  const hours = Math.floor(total / 36e5) % 24
  const minutes = Math.floor(total / 6e4) % 60
  const seconds = Math.floor(total / 1000) % 60
  const millis = Math.floor(total % 1000)
  if (format && !['c', 'g', 'G', 't', 'T'].includes(format)) return format.replace(/\\(.)|'([^']*)'|d+|h+|m+|s+|f+/g, (token, escaped, quoted) => escaped ?? quoted ?? ({ d: pad(days, token.length), h: pad(hours, token.length), m: pad(minutes, token.length), s: pad(seconds, token.length), f: pad(millis, 3).padEnd(7, '0').slice(0, token.length) })[token[0]])
  return `${ms < 0 ? '-' : ''}${days ? `${days}.` : ''}${pad(hours)}:${pad(minutes)}:${pad(seconds)}${millis ? `.${pad(millis, 3)}0000` : ''}`
}
export const dateNow = () => { const now = new Date(); return now.getTime() - now.getTimezoneOffset() * 6e4 }
export const dateOf = (ms) => new Native('DateTime', { ms })
export const spanOf = (ms) => new Native('TimeSpan', { ms })

export function parseDate(text) {
  const match = /^\s*(?:(\d{1,2})[.\-/](\d{1,2})[.\-/](\d{4})|(\d{4})-(\d{1,2})-(\d{1,2}))(?:[T\s]+(\d{1,2}):(\d{2})(?::(\d{2}))?)?\s*$/.exec(text ?? '')
  if (!match) return null
  const [year, month, day] = match[4] ? [match[4], match[5], match[6]].map(Number) : [match[3], match[2], match[1]].map(Number)
  const ms = Date.UTC(year, month - 1, day, Number(match[7] || 0), Number(match[8] || 0), Number(match[9] || 0))
  const date = new Date(ms)
  return date.getUTCMonth() === month - 1 && date.getUTCDate() === day ? dateOf(ms) : null
}
