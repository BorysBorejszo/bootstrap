// Wyświetla drzewo kontrolek z wpfCore. Ten sam widok służy projektantowi i uruchomionej aplikacji.
import React, { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { CsList, CsObject, EnumValue, Native, UiObject, dbl, enumOf, keyName, raw, stringify, unwrap } from './wpfCore.js'
import { formatDate, dateOf } from './csharpValues.js'

const px = (value) => { const number = value === null || value === undefined ? NaN : raw(value); return Number.isFinite(number) ? number : undefined }
const edges = (value) => value ? `${px(value.f.Top) || 0}px ${px(value.f.Right) || 0}px ${px(value.f.Bottom) || 0}px ${px(value.f.Left) || 0}px` : undefined
const radius = (value) => value?.f ? [value.f.TopLeft, value.f.TopRight, value.f.BottomRight, value.f.BottomLeft].map((entry) => `${px(entry) || 0}px`).join(' ') : undefined
const css = (brush) => brush?.f ? brush.f.css ?? (brush.f.Color?.f.css) : undefined
const WEIGHTS = { Thin: 100, Light: 300, Normal: 400, Medium: 500, SemiBold: 600, Bold: 700, ExtraBold: 800, Black: 900 }
const CURSORS = { Hand: 'pointer', IBeam: 'text', Wait: 'wait', Cross: 'crosshair', Help: 'help', No: 'not-allowed', SizeAll: 'move', SizeNS: 'ns-resize', SizeWE: 'ew-resize', None: 'none', Arrow: 'default' }
const ALIGN = { Left: 'start', Top: 'start', Center: 'center', Right: 'end', Bottom: 'end', Stretch: 'stretch' }
const nameOf = (value) => value instanceof EnumValue ? value.name : value

function transformOf(value) {
  if (!value?.f) return ''
  const f = value.f
  const n = (name, fallback = 0) => f[name] === undefined || f[name] === null ? fallback : raw(f[name])
  switch (value.type) {
    case 'RotateTransform': return `rotate(${n('Angle')}deg)`
    case 'ScaleTransform': return `scale(${n('ScaleX', 1)}, ${n('ScaleY', 1)})`
    case 'TranslateTransform': return `translate(${n('X')}px, ${n('Y')}px)`
    case 'SkewTransform': return `skew(${n('AngleX')}deg, ${n('AngleY')}deg)`
    case 'TransformGroup': return [...f.children].reverse().map(transformOf).join(' ')
    default: return ''
  }
}

function boxStyle(ui, place) {
  const get = (name) => ui.value(name)
  const width = px(get('Width'))
  const height = px(get('Height'))
  const style = { width, height, margin: ui.has('Margin') ? edges(get('Margin')) : undefined, minWidth: px(ui.props.get('MinWidth') ?? (ui.has('MinWidth') ? get('MinWidth') : undefined)), minHeight: ui.has('MinHeight') ? px(get('MinHeight')) : undefined, maxWidth: ui.has('MaxWidth') ? px(get('MaxWidth')) : undefined, maxHeight: ui.has('MaxHeight') ? px(get('MaxHeight')) : undefined }
  if (ui.has('Opacity')) style.opacity = raw(get('Opacity'))
  const visibility = nameOf(get('Visibility'))
  if (visibility === 'Collapsed') style.display = 'none'
  if (visibility === 'Hidden') style.visibility = 'hidden'
  const horizontal = nameOf(get('HorizontalAlignment'))
  const vertical = nameOf(get('VerticalAlignment'))
  const x = horizontal === 'Stretch' && (width !== undefined || style.maxWidth !== undefined) ? 'center' : ALIGN[horizontal]
  const y = vertical === 'Stretch' && (height !== undefined || style.maxHeight !== undefined) ? 'center' : ALIGN[vertical]
  if (place === 'cell') { style.justifySelf = x; style.alignSelf = y; if (x === 'center' && horizontal === 'Stretch' && style.maxWidth !== undefined && width === undefined) style.width = '100%' } else if (place === 'v') { style.alignSelf = x; style.flex = 'none' } else if (place === 'h') { style.alignSelf = y; style.flex = 'none' } else if (place === 'wrap') style.alignSelf = y
  if (place === 'canvas') {
    const at = (name) => ui.props.has(name) ? px(ui.props.get(name)) : undefined
    style.position = 'absolute'
    style.left = at('Canvas.Left') ?? (at('Canvas.Right') === undefined ? 0 : undefined)
    style.top = at('Canvas.Top') ?? (at('Canvas.Bottom') === undefined ? 0 : undefined)
    style.right = at('Canvas.Left') === undefined ? at('Canvas.Right') : undefined
    style.bottom = at('Canvas.Top') === undefined ? at('Canvas.Bottom') : undefined
    if (width === undefined) style.width = 'max-content'
  }
  if (ui.props.has('Panel.ZIndex')) { style.zIndex = raw(ui.props.get('Panel.ZIndex')); style.position ||= 'relative' }
  const transform = [transformOf(ui.value('LayoutTransform')), transformOf(ui.value('RenderTransform'))].filter(Boolean).join(' ')
  if (transform) { style.transform = transform; const origin = ui.value('RenderTransformOrigin'); style.transformOrigin = origin?.f ? `${raw(origin.f.X) * 100}% ${raw(origin.f.Y) * 100}%` : ui.value('LayoutTransform') ? 'center' : '0 0' }
  const effect = ui.value('Effect')
  if (effect?.type === 'DropShadowEffect') { const f = effect.f; const depth = f.ShadowDepth === undefined ? 5 : raw(f.ShadowDepth); const angle = (f.Direction === undefined ? 315 : raw(f.Direction)) * Math.PI / 180; style.filter = `drop-shadow(${(Math.cos(angle) * depth).toFixed(1)}px ${(-Math.sin(angle) * depth).toFixed(1)}px ${(f.BlurRadius === undefined ? 5 : raw(f.BlurRadius)) / 2}px color-mix(in srgb, ${f.Color?.f.css || '#000'} ${(f.Opacity === undefined ? 1 : raw(f.Opacity)) * 100}%, transparent))` }
  if (effect?.type === 'BlurEffect') style.filter = `blur(${f(effect, 'Radius', 5) / 2}px)`
  if (ui.has('Cursor') && ui.props.has('Cursor')) style.cursor = CURSORS[nameOf(get('Cursor'))]
  if (ui.animate) style.transition = `all ${ui.animate}ms`
  if (get('IsHitTestVisible') === false) style.pointerEvents = 'none'
  return style
}
const f = (native, name, fallback) => native.f[name] === undefined ? fallback : raw(native.f[name])

function textStyle(ui) {
  const style = {}
  if (ui.has('FontSize')) style.fontSize = px(ui.value('FontSize'))
  if (ui.has('FontFamily')) style.fontFamily = `${JSON.stringify(ui.value('FontFamily')?.f?.Source || String(ui.value('FontFamily')))}, "Segoe UI", sans-serif`
  if (ui.has('FontWeight')) style.fontWeight = WEIGHTS[nameOf(ui.value('FontWeight'))] || 400
  if (ui.has('FontStyle')) style.fontStyle = nameOf(ui.value('FontStyle')) === 'Normal' ? 'normal' : 'italic'
  if (ui.has('Foreground')) { const brush = ui.value('Foreground'); const color = css(brush); if (color?.includes('gradient')) { style.backgroundImage = color; style.backgroundClip = 'text'; style.color = 'transparent' } else style.color = color }
  return style
}

function surfaceStyle(ui) {
  const style = {}
  if (ui.has('Background')) style.background = css(ui.value('Background')) ?? 'transparent'
  if (ui.has('BorderBrush')) style.borderColor = css(ui.value('BorderBrush')) ?? 'transparent'
  if (ui.has('BorderThickness')) { style.borderWidth = edges(ui.value('BorderThickness')); style.borderStyle = 'solid' }
  if (ui.has('Padding')) style.padding = edges(ui.value('Padding'))
  return style
}

const accessText = (text) => text.replace(/__/g, '\0').replace(/_/, '').replace(/\0/g, '_')

function Content({ rt, ui, value, template, access = false, format = '' }) {
  const visual = unwrap(value)
  if (visual instanceof UiObject) return <El rt={rt} ui={visual} place="cell" />
  const chosen = template ?? (value instanceof CsObject ? rt.resource(ui, `data:${value.cls.name}`) : null)
  if (chosen?.node) { const view = rt.itemView(ui, value, 'content', chosen); return <Presenter rt={rt} holder={view} /> }
  if (value === null || value === undefined || value === '') return null
  const text = typeof value === 'string' ? value : format ? stringify(value, rt.interp, format.replace(/^\{0:(.*)\}$/, '$1')) : rt.text(value)
  return <span className="wv-text">{access ? accessText(text) : text}</span>
}
const Presenter = ({ rt, holder }) => { const content = holder?.props.get('Content'); if (holder?.template?.triggers.length) rt.templateState(holder, holder); return content instanceof UiObject ? <El rt={rt} ui={content} place="cell" /> : null }

// Lista rozwijana i menu wychodzą poza okno aplikacji, więc rysujemy je na najwyższej warstwie.
function Popup({ anchor, onClose, children, side = 'bottom', className = '' }) {
  const ref = useRef(null)
  const [position, setPosition] = useState({ left: -9999, top: -9999 })
  useLayoutEffect(() => {
    const box = anchor.x !== undefined && !anchor.getBoundingClientRect ? { left: anchor.x, right: anchor.x, top: anchor.y, bottom: anchor.y, width: 0 } : anchor.getBoundingClientRect()
    const size = ref.current.getBoundingClientRect()
    const left = side === 'right' ? (box.right + size.width > window.innerWidth ? box.left - size.width : box.right) : Math.min(box.left, window.innerWidth - size.width - 4)
    const top = side === 'right' ? Math.min(box.top, window.innerHeight - size.height - 4) : box.bottom + size.height > window.innerHeight ? box.top - size.height : box.bottom
    setPosition({ left, top: Math.max(2, top), minWidth: side === 'bottom' ? box.width : undefined })
  }, [anchor, side])
  useEffect(() => {
    const close = (event) => { if (!ref.current?.contains(event.target) && !event.target.closest?.('.wv-popup') && !anchor.contains?.(event.target)) onClose() }
    document.addEventListener('pointerdown', close, true)
    return () => document.removeEventListener('pointerdown', close, true)
  }, [anchor, onClose])
  return createPortal(<div ref={ref} className={`wv-popup ${className}`} style={position}>{children}</div>, document.body)
}

function GridPanel({ rt, ui, box, common }) {
  const definitions = (name) => ui.props.get(name)?.a || []
  const track = (list, name) => list.length ? list.map((definition) => { const length = definition.value(name); const low = definition.has(`Min${name}`) ? px(definition.value(`Min${name}`)) : 0; const high = definition.has(`Max${name}`) ? px(definition.value(`Max${name}`)) : null; if (!length || length.f?.unit === 'Star' || !length.f) return `minmax(${low}px, ${length?.f?.value ?? 1}fr)`; if (length.f.unit === 'Auto') return high ? `fit-content(${high}px)` : low ? `minmax(${low}px, auto)` : 'auto'; return `${Math.max(low, Math.min(length.f.value, high ?? Infinity))}px` }).join(' ') : 'minmax(0, 1fr)'
  const rows = definitions('RowDefinitions')
  const columns = definitions('ColumnDefinitions')
  return <div {...common} className={`wv-grid ${ui.value('ShowGridLines') === true ? 'wv-gridlines' : ''}`} style={{ ...box, ...surfaceStyle(ui), gridTemplateRows: track(rows, 'Height'), gridTemplateColumns: track(columns, 'Width') }}>
    {ui.children.a.map((child) => { const item = unwrap(child); const cell = (name, count) => Math.min(Math.max(0, raw(item.props.get(`Grid.${name}`) ?? 0)), Math.max(0, count - 1)); const row = cell('Row', rows.length); const column = cell('Column', columns.length); const span = (name, start, count) => Math.max(1, Math.min(raw(item.props.get(`Grid.${name}`) ?? 1), Math.max(1, count - start))); return <El key={item.id} rt={rt} ui={item} place="cell" extra={{ gridRow: `${row + 1} / span ${span('RowSpan', row, rows.length)}`, gridColumn: `${column + 1} / span ${span('ColumnSpan', column, columns.length)}` }} /> })}
  </div>
}

function Dock({ rt, items, fill }) {
  if (!items.length) return null
  const [first, ...rest] = items
  const ui = unwrap(first)
  if (!rest.length && fill) return <div className="wv-single wv-fill"><El rt={rt} ui={ui} place="cell" /></div>
  const dock = nameOf(ui.props.get('DockPanel.Dock')) || 'Left'
  const child = <div className="wv-single wv-docked" key={ui.id}><El rt={rt} ui={ui} place="cell" /></div>
  const other = <div className="wv-single wv-fill" key="rest"><Dock rt={rt} items={rest} fill={fill} /></div>
  return <div className={`wv-dock ${dock === 'Top' || dock === 'Bottom' ? 'wv-dock-v' : ''}`}>{dock === 'Right' || dock === 'Bottom' ? [other, child] : [child, other]}</div>
}

const arrows = (text) => text.trim().split(/[\s,]+/).map(Number)

function TextInput({ rt, ui, common, box }) {
  const value = String(ui.value('Text') ?? '')
  const wrap = nameOf(ui.value('TextWrapping')) !== 'NoWrap'
  const multiline = ui.value('AcceptsReturn') === true || wrap || ui.type === 'RichTextBox' || value.includes('\n')
  const casing = nameOf(ui.value('CharacterCasing'))
  const change = (event) => { let text = event.target.value; if (ui.value('AcceptsReturn') !== true && ui.type !== 'RichTextBox') text = text.replace(/\r?\n/g, ''); if (casing === 'Upper') text = text.toUpperCase(); if (casing === 'Lower') text = text.toLowerCase(); ui.set('Text', text, 'user'); rt.flush() }
  const props = { ...common, className: `wv-input ${ui.invalid ? 'wv-invalid' : ''}`, style: { ...box, ...surfaceStyle(ui), ...textStyle(ui), textAlign: (nameOf(ui.value('TextAlignment')) || (ui.has('HorizontalContentAlignment') ? nameOf(ui.value('HorizontalContentAlignment')) : '') || '').toLowerCase() || undefined, whiteSpace: wrap ? 'pre-wrap' : 'pre', overflowX: wrap ? 'hidden' : undefined }, value, onChange: change, readOnly: rt.design || ui.value('IsReadOnly') === true, disabled: ui.value('IsEnabled') === false, maxLength: raw(ui.value('MaxLength')) || undefined, spellCheck: false,
    onBeforeInput: rt.design ? undefined : (event) => { if (typeof event.data === 'string') { const args = rt.raise(ui, 'PreviewTextInput', { Text: event.data }); if (args?.f.Handled === true) event.preventDefault(); rt.flush() } }, onSelect: () => rt.raise(ui, 'SelectionChanged') }
  if (!multiline) return <input type="text" {...props} style={{ ...props.style, overflowX: undefined, whiteSpace: undefined }} />
  const scroll = nameOf(ui.value('VerticalScrollBarVisibility'))
  return <textarea rows={box.height === undefined ? Math.max(1, value.split('\n').length) : 1} {...props} style={{ ...props.style, overflowY: scroll === 'Auto' || ui.type === 'RichTextBox' ? 'auto' : scroll === 'Visible' ? 'scroll' : 'hidden' }} />
}

function ItemContainer({ rt, ui, item, index, children, onPick, className = '', tag: Tag = 'div', style }) {
  const selected = ui.selected.includes(index)
  const visual = unwrap(item)
  const container = visual instanceof UiObject && /Item$/.test(visual.type) ? visual : rt.itemView(ui, item, 'container', () => { const made = new UiObject(rt, 'ListBoxItem'); made.parent = ui; made.props.set('DataContext', item); return made })
  const containerStyle = ui.value('ItemContainerStyle')
  if (containerStyle && container.containerStyle !== containerStyle) { container.containerStyle = containerStyle; container.stamp = -1 }
  if (container.props.get('IsSelected') !== selected) { container.props.set('IsSelected', selected); container.stamp = -1 }
  const box = boxStyle(container, 'none')
  return <Tag ref={(element) => { if (container === visual) { if (element) rt.elements.set(container.id, element); else rt.elements.delete(container.id) } }} data-w={container === visual ? container.id : undefined} data-path={container === visual ? container.path ?? undefined : undefined} className={`wv-item ${selected ? 'wv-item-selected wpf-item-selected' : ''} ${className}`} aria-selected={selected} role="option"
    style={{ ...surfaceStyle(container), ...textStyle(container), margin: box.margin, display: box.display, justifyContent: container.has('HorizontalContentAlignment') ? ALIGN[nameOf(container.value('HorizontalContentAlignment'))] : undefined, ...style }}
    onMouseEnter={() => { if (container.usesHover) { container.hover = true; rt.touch() } }} onMouseLeave={() => { if (container.hover) { container.hover = false; rt.touch() } }}
    onClick={rt.design || visual?.value?.('IsEnabled') === false ? undefined : (event) => onPick(index, event)}>{children}</Tag>
}

function ItemBody({ rt, ui, item }) {
  const visual = unwrap(item)
  if (visual instanceof UiObject) return /^(ListBoxItem|ComboBoxItem|ListViewItem)$/.test(visual.type) ? <Content rt={rt} ui={visual} value={visual.value('Content')} /> : <El rt={rt} ui={visual} place="cell" />
  const view = rt.itemView(ui, item)
  return view ? <Presenter rt={rt} holder={view} /> : <span className="wv-text">{rt.itemText(ui, item)}</span>
}

function usePick(rt, ui) {
  return (index, event) => {
    const mode = nameOf(ui.value('SelectionMode'))
    const multiple = mode === 'Multiple' || (mode === 'Extended' && (event.ctrlKey || event.metaKey))
    if (mode === 'Extended' && event.shiftKey && ui.selected.length) { const from = ui.selected[0]; ui.selected = Array.from({ length: Math.abs(index - from) + 1 }, (_, step) => Math.min(from, index) + step); rt.touch(); rt.selectionEvents(ui, [rt.itemsOf(ui)[index]], []) } else rt.select(ui, 'SelectedIndex', index, 'user', multiple)
    rt.flush()
  }
}

function panelStyle(rt, ui) {
  const template = ui.value('ItemsPanel')
  if (!template?.node) return { className: 'wv-items' }
  const panel = ui.panelView?.template === template ? ui.panelView : (ui.panelView = rt.instantiate(template, { parent: ui }))
  const root = panel.props.get('Content')
  if (root.type === 'WrapPanel') return { className: 'wv-items wv-items-wrap' }
  if (root.type === 'StackPanel' || root.type === 'VirtualizingStackPanel') return { className: `wv-items ${nameOf(root.value('Orientation')) === 'Horizontal' ? 'wv-items-h' : ''}` }
  if (root.type === 'UniformGrid' || root.type === 'Grid') { const columns = raw(root.value('Columns') ?? 0) || Math.ceil(Math.sqrt(rt.itemsOf(ui).length || 1)); return { className: 'wv-items', style: { display: 'grid', gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` } } }
  if (root.type === 'Canvas') return { className: 'wv-items', style: { position: 'relative', flex: 1 }, canvas: true }
  return { className: 'wv-items' }
}

function ListControl({ rt, ui, common, box }) {
  const pick = usePick(rt, ui)
  const items = rt.itemsOf(ui)
  const panel = panelStyle(rt, ui)
  const plain = ui.type === 'ItemsControl'
  const keys = (event) => { const move = { ArrowDown: 1, ArrowUp: -1 }[event.key]; if (move && items.length) { event.preventDefault(); rt.select(ui, 'SelectedIndex', Math.max(0, Math.min(items.length - 1, (ui.selected[0] ?? -1) + move)), 'user'); rt.flush() } }
  return <div {...common} tabIndex={plain ? undefined : 0} role={plain ? undefined : 'listbox'} className={plain ? 'wv-itemscontrol' : 'wv-list'} style={{ ...box, ...surfaceStyle(ui), ...textStyle(ui) }} onKeyDown={plain || rt.design ? undefined : keys}>
    <div className={panel.className} style={panel.style}>{items.map((item, index) => plain ? <div className="wv-plain-item" key={index}><ItemBody rt={rt} ui={ui} item={item} /></div> : <ItemContainer key={index} rt={rt} ui={ui} item={item} index={index} onPick={pick}><ItemBody rt={rt} ui={ui} item={item} /></ItemContainer>)}</div>
  </div>
}

function Combo({ rt, ui, common, box }) {
  const anchor = useRef(null)
  const open = ui.value('IsDropDownOpen') === true && !rt.design
  const pick = usePick(rt, ui)
  const items = rt.itemsOf(ui)
  const current = ui.selected.length ? items[ui.selected[0]] : null
  const editable = ui.value('IsEditable') === true
  const disabled = ui.value('IsEnabled') === false
  const toggle = (next) => { ui.set('IsDropDownOpen', next, 'user'); rt.raise(ui, next ? 'DropDownOpened' : 'DropDownClosed'); rt.flush() }
  const text = editable ? (ui.props.get('Text') ?? (current === null ? '' : rt.itemText(ui, current))) : ''
  const keys = (event) => { const move = { ArrowDown: 1, ArrowUp: -1 }[event.key]; if (move && items.length) { event.preventDefault(); rt.select(ui, 'SelectedIndex', Math.max(0, Math.min(items.length - 1, (ui.selected[0] ?? -1) + move)), 'user'); rt.flush() } else if (event.key === 'Enter' && open) toggle(false) }
  return <div {...common} ref={(element) => { common.ref(element); anchor.current = element }} tabIndex={disabled || editable ? undefined : 0} role="combobox" aria-expanded={open} className={`wv-combo ${disabled ? 'wv-disabled' : ''}`} style={{ ...box, ...surfaceStyle(ui), ...textStyle(ui) }} onKeyDown={rt.design ? undefined : keys} onClick={rt.design || disabled ? undefined : (event) => { if (event.target.tagName !== 'INPUT') toggle(!open) }}>
    {editable ? <input className="wv-combo-input" value={text} readOnly={rt.design} onChange={(event) => { ui.set('Text', event.target.value, 'user'); const index = items.findIndex((item) => rt.itemText(ui, item) === event.target.value); rt.select(ui, 'SelectedIndex', index, 'user'); rt.flush() }} /> : <span className="wv-combo-value">{current !== null && (unwrap(current) instanceof UiObject ? <span className="wv-text">{rt.itemText(ui, current)}</span> : <ItemBody rt={rt} ui={ui} item={current} />)}</span>}
    <i className="wv-combo-arrow">⌄</i>
    {open && anchor.current && <Popup anchor={anchor.current} onClose={() => toggle(false)} className="wv-combo-popup">{items.map((item, index) => <ItemContainer key={index} rt={rt} ui={ui} item={item} index={index} onPick={(picked, event) => { ui.props.delete('Text'); pick(picked, event); toggle(false) }}><ItemBody rt={rt} ui={ui} item={item} /></ItemContainer>)}{!items.length && <div className="wv-item">&nbsp;</div>}</Popup>}
  </div>
}

const bindingText = (options) => options?.path || ''

function Table({ rt, ui, common, box }) {
  const pick = usePick(rt, ui)
  const [editing, setEditing] = useState(null)
  const items = rt.itemsOf(ui)
  const isGrid = ui.type === 'DataGrid'
  const view = ui.value('View')
  let columns = isGrid ? (ui.props.get('Columns')?.a || []).map((column) => ({ column, header: column.value('Header') ?? column.props.get('Header'), options: column.props.get('Binding') || column.props.get('SelectedItemBinding'), width: column.props.get('Width'), template: column.props.get('CellTemplate'), kind: column.type, readOnly: column.value('IsReadOnly') === true, hidden: nameOf(column.value('Visibility')) !== 'Visible' })) : (view?.props.get('Columns')?.a || []).map((column) => ({ column, header: column.value('Header'), options: column.props.get('DisplayMemberBinding'), width: column.props.get('Width'), template: column.props.get('CellTemplate') }))
  columns = columns.filter((column) => !column.hidden)
  if (isGrid && ui.value('AutoGenerateColumns') !== false) {
    const declared = ui.props.get('ItemsSource')
    const typeName = (declared instanceof CsList ? declared.element?.name : null)
    const cls = items[0]?.cls || rt.interp?.classes.get(typeName)
    if (cls) { const chain = []; for (let current = cls; current; current = current.base) chain.unshift(current); for (const current of chain) for (const prop of current.props.values()) if (!prop.isStatic && prop.modifiers.includes('public')) columns.push({ header: prop.name, options: { path: prop.name }, kind: prop.type?.name === 'bool' ? 'DataGridCheckBoxColumn' : 'DataGridTextColumn', readOnly: !prop.set, type: prop.type?.name }); if (cls.decl.primary) for (const param of cls.decl.primary) columns.push({ header: param.name, options: { path: param.name }, kind: 'DataGridTextColumn', readOnly: true }) }
  }
  const readOnly = ui.value('IsReadOnly') === true
  const canAdd = isGrid && !readOnly && ui.value('CanUserAddRows') === true && !rt.design && items[0] instanceof CsObject && !items[0].cls.decl.primary && items[0].cls.ctors.every((ctor) => !ctor.params.length || ctor.params.length === 0)
  const lines = nameOf(ui.value('GridLinesVisibility')) || 'All'
  const width = (value) => value?.f ? (value.f.unit === 'Star' ? `${value.f.value * 100}%` : value.f.unit === 'Pixel' ? value.f.value : undefined) : typeof value === 'string' ? (/\*$/.test(value) ? `${(parseFloat(value) || 1) * 100}%` : Number(value) || undefined) : px(value)
  const cellView = (item, column, index) => rt.itemView(ui, item, `cell${index}`, column.template || (() => { const text = new UiObject(rt, column.kind === 'DataGridCheckBoxColumn' ? 'CheckBox' : 'TextBlock'); text.parent = ui; text.props.set('DataContext', item); if (column.options) rt.bind(text, column.kind === 'DataGridCheckBoxColumn' ? 'IsChecked' : 'Text', column.options); return text }))
  const commit = (item, column, text) => {
    setEditing(null)
    const options = { ...column.options, mode: 'TwoWay', trigger: 'PropertyChanged' }
    const editor = new UiObject(rt, 'TextBox')
    editor.props.set('DataContext', item)
    rt.raise(ui, 'CellEditEnding', { EditAction: new EnumValue('DataGridEditAction', 'Commit', 1), Row: null, Column: column.column ?? null, Cancel: false })
    const write = () => { rt.bind(editor, 'Text', options); if (editor.value('Text') !== text) editor.set('Text', text, 'user'); if (editor.invalid) rt.output(`DataGrid: wartość „${text}” nie pasuje do typu kolumny ${column.header}.`); editor.bindings.get('Text').release(); rt.views.get(ui)?.delete(item); rt.touch() }
    write()
  }
  const startNew = () => { const source = ui.props.get('ItemsSource'); const list = unwrap(source) instanceof CsList ? source : source?.native; if (!list) return; const { interp } = rt; const { cls } = items[0]; rt.spawn({ *run() { const made = yield* interp.construct(cls, []); list.a.push(made); list.changed(); if (list.kind !== 'ObservableCollection') rt.itemsChanged(ui); rt.touch() } }.run()) }
  return <div {...common} tabIndex={0} className={`wv-table ${isGrid ? 'wv-datagrid' : ''} wv-lines-${lines.toLowerCase()}`} style={{ ...box, ...surfaceStyle(ui), ...textStyle(ui) }}>
    <table>
      <colgroup>{isGrid && nameOf(ui.value('HeadersVisibility')) !== 'Column' && nameOf(ui.value('HeadersVisibility')) !== 'None' && <col style={{ width: 10 }} />}{columns.map((column, index) => <col key={index} style={{ width: width(column.width) }} />)}</colgroup>
      {nameOf(ui.value('HeadersVisibility')) !== 'Row' && <thead><tr>{isGrid && !['Column'].includes(nameOf(ui.value('HeadersVisibility'))) && <th className="wv-rowhead" />}{columns.map((column, index) => <th key={index} onClick={isGrid && !rt.design && column.options && ui.value('CanUserSortColumns') !== false ? () => rt.toggleSort(ui, bindingText(column.options)) : undefined}>{unwrap(column.header) instanceof UiObject ? <El rt={rt} ui={unwrap(column.header)} place="cell" /> : rt.text(column.header)}{ui.sort?.path === bindingText(column.options) && <small>{ui.sort.direction > 0 ? ' ▲' : ' ▼'}</small>}</th>)}</tr></thead>}
      <tbody>{items.map((item, index) => <ItemContainer key={index} tag="tr" rt={rt} ui={ui} item={item} index={index} onPick={pick} className={index % 2 && ui.has('AlternatingRowBackground') ? 'wv-alt' : ''} style={index % 2 && ui.has('AlternatingRowBackground') ? { '--wv-row': css(ui.value('AlternatingRowBackground')) } : ui.has('RowBackground') ? { '--wv-row': css(ui.value('RowBackground')) } : undefined}>
        {isGrid && !['Column'].includes(nameOf(ui.value('HeadersVisibility'))) && <td className="wv-rowhead" />}
        {columns.map((column, position) => { const cell = cellView(item, column, position); const active = editing?.row === index && editing.column === position; const locked = readOnly || column.readOnly || column.template || !column.options || rt.design || !isGrid; return <td key={position} onDoubleClick={locked ? undefined : () => setEditing({ row: index, column: position })}>
          {active && column.kind !== 'DataGridCheckBoxColumn' ? <input className="wv-cell-input" autoFocus defaultValue={cell.value('Text')} onBlur={(event) => commit(item, column, event.target.value)} onKeyDown={(event) => { event.stopPropagation(); if (event.key === 'Enter') event.target.blur(); if (event.key === 'Escape') setEditing(null) }} /> : cell.type === 'CheckBox' ? <input type="checkbox" checked={cell.value('IsChecked') === true} disabled={locked} onChange={() => { cell.set('IsChecked', cell.value('IsChecked') !== true, 'user'); rt.flush() }} /> : cell.type === 'ContentPresenter' ? <Presenter rt={rt} holder={cell} /> : <span className="wv-text">{cell.value('Text')}</span>}
        </td> })}
      </ItemContainer>)}
      {canAdd && <tr className="wv-newrow" onDoubleClick={startNew} title="Kliknij dwukrotnie, aby dodać wiersz">{!['Column'].includes(nameOf(ui.value('HeadersVisibility'))) && <td className="wv-rowhead">*</td>}{columns.map((_, index) => <td key={index}>&nbsp;</td>)}</tr>}
      </tbody>
    </table>
  </div>
}

function TreeNode({ rt, tree, item, level = 0 }) {
  const visual = unwrap(item)
  const isItem = visual instanceof UiObject && visual.type === 'TreeViewItem'
  const [, redraw] = useState(0)
  const template = tree.value('ItemTemplate') ?? (item instanceof CsObject ? rt.resource(tree, `data:${item.cls.name}`) : null)
  const container = isItem ? visual : rt.itemView(tree, item, 'tree', () => { const made = new UiObject(rt, 'TreeViewItem'); made.parent = tree; made.props.set('DataContext', item); return made })
  const childSource = isItem ? null : template?.itemsPath ? rt.readPath(item, template.itemsPath) : null
  const children = isItem ? rt.itemsOf(visual) : childSource && rt.interp ? rt.interp.iterate(childSource) : []
  const expanded = container.value('IsExpanded') === true
  const selected = tree.treeSelected === item
  const choose = () => { if (selected) return; const before = tree.treeSelected ?? null; tree.treeSelected = item; tree.notify('SelectedItem'); rt.raise(tree, 'SelectedItemChanged', { OldValue: before, NewValue: item }); if (isItem) { if (unwrap(before) instanceof UiObject) unwrap(before).props.set('IsSelected', false); visual.props.set('IsSelected', true); rt.raise(visual, 'Selected') } rt.touch(); rt.flush() }
  const view = isItem ? null : template?.node ? rt.itemView(tree, item, 'content', template) : null
  return <div className="wv-tree-node" ref={(element) => { if (isItem) { if (element) rt.elements.set(visual.id, element); else rt.elements.delete(visual.id) } }} data-w={isItem ? visual.id : undefined} data-path={isItem ? visual.path ?? undefined : undefined}>
    <div className={`wv-tree-row ${selected ? 'wv-item-selected' : ''}`} onClick={rt.design ? undefined : choose} onDoubleClick={rt.design ? undefined : () => { container.set('IsExpanded', !expanded, 'user'); rt.flush() }}>
      <button type="button" tabIndex={-1} className="wv-tree-toggle" aria-label={expanded ? 'Zwiń' : 'Rozwiń'} style={{ visibility: children.length ? 'visible' : 'hidden' }} onClick={(event) => { event.stopPropagation(); container.set('IsExpanded', !expanded, 'user'); redraw((value) => value + 1); rt.flush() }}>{expanded ? '◢' : '▷'}</button>
      {isItem ? <Content rt={rt} ui={visual} value={visual.value('Header')} /> : view ? <Presenter rt={rt} holder={view} /> : <span className="wv-text">{rt.itemText(tree, item)}</span>}
    </div>
    {expanded && children.length > 0 && <div className="wv-tree-children">{children.map((child, index) => <TreeNode key={index} rt={rt} tree={tree} item={child} level={level + 1} />)}</div>}
  </div>
}

function MenuEntry({ rt, item, top, close }) {
  const ui = unwrap(item)
  const ref = useRef(null)
  const [open, setOpen] = useState(false)
  if (!(ui instanceof UiObject)) return <div className="wv-menu-entry">{rt.text(item)}</div>
  if (ui.type === 'Separator') return <div className="wv-menu-separator" data-path={ui.path ?? undefined} />
  if (ui.type !== 'MenuItem') return <El rt={rt} ui={ui} place="h" />
  const children = rt.itemsOf(ui)
  const disabled = ui.value('IsEnabled') === false || !rt.canExecute(ui)
  const activate = () => { if (rt.design || disabled) return; if (children.length) { setOpen(!open); rt.raise(ui, 'SubmenuOpened'); return } close?.(); rt.click(ui); rt.flush() }
  const header = ui.value('Header')
  const icon = unwrap(ui.value('Icon'))
  return <div ref={(element) => { ref.current = element; if (element) rt.elements.set(ui.id, element); else rt.elements.delete(ui.id) }} data-w={ui.id} data-path={ui.path ?? undefined} role="menuitem" className={`wv-menu-entry ${top ? 'wv-menu-top' : ''} ${disabled ? 'wv-disabled' : ''} ${open ? 'wv-menu-open' : ''}`} style={textStyle(ui)} onClick={(event) => { event.stopPropagation(); activate() }} onMouseEnter={top ? undefined : () => children.length && setOpen(true)} onMouseLeave={top ? undefined : () => setOpen(false)}>
    {!top && <span className="wv-menu-icon">{ui.value('IsChecked') === true ? '✓' : icon instanceof UiObject ? <El rt={rt} ui={icon} place="cell" /> : ''}</span>}
    <span className="wv-menu-header">{unwrap(header) instanceof UiObject ? <El rt={rt} ui={unwrap(header)} place="cell" /> : accessText(rt.text(header))}</span>
    {!top && <span className="wv-menu-gesture">{ui.value('InputGestureText')}</span>}{!top && children.length > 0 && <span>›</span>}
    {open && children.length > 0 && ref.current && <Popup anchor={ref.current} side={top ? 'bottom' : 'right'} onClose={() => setOpen(false)} className="wv-menu-popup">{children.map((child, index) => <MenuEntry key={index} rt={rt} item={child} close={() => { setOpen(false); close?.() }} />)}</Popup>}
  </div>
}

function MonthView({ rt, ui, common, box }) {
  const selected = ui.value('SelectedDate')
  const today = new Date()
  const [shown, setShown] = useState(() => { const date = selected?.f ? new Date(selected.f.ms) : today; return [selected?.f ? date.getUTCFullYear() : date.getFullYear(), selected?.f ? date.getUTCMonth() : date.getMonth()] })
  const first = Date.UTC(shown[0], shown[1], 1)
  const offset = (new Date(first).getUTCDay() + 6) % 7
  const move = (by) => { const date = new Date(Date.UTC(shown[0], shown[1] + by, 1)); setShown([date.getUTCFullYear(), date.getUTCMonth()]) }
  return <div {...common} className="wv-calendar" style={box}><div className="wv-calendar-head"><button type="button" aria-label="Poprzedni miesiąc" onClick={() => move(-1)}>◂</button><strong>{formatDate(first, 'MMMM yyyy')}</strong><button type="button" aria-label="Następny miesiąc" onClick={() => move(1)}>▸</button></div>
    <div className="wv-calendar-days">{['pn', 'wt', 'śr', 'cz', 'pt', 'so', 'nd'].map((day) => <span key={day}>{day}</span>)}{Array.from({ length: 42 }, (_, index) => { const ms = first + (index - offset) * 864e5; const date = new Date(ms); return <button type="button" key={index} className={`${date.getUTCMonth() !== shown[1] ? 'wv-other' : ''} ${selected?.f && Math.floor(selected.f.ms / 864e5) === Math.floor(ms / 864e5) ? 'wv-chosen' : ''}`} onClick={rt.design ? undefined : () => { ui.set('SelectedDate', dateOf(ms), 'user'); rt.flush() }}>{date.getUTCDate()}</button> })}</div></div>
}

function ViewboxView({ rt, ui, common, box }) {
  const outer = useRef(null)
  const inner = useRef(null)
  const child = unwrap(ui.value('Child'))
  useLayoutEffect(() => { const a = outer.current; const b = inner.current; if (!a || !b) return; b.style.transform = ''; const x = a.clientWidth / (b.offsetWidth || 1); const y = a.clientHeight / (b.offsetHeight || 1); const mode = nameOf(ui.value('Stretch')); const scale = mode === 'UniformToFill' ? Math.max(x, y) : Math.min(x, y); b.style.transform = mode === 'None' ? '' : mode === 'Fill' ? `scale(${x}, ${y})` : `scale(${scale})` })
  return <div {...common} ref={(element) => { common.ref(element); outer.current = element }} className="wv-viewbox" style={box}><div ref={inner} className="wv-single">{child instanceof UiObject && <El rt={rt} ui={child} place="cell" />}</div></div>
}

function Splitter({ rt, ui, common, box }) {
  const drag = (event) => {
    if (rt.design) return
    const grid = unwrap(ui.parent)
    const element = rt.element(grid)
    const vertical = event.currentTarget.offsetHeight >= event.currentTarget.offsetWidth
    const list = grid?.props.get(vertical ? 'ColumnDefinitions' : 'RowDefinitions')?.a
    const index = raw(ui.props.get(vertical ? 'Grid.Column' : 'Grid.Row') ?? 0)
    if (!list || !list[index - 1] || !list[index + 1]) return
    event.preventDefault()
    const property = vertical ? 'Width' : 'Height'
    const tracks = getComputedStyle(element)[vertical ? 'gridTemplateColumns' : 'gridTemplateRows'].split(' ').map(parseFloat)
    const start = vertical ? event.clientX : event.clientY
    const move = (next) => { const delta = Math.max(-tracks[index - 1] + 10, Math.min(tracks[index + 1] - 10, (vertical ? next.clientX : next.clientY) - start)); for (const [at, size] of [[index - 1, tracks[index - 1] + delta], [index + 1, tracks[index + 1] - delta]]) { const star = list[at].value(property)?.f?.unit === 'Star' || !list[at].has(property); list[at].set(property, new Native('GridLength', { value: size, unit: star ? 'Star' : 'Pixel' }), 'user') } rt.flush() }
    const stop = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', stop) }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', stop)
  }
  return <div {...common} className={`wv-splitter ${(box.height ?? 0) && (box.height < (box.width ?? Infinity)) ? 'wv-splitter-h' : ''}`} style={{ ...box, ...surfaceStyle(ui) }} onPointerDown={drag} />
}

function ShapeView({ ui, common, box }) {
  const stroke = css(ui.value('Stroke')) || 'none'
  const thick = raw(ui.value('StrokeThickness'))
  const fill = css(ui.value('Fill')) || 'none'
  const gradient = fill.includes('gradient')
  const dash = ui.value('StrokeDashArray')
  const props = { stroke, strokeWidth: thick, fill: gradient ? 'none' : fill, strokeDasharray: dash ? arrows(dash).map((value) => value * thick).join(' ') : undefined, strokeLinecap: { Round: 'round', Square: 'square' }[nameOf(ui.value('StrokeStartLineCap'))], vectorEffect: 'non-scaling-stroke' }
  if (ui.type === 'Rectangle' || ui.type === 'Ellipse') return <div {...common} className="wv-shape" style={{ ...box, background: css(ui.value('Fill')), border: stroke === 'none' ? undefined : `${thick}px ${dash ? 'dashed' : 'solid'} ${stroke}`, borderRadius: ui.type === 'Ellipse' ? '50%' : `${raw(ui.value('RadiusX')) || 0}px / ${raw(ui.value('RadiusY')) || 0}px` }} />
  const stretch = ui.has('Stretch') && nameOf(ui.value('Stretch')) !== 'None'
  let shape
  let bounds = [0, 0, 10, 10]
  if (ui.type === 'Line') { const [x1, y1, x2, y2] = ['X1', 'Y1', 'X2', 'Y2'].map((name) => raw(ui.value(name))); shape = <line {...{ x1, y1, x2, y2 }} {...props} />; bounds = [Math.min(x1, x2), Math.min(y1, y2), Math.max(x1, x2), Math.max(y1, y2)] } else if (ui.type === 'Path') { shape = <path d={String(ui.value('Data')).replace(/^\s*F[01]\s*/i, '')} {...props} />; const numbers = (String(ui.value('Data')).match(/-?\d*\.?\d+/g) || []).map(Number); bounds = [0, 0, Math.max(10, ...numbers), Math.max(10, ...numbers)] } else {
    const source = ui.value('Points')
    const points = source instanceof CsList ? source.a.flatMap((point) => [raw(point.f.X), raw(point.f.Y)]) : arrows(String(source || '0,0'))
    const xs = points.filter((_, index) => index % 2 === 0)
    const ys = points.filter((_, index) => index % 2 === 1)
    bounds = [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]
    shape = ui.type === 'Polygon' ? <polygon points={points.join(' ')} {...props} /> : <polyline points={points.join(' ')} {...props} />
  }
  const size = { width: box.width ?? Math.max(1, bounds[2]) + thick, height: box.height ?? Math.max(1, bounds[3]) + thick }
  return <svg {...common} className="wv-svg" style={{ ...box, ...size }} viewBox={stretch ? `${bounds[0]} ${bounds[1]} ${Math.max(1, bounds[2] - bounds[0])} ${Math.max(1, bounds[3] - bounds[1])}` : undefined} preserveAspectRatio={nameOf(ui.value('Stretch')) === 'Fill' ? 'none' : undefined}>{shape}</svg>
}

const inline = (rt, item, index) => {
  if (typeof item === 'string') return item
  const ui = unwrap(item)
  if (!(ui instanceof UiObject)) return null
  if (ui.type === 'LineBreak') return <br key={index} />
  const content = ui.inlines?.a.length ? ui.inlines.a.map((child, position) => inline(rt, child, position)) : ui.value('Text')
  const style = { ...textStyle(ui), ...(ui.type === 'Bold' ? { fontWeight: 700 } : ui.type === 'Italic' ? { fontStyle: 'italic' } : ui.type === 'Underline' ? { textDecoration: 'underline' } : {}), background: css(ui.value('Background')) }
  return <span key={index} className={ui.type === 'Hyperlink' ? 'wv-link' : undefined} data-w={ui.id} data-path={ui.path ?? undefined} style={style} onClick={ui.type === 'Hyperlink' && !rt.design ? () => { rt.click(ui); rt.raise(ui, 'RequestNavigate', { Uri: new Native('Uri', { AbsoluteUri: ui.value('NavigateUri'), OriginalString: ui.value('NavigateUri') }) }) } : undefined}>{content}</span>
}

export function El({ rt, ui, place = 'cell', extra = null }) {
  const templated = ui.value('Template')
  const box = { ...boxStyle(ui, place), ...extra }
  const common = {
    ref: (element) => { if (element) rt.elements.set(ui.id, element); else rt.elements.delete(ui.id) },
    'data-w': ui.id,
    'data-path': ui.path ?? undefined,
  }
  const hover = ui.usesHover || ui.handlers.has('MouseEnter') || ui.handlers.has('MouseLeave')
  if (!rt.design && hover) {
    common.onMouseEnter = () => { ui.hover = true; rt.raise(ui, 'MouseEnter'); rt.touch() }
    common.onMouseLeave = () => { ui.hover = false; ui.pressed = false; rt.raise(ui, 'MouseLeave'); rt.touch() }
    common.onPointerDown = () => { ui.pressed = true; rt.touch() }
    common.onPointerUp = () => { ui.pressed = false; rt.touch() }
  }
  const tip = ui.value('ToolTip')
  if (tip !== null && tip !== undefined && !rt.design) common.title = tip instanceof UiObject ? rt.itemText(tip, tip) : rt.text(tip)
  const enabled = ui.value('IsEnabled') !== false
  const click = rt.design ? undefined : () => { rt.click(ui); rt.flush() }

  if (templated?.node && templated.csType === 'ControlTemplate') {
    if (ui.templateHolder?.template !== templated) ui.templateHolder = rt.instantiate(templated, { templatedParent: ui, parent: null })
    ui.templateValues = null
    rt.templateState(ui.templateHolder, ui)
    const root = ui.templateHolder.props.get('Content')
    const button = ui.info.chain.includes('ButtonBase')
    return <div {...common} className={`wv-single wv-templated ${enabled ? '' : 'wv-inert'}`} role={button ? 'button' : undefined} tabIndex={button && enabled ? 0 : undefined} style={{ ...box, ...textStyle(ui) }} onClick={button && enabled ? click : undefined} onKeyDown={button && enabled && !rt.design ? (event) => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); click() } } : undefined}><El rt={rt} ui={root} place="cell" /></div>
  }

  const child = (name) => { const value = unwrap(ui.value(name)); return value instanceof UiObject ? <El rt={rt} ui={value} place="cell" /> : null }
  const content = (access = false) => ui.designBinding && ui.value('Content') === null ? null : <Content rt={rt} ui={ui} value={ui.value('Content')} template={ui.value('ContentTemplate')} access={access} format={ui.value('ContentStringFormat')} />
  const aligned = (horizontal, vertical) => ({ justifyItems: ALIGN[ui.has('HorizontalContentAlignment') ? nameOf(ui.value('HorizontalContentAlignment')) : horizontal], alignItems: ALIGN[ui.has('VerticalContentAlignment') ? nameOf(ui.value('VerticalContentAlignment')) : vertical] })

  switch (ui.type) {
    case 'Grid': return <GridPanel rt={rt} ui={ui} box={box} common={common} />
    case 'StackPanel': case 'VirtualizingStackPanel': { const horizontal = nameOf(ui.value('Orientation')) === 'Horizontal'; return <div {...common} className={horizontal ? 'wv-h' : 'wv-v'} style={{ ...box, ...surfaceStyle(ui) }}>{ui.children.a.map((item) => <El key={unwrap(item).id} rt={rt} ui={unwrap(item)} place={horizontal ? 'h' : 'v'} />)}</div> }
    case 'WrapPanel': { const vertical = nameOf(ui.props.get('Orientation') ?? enumOf('Orientation', 'Horizontal')) === 'Vertical'; return <div {...common} className={`wv-wrap ${vertical ? 'wv-wrap-v' : ''}`} style={{ ...box, ...surfaceStyle(ui) }}>{ui.children.a.map((item) => <El key={unwrap(item).id} rt={rt} ui={unwrap(item)} place="wrap" extra={ui.has('ItemWidth') ? { width: px(ui.value('ItemWidth')) } : null} />)}</div> }
    case 'DockPanel': return <div {...common} className="wv-single" style={{ ...box, ...surfaceStyle(ui) }}><Dock rt={rt} items={ui.children.a} fill={ui.value('LastChildFill') !== false} /></div>
    case 'Canvas': return <div {...common} className="wv-canvas" style={{ ...box, ...surfaceStyle(ui) }}>{ui.children.a.map((item) => <El key={unwrap(item).id} rt={rt} ui={unwrap(item)} place="canvas" />)}</div>
    case 'UniformGrid': { const count = ui.children.a.length || 1; let columns = raw(ui.value('Columns')); let rows = raw(ui.value('Rows')); if (!columns && !rows) columns = rows = Math.ceil(Math.sqrt(count)); columns ||= Math.ceil(count / rows); rows ||= Math.ceil(count / columns); return <div {...common} className="wv-grid" style={{ ...box, ...surfaceStyle(ui), gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))` }}>{ui.children.a.map((item) => <El key={unwrap(item).id} rt={rt} ui={unwrap(item)} place="cell" />)}</div> }
    case 'Border': return <div {...common} className="wv-single wv-border" style={{ ...box, ...surfaceStyle(ui), borderRadius: ui.has('CornerRadius') ? radius(ui.value('CornerRadius')) : undefined }}>{child('Child')}</div>
    case 'Viewbox': return <ViewboxView rt={rt} ui={ui} common={common} box={box} />
    case 'ScrollViewer': { const overflow = (name, fallback) => ({ Auto: 'auto', Visible: 'scroll', Hidden: 'hidden', Disabled: 'hidden' })[ui.has(name) ? nameOf(ui.value(name)) : fallback]; return <div {...common} className="wv-single wv-scroll" style={{ ...box, ...surfaceStyle(ui), ...textStyle(ui), overflowX: overflow('HorizontalScrollBarVisibility', 'Disabled'), overflowY: overflow('VerticalScrollBarVisibility', 'Visible') }}>{content()}</div> }
    case 'TextBlock': case 'AccessText': {
      const wrap = nameOf(ui.value('TextWrapping')) !== 'NoWrap'
      const decoration = nameOf(ui.value('TextDecorations'))
      const trim = nameOf(ui.value('TextTrimming')) !== 'None' && ui.has('TextTrimming')
      return <div {...common} className={`wv-textblock ${enabled ? '' : 'wv-dim'}`} style={{ ...box, ...surfaceStyle(ui), ...textStyle(ui), whiteSpace: wrap ? 'pre-wrap' : 'pre', overflowWrap: wrap ? 'break-word' : undefined, textAlign: ui.has('TextAlignment') ? nameOf(ui.value('TextAlignment')).toLowerCase() : undefined, textDecoration: ui.has('TextDecorations') ? ({ Underline: 'underline', Strikethrough: 'line-through', OverLine: 'overline' })[decoration] : undefined, lineHeight: ui.has('LineHeight') ? `${px(ui.value('LineHeight'))}px` : undefined, overflow: trim ? 'hidden' : undefined, textOverflow: trim ? 'ellipsis' : undefined }}>{ui.inlines?.a.length && !ui.props.get('Text') ? ui.inlines.a.map((item, index) => inline(rt, item, index)) : ui.value('Text')}</div>
    }
    case 'Label': return <div {...common} className={`wv-single wv-label ${enabled ? '' : 'wv-dim'}`} style={{ ...box, ...surfaceStyle(ui), ...textStyle(ui), ...aligned('Left', 'Top') }}>{content(true)}</div>
    case 'Button': case 'RepeatButton': return <button {...common} type="button" className="wv-button" disabled={!enabled || (!rt.design && !rt.canExecute(ui))} style={{ ...box, ...surfaceStyle(ui), ...textStyle(ui), ...aligned('Center', 'Center') }} onClick={click}>{content(true)}</button>
    case 'ToggleButton': return <button {...common} type="button" aria-pressed={ui.value('IsChecked') === true} className={`wv-button ${ui.value('IsChecked') === true ? 'wv-pressed' : ''}`} disabled={!enabled} style={{ ...box, ...surfaceStyle(ui), ...textStyle(ui), ...aligned('Center', 'Center') }} onClick={click}>{content(true)}</button>
    case 'CheckBox': case 'RadioButton': { const checked = ui.value('IsChecked'); return <label {...common} className={`wv-check ${enabled ? '' : 'wv-dim'}`} style={{ ...box, ...surfaceStyle(ui), ...textStyle(ui) }}><input type={ui.type === 'CheckBox' ? 'checkbox' : 'radio'} ref={(element) => { if (element) element.indeterminate = checked === null }} checked={checked === true} disabled={!enabled} readOnly={rt.design} onChange={rt.design ? undefined : click} onClick={rt.design ? undefined : (event) => event.stopPropagation()} /><span className="wv-single">{content(true)}</span></label> }
    case 'TextBox': case 'RichTextBox': return <TextInput rt={rt} ui={ui} common={common} box={box} />
    case 'PasswordBox': return <input {...common} type="password" autoComplete="off" className="wv-input" style={{ ...box, ...surfaceStyle(ui), ...textStyle(ui) }} value={ui.value('Password')} disabled={!enabled} readOnly={rt.design} maxLength={raw(ui.value('MaxLength')) || undefined} onChange={(event) => { ui.set('Password', event.target.value, 'user'); rt.flush() }} />
    case 'ComboBox': return <Combo rt={rt} ui={ui} common={common} box={box} />
    case 'ListBox': case 'ItemsControl': return <ListControl rt={rt} ui={ui} common={common} box={box} />
    case 'ListView': return ui.value('View') ? <Table rt={rt} ui={ui} common={common} box={box} /> : <ListControl rt={rt} ui={ui} common={common} box={box} />
    case 'DataGrid': return <Table rt={rt} ui={ui} common={common} box={box} />
    case 'TreeView': return <div {...common} className="wv-list wv-tree" style={{ ...box, ...surfaceStyle(ui), ...textStyle(ui) }}>{rt.itemsOf(ui).map((item, index) => <TreeNode key={index} rt={rt} tree={ui} item={item} />)}</div>
    case 'TabControl': {
      const items = rt.itemsOf(ui)
      const current = unwrap(items[ui.selected[0] ?? 0])
      const strip = ui.has('TabStripPlacement') ? nameOf(ui.value('TabStripPlacement')) : 'Top'
      return <div {...common} className={`wv-tabs wv-tabs-${strip.toLowerCase()}`} style={{ ...box, ...textStyle(ui) }}><div className="wv-tab-strip" role="tablist">{items.map((item, index) => { const tab = unwrap(item); const active = tab === current; return tab instanceof UiObject ? <button type="button" key={index} role="tab" aria-selected={active} data-w={tab.id} data-path={tab.path ?? undefined} disabled={tab.value('IsEnabled') === false} style={{ ...textStyle(tab), display: nameOf(tab.value('Visibility')) === 'Collapsed' ? 'none' : undefined }} className={active ? 'wv-tab-active' : ''} onClick={() => { rt.select(ui, 'SelectedIndex', index, 'user'); rt.flush() }}><Content rt={rt} ui={tab} value={tab.value('Header')} access /></button> : null })}</div><div className="wv-single wv-tab-body" style={surfaceStyle(ui)}>{current instanceof UiObject && <div className="wv-single wv-fill" key={current.id} style={surfaceStyle(current)}><Content rt={rt} ui={current} value={current.value('Content')} /></div>}</div></div>
    }
    case 'GroupBox': return <fieldset {...common} className="wv-group" style={{ ...box, ...surfaceStyle(ui), padding: undefined, ...textStyle(ui) }}><legend><Content rt={rt} ui={ui} value={ui.value('Header')} access /></legend><div className="wv-single wv-fill" style={{ padding: surfaceStyle(ui).padding }}>{content()}</div></fieldset>
    case 'Expander': { const open = ui.value('IsExpanded') === true || (rt.design && ui.value('IsExpanded') !== false); return <div {...common} className="wv-expander" style={{ ...box, ...surfaceStyle(ui), ...textStyle(ui) }}><button type="button" aria-expanded={open} onClick={rt.design ? undefined : () => { ui.set('IsExpanded', !open, 'user'); rt.flush() }}><i>{open ? '⌃' : '⌄'}</i><Content rt={rt} ui={ui} value={ui.value('Header')} /></button>{open && <div className="wv-single wv-fill">{content()}</div>}</div> }
    case 'Menu': return <div {...common} className="wv-menu" role="menubar" style={{ ...box, ...surfaceStyle(ui), ...textStyle(ui) }}>{rt.itemsOf(ui).map((item, index) => <MenuEntry key={index} rt={rt} item={item} top />)}</div>
    case 'ToolBarTray': return <div {...common} className="wv-h wv-toolbar-tray" style={{ ...box, ...surfaceStyle(ui) }}>{(ui.props.get('ToolBars')?.a || []).map((item) => <El key={unwrap(item).id} rt={rt} ui={unwrap(item)} place="h" />)}</div>
    case 'ToolBar': return <div {...common} className="wv-toolbar" style={{ ...box, ...surfaceStyle(ui) }}>{rt.itemsOf(ui).map((item, index) => unwrap(item) instanceof UiObject ? <El key={index} rt={rt} ui={unwrap(item)} place="h" /> : <span key={index}>{rt.text(item)}</span>)}</div>
    case 'StatusBar': return <div {...common} className="wv-statusbar" style={{ ...box, ...surfaceStyle(ui), ...textStyle(ui) }}>{rt.itemsOf(ui).map((item, index) => unwrap(item) instanceof UiObject ? <El key={index} rt={rt} ui={unwrap(item)} place="h" /> : <span key={index}>{rt.text(item)}</span>)}</div>
    case 'Separator': return <div {...common} className={`wv-separator ${unwrap(ui.parent)?.type === 'ToolBar' || unwrap(ui.parent)?.type === 'StatusBar' ? 'wv-separator-v' : ''}`} style={{ ...box, ...(ui.has('Background') ? { '--wv-line': css(ui.value('Background')) } : {}) }} />
    case 'Slider': { const vertical = nameOf(ui.value('Orientation')) === 'Vertical' && ui.props.has('Orientation'); const low = raw(ui.value('Minimum')); const high = raw(ui.value('Maximum')); const snap = ui.value('IsSnapToTickEnabled') === true; return <input {...common} type="range" className={`wv-slider ${vertical ? 'wv-slider-v' : ''}`} style={box} min={low} max={high} step={snap ? raw(ui.value('TickFrequency')) || 1 : 'any'} value={raw(ui.value('Value'))} disabled={!enabled} readOnly={rt.design} onChange={(event) => { ui.set('Value', dbl(Number(event.target.value)), 'user'); rt.flush() }} /> }
    case 'ProgressBar': { const low = raw(ui.value('Minimum')); const high = raw(ui.value('Maximum')); const part = Math.max(0, Math.min(1, (raw(ui.value('Value')) - low) / ((high - low) || 1))); const vertical = ui.props.has('Orientation') && nameOf(ui.value('Orientation')) === 'Vertical'; return <div {...common} role="progressbar" aria-valuenow={raw(ui.value('Value'))} aria-valuemin={low} aria-valuemax={high} className={`wv-progress ${ui.value('IsIndeterminate') === true ? 'wv-indeterminate' : ''}`} style={{ ...box, ...surfaceStyle(ui) }}><i style={{ [vertical ? 'height' : 'width']: `${part * 100}%`, [vertical ? 'width' : 'height']: '100%', background: ui.props.has('Foreground') || ui.baseStyle?.has('Foreground') ? css(ui.value('Foreground')) : undefined }} /></div> }
    case 'DatePicker': { const value = ui.value('SelectedDate'); return <input {...common} type="date" className="wv-input wv-date" style={{ ...box, ...surfaceStyle(ui), ...textStyle(ui) }} disabled={!enabled} readOnly={rt.design} value={value?.f ? new Date(value.f.ms).toISOString().slice(0, 10) : ''} onChange={(event) => { ui.set('SelectedDate', event.target.value ? dateOf(Date.parse(`${event.target.value}T00:00:00Z`)) : null, 'user'); rt.flush() }} /> }
    case 'Calendar': return <MonthView rt={rt} ui={ui} common={common} box={box} />
    case 'Image': { const source = ui.value('Source'); const url = source?.f?.url ?? (typeof source === 'string' ? source : source?.f?.OriginalString) ?? ''; const fit = { Uniform: 'contain', Fill: 'fill', UniformToFill: 'cover', None: 'none' }[ui.has('Stretch') ? nameOf(ui.value('Stretch')) : 'Uniform']; return /^(https?:|data:)/.test(url) ? <img {...common} className="wv-image" alt="" src={url} style={{ ...box, objectFit: fit }} onError={() => rt.raise(ui, 'ImageFailed')} /> : <div {...common} className="wv-image wv-image-empty" style={box}><span>{url || 'Image'}</span></div> }
    case 'Rectangle': case 'Ellipse': case 'Line': case 'Polygon': case 'Polyline': case 'Path': return <ShapeView ui={ui} common={common} box={box} />
    case 'GridSplitter': return <Splitter rt={rt} ui={ui} common={common} box={box} />
    case 'Popup': return ui.value('IsOpen') === true && rt.element(unwrap(ui.value('PlacementTarget')) || ui.parent || ui) ? <Popup anchor={rt.element(unwrap(ui.value('PlacementTarget')) || ui.parent)} onClose={() => { if (ui.value('StaysOpen') === false) { ui.set('IsOpen', false, 'user'); rt.flush() } }}>{child('Child')}</Popup> : <i {...common} hidden />
    case 'ContentPresenter': { const parent = findTemplated(ui); const own = ui.props.has('Content'); const source = own ? ui : parent; return <div {...common} className="wv-single" style={{ ...box, ...textStyle(ui) }}>{source && <Content rt={rt} ui={source} value={source.value('Content')} template={source.value('ContentTemplate')} access />}</div> }
    case 'ItemsPresenter': { const parent = findTemplated(ui); return <div {...common} className="wv-items" style={box}>{parent && rt.itemsOf(parent).map((item, index) => <ItemContainer key={index} rt={rt} ui={parent} item={item} index={index} onPick={(picked) => { rt.select(parent, 'SelectedIndex', picked, 'user'); rt.flush() }}><ItemBody rt={rt} ui={parent} item={item} /></ItemContainer>)}</div> }
    case 'ListBoxItem': case 'ComboBoxItem': case 'ListViewItem': case 'StatusBarItem': case 'UserControl': case 'ContentControl': case 'Page': case 'Frame': return <div {...common} className="wv-single" style={{ ...box, ...surfaceStyle(ui), ...textStyle(ui) }}>{content()}</div>
    default: return <div {...common} className="wv-unknown" style={box}>{ui.unknown || ui.type}</div>
  }
}
function findTemplated(ui) { for (let current = ui; current; current = current.parent) if (current.templatedParent) return current.templatedParent; return null }

