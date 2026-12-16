// IntelliSense: podpowiedzi, opisy, parametry, przejście do definicji i zmiana nazw dla XAML i C#.
import { parseExpression } from './csharpParser.js'
import { infer, propertyType } from './analysis.js'
import { ATTACHED, BRUSHES, CONTROL_NAMES, DEFAULT_EVENT, DOCS, ENUMS, eventArgs, snippetFor, typeInfo } from './controls.js'
import { attr, nameOf, parseXaml, walk } from './xaml.js'
import { namespaceOf } from './wpfTypes.js'

const table = (text) => text.trim().split(/\s+/).map((entry) => { const [name, type] = entry.split(':'); return name.endsWith('()') ? { name: name.slice(0, -2), kind: 'method', type } : { name, kind: 'property', type } })
const LINQ = table('Where():IEnumerable Select():IEnumerable OrderBy():IOrderedEnumerable OrderByDescending():IOrderedEnumerable ThenBy():IOrderedEnumerable GroupBy():IEnumerable Any():bool All():bool Count():int Sum():T Average():double Min():T Max():T MinBy():T MaxBy():T First():T FirstOrDefault():T Last():T LastOrDefault():T Single():T SingleOrDefault():T Skip():IEnumerable Take():IEnumerable Distinct():IEnumerable Concat():IEnumerable Reverse():IEnumerable ToList():List ToArray():Array ToDictionary():Dictionary Aggregate():T Contains():bool')
const OBJECT = table('ToString():string GetType():Type Equals():bool GetHashCode():int')
const LIST = table('Count:int Add():void AddRange():void Insert():void Remove():bool RemoveAt():void RemoveAll():int Clear():void Contains():bool IndexOf():int Find():T FindAll():List FindIndex():int Exists():bool ForEach():void Sort():void Reverse():void')
const NUMBER = table('ToString():string CompareTo():int')
const MEMBERS = {
  string: table('Length:int ToUpper():string ToLower():string Trim():string TrimStart():string TrimEnd():string Substring():string Replace():string Contains():bool StartsWith():bool EndsWith():bool IndexOf():int LastIndexOf():int Split():Array Insert():string Remove():string PadLeft():string PadRight():string CompareTo():int ToCharArray():Array'),
  int: NUMBER, double: NUMBER, decimal: NUMBER, long: NUMBER, float: NUMBER,
  List: LIST, ObservableCollection: table('Count:int Add():void Insert():void Remove():bool RemoveAt():void Move():void Clear():void Contains():bool IndexOf():int CollectionChanged:event'), Array: table('Length:int GetLength():int'), IEnumerable: [],
  Dictionary: table('Count:int Keys:IEnumerable Values:IEnumerable Add():void Remove():bool ContainsKey():bool ContainsValue():bool TryGetValue():bool Clear():void'), HashSet: table('Count:int Add():bool Remove():bool Contains():bool Clear():void'), Queue: table('Count:int Enqueue():void Dequeue():T Peek():T Clear():void'), Stack: table('Count:int Push():void Pop():T Peek():T Clear():void'),
  DateTime: table('Year:int Month:int Day:int Hour:int Minute:int Second:int DayOfWeek:DayOfWeek Date:DateTime TimeOfDay:TimeSpan AddDays():DateTime AddMonths():DateTime AddYears():DateTime AddHours():DateTime AddMinutes():DateTime AddSeconds():DateTime Subtract():TimeSpan ToShortDateString():string ToLongDateString():string ToShortTimeString():string ToLongTimeString():string'), TimeSpan: table('Days:int Hours:int Minutes:int Seconds:int TotalDays:double TotalHours:double TotalMinutes:double TotalSeconds:double TotalMilliseconds:double'),
  Random: table('Next():int NextDouble():double'), StringBuilder: table('Length:int Append():StringBuilder AppendLine():StringBuilder Insert():StringBuilder Replace():StringBuilder Clear():StringBuilder'), DispatcherTimer: table('Interval:TimeSpan IsEnabled:bool Start():void Stop():void Tick:event'), Stopwatch: table('Elapsed:TimeSpan ElapsedMilliseconds:long IsRunning:bool Start():void Stop():void Restart():void Reset():void'), Exception: table('Message:string InnerException:Exception StackTrace:string'), Task: table('IsCompleted:bool Result:T'), KeyEventArgs: table('Key:Key Handled:bool IsRepeat:bool'), MouseButtonEventArgs: table('ChangedButton:MouseButton ClickCount:int GetPosition():Point Handled:bool LeftButton:MouseButtonState'), MouseEventArgs: table('GetPosition():Point LeftButton:MouseButtonState RightButton:MouseButtonState Handled:bool'), TextCompositionEventArgs: table('Text:string Handled:bool'), CancelEventArgs: table('Cancel:bool'), RoutedEventArgs: table('Handled:bool Source:object OriginalSource:object'), SelectionChangedEventArgs: table('AddedItems:IList RemovedItems:IList Handled:bool'), RoutedPropertyChangedEventArgs: table('OldValue:T NewValue:T'), SolidColorBrush: table('Color:Color Opacity:double'), OpenFileDialog: table('FileName:string Filter:string Title:string ShowDialog():bool'), SaveFileDialog: table('FileName:string Filter:string Title:string DefaultExt:string ShowDialog():bool'), Point: table('X:double Y:double'), UIElementCollection: table('Count:int Add():int Remove():void RemoveAt():void Insert():void Clear():void Contains():bool'), ItemCollection: table('Count:int Add():int Remove():void RemoveAt():void Insert():void Clear():void Contains():bool Refresh():void'),
}
MEMBERS.SaveFileDialog ||= MEMBERS.OpenFileDialog
const STATICS = {
  Math: table('PI:double E:double Abs():T Max():T Min():T Round():double Floor():double Ceiling():double Truncate():double Pow():double Sqrt():double Sin():double Cos():double Tan():double Log():double Log10():double Exp():double Sign():int Clamp():T'), Convert: table('ToInt32():int ToDouble():double ToDecimal():decimal ToString():string ToBoolean():bool ToInt64():long ToChar():char ToDateTime():DateTime'),
  string: table('Empty:string IsNullOrEmpty():bool IsNullOrWhiteSpace():bool Join():string Format():string Concat():string Compare():int'), int: table('MaxValue:int MinValue:int Parse():int TryParse():bool'), double: table('MaxValue:double MinValue:double NaN:double Parse():double TryParse():bool IsNaN():bool'), decimal: table('MaxValue:decimal MinValue:decimal Parse():decimal TryParse():bool'), bool: table('Parse():bool TryParse():bool'), char: table('IsDigit():bool IsLetter():bool IsLetterOrDigit():bool IsWhiteSpace():bool IsUpper():bool IsLower():bool ToUpper():char ToLower():char'),
  DateTime: table('Now:DateTime Today:DateTime UtcNow:DateTime Parse():DateTime TryParse():bool DaysInMonth():int IsLeapYear():bool'), TimeSpan: table('Zero:TimeSpan FromSeconds():TimeSpan FromMilliseconds():TimeSpan FromMinutes():TimeSpan FromHours():TimeSpan FromDays():TimeSpan'), MessageBox: table('Show():MessageBoxResult'), Console: table('WriteLine():void Write():void'), Debug: table('WriteLine():void Write():void Assert():void'), Task: table('Delay():Task Run():Task WhenAll():Task FromResult():Task CompletedTask:Task'), Application: table('Current:Application'), File: table('Exists():bool ReadAllText():string ReadAllLines():Array WriteAllText():void WriteAllLines():void AppendAllText():void Delete():void'), Path: table('Combine():string GetFileName():string GetExtension():string GetFileNameWithoutExtension():string'), Enumerable: table('Range():IEnumerable Repeat():IEnumerable Empty():IEnumerable'), Enum: table('GetValues():Array GetNames():Array Parse():object TryParse():bool'), Environment: table('NewLine:string UserName:string Exit():void'), Guid: table('NewGuid():Guid Empty:Guid'), Color: table('FromRgb():Color FromArgb():Color'), Keyboard: table('IsKeyDown():bool Modifiers:ModifierKeys ClearFocus():void'), Grid: table('GetRow():int SetRow():void GetColumn():int SetColumn():void SetRowSpan():void SetColumnSpan():void'), Canvas: table('GetLeft():double SetLeft():void GetTop():double SetTop():void'), DockPanel: table('SetDock():void GetDock():Dock'), FontWeights: ENUMS.FontWeight.map((name) => ({ name, kind: 'enum', type: 'FontWeight' })), FontStyles: ENUMS.FontStyle.map((name) => ({ name, kind: 'enum', type: 'FontStyle' })), Key: 'Enter Escape Space Tab Back Delete Left Right Up Down Home End A B C D E F G H I J K L M N O P Q R S T U V W X Y Z F1 F2 F3 F4 F5 LeftCtrl LeftShift D0 D1 D2 D3 D4 D5 D6 D7 D8 D9'.split(' ').map((name) => ({ name, kind: 'enum', type: 'Key' })), CultureInfo: table('InvariantCulture:CultureInfo CurrentCulture:CultureInfo'), Regex: table('IsMatch():bool Match():Match Replace():string Split():Array'),
}
STATICS.Brushes = Object.keys(BRUSHES).map((name) => ({ name, kind: 'color', type: 'SolidColorBrush' }))
STATICS.Colors = STATICS.Brushes.map((entry) => ({ ...entry, type: 'Color' }))
const CONTROL_METHODS = table('Focus():bool SetValue():void GetValue():object FindResource():object BringIntoView():void')
const EXTRA = { Window: table('Show():void ShowDialog():bool Close():void Hide():void Activate():bool FindName():object'), TextBox: table('Clear():void SelectAll():void AppendText():void ScrollToEnd():void Select():void'), PasswordBox: table('Clear():void'), ListBox: table('ScrollIntoView():void SelectAll():void UnselectAll():void'), DataGrid: table('ScrollIntoView():void CommitEdit():bool') }
const COLLECTION = { Children: 'UIElementCollection', Items: 'ItemCollection' }
const SIGNATURES = { 'MessageBox.Show': ['string messageBoxText', 'string caption', 'MessageBoxButton button', 'MessageBoxImage icon'], 'int.TryParse': ['string s', 'out int result'], 'double.TryParse': ['string s', 'out double result'], 'decimal.TryParse': ['string s', 'out decimal result'], 'int.Parse': ['string s'], 'double.Parse': ['string s'], 'Math.Round': ['double value', 'int digits'], 'Math.Pow': ['double x', 'double y'], 'Math.Max': ['T val1', 'T val2'], 'Math.Min': ['T val1', 'T val2'], 'string.Join': ['string separator', 'IEnumerable values'], 'string.IsNullOrWhiteSpace': ['string value'], 'string.IsNullOrEmpty': ['string value'], 'Grid.SetRow': ['UIElement element', 'int value'], 'Grid.SetColumn': ['UIElement element', 'int value'], 'Canvas.SetLeft': ['UIElement element', 'double length'], 'Canvas.SetTop': ['UIElement element', 'double length'], 'File.WriteAllText': ['string path', 'string contents'], 'File.ReadAllText': ['string path'], 'Task.Delay': ['int millisecondsDelay'], Substring: ['int startIndex', 'int length'], Replace: ['string oldValue', 'string newValue'], Next: ['int minValue', 'int maxValue'], 'TimeSpan.FromSeconds': ['double value'], 'Debug.WriteLine': ['string message'], 'Console.WriteLine': ['object value'] }
const KEYWORDS = 'abstract as async await base bool break byte case catch char class const continue decimal default delegate do double else enum event false finally float for foreach get if in int interface internal is long namespace new null object out override params partial private protected public readonly record ref return set static string struct switch this throw true try typeof using var virtual void when where while'.split(' ')
const TYPES = 'List Dictionary ObservableCollection HashSet Queue Stack DateTime TimeSpan Random StringBuilder Math Convert MessageBox MessageBoxButton MessageBoxImage MessageBoxResult Console Debug Task Exception FormatException ArgumentException InvalidOperationException DispatcherTimer Brushes SolidColorBrush Colors Color Visibility Thickness CornerRadius FontWeights RoutedEventArgs EventArgs INotifyPropertyChanged PropertyChangedEventHandler PropertyChangedEventArgs ICommand Action Func Enum Environment File Path Guid Regex Window Application Keyboard Key Enumerable Stopwatch Orientation HorizontalAlignment VerticalAlignment OpenFileDialog SaveFileDialog CultureInfo'.split(' ')
const SNIPPETS = {
  prop: ['Właściwość automatyczna', 'public ${1:int} ${2:MyProperty} { get; set; }$0'], propfull: ['Właściwość z polem', 'private ${1:int} ${2:myVar};\n\npublic ${1:int} ${3:MyProperty}\n{\n    get { return ${2:myVar}; }\n    set { ${2:myVar} = value; }\n}$0'], ctor: ['Konstruktor', 'public ${1:MainWindow}()\n{\n    $0\n}'], cw: ['Console.WriteLine', 'Console.WriteLine($0);'], for: ['Pętla for', 'for (int ${1:i} = 0; ${1:i} < ${2:length}; ${1:i}++)\n{\n    $0\n}'], foreach: ['Pętla foreach', 'foreach (var ${1:item} in ${2:collection})\n{\n    $0\n}'], while: ['Pętla while', 'while (${1:true})\n{\n    $0\n}'], if: ['Instrukcja if', 'if (${1:true})\n{\n    $0\n}'], else: ['Instrukcja else', 'else\n{\n    $0\n}'], switch: ['Instrukcja switch', 'switch (${1:zmienna})\n{\n    case ${2:1}:\n        $0\n        break;\n    default:\n        break;\n}'], try: ['Blok try/catch', 'try\n{\n    $0\n}\ncatch (Exception ex)\n{\n    MessageBox.Show(ex.Message);\n}'], class: ['Klasa', 'public class ${1:MojaKlasa}\n{\n    $0\n}'], enum: ['Wyliczenie', 'public enum ${1:MojeWyliczenie}\n{\n    $0\n}'], propdp: ['DependencyProperty', 'public ${1:int} ${2:MyProperty}\n{\n    get { return (${1:int})GetValue(${2:MyProperty}Property); }\n    set { SetValue(${2:MyProperty}Property, value); }\n}\n\npublic static readonly DependencyProperty ${2:MyProperty}Property =\n    DependencyProperty.Register("${2:MyProperty}", typeof(${1:int}), typeof(${3:MainWindow}), new PropertyMetadata(${4:0}));$0'], mbox: ['MessageBox.Show', 'MessageBox.Show("$0");'],
}

