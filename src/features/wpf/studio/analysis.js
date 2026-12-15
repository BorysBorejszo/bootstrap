// Analiza błędów projektu: XAML, C# i powiązania między nimi. Kody odpowiadają kodom z Visual Studio.
import { parseCSharp, positionAt, PREDEFINED } from './csharpParser.js'
import { STATIC_TYPES } from './csharpLibrary.js'
import { attr, contentChildren, isPropertyElement, nameOf, parseMarkup, parseXaml, walk } from './xaml.js'
import { ATTACHED, BRUSHES, CONTROL_NAMES, ENUMS, isVisual, typeInfo, withTypes } from './controls.js'
import { HOST_TYPES as WPF_TYPES, namespaceOf as wpfNamespace } from './wpfTypes.js'

// Opis innego zestawu kontrolek: { name, hostTypes, namespaceOf, members }. Puste oznacza WPF.
let dialect = null
const HOST_TYPES = { has: (name) => (dialect?.hostTypes || WPF_TYPES).has(name) }
const namespaceOf = (name) => dialect ? dialect.namespaceOf(name) : wpfNamespace(name)

const colorPattern = /^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i

function valueProblem(type, value) {
  if (!value || value.startsWith('{')) return ''
  if (type === 'double' && !/^(?:Auto|NaN|[+-]?(?:\d+\.?\d*|\.\d+)(?:px|in|cm|pt)?)$/.test(value.trim())) return `Wartość „${value}” nie jest liczbą${value.includes(',') ? ' — w XAML używaj kropki' : ''}.`
  if (type === 'int' && !/^-?\d+$/.test(value.trim())) return `Wartość „${value}” nie jest liczbą całkowitą.`
  if (type === 'bool' && !/^(true|false)$/i.test(value.trim())) return `Wartość „${value}” musi być True albo False.`
  if ((type === 'Brush' || (dialect && type === 'Color')) && !colorPattern.test(value) && !Object.keys(BRUSHES).some((name) => name.toLowerCase() === value.toLowerCase())) return `„${value}” nie jest prawidłowym kolorem. Użyj nazwy, np. Red, albo #RRGGBB.`
  if (type === 'Thickness' && !/^\s*-?[\d.]+(?:\s*[, ]\s*-?[\d.]+){0,3}\s*$/.test(value)) return `„${value}” nie jest prawidłowym odstępem. Użyj np. „10” lub „10,5,10,5”.`
  if (type === 'Thickness' && value.trim().split(/[\s,]+/).length === 3) return 'Odstęp może mieć 1, 2 albo 4 liczby.'
  if (type === 'GridLength' && !/^\s*(?:Auto|[\d.]*\*|[\d.]+(?:px)?)\s*$/i.test(value)) return `„${value}” nie jest prawidłowym rozmiarem. Użyj Auto, * albo liczby.`
  if (ENUMS[type] && type !== 'FontWeight' && !ENUMS[type].some((name) => name.toLowerCase() === value.trim().toLowerCase())) return `„${value}” nie jest prawidłową wartością ${type}. Dostępne: ${ENUMS[type].join(', ')}.`
  return ''
}

export function analyzeXaml(parsed, { handlers = null, classNames = new Set(), appResources = [] } = {}) {
  const problems = [...parsed.errors]
  const { root, starts } = parsed
  const add = (severity, code, message, s, e, extra) => problems.push({ severity, code, message, s, e, ...positionAt(starts, s), end: positionAt(starts, e), ...extra })
  if (!root) return problems
  const names = new Map()
  const prefixes = new Set(root.attrs.filter((entry) => entry.name.startsWith('xmlns:')).map((entry) => entry.name.slice(6)))
  const keys = new Set(appResources)
  walk(root, (node) => { const key = attr(node, 'x:Key'); if (key) keys.add(key); for (const entry of node.attrs) if (entry.name.startsWith('xmlns:')) prefixes.add(entry.name.slice(6)) })
  walk(root, (node) => {
    if (isPropertyElement(node)) return
    const info = node.prefix ? null : typeInfo(node.local)
    if (!node.prefix && !info && !HOST_TYPES.has(node.local)) add('error', 'MC3074', `Znacznik „${node.local}” nie istnieje w ${dialect ? `zestawie ${dialect.name}` : 'przestrzeni nazw WPF'}.`, node.nameStart, node.nameEnd)
    if (node.prefix && !prefixes.has(node.prefix)) add('error', 'MC3000', `Nie zadeklarowano prefiksu „${node.prefix}”. Dodaj xmlns:${node.prefix}="…”.`, node.nameStart, node.nameEnd)
    if (node.prefix === 'local' && classNames.size && !classNames.has(node.local)) add('error', 'MC3074', `Nie znaleziono klasy „${node.local}” w projekcie.`, node.nameStart, node.nameEnd)
    for (const entry of node.attrs) {
      if (entry.name === 'xmlns' || entry.name.startsWith('xmlns:')) continue
      const prefix = entry.name.includes(':') ? entry.name.split(':')[0] : ''
      if (prefix) {
        if (!prefixes.has(prefix) && !(prefix === 'x' && !attr(root, 'xmlns'))) add('error', 'MC3000', `Nie zadeklarowano prefiksu „${prefix}”.${prefix === 'x' ? ' Dodaj do elementu głównego xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml".' : ''}`, entry.start, entry.start + entry.name.length)
        if (entry.name !== 'x:Name') continue
      }
      if (entry.name === 'x:Name' || (entry.name === 'Name' && info)) {
        if (!/^[A-Za-z_]\w*$/.test(entry.value)) add('error', 'MC3011', `„${entry.value}” nie jest prawidłową nazwą. Użyj liter, cyfr i _, bez spacji.`, entry.valueStart, entry.valueEnd)
        else if (names.has(entry.value) && !templated(node)) add('error', 'MC3093', `Nazwa „${entry.value}” jest już używana w tym pliku.`, entry.valueStart, entry.valueEnd)
        else names.set(entry.value, node)
        continue
      }
      const markup = entry.value.startsWith('{') ? parseMarkup(entry.value) : null
      if (entry.value.startsWith('{') && !entry.value.startsWith('{}') && !markup) add('error', 'MC3045', `Nieprawidłowe wyrażenie „${entry.value}”. Sprawdź nawiasy klamrowe.`, entry.valueStart, entry.valueEnd)
      if (markup?.name === 'StaticResource' && markup.positional[0] && !markup.positional[0].startsWith('{') && !keys.has(markup.positional[0])) add('error', 'XLS0413', `Nie znaleziono zasobu „${markup.positional[0]}”.`, entry.valueStart, entry.valueEnd)
      if (!info) continue
      if (entry.name.includes('.')) {
        const type = ATTACHED[entry.name]
        if (!type) { const [owner, name] = entry.name.split('.'); if (!typeInfo(owner)?.props[name]) add('warning', 'MC3015', `Nie rozpoznano właściwości dołączonej „${entry.name}”.`, entry.start, entry.start + entry.name.length); continue }
        const problem = valueProblem(type, entry.value)
        if (problem) add('error', 'MC3077', problem, entry.valueStart, entry.valueEnd)
        continue
      }
      if (info.events.includes(entry.name)) {
        if (handlers && entry.value && !handlers.has(entry.value)) add('error', 'CS1061', `Klasa okna nie zawiera metody „${entry.value}” obsługującej zdarzenie ${entry.name}.`, entry.valueStart, entry.valueEnd, { fix: { kind: 'handler', name: entry.value, event: entry.name } })
        continue
      }
      const type = info.props[entry.name]
      if (!type) { add('error', 'MC3072', `Właściwość „${entry.name}” nie istnieje w typie ${node.local}.${entry.name === 'Spacing' && !dialect ? ' WPF nie ma Spacing — użyj Margin.' : ''}`, entry.start, entry.start + entry.name.length); continue }
      const problem = valueProblem(type, entry.value)
      if (problem) add('error', 'MC3029', problem, entry.valueStart, entry.valueEnd)
    }
    if (info && !info.panel && ['Border', 'ContentPage', 'ViewCell', 'Window', 'Button', 'ScrollViewer', 'Viewbox', 'GroupBox', 'UserControl', 'TabItem', 'Expander', 'Label'].includes(node.local)) {
      const items = contentChildren(node)
      if (items.length > 1) add('error', 'MC3089', `${node.local} może mieć tylko jeden element potomny. Umieść kontrolki w panelu, np. Grid lub StackPanel.`, items[1].start, items[1].openEnd)
    }
  })
  return problems
}

