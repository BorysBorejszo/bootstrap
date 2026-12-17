// Projektant XAML: zaznaczanie, przesuwanie, zmiana rozmiaru, linie pomocnicze i upuszczanie kontrolek z Toolboxa.
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { WpfRuntime } from './wpfCore.js'
import { El, ViewBoundary, WindowContent } from './WpfView.jsx'
import { attr, attributeEdits, applyEdits, contentChildren, insertEdit, nodeAt, parseXaml, pathOf, removeEdit, sourceOf } from './xaml.js'
import { isContainer, isVisual, typeInfo } from './controls.js'

const SNAP = 5
const thicknessOf = (text) => { const v = String(text || '0').trim().split(/[\s,]+/).map(Number); return v.length === 1 ? [v[0], v[0], v[0], v[0]] : v.length === 2 ? [v[0], v[1], v[0], v[1]] : v }
const round = Math.round
export const isSelectable = (node) => Boolean(node && !node.local.includes('.') && (isVisual(node.local) || node.prefix || ['RowDefinition', 'ColumnDefinition'].includes(node.local)))

// Kontener, do którego można wstawić element, licząc od wskazanego węzła w górę.
export function containerFor(node) {
  for (let current = node; current; current = current.parent) {
    if (!isContainer(current.local)) continue
    if (typeInfo(current.local).panel || !contentChildren(current).length) return current
    const only = contentChildren(current)[0]
    if (current.parent === null && only && typeInfo(only.local)?.panel) return only
  }
  return null
}

// Atrybuty położenia, które trzeba usunąć po przeniesieniu do innego kontenera.
const PLACEMENT = ['Grid.Row', 'Grid.Column', 'Grid.RowSpan', 'Grid.ColumnSpan', 'Canvas.Left', 'Canvas.Top', 'Canvas.Right', 'Canvas.Bottom', 'DockPanel.Dock']
export const PLACEMENT_RESET = Object.fromEntries(PLACEMENT.filter((name) => !name.startsWith('Grid.')).map((name) => [name, null]))

export function snippetWith(snippet, values) { const parsed = parseXaml(snippet); return parsed.root ? applyEdits(snippet, attributeEdits(snippet, parsed.root, values)) : snippet }

