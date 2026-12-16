// Mierzenie i układanie widoków według zasad Androida. Wszystkie liczby są w dp.
// Widok: v.n — stan (tekst, rozmiary, dzieci), v.n.lp — parametry układu, v.n.box — wynik { x, y, w, h } względem rodzica.
export const MATCH = -1
export const WRAP = -2
const EXACT = 2
const MOST = 1
const FREE = 0
const clamp = (value, low, high) => Math.max(low, Math.min(high, value))
const is = (view, name) => view.kinds.has(name)
export const G = { LEFT: 3, RIGHT: 5, START: 8388611, END: 8388613, TOP: 48, BOTTOM: 80, CH: 1, CV: 16, CENTER: 17, FILL: 119 }
export const horizontal = (gravity) => { const value = gravity & 7; return value === 5 ? 1 : value === 1 ? 0.5 : 0 }
export const vertical = (gravity) => { const value = gravity & 112; return value === 80 ? 1 : value === 16 ? 0.5 : 0 }

const spec = (mode, size) => ({ mode, size: Math.max(0, size) })
function childSpec(parent, used, size) {
  const room = Math.max(0, parent.size - used)
  if (size >= 0) return spec(EXACT, size)
  if (size === MATCH) return parent.mode === EXACT ? spec(EXACT, room) : parent.mode === MOST ? spec(MOST, room) : spec(FREE, 0)
  return parent.mode === FREE ? spec(FREE, 0) : spec(MOST, room)
}
const resolve = (want, parent) => parent.mode === EXACT ? parent.size : parent.mode === MOST ? Math.min(want, parent.size) : want
const shown = (view) => view.n.visibility !== 'gone'

export class LayoutEngine {
  constructor(text) { this.text = text } // text(tekst, rozmiar, { bold, width, mono, lines }) → { w, h, lines }

  run(root, width, height) { this.measure(root, spec(EXACT, width), spec(EXACT, height)); this.place(root, 0, 0, width, height) }
  place(view, x, y, w, h) { view.n.box = { x, y, w, h }; this.layout(view) }
  margins(view) { const { lp } = view.n; return { l: lp.ml || 0, t: lp.mt || 0, r: lp.mr || 0, b: lp.mb || 0 } }
  pad(view) { return view.n.pad || [0, 0, 0, 0] }

  measure(view, width, height) {
    const { n } = view
    n.specs = [width, height]
    if (n.maxW && width.mode !== EXACT) width = spec(MOST, width.mode === MOST ? Math.min(width.size, n.maxW) : n.maxW)
    const kind = this.kindOf(view)
    const [w, h] = this[kind](view, width, height)
    n.mw = Math.max(resolve(Math.max(w, n.minW || 0), width), 0)
    n.mh = Math.max(resolve(Math.max(h, n.minH || 0), height), 0)
    if (width.mode === EXACT) n.mw = width.size
    if (height.mode === EXACT) n.mh = height.size
  }
  kindOf(view) {
    if (is(view, 'ConstraintLayout')) return 'constraint'
    if (is(view, 'TableLayout')) return 'table'
    if (is(view, 'Toolbar')) return 'toolbar'
    if (is(view, 'NumberPicker') || is(view, 'DatePicker') || is(view, 'TimePicker')) return 'leaf'
    if (is(view, 'TextInputLayout')) return 'inputLayout'
    if (is(view, 'LinearLayout')) return 'linear'
    if (is(view, 'ScrollView') || is(view, 'NestedScrollView')) return 'scroll'
    if (is(view, 'HorizontalScrollView')) return 'scrollX'
    if (is(view, 'RelativeLayout')) return 'relative'
    if (is(view, 'GridLayout')) return 'grid'
    if (is(view, 'RecyclerView') || is(view, 'ListView')) return 'list'
    if (is(view, 'Spinner')) return 'spinner'
    if (is(view, 'ViewGroup')) return 'frame'
    return 'leaf'
  }
  childMeasure(view, width, height, usedW = 0, usedH = 0) { const { lp } = view.n; const m = this.margins(view); this.measure(view, childSpec(width, usedW + m.l + m.r, lp.w), childSpec(height, usedH + m.t + m.b, lp.h)) }

