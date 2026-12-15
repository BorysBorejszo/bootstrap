// Model obiektów WPF: buduje drzewo kontrolek z XAML, obsługuje style, zasoby, wiązania i działanie aplikacji.
// W trybie projektanta działa bez kodu C#, w trybie uruchomienia współpracuje z interpreterem.
import { Interpreter, CsThrow } from './csharpRuntime.js'
import { parseExpression } from './csharpParser.js'
import { CsDict, CsList, CsObject, CsTask, Delegate, EnumValue, Multicast, Native, Num, TypeRef, dbl, isNumber, isNumeric, num, parseDate, parseNumber, raw } from './csharpValues.js'
import { compareValues, formatString, stringify } from './csharpLibrary.js'
import { attr, contentChildren, isPropertyElement, parseMarkup, parseXaml, pathOf } from './xaml.js'
import { ATTACHED, BRUSHES, ENUMS, ENUM_VALUES, eventArgs, isVisual, typeInfo } from './controls.js'
import { HOST_TYPES } from './wpfTypes.js'

let nextId = 1
const brushNames = new Map(Object.keys(BRUSHES).map((name) => [name.toLowerCase(), name]))

export function cssColor(text) {
  const named = brushNames.get(String(text).trim().toLowerCase())
  if (named) return BRUSHES[named]
  const hex = /^#([\da-f]+)$/i.exec(String(text).trim())?.[1]
  if (!hex) return null
  if (hex.length === 3) return `#${hex}`
  if (hex.length === 4) return `#${hex.slice(1)}${hex[0]}`
  return hex.length === 8 ? `#${hex.slice(2)}${hex.slice(0, 2)}` : hex.length === 6 ? `#${hex}` : null
}
function colorOf(css) {
  const hex = css === 'transparent' ? 'ffffff00' : css.slice(1).length < 6 ? [...css.slice(1)].map((char) => char + char).join('') : css.slice(1)
  const part = (index) => num(parseInt(hex.slice(index, index + 2) || 'ff', 16), 'byte')
  const color = { css, A: part(6), R: part(0), G: part(2), B: part(4) }
  return new Native('Color', color)
}
const hex2 = (value) => Math.max(0, Math.min(255, Math.round(raw(value)))).toString(16).padStart(2, '0')
const colorFrom = (a, r, g, b) => colorOf(`#${hex2(r)}${hex2(g)}${hex2(b)}${raw(a) === 255 ? '' : hex2(a)}`)
export const brushOf = (css) => new Native('SolidColorBrush', { css, Color: colorOf(css), Opacity: dbl(1) })
const thickness = (values) => { const v = values.map(raw); const [l, t, r, b] = v.length === 1 ? [v[0], v[0], v[0], v[0]] : v.length === 2 ? [v[0], v[1], v[0], v[1]] : v; return new Native('Thickness', { Left: dbl(l), Top: dbl(t), Right: dbl(r), Bottom: dbl(b) }) }
const corner = (values) => { const v = values.map(raw); const [a, b, c, d] = v.length === 1 ? [v[0], v[0], v[0], v[0]] : v; return new Native('CornerRadius', { TopLeft: dbl(a), TopRight: dbl(b), BottomRight: dbl(c), BottomLeft: dbl(d) }) }
export const enumOf = (type, name) => new EnumValue(type, name, ENUM_VALUES[type]?.[name] ?? Math.max(0, ENUMS[type]?.indexOf(name) ?? 0))
const gridLength = (text) => { const value = String(text).trim(); const star = /^([\d.]*)\*$/.exec(value); return new Native('GridLength', star ? { value: Number(star[1] || 1), unit: 'Star' } : /^auto$/i.test(value) ? { value: 1, unit: 'Auto' } : { value: parseFloat(value) || 0, unit: 'Pixel' }) }
const UNITS = { px: 1, in: 96, cm: 96 / 2.54, pt: 96 / 72 }

// Zamiana tekstu z XAML na wartość właściwości danego typu.
export function fromXaml(type, text) {
  if (typeof text !== 'string') return text
  const value = text.startsWith('{}') ? text.slice(2) : text
  switch (type) {
    case 'double': { const match = /^\s*([+-]?[\d.]+)\s*(px|in|cm|pt)?\s*$/.exec(value); return dbl(match ? Number(match[1]) * (UNITS[match[2]] || 1) : NaN) }
    case 'int': return Number.parseInt(value, 10) || 0
    case 'bool': return /^\s*true\s*$/i.test(value) ? true : /null/i.test(value) ? null : false
    case 'Brush': { const css = cssColor(value); return css ? brushOf(css) : null }
    case 'Color': { const css = cssColor(value); return css ? colorOf(css) : null }
    case 'Thickness': return thickness(value.trim().split(/[\s,]+/).map(Number))
    case 'CornerRadius': return corner(value.trim().split(/[\s,]+/).map(Number))
    case 'GridLength': return gridLength(value)
    case 'DateTime': return parseDate(value) || parseDate(value.replace(/^(\d+)\/(\d+)\/(\d+)$/, '$2.$1.$3'))
    case 'FontFamily': return new Native('FontFamily', { Source: value })
    case 'Point': { const [x, y] = value.split(/[\s,]+/).map(Number); return new Native('Point', { X: dbl(x), Y: dbl(y) }) }
    default: {
      if (ENUMS[type]) { const name = ENUMS[type].find((entry) => entry.toLowerCase() === value.trim().toLowerCase()) || (type === 'FontWeight' ? ({ DemiBold: 'SemiBold', Regular: 'Normal', Heavy: 'Black', UltraBold: 'ExtraBold' })[value] : null); return name ? enumOf(type, name) : null }
      return value
    }
  }
}

const INHERITED = new Set(['FontSize', 'FontFamily', 'FontWeight', 'FontStyle', 'Foreground', 'DataContext', 'IsEnabled', 'FlowDirection', 'Cursor', 'TextWrappingInherited'])
const DEFAULTS = { Visibility: enumOf('Visibility', 'Visible'), IsEnabled: true, Opacity: dbl(1), Width: dbl(NaN), Height: dbl(NaN), FontSize: dbl(12), HorizontalAlignment: enumOf('HorizontalAlignment', 'Stretch'), VerticalAlignment: enumOf('VerticalAlignment', 'Stretch'), IsTabStop: true, MaxWidth: dbl(Infinity), MaxHeight: dbl(Infinity), LastChildFill: true, SelectedIndex: -1, FontWeight: enumOf('FontWeight', 'Normal'), FontStyle: enumOf('FontStyle', 'Normal'), WindowState: enumOf('WindowState', 'Normal'), WindowStyle: enumOf('WindowStyle', 'SingleBorderWindow'), ResizeMode: enumOf('ResizeMode', 'CanResize'), AutoGenerateColumns: true, CanUserAddRows: true, CanUserSortColumns: true, SmallChange: dbl(1), TickFrequency: dbl(1), StrokeThickness: dbl(1), Focusable: true, IsHitTestVisible: true, Title: '' }
const TYPE_DEFAULTS = { 'DataGrid.HeadersVisibility': enumOf('DataGridHeadersVisibility', 'All'), 'DataGrid.SelectionMode': enumOf('SelectionMode', 'Extended'), 'TextBox.HorizontalScrollBarVisibility': enumOf('ScrollBarVisibility', 'Hidden'), 'TextBox.VerticalScrollBarVisibility': enumOf('ScrollBarVisibility', 'Hidden'), 'TabControl.TabStripPlacement': enumOf('Dock', 'Top'), 'Viewbox.Stretch': enumOf('Stretch', 'Uniform'), 'Image.Stretch': enumOf('Stretch', 'Uniform'), 'ScaleTransform.ScaleX': dbl(1), 'ProgressBar.Maximum': dbl(100), 'Slider.Maximum': dbl(10), 'StackPanel.Orientation': enumOf('Orientation', 'Vertical'), 'GradientStop.Offset': dbl(0), 'TextBox.TextWrapping': enumOf('TextWrapping', 'NoWrap'), 'TextBlock.TextWrapping': enumOf('TextWrapping', 'NoWrap'), 'Slider.SmallChange': dbl(0.1) }
const TEXT_TYPES = new Set(['string'])

export class UiCollection extends CsList {
  constructor(owner, kind = 'UIElementCollection') { super(kind, []); this.owner = owner }
  changed() { for (const item of this.a) { const ui = item instanceof CsObject ? item.native : item; if (ui instanceof UiObject) ui.parent = this.owner } if (this.kind === 'ItemCollection') this.owner.rt.itemsChanged(this.owner); super.changed(); this.owner.rt.touch() }
  csGet(name) { return name === 'Count' ? this.a.length : undefined }
  csCall(name, values, interp) {
    if (this.kind !== 'ItemCollection') return undefined
    if (name === 'Refresh') { this.owner.rt.itemsChanged(this.owner); this.owner.rt.views.delete(this.owner); this.owner.rt.touch(); return null }
    if (this.bound && /^(Add|Insert|Remove|RemoveAt|Clear)$/.test(name)) interp.fail('InvalidOperationException', 'Operation is not valid while ItemsSource is in use. Access and modify elements with ItemsControl.ItemsSource instead.')
    return undefined
  }
}
const unwrap = (value) => value instanceof CsObject && value.native instanceof UiObject ? value.native : value

export class UiObject {
  constructor(rt, type) {
    this.rt = rt
    this.type = type
    this.csType = type
    this.info = typeInfo(type) || typeInfo('FrameworkElement')
    this.id = nextId
    nextId += 1
    this.props = new Map()
    this.handlers = new Map()
    this.parent = null
    this.owner = null
    this.name = ''
    this.path = null
    this.resources = null
    this.named = null
    this.listeners = null
    this.bindings = null
    this.selected = []
    if (this.info.panel) this.children = new UiCollection(this)
    if (this.info.props.Items) this.items = new UiCollection(this, 'ItemCollection')
    if (this.info.content === 'Inlines') this.inlines = new UiCollection(this, 'InlineCollection')
  }

  get wrapper() { return this.owner || this }
  propType(name) { return this.info.props[name] || ATTACHED[name] || 'object' }

  // Wartość z uwzględnieniem stylów, wyzwalaczy i dziedziczenia.
  value(name) {
    if (this.props.has(name)) { const value = this.props.get(name); return value instanceof TemplateBinding ? value.read() : value }
    const styled = this.rt.styled(this)
    if (styled?.has(name)) { const value = styled.get(name); return value instanceof TemplateBinding ? value.read() : value }
    if (INHERITED.has(name)) for (let parent = this.parent || this.templatedParent; parent; parent = parent.parent || parent.templatedParent) {
      const styledParent = parent.props.has(name) ? parent.props : this.rt.styled(parent)
      if (styledParent?.has(name)) { const value = styledParent.get(name); return value instanceof TemplateBinding ? value.read() : value }
    }
    return this.defaultValue(name)
  }

  defaultValue(name) {
    if (this.defaults?.has(name)) return this.defaults.get(name)
    if (this.type === 'TextBlock' && name === 'Text' && this.inlines?.a.length) return this.inlines.a.map((item) => typeof item === 'string' ? item : item instanceof UiObject ? item.value('Text') || '' : '').join('')
    const own = this.info.chain.map((type) => TYPE_DEFAULTS[`${type}.${name}`]).find((value) => value !== undefined)
    if (own !== undefined) return own
    if (name in DEFAULTS) return DEFAULTS[name]
    const type = this.propType(name)
    if (type === 'double') return dbl(0)
    if (type === 'int') return 0
    if (type === 'bool') return false
    if (type === 'string') return ''
    if (type === 'Thickness') return thickness([0])
    if (ENUMS[type]) return enumOf(type, ENUMS[type][0])
    return null
  }

  has(name) { return this.props.has(name) || Boolean(this.rt.styled(this)?.has(name)) }

