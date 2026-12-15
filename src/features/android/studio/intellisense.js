// Podpowiedzi, opisy, definicje, zmiana nazw i formatowanie dla Kotlina oraz XML.
import { Checker, T, dottedPath, layoutTypes, solid } from './analysis.js'
import { parseFile } from './androidCore.js'
import { api, simpleName } from './apiIndex.js'
import { tokenize, walk } from './kotlinParser.js'
import { ATTRIBUTES, PALETTE, attributeGroups, tagInfo } from './layoutInfo.js'
import { ANDROID_COLORS, ProjectResources, RES, parseXml } from './resources.js'

const typeText = (node) => !node ? 'Unit' : node.k === 'funType' ? `${node.receiver ? `${typeText(node.receiver)}.` : ''}(${node.params.map(typeText).join(', ')}) -> ${typeText(node.result)}${node.nullable ? '?' : ''}` : `${simpleName(node.name)}${node.args?.length ? `<${node.args.map(typeText).join(', ')}>` : ''}${node.nullable ? '?' : ''}`
export const signature = (node) => `${node.name}(${(node.params || []).map((param) => `${param.vararg ? 'vararg ' : ''}${param.name}: ${typeText(param.type)}${param.value ? ' = …' : ''}`).join(', ')})`
const KEYWORDS = ['val', 'var', 'fun', 'if', 'else', 'when', 'for', 'while', 'return', 'class', 'object', 'override', 'private', 'lateinit', 'null', 'true', 'false', 'is', 'in', 'try', 'catch', 'data class', 'companion object', 'break', 'continue', 'this', 'super', 'throw']
const SNIPPETS = [
  ['fun', 'fun ${1:nazwa}(${2}) {\n    $0\n}', 'funkcja'], ['if', 'if (${1:warunek}) {\n    $0\n}', 'instrukcja if'], ['for', 'for (${1:i} in ${2:0 until n}) {\n    $0\n}', 'pętla for'], ['when', 'when (${1:wartość}) {\n    ${2:1} -> $0\n    else -> {}\n}', 'wybór when'],
  ['toast', 'Toast.makeText(this, "${1:Tekst}", Toast.LENGTH_SHORT).show()', 'komunikat Toast', ['android.widget.Toast']], ['logd', 'Log.d("${1:MainActivity}", "${2:tekst}")', 'wpis w Logcat', ['android.util.Log']],
  ['fbc', 'findViewById<${1:TextView}>(R.id.${2:id})', 'widok z układu'], ['onclick', '${1:przycisk}.setOnClickListener {\n    $0\n}', 'reakcja na kliknięcie'],
  ['intent', 'val intent = Intent(this, ${1:DrugaActivity}::class.java)\nstartActivity(intent)', 'otwarcie aktywności', ['android.content.Intent']],
]

