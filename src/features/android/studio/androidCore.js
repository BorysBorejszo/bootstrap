// Uruchomiona aplikacja: pętla zdarzeń, aktywności, okna, zegary i reakcje na dotyk. Nie zależy od Reacta, więc działa też w testach.
import { parseKotlin } from './kotlinParser.js'
import { Interpreter } from './kotlinRuntime.js'
import { bundle, inflateMenu, make, makeMenu, viewModel } from './androidClasses.js'
import { LayoutEngine, MATCH, roughText } from './androidLayout.js'
import { DENSITY, ProjectResources, readManifest } from './resources.js'
import { InflateError, attach, eachView, inflate, initView } from './views.js'
import { Dbl, KFun, KList, KSet, KtThrow, Obj, UNIT, flt, num } from './values.js'
import { EXT, FUN, NATIVE } from './kotlinLibrary.js'

export const DEVICES = [
  { id: 'pixel8', name: 'Pixel 8', width: 411, height: 914 },
  { id: 'small', name: 'Small Phone', width: 360, height: 640 },
  { id: 'tablet', name: 'Medium Tablet', width: 800, height: 1280 },
]
const SLICE = 12
const ANR = 5000
const parsed = new Map()
export function parseFile(file) { const key = `${file.name}\n${file.content}`; let result = parsed.get(key); if (!result) { result = parseKotlin(file.content, file.name.split('/').pop()); result.file.path = file.name; parsed.set(key, result); if (parsed.size > 60) parsed.delete(parsed.keys().next().value) } return result }

// Zegar rzeczywisty; testy podają wirtualny.
const realClock = () => { const base = performance.now(); const start = Date.now(); return { now: () => start + performance.now() - base, set: (run, ms) => setTimeout(run, ms), clear: clearTimeout, live: true } }
export function virtualClock(start = new Date(2026, 0, 15, 10, 30).getTime()) {
  let time = start
  let next = 1
  const timers = new Map()
  return { now: () => time, set: (run, ms) => { timers.set(next, { run, at: time + Math.max(0, ms || 0), order: next }); next += 1; return next - 1 }, clear: (id) => timers.delete(id), live: false,
    advance(ms) { const end = time + ms; let steps = 0; for (;;) { let first = null; for (const [id, timer] of timers) if (timer.at <= end && (!first || timer.at < first.timer.at || (timer.at === first.timer.at && timer.order < first.timer.order))) first = { id, timer }; if (!first || (steps += 1) > 20000) break; time = first.timer.at; timers.delete(first.id); first.timer.run() } time = end } }
}

export class AndroidApp {
  // files: [{ name, content }]. hooks: render, log, crash, paused, exit.
  constructor(files, { hooks = {}, clock = realClock(), device = DEVICES[0], dark = false, locale = 'en-US', measureText = roughText, random = null, storage = null, landscape = false, debug = null } = {}) {
    this.files = files
    this.hooks = hooks
    this.clock = clock
    this.portrait = device
    this.landscape = landscape
    this.dark = dark
    this.locale = locale
    this.storage = storage || { prefs: {}, files: {} }
    this.manifest = readManifest(files)
    const kotlin = files.filter((file) => file.name.endsWith('.kt')).map(parseFile)
    const error = kotlin.flatMap((entry) => entry.errors)[0]
    if (error) throw new Error(`Błąd składni w wierszu ${error.line}: ${error.message}`)
    this.sources = kotlin.map((entry) => entry.file)
    this.packageName = this.sources[0]?.pkg || 'com.example.aplikacja'
    this.engine = new LayoutEngine(measureText)
    this.rt = new Interpreter(this.sources, this)
    if (random) this.rt.random = random
    this.rt.debug = debug
    this.stack = []
    this.queue = []
    this.parked = new Set()
    this.timers = new Set()
    this.posted = []
    this.toasts = []
    this.dialogs = []
    this.snack = null
    this.popup = null
    this.external = null
    this.focused = null
    this.fiber = null
    this.version = 0
    this.state = 'running'
    this.started = this.clock.now()
    this.identifiers = 0x1000000
    this.threads = 1
    this.prefs = new Map()
    this.loadResources()
  }

  get device() { const { width, height } = this.portrait; return this.landscape ? { width: height, height: width } : { width, height } }
  get top() { return this.stack.at(-1) || null }
  now() { return this.clock.now() }
  uptime() { return this.clock.now() - this.started + 100000 }
  nextId() { this.identifiers += 1; return this.identifiers }
  nextThread() { this.threads += 1; return this.threads }
  changed() { this.version += 1 }
  loadResources() {
    this.res = new ProjectResources(this.files, { dark: this.dark, landscape: this.landscape, locale: this.locale })
    this.res.setTheme(this.manifest.theme)
    this.rClass = null
  }

  // --- nazwy spoza kodu projektu ---
  group(name, entries) { const obj = new Obj({ name, fq: name, funs: () => [], prop: () => null, nativeOf: () => null, info: { mods: [], pkg: '' }, is: () => false, parents: [] }); obj.f = entries; return obj }
  global(name) {
    if (name === 'R') return this.rClass ||= this.group('R', Object.fromEntries(Object.entries(this.res.ids).map(([type, ids]) => [type, this.group(`R.${type}`, Object.fromEntries(ids))])))
    const binding = /^([A-Z]\w*)Binding$/.exec(name)
    if (binding) { const layout = binding[1].replace(/([a-z\d])([A-Z])/g, '$1_$2').toLowerCase(); if (this.res.values.layout.has(layout)) return this.bindingClass(name, layout) }
    if (name === 'BuildConfig') return this.group('BuildConfig', { DEBUG: true, VERSION_NAME: '1.0', VERSION_CODE: 1 })
    return undefined
  }
  path(parts) { if (parts[0] === 'android' && parts[1] === 'R') { const type = this.res.androidIds[parts[2]]; return type && parts[3] in type ? type[parts[3]] : undefined } return undefined }
  bindingClass(name, layout) {
    const app = this
    const wrap = (view) => { const fields = { root: view }; for (const entry of eachView(view)) if (entry.n.idName) fields[entry.n.idName.replace(/_(\w)/g, (_, char) => char.toUpperCase())] = entry; return app.group(name, fields) }
    const cls = this.group(name, {})
    cls.f.inflate = new KFun({ params: [], native: function* run(args) { const view = yield* app.inflateLayout(layout, false, args[1] || null); if (args[2] === true) attach(args[1], view); else if (!args[1]) view.n.lp = { ...view.n.lp, w: MATCH }; return wrap(view) } })
    cls.f.bind = new KFun({ params: [], native: ([view]) => wrap(view) })
    return cls
  }
  context() { return this.appObject ||= make(this.rt, 'Application') }
  resourcesObject() { return this.resObject ||= make(this.rt, 'Resources') }