  // --- widoki bez dzieci ---
  leaf(view, width, height) {
    const { n } = view
    const [l, t, r, b] = this.pad(view)
    if (is(view, 'TextView')) {
      const room = width.mode === FREE ? Infinity : Math.max(0, width.size - l - r - (n.icon || 0))
      const shownText = n.text || ''
      const options = { bold: n.bold, mono: n.mono, italic: n.italic, serif: n.serif, spacing: n.letterSpacing || 0, single: n.singleLine, max: n.maxLines }
      const own = this.text(n.caps ? shownText.toUpperCase() : shownText, n.textSize, { ...options, width: room })
      const hint = !shownText && n.hint ? this.text(n.hint, n.textSize, { ...options, width: room }) : null
      const size = hint || own
      const lines = clamp(size.lines, n.minLines || 1, n.maxLines || 999)
      const line = n.textSize * 1.172 * (n.lineMult || 1) + (n.lineExtra || 0)
      n.textBlock = { w: size.w, h: lines * line + n.textSize * 0.155, line, lines }
      let extraW = n.icon || 0
      let extraH = 0
      if (n.compound) for (const side of ['left', 'right']) if (n.compound[side]) extraW += n.compound[side].w + (n.compoundPad || 0)
      if (n.compound) for (const side of ['top', 'bottom']) if (n.compound[side]) extraH += n.compound[side].h + (n.compoundPad || 0)
      n.base = t + n.textSize * 1.05
      return [size.w + l + r + extraW, n.textBlock.h + t + b + extraH]
    }
    if (is(view, 'ImageView')) {
      let [w, h] = n.natural || [0, 0]
      if (n.adjust && w && h) { if (width.mode === EXACT && height.mode !== EXACT) h = (width.size - l - r) * h / w; else if (height.mode === EXACT && width.mode !== EXACT) w = (height.size - t - b) * w / h; else if (width.mode === MOST && w > width.size) { h = h * width.size / w; w = width.size } }
      return [w + l + r, h + t + b]
    }
    const [w, h] = n.want || [0, 0]
    return [w + l + r, h + t + b]
  }
  spinner(view, width, height) { const { n } = view; let w = 0; let h = 24; for (const child of n.measureRows || n.children) { this.measure(child, spec(width.mode === FREE ? FREE : MOST, width.size), spec(FREE, 0)); w = Math.max(w, child.n.mw); h = Math.max(h, child.n.mh) } const row = n.children[0]; if (row) this.measure(row, spec(EXACT, width.mode === EXACT ? Math.max(0, width.size - 40) : w), spec(FREE, 0)); return [w + 40, Math.max(h + 12, 48)] }

