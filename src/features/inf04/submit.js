// Trening oddawania pracy: wirtualny pulpit z folderami, zrzutami i archiwami. Same dane i sprawdzanie, bez widoku.
export const SUBMIT_VARIANTS = {
  mobilna: { title: 'Aplikacja mobilna', app: 'Android Studio', sources: ['MainActivity.kt', 'activity_main.xml'], extra: ['build.gradle.kts'], junk: 'build' },
  desktopowa: { title: 'Aplikacja desktopowa', app: 'Visual Studio', sources: ['MainWindow.xaml', 'MainWindow.xaml.cs'], extra: ['App.xaml', 'Desktop.csproj'], junk: 'bin' },
  webowa: { title: 'Aplikacja webowa', app: 'VS Code', sources: ['App.jsx'], extra: ['package.json', 'index.html'], junk: 'node_modules', heavy: true },
}
const folder = (children = {}) => ({ type: 'folder', children })
const file = (kind, data = {}) => ({ type: 'file', kind, ...data })
const code = (names) => Object.fromEntries(names.map((name) => [name, file('code')]))

export function startDesk(variant, number) {
  const app = SUBMIT_VARIANTS[variant]
  return { variant, number, running: '', shots: 0, root: folder({ Projekty: folder({
    konsola: folder(code(['main.py', 'test_main.py'])),
    [variant]: folder({ ...code([...app.sources, ...app.extra]), [app.junk]: folder({ '(tysiące plików)': file('other') }) }),
  }) }) }
}
export const randomNumber = () => Array.from({ length: 11 }, (_, index) => index ? Math.floor(Math.random() * 10) : 1 + Math.floor(Math.random() * 9)).join('')

