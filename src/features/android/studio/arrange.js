// Porządkowanie widoków w ConstraintLayout i LinearLayout: wyrównanie, łańcuchy, środkowanie, rozciąganie i zgadywanie ograniczeń.
// Zasady odpowiadają poleceniom z menu Constrain, Organize, Align, Chains i Center w Android Studio.
import { attrOf, parseXml } from './resources.js'
import { Draft, cleanup, isConstraintLayout, isGuideline, isVerticalGuide, leaveParent, newId, setAttributes } from './designModel.js'
import { applyEdits, nodeAt, pathOf } from '../../wpf/studio/xaml.js'
import { shortTag } from './layoutInfo.js'

const PARENT = 'parent'
const OPPOSITE = { start: 'end', end: 'start', top: 'bottom', bottom: 'top' }
const X = 'tools:layout_editor_absoluteX'
const Y = 'tools:layout_editor_absoluteY'
const BIAS = { x: 'app:layout_constraintHorizontal_bias', y: 'app:layout_constraintVertical_bias' }
const AXES = { x: { at: 'x', size: 'w', low: 'start', high: 'end', place: X, dim: 'android:layout_width', bias: BIAS.x }, y: { at: 'y', size: 'h', low: 'top', high: 'bottom', place: Y, dim: 'android:layout_height', bias: BIAS.y } }
const isLine = (widget) => isGuideline(widget.node) || shortTag(widget.node.name) === 'Barrier'
const dp = (value) => `${Math.trunc(value)}dp`

// widgets: [{ path, node, x, y, w, h, base }] w układzie rodzica; parent: { w, h }.
export class Scene {
  constructor(text, parent, widgets) { this.text = text; this.parent = parent; this.widgets = widgets; this.drafts = new Map() }
  draft(widget) { if (!this.drafts.has(widget)) this.drafts.set(widget, new Draft(widget.node, widget)); return this.drafts.get(widget) }
  // Połączenie wymaga id, więc widok bez id dostaje je w tej chwili.
  id(widget) {
    if (widget === PARENT) return PARENT
    const own = /\/([\w.]+)$/.exec(this.draft(widget).get('android:id') || '')?.[1]
    if (own) return own
    const id = newId(this.text, widget.node.name, attrOf(widget.node, 'android:inputType'))
    this.text += ` @+id/${id}`
    this.draft(widget).set('android:id', `@+id/${id}`)
    return id
  }
  find(id) { return id === PARENT ? PARENT : this.widgets.find((widget) => /\/([\w.]+)$/.exec(this.draft(widget).get('android:id') || '')?.[1] === id) || null }
  connect(widget, side, target, edge = side, margin = 0) { const draft = this.draft(widget); if (side === 'baseline') draft.unlink('top').unlink('bottom'); else if (side === 'top' || side === 'bottom') draft.unlink('baseline'); draft.connect(side, this.id(target), edge); if (margin > 0) draft.setMargin(side, margin) }
  place(widget, axis, value) { const { at, place } = AXES[axis]; if (value > 0) this.draft(widget).set(place, dp(value)); widget[at] = Math.trunc(value) }
  resize(widget, axis, value) { const { size, dim } = AXES[axis]; if (value > 0) this.draft(widget).set(dim, dp(value)); widget[size] = Math.trunc(value) }
  changes() { const result = new Map(); for (const [widget, draft] of this.drafts) { const values = cleanup(draft).values; if (Object.keys(values).length) result.set(widget.path, values) } return result }
}
const bounds = (widget, parent) => isLine(widget) ? isVerticalGuide(widget.node) ? { x: widget.x, y: 0, w: 0, h: parent.h } : { x: 0, y: widget.y, w: parent.w, h: 0 } : widget
const meets = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h
// Najbliższy widok w podanym kierunku, a gdy nic tam nie stoi — rodzic.
export function nearest(scene, region, side) {
  const { parent } = scene
  const zone = { top: { x: region.x + 1, y: 0, w: region.w - 2, h: region.y }, bottom: { x: region.x + 1, y: region.y + region.h + 1, w: region.w - 2, h: parent.h - region.y - region.h - 1 }, start: { x: 0, y: region.y + 1, w: region.x, h: region.h - 2 }, end: { x: region.x + region.w + 1, y: region.y + 1, w: parent.w - region.x - region.w - 1, h: region.h - 2 } }[side]
  let best = null
  for (const widget of scene.widgets) {
    if (isLine(widget) && isVerticalGuide(widget.node) !== (side === 'start' || side === 'end')) continue
    const own = bounds(widget, parent)
    const box = { ...own, w: own.w || 1, h: own.h || 1 }
    if (!meets(box, zone)) continue
    const gap = { top: region.y - own.y - own.h, bottom: own.y - region.y - region.h, start: region.x - own.x - own.w, end: own.x - region.x - region.w }[side]
    if (!best || Math.abs(gap) < Math.abs(best.gap)) best = { widget, gap }
  }
  if (best) return best
  return { widget: PARENT, gap: { top: region.y, bottom: parent.h - region.y - region.h, start: region.x, end: parent.w - region.x - region.w }[side] }
}
const edgeTo = (side, target) => target === PARENT ? side : OPPOSITE[side]
const rootDistance = (widget, parent) => Math.min(widget.x, parent.w - widget.x - widget.w, widget.y, parent.h - widget.y - widget.h)
const edgeAt = (box, edge, parent) => box === PARENT ? { start: 0, top: 0, end: parent.w, bottom: parent.h }[edge] : { start: box.x, end: box.x + box.w, top: box.y, bottom: box.y + box.h }[edge]
// Odległość boku widoku od krawędzi celu, zapisywana jako margines.
const distance = (widget, side, target, edge, parent) => { const own = edgeAt(widget, side, parent); const to = edgeAt(target, edge, parent); return side === 'start' || side === 'top' ? own - to : to - own }

