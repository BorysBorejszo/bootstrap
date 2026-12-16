// Uruchamia projekt C# bez ekranu i pozwala sprawdzeniom klikać, pisać i odczytywać wynik — tak jak zrobi to egzaminator.
import { childrenOf, dbl, EnumValue, Native, Num, raw, UiObject, WpfRuntime } from '../wpf/studio/wpfCore.js'
import { CsList, CsTask } from '../wpf/studio/csharpValues.js'
import { CsThrow, Interpreter } from '../wpf/studio/csharpRuntime.js'
import { isolateFiles } from '../wpf/studio/csharpLibrary.js'
import { analyzeProject } from '../wpf/studio/analysis.js'
import { mauiDialect } from './types.js'
import { mauiChildren, MauiRuntime } from './runtime.js'

const LIMIT = 1200
export const plain = (value) => value === null || value === undefined ? null : value instanceof Num ? raw(value) : value instanceof EnumValue ? value.name : value instanceof CsList ? value.a.map(plain) : value instanceof Native ? value.f.css ? String(value.f.css).toLowerCase() : value.f.ms !== undefined ? value.f.ms : value : value
const same = (a, b) => String(a ?? '').trim().toLowerCase() === String(b).trim().toLowerCase()

function appDriver(rt, output) {
  const maui = rt instanceof MauiRuntime
  const root = () => maui ? rt.page : rt.windows.at(-1)
  const kids = (ui) => maui ? [...mauiChildren(ui), ...['MauiListView', 'MauiCollectionView'].includes(ui.type) ? rt.itemsOf(ui).map((item) => rt.itemView(ui, item)).filter(Boolean) : []] : childrenOf(ui)
  const walk = (ui, result = []) => { if (!ui) return result; result.push(ui); kids(ui).forEach((child) => walk(child, result)); return result }
  const label = (ui) => { const value = ui.info.props.Text ? ui.value('Text') : ui.info.props.Content ? ui.value('Content') : ui.info.props.Header ? ui.value('Header') : null; return value instanceof UiObject ? '' : rt.text(value) }
  const shown = (ui) => { for (let current = ui; current; current = current.parent || current.templatedParent) if (maui ? current.info.props.IsVisible && current.value('IsVisible') === false : current.info.props.Visibility && current.value('Visibility')?.name !== 'Visible') return false; return true }
  const find = (key) => {
    const page = root()
    const ui = page?.named?.get(key) || walk(page).find((entry) => /Button|MenuItem/.test(entry.type) && same(label(entry), key)) || walk(page).find((entry) => same(label(entry), key))
    if (!ui) throw new Error(`Nie ma kontrolki „${key}”.`)
    return ui
  }
  const user = (key, property, value) => {
    const ui = find(key)
    if (!ui.info.props[property]) throw new Error(`„${key}” nie ma właściwości ${property}. Sprawdź rodzaj kontrolki.`)
    ui.set(property, typeof value === 'number' && ui.propType(property) === 'double' ? dbl(value) : value, 'user')
    if (!maui) { for (const expression of ui.bindings?.values() || []) if (expression.dirty) expression.commit(); rt.raise(ui, 'LostFocus') }
    return api
  }
  const api = {
    rt, output, find,
    exists: (key) => { try { return Boolean(find(key)) } catch { return false } },
    get: (key, property) => plain(find(key).value(property)),
    type: (key) => find(key).type.replace(/^Maui/, ''),
    text: (key) => { const ui = find(key); return ui.type === 'ComboBox' ? rt.text(ui.csGet('Text')) : label(ui) },
    texts: () => walk(root()).filter(shown).flatMap((ui) => [ui.info.props.Text || ui.info.props.Content ? label(ui) : '', ...(ui.snapshot || ui.info.props.Items ? rt.itemsOf(ui).map((item) => item instanceof UiObject || (maui && rt.itemView(ui, item)) ? '' : rt.itemText(ui, item)) : [])]).filter(Boolean),
    says: (text) => api.texts().some((entry) => entry.toLowerCase().includes(String(text).toLowerCase())),
    all: (type) => walk(root()).filter((ui) => ui.type.replace(/^Maui/, '') === type),
    items: (key) => { const ui = find(key); return rt.itemsOf(ui).map((item) => { const view = rt.itemView(ui, item); return view ? walk(view).map(label).filter(Boolean).join(' ') : rt.itemText(ui, item) }) },
    click: (key) => { const ui = find(key); if (maui && ui.gestures?.a.length) rt.tap(ui); else if (ui.info.events.includes('Clicked') || ui.info.events.includes('Click')) rt.click(ui); else throw new Error(`„${key}” nie reaguje na kliknięcie.`); return api },
    write: (key, value) => user(key, find(key).info.props.Password ? 'Password' : 'Text', value),
    toggle: (key, value) => user(key, find(key).info.props.IsToggled ? 'IsToggled' : 'IsChecked', value),
    slide: (key, value) => user(key, 'Value', value),
    pick: (key, index) => { const ui = find(key); if (maui) rt.pick(ui, index); else rt.select(ui, 'SelectedIndex', index, 'user'); return api },
    dialog: () => { const entry = rt.dialogs.at(-1); return entry ? { title: entry.title ?? entry.caption ?? '', text: entry.text ?? '', kind: entry.kind || 'alert' } : null },
    answer: (value) => { rt.dialogs.at(-1)?.close(value); return api },
  }
  return api
}