  // --- widoki ---
  *createView(name) {
    const short = name.slice(name.lastIndexOf('.') + 1)
    const cls = this.rt.index.classes.get(short)?.user ? this.rt.cls(short) : this.rt.cls(name) || this.rt.cls(short)
    if (!cls || !cls.is(this.rt.cls('View'))) return null
    if (cls.user) return yield* this.rt.instantiate(cls, { pos: cls.info.ctors.some((ctor) => ctor.params.length === 2) ? [this.top?.obj || this.context(), make(this.rt, 'AttributeSet')] : [this.top?.obj || this.context()], named: null })
    const view = new Obj(cls)
    initView(this, view)
    view.n.context = this.top?.obj
    return view
  }
  *inflateLayout(name, android, root) {
    const text = this.res.layout(name, android)
    if (text === null) this.rt.throw('Resources.NotFoundException', `Resource layout/${name} not found`)
    try { return yield* inflate(this, text, { root }) } catch (error) { if (error instanceof InflateError) this.rt.throw('InflateException', `Binary XML file line #${error.node?.line || 1} in ${this.packageName}:layout/${name}: ${error.message}`); throw error }
  }
  attached(view) { let current = view; while (current?.n.parent) current = current.n.parent; return this.stack.some((record) => record.view === current) }
  radios(group) { return [...eachView(group)].filter((entry) => entry !== group && entry.kinds.has('RadioButton')) }
  holder(view) { for (let current = view.n.parent; current; current = current.n.parent) if (current.kinds.has('RadioGroup')) return current; return null }
  *setChecked(view, on) {
    const group = view.kinds.has('RadioButton') ? this.holder(view) : null
    if (view.n.checked === on) return
    if (group && on) for (const other of this.radios(group)) if (other !== view && other.n.checked) { other.n.checked = false; if (other.n.on.checked) yield* this.rt.listener(other.n.on.checked, 'onCheckedChanged', [other, false]) }
    view.n.checked = on
    if (view.kinds.has('ToggleButton')) view.n.text = on ? view.n.textOn : view.n.textOff
    this.changed()
    if (view.n.on.checked) yield* this.rt.listener(view.n.on.checked, 'onCheckedChanged', [view, on])
    if (group && on && group.n.on.checked) yield* this.rt.listener(group.n.on.checked, 'onCheckedChanged', [group, view.n.id || -1])
  }
  *setProgress(view, value, user) { if (view.n.progress === value) return; view.n.progress = value; this.changed(); if (view.n.on.seek) yield* this.rt.listener(view.n.on.seek, 'onProgressChanged', [view, value, user]) }
  *setRating(view, value, user) { view.n.rating = value; this.changed(); if (view.n.on.rating) yield* this.rt.listener(view.n.on.rating, 'onRatingChanged', [view, flt(value), user]) }
  // Zmiana tekstu zgłasza zdarzenia TextWatcher, także gdy zmienia go kod.
  *setText(view, next) {
    const before = view.n.text
    let text = String(next)
    if (view.n.maxLength) text = text.slice(0, view.n.maxLength)
    view.n.text = text
    this.changed()
    if (!view.n.watchers?.length) return UNIT
    let start = 0
    while (start < before.length && start < text.length && before[start] === text[start]) start += 1
    let same = 0
    while (same < before.length - start && same < text.length - start && before.at(-1 - same) === text.at(-1 - same)) same += 1
    const removed = before.length - start - same
    const added = text.length - start - same
    const editable = () => make(this.rt, 'Editable', { view })
    for (const watcher of [...view.n.watchers]) { if (watcher instanceof KFun) continue; yield* this.rt.listener(watcher, 'beforeTextChanged', [before, start, removed, added]); yield* this.rt.listener(watcher, 'onTextChanged', [text, start, removed, added]); yield* this.rt.listener(watcher, 'afterTextChanged', [editable()]) }
    return UNIT
  }
  focus(view) { const { focused } = this; if (focused === view) return; this.focused = view; this.changed(); if (focused?.n.on.focus) this.event(() => this.rt.listener(focused.n.on.focus, 'onFocusChange', [focused, false])); if (view?.n.on.focus) this.event(() => this.rt.listener(view.n.on.focus, 'onFocusChange', [view, true])) }

  // --- adaptery ---
  countOf(view) { const { adapter } = view.n; if (!adapter) return view.n.entries?.length || 0; return this.rt.sync(this.rt.callMethod(adapter, adapter.cls.is(this.rt.cls('RecyclerView.Adapter')) ? 'getItemCount' : 'getCount', { pos: [], named: null })) }
  itemAt(view, position) { const { adapter } = view.n; if (!adapter) return view.n.entries?.[position] ?? null; return this.rt.sync(this.rt.callMethod(adapter, 'getItem', { pos: [position], named: null })) }
  *fillLists() {
    for (const view of this.visibleViews()) {
      const { n } = view
      if (n.dirty && (view.kinds.has('AdapterView') || view.kinds.has('RecyclerView'))) {
        n.dirty = false
        this.changed()
        if (n.entries && !n.adapter) n.adapter = make(this.rt, 'ArrayAdapter', { items: new KList([...n.entries]), resource: view.kinds.has('Spinner') ? this.res.androidIds.layout.simple_spinner_item : this.res.androidIds.layout.simple_list_item_1, drop: this.res.androidIds.layout.simple_spinner_dropdown_item, views: new Set([view]) })
        const count = this.countOf(view)
        n.total = count
        if (view.kinds.has('Spinner')) {
          if (n.selected < 0 && count) { n.selected = 0; n.pendingSelect = true }
          if (n.selected >= count) n.selected = count - 1
          n.children = []
          if (n.adapter && n.selected >= 0 && count) { const row = yield* this.rt.callMethod(n.adapter, 'getView', { pos: [n.selected, null, view], named: null }); attach(view, row) }
          n.measureRows = null
          continue
        }
        if (!n.adapter) { n.children = []; continue }
        if (view.kinds.has('RecyclerView')) { if (!n.manager && n.managerName) n.manager = make(this.rt, n.managerName === 'GridLayoutManager' ? 'GridLayoutManager' : 'LinearLayoutManager', { orientation: 1, spans: n.spans || 1 }); if (n.manager) n.columns = n.manager.n.spans || 1 }
        n.children = []
        if (view.kinds.has('RecyclerView') && !n.manager) { this.log('E', 'RecyclerView', 'No layout manager attached; skipping layout'); continue }
        const shown = Math.min(count, 300)
        for (let position = 0; position < shown; position += 1) {
          let row
          if (view.kinds.has('RecyclerView')) {
            const type = yield* this.rt.callMethod(n.adapter, 'getItemViewType', { pos: [position], named: null })
            const holder = yield* this.rt.callMethod(n.adapter, 'onCreateViewHolder', { pos: [view, type], named: null })
            if (holder.n.itemView.n.parent) this.rt.throw('IllegalStateException', 'ViewHolder views must not be attached when created. Ensure that you are not passing \'true\' to the attachToRoot parameter of LayoutInflater.inflate(..., boolean attachToRoot)')
            holder.n.position = position
            yield* this.rt.callMethod(n.adapter, 'onBindViewHolder', { pos: [holder, position], named: null })
            row = holder.n.itemView
            row.n.holder = holder
          } else row = yield* this.rt.callMethod(n.adapter, 'getView', { pos: [position, null, view], named: null })
          row.n.row = position
          if (n.choice === 'singleChoice' || n.choice === 'multipleChoice') for (const part of eachView(row)) part.n.rowOf = view
          attach(view, row)
        }
      }
      if (n.pendingSelect && view.kinds.has('Spinner')) { n.pendingSelect = false; if (n.on.itemSelected && n.selected >= 0) yield* this.rt.listener(n.on.itemSelected, 'onItemSelected', [view, n.children[0] || null, n.selected, BigInt(n.selected)]) }
    }
  }
  visibleViews() { const list = []; if (this.top?.view) list.push(...eachView(this.top.view)); for (const dialog of this.dialogs) if (dialog.n.options.view) list.push(...eachView(dialog.n.options.view)); return list }
  *dropRows(view) { const { adapter } = view.n; const count = this.countOf(view); const rows = []; const saved = adapter.n.resource; for (let position = 0; position < Math.min(count, 200); position += 1) { if (adapter.cls.is(this.rt.cls('ArrayAdapter')) && !adapter.cls.user) adapter.n.resource = adapter.n.drop; const row = yield* this.rt.callMethod(adapter, 'getView', { pos: [position, null, view], named: null }); adapter.n.resource = saved; rows.push(row) } adapter.n.resource = saved; return rows }

