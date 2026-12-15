// Parser XAML z pozycjami w tekście. Projektant zmienia tylko potrzebne fragmenty, więc formatowanie użytkownika zostaje.
import { lineStartsOf, positionAt } from './csharpParser.js'

const ENTITIES = { lt: '<', gt: '>', amp: '&', quot: '"', apos: "'" }
export const decodeXml = (text) => text.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (token, name) => name[0] === '#' ? String.fromCodePoint(name[1] === 'x' ? parseInt(name.slice(2), 16) : Number(name.slice(1))) : ENTITIES[name] ?? token)
export const encodeXml = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/\n/g, '&#x0a;')
export const XMLNS = 'http://schemas.microsoft.com/winfx/2006/xaml/presentation'
export const XMLNS_X = 'http://schemas.microsoft.com/winfx/2006/xaml'

export function parseXaml(text) {
  const errors = []
  const starts = lineStartsOf(text)
  const error = (code, message, s, e = s + 1) => errors.push({ code, message, s, e, ...positionAt(starts, s), end: positionAt(starts, e), severity: 'error' })
  let root = null
  const stack = []
  let i = 0
  const nameAt = () => /^[A-Za-z_][\w.\-]*(?::[A-Za-z_][\w.\-]*)?/.exec(text.slice(i, i + 200))?.[0] || ''
  while (i < text.length) {
    const open = text.indexOf('<', i)
    const parent = stack.at(-1)
    const chunk = text.slice(i, open === -1 ? text.length : open)
    if (chunk.trim()) {
      if (parent) { parent.parts.push(decodeXml(chunk.replace(/\s+/g, ' '))); parent.text += decodeXml(chunk.replace(/\s+/g, ' ')).trim(); parent.textStart ??= i } else error('MC3000', 'Tekst nie może znajdować się poza elementem głównym.', i + chunk.search(/\S/), i + chunk.trimEnd().length)
    }
    if (open === -1) break
    i = open
    if (text.startsWith('<!--', i)) {
      const end = text.indexOf('-->', i)
      if (end === -1) { error('MC3000', 'Komentarz nie ma zakończenia „-->”.', i, text.length); break }
      i = end + 3
      continue
    }
    if (text.startsWith('<?', i)) { const end = text.indexOf('?>', i); i = end === -1 ? text.length : end + 2; continue }
    if (text[i + 1] === '/') {
      i += 2
      const name = nameAt()
      const end = text.indexOf('>', i)
      const close = end === -1 ? text.length : end + 1
      const match = stack.findLastIndex((entry) => entry.name === name)
      if (match === -1) error('MC3000', `Znacznik zamykający </${name}> nie ma otwierającego.`, open, close)
      else {
        while (stack.length - 1 > match) { const node = stack.pop(); node.end = open; node.closeStart = open; node.unclosed = true; error('MC3000', `Element <${node.name}> nie został zamknięty (znaleziono </${name}>).`, node.start, node.openEnd) }
        const node = stack.pop()
        node.closeStart = open
        node.end = close
      }
      i = close
      continue
    }
    i += 1
    const name = nameAt()
    if (!name) { error('MC3000', 'Po znaku „<” oczekiwano nazwy elementu.', open, open + 2); continue }
    const nameStart = i
    i += name.length
    const colon = name.indexOf(':')
    const node = { name, prefix: colon > 0 ? name.slice(0, colon) : '', local: name.slice(colon + 1), attrs: [], children: [], parts: [], text: '', parent: parent || null, start: open, nameStart, nameEnd: i, line: positionAt(starts, open).line }
    let broken = false
    while (i < text.length) {
      const space = /^\s*/.exec(text.slice(i))[0].length
      i += space
      if (text[i] === '>' || text.startsWith('/>', i)) break
      if (text[i] === '<' || i >= text.length) { error('MC3000', `Znacznik <${name}> nie ma zamykającego „>”.`, open, i); broken = true; break }
      const attribute = nameAt()
      if (!attribute) { error('MC3000', `Nieoczekiwany znak „${text[i]}” w znaczniku <${name}>.`, i, i + 1); i += 1; continue }
      const start = i
      i += attribute.length
      if (!space) error('MC3000', 'Między atrybutami musi być spacja.', start, i)
      const equals = /^\s*=\s*/.exec(text.slice(i, i + 40))
      if (!equals) { error('MC3000', `Atrybut ${attribute} nie ma wartości — oczekiwano znaku „=”.`, start, i); continue }
      i += equals[0].length
      const quote = text[i]
      if (quote !== '"' && quote !== "'") { error('MC3000', `Wartość atrybutu ${attribute} musi być w cudzysłowie.`, start, i + 1); const skip = /^[^\s/>]*/.exec(text.slice(i))[0].length; i += skip; continue }
      const valueStart = i + 1
      let end = text.indexOf(quote, valueStart)
      const bracket = text.indexOf('<', valueStart)
      if (end === -1 || (bracket !== -1 && bracket < end)) { error('MC3000', `Wartość atrybutu ${attribute} nie ma zamykającego cudzysłowu.`, start, valueStart); end = bracket === -1 ? text.length : bracket; i = end; broken = true; break }
      if (node.attrs.some((entry) => entry.name === attribute)) error('MC3024', `Atrybut „${attribute}” jest ustawiony więcej niż raz.`, start, end + 1)
      node.attrs.push({ name: attribute, value: decodeXml(text.slice(valueStart, end)), start, end: end + 1, valueStart, valueEnd: end })
      i = end + 1
    }
    if (parent) { parent.children.push(node); parent.parts.push(node) }
    else if (!root) root = node
    else error('MC3000', 'Plik XAML może mieć tylko jeden element główny.', open, i)
    if (!broken && text.startsWith('/>', i)) { i += 2; node.openEnd = i; node.end = i; node.selfClosing = true } else {
      if (!broken) i += 1
      node.openEnd = Math.min(i, text.length)
      stack.push(node)
    }
  }
  while (stack.length) { const node = stack.pop(); node.closeStart = text.length; node.end = text.length; node.unclosed = true; error('MC3000', `Element <${node.name}> nie został zamknięty.`, node.start, node.openEnd) }
  if (!root) error('MC3000', 'Plik XAML jest pusty — brakuje elementu głównego.', 0, Math.max(1, Math.min(text.length, 1)))
  return { root, errors: errors.sort((a, b) => a.s - b.s), starts, text }
}