  // --- kontenery ---
  frame(view, width, height) {
    const [l, t, r, b] = this.pad(view)
    let w = 0
    let h = 0
    for (const child of view.n.children) { if (!shown(child)) continue; this.childMeasure(child, width, height, l + r, t + b); const m = this.margins(child); w = Math.max(w, child.n.mw + m.l + m.r); h = Math.max(h, child.n.mh + m.t + m.b) }
    return [w + l + r, h + t + b]
  }
  scroll(view, width, height) {
    const [l, t, r, b] = this.pad(view)
    const child = view.n.children.find(shown)
    if (!child) return [l + r, t + b]
    const m = this.margins(child)
    this.measure(child, childSpec(width, l + r + m.l + m.r, child.n.lp.w), child.n.lp.h >= 0 ? spec(EXACT, child.n.lp.h) : spec(FREE, 0))
    if (view.n.fillViewport && height.mode === EXACT && child.n.mh < height.size - t - b) this.measure(child, spec(EXACT, child.n.mw), spec(EXACT, height.size - t - b - m.t - m.b))
    return [child.n.mw + l + r + m.l + m.r, child.n.mh + t + b + m.t + m.b]
  }
  scrollX(view, width, height) {
    const [l, t, r, b] = this.pad(view)
    const child = view.n.children.find(shown)
    if (!child) return [l + r, t + b]
    const m = this.margins(child)
    this.measure(child, child.n.lp.w >= 0 ? spec(EXACT, child.n.lp.w) : spec(FREE, 0), childSpec(height, t + b + m.t + m.b, child.n.lp.h))
    return [child.n.mw + l + r + m.l + m.r, child.n.mh + t + b + m.t + m.b]
  }
  linear(view, width, height) {
    const { n } = view
    const [l, t, r, b] = this.pad(view)
    const column = n.orientation === 'vertical'
    const main = column ? height : width
    const mainPad = column ? t + b : l + r
    const list = n.children.filter(shown)
    let total = 0
    let cross = 0
    let weights = 0
    const sizeOf = (child) => column ? child.n.mh : child.n.mw
    const marginOf = (child) => { const m = this.margins(child); return column ? m.t + m.b : m.l + m.r }
    const measureChild = (child, used) => column ? this.childMeasure(child, width, height, l + r, t + b + used) : this.childMeasure(child, width, height, l + r + used, t + b)
    for (const child of list) {
      const { lp } = child.n
      if (lp.weight > 0) { weights += lp.weight; if (main.mode === EXACT && (column ? lp.h : lp.w) === 0) { total += marginOf(child); child.n.pending = true; continue } }
      child.n.pending = false
      if (lp.weight > 0 && (column ? lp.h : lp.w) === 0) { const saved = column ? lp.h : lp.w; if (column) lp.h = WRAP; else lp.w = WRAP; measureChild(child, 0); if (column) lp.h = saved; else lp.w = saved } else measureChild(child, weights ? 0 : total)
      total += sizeOf(child) + marginOf(child)
    }
    const want = total + mainPad
    const size = main.mode === EXACT ? main.size : main.mode === MOST ? Math.min(want, main.size) : want
    let spare = size - want
    if (weights && (spare !== 0 || list.some((child) => child.n.pending)) && main.mode !== FREE) {
      let share = n.weightSum || weights
      for (const child of list) {
        const { lp } = child.n
        if (!(lp.weight > 0)) continue
        const part = share ? spare * lp.weight / share : 0
        share -= lp.weight
        spare -= part
        const next = Math.max(0, (child.n.pending ? 0 : sizeOf(child)) + part)
        const m = this.margins(child)
        if (column) this.measure(child, childSpec(width, l + r + m.l + m.r, lp.w), spec(EXACT, next)); else this.measure(child, spec(EXACT, next), childSpec(height, t + b + m.t + m.b, lp.h))
      }
      total = list.reduce((sum, child) => sum + sizeOf(child) + marginOf(child), 0)
    }
    let above = 0
    let below = 0
    for (const child of list) { const m = this.margins(child); cross = Math.max(cross, column ? child.n.mw + m.l + m.r : child.n.mh + m.t + m.b); if (!column && this.aligned(view, child)) { const base = this.baseline(child); above = Math.max(above, m.t + base); below = Math.max(below, child.n.mh - base + m.b) } }
    n.baseAbove = above
    if (!column) cross = Math.max(cross, above + below)
    n.contentSize = total
    return column ? [cross + l + r, total + t + b] : [total + l + r, cross + t + b]
  }
  baseline(view) { const { n } = view; if (is(view, 'TextView')) { const extra = n.mh - (n.textBlock?.h || 0) - this.pad(view)[1] - this.pad(view)[3]; return (n.base || 0) + Math.max(0, extra) * vertical(n.gravity || 0) } if (is(view, 'TextInputLayout')) return n.mh / 2; return -1 }
  aligned(view, child) { return view.n.baselineAligned !== false && this.baseline(child) >= 0 && child.n.lp.h !== MATCH && !((child.n.lp.gravity ?? view.n.gravity ?? 0) & 112 & ~48) }
  table(view, width, height) {
    const rows = view.n.children.filter(shown)
    const widths = []
    for (const row of rows) { row.n.orientation = 'horizontal'; if (!is(row, 'TableRow')) continue; let at = 0; for (const cell of row.n.children) { if (!shown(cell)) { at += 1; continue } if (cell.n.lp.column !== undefined) at = cell.n.lp.column; this.childMeasure(cell, spec(FREE, 0), spec(FREE, 0)); const m = this.margins(cell); const span = cell.n.lp.span || 1; if (span === 1) widths[at] = Math.max(widths[at] || 0, cell.n.mw + m.l + m.r); cell.n.column = at; at += span } }
    for (let index = 0; index < widths.length; index += 1) widths[index] ||= 0
    const [l, , r] = this.pad(view)
    const room = width.mode === EXACT ? width.size - l - r : null
    const spare = room === null ? 0 : room - widths.reduce((sum, value) => sum + value, 0)
    const grow = view.n.stretch === '*' ? widths.map((_, index) => index) : (view.n.stretch || '').split(',').filter(Boolean).map(Number)
    const shrink = view.n.shrink === '*' ? widths.map((_, index) => index) : (view.n.shrink || '').split(',').filter(Boolean).map(Number)
    if (spare > 0) for (const index of grow) if (widths[index] !== undefined) widths[index] += spare / grow.length
    if (spare < 0) for (const index of shrink) if (widths[index] !== undefined) widths[index] = Math.max(0, widths[index] + spare / shrink.length)
    for (const row of rows) if (is(row, 'TableRow')) for (const cell of row.n.children) { if (cell.n.column === undefined || cell.n.lp.weight > 0) continue; const m = this.margins(cell); const span = cell.n.lp.span || 1; cell.n.lp.w = widths.slice(cell.n.column, cell.n.column + span).reduce((sum, value) => sum + value, 0) - m.l - m.r }
    for (const row of rows) row.n.lp.w = MATCH
    view.n.orientation = 'vertical'
    return this.linear(view, width, height)
  }
  grid(view, width, height) {
    const { n } = view
    const [l, t, r, b] = this.pad(view)
    const columns = n.columns || n.children.length
    const list = n.children.filter(shown)
    let row = 0
    let column = 0
    const colW = []
    const rowH = []
    const colWeight = []
    const rowWeight = []
    for (const child of list) { const { lp } = child.n; const span = lp.columnSpan || 1; if (lp.column !== undefined) column = lp.column; if (lp.row !== undefined) row = lp.row; else if (column + span > columns) { row += 1; column = 0 } child.n.cell = { row, column, span, rowSpan: lp.rowSpan || 1 }; column += span; if (lp.columnWeight && span === 1) colWeight[child.n.cell.column] = Math.max(colWeight[child.n.cell.column] || 0, lp.columnWeight); if (lp.rowWeight && child.n.cell.rowSpan === 1) rowWeight[row] = Math.max(rowWeight[row] || 0, lp.rowWeight) }
    const count = Math.max(columns, 1)
    for (const child of list) { const m = this.margins(child); this.childMeasure(child, spec(width.mode === FREE ? FREE : MOST, width.size), spec(FREE, 0), l + r, 0); const { cell } = child.n; if (cell.span === 1) colW[cell.column] = Math.max(colW[cell.column] || 0, (child.n.lp.w === 0 && child.n.lp.columnWeight ? 0 : child.n.mw) + m.l + m.r); if (cell.rowSpan === 1) rowH[cell.row] = Math.max(rowH[cell.row] || 0, child.n.mh + m.t + m.b) }
    for (let index = 0; index < count; index += 1) colW[index] ||= 0
    const rows = Math.max(rowH.length, n.rows || 0)
    for (let index = 0; index < rows; index += 1) rowH[index] ||= 0
    const spread = (sizes, weights, room) => { const sum = weights.reduce((total, value) => total + (value || 0), 0); if (!sum) return; const fixed = sizes.reduce((total, value, index) => total + (weights[index] ? 0 : value), 0); sizes.forEach((_, index) => { if (weights[index]) sizes[index] = Math.max(0, room - fixed) * weights[index] / sum }) }
    if (width.mode === EXACT) spread(colW, colWeight, width.size - l - r)
    if (height.mode === EXACT) spread(rowH, rowWeight, height.size - t - b)
    for (const child of list) { const m = this.margins(child); const { cell } = child.n; const w = colW.slice(cell.column, cell.column + cell.span).reduce((total, value) => total + value, 0) - m.l - m.r; const fill = child.n.lp.w === 0 || child.n.lp.w === MATCH || (child.n.lp.gravity & 7) === 7; if (fill || child.n.mw > w) this.measure(child, spec(EXACT, w), childSpec(spec(FREE, 0), 0, child.n.lp.h)); if (cell.rowSpan === 1) rowH[cell.row] = Math.max(rowH[cell.row], rowWeight[cell.row] && height.mode === EXACT ? 0 : child.n.mh + m.t + m.b); const h = rowH.slice(cell.row, cell.row + cell.rowSpan).reduce((total, value) => total + value, 0) - m.t - m.b; if (child.n.lp.h === 0 || child.n.lp.h === MATCH || (child.n.lp.gravity & 112) === 112) this.measure(child, spec(EXACT, child.n.mw), spec(EXACT, h)) }
    n.tracks = { colW, rowH }
    return [colW.reduce((total, value) => total + value, 0) + l + r, rowH.reduce((total, value) => total + value, 0) + t + b]
  }
  list(view, width, height) {
    const { n } = view
    const [l, t, r, b] = this.pad(view)
    const across = n.horizontalList
    const columns = n.columns || 1
    const cell = width.mode === FREE ? 160 : (width.size - l - r) / columns
    let w = 0
    let h = 0
    let tall = 0
    const divider = n.divider || 0
    n.children.forEach((child, index) => { const m = this.margins(child); if (across) { this.measure(child, childSpec(spec(FREE, 0), 0, child.n.lp.w === MATCH ? Math.max(0, width.size - l - r - m.l - m.r) : child.n.lp.w), childSpec(height, t + b + m.t + m.b, child.n.lp.h)); w += child.n.mw + m.l + m.r; h = Math.max(h, child.n.mh + m.t + m.b); return } this.measure(child, columns > 1 || is(view, 'ListView') ? spec(EXACT, cell - m.l - m.r) : childSpec(spec(EXACT, cell), m.l + m.r, child.n.lp.w), child.n.lp.h >= 0 ? spec(EXACT, child.n.lp.h) : spec(FREE, 0)); tall = Math.max(tall, child.n.mh + m.t + m.b); if ((index + 1) % columns === 0 || index === n.children.length - 1) { h += tall + (index < n.children.length - 1 ? divider : 0); child.n.rowH = tall; tall = 0 } w = Math.max(w, child.n.mw + m.l + m.r) })
    n.contentSize = across ? w : h
    return [(across ? w : width.mode === FREE ? w : width.size - l - r) + l + r, h + t + b]
  }
  toolbar(view, width, height) { this.frame(view, width, height); return [width.size, Math.max(view.n.minH || 0, 56)] }
  inputLayout(view, width, height) {
    const { n } = view
    const child = n.children[0]
    if (!child) return [0, 56]
    this.childMeasure(child, width, spec(FREE, 0))
    const extra = (n.error || n.helperText ? 20 : 0) + (n.filled ? 0 : 6)
    child.n.mh = Math.max(child.n.mh, 56)
    return [child.n.mw, child.n.mh + extra]
  }