function probeAt(files, path, offset) {
  const parsed = files.filter((file) => file.name.endsWith('.kt')).map((file) => ({ ...parseFile(file), path: file.name }))
  const own = parsed.find((entry) => entry.path === path)
  if (!own) return null
  const probe = { file: own.file, at: offset }
  const checker = new Checker(parsed, new ProjectResources(files), probe)
  try { checker.run() } catch (error) { if (globalThis.process?.env?.DEBUG_KT) console.error(error); /* W trakcie pisania drzewo bywa niepełne. */ }
  checker.file = own.file
  return { checker, probe, file: own.file }
}
const importOf = (checker, pkg, name, user) => checker.visible(pkg, name, user) ? null : `${pkg}.${name}`
function methodItem(node, extra) { const lambda = node.params.at(-1)?.type; const single = node.params.length === 1 && (lambda?.k === 'funType' || extra.sam); const rest = node.params.filter((param) => !param.value); return { name: node.name, kind: 'method', detail: `${signature(node)}${node.type ? `: ${typeText(node.type)}` : ''}`, insert: single ? `${node.name} { $0 }` : rest.length || node.params.length ? `${node.name}($0)` : `${node.name}()`, snippet: true, ...extra } }
export function membersOf(checker, obj) {
  const items = new Map()
  const put = (item) => { const key = `${item.name}:${item.kind}:${item.kind === 'method' ? item.detail : ''}`; if (!items.has(key)) items.set(key, item) }
  if (obj.classOf) {
    const info = obj.classOf
    info.entries.forEach((name) => put({ name, kind: 'enum', detail: info.name }))
    for (const nested of info.nested.values()) put({ name: nested.name, kind: 'class', detail: info.name })
    for (let current = info; current; current = current.supers.map((entry) => checker.superOf(current, entry.type)).find((entry) => entry && !entry.isInterface)) if (current.companion) { for (const [name, node] of current.companion.props) put({ name, kind: 'constant', detail: node.type ? typeText(node.type) : '' }); for (const list of current.companion.funs.values()) for (const node of list) put(methodItem(node, {})) }
    if (info.isEnum) for (const name of ['entries', 'values()', 'valueOf()']) put({ name, kind: 'property', detail: info.name })
    return [...items.values()]
  }
  if (obj.fn || !obj.c) return []
  const type = solid(obj)
  let depth = 0
  for (const { info } of checker.chain(type.c, type)) {
    for (const [name, node] of info.props) if (!node.mods?.includes('private') || info === type.c) put({ name, kind: 'property', detail: node.type ? typeText(node.type) : checker.name(checker.propType({ node, info, env: new Map() })), depth })
    for (const list of info.funs.values()) for (const node of list) { if (node.mods?.includes('private') && info !== type.c) continue; const sam = node.params.length === 1 && checker.classNamed(node.params[0].type.name || '', info)?.sam; put(methodItem(node, { depth, sam, documentation: info.fq })) }
    depth += 1
  }
  if (type.c.mods.includes('data')) put({ name: 'copy', kind: 'method', detail: `copy(…): ${type.c.name}`, insert: 'copy($0)', snippet: true })
  const names = new Set([...checker.index.exts.keys(), ...checker.api.exts.keys()])
  for (const name of names) for (const entry of checker.extensions(type, name)) put(methodItem(entry.node, { depth: entry.receiver?.v ? depth + 2 : depth, importPath: importOf(checker, entry.pkg, name, entry.user), documentation: entry.pkg }))
  for (const [index, user] of [[checker.index, true], [checker.api, false]]) for (const name of index.extProps.keys()) { const found = checker.extProp(type, name); if (found) { const [entry] = index.extProps.get(name); put({ name, kind: 'property', detail: typeText(entry.node.type), depth, importPath: importOf(checker, entry.pkg, name, user) }) } }
  return [...items.values()]
}