// Czy widok należy do łańcucha: sąsiedzi wskazują na siebie nawzajem.
const mutual = (scene, widget, side) => { const link = scene.draft(widget).link(side); if (!link || link.edge !== OPPOSITE[side]) return null; const other = scene.find(link.target); if (!other || other === PARENT) return null; const back = scene.draft(other).link(OPPOSITE[side]); return back && back.edge === side && scene.find(back.target) === widget ? other : null }
export const inChain = (scene, widget, axis) => { const { low, high } = AXES[axis]; return Boolean(mutual(scene, widget, low) || mutual(scene, widget, high)) }
export function chainOf(scene, widget, axis) { const { low, high } = AXES[axis]; const seen = new Set([widget]); let head = widget; for (let next = mutual(scene, head, low); next && !seen.has(next); next = mutual(scene, head, low)) { head = next; seen.add(next) } const list = [head]; for (let next = mutual(scene, head, high); next && !list.includes(next); next = mutual(scene, next, high)) list.push(next); return list }
// Ustawia połączenia całego łańcucha w podanej kolejności. ends to miejsca zaczepienia jego końców.
function relink(scene, list, axis, ends) {
  const { low, high } = AXES[axis]
  list.forEach((widget, index) => {
    const before = list[index - 1]
    const after = list[index + 1]
    if (before) scene.connect(widget, low, before, high); else if (ends.first) scene.connect(widget, low, ends.first.target, ends.first.edge)
    if (after) scene.connect(widget, high, after, low); else if (ends.last) scene.connect(widget, high, ends.last.target, ends.last.edge)
  })
}
const endsOf = (scene, list, axis) => { const { low, high } = AXES[axis]; const read = (widget, side) => { const link = scene.draft(widget).link(side); return link ? { target: scene.find(link.target) || PARENT, edge: link.edge } : null }; return { first: read(list[0], low), last: read(list.at(-1), high) } }
const styleName = (axis) => axis === 'x' ? 'app:layout_constraintHorizontal_chainStyle' : 'app:layout_constraintVertical_chainStyle'
function moveStyle(scene, before, after, axis) { const name = styleName(axis); const [old] = before; const [head] = after; if (!head || old === head) return; const style = scene.draft(old).get(name); if (style) { scene.draft(old).set(name, null); scene.draft(head).set(name, style) } }