  // --- pętla zdarzeń ---
  event(start, { input = false } = {}) { this.post(start, { input }) }
  post(start, extra = {}) { this.queue.push({ start, thread: 'main', kind: 'event', ...extra }); this.schedule() }
  schedule() { if (this.pumping || this.state !== 'running') return; if (this.clock.live && this.yielding) return; this.pump() }
  // Wykonuje zadania głównego wątku, aż kolejka się opróżni albo minie porcja czasu.
  pump() {
    if (this.pumping || this.state !== 'running' || this.pausedAt) return
    this.pumping = true
    const limit = this.clock.live ? performance.now() + SLICE : Infinity
    try {
      for (;;) {
        if (this.state !== 'running' || this.pausedAt) break
        let fiber = this.current
        if (!fiber) {
          if (this.blocked) break
          fiber = this.queue.shift()
          if (!fiber) { if (this.settle()) continue; break }
          this.current = fiber
          fiber.generator ||= this.begin(fiber)
          fiber.frames ||= []
        }
        this.rt.deadline = this.clock.live ? limit : performance.now() + 50
        const outcome = this.advance(fiber)
        if (outcome === 'tick') { fiber.spent = (fiber.spent || 0) + 1; if (!this.clock.live) { if (performance.now() > (this.hardLimit || Infinity)) throw new Error('Kod działa zbyt długo. Sprawdź warunek zakończenia pętli.'); continue } if (!this.busySince) this.busySince = performance.now(); break }
        this.busySince = 0
        this.current = null
        if (outcome === 'pause') { this.current = fiber; break }
        if (this.clock.live && performance.now() > limit) break
      }
    } finally { this.pumping = false; this.fiber = null }
    this.refresh()
    if (this.clock.live && this.state === 'running' && !this.pausedAt && !this.blocked && (this.current || this.queue.length)) { this.yielding = true; setTimeout(() => { this.yielding = false; this.pump() }, 0) }
    this.checkAnr()
  }
  // Po obsłużeniu zdarzeń: zmiany aktywności, wiersze list i menu.
  settle() {
    if (this.transitions?.length) { const run = this.transitions.shift(); this.queue.push({ start: run, thread: 'main', kind: 'event' }); return true }
    if (this.top?.view && (this.visibleViews().some((view) => (view.n.dirty || view.n.pendingSelect) && (view.kinds.has('AdapterView') || view.kinds.has('RecyclerView'))))) { if ((this.fills = (this.fills || 0) + 1) < 60) { this.queue.push({ start: () => this.fillLists(), thread: 'main', kind: 'event' }); return true } }
    this.fills = 0
    if (this.top?.resumed && !this.top.menu) { const record = this.top; this.queue.push({ start: () => this.buildMenu(record), thread: 'main', kind: 'event' }); return true }
    return false
  }
  begin(fiber) { const result = fiber.start(); return result && typeof result.next === 'function' ? result : (function* done() {}()) }
  advance(fiber) {
    const { rt } = this
    this.fiber = fiber
    rt.frames = fiber.frames
    try {
      const step = fiber.throwing ? fiber.generator.throw(fiber.throwing) : fiber.generator.next(fiber.value)
      fiber.value = undefined
      fiber.throwing = null
      if (step.done) { this.finishFiber(fiber, step.value); return 'done' }
      const request = step.value
      if (request.op === 'tick') return 'tick'
      if (request.op === 'pause') { this.pausedAt = { ...request, fiber }; this.hooks.paused?.(this.pausedAt); return 'pause' }
      if (request.op === 'wait') {
        const main = fiber.thread === 'main' && request.block
        if (main) { this.blocked = fiber; this.blockedSince = this.clock.now() } else this.parked.add(fiber)
        let once = false
        const resume = (value) => { if (once || fiber.dead) return; once = true; fiber.value = value; if (main) { this.blocked = null; this.queue.unshift(fiber) } else { this.parked.delete(fiber); this.queue.push(fiber) } this.schedule() }
        fiber.cancelWait = request.start ? null : this.timer(resume, request.ms)
        request.start?.(resume)
      }
      return 'wait'
    } catch (signal) {
      const error = rt.wrapError(signal)
      rt.frames = fiber.frames = []
      if (error instanceof KtThrow) { this.failFiber(fiber, error.value); return 'done' }
      if (fiber.job?.n.cancelled) { this.finishFiber(fiber); return 'done' }
      if (!this.clock.live) throw error
      console.error(error)
      this.internal = error.message || String(error)
      this.failFiber(fiber, rt.make('IllegalStateException', `Błąd symulacji: ${error.message || 'nieoczekiwany sygnał'}`))
      return 'done'
    }
  }
  finishFiber(fiber, value) { fiber.dead = true; if (fiber.job) { const { n } = fiber.job; n.done = true; n.value = value; n.waiting.splice(0).forEach((resume) => resume()) } if (fiber.object) { fiber.object.n.alive = false; (fiber.object.n.joins || []).splice(0).forEach((resume) => resume()) } }
  failFiber(fiber, error) {
    fiber.dead = true
    if (fiber.job) { if (error.cls.name === 'CancellationException') { this.finishFiber(fiber); return } fiber.job.n.error = error; fiber.job.n.done = true; fiber.job.n.waiting.splice(0).forEach((resume) => resume()); if (fiber.job.cls.name === 'Deferred' && fiber.job.n.waited) return }
    this.crash(error, fiber.thread)
  }
  timer(run, ms) { const entry = {}; entry.id = this.clock.set(() => { this.timers.delete(entry); if (this.state === 'running') run() }, Math.max(0, ms || 0)); this.timers.add(entry); return () => { this.clock.clear(entry.id); this.timers.delete(entry) } }
  // Zablokowany główny wątek i czekające dotknięcie po 5 s dają okno ANR.
  checkAnr() { if (!this.clock.live || this.anr || this.state !== 'running') return; const since = this.blocked ? this.clock.now() - this.blockedSince : this.busySince ? performance.now() - this.busySince : 0; if (!since || !this.queue.some((entry) => entry.input)) return; if (since >= ANR) { this.anr = true; this.log('E', 'ActivityManager', `ANR in ${this.packageName}`); this.refresh(true) } else if (this.blocked && !this.anrTimer) this.anrTimer = setTimeout(() => { this.anrTimer = null; this.checkAnr() }, ANR - since + 20) }
  waitMore() { this.anr = false; this.blockedSince = this.clock.now(); if (this.busySince) this.busySince = performance.now(); this.refresh(true) }
  refresh(force) { if (force || this.version !== this.drawn) { this.drawn = this.version; this.hooks.render?.() } }
  resume(mode) { const { pausedAt } = this; if (!pausedAt) return; this.pausedAt = null; if (this.rt.debug) this.rt.debug.resume(mode, pausedAt); this.hooks.paused?.(null); this.pump() }