const templated = (node) => { for (let current = node.parent; current; current = current.parent) if (/Template$/.test(current.local)) return true; return false }

export function namedElements(parsed) {
  const names = new Map()
  walk(parsed.root, (node) => { const name = nameOf(node); if (name && !templated(node)) names.set(name, node.prefix ? node.local : node.local) })
  return names
}

const IMPLICIT_USINGS = ['System', 'System.Collections.Generic', 'System.Linq', 'System.Threading', 'System.Threading.Tasks']
const WPF_MEMBERS = new Set('InitializeComponent Show ShowDialog Close Hide Activate DragMove FindName FindResource TryFindResource Dispatcher GetType ToString Equals GetHashCode MemberwiseClone Focus SetValue GetValue SetBinding UpdateLayout BeginAnimation RaiseEvent AddHandler InvalidateVisual OnClosed OnClosing OnContentRendered OnInitialized OnActivated OnKeyDown OnStartup OnExit Shutdown Windows Run OwnedWindows RestoreBounds CaptureMouse ReleaseMouseCapture'.split(' '))
const CONTEXTUAL = new Set('var dynamic nameof _ value field'.split(' '))
export const KNOWN_TYPES = new Set('Exception ArgumentException ArgumentNullException ArgumentOutOfRangeException InvalidOperationException FormatException OverflowException DivideByZeroException NullReferenceException IndexOutOfRangeException InvalidCastException NotImplementedException NotSupportedException KeyNotFoundException IOException FileNotFoundException ApplicationException SystemException ArithmeticException TimeoutException UnauthorizedAccessException OperationCanceledException EventArgs RoutedEventArgs CancelEventArgs PropertyChangedEventArgs INotifyPropertyChanged ICommand IValueConverter IDisposable IComparable IEquatable IEnumerator ICloneable Attribute Delegate Object String Lazy Uri Version BigInteger HttpClient StreamReader StreamWriter FileStream JsonSerializer JsonSerializerOptions Encoding Process ProcessStartInfo FileInfo DirectoryInfo CancellationTokenSource SemaphoreSlim Timer PropertyChangedCallback Nullable Half Int16 Int64 UInt32 Single Byte SByte UInt64 UInt16 IReadOnlyList IReadOnlyCollection IReadOnlyDictionary IDictionary ISet IGrouping IOrderedEnumerable IQueryable SortedSet SortedList SqlConnection SqlCommand SQLiteConnection ConcurrentDictionary Range Index Span Memory ValueTuple Progress IProgress'.split(' '))