export const chainStyle = (scene, widget, axis) => scene.draft(chainOf(scene, widget, axis)[0]).get(styleName(axis)) || 'spread'
const ALIGN = { left: ['x', 'low'], right: ['x', 'high'], centerX: ['x', 'mid'], top: ['y', 'low'], bottom: ['y', 'high'], centerY: ['y', 'mid'] }
const cross = (a, b, axis) => { const other = axis === 'x' ? AXES.y : AXES.x; return Math.max(a[other.at], b[other.at]) < Math.min(a[other.at] + a[other.size], b[other.at] + b[other.size]) }

export function arrange(scene, action, selected, option = null) {
  const { parent } = scene
  const picked = [...selected]
  const [first] = picked
  const along = (axis) => { const { at } = AXES[axis]; return [...picked].sort((a, b) => a[at] - b[at]) }
  if (ALIGN[action]) {
    const [axis, way] = ALIGN[action]
    const { at, size, low, high } = AXES[axis]
    const list = along(axis === 'x' ? 'y' : 'x')
    if (rootDistance(list[0], parent) > rootDistance(list.at(-1), parent)) list.reverse()
    const value = way === 'low' ? Math.min(...list.map((widget) => widget[at])) : way === 'high' ? Math.max(...list.map((widget) => widget[at] + widget[size])) : list.reduce((sum, widget) => sum + widget[at] + widget[size] / 2, 0) / list.length
    if (way !== 'mid') {
      const side = way === 'low' ? low : high
      // Ponowne wyrównanie w tę samą stronę odwraca kierunek połączeń.
      if (list.slice(1).every((widget) => scene.draft(widget).has(side) && !scene.draft(widget).has(OPPOSITE[side]))) list.reverse()
      const link = scene.draft(list[0]).link(side)
      if (link && list.includes(scene.find(link.target))) scene.draft(list[0]).unlink(side)
    }
    list.forEach((widget, index) => {
      scene.place(widget, axis, way === 'low' ? value : way === 'high' ? value - widget[size] : value - widget[size] / 2)
      const before = list[index - 1]
      if (!before) return
      if (way === 'mid') { scene.connect(widget, low, before, low); scene.connect(widget, high, before, high) } else { const side = way === 'low' ? low : high; scene.draft(widget).unlink(OPPOSITE[side]); scene.connect(widget, side, before, side) }
    })
  } else if (action === 'baseline') {
    const list = along('x')
    const bound = (widget) => ['top', 'bottom', 'baseline'].some((side) => scene.draft(widget).has(side))
    const fixed = list.filter(bound)
    if (!fixed.length) { const value = list.reduce((sum, widget) => sum + widget.y + widget.base, 0) / list.length; list.forEach((widget, index) => { scene.place(widget, 'y', value - widget.base); if (index) scene.connect(widget, 'baseline', list[index - 1]) }) } else {
      const loose = list.filter((widget) => !fixed.includes(widget))
      while (loose.length) { let best = null; for (const from of loose) for (const to of fixed) { const gap = Math.min(Math.abs(to.x - from.x), Math.abs(to.x - from.x - from.w), Math.abs(to.x + to.w - from.x - from.w), Math.abs(to.x + to.w - from.x)); if (!best || gap < best.gap) best = { gap, from, to } } scene.connect(best.from, 'baseline', best.to); fixed.push(best.from); loose.splice(loose.indexOf(best.from), 1) }
    }
  } else if (action === 'packX' || action === 'packY' || action === 'distributeX' || action === 'distributeY') {
    const axis = action.at(-1).toLowerCase()
    const { at, size, low, high } = AXES[axis]
    const list = along(axis)
    const start = Math.min(...list.map((widget) => widget[at]))
    if (action.startsWith('pack')) { for (const widget of list) scene.place(widget, axis, Math.max(start, widget[at] - nearest(scene, widget, low).gap + (scene.margin || 0))); return }
    const end = Math.max(...list.map((widget) => widget[at] + widget[size]))
    const room = end - start - list.reduce((sum, widget) => sum + widget[size], 0)
    const reverse = rootDistance(list[0], parent) > rootDistance(list.at(-1), parent)
    let used = start
    for (let index = 1; index < list.length; index += 1) {
      const before = list[index - 1]
      const previous = before[at]
      used += before[size]
      const position = Math.trunc(used + room * index / (list.length - 1))
      scene.place(list[index], axis, position)
      if (reverse) scene.connect(before, high, list[index], low, position - previous - before[size]); else scene.connect(list[index], low, before, high, position - previous - before[size])
    }
  } else if (action === 'expandX' || action === 'expandY') {
    const axis = action.at(-1).toLowerCase()
    const { at, size, low, high } = AXES[axis]
    const margin = Math.max(1, scene.margin || 0)
    const region = { x: Math.min(...picked.map((widget) => widget.x)), y: Math.min(...picked.map((widget) => widget.y)) }
    region.w = Math.max(...picked.map((widget) => widget.x + widget.w)) - region.x
    region.h = Math.max(...picked.map((widget) => widget.y + widget.h)) - region.y
    const before = nearest(scene, region, low).gap
    const from = region[at] - before
    const room = region[size] + before + nearest(scene, region, high).gap
    const rest = [...picked]
    while (rest.length) {
      const head = rest.shift()
      const row = [head, ...rest.filter((widget) => cross(head, widget, axis))].sort((a, b) => a[at] - b[at])
      for (const widget of row) if (rest.includes(widget)) rest.splice(rest.indexOf(widget), 1)
      const total = room - (row.length - 1) * margin - 2 * margin
      row.forEach((widget, index) => { const begin = margin * index + Math.trunc(index * total / row.length); const stop = margin * index + Math.trunc(total * (index + 1) / row.length); scene.place(widget, axis, begin + from + margin); scene.resize(widget, axis, stop - begin) })
    }
  } else if (action === 'centerX' || action === 'centerY' || action === 'middleX' || action === 'middleY' || action === 'parentX' || action === 'parentY') {
    const axis = action.at(-1).toLowerCase()
    const { low, high, size, bias } = AXES[axis]
    for (const widget of picked) {
      const inParent = action.startsWith('parent')
      const before = inParent ? PARENT : nearest(scene, widget, low).widget
      const after = inParent ? PARENT : nearest(scene, widget, high).widget
      if (inParent) scene.place(widget, axis, (parent[size] - widget[size]) / 2)
      scene.draft(widget).clear(bias).setMargin(low, null).setMargin(high, null)
      scene.connect(widget, low, before, edgeTo(low, before))
      scene.connect(widget, high, after, edgeTo(high, after))
    }
  } else if (action === 'chainX' || action === 'chainY') {
    const axis = action.at(-1).toLowerCase()
    const { low, high } = AXES[axis]
    const list = along(axis)
    const before = nearest(scene, list[0], low).widget
    const after = nearest(scene, list.at(-1), high).widget
    for (const widget of list) scene.draft(widget).clear(AXES[axis].bias)
    relink(scene, list, axis, { first: { target: before, edge: edgeTo(low, before) }, last: { target: after, edge: edgeTo(high, after) } })
  } else if (/^chain(Remove|Back|Forward)[XY]$/.test(action)) {
    const axis = action.at(-1).toLowerCase()
    const list = chainOf(scene, first, axis)
    const ends = endsOf(scene, list, axis)
    const index = list.indexOf(first)
    const next = list.filter((widget) => widget !== first)
    if (action.startsWith('chainRemove')) { scene.draft(first).unlink(AXES[axis].low).unlink(AXES[axis].high); if (next.length === 1) { const { low, high } = AXES[axis]; scene.draft(next[0]).unlink(low).unlink(high) } } else next.splice(index + (action.startsWith('chainBack') ? -1 : 1), 0, first)
    moveStyle(scene, list, next, axis)
    relink(scene, next, axis, ends)
  } else if (action === 'insertX' || action === 'insertY') {
    const axis = action.at(-1).toLowerCase()
    const { at, size } = AXES[axis]
    const close = nearChain(scene, first, axis)
    if (!close) return
    const list = chainOf(scene, close, axis)
    const ends = endsOf(scene, list, axis)
    const next = [...list]
    next.splice(list.indexOf(close) + (first[at] + first[size] / 2 > close[at] + close[size] / 2 ? 1 : 0), 0, first)
    moveStyle(scene, list, next, axis)
    relink(scene, next, axis, ends)
  } else if (action === 'styleX' || action === 'styleY') { const axis = action.at(-1).toLowerCase(); scene.draft(chainOf(scene, first, axis)[0]).set(styleName(axis), option) } else if (action === 'link') {
    // option: { side, edge, to } — polecenia z menu Constrain.
    const target = option.to || PARENT
    if (option.side === 'baseline') scene.connect(first, 'baseline', target); else scene.connect(option.from || first, option.side, target, option.edge, distance(option.from || first, option.side, target, option.edge, parent))
  } else if (action === 'attach') {
    // Plus w kwadracie ograniczeń: łączy z najbliższym widokiem i zachowuje odległość.
    const { widget, gap } = nearest(scene, first, option)
    scene.connect(first, option, widget, edgeTo(option, widget), gap)
  } else if (action === 'infer') infer(scene, picked.length ? picked : scene.widgets)
}
export function nearChain(scene, widget, axis) { let best = null; for (const other of scene.widgets) { if (other === widget || isLine(other) || !inChain(scene, other, axis)) continue; const gap = Math.hypot(other.x + other.w / 2 - widget.x - widget.w / 2, other.y + other.h / 2 - widget.y - widget.h / 2); if (!best || gap < best.gap) best = { gap, other } } return best && best.gap < 400 ? best.other : null }
// Czy połączenie zamknęłoby koło (A → B → A w tej samej osi).
export function wouldLoop(scene, from, side, to) { if (to === PARENT) return false; const sides = side === 'start' || side === 'end' ? ['start', 'end'] : ['top', 'bottom', 'baseline']; const seen = new Set(); const visit = (widget) => { if (widget === from) return true; if (!widget || widget === PARENT || seen.has(widget)) return false; seen.add(widget); return sides.some((entry) => { const link = scene.draft(widget).link(entry); return link && visit(scene.find(link.target)) }) }; return visit(to) }

