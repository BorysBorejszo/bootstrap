// Projektant układu: podgląd, zaznaczanie, przesuwanie, zmiana rozmiaru, ograniczenia i upuszczanie widoków z palety.
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { Screen, measureText } from './AndroidView.jsx'
import { DesignHost, MARGIN, SIDES, connect, constraintOf, containerOf, idOf, insertEdit, moveIn, pathOf, views } from './designModel.js'
import { attrOf } from './resources.js'
import { nodeAt, removeEdit, sourceOf } from '../../wpf/studio/xaml.js'

const EDGES = ['start', 'top', 'end', 'bottom']
const point = (box, side) => side === 'start' ? [box.x, box.y + box.h / 2] : side === 'end' ? [box.x + box.w, box.y + box.h / 2] : side === 'top' ? [box.x + box.w / 2, box.y] : [box.x + box.w / 2, box.y + box.h]
const inConstraint = (node) => /ConstraintLayout$/.test(node?.parent?.name || '') && !/(Guideline|Barrier)$/.test(node.name)

export default function Designer({ files, text, parsed, device, landscape, dark, surface, zoom, selection, onSelect, onEdit, onInsert, onContext, onCommand, onHost }) {
  const area = useRef(null)
  const [drag, setDrag] = useState(null)
  const last = useRef(null)
  const valid = Boolean(parsed.root && !parsed.errors.length)
  const resources = useMemo(() => files.filter((file) => !file.name.endsWith('.kt')).map((file) => file.content).join('\0'), [files])
  const host = useMemo(() => {
    if (!valid) return last.current
    const next = new DesignHost(files, { device, landscape, dark, measureText }).load(text)
    if (next.error && last.current && !last.current.error) { last.current.notice = next.error; return last.current }
    last.current = next
    return next
  }, [text, valid, device, landscape, dark, resources]) // eslint-disable-line react-hooks/exhaustive-deps -- pliki Kotlina nie zmieniają podglądu
  useEffect(() => { onHost?.(host) }, [host, onHost])

  const paths = useMemo(() => { const map = new Map(); if (host?.top) for (const view of views(host.top.view)) if (view.n.node) { let node = view.n.node; const parts = []; while (node.parent) { parts.unshift(node.parent.children.indexOf(node)); node = node.parent } map.set(view, parts.join('.')) } return map }, [host])
  const byPath = useMemo(() => new Map([...paths].map(([view, path]) => [path, view])), [paths])
  const top = 24 + (host?.barHeight() || 0)
  // Położenie widoku na ekranie w dp.
  const boxOf = (view) => { if (!view?.n.box) return null; let { x, y } = view.n.box; for (let current = view.n.parent; current; current = current.n.parent) { x += current.n.box.x; y += current.n.box.y } return { x, y: y + top, w: view.n.box.w, h: view.n.box.h } }
  const local = (event) => { const bounds = area.current.getBoundingClientRect(); return [(event.clientX - bounds.left) / zoom, (event.clientY - bounds.top) / zoom] }
  const hit = ([x, y], skip = null) => { let found = null; for (const [view, path] of paths) { if (skip && (path === skip || path.startsWith(`${skip}.`))) continue; const box = boxOf(view); if (box && view.n.visibility !== 'gone' && x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h) found = path } return found }
  const node = (path) => valid && path !== null && path !== undefined ? nodeAt(parsed.root, path) : null
  const selected = selection.map((path) => ({ path, node: node(path), view: byPath.get(path) })).filter((entry) => entry.node && entry.view)
  const [primary] = selected

  const finish = useRef(null)
  useEffect(() => {
    if (!drag) return undefined
    const move = (event) => { const at = local(event); setDrag((current) => current && { ...current, at, moved: current.moved || Math.hypot(at[0] - current.from[0], at[1] - current.from[1]) > 3 }) }
    const up = () => finish.current?.()
    const cancel = (event) => { if (event.key === 'Escape') setDrag(null) }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('keydown', cancel)
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', up); window.removeEventListener('keydown', cancel) }
  }, [Boolean(drag), zoom]) // eslint-disable-line react-hooks/exhaustive-deps -- nasłuch tylko na czas przeciągania
  useLayoutEffect(() => { finish.current = () => { const current = drag; setDrag(null); if (current?.moved) drop(current) } })

  const snap = (value) => Math.round(value / 4) * 4
  function drop({ kind, from, at, path, side }) {
    const own = node(path)
    const view = byPath.get(path)
    if (!own || !view) return
    const dx = at[0] - from[0]
    const dy = at[1] - from[1]
    if (kind === 'size') { const values = {}; if (side.includes('e')) values.layout_width = `${Math.max(4, snap(view.n.box.w + dx))}dp`; if (side.includes('s')) values.layout_height = `${Math.max(4, snap(view.n.box.h + dy))}dp`; onEdit(path, values); return }
    if (kind === 'link') { const target = anchorAt(at, path, side); if (target) { if (target.needId) { onEdit(path, connect(side, target.id, target.edge), { path: target.path, id: target.id }) } else onEdit(path, connect(side, target.id, target.edge)) } return }
    if (kind === 'move' && inConstraint(own)) { onEdit(path, moveIn(own, view, snap(dx), snap(dy))); return }
    if (kind === 'move' && own.parent) moveNode(own, at)
  }
  // W LinearLayout przeciąganie zmienia kolejność, a upuszczenie nad innym kontenerem przenosi widok.
  function moveNode(own, at) {
    const path = pathOf(own)
    const target = containerOf(node(hit(at, path)) || parsed.root)
    if (!target) return
    const view = byPath.get(pathOf(target))
    const column = view.n.orientation === 'vertical' || !view.kinds.has('LinearLayout')
    const before = target.children.find((child) => { if (child === own) return false; const box = boxOf(byPath.get(pathOf(child))); return box && (column ? at[1] < box.y + box.h / 2 : at[0] < box.x + box.w / 2) }) || null
    const snippet = sourceOf(text, own)
    const index = target.children.indexOf(own)
    if (target === own.parent && (before ? target.children.indexOf(before) === index + 1 : index === target.children.length - 1)) return
    onCommand('move', { edits: [...removeEdit(text, own), ...insertEdit(text, target, snippet, before)] })
  }
  // Punkt zaczepienia najbliżej kursora: bok innego widoku albo rodzica.
  function anchorAt(at, path, side) {
    const own = node(path)
    const horizontal = side === 'start' || side === 'end'
    const edges = horizontal ? ['start', 'end'] : ['top', 'bottom']
    let best = null
    const offer = (box, id, extra) => { for (const edge of edges) { const [x, y] = point(box, edge); const distance = extra ? horizontal ? Math.abs(at[0] - x) : Math.abs(at[1] - y) : Math.hypot(at[0] - x, at[1] - y); if (distance < (extra ? 18 : 26) && (!best || distance < best.distance)) best = { distance, id, edge, point: extra ? horizontal ? [x, at[1]] : [at[0], y] : [x, y], ...(extra || {}) } } }
    for (const child of own.parent.children) if (child !== own) { const view = byPath.get(pathOf(child)); const box = boxOf(view); if (box) { const id = idOf(child); offer(box, id || 'widok', id ? null : undefined); if (best && !id && best.id === 'widok') { best.needId = true; best.path = pathOf(child); best.id = `widok${child.parent.children.indexOf(child) + 1}` } } }
    if (!best) offer(boxOf(byPath.get(pathOf(own.parent))), 'parent', {})
    return best
  }

  const down = (event) => {
    if (event.button !== 0 || !host?.top) return
    const at = local(event)
    const path = hit(at)
    if (path === null) { onSelect([]); return }
    if (event.ctrlKey || event.shiftKey) { onSelect(selection.includes(path) ? selection.filter((entry) => entry !== path) : [...selection, path]); return }
    if (!selection.includes(path)) onSelect([path])
    if (node(path)?.parent) setDrag({ kind: 'move', from: at, at, path, moved: false })
  }
  const start = (event, extra) => { event.stopPropagation(); event.preventDefault(); const at = local(event); setDrag({ from: at, at, path: primary.path, moved: false, ...extra }) }
  const over = (event) => { if (event.dataTransfer.types.includes('application/x-android-view')) { event.preventDefault(); event.dataTransfer.dropEffect = 'copy' } }
  const dropItem = (event) => {
    const index = event.dataTransfer.getData('application/x-android-view')
    if (!index) return
    event.preventDefault()
    const at = local(event)
    const container = containerOf(node(hit(at)) || parsed.root)
    if (!container) return
    const view = byPath.get(pathOf(container))
    const box = boxOf(view)
    const column = view.n.orientation === 'vertical'
    const before = view.kinds.has('LinearLayout') ? container.children.find((child) => { const own = boxOf(byPath.get(pathOf(child))); return own && (column ? at[1] < own.y + own.h / 2 : at[0] < own.x + own.w / 2) }) || null : null
    onInsert(index, { container, x: snap(at[0] - box.x), y: snap(at[1] - box.y), before })
  }
  const keys = (event) => {
    const command = { Delete: 'delete', Backspace: 'delete' }[event.key] || ((event.ctrlKey || event.metaKey) && { c: 'copy', x: 'cut', v: 'paste', d: 'duplicate', z: event.shiftKey ? 'redo' : 'undo', y: 'redo', a: 'selectAll' }[event.key.toLowerCase()])
    if (command) { event.preventDefault(); onCommand(command); return }
    const step = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[event.key]
    if (step && primary && inConstraint(primary.node)) { event.preventDefault(); const size = event.shiftKey ? 8 : 1; onEdit(primary.path, moveIn(primary.node, primary.view, step[0] * size, step[1] * size)) }
    if (event.key === 'Escape') onSelect([])
  }

  if (!host?.top) return <div className="as-design-empty"><p>{valid ? `Nie można narysować układu: ${host?.error || ''}` : 'Popraw błędy w XML, żeby zobaczyć podgląd.'}</p></div>
  const { width, height } = host.device
  const offset = drag?.moved && drag.kind === 'move' ? [snap(drag.at[0] - drag.from[0]), snap(drag.at[1] - drag.from[1])] : [0, 0]
  const lines = []
  if (valid) for (const [view, path] of paths) {
    const own = node(path)
    if (!inConstraint(own) || (surface === 'design' && !selection.includes(path))) continue
    const box = boxOf(view)
    for (const side of EDGES) { const link = constraintOf(own, side); if (!link) continue; const other = link.target === 'parent' ? byPath.get(pathOf(own.parent)) : [...paths.keys()].find((entry) => entry.n.idName === link.target); const to = boxOf(other); if (!to) continue; const [x1, y1] = point(box, side); const [tx, ty] = point(to, link.edge); const horizontal = side === 'start' || side === 'end'; const [x2, y2] = link.target === 'parent' || (horizontal ? y1 >= to.y && y1 <= to.y + to.h : x1 >= to.x && x1 <= to.x + to.w) ? horizontal ? [tx, y1] : [x1, ty] : [tx, ty]; const both = constraintOf(own, { start: 'end', end: 'start', top: 'bottom', bottom: 'top' }[side]); lines.push({ key: `${path}-${side}`, x1, y1, x2, y2, spring: Boolean(both), active: selection.includes(path) }) }
  }
  const target = drag?.kind === 'link' && drag.moved ? anchorAt(drag.at, drag.path, drag.side) : null
  const resizing = drag?.kind === 'size' && drag.moved ? drag : null
  const draw = (blueprint) => <div className={`as-surface ${blueprint ? 'as-blueprint' : ''}`} style={{ width: width * zoom, height: height * zoom }}>
    <div ref={blueprint && surface === 'both' ? undefined : area} className="as-surface-inner" style={{ width, height, transform: `scale(${zoom})` }} onPointerDown={blueprint && surface === 'both' ? undefined : down} onDragOver={over} onDrop={dropItem} onContextMenu={(event) => { event.preventDefault(); const path = hit(local(event)); if (path !== null && !selection.includes(path)) onSelect([path]); onContext?.(event) }}>
      <div className="as-static"><Screen app={host} design time="12:00" pathFor={(view) => paths.get(view)} /></div>
      {(blueprint ? [...paths] : []).map(([view, path]) => { const box = boxOf(view); return box && <span key={path} className="as-outline" style={{ left: box.x, top: box.y, width: box.w, height: box.h }}><em>{view.n.children.length ? '' : view.n.text || view.n.idName || view.cls.name}</em></span> })}
      <svg className="as-lines" width={width} height={height}>{lines.map((line) => <g key={line.key} className={line.active ? 'as-active' : ''}><path d={line.spring ? spring(line) : `M${line.x1} ${line.y1}L${line.x2} ${line.y2}`} /><circle cx={line.x2} cy={line.y2} r="3" /></g>)}{drag?.kind === 'link' && drag.moved && (() => { const [x, y] = point(boxOf(byPath.get(drag.path)), drag.side); const [tx, ty] = target?.point || drag.at; return <g className={`as-active ${target ? 'as-hit' : ''}`}><path d={`M${x} ${y}L${tx} ${ty}`} /><circle cx={tx} cy={ty} r="6" /></g> })()}</svg>
      {selected.map(({ path, node: own, view }) => { const box = boxOf(view); if (!box) return null; const first = path === primary.path; const w = resizing && first && resizing.side.includes('e') ? Math.max(4, snap(box.w + resizing.at[0] - resizing.from[0])) : box.w; const h = resizing && first && resizing.side.includes('s') ? Math.max(4, snap(box.h + resizing.at[1] - resizing.from[1])) : box.h; return <div key={path} className={`as-selection ${first ? '' : 'as-secondary'}`} style={{ left: box.x + (first ? offset[0] : 0), top: box.y + (first ? offset[1] : 0), width: w, height: h }}>
        <b style={{ transform: `scale(${1 / zoom})` }}>{idOf(own) || own.name.split('.').at(-1)}{resizing && first ? ` ${w} × ${h}` : ''}</b>
        {first && own.parent && ['e', 's', 'se'].map((side) => <i key={side} className={`as-handle as-handle-${side}`} style={{ scale: 1 / zoom }} onPointerDown={(event) => start(event, { kind: 'size', side })} />)}
        {first && inConstraint(own) && EDGES.map((side) => { const link = constraintOf(own, side); return <button type="button" key={side} tabIndex={-1} className={`as-anchor as-anchor-${side} ${link ? 'as-linked' : ''}`} style={{ scale: 1 / zoom }} title={link ? `${side} → ${link.target} (${link.edge}). Kliknij, aby usunąć` : `Przeciągnij, aby połączyć bok ${side}`} onPointerDown={(event) => start(event, { kind: 'link', side })} onClick={() => { if (link && !drag?.moved) onEdit(path, connect(side, null)) }} /> })}
      </div> })}
    </div>
  </div>
  return <div className="as-canvas" tabIndex={0} onKeyDown={keys} aria-label="Podgląd układu" onPointerDown={(event) => { if (event.target === event.currentTarget) onSelect([]) }}>
    {(surface === 'design' || surface === 'both') && draw(false)}
    {(surface === 'blueprint' || surface === 'both') && draw(true)}
    {host.notice && valid && <p className="as-design-note">{host.notice}</p>}
    {!valid && <p className="as-design-note">XML ma błąd. Widać ostatni poprawny układ.</p>}
  </div>
}
function spring({ x1, y1, x2, y2 }) { const horizontal = Math.abs(x2 - x1) > Math.abs(y2 - y1); const length = horizontal ? x2 - x1 : y2 - y1; const steps = Math.max(2, Math.round(Math.abs(length) / 6)); let path = `M${x1} ${y1}`; for (let index = 1; index < steps; index += 1) { const along = length * index / steps; const side = index % 2 ? 3 : -3; path += horizontal ? `L${x1 + along} ${y1 + side}` : `L${x1 + side} ${y1 + along}` } return `${path}L${x2} ${y2}` }
export { EDGES, MARGIN, SIDES, attrOf }