function localTypes(text, offset, owner, project) {
  const before = text.slice(0, offset)
  const result = new Map()
  const pattern = /\b([A-Za-z_][\w.]*(?:<[\w<>,.\s?\[\]]*>)?(?:\[\])?\??)\s+([A-Za-z_]\w*)\s*(?=[=;,)]|\bin\b)(?:=\s*([^;]*);|\s*in\s+([\w.]+))?/g
  for (const match of before.matchAll(pattern)) {
    if (/^(return|new|else|using|namespace|class|case|throw|await|in|is|as|out|ref|goto|public|private|static)$/.test(match[1])) continue
    let type = null
    if (match[1] === 'var') {
      const source = match[3] ?? match[4]
      if (source) try { type = infer(parseExpression(source.trim()), (name) => result.get(name), { project, owner }) ; if (match[4] && type) type = type.args?.[0] || null } catch { /* niepełny kod */ }
    } else type = typeFrom(match[1])
    result.set(match[2], type)
  }
  return result
}
function typeFrom(text) { const match = /^([\w.]+)(?:<(.*)>)?(\[\])?\??$/s.exec(text.trim()); if (!match) return null; const type = { name: match[1].split('.').pop(), args: match[2] ? splitArgs(match[2]).map(typeFrom).filter(Boolean) : [], nullable: text.trim().endsWith('?') }; return match[3] ? { name: 'Array', args: [type] } : type }
function splitArgs(text) { const result = []; let depth = 0; let current = ''; for (const char of text) { if (char === '<') depth += 1; if (char === '>') depth -= 1; if (char === ',' && depth === 0) { result.push(current); current = '' } else current += char } result.push(current); return result }