// Infer Constraints: widoki bez połączeń w danej osi dostają ograniczenia wynikające z ich położenia.
function infer(scene, list) {
  const { parent } = scene
  for (const axis of ['y', 'x']) {
    const { at, size, low, high } = AXES[axis]
    const loose = list.filter((widget) => !isLine(widget) && !scene.draft(widget).has(low) && !scene.draft(widget).has(high) && !(axis === 'y' && scene.draft(widget).has('baseline'))).sort((a, b) => a[at] - b[at])
    const ready = new Set(scene.widgets.filter((widget) => !loose.includes(widget)))
    for (const widget of loose) {
      const middle = widget[at] + widget[size] / 2
      const row = [...ready].filter((other) => !isLine(other) && other !== widget)
      const twin = row.find((other) => axis === 'y' && cross(widget, other, 'x') && other.base > 0 && widget.base > 0 && Math.abs(other.y + other.base - widget.y - widget.base) <= 4 && !wouldLoop(scene, widget, 'baseline', other))
      const before = nearest(scene, widget, low)
      const after = nearest(scene, widget, high)
      if (twin) scene.connect(widget, 'baseline', twin)
      else if (widget[size] > parent[size] * 0.6 || (Math.abs(middle - parent[size] / 2) <= 8 && before.widget === PARENT && after.widget === PARENT)) { const same = Math.abs(before.gap - after.gap) <= 16; scene.connect(widget, low, PARENT, low, widget[size] > parent[size] * 0.6 ? Math.trunc(widget[at]) : 0); scene.connect(widget, high, PARENT, high, widget[size] > parent[size] * 0.6 ? Math.trunc(parent[size] - widget[at] - widget[size]) : 0); if (widget[size] > parent[size] * 0.6 && same) scene.draft(widget).set(AXES[axis].dim, '0dp') } else {
        const twinMiddle = row.find((other) => Math.abs(other[at] + other[size] / 2 - middle) <= 2 && !wouldLoop(scene, widget, low, other))
        const twinLow = row.find((other) => Math.abs(other[at] - widget[at]) <= 2 && !wouldLoop(scene, widget, low, other))
        const aside = before.widget !== PARENT && before.gap >= 0 && ready.has(before.widget) && !wouldLoop(scene, widget, low, before.widget)
        if (aside) scene.connect(widget, low, before.widget, isLine(before.widget) ? low : high, before.gap)
        else if (twinMiddle) { scene.connect(widget, low, twinMiddle, low); scene.connect(widget, high, twinMiddle, high) } else if (twinLow) scene.connect(widget, low, twinLow, low)
        else if (after.widget === PARENT && after.gap < widget[at]) scene.connect(widget, high, PARENT, high, after.gap)
        else scene.connect(widget, low, PARENT, low, widget[at])
      }
      ready.add(widget)
    }
  }
}

