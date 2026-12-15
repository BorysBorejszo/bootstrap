// Aplikacja .NET MAUI w przeglądarce. Korzysta z interpretera C# i silnika XAML z kursu WPF, a zmienia to, co w MAUI działa inaczej:
// nazwy kontrolek, zdarzenia i ich argumenty, gesty oraz okna komunikatów.
import { ENUMS, typeInfo } from '../wpf/studio/controls.js'
import { parseXaml } from '../wpf/studio/xaml.js'
import { CsTask } from '../wpf/studio/csharpValues.js'
import { colorFrom, colorOf, cssColor, CsList, dbl, enumOf, EnumValue, fromXaml, Native, raw, rtCall, UiCollection, UiObject, UiTimer, unwrap, WpfRuntime } from '../wpf/studio/wpfCore.js'
import { MAUI_ENUMS, MAUI_HOST } from './types.js'

const NAME = (name) => typeInfo(`Maui${name}`) ? `Maui${name}` : name
const option = (type, name) => enumOf(`Maui${type}`, name)
const DEFAULTS = [['IsVisible', true], ['WidthRequest', dbl(-1)], ['HeightRequest', dbl(-1)], ['FontSize', dbl(14)], ['Scale', dbl(1)], ['HorizontalOptions', option('LayoutOptions', 'Fill')], ['VerticalOptions', option('LayoutOptions', 'Fill')]]
const BY_TYPE = { MauiSlider: [['Maximum', dbl(1)]], MauiStepper: [['Maximum', dbl(100)], ['Increment', dbl(1)]], MauiTapGestureRecognizer: [['NumberOfTapsRequired', 1]], MauiBorder: [['StrokeThickness', dbl(1)]], MauiListView: [['SelectionMode', option('ListSelection', 'Single')]], MauiCollectionView: [['SelectionMode', new EnumValue('SelectionMode', 'None', 0)]] }

// Przepisuje nazwy znaczników na typy z przedrostkiem. Pozycje w pliku zostają, więc komunikaty wskazują właściwy wiersz.
export function mauiTree(parsed) {
  const visit = (node) => {
    const [local, property] = node.local.split('.')
    if (!node.prefix) node.local = property ? `${NAME(local)}.${property}` : NAME(local)
    for (const entry of node.attrs) if (entry.name === 'TargetType') entry.value = NAME(entry.value.replace(/^\{x:Type\s+(.*)\}$/, '$1'))
    node.children.forEach(visit)
  }
  if (parsed.root) visit(parsed.root)
  return parsed
}

class MauiObject extends UiObject {
  constructor(rt, type) {
    super(rt, type)
    this.defaults = new Map([...DEFAULTS.filter(([name]) => this.info.props[name]), ...(BY_TYPE[type] || [])])
    if (this.info.props.GestureRecognizers) this.gestures = new UiCollection(this, 'GestureRecognizers')
  }

  csGet(name) {
    switch (name) {
      case 'BindingContext': return this.value('DataContext')
      case 'GestureRecognizers': return this.gestures
      case 'IsVisible': return this.value('IsVisible')
      case 'Width': case 'Height': { const box = this.rt.measure(this); return dbl(box ? box[name.toLowerCase()] : -1) }
      case 'Count': if (this.children) return this.children.a.length; break
      case 'Navigation': case 'Window': return null
      case 'Dispatcher': return { csType: 'IDispatcher', csGet: () => undefined, csCall: (method, values, interp) => method === 'CreateTimer' ? new UiTimer(this.rt) : method === 'Dispatch' ? interp.callDelegate(values[0], []) : undefined }
    }
    return super.csGet(name)
  }

  csSet(name, value) {
    if (name === 'BindingContext') { this.set('DataContext', value); return true }
    if (['Width', 'Height'].includes(name)) return false
    return super.csSet(name, value)
  }

  set(name, value, source) {
    if (['RowDefinitions', 'ColumnDefinitions'].includes(name) && typeof value === 'string') {
      const list = this.csGet(name)
      list.a = value.split(',').map((size) => { const item = new UiObject(this.rt, name === 'RowDefinitions' ? 'RowDefinition' : 'ColumnDefinition'); item.set(name === 'RowDefinitions' ? 'Height' : 'Width', fromXaml('GridLength', size), 'xaml'); return item })
      return
    }
    super.set(name === 'BindingContext' ? 'DataContext' : name, value, source)
    // Zmiana zakresu dosuwa wartość do nowych granic.
    if (this.info.range && (name === 'Minimum' || name === 'Maximum') && this.has('Value')) { const now = raw(this.value('Value')); if (now > raw(this.value('Maximum')) || now < raw(this.value('Minimum'))) super.set('Value', dbl(now), source) }
  }