  crash(error, thread = 'main') {
    this.log('E', 'AndroidRuntime', `FATAL EXCEPTION: ${thread}\nProcess: ${this.packageName}, PID: 4821\n${this.rt.traceText(error)}`)
    this.failure = { error, text: this.rt.str(error), trace: error.n.trace || [], line: (error.n.trace || []).find((entry) => entry.file)?.line }
    this.stop('crashed')
    this.hooks.crash?.(this.failure)
  }
  stop(state = 'stopped') {
    if (this.state !== 'running') return
    this.state = state
    for (const timer of this.timers) this.clock.clear(timer.id)
    clearTimeout(this.anrTimer)
    this.timers.clear(); this.queue = []; this.parked.clear(); this.pausedAt = null; this.blocked = null; this.current = null
    if (state === 'stopped') this.hooks.exit?.()
    this.refresh(true)
  }
  exit() { this.stop('stopped') }
  log(level, tag, message) { this.hooks.log?.({ level, tag, message, time: this.clock.now(), thread: this.fiber?.thread || 'main' }) }
  print(text) { for (const line of text.replace(/\n$/, '').split('\n')) this.log('I', 'System.out', line) }
  trace(error) { this.log('W', 'System.err', this.rt.traceText(error)) }

  // --- uruchamianie i cykl życia ---
  start() {
    const { launcher, appClass } = this.manifest
    if (!launcher) throw new Error('W AndroidManifest.xml nie ma aktywności startowej (MAIN i LAUNCHER).')
    const app = this
    if (appClass) this.post(function* run() { const cls = app.rt.cls(appClass.split('.').at(-1)); if (cls?.user) { app.appObject = yield* app.rt.instantiate(cls, { pos: [], named: null }); yield* app.rt.callMethod(app.appObject, 'onCreate', { pos: [], named: null }) } })
    this.post(() => this.launch(launcher, make(this.rt, 'Intent', { action: 'android.intent.action.MAIN', extras: new Map(), flags: 0 })))
  }
  activityEntry(cls) { return this.manifest.activities.find((entry) => entry.name.split('.').at(-1) === cls.name) }
  *launch(entry, intent, request = null) {
    const { rt } = this
    const cls = rt.cls(entry.name.split('.').at(-1))
    if (!cls?.user) rt.throw('ClassNotFoundException', `Didn't find class "${entry.name.startsWith('.') ? this.packageName + entry.name : entry.name}"`)
    const label = this.res.string(entry.label || this.manifest.label) || ''
    const record = { entry, cls, intent, request, title: label, back: [], view: null, created: false, resumed: false, models: new Map() }
    const previous = this.top
    if (previous?.resumed) { previous.resumed = false; yield* this.life(previous, 'onPause') }
    if (previous) this.hideKeyboard()
    this.res.setTheme(entry.theme || this.manifest.theme)
    yield* this.open(record, null)
    if (previous && this.stack.includes(previous) && this.top === record) { yield* this.saveState(previous); yield* this.life(previous, 'onStop') }
  }
  *open(record, saved) {
    const { rt } = this
    record.view = null; record.attached = false; record.created = false; record.menu = null; record.toolbar = null; record.back = []
    const obj = new Obj(record.cls)
    obj.n.record = record
    record.obj = obj
    if (!this.stack.includes(record)) this.stack.push(record)
    yield* rt.construct(obj, record.cls, { pos: [], named: null })
    record.attached = true // Okno ekranu powstaje dopiero po konstruktorze, więc pola klasy nie mogą jeszcze szukać widoków.
    yield* this.life(record, 'onCreate', [saved])
    if (!record.created) rt.throw('SuperNotCalledException', `Activity {${this.packageName}/${rt.javaName(record.cls)}} did not call through to super.onCreate()`)
    this.changed()
    if (record.finishing) { yield* this.remove(record); return }
    yield* this.life(record, 'onStart')
    if (saved) yield* this.life(record, 'onRestoreInstanceState', [saved])
    yield* this.life(record, 'onResume')
    record.resumed = true
    if (record.finishing) yield* this.remove(record)
  }
  *life(record, name, args = []) { yield* this.rt.callMethod(record.obj, name, { pos: args, named: null }) }
  *saveState(record) { const state = bundle(this.rt); yield* this.life(record, 'onSaveInstanceState', [state]); record.saved = state; return state }
  saveViews(record, state) { const views = new Map(); for (const view of eachView(record.view)) { const { n } = view; if (!n.id) continue; if (view.kinds.has('EditText')) views.set(n.idName, { text: n.text }); else if (view.kinds.has('CompoundButton')) views.set(n.idName, { checked: n.checked }); else if (view.kinds.has('SeekBar')) views.set(n.idName, { progress: n.progress }); else if (view.kinds.has('RatingBar')) views.set(n.idName, { rating: n.rating }); else if (view.kinds.has('Spinner')) views.set(n.idName, { selected: n.selected }) } state.n.views = views }
  restoreViews(record, state) { for (const view of eachView(record.view)) { const own = state.n.views?.get(view.n.idName); if (own && view.n.idName) { Object.assign(view.n, own); if (own.selected !== undefined) view.n.dirty = true } } this.changed() }
  transition(run) { (this.transitions ||= []).push(run); if (!this.pumping) this.schedule() }
  startActivity(intent, request) {
    const { target, action } = intent.n
    if (target) {
      const entry = this.activityEntry(target)
      if (!entry) this.rt.throw('ActivityNotFoundException', `Unable to find explicit activity class {${this.packageName}/${this.rt.javaName(target)}}; have you declared this activity in your AndroidManifest.xml, or does your intent not match its declared <intent-filter>?`)
      this.transition(() => this.enter(entry, intent, request))
      return
    }
    const data = intent.n.data ? this.rt.str(intent.n.data) : ''
    const text = intent.n.extras.get('android.intent.extra.TEXT')
    const known = { 'android.intent.action.DIAL': 'Telefon', 'android.intent.action.SEND': 'Udostępnij', 'android.intent.action.SENDTO': data.startsWith('mailto') ? 'E-mail' : 'Wiadomości', 'android.intent.action.VIEW': data.startsWith('geo:') ? 'Mapy' : 'Przeglądarka' }[action]
    if (!known || (action === 'android.intent.action.VIEW' && !data)) this.rt.throw('ActivityNotFoundException', `No Activity found to handle Intent { act=${action} }`)
    this.external = { name: known, text: [data, text === undefined ? '' : this.rt.str(text)].filter(Boolean).join('\n'), action }
    this.changed()
  }
  *enter(entry, intent, request) {
    const { flags } = intent.n
    if (flags & 0x8000) { for (const record of [...this.stack].reverse()) yield* this.remove(record, false) } else if (flags & 0x24000000) { const at = this.stack.findIndex((record) => record.entry === entry); if (at !== -1 && (flags & 0x4000000 || at === this.stack.length - 1)) { for (const record of this.stack.slice(at + 1).reverse()) yield* this.remove(record, false); const own = this.stack[at]; if (flags & 0x20000000) { own.intent = intent; if (!own.resumed) { yield* this.comeBack(own) } return } yield* this.remove(own, false) } }
    yield* this.launch(entry, intent, request)
  }
  finish(record) { if (record.finishing) return; record.finishing = true; if (record.resumed) this.transition(() => this.remove(record)) }
  finishAll() { for (const record of [...this.stack].reverse()) { record.finishing = true; this.transition(() => this.remove(record, false)) } }
  *remove(record, show = true) {
    if (!this.stack.includes(record)) return
    const wasTop = this.top === record
    if (record.resumed) { record.resumed = false; yield* this.life(record, 'onPause') }
    this.stack = this.stack.filter((entry) => entry !== record)
    const next = this.top
    if (wasTop && show && next) { this.res.setTheme(next.entry.theme || this.manifest.theme); if (record.request) yield* this.deliverResult(next, record); yield* this.comeBack(next) }
    if (record.created) { yield* this.life(record, 'onStop'); yield* this.life(record, 'onDestroy') }
    for (const model of record.models.values()) { this.cancelScope(model.n.scope); yield* this.rt.callMethod(model, 'onCleared', { pos: [], named: null }) }
    this.cancelScope(record.obj.n.scope)
    this.hideKeyboard()
    this.changed()
    if (!this.stack.length) this.stop('stopped')
  }
  *deliverResult(next, record) { const { code, data } = record.result || { code: 0, data: null }; const { request } = record; if (request.callback) { const result = make(this.rt, 'ActivityResult', { code, data }); yield* this.rt.listener(request.callback, 'onActivityResult', [result]) } else yield* this.life(next, 'onActivityResult', [request.code, code, data]) }
  *comeBack(record) { yield* this.life(record, 'onRestart'); yield* this.life(record, 'onStart'); yield* this.life(record, 'onResume'); record.resumed = true; this.changed() }
  recreate(record) { this.transition(() => this.rebuild(record)) }
  *rebuild(record) { if (!this.stack.includes(record)) return; if (record.resumed) { record.resumed = false; yield* this.life(record, 'onPause') } const saved = yield* this.saveState(record); yield* this.life(record, 'onStop'); yield* this.life(record, 'onDestroy'); this.cancelScope(record.obj.n.scope); this.hideKeyboard(); this.dialogs = []; yield* this.open(record, saved) }
  hideKeyboard() { this.focused = null; this.popup = null }
  // Zmiana orientacji i motywu odtwarza aktywność.
  configure(change) { Object.assign(this, change); this.loadResources(); if (this.top) this.res.setTheme(this.top.entry.theme || this.manifest.theme); this.changed(); for (const record of this.stack) if (record === this.top) this.recreate(record); this.refresh(true) }
  rotate() { this.configure({ landscape: !this.landscape }) }
  requestOrientation(mode) { const want = mode === 0 ? true : mode === 1 ? false : null; if (want !== null && want !== this.landscape) { this.transition(function* none() {}); this.landscape = want; this.loadResources(); this.res.setTheme(this.top.entry.theme || this.manifest.theme); this.recreate(this.top) } }
  setNight(mode) { this.nightMode = mode; const dark = mode === 2 ? true : mode === 1 ? false : this.dark; if (dark !== this.dark) { this.dark = dark; this.loadResources(); if (this.top) { this.res.setTheme(this.top.entry.theme || this.manifest.theme); if (this.top.resumed) this.recreate(this.top) } } }
  home() { const record = this.top; if (!record?.resumed || this.away) return; this.away = true; const app = this; this.event(function* run() { record.resumed = false; yield* app.life(record, 'onPause'); yield* app.saveState(record); yield* app.life(record, 'onStop') }); this.changed(); this.refresh() }
  reopen() { if (!this.away) return; this.away = false; const record = this.top; if (record) this.event(() => this.comeBack(record)); this.changed(); this.refresh() }