// Cofa się od kropki i wycina wyrażenie, np. „Lista.Items” albo „GetOsoba(1)”.
function expressionBefore(text, end) {
  let i = end - 1
  while (i >= 0) {
    const char = text[i]
    if (/[\w.?!]/.test(char)) { i -= 1; continue }
    if (char === ')' || char === ']') { let depth = 0; while (i >= 0) { if (')]'.includes(text[i])) depth += 1; if ('(['.includes(text[i])) { depth -= 1; if (depth === 0) break } i -= 1 } i -= 1; continue }
    if (char === '"') { i -= 1; while (i >= 0 && text[i] !== '"') i -= 1; i -= 1; continue }
    break
  }
  return text.slice(i + 1, end).trim().replace(/\?$/, '')
}

const ownerAt = (project, fileName, offset) => { for (const cls of project?.classes.values() || []) for (const part of cls.parts) if (part.file === fileName && part.decl.s <= offset && part.decl.e >= offset - 1 && part.decl.k === 'class') return cls; return [...project?.classes.values() || []].find((cls) => cls.parts.some((part) => part.file === fileName && part.decl.k === 'class')) || null }
const describe = (type) => type ? `${type.name === 'Array' ? `${describe(type.args?.[0]) || 'object'}[]` : type.name}${type.name !== 'Array' && type.args?.length ? `<${type.args.map(describe).join(', ')}>` : ''}${type.nullable ? '?' : ''}` : ''