export function WindowContent({ rt, window: ui }) {
  return <div className={`wv-single wv-client ${ui.value('IsEnabled') === false ? 'wv-dim' : ''}`} data-w={ui.id} data-path={ui.path ?? undefined} style={{ ...(ui.has('Background') ? { background: css(ui.value('Background')) } : {}), ...textStyle(ui), padding: ui.has('Padding') ? edges(ui.value('Padding')) : undefined }}>
    <Content rt={rt} ui={ui} value={ui.value('Content')} />
  </div>
}

const BUTTONS = { OK: [['OK', 'OK']], OKCancel: [['OK', 'OK'], ['Cancel', 'Anuluj']], YesNo: [['Yes', 'Tak'], ['No', 'Nie']], YesNoCancel: [['Yes', 'Tak'], ['No', 'Nie'], ['Cancel', 'Anuluj']] }
const ICONS = { Error: ['✕', '#c42b1c'], Hand: ['✕', '#c42b1c'], Stop: ['✕', '#c42b1c'], Question: ['?', '#0f6cbd'], Warning: ['!', '#c19c00'], Exclamation: ['!', '#c19c00'], Information: ['i', '#0f6cbd'], Asterisk: ['i', '#0f6cbd'] }

function Dialog({ dialog }) {
  const [name, setName] = useState(dialog.name || '')
  if (dialog.kind === 'file') return <div className="wv-dialog-layer"><form className="wv-window wv-message" role="dialog" aria-label={dialog.caption} onSubmit={(event) => { event.preventDefault(); dialog.close(name.trim()) }}><div className="wv-titlebar"><span>{dialog.caption}</span><button type="button" aria-label="Zamknij" onClick={() => dialog.close('')}>✕</button></div><label className="wv-message-body wv-file-body">Nazwa pliku (pliki są tylko w pamięci symulacji)<input autoFocus value={name} onChange={(event) => setName(event.target.value)} /></label><div className="wv-message-buttons"><button type="submit">{dialog.save ? 'Zapisz' : 'Otwórz'}</button><button type="button" onClick={() => dialog.close('')}>Anuluj</button></div></form></div>
  const cancel = dialog.buttons === 'OK' ? 'OK' : /Cancel/.test(dialog.buttons) ? 'Cancel' : null
  const [symbol, color] = ICONS[dialog.icon] || []
  return <div className="wv-dialog-layer"><div className="wv-window wv-message" role="alertdialog" aria-label={dialog.caption || 'Komunikat'} onKeyDown={(event) => { event.stopPropagation(); if (event.key === 'Escape' && cancel) dialog.close(cancel) }}>
    <div className="wv-titlebar"><span>{dialog.caption}</span><button type="button" aria-label="Zamknij" disabled={!cancel} onClick={() => dialog.close(cancel)}>✕</button></div>
    <div className="wv-message-body">{symbol && <i style={{ background: color }}>{symbol}</i>}<span>{dialog.text}</span></div>
    <div className="wv-message-buttons">{BUTTONS[dialog.buttons].map(([result, label], index) => <button type="button" key={result} autoFocus={index === 0} onClick={() => dialog.close(result)}>{label}</button>)}</div>
  </div></div>
}

