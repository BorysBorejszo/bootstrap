// Sprawdzanie pracy wczytanej z dysku: odczyt archiwów, rozpoznanie projektów i uwagi do plików. Bez widoku i bez wysyłania czegokolwiek.
import { documentationChecks } from './exam.js'

const SKIP = /(^|\/)(node_modules|bin|obj|build|dist|out|\.git|\.venv|venv|\.vs|\.gradle|\.idea|\.vscode|__pycache__|__MACOSX|packages|Platforms)(\/|$)|(^|\/)src\/(test|androidTest)\/|(^|\/)\.DS_Store$|\.(g|g\.i|designer|AssemblyInfo)\.cs$/i
const TEXT = /\.(py|cs|xaml|kt|kts|java|xml|jsx?|tsx?|html?|css|json|txt|md|cpp|h|csproj|gradle)$/i
const IMAGE = /\.(png|jpe?g|gif|bmp|webp)$/i
const CODE = /\.(py|cs|kt|java|jsx?|tsx?|cpp)$/i
export const LIMITS = { files: 600, text: 400000, zip: 150 * 1024 * 1024 }
const decoder = new TextDecoder('utf-8')
// Starsze programy zapisują polskie znaki w kodowaniu windows-1250.
export function decode(bytes) { const text = decoder.decode(bytes); return (text.includes('�') ? new TextDecoder('windows-1250').decode(bytes) : text).replace(/^﻿/, '').replace(/\r\n?/g, '\n') }
export const isSkipped = (path) => SKIP.test(path)

async function inflate(bytes) { return new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()) }
// Lista plików archiwum ZIP z funkcją odczytu. Rozmiary bierzemy ze spisu na końcu, bo w nagłówkach bywają zerowe.
export function readZip(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  let end = bytes.length - 22
  while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end -= 1
  if (end < 0) throw new Error('To nie jest poprawne archiwum ZIP.')
  const entries = []
  let at = view.getUint32(end + 16, true)
  for (let left = view.getUint16(end + 10, true); left > 0 && at + 46 <= bytes.length && view.getUint32(at, true) === 0x02014b50; left -= 1) {
    const [flags, method] = [view.getUint16(at + 8, true), view.getUint16(at + 10, true)]
    const [packed, size, nameSize, extra, comment, start] = [view.getUint32(at + 20, true), view.getUint32(at + 24, true), view.getUint16(at + 28, true), view.getUint16(at + 30, true), view.getUint16(at + 32, true), view.getUint32(at + 42, true)]
    const name = decode(bytes.subarray(at + 46, at + 46 + nameSize)).replaceAll('\\', '/')
    if (!name.endsWith('/')) entries.push({ name, size, read: async () => {
      if (flags & 1) throw new Error('Archiwum jest zabezpieczone hasłem.')
      if (method !== 0 && method !== 8) throw new Error('Nieobsługiwany sposób kompresji.')
      const from = start + 30 + view.getUint16(start + 26, true) + view.getUint16(start + 28, true)
      const data = bytes.subarray(from, from + packed)
      return method ? inflate(data) : data
    } })
    at += 46 + nameSize + extra + comment
  }
  return entries
}
// Rozmiar obrazu PNG albo JPG bez wczytywania go na ekran.
export function imageSize(bytes) {
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength)
  if (bytes.length > 24 && view.getUint32(0) === 0x89504e47) return [view.getUint32(16), view.getUint32(20)]
  if (bytes.length > 4 && view.getUint16(0) === 0xffd8) for (let at = 2; at + 9 < bytes.length;) { const mark = bytes[at + 1]; if (mark >= 0xc0 && mark <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(mark)) return [view.getUint16(at + 7), view.getUint16(at + 5)]; at += 2 + view.getUint16(at + 2) }
  return null
}

// sources: [{ name, size, read() }]. Archiwa w środku też są otwierane, do dwóch poziomów.
export async function collect(sources, depth = 0) {
  const result = { files: [], archives: [], skipped: 0, problems: [] }
  const merge = (other) => { result.files.push(...other.files); result.archives.push(...other.archives); result.skipped += other.skipped; result.problems.push(...other.problems) }
  for (const source of sources) {
    if (isSkipped(source.name)) { result.skipped += 1; continue }
    if (result.files.length >= LIMITS.files) { result.problems.push(`Wczytano pierwsze ${LIMITS.files} plików. Wybierz mniejszy folder.`); break }
    const file = { name: source.name, size: source.size }
    try {
      if (/\.(rar|7z)$/i.test(source.name)) { result.archives.push(source.name); result.problems.push(`${source.name}: tego archiwum przeglądarka nie otworzy. Rozpakuj je i wczytaj folder.`); continue }
      if (/\.zip$/i.test(source.name)) {
        result.archives.push(source.name)
        if (source.size > LIMITS.zip) throw new Error('Archiwum jest za duże.')
        if (depth < 2) merge(await collect(readZip(await source.read()).map((entry) => ({ ...entry, name: `${source.name}/${entry.name}` })), depth + 1))
        continue
      }
      if (TEXT.test(source.name)) { if (source.size <= LIMITS.text) file.text = decode(await source.read()) } else if (IMAGE.test(source.name) && source.size < 30000000) file.image = imageSize(await source.read()) || [0, 0]
      else if (/\.(docx|odt)$/i.test(source.name)) { const inner = readZip(await source.read()).find((entry) => /^(word\/document|content)\.xml$/.test(entry.name)); file.document = inner ? decode(await inner.read()).replace(/<[^>]+>/g, ' ') : '' }
      result.files.push(file)
    } catch (error) { result.problems.push(`${source.name}: ${error.message}`) }
  }
  return result
}