  // --- RelativeLayout ---
  relative(view, width, height) {
    const { n } = view
    const [l, t, r, b] = this.pad(view)
    const list = n.children.filter(shown)
    const byId = new Map(list.map((child) => [child.n.idName, child]))
    const W = width.mode === FREE ? 10000 : width.size - l - r
    const H = height.mode === FREE ? 10000 : height.size - t - b
    const solve = (axis, size, wrap) => {
      const names = axis === 'x' ? { before: 'toLeftOf', after: 'toRightOf', near: 'alignLeft', far: 'alignRight', start: 'parentLeft', end: 'parentRight', center: 'centerX' } : { before: 'above', after: 'below', near: 'alignTop', far: 'alignBottom', start: 'parentTop', end: 'parentBottom', center: 'centerY' }
      const done = new Map()
      const busy = new Set()
      const at = (child) => {
        if (done.has(child)) return done.get(child)
        if (busy.has(child)) return { from: 0, to: 0 }
        busy.add(child)
        const { rules = {}, lp } = { rules: child.n.lp.rules, lp: child.n.lp }
        const m = this.margins(child)
        const [near, far] = axis === 'x' ? [m.l, m.r] : [m.t, m.b]
        const other = (name) => byId.get(rules[name])
        let from = null
        let to = null
        if (other(names.after)) from = at(other(names.after)).to + (axis === 'x' ? this.margins(other(names.after)).r : this.margins(other(names.after)).b) + near
        if (other(names.near)) from = at(other(names.near)).from + near
        if (rules[names.start]) from = near
        if (other(names.before)) to = at(other(names.before)).from - (axis === 'x' ? this.margins(other(names.before)).l : this.margins(other(names.before)).t) - far
        if (other(names.far)) to = at(other(names.far)).to - far
        if (rules[names.end] && !wrap) to = size - far
        const wanted = axis === 'x' ? lp.w : lp.h
        if (axis === 'x') this.measure(child, from !== null && to !== null && wanted < 0 ? spec(EXACT, to - from) : wanted >= 0 ? spec(EXACT, wanted) : spec(wanted === MATCH ? EXACT : MOST, (to ?? size - far) - (from ?? near)), spec(MOST, H))
        else this.measure(child, spec(EXACT, child.n.mw), from !== null && to !== null && wanted < 0 ? spec(EXACT, to - from) : wanted >= 0 ? spec(EXACT, wanted) : spec(wanted === MATCH && !wrap ? EXACT : height.mode === FREE ? FREE : MOST, (to ?? size - far) - (from ?? near)))
        const own = axis === 'x' ? child.n.mw : child.n.mh
        if (from === null && to === null) from = (rules[names.center] || rules.center) && !wrap ? (size - own) / 2 : near
        if (from === null) from = to - own
        const result = { from, to: from + own }
        done.set(child, result)
        return result
      }
      list.forEach(at)
      return done
    }
    const xs = solve('x', W, width.mode !== EXACT)
    const wide = Math.max(0, ...list.map((child) => xs.get(child).to + this.margins(child).r))
    const ys = solve('y', H, height.mode !== EXACT)
    const tall = Math.max(0, ...list.map((child) => ys.get(child).to + this.margins(child).b))
    n.solved = list.map((child) => [child, xs.get(child).from, ys.get(child).from])
    return [wide + l + r, tall + t + b]
  }

