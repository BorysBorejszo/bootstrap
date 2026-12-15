// Reformat Code dla plików XML Androida: atrybuty cztery spacje głębiej, w plikach układu każdy w osobnym wierszu.
import { parseXml } from './resources.js'

const PIECES = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<string\b[^>]*[^/]>[\s\S]*?<\/string>|<(?:"[^"]*"|'[^']*'|[^'">])*>|[^<]+/g
const ATTRIBUTE = /[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*')/g

export function formatXml(name, text) {
  const { root, errors } = parseXml(text)
  if (!root || errors.length) return text
  const layout = /\/res\/(?:layout|menu|drawable)[^/]*\//.test(name)
  const pieces = text.replace(/\r\n?/g, '\n').match(PIECES) || []
  const lines = []
  let depth = 0
  const push = (piece) => lines.push(`${'    '.repeat(depth)}${piece}`)
  for (let index = 0; index < pieces.length; index += 1) {
    const piece = pieces[index].trim()
    // Pojedyncze puste wiersze między widokami zostają.
    if (!piece) { if (pieces[index].split('\n').length > 2 && lines.length && index < pieces.length - 1) lines.push(''); continue }
    if (piece.startsWith('</')) { depth = Math.max(0, depth - 1); push(piece); continue }
    if (!piece.startsWith('<') || /^<(?:!--|\?|string\b[\s\S]*<\/string>$)/.test(piece)) { piece.split('\n').forEach((line, row) => row ? lines.push(line) : push(line)); continue }
    const tag = /^<[^\s/>]+/.exec(piece)[0]
    const attributes = piece.match(ATTRIBUTE) || []
    const close = piece.endsWith('/>') ? ' />' : '>'
    const split = attributes.length > 1 && (layout || piece.includes('\n'))
    const gap = `\n${'    '.repeat(depth + 1)}`
    // Przestrzeń nazw w wierszu znacznika to zapis z szablonów Android Studio.
    const inline = /^<[^\s/>]+ +xmlns:/.test(piece)
    let opened = `${tag}${attributes.map((entry, at) => `${split && !(at === 0 && inline) ? gap : ' '}${entry}`).join('')}${close}`
    const inner = pieces[index + 1]
    if (close === '>' && inner && !inner.startsWith('<') && inner.trim() && pieces[index + 2]?.startsWith('</')) { opened += inner.trim() + pieces[index + 2].trim(); index += 2; push(opened); continue }
    push(opened)
    if (close === '>') depth += 1
  }
  return `${lines.join('\n')}\n`
}