  csCall(name, values, interp) {
    const rt = this.rt
    const text = (value) => rt.text(value)
    switch (name) {
      case 'Add': if (this.type === 'MauiGrid' && values.length === 3) { const ui = unwrap(values[0]); ui.set('Grid.Column', values[1]); ui.set('Grid.Row', values[2]) } if (this.children) { this.children.a.push(values[0]); this.children.changed(); return null } return undefined
      case 'Remove': if (this.children) { const index = this.children.a.findIndex((item) => unwrap(item) === unwrap(values[0])); if (index >= 0) { this.children.a.splice(index, 1); this.children.changed() } return index >= 0 } return undefined
      case 'RemoveAt': if (this.children) { this.children.a.splice(raw(values[0]), 1); this.children.changed(); return null } return undefined
      case 'Clear': if (this.children) { this.children.a.length = 0; this.children.changed(); return null } return undefined
      case 'DisplayAlert': case 'DisplayAlertAsync': return rt.ask(values.length > 3 ? { title: text(values[0]), text: text(values[1]), accept: text(values[2]), cancel: text(values[3]) } : { title: text(values[0]), text: text(values[1]), cancel: text(values[2]), plain: true })
      case 'DisplayPromptAsync': return rt.ask({ title: text(values[0]), text: text(values[1]), accept: 'OK', cancel: 'Cancel', prompt: true })
      case 'DisplayActionSheet': case 'DisplayActionSheetAsync': return rt.ask({ title: text(values[0]), text: '', cancel: text(values[1]), options: [...(values[2] ? [text(values[2])] : []), ...values.slice(3).flatMap((value) => value instanceof CsList ? value.a : [value]).map(text)] })
      case 'FadeTo': case 'FadeToAsync': return rt.animate(this, 'Opacity', values)
      case 'RotateTo': case 'RotateToAsync': return rt.animate(this, 'Rotation', values)
      case 'ScaleTo': case 'ScaleToAsync': return rt.animate(this, 'Scale', values)
      case 'FindByName': return this.named?.get(values[0])?.wrapper ?? null
      case 'Unfocus': rt.later(() => rt.element(this)?.blur?.()); return null
      case 'OnAppearing': case 'OnDisappearing': return null
      case 'ShowDialog': case 'Show': case 'Close': case 'Hide': return undefined
    }
    return super.csCall(name, values, interp)
  }
}

export class MauiRuntime extends WpfRuntime {
  constructor(files, options = {}) {
    super(files.map((file) => file.name.endsWith('.xaml') ? { ...file, parsed: mauiTree(parseXaml(file.content)) } : file), options)
    this.interp.namespace = /namespace\s+([\w.]+)/.exec(files.find((file) => file.name.endsWith('.cs'))?.content || '')?.[1] || 'AplikacjaMobilna'
  }

  get page() { return this.windows.at(-1) || null }
  make(type) { return type.startsWith('Maui') ? new MauiObject(this, type) : super.make(type) }
  windowOf(ui) { let current = ui; while (current?.parent || current?.templatedParent) current = current.parent || current.templatedParent; return current?.type === 'MauiContentPage' ? current : null }

  host() {
    const rt = this
    const base = super.host()
    return {
      ...base,
      typeRef: (name) => MAUI_HOST.has(name) || Boolean(typeInfo(`Maui${name}`)) || /EventArgs$/.test(name),
      isA: (value, name) => value instanceof UiObject ? value.info.chain.includes(`Maui${name}`) || ['BindableObject', 'Element', 'IView', 'object'].includes(name) : value?.csType === name,
      enumOf: (type, value) => type === 'MauiFontAttributes' && value === 3 ? new EnumValue(type, 'Bold, Italic', 3) : base.enumOf(type, value),
      enumValues: (type) => base.enumValues(MAUI_ENUMS.has(type) ? `Maui${type}` : type),
      defaultOf: (name) => MAUI_ENUMS.has(name) ? option(name, ENUMS[`Maui${name}`][0]) : base.defaultOf(name),
      create: (type, values, interp, self, args) => rt.create(type, values, self, args),
    }
  }