export default function Designer({ files, fileName, text, parsed, selection, onSelect, onEdit, onOpenEvent, onContext, zoom, onCommand, showSnap, onZoom }) {
  const surface = useRef(null)
  const stage = useRef(null)
  const gesture = useRef(null)
  const [boxes, setBoxes] = useState([])
  const [guides, setGuides] = useState([])
  const [live, setLive] = useState(null)
  const [dropBox, setDropBox] = useState(null)
  const [tick, setTick] = useState(0)
  const valid = parsed.root && !parsed.errors.length
  const lastValid = useRef(null)

  const view = useMemo(() => {
    if (!valid) return lastValid.current
    try {
      const runtime = new WpfRuntime(files.map((file) => file.name === fileName ? { ...file, parsed } : file), { design: true })
      runtime.version = 1
      const root = parsed.root.local === 'ResourceDictionary' || parsed.root.local === 'Application' ? null : runtime.buildRoot(parsed)
      lastValid.current = { runtime, root, error: root ? '' : 'Ten plik nie ma widoku projektanta. Edytuj go jako kod.' }
    } catch (error) { lastValid.current = { runtime: null, root: null, error: `Projektant nie może wyświetlić tego pliku: ${error.message}` } }
    return lastValid.current
  }, [files, fileName, parsed, valid])

  const elementAt = (path) => stage.current?.querySelector(`[data-path="${path}"]`)
  const local = (rect) => { const base = stage.current.getBoundingClientRect(); return { x: (rect.left - base.left) / zoom, y: (rect.top - base.top) / zoom, w: rect.width / zoom, h: rect.height / zoom } }

  useLayoutEffect(() => {
    const measure = () => { if (!stage.current || gesture.current?.active) return; setBoxes(selection.map((path) => { const element = path === '' ? stage.current.querySelector('.wd-frame') : elementAt(path); return element ? { path, ...local(element.getBoundingClientRect()) } : null }).filter(Boolean)) }
    measure()
    const observer = new ResizeObserver(measure)
    if (stage.current) observer.observe(stage.current)
    return () => observer.disconnect()
  }, [selection, view, zoom, tick, text]) // eslint-disable-line

  useEffect(() => { const timer = setTimeout(() => setTick((value) => value + 1), 60); return () => clearTimeout(timer) }, [text, zoom])

  const root = parsed.root
  const node = (path) => valid ? nodeAt(root, path) : null

  function hit(event, ignore = null) {
    const elements = document.elementsFromPoint(event.clientX, event.clientY)
    for (const element of elements) {
      const found = element.closest?.('[data-path]')
      if (!found || !stage.current.contains(found) || (ignore && ignore.contains(found))) continue
      return found.dataset.path
    }
    return surface.current?.contains(event.target) && event.target.closest?.('.wd-frame') ? '' : null
  }

  // Dopasowanie krawędzi do rodzeństwa i marginesu 10 px od krawędzi kontenera — jak linie przyciągania w VS.
  function snapTargets(path) {
    const current = node(path)
    const parent = current?.parent
    if (!parent) return { x: [], y: [] }
    const holder = elementAt(pathOf(parent)) || stage.current.querySelector('.wd-client')
    const container = holder && local(holder.getBoundingClientRect())
    const x = []
    const y = []
    if (container) { x.push(container.x, container.x + 10, container.x + container.w / 2, container.x + container.w - 10, container.x + container.w); y.push(container.y, container.y + 10, container.y + container.h / 2, container.y + container.h - 10, container.y + container.h) }
    for (const sibling of contentChildren(parent)) { if (sibling === current) continue; const element = elementAt(pathOf(sibling)); if (!element) continue; const box = local(element.getBoundingClientRect()); x.push(box.x, box.x + box.w / 2, box.x + box.w); y.push(box.y, box.y + box.h / 2, box.y + box.h) }
    return { x, y }
  }
  function snap(value, edges, targets) {
    let best = null
    for (const edge of edges) for (const target of targets) { const distance = target - (value + edge); if (Math.abs(distance) <= SNAP / zoom && (!best || Math.abs(distance) < Math.abs(best.distance))) best = { distance, target } }
    return best
  }

  function cellAt(gridNode, x, y) {
    const element = elementAt(pathOf(gridNode))
    const box = local(element.getBoundingClientRect())
    const style = getComputedStyle(element)
    const find = (tracks, position, count) => { let start = 0; const sizes = tracks.split(' ').map(parseFloat).filter(Number.isFinite); for (let index = 0; index < count; index += 1) { const size = sizes[index] || 0; if (position < start + size || index === count - 1) return { index, start }; start += size } return { index: 0, start: 0 } }
    const count = (name) => Math.max(1, gridNode.children.find((child) => child.local === `Grid.${name}`)?.children.length || 0)
    const column = find(style.gridTemplateColumns, x - box.x, count('ColumnDefinitions'))
    const row = find(style.gridTemplateRows, y - box.y, count('RowDefinitions'))
    return { row: row.index, column: column.index, x: box.x + column.start, y: box.y + row.start, rows: count('RowDefinitions'), columns: count('ColumnDefinitions') }
  }

  // Atrybuty ustawiające element w punkcie (x, y) kontenera.
  function placement(container, x, y, size = null, current = null) {
    const type = container.local
    if (type === 'Canvas') { const box = local(elementAt(pathOf(container)).getBoundingClientRect()); return { 'Canvas.Left': round(x - box.x), 'Canvas.Top': round(y - box.y) } }
    if (type === 'Grid') {
      const cell = cellAt(container, x + (size ? Math.min(size.w / 2, 20) : 1), y + (size ? Math.min(size.h / 2, 12) : 1))
      const right = attr(current, 'HorizontalAlignment') === 'Right'
      const bottom = attr(current, 'VerticalAlignment') === 'Bottom'
      const element = elementAt(pathOf(container))
      const box = local(element.getBoundingClientRect())
      const keep = cell.columns === 1 && cell.rows === 1
      return { HorizontalAlignment: right && keep ? 'Right' : 'Left', VerticalAlignment: bottom && keep ? 'Bottom' : 'Top', Margin: `${right && keep ? 0 : round(x - cell.x)},${bottom && keep ? 0 : round(y - cell.y)},${right && keep && size ? round(box.x + box.w - x - size.w) : 0},${bottom && keep && size ? round(box.y + box.h - y - size.h) : 0}`, 'Grid.Row': cell.row || null, 'Grid.Column': cell.column || null }
    }
    return {}
  }

  function insertionIndex(container, x, y, skip = null) {
    const horizontal = attr(container, 'Orientation') === 'Horizontal' || (container.local === 'WrapPanel' && attr(container, 'Orientation') !== 'Vertical')
    for (const child of contentChildren(container)) {
      if (child === skip) continue
      const element = elementAt(pathOf(child))
      if (!element) continue
      const box = local(element.getBoundingClientRect())
      if (horizontal ? (container.local === 'WrapPanel' && y < box.y) || (x < box.x + box.w / 2 && y < box.y + box.h) : y < box.y + box.h / 2) return child
    }
    return null
  }

  function down(event) {
    if (event.target.closest('.wd-handle, .wd-ui')) return
    surface.current.focus({ preventScroll: true })
    const path = hit(event)
    event.preventDefault()
    if (path === null) { onSelect([]); return }
    let target = node(path)
    while (target && !isSelectable(target)) target = target.parent
    if (!target) return
    const chosen = pathOf(target)
    const additive = event.ctrlKey || event.shiftKey
    if (additive) onSelect(selection.includes(chosen) ? selection.filter((entry) => entry !== chosen) : [...selection.filter((entry) => entry !== ''), chosen])
    else if (!selection.includes(chosen)) onSelect([chosen])
    if (event.button !== 0 || additive || !valid || chosen === '') return
    const moving = selection.includes(chosen) && selection.length > 1 ? selection : [chosen]
    gesture.current = { kind: 'move', paths: moving, path: chosen, x: event.clientX, y: event.clientY, pointer: event.pointerId, single: selection.includes(chosen) ? chosen : null }
    surface.current.setPointerCapture(event.pointerId)
  }

  function resizeStart(event, side, path) {
    event.preventDefault()
    event.stopPropagation()
    const element = path === '' ? stage.current.querySelector('.wd-frame') : elementAt(path)
    gesture.current = { kind: 'resize', side, path, x: event.clientX, y: event.clientY, box: local(element.getBoundingClientRect()), targets: snapTargets(path), active: true }
    surface.current.setPointerCapture(event.pointerId)
  }

  function move(event) {
    const state = gesture.current
    if (!state) return
    const dx = (event.clientX - state.x) / zoom
    const dy = (event.clientY - state.y) / zoom
    if (state.kind === 'resize') {
      let { x, y, w, h } = state.box
      if (state.side.includes('e')) w += dx
      if (state.side.includes('s')) h += dy
      if (state.side.includes('w')) { x += dx; w -= dx }
      if (state.side.includes('n')) { y += dy; h -= dy }
      const lines = []
      if (showSnap && !event.altKey && state.path !== '') {
        if (/[ew]/.test(state.side)) { const edge = state.side.includes('e') ? x + w : x; const found = snap(edge, [0], state.targets.x); if (found) { if (state.side.includes('e')) w += found.distance; else { x += found.distance; w -= found.distance } lines.push({ x: found.target }) } }
        if (/[ns]/.test(state.side)) { const edge = state.side.includes('s') ? y + h : y; const found = snap(edge, [0], state.targets.y); if (found) { if (state.side.includes('s')) h += found.distance; else { y += found.distance; h -= found.distance } lines.push({ y: found.target }) } }
      }
      state.result = { x: round(x), y: round(y), w: Math.max(1, round(w)), h: Math.max(1, round(h)) }
      setGuides(lines)
      setLive({ path: state.path, ...state.result })
      return
    }
    if (!state.active) {
      if (Math.hypot(event.clientX - state.x, event.clientY - state.y) < 4) return
      state.active = true
      state.element = elementAt(state.path)
      state.box = local(state.element.getBoundingClientRect())
      state.targets = snapTargets(state.path)
    }
    let x = state.box.x + dx
    let y = state.box.y + dy
    const over = hit(event, state.element)
    const container = over !== null ? containerFor(node(over)) : null
    state.container = container && !isInside(container, node(state.path)) ? container : null
    const flow = state.container && ['StackPanel', 'WrapPanel', 'UniformGrid', 'DockPanel'].includes(state.container.local)
    const lines = []
    if (showSnap && !event.altKey && !flow) {
      const horizontal = snap(x, [0, state.box.w / 2, state.box.w], state.targets.x)
      const vertical = snap(y, [0, state.box.h / 2, state.box.h], state.targets.y)
      if (horizontal) { x += horizontal.distance; lines.push({ x: horizontal.target }) }
      if (vertical) { y += vertical.distance; lines.push({ y: vertical.target }) }
    }
    state.result = { x, y, pointerX: local({ left: event.clientX, top: event.clientY, width: 0, height: 0 }).x, pointerY: local({ left: event.clientX, top: event.clientY, width: 0, height: 0 }).y }
    for (const path of state.paths) { const element = elementAt(path); if (element) { element.style.translate = `${x - state.box.x}px ${y - state.box.y}px`; element.style.opacity = '.75' } }
    setGuides(lines)
    setLive({ path: state.path, x: round(x), y: round(y), w: state.box.w, h: state.box.h })
    setDropBox(state.container && state.container !== node(state.path)?.parent ? local((elementAt(pathOf(state.container)) || stage.current).getBoundingClientRect()) : null)
  }

  const isInside = (candidate, ancestor) => { for (let current = candidate; current; current = current.parent) if (current === ancestor) return true; return false }

  function up(event) {
    const state = gesture.current
    gesture.current = null
    setGuides([])
    setLive(null)
    setDropBox(null)
    if (!state) return
    if (surface.current.hasPointerCapture?.(event.pointerId)) surface.current.releasePointerCapture(event.pointerId)
    if (state.kind === 'move') for (const path of state.paths) { const element = elementAt(path); if (element) { element.style.translate = ''; element.style.opacity = '' } }
    if (!state.active) { if (state.single && selection.length > 1) onSelect([state.single]); return }
    if (!state.result || !valid) return
    const current = node(state.path)
    if (!current) return
    if (state.kind === 'resize') { commitResize(state, current); return }
    const { container, result, box } = state
    if (!container) return
    if (state.paths.length > 1) {
      // Wiele kontrolek przesuwamy o ten sam wektor w ramach ich kontenerów.
      const edits = state.paths.flatMap((path) => { const item = node(path); const element = elementAt(path); if (!item?.parent || !element) return []; const own = local(element.getBoundingClientRect()); return attributeEdits(text, item, placement(item.parent, own.x + result.x - box.x, own.y + result.y - box.y, own, item)) })
      onEdit(edits)
      return
    }
    const flow = ['StackPanel', 'WrapPanel', 'UniformGrid', 'DockPanel'].includes(container.local)
    if (container === current.parent && !flow) { onEdit(attributeEdits(text, current, placement(container, result.x, result.y, box, current))); return }
    const before = flow ? insertionIndex(container, result.pointerX, result.pointerY, current) : null
    if (container === current.parent) { const list = contentChildren(container); const index = list.indexOf(current); if (before === list[index + 1] || (!before && index === list.length - 1)) return }
    const cleared = container === current.parent ? {} : { ...Object.fromEntries(PLACEMENT.map((name) => [name, null])), ...(flow ? { Margin: null, HorizontalAlignment: null, VerticalAlignment: null } : {}) }
    const snippet = snippetWith(sourceOf(text, current), { ...cleared, ...(flow ? {} : placement(container, result.x, result.y, box)) })
    const insert = insertEdit(text, container, snippet, before)
    onEdit([...removeEdit(text, current), ...insert], (next) => findInserted(next, snippet, container, before))
  }

  function findInserted(next, snippet) { const trimmed = snippet.split('\n')[0].trim(); const found = []; const visit = (item) => { if (next.text.slice(item.start, item.start + trimmed.length) === trimmed) found.push(item); item.children.forEach(visit) }; if (next.root) visit(next.root); return found.length ? [pathOf(found.at(-1))] : [] }

  function commitResize(state, current) {
    const { result, box, side, path } = state
    const values = {}
    if (/[ew]/.test(side)) values.Width = result.w
    if (/[ns]/.test(side)) values.Height = result.h
    if (path === '') { const frame = current.local === 'Window' && attr(current, 'WindowStyle') !== 'None'; if (values.Width) values.Width += frame ? 14 : 0; if (values.Height) values.Height += frame ? 7 : 0; onEdit(attributeEdits(text, current, values)); return }
    const parent = current.parent
    if (parent?.local === 'Canvas') { if (side.includes('w')) values['Canvas.Left'] = round(Number(attr(current, 'Canvas.Left') || 0) + result.x - box.x); if (side.includes('n')) values['Canvas.Top'] = round(Number(attr(current, 'Canvas.Top') || 0) + result.y - box.y) } else if (parent?.local === 'Grid') {
      const horizontal = attr(current, 'HorizontalAlignment') || 'Stretch'
      const vertical = attr(current, 'VerticalAlignment') || 'Stretch'
      const margin = thicknessOf(attr(current, 'Margin'))
      const cell = cellAt(parent, box.x + 1, box.y + 1)
      let changed = false
      if (/[ew]/.test(side) && horizontal !== 'Right' && horizontal !== 'Center') { if (horizontal === 'Stretch') values.HorizontalAlignment = 'Left'; if (side.includes('w') || horizontal === 'Stretch') { margin[0] = round(result.x - cell.x); if (horizontal === 'Stretch') margin[2] = 0; changed = true } }
      if (/[ns]/.test(side) && vertical !== 'Bottom' && vertical !== 'Center') { if (vertical === 'Stretch') values.VerticalAlignment = 'Top'; if (side.includes('n') || vertical === 'Stretch') { margin[1] = round(result.y - cell.y); if (vertical === 'Stretch') margin[3] = 0; changed = true } }
      if (changed) values.Margin = margin.join(',')
    }
    onEdit(attributeEdits(text, current, values))
  }

  function dragOver(event) {
    if (!event.dataTransfer.types.includes('application/x-wpf-control')) return
    event.preventDefault()
    event.dataTransfer.dropEffect = 'copy'
    const path = hit(event)
    const container = path !== null && valid ? containerFor(node(path)) : null
    setDropBox(container ? local((elementAt(pathOf(container)) || stage.current).getBoundingClientRect()) : null)
  }
  function drop(event) {
    const type = event.dataTransfer.getData('application/x-wpf-control')
    setDropBox(null)
    if (!type) return
    event.preventDefault()
    const path = hit(event)
    const container = path !== null && valid ? containerFor(node(path)) : null
    if (!container) return
    const point = local({ left: event.clientX, top: event.clientY, width: 0, height: 0 })
    onCommand('insert', { type, container, values: placement(container, point.x, point.y), before: ['StackPanel', 'WrapPanel', 'UniformGrid', 'DockPanel'].includes(container.local) ? insertionIndex(container, point.x, point.y) : null })
  }

  function keys(event) {
    const control = event.ctrlKey || event.metaKey
    const key = event.key?.toLowerCase()
    const arrow = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key]
    const command = event.key === 'Delete' ? 'delete' : control && { c: 'copy', x: 'cut', v: 'paste', z: event.shiftKey ? 'redo' : 'undo', y: 'redo', d: 'duplicate', a: 'selectAll' }[key]
    if (command) { event.preventDefault(); event.stopPropagation(); onCommand(command); return }
    if (event.key === 'Escape') { if (gesture.current) { const { paths = [] } = gesture.current; for (const path of paths) { const element = elementAt(path); if (element) { element.style.translate = ''; element.style.opacity = '' } } gesture.current = null; setLive(null); setGuides([]); setDropBox(null) } else if (selection.length) { const parent = node(selection[0])?.parent; let target = parent; while (target && !isSelectable(target)) target = target.parent; onSelect(target ? [pathOf(target)] : []) } return }
    if (event.key === 'Enter' && selection.length === 1) { onOpenEvent(selection[0]); return }
    if (!arrow || !selection.length || !valid) return
    event.preventDefault()
    const step = event.shiftKey ? 10 : 1
    const edits = selection.flatMap((path) => {
      const current = node(path)
      if (!current?.parent) return []
      if (current.parent.local === 'Canvas') return attributeEdits(text, current, { 'Canvas.Left': Number(attr(current, 'Canvas.Left') || 0) + arrow[0] * step, 'Canvas.Top': Number(attr(current, 'Canvas.Top') || 0) + arrow[1] * step })
      const margin = thicknessOf(attr(current, 'Margin'))
      if (attr(current, 'HorizontalAlignment') === 'Right') margin[2] -= arrow[0] * step; else margin[0] += arrow[0] * step
      if (attr(current, 'VerticalAlignment') === 'Bottom') margin[3] -= arrow[1] * step; else margin[1] += arrow[1] * step
      return attributeEdits(text, current, { Margin: margin.join(',') })
    })
    onEdit(edits)
  }

  const windowRoot = view?.root
  const size = (name, fallback) => { const value = windowRoot?.value(name); const number = value?.v ?? value; return Number.isFinite(number) ? number : fallback }
  const isWindow = windowRoot?.type === 'Window'
  const bare = isWindow && windowRoot.path === null
  const chrome = isWindow && windowRoot.value('WindowStyle')?.name !== 'None'
  const width = windowRoot ? size('Width', isWindow ? (bare ? 520 : 800) : undefined) : 0
  const height = windowRoot ? size('Height', isWindow ? (bare ? 360 : 450) : undefined) : 0
  const frameBox = live?.path === '' ? live : null
  const grids = boxes.filter((box) => box.path !== '').slice(0, 1).map((box) => node(box.path)).map((item) => item?.local === 'Grid' ? item : item?.parent?.local === 'Grid' ? item.parent : null).filter(Boolean)

  return <div className="wd-surface" ref={surface} tabIndex={0} role="application" aria-label="Projektant okna" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onKeyDown={keys}
    onWheel={(event) => { if (event.ctrlKey) onZoom(event.deltaY < 0 ? 1 : -1) }}
    onDoubleClick={(event) => { const path = hit(event); if (path !== null && valid) { let target = node(path); while (target && !isSelectable(target)) target = target.parent; if (target) onOpenEvent(pathOf(target)) } }}
    onContextMenu={(event) => { event.preventDefault(); onContext(event) }} onDragOver={dragOver} onDragLeave={() => setDropBox(null)} onDrop={drop}>
    {!valid && <div className="wd-ui wd-invalid" role="status">Nieprawidłowy kod XAML{parsed.errors[0] ? ` — wiersz ${parsed.errors[0].line}: ${parsed.errors[0].message}` : ''}{view?.root ? ' Widać ostatnią poprawną wersję.' : ''}</div>}
    {view?.error && <div className="wd-ui wd-empty">{view.error}</div>}
    <div className="wd-zoom" style={{ width: ((width || 300) + 60) * zoom, height: ((height || 200) + 60) * zoom }}>
      <div className="wd-stage" ref={stage} style={{ transform: `scale(${zoom})` }}>
        {windowRoot && <ViewBoundary token={text}>
          {isWindow ? <section className={`wv-window wd-frame ${chrome ? '' : 'wv-no-chrome'}`} style={{ width: frameBox?.w ?? (width - (chrome ? 14 : 0)), height: frameBox?.h ?? (height - (chrome ? 7 : 0)) }}>
            {chrome && <header className="wv-titlebar" data-path={bare ? undefined : ''}><i className="wv-app-icon" /><span>{windowRoot.value('Title') || ''}</span><b>─</b><b>☐</b><b>✕</b></header>}
            <div className="wv-single wv-window-body wd-client"><WindowContent rt={view.runtime} window={windowRoot} /></div>
          </section> : <section className="wd-frame wd-client wv-single wd-control" style={{ width: frameBox?.w ?? width, height: frameBox?.h ?? height }}><El rt={view.runtime} ui={windowRoot} place="cell" extra={{ width: undefined, height: undefined, justifySelf: 'stretch', alignSelf: 'stretch' }} /></section>}
        </ViewBoundary>}
        <div className="wd-overlay">
          {grids.map((grid) => <GridLines key={pathOf(grid)} element={elementAt(pathOf(grid))} local={local} token={`${text}${tick}`} />)}
          {dropBox && <i className="wd-drop" style={{ left: dropBox.x, top: dropBox.y, width: dropBox.w, height: dropBox.h }} />}
          {(live ? [live, ...boxes.filter((box) => box.path !== live.path && gesture.current?.kind !== 'move')] : boxes).map((box, index) => { const item = node(box.path); return <div key={box.path || 'root'} className={`wd-selection ${index ? 'wd-secondary' : ''}`} style={{ left: box.x, top: box.y, width: box.w, height: box.h, '--zoom': 1 / zoom }}>
            {index === 0 && boxes.length === 1 && valid && item && (box.path === '' ? ['e', 's', 'se'] : ['nw', 'n', 'ne', 'e', 'se', 's', 'sw', 'w']).map((side) => <i key={side} className={`wd-handle wd-${side}`} onPointerDown={(event) => resizeStart(event, side, box.path)} />)}
            {index === 0 && live && <span className="wd-label">{`${round(live.w)} × ${round(live.h)}`}</span>}
          </div> })}
          {guides.map((guide, index) => <i key={index} className="wd-guide" style={guide.x !== undefined ? { left: guide.x, top: 0, bottom: 0, width: 1 / zoom } : { top: guide.y, left: 0, right: 0, height: 1 / zoom }} />)}
        </div>
      </div>
    </div>
  </div>
}

function GridLines({ element, local, token }) {
  const [lines, setLines] = useState(null)
  useLayoutEffect(() => {
    if (!element) { setLines(null); return }
    const box = local(element.getBoundingClientRect())
    const style = getComputedStyle(element)
    const offsets = (tracks) => { let sum = 0; return tracks.split(' ').map(parseFloat).filter(Number.isFinite).slice(0, -1).map((size) => { sum += size; return sum }) }
    setLines({ box, columns: offsets(style.gridTemplateColumns), rows: offsets(style.gridTemplateRows) })
  }, [element, token]) // eslint-disable-line
  if (!lines) return null
  return <div className="wd-gridlines" style={{ left: lines.box.x, top: lines.box.y, width: lines.box.w, height: lines.box.h }}>{lines.columns.map((x, index) => <i key={`c${index}`} style={{ left: x, top: 0, bottom: 0, borderLeftWidth: 1 }} />)}{lines.rows.map((y, index) => <i key={`r${index}`} style={{ top: y, left: 0, right: 0, borderTopWidth: 1 }} />)}</div>
}