  // source: 'code' | 'user' | 'binding' | 'xaml'
  set(name, input, source = 'code') {
    const type = this.propType(name)
    let value = input
    if (typeof value === 'string' && type !== 'object' && !TEXT_TYPES.has(type)) value = fromXaml(type, value)
    else if (type === 'double' && isNumeric(value)) value = num(raw(value), 'double')
    else if (type === 'GridLength' && isNumber(value)) value = new Native('GridLength', { value: raw(value), unit: 'Pixel' })
    if (type === 'string' && value !== null && typeof value !== 'string') value = this.rt.text(value)
    if (type === 'string' && value === null && name === 'Text') value = ''
    if (name === 'SelectedItem' || name === 'SelectedIndex' || name === 'SelectedValue') { this.rt.select(this, name, value, source); return }
    if (this.info.range && name === 'Value') value = dbl(Math.min(Math.max(raw(value), raw(this.value('Minimum'))), raw(this.value('Maximum'))))
    const before = this.value(name)
    this.props.set(name, value)
    const ui = unwrap(value)
    if (ui instanceof UiObject && !['DataContext', 'Owner', 'PlacementTarget', 'CommandTarget', 'Tag', 'CommandParameter', 'Target'].includes(name)) ui.parent = this
    this.rt.touch()
    const same = before === value || (before !== null && value !== null && this.rt.interp?.equals(before, value))
    if (name === 'ItemsSource') this.rt.bindItems(this)
    if (name === 'DataContext') this.rt.contextChanged(this)
    if (source !== 'xaml' && source !== 'binding') this.bindings?.get(name)?.targetChanged(source)
    if (same) return
    this.notify(name)
    if (source === 'xaml' && !['IsChecked', 'Text', 'Value'].includes(name)) return
    this.rt.propertyChanged(this, name, before, value)
  }

  notify(name) { if (this.listeners) for (const listener of [...this.listeners]) listener(name) }

  // --- dostęp z C# ---
  csGet(property) {
    const name = this.info.alias?.[property] ?? property
    if (this.named?.has(name)) return this.named.get(name).wrapper
    const rt = this.rt
    switch (name) {
      case 'Children': return this.children
      case 'Items': { if (!this.props.get('ItemsSource')) return this.items; const view = new UiCollection(this, 'ItemCollection'); view.a = [...rt.itemsOf(this)]; view.bound = true; return view }
      case 'Inlines': return this.inlines
      case 'Name': return this.name
      case 'Dispatcher': return rt.dispatcher
      case 'Parent': return this.parent?.wrapper ?? null
      case 'ActualWidth': case 'ActualHeight': { const box = rt.measure(this); return dbl(box ? (name === 'ActualWidth' ? box.width : box.height) : 0) }
      case 'SelectedItem': if (this.type === 'TreeView') return this.treeSelected ?? null; return this.selected.length ? rt.itemsOf(this)[this.selected[0]] ?? null : null
      case 'SelectedIndex': return this.selected[0] ?? -1
      case 'SelectedItems': { const items = rt.itemsOf(this); return new CsList('List', this.selected.map((index) => items[index])) }
      case 'SelectedValue': { const item = this.csGet('SelectedItem'); const path = this.value('SelectedValuePath'); return item && path ? rt.readPath(item, path) : item }
      case 'HasItems': return rt.itemsOf(this).length > 0
      case 'IsLoaded': return Boolean(rt.windowOf(this)?.shown)
      case 'IsVisible': return this.value('Visibility')?.name === 'Visible'
      case 'IsMouseOver': return Boolean(this.hover)
      case 'IsFocused': case 'IsKeyboardFocused': return rt.focused === this
      case 'Resources': return new ResourceView(this)
      case 'Columns': case 'RowDefinitions': case 'ColumnDefinitions': case 'ToolBars': if (!this.props.has(name)) this.props.set(name, new UiCollection(this, name)); return this.props.get(name)
      case 'SelectionStart': case 'CaretIndex': return rt.element(this)?.selectionStart ?? 0
      case 'SelectionLength': { const element = rt.element(this); return element ? (element.selectionEnd || 0) - (element.selectionStart || 0) : 0 }
      case 'SelectedText': { const element = rt.element(this); return element?.value?.slice(element.selectionStart, element.selectionEnd) ?? '' }
      case 'Windows': return new CsList('List', rt.windows.map((entry) => entry.wrapper))
      case 'MainWindow': return rt.mainWindow?.wrapper ?? null
      case 'Text': if (this.type === 'ComboBox' && !this.value('IsEditable')) { const item = this.csGet('SelectedItem'); return item === null ? '' : rt.itemText(this, item) } break
      case 'LineCount': return String(this.value('Text')).split('\n').length
      case 'TextProperty': break
    }
    if (this.info.props[name] || this.props.has(name) || this.defaults?.has(name)) { const value = this.value(name); return value instanceof UiObject ? value.wrapper : value }
    if (this.info.events.includes(name)) return null
    if (this.type === 'Application' || this.info.chain.includes('FrameworkElement')) return this.info.props[name] ? null : undefined
    return undefined
  }

  csSet(name, value) {
    if (name === 'SelectionStart' || name === 'CaretIndex') { this.rt.later(() => { const element = this.rt.element(this); element?.setSelectionRange?.(raw(value), raw(value)) }); return true }
    if (name === 'MainWindow') { this.rt.mainWindow = unwrap(value); return true }
    if (name === 'Name') { this.name = value; return true }
    if (name === 'DialogResult') { this.props.set(name, value); if (this.modal) this.rt.close(this); else this.rt.interp.fail('InvalidOperationException', 'DialogResult can be set only after Window is created and shown as dialog.'); return true }
    if (!this.info.props[name] && !this.defaults?.has(name)) return false
    if (['ActualWidth', 'ActualHeight', 'Items', 'Children', 'IsMouseOver', 'IsFocused', 'HasItems', 'Parent', 'SelectedItems'].includes(name)) return false
    if (this.type === 'TextBlock' && name === 'Text') this.inlines.a.length = 0
    this.set(name, value, 'code')
    return true
  }

  csEvent(name, handler, add, interp) {
    if (!this.info.events.includes(name)) return false
    const next = interp.combine(this.handlers.get(name) || null, handler, add)
    if (next) this.handlers.set(name, next); else this.handlers.delete(name)
    this.rt.touch()
    return true
  }

  csCall(name, values, interp) {
    const rt = this.rt
    switch (name) {
      case 'InitializeComponent': rt.initialize(this); return null
      case 'Show': rt.show(this); return null
      case 'ShowDialog': return { wait: rt.showDialog(this) }
      case 'Close': rt.close(this); return null
      case 'Hide': this.shown = false; rt.touch(); if (this.modal) { this.modal.finish(this.props.get('DialogResult') ?? false); this.modal = null } return null
      case 'Activate': rt.activate(this); return true
      case 'Focus': rt.focused = this; rt.later(() => rt.element(this)?.focus?.()); return true
      case 'Clear': if (this.info.props.Text) { this.set('Text', '', 'code'); return null } if (this.info.props.Password) { this.set('Password', '', 'code'); return null } return undefined
      case 'AppendText': this.set('Text', `${this.value('Text')}${values[0]}`, 'code'); return null
      case 'SelectAll': if (this.info.chain.includes('Selector')) { this.selected = rt.itemsOf(this).map((_, index) => index); rt.touch() } else rt.later(() => rt.element(this)?.select?.()); return null
      case 'UnselectAll': rt.select(this, 'SelectedIndex', -1, 'code'); return null
      case 'Select': rt.later(() => rt.element(this)?.setSelectionRange?.(raw(values[0]), raw(values[0]) + raw(values[1]))); return null
      case 'ScrollToEnd': case 'ScrollToBottom': rt.later(() => { const element = rt.element(this); if (element) element.scrollTop = element.scrollHeight }); return null
      case 'ScrollToHome': case 'ScrollToTop': rt.later(() => { const element = rt.element(this); if (element) element.scrollTop = 0 }); return null
      case 'ScrollIntoView': case 'BringIntoView': rt.later(() => rt.element(this)?.querySelector?.('.wpf-item-selected')?.scrollIntoView?.({ block: 'nearest' })); return null
      case 'Refresh': return null
      case 'FindName': return this.named?.get(values[0])?.wrapper ?? null
      case 'FindResource': case 'TryFindResource': { const found = rt.resource(this, values[0]); if (found === undefined && name === 'FindResource') interp.fail('InvalidOperationException', `'${values[0]}' resource not found.`); return found ?? null }
      case 'SetValue': this.setDependency(values[0], values[1]); return null
      case 'GetValue': { const key = values[0].f.name; if (values[0].f.metadata && !this.defaults?.has(key)) (this.defaults ||= new Map()).set(key, values[0].f.initial); return this.value(key) }
      case 'ClearValue': this.props.delete(values[0].f.name); rt.touch(); return null
      case 'SetBinding': rt.bind(this, values[0].f.name, bindingFromObject(values[1])); return null
      case 'GetBindingExpression': return this.bindings?.get(values[0].f.name) ?? null
      case 'CaptureMouse': case 'Undo': case 'Redo': case 'Copy': case 'Cut': case 'Paste': case 'DragMove': return name === 'CaptureMouse' ? true : null
      case 'ReleaseMouseCapture': case 'UpdateLayout': case 'InvalidateVisual': case 'ApplyTemplate': case 'CommitEdit': case 'CancelEdit': return null
      case 'BeginAnimation': { const to = values[1]?.f?.To; if (to !== undefined && to !== null) { this.animate = raw(values[1].f.Duration?.f?.ms ?? 300); this.set(values[0].f.name, to, 'code') } return null }
      case 'Shutdown': rt.exit(values[0] ? raw(values[0]) : 0); return null
      case 'Run': return null
      case 'OnClosed': case 'OnClosing': case 'OnKeyDown': case 'OnContentRendered': case 'OnStartup': case 'OnExit': case 'OnInitialized': case 'OnActivated': case 'OnPropertyChanged': return null
      default: return undefined
    }
  }

  setDependency(property, value) {
    const { name, metadata, callback } = property.f
    if (metadata && !this.defaults?.has(name)) (this.defaults ||= new Map()).set(name, property.f.initial)
    if (name.includes('.') || this.info.props[name] || !metadata) { this.set(name, value, 'code'); return }
    const before = this.value(name)
    this.props.set(name, value)
    this.bindings?.get(name)?.targetChanged('code')
    this.rt.touch()
    this.notify(name)
    if (callback && !this.rt.interp.equals(before, value)) this.rt.call(callback, [this.wrapper, new Native('DependencyPropertyChangedEventArgs', { OldValue: before, NewValue: value, Property: property })])
  }
}

class ResourceView {
  constructor(owner) { this.owner = owner; this.csType = 'ResourceDictionary' }
  csIndex([key]) { return this.owner.rt.resource(this.owner, key) ?? null }
  csSetIndex([key], value) { (this.owner.resources ||= new Map()).set(key, { value }); this.owner.rt.touch(); this.owner.rt.refreshDynamic() }
  csCall(name, values) { if (name === 'Add') { this.csSetIndex([values[0]], values[1]); return null } if (name === 'Contains') return this.owner.rt.resource(this.owner, values[0]) !== undefined; return undefined }
  csGet() { return undefined }
}

class TemplateBinding { constructor(parent, name) { this.parent = parent; this.name = name } read() { return this.parent.value(this.name) } }

function bindingFromObject(object) { const f = object.f; return { path: f.Path?.f?.Path ?? f.Path ?? '', mode: f.Mode?.name, trigger: f.UpdateSourceTrigger?.name, format: f.StringFormat, converter: f.Converter, parameter: f.ConverterParameter, source: f.Source, elementName: f.ElementName } }

const TWO_WAY = new Set(['Text', 'IsChecked', 'SelectedItem', 'SelectedIndex', 'SelectedValue', 'Value', 'SelectedDate', 'IsExpanded', 'IsSelected', 'IsToggled', 'Date'])