  staticMember(type, name) {
    if (MAUI_ENUMS.has(type)) return ENUMS[`Maui${type}`].includes(name) ? option(type, name) : undefined
    if (type === 'Color' && /^[A-Z]/.test(name)) return undefined
    if (type === 'GridLength' && name === 'Star') return fromXaml('GridLength', '*')
    if (type === 'Colors' && name === 'Transparent') return colorOf('transparent')
    if (type === 'Application' && name === 'Current') return { csType: 'Application', csGet: (property) => property === 'MainPage' ? this.page?.wrapper ?? null : property === 'Windows' ? new CsList('List', []) : undefined, csSet: () => false, csCall: () => undefined }
    if (['Colors', 'GridLength', 'GridUnitType'].includes(type)) return super.staticMember(type, name)
    return undefined
  }

  staticCall(type, name, values) {
    if (type === 'Color') {
      if (name === 'FromRgb' || name === 'FromRgba') {
        const parts = values.map((value) => value?.t === 'double' || value?.t === 'float' ? raw(value) * 255 : raw(value))
        return colorFrom(parts.length > 3 ? parts[3] : 255, ...parts.slice(0, 3))
      }
      if (['FromArgb', 'FromHex', 'Parse'].includes(name)) { const css = cssColor(values[0]); return css ? colorOf(css) : this.interp.fail('FormatException', `Invalid color string: ${values[0]}`) }
      return undefined
    }
    if (type === 'ImageSource') return name === 'FromFile' || name === 'FromUri' ? values[0]?.f?.OriginalString ?? values[0] : undefined
    if (type === 'MainThread' && name === 'BeginInvokeOnMainThread') return this.interp.callDelegate(values[0], [])
    if (type === 'Grid') return super.staticCall(type, name, values)
    return undefined
  }

  create(type, values, self) {
    if (typeInfo(`Maui${type}`)) { const ui = this.make(`Maui${type}`); if (self) ui.owner = self; return ui }
    if (type === 'RowDefinition' || type === 'ColumnDefinition') { const ui = super.make(type); if (values.length) ui.set(type === 'RowDefinition' ? 'Height' : 'Width', values[0]); return ui }
    if (['Thickness', 'CornerRadius', 'GridLength', 'Point', 'Size', 'Uri', 'SolidColorBrush', 'Binding'].includes(type)) return super.create(type, values, self)
    return /EventArgs$/.test(type) ? new Native(type, {}) : null
  }

  initialize(ui) {
    const self = ui.owner
    const parsed = this.xamlByClass.get(self?.cls.name)
    if (!parsed?.root) { this.output(`Nie znaleziono pliku XAML dla klasy ${self?.cls.name}.`); return }
    ui.named = new Map()
    this.initializing = true
    try { this.applyNode(ui, parsed.root, { code: self, names: ui.named, scope: ui }) } finally { this.initializing = false }
    ui.initialized = true
  }

  applyPropertyElement(ui, node, context) {
    if (node.local.endsWith('.GestureRecognizers') && ui.gestures) { for (const child of node.children) ui.gestures.a.push(this.build(child, null, context)); return }
    super.applyPropertyElement(ui, node, context)
  }

  // --- zdarzenia MAUI ---
  send(ui, event, fields = {}, sender = ui) {
    if (!this.interp || this.dead || this.initializing) return
    const handlers = [ui.handlers.get(event), ...(this.styled(ui), ui.styleEvents || []).filter(([name]) => name === event).map(([, handler]) => handler)].filter(Boolean)
    for (const handler of handlers) this.call(handler, [sender.wrapper, new Native(`${event}EventArgs`, fields)])
  }

  propertyChanged(ui, name, before, value) {
    if (name === 'Text' && ui.info.events.includes('TextChanged')) this.send(ui, 'TextChanged', { OldTextValue: before, NewTextValue: value })
    if (name === 'IsToggled') this.send(ui, 'Toggled', { Value: value })
    if (name === 'IsChecked') { if (ui.type === 'MauiRadioButton' && value === true) this.uncheck(ui); this.send(ui, 'CheckedChanged', { Value: value }) }
    if (name === 'Value' && ui.info.range) this.send(ui, 'ValueChanged', { OldValue: before, NewValue: value })
    if (name === 'Date') this.send(ui, 'DateSelected', { OldDate: before, NewDate: value })
  }