  // --- ConstraintLayout ---
  constraint(view, width, height) {
    const { n } = view
    const [l, t, r, b] = this.pad(view)
    const list = n.children
    const byId = new Map(list.map((child) => [child.n.idName, child]))
    const gone = (child) => !shown(child)
    const target = (name) => !name || name === 'parent' ? null : byId.get(name) || null
    const W = width.mode === FREE ? 10000 : width.size - l - r
    const H = height.mode === FREE ? 10000 : height.size - t - b
    for (const child of list) child.n.lp.c ||= {}
    // Najpierw rozmiary niezależne od ograniczeń, potem pozycje na osi X, a na końcu na osi Y.
    for (const child of list) { if (gone(child) || is(child, 'Guideline') || is(child, 'Barrier')) { child.n.mw = 0; child.n.mh = 0; continue } const { lp } = child.n; const m = this.margins(child); this.measure(child, lp.w > 0 ? spec(EXACT, lp.w) : lp.w === MATCH ? spec(EXACT, W - m.l - m.r) : spec(MOST, Math.max(0, W - m.l - m.r)), lp.h > 0 ? spec(EXACT, lp.h) : lp.h === MATCH && height.mode === EXACT ? spec(EXACT, H - m.t - m.b) : spec(height.mode === FREE ? FREE : MOST, H)) }
    const axis = (x, size, wrap) => {
      const names = x ? ['startToStart', 'startToEnd', 'endToEnd', 'endToStart'] : ['topToTop', 'topToBottom', 'bottomToBottom', 'bottomToTop']
      const sizeName = x ? 'mw' : 'mh'
      const done = new Map()
      const busy = new Set()
      const margin = (child, far) => { if (gone(child)) return 0; const m = this.margins(child); return x ? far ? m.r : m.l : far ? m.b : m.t }
      const link = (child, far) => { const { c } = child.n.lp; const same = c[names[far ? 2 : 0]]; const cross = c[names[far ? 3 : 1]]; if (same) return { child: target(same), edge: far ? 'to' : 'from', parent: same === 'parent' || !byId.has(same) }; if (cross) return { child: target(cross), edge: far ? 'from' : 'to', parent: cross === 'parent' || !byId.has(cross) }; return null }
      const flexible = (child) => (x ? child.n.lp.w : child.n.lp.h) === 0 && !is(child, 'Guideline') && !is(child, 'Barrier') && !gone(child)
      const value = (entry) => { if (entry.parent) return entry.edge === 'from' ? 0 : size; return at(entry.child)[entry.edge] }
      const gap = (child, far, entry) => { if (!entry.parent && entry.child && gone(entry.child)) { const own = child.n.lp.c[`gone${x ? far ? 'End' : 'Start' : far ? 'Bottom' : 'Top'}`]; if (own !== undefined) return own } return margin(child, far) }
      // Łańcuch tworzą widoki wskazujące na siebie nawzajem.
      const chainNext = (child) => { const { c } = child.n.lp; const next = target(c[names[3]]); return next && target(next.n.lp.c[names[1]]) === child ? next : null }
      const chainPrevious = (child) => { const { c } = child.n.lp; const previous = target(c[names[1]]); return previous && target(previous.n.lp.c[names[3]]) === child ? previous : null }
      const sized = (child, wanted) => { if (x) { this.measure(child, spec(EXACT, wanted), child.n.lp.h > 0 ? spec(EXACT, child.n.lp.h) : spec(height.mode === FREE ? FREE : MOST, H)) } else this.measure(child, spec(EXACT, child.n.mw), spec(EXACT, wanted)) }
      const ratio = (child) => { const text = child.n.lp.c.ratio; if (!text) return null; const match = /(?:([WH]),)?([\d.]+)(?::([\d.]+))?/.exec(text); return match ? Number(match[2]) / Number(match[3] || 1) : null }
      const limits = (child, wanted) => { const { c } = child.n.lp; return clamp(wanted, x ? c.minW || 0 : c.minH || 0, (x ? c.maxW : c.maxH) || Infinity) }
      const at = (child) => {
        if (done.has(child)) return done.get(child)
        if (busy.has(child)) return { from: 0, to: 0 }
        busy.add(child)
        if (is(child, 'Guideline')) { const { c } = child.n.lp; const along = (child.n.orientation === 'vertical') === x; const position = !along ? 0 : c.percent !== undefined ? size * c.percent : c.guideEnd !== undefined ? size - c.guideEnd : c.guideBegin || 0; const result = { from: position, to: position }; done.set(child, result); return result }
        if (is(child, 'Barrier')) { const { direction = 'bottom', ids = [] } = child.n.lp.c.barrier || {}; const along = ['left', 'right', 'start', 'end'].includes(direction) === x; const spots = along ? ids.map((name) => byId.get(name)).filter((entry) => entry && !gone(entry)).map((entry) => at(entry)) : []; const far = ['right', 'end', 'bottom'].includes(direction); const position = spots.length ? far ? Math.max(...spots.map((spot) => spot.to)) : Math.min(...spots.map((spot) => spot.from)) : 0; const result = { from: position, to: position }; done.set(child, result); return result }
        if (!x && child.n.lp.c.baseline && target(child.n.lp.c.baseline)) { const other = target(child.n.lp.c.baseline); const from = at(other).from + this.baseline(other) - this.baseline(child); const result = { from, to: from + child.n.mh }; done.set(child, result); return result }
        if (chainNext(child) || chainPrevious(child)) { let head = child; const seen = new Set([child]); while (chainPrevious(head) && !seen.has(chainPrevious(head))) { head = chainPrevious(head); seen.add(head) } chain(head); if (done.has(child)) return done.get(child) }
        const start = link(child, false)
        const end = link(child, true)
        let from
        if (start && end) {
          const low = value(start) + gap(child, false, start)
          const high = value(end) - gap(child, true, end)
          if (flexible(child)) { const { c } = child.n.lp; const part = x ? c.widthPercent : c.heightPercent; const shape = ratio(child); let wanted = part !== undefined ? size * part : high - low; if (shape && ((x && child.n.lp.h > 0) || (!x && child.n.lp.w !== 0) || (!x && shape))) { if (x && child.n.lp.h > 0) wanted = child.n.lp.h * shape; if (!x) wanted = child.n.mw / shape } else if (wrap && !part) wanted = Math.max(child.n[sizeName], high - low); sized(child, Math.max(0, limits(child, wanted))) }
          const bias = (x ? child.n.lp.c.hBias : child.n.lp.c.vBias) ?? 0.5
          from = low + (high - low - child.n[sizeName]) * bias
        } else {
          if (flexible(child)) { const shape = ratio(child); const { c } = child.n.lp; const part = x ? c.widthPercent : c.heightPercent; sized(child, part !== undefined ? size * part : shape ? x ? (child.n.lp.h > 0 ? child.n.lp.h : child.n.mh) * shape : child.n.mw / shape : child.n[sizeName]) }
          // Bez ograniczeń projektant pokazuje widok w miejscu z tools:layout_editor_absolute*, a aplikacja w rogu.
          from = start ? value(start) + gap(child, false, start) : end ? value(end) - gap(child, true, end) - child.n[sizeName] : child.n.lp.editor?.[x ? 'X' : 'Y'] ?? margin(child, false)
          if (!start && !end) child.n.loose = { ...child.n.loose, [x ? 'x' : 'y']: true }
        }
        const result = { from, to: from + child.n[sizeName] }
        done.set(child, result)
        return result
      }
      const chain = (head) => {
        const items = []
        for (let child = head; child && !items.includes(child); child = chainNext(child)) items.push(child)
        const first = link(head, false)
        const last = link(items.at(-1), true)
        const low = first ? value(first) : 0
        const high = last ? value(last) : size
        const live = items.filter((child) => !gone(child))
        const flex = live.filter(flexible)
        const margins = live.reduce((sum, child) => sum + margin(child, false) + margin(child, true), 0)
        const style = head.n.lp.c[x ? 'hStyle' : 'vStyle'] || 'spread'
        let spare = high - low - margins - live.reduce((sum, child) => sum + (flex.includes(child) ? 0 : child.n[sizeName]), 0)
        if (flex.length) { const weights = flex.map((child) => child.n.lp.c[x ? 'hWeight' : 'vWeight'] ?? 1); const sum = weights.reduce((total, weight) => total + weight, 0) || 1; flex.forEach((child, index) => sized(child, Math.max(0, spare * weights[index] / sum))); spare = 0 }
        const gaps = style === 'packed' || flex.length ? 0 : style === 'spread_inside' ? live.length > 1 ? spare / (live.length - 1) : 0 : spare / (live.length + 1)
        let position = low + (style === 'packed' && !flex.length ? spare * ((x ? head.n.lp.c.hBias : head.n.lp.c.vBias) ?? 0.5) : style === 'spread' && !flex.length ? gaps : 0)
        for (const child of items) { if (gone(child)) { done.set(child, { from: position, to: position }); continue } const from = position + margin(child, false); done.set(child, { from, to: from + child.n[sizeName] }); position = from + child.n[sizeName] + margin(child, true) + gaps }
      }
      const total = () => {
        // Rozmiar potrzebny przy wrap_content: najdłuższa ścieżka od początku do końca rodzica.
        const before = new Map()
        const after = new Map()
        const need = (map, far) => function run(child, depth = 0) { if (map.has(child)) return map.get(child); if (depth > 60) return 0; map.set(child, 0); const entry = link(child, far); let result = entry ? gap(child, far, entry) : margin(child, far); if (entry && !entry.parent && entry.child) result += entry.edge === (far ? 'from' : 'to') ? run(entry.child, depth + 1) + entry.child.n[sizeName] : run(entry.child, depth + 1); map.set(child, result); return result }
        return Math.max(0, ...list.filter((child) => !gone(child) && !is(child, 'Guideline')).map((child) => need(before, false)(child) + child.n[sizeName] + need(after, true)(child)))
      }
      if (wrap) size = Math.min(size, total())
      list.forEach(at)
      return { done, size }
    }
    for (const child of list) child.n.loose = null
    const first = axis(true, W, width.mode !== EXACT)
    for (const child of list) if (!gone(child) && !is(child, 'Guideline') && !is(child, 'Barrier')) { const { lp } = child.n; this.measure(child, spec(EXACT, child.n.mw), lp.h > 0 ? spec(EXACT, lp.h) : lp.h === MATCH && height.mode === EXACT ? spec(EXACT, H) : spec(height.mode === FREE ? FREE : MOST, H)) }
    const second = axis(false, H, height.mode !== EXACT)
    n.solved = list.filter((child) => !gone(child)).map((child) => [child, first.done.get(child).from, second.done.get(child).from])
    return [first.size + l + r, second.size + t + b]
  }