  // --- pliki i preferencje ---
  internalFiles() { return this.fileMap ||= new Map(Object.entries(this.storage.files || {})) }
  writeInternal(name, text) { this.internalFiles().set(name, text); this.storage.files = Object.fromEntries(this.fileMap); this.hooks.storage?.(this.storage) }
  deleteInternal(name) { const done = this.internalFiles().delete(name); this.storage.files = Object.fromEntries(this.fileMap); this.hooks.storage?.(this.storage); return done }
  preferences(name) { if (!this.prefs.has(name)) this.prefs.set(name, new Map(Object.entries(this.storage.prefs?.[name] || {}).map(([key, [type, value]]) => [key, type === 'long' ? BigInt(value) : type === 'float' ? flt(value) : type === 'set' ? this.rt.set(value) : value]))); return this.prefs.get(name) }
  savePreferences() { this.storage.prefs = { ...this.storage.prefs, ...Object.fromEntries([...this.prefs].map(([name, store]) => [name, Object.fromEntries([...store].map(([key, value]) => [key, typeof value === 'bigint' ? ['long', String(value)] : value instanceof Dbl ? ['float', value.v] : value instanceof KSet ? ['set', [...value.m.values()]] : [typeof value, value]]))])) }; this.hooks.storage?.(this.storage) }

