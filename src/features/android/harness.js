// Uruchamia projekt Android bez ekranu i pozwala sprawdzeniom klikać, pisać i odczytywać wynik — tak jak zrobi to egzaminator.
import { AndroidApp, virtualClock } from './studio/androidCore.js'
import { analyze } from './studio/analysis.js'
import { eachView } from './studio/views.js'
import { cssOf } from './studio/resources.js'

const LIMIT = 1500
const same = (a, b) => String(a ?? '').trim().toLowerCase() === String(b).trim().toLowerCase()

export function launch(files, options = {}) {
  const logs = []
  const clock = virtualClock()
  let failure = ''
  const app = new AndroidApp(files, { clock, ...options, hooks: { log: (entry) => logs.push(entry), crash: (error) => { failure = `${error.text}${error.line ? ` (wiersz ${error.line})` : ''}` } } })
  app.hardLimit = performance.now() + LIMIT
  app.rt.hardDeadline = app.hardLimit
  app.start()
  const guard = () => { if (failure) throw new Error(`Aplikacja zgłasza wyjątek: ${failure}`); if (app.state === 'running') app.layoutScreen() }
  const roots = () => { const dialog = app.dialogs.at(-1); return [...(dialog?.n.options.view ? [dialog.n.options.view] : []), ...(app.top?.view ? [app.top.view] : [])] }
  const all = () => roots().flatMap((view) => [...eachView(view)])
  const shown = (view) => { for (let current = view; current; current = current.n.parent) if (current.n.visibility !== 'visible') return false; return true }
  const find = (key) => { const list = all(); const view = list.find((entry) => entry.n.idName === key) || list.find((entry) => entry.kinds.has('Button') && same(entry.n.text, key)) || list.find((entry) => same(entry.n.text, key)); if (!view) throw new Error(`Nie ma widoku „${key}”.`); return view }
  const usable = (key) => { const view = find(key); if (!shown(view)) throw new Error(`Widok „${key}” jest ukryty.`); if (!view.n.enabled) throw new Error(`Widok „${key}” jest wyłączony.`); return view }
  const need = (view, kind, key) => { if (!view.kinds.has(kind)) throw new Error(`„${key}” powinien być typu ${kind}.`); return view }
  const act = (run) => (...args) => { run(...args); guard(); return api }
  const rows = (key) => { const view = find(key); return view.n.children }
  const textOf = (view) => [...eachView(view)].map((entry) => entry.n.text).filter(Boolean).join(' ')
  const api = {
    app, logs, find,
    exists: (key) => { try { return Boolean(find(key)) } catch { return false } },
    type: (key, kind) => find(key).kinds.has(kind),
    text: (key) => find(key).n.text,
    hint: (key) => { const view = find(key); return view.n.hint || view.n.parent?.n.hint || '' },
    visible: (key) => shown(find(key)),
    enabled: (key) => find(key).n.enabled,
    checked: (key) => Boolean(find(key).n.checked),
    value: (key) => { const { n } = find(key); return n.progress ?? n.rating ?? n.value },
    state: (key) => find(key).n,
    // Kolor jako #rrggbb małymi literami.
    color: (key, what = 'text') => { const { n } = find(key); const value = what === 'text' ? n.textColor : n.bgTint ?? (n.bg?.kind === 'color' || n.bg?.kind === 'shape' ? n.bg.color : null); return value === null || value === undefined ? '' : `#${(value & 0xffffff).toString(16).padStart(6, '0')}` },
    image: (key) => { const { n } = find(key); return n.src ? app.res.nameOf(n.srcId)?.name || /\/([\w]+)$/.exec(n.node?.attrs.find((entry) => /:src(Compat)?$/.test(entry.name))?.value || '')?.[1] || '' : '' },
    box: (key) => { const view = find(key); let { x, y } = view.n.box; for (let current = view.n.parent; current; current = current.n.parent) { x += current.n.box.x; y += current.n.box.y } return { x, y, w: view.n.box.w, h: view.n.box.h } },
    items: (key) => { const view = find(key); return view.kinds.has('Spinner') ? Array.from({ length: app.countOf(view) }, (_, index) => app.rt.str(app.itemAt(view, index))) : rows(key).map(textOf) },
    selected: (key) => { const view = find(key); return view.n.selected < 0 ? null : app.rt.str(app.itemAt(view, view.n.selected)) },
    says: (text) => all().some((view) => shown(view) && String(view.n.text || '').toLowerCase().includes(String(text).toLowerCase())),
    title: () => app.top?.toolbar?.n.title || app.top?.title || '',
    screen: () => app.top?.cls.name || '',
    toast: () => app.lastToast ?? null,
    log: (text) => logs.some((entry) => entry.message.includes(text) || entry.tag === text),
    menu: () => (app.top?.menu?.n.items || []).map((item) => item.n.title),
    dialog: () => { const own = app.dialogs.at(-1); if (!own) return null; const { options } = own.n; return { title: options.title || '', text: options.message || '', buttons: ['positive', 'negative', 'neutral'].filter((key) => options[key]).map((key) => options[key].text), items: options.items?.list || [] } },
    css: cssOf,
    click: act((key) => { const view = usable(key); if (!app.tap(view)) throw new Error(`Kliknięcie „${key}” nic nie robi.`) }),
    longClick: act((key) => { if (!app.longPress(usable(key))) throw new Error(`Przytrzymanie „${key}” nic nie robi.`) }),
    write: act((key, text) => { app.write(need(usable(key), 'EditText', key), text) }),
    toggle: act((key, on) => { const view = need(usable(key), 'CompoundButton', key); if (Boolean(view.n.checked) !== on) app.tap(view) }),
    slide: act((key, value) => { app.seek(usable(key), value) }),
    pick: act((key, index) => { const view = need(usable(key), 'Spinner', key); app.select(view, typeof index === 'number' ? index : api.items(key).indexOf(index)) }),
    row: act((key, index) => { const row = rows(key)[index]; if (!row) throw new Error(`Lista „${key}” nie ma wiersza ${index + 1}.`); if (!app.tap(row)) throw new Error('Kliknięcie wiersza nic nie robi.') }),
    holdRow: act((key, index) => { const row = rows(key)[index]; if (!row) throw new Error(`Lista „${key}” nie ma wiersza ${index + 1}.`); if (!app.longPress(row)) throw new Error('Przytrzymanie wiersza nic nie robi.') }),
    choose: act((title) => { const item = app.top?.menu?.n.items.find((entry) => same(entry.n.title, title)); if (!item) throw new Error(`Menu nie ma pozycji „${title}”.`); app.pickMenu(item) }),
    answer: act((text) => { const own = app.dialogs.at(-1); const key = ['positive', 'negative', 'neutral'].find((entry) => own?.n.options[entry] && same(own.n.options[entry].text, text)); if (!key) throw new Error(`W oknie nie ma przycisku „${text}”.`); app.tap(own.n.buttons[key]) }),
    back: act(() => app.back()),
    rotate: act(() => app.rotate()),
    wait: act((ms) => clock.advance(ms)),
    restart: () => launch(files, { ...options, storage: JSON.parse(JSON.stringify(app.storage)) }),
  }
  guard()
  if (!app.top) throw new Error('Aplikacja zamknęła się zaraz po uruchomieniu.')
  return api
}

export function checkApp(files, checks) {
  let broken
  try { broken = analyze(files).problems.find((entry) => entry.severity === 'error') } catch (error) { broken = { message: error.message } }
  let slow = false
  return checks.map(([label, check], index) => {
    if (broken) return { label, ok: false, message: index ? '' : 'Najpierw popraw błędy z panelu Problems.' }
    if (slow) return { label, ok: false, message: 'Kod działa zbyt długo. Sprawdź warunek zakończenia pętli.' }
    const started = performance.now()
    try { const result = check(launch(files), files); return { label, ok: result === true, message: typeof result === 'string' ? result : '' } } catch (error) { return { label, ok: false, message: error.message } } finally { slow = performance.now() - started > LIMIT }
  })
}