function classMembers(project, name, includePrivate = true, seen = new Set()) {
  const cls = project.classes.get(name)
  if (!cls || seen.has(name)) return []
  seen.add(name)
  const result = []
  if (cls.named) for (const [control, type] of cls.named) result.push({ name: control, kind: 'field', type, detail: `${type} ${control} — kontrolka z ${cls.xaml}` })
  for (const part of cls.parts) {
    if (part.decl.k === 'enum') { part.decl.values.forEach((value) => result.push({ name: value.name, kind: 'enum', type: name, isStatic: true })); continue }
    for (const member of part.decl.members || []) {
      const visible = includePrivate || member.modifiers?.includes('public') || member.modifiers?.includes('internal') || part.decl.kind === 'interface'
      if (!visible) continue
      const isStatic = member.modifiers?.includes('static') || member.modifiers?.includes('const')
      if (member.k === 'method') result.push({ name: member.name, kind: 'method', type: describe(member.type), isStatic, detail: `${describe(member.type)} ${member.name}(${member.params.map((param) => `${describe(param.type)} ${param.name}`).join(', ')})`, params: member.params.map((param) => `${describe(param.type)} ${param.name}`) })
      else if (member.k === 'prop') result.push({ name: member.name, kind: 'property', type: describe(member.type), isStatic, detail: `${describe(member.type)} ${member.name}` })
      else if (member.k === 'field') member.items.forEach((item) => result.push({ name: item.name, kind: member.isEvent ? 'event' : 'field', type: describe(member.type), isStatic, detail: `${describe(member.type)} ${item.name}` }))
    }
    part.decl.primary?.forEach((param) => result.push({ name: param.name, kind: 'property', type: describe(param.type) }))
    part.decl.bases?.forEach((base) => result.push(...(project.classes.has(base.name) ? classMembers(project, base.name, includePrivate, seen) : controlMembers(base.name))))
  }
  return result
}
function controlMembers(name) {
  const info = typeInfo(name)
  if (!info || !info.chain.includes('UIElement')) return []
  return [...Object.entries(info.props).filter(([property]) => property !== 'TemplatedParent').map(([property, type]) => ({ name: property, kind: 'property', type: COLLECTION[property] || type, detail: `${COLLECTION[property] || type} ${name}.${property}`, documentation: DOCS[property], first: Boolean(DOCS[property]) })), ...info.events.map((event) => ({ name: event, kind: 'event', type: eventArgs(event), detail: `zdarzenie ${name}.${event} (${eventArgs(event)})`, documentation: DOCS[event] })), ...CONTROL_METHODS, ...info.chain.flatMap((entry) => EXTRA[entry] || [])]
}

function membersOfType(type, project) {
  if (!type) return null
  if (project.classes.has(type.name)) return [...classMembers(project, type.name).filter((member) => !member.isStatic), ...OBJECT]
  const controls = controlMembers(type.name)
  if (controls.length) return [...controls, ...OBJECT]
  if (MEMBERS[type.name]) return [...MEMBERS[type.name], ...(/^(List|ObservableCollection|Array|IEnumerable|Dictionary|HashSet|Queue|Stack|string)$/.test(type.name) ? LINQ : []), ...OBJECT]
  if (/EventArgs$/.test(type.name)) return [...MEMBERS.RoutedEventArgs, ...OBJECT]
  if (type.name === 'SolidColorBrush') return MEMBERS.SolidColorBrush
  return OBJECT
}

export function csharpContext(text, offset, project, fileName) {
  const owner = ownerAt(project, fileName, offset)
  const locals = localTypes(text, offset, owner, project)
  return { owner, locals, typeOf: (source) => { try { const node = parseExpression(source); if (node.k === 'member' && COLLECTION[node.name]) { const left = infer(node.left, (name) => locals.get(name), { project, owner }); if (left && typeInfo(left.name)) return { name: COLLECTION[node.name], args: [] } } return infer(node, (name) => locals.get(name), { project, owner }) } catch { return null } } }
}

