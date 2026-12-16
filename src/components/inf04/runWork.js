// Uruchamianie wczytanych projektów w silnikach kursów. Moduły ładują się dopiero, gdy są potrzebne.
import { PythonGate } from '../../features/inf04/pythonGate.js'

const base = (name) => name.split('/').pop()
const relative = (project, file) => project.root ? file.name.slice(project.root.length + 1) : file.name
const lineOf = (files, entry) => { const text = files.find((file) => file.name === entry.file)?.content; return entry.line || (text !== undefined && entry.s !== undefined ? text.slice(0, entry.s).split('\n').length : 0) }
const problemsOf = (list, files) => list.filter((entry) => entry.severity === 'error').slice(0, 12).map((entry) => { const line = lineOf(files, entry); return { place: `${base(entry.file)}${line ? `, wiersz ${line}` : ''}`, message: entry.message } })
// Nowe projekty .NET pomijają typowe using i klasę Program. Dopisujemy je w tym samym wierszu, żeby numery wierszy się zgadzały.
export function completeSharp(text) {
  const usings = ['System', 'System.Collections.Generic', 'System.IO', 'System.Linq', 'System.Threading.Tasks'].filter((name) => !new RegExp(`using\\s+${name.replaceAll('.', '\\.')}\\s*;`).test(text)).map((name) => `using ${name}; `).join('')
  const start = /^(?:\s*(?:using [\w.= ]+;|\/\/.*|\/\*[\s\S]*?\*\/))*\s*/.exec(text)[0].length
  const rest = text.slice(start)
  const type = /^(?:\[[^\]]*\]\s*)*(?:(?:public|internal|abstract|static|sealed|partial) )*(?:class|struct|interface|enum|record) /m.exec(rest)
  const short = rest.trim() && !/^(namespace|\[|(?:(?:public|internal|abstract|static|sealed|partial) )*(?:class|struct|interface|enum|record) )/.test(rest)
  if (!short) return usings + text
  const body = type ? rest.slice(0, type.index) : rest
  return `${usings}${text.slice(0, start)}class Program { static void Main(string[] args) { ${body}\n} } ${type ? rest.slice(type.index) : ''}`
}
const flat = (project) => project.files.map((file) => ({ name: base(file.name), content: file.name.endsWith('.cs') ? completeSharp(file.text) : file.text }))
const PIXEL = 'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=='
const listed = (name, type) => ({ name: name || 'bez nazwy', type })