  // --- zegary, wątki, korutyny ---
  postDelayed(action, ms, owner = null) { const entry = { action, owner }; entry.cancel = this.timer(() => { this.posted = this.posted.filter((item) => item !== entry); this.post(() => this.rt.listener(action, 'run', [])) }, ms); this.posted.push(entry) }
  removeCallbacks(action, owner = null) { this.posted = this.posted.filter((entry) => { const match = action ? entry.action === action : entry.owner === owner; if (match) entry.cancel(); return !match }) }
  startCountDown(self) {
    const { n } = self
    const run = n.run = (n.run || 0) + 1
    const end = this.clock.now() + n.total
    const step = () => { if (n.run !== run) return; const left = end - this.clock.now(); if (left <= 0) { this.post(() => this.rt.callMethod(self, 'onFinish', { pos: [], named: null })); return } this.post(() => n.run === run ? this.rt.callMethod(self, 'onTick', { pos: [BigInt(Math.round(left))], named: null }) : null); const rest = left < n.step ? left : n.step; this.timer(step, Math.max(1, rest)) }
    this.timer(step, 0)
  }
  tickChronometer(view, start) { const passed = Math.max(0, Math.floor((this.uptime() - start) / 1000)); const pad = (value) => String(value).padStart(2, '0'); view.n.text = `${passed >= 3600 ? `${Math.floor(passed / 3600)}:` : ''}${pad(Math.floor(passed / 60) % 60)}:${pad(passed % 60)}`; this.changed() }
  startChronometer(view) { if (view.n.running) return; view.n.running = true; const tick = () => { if (!view.n.running) return; this.tickChronometer(view, view.n.baseTime); this.refresh(); this.timer(tick, 1000) }; tick() }
  startThread(object) { object.n.alive = true; this.queue.push({ start: () => this.rt.callMethod(object, 'run', { pos: [], named: null }), thread: object.n.name, kind: 'thread', object }); this.schedule() }
  scope() { return make(this.rt, 'CoroutineScope', { jobs: new Set(), cancelled: false }) }
  cancelScope(scope) { if (!scope) return; scope.n.cancelled = true; for (const job of scope.n.jobs) this.cancelJob(job) }
  launch2(scope, context, block, type) {
    const job = make(this.rt, type, { waiting: [], done: false, cancelled: false, scope })
    const inner = make(this.rt, 'CoroutineScope', { jobs: new Set(), cancelled: false, dispatcher: context?.n.name })
    scope.n.jobs?.add(job)
    const fiber = { start: () => this.rt.call(block, [], inner), thread: context?.n.name || scope.n.dispatcher || this.fiber?.job && this.fiber.thread || 'main', kind: 'coroutine', job, scope: inner }
    job.n.fiber = fiber
    if (!scope.n.cancelled) this.queue.push(fiber); else { job.n.cancelled = true; fiber.dead = true }
    return job
  }
  cancelJob(job) { const { n } = job; if (n.done || n.cancelled) return; n.cancelled = true; n.fiber.cancelWait?.(); n.fiber.dead = true; this.parked.delete(n.fiber); this.queue = this.queue.filter((entry) => entry !== n.fiber); this.cancelScope(n.fiber.scope); n.waiting.splice(0).forEach((resume) => resume()); try { if (n.fiber.generator && n.fiber !== this.current) n.fiber.generator.return() } catch { /* Blok finally mógł zgłosić własny wyjątek. */ } }
  deliver(live, entry) { const { record } = entry.owner.n; if (record && !this.stack.includes(record)) return; this.post(() => { if (entry.seen === live.n.version) return null; entry.seen = live.n.version; return this.rt.listener(entry.observer, 'onChanged', [live.n.value]) }) }
  *emit(live, value) { live.n.value = value; live.n.version += 1; for (const entry of [...live.n.observers]) { const { record } = entry.owner.n; if (record && (!this.stack.includes(record) || record.obj !== entry.owner)) { live.n.observers = live.n.observers.filter((item) => item !== entry); continue } entry.seen = live.n.version; yield* this.rt.listener(entry.observer, 'onChanged', [value]) } }
  animate(animator) { const { n } = animator; if (n.waiting) return; n.waiting = true; const { view } = n; this.timer(() => { n.waiting = false; view.n.transition = n.duration; Object.assign(view.n, n.to); n.to = {}; this.changed(); this.refresh(); this.timer(() => { view.n.transition = 0; if (n.end) { const { end } = n; n.end = null; this.post(() => this.rt.listener(end, 'run', [])) } this.changed(); this.refresh() }, n.duration) }, n.delay) }

  // --- komunikaty ---
  toast(data) { const entry = { data, text: data.text, id: this.nextId() }; this.toasts.push(entry); this.lastToast = data.text; this.toastLog = [...this.toastLog || [], data.text]; this.changed(); if (this.toasts.length === 1) this.runToast() }
  runToast() { const [entry] = this.toasts; if (!entry) return; this.clock.set(() => { this.toasts = this.toasts.filter((item) => item !== entry); this.changed(); this.refresh(); this.runToast() }, entry.data.long ? 3500 : 2000) }
  cancelToast(data) { this.toasts = this.toasts.filter((entry) => entry.data !== data); this.changed() }
  snackbar(data) { this.snack = data; this.changed(); const time = { '-1': 1500, 0: 2750 }[data.duration] ?? (data.duration > 0 ? data.duration : 0); if (time) this.timer(() => { if (this.snack === data) { this.snack = null; this.changed(); this.refresh() } }, time) }
  dismissSnackbar(data) { if (this.snack === data) { this.snack = null; this.changed() } }
  showDialog(dialog) { if (this.dialogs.includes(dialog)) return; dialog.n.showing = true; const { options } = dialog.n; for (const key of ['positive', 'negative', 'neutral']) if (options[key]) this.dialogButton(dialog, key).n.text = options[key].text; this.dialogs.push(dialog); this.focused = null; this.changed() }
  dialogButton(dialog, key) { const { buttons, options } = dialog.n; if (!options[key]) return null; if (!buttons[key]) { const view = new Obj(this.rt.cls('Button')); initView(this, view); Object.assign(view.n, { text: options[key].text, dialog, key, flat: true, textColor: this.res.color('?attr/colorPrimary') }); buttons[key] = view } return buttons[key] }
  *closeDialog(dialog, cancelled = false) { if (!this.dialogs.includes(dialog)) return; this.dialogs = this.dialogs.filter((entry) => entry !== dialog); dialog.n.showing = false; this.changed(); const { options } = dialog.n; if (cancelled && options.onCancel) yield* this.rt.listener(options.onCancel, 'onCancel', [dialog]); if (options.onDismiss) yield* this.rt.listener(options.onDismiss, 'onDismiss', [dialog]) }

  // --- menu ---
  *buildMenu(record) { const menu = makeMenu(this.rt); record.menu = menu; const shown = yield* this.rt.callMethod(record.obj, 'onCreateOptionsMenu', { pos: [menu], named: null }); yield* this.rt.callMethod(record.obj, 'onPrepareOptionsMenu', { pos: [menu], named: null }); if (shown === false) menu.n.items = []; for (const view of eachView(record.view)) if (view.kinds.has('Toolbar') && view.n.menuName && !view.n.menu) { view.n.menu = makeMenu(this.rt); inflateMenu(this.rt, this.res.idOf('menu', view.n.menuName), view.n.menu) } this.changed() }

