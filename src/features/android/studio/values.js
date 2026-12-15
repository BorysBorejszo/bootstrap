// Wartości Kotlina w JS: Int to number, Long to BigInt, String to string, a Double, Float i Char mają własne klasy, żeby 5 i 5.0 się nie myliły.
export class Dbl { constructor(v, float = false) { this.v = v; this.float = float } }
export class Chr { constructor(c) { this.c = c } }
export class KList { constructor(a, mutable = false, kind = '') { this.a = a; this.mutable = mutable; this.kind = kind } }
export class KArray { constructor(a, type = 'Array') { this.a = a; this.type = type } }
export class KSet { constructor(mutable = false) { this.m = new Map(); this.mutable = mutable } }
export class KMap { constructor(mutable = false) { this.m = new Map(); this.mutable = mutable } }
export class KEntry { constructor(key, value, map = null) { this.key = key; this.value = value; this.map = map } }
export class KRange { constructor(from, to, step = 1, type = 'Int', plain = true) { this.from = from; this.to = to; this.step = step; this.type = type; this.plain = plain } }
export class KFun { constructor(data) { Object.assign(this, data) } }
export class Obj { constructor(cls) { this.cls = cls; this.f = {}; this.n = {} } }
export class ClassRef { constructor(cls) { this.cls = cls } }
export class Builder { constructor(s = '') { this.s = s } }
// Wyjątek Kotlina przechodzący przez kod JS.
export class KtThrow extends Error { constructor(value) { super(''); this.value = value } get message() { return this.value?.n?.message ?? '' } }
export const UNIT = Object.freeze({ unit: true })
export const UNSET = Object.freeze({ unset: true })

export const dbl = (v) => new Dbl(v)
export const flt = (v) => new Dbl(Math.fround(v), true)
export const chr = (c) => new Chr(c)
export const num = (value) => typeof value === 'number' ? value : typeof value === 'bigint' ? Number(value) : value instanceof Dbl ? value.v : value instanceof Chr ? value.c.charCodeAt(0) : Number(value)
export const isNumber = (value) => typeof value === 'number' || typeof value === 'bigint' || value instanceof Dbl
export const toInt = (value) => { if (typeof value === 'bigint') return Number(BigInt.asIntN(32, value)); if (value instanceof Dbl) { const { v } = value; return Number.isNaN(v) ? 0 : v >= 2147483647 ? 2147483647 : v <= -2147483648 ? -2147483648 : Math.trunc(v) } return num(value) }
export const toLong = (value) => { if (value instanceof Dbl) { const { v } = value; return Number.isNaN(v) ? 0n : v >= 9223372036854775807 ? 9223372036854775807n : v <= -9223372036854775808 ? -9223372036854775808n : BigInt(Math.trunc(v)) } return typeof value === 'bigint' ? value : BigInt(num(value)) }

// Zapis Double i Float taki jak w Javie: 5.0, 1.0E10, 1.0E-5.
export function realText({ v, float }) {
  if (Number.isNaN(v)) return 'NaN'
  if (!Number.isFinite(v)) return v > 0 ? 'Infinity' : '-Infinity'
  if (v === 0) return Object.is(v, -0) ? '-0.0' : '0.0'
  let digits
  if (float) { for (let precision = 1; precision <= 9; precision += 1) { digits = v.toExponential(precision - 1); if (Math.fround(Number(digits)) === v) break }
    // Przy remisie Java wybiera cyfrę parzystą, a toExponential większą.
    const lower = digits.replace(/(\d)(e.*)$/, (_, digit, end) => `${Number(digit) - 1}${end}`); if (/[13579]e/.test(digits) && Math.abs(v) - Math.abs(Number(lower)) === Math.abs(Number(digits)) - Math.abs(v) && Math.fround(Number(lower)) === v) digits = lower
  } else digits = v.toExponential()
  const [, sign, lead, rest = '', exponent] = /^(-?)(\d)(?:\.(\d+))?e([+-]\d+)$/.exec(digits)
  const power = Number(exponent)
  const all = lead + rest
  if (power >= -3 && power < 7) {
    if (power < 0) return `${sign}0.${'0'.repeat(-power - 1)}${all}`
    return `${sign}${all.slice(0, power + 1).padEnd(power + 1, '0')}.${all.slice(power + 1) || '0'}`
  }
  return `${sign}${lead}.${rest || '0'}E${power}`
}

const identities = new WeakMap()
let nextIdentity = 0x1f3a7c
export function identity(value) { if (!identities.has(value)) { identities.set(value, nextIdentity); nextIdentity = (nextIdentity * 31 + 0x2b5d1) & 0xfffffff } return identities.get(value) }
export const stringHash = (text) => { let hash = 0; for (let index = 0; index < text.length; index += 1) hash = (Math.imul(31, hash) + text.charCodeAt(index)) | 0; return hash }

export function* rangeValues(range) {
  const wrap = range.type === 'Char' ? (value) => chr(String.fromCharCode(value)) : range.type === 'Long' ? (value) => BigInt(value) : (value) => value
  if (range.step > 0) for (let value = range.from; value <= range.to; value += range.step) yield wrap(value)
  else for (let value = range.from; value >= range.to; value += range.step) yield wrap(value)
}