export const attr = (node, name) => node?.attrs.find((entry) => entry.name === name)?.value
export const isPropertyElement = (node) => node.local.includes('.')
export const contentChildren = (node) => node.children.filter((child) => !isPropertyElement(child))
export const propertyElement = (node, name) => node.children.find((child) => child.local.endsWith(`.${name}`))
export const nameOf = (node) => attr(node, 'x:Name') || attr(node, 'Name') || ''
export function walk(node, visit) { if (!node) return; visit(node); node.children.forEach((child) => walk(child, visit)) }

export function pathOf(node) { const path = []; for (let current = node; current.parent; current = current.parent) path.unshift(current.parent.children.indexOf(current)); return path.join('.') }
export function nodeAt(root, path) { return path === '' ? root : path.split('.').reduce((node, index) => node?.children[Number(index)] || null, root) }
export function nodeAtOffset(root, offset) { let found = null; walk(root, (node) => { if (offset >= node.start && offset <= node.end) found = node }); return found }

// --- edycje jako lista { s, e, text } ---
export function applyEdits(text, edits) { return [...edits].sort((a, b) => b.s - a.s || b.e - a.e).reduce((result, edit) => result.slice(0, edit.s) + edit.text + result.slice(edit.e), text) }

export function attributeEdit(text, node, name, value) {
  const existing = node.attrs.find((entry) => entry.name === name)
  if (value === null || value === undefined || value === '') {
    if (!existing) return []
    let s = existing.start
    while (/\s/.test(text[s - 1])) s -= 1
    return [{ s, e: existing.end, text: '' }]
  }
  if (existing) return existing.value === String(value) ? [] : [{ s: existing.valueStart, e: existing.valueEnd, text: encodeXml(value) }]
  const at = node.attrs.at(-1)?.end ?? node.nameEnd
  return [{ s: at, e: at, text: ` ${name}="${encodeXml(value)}"` }]
}

export function attributeEdits(text, node, values) {
  const edits = []
  let added = ''
  for (const [name, value] of Object.entries(values)) for (const edit of attributeEdit(text, node, name, value)) if (edit.s === edit.e && edit.text.startsWith(' ')) added += edit.text; else edits.push(edit)
  const at = node.attrs.at(-1)?.end ?? node.nameEnd
  return added ? [...edits, { s: at, e: at, text: added }] : edits
}

const lineIndent = (text, offset) => { const start = text.lastIndexOf('\n', offset - 1) + 1; return /^[ \t]*/.exec(text.slice(start))[0] }
export function reindent(snippet, indent) {
  const lines = snippet.replace(/\r/g, '').split('\n')
  const rest = lines.slice(1).filter((line) => line.trim())
  const common = rest.length ? Math.min(...rest.map((line) => /^[ \t]*/.exec(line)[0].length)) : 0
  return lines.map((line, index) => index === 0 ? indent + line.trim() : line.trim() ? indent + line.slice(common) : '').join('\n')
}