export function kotlinCompletions(files, path, offset) {
  const { content } = files.find((file) => file.name === path)
  const before = content.slice(0, offset)
  const importing = /^import\s+([\w.]*)$/m.exec(before.slice(before.lastIndexOf('\n') + 1))
  if (importing) { const prefix = importing[1].slice(0, importing[1].lastIndexOf('.') + 1); const names = new Map(); for (const info of api().byFq.values()) if (!info.outer && info.fq.startsWith(prefix)) { const rest = info.fq.slice(prefix.length).split('.'); names.set(rest[0], rest.length > 1 ? 'module' : 'class') } for (const kind of ['funs', 'exts', 'extProps']) for (const [name, list] of api()[kind]) for (const entry of list) if (`${entry.pkg}.`.startsWith(prefix)) { const rest = `${entry.pkg}.${name}`.slice(prefix.length).split('.'); names.set(rest[0], rest.length > 1 ? 'module' : 'method') } return [...names].map(([name, kind]) => ({ name, kind, insert: name })) }
  const resource = /\bR\.(?:(\w+)\.)?\w*$/.exec(before)
  const res = new ProjectResources(files)
  if (resource && !/android\.R\.[\w.]*$/.test(before)) { if (!resource[1]) return Object.entries(res.ids).filter(([, ids]) => ids.size).map(([name]) => ({ name, kind: 'module', detail: `R.${name}` })); const types = resource[1] === 'id' ? layoutTypes(files) : null; return [...res.ids[resource[1]]?.keys() || []].map((name) => ({ name, kind: 'constant', detail: types?.get(name)?.[0] || (resource[1] === 'string' ? res.values.string.get(name) : `R.${resource[1]}`) })) }
  if (/android\.R\.layout\.\w*$/.test(before)) return Object.keys(res.androidIds.layout).map((name) => ({ name, kind: 'constant', detail: 'android.R.layout' }))
  const found = probeAt(files, path, offset)
  if (!found) return []
  const { checker, probe } = found
  if (probe.member || /\??\.\s*\w*$/.test(before)) return probe.member?.obj ? membersOf(checker, probe.member.obj) : []
  const items = []
  const seen = new Set()
  const put = (item) => { const key = item.name + item.kind; if (!seen.has(key)) { seen.add(key); items.push(item) } }
  let depth = 0
  let scope = probe.types?.at(-1)?.scope || probe.scope
  const inside = Boolean(scope)
  for (; scope; scope = scope.up) {
    for (const [name, entry] of scope.vars) put({ name, kind: 'variable', detail: entry.fun ? signature(entry.fun.node) : checker.name(entry.type), depth })
    if (scope.self && !scope.self.fn && scope.self.c) membersOf(checker, scope.self).filter((item) => !item.importPath && !(item.documentation && /^kotlin/.test(item.documentation) && depth > 0)).forEach((item) => put({ ...item, depth: depth + (item.depth || 0) + 1 }))
    for (let cls = scope.cls; cls; cls = cls.supers.map((entry) => checker.superOf(cls, entry.type)).find((entry) => entry && !entry.isInterface)) { if (cls.companion) { for (const name of cls.companion.props.keys()) put({ name, kind: 'constant', detail: cls.name, depth: depth + 2 }) ; for (const list of cls.companion.funs.values()) for (const node of list) put(methodItem(node, { depth: depth + 2 })) } for (const nested of cls.nested.keys()) put({ name: nested, kind: 'class', detail: cls.name, depth: depth + 2 }) }
    depth += 1
  }
  // W treści klasy, poza metodami, podpowiadamy metody do nadpisania.
  const info = enclosingClass(checker, found.file, offset)
  if (info && !inside) for (const { info: parent } of checker.chain(info, T(info))) if (parent !== info) for (const list of parent.funs.values()) for (const node of list) if (['open', 'abstract'].some((mod) => node.mods.includes(mod)) || parent.isInterface) { if (parent.name === 'Any' && node.name !== 'toString') continue; const call = `super.${node.name}(${node.params.map((param) => param.name).join(', ')})`; put({ name: node.name, kind: 'override', detail: `override fun ${signature(node)}`, insert: `override fun ${signature(node).replace(/ = …/g, '')}${node.type ? `: ${typeText(node.type)}` : ''} {\n    ${node.mods.includes('open') && !node.type ? `${call}\n    ` : node.type && node.mods.includes('open') ? `return ${call}` : ''}$0\n}`, snippet: true, depth: 0, importPaths: node.params.map((param) => checker.classNamed(param.type.name || '', parent)).filter((type) => type && !checker.visible(type.pkg, type.name)).map((type) => type.fq) }) }
  for (const [name, list] of checker.index.funs) put(methodItem(list[0].node, { name, depth: 4 }))
  for (const name of checker.index.props.keys()) put({ name, kind: 'variable', depth: 4 })
  for (const entry of checker.index.classes.values()) put({ name: entry.name, kind: 'class', detail: entry.pkg, depth: 3 })
  if (inside) for (const [name, trial, detail, importPaths] of SNIPPETS) put({ name, kind: 'snippet', insert: trial, detail, snippet: true, depth: 5, importPaths: importPaths?.filter((path2) => !checker.visible(path2.slice(0, path2.lastIndexOf('.')), simpleName(path2))) })
  for (const name of KEYWORDS) put({ name, kind: 'keyword', depth: 6 })
  for (const [name, list] of checker.api.funs) put(methodItem(list[0].node, { name, depth: 6, importPath: importOf(checker, list[0].pkg, name) }))
  for (const entry of checker.api.classes.values()) if (!['MapEntry', 'KClass'].includes(entry.name)) put({ name: entry.name, kind: 'class', detail: entry.pkg, depth: checker.visible(entry.pkg, entry.name) ? 5 : 7, importPath: importOf(checker, entry.pkg, entry.name) })
  return items
}
const enclosingClass = (checker, file, offset) => { let found = null; const visit = (info) => { if (info.node.bodyS < offset && offset < (info.node.bodyE || Infinity)) { found = info; for (const nested of info.nested.values()) visit(nested); if (info.companion) visit(info.companion) } }; for (const decl of file.decls) if (decl.k === 'class') { const info = checker.index.classes.get(decl.name); if (info) visit(info) } return found }