export class BindingExpression {
  constructor(rt, target, property, options) {
    this.rt = rt; this.target = target; this.property = property; this.options = options; this.subscriptions = []; this.csType = 'BindingExpression'
    const mode = options.mode && options.mode !== 'Default' ? options.mode : TWO_WAY.has(property) && !['TextBlock', 'ProgressBar', 'Label', 'Run', 'MauiLabel', 'MauiButton'].includes(target.type) ? 'TwoWay' : 'OneWay'
    this.mode = mode
    this.trigger = options.trigger && options.trigger !== 'Default' ? options.trigger : property === 'Text' && target.type === 'TextBox' ? 'LostFocus' : 'PropertyChanged'
    this.segments = String(options.path || '').trim().replace(/\[/g, '.[').split(/\.(?![^(]*\))/).filter((segment) => segment && segment !== '.')
  }

  release() { for (const unsubscribe of this.subscriptions) unsubscribe(); this.subscriptions = [] }

  root() {
    const { options, target, rt } = this
    if (options.elementName) return rt.findName(target, options.elementName)
    if (options.source !== undefined && options.source !== null) return options.source
    if (options.relative) {
      const { mode, ancestor } = options.relative
      if (mode === 'Self') return target
      if (mode === 'TemplatedParent') { for (let current = target; current; current = current.parent) if (current.templatedParent) return current.templatedParent; return null }
      for (let current = target.parent; current; current = current.parent || current.templatedParent) if (!ancestor || current.info.chain.includes(ancestor) || current.owner?.cls.isA(ancestor)) return current.wrapper
      return null
    }
    if (this.property === 'DataContext') return target.parent ? target.parent.value('DataContext') : null
    return target.value('DataContext')
  }

  refresh() {
    this.release()
    const { rt, target, property, options } = this
    let current = this.root()
    this.source = current
    this.parentObject = null
    let failed = current === null || current === undefined
    for (let index = 0; index < this.segments.length && !failed; index += 1) {
      const segment = this.segments[index]
      this.subscriptions.push(rt.observe(current, segment.replace(/^\[.*/, 'Item[]'), () => { if (!this.writing) this.refresh() }))
      this.parentObject = current
      const next = rt.readMember(current, segment)
      if (next === undefined) { rt.output(`System.Windows.Data Error: 40 : BindingExpression path error: '${segment}' property not found on 'object' ''${rt.typeName(current)}''. BindingExpression:Path=${options.path}; target element is '${target.type}' (Name='${target.name}'); target property is '${property}'`); failed = true; break }
      current = next
      if (current === null && index < this.segments.length - 1) failed = true
    }
    if (this.mode === 'OneWayToSource') return
    let value = failed ? options.fallback ?? null : current
    if (value === null && options.targetNull !== undefined) value = options.targetNull
    if (options.converter && !failed) value = rt.convert(options.converter, 'Convert', value, target.propType(property), options.parameter)
    if (options.format && value !== null && ['string', 'object'].includes(target.propType(property))) value = options.format.includes('{') ? formatString(options.format, [value], rt.interp, true) : stringify(value, rt.interp, options.format, true).replace('¤', '$')
    if (value === null && failed) { if (property === 'Text' || property === 'Content') target.set(property, property === 'Text' ? '' : null, 'binding'); else if (!['DataContext', 'ItemsSource', 'SelectedItem'].includes(property)) { target.props.delete(property); rt.touch(); return } }
    // Wiązania formatują liczby według en-US, nie według języka systemu.
    if (target.propType(property) === 'string' && value !== null && typeof value !== 'string') value = stringify(value, rt.interp, '', true)
    target.invalid = false
    target.set(property, value, 'binding')
  }

  targetChanged(source) {
    if (this.mode !== 'TwoWay' && this.mode !== 'OneWayToSource') { if (source === 'code') { this.release(); this.target.bindings.delete(this.property) } return }
    if (this.trigger === 'LostFocus' && source === 'user') { this.dirty = true; return }
    if (this.trigger === 'Explicit') return
    this.commit()
  }

  commit() {
    this.dirty = false
    const { rt, target, property } = this
    if (!this.segments.length || !this.parentObject) return
    let value = target.info.chain.includes('Selector') && property.startsWith('Selected') ? target.csGet(property) : target.value(property)
    const segment = this.segments.at(-1)
    const object = this.parentObject
    const member = object instanceof CsObject ? object.cls.findProp(segment) : null
    if (member && !member.set) return
    const type = member?.type
    if (this.options.converter) value = rt.convert(this.options.converter, 'ConvertBack', value, type?.name, this.options.parameter)
    else if (type && typeof value === 'string' && type.name !== 'string' && type.name !== 'object') {
      const parsed = ['int', 'double', 'decimal', 'float', 'long', 'short', 'byte'].includes(type.name) ? parseNumber(value, type.name, true) : type.name === 'DateTime' ? parseDate(value) : value
      if (parsed === null || parsed === undefined) { target.invalid = !(type.nullable && value === ''); rt.touch(); if (target.invalid) return; value = null } else value = parsed
    }
    target.invalid = false
    const self = this
    this.writing = true
    rt.spawn({ *run() { try { yield* rt.interp.setMember(object, segment, value, null) } finally { self.writing = false } self.refreshQuiet() } }.run())
  }

  refreshQuiet() { const focused = this.rt.focused === this.target && this.property === 'Text' && this.trigger === 'PropertyChanged'; if (!focused) this.refresh(); else { this.release(); const text = this.target.value('Text'); this.refresh(); if (this.target.value('Text') !== text && Number(this.target.value('Text')) === Number(text.replace(',', '.'))) this.target.set('Text', text, 'binding') } }
  csCall(name) { if (name === 'UpdateSource') { this.commit(); return null } if (name === 'UpdateTarget') { this.refresh(); return null } return undefined }
  csGet() { return undefined }
}

const KEY_NAMES = { Enter: 'Enter', Escape: 'Escape', ' ': 'Space', Tab: 'Tab', Backspace: 'Back', Delete: 'Delete', ArrowLeft: 'Left', ArrowRight: 'Right', ArrowUp: 'Up', ArrowDown: 'Down', Home: 'Home', End: 'End', PageUp: 'PageUp', PageDown: 'PageDown', Insert: 'Insert', Shift: 'LeftShift', Control: 'LeftCtrl', Alt: 'LeftAlt', ',': 'OemComma', '.': 'OemPeriod', '-': 'OemMinus', '+': 'OemPlus', '=': 'OemPlus' }
export const keyName = (event) => KEY_NAMES[event.key] || (/^Numpad\d$/.test(event.code) ? `NumPad${event.code.slice(6)}` : /^Key[A-Z]$/.test(event.code) ? event.code.slice(3) : /^Digit\d$/.test(event.code) ? `D${event.code.slice(5)}` : event.code === 'NumpadAdd' ? 'Add' : event.code === 'NumpadSubtract' ? 'Subtract' : event.key)
const BUBBLING = /^(Key|Mouse|Text(?!Changed)|Drag|Drop|GotFocus|LostFocus|Click)/

export class WpfRuntime {
  // files: [{ name, content }], hooks: { output, change, pause, stopped }
  constructor(files, { design = false, hooks = {}, breakpoints = [] } = {}) {
    this.files = files
    this.design = design
    this.hooks = hooks
    this.version = 0
    this.windows = []
    this.dialogs = []
    this.elements = new Map()
    this.timers = new Set()
    this.queue = []
    this.active = null
    this.paused = null
    this.dead = false
    this.focused = null
    this.modifiers = 0
    this.resources = new Map()
    this.observers = new WeakMap()
    this.views = new WeakMap()
    this.breakpoints = breakpoints
    this.step = null
    this.subscribers = new Set()
    this.dispatcher = { csType: 'Dispatcher', csGet: () => undefined, csCall: (name, values, interp) => { if (name === 'Invoke') return interp.callDelegate(values.find((value) => value instanceof Delegate || value instanceof Multicast), []); if (name === 'BeginInvoke' || name === 'InvokeAsync') { const delegate = values.find((value) => value instanceof Delegate || value instanceof Multicast); this.later(() => this.call(delegate, [])); return new CsTask() } if (name === 'CheckAccess') return true; return undefined } }
    this.sources = new Map(files.filter((file) => file.name.endsWith('.xaml')).map((file) => [file.name, file.parsed || parseXaml(file.content)]))
    this.xamlByClass = new Map()
    for (const [name, parsed] of this.sources) if (parsed.root) this.xamlByClass.set((attr(parsed.root, 'x:Class') || name.replace(/\.xaml$/, '')).split('.').at(-1), parsed)
    const app = this.sources.get('App.xaml')?.root
    this.app = new UiObject(this, 'Application')
    this.interp = design ? null : new Interpreter(files.filter((file) => file.name.endsWith('.cs')), this.host())
    if (!design) this.interp.namespace = /namespace\s+([\w.]+)/.exec(files.find((file) => file.name.endsWith('.cs'))?.content || '')?.[1] || 'WpfCourse'
    if (app) this.loadAppResources(app)
  }

  // --- powiadamianie widoku ---
  subscribe = (listener) => { this.subscribers.add(listener); return () => this.subscribers.delete(listener) }
  snapshot = () => this.shownVersion || 0
  touch() { this.version += 1; if (!this.scheduled) { this.scheduled = true; queueMicrotask(() => this.flush()) } }
  flush() { this.scheduled = false; this.shownVersion = this.version; for (const listener of this.subscribers) listener() }
  later(callback) { if (typeof requestAnimationFrame === 'undefined') { setTimeout(callback, 0); return } requestAnimationFrame(() => requestAnimationFrame(() => { if (!this.dead) callback() })) }
  element(ui) { return this.elements.get(ui.id) || null }
  measure(ui) { const element = this.element(ui); return element ? { width: element.offsetWidth ?? 0, height: element.offsetHeight ?? 0 } : null }
  output(message, newline = true) { this.hooks.output?.(message, newline) }
  text(value) { return value === null || value === undefined ? '' : this.interp ? this.interp.runSync(this.interp.text(value)) : typeof value === 'string' ? value : String(value) }
  typeName(value) { return value instanceof CsObject ? value.cls.name : value?.type || this.interp?.typeNameOf(value) || 'object' }

  // --- host interpretera ---
  host() {
    const rt = this
    return {
      spawn: (generator, frames) => rt.spawn(generator, frames),
      timer: (callback, ms) => rt.timeout(() => { callback(); rt.pump() }, ms),
      output: (message, newline) => rt.output(message, newline),
      exit: () => rt.exit(0),
      typeRef: (name) => HOST_TYPES.has(name) || Boolean(typeInfo(name)) || Boolean(ENUMS[name]) || /EventArgs$/.test(name),
      iterate: (value) => value instanceof UiObject && value.items ? rt.itemsOf(value) : null,
      isA: (value, name) => value instanceof UiObject ? value.info.chain.includes(name) || ['DependencyObject', 'Visual', 'object'].includes(name) : value?.csType === name,
      enumOf: (type, value) => { const name = (ENUMS[type] || []).find((entry, index) => (ENUM_VALUES[type]?.[entry] ?? index) === value); return name ? enumOf(type, name) : null },
      enumValues: (type) => (ENUMS[type] || []).map((name) => enumOf(type, name)),
      defaultOf: (name) => ENUMS[name] ? enumOf(name, ENUMS[name][0]) : name === 'Thickness' ? thickness([0]) : null,
      staticMember: (type, name) => rt.staticMember(type, name),
      staticCall: (type, name, values) => rt.staticCall(type, name, values),
      create: (type, values, interp, self, args) => rt.create(type, values, self, args),
    }
  }

  staticMember(type, name) {
    if (ENUMS[type]?.includes(name)) return enumOf(type, name)
    if (type === 'Brushes') return BRUSHES[name] ? brushOf(BRUSHES[name]) : undefined
    if (type === 'Colors') return BRUSHES[name] ? colorOf(BRUSHES[name]) : undefined
    if (type === 'FontWeights') return enumOf('FontWeight', name)
    if (type === 'FontStyles') return enumOf('FontStyle', name)
    if (type === 'Cursors') return enumOf('Cursor', name)
    if (type === 'TextDecorations') return enumOf('TextDecorations', name)
    if (type === 'Key') return new EnumValue('Key', { Return: 'Enter', Esc: 'Escape' }[name] || name, [...name].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) | 0, 7))
    if (type === 'Keyboard' && name === 'Modifiers') return new EnumValue('ModifierKeys', ENUMS.ModifierKeys.find((entry) => ENUM_VALUES.ModifierKeys[entry] === this.modifiers) || String(this.modifiers), this.modifiers)
    if (type === 'Application' && name === 'Current') return this.app.wrapper
    if (type === 'DispatcherPriority' || type === 'GridUnitType' || type === 'DragDropEffects' || type === 'UriKind' || type === 'ListSortDirection') return new EnumValue(type, name, 0)
    if (type === 'GridLength' && name === 'Auto') return gridLength('Auto')
    if (type === 'Dispatcher' && name === 'CurrentDispatcher') return this.dispatcher
    if (type === 'DependencyProperty' && name === 'UnsetValue') return null
    if (/Property$/.test(name) && (typeInfo(type) || ATTACHED[`${type}.${name.slice(0, -8)}`])) { const property = name.slice(0, -8); return new Native('DependencyProperty', { name: ATTACHED[`${type}.${property}`] ? `${type}.${property}` : property, metadata: null }) }
    return undefined
  }