  uncheck(ui) {
    const group = ui.value('GroupName')
    const visit = (current) => { for (const child of mauiChildren(current)) { if (child !== ui && child.type === 'MauiRadioButton' && child.value('GroupName') === group && child.value('IsChecked') === true) child.set('IsChecked', false, 'user'); visit(child) } }
    const root = group ? this.windowOf(ui) : ui.parent
    if (root) visit(root)
  }

  selectionEvents(ui, added, removed) {
    if (ui.type === 'MauiPicker') this.send(ui, 'SelectedIndexChanged')
    else if (ui.type === 'MauiListView') this.send(ui, 'ItemSelected', { SelectedItem: added[0] ?? null, SelectedItemIndex: ui.selected[0] ?? -1 })
    else this.send(ui, 'SelectionChanged', { CurrentSelection: new CsList('List', ui.selected.map((index) => this.itemsOf(ui)[index])), PreviousSelection: new CsList('List', removed) })
  }

  click(ui) {
    if (ui.value('IsEnabled') === false) return
    for (const event of ['Pressed', 'Released', 'Clicked']) this.send(ui, event)
    this.execute(ui)
  }

  tap(ui, count = 1) {
    if (ui.value('IsEnabled') === false) return
    for (const item of ui.gestures?.a || []) { const gesture = unwrap(item); if (gesture.type === 'MauiTapGestureRecognizer' && raw(gesture.value('NumberOfTapsRequired')) === count) { this.send(gesture, 'Tapped', { Parameter: gesture.value('CommandParameter') }, ui); this.execute(gesture) } }
  }

  pick(ui, index) {
    if (ui.type === 'MauiListView') this.send(ui, 'ItemTapped', { Item: this.itemsOf(ui)[index], ItemIndex: index })
    if (ui.value('SelectionMode')?.name === 'None') return
    this.select(ui, 'SelectedIndex', index, 'user', ui.value('SelectionMode')?.name === 'Multiple')
  }

  ask(options) {
    const task = new CsTask()
    const dialog = { ...options, id: Math.random(), close: (result) => { this.dialogs = this.dialogs.filter((entry) => entry !== dialog); this.touch(); task.finish(result); this.pump() } }
    this.dialogs = [...this.dialogs, dialog]
    this.touch()
    return task
  }

  animate(ui, property, values) {
    const task = new CsTask()
    const ms = values[1] ? raw(values[1]) : 250
    ui.animation = ms
    ui.set(property, dbl(raw(values[0])))
    this.timeout(() => { ui.animation = 0; task.finish(true); this.pump() }, ms)
    return task
  }

  start() {
    const { interp } = this
    const rt = this
    const name = [...this.xamlByClass.keys()].find((entry) => entry === 'MainPage') || [...this.xamlByClass.keys()][0]
    this.spawn({ *run() {
      const cls = interp.classes.get(name)
      if (!cls) { rt.output(`Nie znaleziono klasy strony ${name}.`); rt.exit(1); return }
      const page = yield* interp.construct(cls, [])
      if (!(page.native instanceof UiObject)) { rt.output(`Klasa ${name} musi dziedziczyć po ContentPage.`); rt.exit(1); return }
      rt.windows.push(page.native)
      rt.mainWindow = page.native
      const appearing = cls.findMethod('OnAppearing')
      if (appearing) yield* rtCall(interp, interp.methodGroup(page, appearing, 'OnAppearing'), [])
      rt.send(page.native, 'Appearing')
      rt.touch()
    } }.run())
  }

  output(message, newline = true) { super.output(String(message).replace(/„WpfCourse\.exe”/g, '„AplikacjaMobilna”'), newline) }
}

export function mauiChildren(ui) {
  const result = []
  const add = (value) => { const child = unwrap(value); if (child instanceof UiObject) result.push(child) }
  ui.children?.a.forEach(add)
  for (const name of ['Content', 'View']) if (ui.props.get(name)) add(ui.props.get(name))
  return result
}