function AppWindow({ rt, ui, blocked }) {
  const state = nameOf(ui.value('WindowState'))
  const auto = nameOf(ui.value('SizeToContent'))
  const width = px(ui.value('Width'))
  const height = px(ui.value('Height'))
  const chrome = nameOf(ui.value('WindowStyle')) !== 'None'
  const resizable = /^CanResize/.test(nameOf(ui.value('ResizeMode')))
  const canMinimize = nameOf(ui.value('ResizeMode')) !== 'NoResize'
  const ref = useRef(null)
  const [position, setPosition] = useState(null)
  const [menu, setMenu] = useState(null)
  useLayoutEffect(() => {
    if (position || !ref.current) return
    const box = ref.current.getBoundingClientRect()
    const host = ref.current.closest('.wv-desktop').getBoundingClientRect()
    const manual = ui.has('Left') && ui.has('Top') && nameOf(ui.value('WindowStartupLocation')) === 'Manual'
    setPosition(manual ? { x: px(ui.value('Left')), y: px(ui.value('Top')) } : { x: Math.max(4, (host.width - box.width) / 2 + ui.order * 26), y: Math.max(4, (host.height - box.height) / 2 + ui.order * 26) })
  }, [position, ui])
  const drag = (event, kind) => {
    if (event.button !== 0 || event.target.closest('button')) return
    event.preventDefault()
    const start = { x: event.clientX, y: event.clientY }
    const box = ref.current.getBoundingClientRect()
    const origin = position || { x: 0, y: 0 }
    const move = (next) => {
      const dx = next.clientX - start.x
      const dy = next.clientY - start.y
      if (kind === 'move') setPosition({ x: origin.x + dx, y: Math.max(0, origin.y + dy) })
      else { if (kind.includes('e')) ui.props.set('Width', dbl(Math.max(px(ui.value('MinWidth')) || 130, box.width + 14 + dx))); if (kind.includes('s')) ui.props.set('Height', dbl(Math.max(px(ui.value('MinHeight')) || 45, box.height + 7 + dy))); rt.raise(ui, 'SizeChanged'); rt.touch() }
    }
    const stop = () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', stop) }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', stop)
  }
  const target = (event) => { const element = event.target.closest?.('[data-w]'); const id = Number(element?.dataset.w); let found = null; const visit = (current) => { if (found || !current) return; if (current.id === id) { found = current; return } if (current.templateHolder) visit(current.templateHolder); current.children?.a.forEach((child) => visit(unwrap(child))); current.items?.a.forEach((child) => { const item = unwrap(child); if (item instanceof UiObject) visit(item) }); for (const name of ['Content', 'Child', 'Header']) { const value = unwrap(current.props.get(name)); if (value instanceof UiObject) visit(value) } const views = rt.views.get(current); if (views) for (const slots of views.values()) for (const view of slots.values()) visit(view) }; visit(ui); return found || ui }
  const mouse = (event, names, extra = {}) => {
    const source = target(event)
    const box = ref.current.querySelector('.wv-client').getBoundingClientRect()
    rt.mouse = { x: event.clientX - box.left, y: event.clientY - box.top }
    rt.modifiers = (event.altKey ? 1 : 0) | (event.ctrlKey ? 2 : 0) | (event.shiftKey ? 4 : 0)
    const button = ['Left', 'Middle', 'Right'][event.button] || 'Left'
    const pressed = (mask) => enumOf('MouseButtonState', event.buttons & mask ? 'Pressed' : 'Released')
    for (const name of names(button)) {
      if (source.info.chain.includes('ButtonBase') && /^Mouse(Left)?(Button)?(Down|Up)$/.test(name)) continue
      const args = rt.raise(source, name, { ChangedButton: enumOf('MouseButton', button), ClickCount: event.detail || 1, LeftButton: pressed(1), RightButton: pressed(2), MiddleButton: pressed(4), ...extra })
      if (args) args.csCall = (method, [relative]) => { if (method !== 'GetPosition') return undefined; const element = relative && rt.element(unwrap(relative)); const from = element ? element.getBoundingClientRect() : box; return new Native('Point', { X: dbl(event.clientX - from.left), Y: dbl(event.clientY - from.top) }) }
    }
    rt.flush()
  }
  const key = (event, kind) => {
    const name = keyName(event)
    rt.keys ||= new Set()
    if (kind === 'KeyDown') rt.keys.add(name); else rt.keys.delete(name)
    rt.modifiers = (event.altKey ? 1 : 0) | (event.ctrlKey ? 2 : 0) | (event.shiftKey ? 4 : 0)
    const source = target(event)
    const keyValue = rt.staticMember('Key', name)
    const payload = { Key: keyValue, IsRepeat: event.repeat, SystemKey: keyValue, IsDown: kind === 'KeyDown' }
    const preview = rt.raise(source, `Preview${kind}`, payload)
    const args = preview?.f.Handled === true ? preview : rt.raise(source, kind, payload)
    if (args?.f.Handled === true) event.preventDefault()
    else if (kind === 'KeyDown') {
      for (const binding of ui.keyBindings || []) if (String(binding.props.get('Key')).toLowerCase() === name.toLowerCase() && (String(binding.props.get('Modifiers') || 'None').split(/[+,]/).every((part) => part === 'None' || { Ctrl: event.ctrlKey, Control: event.ctrlKey, Shift: event.shiftKey, Alt: event.altKey }[part.trim()]))) { event.preventDefault(); rt.execute(binding) }
      if (event.key === 'Enter' && event.target.tagName !== 'TEXTAREA' && event.target.tagName !== 'BUTTON') { const button = findButton(ui, 'IsDefault'); if (button) { event.preventDefault(); rt.commitFocus?.(); rt.click(button) } }
      if (event.key === 'Escape') { const button = findButton(ui, 'IsCancel'); if (button) rt.click(button) }
    }
    event.stopPropagation()
    rt.flush()
  }
  const commit = (source) => { for (const expression of source.bindings?.values() || []) if (expression.dirty) expression.commit() }
  rt.commitFocus = () => rt.focused && commit(rt.focused)
  if (!ui.shown || state === 'Minimized') return null
  const maximized = state === 'Maximized'
  const style = maximized ? { left: 0, top: 0, width: '100%', height: '100%' } : { left: position?.x ?? 0, top: position?.y ?? 0, visibility: position ? undefined : 'hidden', width: auto === 'Width' || auto === 'WidthAndHeight' ? undefined : (width ?? 800) - (chrome ? 14 : 0), height: auto === 'Height' || auto === 'WidthAndHeight' ? undefined : (height ?? 450) - (chrome ? 7 : 0) }
  return <section ref={ref} className={`wv-window ${blocked ? 'wv-blocked' : ''} ${rt.activeWindow === ui ? 'wv-active' : ''} ${chrome ? '' : 'wv-no-chrome'}`} aria-label={`Okno aplikacji: ${ui.value('Title')}`} style={{ ...style, zIndex: (ui.z || 1) + (ui.value('Topmost') === true ? 1000 : 0), background: ui.has('Background') ? undefined : '#fff' }}
    onPointerDownCapture={() => { if (rt.activeWindow !== ui && !blocked) rt.activate(ui) }}>
    {chrome && <header className="wv-titlebar" onPointerDown={(event) => !maximized && drag(event, 'move')} onDoubleClick={() => resizable && ui.set('WindowState', enumOf('WindowState', maximized ? 'Normal' : 'Maximized'), 'user')}>
      <i className="wv-app-icon" aria-hidden="true" /><span>{ui.value('Title')}</span>
      {canMinimize && <button type="button" aria-label="Minimalizuj" onClick={() => ui.set('WindowState', enumOf('WindowState', 'Minimized'), 'user')}>─</button>}
      {canMinimize && <button type="button" aria-label={maximized ? 'Przywróć' : 'Maksymalizuj'} disabled={!resizable} onClick={() => ui.set('WindowState', enumOf('WindowState', maximized ? 'Normal' : 'Maximized'), 'user')}>{maximized ? '❐' : '☐'}</button>}
      <button type="button" className="wv-close" aria-label="Zamknij okno" onClick={() => { commit(rt.focused || ui); rt.close(ui) }}>✕</button>
    </header>}
    <div className="wv-single wv-window-body" ref={(element) => { if (element) rt.elements.set(ui.id, element); else rt.elements.delete(ui.id) }} tabIndex={-1}
      onMouseDown={(event) => mouse(event, (button) => ['PreviewMouseDown', `PreviewMouse${button}ButtonDown`, 'MouseDown', `Mouse${button}ButtonDown`].filter((name) => !/Middle/.test(name)))}
      onMouseUp={(event) => mouse(event, (button) => ['PreviewMouseUp', `PreviewMouse${button}ButtonUp`, 'MouseUp', `Mouse${button}ButtonUp`].filter((name) => !/Middle/.test(name)))}
      onMouseMove={(event) => mouse(event, () => ['PreviewMouseMove', 'MouseMove'])} onDoubleClick={(event) => mouse(event, () => ['MouseDoubleClick'])} onWheel={(event) => mouse(event, () => ['MouseWheel'], { Delta: -Math.sign(event.deltaY) * 120 })}
      onContextMenu={(event) => { let current = target(event); while (current && !(unwrap(current.value('ContextMenu')) instanceof UiObject)) current = current.parent || current.templatedParent; if (current) { event.preventDefault(); setMenu({ ui: unwrap(current.value('ContextMenu')), x: event.clientX, y: event.clientY }) } }}
      onKeyDown={(event) => key(event, 'KeyDown')} onKeyUp={(event) => key(event, 'KeyUp')}
      onFocus={(event) => { const source = target(event); rt.focused = source; rt.raise(source, 'GotFocus'); rt.touch() }} onBlur={(event) => { const source = target(event); commit(source); rt.raise(source, 'LostFocus'); if (rt.focused === source) rt.focused = null; rt.touch() }}>
      <WindowContent rt={rt} window={ui} />
    </div>
    {resizable && !maximized && ['e', 's', 'se'].map((side) => <i key={side} className={`wv-resize wv-resize-${side}`} onPointerDown={(event) => drag(event, side)} />)}
    {menu && <Popup anchor={menu} side="right" onClose={() => setMenu(null)} className="wv-menu-popup">{rt.itemsOf(menu.ui).map((item, index) => <MenuEntry key={index} rt={rt} item={item} close={() => setMenu(null)} />)}</Popup>}
  </section>
}