export function analyzeCSharp(file, unit, project) {
  const problems = unit.errors.map((error) => ({ ...error, severity: 'error', file: file.name }))
  const add = (severity, code, message, s, e, extra) => problems.push({ severity, code, message, s, e, ...positionAt(unit.starts, s), end: positionAt(unit.starts, e), file: file.name, ...extra })
  const typeKnown = (name, generics) => PREDEFINED.has(name) || STATIC_TYPES.has(name) || KNOWN_TYPES.has(name) || project.classes.has(name) || generics.has(name) || HOST_TYPES.has(name) || Boolean(typeInfo(name)) || Boolean(ENUMS[name]) || CONTEXTUAL.has(name) || ['Array', 'ValueTuple', 'dynamic'].includes(name) || /(EventArgs|EventHandler)$/.test(name)

  const classOf = (name) => project.classes.get(name)
  const literalType = (node) => node?.k === 'num' ? node.type : node?.k === 'str' || node?.k === 'interp' ? 'string' : node?.k === 'bool' ? 'bool' : node?.k === 'char' ? 'char' : null
  const convertible = (from, to) => from === to || to === 'object' || to === 'var' || to === 'dynamic' || !PREDEFINED.has(to) || (from === 'int' && /^(long|float|double|decimal|byte|short|uint|ulong|ushort|sbyte)$/.test(to)) || (from === 'char' && /^(int|long|double|float|decimal|uint)$/.test(to)) || (from === 'long' && /^(float|double|decimal|uint|ulong)$/.test(to)) || (from === 'float' && to === 'double')

  const membersOf = (info) => {
    const result = { names: new Set(), xaml: false, open: false }
    const seen = new Set()
    const visit = (name) => {
      if (seen.has(name)) return
      seen.add(name)
      const cls = classOf(name)
      if (!cls) {
        const type = typeInfo(name)
        if (type) { Object.keys(type.props).forEach((entry) => result.names.add(entry)); type.events.forEach((entry) => result.names.add(entry)); (dialect?.members || WPF_MEMBERS).forEach((entry) => result.names.add(entry)) } else if (!/^I[A-Z]/.test(name)) result.open = true
        return
      }
      for (const part of cls.parts) {
        for (const member of part.decl.members || []) if (member.items) member.items.forEach((item) => result.names.add(item.name)); else if (member.name) result.names.add(member.name)
        part.decl.primary?.forEach((param) => result.names.add(param.name))
        part.decl.bases?.forEach((base) => visit(base.name))
      }
      if (cls.named) cls.named.forEach((_, entry) => result.names.add(entry))
      if (cls.outer) visit(cls.outer)
    }
    visit(info.name)
    return result
  }

  const usings = new Set([...unit.usings.map((entry) => entry.name), ...IMPLICIT_USINGS])
  const reported = new Set()
  const checkNamespace = (name, s, e) => {
    const namespace = project.classes.has(name) ? null : namespaceOf(name)
    if (!namespace || usings.has(namespace) || reported.has(name)) return
    reported.add(name)
    add('error', 'CS0246', `Nie znaleziono typu „${name}”. Dodaj na początku pliku: using ${namespace};`, s, e, { fix: { kind: 'using', namespace } })
  }
  const checkType = (type, generics) => {
    if (!type) return
    if (type.s !== undefined && !generics.has(type.name)) checkNamespace(type.name, type.s, type.e)
    if (!typeKnown(type.name, generics)) add('error', 'CS0246', `Nie znaleziono typu „${type.name}”. Sprawdź nazwę albo dodaj dyrektywę using.`, type.s, type.e)
    type.args?.forEach((entry) => checkType(entry, generics))
  }

  for (const decl of unit.types) visitType(decl, null)

  function visitType(decl, outer) {
    if (decl.k !== 'class') return
    void outer
    const info = classOf(decl.name)
    if (!info) return
    const own = membersOf(info)
    const generics = new Set(decl.typeParams || [])
    decl.bases.forEach((base) => checkType(base, generics))
    const signatures = new Map()
    for (const member of decl.members) {
      if (member.k === 'class') { visitType(member, decl); continue }
      if (member.k === 'enum') continue
      if (member.k === 'method' || member.k === 'ctor') {
        const signature = `${member.name}(${member.params.map((param) => param.type.name + (param.type.args?.map((entry) => entry.name).join() || '')).join()})`
        if (signatures.has(signature)) add('error', 'CS0111', `Typ „${decl.name}” ma już metodę „${member.name}” z takimi samymi parametrami.`, member.ns ?? member.s, (member.ns ?? member.s) + member.name.length)
        signatures.set(signature, member)
      }
      const memberGenerics = new Set([...generics, ...(member.typeParams || [])])
      if (member.type) checkType(member.type, memberGenerics)
      member.params?.forEach((param) => checkType(param.type, memberGenerics))
      const scope = { vars: new Map((member.params || []).map((param) => [param.name, param.type])), parent: null }
      const context = { own, generics: memberGenerics, decl, member, isStatic: member.modifiers?.includes('static'), returns: member.type, isAsync: member.modifiers?.includes('async') }
      if (member.k === 'field') member.items.forEach((item) => { if (item.init) { checkAssignable(member.type, item.init, context); expression(item.init, scope, context) } })
      if (member.k === 'prop') {
        for (const accessor of [member.get, member.set]) if (accessor?.body) { const inner = { vars: new Map([['value', member.type]]), parent: scope }; if (accessor.arrow) expression(accessor.body, inner, context); else statement(accessor.body, inner, context) }
        if (member.init) { checkAssignable(member.type, member.init, context); expression(member.init, scope, context) }
      }
      if (member.k === 'method' || member.k === 'ctor') {
        member.chain?.args.forEach((arg) => expression(arg.value, scope, context))
        if (member.body) { if (member.arrow) expression(member.body, scope, context); else statement(member.body, scope, context) }
        const returnsValue = member.k === 'method' && member.type.name !== 'void' && !(context.isAsync && member.type.name === 'Task' && !member.type.args.length)
        if (returnsValue && member.body && !member.arrow && !ends(member.body)) add('error', 'CS0161', `Metoda „${member.name}”: nie wszystkie ścieżki zwracają wartość.`, member.ns, member.ns + member.name.length)
        if (member.k === 'method' && !member.body && !member.modifiers.some((entry) => ['abstract', 'extern', 'partial'].includes(entry)) && decl.kind !== 'interface') add('error', 'CS0501', `Metoda „${member.name}” musi mieć ciało.`, member.ns, member.ns + member.name.length)
        if (context.isAsync && !context.hasAwait && member.body) add('warning', 'CS1998', `Metoda async „${member.name}” nie zawiera await i wykona się synchronicznie.`, member.ns ?? member.s, (member.ns ?? member.s) + member.name.length)
      }
    }
  }

  function ends(node) {
    if (!node) return false
    switch (node.k) {
      case 'block': return node.body.some(ends)
      case 'return': case 'throw': return true
      case 'if': return Boolean(node.no) && ends(node.yes) && ends(node.no)
      case 'while': return node.test.k === 'bool' && node.test.value && !hasBreak(node.body)
      case 'for': return !node.test && !hasBreak(node.body)
      case 'do': return ends(node.body)
      case 'try': return (ends(node.body) && node.catches.every((entry) => ends(entry.body))) || ends(node.final)
      case 'using': return ends(node.body)
      case 'switch': return node.sections.some((section) => section.labels.some((label) => label.any)) && node.sections.every((section) => section.body.some((entry) => ends(entry)))
      default: return false
    }
  }
  function hasBreak(node) { if (!node || ['while', 'for', 'foreach', 'do', 'switch'].includes(node.k)) return false; return node.k === 'break' || [node.body, node.yes, node.no].flat().some((entry) => entry && hasBreak(entry)) }

  function checkAssignable(type, value, context) {
    if (!type || !value) return
    if (value.k === 'null' && PREDEFINED.has(type.name) && !['string', 'object'].includes(type.name) && !type.nullable) { add('error', 'CS0037', `Nie można przypisać null do typu „${type.name}”. Użyj „${type.name}?”.`, value.s, value.e); return }
    const from = literalType(value)
    if (from && !convertible(from, type.name)) add('error', from === 'double' && /^(int|float|decimal|long)$/.test(type.name) ? 'CS0664' : 'CS0029', from === 'double' && type.name === 'decimal' ? 'Literał double nie pasuje do decimal. Dodaj przyrostek „m”, np. 1.5m.' : from === 'double' && type.name === 'float' ? 'Literał double nie pasuje do float. Dodaj przyrostek „f”, np. 1.5f.' : `Nie można niejawnie przekonwertować typu „${from}” na „${type.name}”.`, value.s, value.e)
    void context
  }

  function find(scope, name) { for (let current = scope; current; current = current.parent) if (current.vars.has(name)) return current.vars.get(name) || { name: 'var' }; return null }
  function declare(scope, name, type, node) {
    for (let current = scope; current; current = current.parent) if (current.vars.has(name)) { add('error', 'CS0128', `Zmienna „${name}” jest już zadeklarowana w tym zakresie.`, node.s, node.e); break }
    scope.vars.set(name, type)
  }

  function statement(node, scope, context) {
    if (!node) return
    const child = (parent = scope) => ({ vars: new Map(), parent })
    switch (node.k) {
      case 'block': {
        const inner = child()
        for (const entry of node.body) if (entry.k === 'function') inner.vars.set(entry.name, { name: 'Delegate' })
        let finished = false
        for (const entry of node.body) { if (finished && entry.k !== 'function') { add('warning', 'CS0162', 'Wykryto kod, który nigdy się nie wykona.', entry.s, Math.min(entry.e, entry.s + 30)); finished = false } statement(entry, inner, context); if (['return', 'break', 'continue', 'throw'].includes(entry.k)) finished = true }
        break
      }
      case 'function': { const inner = { vars: new Map(node.params.map((param) => [param.name, param.type])), parent: scope }; const local = { ...context, returns: node.returnType }; if (node.arrow) expression(node.body, inner, local); else statement(node.body, inner, local); break }
      case 'expr': expression(node.value, scope, context); break
      case 'local':
        checkType(node.type, context.generics)
        for (const item of node.items) { if (item.init) { checkAssignable(node.type, item.init, context); expression(item.init, scope, context) } else if (node.type.name === 'var') add('error', 'CS0818', 'Zmienna zadeklarowana przez var musi mieć wartość początkową.', item.s, item.e); declare(scope, item.name, node.type.name === 'var' ? inferType(item.init, scope, context) : node.type, item) }
        break
      case 'deconstruct': expression(node.value, scope, context); node.names.forEach((name) => scope.vars.set(name, null)); break
      case 'if': condition(node.test, scope, context); statement(node.yes, node.yes.k === 'block' ? scope : child(), context); if (node.no) statement(node.no, node.no.k === 'block' ? scope : child(), context); if (node.yes.k === 'empty') add('warning', 'CS0642', 'Pusta instrukcja po if — czy średnik nie jest pomyłką?', node.yes.s, node.yes.e); break
      case 'while': case 'do': condition(node.test, scope, context); statement(node.body, child(), context); break
      case 'for': { const inner = child(); node.init.forEach((entry) => entry.k === 'local' ? statement(entry, inner, context) : expression(entry, inner, context)); if (node.test) condition(node.test, inner, context); node.step.forEach((entry) => expression(entry, inner, context)); statement(node.body, child(inner), context); break }
      case 'foreach': { expression(node.source, scope, context); const inner = child(); if (node.names) node.names.forEach((name) => inner.vars.set(name, null)); else { checkType(node.type, context.generics); declare(inner, node.name, node.type.name === 'var' ? elementOf(inferType(node.source, scope, context)) : node.type, node) } statement(node.body, child(inner), context); break }
      case 'return':
        if (node.value) { expression(node.value, scope, context); if (context.returns?.name === 'void' || context.member.k === 'ctor') { if (!context.lambda) add('error', 'CS0127', 'Metoda void nie może zwracać wartości.', node.s, node.e) } else if (!context.lambda) checkAssignable(context.isAsync ? context.returns?.args?.[0] : context.returns, node.value, context) } else if (!context.lambda && context.member.k === 'method' && context.returns && context.returns.name !== 'void' && context.returns.name !== 'Task') add('error', 'CS0126', `Metoda musi zwrócić wartość typu „${context.returns.name}”.`, node.s, node.e)
        break
      case 'throw': if (node.value) expression(node.value, scope, context); break
      case 'switch': expression(node.value, scope, context); for (const section of node.sections) { const inner = child(); section.labels.forEach((label) => { if (label.pattern) pattern(label.pattern, inner, context); if (label.guard) expression(label.guard, inner, context) }); section.body.forEach((entry) => statement(entry, inner, context)); const last = section.body.at(-1); if (section.body.length && !['break', 'return', 'throw', 'continue'].includes(last.k) && !ends(last) && !(last.k === 'block' && last.body.some((entry) => entry.k === 'break'))) add('error', 'CS0163', 'Sekcja switch musi kończyć się break, return lub throw.', last.s, Math.min(last.e, last.s + 40)) } break
      case 'try': statement(node.body, scope, context); node.catches.forEach((entry) => { const inner = child(); if (entry.type) checkType(entry.type, context.generics); if (entry.name) inner.vars.set(entry.name, entry.type); if (entry.guard) expression(entry.guard, inner, context); statement(entry.body, inner, context) }); if (node.final) statement(node.final, scope, context); break
      case 'using': { const inner = child(); if (node.resource.k === 'local') statement(node.resource, inner, context); else expression(node.resource, inner, context); statement(node.body, inner, context); break }
    }
  }

  function condition(node, scope, context) {
    expression(node, scope, context)
    if (node.k === 'assign') add(inferType(node.right, scope, context)?.name === 'bool' ? 'warning' : 'error', 'CS0029', 'W warunku użyto „=” (przypisanie). Do porównania służy „==”.', node.s, node.e)
    else { const type = inferType(node, scope, context); if (type && PREDEFINED.has(type.name) && type.name !== 'bool' && type.name !== 'object') add('error', 'CS0029', `Warunek musi mieć typ bool, a ma „${type.name}”.`, node.s, node.e) }
  }

  function pattern(node, scope, context) {
    if (!node) return
    if (node.name) scope.vars.set(node.name, node.type)
    if (node.value) expression(node.value, scope, context)
    if (node.type && node.name) checkType(node.type, context.generics)
    for (const inner of [node.left, node.right, node.inner, ...(node.fields || []).map((field) => field.pattern)]) pattern(inner, scope, context)
  }

  function elementOf(type) { return type?.name === 'Array' || /^(List|IEnumerable|ObservableCollection|HashSet|Queue|Stack|IList)$/.test(type?.name) ? type.args?.[0] || null : type?.name === 'string' ? { name: 'char', args: [] } : null }

  function inferType(node, scope, context) { return infer(node, (name) => find(scope, name), { project, owner: classOf(context.decl.name) }) }

  function expression(node, scope, context) {
    if (!node) return
    switch (node.k) {
      case 'name': {
        if (!node.predefined && !find(scope, node.name) && !context.own.names.has(node.name)) checkNamespace(node.name, node.s, node.e)
        if (node.predefined || find(scope, node.name) || context.own.names.has(node.name) || context.own.open || typeKnown(node.name, context.generics) || /^(System|Microsoft)$/.test(node.name) || node.name === unit.namespace.split('.')[0]) break
        add('error', 'CS0103', `Nazwa „${node.name}” nie istnieje w tym kontekście.${suggestion(node.name, [...context.own.names])}`, node.s, node.e, { fix: context.call === node ? { kind: 'method', name: node.name } : null })
        break
      }
      case 'member': {
        expression(node.left, scope, context)
        const left = node.left.k === 'name' && !find(scope, node.left.name) && !context.own.names.has(node.left.name) && classOf(node.left.name)?.decl ? classOf(node.left.name) : null
        if (left?.decl.k === 'enum' && !left.decl.values.some((entry) => entry.name === node.name) && context.call !== node) add('error', 'CS0117', `Wyliczenie „${left.name}” nie zawiera wartości „${node.name}”.`, node.ns, node.ns + node.name.length)
        const type = left ? null : inferType(node.left, scope, context)
        if (type) {
          const cls = classOf(type.name)
          if (cls?.decl.k === 'class') { const members = membersOf(cls); if (!members.open && !members.names.has(node.name) && !['ToString', 'GetType', 'Equals', 'GetHashCode'].includes(node.name) && !project.extensions.has(node.name)) add('error', 'CS1061', `Typ „${type.name}” nie zawiera składowej „${node.name}”.${suggestion(node.name, [...members.names])}`, node.ns, node.ns + node.name.length) } else if (!cls && isVisual(type.name)) { const info = typeInfo(type.name); const known = [...Object.keys(info.props), ...info.events, ...(dialect?.members || WPF_MEMBERS)]; const near = suggestion(node.name, known); if (!known.includes(node.name) && (near || dialect || info.name === 'TextBlock' || info.name === 'Label') && !project.extensions.has(node.name)) add('error', 'CS1061', `Typ „${type.name}” nie zawiera składowej „${node.name}”.${near || (dialect ? '' : node.name === 'Text' ? ' Label używa właściwości Content.' : node.name === 'Content' ? ' TextBlock używa właściwości Text.' : '')}`, node.ns, node.ns + node.name.length) } else if (type.name === 'string' && suggestion(node.name, ['Length', 'ToUpper', 'ToLower', 'Trim', 'Substring', 'Replace', 'Contains', 'Split', 'StartsWith', 'EndsWith', 'IndexOf']) && !project.extensions.has(node.name)) { if (!['Length', 'ToUpper', 'ToLower', 'Trim', 'Substring', 'Replace', 'Contains', 'Split', 'StartsWith', 'EndsWith', 'IndexOf', 'Insert', 'Remove', 'Concat', 'Count', 'Any', 'All', 'Last', 'First', 'Select', 'Where', 'Reverse', 'ToCharArray', 'TrimEnd', 'TrimStart', 'LastIndexOf', 'Equals', 'ToList'].includes(node.name)) add('error', 'CS1061', `Typ „string” nie zawiera składowej „${node.name}”.${suggestion(node.name, ['Length', 'ToUpper', 'ToLower', 'Trim', 'Substring', 'Replace', 'Contains', 'Split', 'StartsWith', 'EndsWith', 'IndexOf'])}`, node.ns, node.ns + node.name.length) }
        }
        break
      }
      case 'call': {
        const callee = node.callee
        if (callee.k === 'name' && callee.name === 'nameof') break
        expression(callee, scope, { ...context, call: callee })
        node.args.forEach((arg) => expression(arg.value, scope, context))
        const owner = callee.k === 'name' && !find(scope, callee.name) ? classOf(context.decl.name) : callee.k === 'member' ? classOf(callee.left.k === 'name' && classOf(callee.left.name) && !find(scope, callee.left.name) ? callee.left.name : inferType(callee.left, scope, context)?.name) : null
        const methods = owner?.decl.k === 'class' ? owner.parts.flatMap((part) => part.decl.members.filter((member) => member.k === 'method' && member.name === callee.name)) : []
        if (methods.length && !methods.some((method) => accepts(method, node.args.length))) add('error', methods.length === 1 && methods[0].params.length > node.args.length ? 'CS7036' : 'CS1501', `Metoda „${callee.name}” nie przyjmuje ${node.args.length} argumentów (oczekiwano ${methods.map((method) => method.params.length).join(' lub ')}).`, callee.ns ?? callee.s, (callee.ns ?? callee.s) + callee.name.length)
        else if (methods.length === 1) node.args.forEach((arg, index) => { const param = methods[0].params[index]; if (param && !arg.name && param.mode !== 'params') checkArgument(param, arg.value) })
        break
      }
      case 'index': expression(node.left, scope, context); node.args.forEach((arg) => expression(arg.value, scope, context)); break
      case 'assign': {
        expression(node.left, scope, context)
        expression(node.right, scope, context)
        if (node.op === '=') { const target = inferType(node.left, scope, context); if (target && !(target.name === 'object')) { checkAssignable(target, node.right, context); const from = inferType(node.right, scope, context); if (from && !literalType(node.right) && PREDEFINED.has(from.name) && PREDEFINED.has(target.name) && !convertible(from.name, target.name) && from.name !== 'object' && !from.nullable) add('error', from.name !== 'string' && from.name !== 'bool' && target.name !== 'string' && target.name !== 'bool' ? 'CS0266' : 'CS0029', `Nie można niejawnie przekonwertować typu „${from.name}” na „${target.name}”.${target.name === 'string' ? ' Użyj ToString() albo interpolacji $"…".' : from.name === 'string' ? ` Użyj ${target.name}.Parse lub ${target.name}.TryParse.` : ''}`, node.right.s, node.right.e) } }
        if (node.left.k === 'name') { const field = classOf(context.decl.name)?.parts.flatMap((part) => part.decl.members).find((member) => member.k === 'field' && member.items.some((item) => item.name === node.left.name)); if (field && !find(scope, node.left.name)) { if (field.modifiers.includes('const')) add('error', 'CS0131', `„${node.left.name}” jest stałą i nie można jej zmieniać.`, node.left.s, node.left.e); else if (field.modifiers.includes('readonly') && context.member.k !== 'ctor') add('error', 'CS0191', `Pole readonly „${node.left.name}” można ustawić tylko w konstruktorze.`, node.left.s, node.left.e) } }
        break
      }
      case 'lambda': { const inner = { vars: new Map(node.params.map((param) => [param.name, param.type || null])), parent: scope }; const lambda = { ...context, lambda: true, returns: null, hasAwait: false }; if (node.body.k === 'block') statement(node.body, inner, lambda); else expression(node.body, inner, lambda); if (lambda.hasAwait && !node.isAsync) add('error', 'CS4034', 'await wymaga lambdy oznaczonej async.', node.s, node.s + 10); break }
      case 'await': context.hasAwait = true; if (!context.isAsync && !context.lambda) add('error', 'CS4033', 'await można użyć tylko w metodzie oznaczonej async.', node.s, node.s + 5); expression(node.value, scope, context); break
      case 'is': expression(node.left, scope, context); pattern(node.pattern, scope, context); break
      case 'as': case 'cast': if (node.type) checkType(node.type, context.generics); expression(node.left || node.value, scope, context); break
      case 'new':
        if (node.type) { checkType(node.type, context.generics); const cls = classOf(node.type.name); if (cls?.decl.k === 'class') { if (cls.decl.modifiers.includes('abstract') || cls.decl.kind === 'interface') add('error', 'CS0144', `Nie można utworzyć obiektu typu abstrakcyjnego „${node.type.name}”.`, node.s, node.e); const ctors = cls.parts.flatMap((part) => part.decl.members.filter((member) => member.k === 'ctor' && !member.modifiers.includes('static'))); if (cls.decl.primary) ctors.push({ params: cls.decl.primary }); if ((ctors.length && !ctors.some((ctor) => accepts(ctor, node.args.length))) || (!ctors.length && node.args.length)) add('error', 'CS1729', `Typ „${node.type.name}” nie ma konstruktora z ${node.args.length} argumentami.`, node.type.s, node.type.e) } }
        node.args.forEach((arg) => expression(arg.value, scope, context)); if (node.init) initializer(node.init, scope, context); break
      case 'with': expression(node.value, scope, context); initializer(node.init, scope, context); break
      case 'newArray': if (node.type) checkType(node.type, context.generics); node.sizes.forEach((size) => expression(size, scope, context)); if (node.init) initializer(node.init, scope, context); break
      case 'initializer': initializer(node, scope, context); break
      case 'declaration': checkType(node.type, context.generics); scope.vars.set(node.name, node.type.name === 'var' ? null : node.type); break
      case 'switchExpr': expression(node.value, scope, context); node.arms.forEach((arm) => { const inner = { vars: new Map(), parent: scope }; pattern(arm.pattern, inner, context); expression(arm.guard, inner, context); expression(arm.value, inner, context) }); break
      case 'interp': node.parts.forEach((part) => typeof part !== 'string' && expression(part.value, scope, context)); break
      case 'anonymous': node.init.forEach((item) => expression(item.value, scope, context)); break
      case 'typeof': break
      default: for (const key of ['left', 'right', 'value', 'test', 'yes', 'no']) if (node[key]?.k) expression(node[key], scope, context); node.items?.forEach((item) => expression(item, scope, context))
    }
  }

  function checkArgument(param, value) { const from = literalType(value); if (from && !convertible(from, param.type.name) && !param.type.nullable) add('error', 'CS1503', `Argument: nie można przekonwertować „${from}” na „${param.type.name}”.`, value.s, value.e) }
  function initializer(node, scope, context) { for (const item of node.items) { if (item.k === 'init') expression(item.value, scope, context); else if (item.k === 'initIndex') { expression(item.key, scope, context); expression(item.value, scope, context) } else expression(item, scope, context) } }
  return problems
}