export function csharpCompletions(text, offset, project, fileName) {
  const before = text.slice(0, offset)
  const line = before.slice(before.lastIndexOf('\n') + 1)
  if (/\/\//.test(line.replace(/"[^"]*"/g, ''))) return []
  const quotes = (line.replace(/\\"/g, '').match(/"/g) || []).length
  if (quotes % 2 && !/\$"[^"]*\{[^}]*$/.test(line)) return []
  const word = /[A-Za-z_]\w*$/.exec(before)?.[0] || ''
  const head = before.slice(0, before.length - word.length)
  const context = csharpContext(text, offset, project, fileName)
  if (/\.\s*$/.test(head) && !/\d\.\s*$/.test(head)) {
    const source = expressionBefore(head, head.lastIndexOf('.'))
    if (!source) return []
    const simple = /^[A-Za-z_]\w*$/.test(source)
    const local = simple && (context.locals.has(source) || (context.owner && classMembers(project, context.owner.name).some((member) => member.name === source)))
    const statics = simple && !local ? STATICS[source] || (ENUMS[source] ? ENUMS[source].map((name) => ({ name, kind: 'enum', type: source })) : null) : simple && ENUMS[source] ? ENUMS[source].map((name) => ({ name, kind: 'enum', type: source })) : null
    if (statics) return statics
    if (simple && !local && project.classes.has(source)) return classMembers(project, source).filter((member) => member.isStatic)
    if (source === 'base' && context.owner) return classMembers(project, context.owner.name)
    return membersOfType(context.typeOf(source), project) || []
  }
  if (/\bnew\s+$/.test(head)) return [...project.classes.values()].filter((cls) => cls.decl.k === 'class').map((cls) => ({ name: cls.name, kind: 'class', type: 'klasa projektu' })).concat(TYPES.map((name) => ({ name, kind: 'class', namespace: namespaceOf(name) })), CONTROL_NAMES.map((name) => ({ name, kind: 'class', namespace: namespaceOf(name) })))
  if (/\busing\s+[\w.]*$/.test(line)) return ['System', 'System.Collections.Generic', 'System.Collections.ObjectModel', 'System.ComponentModel', 'System.Diagnostics', 'System.Globalization', 'System.IO', 'System.Linq', 'System.Runtime.CompilerServices', 'System.Text', 'System.Threading.Tasks', 'System.Windows', 'System.Windows.Controls', 'System.Windows.Data', 'System.Windows.Input', 'System.Windows.Media', 'System.Windows.Threading', 'Microsoft.Win32'].map((name) => ({ name, kind: 'module' }))
  const own = context.owner ? classMembers(project, context.owner.name) : []
  const equality = /([\w.]+)\s*(?:==|!=|=)\s*$/.exec(head)
  const target = equality ? context.typeOf(equality[1]) : null
  const suggested = target && ENUMS[target.name] ? ENUMS[target.name].map((name) => ({ name: `${target.name}.${name}`, kind: 'enum', first: true })) : target && project.classes.get(target.name)?.decl.k === 'enum' ? project.classes.get(target.name).decl.values.map((value) => ({ name: `${target.name}.${value.name}`, kind: 'enum', first: true })) : target?.name === 'Brush' ? ['Red', 'Green', 'Blue', 'Black', 'White', 'Gray', 'Orange'].map((name) => ({ name: `Brushes.${name}`, kind: 'color', first: true })) : []
  return [...suggested, ...[...context.locals].map(([name, type]) => ({ name, kind: 'variable', type: describe(type) || 'var', first: true })), ...own.map((member) => ({ ...member, first: member.kind !== 'event' && Boolean(member.detail?.includes('kontrolka')) })), ...[...project.classes.values()].map((cls) => ({ name: cls.name, kind: cls.decl.k === 'enum' ? 'enumType' : 'class', type: cls.decl.k === 'enum' ? 'wyliczenie' : 'klasa' })), ...TYPES.map((name) => ({ name, kind: 'class', namespace: namespaceOf(name) })), ...Object.entries(SNIPPETS).map(([name, [detail, insert]]) => ({ name, kind: 'snippet', type: detail, insert })), ...KEYWORDS.map((name) => ({ name, kind: 'keyword' }))]
}

export function csharpSignature(text, offset, project, fileName) {
  let depth = 0
  let commas = 0
  for (let i = offset - 1; i >= 0; i -= 1) {
    const char = text[i]
    if (char === ';' || char === '{' || char === '}') return null
    if (char === ')' || char === ']') depth += 1
    else if (char === '[') depth -= 1
    else if (char === ',' && depth === 0) commas += 1
    else if (char === '(') {
      if (depth > 0) { depth -= 1; continue }
      const callee = expressionBefore(text, i)
      const name = callee.split('.').pop()
      if (!name || /^(if|while|for|foreach|switch|catch|using|lock)$/.test(name)) return null
      const context = csharpContext(text, i, project, fileName)
      const signatures = []
      const isNew = /\bnew\s+$/.test(text.slice(0, i - callee.length))
      if (isNew && project.classes.has(name)) for (const part of project.classes.get(name).parts) for (const member of part.decl.members || []) if (member.k === 'ctor') signatures.push({ label: name, params: member.params.map((param) => `${describe(param.type)} ${param.name}`) })
      if (!isNew) {
        const left = callee.includes('.') ? callee.slice(0, callee.lastIndexOf('.')) : ''
        const owner = left ? (project.classes.has(left) ? left : context.typeOf(left)?.name) : context.owner?.name
        if (owner && project.classes.has(owner)) for (const member of classMembers(project, owner)) if (member.kind === 'method' && member.name === name) signatures.push({ label: `${member.type} ${name}`, params: member.params })
        const known = SIGNATURES[callee] || (left && SIGNATURES[name])
        if (!signatures.length && known) signatures.push({ label: callee, params: known })
      }
      return signatures.length ? { signatures, active: commas } : null
    }
  }
  return null
}

