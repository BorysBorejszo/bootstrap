// Monaco dla kursów Bootstrap i React oraz zadań C# i MAUI: kolorowanie JSX, podpowiedzi klas Bootstrapa, znaczników i hooków.
import 'monaco-editor/esm/vs/editor/editor.all.js'
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api.js'
import 'monaco-editor/esm/vs/basic-languages/csharp/csharp.contribution.js'
import 'monaco-editor/esm/vs/basic-languages/xml/xml.contribution.js'
import EditorWorker from 'monaco-editor/esm/vs/editor/editor.worker.js?worker'
import { connectEditors } from '../editorPrefs.js'
import bootstrap from 'bootstrap/dist/css/bootstrap.css?inline'

self.MonacoEnvironment = { getWorker: () => new EditorWorker() }
connectEditors(monaco)

monaco.languages.register({ id: 'lab-jsx' })
monaco.languages.setLanguageConfiguration('lab-jsx', {
  comments: { lineComment: '//', blockComment: ['/*', '*/'] },
  brackets: [['{', '}'], ['[', ']'], ['(', ')']],
  autoClosingPairs: [{ open: '{', close: '}' }, { open: '[', close: ']' }, { open: '(', close: ')' }, { open: '"', close: '"', notIn: ['string'] }, { open: "'", close: "'", notIn: ['string', 'comment'] }, { open: '`', close: '`', notIn: ['string', 'comment'] }],
  surroundingPairs: [{ open: '{', close: '}' }, { open: '[', close: ']' }, { open: '(', close: ')' }, { open: '"', close: '"' }, { open: "'", close: "'" }, { open: '`', close: '`' }],
  onEnterRules: [{ beforeText: /<([\w.]+)?(?:[^/>]|\/(?!>))*>$/, afterText: /^<\//, action: { indentAction: monaco.languages.IndentAction.IndentOutdent } }, { beforeText: /^\s*<[\w.]+(?:[^/>]|=>)*(?<!=)>$/, action: { indentAction: monaco.languages.IndentAction.Indent } }],
  indentationRules: { increaseIndentPattern: /^.*(\{[^}"'`]*|\([^)"'`]*|\[[^\]"'`]*)$/, decreaseIndentPattern: /^\s*([}\])]|<\/)/ },
})
const CODE = [
  [/\/\/.*$/, 'comment'], [/\/\*/, 'comment', '@comment'],
  [/"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/, 'string'], [/`/, 'string', '@template'],
  [/(?!(?:return|default|case|typeof|in|of)\b)([\w$)\]]+)(\s*)(<=?)(?=\s*[\w(-])/, [{ cases: { '@keywords': 'keyword', '@default': 'identifier' } }, '', 'operator']],
  [/<>/, 'tag', '@children'], [/<(?=[A-Za-z])/, 'tag', '@tagName'],
  [/\b(function)(\s+)([\w$]+)/, ['keyword', '', 'function']],
  [/[a-z_$][\w$]*(?=\s*\()/, { cases: { '@keywords': 'keyword', '@default': 'function' } }],
  [/[A-Za-z_$À-ž][\w$À-ž]*/, { cases: { '@keywords': 'keyword', '@default': 'identifier' } }],
  [/\d+(\.\d+)?/, 'number'], [/=>|[=+\-*/!&|?:<>%]+/, 'operator'],
]
monaco.languages.setMonarchTokensProvider('lab-jsx', {
  keywords: ['const', 'let', 'var', 'function', 'return', 'if', 'else', 'for', 'while', 'do', 'switch', 'case', 'break', 'continue', 'new', 'true', 'false', 'null', 'undefined', 'import', 'from', 'export', 'default', 'async', 'await', 'throw', 'try', 'catch', 'finally', 'class', 'extends', 'this', 'typeof', 'instanceof', 'in', 'of'],
  tokenizer: {
    root: [...CODE, [/[{}()[\]]/, 'bracket']],
    expression: [[/\{/, 'bracket', '@expression'], [/\}/, 'bracket', '@pop'], ...CODE, [/[()[\]]/, 'bracket']],
    comment: [[/\*\//, 'comment', '@pop'], [/[^*]+|\*/, 'comment']],
    template: [[/\$\{/, 'bracket', '@expression'], [/`/, 'string', '@pop'], [/\\.|[^`$\\]+|\$/, 'string']],
    tagName: [[/[A-Za-z][\w.-]*/, { token: 'tag', switchTo: '@tag' }]],
    tag: [[/\/>/, 'tag', '@pop'], [/>/, { token: 'tag', switchTo: '@children' }], [/[A-Za-z_][\w:-]*/, 'attribute'], [/"[^"]*"|'[^']*'/, 'string'], [/\{/, 'bracket', '@expression'], [/=/, 'operator'], [/\s+/, '']],
    children: [[/<\/[\w.-]*\s*>/, 'tag', '@pop'], [/<>/, 'tag', '@children'], [/<(?=[A-Za-z])/, 'tag', '@tagName'], [/\{/, 'bracket', '@expression'], [/[^<{]+/, 'text'], [/</, 'text']],
  },
})

// --- podpowiedzi ---
const classes = [...new Set([...bootstrap.matchAll(/\.(-?[a-z][\w-]*)/g)].map((match) => match[1]))].filter((name) => !/^(\d|bs-|w3$|org$)/.test(name)).sort()
const K = monaco.languages.CompletionItemKind
const SNIPPET = monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet
const TAGS = ['a', 'article', 'aside', 'button', 'div', 'footer', 'form', 'h1', 'h2', 'h3', 'h4', 'header', 'label', 'li', 'main', 'nav', 'ol', 'option', 'p', 'section', 'select', 'small', 'span', 'strong', 'table', 'tbody', 'td', 'textarea', 'th', 'thead', 'tr', 'ul']
const VOID = ['br', 'hr', 'img', 'input']
const ATTRIBUTES = { className: '"$1"', id: '"$1"', key: '{$1}', onClick: '{() => $1}', onChange: '{(event) => $1}', onSubmit: '{$1}', value: '{$1}', checked: '{$1}', placeholder: '"$1"', type: '"$1"', htmlFor: '"$1"', href: '"$1"', src: '"$1"', alt: '"$1"', disabled: '{$1}', style: '{{ $1 }}' }
const SNIPPETS = [
  ['useState', 'const [${1:value}, set${2:Value}] = React.useState(${3:0})', 'Stan komponentu'],
  ['useEffect', 'React.useEffect(() => {\n  $1\n}, [$2])', 'Efekt po renderowaniu'],
  ['useMemo', 'React.useMemo(() => $1, [$2])', 'Zapamiętany wynik'],
  ['useRef', 'React.useRef($1)', 'Wartość między renderowaniami'],
  ['map', 'map((${1:item}) => ($0))', 'Nowa tablica z każdego elementu'],
  ['filter', 'filter((${1:item}) => $0)', 'Elementy spełniające warunek'],
  ['find', 'find((${1:item}) => $0)', 'Pierwszy pasujący element'],
  ['reduce', 'reduce((${1:sum}, ${2:item}) => $0, 0)', 'Jedna wartość z tablicy'],
  ['function', 'function ${1:App}() {\n  return (\n    $0\n  )\n}', 'Komponent React'],
  ['const', 'const ${1:name} = $0', 'Stała'],
]
monaco.languages.registerCompletionItemProvider('lab-jsx', {
  triggerCharacters: ['"', "'", ' ', '<', '-', '.'],
  provideCompletionItems(model, position, context) {
    const before = model.getValueInRange(new monaco.Range(Math.max(1, position.lineNumber - 12), 1, position.lineNumber, position.column))
    const quoted = /\bclassName\s*=\s*\{?\s*["'`]([^"'`]*)$/.exec(before)
    if (quoted) {
      const word = /[^\s]*$/.exec(quoted[1])[0]
      const used = new Set(quoted[1].split(/\s+/))
      const range = new monaco.Range(position.lineNumber, position.column - word.length, position.lineNumber, position.column)
      return { suggestions: classes.filter((name) => !used.has(name) || name === word).map((name) => ({ label: name, kind: K.Value, insertText: name, range })) }
    }
    if (['"', "'", '-'].includes(context.triggerCharacter)) return { suggestions: [] }
    const word = model.getWordUntilPosition(position)
    const range = new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn)
    const opened = /<\/?[\w.]*$/.exec(before)
    const components = [...new Set([...model.getValue().matchAll(/(?:function|const)\s+([A-Z]\w*)/g)].map((match) => match[1]))]
    if (opened && !opened[0].startsWith('</')) return { suggestions: [...components.map((name) => ({ label: name, kind: K.Class, insertText: `${name} $0/>`, insertTextRules: SNIPPET, range })), ...TAGS.map((name) => ({ label: name, kind: K.Property, insertText: `${name}>$0</${name}>`, insertTextRules: SNIPPET, range })), ...VOID.map((name) => ({ label: name, kind: K.Property, insertText: `${name} $0/>`, insertTextRules: SNIPPET, range }))] }
    if (/<[A-Za-z][\w.]*(?:\s+[\w-]+(?:=(?:"[^"]*"|\{[^{}]*\}))?)*\s+[\w-]*$/.test(before)) return { suggestions: Object.entries(ATTRIBUTES).map(([name, value]) => ({ label: name, kind: K.Field, insertText: `${name}=${value}`, insertTextRules: SNIPPET, range, command: name === 'className' ? { id: 'editor.action.triggerSuggest', title: '' } : undefined })) }
    if (context.triggerCharacter === ' ' || context.triggerCharacter === '<') return { suggestions: [] }
    const names = [...new Set([...model.getValue().matchAll(/[A-Za-z_$À-ž][\w$À-ž]{2,}/g)].map((match) => match[0]))].filter((name) => name !== word.word)
    return { suggestions: [...SNIPPETS.map(([label, insertText, detail]) => ({ label, insertText: label.startsWith('use') && /React\.\w*$/.test(before) ? insertText.replace(/^.*?React\./, '') : insertText, detail, kind: K.Snippet, insertTextRules: SNIPPET, range, sortText: `0${label}` })), ...names.map((label) => ({ label, kind: K.Variable, insertText: label, range, sortText: `1${label}` }))] }
  },
})

// Wpisanie „>” dopisuje znacznik zamykający.
export function closeTags(editor) {
  return editor.onDidType((text) => {
    const model = editor.getModel()
    if (text !== '>' || model.getLanguageId() === 'csharp') return
    const position = editor.getPosition()
    const before = model.getValueInRange(new monaco.Range(Math.max(1, position.lineNumber - 8), 1, position.lineNumber, position.column))
    const tag = /<([A-Za-z][\w.]*)(?:\s(?:[^<>{}"']|"[^"]*"|'[^']*'|\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\})*)?>$/.exec(before)
    const after = model.getLineContent(position.lineNumber).slice(position.column - 1)
    if (!tag || VOID.includes(tag[1]) || before.endsWith('/>') || after.startsWith(`</${tag[1]}>`)) return
    editor.executeEdits('zamykanie', [{ range: new monaco.Range(position.lineNumber, position.column, position.lineNumber, position.column), text: `</${tag[1]}>` }])
    editor.setPosition(position)
  })
}

const rules = (c) => [['keyword', c.keyword], ['string', c.string], ['number', c.number], ['comment', c.comment], ['tag', c.tag], ['attribute', c.attribute], ['function', c.function], ['bracket', c.text], ['operator', c.text], ['identifier', c.text], ['text', c.text]].map(([token, foreground]) => ({ token, foreground }))
const DARK = { text: 'DADAE0', keyword: 'C586C0', string: 'CE9178', number: 'B5CEA8', comment: '7F9F74', tag: '4EC9B0', attribute: '9CDCFE', function: 'DCDCAA' }
const LIGHT = { text: '263247', keyword: '9C2BA0', string: 'A3440F', number: '0B6E4F', comment: '5C7A50', tag: '0B7A75', attribute: '1F5FA8', function: '7A5C00' }
const BRACKETS = (color) => Object.fromEntries([1, 2, 3, 4, 5, 6].map((level) => [`editorBracketHighlight.foreground${level}`, color]))
const dark = (background) => ({ ...BRACKETS('#DADAE0'), 'editor.background': background, 'editorGutter.background': background, 'editorLineNumber.foreground': '#80828C', 'editorLineNumber.activeForeground': '#B4B5BE', 'editorWidget.background': '#202126', 'editorSuggestWidget.background': '#202126', 'editorSuggestWidget.selectedBackground': '#3A3660' })
monaco.editor.defineTheme('lab-dark', { base: 'vs-dark', inherit: true, rules: rules(DARK), colors: dark('#15161a') })
monaco.editor.defineTheme('lab-oled', { base: 'vs-dark', inherit: true, rules: rules(DARK), colors: dark('#000000') })
monaco.editor.defineTheme('lab-light', { base: 'vs', inherit: true, rules: rules(LIGHT), colors: { ...BRACKETS('#263247'), 'editor.background': '#ffffff', 'editorLineNumber.foreground': '#667085', 'editorSuggestWidget.selectedBackground': '#E2DFFA', 'editorSuggestWidget.selectedForeground': '#263247' } })

export { monaco }