function findButton(root, property) {
  let found = null
  const visit = (ui) => { if (found || !(ui instanceof UiObject)) return; if (ui.type === 'Button' && ui.value(property) === true && ui.value('IsEnabled') !== false) { found = ui; return } ui.children?.a.forEach((child) => visit(unwrap(child))); ui.items?.a.forEach((child) => visit(unwrap(child))); for (const name of ['Content', 'Child']) visit(unwrap(ui.props.get(name))) }
  visit(root)
  return found
}

export class ViewBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null } }
  static getDerivedStateFromError(error) { return { error } }
  componentDidUpdate(previous) { if (previous.token !== this.props.token && this.state.error) this.setState({ error: null }) }
  render() { return this.state.error ? <div className="wv-boundary">Nie udało się wyświetlić widoku: {this.state.error.message}</div> : this.props.children }
}

export function RunningApp({ rt }) {
  useSyncExternalStore(rt.subscribe, rt.snapshot)
  const modal = [...rt.windows].reverse().find((entry) => entry.modal)
  const minimized = rt.windows.filter((entry) => entry.shown && nameOf(entry.value('WindowState')) === 'Minimized')
  return <div className={`wv-desktop ${rt.paused ? 'wv-paused' : ''}`}>
    <ViewBoundary token={rt.version}>
      {rt.windows.map((entry) => <AppWindow key={entry.id} rt={rt} ui={entry} blocked={Boolean((modal && entry !== modal) || rt.dialogs.length)} />)}
      {rt.dialogs.map((dialog) => <Dialog key={dialog.id} dialog={dialog} />)}
      {minimized.length > 0 && <div className="wv-taskbar">{minimized.map((entry) => <button type="button" key={entry.id} onClick={() => { entry.set('WindowState', enumOf('WindowState', 'Normal'), 'user'); rt.activate(entry) }}>{entry.value('Title') || 'Okno'}</button>)}</div>}
    </ViewBoundary>
  </div>
}