export function insertEdit(text, parent, snippet, before = null) {
  const base = lineIndent(text, parent.start)
  if (before) { const indent = lineIndent(text, before.start); return [{ s: before.start, e: before.start, text: `${reindent(snippet, indent).trimStart()}\n${indent}` }] }
  const indent = parent.children.length ? lineIndent(text, parent.children.at(-1).start) : `${base}    `
  const body = reindent(snippet, indent)
  if (parent.selfClosing) { let s = parent.openEnd - 2; while (/\s/.test(text[s - 1])) s -= 1; return [{ s, e: parent.openEnd, text: `>\n${body}\n${base}</${parent.name}>` }] }
  let s = parent.closeStart
  while (/\s/.test(text[s - 1]) && s > parent.openEnd) s -= 1
  return [{ s, e: parent.closeStart, text: `\n${body}\n${base}` }]
}

export function removeEdit(text, node) {
  let s = node.start
  while (s > 0 && /[ \t]/.test(text[s - 1])) s -= 1
  if (text[s - 1] === '\n') { s -= 1; if (text[s - 1] === '\r') s -= 1 } else s = node.start
  return [{ s, e: node.end, text: '' }]
}

export const sourceOf = (text, node) => reindent(text.slice(node.start, node.end), '')

// Uzupełnia xmlns:x, gdy projektant dodaje nazwę lub nowy element.
export function namespaceEdit(text, root, prefix = 'x') {
  if (!root || root.attrs.some((entry) => entry.name === `xmlns:${prefix}`)) return []
  const at = root.attrs.find((entry) => entry.name === 'xmlns')?.end ?? root.nameEnd
  const indent = ' '.repeat(root.nameEnd - (text.lastIndexOf('\n', root.start) + 1) + 1)
  return [{ s: at, e: at, text: `${root.attrs.some((entry) => entry.name === 'xmlns') ? '' : ` xmlns="${XMLNS}"`}\n${indent}xmlns:${prefix}="${XMLNS_X}"` }]
}

export function formatXaml(text) {
  const { root, errors } = parseXaml(text)
  if (!root || errors.length) return text
  const pieces = text.match(/<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<(?:"[^"]*"|'[^']*'|[^'">])*>|[^<]+/g) || []
  const lines = []
  let depth = 0
  for (let index = 0; index < pieces.length; index += 1) {
    const piece = pieces[index].trim()
    if (!piece) continue
    if (piece.startsWith('</')) { depth = Math.max(0, depth - 1); lines.push('    '.repeat(depth) + piece); continue }
    const indent = '    '.repeat(depth)
    if (!piece.startsWith('<') || piece.startsWith('<!--') || piece.startsWith('<?')) { lines.push(...piece.split('\n').map((line) => indent + line.trim())); continue }
    const name = /^<([^\s/>]+)/.exec(piece)[1]
    const attributes = piece.split('\n').map((line) => line.trim()).filter(Boolean)
    const opened = attributes.map((line, row) => row === 0 ? indent + line : `${indent}${' '.repeat(name.length + 2)}${line}`).join('\n')
    if (piece.endsWith('/>')) { lines.push(opened); continue }
    const inner = pieces[index + 1]
    if (inner && !inner.startsWith('<') && pieces[index + 2]?.startsWith('</') && !inner.trim().includes('\n')) { lines.push(`${opened}${inner.trim()}${pieces[index + 2].trim()}`); index += 2; continue }
    if (inner?.startsWith('</')) { lines.push(`${opened}${inner.trim()}`); index += 1; continue }
    lines.push(opened)
    depth += 1
  }
  return lines.join('\n')
}

// --- rozszerzenia znaczników: {Binding Path=…}, {StaticResource …} ---
export function parseMarkup(value) {
  const match = /^\{\s*([\w:]+)\s*([\s\S]*)\}$/.exec(value)
  if (!match || value.startsWith('{}')) return null
  const named = {}
  const positional = []
  let depth = 0
  let quote = false
  let current = ''
  const push = () => { const item = current.trim(); current = ''; if (!item) return; const pair = /^([\w.]+)\s*=\s*([\s\S]*)$/.exec(item); if (pair) named[pair[1]] = pair[2].replace(/^'([\s\S]*)'$/, '$1').replace(/^\{\}/, ''); else positional.push(item.replace(/^'([\s\S]*)'$/, '$1')) }
  for (const char of match[2]) { if (char === "'") quote = !quote; if (!quote && char === '{') depth += 1; if (!quote && char === '}') depth -= 1; if (char === ',' && depth === 0 && !quote) { push(); continue } current += char }
  push()
  return { name: match[1].replace(/^.*:/, ''), positional, named }
}
