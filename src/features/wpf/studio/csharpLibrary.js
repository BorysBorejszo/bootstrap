// Biblioteka standardowa .NET dostępna w symulacji: teksty, liczby, kolekcje, LINQ, daty, pliki w pamięci.
import { Num, Char, EnumValue, TypeRef, CsObject, Native, Delegate, Multicast, CsTuple, CsList, CsGrid, CsDict, CsTask, NUMERIC, isNumber, isNumeric, raw, numberType, num, dbl, arithmetic, keyOf, identity, formatNumber, parseNumber, fixed, formatDate, formatSpan, dateNow, dateOf, spanOf, parseDate, DAY_NAMES } from './csharpValues.js'

export const STATIC_TYPES = new Set('Math MathF Convert Console Debug Trace DateTime DateOnly TimeSpan Guid Random StringBuilder List Dictionary HashSet Queue Stack ObservableCollection LinkedList SortedDictionary IEnumerable IList ICollection KeyValuePair Tuple Task Thread Environment File Directory Path Enum Array Enumerable String Int32 Double Decimal Boolean Char Object CultureInfo StringComparison DayOfWeek Stopwatch Regex Func Action Predicate EventHandler Interlocked GC Activator Nullable Type MidpointRounding StringSplitOptions Comparer StringComparer PropertyChangedEventHandler CancellationToken Delegate'.split(' '))
const ALIASES = { String: 'string', Int32: 'int', Double: 'double', Decimal: 'decimal', Boolean: 'bool', Char: 'char', Int64: 'long', Single: 'float', MathF: 'Math', Trace: 'Debug', SortedDictionary: 'Dictionary' }
const files = new Map()
// Sprawdzanie zadania zaczyna od pustego dysku, a potem oddaje pliki zapisane przez uruchomiony program ucznia.
export function isolateFiles() { const saved = [...files]; files.clear(); return () => { files.clear(); for (const [name, content] of saved) files.set(name, content) } }
const lists = new Set(['List', 'ObservableCollection', 'Queue', 'Stack', 'HashSet', 'LinkedList'])
const enumerable = (a) => new CsList('Enumerable', a)
const text = (value) => typeof value === 'string' ? value : value instanceof Char ? String.fromCharCode(value.c) : value === null || value === undefined ? '' : String(value)
const invariantArg = (values) => values.some((value) => value instanceof Native && value.type === 'CultureInfo' && value.f.invariant)

export function stringify(value, interp, format = '', invariant = false) {
  if (value === null || value === undefined) return ''
  if (typeof value === 'string') return value
  if (typeof value === 'boolean') return value ? 'True' : 'False'
  if (isNumber(value)) return formatNumber(value, format, invariant)
  if (value instanceof Char) return String.fromCharCode(value.c)
  if (value instanceof EnumValue) return format === 'D' ? String(value.value) : value.name
  if (value instanceof CsTuple) return `(${value.items.map((item) => interp.runSync(interp.text(item))).join(', ')})`
  if (value instanceof TypeRef) return value.name
  if (value instanceof Native) {
    const f = value.f
    if (value.type === 'DateTime') return formatDate(f.ms, format || 'G')
    if (value.type === 'TimeSpan') return formatSpan(f.ms, format)
    if (value.type === 'KeyValuePair') return `[${interp.runSync(interp.text(f.Key))}, ${interp.runSync(interp.text(f.Value))}]`
    if (value.type === 'StringBuilder' || value.type === 'Guid' || value.type === 'Match') return f.s
    if (value.type === 'Thickness') return ['Left', 'Top', 'Right', 'Bottom'].map((side) => formatNumber(f[side])).join(';')
    if (value.type === 'SolidColorBrush' || value.type === 'Color') return f.css
    return value.type === 'CultureInfo' ? f.Name : `System.Windows.${value.type}`
  }
  if (value instanceof CsList) return value.kind === 'Array' ? `System.${interp.typeNameOf(value)}` : `System.Collections.Generic.${value.kind}\`1[${value.element?.name || 'System.Object'}]`
  if (value instanceof CsObject) return interp.runSync(interp.text(value, format))
  return value.csText?.(interp) ?? interp.typeNameOf(value)
}

// --- porównywanie do sortowania ---
export function compareValues(a, b, interp) {
  if (a === b) return 0
  if (a === null || a === undefined) return -1
  if (b === null || b === undefined) return 1
  if (isNumeric(a) && isNumeric(b)) return raw(a) - raw(b)
  if (typeof a === 'string') return a.localeCompare(text(b), 'pl')
  if (typeof a === 'boolean') return Number(a) - Number(b)
  if (a instanceof Native && a.f.ms !== undefined) return a.f.ms - b.f.ms
  if (a instanceof EnumValue) return a.value - b.value
  if (a instanceof CsTuple) { for (let index = 0; index < a.items.length; index += 1) { const result = compareValues(a.items[index], b.items[index], interp); if (result) return result } return 0 }
  if (a instanceof CsObject && a.cls.findMethod('CompareTo')) return raw(interp.runSync(interp.callMember(a, 'CompareTo', [{ value: b }], null)))
  return interp.fail('InvalidOperationException', 'Failed to compare two elements in the array.')
}

const sum = (items, interp) => items.reduce((total, item) => item === null ? total : arithmetic('+', total, item, interp.fail), items.length && items[0] instanceof Num ? num(0, items[0].t, 0) : 0)

function* select(items, delegate, interp) {
  const result = []
  for (let index = 0; index < items.length; index += 1) result.push(yield* interp.callDelegate(delegate, delegate.arity === 2 ? [items[index], index] : [items[index]]))
  return result
}