function accepts(method, count) { const params = method.params.filter((param) => param.mode !== 'this'); const required = params.filter((param) => !param.init && param.mode !== 'params' && !param.caller).length; return (count >= required && (count <= params.length || params.at(-1)?.mode === 'params')) }

function distance(a, b) { const row = Array.from({ length: b.length + 1 }, (_, index) => index); for (let i = 1; i <= a.length; i += 1) { let previous = row[0]; row[0] = i; for (let j = 1; j <= b.length; j += 1) { const current = row[j]; row[j] = Math.min(row[j] + 1, row[j - 1] + 1, previous + (a[i - 1] === b[j - 1] ? 0 : 1)); previous = current } } return row[b.length] }
function suggestion(name, candidates) { const low = name.toLowerCase(); const best = candidates.map((entry) => [distance(low, entry.toLowerCase()), entry]).sort((a, b) => a[0] - b[0])[0]; return best && best[0] <= Math.min(2, Math.floor(name.length / 3)) && best[1] !== name ? ` Czy chodziło o „${best[1]}”?` : '' }

// Uproszczone ustalanie typu wyrażenia — wspólne dla analizy i IntelliSense.
const type = (name, args = []) => ({ name, args })
const STRING_RESULT = { Length: 'int', ToUpper: 'string', ToLower: 'string', Trim: 'string', TrimEnd: 'string', TrimStart: 'string', Substring: 'string', Replace: 'string', PadLeft: 'string', PadRight: 'string', Insert: 'string', Remove: 'string', Contains: 'bool', StartsWith: 'bool', EndsWith: 'bool', IndexOf: 'int', LastIndexOf: 'int' }
export function infer(node, lookup, context) {
  const { project, owner } = context
  const recurse = (inner) => infer(inner, lookup, context)
  if (!node) return null
  switch (node.k) {
    case 'num': return type(node.type)
    case 'str': case 'interp': return type('string')
    case 'bool': case 'is': return type('bool')
    case 'char': return type('char')
    case 'this': return owner ? type(owner.name) : null
    case 'new': return node.type
    case 'newArray': return node.type ? type('Array', [node.type]) : null
    case 'cast': case 'as': return node.type
    case 'await': { const inner = recurse(node.value); return inner?.name === 'Task' ? inner.args[0] || null : inner }
    case 'cond': return recurse(node.yes) || recurse(node.no)
    case 'assign': return recurse(node.left)
    case 'unary': return node.op === '!' ? type('bool') : recurse(node.value)
    case 'update': return recurse(node.value)
    case 'with': return recurse(node.value)
    case 'bin': {
      if (['==', '!=', '<', '>', '<=', '>=', '&&', '||'].includes(node.op)) return type('bool')
      const left = recurse(node.left)
      const right = recurse(node.right)
      if (node.op === '+' && (left?.name === 'string' || right?.name === 'string')) return type('string')
      const order = ['int', 'long', 'float', 'double', 'decimal']
      const a = order.indexOf(left?.name === 'char' ? 'int' : left?.name)
      const b = order.indexOf(right?.name === 'char' ? 'int' : right?.name)
      return a >= 0 && b >= 0 && !left.nullable && !right.nullable ? type(order[Math.max(a, b)]) : null
    }
    case 'name': {
      const local = lookup(node.name)
      if (local) return local.name === 'var' ? null : local
      return memberType(project, owner, node.name)
    }
    case 'index': { const left = recurse(node.left); return left?.name === 'Dictionary' ? left.args[1] : left?.name === 'string' ? type('char') : ['Array', 'List', 'ObservableCollection'].includes(left?.name) ? left.args[0] : null }
    case 'member': {
      if (node.left.k === 'name' && !lookup(node.left.name) && !memberType(project, owner, node.left.name)) {
        const name = node.left.name
        const cls = project.classes.get(name)
        if (cls) return cls.decl.k === 'enum' ? type(name) : memberType(project, cls, node.name)
        if (name === 'DateTime') return type('DateTime')
        if (name === 'Math') return type('double')
        if (name === 'string' && node.name === 'Empty') return type('string')
        if (/^(int|double|decimal|long|float)$/.test(name) && /^M(ax|in)Value$/.test(node.name)) return type(name)
        if (ENUMS[name]) return type(name)
        if (name === 'Brushes') return type('SolidColorBrush')
      }
      const left = recurse(node.left)
      if (!left) return null
      const cls = project.classes.get(left.name)
      if (cls) return memberType(project, cls, node.name)
      if (left.name === 'string') return STRING_RESULT[node.name] ? type(STRING_RESULT[node.name]) : null
      if (['List', 'ObservableCollection', 'Dictionary', 'HashSet', 'Queue', 'Stack'].includes(left.name) && node.name === 'Count') return type('int')
      if (left.name === 'Array' && node.name === 'Length') return type('int')
      if (left.name === 'DateTime') return /^(Year|Month|Day|Hour|Minute|Second|DayOfYear)$/.test(node.name) ? type('int') : null
      return propertyType(left.name, node.name)
    }
    case 'call': {
      const callee = node.callee
      if (callee.name === 'ToString') return type('string')
      if (callee.k === 'name') { const local = lookup(callee.name); return local ? null : methodType(project, owner, callee.name) }
      if (callee.k !== 'member') return null
      if (callee.left.k === 'name' && !lookup(callee.left.name)) {
        const name = callee.left.name
        if (/^(int|double|decimal|long|float|bool|DateTime|byte|short)$/.test(name) && callee.name === 'Parse') return type(name)
        if (callee.name === 'TryParse') return type('bool')
        if (name === 'Convert') return { ToInt32: type('int'), ToDouble: type('double'), ToDecimal: type('decimal'), ToBoolean: type('bool'), ToInt64: type('long') }[callee.name] || null
        if (name === 'Math') { if (/^(Sqrt|Pow|Sin|Cos|Tan|Log|Log10|Exp|Atan|Atan2)$/.test(callee.name)) return type('double'); const inner = node.args[0] && recurse(node.args[0].value); return /^(Round|Floor|Ceiling|Truncate)$/.test(callee.name) ? inner && type(inner.name === 'decimal' ? 'decimal' : 'double') : /^(Max|Min|Abs)$/.test(callee.name) && node.args.length === 1 ? inner : null }
        if (name === 'string') return /^(Join|Format|Concat)$/.test(callee.name) ? type('string') : /^IsNull/.test(callee.name) ? type('bool') : null
        if (name === 'MessageBox') return type('MessageBoxResult')
        const cls = project.classes.get(name)
        if (cls && !memberType(project, owner, name)) return methodType(project, cls, callee.name)
      }
      const left = recurse(callee.left)
      if (!left) return null
      const cls = project.classes.get(left.name)
      if (cls) return methodType(project, cls, callee.name)
      if (left.name === 'string') return callee.name === 'Split' ? type('Array', [type('string')]) : STRING_RESULT[callee.name] ? type(STRING_RESULT[callee.name]) : null
      if (left.name === 'Random') return callee.name === 'Next' ? type('int') : type('double')
      if (['List', 'ObservableCollection', 'Array', 'IEnumerable'].includes(left.name)) return /^(Where|OrderBy|OrderByDescending|ThenBy|Take|Skip|Distinct|Reverse)$/.test(callee.name) ? type('IEnumerable', left.args) : callee.name === 'ToList' ? type('List', left.args) : callee.name === 'ToArray' ? type('Array', left.args) : /^(First|Last|Single|FirstOrDefault|LastOrDefault|Find|MaxBy|MinBy)$/.test(callee.name) ? left.args[0] || null : callee.name === 'Count' ? type('int') : /^(Any|All|Contains|Exists)$/.test(callee.name) ? type('bool') : null
      return null
    }
    default: return null
  }
}