// --- String.format ---
export class FormatError extends Error { constructor(type, message) { super(message); this.type = type } }
// Zaokrągla połówki w górę na dokładnym zapisie dziesiętnym, jak java.util.Formatter.
export function fixed(value, digits) {
  const negative = value < 0 || Object.is(value, -0)
  const text = plainDigits(Math.abs(value))
  let [whole, fraction = ''] = text.split('.')
  if (fraction.length <= digits) return `${negative ? '-' : ''}${whole}${digits ? `.${fraction.padEnd(digits, '0')}` : ''}`
  const up = fraction[digits] >= '5'
  let all = BigInt(whole + fraction.slice(0, digits))
  if (up) all += 1n
  const result = all.toString().padStart(digits + 1, '0')
  whole = result.slice(0, result.length - digits)
  return `${negative ? '-' : ''}${whole}${digits ? `.${result.slice(result.length - digits)}` : ''}`
}
function plainDigits(value) { const match = /^(\d)(?:\.(\d+))?e([+-]\d+)$/.exec(value.toExponential()); const digits = match[1] + (match[2] || ''); const power = Number(match[3]); if (power < 0) return `0.${'0'.repeat(-power - 1)}${digits}`; return power + 1 >= digits.length ? digits.padEnd(power + 1, '0') : `${digits.slice(0, power + 1)}.${digits.slice(power + 1)}` }
export const separators = (locale) => /^(pl|cs|sk|uk|ru|fr)/.test(locale) ? { decimal: ',', group: ' ' } : /^(de|es|it|nl)/.test(locale) ? { decimal: ',', group: '.' } : { decimal: '.', group: ',' }
export function format(pattern, args, text, locale = 'en-US') {
  const { decimal, group } = separators(locale)
  let next = 0
  return pattern.replace(/%(?:(\d+)\$)?([-#+ 0,(]*)(\d+)?(?:\.(\d+))?([a-zA-Z%])/g, (token, position, flags, width, precision, type) => {
    if (type === 'n') return '\n'
    if (type === '%') return '%'.padStart(Number(width) || 0)
    const index = position ? Number(position) - 1 : next++
    if (index >= args.length) throw new FormatError('MissingFormatArgumentException', `Format specifier '${token}'`)
    const value = args[index]
    const upper = /[A-Z]/.test(type)
    const wrong = () => { const name = typeof value === 'number' ? 'java.lang.Integer' : typeof value === 'string' ? 'java.lang.String' : typeof value === 'bigint' ? 'java.lang.Long' : value instanceof Dbl ? 'java.lang.Double' : 'java.lang.Object'; throw new FormatError('IllegalFormatConversionException', `${type} != ${name}`) }
    let out
    let numeric = false
    const grouped = (whole) => flags.includes(',') ? whole.replace(/\B(?=(\d{3})+(?!\d))/g, group) : whole
    switch (type.toLowerCase()) {
      case 'd': if (typeof value !== 'number' && typeof value !== 'bigint') { if (value === null) { out = 'null'; break } wrong() } out = grouped(String(value).replace('-', '')); if (value < 0) out = `-${out}`; numeric = true; break
      case 'f': { if (!(value instanceof Dbl)) { if (value === null) { out = 'null'; break } wrong() } if (!Number.isFinite(value.v)) { out = realText(value); break } const [whole, fraction] = fixed(value.v, precision === undefined ? 6 : Number(precision)).replace('-', '').split('.'); out = `${value.v < 0 ? '-' : ''}${grouped(whole)}${fraction ? decimal + fraction : ''}`; numeric = true; break }
      case 'e': if (!(value instanceof Dbl)) wrong(); out = value.v.toExponential(precision === undefined ? 6 : Number(precision)).replace(/e([+-])(\d)$/, 'e$10$2'); numeric = true; break
      case 'x': if (typeof value !== 'number' && typeof value !== 'bigint') wrong(); out = (typeof value === 'number' ? value >>> 0 : BigInt.asUintN(64, value)).toString(16); break
      case 'o': if (typeof value !== 'number') wrong(); out = (value >>> 0).toString(8); break
      case 'c': if (value instanceof Chr) out = value.c; else if (typeof value === 'number') out = String.fromCharCode(value); else wrong(); break
      case 'b': out = value === null ? 'false' : typeof value === 'boolean' ? String(value) : 'true'; break
      case 's': out = text(value); if (precision !== undefined) out = out.slice(0, Number(precision)); break
      default: throw new FormatError('UnknownFormatConversionException', `Conversion = '${type}'`)
    }
    if (numeric && !out.startsWith('-')) { if (flags.includes('+')) out = `+${out}`; else if (flags.includes(' ')) out = ` ${out}` }
    if (upper) out = out.toUpperCase()
    const size = Number(width) || 0
    if (flags.includes('-')) return out.padEnd(size)
    if (flags.includes('0') && type !== 's') { const sign = /^[+-]/.test(out) ? out[0] : ''; return sign + out.slice(sign.length).padStart(size - sign.length, '0') }
    return out.padStart(size)
  })
}