const LINQ = {
  *Where(a, [test], interp) { const keep = yield* select(a, test, interp); return enumerable(a.filter((_, index) => keep[index])) },
  *Select(a, [map], interp) { return enumerable(yield* select(a, map, interp)) },
  *SelectMany(a, [map], interp) { return enumerable((yield* select(a, map, interp)).flatMap((entry) => interp.iterate(entry))) },
  *Any(a, [test], interp) { return test ? (yield* select(a, test, interp)).some(Boolean) : a.length > 0 },
  *All(a, [test], interp) { return (yield* select(a, test, interp)).every(Boolean) },
  *Count(a, [test], interp) { return test ? (yield* select(a, test, interp)).filter(Boolean).length : a.length },
  *Sum(a, [map], interp) { return sum(map ? yield* select(a, map, interp) : a, interp) },
  *Average(a, [map], interp) { const items = map ? yield* select(a, map, interp) : a; if (!items.length) interp.fail('InvalidOperationException', 'Sequence contains no elements'); const total = sum(items, interp); return numberType(total) === 'decimal' ? num(raw(total) / items.length, 'decimal') : dbl(raw(total) / items.length) },
  *Min(a, [map], interp) { return yield* LINQ.extreme(a, map, interp, -1) },
  *Max(a, [map], interp) { return yield* LINQ.extreme(a, map, interp, 1) },
  *extreme(a, map, interp, sign) { const items = map ? yield* select(a, map, interp) : a; if (!items.length) interp.fail('InvalidOperationException', 'Sequence contains no elements'); return items.reduce((best, item) => compareValues(item, best, interp) * sign > 0 ? item : best) },
  *MinBy(a, [map], interp) { const keys = yield* select(a, map, interp); return a.length ? a[keys.reduce((best, key, index) => compareValues(key, keys[best], interp) < 0 ? index : best, 0)] : null },
  *MaxBy(a, [map], interp) { const keys = yield* select(a, map, interp); return a.length ? a[keys.reduce((best, key, index) => compareValues(key, keys[best], interp) > 0 ? index : best, 0)] : null },
  *First(a, [test], interp) { const list = test ? (yield* LINQ.Where(a, [test], interp)).a : a; if (!list.length) interp.fail('InvalidOperationException', test ? 'Sequence contains no matching element' : 'Sequence contains no elements'); return list[0] },
  *Last(a, [test], interp) { const list = test ? (yield* LINQ.Where(a, [test], interp)).a : a; if (!list.length) interp.fail('InvalidOperationException', 'Sequence contains no elements'); return list.at(-1) },
  *FirstOrDefault(a, [test], interp, source) { const list = test ? (yield* LINQ.Where(a, [test], interp)).a : a; return list.length ? list[0] : defaultFor(a, source, interp) },
  *LastOrDefault(a, [test], interp, source) { const list = test ? (yield* LINQ.Where(a, [test], interp)).a : a; return list.length ? list.at(-1) : defaultFor(a, source, interp) },
  *Single(a, [test], interp) { const list = test ? (yield* LINQ.Where(a, [test], interp)).a : a; if (list.length !== 1) interp.fail('InvalidOperationException', list.length ? 'Sequence contains more than one element' : 'Sequence contains no elements'); return list[0] },
  *SingleOrDefault(a, [test], interp, source) { const list = test ? (yield* LINQ.Where(a, [test], interp)).a : a; if (list.length > 1) interp.fail('InvalidOperationException', 'Sequence contains more than one element'); return list.length ? list[0] : defaultFor(a, source, interp) },
  *OrderBy(a, [map], interp) { return yield* LINQ.sort([{ map, sign: 1 }], a, interp) },
  *OrderByDescending(a, [map], interp) { return yield* LINQ.sort([{ map, sign: -1 }], a, interp) },
  *ThenBy(a, [map], interp, source) { return yield* LINQ.sort([...(source.keys || []), { map, sign: 1 }], source.source || a, interp) },
  *ThenByDescending(a, [map], interp, source) { return yield* LINQ.sort([...(source.keys || []), { map, sign: -1 }], source.source || a, interp) },
  *sort(keys, a, interp) {
    const columns = []
    for (const key of keys) columns.push(key.map ? yield* select(a, key.map, interp) : a)
    const order = a.map((_, index) => index).sort((x, y) => { for (let index = 0; index < keys.length; index += 1) { const result = compareValues(columns[index][x], columns[index][y], interp); if (result) return result * keys[index].sign } return x - y })
    const result = enumerable(order.map((index) => a[index]))
    result.keys = keys
    result.source = a
    return result
  },
  *GroupBy(a, [map, value], interp) {
    const keys = yield* select(a, map, interp)
    const values = value ? yield* select(a, value, interp) : a
    const groups = new Map()
    keys.forEach((key, index) => { const id = keyOf(key); if (!groups.has(id)) { const group = enumerable([]); group.key = key; groups.set(id, group) } groups.get(id).a.push(values[index]) })
    return enumerable([...groups.values()])
  },
  *ToDictionary(a, [map, value], interp) { const dict = new CsDict(); const keys = yield* select(a, map, interp); const values = value ? yield* select(a, value, interp) : a; keys.forEach((key, index) => { if (dict.has(key)) interp.fail('ArgumentException', `An item with the same key has already been added. Key: ${stringify(key, interp)}`); dict.set(key, values[index]) }); return dict },
  *TakeWhile(a, [test], interp) { const keep = yield* select(a, test, interp); const stop = keep.indexOf(false); return enumerable(stop < 0 ? [...a] : a.slice(0, stop)) },
  *SkipWhile(a, [test], interp) { const keep = yield* select(a, test, interp); const stop = keep.indexOf(false); return enumerable(stop < 0 ? [] : a.slice(stop)) },
  *Aggregate(a, args, interp) { let [seed, fold] = args.length > 1 ? args : [a[0], args[0]]; for (const item of args.length > 1 ? a : a.slice(1)) seed = yield* interp.callDelegate(fold, [seed, item]); return seed },
  *Zip(a, [other, map], interp) { const b = interp.iterate(other); const result = []; for (let index = 0; index < Math.min(a.length, b.length); index += 1) result.push(map ? yield* interp.callDelegate(map, [a[index], b[index]]) : new CsTuple([a[index], b[index]], ['First', 'Second'])); return enumerable(result) },
  *Join(a, [other, left, right, map], interp) { const b = interp.iterate(other); const lefts = yield* select(a, left, interp); const rights = yield* select(b, right, interp); const result = []; for (let i = 0; i < a.length; i += 1) for (let j = 0; j < b.length; j += 1) if (interp.equals(lefts[i], rights[j])) result.push(yield* interp.callDelegate(map, [a[i], b[j]])); return enumerable(result) },
  *Distinct(a) { const seen = new Set(); return enumerable(a.filter((item) => { const key = keyOf(item); if (seen.has(key)) return false; seen.add(key); return true })) },
  *DistinctBy(a, [map], interp) { const keys = (yield* select(a, map, interp)).map(keyOf); return enumerable(a.filter((_, index) => keys.indexOf(keys[index]) === index)) },
  *Take(a, [count]) { return enumerable(a.slice(0, Math.max(0, raw(count)))) },
  *Skip(a, [count]) { return enumerable(a.slice(Math.max(0, raw(count)))) },
  *TakeLast(a, [count]) { return enumerable(raw(count) ? a.slice(-raw(count)) : []) },
  *Concat(a, [other], interp) { return enumerable([...a, ...interp.iterate(other)]) },
  *Union(a, [other], interp) { return yield* LINQ.Distinct([...a, ...interp.iterate(other)]) },
  *Intersect(a, [other], interp) { const keys = new Set(interp.iterate(other).map(keyOf)); return yield* LINQ.Distinct(a.filter((item) => keys.has(keyOf(item)))) },
  *Except(a, [other], interp) { const keys = new Set(interp.iterate(other).map(keyOf)); return yield* LINQ.Distinct(a.filter((item) => !keys.has(keyOf(item)))) },
  *Append(a, [item]) { return enumerable([...a, item]) },
  *Prepend(a, [item]) { return enumerable([item, ...a]) },
  *Reverse(a) { return enumerable([...a].reverse()) },
  *ElementAt(a, [index], interp) { interp.checkIndex(raw(index), a.length, null); return a[raw(index)] },
  *ElementAtOrDefault(a, [index]) { return a[raw(index)] ?? null },
  *SequenceEqual(a, [other], interp) { const b = interp.iterate(other); return a.length === b.length && a.every((item, index) => interp.equals(item, b[index])) },
  *DefaultIfEmpty(a, [value = null]) { return enumerable(a.length ? a : [value]) },
  *Chunk(a, [size]) { const result = []; for (let index = 0; index < a.length; index += raw(size)) result.push(new CsList('Array', a.slice(index, index + raw(size)))); return enumerable(result) },
  *ToList(a, _, interp, source) { return new CsList('List', [...a], source.element) },
  *ToArray(a, _, interp, source) { return new CsList('Array', [...a], source.element) },
  *ToHashSet(a) { return new CsList('HashSet', (yield* LINQ.Distinct(a)).a) },
  *AsEnumerable(a) { return enumerable([...a]) },
  *Contains(a, [item], interp) { return a.some((entry) => interp.equals(entry, item)) },
}