export function propertyType(control, name) {
  const found = typeInfo(control)?.props[name]
  if (!found || found === 'object') return null
  if (name === 'IsChecked' || name === 'DialogResult') return { ...type('bool'), nullable: true }
  if (name === 'SelectedDate') return { ...type('DateTime'), nullable: true }
  return type(found)
}
function memberType(project, cls, name) {
  for (const part of cls?.parts || []) {
    for (const member of part.decl.members || []) if ((member.k === 'prop' && member.name === name) || (member.k === 'field' && !member.isEvent && member.items.some((item) => item.name === name))) return member.type
    const primary = part.decl.primary?.find((param) => param.name === name)
    if (primary) return primary.type
  }
  if (cls?.named?.has(name)) return type(cls.named.get(name))
  for (const part of cls?.parts || []) for (const base of part.decl.bases || []) { const next = project.classes.get(base.name); const found = next && next !== cls ? memberType(project, next, name) : propertyType(base.name, name); if (found) return found }
  return null
}
function methodType(project, cls, name) {
  for (const part of cls?.parts || []) { const methods = part.decl.members?.filter((member) => member.k === 'method' && member.name === name) || []; if (methods.length) return methods.some((method) => method.typeParams?.length) ? null : methods[0].type }
  for (const part of cls?.parts || []) for (const base of part.decl.bases || []) { const next = project.classes.get(base.name); if (next && next !== cls) { const found = methodType(project, next, name); if (found) return found } }
  return null
}

