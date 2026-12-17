// Projektant układu: zaznaczanie, przesuwanie, zmiana rozmiaru, ograniczenia i upuszczanie widoków z palety według reguł Android Studio.
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Screen, measureText } from './AndroidView.jsx'
import { DesignHost, Draft, ViewMap, autoConnect, connect, containerOf, cycleGuideline, disconnect, gridCell, idOf, insertEdit, isConstraintLayout, isGuideline, isVerticalGuide, leaveParent, measureItem, moveGuideline, moveTo, newId, notches, pathOf, placeValues, setAttributes, snapTo, targetName } from './designModel.js'
import { Scene, inChain, nearest, wouldLoop } from './arrange.js'
import { attrOf } from './resources.js'
import { dragged, paletteItem } from './panels.jsx'
import { applyEdits, nodeAt, removeEdit, sourceOf } from '../../wpf/studio/xaml.js'
import { shortTag } from './layoutInfo.js'

const EDGES = ['start', 'top', 'end', 'bottom']
const NAMES = { start: 'Start', end: 'End', top: 'Top', bottom: 'Bottom', baseline: 'Baseline' }
const OPPOSITE = { start: 'end', end: 'start', top: 'bottom', bottom: 'top' }
const point = (box, side) => side === 'start' ? [box.x, box.y + box.h / 2] : side === 'end' ? [box.x + box.w, box.y + box.h / 2] : side === 'top' ? [box.x + box.w / 2, box.y] : side === 'bottom' ? [box.x + box.w / 2, box.y + box.h] : [box.x + box.w / 2, box.y + (box.base || 0)]
const constrained = (node) => isConstraintLayout(node?.parent) && !/^(Guideline|Barrier|Group)$/.test(shortTag(node.name))
const inside = ([x, y], box) => box && x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h
const BAND = 8