// files: [{ name, content }], kind: 'maui' | 'wpf'
export function launch(files, kind) {
  const output = []
  let failure = ''
  const Runtime = kind === 'maui' ? MauiRuntime : WpfRuntime
  const rt = new Runtime(files, { hooks: { output: (message) => output.push(message), failed: (message) => { failure = message }, pause: (state) => { if (state.exception) failure = `${state.exception.name}: ${state.exception.message}` } } })
  rt.slice = LIMIT
  if (rt.interp.errors.length) throw new Error(rt.interp.errors[0].message)
  rt.start()
  const app = appDriver(rt, output)
  const guard = () => { if (failure) throw new Error(`Aplikacja zgłasza wyjątek: ${failure}`); if (!rt.windows.length) throw new Error('Aplikacja nie pokazała okna.') }
  guard()
  for (const name of ['click', 'write', 'toggle', 'slide', 'pick', 'answer']) { const action = app[name]; app[name] = (...args) => { action(...args); guard(); return app } }
  return app
}

export function checkApp(files, checks, kind) {
  const broken = files.map((file) => ({ name: file.name, content: file.content }))
  const { problems } = analyzeProject(broken, kind === 'maui' ? mauiDialect : null)
  const error = problems.find((entry) => entry.severity === 'error')
  let slow = false
  return checks.map(([label, check]) => {
    if (error) return { label, ok: false, message: '' }
    if (slow) return { label, ok: false, message: 'Kod działa zbyt długo. Sprawdź warunek zakończenia pętli.' }
    const started = performance.now()
    let app = null
    const restoreFiles = isolateFiles()
    try {
      app = launch(files, kind)
      const result = check(app, files)
      return { label, ok: result === true, message: typeof result === 'string' ? result : '' }
    } catch (failure) { return { label, ok: false, message: failure.message.replace(/^Nieobsłużony wyjątek InvalidOperationException: /, '') } } finally { slow = performance.now() - started > LIMIT; app?.rt.exit(); restoreFiles() }
  })
}

// --- programy konsolowe C# ---
export class ConsoleProgram {
  constructor(files, { input = [], onOutput = () => {}, onWait = null, slice = LIMIT } = {}) {
    this.text = ''
    this.input = [...input]
    this.queue = []
    this.timers = new Set()
    this.slice = slice
    this.interp = new Interpreter(files.filter((file) => file.name.endsWith('.cs')), {
      output: (message, line) => { const text = message + (line ? '\n' : ''); this.text += text; onOutput(text) },
      readLine: () => {
        if (this.input.length) { const line = this.input.shift(); return line }
        if (!onWait) throw new Error('Program czeka na więcej danych, niż podano.')
        const task = new CsTask()
        this.answer = (line) => { this.answer = null; task.finish(line); this.pump() }
        onWait()
        return { wait: task }
      },
      spawn: (generator, frames) => { this.queue.push({ generator, frames: frames || [] }); this.pump() },
      timer: (callback, ms) => { const id = setTimeout(callback, ms); this.timers.add(id); return () => clearTimeout(id) },
      exit: () => this.stop(),
    })
  }

  start(done = () => {}) {
    this.done = done
    const { interp } = this
    const entry = [...interp.classes.values()].find((cls) => cls.findMethod('Main')) || null
    if (!entry) throw new Error('Brakuje metody static void Main().')
    const main = entry.findMethod('Main')
    this.queue.push({ generator: interp.callMember(interp.resolveType(entry.name), 'Main', main[0].params.length ? [{ value: new CsList('Array', [], { name: 'string' }) }] : [], null), frames: [], main: true })
    this.pump()
  }

  stop() { this.dead = true; this.timers.forEach(clearTimeout); this.queue = [] }

  pump() {
    if (this.running) return
    this.running = true
    try { while (this.queue.length && !this.dead) this.run(this.queue.shift()) } finally { this.running = false }
  }