// Nowy projekt MAUI korzysta z gotowych stylów i czytnika ekranu. Symulacja ich nie ma, a na działanie strony nie wpływają.
function simplifyMaui(files, all) {
  const colors = new Map(all.flatMap((file) => [...file.content.matchAll(/<Color\s+x:Key="([^"]+)"\s*>\s*([^<\s]+)\s*<\/Color>/g)].map((match) => [match[1], match[2]])))
  const styles = new Set(['Headline', 'SubHeadline', ...all.flatMap((file) => [...file.content.matchAll(/<Style\b[^>]*x:Key="([^"]+)"/g)].map((match) => match[1]))])
  return files.map((file) => file.name.endsWith('.xaml')
    ? { ...file, content: file.content.replace(/\sStyle="\{StaticResource ([^}]+)\}"/g, (text, key) => styles.has(key.trim()) && !file.content.includes(`x:Key="${key.trim()}"`) ? '' : text).replace(/\{StaticResource ([^}]+)\}/g, (text, key) => colors.get(key.trim()) || text) }
    : { ...file, content: file.content.replace(/SemanticScreenReader\.(?:Default\.)?Announce\([^;]*\);/g, '') })
}

async function desktop(project, kind) {
  const [{ launch, plain }, { analyzeProject }, { mauiDialect }] = await Promise.all([import('../../features/maui/harness.js'), import('../../features/wpf/studio/analysis.js'), import('../../features/maui/types.js')])
  // Pliki startowe projektu (App, AppShell, MauiProgram) nie mają odpowiednika w symulacji.
  const all = flat(project)
  const own = all.filter((file) => !/^(App|AppShell|MauiProgram|AssemblyInfo|GlobalUsings|Styles|Colors)\b/.test(file.name))
  const files = kind === 'maui' ? simplifyMaui(own, all) : own
  const main = files.find((file) => kind === 'maui' ? file.name === 'MainPage.xaml' : file.name === 'MainWindow.xaml')
  if (!main) return { errors: [{ place: '', message: `Aplikacja szuka pliku ${kind === 'maui' ? 'MainPage' : 'MainWindow'}.xaml, a w projekcie go nie ma.` }] }
  const errors = problemsOf(analyzeProject(files, kind === 'maui' ? mauiDialect : null).problems, files)
  if (errors.length) return { errors }
  let app = null
  try {
    app = launch(files, kind)
    const root = kind === 'maui' ? app.rt.page : app.rt.windows.at(-1)
    const controls = [...root.named || []].map(([name, ui]) => listed(name, ui.type.replace(/^Maui/, '')))
    return { errors, title: String(plain(root.value('Title')) ?? ''), controls, texts: [...new Set(app.texts())].slice(0, 40) }
  } catch (error) { return { errors: [{ place: 'Uruchomienie', message: error.message }] } } finally { app?.rt.exit() }
}

async function android(project) {
  const [{ launch }, { analyze }, { BASE_FILES, asList }, { eachView }, { RES, JAVA, MANIFEST }] = await Promise.all([import('../../features/android/harness.js'), import('../../features/android/studio/analysis.js'), import('../../features/android/studio/project.js'), import('../../features/android/studio/views.js'), import('../../features/android/studio/resources.js')])
  const own = {}
  for (const file of project.files) {
    const path = /(?:^|\/)src\/main\/(.+)$/.exec(file.name)?.[1]
    if (/\/res\/mipmap[^/]*\//.test(file.name)) continue
    const main = MANIFEST.slice(0, MANIFEST.lastIndexOf('/') + 1)
    if (path) own[main + path.replace(/^kotlin\//, 'java/')] = file.text
    else own[file.name.endsWith('.kt') ? `${JAVA}com/example/aplikacja/${base(file.name)}` : `${RES}${/^activity_|^item_|^fragment_/.test(base(file.name)) ? 'layout' : 'values'}/${base(file.name)}`] = file.text
  }
  // Obrazy liczą się tylko z nazwy, bo układ sprawdza, czy zasób istnieje.
  for (const name of project.images || []) { const path = /(?:^|\/)src\/main\/(res\/drawable[^/]*\/[^/]+)$/.exec(name)?.[1]; if (path) own[RES.replace(/res\/$/, '') + path] = PIXEL }
  // Z szablonu bierzemy tylko zasoby i manifest, których brakuje. Ekran startowy szablonu zastąpiłby kod ucznia.
  const files = { ...Object.fromEntries(Object.entries(BASE_FILES).filter(([name]) => !name.endsWith('.kt') && !name.startsWith(`${RES}layout/`))), ...own }
  const list = asList(files)
  const errors = problemsOf(analyze(list).problems, list)
  if (errors.length) return { errors }
  let app = null
  try {
    app = launch(list)
    const views = [...eachView(app.app.top.view)]
    return { errors, title: app.title(), controls: views.filter((view) => view.n.idName).map((view) => listed(view.n.idName, [...view.kinds][0])), texts: [...new Set(views.map((view) => String(view.n.text || view.n.hint || '')).filter(Boolean))].slice(0, 40) }
  } catch (error) { return { errors: [{ place: 'Uruchomienie', message: error.message }] } } finally { app?.app.stop?.() }
}

async function react(project) {
  const [{ compileJsx }, Babel] = await Promise.all([import('../jsx/compile.js'), import('@babel/standalone')])
  const errors = []
  for (const file of project.files.filter((entry) => /\.jsx?$/.test(entry.name) && !/(^|\/)(main|index)\.jsx?$/.test(entry.name))) {
    if (!/<[A-Za-z>]/.test(file.text)) continue
    try { compileJsx(file.text, Babel.default || Babel, { quiet: () => true }) } catch (error) { errors.push({ place: `${relative(project, file)}${error.line ? `, wiersz ${error.line}` : ''}`, message: error.message }) }
  }
  const all = project.files.map((file) => file.text).join('\n')
  return { errors, note: 'Sprawdzono składnię. Działanie sprawdź w przeglądarce poleceniem npm run dev.', controls: [...all.matchAll(/<(input|select|textarea|button|form|img|table|ul|ol|label)\b/g)].reduce((list, [, tag]) => { const found = list.find((entry) => entry.type === tag); if (found) found.count += 1; else list.push({ name: `<${tag}>`, type: tag, count: 1 }); return list }, []).map(({ name, count }) => ({ name, type: `${count} ×` })) }
}

async function csharp(project) {
  const { analyzeProject } = await import('../../features/wpf/studio/analysis.js')
  if (project.files.some((file) => /\[(TestMethod|Fact|Test)\]/.test(file.text))) return { errors: [], note: 'To projekt z testami. Uruchom go w Visual Studio: Test, Uruchom wszystkie testy.' }
  const files = flat(project)
  return { errors: problemsOf(analyzeProject(files).problems, files), runnable: files.filter((file) => /\bstatic\s+(?:async\s+)?(?:void|int|Task)\s+Main\s*\(/.test(file.content)).map((file) => file.name).slice(0, 1) }
}

async function python(project) {
  const errors = []
  for (const file of project.files) for (const entry of await PythonGate.lint(relative(project, file), file.text)) if (entry.severity === 'error') errors.push({ place: `${relative(project, file)}, wiersz ${entry.line}`, message: entry.message })
  const names = project.files.map((file) => relative(project, file))
  return { errors: errors.slice(0, 12), runnable: [...names].sort((a, b) => /(^|\/)(test|test_.*)\.py$/.test(a) - /(^|\/)(test|test_.*)\.py$/.test(b) || /(^|\/)(main|program|app)\.py$/i.test(b) - /(^|\/)(main|program|app)\.py$/i.test(a)) }
}

const CHECKS = { python, csharp, wpf: (project) => desktop(project, 'wpf'), maui: (project) => desktop(project, 'maui'), android, react }
export const inspect = async (project) => CHECKS[project.type] ? CHECKS[project.type](project) : { errors: [], note: 'Tego języka aplikacja nie uruchomi. Sprawdziła tylko komentarze i nazwy.' }

// Uruchamia program konsolowy z przygotowanymi odpowiedziami. Wynik: { text, problem }.
export async function runConsole(project, entry, input) {
  if (project.type === 'python') return PythonGate.run(Object.fromEntries(project.files.map((file) => [relative(project, file), file.text])), entry, input)
  const { ConsoleProgram } = await import('../../features/maui/harness.js')
  let problem = ''
  let done = false
  const program = new ConsoleProgram(flat(project), { input })
  if (program.interp.errors.length) return { text: '', problem: program.interp.errors[0].message }
  try { await new Promise((resolve) => { program.start((error) => { problem = error || ''; done = true; resolve() }); setTimeout(resolve, 4000) }) } catch (error) { problem = error.message; done = true }
  program.stop()
  return { text: program.text, problem: problem || (done ? '' : 'Program nie zakończył działania w 4 sekundy.') }
}