  staticCall(type, name, values) {
    const interp = this.interp
    if (type === 'MessageBox' && name === 'Show') {
      const args = values[0] instanceof CsObject || values[0] instanceof UiObject ? values.slice(1) : values
      const task = new CsTask()
      const dialog = { kind: 'message', id: nextId, text: this.text(args[0]), caption: this.text(args[1] ?? ''), buttons: args[2]?.name || 'OK', icon: args[3]?.name || 'None', close: (result) => { this.dialogs = this.dialogs.filter((entry) => entry !== dialog); this.touch(); task.finish(enumOf('MessageBoxResult', result)); this.pump() } }
      nextId += 1
      this.dialogs = [...this.dialogs, dialog]
      this.touch()
      return { wait: task }
    }
    const attached = /^(Set|Get)(\w+)$/.exec(name)
    if (attached && ATTACHED[`${type}.${attached[2]}`]) {
      const ui = unwrap(values[0])
      if (!(ui instanceof UiObject)) interp.nullRef()
      const key = `${type}.${attached[2]}`
      if (attached[1] === 'Get') return ui.props.get(key) ?? (ATTACHED[key] === 'int' ? type === 'Grid' && /Span/.test(name) ? 1 : 0 : dbl(NaN))
      ui.set(key, values[1], 'code')
      return null
    }
    if (type === 'Color') { if (name === 'FromRgb') return colorFrom(255, ...values); if (name === 'FromArgb') return colorFrom(...values) }
    if (type === 'ColorConverter' && name === 'ConvertFromString') { const css = cssColor(values[0]); return css ? colorOf(css) : interp.fail('FormatException', 'Token is not valid.') }
    if (type === 'Keyboard') { if (name === 'IsKeyDown') return Boolean(this.keys?.has(values[0].name)); if (name === 'ClearFocus') { this.later(() => document.activeElement?.blur()); return null } if (name === 'Focus') { unwrap(values[0]).csCall('Focus', []); return null } }
    if (type === 'Mouse' && name === 'GetPosition') return new Native('Point', { X: dbl(this.mouse?.x || 0), Y: dbl(this.mouse?.y || 0) })
    if (type === 'Clipboard') { if (name === 'SetText') { this.clipboard = values[0]; globalThis.navigator?.clipboard?.writeText(values[0]).catch(() => {}); return null } if (name === 'GetText') return this.clipboard || ''; if (name === 'ContainsText') return Boolean(this.clipboard) }
    if (type === 'DependencyProperty' && /^Register/.test(name)) { const metadata = values[3] || null; return new Native('DependencyProperty', { name: values[0], metadata: metadata || {}, initial: metadata?.f.initial ?? interp.defaultOf({ name: values[1]?.name || 'object' }), callback: metadata?.f.callback || null }) }
    if (type === 'CommandManager') { this.touch(); return null }
    if (type === 'VisualTreeHelper' || type === 'LogicalTreeHelper') { const ui = unwrap(values[0]); if (name === 'GetParent') return ui.parent?.wrapper ?? null; if (name === 'GetChildrenCount') return ui.children?.a.length ?? 0; if (name === 'GetChild') return ui.children.a[raw(values[1])] }
    if (type === 'Application' && name === 'LoadComponent') return null
    return undefined
  }

  create(type, values, self, typeArgs) {
    const number = (index) => raw(values[index])
    switch (type) {
      case 'DispatcherTimer': return new UiTimer(this)
      case 'SolidColorBrush': return brushOf(values[0]?.f.css || 'transparent')
      case 'LinearGradientBrush': return new Native('LinearGradientBrush', { css: values.length >= 2 ? `linear-gradient(${raw(values[2] ?? 90) + 90}deg, ${values[0].f.css}, ${values[1].f.css})` : 'transparent' })
      case 'BrushConverter': return { csType: type, csGet: () => undefined, csCall: (name, [text]) => { if (!/^ConvertFrom/.test(name)) return undefined; const css = cssColor(text); return css ? brushOf(css) : this.interp.fail('FormatException', 'Token is not valid.') } }
      case 'Thickness': return thickness(values.length ? values : [0])
      case 'CornerRadius': return corner(values.length ? values : [0])
      case 'GridLength': return new Native('GridLength', { value: number(0), unit: values[1]?.name || 'Pixel' })
      case 'Point': return new Native('Point', { X: dbl(number(0)), Y: dbl(number(1)) })
      case 'Size': return new Native('Size', { Width: dbl(number(0)), Height: dbl(number(1)) })
      case 'Uri': return new Native('Uri', { OriginalString: values[0], AbsoluteUri: values[0] })
      case 'BitmapImage': return new Native('BitmapImage', { url: values[0]?.f.OriginalString || '', UriSource: values[0] ?? null })
      case 'FontFamily': return new Native('FontFamily', { Source: values[0] })
      case 'Duration': return new Native('Duration', { ms: values[0]?.f.ms || 0 })
      case 'DoubleAnimation': return new Native(type, { From: values.length > 2 ? values[0] : null, To: values.length > 2 ? values[1] : values[0] ?? null, Duration: values.at(-1) instanceof Native ? values.at(-1) : null, AutoReverse: false, RepeatBehavior: null })
      case 'RotateTransform': return new Native(type, { Angle: values[0] ?? dbl(0), CenterX: dbl(0), CenterY: dbl(0) })
      case 'ScaleTransform': return new Native(type, { ScaleX: values[0] ?? dbl(1), ScaleY: values[1] ?? dbl(1) })
      case 'TranslateTransform': return new Native(type, { X: values[0] ?? dbl(0), Y: values[1] ?? dbl(0) })
      case 'PropertyMetadata': case 'FrameworkPropertyMetadata': return new Native('PropertyMetadata', { initial: values[0] instanceof Delegate ? null : values[0] ?? null, callback: values.find((value) => value instanceof Delegate) || null })
      case 'PropertyPath': return new Native(type, { Path: values[0] })
      case 'Binding': return new Native('Binding', { Path: values[0] ?? '', Mode: null, Source: null, StringFormat: null, Converter: null, ConverterParameter: null, UpdateSourceTrigger: null, ElementName: null })
      case 'BooleanToVisibilityConverter': return new Native(type, {})
      case 'RoutedEventArgs': case 'SelectionChangedEventArgs': return new Native(type, { Handled: false, Source: null, OriginalSource: null })
      case 'OpenFileDialog': case 'SaveFileDialog': return new FileDialog(this, type)
      case 'PointCollection': return new CsList('List', [])
      case 'RoutedEventHandler': case 'MouseButtonEventHandler': case 'KeyEventHandler': case 'SelectionChangedEventHandler': case 'TextChangedEventHandler': return values[0]
      case 'Application': return this.app
    }
    if (!typeInfo(type) || ['Style', 'Setter', 'Trigger', 'DataTemplate'].includes(type)) return null
    const ui = this.make(type)
    if (self) ui.owner = self
    if (type === 'Run' && values.length) ui.set('Text', values[0])
    void typeArgs
    return ui
  }

  make(type) { return new UiObject(this, type) }

  // --- budowanie drzewa z XAML ---
  loadAppResources(root) { const element = root.children.find((child) => child.local === 'Application.Resources'); if (element) this.collectResources(this.app, element.children); const uri = attr(root, 'StartupUri'); if (uri) this.startupUri = uri; this.appNode = root }

  collectResources(owner, nodes) {
    owner.resources ||= new Map()
    for (const node of nodes) {
      if (node.local === 'ResourceDictionary') {
        const source = attr(node, 'Source')
        const external = source && this.sources.get(source.split('/').pop())?.root
        if (external) this.collectResources(owner, external.children)
        this.collectResources(owner, node.children.flatMap((child) => child.local === 'ResourceDictionary.MergedDictionaries' ? child.children : [child]))
        continue
      }
      if (isPropertyElement(node)) continue
      const key = attr(node, 'x:Key') ?? (node.local === 'Style' ? `type:${typeOfMarkup(attr(node, 'TargetType'))}` : node.local === 'DataTemplate' ? `data:${typeOfMarkup(attr(node, 'DataType'))}` : null)
      if (key) owner.resources.set(typeOfMarkup(key), { node, owner })
    }
  }

  resource(ui, key) {
    const lookup = key instanceof TypeRef ? `type:${key.name}` : key
    for (let current = ui; current; current = current.parent || current.templatedParent) if (current.resources?.has(lookup)) return this.resourceValue(current.resources.get(lookup))
    return this.app.resources?.has(lookup) ? this.resourceValue(this.app.resources.get(lookup)) : undefined
  }

  resourceValue(entry) { if (!('value' in entry)) { entry.value = null; entry.value = this.buildValue(entry.node, entry.owner, { code: entry.owner.owner }) } return entry.value }

  initialize(ui) {
    const self = ui.owner
    const parsed = this.xamlByClass.get(self?.cls.name)
    if (!parsed?.root) { if (self) this.output(`Nie znaleziono pliku XAML dla klasy ${self.cls.name}.`); return }
    ui.named = new Map()
    const context = { code: self, names: ui.named, scope: ui }
    if (ui.type === 'Window' && parsed.root.local !== 'Window' && typeInfo(parsed.root.local)) { if (!ui.props.has('Width')) { ui.set('Width', 520, 'xaml'); ui.set('Height', 360, 'xaml') } ui.set('Title', 'MainWindow', 'xaml'); ui.set('Content', this.build(parsed.root, ui, context), 'xaml') }
    else this.applyNode(ui, parsed.root, context)
    ui.initialized = true
  }

  buildRoot(parsed) {
    const node = parsed.root
    const type = typeInfo(node.local) && isVisual(node.local) ? node.local : 'Window'
    const ui = this.make(type)
    ui.named = new Map()
    ui.path = ''
    const context = { code: null, names: ui.named, scope: ui }
    if (type !== node.local) { ui.path = null; ui.set('Content', this.build(node, ui, context), 'xaml') } else this.applyNode(ui, node, context)
    return ui
  }

  build(node, parent, context) {
    const custom = node.prefix && !['x', 'sys'].includes(node.prefix) ? this.interp?.classes.get(node.local) : null
    let ui
    if (custom && this.interp) {
      const object = this.interp.runSync(this.interp.construct(custom, []))
      if (!(object.native instanceof UiObject)) return object
      ui = object.native
    } else if (this.design && node.prefix && this.xamlByClass.has(node.local)) {
      const source = this.xamlByClass.get(node.local).root
      ui = new UiObject(this, 'UserControl')
      if (source !== context.designing) this.applyNode(ui, source, { code: null, names: new Map(), scope: ui, designing: source, template: true })
    } else if (!isVisual(node.local) && !typeInfo(node.local)?.inline && !['RowDefinition', 'ColumnDefinition', 'GridView', 'GridViewColumn'].includes(node.local) && !/^DataGrid\w*Column$/.test(node.local)) {
      if (typeInfo(node.local) || node.prefix) return this.buildValue(node, parent, context)
      ui = new UiObject(this, 'FrameworkElement')
      ui.unknown = node.name
    } else ui = this.make(node.local)
    ui.parent = parent
    if (context.templatedParent && !parent) ui.templatedParent = context.templatedParent
    this.applyNode(ui, node, context)
    return ui
  }