function defaultFor(a, source, interp) {
  if (source?.element) return interp.defaultOf(source.element)
  const sample = a[0]
  return isNumber(sample) ? num(0, numberType(sample)) : typeof sample === 'boolean' ? false : null
}

function* listCall(list, name, values, interp) {
  const a = list.a
  const touch = (result = null) => { list.changed(); return result }
  const own = (value) => list.element ? interp.coerce(value, list.element) : value
  if (list.kind !== 'Enumerable' && list.kind !== 'Array') switch (name) {
    case 'Add': case 'AddLast':
      if (list.kind === 'HashSet') { if (a.some((item) => interp.equals(item, values[0]))) return false; a.push(own(values[0])); return touch(true) }
      a.push(own(values[0])); return touch()
    case 'AddFirst': a.unshift(own(values[0])); return touch()
    case 'AddRange': for (const item of interp.iterate(values[0])) a.push(own(item)); return touch()
    case 'Insert': { const index = raw(values[0]); if (index < 0 || index > a.length) interp.fail('ArgumentOutOfRangeException', "Index must be within the bounds of the List. (Parameter 'index')"); a.splice(index, 0, own(values[1])); return touch() }
    case 'InsertRange': a.splice(raw(values[0]), 0, ...interp.iterate(values[1])); return touch()
    case 'Remove': { const index = a.findIndex((item) => interp.equals(item, values[0])); if (index < 0) return false; a.splice(index, 1); return touch(true) }
    case 'RemoveAt': interp.checkIndex(raw(values[0]), a.length, list); a.splice(raw(values[0]), 1); return touch()
    case 'RemoveRange': a.splice(raw(values[0]), raw(values[1])); return touch()
    case 'RemoveAll': case 'RemoveWhere': { const drop = yield* select([...a], values[0], interp); const kept = a.filter((_, index) => !drop[index]); const count = a.length - kept.length; a.splice(0, a.length, ...kept); return touch(count) }
    case 'RemoveFirst': a.shift(); return touch()
    case 'RemoveLast': a.pop(); return touch()
    case 'Clear': a.length = 0; return touch()
    case 'Move': { const [item] = a.splice(raw(values[0]), 1); a.splice(raw(values[1]), 0, item); return touch() }
    case 'Enqueue': case 'Push': a.push(own(values[0])); return touch()
    case 'Dequeue': if (!a.length) interp.fail('InvalidOperationException', 'Queue empty.'); return touch(a.shift())
    case 'Pop': if (!a.length) interp.fail('InvalidOperationException', 'Stack empty.'); return touch(a.pop())
    case 'Peek': if (!a.length) interp.fail('InvalidOperationException', list.kind === 'Stack' ? 'Stack empty.' : 'Queue empty.'); return list.kind === 'Stack' ? a.at(-1) : a[0]
    case 'Sort': {
      const compare = values[0] instanceof Delegate ? null : undefined
      if (compare === null) { for (let i = 1; i < a.length; i += 1) for (let j = i; j > 0 && raw(yield* interp.callDelegate(values[0], [a[j - 1], a[j]])) > 0; j -= 1) [a[j - 1], a[j]] = [a[j], a[j - 1]] } else a.sort((x, y) => compareValues(x, y, interp))
      return touch()
    }
    case 'Reverse': a.reverse(); return touch()
    case 'AsReadOnly': return list
    case 'UnionWith': for (const item of interp.iterate(values[0])) if (!a.some((entry) => interp.equals(entry, item))) a.push(item); return touch()
    case 'GetRange': return new CsList('List', a.slice(raw(values[0]), raw(values[0]) + raw(values[1])), list.element)
    case 'Find': { const keep = yield* select(a, values[0], interp); const index = keep.indexOf(true); return index < 0 ? defaultFor(a, list, interp) : a[index] }
    case 'FindAll': return new CsList('List', (yield* LINQ.Where(a, values, interp)).a, list.element)
    case 'Exists': return yield* LINQ.Any(a, values, interp)
    case 'TrueForAll': return yield* LINQ.All(a, values, interp)
    case 'ConvertAll': return new CsList('List', yield* select(a, values[0], interp))
    case 'ForEach': yield* select([...a], values[0], interp); return null
  }
  switch (name) {
    case 'IndexOf': return a.findIndex((item) => interp.equals(item, values[0]))
    case 'LastIndexOf': return a.findLastIndex((item) => interp.equals(item, values[0]))
    case 'FindIndex': return (yield* select(a, values[0], interp)).indexOf(true)
    case 'CopyTo': interp.iterate(list).forEach((item, index) => { values[0].a[(values[1] || 0) + index] = item }); return null
    case 'GetLength': return a.length
    case 'Clone': return new CsList(list.kind, [...a], list.element)
    case 'SetValue': a[raw(values[1])] = values[0]; return null
    case 'GetValue': return a[raw(values[0])]
  }
  return undefined
}

