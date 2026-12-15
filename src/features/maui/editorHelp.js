// Podpowiedzi dla plików MAUI i C# w edytorze zadań: kontrolki, właściwości, zdarzenia i składowe nazwanych kontrolek.
import { ENUMS, typeInfo } from '../wpf/studio/controls.js'
import { nameOf, parseXaml, walk } from '../wpf/studio/xaml.js'
import { COLOR_NAMES, MAUI_ENUMS } from './types.js'

let project = { files: [], kind: '' }
let registered = false
const CONTROLS = ['VerticalStackLayout', 'HorizontalStackLayout', 'Grid', 'ScrollView', 'Border', 'Frame', 'Label', 'Button', 'Entry', 'Editor', 'Image', 'ImageButton', 'Switch', 'CheckBox', 'RadioButton', 'Slider', 'Stepper', 'Picker', 'DatePicker', 'ListView', 'CollectionView', 'ProgressBar', 'BoxView', 'TapGestureRecognizer']
const CLOSED = new Set(['Label', 'Button', 'Entry', 'Editor', 'Image', 'ImageButton', 'Switch', 'CheckBox', 'RadioButton', 'Slider', 'Stepper', 'DatePicker', 'ProgressBar', 'BoxView', 'TapGestureRecognizer'])
const SNIPPETS = [['cw', 'Console.WriteLine($0);'], ['for', 'for (int ${1:i} = 0; $1 < ${2:n}; $1++)\n{\n    $0\n}'], ['foreach', 'foreach (${1:var} ${2:element} in ${3:kolekcja})\n{\n    $0\n}'], ['if', 'if ($1)\n{\n    $0\n}'], ['prop', 'public ${1:int} ${2:Nazwa} { get; set; }$0'], ['class', 'class ${1:Nazwa}\n{\n    $0\n}'], ['metoda', 'public ${1:void} ${2:Nazwa}($3)\n{\n    $0\n}'], ['try', 'try\n{\n    $1\n}\ncatch (${2:Exception} e)\n{\n    $0\n}']]
const WORDS = 'abstract bool break case catch char class const continue decimal default do double else enum false finally float for foreach if in int interface internal is long namespace new null object out override private protected public readonly ref return static string switch this throw true try using var virtual void while'.split(' ')
const TYPES = 'Console Convert List Dictionary Random Math Array StringBuilder DateTime Exception ArgumentException FormatException'.split(' ')

export async function helpEditor(next) {
  project = next
  if (registered) return
  registered = true
  const { monaco } = await import('../../components/jsx/monacoSetup.js')
  const K = monaco.languages.CompletionItemKind
  const AS_SNIPPET = monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet
  const place = (model, position) => { const word = model.getWordUntilPosition(position); return new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn) }
  const before = (model, position) => model.getValueInRange(new monaco.Range(1, 1, position.lineNumber, position.column))
  const valid = (model) => model.uri.scheme === 'lab'
  const named = () => { const names = new Map(); const xaml = project.files.find((file) => file.name.endsWith('.xaml')); if (xaml) walk(parseXaml(xaml.content).root, (node) => { if (nameOf(node)) names.set(nameOf(node), node.local) }); return names }

  monaco.languages.registerCompletionItemProvider('xml', {
    triggerCharacters: ['<', ' ', '"'],
    provideCompletionItems(model, position) {
      if (!valid(model)) return { suggestions: [] }
      const text = before(model, position)
      const range = place(model, position)
      const tag = /<([\w.]+)((?:\s+[\w:.]+\s*=\s*"[^"]*")*)\s+[\w:.]*$/.exec(text)
      const value = /<([\w.]+)(?:\s+[\w:.]+\s*=\s*"[^"]*")*\s+([\w:.]+)\s*=\s*"([^"]*)$/.exec(text)
      if (value) {
        const type = typeInfo(`Maui${value[1]}`)?.props[value[2]]
        const names = type === 'Color' || type === 'Brush' ? COLOR_NAMES : type === 'bool' ? ['True', 'False'] : ENUMS[type] || []
        return { suggestions: names.map((name) => ({ label: name, kind: K.Value, insertText: name, range })) }
      }
      if (tag) {
        const info = typeInfo(`Maui${tag[1]}`)
        if (!info) return { suggestions: [] }
        const used = new Set([...tag[2].matchAll(/([\w:.]+)\s*=/g)].map((match) => match[1]))
        return { suggestions: [['x:Name', K.Field], ...Object.keys(info.props).filter((name) => !/^(Children|DataContext|GestureRecognizers|Content|View)$/.test(name) || (name === 'Content' && info.props.Content === 'string')).map((name) => [name, K.Field]), ...info.events.map((name) => [name, K.Event]), ['Grid.Row', K.Field], ['Grid.Column', K.Field]].filter(([name]) => !used.has(name)).map(([name, kind]) => ({ label: name, kind, insertText: `${name}="$0"`, insertTextRules: AS_SNIPPET, range })) }
      }
      if (/<\w*$/.test(text)) return { suggestions: CONTROLS.map((name) => ({ label: name, kind: K.Class, insertText: CLOSED.has(name) ? `${name} $0/>` : `${name}>\n    $0\n</${name}>`, insertTextRules: AS_SNIPPET, range })) }
      return { suggestions: [] }
    },
  })
  monaco.languages.registerCompletionItemProvider('csharp', {
    triggerCharacters: ['.'],
    provideCompletionItems(model, position) {
      if (!valid(model)) return { suggestions: [] }
      const text = before(model, position)
      const range = place(model, position)
      const member = /([A-Za-zÀ-ž_]\w*)\.\w*$/.exec(text)
      const names = named()
      if (member) {
        const info = project.kind === 'maui' ? typeInfo(`Maui${names.get(member[1])}`) : null
        const values = info ? [...Object.keys(info.props).map((name) => [name, K.Property]), ...info.events.map((name) => [name, K.Event])]
          : member[1] === 'Colors' ? COLOR_NAMES.map((name) => [name, K.Color]) : MAUI_ENUMS.has(member[1]) ? ENUMS[`Maui${member[1]}`].map((name) => [name, K.EnumMember])
            : member[1] === 'Console' ? ['WriteLine', 'Write', 'ReadLine'].map((name) => [name, K.Method])
              : ['Add', 'Clear', 'Contains', 'Count', 'IndexOf', 'Length', 'Next', 'Parse', 'Remove', 'Replace', 'Split', 'Substring', 'ToLower', 'ToString', 'ToUpper', 'Trim', 'TryParse'].map((name) => [name, K.Method])
        return { suggestions: values.map(([name, kind]) => ({ label: name, kind, insertText: name, range })) }
      }
      const own = [...new Set([...model.getValue().matchAll(/[A-Za-z_À-ž][\wÀ-ž]{2,}/g)].map((match) => match[0]))].filter((name) => !WORDS.includes(name))
      return { suggestions: [...SNIPPETS.map(([label, insertText]) => ({ label, insertText, insertTextRules: AS_SNIPPET, kind: K.Snippet, range, sortText: `0${label}` })), ...[...names.keys()].map((name) => ({ label: name, kind: K.Field, insertText: name, range, sortText: `1${name}` })), ...WORDS.map((name) => ({ label: name, kind: K.Keyword, insertText: name, range })), ...TYPES.map((name) => ({ label: name, kind: K.Class, insertText: name, range })), ...own.filter((name) => !names.has(name) && !TYPES.includes(name)).map((name) => ({ label: name, kind: K.Variable, insertText: name, range, sortText: `2${name}` }))] }
    },
  })
}