  // --- układanie ---
  layout(view) {
    const { n } = view
    if (!n.children.length) return
    const [l, t, r, b] = this.pad(view)
    const { w, h } = n.box
    const kind = this.kindOf(view)
    if (kind === 'relative' || kind === 'constraint') { for (const [child, x, y] of n.solved || []) this.place(child, x + l, y + t, child.n.mw, child.n.mh); return }
    if (kind === 'linear' || kind === 'table') {
      const column = n.orientation === 'vertical'
      const list = n.children.filter(shown)
      const total = list.reduce((sum, child) => { const m = this.margins(child); return sum + (column ? child.n.mh + m.t + m.b : child.n.mw + m.l + m.r) }, 0)
      const gravity = n.gravity || 0
      let at = column ? t + Math.max(0, h - t - b - total) * vertical(gravity) : l + (w - l - r - total) * horizontal(gravity)
      for (const child of list) {
        const m = this.margins(child)
        const own = child.n.lp.gravity ?? gravity
        if (column) { const room = w - l - r - m.l - m.r - child.n.mw; this.place(child, l + m.l + room * horizontal(own), at + m.t, child.n.mw, child.n.mh); at += child.n.mh + m.t + m.b } else { const room = h - t - b - m.t - m.b - child.n.mh; const offset = this.aligned(view, child) ? n.baseAbove - m.t - this.baseline(child) : room * vertical(own); this.place(child, at + m.l, t + m.t + offset, child.n.mw, child.n.mh); at += child.n.mw + m.l + m.r }
      }
      return
    }
    if (kind === 'grid') { const { colW, rowH } = n.tracks; const sum = (list, to) => list.slice(0, to).reduce((total, value) => total + value, 0); for (const child of n.children) { if (!shown(child)) continue; const m = this.margins(child); const { cell } = child.n; const cw = colW.slice(cell.column, cell.column + cell.span).reduce((total, value) => total + value, 0); const ch = rowH.slice(cell.row, cell.row + cell.rowSpan).reduce((total, value) => total + value, 0); const gravity = child.n.lp.gravity || 0; this.place(child, l + sum(colW, cell.column) + m.l + (cw - m.l - m.r - child.n.mw) * horizontal(gravity), t + sum(rowH, cell.row) + m.t + (ch - m.t - m.b - child.n.mh) * vertical(gravity), child.n.mw, child.n.mh) } return }
    if (kind === 'list') {
      const columns = n.columns || 1
      const cell = (w - l - r) / columns
      let y = t
      let x = l
      let tall = 0
      n.children.forEach((child, index) => { const m = this.margins(child); if (n.horizontalList) { this.place(child, x + m.l, t + m.t, child.n.mw, child.n.mh); x += child.n.mw + m.l + m.r; return } const column = index % columns; this.place(child, l + column * cell + m.l, y + m.t, child.n.mw, child.n.mh); tall = Math.max(tall, child.n.mh + m.t + m.b); if (column === columns - 1) { y += tall + (n.divider || 0); tall = 0 } })
      return
    }
    if (kind === 'spinner') { const [child] = n.children; this.place(child, 0, (h - child.n.mh) / 2, w - 40, child.n.mh); return }
    if (kind === 'inputLayout') { const [child] = n.children; this.place(child, 0, n.filled ? 0 : 6, w, child.n.mh); return }
    if (kind === 'toolbar') { let x = l; for (const child of n.children) { if (!shown(child)) continue; const m = this.margins(child); this.place(child, x + m.l + 16, (h - child.n.mh) / 2, child.n.mw, child.n.mh); x += child.n.mw } return }
    for (const child of n.children) {
      if (!shown(child)) continue
      const m = this.margins(child)
      const gravity = child.n.lp.gravity ?? (is(view, 'FrameLayout') || is(view, 'ViewGroup') ? 0 : 0)
      const scrolls = kind === 'scroll' || kind === 'scrollX'
      this.place(child, l + m.l + (kind === 'scrollX' ? 0 : (w - l - r - m.l - m.r - child.n.mw) * horizontal(gravity)), t + m.t + (kind === 'scroll' && scrolls ? 0 : (h - t - b - m.t - m.b - child.n.mh) * vertical(gravity)), child.n.mw, child.n.mh)
    }
  }
}