export function kotlinHover(files, path, offset) {
  const found = probeAt(files, path, offset)
  if (!found) return null
  const { checker, probe } = found
  const entry = probe.types?.filter(({ node }) => ['name', 'member', 'call', 'this', 'str', 'num'].includes(node.k)).sort((a, b) => (a.node.e - a.node.s) - (b.node.e - b.node.s))[0]
  if (!entry) return null
  const { node, type } = entry
  const name = node.k === 'call' ? node.fn.name : node.name
  if (!name) return null
  const calls = probe.member?.obj && checker.funsOf(solid(probe.member.obj), name)
  if (calls?.length) return { text: `fun ${signature(calls[0].node)}${calls[0].node.type ? `: ${typeText(calls[0].node.type)}` : ''}`, s: node.fn?.nameS ?? node.nameS ?? node.s, e: node.fn?.nameE ?? node.nameE ?? node.e, from: calls[0].info.fq }
  if (type?.classOf) return { text: `class ${type.classOf.fq}`, s: node.s, e: node.e }
  return type ? { text: `${name}: ${checker.name(type)}`, s: node.nameS ?? node.s, e: node.nameE ?? node.e } : null
}
export function kotlinSignature(files, path, offset) {
  const { content } = files.find((file) => file.name === path)
  // Nawias otwierający bieżące wywołanie.
  const tokens = tokenize(content.slice(0, offset))
  let depth = 0
  let index = tokens.length - 2
  let commas = 0
  for (; index >= 0; index -= 1) { const { v, t } = tokens[index]; if (t !== 'op') continue; if (v === ')' || v === ']' || v === '}') depth += 1; else if (v === '(' || v === '[' || v === '{') { if (!depth) break; depth -= 1 } else if (v === ',' && !depth) commas += 1 }
  if (index < 1 || tokens[index].v !== '(' || tokens[index - 1].t !== 'id' && tokens[index - 1].v !== '>') return null
  const nameEnd = tokens[index - 1].e
  // Niedomknięty nawias uzupełniamy tylko na czas analizy.
  const found = probeAt(files.map((file) => file.name === path ? { ...file, content: `${content.slice(0, offset)})${content.slice(offset)}` } : file), path, offset + 1)
  const call = found?.probe.calls?.filter((entry) => entry.e === nameEnd || content.slice(entry.e, tokens[index].s + 1).match(/^<[^()]*>\($/)).at(-1)
  return call ? { active: commas, list: call.list.map((entry) => ({ label: signature(entry.node), params: (entry.node.params || []).map((param) => `${param.name}: ${typeText(param.type)}`) })) } : null
}

const wordAt = (text, offset) => { let s = offset; let e = offset; while (s > 0 && /[\p{L}\p{Nd}_]/u.test(text[s - 1])) s -= 1; while (e < text.length && /[\p{L}\p{Nd}_]/u.test(text[e])) e += 1; return { word: text.slice(s, e), s, e } }
// Miejsca użycia nazwy: zasób w XML i R.*, deklaracja w projekcie albo zmienna lokalna w jednej funkcji.
export function references(files, path, offset) {
  const { content } = files.find((file) => file.name === path)
  const { word, s } = wordAt(content, offset)
  if (!word) return null
  const result = []
  const xml = path.endsWith('.xml')
  const resource = xml ? /@\+?(\w+)\/$/.exec(content.slice(0, s))?.[1] || (/name="$/.test(content.slice(0, s)) ? { string: 'string', color: 'color', dimen: 'dimen', style: 'style', 'string-array': 'array' }[/<([\w-]+)[^<>]*$/.exec(content.slice(0, s))?.[1]] : null) : /\bR\.(\w+)\.$/.exec(content.slice(0, s))?.[1]
  if (resource) {
    for (const file of files) {
      const patterns = file.name.endsWith('.kt') ? [new RegExp(`\\bR\\.${resource}\\.(${word})\\b`, 'g')] : [new RegExp(`@\\+?${resource}/(${word})(?![\\w.])`, 'g'), ...file.name.includes('/values') ? [new RegExp(`<(?:${resource}|${resource === 'array' ? 'string-array|integer-array' : resource})\\s+name="(${word})"`, 'g')] : []]
      for (const pattern of patterns) for (const match of file.content.matchAll(pattern)) { const at = match.index + match[0].lastIndexOf(word); result.push({ file: file.name, s: at, e: at + word.length, definition: /^<|@\+id/.test(match[0]) }) }
    }
    return { word, resource, list: result }
  }
  if (xml) return null
  const parsed = files.filter((file) => file.name.endsWith('.kt')).map((file) => ({ name: file.name, content: file.content, file: parseFile(file).file }))
  const own = parsed.find((entry) => entry.name === path)
  let range = null
  const declared = []
  for (const entry of parsed) walk(entry.file.decls, (node) => {
    if (['fun', 'prop', 'class', 'param'].includes(node.k) && node.name === word && node.nameS !== undefined) declared.push({ file: entry.name, s: node.nameS, e: node.nameE, node })
    if (node.k === 'entry' && node.name === word) declared.push({ file: entry.name, s: node.s, e: node.s + word.length, node })
    if (node.k === 'lambda' && node.params) for (const param of node.params) if (param.name === word) declared.push({ file: entry.name, s: param.s, e: param.s + word.length, node: { local: true } })
    if (node.k === 'for' && !Array.isArray(node.names) && node.names.name === word) declared.push({ file: entry.name, s: node.names.s, e: node.names.e, node: { local: true } })
  })
  if (!declared.length) return null
  walk(own.file.decls, (node) => { if (node.k === 'fun' && node.s <= offset && offset <= node.e) { const inner = declared.some((entry) => entry.file === path && node.s <= entry.s && entry.s <= node.e && entry.node !== node && (entry.node.local || entry.node.k === 'param')); if (inner) range = [node.s, node.e] } })
  const definition = range ? declared.find((entry) => entry.file === path && entry.s >= range[0] && entry.e <= range[1]) : declared.find((entry) => !entry.node.local) || declared[0]
  for (const entry of parsed) { if (range && entry.name !== path) continue; const tokens = []; collect(entry.content, tokens); for (const token of tokens) if (token.v === word && (!range || (token.s >= range[0] && token.e <= range[1]))) result.push({ file: entry.name, s: token.s, e: token.e, definition: definition && definition.file === entry.name && definition.s === token.s }) }
  return { word, list: result, definition }
  // Nazwy stoją też w szablonach tekstu.
  function collect(text, tokens, from = 0, to = text.length) { for (const token of tokenize(text, from, to)) { if (token.t === 'id') tokens.push({ v: token.v, s: token.s, e: token.e }); if (token.t === 'str') for (const part of token.v) if (typeof part !== 'string') collect(text, tokens, part.from, part.to) } }
}
export const libraryClass = (name) => { const info = api().find(name); return info ? { name: info.fq, text: [`${info.kind} ${info.name}${info.supers.length ? ` : ${info.supers.map((entry) => typeText(entry.type)).join(', ')}` : ''} {`, ...[...info.props].map(([key, node]) => `    ${node.kind} ${key}: ${typeText(node.type)}`), ...[...info.funs.values()].flat().map((node) => `    fun ${signature(node)}${node.type ? `: ${typeText(node.type)}` : ''}`), '}'].join('\n') } : null }

// Wcięcia i odstępy; treść tekstów i komentarzy zostaje bez zmian.
export function formatKotlin(text) {
  const tokens = tokenize(text)
  const lines = text.split('\n')
  const starts = [0]
  for (const line of lines) starts.push(starts.at(-1) + line.length + 1)
  const frozen = new Set()
  for (const token of tokens) if (token.t === 'str' && token.raw) { const first = text.slice(0, token.s).split('\n').length - 1; const last = text.slice(0, token.e).split('\n').length - 1; for (let line = first + 1; line <= last; line += 1) frozen.add(line) }
  let depth = 0
  let index = 0
  let blank = 0
  const stack = []
  let comment = false
  const out = []
  lines.forEach((line, row) => {
    const own = []
    while (index < tokens.length - 1 && tokens[index].s < starts[row + 1]) { own.push(tokens[index]); index += 1 }
    if (frozen.has(row)) { out.push(line.trimEnd()); for (const token of own) track(token); return }
    let body = line.trim()
    if (!body) { blank += 1; if (blank < 2) out.push(''); return }
    blank = 0
    const leading = own.length && text.slice(starts[row], own[0].s).trim() === '' ? own[0] : null
    let level = depth
    if (leading) for (let at = 0; own[at]?.t === 'op' && [')', '}', ']'].includes(own[at].v); at += 1) if (stack.at(-1 - at) && !stack.at(-1 - at).same) level -= 1
    if (leading && ['.', '?.', '?:', '&&', '||', ':'].includes(leading.v) && leading.t === 'op') level += 1
    const previous = tokens[index - own.length - 1]
    if (leading && previous && ((previous.t === 'op' && ['=', '->', '+', '&&', '||'].includes(previous.v)) || (previous.t === 'kw' && previous.v === 'else')) && leading.v !== '{') level += previous.v === '->' && stack.at(-1)?.v === '{' && !stack.at(-1).when ? 0 : 1
    if (comment && body.startsWith('*')) body = ` ${body}`
    comment = comment ? !body.includes('*/') : body.startsWith('/*') && !body.includes('*/')
    out.push('    '.repeat(Math.max(0, level)) + (own.length ? spacing(body, own, starts[row] + line.indexOf(line.trim()[0])) : body))
    for (const token of own) track(token, row)
  })
  while (out.length > 1 && out.at(-1) === '' && out.at(-2) === '') out.pop()
  return out.join('\n')
  function track(token, row) { if (token.t !== 'op') return; if (['(', '{', '['].includes(token.v)) { const same = stack.at(-1)?.row === row; stack.push({ v: token.v, row, same, when: /\bwhen\s*(\([^()]*(\([^()]*\))*[^()]*\))?\s*$/.test(text.slice(Math.max(0, token.s - 120), token.s)) }); if (!same) depth += 1 } else if ([')', '}', ']'].includes(token.v)) { const top = stack.pop(); if (top && !top.same) depth = Math.max(0, depth - 1) } }
  function spacing(body, own, base) {
    const edits = []
    own.forEach((token, at) => {
      const before = own[at - 1]
      const after = own[at + 1]
      const gap = (a, b, want) => { if (a && b && !edits.some((edit) => edit[0] === a.e - base) && /^[ \t]*$/.test(text.slice(a.e, b.s)) && text.slice(a.e, b.s) !== want) edits.push([a.e - base, b.s - base, want]) }
      if (token.t === 'op' && token.v === ',') { gap(before, token, ''); gap(token, after, ' ') }
      if (token.t === 'op' && ['=', '+=', '-=', '*=', '/=', '==', '!=', '&&', '||', '->', '?:', '<=', '>='].includes(token.v)) { gap(before, token, ' '); gap(token, after, ' ') }
      if (token.t === 'kw' && ['if', 'for', 'while', 'when'].includes(token.v) && after?.v === '(') gap(token, after, ' ')
      if (token.t === 'op' && token.v === '{' && before && before.v !== '(' && before.v !== '@') gap(before, token, ' ')
      if (token.t === 'op' && token.v === '{' && after?.v !== '}') gap(token, after, ' ')
      if (token.t === 'op' && token.v === '}' && before?.v !== '{') gap(before, token, ' ')
      if (['else', 'catch', 'finally'].includes(token.v) && before?.v === '}') gap(before, token, ' ')
      if (token.t === 'op' && token.v === ')') gap(before, token, '')
      if (token.t === 'op' && token.v === '(') gap(token, after, '')
    })
    let result = body
    for (const [s, e, want] of edits.sort((a, b) => b[0] - a[0])) result = result.slice(0, s) + want + result.slice(e)
    return result
  }
}

// --- XML ---
const RESOURCE_KINDS = { string: /^(text|hint|title|label|contentDescription|helperText|textOn|textOff|subtitle|queryHint)$/, color: /color|tint|background|textColor/i, dimen: /(margin|padding|size|width|height|radius|elevation)/i, drawable: /^(src|srcCompat|background|icon|drawable)/i, array: /^entries$/, menu: /^menu$/, style: /^(style|theme)$/ }
export function xmlCompletions(files, path, offset, text) {
  const res = new ProjectResources(files)
  const before = text.slice(0, offset)
  const open = before.lastIndexOf('<')
  const tagText = open !== -1 && !/>/.test(before.slice(open).replace(/"[^"]*"/g, (part) => ' '.repeat(part.length))) ? before.slice(open) : null
  const folder = path.startsWith(RES) ? path.slice(RES.length).split('/')[0].split('-')[0] : path.endsWith('Manifest.xml') ? 'manifest' : ''
  if (tagText === null) return folder === 'layout' ? PALETTE.flatMap((group) => group.items).map((item) => ({ name: item.tag.split('.').at(-1), kind: 'class', insert: `${item.snippet.replace(/\$/g, '\\$')}`, detail: item.title, snippet: true })) : folder === 'values' ? [['string', '<string name="${1:nazwa}">${2:Tekst}</string>'], ['color', '<color name="${1:nazwa}">#FF${2:6750A4}</color>'], ['dimen', '<dimen name="${1:nazwa}">${2:16dp}</dimen>'], ['string-array', '<string-array name="${1:nazwa}">\n    <item>${2:Element}</item>\n</string-array>']].map(([name, insert]) => ({ name, kind: 'snippet', insert, snippet: true })) : []
  const closing = /^<\/([\w.]*)$/.exec(tagText)
  if (closing) { const stack = []; for (const match of before.slice(0, open).matchAll(/<(\/?)([\w.]+)((?:"[^"]*"|[^">])*?)(\/?)>/g)) { if (match[1]) stack.pop(); else if (!match[4]) stack.push(match[2]) } return stack.length ? [{ name: stack.at(-1), kind: 'class', insert: `${stack.at(-1)}>` }] : [] }
  const tagName = /^<([\w.]*)$/.exec(tagText)
  if (tagName) { const list = folder === 'layout' ? PALETTE.flatMap((group) => group.items.map((item) => ({ name: item.tag, detail: item.title, insert: item.snippet.slice(1).replace(/\$/g, '\\$'), snippet: true, kind: 'class' }))) : (folder === 'values' ? ['string', 'color', 'dimen', 'string-array', 'integer-array', 'item', 'style', 'integer', 'bool'] : folder === 'menu' ? ['menu', 'item', 'group'] : folder === 'manifest' ? ['activity', 'intent-filter', 'action', 'category', 'uses-permission'] : ['shape', 'solid', 'corners', 'stroke', 'gradient', 'size', 'padding', 'selector', 'item', 'vector', 'path']).map((name) => ({ name, kind: 'class' })); return list }
  const tag = /^<([\w.]+)/.exec(tagText)?.[1]
  const value = /([\w]+):?([\w]*)="([^"]*)$/.exec(tagText)
  if (value) {
    const key = value[2] || value[1]
    const typed = value[3]
    const meta = ATTRIBUTES[key]
    const items = (meta?.values || (meta?.type === 'bool' ? ['true', 'false'] : /^layout_(width|height)$/.test(key) ? ['match_parent', 'wrap_content', '0dp'] : [])).map((name) => ({ name, kind: 'enum' }))
    if (/^layout_constraint.*Of$/.test(key) || /^layout_(below|above|to|align)/.test(key)) { if (key.startsWith('layout_constraint')) items.push({ name: 'parent', kind: 'enum' }); const { root } = parseXml(text); const ids = []; const visit = (node) => { const own = /@\+id\/(.+)/.exec(node?.attrs.find((entry) => entry.name === 'android:id')?.value || ''); if (own) ids.push(own[1]); node?.children.forEach(visit) }; if (root) visit(root); for (const name of ids.length ? ids : res.ids.id.keys()) items.push({ name: `@id/${name}`, kind: 'constant' }) }
    for (const [type, pattern] of Object.entries(RESOURCE_KINDS)) if (pattern.test(key)) { for (const name of res.values[type]?.keys() || []) items.push({ name: `@${type}/${name}`, kind: 'constant', detail: type === 'string' || type === 'color' || type === 'dimen' ? res.values[type].get(name) : '' }); if (type === 'color') { for (const name of Object.keys(ANDROID_COLORS).slice(0, 6)) items.push({ name: `@android:color/${name}`, kind: 'color' }); for (const name of ['colorPrimary', 'colorSecondary', 'colorSurface', 'colorOnSurface', 'colorError']) items.push({ name: `?attr/${name}`, kind: 'color' }) } }
    if (key === 'name' && folder === 'manifest') for (const name of ['android.intent.action.MAIN', 'android.intent.category.LAUNCHER', 'android.permission.INTERNET']) items.push({ name, kind: 'constant' })
    if (key === 'id' && !typed) items.push({ name: '@+id/', kind: 'constant' })
    return items.map((item) => ({ ...item, replace: typed.length }))
  }
  const used = new Set([...tagText.matchAll(/([\w:]+)\s*=/g)].map((match) => match[1]))
  if (folder === 'layout') { const root = /^<(\w[\w.]*)/.exec(text.replace(/^\s*<\?.*?\?>\s*/s, ''))?.[0] && !/xmlns:android/.test(text); return [...(root ? [{ name: 'xmlns:android', kind: 'module', insert: 'xmlns:android="http://schemas.android.com/apk/res/android"' }] : []), ...attributeGroups(tag, parentTag(before.slice(0, open))).flatMap(([, names]) => names).filter((name) => !used.has(`${ATTRIBUTES[name]?.app ? 'app' : 'android'}:${name}`)).map((name) => { const full = `${ATTRIBUTES[name]?.app ? 'app' : 'android'}:${name}`; return { name: full, kind: 'property', detail: ATTRIBUTES[name]?.hint || '', insert: `${full}="$0"`, snippet: true, filter: `${full} ${name}`, again: true } }), { name: 'tools:text', kind: 'property', insert: 'tools:text="$0"', snippet: true }] }
  const simple = { string: ['name'], color: ['name'], dimen: ['name'], item: folder === 'menu' ? ['android:id', 'android:title', 'android:icon', 'app:showAsAction'] : ['android:drawable', 'android:state_pressed', 'android:state_checked', 'name'], activity: ['android:name', 'android:exported', 'android:label', 'android:parentActivityName', 'android:screenOrientation'], application: ['android:label', 'android:theme', 'android:icon'], action: ['android:name'], category: ['android:name'], shape: ['android:shape'], solid: ['android:color'], corners: ['android:radius'], stroke: ['android:width', 'android:color'], gradient: ['android:startColor', 'android:endColor', 'android:angle'], style: ['name', 'parent'] }[tag] || []
  return simple.filter((name) => !used.has(name)).map((name) => ({ name, kind: 'property', insert: `${name}="$0"`, snippet: true, again: true }))
}
const parentTag = (before) => { const stack = []; for (const match of before.matchAll(/<(\/?)([\w.]+)((?:"[^"]*"|[^">])*?)(\/?)>/g)) { if (match[1]) stack.pop(); else if (!match[4]) stack.push(match[2]) } return stack.at(-1) || null }
export { dottedPath, tagInfo }