  applyNode(ui, node, context) {
    ui.node = node
    if (!context.template && this.design) ui.path = pathOf(node)
    // Zasoby muszą być dostępne, zanim atrybuty użyją {StaticResource}.
    for (const child of node.children) if (/\.Resources$/.test(child.local)) this.collectResources(ui, child.children)
    const name = attr(node, 'x:Name') || attr(node, 'Name')
    if (name) { ui.name = name; context.names?.set(name, ui) }
    const range = ['Minimum', 'Maximum']
    const attributes = [...node.attrs].sort((a, b) => Number(range.includes(b.name)) - Number(range.includes(a.name)) || Number(a.name === 'SelectedIndex' || a.name === 'SelectedItem') - Number(b.name === 'SelectedIndex' || b.name === 'SelectedItem'))
    const late = []
    for (const entry of attributes) {
      if (entry.name === 'xmlns' || /^(xmlns|x|d|mc):/.test(entry.name) || entry.name === 'Name') continue
      if (/^Selected(Index|Item|Value)$/.test(entry.name)) { late.push(entry); continue }
      this.applyAttribute(ui, entry.name, entry.value, context)
    }
    for (const child of node.children) if (isPropertyElement(child) && !/\.Resources$/.test(child.local)) this.applyPropertyElement(ui, child, context)
    const content = contentChildren(node)
    if (content.length || node.text) this.applyContent(ui, content, node, context)
    for (const entry of late) this.applyAttribute(ui, entry.name, entry.value, context)
  }

  applyAttribute(ui, name, text, context) {
    const property = name.includes('.') && name.split('.')[0] === ui.type ? name.split('.')[1] : name
    if (ui.info.events.includes(property)) {
      if (!this.interp || !context.code) return
      const methods = context.code.cls.findMethod(text)
      if (!methods) { this.output(`Brak metody ${text} dla zdarzenia ${property}.`); return }
      ui.handlers.set(property, this.interp.combine(ui.handlers.get(property) || null, this.interp.methodGroup(context.code, methods, text), true))
      return
    }
    const markup = text.startsWith('{') ? parseMarkup(text) : null
    if (markup) { this.applyMarkup(ui, property, markup, context); return }
    const custom = ui.owner && ui.owner !== context.scope?.owner ? ui.owner.cls.findProp(property) : null
    if (custom) { const type = custom.type.name; const value = ['int', 'double', 'decimal', 'bool'].includes(type) ? (type === 'bool' ? /true/i.test(text) : parseNumber(text, type, true)) : fromXaml(type, text); this.interp.runSync(this.interp.setMember(ui.owner, property, value, null)); return }
    ui.set(property, text.startsWith('{}') ? text.slice(2) : ui.propType(property) === 'object' ? text : fromXaml(ui.propType(property), text), 'xaml')
  }

  markupValue(markup, ui, context) {
    switch (markup.name) {
      case 'StaticResource': case 'DynamicResource': { const key = markup.positional[0] ?? markup.named.ResourceKey; const nested = key?.startsWith('{') ? parseMarkup(key) : null; return this.resource(ui, nested ? `type:${typeOfMarkup(nested.positional[0])}` : key) ?? null }
      case 'Null': return null
      case 'Type': return new TypeRef(typeOfMarkup(markup.positional[0]), this.interp?.classes.get(typeOfMarkup(markup.positional[0])) || null)
      case 'Static': { const [type, member] = markup.positional[0].replace(/^.*:/, '').split('.'); return this.interp ? this.interp.runSync(this.interp.getMember(this.interp.resolveType(type), member, null)) : null }
      default: void context; return null
    }
  }

  applyMarkup(ui, property, markup, context) {
    if (markup.name === 'Binding') {
      const { named, positional } = markup
      const relative = named.RelativeSource ? parseMarkup(named.RelativeSource) : null
      const value = (text) => { const inner = text?.startsWith?.('{') ? parseMarkup(text) : null; return inner ? this.markupValue(inner, ui, context) : text }
      const options = { path: named.Path ?? positional[0] ?? '', mode: named.Mode, trigger: named.UpdateSourceTrigger, format: named.StringFormat, elementName: named.ElementName, converter: value(named.Converter), parameter: value(named.ConverterParameter), fallback: value(named.FallbackValue), targetNull: value(named.TargetNullValue), source: value(named.Source), relative: relative ? { mode: relative.positional[0] || relative.named.Mode || 'FindAncestor', ancestor: typeOfMarkup(relative.named.AncestorType) } : null }
      if (['DisplayMemberBinding', 'Binding'].includes(property)) { ui.props.set(property, options); return }
      if (this.design) { if (['Text', 'Content', 'Title', 'Header'].includes(property)) ui.designBinding = options.path; return }
      this.bind(ui, property, options)
      return
    }
    if (markup.name === 'TemplateBinding') { const parent = context.templatedParent; if (parent) ui.props.set(property, new TemplateBinding(parent, markup.positional[0] ?? markup.named.Property)); return }
    const value = this.markupValue(markup, ui, context)
    if (markup.name === 'DynamicResource') (this.dynamic ||= []).push({ ui, property, key: markup.positional[0] })
    ui.set(property, value, 'xaml')
  }

  refreshDynamic() { for (const { ui, property, key } of this.dynamic || []) ui.set(property, this.resource(ui, key) ?? null, 'binding') }

  applyPropertyElement(ui, node, context) {
    const property = node.local.split('.').at(-1)
    if (property === 'Children' && ui.children) { this.applyContent(ui, node.children, node, context); return }
    if (property === 'Items' && ui.items) { this.applyContent(ui, node.children, node, context); return }
    if (['RowDefinitions', 'ColumnDefinitions', 'Columns', 'ToolBars'].includes(property)) { const list = ui.csGet(property); for (const child of node.children) { const item = this.build(child, ui, context); item.parent = ui; list.a.push(item) } return }
    if (property === 'Triggers' || property === 'InputBindings' || property === 'CommandBindings') { if (property === 'InputBindings') { ui.keyBindings = node.children.map((child) => { const binding = new UiObject(this, 'FrameworkElement'); binding.parent = ui; for (const entry of child.attrs) { const markup = parseMarkup(entry.value); if (markup?.name === 'Binding') this.bind(binding, entry.name, { path: markup.named.Path ?? markup.positional[0] ?? '' }); else binding.props.set(entry.name, entry.value) } return binding }) } return }
    const items = node.children.filter((child) => !isPropertyElement(child))
    if (!items.length) { if (node.text) ui.set(property, fromXaml(ui.propType(property), node.text), 'xaml'); return }
    if (items[0].local === 'Binding' && !items[0].prefix) { this.applyMarkup(ui, property, { name: 'Binding', positional: [], named: Object.fromEntries(items[0].attrs.map((entry) => [entry.name, entry.value])) }, context); return }
    if (items[0].local === 'MultiBinding') { this.output('Symulacja nie obsługuje MultiBinding.'); return }
    const value = this.build(items[0], ui, context)
    ui.set(property, value, 'xaml')
  }

  applyContent(ui, nodes, node, context) {
    const target = ui.info.content
    if (ui.type === 'TextBlock' || ui.info.content === 'Inlines') {
      const parts = ui.inlines.a
      const source = node
      const text = source.text
      if (!nodes.length) { if (ui.type === 'TextBlock') ui.set('Text', text, 'xaml'); else ui.set('Text', text, 'xaml'); return }
      // Tekst i elementy w kolejności z pliku; białe znaki na brzegach są pomijane jak w WPF.
      const mixed = source.parts.filter((part) => typeof part === 'string' || nodes.includes(part))
      mixed.forEach((part, index) => {
        if (typeof part !== 'string') { parts.push(this.build(part, ui, context)); return }
        const value = index === 0 ? part.trimStart() : index === mixed.length - 1 ? part.trimEnd() : part
        if (value) parts.push(value)
      })
      return
    }
    if (target === 'Children') { for (const child of nodes) { const item = this.build(child, ui, context); const visual = unwrap(item); if (visual instanceof UiObject) ui.children.a.push(item) } return }
    if (target === 'Items') { for (const child of nodes) { const item = this.build(child, ui, context); ui.items.a.push(item) } this.itemsChanged(ui); return }
    if (target === 'Columns') { const list = ui.csGet('Columns'); for (const child of nodes) list.a.push(this.build(child, ui, context)); return }
    if (target === 'ToolBars') { const list = ui.csGet('ToolBars'); for (const child of nodes) list.a.push(this.build(child, ui, context)); return }
    if (!target) return
    if (nodes.length) ui.set(target, this.build(nodes[0], ui, context), 'xaml')
    else if (node.text) ui.set(target, node.text, 'xaml')
  }

  buildValue(node, parent, context) {
    const get = (name) => attr(node, name)
    switch (node.local) {
      case 'Style': {
        const base = get('BasedOn') ? this.markupValue(parseMarkup(get('BasedOn')), parent, context) : null
        const type = typeOfMarkup(get('TargetType'))
        const setterNodes = node.children.flatMap((child) => child.local === 'Style.Setters' ? child.children : child.local === 'Setter' ? [child] : [])
        const style = { csType: 'Style', type, base, setters: this.setters(setterNodes, type, parent, context), triggers: [], events: [] }
        for (const child of node.children) if (child.local === 'EventSetter' && context.code && this.interp) { const methods = context.code.cls.findMethod(attr(child, 'Handler')); if (methods) style.events.push([attr(child, 'Event'), this.interp.methodGroup(context.code, methods, attr(child, 'Handler'))]) }
        const triggers = node.children.find((child) => child.local === 'Style.Triggers')
        if (triggers) style.triggers = this.triggers(triggers, type, parent, context)
        return style
      }
      case 'DataTemplate': case 'ControlTemplate': case 'ItemsPanelTemplate': case 'HierarchicalDataTemplate': {
        const content = contentChildren(node)[0] || null
        const triggers = node.children.find((child) => /\.Triggers$/.test(child.local))
        const itemsSource = get('ItemsSource')
        return { csType: node.local, node: content, owner: parent, context, triggers: triggers ? this.triggers(triggers, typeOfMarkup(get('TargetType')), parent, context) : [], itemsPath: itemsSource ? parseMarkup(itemsSource)?.named.Path ?? parseMarkup(itemsSource)?.positional[0] : null }
      }
      case 'SolidColorBrush': { const markup = parseMarkup(get('Color') || ''); const color = markup ? this.markupValue(markup, parent, context)?.f.css : cssColor(get('Color') || node.text); return brushOf(color || 'transparent') }
      case 'Color': return fromXaml('Color', node.text)
      case 'LinearGradientBrush': case 'RadialGradientBrush': {
        const stops = node.children.flatMap((child) => child.local.endsWith('.GradientStops') ? child.children.flatMap((entry) => entry.local === 'GradientStopCollection' ? entry.children : [entry]) : [child]).map((stop) => [cssColor(attr(stop, 'Color') || 'Black'), Number(attr(stop, 'Offset') || 0)]).sort((a, b) => a[1] - b[1]).map(([color, offset]) => `${color} ${offset * 100}%`).join(', ')
        const [x1, y1] = (get('StartPoint') || '0,0').split(/[\s,]+/).map(Number)
        const [x2, y2] = (get('EndPoint') || '1,1').split(/[\s,]+/).map(Number)
        return new Native(node.local, { css: node.local[0] === 'L' ? `linear-gradient(${Math.round(Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI) + 90}deg, ${stops})` : `radial-gradient(${stops})` })
      }
      case 'ImageBrush': return new Native('ImageBrush', { css: `url("${get('ImageSource')}") center/cover` })
      case 'DropShadowEffect': case 'BlurEffect': case 'RotateTransform': case 'ScaleTransform': case 'TranslateTransform': case 'SkewTransform': return new Native(node.local, Object.fromEntries(node.attrs.filter((entry) => !entry.name.includes(':')).map((entry) => [entry.name, fromXaml(typeInfo(node.local).props[entry.name], entry.value)])))
      case 'TransformGroup': return new Native('TransformGroup', { children: node.children.map((child) => this.buildValue(child, parent, context)) })
      case 'BooleanToVisibilityConverter': return new Native(node.local, {})
      case 'String': return node.text
      case 'Int32': return Number(node.text)
      case 'Double': return dbl(Number(node.text))
      case 'Boolean': return /true/i.test(node.text)
      case 'Array': return new CsList('Array', contentChildren(node).map((child) => this.build(child, parent, context)))
      case 'Thickness': return fromXaml('Thickness', node.text)
      default: {
        const cls = this.interp?.classes.get(node.local)
        if (cls) {
          const object = this.interp.runSync(this.interp.construct(cls, []))
          for (const entry of node.attrs) if (!entry.name.includes(':')) { const type = object.cls.findProp(entry.name)?.type.name; this.interp.runSync(this.interp.setMember(object, entry.name, type && type !== 'string' ? parseNumber(entry.value, type, true) ?? fromXaml(type, entry.value) : entry.value, null)) }
          return object
        }
        return new Native(node.local, Object.fromEntries(node.attrs.map((entry) => [entry.name, entry.value])))
      }
    }
  }