// --- operacje na plikach; każda zwraca nowe drzewo ---
export const nodeAt = (root, path) => path.reduce((node, name) => node?.children?.[name], root)
function change(root, path, update) {
  if (!path.length) return { ...root, children: update(root.children) }
  const [name, ...rest] = path
  return { ...root, children: { ...root.children, [name]: change(root.children[name], rest, update) } }
}
export function freeName(children, name) {
  if (!children[name]) return name
  const [, base, extension] = /^(.+?)(\.[^.]+)?$/.exec(name)
  let index = 2
  while (children[`${base} (${index})${extension || ''}`]) index += 1
  return `${base} (${index})${extension || ''}`
}
export const badName = (name) => !name.trim() ? 'Wpisz nazwę.' : /[\\/:*?"<>|]/.test(name) ? 'Nazwa nie może zawierać znaków \\ / : * ? " < > |' : ''
export const addNode = (root, path, name, node) => change(root, path, (children) => ({ ...children, [freeName(children, name)]: node }))
export const addFolder = (root, path, name) => addNode(root, path, name, folder())
export const removeNode = (root, path, name) => change(root, path, ({ [name]: _, ...rest }) => rest)
export const renameNode = (root, path, name, next) => change(root, path, (children) => Object.fromEntries(Object.entries(children).map(([key, node]) => [key === name ? next : key, node])))
export const setNode = (root, path, name, node) => change(root, path, (children) => ({ ...children, [name]: node }))
export const copyNode = (root, from, to) => { const node = nodeAt(root, from); return node ? addNode(root, to, from.at(-1), node) : root }
export const isInside = (path, parent) => parent.every((name, index) => path[index] === name)
const listing = (node, prefix = '') => Object.entries(node.children || {}).flatMap(([name, child]) => child.type === 'folder' ? [`${prefix}${name}/`, ...listing(child, `${prefix}${name}/`)] : [`${prefix}${name}`])
export function zipNode(root, path, name) {
  const node = nodeAt(root, [...path, name])
  const files = node.type === 'folder' ? [`${name}/`, ...listing(node, `${name}/`)] : [name]
  return addNode(root, path, `${name.replace(/\.[^.]+$/, '')}.zip`, file('zip', { files }))
}
// area: 'ekran' | 'okno' | 'wycinek'
export const shot = (app, area) => file('image', { app, area })
export const documentFile = () => file('document', { system: '', tools: '', languages: '' })

// --- sprawdzanie ---
const zipOf = (node, name, sources) => { const zip = node?.children?.[`${name}.zip`]; return zip?.kind === 'zip' ? { zip, full: sources.every((source) => zip.files.some((entry) => entry.split('/').pop() === source)) } : null }
export function submitChecks({ variant, number, root }) {
  const app = SUBMIT_VARIANTS[variant]
  const main = root.children[number]
  const at = (name) => main?.type === 'folder' && main.children[name]?.type === 'folder' ? main.children[name] : null
  const list = []
  const add = (label, ok, message = '') => list.push({ label, ok: Boolean(ok), message: ok ? '' : message })
  const near = Object.keys(root.children).find((name) => name !== 'Projekty' && name !== number)
  add(`Na pulpicie jest folder ${number}`, main?.type === 'folder', near ? `Folder „${near}” ma inną nazwę niż numer zdającego.` : '')
  add(`W środku są podfoldery konsola, ${variant} i dokumentacja`, at('konsola') && at(variant) && at('dokumentacja'), main ? `Teraz są: ${Object.keys(main.children).join(', ') || 'brak'}.` : '')
  for (const [name, sources] of [['konsola', ['main.py']], [variant, app.sources]]) {
    const zip = zipOf(at(name), name, sources)
    const other = Object.keys(at(name)?.children || {}).find((entry) => entry.endsWith('.zip') && entry !== `${name}.zip`)
    add(`${name}/${name}.zip zawiera cały projekt`, zip?.full, zip ? 'W archiwum brakuje plików z kodem. Spakuj cały folder projektu.' : other ? `Archiwum nazywa się „${other}”, a powinno „${name}.zip”.` : '')
    if (app.heavy && name === variant) add('Archiwum nie zawiera folderu node_modules', zip?.full && !zip.zip.files.some((entry) => entry.includes('node_modules')), zip ? 'Usuń node_modules z kopii projektu i spakuj ją ponownie.' : '')
    const missing = sources.filter((source) => at(name)?.children[source]?.kind !== 'code')
    add(`W folderze ${name} ${sources.length > 1 ? 'są' : 'jest'} też ${sources.join(' i ')} poza archiwum`, at(name) && !missing.length, at(name) ? `Brakuje: ${missing.join(', ')}.` : '')
  }
  for (const name of ['konsola', variant]) {
    const entry = Object.entries(at('dokumentacja')?.children || {}).find(([key]) => new RegExp(`^${name}1\\.(png|jpg)$`, 'i').test(key))?.[1]
    const wrong = !entry ? '' : entry.kind !== 'image' ? 'To nie jest zrzut ekranu.' : entry.app !== name ? (entry.app ? 'Na tym zrzucie jest inna aplikacja.' : 'Na zrzucie nie widać działającej aplikacji.') : entry.area !== 'ekran' ? 'Zrzut nie obejmuje całego ekranu z paskiem zadań.' : ''
    add(`dokumentacja/${name}1.png pokazuje działającą aplikację i pasek zadań`, entry && !wrong, wrong)
  }
  const docs = Object.entries(at('dokumentacja')?.children || {})
  const text = docs.find(([key]) => /^egzamin\.(docx|odt)$/i.test(key))?.[1]
  const empty = text?.kind === 'document' ? [['system', 'systemu'], ['tools', 'środowisk'], ['languages', 'języków']].filter(([key]) => text[key].trim().length < (key === 'languages' ? 1 : 3)).map(([, label]) => label) : []
  add('dokumentacja/egzamin.docx ma nazwę systemu, środowisk i języków', text?.kind === 'document' && !empty.length, text ? `Brakuje: ${empty.join(', ')}.` : docs.some(([, node]) => node.kind === 'document') ? 'Dokument musi nazywać się egzamin.' : '')
  return list
}

export const submitTask = {
  id: 'inf04-oddanie', workspace: 'submit', category: 'inf04-docs', level: 'ŁATWY', title: 'Oddanie pracy', code: '',
  task: 'Programy są gotowe. Przygotuj pracę do oddania tak jak na egzaminie: utwórz foldery, spakuj projekty, zrób zrzuty ekranu i napisz plik „egzamin”. Pulpit jest symulacją, więc niczego nie zepsujesz na komputerze.',
  hint: 'Zacznij od folderu z numerem zdającego i trzech podfolderów. Potem skopiuj do nich projekty i dopiero tam je spakuj.',
  strongHint: 'Zrzut rób przy uruchomionej aplikacji i zawsze jako cały ekran. Nazwę pliku zmień na podaną w instrukcji. W wersji webowej usuń node_modules przed spakowaniem.',
}