  run(thread) {
    const { interp } = this
    interp.frames = thread.frames
    let { value } = thread
    thread.value = undefined
    const started = performance.now()
    for (let count = 1; !this.dead; count += 1) {
      let step
      try { step = thread.generator.next(value) } catch (error) { this.dead = true; this.done(describe(error)); return }
      value = undefined
      if (step.done) { if (interp.pending.length) { thread.generator = interp.drain(); continue } if (thread.main) this.done(null); return }
      const event = step.value
      if (event.y === 'wait') { thread.frames = interp.frames; event.task.then(() => { thread.value = event.task.value; this.queue.push(thread); this.pump() }); return }
      if (event.y === 'sleep') { thread.frames = interp.frames; const id = setTimeout(() => { this.queue.push(thread); this.pump() }, event.ms); this.timers.add(id); return }
      if ((count & 255) === 0 && performance.now() - started > this.slice) {
        if (this.slice === LIMIT) { this.dead = true; this.done('Program działa zbyt długo. Sprawdź warunek zakończenia pętli.'); return }
        thread.frames = interp.frames
        const id = setTimeout(() => { this.queue.push(thread); this.pump() }, 0); this.timers.add(id)
        return
      }
    }
  }
}
const describe = (error) => { if (/^Zbyt długie wykonanie/.test(error.message)) return 'Metoda działa zbyt długo. Sprawdź warunek zakończenia pętli.'; if (!(error instanceof CsThrow)) return error instanceof RangeError ? 'Przepełnienie stosu: zbyt głęboka rekurencja.' : error.message; const line = [...error.trace].reverse().find((entry) => entry.file && entry.file !== '[System]')?.line; return `Nieobsłużony wyjątek ${error.value.cls.name}: ${error.value.f.Message?.v ?? ''}${line ? ` (wiersz ${line})` : ''}` }

// Wartości JavaScript zamieniane na C#: liczby całkowite to int, { double: 2.5 } to double.
const sharp = (value) => Array.isArray(value) ? new CsList('Array', value.map(sharp), { name: typeof value[0] === 'string' ? 'string' : 'int' }) : value && typeof value === 'object' && 'double' in value ? dbl(value.double) : value
export function consoleDriver(files) {
  const build = (input) => {
    let failure = null
    let finished = false
    const program = new ConsoleProgram(files, { input })
    if (program.interp.errors.length) throw new Error(program.interp.errors[0].message)
    return { program, run() { program.start((error) => { failure = error; finished = true }); program.stop(); if (failure) throw new Error(failure); if (!finished) throw new Error('Program nie zakończył działania.'); return program.text } }
  }
  const { program } = build([])
  const { interp } = program
  const guarded = (action) => { try { return interp.runSync(action()) } catch (error) { throw new Error(describe(error)) } }
  const typeOf = (name) => { const cls = interp.classes.get(name); if (!cls) throw new Error(`Nie ma klasy ${name}.`); return cls }
  const need = (cls, name) => { if (!cls.findMethod(name)) throw new Error(`Klasa ${cls.name} nie ma metody ${name}.`) }
  return {
    interp,
    run: (...input) => build(input).run(),
    hasClass: (name) => interp.classes.has(name),
    make: (name, ...args) => { const cls = typeOf(name); return guarded(() => interp.construct(cls, args.map((value) => ({ value: sharp(value) })))) },
    call: (target, name, ...args) => { if (typeof target === 'string') need(typeOf(target), name); else need(target.cls, name); return plain(guarded(() => interp.callMember(typeof target === 'string' ? interp.resolveType(target) : target, name, args.map((value) => ({ value: sharp(value) })), null))) },
    raw: (target, name, ...args) => guarded(() => interp.callMember(typeof target === 'string' ? interp.resolveType(target) : target, name, args.map((value) => ({ value: sharp(value) })), null)),
    get: (target, name) => plain(guarded(() => interp.getMember(typeof target === 'string' ? interp.resolveType(target) : target, name, null))),
    set: (target, name, value) => guarded(() => interp.setMember(target, name, sharp(value), null)),
    sharp,
    // Ten sam projekt z podmienionymi plikami, np. z zepsutą wersją klasy.
    with: (contents) => consoleDriver(files.map((file) => contents[file.name] === undefined ? file : { ...file, content: contents[file.name] })),
    // Uruchamia metody testowe klasy i zwraca nazwy tych, które się nie udały.
    tests: (name) => { const errors = new Map(); const methods = typeOf(name).decl.members.filter((member) => member.k === 'method' && member.modifiers.includes('public') && !member.params.length).map((member) => member.name); return { methods, failed: methods.filter((method) => { try { const target = interp.runSync(interp.construct(typeOf(name), [])); interp.runSync(interp.callMember(target, method, [], null)); return false } catch (error) { errors.set(method, describe(error)); return true } }), errors } },
  }
}

export function checkConsole(files, checks) {
  const { problems } = analyzeProject(files)
  const error = problems.find((entry) => entry.severity === 'error')
  let slow = false
  return checks.map(([label, check]) => {
    if (error) return { label, ok: false, message: '' }
    if (slow) return { label, ok: false, message: 'Program działa zbyt długo. Sprawdź warunek zakończenia pętli.' }
    const started = performance.now()
    const restoreFiles = isolateFiles()
    try { const result = check(consoleDriver(files), files); return { label, ok: result === true, message: typeof result === 'string' ? result : '' } } catch (failure) { return { label, ok: false, message: failure.message.replace(/^Nieobsłużony wyjątek InvalidOperationException: /, '') } } finally { slow = performance.now() - started > LIMIT; restoreFiles() }
  })
}