  // --- dotyk i klawiatura; wywołuje je emulator oraz sprawdzanie zadań ---
  *click(view) {
    const { n } = view
    if (n.dialog) { const { dialog, key } = n; const option = dialog.n.options[key]; if (n.on.click) yield* this.rt.listener(n.on.click, 'onClick', [view]); else { if (option.listener) yield* this.rt.listener(option.listener, 'onClick', [dialog, { positive: -1, negative: -2, neutral: -3 }[key]]); yield* this.closeDialog(dialog) } return true }
    if (view.kinds.has('CompoundButton')) yield* this.setChecked(view, view.kinds.has('RadioButton') ? true : !n.checked, true)
    if (n.on.click) { yield* this.rt.listener(n.on.click, 'onClick', [view]); return true }
    if (n.on.clickName) { const { obj, cls } = this.top; const entry = cls.funs(n.on.clickName).find((item) => item.node.params.length === 1); if (!entry) this.rt.throw('IllegalStateException', `Could not find method ${n.on.clickName}(View) in a parent or ancestor Context for android:onClick attribute defined on view class ${this.rt.javaName(view.cls)} with id '${n.idName}'`); yield* this.rt.callMethod(obj, n.on.clickName, { pos: [view], named: null }); return true }
    return view.kinds.has('CompoundButton')
  }
  // Najbliższy widok, który reaguje na dotyk, licząc od dotkniętego w górę.
  target(view, test) { for (let current = view; current; current = current.n.parent) { if (test(current)) return current } return null }
  rowOf(view) { for (let current = view; current; current = current.n.parent) if (current.n.parent?.kinds.has('ListView')) return current; return null }
  tap(view) {
    const own = this.target(view, (entry) => entry.n.clickable || entry.n.on.click || entry.kinds.has('EditText') || entry.n.parent?.kinds.has('ListView') || entry.n.dialog)
    if (!own || !own.n.enabled) return false
    if (own.kinds.has('EditText')) { this.focus(own); if (own.n.on.click) this.event(() => this.click(own), { input: true }); this.refresh(); return true }
    if (!own.n.clickable && !own.n.on.click && own.n.parent?.kinds.has('ListView')) return this.tapRow(own)
    this.event(() => this.click(own), { input: true })
    return true
  }
  tapRow(row) {
    const list = row.n.parent
    const position = row.n.row
    const { n } = list
    if (n.choice === 'singleChoice') n.checkedRows = new Set([position]); else if (n.choice === 'multipleChoice') { if (n.checkedRows.has(position)) n.checkedRows.delete(position); else n.checkedRows.add(position) }
    this.changed()
    this.event(() => n.on.itemClick ? this.rt.listener(n.on.itemClick, 'onItemClick', [list, row, position, BigInt(position)]) : null, { input: true })
    return true
  }
  longPress(view) {
    const own = this.target(view, (entry) => entry.n.on.longClick || entry.n.contextMenu || (entry.n.parent?.kinds.has('ListView') && (entry.n.parent.n.on.itemLong || entry.n.parent.n.contextMenu)))
    if (!own || !own.n.enabled) return false
    if (own.n.on.longClick) { this.event(() => this.rt.listener(own.n.on.longClick, 'onLongClick', [own]), { input: true }); return true }
    const list = own.n.parent
    if (!own.n.contextMenu && list.n.on.itemLong) { this.event(() => this.rt.listener(list.n.on.itemLong, 'onItemLongClick', [list, own, own.n.row, BigInt(own.n.row)]), { input: true }); return true }
    const app = this
    const source = own.n.contextMenu ? own : list
    this.event(function* run() { const menu = makeMenu(app.rt, 'ContextMenu'); yield* app.rt.callMethod(source.n.contextMenu, 'onCreateContextMenu', { pos: [menu, source, null], named: null }); if (menu.n.items.length) { const info = make(app.rt, 'AdapterView.AdapterContextMenuInfo', { position: own.n.row ?? -1 }); menu.n.items.forEach((item) => { item.n.info = info }); app.popup = make(app.rt, 'PopupMenu', { menu, anchor: own, context: source.n.contextMenu }) } app.changed() }, { input: true })
    return true
  }
  touchView(view, action, x, y) { const own = this.target(view, (entry) => entry.n.on.touch); if (!own) return false; this.event(() => this.rt.listener(own.n.on.touch, 'onTouch', [own, make(this.rt, 'MotionEvent', { action, x: x * DENSITY, y: y * DENSITY })]), { input: true }); return true }
  write(view, text) {
    const { n } = view
    let next = String(text)
    if (n.singleLine) next = next.replace(/\n/g, '')
    const type = n.inputType || 0
    // Klawiatura numeryczna nie pozwala wpisać liter.
    if ((type & 15) === 2) { let allowed = '0-9'; if (type & 0x2000) allowed += '.'; next = next.replace(new RegExp(`[^${allowed}${type & 0x1000 ? '-' : ''}]`, 'g'), ''); if (type & 0x2000) next = next.replace(/(\..*)\./g, '$1'); if (type & 0x1000) next = next.replace(/(.)-/g, '$1') }
    if ((type & 15) === 3) next = next.replace(/[^0-9+*#()\-. ]/g, '')
    if (n.digits) next = [...next].filter((char) => n.digits.includes(char)).join('')
    if (next === n.text) { this.changed(); this.refresh(); return }
    this.event(() => this.setText(view, next), { input: true })
  }
  editorAction(view) { const action = { actionDone: 6, actionNext: 5, actionSearch: 3, actionGo: 2, actionSend: 4 }[view.n.ime] ?? (view.n.singleLine ? 6 : 0); const { editor } = view.n.on; const app = this; if (view.n.on.query) { this.event(() => this.rt.listener(view.n.on.query, 'onQueryTextSubmit', [view.n.query])); return } this.event(function* run() { const done = editor ? yield* app.rt.listener(editor, 'onEditorAction', [view, action, null]) : false; if (done !== true) { const fields = [...eachView(app.top.view)].filter((entry) => entry.kinds.has('EditText') && entry.n.visibility === 'visible'); const next = action === 6 ? null : fields[fields.indexOf(view) + 1]; app.focus(next || null) } }, { input: true }) }
  writeQuery(view, text) { if (view.n.query === text) return; view.n.query = text; this.changed(); this.event(() => view.n.on.query ? this.rt.listener(view.n.on.query, 'onQueryTextChange', [text]) : null, { input: true }) }
  seek(view, value, phase = 'move') { const app = this; const { n } = view; if (!n.enabled || n.indicator) return; if (view.kinds.has('RatingBar')) { this.event(() => this.setRating(view, value, true), { input: true }); return } if (view.kinds.has('Slider')) { const next = n.step ? n.from + Math.round((value - n.from) / n.step) * n.step : value; this.event(function* run() { n.value = Math.max(n.from, Math.min(n.to, next)); app.changed(); if (n.on.slide) yield* app.rt.call(n.on.slide, [view, flt(n.value), true]) }, { input: true }); return } this.event(function* run() { if (phase === 'start' && n.on.seek) yield* app.rt.listener(n.on.seek, 'onStartTrackingTouch', [view]); yield* app.setProgress(view, Math.max(n.min, Math.min(n.max, Math.round(value))), true); if (phase === 'end' && n.on.seek) yield* app.rt.listener(n.on.seek, 'onStopTrackingTouch', [view]) }, { input: true }) }
  pickNumber(view, value) { const { n } = view; let next = value; if (next > n.to) next = n.wrap ? n.from : n.to; if (next < n.from) next = n.wrap ? n.to : n.from; const old = n.value; if (next === old) return; n.value = next; this.changed(); this.event(() => n.on.value ? this.rt.listener(n.on.value, 'onValueChange', [view, old, next]) : null, { input: true }) }
  select(view, position) { this.dropdown = null; if (view.n.selected === position) { this.changed(); this.refresh(); return } view.n.selected = position; view.n.dirty = true; view.n.pendingSelect = true; this.changed(); this.event(() => null, { input: true }) }
  openDropdown(view) { if (!view.n.enabled || !view.n.adapter) return; const app = this; this.event(function* run() { app.dropdown = { view, rows: yield* app.dropRows(view) }; app.changed() }, { input: true }) }
  // Pozycja menu: pasek aplikacji, PopupMenu albo menu kontekstowe.
  pickMenu(item, popup = null) {
    const app = this
    const record = this.top
    if (!item.n.enabled) return
    if (item.n.sub) { this.popup = make(this.rt, 'PopupMenu', { menu: make(this.rt, 'Menu', { items: item.n.sub }), anchor: popup?.n.anchor, options: popup?.n.options ?? !popup, listener: popup?.n.listener }); this.changed(); this.refresh(); return }
    this.popup = null
    this.changed()
    this.event(function* run() {
      if (item.n.listener && (yield* app.rt.listener(item.n.listener, 'onMenuItemClick', [item])) === true) return
      if (popup?.n.context) { yield* app.rt.callMethod(popup.n.context, 'onContextItemSelected', { pos: [item], named: null }); return }
      if (popup && !popup.n.options) { if (popup.n.listener) yield* app.rt.listener(popup.n.listener, 'onMenuItemClick', [item]); return }
      const bar = [...eachView(record.view)].find((view) => view.kinds.has('Toolbar') && view.n.menu?.n.items.includes(item))
      if (bar) { if (bar.n.on.menuItem) yield* app.rt.listener(bar.n.on.menuItem, 'onMenuItemClick', [item]); return }
      yield* app.rt.callMethod(record.obj, 'onOptionsItemSelected', { pos: [item], named: null })
    }, { input: true })
  }
  navigateUp() { const app = this; const record = this.top; const bar = record.toolbar || [...eachView(record.view)].find((view) => view.kinds.has('Toolbar') && view.n.on.nav); if (bar?.n.on.nav) { this.event(() => this.rt.listener(bar.n.on.nav, 'onClick', [bar]), { input: true }); return } const item = make(this.rt, 'MenuItem', { id: 0x0102002c, title: '', enabled: true }); this.event(function* run() { if ((yield* app.rt.callMethod(record.obj, 'onOptionsItemSelected', { pos: [item], named: null })) !== true) yield* app.rt.callMethod(record.obj, 'onSupportNavigateUp', { pos: [], named: null }) }, { input: true }) }
  pickDialogItem(dialog, index) { const app = this; const { items } = dialog.n.options; if (items.kind === 'single') items.checked = new Set([index]); if (items.kind === 'multi') { if (items.checked.has(index)) items.checked.delete(index); else items.checked.add(index); if (items.source) items.source.a[index] = items.checked.has(index) } this.changed(); this.event(function* run() { if (items.listener) yield* app.rt.listener(items.listener, 'onClick', items.kind === 'multi' ? [dialog, index, items.checked.has(index)] : [dialog, index]); if (items.kind === 'plain') yield* app.closeDialog(dialog) }, { input: true }) }
  confirmPicker(dialog) { const app = this; const { picker, listener } = dialog.n.options; this.event(function* run() { yield* app.closeDialog(dialog); if (listener) yield* app.rt.listener(listener, picker.kinds.has('DatePicker') ? 'onDateSet' : 'onTimeSet', [picker, ...picker.kinds.has('DatePicker') ? picker.n.date : picker.n.time]) }, { input: true }) }
  snackAction() { const { snack } = this; this.snack = null; this.changed(); if (snack?.action.listener) this.event(() => this.rt.listener(snack.action.listener, 'onClick', [this.top.view]), { input: true }); else this.refresh() }
  outside(dialog) { if (dialog.n.options.cancelable !== false) this.event(() => this.closeDialog(dialog, true), { input: true }) }
  back() {
    if (this.external) { this.external = null; this.changed(); this.refresh(); return }
    if (this.dropdown) { this.dropdown = null; this.changed(); this.refresh(); return }
    if (this.popup) { this.popup = null; this.changed(); this.refresh(); return }
    const dialog = this.dialogs.at(-1)
    if (dialog) { this.outside(dialog); return }
    if (this.focused) { this.focus(null); this.refresh(); return }
    const record = this.top
    if (!record) return
    const callback = record.back.findLast((entry) => entry.n.enabled)
    this.event(() => this.rt.callMethod(callback || record.obj, callback ? 'handleOnBackPressed' : 'onBackPressed', { pos: [], named: null }), { input: true })
  }

  // --- układ ekranu ---
  barHeight() { const { top } = this; return top && this.res.actionBar && !top.toolbar && !top.barHidden ? 56 : 0 }
  layoutScreen(keyboard = 0) { const { width, height } = this.device; const { view } = this.top || {}; if (!view) return null; const room = { width, height: height - 24 - 24 - this.barHeight() - keyboard }; this.engine.run(view, room.width, Math.max(80, room.height)); return room }
}

// --- funkcje zależne od uruchomionej aplikacji ---
Object.assign(FUN, {
  thread: (rt, [start = true, block]) => { const object = make(rt, 'Thread', { target: block, name: `Thread-${rt.host.nextThread()}` }); if (start) rt.host.startThread(object); return object },
  MainScope: (rt) => rt.host.scope(),
  CoroutineScope: (rt, [context]) => { const scope = rt.host.scope(); scope.n.dispatcher = context?.n.name; return scope },
  *delay(rt, [time]) { yield { op: 'wait', ms: num(time) }; return UNIT },
  *withContext(rt, [context, block]) { const { fiber } = rt.host; const before = fiber.thread; fiber.thread = context?.n.name || before; yield { op: 'wait', ms: 0 }; try { return yield* rt.call(block, [], fiber.scope || rt.host.scope()) } finally { fiber.thread = before } },
  bundleOf: (rt, [pairs]) => bundle(rt, pairs.map((pair) => [pair.f.first, pair.f.second])),
  viewModels: (rt) => viewModels(rt), enableEdgeToEdge: () => UNIT,
})
const viewModels = (rt, owner) => { const obj = new Obj(rt.cls('Lazy')); obj.n = { lazy: true, create: (lazy) => viewModel(rt, lazy.n.owner || owner, rt.cls(lazy.n.type?.name || lazy.n.cls?.name)) }; obj.n.owner = owner || rt.host.top?.obj; return obj }
const anonymousWatcher = (rt, view, before, on, after) => { const watcher = make(rt, 'TextWatcher'); watcher.n.parts = { beforeTextChanged: before, onTextChanged: on, afterTextChanged: after }; (view.n.watchers ||= []).push(watcher); return watcher }
NATIVE.TextWatcher = { call: Object.fromEntries(['beforeTextChanged', 'onTextChanged', 'afterTextChanged'].map((name) => [name, function* run(rt, self, args) { const part = self.n.parts?.[name]; if (part) yield* rt.call(part, args); return UNIT }])) }
Object.assign(EXT.object, {
  launch: (rt, self, [context, block]) => rt.host.launch2(self, context, block, 'Job'),
  async: (rt, self, [context, block]) => rt.host.launch2(self, context, block, 'Deferred'),
  cancel: (rt, self) => { rt.host.cancelScope(self); return UNIT },
  doAfterTextChanged: (rt, self, [action]) => anonymousWatcher(rt, self, null, null, action),
  doOnTextChanged: (rt, self, [action]) => anonymousWatcher(rt, self, null, action, null),
  addTextChangedListener: (rt, self, [before, on, after]) => anonymousWatcher(rt, self, before, on, after),
  enableEdgeToEdge: () => UNIT,
  viewModels: (rt, self, args, { typeArgs }) => { const lazy = viewModels(rt, self); lazy.n.cls = typeArgs[0]; return lazy },
  updatePadding: (rt, self, [l, t, r, b]) => { const own = [l, t, r, b].map((value, index) => value === undefined ? self.n.pad[index] : num(value) / DENSITY); self.n.pad = own; rt.host.changed(); return UNIT },
})
EXT.text.toUri = (rt, self) => make(rt, 'Uri', { text: self })