// Składa model projektu: klasy ze wszystkich plików oraz nazwy kontrolek z plików XAML.
export function buildProject(files) {
  const units = new Map()
  const xaml = new Map()
  const classes = new Map()
  const extensions = new Set()
  for (const file of files) {
    if (file.name.endsWith('.cs')) {
      const unit = parseCSharp(file.content)
      units.set(file.name, unit)
      const visit = (types, outer) => { for (const decl of types) { if (!classes.has(decl.name)) classes.set(decl.name, { name: decl.name, decl, parts: [], named: null, outer }); classes.get(decl.name).parts.push({ decl, file: file.name }); if (decl.members) { if (decl.modifiers.includes('static')) decl.members.forEach((member) => member.params?.[0]?.mode === 'this' && extensions.add(member.name)); visit(decl.members.filter((member) => member.k === 'class' || member.k === 'enum'), decl.name) } } }
      visit(unit.types, null)
    } else if (file.name.endsWith('.xaml')) xaml.set(file.name, parseXaml(file.content))
  }
  for (const [name, parsed] of xaml) { const cls = classes.get(classNameFor(name, parsed)); if (cls) { cls.named = namedElements(parsed); cls.xaml = name } }
  return { files, units, xaml, classes, extensions }
}

export function classNameFor(fileName, parsed) { const declared = parsed?.root && attr(parsed.root, 'x:Class'); return declared ? declared.split('.').at(-1) : fileName.replace(/\.xaml$/, '') }