export default function Designer({ files, text, parsed, device, landscape, dark, surface, zoom, selection, autoconnect, margin, options, constraint, setConstraint, baseline, onSelect, onChanges, onInsert, onContext, onMenu, onCommand, onHost }) {
  const area = useRef(null)
  const [drag, setDrag] = useState(null)
  const [over, setOver] = useState(null)
  const last = useRef(null)
  const valid = Boolean(parsed.root && !parsed.errors.length)
  const resources = useMemo(() => files.filter((file) => !file.name.endsWith('.kt')).map((file) => file.content).join('\0'), [files])
  const settings = { device, landscape, dark, measureText }
  const host = useMemo(() => {
    if (!valid) return last.current
    const next = new DesignHost(files, settings).load(text)
    if (next.error && last.current && !last.current.error) { last.current.notice = next.error; return last.current }
    last.current = next
    return next
  }, [text, valid, device, landscape, dark, resources]) // eslint-disable-line react-hooks/exhaustive-deps -- pliki Kotlina nie zmieniają podglądu
  useEffect(() => { onHost?.(host) }, [host, onHost])

  const map = useMemo(() => new ViewMap(host), [host])
  const top = 24 + (host?.barHeight() || 0)
  // Położenie widoku na ekranie w dp.
  const boxOf = (view, shift = top) => { if (!view?.n.box) return null; let { x, y } = view.n.box; for (let current = view.n.parent; current; current = current.n.parent) { x += current.n.box.x; y += current.n.box.y } return { x, y: y + shift, w: view.n.box.w, h: view.n.box.h, base: host.engine.baseline(view) } }
  // Przy dwóch powierzchniach położenie liczy się od tej, na której zaczęło się przeciąganie.
  const pane = useRef(null)
  const local = (event, choose = false) => { if (choose) pane.current = event.currentTarget.closest('.as-surface-inner') || area.current; const bounds = (pane.current?.isConnected ? pane.current : area.current).getBoundingClientRect(); return [(event.clientX - bounds.left) / zoom, (event.clientY - bounds.top) / zoom] }
  const hit = (at, skip = null) => {
    let found = null
    for (const [view, path] of map.paths) {
      if (skip?.some((entry) => path === entry || path.startsWith(`${entry}.`))) continue
      const box = boxOf(view)
      if (!box || view.n.visibility === 'gone') continue
      const own = view.n.node
      // Prowadnica jest cienka, więc reaguje w odległości 6 dp.
      if (isGuideline(own)) { const parent = boxOf(view.n.parent); if (inside(at, parent) && Math.abs(isVerticalGuide(own) ? at[0] - box.x : at[1] - box.y) <= 6) found = path; continue }
      if (inside(at, box.w < 16 || box.h < 16 ? { x: box.x - Math.max(0, 8 - box.w / 2), y: box.y - Math.max(0, 8 - box.h / 2), w: Math.max(16, box.w), h: Math.max(16, box.h) } : box)) found = path
    }
    return found
  }
  const node = (path) => valid && path !== null && path !== undefined ? nodeAt(parsed.root, path) : null
  const viewOf = (own) => map.view(own)
  const selected = selection.map((path) => ({ path, node: node(path), view: map.byPath.get(path) })).filter((entry) => entry.node && entry.view)
  const [primary] = selected
  const sceneOf = (container) => new Scene(text, map.box(container), map.widgets(container))
  const edgesIn = (container) => { const view = viewOf(container); const [l, t, r, b] = view.n.pad; const size = view.n.box; return (name, edge) => { if (name === 'parent') return { start: l, top: t, end: size.w - r, bottom: size.h - b }[edge]; const other = container.children.find((child) => idOf(child) === name); const box = other && map.box(other); return box ? { start: box.x, end: box.x + box.w, top: box.y, bottom: box.y + box.h }[edge] : 0 } }

  // Miejsce upuszczenia w kontenerze: pole siatki, pozycja w LinearLayout albo koniec listy dzieci.
  function slot(container, center, own = null) {
    const view = viewOf(container)
    const box = boxOf(view)
    if (view.kinds.has('LinearLayout')) {
      const column = view.n.orientation === 'vertical'
      const at = column ? center[1] : center[0]
      const marks = []
      for (const child of container.children) { const place = boxOf(viewOf(child)); if (place) marks.push([column ? place.y : place.x, child]) }
      const end = container.children.length ? boxOf(viewOf(container.children.at(-1))) : null
      marks.push([end ? column ? end.y + end.h : end.x + end.w : column ? box.y + view.n.pad[1] : box.x + view.n.pad[0], null])
      const near = marks.find(([value]) => Math.abs(at - value) <= BAND)
      const [value, before] = near || marks.at(-1)
      const rest = own ? before === own ? container.children[container.children.indexOf(own) + 1] || null : before : before
      return { before: rest, line: column ? { x1: box.x, x2: box.x + box.w, y1: value, y2: value } : { x1: value, x2: value, y1: box.y, y2: box.y + box.h }, lines: marks.map(([mark]) => column ? { x1: box.x, x2: box.x + box.w, y1: mark, y2: mark } : { x1: mark, x2: mark, y1: box.y, y2: box.y + box.h }) }
    }
    if (view.kinds.has('GridLayout')) { const cell = gridCell(view, center[0] - box.x, center[1] - box.y); return { before: null, row: cell.row, column: cell.column, cell: { ...cell.rect, x: cell.rect.x + box.x, y: cell.rect.y + box.y } } }
    return { before: null }
  }
  const snapIn = (container, x, y, size, skip) => { const box = map.box(container); const list = notches(size, box, map.widgets(container).filter((entry) => !skip.includes(entry.path) && !isGuideline(entry.node)).map((entry) => entry)); return { x: snapTo(x, list.x), y: snapTo(y, list.y) } }

  // Plan przeciągania: zmiany atrybutów na żywo albo miejsce w innym kontenerze.
  function plan(current) {
    if (!current?.moved) return null
    const own = node(current.path)
    const view = map.byPath.get(current.path)
    if (!own || !view) return null
    const { kind, from, at } = current
    const dx = at[0] - from[0]
    const dy = at[1] - from[1]
    const box = map.box(own)
    if (kind === 'size') {
      const values = {}
      const { side } = current
      const draft = new Draft(own, box)
      if (side.includes('e')) draft.set('android:layout_width', `${Math.max(0, Math.round(box.w + dx))}dp`)
      if (side.includes('w')) { draft.set('android:layout_width', `${Math.max(0, Math.round(box.w - dx))}dp`); if (constrained(own) && !draft.has('start') && !draft.has('end')) draft.set('tools:layout_editor_absoluteX', `${Math.round(box.x + dx)}dp`) }
      if (side.includes('s')) draft.set('android:layout_height', `${Math.max(0, Math.round(box.h + dy))}dp`)
      if (side.includes('n')) { draft.set('android:layout_height', `${Math.max(0, Math.round(box.h - dy))}dp`); if (constrained(own) && !draft.has('top') && !draft.has('bottom') && !draft.has('baseline')) draft.set('tools:layout_editor_absoluteY', `${Math.round(box.y + dy)}dp`) }
      Object.assign(values, draft.values)
      return { changes: new Map([[current.path, values]]) }
    }
    if (kind === 'link') {
      const target = anchorAt(at, own, current.side)
      if (!target) return { wire: at }
      const changes = new Map()
      let name = target.id
      if (!name) { name = newId(text, target.node.name, attrOf(target.node, 'android:inputType')); changes.set(pathOf(target.node), { id: `@+id/${name}` }) }
      const start = point(boxOf(view), current.side)
      const gap = Math.round(current.side === 'start' || current.side === 'top' ? (current.side === 'start' ? start[0] - target.point[0] : start[1] - target.point[1]) : current.side === 'end' ? target.point[0] - start[0] : target.point[1] - start[1])
      changes.set(current.path, { ...changes.get(current.path), ...connect(own, box, current.side, name, target.edge, { margin: gap < 0 ? 0 : margin, distance: current.ctrl ? gap : null }) })
      return { changes, target, wire: target.point }
    }
    const place = boxOf(view)
    if (isGuideline(own)) { const vertical = isVerticalGuide(own); const parent = map.box(own.parent); const total = vertical ? parent.w : parent.h; return { changes: new Map([[current.path, moveGuideline(own, Math.max(0, Math.min(total, (vertical ? box.x : box.y) + (vertical ? dx : dy))), total)]]) } }
    const center = [place.x + dx + place.w / 2, place.y + dy + place.h / 2]
    const others = selected.filter((entry) => entry.path !== current.path && entry.node.parent === own.parent && !entry.path.startsWith(`${current.path}.`))
    const skip = [current.path, ...others.map((entry) => entry.path)]
    const container = containerOf(node(hit(center, skip) ?? '') || parsed.root)
    if (!container) return null
    if (container === own.parent && isConstraintLayout(container)) {
      if (!constrained(own)) return null
      const snapped = snapIn(container, box.x + dx, box.y + dy, box, skip)
      const x = Math.round(snapped.x ? snapped.x.value : box.x + dx)
      const y = Math.round(snapped.y ? snapped.y.value : box.y + dy)
      const scene = sceneOf(container)
      const changes = new Map()
      for (const entry of [{ path: current.path, node: own }, ...others]) {
        if (!constrained(entry.node)) continue
        const size = map.box(entry.node)
        const widget = scene.widgets.find((item) => item.path === entry.path)
        changes.set(entry.path, moveTo(entry.node, size, size.x + x - box.x, size.y + y - box.y, edgesIn(container), { h: inChain(scene, widget, 'x'), v: inChain(scene, widget, 'y') }))
      }
      if (autoconnect) { const draft = new Draft(own, { ...box, x, y }); for (const [name, value] of Object.entries(changes.get(current.path) || {})) draft.set(name.includes(':') ? name : `app:${name}`, value); changes.set(current.path, autoConnect(draft, snapped).values) }
      return { changes, snapped, container }
    }
    return { container, ghost: { x: place.x + dx, y: place.y + dy, w: place.w, h: place.h }, ...slot(container, center, own), moving: own, x: place.x + dx - boxOf(viewOf(container)).x, y: place.y + dy - boxOf(viewOf(container)).y }
  }
  const planned = useMemo(() => drag ? plan(drag) : null, [drag, host, selection, autoconnect, margin]) // eslint-disable-line react-hooks/exhaustive-deps -- plan zależy tylko od położenia kursora i układu
  const editsOf = (changes) => [...changes].flatMap(([path, values]) => { const own = node(path); return own ? setAttributes(text, own, values) : [] })
  // Podgląd na żywo: układ z przeciąganymi zmianami, zanim trafią do pliku.
  const live = useMemo(() => { if (!planned?.changes) return null; const next = new DesignHost(files, settings).load(applyEdits(text, editsOf(planned.changes))); return next.error ? null : next }, [planned]) // eslint-disable-line react-hooks/exhaustive-deps -- liczony po każdym ruchu
  const shown = live || host
  const shownMap = useMemo(() => live ? new ViewMap(live) : map, [live, map])

  const finish = useRef(null)
  useEffect(() => {
    if (!drag) return undefined
    const move = (event) => { const at = local(event); setDrag((current) => current && { ...current, at, ctrl: event.ctrlKey || event.metaKey, moved: current.moved || Math.hypot(at[0] - current.from[0], at[1] - current.from[1]) > 2 }) }
    const up = (event) => finish.current?.(event)
    const cancel = (event) => { if (event.key === 'Escape') setDrag(null) }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('keydown', cancel)
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('keydown', cancel) }
  }, [Boolean(drag), zoom]) // eslint-disable-line react-hooks/exhaustive-deps -- nasłuch tylko na czas przeciągania
  useLayoutEffect(() => {
    finish.current = (event) => {
      const current = drag
      setDrag(null)
      if (!current) return
      if (!current.moved) {
        // Ctrl i kliknięcie kółka usuwa połączenie, samo kliknięcie widoku z grupy zostawia zaznaczony tylko ten widok.
        if (current.kind === 'link' && (event?.ctrlKey || event?.metaKey)) { const own = node(current.path); if (own && new Draft(own).has(current.side)) onChanges(new Map([[current.path, disconnect(own, map.box(own), current.side)]])) }
        if (current.kind === 'move' && selection.length > 1 && current.single) onSelect([current.path])
        return
      }
      const result = plan(current)
      if (!result) return
      if (result.changes) { onChanges(result.changes); return }
      if (current.kind === 'link') { offerTargets(current, event); return }
      if (result.container) relocate(node(current.path), result)
    }
  })

  // Przeniesienie widoku: nowe miejsce w kodzie, bez atrybutów starego rodzica i z atrybutami nowego.
  function relocate(own, { container, before, x, y, row, column }) {
    if (!own?.parent) return
    const index = container.children.indexOf(own)
    const same = container === own.parent
    if (same && row === undefined && (before ? container.children.indexOf(before) === index + 1 : index === container.children.length - 1)) return
    const base = sourceOf(text, own)
    const shift = own.start
    const values = same ? {} : leaveParent(own, own.parent)
    if (isConstraintLayout(container)) Object.assign(values, placeValues(own.name, {}, container, { x: Math.round(x), y: Math.round(y) }))
    if (row !== undefined) Object.assign(values, { layout_row: String(row), layout_column: String(column) })
    if (same && row !== undefined) { onChanges(new Map([[pathOf(own), values]])); return }
    const edits = setAttributes(text, own, values).map((edit) => ({ ...edit, s: edit.s - shift, e: edit.e - shift }))
    onCommand('move', { edits: [...removeEdit(text, own), ...insertEdit(text, container, applyEdits(base, edits), before)], start: shift, id: attrOf(own, 'android:id') })
  }
  // Punkt zaczepienia najbliżej kursora: kółko innego widoku, jego linia bazowa, prowadnica albo krawędź rodzica.
  function anchorAt(at, own, side) {
    const scene = sceneOf(own.parent)
    const self = scene.widgets.find((entry) => entry.node === own)
    const horizontal = side === 'start' || side === 'end'
    const edges = side === 'baseline' ? ['baseline'] : horizontal ? ['start', 'end'] : ['top', 'bottom']
    let best = null
    for (const widget of scene.widgets) {
      if (widget === self || shortTag(widget.node.name) === 'Group' || wouldLoop(scene, self, side, widget)) continue
      const box = boxOf(widget.view)
      const line = isGuideline(widget.node) || shortTag(widget.node.name) === 'Barrier'
      if (line) { const direction = attrOf(widget.node, 'app:barrierDirection') || 'bottom'; const vertical = isGuideline(widget.node) ? isVerticalGuide(widget.node) : /^(left|right|start|end)$/.test(direction); if (side === 'baseline' || vertical !== horizontal) continue; const distance = horizontal ? Math.abs(at[0] - box.x) : Math.abs(at[1] - box.y); if (distance < 12 && (!best || distance < best.distance)) best = { distance, id: idOf(widget.node), node: widget.node, edge: horizontal ? 'start' : 'top', point: horizontal ? [box.x, at[1]] : [at[0], box.y] }; continue }
      for (const edge of edges) { if (edge === 'baseline' && box.base < 0) continue; const [x, y] = point(box, edge); const distance = edge === 'baseline' ? inside(at, box) ? Math.abs(at[1] - y) : 999 : Math.hypot(at[0] - x, at[1] - y); if (distance < 22 && (!best || distance < best.distance)) best = { distance, id: idOf(widget.node), node: widget.node, edge, point: [x, y] } }
    }
    if (best || side === 'baseline') return best
    const parent = boxOf(viewOf(own.parent))
    for (const edge of edges) { const [x, y] = point(parent, edge); const distance = horizontal ? Math.abs(at[0] - x) : Math.abs(at[1] - y); if (distance < 14 && (!best || distance < best.distance)) best = { distance, id: 'parent', node: own.parent, edge, point: horizontal ? [x, at[1]] : [at[0], y] } }
    return best
  }
  // Puszczenie strzałki nad widokiem otwiera listę jego krawędzi, jak menu „Connect to:”.
  function offerTargets(current, event) {
    const own = node(current.path)
    const scene = sceneOf(own.parent)
    const self = scene.widgets.find((entry) => entry.node === own)
    const list = scene.widgets.filter((entry) => entry !== self && !isGuideline(entry.node) && inside(current.at, boxOf(entry.view)) && !wouldLoop(scene, self, current.side, entry))
    if (!list.length || !event) return
    const edges = current.side === 'baseline' ? ['baseline'] : current.side === 'start' || current.side === 'end' ? ['start', 'end'] : ['top', 'bottom']
    onMenu(event.clientX, event.clientY, list.flatMap((widget) => edges.map((edge) => ({ label: `${NAMES[current.side]} to ${idOf(widget.node) || shortTag(widget.node.name)} ${edge}`, run: () => { const changes = new Map(); let name = idOf(widget.node); if (!name) { name = newId(text, widget.node.name); changes.set(widget.path, { id: `@+id/${name}` }) } changes.set(current.path, connect(own, map.box(own), current.side, name, edge, { margin })); onChanges(changes) } }))))
  }

  const down = (event) => {
    if (event.button !== 0 || !host?.top) return
    const at = local(event, true)
    setConstraint(null)
    const path = hit(at)
    if (path === null) { onSelect([]); return }
    if (event.ctrlKey || event.shiftKey || event.metaKey) { onSelect(selection.includes(path) ? selection.filter((entry) => entry !== path) : [...selection, path]); return }
    // Przeciąganie zaczyna się od zaznaczonego kontenera, gdy kursor jest nad nim, a nie nad jego dzieckiem.
    if (!selection.includes(path)) onSelect([path])
    if (node(path)?.parent) setDrag({ kind: 'move', from: at, at, path, moved: false, single: true })
  }
  const start = (event, extra) => { if (event.button !== 0) return; event.stopPropagation(); event.preventDefault(); area.current.closest('.as-canvas')?.focus({ preventScroll: true }); const at = local(event, true); setDrag({ from: at, at, path: primary.path, moved: false, ...extra }) }

  // --- upuszczanie z palety ---
  function dropPlan(key, at) {
    const item = paletteItem(key)
    const container = containerOf(node(hit(at)) || parsed.root)
    if (!item || !container) return null
    const parent = boxOf(viewOf(container))
    const size = sizes.current.key === `${key} ${parent.w}` ? sizes.current.size : measureItem(files, settings, item, parent)
    sizes.current = { key: `${key} ${parent.w}`, size }
    const name = shortTag(item.tag)
    const relative = [at[0] - parent.x, at[1] - parent.y]
    if (isConstraintLayout(container)) {
      if (name === 'Guideline') { const vertical = /Vertical/.test(item.title); return { item, container, guide: Math.round(vertical ? relative[0] : relative[1]), line: vertical ? { x1: at[0], x2: at[0], y1: parent.y, y2: parent.y + parent.h } : { x1: parent.x, x2: parent.x + parent.w, y1: at[1], y2: at[1] } } }
      if (/^(Barrier|Group)$/.test(name)) return { item, container, ghost: null }
      const wide = /layout_width="match_parent"/.test(item.snippet.split('>')[0])
      const tall = /layout_height="match_parent"/.test(item.snippet.split('>')[0])
      const left = relative[0] - size.w / 2
      const above = relative[1] - size.h / 2
      const snapped = snapIn(container, left, above, size, [])
      const x = Math.round(Math.max(0, snapped.x ? snapped.x.value : left))
      const y = Math.round(Math.max(0, snapped.y ? snapped.y.value : above))
      const fill = { x, y, w: size.w, h: size.h }
      const scene = sceneOf(container)
      // Widok z match_parent zajmuje wolne miejsce wokół kursora.
      if (wide) { const strip = { x: relative[0] - 1, y: tall ? relative[1] - 2 : y, w: 2, h: tall ? 4 : Math.max(3, size.h) }; fill.x = Math.round(strip.x - nearest(scene, strip, 'start').gap) + 1; fill.w = Math.round(strip.x + 2 + nearest(scene, strip, 'end').gap) - 1 - fill.x }
      if (tall) { const strip = { x: wide ? fill.x : x, y: relative[1] - 1, w: wide ? fill.w : Math.max(3, size.w), h: 2 }; fill.y = Math.round(strip.y - nearest(scene, strip, 'top').gap) + 1; fill.h = Math.round(strip.y + 2 + nearest(scene, strip, 'bottom').gap) - 1 - fill.y }
      let values = {}
      if (autoconnect && !wide && !tall) { const draft = new Draft({ name: item.tag, attrs: [] }, { x, y, ...size }); values = { 'tools:layout_editor_absoluteX': null, 'tools:layout_editor_absoluteY': null, ...autoConnect(draft, snapped).values } }
      return { item, container, x, y, fill, values, snapped: wide || tall ? null : snapped, ghost: { x: parent.x + (wide ? fill.x : x), y: parent.y + (tall ? fill.y : y), w: fill.w, h: fill.h } }
    }
    return { item, container, ...slot(container, at), ghost: { x: at[0] - size.w / 2, y: at[1] - size.h / 2, ...size } }
  }
  const sizes = useRef({})
  const dragOver = (event) => { if (!event.dataTransfer.types.includes('application/x-android-view') || !valid) return; event.preventDefault(); event.dataTransfer.dropEffect = 'copy'; if (dragged.key) { const at = local(event, true); if (!over || Math.hypot(at[0] - over.at[0], at[1] - over.at[1]) > 1) setOver({ key: dragged.key, at }) } }
  const dropItem = (event) => {
    const key = event.dataTransfer.getData('application/x-android-view')
    setOver(null)
    if (!key) return
    event.preventDefault()
    const result = valid && dropPlan(key, local(event, true))
    if (result) onInsert(key, { container: result.container, before: result.before || null, x: result.x, y: result.y, fill: result.fill, guide: result.guide, row: result.row, column: result.column, values: result.values })
  }
  useEffect(() => { const end = () => { dragged.key = ''; setOver(null) }; window.addEventListener('dragend', end); return () => window.removeEventListener('dragend', end) }, [])

  const keys = (event) => {
    if (event.target.closest('input,select,textarea')) return
    if ((event.key === 'Delete' || event.key === 'Backspace') && constraint && primary && new Draft(primary.node).has(constraint.side)) { event.preventDefault(); onChanges(new Map([[primary.path, disconnect(primary.node, map.box(primary.node), constraint.side)]])); setConstraint(null); return }
    const command = { Delete: 'delete', Backspace: 'delete' }[event.key] || ((event.ctrlKey || event.metaKey) && { c: 'copy', x: 'cut', v: 'paste', d: 'duplicate', z: event.shiftKey ? 'redo' : 'undo', y: 'redo', a: 'selectAll' }[event.key?.toLowerCase()])
    if (command) { event.preventDefault(); onCommand(command); return }
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key]
    if (step && event.altKey && primary && constrained(primary.node)) { event.preventDefault(); const size = event.shiftKey ? 8 : 4; const box = map.box(primary.node); const scene = sceneOf(primary.node.parent); const own = scene.widgets.find((entry) => entry.path === primary.path); onChanges(new Map([[primary.path, moveTo(primary.node, box, box.x + step[0] * size, box.y + step[1] * size, edgesIn(primary.node.parent), { h: inChain(scene, own, 'x') || !step[0], v: inChain(scene, own, 'y') || !step[1] })]])); return }
    // Strzałki przechodzą po widokach w kolejności z Component Tree, a Esc zaznacza rodzica.
    if (step) { event.preventDefault(); const list = [...map.paths.values()]; const at = primary ? list.indexOf(primary.path) : -1; onSelect([list[(at + (step[0] + step[1]) + list.length) % list.length]]); setConstraint(null) }
    if (event.key === 'Escape' && !drag) { setConstraint(null); onSelect(primary?.node.parent ? [pathOf(primary.node.parent)] : []) }
  }

  if (!host?.top) return <div className="as-design-empty"><p>{valid ? `Nie można narysować układu: ${host?.error || ''}` : 'Popraw błędy w XML, żeby zobaczyć podgląd.'}</p></div>
  const { width, height } = host.device
  const dropping = over && valid ? dropPlan(over.key, over.at) : null
  const lines = []
  for (const [view, path] of shownMap.paths) {
    const own = view.n.node
    if (!valid || !constrained(own) || !(options.showAll || surface !== 'design' || selection.includes(path))) continue
    const box = boxOf(view)
    const draft = new Draft(own)
    for (const side of [...EDGES, 'baseline']) { const link = draft.link(side); if (!link) continue; const other = link.target === 'parent' ? view.n.parent : [...shownMap.paths.keys()].find((entry) => entry.n.idName === link.target); const to = boxOf(other); if (!to) continue; const [x1, y1] = point(box, side); const horizontal = side === 'start' || side === 'end'; const thin = isGuideline(other.n.node || own) || shortTag(other.n.node?.name || '') === 'Barrier'; const [tx, ty] = thin ? [to.x, to.y] : point(to, link.edge); const straight = link.target === 'parent' || thin || (horizontal ? y1 >= to.y && y1 <= to.y + to.h : x1 >= to.x && x1 <= to.x + to.w); const [x2, y2] = straight ? horizontal ? [tx, y1] : [x1, ty] : [tx, ty]; lines.push({ key: `${path}-${side}`, path, side, x1, y1, x2, y2, spring: side !== 'baseline' && draft.has(OPPOSITE[side]), active: selection.includes(path), chosen: constraint?.side === side && selection[0] === path, gap: side === 'baseline' ? 0 : draft.margin(side) }) }
  }
  const notch = (planned?.snapped || dropping?.snapped) && (planned?.container || dropping?.container)
  const notchBox = notch && boxOf(viewOf(notch))
  const snaps = notch ? Object.entries(planned?.snapped || dropping.snapped).filter(([, value]) => value).map(([axis, value]) => { const box = value.box; return axis === 'x' ? { x1: notchBox.x + value.line, x2: notchBox.x + value.line, y1: notchBox.y + (box ? Math.max(0, box.y - 16) : 0), y2: notchBox.y + (box ? notchBox.h && Math.min(notchBox.h, box.y + box.h + 120) : notchBox.h) } : { y1: notchBox.y + value.line, y2: notchBox.y + value.line, x1: notchBox.x + (box ? Math.max(0, box.x - 16) : 0), x2: notchBox.x + (box ? Math.min(notchBox.w, box.x + box.w + 120) : notchBox.w) } }) : []
  const target = planned?.container && !planned.changes ? planned : dropping
  const ghost = target?.ghost
  const guides = [...shownMap.paths].filter(([view]) => isGuideline(view.n.node) && view.n.parent)
  const linking = drag?.kind === 'link' && drag.moved ? planned : null
  const fade = options.fade && selected.length > 0
  const draw = (blueprint) => <div className={`as-surface ${blueprint ? 'as-blueprint' : ''} ${fade ? 'as-faded' : ''}`} style={{ width: width * zoom, height: height * zoom }}>
    <div ref={blueprint && surface === 'both' ? undefined : area} className="as-surface-inner" style={{ width, height, transform: `scale(${zoom})` }} onPointerDown={down} onDragOver={dragOver} onDragLeave={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOver(null) }} onDrop={dropItem} onContextMenu={(event) => { event.preventDefault(); const path = hit(local(event, true)); if (path !== null && !selection.includes(path)) onSelect([path]); onContext?.(event, path !== null && !selection.includes(path) ? [path] : null) }}>
      <div className="as-static"><Screen app={shown} design time="12:00" pathFor={(view) => shownMap.paths.get(view)} /></div>
      {(blueprint ? [...shownMap.paths] : []).map(([view, path]) => { const box = boxOf(view); return box && <span key={path} className="as-outline" style={{ left: box.x, top: box.y, width: box.w, height: box.h }}><em>{view.n.children.length ? '' : view.n.text || view.n.idName || view.cls.name}</em></span> })}
      {valid && guides.map(([view, path]) => { const box = boxOf(view); const parent = boxOf(view.n.parent); const vertical = isVerticalGuide(view.n.node); const own = view.n.node; const unit = attrOf(own, 'app:layout_constraintGuide_begin') || attrOf(own, 'app:layout_constraintGuide_end') || `${Math.round(Number(attrOf(own, 'app:layout_constraintGuide_percent') || 0) * 100)}%`; const symbol = attrOf(own, 'app:layout_constraintGuide_percent') ? '%' : attrOf(own, 'app:layout_constraintGuide_end') ? vertical ? '▶' : '▼' : vertical ? '◀' : '▲'; return <span key={`g${path}`} className={`as-guide ${vertical ? 'as-guide-v' : ''} ${selection.includes(path) ? 'as-active' : ''}`} style={vertical ? { left: box.x, top: parent.y, height: parent.h } : { left: parent.x, top: box.y, width: parent.w }}><button type="button" tabIndex={-1} title="Cycle Guideline: od początku, od końca albo w procentach" style={{ scale: 1 / zoom }} onPointerDown={(event) => event.stopPropagation()} onClick={() => { onSelect([path]); onChanges(new Map([[path, cycleGuideline(node(path), vertical ? view.n.box.x : view.n.box.y, vertical ? parent.w : parent.h)]])) }}>{symbol}</button>{drag?.path === path && drag.moved && <small style={{ scale: 1 / zoom }}>{unit}</small>}</span> })}
      <svg className="as-lines" width={width} height={height}>{lines.map((line) => { const shape = line.side === 'baseline' ? `M${line.x1} ${line.y1}L${line.x2} ${line.y2}` : line.spring ? spring(line) : `M${line.x1} ${line.y1}L${line.x2} ${line.y2}`; return <g key={line.key} className={`${line.active ? 'as-active' : ''} ${line.chosen ? 'as-chosen-line' : ''}`}><path className="as-line-hit" d={`M${line.x1} ${line.y1}L${line.x2} ${line.y2}`} onPointerDown={(event) => { if (event.button !== 0) return; event.stopPropagation(); onSelect([line.path]); setConstraint({ side: line.side }) }}><title>{`${NAMES[line.side]}: kliknij i naciśnij Delete, aby usunąć połączenie`}</title></path><path d={shape} /><circle cx={line.x2} cy={line.y2} r="3" />{options.margins && line.active && line.gap > 0 && <text x={(line.x1 + line.x2) / 2} y={(line.y1 + line.y2) / 2 - 3} fontSize={11 / zoom}>{line.gap}</text>}</g> })}
        {linking && !linking.changes && (() => { const [x, y] = point(boxOf(map.byPath.get(drag.path)), drag.side); const [tx, ty] = linking.wire; return <g className="as-active"><path d={`M${x} ${y}L${tx} ${ty}`} /><circle cx={tx} cy={ty} r="5" /></g> })()}
        {linking?.target && <circle className="as-hit" cx={linking.target.point[0]} cy={linking.target.point[1]} r="7" />}
        {snaps.map((line, index) => <line key={index} className="as-notch" {...line} />)}
        {(target?.lines || []).map((line, index) => <line key={`s${index}`} className="as-slot" {...line} />)}{target?.line && <line className="as-slot as-slot-on" {...target.line} />}</svg>
      {target?.container && <span className="as-receiver" style={(({ x, y, w, h }) => ({ left: x, top: y, width: w, height: h }))(target.cell || boxOf(viewOf(target.container)))} />}
      {ghost && <span className="as-ghost" style={{ left: ghost.x, top: ghost.y, width: ghost.w, height: ghost.h }} />}
      {selected.map(({ path }) => { const view = shownMap.byPath.get(path); const own = view?.n.node; const box = view && boxOf(view); if (!box || isGuideline(own)) return null; const first = path === primary.path; const free = constrained(own); const busy = drag?.moved; const draft = new Draft(own); return <div key={path} className={`as-selection ${first ? '' : 'as-secondary'}`} style={{ left: box.x, top: box.y, width: box.w, height: box.h }}>
        <b style={{ transform: `scale(${1 / zoom})` }}>{idOf(own) || shortTag(own.name)}{busy && drag.kind === 'size' && first ? ` ${Math.round(box.w)} × ${Math.round(box.h)}` : ''}</b>
        {first && selected.length === 1 && own.parent && (free ? ['nw', 'ne', 'sw', 'se', 'n', 'e', 's', 'w'] : ['e', 's', 'se']).map((side) => <i key={side} className={`as-handle as-handle-${side} ${free && side.length === 1 ? 'as-edge' : ''}`} style={free && side.length === 1 ? undefined : { scale: 1 / zoom }} onPointerDown={(event) => start(event, { kind: 'size', side })} />)}
        {first && selected.length === 1 && free && baseline !== path && EDGES.map((side) => { const link = draft.link(side); return <button type="button" key={side} tabIndex={-1} className={`as-anchor as-anchor-${side} ${link ? 'as-linked' : ''}`} style={{ scale: 1 / zoom }} aria-label={`Punkt zaczepienia: ${side}`} title={link ? `${NAMES[side]} → ${targetName(attrOf(own, link.name))}. Przeciągnij, aby zmienić. Ctrl + kliknięcie usuwa połączenie` : `Przeciągnij, aby utworzyć połączenie: ${side}`} onPointerDown={(event) => start(event, { kind: 'link', side })} /> })}
        {first && free && baseline === path && box.base >= 0 && <button type="button" tabIndex={-1} className={`as-baseline ${draft.has('baseline') ? 'as-linked' : ''}`} style={{ top: box.base }} title="Przeciągnij do linii bazowej innego widoku" aria-label="Linia bazowa" onPointerDown={(event) => start(event, { kind: 'link', side: 'baseline' })} />}
      </div> })}
    </div>
  </div>
  return <div className="as-canvas" tabIndex={0} onKeyDown={keys} aria-label="Podgląd układu" onPointerDown={(event) => { if (event.target === event.currentTarget) { onSelect([]); setConstraint(null) } }}>
    {(surface === 'design' || surface === 'both') && draw(false)}
    {(surface === 'blueprint' || surface === 'both') && draw(true)}
    {host.notice && valid && <p className="as-design-note">{host.notice}</p>}
    {!valid && <p className="as-design-note">XML ma błąd. Widać ostatni poprawny układ.</p>}
  </div>
}
function spring({ x1, y1, x2, y2 }) { const horizontal = Math.abs(x2 - x1) > Math.abs(y2 - y1); const length = horizontal ? x2 - x1 : y2 - y1; const steps = Math.max(2, Math.round(Math.abs(length) / 6)); let path = `M${x1} ${y1}`; for (let index = 1; index < steps; index += 1) { const along = length * index / steps; const side = index % 2 ? 3 : -3; path += horizontal ? `L${x1 + along} ${y1 + side}` : `L${x1 + side} ${y1 + along}` } return `${path}L${x2} ${y2}` }