  setters(nodes, type, parent, context) {
    return nodes.filter((child) => child.local === 'Setter').map((child) => {
      const full = attr(child, 'Property') || ''
      const property = full.includes('.') && !ATTACHED[full] ? full.split('.').at(-1) : full
      const text = attr(child, 'Value')
      const kind = typeInfo(type)?.props[property] || ATTACHED[property] || typeInfo('Control').props[property] || typeInfo('TextBlock').props[property] || 'object'
      const element = child.children.find((entry) => entry.local === 'Setter.Value')
      return { property, target: attr(child, 'TargetName'), make: (ui) => { if (element) return this.buildValue(contentChildren(element)[0], parent, context); const markup = text?.startsWith('{') ? parseMarkup(text) : null; if (markup?.name === 'TemplateBinding') return new TemplateBinding(ui.templateRootParent || ui, markup.positional[0]); if (markup?.name === 'Binding') { const root = ui.value('DataContext'); return root ? this.readPath(root, markup.named.Path ?? markup.positional[0] ?? '') : null } return markup ? this.markupValue(markup, parent, context) : fromXaml(kind, text ?? '') } }
    })
  }

  triggers(node, type, parent, context) {
    return node.children.filter((child) => ['Trigger', 'DataTrigger', 'MultiTrigger'].includes(child.local)).map((child) => {
      const setters = this.setters(child.children.flatMap((entry) => entry.local.endsWith('.Setters') ? entry.children : [entry]), type, parent, context)
      const conditionNodes = child.local === 'MultiTrigger' ? child.children.find((entry) => entry.local.endsWith('.Conditions'))?.children || [] : [child]
      const conditions = conditionNodes.map((entry) => { const markup = parseMarkup(attr(entry, 'Binding') || ''); return { property: attr(entry, 'Property')?.split('.').at(-1), source: attr(entry, 'SourceName'), path: markup ? markup.named.Path ?? markup.positional[0] ?? '' : null, element: markup?.named.ElementName, value: attr(entry, 'Value') } })
      return { conditions, setters }
    })
  }

  triggerActive(trigger, ui, names = null) {
    return trigger.conditions.every((condition) => {
      let value
      if (condition.path !== null) { const root = condition.element ? this.findName(ui, condition.element) : ui.value('DataContext'); value = root ? this.readPath(root, condition.path) : null } else {
        const source = condition.source ? names?.get(condition.source) : ui
        if (!source) return false
        if (condition.property === 'IsMouseOver') { source.usesHover = true; value = Boolean(source.hover) } else if (condition.property === 'IsPressed') { source.usesHover = true; value = Boolean(source.pressed) } else if (condition.property === 'IsFocused' || condition.property === 'IsKeyboardFocused') value = this.focused === source
        else value = source.props.has(condition.property) ? source.value(condition.property) : source.baseStyle?.get(condition.property) ?? (INHERITED.has(condition.property) && source.parent ? source.parent.value(condition.property) : source.defaultValue(condition.property))
      }
      if (condition.value === '{x:Null}') return value === null
      return stringify(value, this.interp, '', true).toLowerCase() === String(condition.value).toLowerCase()
    })
  }

  styled(ui) {
    if (ui.stamp === this.version) return ui.styleValues
    ui.stamp = this.version
    ui.styleValues = null
    if (!ui.info.visual && !ui.info.inline) return null
    let style = ui.props.has('Style') ? ui.props.get('Style') : null
    if (!ui.props.has('Style')) { style = this.resource(ui, `type:${ui.type}`) ?? (ui.owner ? this.resource(ui, `type:${ui.owner.cls.name}`) : null); if (!style && !ui.parent?.itemStyleChecked) style = null }
    if (ui.containerStyle) style = ui.containerStyle
    if (!style?.setters) return null
    const values = new Map()
    const chain = []
    for (let current = style; current?.setters; current = current.base) chain.unshift(current)
    ui.styleCache ||= new Map()
    const apply = (setter) => { if (setter.target) return; if (!ui.styleCache.has(setter)) ui.styleCache.set(setter, setter.make(ui)); values.set(setter.property, ui.styleCache.get(setter)) }
    for (const entry of chain) entry.setters.forEach(apply)
    ui.baseStyle = new Map(values)
    ui.styleValues = values
    for (const entry of chain) for (const trigger of entry.triggers) if (this.triggerActive(trigger, ui)) trigger.setters.forEach(apply)
    ui.styleEvents = chain.flatMap((entry) => entry.events)
    return values
  }

  // Tworzy drzewo z szablonu. Dla ControlTemplate parent szablonu to kontrolka, dla DataTemplate — element danych.
  instantiate(template, { templatedParent = null, data, parent }) {
    if (!template?.node) return null
    const names = new Map()
    const context = { ...template.context, template: true, names, templatedParent, scope: template.context.scope }
    const holder = new UiObject(this, 'ContentPresenter')
    holder.parent = parent
    holder.templatedParent = templatedParent
    if (data !== undefined) holder.props.set('DataContext', data)
    const root = this.build(template.node, holder, context)
    holder.props.set('Content', root)
    holder.templateNames = names
    holder.template = template
    return holder
  }

  templateState(holder, control) {
    for (const ui of holder.templateNames.values()) if (ui.triggered) { for (const [name, value] of ui.triggered) if (value === undefined) ui.props.delete(name); else ui.props.set(name, value); ui.triggered = null; ui.stamp = -1 }
    for (const trigger of holder.template.triggers) if (this.triggerActive(trigger, control, holder.templateNames)) for (const setter of trigger.setters) {
      const target = setter.target ? holder.templateNames.get(setter.target) : control
      if (!target || !setter.target) { if (target) (control.templateValues ||= new Map()).set(setter.property, setter.make(control)); continue }
      target.triggered ||= new Map()
      if (!target.triggered.has(setter.property)) target.triggered.set(setter.property, target.props.get(setter.property))
      const value = setter.make(target)
      target.props.set(setter.property, typeof value === 'string' ? fromXaml(target.propType(setter.property), value) : value)
    }
  }

  // --- wiązania danych ---
  bind(ui, property, options) {
    ui.bindings ||= new Map()
    ui.bindings.get(property)?.release()
    const expression = new BindingExpression(this, ui, property, options)
    ui.bindings.set(property, expression)
    this.allBindings ||= new Set()
    this.allBindings.add(expression)
    if (this.loading) this.loading.push(expression); else expression.refresh()
    if (options.elementName && !this.findName(ui, options.elementName)) this.later(() => expression.refresh())
  }

  contextChanged(ui) {
    const inside = (target) => { for (let current = target; current; current = current.parent || current.templatedParent) { if (current === ui) return true; if (current !== target && current.props.has('DataContext')) return false } return false }
    for (const expression of [...this.allBindings || []]) if (!expression.options.elementName && !expression.options.relative && !expression.options.source && (expression.target !== ui || expression.property !== 'DataContext') && (expression.target === ui || (!expression.target.props.has('DataContext') || expression.property === 'DataContext')) && inside(expression.target)) expression.refresh()
  }

  findName(ui, name) { for (let current = ui; current; current = current.parent || current.templatedParent) { if (current.templateNames?.has(name)) return current.templateNames.get(name); if (current.named?.has(name)) return current.named.get(name) } return null }

  observe(object, name, callback) {
    if (object instanceof UiObject || (object instanceof CsObject && object.native instanceof UiObject && !('PropertyChanged' in object.f))) {
      const ui = unwrap(object)
      const listener = (changed) => { if (changed === name) callback() }
      ui.listeners ||= new Set()
      ui.listeners.add(listener)
      return () => ui.listeners.delete(listener)
    }
    if (object instanceof CsObject && 'PropertyChanged' in object.f) {
      let listeners = this.observers.get(object)
      if (!listeners) {
        listeners = new Set()
        this.observers.set(object, listeners)
        const run = (values) => { const changed = values[1] instanceof CsObject ? values[1].f.PropertyName.v : null; for (const listener of [...listeners]) listener(changed); this.touch(); return null }
        object.f.PropertyChanged.v = this.interp.combine(object.f.PropertyChanged.v, new Delegate(run, 'PropertyChangedEventManager'), true)
      }
      const listener = (changed) => { if (!changed || changed === name) callback() }
      listeners.add(listener)
      return () => listeners.delete(listener)
    }
    if (object instanceof CsList && object.kind === 'ObservableCollection') { object.listeners ||= new Set(); object.listeners.add(callback); return () => object.listeners.delete(callback) }
    return () => {}
  }