// Przybliżony pomiar tekstu bez przeglądarki (testy i sprawdzanie zadań).
const WIDE = /[mwMWĄĆĘŁŃÓŚŹŻ@%]/
const THIN = /[iljftr.,:;'|! ]/
export function roughText(text, size, { bold, width = Infinity, single, max } = {}) {
  return breakLines(text, width, single, max, (part) => [...part].reduce((sum, char) => sum + (WIDE.test(char) ? 0.8 : THIN.test(char) ? 0.28 : /[A-Z]/.test(char) ? 0.64 : 0.54), 0) * size * (bold ? 1.05 : 1))
}
export function breakLines(text, width, single, max, measure) {
  const rows = []
  for (const row of String(text).split('\n')) {
    if (single || measure(row) <= width) { rows.push(measure(row)); continue }
    let line = ''
    for (const word of row.split(/(?<= )/)) {
      if (line && measure((line + word).trimEnd()) > width) { rows.push(measure(line.trimEnd())); line = '' }
      line += word
      while (measure(line.trimEnd()) > width && line.trimEnd().length > 1) { let cut = line.length - 1; while (cut > 1 && measure(line.slice(0, cut)) > width) cut -= 1; rows.push(measure(line.slice(0, cut))); line = line.slice(cut) }
    }
    rows.push(measure(line.trimEnd()))
  }
  const kept = max ? rows.slice(0, max) : rows
  return { w: Math.min(Math.max(0, ...kept), width), lines: single ? 1 : kept.length }
}