function stringCall(value, name, values, interp) {
  const ignoreCase = values.some((entry) => entry instanceof EnumValue && entry.name.endsWith('IgnoreCase'))
  const fold = (entry) => ignoreCase ? text(entry).toLowerCase() : text(entry)
  const source = fold(value)
  const chars = () => values.flatMap((entry) => entry instanceof CsList ? entry.a : [entry]).filter((entry) => entry instanceof Char || typeof entry === 'string').map(text)
  const range = (start, length) => { if (start < 0 || length < 0 || start + length > value.length) interp.fail('ArgumentOutOfRangeException', `Index and length must refer to a location within the string. (Parameter 'length')`) }
  switch (name) {
    case 'ToUpper': case 'ToUpperInvariant': return value.toUpperCase()
    case 'ToLower': case 'ToLowerInvariant': return value.toLowerCase()
    case 'Trim': case 'TrimStart': case 'TrimEnd': {
      const set = chars().join('')
      const inSet = (char) => set ? set.includes(char) : /\s/.test(char)
      let start = 0
      let end = value.length
      if (name !== 'TrimEnd') while (start < end && inSet(value[start])) start += 1
      if (name !== 'TrimStart') while (end > start && inSet(value[end - 1])) end -= 1
      return value.slice(start, end)
    }
    case 'Contains': return source.includes(fold(values[0]))
    case 'StartsWith': return source.startsWith(fold(values[0]))
    case 'EndsWith': return source.endsWith(fold(values[0]))
    case 'IndexOf': return source.indexOf(fold(values[0]), isNumber(values[1]) ? raw(values[1]) : 0)
    case 'LastIndexOf': return source.lastIndexOf(fold(values[0]))
    case 'IndexOfAny': { const set = chars(); return [...value].findIndex((char) => set.includes(char)) }
    case 'Substring': { const start = raw(values[0]); const length = values.length > 1 ? raw(values[1]) : value.length - start; range(start, length); return value.substr(start, length) }
    case 'Replace': return text(values[0]) ? value.split(text(values[0])).join(text(values[1])) : interp.fail('ArgumentException', "The value cannot be an empty string. (Parameter 'oldValue')")
    case 'Remove': { const start = raw(values[0]); range(start, values.length > 1 ? raw(values[1]) : 0); return value.slice(0, start) + (values.length > 1 ? value.slice(start + raw(values[1])) : '') }
    case 'Insert': range(raw(values[0]), 0); return value.slice(0, raw(values[0])) + text(values[1]) + value.slice(raw(values[0]))
    case 'PadLeft': return value.padStart(raw(values[0]), values[1] ? text(values[1]) : ' ')
    case 'PadRight': return value.padEnd(raw(values[0]), values[1] ? text(values[1]) : ' ')
    case 'Split': {
      const separators = chars()
      const options = values.filter((entry) => entry instanceof EnumValue).map((entry) => entry.name).join(',')
      const pattern = separators.length ? new RegExp(separators.map((entry) => entry.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')) : /\s/
      let parts = value.split(pattern)
      const limit = values.find(isNumber)
      if (limit !== undefined && parts.length > raw(limit)) { const head = parts.slice(0, raw(limit) - 1); let rest = value; for (const part of head) rest = rest.slice(part.length).replace(pattern, ''); parts = [...head, rest] }
      if (options.includes('Trim')) parts = parts.map((part) => part.trim())
      if (options.includes('RemoveEmpty')) parts = parts.filter(Boolean)
      return new CsList('Array', parts, { name: 'string' })
    }
    case 'ToCharArray': return new CsList('Array', interp.iterate(value), { name: 'char' })
    case 'CompareTo': return Math.sign(value.localeCompare(text(values[0]), 'pl'))
    case 'Equals': return typeof values[0] === 'string' && source === fold(values[0])
    case 'ToString': case 'Normalize': return value
    default: return undefined
  }
}

export function formatString(format, args, interp, english = false) {
  return format.replace(/\{\{|\}\}|\{(\d+)(?:,(-?\d+))?(?::([^}]*))?\}/g, (token, index, align, spec) => {
    if (token === '{{') return '{'
    if (token === '}}') return '}'
    if (Number(index) >= args.length) interp.fail('FormatException', 'Index (zero based) must be greater than or equal to zero and less than the size of the argument list.')
    const value = english && !(args[index] instanceof CsObject) ? stringify(args[index], interp, spec || '', true).replace('¤', '$') : interp.runSync(interp.text(args[index], spec || ''))
    return align ? Number(align) > 0 ? value.padStart(Number(align)) : value.padEnd(-Number(align)) : value
  })
}

export function builtinMember(target, name, interp) {
  if (typeof target === 'string') return name === 'Length' ? target.length : undefined
  if (target instanceof CsList) {
    if (name === 'Length' && target.kind === 'Array') return target.a.length
    if (name === 'Count' && target.kind !== 'Array') return target.a.length
    if (name === 'Key' && target.key !== undefined) return target.key
    if (name === 'Rank') return 1
    if (name === 'CollectionChanged') return null
    return undefined
  }
  if (target instanceof CsGrid) return name === 'Length' ? target.a.length : name === 'Rank' ? target.dims.length : undefined
  if (target instanceof CsDict) {
    if (name === 'Count') return target.m.size
    if (name === 'Keys') return enumerable([...target.m.values()].map(([key]) => key))
    if (name === 'Values') return enumerable([...target.m.values()].map(([, value]) => value))
    return undefined
  }
  if (target instanceof CsTuple) { const index = /^Item(\d+)$/.test(name) ? Number(name.slice(4)) - 1 : target.names.indexOf(name); return index >= 0 ? target.items[index] : undefined }
  if (target instanceof CsTask) return { IsCompleted: target.done, Result: target.value, IsFaulted: Boolean(target.error) }[name]
  if (target instanceof Delegate || target instanceof Multicast) return undefined
  if (target instanceof TypeRef) return undefined
  if (target instanceof Native) {
    const f = target.f
    if (target.type === 'DateTime') {
      const date = new Date(f.ms)
      switch (name) {
        case 'Year': return date.getUTCFullYear()
        case 'Month': return date.getUTCMonth() + 1
        case 'Day': return date.getUTCDate()
        case 'Hour': return date.getUTCHours()
        case 'Minute': return date.getUTCMinutes()
        case 'Second': return date.getUTCSeconds()
        case 'Millisecond': return date.getUTCMilliseconds()
        case 'DayOfWeek': return new EnumValue('DayOfWeek', DAY_NAMES[date.getUTCDay()], date.getUTCDay())
        case 'DayOfYear': return Math.floor((f.ms - Date.UTC(date.getUTCFullYear(), 0, 1)) / 864e5) + 1
        case 'Date': return dateOf(Math.floor(f.ms / 864e5) * 864e5)
        case 'TimeOfDay': return spanOf(((f.ms % 864e5) + 864e5) % 864e5)
        case 'Ticks': return num((f.ms + 62135596800000) * 10000, 'long')
      }
      return undefined
    }
    if (target.type === 'TimeSpan') {
      const total = { TotalDays: 864e5, TotalHours: 36e5, TotalMinutes: 6e4, TotalSeconds: 1000, TotalMilliseconds: 1 }[name]
      if (total) return dbl(f.ms / total)
      const part = { Days: [864e5, Infinity], Hours: [36e5, 24], Minutes: [6e4, 60], Seconds: [1000, 60], Milliseconds: [1, 1000] }[name]
      return part ? Math.trunc(f.ms / part[0]) % part[1] : undefined
    }
    if (target.type === 'StringBuilder' && name === 'Length') return f.s.length
    if (target.type === 'Stopwatch') { const ms = f.total + (f.start === null ? 0 : performance.now() - f.start); return { ElapsedMilliseconds: num(ms, 'long'), Elapsed: spanOf(ms), IsRunning: f.start !== null }[name] }
    if (target.type === 'Nullable') return undefined
    return name in f ? f[name] : undefined
  }
  if ((isNumber(target) || typeof target === 'boolean' || target instanceof Char || target instanceof EnumValue)) { if (name === 'HasValue') return true; if (name === 'Value') return target }
  void interp
  return undefined
}

export function builtinCall(target, name, args, typeArgs, interp) {
  const values = args.map((arg) => arg.value)
  const invariant = invariantArg(values)
  if (name === 'GetType') return new TypeRef(interp.typeNameOf(target), target instanceof CsObject ? target.cls : null)
  if (name === 'GetHashCode') return Math.trunc([...keyOf(target)].reduce((hash, char) => (Math.imul(hash, 31) + char.charCodeAt(0)) | 0, 7))
  if (typeof target === 'string') { const result = stringCall(target, name, values, interp); if (result !== undefined) return result }
  if (target instanceof CsList) {
    const special = { *run() { const result = yield* listCall(target, name, values, interp); if (result !== undefined) return result; if (LINQ[name]) return yield* LINQ[name](interp.iterate(target), values, interp, target); return yield* generic(target, name, values, typeArgs, interp) } }
    return special.run()
  }
  if (target instanceof CsDict) switch (name) {
    case 'Add': if (target.has(values[0])) interp.fail('ArgumentException', `An item with the same key has already been added. Key: ${stringify(values[0], interp)}`); target.set(values[0], target.valueType ? interp.coerce(values[1], target.valueType) : values[1]); return null
    case 'TryAdd': if (target.has(values[0])) return false; target.set(values[0], values[1]); return true
    case 'ContainsKey': return target.has(values[0])
    case 'ContainsValue': return [...target.m.values()].some(([, value]) => interp.equals(value, values[0]))
    case 'Remove': return target.delete(values[0])
    case 'Clear': target.m.clear(); return null
    case 'TryGetValue': { const found = target.has(values[0]); args[1].ref.v = found ? target.get(values[0]) : target.valueType ? interp.defaultOf(target.valueType) : null; return found }
    case 'GetValueOrDefault': return target.has(values[0]) ? target.get(values[0]) : values[1] ?? (target.valueType ? interp.defaultOf(target.valueType) : null)
  }
  if (target instanceof CsGrid && (name === 'GetLength' || name === 'GetUpperBound')) return target.dims[raw(values[0])] - (name === 'GetLength' ? 0 : 1)
  if (target instanceof CsTask) { if (name === 'Wait' || name === 'ConfigureAwait') return target }
  if (target instanceof Native) {
    const f = target.f
    if (target.type === 'DateTime') {
      const add = { AddDays: 864e5, AddHours: 36e5, AddMinutes: 6e4, AddSeconds: 1000, AddMilliseconds: 1 }[name]
      if (add) return dateOf(f.ms + raw(values[0]) * add)
      if (name === 'AddMonths' || name === 'AddYears') {
        const date = new Date(f.ms)
        const months = date.getUTCFullYear() * 12 + date.getUTCMonth() + raw(values[0]) * (name === 'AddYears' ? 12 : 1)
        const last = new Date(Date.UTC(Math.floor(months / 12), (months % 12) + 1, 0)).getUTCDate()
        return dateOf(Date.UTC(Math.floor(months / 12), months % 12, Math.min(last, date.getUTCDate())) + (((f.ms % 864e5) + 864e5) % 864e5))
      }
      if (name === 'Add') return dateOf(f.ms + values[0].f.ms)
      if (name === 'Subtract') return values[0].type === 'DateTime' ? spanOf(f.ms - values[0].f.ms) : dateOf(f.ms - values[0].f.ms)
      if (name === 'CompareTo') return Math.sign(f.ms - values[0].f.ms)
      const standard = { ToShortDateString: 'd', ToLongDateString: 'D', ToShortTimeString: 't', ToLongTimeString: 'T' }[name]
      if (standard) return formatDate(f.ms, standard)
    }
    if (target.type === 'TimeSpan') { if (name === 'Add') return spanOf(f.ms + values[0].f.ms); if (name === 'Subtract') return spanOf(f.ms - values[0].f.ms) }
    if (target.type === 'StringBuilder') switch (name) {
      case 'Append': f.s += values.length > 1 && isNumber(values[1]) ? text(values[0]).repeat(raw(values[1])) : interp.runSync(interp.text(values[0])); return target
      case 'AppendLine': f.s += `${values.length ? interp.runSync(interp.text(values[0])) : ''}\n`; return target
      case 'AppendFormat': f.s += formatString(values[0], values.slice(1), interp); return target
      case 'Insert': f.s = f.s.slice(0, raw(values[0])) + interp.runSync(interp.text(values[1])) + f.s.slice(raw(values[0])); return target
      case 'Remove': f.s = f.s.slice(0, raw(values[0])) + f.s.slice(raw(values[0]) + raw(values[1])); return target
      case 'Replace': f.s = f.s.split(text(values[0])).join(text(values[1])); return target
      case 'Clear': f.s = ''; return target
    }
    if (target.type === 'Random') {
      f.state = f.state ?? null
      const next = () => { if (f.state === null) return Math.random(); f.state = (f.state + 0x6D2B79F5) | 0; let t = Math.imul(f.state ^ (f.state >>> 15), 1 | f.state); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 }
      if (name === 'Next') { const low = values.length > 1 ? raw(values[0]) : 0; const high = values.length ? raw(values.at(-1)) : 2147483647; if (low > high) interp.fail('ArgumentOutOfRangeException', "'minValue' cannot be greater than maxValue."); return low + Math.floor(next() * (high - low)) }
      if (name === 'NextDouble') return dbl(next())
    }
    if (target.type === 'Stopwatch') {
      if (name === 'Start') { f.start ??= performance.now(); return null }
      if (name === 'Stop') { if (f.start !== null) f.total += performance.now() - f.start; f.start = null; return null }
      if (name === 'Reset' || name === 'Restart') { f.total = 0; f.start = name === 'Restart' ? performance.now() : null; return null }
    }
    if (target.type === 'Regex') return regexCall(f.pattern, f.flags, name, values, interp)
  }
  if (target instanceof EnumValue && name === 'HasFlag') return (target.value & values[0].value) === values[0].value
  if (isNumber(target) && name === 'CompareTo') return Math.sign(raw(target) - raw(values[0]))
  if (target && typeof target !== 'string' && LINQ[name] && (target instanceof CsDict || target instanceof CsGrid)) return LINQ[name](interp.iterate(target), values, interp, target)
  if (typeof target === 'string' && LINQ[name]) return LINQ[name](interp.iterate(target), values, interp, target)
  const host = target?.csType ? interp.host.iterate?.(target) : null
  if (host && LINQ[name]) return LINQ[name](host, values, interp, {})
  if (name === 'ToString') return isNumber(target) ? formatNumber(target, typeof values[0] === 'string' ? values[0] : '', invariant) : stringify(target, interp, typeof values[0] === 'string' ? values[0] : '')
  if (name === 'Equals') return interp.equals(target, values[0])
  if (name === 'GetValueOrDefault') return target
  return undefined
}

function* generic(target, name, values, typeArgs, interp) {
  if (name === 'OfType' || name === 'Cast') return enumerable(interp.iterate(target).filter((item) => name === 'Cast' || interp.isType(item, typeArgs[0])))
  if (name === 'ToString') return stringify(target, interp)
  if (name === 'Equals') return interp.equals(target, values[0])
  return interp.fail('InvalidOperationException', `CS1061: Typ „${interp.typeNameOf(target)}” nie ma metody „${name}” (lub symulacja jej nie obsługuje).`)
}

function regexCall(pattern, flags, name, values, interp) {
  const expression = new RegExp(pattern.replace(/\(\?<(\w+)>/g, '(?<$1>').replace(/\\z|\\Z/g, '$').replace(/\\A/g, '^'), flags)
  const wrap = (match) => new Native('Match', { s: match?.[0] ?? '', Success: Boolean(match), Value: match?.[0] ?? '', Index: match?.index ?? 0, Length: match?.[0].length ?? 0, Groups: new CsList('Array', [...(match || [])].map((group) => new Native('Match', { s: group ?? '', Value: group ?? '', Success: group !== undefined }))) })
  if (name === 'IsMatch') return expression.test(text(values[0]))
  if (name === 'Match') return wrap(expression.exec(text(values[0])))
  if (name === 'Matches') return enumerable([...text(values[0]).matchAll(new RegExp(expression.source, `${flags}g`))].map(wrap))
  if (name === 'Replace') return text(values[0]).replace(new RegExp(expression.source, `${flags}g`), text(values[1]))
  if (name === 'Split') return new CsList('Array', text(values[0]).split(expression), { name: 'string' })
  void interp
  return undefined
}

export function createBuiltin(type, values, typeArgs, interp) {
  const name = ALIASES[type] || type
  if (lists.has(name)) return new CsList(name, values[0] && !isNumber(values[0]) ? interp.iterate(values[0]).slice() : [], typeArgs?.[0] || null)
  switch (name) {
    case 'Dictionary': { const dict = new CsDict(); dict.valueType = typeArgs?.[1]; if (values[0] instanceof CsDict) for (const [key, value] of values[0].m.values()) dict.set(key, value); return dict }
    case 'KeyValuePair': return new Native('KeyValuePair', { Key: values[0], Value: values[1] })
    case 'StringBuilder': return new Native('StringBuilder', { s: typeof values[0] === 'string' ? values[0] : '' })
    case 'Random': return new Native('Random', { state: values.length ? raw(values[0]) : null })
    case 'Stopwatch': return new Native('Stopwatch', { start: null, total: 0 })
    case 'DateTime': return dateOf(Date.UTC(...[0, 1, 2].map((index) => raw(values[index]) - (index === 1 ? 1 : 0)), ...values.slice(3).map(raw)))
    case 'TimeSpan': { const v = values.map(raw); return spanOf(v.length === 1 ? v[0] / 10000 : v.length === 3 ? (v[0] * 3600 + v[1] * 60 + v[2]) * 1000 : (v[0] * 86400 + v[1] * 3600 + v[2] * 60 + v[3]) * 1000 + (v[4] || 0)) }
    case 'CultureInfo': return new Native('CultureInfo', { Name: values[0], invariant: !/^pl/.test(values[0]) })
    case 'Regex': return new Native('Regex', { pattern: values[0], flags: values[1]?.name === 'IgnoreCase' ? 'i' : '' })
    case 'object': case 'Object': return new Native('Object', {})
    case 'string': return values[0] instanceof CsList ? values[0].a.map(text).join('') : text(values[0]).repeat(raw(values[1] ?? 1))
    case 'EventHandler': case 'RoutedEventHandler': case 'Action': case 'Func': case 'PropertyChangedEventHandler': return values[0]
    case 'Tuple': return new CsTuple(values)
    default: return undefined
  }
}

export function staticMember(type, name) {
  const key = ALIASES[type] || type
  if (NUMERIC[key]) {
    const limits = { int: [-2147483648, 2147483647], byte: [0, 255], short: [-32768, 32767], long: [-9223372036854775808, 9223372036854775807], uint: [0, 4294967295], double: [-Number.MAX_VALUE, Number.MAX_VALUE], float: [-3.4028234663852886e38, 3.4028234663852886e38], decimal: [-79228162514264337593543950335, 79228162514264337593543950335] }[key]
    if (name === 'MinValue' || name === 'MaxValue') return num(limits[name === 'MinValue' ? 0 : 1], key)
    if (key === 'double' || key === 'float') return { NaN: num(NaN, key), PositiveInfinity: num(Infinity, key), NegativeInfinity: num(-Infinity, key), Epsilon: num(5e-324, key) }[name]
  }
  switch (key) {
    case 'string': return name === 'Empty' ? '' : undefined
    case 'Math': return name === 'PI' ? dbl(Math.PI) : name === 'E' ? dbl(Math.E) : undefined
    case 'DateTime': return { Now: () => dateOf(dateNow()), UtcNow: () => dateOf(Date.now()), Today: () => dateOf(Math.floor(dateNow() / 864e5) * 864e5), MinValue: () => dateOf(-62135596800000), MaxValue: () => dateOf(253402300799999) }[name]?.()
    case 'TimeSpan': return name === 'Zero' ? spanOf(0) : undefined
    case 'Environment': return { NewLine: '\n', UserName: 'Student', MachineName: 'WPF-STUDIO', TickCount: Math.trunc(performance.now()), CurrentDirectory: 'C:\\WpfCourse' }[name]
    case 'CultureInfo': return /Invariant/.test(name) ? new Native('CultureInfo', { Name: '', invariant: true }) : /Current/.test(name) ? new Native('CultureInfo', { Name: 'pl-PL', invariant: false }) : undefined
    case 'StringComparison': return new EnumValue(key, name, 0)
    case 'StringSplitOptions': return new EnumValue(key, name, { None: 0, RemoveEmptyEntries: 1, TrimEntries: 2 }[name] ?? 0)
    case 'MidpointRounding': return new EnumValue(key, name, { ToEven: 0, AwayFromZero: 1 }[name] ?? 0)
    case 'DayOfWeek': { const index = DAY_NAMES.indexOf(name); return index < 0 ? undefined : new EnumValue(key, name, index) }
    case 'Guid': return name === 'Empty' ? new Native('Guid', { s: '00000000-0000-0000-0000-000000000000' }) : undefined
    case 'Random': return name === 'Shared' ? new Native('Random', { state: null }) : undefined
    case 'Task': return name === 'CompletedTask' ? done(null) : undefined
    default: return undefined
  }
}

const done = (value) => { const task = new CsTask(); task.finish(value); return task }

function roundDouble(value, digits) { const factor = 10 ** digits; const scaled = value * factor; const floor = Math.floor(scaled); const rest = scaled - floor; return (rest > 0.5 || (rest === 0.5 && floor % 2 !== 0) ? floor + 1 : floor) / factor }
function roundEven(value, digits) { const down = Number(fixed(Math.abs(value), digits)); const factor = 10 ** digits; const scaled = Number((Math.abs(value) * factor).toPrecision(15)); const result = Math.abs(scaled % 1 - 0.5) < 1e-9 && Math.floor(scaled) % 2 === 0 ? Math.floor(scaled) / factor : down; return value < 0 ? -result : result }

export function staticCall(type, name, args, typeArgs, interp) {
  const list = args.map((arg) => arg && typeof arg === 'object' && 'value' in arg && !(arg instanceof EnumValue) ? arg : { value: arg })
  const values = list.map((arg) => arg.value)
  const key = ALIASES[type] || type
  const invariant = invariantArg(values)
  if (NUMERIC[key] || key === 'bool' || key === 'DateTime' || key === 'char') {
    const parse = (value) => key === 'bool' ? (/^\s*true\s*$/i.test(value ?? '') ? true : /^\s*false\s*$/i.test(value ?? '') ? false : null) : key === 'DateTime' ? parseDate(value) : key === 'char' ? (value?.length === 1 ? new Char(value.charCodeAt(0)) : null) : parseNumber(value, key, invariant)
    if (name === 'Parse') {
      if (values[0] === null) interp.fail('ArgumentNullException', "Value cannot be null. (Parameter 's')")
      const result = parse(values[0])
      if (result === undefined) interp.fail('OverflowException', `Value was either too large or too small for an ${{ int: 'Int32' }[key] || key}.`)
      if (result === null) interp.fail('FormatException', key === 'bool' ? `String '${values[0]}' was not recognized as a valid Boolean.` : key === 'DateTime' ? `String '${values[0]}' was not recognized as a valid DateTime.` : `The input string '${values[0]}' was not in a correct format.`)
      return result
    }
    if (name === 'TryParse') { const result = parse(values[0]) ?? null; list.at(-1).ref.v = result ?? interp.defaultOf({ name: key }); return result !== null }
    if (key === 'double' || key === 'float') { if (name === 'IsNaN') return Number.isNaN(raw(values[0])); if (name === 'IsInfinity') return Math.abs(raw(values[0])) === Infinity }
    if (key === 'DateTime') { if (name === 'DaysInMonth') return new Date(Date.UTC(raw(values[0]), raw(values[1]), 0)).getUTCDate(); if (name === 'IsLeapYear') return raw(values[0]) % 4 === 0 && (raw(values[0]) % 100 !== 0 || raw(values[0]) % 400 === 0); if (name === 'Compare') return Math.sign(values[0].f.ms - values[1].f.ms) }
    if (key === 'char') {
      const char = typeof values[0] === 'string' ? values[0][raw(values[1])] : text(values[0])
      const result = { IsDigit: /^\p{Nd}$/u, IsNumber: /^\p{N}$/u, IsLetter: /^\p{L}$/u, IsLetterOrDigit: /^[\p{L}\p{Nd}]$/u, IsWhiteSpace: /^\s$/u, IsUpper: /^\p{Lu}$/u, IsLower: /^\p{Ll}$/u, IsPunctuation: /^\p{P}$/u }[name]
      if (result) return result.test(char)
      if (name === 'ToUpper' || name === 'ToUpperInvariant') return new Char(char.toUpperCase().charCodeAt(0))
      if (name === 'ToLower' || name === 'ToLowerInvariant') return new Char(char.toLowerCase().charCodeAt(0))
      if (name === 'GetNumericValue') return dbl(/\d/.test(char) ? Number(char) : -1)
    }
    if (NUMERIC[key] && ['Max', 'Min', 'Abs', 'Round', 'Floor', 'Ceiling', 'Truncate', 'Sign', 'Clamp', 'Pow', 'Sqrt'].includes(name)) return staticCall('Math', name, args, typeArgs, interp)
    if (name === 'IsEvenInteger') return raw(values[0]) % 2 === 0
    if (name === 'IsOddInteger') return Math.abs(raw(values[0]) % 2) === 1
  }
  switch (key) {
    case 'Math': {
      const v = values.filter(isNumeric).map(raw)
      const kinds = values.filter(isNumber).map(numberType)
      const kind = kinds.reduce((best, entry) => NUMERIC[entry] > NUMERIC[best] ? entry : best, 'int')
      const real = kind === 'decimal' ? 'decimal' : 'double'
      if (['Abs', 'Max', 'Min', 'Clamp'].includes(name)) return num(name === 'Abs' ? Math.abs(v[0]) : name === 'Clamp' ? Math.min(Math.max(v[0], v[1]), v[2]) : Math[name.toLowerCase()](...v), kind)
      if (name === 'Round') { const digits = isNumber(values[1]) ? raw(values[1]) : 0; const away = values.some((value) => value instanceof EnumValue && value.name === 'AwayFromZero'); return num(away ? Number(fixed(v[0], digits)) : real === 'decimal' ? roundEven(v[0], digits) : roundDouble(v[0], digits), real) }
      if (name === 'Floor' || name === 'Ceiling' || name === 'Truncate') return num(Math[{ Floor: 'floor', Ceiling: 'ceil', Truncate: 'trunc' }[name]](v[0]), real)
      if (name === 'Sign') return Math.sign(v[0])
      if (name === 'DivRem') return new CsTuple([Math.trunc(v[0] / v[1]), v[0] % v[1]], ['Quotient', 'Remainder'])
      if (name === 'Log' && v.length > 1) return dbl(Math.log(v[0]) / Math.log(v[1]))
      const method = { Pow: 'pow', Sqrt: 'sqrt', Cbrt: 'cbrt', Sin: 'sin', Cos: 'cos', Tan: 'tan', Asin: 'asin', Acos: 'acos', Atan: 'atan', Atan2: 'atan2', Exp: 'exp', Log: 'log', Log10: 'log10', Log2: 'log2', Sinh: 'sinh', Cosh: 'cosh', Tanh: 'tanh' }[name]
      return method ? dbl(Math[method](...v)) : undefined
    }
    case 'Convert': {
      const value = values[0]
      const target = { ToInt32: 'int', ToDouble: 'double', ToDecimal: 'decimal', ToInt64: 'long', ToByte: 'byte', ToSingle: 'float', ToInt16: 'short' }[name]
      if (target) {
        if (value === null) return num(0, target)
        if (typeof value === 'boolean') return num(Number(value), target)
        if (typeof value === 'string') return isNumber(values[1]) ? num(parseInt(value, raw(values[1])), target) : staticCall(target, 'Parse', args, [], interp)
        return num(['double', 'decimal', 'float'].includes(target) ? raw(value) : roundEven(raw(value), 0), target)
      }
      if (name === 'ToString') return isNumber(values[1]) ? raw(value).toString(raw(values[1])) : interp.runSync(interp.text(value))
      if (name === 'ToBoolean') return typeof value === 'string' ? staticCall('bool', 'Parse', args, [], interp) : typeof value === 'boolean' ? value : raw(value) !== 0
      if (name === 'ToChar') return typeof value === 'string' ? new Char(value.charCodeAt(0)) : new Char(raw(value))
      if (name === 'ToDateTime') return staticCall('DateTime', 'Parse', args, [], interp)
      return undefined
    }
    case 'string': {
      if (name === 'IsNullOrEmpty') return !values[0]
      if (name === 'IsNullOrWhiteSpace') return !values[0]?.trim()
      if (name === 'Join') return (values.length === 2 && typeof values[1] !== 'string' && !isNumber(values[1]) ? interp.iterate(values[1]) : values.slice(1)).map((value) => interp.runSync(interp.text(value))).join(text(values[0]))
      if (name === 'Concat') return (values.length === 1 && values[0] instanceof CsList ? values[0].a : values).map((value) => interp.runSync(interp.text(value))).join('')
      if (name === 'Format') return formatString(values[0], values.slice(1), interp)
      if (name === 'Compare') return Math.sign(values[2] === true || values[2]?.name?.endsWith('IgnoreCase') ? text(values[0]).toLowerCase().localeCompare(text(values[1]).toLowerCase(), 'pl') : text(values[0]).localeCompare(text(values[1]), 'pl'))
      if (name === 'Equals') return values[2] ? text(values[0]).toLowerCase() === text(values[1]).toLowerCase() : values[0] === values[1]
      return undefined
    }
    case 'Console': case 'Debug': {
      if (name === 'WriteLine' || name === 'Write' || name === 'Print') {
        const message = typeof values[0] === 'string' && values.length > 1 ? formatString(values[0], values.slice(1), interp) : values.length ? interp.runSync(interp.text(values[0])) : ''
        interp.host.output?.(message, name !== 'Write')
        return null
      }
      if (name === 'Assert') { if (!values[0]) interp.host.output?.(`Debug.Assert: warunek niespełniony${values[1] ? ` — ${values[1]}` : ''}`, true); return null }
      if ((name === 'ReadLine' || name === 'ReadKey') && interp.host.readLine) return interp.host.readLine()
      if (name === 'ReadLine' || name === 'Clear' || name === 'Beep') return null
      return undefined
    }
    case 'TimeSpan': { const unit = { FromDays: 864e5, FromHours: 36e5, FromMinutes: 6e4, FromSeconds: 1000, FromMilliseconds: 1 }[name]; return unit ? spanOf(raw(values[0]) * unit) : undefined }
    case 'Guid': return name === 'NewGuid' ? new Native('Guid', { s: (globalThis.crypto?.randomUUID?.() || '3f2504e0-4f89-41d3-9a0c-0305e82c3301') }) : undefined
    case 'Stopwatch': return name === 'StartNew' ? new Native('Stopwatch', { start: performance.now(), total: 0 }) : undefined
    case 'CultureInfo': return name === 'GetCultureInfo' ? createBuiltin('CultureInfo', values, [], interp) : undefined
    case 'Regex': return regexCall(values[1], values.some((value) => value instanceof EnumValue && value.name === 'IgnoreCase') ? 'i' : '', name, [values[0], values[2]], interp)
    case 'Enumerable':
      if (name === 'Range') return enumerable(Array.from({ length: raw(values[1]) }, (_, index) => raw(values[0]) + index))
      if (name === 'Repeat') return enumerable(Array.from({ length: raw(values[1]) }, () => values[0]))
      if (name === 'Empty') return enumerable([])
      return undefined
    case 'Array': {
      const target = values[0]
      if (name === 'Sort') { target.a.sort((a, b) => compareValues(a, b, interp)); return null }
      if (name === 'Reverse') { target.a.reverse(); return null }
      if (name === 'Clear') { target.a.fill(interp.defaultOf(target.element)); return null }
      if (name === 'Fill') { target.a.fill(values[1]); return null }
      if (name === 'Empty') return new CsList('Array', [], typeArgs[0])
      if (name === 'Resize') { const cell = list[0].ref; const size = raw(values[1]); cell.v = new CsList('Array', Array.from({ length: size }, (_, index) => cell.v.a[index] ?? interp.defaultOf(cell.v.element)), cell.v.element); return null }
      if (name === 'Copy') { for (let index = 0; index < raw(values[2]); index += 1) values[1].a[index] = target.a[index]; return null }
      return { *run() { return yield* listCall(new CsList('List', target.a, target.element), name, values.slice(1), interp) } }.run()
    }
    case 'Enum': {
      const typeName = typeArgs[0]?.name || values[0]?.name
      const info = interp.enumInfo(typeName)
      const entries = info ? [...info.values.values()] : interp.host.enumValues?.(typeName) || []
      if (name === 'GetValues') return new CsList('Array', entries, { name: typeName })
      if (name === 'GetNames') return new CsList('Array', entries.map((entry) => entry.name), { name: 'string' })
      const wanted = text(typeArgs[0] ? values[0] : values[1])
      const ignore = values.includes(true)
      const found = entries.find((entry) => ignore ? entry.name.toLowerCase() === wanted.toLowerCase() : entry.name === wanted) || null
      if (name === 'Parse') return found || interp.fail('ArgumentException', `Requested value '${wanted}' was not found.`)
      if (name === 'TryParse') { list.at(-1).ref.v = found || entries[0] || null; return Boolean(found) }
      if (name === 'IsDefined') return entries.some((entry) => interp.equals(entry, values.at(-1)) || entry.name === values.at(-1))
      return undefined
    }
    case 'Task': {
      if (name === 'Delay') { const task = new CsTask(); interp.host.timer?.(() => task.finish(null), values[0] instanceof Native ? values[0].f.ms : raw(values[0])); return task }
      if (name === 'FromResult') return done(values[0])
      if (name === 'WhenAll') { const tasks = values[0] instanceof CsList ? values[0].a : values; const task = new CsTask(); let left = tasks.length; if (!left) task.finish(null); for (const entry of tasks) entry.then(() => { left -= 1; if (!left) task.finish(new CsList('Array', tasks.map((item) => item.value)), tasks.find((item) => item.error)?.error || null) }); return task }
      if (name === 'WhenAny') { const task = new CsTask(); for (const entry of values) entry.then(() => task.finish(entry)); return task }
      if (name === 'Run') {
        const task = new CsTask()
        interp.host.spawn?.({ *run() { try { let result = yield* interp.callDelegate(values[0], []); if (result instanceof CsTask) { if (!result.done) yield { y: 'wait', task: result }; if (result.error) throw result.error; result = result.value } task.finish(result) } catch (error) { if (!error.value) throw error; task.finish(null, error) } } }.run(), [], true)
        return task
      }
      return undefined
    }
    case 'Thread': return name === 'Sleep' ? { *run() { yield { y: 'sleep', ms: values[0] instanceof Native ? values[0].f.ms : raw(values[0]) }; return null } }.run() : undefined
    case 'Path': {
      if (name === 'Combine') return values.map(text).join('\\').replace(/\\+/g, '\\')
      const file = text(values[0]).split(/[\\/]/).pop()
      if (name === 'GetFileName') return file
      if (name === 'GetFileNameWithoutExtension') return file.replace(/\.[^.]*$/, '')
      if (name === 'GetExtension') return /\.[^.]*$/.exec(file)?.[0] || ''
      return undefined
    }
    case 'Directory': return name === 'Exists' ? true : name === 'GetCurrentDirectory' ? 'C:\\WpfCourse' : name === 'CreateDirectory' ? null : undefined
    case 'File': {
      const path = text(values[0])
      if (name === 'Exists') return files.has(path)
      if (name === 'Delete') { files.delete(path); return null }
      if (name === 'WriteAllText') { files.set(path, text(values[1])); return null }
      if (name === 'WriteAllLines') { files.set(path, `${interp.iterate(values[1]).map(text).join('\n')}\n`); return null }
      if (name === 'AppendAllText') { files.set(path, (files.get(path) || '') + text(values[1])); return null }
      if (name === 'AppendAllLines') { files.set(path, `${(files.get(path) || '') + interp.iterate(values[1]).map(text).join('\n')}\n`); return null }
      if (name === 'ReadAllText' || name === 'ReadAllLines' || name === 'ReadLines') {
        if (!files.has(path)) interp.fail('FileNotFoundException', `Could not find file '${path}'.`)
        const content = files.get(path)
        return name === 'ReadAllText' ? content : new CsList('Array', content.replace(/\n$/, '').split('\n'), { name: 'string' })
      }
      return undefined
    }
    case 'Environment': return name === 'Exit' ? interp.host.exit?.() ?? null : name === 'GetFolderPath' ? 'C:\\Users\\Student\\Documents' : undefined
    case 'object': case 'Object': return name === 'Equals' ? interp.equals(values[0], values[1]) : name === 'ReferenceEquals' ? values[0] === values[1] : undefined
    case 'GC': return null
    default: return undefined
  }
}
void identity
