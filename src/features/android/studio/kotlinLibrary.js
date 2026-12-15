// Biblioteka standardowa Kotlina: działanie funkcji opisanych w apiKotlin.js.
import { Builder, Chr, Dbl, FormatError, KArray, KEntry, KFun, KList, KMap, KRange, KSet, KtThrow, Obj, UNIT, chr, dbl, flt, format, fixed, num, realText, separators, toInt, toLong } from './values.js'

const list = (a, mutable = false) => new KList(a, mutable)
const real = (value) => dbl(value)
const text = (rt, value) => rt.str(value)
const strings = (value) => value instanceof Builder ? value.s : String(value)
const fold = (value, ignore) => ignore ? value.toLowerCase() : value
const truth = (value) => value === true
const random = (rt, source) => source instanceof Obj && source.n.next ? source.n.next : rt.random
const javaPattern = (rt, regex) => regex.n.regex
const groupText = (text2) => text2.replace(/\$(\d)/g, '$$$1')
// Java dzieli inaczej niż JS tylko dla pustych ograniczników, więc wystarczy zwykły podział z limitem.
function splitBy(value, delimiters, ignore, limit) {
  const parts = []
  let start = 0
  const source = fold(value, ignore)
  const marks = delimiters.map((entry) => fold(entry, ignore)).filter((entry) => entry !== '')
  for (let index = 0; index < value.length;) { const mark = marks.find((entry) => source.startsWith(entry, index)); if (mark && !(limit > 0 && parts.length >= limit - 1)) { parts.push(value.slice(start, index)); index += mark.length; start = index } else index += 1 }
  parts.push(value.slice(start))
  return list(parts)
}
const INT = /^[+-]?\d+$/
const REAL = /^\s*[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?[dDfF]?\s*$/
function parseInteger(value, radix = 10) { if (radix === 10 ? !INT.test(value) : !/^[+-]?[0-9a-z]+$/i.test(value)) return null; const number = radix === 10 ? Number(value) : parseInt(value, radix); if (radix !== 10 && [...value.replace(/^[+-]/, '')].some((char) => Number.isNaN(parseInt(char, radix)))) return null; return number > 2147483647 || number < -2147483648 ? null : number || 0 }
const parseReal = (value) => REAL.test(value) ? Number(value.trim().replace(/[dDfF]$/, '')) : /^\s*[+-]?(NaN|Infinity)\s*$/.test(value) ? Number(value) : null
const order = (rt, selector) => new KFun({ params: [1, 2], native: (args) => compareWith(rt, selector, args) })
function* compareWith(rt, selector, [a, b]) { return rt.cmp(yield* rt.call(selector, [a]), yield* rt.call(selector, [b])) }
// Sortowanie przez scalanie jest stabilne jak w Kotlinie i pozwala porównywać kodem ucznia.
function* sortWith(rt, values, compare) {
  if (values.length < 2) return [...values]
  const middle = values.length >> 1
  const left = yield* sortWith(rt, values.slice(0, middle), compare)
  const right = yield* sortWith(rt, values.slice(middle), compare)
  const out = []
  let i = 0
  let j = 0
  while (i < left.length && j < right.length) { if ((yield* compare(left[i], right[j])) <= 0) out.push(left[i++]); else out.push(right[j++]) }
  return [...out, ...left.slice(i), ...right.slice(j)]
}
function* keyed(rt, values, selector, sign = 1) { const pairs = []; for (const value of values) pairs.push([yield* rt.call(selector, [value]), value]); return (yield* sortWith(rt, pairs, function* compare(a, b) { return sign * rt.cmp(a[0], b[0]) })).map((pair) => pair[1]) }
function* comparing(rt, values, comparator) { return yield* sortWith(rt, values, function* compare(a, b) { return num(yield* rt.listener(comparator, 'compare', [a, b])) }) }
function shuffled(rt, values, source) { const out = [...values]; const next = random(rt, source); for (let index = out.length - 1; index > 0; index -= 1) { const other = Math.floor(next() * (index + 1)); [out[index], out[other]] = [out[other], out[index]] } return out }
const changing = (rt, target) => { if (!target.mutable) rt.throw('UnsupportedOperationException', null) }
const unique = (rt, values) => [...rt.set(values).m.values()]
const sum = (rt, values) => values.length ? values.reduce((total, value) => rt.arith('+', total, value)) : 0
const missing = (rt) => rt.throw('NoSuchElementException', 'List is empty.')
const range = (from, to, step, type) => new KRange(from, to, step, type, step === 1)
function* extreme(rt, values, selector, sign) { let best; let key; for (const value of values) { const own = selector ? yield* rt.call(selector, [value]) : value; if (best === undefined || sign * rt.cmp(own, key) > 0) { best = value; key = own } } return [best, key] }

// --- wspólne dla list, zbiorów, tablic, zakresów i tekstów ---
const iterable = {
  *forEach(rt, self, [action]) { if (self instanceof KList) { const { length } = self.a; for (let index = 0; index < self.a.length; index += 1) { yield* rt.call(action, [self.a[index]]); if (self.a.length !== length) { if (index + 1 === self.a.length) break; rt.throw('ConcurrentModificationException', null) } } return UNIT } for (const value of rt.listOf(self)) yield* rt.call(action, [value]); return UNIT },
  *forEachIndexed(rt, self, [action]) { let index = 0; for (const value of [...rt.listOf(self)]) yield* rt.call(action, [index++, value]); return UNIT },
  *onEach(rt, self, [action]) { for (const value of rt.listOf(self)) yield* rt.call(action, [value]); return self },
  *map(rt, self, [transform]) { const out = []; for (const value of rt.listOf(self)) out.push(yield* rt.call(transform, [value])); return list(out, true) },
  *mapIndexed(rt, self, [transform]) { const out = []; let index = 0; for (const value of rt.listOf(self)) out.push(yield* rt.call(transform, [index++, value])); return list(out, true) },
  *mapNotNull(rt, self, [transform]) { const out = []; for (const value of rt.listOf(self)) { const result = yield* rt.call(transform, [value]); if (result !== null) out.push(result) } return list(out, true) },
  *flatMap(rt, self, [transform]) { const out = []; for (const value of rt.listOf(self)) out.push(...rt.listOf(yield* rt.call(transform, [value]))); return list(out, true) },
  flatten: (rt, self) => list(rt.listOf(self).flatMap((value) => rt.listOf(value)), true),
  *filter(rt, self, [predicate]) { const out = []; for (const value of rt.listOf(self)) if (yield* rt.call(predicate, [value])) out.push(value); return list(out, true) },
  *filterNot(rt, self, [predicate]) { const out = []; for (const value of rt.listOf(self)) if (!(yield* rt.call(predicate, [value]))) out.push(value); return list(out, true) },
  *filterIndexed(rt, self, [predicate]) { const out = []; let index = 0; for (const value of rt.listOf(self)) if (yield* rt.call(predicate, [index++, value])) out.push(value); return list(out, true) },
  filterNotNull: (rt, self) => list(rt.listOf(self).filter((value) => value !== null), true),
  filterIsInstance: (rt, self, args, { typeArgs }) => list(rt.listOf(self).filter((value) => value !== null && rt.isType(value, typeArgs[0])), true),
  *any(rt, self, [predicate]) { const values = rt.listOf(self); if (!predicate) return values.length > 0; for (const value of values) if (yield* rt.call(predicate, [value])) return true; return false },
  *all(rt, self, [predicate]) { for (const value of rt.listOf(self)) if (!(yield* rt.call(predicate, [value]))) return false; return true },
  *none(rt, self, [predicate]) { const values = rt.listOf(self); if (!predicate) return values.length === 0; for (const value of values) if (yield* rt.call(predicate, [value])) return false; return true },
  *count(rt, self, [predicate]) { const values = rt.listOf(self); if (!predicate) return values.length; let total = 0; for (const value of values) if (yield* rt.call(predicate, [value])) total += 1; return total },
  *find(rt, self, [predicate]) { for (const value of rt.listOf(self)) if (yield* rt.call(predicate, [value])) return value; return null },
  *findLast(rt, self, [predicate]) { for (const value of [...rt.listOf(self)].reverse()) if (yield* rt.call(predicate, [value])) return value; return null },
  *first(rt, self, [predicate]) { const values = rt.listOf(self); if (!predicate) return values.length ? values[0] : missing(rt); for (const value of values) if (yield* rt.call(predicate, [value])) return value; return rt.throw('NoSuchElementException', 'Collection contains no element matching the predicate.') },
  *firstOrNull(rt, self, [predicate]) { const values = rt.listOf(self); if (!predicate) return values[0] ?? null; for (const value of values) if (yield* rt.call(predicate, [value])) return value; return null },
  *last(rt, self, [predicate]) { const values = rt.listOf(self); if (!predicate) return values.length ? values.at(-1) : missing(rt); for (const value of [...values].reverse()) if (yield* rt.call(predicate, [value])) return value; return rt.throw('NoSuchElementException', 'Collection contains no element matching the predicate.') },
  *lastOrNull(rt, self, [predicate]) { const values = rt.listOf(self); if (!predicate) return values.at(-1) ?? null; for (const value of [...values].reverse()) if (yield* rt.call(predicate, [value])) return value; return null },
  *single(rt, self, [predicate]) { const values = predicate ? (yield* iterable.filter(rt, self, [predicate])).a : rt.listOf(self); if (values.length === 1) return values[0]; return values.length ? rt.throw('IllegalArgumentException', 'List has more than one element.') : missing(rt) },
  singleOrNull: (rt, self) => { const values = rt.listOf(self); return values.length === 1 ? values[0] : null },
  contains: (rt, self, [value]) => rt.contains(self, value),
  *indexOfFirst(rt, self, [predicate]) { const values = rt.listOf(self); for (let index = 0; index < values.length; index += 1) if (yield* rt.call(predicate, [values[index]])) return index; return -1 },
  *indexOfLast(rt, self, [predicate]) { const values = rt.listOf(self); for (let index = values.length - 1; index >= 0; index -= 1) if (yield* rt.call(predicate, [values[index]])) return index; return -1 },
  sum: (rt, self) => { const values = rt.listOf(self); return values.length ? sum(rt, values) : self instanceof KArray && self.type === 'DoubleArray' ? real(0) : self.zero ?? 0 },
  *sumOf(rt, self, [selector]) { let total = null; for (const value of rt.listOf(self)) { const part = yield* rt.call(selector, [value]); total = total === null ? part : rt.arith('+', total, part) } return total ?? (lastKind(selector) === 'Double' ? real(0) : 0) },
  average: (rt, self) => { const values = rt.listOf(self); return real(values.length ? values.reduce((total, value) => total + num(value), 0) / values.length : NaN) },
  *max(rt, self) { const [best] = yield* extreme(rt, rt.listOf(self), null, 1); return best === undefined ? rt.throw('NoSuchElementException', null) : best },
  *min(rt, self) { const [best] = yield* extreme(rt, rt.listOf(self), null, -1); return best === undefined ? rt.throw('NoSuchElementException', null) : best },
  *maxOrNull(rt, self) { return (yield* extreme(rt, rt.listOf(self), null, 1))[0] ?? null },
  *minOrNull(rt, self) { return (yield* extreme(rt, rt.listOf(self), null, -1))[0] ?? null },
  *maxBy(rt, self, [selector]) { const [best] = yield* extreme(rt, rt.listOf(self), selector, 1); return best === undefined ? rt.throw('NoSuchElementException', null) : best },
  *minBy(rt, self, [selector]) { const [best] = yield* extreme(rt, rt.listOf(self), selector, -1); return best === undefined ? rt.throw('NoSuchElementException', null) : best },
  *maxByOrNull(rt, self, [selector]) { return (yield* extreme(rt, rt.listOf(self), selector, 1))[0] ?? null },
  *minByOrNull(rt, self, [selector]) { return (yield* extreme(rt, rt.listOf(self), selector, -1))[0] ?? null },
  *maxOf(rt, self, [selector]) { const [, key] = yield* extreme(rt, rt.listOf(self), selector, 1); return key === undefined ? rt.throw('NoSuchElementException', null) : key },
  *minOf(rt, self, [selector]) { const [, key] = yield* extreme(rt, rt.listOf(self), selector, -1); return key === undefined ? rt.throw('NoSuchElementException', null) : key },
  *sorted(rt, self) { return list(yield* sortWith(rt, rt.listOf(self), function* compare(a, b) { return rt.cmp(a, b) }), true) },
  *sortedDescending(rt, self) { return list(yield* sortWith(rt, rt.listOf(self), function* compare(a, b) { return rt.cmp(b, a) }), true) },
  *sortedBy(rt, self, [selector]) { return list(yield* keyed(rt, rt.listOf(self), selector), true) },
  *sortedByDescending(rt, self, [selector]) { return list(yield* keyed(rt, rt.listOf(self), selector, -1), true) },
  *sortedWith(rt, self, [comparator]) { return list(yield* comparing(rt, rt.listOf(self), comparator), true) },
  reversed: (rt, self) => list([...rt.listOf(self)].reverse(), true),
  shuffled: (rt, self, [source]) => list(shuffled(rt, rt.listOf(self), source), true),
  distinct: (rt, self) => list(unique(rt, rt.listOf(self)), true),
  *distinctBy(rt, self, [selector]) { const seen = new Set(); const out = []; for (const value of rt.listOf(self)) { const key = rt.key(yield* rt.call(selector, [value])); if (!seen.has(key)) { seen.add(key); out.push(value) } } return list(out, true) },
  random: (rt, self, [source]) => { const values = rt.listOf(self); if (!values.length) return rt.throw('NoSuchElementException', 'Collection is empty.'); return values[Math.floor(random(rt, source)() * values.length)] },
  randomOrNull: (rt, self) => { const values = rt.listOf(self); return values.length ? values[Math.floor(rt.random() * values.length)] : null },
  take: (rt, self, [count]) => list(rt.listOf(self).slice(0, count), true),
  takeLast: (rt, self, [count]) => list(count ? rt.listOf(self).slice(-count) : [], true),
  *takeWhile(rt, self, [predicate]) { const out = []; for (const value of rt.listOf(self)) { if (!(yield* rt.call(predicate, [value]))) break; out.push(value) } return list(out, true) },
  drop: (rt, self, [count]) => list(rt.listOf(self).slice(count), true),
  dropLast: (rt, self, [count]) => { const values = rt.listOf(self); return list(values.slice(0, Math.max(0, values.length - count)), true) },
  *dropWhile(rt, self, [predicate]) { const values = rt.listOf(self); let index = 0; while (index < values.length && (yield* rt.call(predicate, [values[index]]))) index += 1; return list(values.slice(index), true) },
  slice: (rt, self, [indices]) => list(rt.listOf(indices).map((index) => rt.getIndex(self, [index])), true),
  chunked: (rt, self, [size]) => { const values = rt.listOf(self); const out = []; for (let index = 0; index < values.length; index += size) out.push(list(values.slice(index, index + size))); return list(out, true) },
  windowed: (rt, self, [size, step = 1, partial = false]) => { const values = rt.listOf(self); const out = []; for (let index = 0; index < values.length; index += step) { const part = values.slice(index, index + size); if (part.length < size && !partial) break; out.push(list(part)) } return list(out, true) },
  zip: (rt, self, [other]) => { const right = rt.listOf(other); return list(rt.listOf(self).slice(0, right.length).map((value, index) => rt.pair(value, right[index])), true) },
  zipWithNext: (rt, self) => { const values = rt.listOf(self); return list(values.slice(1).map((value, index) => rt.pair(values[index], value)), true) },
  withIndex: (rt, self) => list(rt.listOf(self).map((value, index) => { const entry = new Obj(rt.cls('IndexedValue')); entry.f = { index, value }; return entry })),
  *partition(rt, self, [predicate]) { const yes = []; const no = []; for (const value of rt.listOf(self)) (yield* rt.call(predicate, [value])) ? yes.push(value) : no.push(value); return rt.pair(list(yes, true), list(no, true)) },
  *groupBy(rt, self, [selector, transform]) { const map = new KMap(true); for (const value of rt.listOf(self)) { const key = yield* rt.call(selector, [value]); const id = rt.key(key); if (!map.m.has(id)) rt.put(map, key, list([], true)); map.m.get(id).value.a.push(transform ? yield* rt.call(transform, [value]) : value) } return map },
  *associate(rt, self, [transform]) { const map = new KMap(true); for (const value of rt.listOf(self)) { const pair = yield* rt.call(transform, [value]); rt.put(map, pair.f.first, pair.f.second) } return map },
  *associateBy(rt, self, [selector]) { const map = new KMap(true); for (const value of rt.listOf(self)) rt.put(map, yield* rt.call(selector, [value]), value); return map },
  *associateWith(rt, self, [selector]) { const map = new KMap(true); for (const value of rt.listOf(self)) rt.put(map, value, yield* rt.call(selector, [value])); return map },
  *fold(rt, self, [initial, operation]) { let total = initial; for (const value of rt.listOf(self)) total = yield* rt.call(operation, [total, value]); return total },
  *reduce(rt, self, [operation]) { const values = rt.listOf(self); if (!values.length) return rt.throw('UnsupportedOperationException', "Empty collection can't be reduced."); let total = values[0]; for (const value of values.slice(1)) total = yield* rt.call(operation, [total, value]); return total },
  *joinToString(rt, self, [separator = ', ', prefix = '', postfix = '', limit = -1, truncated = '...', transform]) { const out = []; let index = 0; for (const value of rt.listOf(self)) { if (limit >= 0 && index >= limit) { out.push(text(rt, truncated)); break } index += 1; out.push(text(rt, transform ? yield* rt.call(transform, [value]) : value)) } return text(rt, prefix) + out.join(text(rt, separator)) + text(rt, postfix) },
  toList: (rt, self) => list([...rt.listOf(self)]),
  toMutableList: (rt, self) => list([...rt.listOf(self)], true),
  toSet: (rt, self) => rt.set(rt.listOf(self)),
  toMutableSet: (rt, self) => rt.set(rt.listOf(self), true),
  toHashSet: (rt, self) => rt.set(rt.listOf(self), true),
  *toSortedSet(rt, self) { return rt.set((yield* iterable.sorted(rt, self)).a, true) },
  toMap: (rt, self) => rt.map(rt.listOf(self).map((pair) => [pair.f.first, pair.f.second])),
  contentToString: (rt, self) => `[${self.a.map((value) => rt.str(value)).join(', ')}]`,
  contentDeepToString: (rt, self) => { const write = (value) => value instanceof KArray ? `[${value.a.map(write).join(', ')}]` : rt.str(value); return write(self) },
  contentEquals: (rt, self, [other]) => other instanceof KArray && other.a.length === self.a.length && self.a.every((value, index) => rt.eq(value, other.a[index])),
  binarySearch: (rt, self, [element]) => { const values = rt.listOf(self); let low = 0; let high = values.length - 1; while (low <= high) { const middle = (low + high) >> 1; const order = rt.cmp(values[middle], element); if (order === 0) return middle; if (order < 0) low = middle + 1; else high = middle - 1 } return -(low + 1) },
  toTypedArray: (rt, self) => new KArray([...rt.listOf(self)]),
  toIntArray: (rt, self) => new KArray([...rt.listOf(self)], 'IntArray'),
  union: (rt, self, [other]) => rt.set([...rt.listOf(self), ...rt.listOf(other)], true),
  intersect: (rt, self, [other]) => { const right = rt.set(rt.listOf(other)); return rt.set(rt.listOf(self).filter((value) => right.m.has(rt.key(value))), true) },
  subtract: (rt, self, [other]) => { const right = rt.set(rt.listOf(other)); return rt.set(rt.listOf(self).filter((value) => !right.m.has(rt.key(value))), true) },
  asSequence: (rt, self) => list([...rt.listOf(self)]),
  iterator: (rt, self) => { const values = [...rt.listOf(self)]; const obj = new Obj(rt.cls('MutableIterator')); let index = 0; obj.n.iterate = () => values.slice(index); obj.n.methods = { hasNext: () => index < values.length, next: () => index < values.length ? values[index++] : missing(rt), remove: () => { collection.remove(rt, self, [values[index - 1]]); return UNIT } }; return obj },
}
// Pusta suma z selektorem Double ma dać 0.0; rodzaj wyniku widać w ostatnim wyrażeniu lambdy.
const lastKind = (selector) => { const last = selector?.node?.body?.body?.at(-1); return last?.k === 'num' ? last.kind : last?.k === 'call' && last.fn.name === 'toDouble' ? 'Double' : last?.resultType || '' }

const collection = {
  plus: (rt, self, [value]) => { const many = value instanceof KList || value instanceof KSet || value instanceof KArray || value instanceof KRange; if (self instanceof KMap) { const map = rt.map([...self.m.values()].map((entry) => [entry.key, entry.value]), true); for (const entry of value instanceof KMap ? value.m.values() : many ? rt.listOf(value) : [value]) rt.put(map, entry instanceof KEntry ? entry.key : entry.f.first, entry instanceof KEntry ? entry.value : entry.f.second); return map } const values = [...rt.listOf(self), ...many ? rt.listOf(value) : [value]]; return self instanceof KSet ? rt.set(values, true) : list(values, true) },
  minus: (rt, self, [value]) => { const many = value instanceof KList || value instanceof KSet || value instanceof KArray || value instanceof KRange; if (self instanceof KMap) { const map = rt.map([...self.m.values()].map((entry) => [entry.key, entry.value]), true); for (const key of many ? rt.listOf(value) : [value]) map.m.delete(rt.key(key)); return map } const values = [...rt.listOf(self)]; if (many) { const right = rt.set(rt.listOf(value)); const left = values.filter((entry) => !right.m.has(rt.key(entry))); return self instanceof KSet ? rt.set(left, true) : list(left, true) } const index = values.findIndex((entry) => rt.eq(entry, value)); if (index !== -1) values.splice(index, 1); return self instanceof KSet ? rt.set(values, true) : list(values, true) },
  isEmpty: (rt, self) => rt.listOf(self).length === 0,
  isNotEmpty: (rt, self) => rt.listOf(self).length > 0,
  contains: (rt, self, [value]) => rt.contains(self, value),
  containsAll: (rt, self, [other]) => rt.listOf(other).every((value) => rt.contains(self, value)),
  get: (rt, self, [index]) => rt.getIndex(self, [index]),
  set: (rt, self, [index, value]) => { const old = rt.getIndex(self, [index]); rt.setIndex(self, [index], value); return old },
  indexOf: (rt, self, [value]) => rt.listOf(self).findIndex((entry) => rt.eq(entry, value)),
  lastIndexOf: (rt, self, [value]) => rt.listOf(self).findLastIndex((entry) => rt.eq(entry, value)),
  subList: (rt, self, [from, to]) => { if (from < 0 || to > self.a.length || from > to) rt.throw('IndexOutOfBoundsException', `fromIndex: ${from}, toIndex: ${to}, size: ${self.a.length}`); return list(self.a.slice(from, to), self.mutable) },
  getOrNull: (rt, self, [index]) => rt.listOf(self)[index] ?? null,
  *getOrElse(rt, self, [index, fallback]) { const values = rt.listOf(self); return index >= 0 && index < values.length ? values[index] : yield* rt.call(fallback, [index]) },
  elementAt: (rt, self, [index]) => rt.getIndex(self instanceof KSet ? list(rt.listOf(self)) : self, [index]),
  add: (rt, self, args) => { changing(rt, self); if (self instanceof KSet) { const key = rt.key(args[0]); if (self.m.has(key)) return false; self.m.set(key, args[0]); return true } if (args.length === 2 && args[1] !== undefined) { if (args[0] < 0 || args[0] > self.a.length) rt.throw('IndexOutOfBoundsException', `Index: ${args[0]}, Size: ${self.a.length}`); self.a.splice(args[0], 0, args[1]); return UNIT } self.a.push(args[0]); return true },
  addAll: (rt, self, args) => { changing(rt, self); if (args.length === 2) { self.a.splice(args[0], 0, ...rt.listOf(args[1])); return true } const values = [...rt.listOf(args[0])]; if (self instanceof KSet) return values.map((value) => collection.add(rt, self, [value])).some(truth); for (const value of values) self.a.push(value); return values.length > 0 },
  remove: (rt, self, [value]) => { changing(rt, self); if (self instanceof KSet) return self.m.delete(rt.key(value)); if (self instanceof KMap) { const id = rt.key(value); const old = self.m.get(id)?.value ?? null; self.m.delete(id); return old } const index = self.a.findIndex((entry) => rt.eq(entry, value)); if (index === -1) return false; self.a.splice(index, 1); return true },
  removeAt: (rt, self, [index]) => { changing(rt, self); rt.getIndex(self, [index]); return self.a.splice(index, 1)[0] },
  *removeAll(rt, self, [what]) { changing(rt, self); const before = rt.listOf(self).length; const keep = []; if (what instanceof KFun) { for (const value of [...rt.listOf(self)]) if (!(yield* rt.call(what, [value]))) keep.push(value) } else { const right = rt.set(rt.listOf(what)); for (const value of rt.listOf(self)) if (!right.m.has(rt.key(value))) keep.push(value) } replace(rt, self, keep); return keep.length !== before },
  *removeIf(rt, self, args) { return yield* collection.removeAll(rt, self, args) },
  retainAll: (rt, self, [other]) => { changing(rt, self); const right = rt.set(rt.listOf(other)); const before = rt.listOf(self).length; replace(rt, self, rt.listOf(self).filter((value) => right.m.has(rt.key(value)))); return rt.listOf(self).length !== before },
  clear: (rt, self) => { changing(rt, self); if (self instanceof KList) self.a.length = 0; else self.m.clear(); return UNIT },
  removeFirst: (rt, self) => { changing(rt, self); return self.a.length ? self.a.shift() : missing(rt) },
  removeLast: (rt, self) => { changing(rt, self); return self.a.length ? self.a.pop() : missing(rt) },
  addFirst: (rt, self, [value]) => { self.a.unshift(value); return UNIT },
  addLast: (rt, self, [value]) => { self.a.push(value); return UNIT },
  *sort(rt, self) { replace(rt, self, (yield* iterable.sorted(rt, self)).a); return UNIT },
  *sortDescending(rt, self) { replace(rt, self, (yield* iterable.sortedDescending(rt, self)).a); return UNIT },
  *sortBy(rt, self, args) { replace(rt, self, (yield* iterable.sortedBy(rt, self, args)).a); return UNIT },
  *sortByDescending(rt, self, args) { replace(rt, self, (yield* iterable.sortedByDescending(rt, self, args)).a); return UNIT },
  *sortWith(rt, self, args) { replace(rt, self, (yield* iterable.sortedWith(rt, self, args)).a); return UNIT },
  reverse: (rt, self) => { self.a.reverse(); return UNIT },
  shuffle: (rt, self) => { replace(rt, self, shuffled(rt, self.a)); return UNIT },
  fill: (rt, self, [value]) => { self.a.fill(value); return UNIT },
  concatToString: (rt, self) => self.a.map((value) => value.c).join(''),
}
const replace = (rt, self, values) => { if (self instanceof KSet) self.m = rt.set(values).m; else self.a.splice(0, self.a.length, ...values) }

const entries = (self) => [...self.m.values()]
const map = {
  get: (rt, self, [key]) => self.m.get(rt.key(key))?.value ?? null,
  set: (rt, self, [key, value]) => { changing(rt, self); rt.put(self, key, value); return UNIT },
  put: (rt, self, [key, value]) => { changing(rt, self); return rt.put(self, key, value) },
  putAll: (rt, self, [other]) => { for (const entry of other.m.values()) rt.put(self, entry.key, entry.value); return UNIT },
  containsKey: (rt, self, [key]) => self.m.has(rt.key(key)),
  contains: (rt, self, [key]) => self.m.has(rt.key(key)),
  containsValue: (rt, self, [value]) => entries(self).some((entry) => rt.eq(entry.value, value)),
  getOrDefault: (rt, self, [key, fallback]) => self.m.has(rt.key(key)) ? self.m.get(rt.key(key)).value : fallback,
  *getOrElse(rt, self, [key, fallback]) { return self.m.get(rt.key(key))?.value ?? (yield* rt.call(fallback, [])) },
  getValue: (rt, self, [key]) => self.m.has(rt.key(key)) ? self.m.get(rt.key(key)).value : rt.throw('NoSuchElementException', `Key ${rt.str(key)} is missing in the map.`),
  *getOrPut(rt, self, [key, fallback]) { const found = self.m.get(rt.key(key)); if (found && found.value !== null) return found.value; const value = yield* rt.call(fallback, []); rt.put(self, key, value); return value },
  *forEach(rt, self, [action]) { for (const entry of entries(self)) yield* rt.call(action, (action.params?.length ?? 1) === 2 ? [entry.key, entry.value] : [entry]); return UNIT },
  *filter(rt, self, [predicate]) { const out = new KMap(true); for (const entry of entries(self)) if (yield* rt.call(predicate, [entry])) rt.put(out, entry.key, entry.value); return out },
  *filterKeys(rt, self, [predicate]) { const out = new KMap(true); for (const entry of entries(self)) if (yield* rt.call(predicate, [entry.key])) rt.put(out, entry.key, entry.value); return out },
  *filterValues(rt, self, [predicate]) { const out = new KMap(true); for (const entry of entries(self)) if (yield* rt.call(predicate, [entry.value])) rt.put(out, entry.key, entry.value); return out },
  *mapValues(rt, self, [transform]) { const out = new KMap(true); for (const entry of entries(self)) rt.put(out, entry.key, yield* rt.call(transform, [entry])); return out },
  *mapKeys(rt, self, [transform]) { const out = new KMap(true); for (const entry of entries(self)) rt.put(out, yield* rt.call(transform, [entry]), entry.value); return out },
  toList: (rt, self) => list(entries(self).map((entry) => rt.pair(entry.key, entry.value)), true),
  toMap: (rt, self) => rt.map(entries(self).map((entry) => [entry.key, entry.value])),
  toMutableMap: (rt, self) => rt.map(entries(self).map((entry) => [entry.key, entry.value]), true),
  toSortedMap: (rt, self) => rt.map(entries(self).sort((a, b) => rt.cmp(a.key, b.key)).map((entry) => [entry.key, entry.value]), true),
}

const str = {
  get: (rt, self, [index]) => rt.getIndex(self, [index]),
  plus: (rt, self, [other]) => strings(self) + rt.str(other),
  format: (rt, self, args) => { const list = args[0] instanceof Obj || args.length > 1 ? null : args[0] ?? []; return list ? formatText(rt, strings(self), list) : formatText(rt, strings(self), args[1] ?? [], tagOf(rt, args[0])) },
  isEmpty: (rt, self) => strings(self) === '', isNotEmpty: (rt, self) => strings(self) !== '',
  isBlank: (rt, self) => strings(self).trim() === '', isNotBlank: (rt, self) => strings(self).trim() !== '',
  *ifEmpty(rt, self, [fallback]) { return self === '' ? yield* rt.call(fallback, []) : self },
  *ifBlank(rt, self, [fallback]) { return self.trim() === '' ? yield* rt.call(fallback, []) : self },
  trim: (rt, self) => strings(self).trim(), trimStart: (rt, self) => strings(self).trimStart(), trimEnd: (rt, self) => strings(self).trimEnd(),
  trimIndent: (rt, self) => { const lines = self.split('\n'); const used = lines.filter((line) => line.trim()); const cut = used.length ? Math.min(...used.map((line) => line.length - line.trimStart().length)) : 0; if (lines.length && !lines[0].trim()) lines.shift(); if (lines.length && !lines.at(-1).trim()) lines.pop(); return lines.map((line) => line.trim() ? line.slice(cut) : line.slice(cut)).join('\n') },
  trimMargin: (rt, self, [prefix = '|']) => { const lines = self.split('\n'); if (lines.length && !lines[0].trim()) lines.shift(); if (lines.length && !lines.at(-1).trim()) lines.pop(); return lines.map((line) => { const at = line.indexOf(prefix); return at !== -1 && !line.slice(0, at).trim() ? line.slice(at + prefix.length) : line }).join('\n') },
  uppercase: (rt, self) => self.toUpperCase(), lowercase: (rt, self) => self.toLowerCase(), toUpperCase: (rt, self) => self.toUpperCase(), toLowerCase: (rt, self) => self.toLowerCase(),
  *replaceFirstChar(rt, self, [transform]) { return self ? rt.str(yield* rt.call(transform, [chr(self[0])])) + self.slice(1) : self },
  substring: (rt, self, [from, to]) => { const value = strings(self); const [start, end] = from instanceof KRange ? [from.from, from.to + 1] : [from, to ?? value.length]; if (start < 0 || end > value.length || start > end) rt.throw('StringIndexOutOfBoundsException', `begin ${start}, end ${end}, length ${value.length}`); return value.slice(start, end) },
  substringBefore: (rt, self, [mark, missingValue]) => { const at = self.indexOf(rt.str(mark)); return at === -1 ? missingValue ?? self : self.slice(0, at) },
  substringAfter: (rt, self, [mark, missingValue]) => { const at = self.indexOf(rt.str(mark)); return at === -1 ? missingValue ?? self : self.slice(at + rt.str(mark).length) },
  substringBeforeLast: (rt, self, [mark, missingValue]) => { const at = self.lastIndexOf(rt.str(mark)); return at === -1 ? missingValue ?? self : self.slice(0, at) },
  substringAfterLast: (rt, self, [mark, missingValue]) => { const at = self.lastIndexOf(rt.str(mark)); return at === -1 ? missingValue ?? self : self.slice(at + rt.str(mark).length) },
  replace: (rt, self, [from, to, ignore]) => from instanceof Obj ? self.replace(new RegExp(from.n.regex.source, `${from.n.regex.flags.replace('g', '')}g`), groupText(to)) : ignore ? self.replace(new RegExp(rt.str(from).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), () => rt.str(to)) : self.split(rt.str(from)).join(rt.str(to)),
  replaceFirst: (rt, self, [from, to]) => self.replace(rt.str(from), () => rt.str(to)),
  startsWith: (rt, self, [prefix, ignore]) => fold(strings(self), ignore).startsWith(fold(rt.str(prefix), ignore)),
  endsWith: (rt, self, [suffix, ignore]) => fold(strings(self), ignore).endsWith(fold(rt.str(suffix), ignore)),
  contains: (rt, self, [other, ignore]) => other instanceof Obj ? new RegExp(other.n.regex.source, other.n.regex.flags).test(strings(self)) : fold(strings(self), ignore).includes(fold(rt.str(other), ignore)),
  indexOf: (rt, self, [what, from = 0, ignore]) => fold(strings(self), ignore).indexOf(fold(rt.str(what), ignore), from),
  lastIndexOf: (rt, self, [what, from, ignore]) => fold(strings(self), ignore).lastIndexOf(fold(rt.str(what), ignore), from || Infinity),
  split: (rt, self, [marks, ignore, limit = 0]) => { const value = strings(self); if (marks instanceof Obj) { const regex = new RegExp(marks.n.regex.source, `${marks.n.regex.flags.replace('g', '')}g`); const out = []; let start = 0; for (const match of value.matchAll(regex)) { if (limit && out.length >= limit - 1) break; out.push(value.slice(start, match.index)); start = match.index + match[0].length } out.push(value.slice(start)); return list(out) } return splitBy(value, marks.map((mark) => rt.str(mark)), ignore, limit) },
  lines: (rt, self) => list(strings(self).split(/\r\n|\n|\r/)),
  equals: (rt, self, [other, ignore]) => ignore ? other !== null && strings(self).toLowerCase() === rt.str(other).toLowerCase() : rt.eq(self, other),
  compareTo: (rt, self, [other, ignore]) => rt.cmp(fold(strings(self), ignore), fold(other, ignore)),
  matches: (rt, self, [regex]) => new RegExp(`^(?:${regex.n.regex.source})$`, regex.n.regex.flags.replace('g', '')).test(strings(self)),
  repeat: (rt, self, [count]) => { if (count < 0) rt.throw('IllegalArgumentException', `Count 'n' must be non-negative, but was ${count}.`); return strings(self).repeat(count) },
  reversed: (rt, self) => [...strings(self)].reverse().join(''),
  padStart: (rt, self, [size, pad]) => strings(self).padStart(size, pad ? pad.c : ' '),
  padEnd: (rt, self, [size, pad]) => strings(self).padEnd(size, pad ? pad.c : ' '),
  removePrefix: (rt, self, [prefix]) => self.startsWith(prefix) ? self.slice(prefix.length) : self,
  removeSuffix: (rt, self, [suffix]) => suffix && self.endsWith(suffix) ? self.slice(0, -suffix.length) : self,
  toInt: (rt, self, [radix]) => { const value = parseInteger(strings(self), radix); return value === null ? rt.throw('NumberFormatException', `For input string: "${strings(self)}"`) : value },
  toIntOrNull: (rt, self, [radix]) => parseInteger(strings(self), radix),
  toLong: (rt, self) => INT.test(self) ? BigInt(self.replace(/^\+/, '')) : rt.throw('NumberFormatException', `For input string: "${self}"`),
  toLongOrNull: (rt, self) => INT.test(self) ? BigInt(self.replace(/^\+/, '')) : null,
  toDouble: (rt, self) => { const value = parseReal(self); return value === null ? rt.throw('NumberFormatException', self.trim() === '' ? 'empty String' : `For input string: "${self}"`) : real(value) },
  toDoubleOrNull: (rt, self) => { const value = parseReal(self); return value === null ? null : real(value) },
  toFloat: (rt, self) => { const value = parseReal(self); return value === null ? rt.throw('NumberFormatException', self.trim() === '' ? 'empty String' : `For input string: "${self}"`) : flt(value) },
  toFloatOrNull: (rt, self) => { const value = parseReal(self); return value === null ? null : flt(value) },
  toBoolean: (rt, self) => self.toLowerCase() === 'true',
  toCharArray: (rt, self) => new KArray(rt.listOf(self), 'CharArray'),
  toByteArray: (rt, self) => { const bytes = new KArray([...new TextEncoder().encode(self)].map((byte) => byte << 24 >> 24), 'ByteArray'); return bytes },
  toRegex: (rt, self) => makeRegex(rt, self),
  toList: (rt, self) => list(rt.listOf(self)), toSet: (rt, self) => rt.set(rt.listOf(self)), toSortedSet: (rt, self) => iterable.toSortedSet(rt, self),
  getOrNull: (rt, self, [index]) => index >= 0 && index < strings(self).length ? chr(strings(self)[index]) : null,
  *filter(rt, self, args) { return (yield* iterable.filter(rt, self, args)).a.map((value) => value.c).join('') },
  *filterNot(rt, self, args) { return (yield* iterable.filterNot(rt, self, args)).a.map((value) => value.c).join('') },
  take: (rt, self, [count]) => strings(self).slice(0, count), takeLast: (rt, self, [count]) => count ? strings(self).slice(-count) : '',
  *takeWhile(rt, self, args) { return (yield* iterable.takeWhile(rt, self, args)).a.map((value) => value.c).join('') },
  drop: (rt, self, [count]) => strings(self).slice(count), dropLast: (rt, self, [count]) => strings(self).slice(0, Math.max(0, strings(self).length - count)),
  chunked: (rt, self, [size]) => list(strings(self).match(new RegExp(`[\\s\\S]{1,${size}}`, 'g')) || []),
  toString: (rt, self) => strings(self),
  length: undefined,
  // StringBuilder
  append: (rt, self, [value]) => { self.s += rt.str(value); return self }, appendLine: (rt, self, [value = '']) => { self.s += `${rt.str(value)}\n`; return self },
  insert: (rt, self, [index, value]) => { self.s = self.s.slice(0, index) + rt.str(value) + self.s.slice(index); return self }, reverse: (rt, self) => { self.s = [...self.s].reverse().join(''); return self },
  deleteCharAt: (rt, self, [index]) => { rt.getIndex(self, [index]); self.s = self.s.slice(0, index) + self.s.slice(index + 1); return self }, clear: (rt, self) => { self.s = ''; return self },
  setLength: (rt, self, [length]) => { self.s = self.s.slice(0, length); return UNIT }, setCharAt: (rt, self, [index, char]) => { rt.setIndex(self, [index], char); return UNIT },
}
delete str.length
for (const name of ['first', 'firstOrNull', 'last', 'lastOrNull', 'random', 'any', 'all', 'none', 'count', 'forEach', 'forEachIndexed', 'map', 'mapIndexed', 'sumOf', 'groupBy', 'withIndex', 'find', 'indexOfFirst', 'iterator']) str[name] = iterable[name]

function makeRegex(rt, pattern, flags = '') { const obj = new Obj(rt.cls('Regex')); try { obj.n.regex = new RegExp(pattern, `${flags}u`) } catch { try { obj.n.regex = new RegExp(pattern, flags) } catch (error) { rt.throw('IllegalArgumentException', error.message) } } obj.f.pattern = pattern; return obj }
function matchOf(rt, match) { if (!match) return null; const obj = new Obj(rt.cls('MatchResult')); obj.f = { value: match[0], groupValues: list([...match].map((entry) => entry ?? '')), range: new KRange(match.index, match.index + match[0].length - 1) }; return obj }
export function formatText(rt, pattern, args, locale = rt.host.locale || 'en-US') {
  const values = [...args]
  try { return format(pattern, values, (value) => rt.str(value), locale) } catch (error) { if (error instanceof FormatError) rt.throw('IllegalArgumentException', error.message); throw error }
}

const compare = {}
const number = {
  toInt: (rt, self) => toInt(self), toLong: (rt, self) => toLong(self), toDouble: (rt, self) => real(num(self)), toFloat: (rt, self) => flt(num(self)),
  toShort: (rt, self) => toInt(self) << 16 >> 16, toByte: (rt, self) => toInt(self) << 24 >> 24, toChar: (rt, self) => chr(String.fromCharCode(toInt(self))),
  digitToChar: (rt, self) => self >= 0 && self <= 9 ? chr(String(self)) : rt.throw('IllegalArgumentException', `Int ${self} is not a decimal digit`),
  toString: (rt, self, [radix]) => radix ? self.toString(radix) : rt.str(self),
  and: (rt, a, [b]) => typeof a === 'bigint' ? a & BigInt(b) : a & b, or: (rt, a, [b]) => typeof a === 'bigint' ? a | BigInt(b) : a | b, xor: (rt, a, [b]) => typeof a === 'bigint' ? a ^ BigInt(b) : a ^ b,
  shl: (rt, a, [b]) => typeof a === 'bigint' ? BigInt.asIntN(64, a << BigInt(b & 63)) : a << b, shr: (rt, a, [b]) => typeof a === 'bigint' ? a >> BigInt(b & 63) : a >> b, ushr: (rt, a, [b]) => (a >>> b) | 0, inv: (rt, a) => ~a,
  isNaN: (rt, self) => Number.isNaN(self.v), isInfinite: (rt, self) => Math.abs(self.v) === Infinity, isFinite: (rt, self) => Number.isFinite(self.v),
  until: (rt, a, [b]) => typeof a === 'bigint' ? new KRange(Number(a), Number(b) - 1, 1, 'Long') : new KRange(a, b - 1), downTo: (rt, a, [b]) => range(num(a), num(b), -1, typeof a === 'bigint' ? 'Long' : 'Int'),
  pow: (rt, self, [exponent]) => real(Math.pow(num(self), num(exponent))),
  roundToInt: (rt, self) => Number.isNaN(self.v) ? rt.throw('IllegalArgumentException', 'Cannot round NaN value.') : toInt(real(Math.floor(self.v + 0.5))), roundToLong: (rt, self) => toLong(real(Math.floor(self.v + 0.5))),
  plus: (rt, a, [b]) => rt.arith('+', a, b), minus: (rt, a, [b]) => rt.arith('-', a, b), times: (rt, a, [b]) => rt.arith('*', a, b), div: (rt, a, [b]) => rt.arith('/', a, b), rem: (rt, a, [b]) => rt.arith('%', a, b), inc: (rt, a) => rt.arith('+', a, 1), dec: (rt, a) => rt.arith('-', a, 1), unaryMinus: (rt, a) => rt.unary('-', a),
}
const char = {
  isDigit: (rt, { c }) => /\p{Nd}/u.test(c), isLetter: (rt, { c }) => /\p{L}/u.test(c), isLetterOrDigit: (rt, { c }) => /[\p{L}\p{Nd}]/u.test(c), isWhitespace: (rt, { c }) => /\s/.test(c),
  isUpperCase: (rt, { c }) => /\p{Lu}/u.test(c), isLowerCase: (rt, { c }) => /\p{Ll}/u.test(c), uppercaseChar: (rt, { c }) => chr(c.toUpperCase()[0]), lowercaseChar: (rt, { c }) => chr(c.toLowerCase()[0]), uppercase: (rt, { c }) => c.toUpperCase(), lowercase: (rt, { c }) => c.toLowerCase(),
  digitToInt: (rt, { c }) => /\d/.test(c) ? Number(c) : rt.throw('IllegalArgumentException', `Char ${c} is not a decimal digit`), digitToIntOrNull: (rt, { c }) => /\d/.test(c) ? Number(c) : null, toInt: (rt, { c }) => c.charCodeAt(0), toChar: (rt, self) => self,
  until: (rt, a, [b]) => new KRange(num(a), num(b) - 1, 1, 'Char'), downTo: (rt, a, [b]) => range(num(a), num(b), -1, 'Char'), plus: (rt, a, [b]) => typeof b === 'string' ? a.c + b : rt.arith('+', a, b), minus: (rt, a, [b]) => rt.arith('-', a, b), inc: (rt, a) => rt.arith('+', a, 1), dec: (rt, a) => rt.arith('-', a, 1),
}

const any = {
  *let(rt, self, [block]) { return yield* rt.call(block, [self]) },
  *also(rt, self, [block]) { yield* rt.call(block, [self]); return self },
  *apply(rt, self, [block]) { yield* rt.call(block, [], self); return self },
  *run(rt, self, [block]) { return yield* rt.call(block, [], self) },
  *takeIf(rt, self, [predicate]) { return (yield* rt.call(predicate, [self])) ? self : null },
  *takeUnless(rt, self, [predicate]) { return (yield* rt.call(predicate, [self])) ? null : self },
  *use(rt, self, [block]) { return yield* rt.call(block, [self]) },
  to: (rt, self, [other]) => rt.pair(self, other),
  toString: (rt, self) => rt.str(self),
  hashCode: (rt, self) => rt.hash(self),
  equals: (rt, self, [other]) => rt.eq(self, other),
  compareTo: (rt, self, [other]) => rt.cmp(self, other),
  coerceIn: (rt, self, [low, high]) => { const [from, to] = low instanceof KRange ? [low.from, low.to] : [low, high]; if (rt.cmp(from, to) > 0) rt.throw('IllegalArgumentException', `Cannot coerce value to an empty range: maximum ${rt.str(to)} is less than minimum ${rt.str(from)}.`); return rt.cmp(self, from) < 0 ? from : rt.cmp(self, to) > 0 ? to : self },
  coerceAtLeast: (rt, self, [low]) => rt.cmp(self, low) < 0 ? low : self,
  coerceAtMost: (rt, self, [high]) => rt.cmp(self, high) > 0 ? high : self,
  isNullOrEmpty: (rt, self) => self === null || (typeof self === 'string' ? self === '' : self instanceof Obj || self instanceof Builder ? rt.str(self) === '' : rt.listOf(self).length === 0),
  isNullOrBlank: (rt, self) => self === null || rt.str(self).trim() === '',
  orEmpty: (rt, self) => self ?? '',
}
const bool = { and: (rt, a, [b]) => a && b, or: (rt, a, [b]) => a || b, xor: (rt, a, [b]) => a !== b, not: (rt, a) => !a }
const rangeExt = {
  step: (rt, self, [step]) => { if (step <= 0) rt.throw('IllegalArgumentException', `Step must be positive, was: ${step}.`); const size = Math.floor((self.to - self.from) / (self.step > 0 ? step : -step)); return new KRange(self.from, self.from + size * (self.step > 0 ? step : -step), self.step > 0 ? step : -step, self.type, false) },
  reversed: (rt, self) => new KRange(self.to, self.from, -self.step, self.type, false),
  contains: (rt, self, [value]) => rt.contains(self, value),
  isEmpty: (rt, self) => self.step > 0 ? self.from > self.to : self.from < self.to,
  random: (rt, self, [source]) => { if (self.from > self.to) rt.throw('NoSuchElementException', 'Cannot get random in empty range: ' + rt.str(self)); const value = self.from + Math.floor(random(rt, source)() * (self.to - self.from + 1)); return self.type === 'Char' ? chr(String.fromCharCode(value)) : self.type === 'Long' ? BigInt(value) : value },
}
// Metody obiektów bibliotecznych zapisane w obiekcie (iteratory, Result, porównania).
const object = { thenBy: (rt, self, args) => compare.then(rt, self, args[0], 1), thenByDescending: (rt, self, args) => compare.then(rt, self, args[0], -1), format: undefined }
delete object.format
object.reversed = undefined
delete object.reversed
for (const name of ['getOrDefault', 'getOrElse', 'onSuccess', 'onFailure']) object[name] = function* result(rt, self, [arg]) { const { ok, value, error } = self.n; if (name === 'getOrDefault') return ok ? value : arg; if (name === 'getOrElse') return ok ? value : yield* rt.call(arg, [error]); if (name === 'onSuccess' && ok) yield* rt.call(arg, [value]); if (name === 'onFailure' && !ok) yield* rt.call(arg, [error]); return self }
compare.then = (rt, first, selector, sign) => new KFun({ params: [1, 2], native: function* run([a, b]) { const result = yield* rt.call(first, [a, b]); return result !== 0 ? result : sign * rt.cmp(yield* rt.call(selector, [a]), yield* rt.call(selector, [b])) } })
any.thenBy = object.thenBy; any.thenByDescending = object.thenByDescending

export const EXT = { text: str, map, collection, iterable, range: rangeExt, number, char, bool, object, any }

// --- właściwości rozszerzające ---
export const PROP = {
  length: (rt, value) => typeof value === 'string' ? value.length : value instanceof Builder ? value.s.length : undefined,
  size: (rt, value) => value instanceof KList || value instanceof KArray ? value.a.length : value instanceof KSet || value instanceof KMap ? value.m.size : undefined,
  indices: (rt, value) => typeof value === 'string' ? new KRange(0, value.length - 1) : value instanceof KList || value instanceof KArray || value instanceof KSet ? new KRange(0, rt.listOf(value).length - 1) : undefined,
  lastIndex: (rt, value) => typeof value === 'string' ? value.length - 1 : value instanceof KList || value instanceof KArray ? value.a.length - 1 : undefined,
  keys: (rt, value) => value instanceof KMap ? rt.set(entries(value).map((entry) => entry.key)) : undefined,
  values: (rt, value) => value instanceof KMap ? list(entries(value).map((entry) => entry.value)) : undefined,
  entries: (rt, value) => value instanceof KMap ? rt.set(entries(value)) : undefined,
  key: (rt, value) => value instanceof KEntry ? value.key : undefined,
  value: (rt, value) => value instanceof KEntry ? value.value : value instanceof Obj && value.cls.name === 'Lazy' ? rt.sync(rt.force(value)) : undefined,
  code: (rt, value) => value instanceof Chr ? value.c.charCodeAt(0) : undefined,
  first: (rt, value) => value instanceof KRange ? bound(value, value.from) : undefined,
  last: (rt, value) => value instanceof KRange ? bound(value, value.to) : undefined,
  start: (rt, value) => value instanceof KRange ? bound(value, value.from) : undefined,
  endInclusive: (rt, value) => value instanceof KRange ? bound(value, value.to) : undefined,
  step: (rt, value) => value instanceof KRange ? value.step : undefined,
  absoluteValue: (rt, value) => typeof value === 'number' ? Math.abs(value) | 0 : value instanceof Dbl ? new Dbl(Math.abs(value.v), value.float) : undefined,
  java: (rt, value) => value?.cls && value.constructor.name !== 'Obj' ? value : undefined,
  simpleName: (rt, value) => value?.cls && !(value instanceof Obj) ? value.cls.name : undefined,
  name: (rt, value) => value?.cls && !(value instanceof Obj) ? rt.javaName(value.cls) : undefined,
  isSuccess: (rt, value) => value instanceof Obj && value.cls.name === 'Result' ? value.n.ok : undefined,
  isFailure: (rt, value) => value instanceof Obj && value.cls.name === 'Result' ? !value.n.ok : undefined,
}
const bound = (value, at) => value.type === 'Char' ? chr(String.fromCharCode(at)) : value.type === 'Long' ? BigInt(at) : at

// --- klasy biblioteczne ---
const math1 = (fn) => (rt, [value]) => real(fn(num(value)))
const halfEven = (value) => { const floor = Math.floor(value); const rest = value - floor; return rest < 0.5 ? floor : rest > 0.5 ? floor + 1 : floor % 2 === 0 ? floor : floor + 1 }
const randomMethods = {
  nextInt: (rt, self, [a, b]) => { const next = random(rt, self); if (a === undefined) return Math.floor(next() * 4294967296) | 0; const [from, until] = b === undefined ? [0, a] : [a, b]; if (until <= from) rt.throw('IllegalArgumentException', b === undefined ? 'bound must be positive' : `Random range is empty: [${from}, ${until}).`); return from + Math.floor(next() * (until - from)) },
  nextLong: (rt, self) => BigInt.asIntN(64, BigInt(Math.floor(random(rt, self)() * 2 ** 53)) * 2049n), nextDouble: (rt, self, [a, b]) => real(a === undefined ? random(rt, self)() : num(a) + random(rt, self)() * (num(b) - num(a))), nextFloat: (rt, self) => flt(random(rt, self)()), nextBoolean: (rt, self) => random(rt, self)() < 0.5,
}
const randomStatic = Object.fromEntries(Object.entries(randomMethods).map(([name, run]) => [name, (rt, args) => run(rt, null, args)]))
const get = (fn) => Object.assign(fn, { get: true })
const locale = (tag) => get((rt) => { const obj = new Obj(rt.cls('Locale')); obj.n.tag = tag; return obj })
const tagOf = (rt, value) => value?.n?.tag || rt.host.locale || 'en-US'
const DAY = 86400000
const MONTHS = { pl: ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'] }
function dateFormat(rt, pattern, time, tag) {
  const date = new Date(time)
  const pad = (value, size) => String(value).padStart(size, '0')
  const words = (options) => new Intl.DateTimeFormat(tag, options).format(date)
  return pattern.replace(/'([^']*)'|([A-Za-z])\2*/g, (token, quoted, letter) => {
    if (quoted !== undefined) return quoted || "'"
    const size = token.length
    switch (letter) {
      case 'y': return size === 2 ? pad(date.getFullYear() % 100, 2) : pad(date.getFullYear(), size)
      case 'M': case 'L': return size >= 4 ? tag.startsWith('pl') && letter === 'M' ? MONTHS.pl[date.getMonth()] : words({ month: 'long' }) : size === 3 ? words({ month: 'short' }) : pad(date.getMonth() + 1, size)
      case 'd': return pad(date.getDate(), size)
      case 'H': return pad(date.getHours(), size)
      case 'h': return pad(date.getHours() % 12 || 12, size)
      case 'm': return pad(date.getMinutes(), size)
      case 's': return pad(date.getSeconds(), size)
      case 'S': return pad(date.getMilliseconds(), size)
      case 'a': return date.getHours() < 12 ? 'AM' : 'PM'
      case 'E': return words({ weekday: size >= 4 ? 'long' : 'short' })
      default: return rt.throw('IllegalArgumentException', `Illegal pattern character '${letter}'`)
    }
  })
}
function dateParse(pattern, source) {
  const names = []
  const regex = pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/([A-Za-z])\1*/g, (token, letter) => { names.push(letter); return letter === 'y' ? '(\\d+)' : '(\\d{1,2})' })
  const match = new RegExp(`^${regex}`).exec(source)
  if (!match) return null
  const part = Object.fromEntries(names.map((name, index) => [name, Number(match[index + 1])]))
  return new Date(part.y ?? 1970, (part.M ?? 1) - 1, part.d ?? 1, part.H ?? 0, part.m ?? 0, part.s ?? 0).getTime()
}
const FIELD = { YEAR: 1, MONTH: 2, DATE: 5, DAY_OF_MONTH: 5, DAY_OF_YEAR: 6, DAY_OF_WEEK: 7, HOUR: 10, HOUR_OF_DAY: 11, MINUTE: 12, SECOND: 13, MILLISECOND: 14, SUNDAY: 1, MONDAY: 2, TUESDAY: 3, WEDNESDAY: 4, THURSDAY: 5, FRIDAY: 6, SATURDAY: 7 }
const readField = (date, field) => ({ 1: () => date.getFullYear(), 2: () => date.getMonth(), 5: () => date.getDate(), 6: () => Math.round((new Date(date.getFullYear(), date.getMonth(), date.getDate()) - new Date(date.getFullYear(), 0, 1)) / DAY) + 1, 7: () => date.getDay() + 1, 10: () => date.getHours() % 12, 11: () => date.getHours(), 12: () => date.getMinutes(), 13: () => date.getSeconds(), 14: () => date.getMilliseconds() })[field]?.() ?? 0
const writeField = (date, field, value) => { ({ 1: () => date.setFullYear(value), 2: () => date.setMonth(value), 5: () => date.setDate(value), 6: () => date.setMonth(0, value), 7: () => date.setDate(date.getDate() + value - 1 - date.getDay()), 10: () => date.setHours(value), 11: () => date.setHours(value), 12: () => date.setMinutes(value), 13: () => date.setSeconds(value), 14: () => date.setMilliseconds(value) })[field]?.() }
export const now = (rt) => rt.host.now ? rt.host.now() : Date.now()
const makeDate = (rt, time) => { const obj = new Obj(rt.cls('Date')); obj.n.time = time; return obj }
const regexOf = (self) => self.n.regex
const decimal = (rt, pattern, value) => { const { decimal: point, group } = separators(rt.host.locale || 'en-US'); const match = /^([^#0,.]*)([#0,.]+)(.*)$/.exec(pattern) || ['', '', '0', '']; const [whole, fraction = ''] = match[2].split('.'); const percent = /%/.test(match[3]); const max = fraction.length; const least = (fraction.match(/0/g) || []).length; const rounded = halfEven(Math.abs(num(value)) * (percent ? 100 : 1) * 10 ** max) / 10 ** max; let [left, right = ''] = fixed(rounded, max).split('.'); while (right.length > least && right.endsWith('0')) right = right.slice(0, -1); left = left.padStart((whole.match(/0/g) || []).length, '0'); if (!whole.includes('0') && left === '0' && right) left = ''; if (whole.includes(',')) left = left.replace(/\B(?=(\d{3})+(?!\d))/g, group); return `${num(value) < 0 && Number(rounded) !== 0 ? '-' : ''}${match[1]}${left}${right ? point + right : ''}${match[3]}` }

export const NATIVE = {
  Any: {}, Number: {}, Comparable: {}, Throwable: { call: { printStackTrace: undefined } },
  Int: { statics: { MAX_VALUE: 2147483647, MIN_VALUE: -2147483648 } },
  Long: { statics: { MAX_VALUE: 9223372036854775807n, MIN_VALUE: -9223372036854775808n } },
  Double: { statics: { MAX_VALUE: dbl(Number.MAX_VALUE), MIN_VALUE: dbl(Number.MIN_VALUE), NaN: dbl(NaN), POSITIVE_INFINITY: dbl(Infinity), NEGATIVE_INFINITY: dbl(-Infinity) } },
  Float: { statics: { MAX_VALUE: flt(3.4028234663852886e38), MIN_VALUE: flt(1.401298464324817e-45) } },
  String: { static: { format: (rt, [pattern, args, rest]) => typeof pattern === 'string' ? formatText(rt, pattern, args ?? []) : formatText(rt, args, rest ?? [], tagOf(rt, pattern)) } },
  Random: { static: randomStatic, call: randomMethods, statics: { Default: get((rt) => new Obj(rt.cls('Random'))) } },
  Pair: { call: { toString: (rt, { f }) => `(${rt.str(f.first)}, ${rt.str(f.second)})`, toList: (rt, { f }) => list([f.first, f.second]), component1: (rt, { f }) => f.first, component2: (rt, { f }) => f.second, copy: (rt, { f }, [a = f.first, b = f.second]) => rt.pair(a, b) }, eq: (rt, a, b) => b instanceof Obj && b.cls === a.cls && rt.eq(a.f.first, b.f.first) && rt.eq(a.f.second, b.f.second) },
  Triple: { call: { toString: (rt, { f }) => `(${rt.str(f.first)}, ${rt.str(f.second)}, ${rt.str(f.third)})`, component1: (rt, { f }) => f.first, component2: (rt, { f }) => f.second, component3: (rt, { f }) => f.third }, eq: (rt, a, b) => b instanceof Obj && b.cls === a.cls && ['first', 'second', 'third'].every((key) => rt.eq(a.f[key], b.f[key])) },
  IndexedValue: { call: { component1: (rt, { f }) => f.index, component2: (rt, { f }) => f.value, toString: (rt, { f }) => `IndexedValue(index=${f.index}, value=${rt.str(f.value)})` } },
  Iterator: { call: { hasNext: (rt, self) => self.n.methods.hasNext(), next: (rt, self) => self.n.methods.next() } },
  MutableIterator: { call: { remove: (rt, self) => self.n.methods.remove() } },
  ClosedRange: { call: { contains: (rt, self, [value]) => rt.contains(self, value), isEmpty: (rt, self) => rt.cmp(self.f.start, self.f.endInclusive) > 0 } },
  IntRange: { make: { new: (rt, cls, [a, b]) => new KRange(a, b) } },
  ArrayList: { make: { new: (rt, cls, [source]) => source === undefined || typeof source === 'number' ? list([], true) : list([...rt.listOf(source)], true) } },
  ArrayDeque: { make: { new: (rt, cls, [source]) => new KList(source === undefined || typeof source === 'number' ? [] : [...rt.listOf(source)], true, 'ArrayDeque') } },
  HashSet: { make: { new: (rt, cls, [source]) => rt.set(source === undefined || typeof source === 'number' ? [] : rt.listOf(source), true) } },
  LinkedHashSet: { make: { new: (rt, cls, [source]) => rt.set(source === undefined ? [] : rt.listOf(source), true) } },
  HashMap: { make: { new: () => new KMap(true) } }, LinkedHashMap: { make: { new: () => new KMap(true) } },
  Result: { call: { getOrNull: (rt, self) => self.n.ok ? self.n.value : null, exceptionOrNull: (rt, self) => self.n.ok ? null : self.n.error, getOrThrow: (rt, self) => { if (self.n.ok) return self.n.value; throw new KtThrow(self.n.error) }, toString: (rt, self) => self.n.ok ? `Success(${rt.str(self.n.value)})` : `Failure(${rt.str(self.n.error)})` } },
  StringBuilder: { make: { new: (rt, cls, [content]) => new Builder(content === undefined || typeof content === 'number' ? '' : rt.str(content)) } },
  Regex: { make: { new: (rt, cls, [pattern, option]) => makeRegex(rt, pattern, { IGNORE_CASE: 'i', MULTILINE: 'm' }[option?.n.name] || '') }, call: { matches: (rt, self, [input]) => str.matches(rt, rt.str(input), [self]), containsMatchIn: (rt, self, [input]) => regexOf(self).test(rt.str(input)), find: (rt, self, [input, from = 0]) => { const regex = new RegExp(regexOf(self).source, `${regexOf(self).flags}g`); regex.lastIndex = from; return matchOf(rt, regex.exec(rt.str(input))) }, findAll: (rt, self, [input]) => list([...rt.str(input).matchAll(new RegExp(regexOf(self).source, `${regexOf(self).flags}g`))].map((match) => matchOf(rt, match))), replace: (rt, self, [input, to]) => str.replace(rt, rt.str(input), [self, to]), matchEntire: (rt, self, [input]) => matchOf(rt, new RegExp(`^(?:${regexOf(self).source})$`, regexOf(self).flags).exec(rt.str(input))), toString: (rt, self) => self.f.pattern } },
  Pattern: { static: { compile: (rt, [pattern]) => { const obj = new Obj(rt.cls('Pattern')); obj.n.regex = javaPattern(rt, makeRegex(rt, pattern)); return obj } }, call: { matcher: (rt, self, [input]) => { const obj = new Obj(rt.cls('Matcher')); obj.n = { regex: self.n.regex, input: rt.str(input) }; return obj } } },
  Matcher: { call: { matches: (rt, { n }) => new RegExp(`^(?:${n.regex.source})$`, n.regex.flags).test(n.input), find: (rt, { n }) => n.regex.test(n.input) } },
  System: { static: { currentTimeMillis: (rt) => BigInt(Math.floor(now(rt))), nanoTime: (rt) => BigInt(Math.floor(now(rt) * 1e6)), exit: (rt) => { rt.host.exit?.(); return UNIT } } },
  Math: { statics: { PI: dbl(Math.PI) }, static: { random: (rt) => real(rt.random()), abs: (rt, [value]) => FUN.abs(rt, [value]), sqrt: math1(Math.sqrt), pow: (rt, [a, b]) => real(Math.pow(num(a), num(b))), round: (rt, [value]) => toLong(real(Math.floor(num(value) + 0.5))), floor: math1(Math.floor), ceil: math1(Math.ceil), max: (rt, [a, b]) => rt.cmp(a, b) >= 0 ? a : b, min: (rt, [a, b]) => rt.cmp(a, b) <= 0 ? a : b, sin: math1(Math.sin), cos: math1(Math.cos), toRadians: math1((value) => value / 180 * Math.PI) } },
  Locale: { make: { new: (rt, cls, [language, country]) => { const obj = new Obj(cls); obj.n.tag = country ? `${language}-${country}` : language; return obj } }, get: { language: (rt, self) => self.n.tag.split('-')[0] }, call: { toString: (rt, self) => self.n.tag.replace('-', '_') }, statics: { US: locale('en-US'), ENGLISH: locale('en'), UK: locale('en-GB'), GERMANY: locale('de-DE'), ROOT: locale('en') }, static: { getDefault: (rt) => locale(rt.host.locale || 'en-US')(rt), forLanguageTag: (rt, [tag]) => locale(tag)(rt) } },
  Date: { make: { new: (rt, cls, [time]) => makeDate(rt, time === undefined ? now(rt) : num(time)) }, get: { time: (rt, self) => BigInt(Math.floor(self.n.time)) }, set: { time: (rt, self, value) => { self.n.time = num(value) } }, call: { before: (rt, self, [other]) => self.n.time < other.n.time, after: (rt, self, [other]) => self.n.time > other.n.time, compareTo: (rt, self, [other]) => self.n.time - other.n.time, toString: (rt, self) => dateFormat(rt, "EEE MMM dd HH:mm:ss 'GMT' yyyy", self.n.time, 'en-US') }, eq: (rt, a, b) => b instanceof Obj && a.n.time === b.n.time },
  Calendar: { statics: FIELD, static: { getInstance: (rt) => { const obj = new Obj(rt.cls('Calendar')); obj.n.date = new Date(now(rt)); return obj } }, get: { time: (rt, self) => makeDate(rt, self.n.date.getTime()), timeInMillis: (rt, self) => BigInt(self.n.date.getTime()), firstDayOfWeek: () => 2 }, set: { time: (rt, self, value) => { self.n.date = new Date(value.n.time) }, timeInMillis: (rt, self, value) => { self.n.date = new Date(num(value)) }, firstDayOfWeek: () => {} }, call: { get: (rt, self, [field]) => readField(self.n.date, field), set: (rt, self, args) => { if (args.length === 2) writeField(self.n.date, args[0], args[1]); else { const { date } = self.n; self.n.date = new Date(args[0], args[1], args[2], args[3] ?? date.getHours(), args[4] ?? date.getMinutes(), date.getSeconds()) } return UNIT }, add: (rt, self, [field, amount]) => { const { date } = self.n; if (field === 1 || field === 2) { const day = date.getDate(); date.setDate(1); if (field === 1) date.setFullYear(date.getFullYear() + amount); else date.setMonth(date.getMonth() + amount); date.setDate(Math.min(day, new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate())) } else writeField(date, field === 7 || field === 6 ? 5 : field === 10 ? 11 : field, (field === 7 || field === 6 ? date.getDate() : field === 10 ? date.getHours() : readField(date, field)) + amount); return UNIT }, getActualMaximum: (rt, self, [field]) => field === 5 ? new Date(self.n.date.getFullYear(), self.n.date.getMonth() + 1, 0).getDate() : field === 2 ? 11 : 0 } },
  UUID: { static: { randomUUID: (rt) => { const obj = new Obj(rt.cls('UUID')); const hex = () => Math.floor(rt.random() * 16).toString(16); obj.n.text = 'xxxxxxxx-xxxx-4xxx-axxx-xxxxxxxxxxxx'.replace(/x/g, hex); return obj } }, call: { toString: (rt, self) => self.n.text } },
  SimpleDateFormat: { make: { new: (rt, cls, [pattern, tag]) => { const obj = new Obj(cls); obj.n = { pattern, tag: tagOf(rt, tag) }; return obj } }, call: { format: (rt, self, [date]) => dateFormat(rt, self.n.pattern, date instanceof Obj ? date.n.time ?? date.n.date.getTime() : num(date), self.n.tag), parse: (rt, self, [source]) => { const time = dateParse(self.n.pattern, source); return time === null ? rt.throw('IllegalArgumentException', `Unparseable date: "${source}"`) : makeDate(rt, time) } } },
  DecimalFormat: { make: { new: (rt, cls, [pattern]) => { const obj = new Obj(cls); obj.n.pattern = pattern; return obj } }, call: { format: (rt, self, [value]) => decimal(rt, self.n.pattern, value) } },
}
delete NATIVE.Throwable.call.printStackTrace

const maxOf = (sign) => (rt, args) => args.filter((value) => value !== undefined).reduce((best, value) => sign * rt.cmp(value, best) > 0 ? value : best)
const makeArray = (type) => function* make(rt, [size, init]) { const out = []; for (let index = 0; index < size; index += 1) out.push(init ? yield* rt.call(init, [index]) : type === 'DoubleArray' ? real(0) : type === 'LongArray' ? 0n : type === 'BooleanArray' ? false : type === 'CharArray' ? chr('\0') : 0); return new KArray(out, type) }
for (const type of ['IntArray', 'DoubleArray', 'LongArray', 'BooleanArray', 'CharArray']) NATIVE[type] = { make: { new: (rt, cls, args) => makeArray(type)(rt, args) } }
function* result(rt, block, args, self) { const obj = new Obj(rt.cls('Result')); const depth = rt.frames.length; try { obj.n = { ok: true, value: yield* rt.call(block, args, self) } } catch (signal) { const error = rt.wrapError(signal); if (!(error instanceof KtThrow)) throw signal; rt.frames.length = depth; obj.n = { ok: false, error: error.value } } return obj }
any.runCatching = (rt, self, [block]) => result(rt, block, [], self)

export const FUN = {
  println: (rt, [value = '']) => { rt.host.print?.(`${rt.str(value)}\n`); return UNIT },
  print: (rt, [value]) => { rt.host.print?.(rt.str(value)); return UNIT },
  readLine: () => null, readln: (rt) => rt.throw('RuntimeException', 'EOF has already been reached'),
  *run(rt, [block]) { return yield* rt.call(block, []) },
  *with(rt, [receiver, block]) { return yield* rt.call(block, [], receiver) },
  *repeat(rt, [times, action]) { for (let index = 0; index < times; index += 1) yield* rt.call(action, [index]); return UNIT },
  lazy: (rt, [initializer]) => { const obj = new Obj(rt.cls('Lazy')); obj.n = { lazy: true, initializer }; return obj },
  *require(rt, [value, message]) { if (!value) rt.throw('IllegalArgumentException', message ? rt.str(yield* rt.call(message, [])) : 'Failed requirement.'); return UNIT },
  *check(rt, [value, message]) { if (!value) rt.throw('IllegalStateException', message ? rt.str(yield* rt.call(message, [])) : 'Check failed.'); return UNIT },
  requireNotNull: (rt, [value]) => value ?? rt.throw('IllegalArgumentException', 'Required value was null.'), checkNotNull: (rt, [value]) => value ?? rt.throw('IllegalStateException', 'Required value was null.'),
  error: (rt, [message]) => rt.throw('IllegalStateException', rt.str(message)), TODO: (rt, [reason]) => rt.throw('NotImplementedError', `An operation is not implemented${reason ? `: ${reason}` : '.'}`),
  runCatching: (rt, [block]) => result(rt, block, []),
  *Array(rt, [size, init]) { const out = []; for (let index = 0; index < size; index += 1) out.push(yield* rt.call(init, [index])); return new KArray(out) },
  arrayOf: (rt, [values]) => new KArray([...values]), arrayOfNulls: (rt, [size]) => new KArray(Array(size).fill(null)), emptyArray: () => new KArray([]),
  intArrayOf: (rt, [values]) => new KArray([...values], 'IntArray'), doubleArrayOf: (rt, [values]) => new KArray([...values], 'DoubleArray'), longArrayOf: (rt, [values]) => new KArray(values.map(BigInt), 'LongArray'), booleanArrayOf: (rt, [values]) => new KArray([...values], 'BooleanArray'), charArrayOf: (rt, [values]) => new KArray([...values], 'CharArray'),
  compareValues: (rt, [a, b]) => rt.cmp(a, b),
  abs: (rt, [value]) => typeof value === 'number' ? Math.abs(value) | 0 : typeof value === 'bigint' ? value < 0n ? -value : value : new Dbl(Math.abs(value.v), value.float),
  sqrt: math1(Math.sqrt), cbrt: math1(Math.cbrt), sin: math1(Math.sin), cos: math1(Math.cos), tan: math1(Math.tan), asin: math1(Math.asin), acos: math1(Math.acos), atan: math1(Math.atan), exp: math1(Math.exp), ln: math1(Math.log), log10: math1(Math.log10), log2: math1(Math.log2), ceil: math1(Math.ceil), floor: math1(Math.floor), truncate: math1(Math.trunc), sign: math1(Math.sign), round: math1(halfEven),
  atan2: (rt, [y, x]) => real(Math.atan2(num(y), num(x))), hypot: (rt, [x, y]) => real(Math.hypot(num(x), num(y))),
  min: maxOf(-1), max: maxOf(1), minOf: maxOf(-1), maxOf: maxOf(1),
  Random: (rt, [seed]) => { const obj = new Obj(rt.cls('Random')); if (seed !== undefined) { let state = toInt(seed) ^ 0x5deece6d; obj.n.next = () => { state = (state + 0x6d2b79f5) | 0; let value = Math.imul(state ^ (state >>> 15), 1 | state); value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value; return ((value ^ (value >>> 14)) >>> 0) / 4294967296 } } return obj },
  listOf: (rt, [values = []]) => list([...values]), listOfNotNull: (rt, [values]) => list(values.filter((value) => value !== null)), mutableListOf: (rt, [values = []]) => list([...values], true), arrayListOf: (rt, [values = []]) => list([...values], true), emptyList: () => list([]),
  *List(rt, [size, init]) { const out = []; for (let index = 0; index < size; index += 1) out.push(yield* rt.call(init, [index])); return list(out) },
  *MutableList(rt, [size, init]) { const out = []; for (let index = 0; index < size; index += 1) out.push(yield* rt.call(init, [index])); return list(out, true) },
  *buildList(rt, [block]) { const out = list([], true); yield* rt.call(block, [], out); out.mutable = false; return out },
  setOf: (rt, [values = []]) => rt.set(values), mutableSetOf: (rt, [values = []]) => rt.set(values, true), hashSetOf: (rt, [values = []]) => rt.set(values, true), emptySet: (rt) => rt.set([]),
  mapOf: (rt, [pairs = []]) => rt.map(pairs.map((pair) => [pair.f.first, pair.f.second])), mutableMapOf: (rt, [pairs = []]) => rt.map(pairs.map((pair) => [pair.f.first, pair.f.second]), true), hashMapOf: (rt, args) => FUN.mutableMapOf(rt, args), linkedMapOf: (rt, args) => FUN.mutableMapOf(rt, args), emptyMap: () => new KMap(),
  *generateSequence(rt, [seed, next]) { const out = []; let value = seed; while (value !== null && out.length < 10000) { out.push(value); value = yield* rt.call(next, [value]) } return list(out) },
  compareBy: (rt, [selectors]) => selectors.length === 1 ? order(rt, selectors[0]) : selectors.slice(1).reduce((all, selector) => compare.then(rt, all, selector, 1), order(rt, selectors[0])),
  compareByDescending: (rt, [selector]) => new KFun({ params: [1, 2], native: function* run([a, b]) { return -(yield* compareWith(rt, selector, [a, b])) } }),
  *buildString(rt, [block]) { const builder = new Builder(); yield* rt.call(block, [], builder); return builder.s },
  constants: { PI: dbl(Math.PI), E: dbl(Math.E) },
}
// Comparator.reversed() i obiekty wyjątków.
const reverseText = any.reversed
any.reversed = (rt, self) => self instanceof KFun ? new KFun({ params: [1, 2], native: function* run([a, b]) { return -(yield* rt.call(self, [a, b])) } }) : reverseText