  readMember(object, segment) {
    if (object === null || object === undefined) return undefined
    try {
      if (segment.startsWith('[')) { const key = segment.slice(1, -1); return this.interp.runSync(this.interp.getIndex(object, [/^\d+$/.test(key) && !(object instanceof CsDict) ? Number(key) : key], null)) }
      if (segment.startsWith('(')) return unwrap(object).props.get(segment.slice(1, -1)) ?? null
      if (object instanceof CsObject && !object.cls.findProp(segment) && !(object.native instanceof UiObject)) return object.cls.name === 'AnonymousType' && segment in object.f ? object.f[segment].v : undefined
      return this.interp.runSync(this.interp.getMember(object, segment, null))
    } catch (error) { if (error instanceof CsThrow) { if (!/CS1061/.test(error.value.f?.Message?.v || '')) this.output(`Wyjątek w getterze ${segment}: ${error.value.f.Message.v}`); return undefined } throw error }
  }
  readPath(object, path) { let current = object; for (const segment of String(path).replace(/\[/g, '.[').split('.').filter(Boolean)) { if (current === null || current === undefined) return null; current = this.readMember(current, segment) } return current ?? null }

  convert(converter, method, value, type, parameter) {
    if (converter instanceof Native && converter.type === 'BooleanToVisibilityConverter') return method === 'Convert' ? enumOf('Visibility', value === true ? 'Visible' : 'Collapsed') : value?.name === 'Visible'
    if (!(converter instanceof CsObject)) return value
    try { return this.interp.runSync(this.interp.callMember(converter, method, [value, new TypeRef(type || 'object'), parameter ?? null, new Native('CultureInfo', { Name: 'en-US', invariant: true })].map((entry) => ({ value: entry })), null)) } catch (error) { if (error instanceof CsThrow) { this.output(`Wyjątek w konwerterze ${converter.cls.name}: ${error.value.f.Message.v}`); return null } throw error }
  }

  // --- listy elementów ---
  bindItems(ui) {
    ui.unsubscribeItems?.()
    ui.unsubscribeItems = null
    const source = ui.props.get('ItemsSource')
    const list = source instanceof CsObject && source.native ? source.native : source
    if (list instanceof CsList && list.kind === 'ObservableCollection') ui.unsubscribeItems = this.observe(list, '', () => { this.itemsChanged(ui); this.touch() })
    this.itemsChanged(ui)
  }

  itemsChanged(ui) {
    const source = ui.props.get('ItemsSource')
    const previous = ui.snapshot || []
    const chosen = ui.selected.map((index) => previous[index])
    ui.snapshot = source !== null && source !== undefined ? (this.interp ? this.interp.iterate(source) : []) : [...ui.items?.a || []]
    if (ui.sort) this.sortItems(ui)
    if (!chosen.length) { const declared = ui.snapshot.findIndex((item) => unwrap(item) instanceof UiObject && unwrap(item).props.get('IsSelected') === true); if (declared >= 0) ui.selected = [declared]; else if (ui.type === 'TabControl' && ui.snapshot.length) ui.selected = [0]; return }
    const next = chosen.map((item) => ui.snapshot.indexOf(item)).filter((index) => index >= 0)
    const lost = next.length !== chosen.length
    ui.selected = next.length || ui.type !== 'TabControl' ? next : ui.snapshot.length ? [0] : []
    if (lost) this.selectionEvents(ui, [], chosen.filter((item) => !ui.snapshot.includes(item)))
  }
  itemsOf(ui) { if (!ui.snapshot) this.itemsChanged(ui); return ui.snapshot }

  sortItems(ui) { const { path, direction } = ui.sort; ui.snapshot.sort((a, b) => compareValues(this.readPath(a, path), this.readPath(b, path), this.interp) * direction) }
  toggleSort(ui, path) { const chosen = ui.selected.map((index) => ui.snapshot[index]); ui.sort = { path, direction: ui.sort?.path === path ? -ui.sort.direction : 1 }; this.sortItems(ui); ui.selected = chosen.map((item) => ui.snapshot.indexOf(item)); this.touch() }

  itemText(ui, item) {
    const visual = unwrap(item)
    if (visual instanceof UiObject) { const content = visual.info.props.Header ? visual.value('Header') : visual.value('Content') ?? visual.value('Text'); return content instanceof UiObject ? this.itemText(ui, content) : this.text(content) }
    const path = ui.value('DisplayMemberPath')
    if (path) return this.text(this.readPath(item, path))
    const format = ui.value('ItemStringFormat')
    return format ? formatString(format.includes('{') ? format : `{0:${format}}`, [item], this.interp) : this.text(item)
  }

  // Widok elementu listy: sama kontrolka, drzewo z ItemTemplate albo null (zwykły tekst).
  itemView(ui, item, slot = 'item', template = undefined) {
    const visual = unwrap(item)
    if (visual instanceof UiObject && slot === 'item') return visual
    const chosen = template !== undefined ? template : ui.value('ItemTemplate') ?? (item instanceof CsObject ? this.resource(ui, `data:${item.cls.name}`) : null)
    if (!chosen) return null
    let cache = this.views.get(ui)
    if (!cache) { cache = new Map(); this.views.set(ui, cache) }
    const key = item !== null && typeof item === 'object' ? item : `${typeof item}:${item}`
    if (!cache.has(key)) cache.set(key, new Map())
    const slots = cache.get(key)
    if (!slots.has(slot)) slots.set(slot, typeof chosen === 'function' ? chosen() : this.instantiate(chosen, { data: item, parent: ui }))
    return slots.get(slot)
  }

  select(ui, property, value, source, additive = false) {
    const items = this.itemsOf(ui)
    let next
    if (property === 'SelectedIndex') next = raw(value) >= 0 && raw(value) < items.length ? [raw(value)] : []
    else if (property === 'SelectedItem') { const index = value === null ? -1 : items.findIndex((item) => item === value || unwrap(item) === unwrap(value) || this.interp?.equals(item, value)); next = index < 0 ? [] : [index] } else { const path = ui.value('SelectedValuePath'); const index = items.findIndex((item) => this.interp.equals(path ? this.readPath(item, path) : item, value)); next = index < 0 ? [] : [index] }
    if (additive) next = ui.selected.includes(next[0]) ? ui.selected.filter((index) => index !== next[0]) : [...ui.selected, ...next]
    if (next.join() === ui.selected.join()) return
    const before = ui.selected.map((index) => items[index])
    ui.selected = next
    this.touch()
    for (const name of ['SelectedIndex', 'SelectedItem', 'SelectedValue', 'Text']) { ui.notify(name); if (source !== 'binding' || name !== property) ui.bindings?.get(name)?.mode === 'TwoWay' && ui.bindings.get(name).commit() }
    if (source !== 'xaml') this.selectionEvents(ui, next.map((index) => items[index]).filter((item) => !before.includes(item)), before.filter((item) => !next.some((index) => items[index] === item)))
  }
  selectionEvents(ui, added, removed) { this.raise(ui, 'SelectionChanged', { AddedItems: new CsList('Array', added), RemovedItems: new CsList('Array', removed) }) }

  // --- zdarzenia ---
  propertyChanged(ui, name, before, value) {
    if (name === 'Text' && ui.info.chain.includes('TextBoxBase')) this.raise(ui, 'TextChanged')
    if (name === 'Password') this.raise(ui, 'PasswordChanged')
    if (name === 'Value' && ui.info.chain.includes('RangeBase')) this.raise(ui, 'ValueChanged', { OldValue: before, NewValue: value })
    if (name === 'IsChecked') {
      if (ui.type === 'RadioButton' && value === true) this.uncheckGroup(ui)
      this.raise(ui, value === true ? 'Checked' : value === false ? 'Unchecked' : 'Indeterminate')
    }
    if (name === 'IsExpanded') this.raise(ui, value ? 'Expanded' : 'Collapsed')
    if (name === 'SelectedDate') this.raise(ui, ui.type === 'Calendar' ? 'SelectedDatesChanged' : 'SelectedDateChanged')
    if (name === 'WindowState') this.raise(ui, 'StateChanged')
    if (name === 'IsEnabled') this.raise(ui, 'IsEnabledChanged')
  }

  uncheckGroup(ui) {
    const group = ui.value('GroupName')
    const root = group ? this.windowOf(ui) || ui.parent : ui.parent
    const visit = (current) => { for (const child of childrenOf(current)) { if (child !== ui && child.type === 'RadioButton' && child.value('GroupName') === group && child.value('IsChecked') === true) child.set('IsChecked', false, 'user'); if (group) visit(child) } }
    if (root) visit(root)
  }

  windowOf(ui) { let current = ui; while (current?.parent || current?.templatedParent) current = current.parent || current.templatedParent; return current?.type === 'Window' ? current : null }

  raise(ui, event, extra = {}) {
    if (!this.interp || this.dead) return null
    const args = new Native(eventArgs(event).replace(/^System\.ComponentModel\./, '').replace(/<.*$/, ''), { Handled: false, Source: ui.wrapper, OriginalSource: ui.wrapper, ...extra })
    const route = [ui]
    if (BUBBLING.test(event) || event.startsWith('Preview')) for (let current = ui.parent || ui.templatedParent; current; current = current.parent || current.templatedParent) route.push(current)
    if (event.startsWith('Preview')) route.reverse()
    const calls = []
    for (const target of route) {
      const handlers = [target.handlers.get(event), ...(this.styled(target), target.styleEvents || []).filter(([name]) => name === event).map(([, handler]) => handler)].filter(Boolean)
      for (const handler of handlers) calls.push([handler, [target.wrapper, args]])
      const override = target.owner?.cls.findMethod(`On${event}`)
      if (override && target.type !== 'Application') calls.push([this.interp.methodGroup(target.owner, override, `On${event}`), [args]])
    }
    if (!calls.length) return args
    const interp = this.interp
    const guarded = { *run() { for (const [handler, values] of calls) { if (args.f.Handled === true) break; yield* rtCall(interp, handler, values) } return null } }
    if (this.executing) interp.pending.push([new Delegate(() => guarded.run(), event), []])
    else this.spawn(guarded.run())
    return args
  }

  call(delegate, values) { const interp = this.interp; const run = { *run() { return yield* rtCall(interp, delegate, values) } }; if (this.executing) interp.pending.push([new Delegate(() => run.run()), []]); else this.spawn(run.run()) }

  click(ui) {
    if (ui.value('IsEnabled') === false) return
    if (ui.info.chain.includes('ToggleButton')) { const current = ui.value('IsChecked'); if (ui.type !== 'RadioButton') ui.set('IsChecked', ui.value('IsThreeState') ? current === true ? null : current === null ? false : true : current !== true, 'user'); else ui.set('IsChecked', true, 'user') }
    if (ui.type === 'MenuItem' && ui.value('IsCheckable')) ui.set('IsChecked', !ui.value('IsChecked'), 'user')
    this.raise(ui, 'Click')
    this.execute(ui)
    if (ui.value('IsCancel') === true) { const window = this.windowOf(ui); if (window?.modal) this.close(window) }
  }
  execute(ui) { const command = ui.value('Command'); if (command instanceof CsObject && this.canExecute(ui)) this.spawn(this.interp.callMember(command, 'Execute', [{ value: ui.value('CommandParameter') }], null)) }
  canExecute(ui) { const command = ui.value('Command'); if (!(command instanceof CsObject) || !command.cls.findMethod('CanExecute')) return true; try { return this.interp.runSync(this.interp.callMember(command, 'CanExecute', [{ value: ui.value('CommandParameter') }], null)) !== false } catch (error) { if (error instanceof CsThrow) return false; throw error } }

  // --- okna i aplikacja ---
  start() {
    this.output(`„WpfCourse.exe” (symulacja w przeglądarce): uruchomiono.`)
    const interp = this.interp
    const rt = this
    const appClass = interp.classes.get('App')
    const startup = (this.startupUri || 'MainWindow.xaml').split('/').pop().replace(/\.xaml$/, '')
    this.spawn({ *run() {
      if (appClass) {
        const app = interp.allocate(appClass)
        app.native = rt.app
        rt.app.owner = app
        yield* interp.initialize(appClass, app, [])
        const handler = rt.appNode && attr(rt.appNode, 'Startup')
        const event = new Native('StartupEventArgs', { Args: new CsList('Array', [], { name: 'string' }) })
        if (appClass.findMethod('OnStartup')) yield* interp.callMember(app, 'OnStartup', [{ value: event }], null)
        if (handler) yield* interp.callMember(app, handler, [{ value: app }, { value: event }], null)
        if ((handler || appClass.findMethod('OnStartup')) && rt.windows.length) return
        if (handler && !rt.startupUri) return
      }
      const cls = interp.classes.get(startup)
      if (!cls) { rt.output(`Nie znaleziono klasy okna ${startup}.`); rt.exit(1); return }
      const window = yield* interp.construct(cls, [])
      if (!(window.native instanceof UiObject)) { rt.output(`Klasa ${startup} musi dziedziczyć po Window.`); rt.exit(1); return }
      rt.mainWindow = window.native
      rt.show(window.native)
    } }.run())
  }

  show(window) {
    if (window.shown) { this.activate(window); return }
    window.shown = true
    if (!this.windows.includes(window)) { window.order = this.windows.length; this.windows.push(window); this.mainWindow ||= window }
    this.activate(window)
    if (!window.loaded) { window.loaded = true; const visit = (ui) => { for (const child of childrenOf(ui)) visit(child); if (ui.handlers.has('Loaded')) this.raise(ui, 'Loaded') }; visit(window); this.raise(window, 'ContentRendered') }
    this.touch()
  }
  activate(window) { this.zIndex = (this.zIndex || 0) + 1; window.z = this.zIndex; this.activeWindow = window; this.touch() }
  showDialog(window) { window.modal = new CsTask(); window.props.delete('DialogResult'); this.show(window); return window.modal }

  close(window) {
    if (window.closing || !this.windows.includes(window)) return
    const rt = this
    const interp = this.interp
    window.closing = true
    const args = new Native('CancelEventArgs', { Cancel: false })
    const handlers = [window.handlers.get('Closing')].filter(Boolean).map((handler) => [handler, [window.wrapper, args]])
    const override = window.owner?.cls.findMethod('OnClosing')
    if (override) handlers.push([interp.methodGroup(window.owner, override, 'OnClosing'), [args]])
    const run = { *run() {
      for (const [handler, values] of handlers) yield* rtCall(interp, handler, values)
      window.closing = false
      if (args.f.Cancel === true) return null
      window.shown = false
      rt.windows = rt.windows.filter((entry) => entry !== window)
      rt.touch()
      const closed = window.handlers.get('Closed')
      if (closed) yield* rtCall(interp, closed, [window.wrapper, args])
      if (window.modal) { const modal = window.modal; window.modal = null; modal.finish(window.props.get('DialogResult') ?? false) }
      const explicit = /OnExplicitShutdown/.test(rt.appNode ? attr(rt.appNode, 'ShutdownMode') || '' : '')
      const main = /OnMainWindowClose/.test(rt.appNode ? attr(rt.appNode, 'ShutdownMode') || '' : '') && window === rt.mainWindow
      if ((!rt.windows.length && !explicit) || main) rt.exit(0)
      return null
    } }
    if (this.executing) interp.pending.push([new Delegate(() => run.run(), 'Close'), []])
    else this.spawn(run.run())
  }

  exit(code = 0) {
    if (this.dead) return
    this.dead = true
    for (const stop of this.timers) stop()
    this.timers.clear()
    this.queue = []
    this.windows = []
    this.dialogs = []
    this.paused = null
    this.output(`Program „WpfCourse.exe” zakończył działanie z kodem ${code}.`)
    this.touch()
    this.hooks.stopped?.(code)
  }
  timeout(callback, ms) { const id = setTimeout(() => { this.timers.delete(stop); if (!this.dead) callback() }, ms); const stop = () => clearTimeout(id); this.timers.add(stop); return stop }

  // --- planista i debugger ---
  spawn(generator, frames = []) { if (this.dead) return; this.queue.push({ generator, frames, value: undefined }); this.pump() }

  pump() {
    if (this.active || this.paused || this.dead) return
    while (this.queue.length && !this.active && !this.paused && !this.dead) { const thread = this.queue.shift(); this.run(thread) }
  }

  shouldPause(node, frame) {
    const depth = this.interp.frames.length
    if (frame.file === '[System]') return false
    const line = node.line
    const here = `${frame.file}:${line}`
    if (this.step) {
      const { kind, depth: base, origin } = this.step
      const moved = here !== origin || depth !== base
      if ((kind === 'into' && moved) || (kind === 'over' && depth <= base && moved) || (kind === 'out' && depth < base)) return true
    }
    if (this.lastBreak === here && this.lastBreakDepth === depth && this.lastNodeKey === node.s) { this.lastBreak = null; return false }
    const breakpoint = this.breakpoints.find((entry) => entry.file === frame.file && entry.line === line && entry.enabled !== false)
    if (!breakpoint || (this.pausedLine === `${here}:${depth}` && this.pausedNode !== node)) { if (!breakpoint) this.pausedLine = null; return false }
    if (breakpoint.condition) try { if (this.evaluate(breakpoint.condition, frame) !== true) return false } catch { return false }
    return true
  }

  run(thread) {
    this.active = thread
    const interp = this.interp
    interp.frames = thread.frames
    let value = thread.value
    const started = performance.now()
    let count = 0
    while (!this.dead) {
      let step
      this.executing = true
      try { step = thread.generator.next(value) } catch (error) { this.executing = false; this.active = null; this.crash(error); return } finally { this.executing = false }
      value = undefined
      if (step.done) {
        if (interp.pending.length) { thread.generator = interp.drain(); continue }
        break
      }
      const event = step.value
      if (event.y === 'stmt' && (this.step || this.breakpoints.length) && this.shouldPause(event.node, event.frame)) { thread.frames = interp.frames; this.pause(thread, event.node, event.frame); return }
      if (event.y === 'wait') {
        thread.frames = interp.frames
        const { task } = event
        this.active = null
        task.then(() => { if (this.dead) return; thread.value = task.value; this.queue.push(thread); if (!this.executing) this.pump() })
        this.touch()
        return
      }
      if (event.y === 'sleep') { thread.frames = interp.frames; this.touch(); this.timeout(() => this.resume(thread), event.ms); return }
      count += 1
      if ((count & 255) === 0 && performance.now() - started > (this.slice || 30)) { thread.frames = interp.frames; this.busySince ||= performance.now(); if (!this.warned && performance.now() - this.busySince > 4000) { this.warned = true; this.output('Kod działa już ponad 4 sekundy. Jeśli to pętla nieskończona, użyj Shift+F5, aby zatrzymać program.') } this.timeout(() => this.resume(thread), 0); return }
    }
    this.busySince = null
    this.active = null
    this.touch()
  }
  resume(thread) { if (this.dead) return; this.run(thread); this.pump() }

  pause(thread, node, frame, exception = null) {
    this.step = null
    this.paused = { thread, node, frame, frames: exception?.trace || [...this.interp.frames], exception }
    this.pausedLine = `${frame.file}:${node.line}:${this.interp.frames.length}`
    this.pausedNode = node
    this.touch()
    this.hooks.pause?.(this.paused)
  }

  continue(kind = null) {
    const paused = this.paused
    if (!paused) return
    this.paused = null
    if (paused.exception) { this.exit(-532462766); return }
    const depth = this.interp.frames.length
    this.step = kind ? { kind, depth: paused.thread.frames.length || depth, origin: `${paused.frame.file}:${paused.node.line}` } : null
    this.hooks.resumed?.()
    this.touch()
    this.resume(paused.thread)
  }

  breakAll() { this.step = { kind: 'into', depth: -1, origin: '' } }

  crash(error) {
    if (!(error instanceof CsThrow)) {
      const overflow = error instanceof RangeError
      if (!overflow) console.error(error)
      this.output(overflow ? 'Przepełnienie stosu: zbyt głęboka rekurencja.' : `Błąd symulacji: ${error.message}`)
      this.hooks.failed?.(error.message)
      this.exit(-1)
      return
    }
    const value = error.value
    const name = value.cls.name
    const message = value.f.Message?.v ?? ''
    this.output(`Wystąpił nieobsłużony wyjątek: ${this.interp.userNames.has(name) ? name : `System.${name}`}: ${message}`)
    const frame = [...error.trace].reverse().find((entry) => entry.file && entry.file !== '[System]')
    if (!frame) { this.hooks.failed?.(`${name}: ${message}`); this.exit(-1); return }
    this.interp.frames = error.trace
    this.pause(null, { line: frame.line || this.interp.lastNode?.line || 1 }, frame, { name, message, trace: error.trace, value })
  }

  parseWatch(text) { this.watchCache ||= new Map(); if (!this.watchCache.has(text)) this.watchCache.set(text, parseExpression(text.trim().replace(/;$/, ''))); return this.watchCache.get(text) }

  evaluate(expression, frame, allowEffects = false) {
    const node = typeof expression === 'string' ? this.parseWatch(expression) : expression
    const saved = { frames: this.interp.frames, pending: this.interp.pending, executing: this.executing }
    this.interp.frames = [...this.interp.frames]
    if (!allowEffects) this.interp.pending = []
    this.executing = true
    try { const result = this.interp.runSync(this.interp.ev(node, frame)); if (allowEffects && this.interp.pending.length) this.interp.runSync(this.interp.drain()); return result } finally { this.interp.frames = saved.frames; this.interp.pending = saved.pending; this.executing = saved.executing; this.touch() }
  }
}

// Wywołanie handlera: async void rzuca wyjątki dalej, jak w WPF.
function* rtCall(interp, handler, values) { const result = yield* interp.callDelegate(handler, values); if (result instanceof CsTask) { result.isVoid = true; if (result.error) throw result.error } return result }

const typeOfMarkup = (text) => { if (!text) return ''; const markup = text.startsWith('{') ? parseMarkup(text) : null; return (markup ? markup.positional[0] || '' : text).replace(/^(?!type:|data:)[\w]+:/, '') }

export function childrenOf(ui) {
  const result = []
  const add = (value) => { const child = unwrap(value); if (child instanceof UiObject) result.push(child) }
  ui.children?.a.forEach(add)
  ui.items?.a.forEach(add)
  for (const name of ['Content', 'Child', 'Header', 'ToolBars']) { const value = ui.props.get(name); if (value instanceof CsList) value.a.forEach(add); else add(value) }
  return result
}

class UiTimer {
  constructor(rt) { this.rt = rt; this.csType = 'DispatcherTimer'; this.interval = new Native('TimeSpan', { ms: 0 }); this.tick = null; this.stop = null; this.tag = null }
  csGet(name) { return { Interval: this.interval, IsEnabled: Boolean(this.stop), Tag: this.tag, Tick: null }[name] }
  csSet(name, value) { if (name === 'Interval') { this.interval = value; if (this.stop) { this.halt(); this.begin() } return true } if (name === 'IsEnabled') { if (value) this.begin(); else this.halt(); return true } if (name === 'Tag') { this.tag = value; return true } return false }
  csEvent(name, handler, add, interp) { if (name !== 'Tick') return false; this.tick = interp.combine(this.tick, handler, add); return true }
  csCall(name) { if (name === 'Start') { this.begin(); return null } if (name === 'Stop') { this.halt(); return null } return undefined }
  begin() { if (this.stop) return; const loop = () => { this.stop = this.rt.timeout(() => { if (!this.stop) return; loop(); if (!this.rt.paused && !this.busy) { this.busy = true; const timer = this; const { rt } = this; rt.spawn({ *run() { try { if (timer.stop && timer.tick) yield* rtCall(rt.interp, timer.tick, [timer, new Native('EventArgs', {})]) } finally { timer.busy = false } } }.run()) } }, Math.max(10, this.interval.f.ms)) }; loop() }
  halt() { this.stop?.(); this.stop = null }
}

class FileDialog {
  constructor(rt, type) { this.rt = rt; this.csType = type; this.f = { FileName: '', Filter: '', Title: '', DefaultExt: '', InitialDirectory: '', FilterIndex: 1, Multiselect: false, AddExtension: true } }
  csGet(name) { return name === 'SafeFileName' ? this.f.FileName.split('\\').pop() : this.f[name] }
  csSet(name, value) { if (!(name in this.f)) return false; this.f[name] = value; return true }
  csCall(name) {
    if (name !== 'ShowDialog') return undefined
    const task = new CsTask()
    const dialog = { kind: 'file', id: nextId, save: this.csType === 'SaveFileDialog', caption: this.f.Title || (this.csType === 'SaveFileDialog' ? 'Zapisywanie jako' : 'Otwieranie'), name: this.f.FileName || `plik${this.f.DefaultExt || '.txt'}`, close: (file) => { this.rt.dialogs = this.rt.dialogs.filter((entry) => entry !== dialog); if (file) this.f.FileName = /[\\/]/.test(file) ? file : `C:\\Users\\Student\\Documents\\${file}`; this.rt.touch(); task.finish(Boolean(file)); this.rt.pump() } }
    nextId += 1
    this.rt.dialogs = [...this.rt.dialogs, dialog]
    this.rt.touch()
    return { wait: task }
  }
}
export { raw, stringify, unwrap, rtCall, UiTimer, colorOf, colorFrom, TemplateBinding, Num, CsObject, CsList, CsDict, EnumValue, Native, Delegate, Multicast }
export { dbl } from './csharpValues.js'