// --- projekty ---
const base = (name) => name.split('/').pop()
const folderOf = (name) => name.split('/').slice(0, -1).join('/')
const TYPES = { python: 'Python', csharp: 'C# (konsola)', wpf: 'WPF', maui: '.NET MAUI', android: 'Android', react: 'React', java: 'Java', cpp: 'C++' }
export const typeName = (type) => TYPES[type]
// Korzeń projektu: folder z plikiem projektu, a bez niego wspólny folder plików danego języka.
function roots(files, marker, sources) {
  const marked = [...new Set(files.filter((file) => marker.test(file.name)).map((file) => folderOf(file.name)))]
  const inside = (file, root) => !root || file.name.startsWith(`${root}/`)
  const groups = marked.map((root) => [root, sources.filter((file) => inside(file, root) && !marked.some((other) => other.length > root.length && inside({ name: file.name }, other)))])
  const loose = new Map()
  for (const file of sources) if (!marked.some((root) => inside(file, root))) { const root = folderOf(file.name); loose.set(root, [...(loose.get(root) || []), file]) }
  return [...groups, ...loose].filter(([, list]) => list.length)
}
export function findProjects(files) {
  const named = files.filter((file) => file.text !== undefined)
  const by = (pattern) => named.filter((file) => pattern.test(file.name))
  const projects = []
  const images = files.filter((file) => file.image).map((file) => file.name)
  const add = (type, root, list) => projects.push({ type, root, files: list, id: `${type}:${root}`, images: images.filter((name) => !root || name.startsWith(`${root}/`)) })
  for (const [root, list] of roots(named, /\.csproj$/i, by(/\.(cs|xaml)$/i))) {
    const xaml = list.filter((file) => file.name.endsWith('.xaml'))
    if (xaml.some((file) => /<ContentPage[\s/>]/.test(file.text))) add('maui', root, list)
    else if (xaml.some((file) => /<Window[\s/>]/.test(file.text))) add('wpf', root, list)
    else if (list.some((file) => file.name.endsWith('.cs'))) add('csharp', root, list.filter((file) => file.name.endsWith('.cs')))
  }
  const kotlin = by(/\.kt$/i)
  for (const [root, list] of roots(named, /(^|\/)src\/main\/AndroidManifest\.xml$/, [...kotlin, ...by(/\/res\/.*\.xml$|AndroidManifest\.xml$/)])) if (list.some((file) => file.name.endsWith('.kt'))) add('android', root, list)
  for (const [root, list] of roots(named, /(^|\/)package\.json$/, by(/\.(jsx|tsx|js|ts)$/i).filter((file) => !/config\.[jt]s$/.test(file.name)))) if (list.some((file) => /\.[jt]sx$/.test(file.name) || /from ['"]react['"]/.test(file.text))) add('react', root, list)
  for (const [type, pattern] of [['python', /\.py$/i], ['java', /\.java$/i], ['cpp', /\.cpp$/i]]) for (const [root, list] of roots([], /$^/, by(pattern))) add(type, root, list)
  // Ten sam projekt bywa w archiwum i obok niego jako osobne pliki. Wystarczy sprawdzić pełniejszy.
  const print = (project) => project.files.map((file) => base(file.name) + file.text)
  return projects.filter((project, index) => { const own = print(project); return !projects.some((other, position) => other !== project && other.type === project.type && (other.files.length > project.files.length || (other.files.length === project.files.length && position < index)) && own.every((entry) => print(other).includes(entry))) })
}

// --- uwagi do kodu ---
const strip = (text, python) => text.replace(python ? /"""[\s\S]*?"""|'''[\s\S]*?'''|#.*$/gm : /\/\*[\s\S]*?\*\/|\/\/.*$/gm, '').replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'/g, '""')
const ALLOWED = new Set(['i', 'j', 'k', 'n', 'x', 'y', 'e', '_', 'a', 'b', 'r', 'g'])
export function codeChecks(project) {
  const sources = project.files.filter((file) => CODE.test(file.name))
  const python = project.type === 'python'
  const clean = sources.map((file) => ({ name: base(file.name), text: strip(file.text, python) }))
  const all = clean.map((file) => file.text).join('\n')
  const documentation = sources.map((file) => documentationChecks(file.text)).sort((a, b) => b.filter((check) => check.ok).length - a.filter((check) => check.ok).length)[0] || documentationChecks('')
  const functions = python ? (all.match(/^\s*def \w+/gm) || []).length : project.type === 'android' ? (all.match(/\bfun \w+/g) || []).length : project.type === 'react' ? (all.match(/\bfunction \w+|\b(?:const|let) \w+ = (?:async )?(?:\([^)]*\)|\w+) =>/g) || []).length : (all.match(/\b[\w<>[\],]+ (?!if|for|while|switch|return|new|catch)\w+\s*\([^;{}]*\)\s*(?:\{|=>)/g) || []).length
  const names = [...all.matchAll(python ? /^[ \t]*([A-Za-z_]\w*) *= *[^=]/gm : /\b(?:int|double|float|string|String|bool|boolean|var|val|let|const|char|decimal|long)(?:\[\])?\s+([A-Za-z_]\w*)\s*(?:=|;|,|:)/g)].map((match) => match[1])
  const poor = [...new Set(names.filter((name) => (name.length < 2 && !ALLOWED.has(name)) || /^(zmienna|temp|tmp|asd|abc|aaa|test)\d*$|^[a-z]\d+$/i.test(name)))]
  const mixed = clean.filter((file) => /^\t/m.test(file.text) && /^ {2,}\S/m.test(file.text)).map((file) => file.name)
  const list = [...documentation,
    { label: 'Kod jest podzielony na funkcje lub metody', ok: functions >= 2, message: functions ? 'Znaleziono tylko jedną.' : 'Nie znaleziono żadnej.' },
    { label: 'Nazwy zmiennych mówią, do czego służą', ok: !poor.length, message: `Zmień: ${poor.slice(0, 8).join(', ')}.` },
    { label: 'Wcięcia są jednolite', ok: !mixed.length, message: `Tabulatory i spacje razem: ${mixed.join(', ')}.` }]
  if (python) list.push({ label: 'Funkcje nie używają słowa global', ok: !/^\s*global /m.test(all), message: 'Przekaż wartości przez parametry i zwróć wynik.' })
  return list.map(({ label, ok, message = '' }) => ({ label, ok, message: ok ? '' : message }))
}

// --- układ oddanej pracy ---
export function packageChecks({ files, archives }) {
  const names = [...files.map((file) => file.name), ...archives]
  const number = names.flatMap((name) => name.split('/')).map((part) => /^(\d{11})(?:\.zip|\.7z|\.rar)?$/.exec(part)?.[1]).find(Boolean)
  // Pojedyncze wczytane archiwum to opakowanie całej pracy, a nie spakowany projekt.
  const images = files.filter((file) => file.image)
  const small = images.filter(({ image: [width, height] }) => width && (width < 1000 || height < 600))
  const text = files.find((file) => /^egzamin\.(docx|odt|txt|md|pdf|doc|rtf)$/i.test(base(file.name)))
  const content = text ? text.document ?? text.text ?? null : null
  const missing = content === null ? [] : [['systemu', /windows|linux|ubuntu|macos|mac os|debian|fedora/i], ['środowiska', /visual studio|vs ?code|android studio|pycharm|intellij|rider|idle|xcode|eclipse|webstorm/i], ['języka', /python|c#|csharp|kotlin|java|react|c\+\+|swift|dart|typescript/i]].filter(([, pattern]) => !pattern.test(content)).map(([label]) => label)
  return [
    { label: 'Folder albo archiwum ma nazwę z 11 cyfr (numer zdającego)', ok: Boolean(number) },
    { label: 'Projekty są spakowane', ok: archives.some((name) => name.includes('/')) || archives.length > 1, message: 'Nie znaleziono archiwum .zip.' },
    { label: 'Są zrzuty ekranu, co najmniej dwa', ok: images.length >= 2, message: `Znaleziono: ${images.length}.` },
    { label: 'Zrzuty obejmują cały ekran', ok: images.length > 0 && !small.length, message: small.length ? `Za małe: ${small.slice(0, 5).map((file) => `${base(file.name)} (${file.image.join(' × ')})`).join(', ')}.` : '' },
    { label: 'Jest plik „egzamin”', ok: Boolean(text), message: 'Szukano egzamin.docx, .odt, .txt i .pdf.' },
    { label: 'Plik „egzamin” podaje system, środowisko i język', ok: content !== null && !missing.length, message: content === null ? text ? 'Tego formatu aplikacja nie odczyta. Sprawdź treść samodzielnie.' : '' : `Brakuje nazwy: ${missing.join(', ')}.` },
  ].map(({ label, ok, message = '' }) => ({ label, ok, message: ok ? '' : message }))
}

// Kryteria wklejone z zasad oceniania: jeden wiersz to jedno kryterium, a numeracja i punktory znikają.
export const parseCriteria = (text) => [...new Set(String(text || '').split('\n').map((line) => line.replace(/^\s*(?:[-•*–▪]|\(?\d+[.)]|\d+(?:\.\d+)+[.)]?|R\.?\d+(?:\.\d+)*[.:)]?|[a-z]\))\s+/i, '').trim()).filter((line) => line.length > 3))].slice(0, 120)