// --- LinearLayout: polecenia paska narzędzi ---
const vertical = (node) => attrOf(node, 'android:orientation') === 'vertical' || /^(RadioGroup|TableLayout)$/.test(shortTag(node.name))
export const isVertical = vertical
export function distributeWeights(container, children) { const sum = Number(attrOf(container, 'android:weightSum')) || 0; const share = sum > 0 ? String(Number((sum / children.length).toFixed(2))) : '1'; const size = vertical(container) ? 'layout_height' : 'layout_width'; return children.map((child) => ({ layout_weight: share, ...(attrOf(child, `android:${size}`) === 'wrap_content' ? { [size]: '0dp' } : {}) })) }
export function clearWeights(container, children) { const size = vertical(container) ? 'layout_height' : 'layout_width'; return children.map((child) => ({ layout_weight: null, ...(attrOf(child, `android:${size}`)?.startsWith('0') ? { [size]: 'wrap_content' } : {}) })) }
export { PARENT, isConstraintLayout }

// Convert … to ConstraintLayout: dzieci zostają na swoich miejscach, a ich położenie opisują ograniczenia.
export function convertToConstraint(text, node, map) {
  const path = pathOf(node)
  const tag = 'androidx.constraintlayout.widget.ConstraintLayout'
  const box = map.box(node)
  const places = map.widgets(node)
  const edits = setAttributes(text, node, { orientation: null, gravity: null, weightSum: null, baselineAligned: null, 'android:columnCount': null, 'android:rowCount': null })
  edits.push({ s: node.nameStart, e: node.nameEnd, text: tag })
  if (!node.selfClosing) { const at = text.lastIndexOf('</', node.end); edits.push({ s: at + 2, e: at + 2 + node.name.length, text: tag }) }
  const rename = edits.find((edit) => edit.s === node.nameStart)
  const glued = edits.find((edit) => edit !== rename && edit.s === node.nameEnd && edit.e === node.nameEnd)
  if (glued) { rename.text += glued.text; edits.splice(edits.indexOf(glued), 1) }
  for (const widget of places) {
    const draft = new Draft(widget.node, widget)
    for (const [name, value] of Object.entries(leaveParent(widget.node, node))) draft.set(name, value)
    draft.clear('android:layout_gravity', 'android:layout_margin', 'android:layout_marginStart', 'android:layout_marginEnd', 'android:layout_marginLeft', 'android:layout_marginRight', 'android:layout_marginTop', 'android:layout_marginBottom', 'android:layout_marginHorizontal', 'android:layout_marginVertical')
    for (const [name, low, high, size] of [['android:layout_width', 'start', 'end', 'w'], ['android:layout_height', 'top', 'bottom', 'h']]) {
      const value = draft.get(name)
      if (value === 'match_parent' || value === 'fill_parent') { const at = size === 'w' ? widget.x : widget.y; draft.set(name, '0dp').connect(low, PARENT).connect(high, PARENT).setMargin(low, at).setMargin(high, Math.max(0, box[size] - at - widget[size])) } else if (/^0(dp|dip|px)?$/.test(value || '')) draft.set(name, `${widget[size]}dp`)
    }
    edits.push(...setAttributes(text, widget.node, cleanup(draft).values))
  }
  const next = applyEdits(text, edits)
  const placed = nodeAt(parseXml(next).root, path)
  const scene = new Scene(next, box, places.map((widget) => { const own = placed.children[node.children.indexOf(widget.node)]; return { ...widget, node: own, path: pathOf(own) } }))
  arrange(scene, 'infer', [])
  return applyEdits(next, [...scene.changes()].flatMap(([at, values]) => setAttributes(next, nodeAt(parseXml(next).root, at), values)))
}