export function analyzeProject(files, set = null) {
  if (!set || dialect === set) return analyzeFiles(files)
  dialect = set
  try { return withTypes(set.prefix, () => analyzeFiles(files)) } finally { dialect = null }
}

function analyzeFiles(files) {
  const project = buildProject(files)
  const problems = []
  const app = project.xaml.get('App.xaml')
  const appResources = []
  if (app?.root) walk(app.root, (node) => { const key = attr(node, 'x:Key'); if (key) appResources.push(key) })
  for (const [name, parsed] of project.xaml) {
    const cls = project.classes.get(classNameFor(name, parsed))
    const handlers = cls ? new Set(cls.parts.flatMap((part) => part.decl.members.filter((member) => member.k === 'method').map((member) => member.name))) : new Set()
    problems.push(...analyzeXaml(parsed, { handlers, classNames: new Set(project.classes.keys()), appResources }).map((problem) => ({ ...problem, file: name })))
  }
  for (const file of files) if (project.units.has(file.name)) problems.push(...analyzeCSharp(file, project.units.get(file.name), project))
  return { project, problems: problems.sort((a, b) => (a.severity === 'error' ? 0 : 1) - (b.severity === 'error' ? 0 : 1) || a.file.localeCompare(b.file) || a.s - b.s) }
}
export { CONTROL_NAMES }