export function xamlCompletions(text, offset, project, fileName) {
  const before = text.slice(0, offset)
  const open = before.lastIndexOf('<')
  const inside = open > before.lastIndexOf('>') && !/^<!--/.test(before.slice(open))
  const parsed = parseXaml(text)
  if (!inside) return []
  const tag = before.slice(open)
  const stack = []
  walk(parsed.root, (node) => { if (node.start < open && node.end > open) stack.push(node) })
  const parent = stack.at(-1)
  const elementName = /^<\/?([\w:.]*)$/.exec(tag)
  if (elementName) {
    if (tag.startsWith('</')) return parent ? [{ name: parent.name, kind: 'class', insert: `${parent.name}>` }] : []
    const result = []
    const info = parent && typeInfo(parent.local)
    if (parent && !parent.local.includes('.')) for (const property of ['Resources', 'Style', ...(parent.local === 'Grid' ? ['RowDefinitions', 'ColumnDefinitions'] : []), ...(info ? Object.keys(info.own) : []), 'ToolTip', 'ContextMenu', 'Background'].filter((entry, index, list) => info?.props[entry] && list.indexOf(entry) === index)) result.push({ name: `${parent.local}.${property}`, kind: 'property', insert: `${parent.local}.${property}>\n    $0\n</${parent.local}.${property}>`, snippet: true })
    const wanted = parent?.local.endsWith('RowDefinitions') ? ['RowDefinition'] : parent?.local.endsWith('ColumnDefinitions') ? ['ColumnDefinition'] : null
    const names = wanted || CONTROL_NAMES.filter((name) => name !== 'Application')
    result.push(...names.map((name) => { const snippet = snippetFor(name); const selfClosing = snippet.endsWith('/>') && !typeInfo(name)?.panel; return { name, kind: 'class', type: typeInfo(name)?.base || '', insert: name === 'RowDefinition' ? 'RowDefinition Height="${1:*}" />' : name === 'ColumnDefinition' ? 'ColumnDefinition Width="${1:*}" />' : selfClosing ? `${name} $0/>` : `${name}>\n    $0\n</${name}>`, snippet: true } }))
    for (const cls of project.classes.values()) if (cls.parts.some((part) => part.decl.bases?.some((base) => base.name === 'UserControl')) && parsed.root) { const prefix = parsed.root.attrs.find((entry) => /^clr-namespace:/.test(entry.value))?.name.slice(6); if (prefix) result.push({ name: `${prefix}:${cls.name}`, kind: 'class', insert: `${prefix}:${cls.name} $0/>`, snippet: true }) }
    return result
  }
  const name = /^<([\w:.]+)/.exec(tag)?.[1]
  if (!name) return []
  const local = name.split(':').pop()
  const info = typeInfo(local)
  const rest = tag.slice(name.length + 1)
  const value = /([\w:.]+)\s*=\s*"([^"]*)$/.exec(rest)
  if (value && (rest.match(/"/g) || []).length % 2) {
    const [, attribute, typed] = value
    if (typed.startsWith('{')) {
      if (/\{(Static|Dynamic)Resource\s+[\w]*$/.test(typed)) { const keys = new Set(); for (const entry of project.xaml.values()) walk(entry.root, (node) => { const key = attr(node, 'x:Key'); if (key) keys.add(key) }); return [...keys].map((key) => ({ name: key, kind: 'value' })) }
      if (/ElementName=\w*$/.test(typed)) { const names = []; walk(parsed.root, (node) => nameOf(node) && names.push({ name: nameOf(node), kind: 'field', type: node.local })); return names }
      if (/Mode=\w*$/.test(typed)) return ENUMS.BindingMode.map((entry) => ({ name: entry, kind: 'enum' }))
      if (/UpdateSourceTrigger=\w*$/.test(typed)) return ENUMS.UpdateSourceTrigger.map((entry) => ({ name: entry, kind: 'enum' }))
      if (/\{Binding\b.*[,\s]\w*$/.test(typed)) { const properties = [...project.classes.values()].filter((cls) => cls.decl.k === 'class' && !cls.xaml).flatMap((cls) => classMembers(project, cls.name, false).filter((member) => member.kind === 'property').map((member) => ({ ...member, type: `${member.type} — ${cls.name}` }))); return [...(/\{Binding\s+[\w.]*$/.test(typed) ? properties : []), ...['Path', 'Mode', 'ElementName', 'UpdateSourceTrigger', 'StringFormat', 'Converter', 'Source', 'RelativeSource', 'FallbackValue'].map((entry) => ({ name: entry, kind: 'property', insert: `${entry}=` }))] }
      return ['Binding', 'StaticResource', 'DynamicResource', 'TemplateBinding', 'x:Null', 'x:Type', 'x:Static'].map((entry) => ({ name: entry, kind: 'keyword' }))
    }
    if (info?.events.includes(attribute)) {
      const cls = [...project.classes.values()].find((entry) => entry.xaml === fileName)
      const handlers = cls ? classMembers(project, cls.name).filter((member) => member.kind === 'method' && /object\??\s+\w+, [\w.<>]+ \w+\)/.test(member.detail || '')) : []
      const element = parsed.root && [...collect(parsed.root)].find((node) => node.start === open)
      return [{ name: '<Nowa procedura obsługi zdarzeń>', kind: 'event', first: true, newHandler: { event: attribute, type: local, name: element ? nameOf(element) : '' } }, ...handlers.map((member) => ({ name: member.name, kind: 'method', type: member.detail }))]
    }
    const type = info?.props[attribute] || ATTACHED[attribute]
    const list = [{ name: '{Binding }', kind: 'keyword', insert: '{Binding $0}', snippet: true }, { name: '{StaticResource }', kind: 'keyword', insert: '{StaticResource $0}', snippet: true }]
    if (type === 'Brush' || type === 'Color') return [...Object.entries(BRUSHES).map(([color, hex]) => ({ name: color, kind: 'color', documentation: hex, first: true })), ...list]
    if (type === 'bool') return ['True', 'False'].map((entry) => ({ name: entry, kind: 'enum', first: true }))
    if (type === 'GridLength') return ['Auto', '*', '2*'].map((entry) => ({ name: entry, kind: 'enum', first: true }))
    if (attribute === 'TargetType') return CONTROL_NAMES.map((entry) => ({ name: entry, kind: 'class' }))
    if (attribute === 'Property') { const style = stack.findLast((node) => attr(node, 'TargetType')); const target = (attr(style, 'TargetType') || 'Control').replace(/^\{x:Type\s+|\}$/g, ''); return Object.keys(typeInfo(target)?.props || typeInfo('Control').props).map((entry) => ({ name: entry, kind: 'property' })) }
    if (attribute === 'Value' && local === 'Setter') { const property = /Property\s*=\s*"([\w.]+)"/.exec(tag)?.[1]; const kind = typeInfo('Control').props[property] || typeInfo('TextBlock').props[property]; if (kind === 'Brush') return Object.keys(BRUSHES).map((entry) => ({ name: entry, kind: 'color' })); if (ENUMS[kind]) return ENUMS[kind].map((entry) => ({ name: entry, kind: 'enum' })) }
    if (ENUMS[type]) return ENUMS[type].map((entry) => ({ name: entry, kind: 'enum', first: true }))
    return type && type !== 'string' && type !== 'object' ? list : []
  }
  if (!/\s[\w:.]*$/.test(rest)) return []
  const used = new Set([...rest.matchAll(/([\w:.]+)\s*=/g)].map((match) => match[1]))
  const after = text.slice(offset, text.indexOf('>', offset) + 1)
  for (const match of after.matchAll(/([\w:.]+)\s*=\s*"/g)) used.add(match[1])
  const attribute = (entry, kind, type, documentation) => ({ name: entry, kind, type, insert: `${entry}="$0"`, snippet: true, retrigger: true, documentation })
  const result = []
  if (info) {
    const favourite = new Set(['Width', 'Height', 'Margin', 'Content', 'Text', 'Header', 'Background', 'Foreground', 'FontSize', 'HorizontalAlignment', 'VerticalAlignment', DEFAULT_EVENT[local]])
    result.push(...Object.entries(info.props).filter(([property]) => !used.has(property) && !['ActualWidth', 'ActualHeight', 'Children', 'Parent', 'Items', 'Inlines', 'IsMouseOver', 'IsFocused', 'IsVisible', 'IsLoaded', 'RowDefinitions', 'ColumnDefinitions', 'Resources', 'Triggers'].includes(property)).map(([property, type]) => ({ ...attribute(property, 'property', type, DOCS[property]), first: favourite.has(property) })))
    result.push(...info.events.filter((event) => !used.has(event)).map((event) => ({ ...attribute(event, 'event', eventArgs(event), DOCS[event]), first: favourite.has(event) })))
    const container = stack.filter((node) => node.start < open).at(-1)?.local
    for (const [property, type] of Object.entries(ATTACHED)) if (!used.has(property) && (property.startsWith(`${container}.`) || /^(Panel\.Z|ScrollViewer)/.test(property))) result.push({ ...attribute(property, 'property', type, DOCS[property]), first: property.startsWith(`${container}.`) })
  }
  result.push({ ...attribute('x:Name', 'keyword', 'string', DOCS['x:Name']), first: true }, attribute('x:Key', 'keyword', 'object', 'Klucz zasobu w ResourceDictionary.'))
  if (parsed.root?.start === open) for (const [entry, uri] of [['xmlns:x', 'http://schemas.microsoft.com/winfx/2006/xaml'], ['xmlns:local', 'clr-namespace:WpfCourse'], ['xmlns:sys', 'clr-namespace:System;assembly=mscorlib']]) if (!used.has(entry)) result.push({ name: entry, kind: 'module', insert: `${entry}="${uri}"` })
  return result.filter((entry) => !used.has(entry.name))
}
function* collect(node) { yield node; for (const child of node.children) yield* collect(child) }

export function describeSymbol(text, offset, word, project, fileName) {
  if (fileName.endsWith('.xaml')) {
    const parsed = parseXaml(text)
    const node = parsed.root && [...collect(parsed.root)].findLast((entry) => entry.start <= offset && entry.openEnd >= offset)
    if (!node) return null
    const info = typeInfo(node.local)
    if (offset >= node.nameStart && offset <= node.nameEnd) return info ? { title: `class ${node.local}`, text: info.chain.length > 1 ? `Dziedziczy po: ${info.chain.slice(1).join(' → ')}` : '' } : null
    const attribute = node.attrs.find((entry) => offset >= entry.start && offset <= entry.start + entry.name.length)
    if (!attribute) return null
    const type = info?.props[attribute.name] || ATTACHED[attribute.name] || (info?.events.includes(attribute.name) ? `zdarzenie, ${eventArgs(attribute.name)}` : '')
    return type ? { title: `${attribute.name}: ${type}`, text: `${DOCS[attribute.name] || ''}${ENUMS[type] ? `\n\nWartości: ${ENUMS[type].join(', ')}` : ''}` } : null
  }
  const context = csharpContext(text, offset, project, fileName)
  const start = offset
  if (text[start - 1] === '.') { const left = expressionBefore(text, start - 1); const simple = /^\w+$/.test(left); const list = simple && !context.typeOf(left) ? STATICS[left] || (project.classes.has(left) ? classMembers(project, left) : []) : membersOfType(context.typeOf(left), project) || []; const member = list.find((entry) => entry.name === word); return member ? { title: member.detail || `${member.type || ''} ${word}${member.kind === 'method' ? '()' : ''}`, text: member.documentation || DOCS[word] || '' } : null }
  if (context.locals.has(word)) return { title: `(zmienna) ${describe(context.locals.get(word)) || 'var'} ${word}`, text: '' }
  const own = context.owner && classMembers(project, context.owner.name).find((entry) => entry.name === word)
  if (own) return { title: own.detail || `${own.type} ${own.name}`, text: own.documentation || '' }
  if (project.classes.has(word)) return { title: `${project.classes.get(word).decl.k === 'enum' ? 'enum' : 'class'} ${word}`, text: '' }
  const namespace = namespaceOf(word)
  return namespace ? { title: `class ${namespace}.${word}`, text: '' } : null
}

export function findDefinition(word, project, fileName) {
  for (const cls of project.classes.values()) {
    for (const part of cls.parts) {
      if (cls.name === word) return { file: part.file, s: part.decl.ns, e: part.decl.ns + word.length }
      for (const member of part.decl.members || []) {
        if (member.name === word && member.ns !== undefined && member.k !== 'class') return { file: part.file, s: member.ns, e: member.ns + word.length }
        const item = member.items?.find((entry) => entry.name === word)
        if (item) return { file: part.file, s: item.s, e: item.s + word.length }
      }
    }
  }
  for (const [file, parsed] of project.xaml) { let found = null; walk(parsed.root, (node) => { for (const entry of node.attrs) if ((entry.name === 'x:Name' || entry.name === 'Name' || entry.name === 'x:Key') && entry.value === word) found ||= { file, s: entry.valueStart, e: entry.valueEnd } }); if (found) return found }
  void fileName
  return null
}

export function findReferences(word, files) {
  const result = []
  for (const file of files) {
    if (!/\.(cs|xaml)$/.test(file.name)) continue
    const masked = file.name.endsWith('.cs') ? file.content.replace(/\/\/[^\n]*|\/\*[\s\S]*?\*\/|(?<!\$)(?<!\$@)"(?:\\.|[^"\\\n])*"/g, (match) => ' '.repeat(match.length)) : file.content
    for (const match of masked.matchAll(new RegExp(`(?<![\\w])${word}(?![\\w])`, 'g'))) { if (file.name.endsWith('.xaml') && !/["{\s=,.]$/.test(masked.slice(0, match.index))) continue; if (file.name.endsWith('.xaml') && /^\s*=/.test(masked.slice(match.index + word.length))) continue; result.push({ file: file.name, s: match.index, e: match.index + word.length }) }
  }
  return result
}

// Proste formatowanie C#: wcięcia według nawiasów, z zachowaniem treści wierszy.
export function formatCSharp(text) {
  let depth = 0
  let inString = false
  let inComment = false
  let labels = 0
  return text.split('\n').map((line) => {
    const trimmed = line.trim()
    if (inString) { if (/(^|[^"])"(?!")/.test(line)) inString = false; return line.trimEnd() }
    const code = trimmed.replace(/\\["\\]/g, '').replace(/@"(?:""|[^"])*"/g, '').replace(/"[^"]*"/g, '').replace(/'.'/g, '').replace(/\/\/.*$/, '').replace(/\/\*.*?\*\//g, '')
    if (inComment) { if (trimmed.includes('*/')) inComment = false; return '    '.repeat(depth) + (trimmed.startsWith('*') ? ' ' : '') + trimmed }
    if (/\/\*/.test(code)) inComment = true
    if (/@"(?:""|[^"])*$/.test(trimmed)) inString = true
    const leading = (/^[})\]]+/.exec(code)?.[0] || '').length
    const label = /^(case\b.*|default\s*):/.test(code)
    if (label) labels = depth
    const level = Math.max(0, depth - leading + (labels && depth === labels && !label && !leading ? 1 : 0))
    const opened = (code.match(/[{([]/g) || []).length
    const closed = (code.match(/[})\]]/g) || []).length
    const continuation = /^(\?|:|\.|&&|\|\||=>|\+ )/.test(code) && !/^:\s*(base|this)\b/.test(code) && !label ? 1 : 0
    depth = Math.max(0, depth + opened - closed)
    if (labels && depth < labels) labels = 0
    return trimmed ? '    '.repeat(level + continuation) + trimmed : ''
  }).join('\n').replace(/\n{3,}/g, '\n\n')
}
export { propertyType }
