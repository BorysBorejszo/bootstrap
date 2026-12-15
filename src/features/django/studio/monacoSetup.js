// Monaco skonfigurowane dla kursu Django: Python, szablony HTML, kolory w stylu PyCharma i podpowiedzi z prawdziwego projektu.
import 'monaco-editor/esm/vs/editor/editor.all.js'
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api.js'
import 'monaco-editor/esm/vs/basic-languages/css/css.contribution.js'
import 'monaco-editor/esm/vs/basic-languages/javascript/javascript.contribution.js'
import 'monaco-editor/esm/vs/basic-languages/sql/sql.contribution.js'
import 'monaco-editor/esm/vs/basic-languages/twig/twig.contribution.js'
import EditorWorker from 'monaco-editor/esm/vs/editor/editor.worker.js?worker'
import { connectEditors } from '../../../components/editorPrefs.js'
import { call } from './client.js'

self.MonacoEnvironment = { getWorker: () => new EditorWorker() }
connectEditors(monaco)

// Studio ustawia tu bieżący stan; dostawcy podpowiedzi korzystają z niego przy każdym wywołaniu.
export const studio = { ready: false, info: { urls: [], templates: [] }, open: null, applyFix: null }
export const uriOf = (id, path) => monaco.Uri.from({ scheme: 'django', path: `/${id}/${path}` })
export const pathOf = (model) => model.uri.path.split('/').slice(2).join('/')
export const languageOf = (path) => path.endsWith('.py') ? 'django-python' : path.endsWith('.html') ? 'twig' : path.endsWith('.css') ? 'css' : path.endsWith('.js') ? 'javascript' : path.endsWith('.sql') ? 'sql' : 'plaintext'

monaco.languages.register({ id: 'django-python' })
monaco.languages.setLanguageConfiguration('django-python', {
  comments: { lineComment: '#', blockComment: ["'''", "'''"] },
  brackets: [['{', '}'], ['[', ']'], ['(', ')']],
  autoClosingPairs: [{ open: '{', close: '}' }, { open: '[', close: ']' }, { open: '(', close: ')' }, { open: '"', close: '"', notIn: ['string'] }, { open: "'", close: "'", notIn: ['string', 'comment'] }],
  surroundingPairs: [{ open: '{', close: '}' }, { open: '[', close: ']' }, { open: '(', close: ')' }, { open: '"', close: '"' }, { open: "'", close: "'" }],
  onEnterRules: [
    { beforeText: /^\s*(?:def|class|for|if|elif|else|while|try|with|finally|except|async|match|case)\b.*:\s*(#.*)?$/, action: { indentAction: monaco.languages.IndentAction.Indent } },
    { beforeText: /^\s+(?:return\b.*|pass|break|continue|raise\b.*)$/, action: { indentAction: monaco.languages.IndentAction.Outdent } },
  ],
  folding: { offSide: true },
})
monaco.languages.setMonarchTokensProvider('django-python', {
  keywords: ['False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await', 'break', 'class', 'continue', 'def', 'del', 'elif', 'else', 'except', 'finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is', 'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise', 'return', 'try', 'while', 'with', 'yield', 'match', 'case'],
  builtins: ['abs', 'all', 'any', 'bool', 'bytes', 'callable', 'dict', 'dir', 'enumerate', 'filter', 'float', 'format', 'frozenset', 'getattr', 'hasattr', 'hash', 'help', 'id', 'input', 'int', 'isinstance', 'issubclass', 'iter', 'len', 'list', 'map', 'max', 'min', 'next', 'object', 'open', 'ord', 'pow', 'print', 'property', 'range', 'repr', 'reversed', 'round', 'set', 'setattr', 'slice', 'sorted', 'staticmethod', 'classmethod', 'str', 'sum', 'super', 'tuple', 'type', 'vars', 'zip', 'Exception', 'ValueError', 'TypeError', 'KeyError', 'IndexError', 'AttributeError', '__name__'],
  tokenizer: {
    root: [
      [/(def)(\s+)([\wÀ-ž]+)/, ['keyword', '', 'function']],
      [/(class)(\s+)([\wÀ-ž]+)/, ['keyword', '', 'class']],
      [/@[\w.]+/, 'decorator'],
      [/\b(self|cls)\b/, 'self'],
      [/([\wÀ-ž]+)(\s*)(=)(?!=)(?=[^\s=])/, [{ cases: { '@keywords': 'keyword', '@default': 'argument' } }, '', '']],
      [/[fF][rR]?"""/, { token: 'string', next: '@fstring."""' }], [/[fF][rR]?'''/, { token: 'string', next: "@fstring.'''" }],
      [/[fF][rR]?"/, { token: 'string', next: '@fstring."' }], [/[fF][rR]?'/, { token: 'string', next: "@fstring.'" }],
      [/[rRbBuU]*"""/, { token: 'string', next: '@text."""' }], [/[rRbBuU]*'''/, { token: 'string', next: "@text.'''" }],
      [/[rRbBuU]*"/, { token: 'string', next: '@line."' }], [/[rRbBuU]*'/, { token: 'string', next: "@line.'" }],
      [/\.[a-zA-Z_À-ž][\wÀ-ž]*/, 'identifier'],
      [/[a-zA-Z_À-ž][\wÀ-ž]*/, { cases: { '@keywords': 'keyword', '@builtins': 'builtin', '@default': 'identifier' } }],
      [/#.*$/, 'comment'], [/\b(0[xX][\da-fA-F_]+|0[bB][01_]+|\d[\d_]*(\.\d+)?([eE][-+]?\d+)?)\b/, 'number'],
      [/[{}()[\]]/, '@brackets'], [/[=<>!+\-*/%&|^~:;,]+/, 'operator'],
    ],
    text: [[/[^"'\\]+/, 'string'], [/\\./, 'escape'], [/"""|'''/, { cases: { '$0==$S2': { token: 'string', next: '@pop' }, '@default': 'string' } }], [/["']/, 'string']],
    line: [[/[^"'\\]+/, 'string'], [/\\./, 'escape'], [/["']/, { cases: { '$0==$S2': { token: 'string', next: '@pop' }, '@default': 'string' } }], [/$/, { token: 'string', next: '@pop' }]],
    fstring: [[/\{\{|\}\}/, 'escape'], [/\{/, { token: 'escape', next: '@expression' }], [/\\./, 'escape'], [/"""|'''|["']/, { cases: { '$0==$S2': { token: 'string', next: '@pop' }, '@default': 'string' } }], [/[^"'\\{}]+/, 'string']],
    expression: [[/\}/, { token: 'escape', next: '@pop' }], [/:[^}'"]*(?=\})/, 'string'], [/"[^"]*"|'[^']*'/, 'string'], [/[a-zA-Z_]\w*/, { cases: { '@keywords': 'keyword', '@builtins': 'builtin', self: 'self', '@default': 'identifier' } }], [/\d+/, 'number'], [/[^\s\w}"':]+/, ''], [/\s+/, '']],
  },
})

// --- podpowiedzi ---
const K = monaco.languages.CompletionItemKind
const KINDS = { class: K.Class, module: K.Module, function: K.Method, property: K.Property, field: K.Field, variable: K.Variable, keyword: K.Keyword }
const SNIPPET = monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet
const PYTHON_SNIPPETS = {
  'biblioteka/models.py': [['model', 'class ${1:Nazwa}(models.Model):\n    ${2:nazwa} = models.CharField(max_length=${3:100})\n\n    def __str__(self):\n        return self.${2:nazwa}', 'Nowy model']],
  'biblioteka/views.py': [['view', 'def ${1:nazwa}(request):\n    return render(request, "biblioteka/${2:strona}.html", {$0})', 'Nowy widok']],
  'biblioteka/urls.py': [['path', 'path("${1:adres}/", views.${2:widok}, name="${3:nazwa}"),$0', 'Nowy adres URL']],
  'biblioteka/tests.py': [['test', 'def test_${1:nazwa}(self):\n    ${0:pass}', 'Nowy test']],
}
const active = (model) => model.uri.scheme === 'django' && studio.ready
const place = (position) => [position.lineNumber, position.column]

monaco.languages.registerCompletionItemProvider('django-python', {
  triggerCharacters: ['.', '(', ' '],
  async provideCompletionItems(model, position, context) {
    if (!active(model)) return { suggestions: [] }
    const before = model.getLineContent(position.lineNumber).slice(0, position.column - 1)
    if (/^[^"']*#/.test(before)) return { suggestions: [] }
    if (context.triggerCharacter === ' ' && !/^\s*(from\s+[\w.]+\s+import|from|import)\s$/.test(before)) return { suggestions: [] }
    const word = model.getWordUntilPosition(position)
    const range = new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn)
    const inText = /(?:"|')[^"']*$/.test(before) && (before.match(/["']/g) || []).length % 2 === 1
    if (inText) {
      const quoted = /["']([^"']*)$/.exec(before)[1]
      const list = /(reverse|reverse_lazy|redirect)\(\s*["'][^"']*$/.test(before) ? studio.info.urls : /(render\([^"']*|template_name\s*=\s*|assertTemplateUsed\([^"']*)["'][^"']*$/.test(before) ? studio.info.templates : []
      const whole = new monaco.Range(position.lineNumber, position.column - quoted.length, position.lineNumber, position.column)
      return { suggestions: list.map((label) => ({ label, kind: K.File, insertText: label, range: whole })) }
    }
    const found = await call('complete', [pathOf(model), model.getValue(), ...place(position)]).catch(() => [])
    const importing = /^\s*(from|import)\b/.test(before)
    const suggestions = found.map((entry) => ({
      label: entry.detail && entry.detail.length < 60 ? { label: entry.label, description: entry.detail } : entry.label,
      kind: KINDS[entry.kind] ?? K.Text, range, documentation: entry.doc || undefined, detail: entry.kind === 'function' ? entry.detail : undefined,
      insertText: entry.kind === 'function' && !importing ? `${entry.label}($0)` : entry.label, insertTextRules: entry.kind === 'function' && !importing ? SNIPPET : undefined,
      command: entry.kind === 'function' && !importing ? { id: 'editor.action.triggerParameterHints', title: '' } : undefined,
      sortText: `${entry.label.endsWith('=') ? ' ' : entry.first ? 0 : entry.kind === 'keyword' ? 2 : 1}${entry.label.startsWith('_') ? 'z' : ''}${entry.label}`,
    }))
    if (/^\s*\w*$/.test(before)) for (const [label, insertText, detail] of PYTHON_SNIPPETS[pathOf(model)] || []) suggestions.push({ label, insertText, detail, insertTextRules: SNIPPET, kind: K.Snippet, range, sortText: `1${label}` })
    return { suggestions }
  },
})
monaco.languages.registerHoverProvider('django-python', {
  async provideHover(model, position) {
    const word = active(model) && model.getWordAtPosition(position)
    if (!word) return null
    const found = await call('describe', [pathOf(model), model.getValue(), position.lineNumber, word.startColumn]).catch(() => null)
    if (!found?.hover) return null
    const { title, doc, from } = found.hover
    return { range: new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn), contents: [{ value: `\`\`\`django-python\n${title}\n\`\`\`` }, ...(from ? [{ value: `_${from}_` }] : []), ...(doc ? [{ value: doc.replace(/[<>]/g, '') }] : [])] }
  },
})
monaco.languages.registerSignatureHelpProvider('django-python', {
  signatureHelpTriggerCharacters: ['(', ','],
  async provideSignatureHelp(model, position) {
    const found = active(model) && await call('describe', [pathOf(model), model.getValue(), ...place(position)]).catch(() => null)
    if (!found?.call) return null
    const { label, params, active: current, doc } = found.call
    return { value: { signatures: [{ label: `${label}(${params.join(', ')})`, documentation: doc, parameters: params.map((text) => ({ label: text })) }], activeSignature: 0, activeParameter: Math.min(current, Math.max(0, params.length - 1)) }, dispose() {} }
  },
})
monaco.languages.registerDefinitionProvider('django-python', {
  async provideDefinition(model, position) {
    const word = active(model) && model.getWordAtPosition(position)
    if (!word) return null
    // Ctrl+kliknięcie na nazwie szablonu otwiera plik HTML.
    const template = [...model.getLineContent(position.lineNumber).matchAll(/["']([\w/.-]+\.html)["']/g)].find((match) => match.index < position.column && match.index + match[0].length >= position.column)
    const target = template ? { file: `biblioteka/templates/${template[1]}`, line: 1 } : await call('definition', [pathOf(model), model.getValue(), position.lineNumber, word.startColumn]).catch(() => null)
    const uri = target && uriOf(model.uri.path.split('/')[1], target.file)
    return uri && monaco.editor.getModel(uri) ? { uri, range: new monaco.Range(target.line, 1, target.line, 1) } : null
  },
})

const TAGS = [['for', '{% for ${1:element} in ${2:lista} %}\n    $0\n{% endfor %}'], ['if', '{% if ${1:warunek} %}\n    $0\n{% endif %}'], ['else', '{% else %}'], ['elif', '{% elif ${1:warunek} %}'], ['empty', '{% empty %}'], ['url', "{% url '${1:nazwa}' %}"], ['extends', '{% extends "${1:biblioteka/base.html}" %}'], ['block', '{% block ${1:tresc} %}$0{% endblock %}'], ['include', '{% include "${1:szablon.html}" %}'], ['csrf_token', '{% csrf_token %}'], ['load static', '{% load static %}'], ['static', "{% static '${1:plik}' %}"], ['with', '{% with ${1:nazwa}=${2:wartosc} %}$0{% endwith %}'], ['endfor', '{% endfor %}'], ['endif', '{% endif %}'], ['endblock', '{% endblock %}'], ['comment', '{% comment %}$0{% endcomment %}']]
const FILTERS = { default: ':"${1:—}"', date: ':"${1:d.m.Y}"', length: '', lower: '', upper: '', title: '', capfirst: '', floatformat: ':${1:2}', truncatewords: ':${1:20}', truncatechars: ':${1:80}', linebreaks: '', pluralize: '', join: ':", "', first: '', last: '', safe: '', yesno: ':"${1:tak,nie}"', add: ':${1:1}', slugify: '', urlencode: '', timesince: '', wordcount: '', dictsort: ':"${1:pole}"', intcomma: '' }
const HTML_TAGS = ['a', 'article', 'body', 'button', 'div', 'footer', 'form', 'h1', 'h2', 'h3', 'head', 'header', 'label', 'li', 'main', 'nav', 'ol', 'option', 'p', 'section', 'select', 'small', 'span', 'strong', 'style', 'table', 'tbody', 'td', 'textarea', 'th', 'thead', 'title', 'tr', 'ul']
monaco.languages.registerCompletionItemProvider('twig', {
  triggerCharacters: ['%', '|', '<', '"', "'", '.', ' '],
  provideCompletionItems(model, position, context) {
    if (!active(model)) return { suggestions: [] }
    const text = model.getValueInRange(new monaco.Range(1, 1, position.lineNumber, position.column))
    const row = model.getLineContent(position.lineNumber)
    const before = row.slice(0, position.column - 1)
    const word = model.getWordUntilPosition(position)
    const range = new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn)
    const simple = (list, kind, at = range) => ({ suggestions: list.map((label) => ({ label, kind, insertText: label, range: at })) })
    const quoted = /{%\s*(url|extends|include)\s+["']([^"']*)$/.exec(before)
    if (quoted) return simple(quoted[1] === 'url' ? studio.info.urls : studio.info.templates, K.File, new monaco.Range(position.lineNumber, position.column - quoted[2].length, position.lineNumber, position.column))
    if (/(\{\{|{%)[^}]*\|\s*\w*$/.test(before)) return { suggestions: Object.entries(FILTERS).map(([label, rest]) => ({ label, kind: K.Function, insertText: label + rest, insertTextRules: SNIPPET, range })) }
    const tag = /\{%\s*(\w*)$/.exec(before)
    if (tag) {
      const closing = /^\s*%\}/.exec(row.slice(position.column - 1))?.[0].length ?? (/^\s*\}/.exec(row.slice(position.column - 1))?.[0].length || 0)
      const whole = new monaco.Range(position.lineNumber, position.column - tag[0].length, position.lineNumber, position.column + closing)
      return { suggestions: TAGS.map(([label, insertText]) => ({ label, kind: K.Keyword, insertText, insertTextRules: SNIPPET, range: whole, filterText: `${tag[0]}${label}`.replace(tag[1], '') })) }
    }
    if (/(\{\{|{%)[^}]*$/.test(before)) {
      if (context.triggerCharacter === ' ' && !/in\s$|if\s$|\{\{\s$/.test(before)) return { suggestions: [] }
      const loops = [...text.matchAll(/{%\s*for\s+(\w+)(?:\s*,\s*(\w+))?\s+in/g)].flatMap((match) => [match[1], match[2]].filter(Boolean))
      const owner = /(\w+)\.\w*$/.exec(before)?.[1]
      if (owner === 'forloop') return simple(['counter', 'counter0', 'first', 'last', 'revcounter', 'parentloop'], K.Field)
      if (owner === 'user') return simple(['username', 'is_authenticated', 'is_staff', 'email', 'get_full_name'], K.Field)
      if (owner === 'request') return simple(['GET', 'POST', 'user', 'path', 'method'], K.Field)
      if (owner === 'form') return simple(['as_p', 'as_div', 'as_table', 'errors', 'non_field_errors'], K.Field)
      const used = [...model.getValue().matchAll(/\.(\w+)/g)].map((match) => match[1])
      if (owner) return simple([...new Set([...(studio.info.fields || []), ...used])], K.Field)
      return simple([...new Set([...loops, ...(studio.info.context || []), 'user', 'request', 'form', 'messages', 'forloop', 'not', 'and', 'or', 'in'])], K.Variable)
    }
    if (/<\/?\w*$/.test(before)) return { suggestions: HTML_TAGS.map((label) => ({ label, kind: K.Property, insertText: /<\/\w*$/.test(before) ? `${label}>` : `${label}>$0</${label}>`, insertTextRules: SNIPPET, range })) }
    if (context.triggerCharacter) return { suggestions: [] }
    return { suggestions: [...TAGS.map(([label, insertText]) => ({ label: `{% ${label} %}`, filterText: label, kind: K.Keyword, insertText, insertTextRules: SNIPPET, range })), { label: '{{ }}', filterText: 'zmienna {{', kind: K.Variable, insertText: '{{ $1 }}', insertTextRules: SNIPPET, range }] }
  },
})
monaco.languages.registerDefinitionProvider('twig', {
  provideDefinition(model, position) {
    const found = [...model.getLineContent(position.lineNumber).matchAll(/["']([\w/.-]+\.html)["']/g)].find((match) => match.index < position.column && match.index + match[0].length >= position.column)
    const uri = found && uriOf(model.uri.path.split('/')[1], `biblioteka/templates/${found[1]}`)
    return uri && monaco.editor.getModel(uri) ? { uri, range: new monaco.Range(1, 1, 1, 1) } : null
  },
})

// Szybkie poprawki: brakujący import i usunięcie nieużywanego (Alt+Enter).
const IMPORTS = { render: 'django.shortcuts', redirect: 'django.shortcuts', get_object_or_404: 'django.shortcuts', HttpResponse: 'django.http', JsonResponse: 'django.http', Http404: 'django.http', login_required: 'django.contrib.auth.decorators', require_POST: 'django.views.decorators.http', path: 'django.urls', include: 'django.urls', reverse: 'django.urls', reverse_lazy: 'django.urls', models: 'django.db', admin: 'django.contrib', messages: 'django.contrib', forms: 'django', ListView: 'django.views.generic', DetailView: 'django.views.generic', CreateView: 'django.views.generic', UpdateView: 'django.views.generic', DeleteView: 'django.views.generic', TestCase: 'django.test', SimpleTestCase: 'django.test', Count: 'django.db.models', Avg: 'django.db.models', Sum: 'django.db.models', Q: 'django.db.models', F: 'django.db.models', User: 'django.contrib.auth.models', settings: 'django.conf', date: 'datetime', datetime: 'datetime', timedelta: 'datetime', Decimal: 'decimal', views: '.', Autor: '.models', Ksiazka: '.models', Wypozyczenie: '.models' }
function importEdit(model, name, module) {
  const lines = model.getLinesContent()
  const same = lines.findIndex((line) => line.startsWith(`from ${module} import `) && !line.includes('('))
  if (same >= 0) { const names = [...new Set([...lines[same].split(' import ')[1].split('#')[0].split(',').map((entry) => entry.trim()), name])].sort((a, b) => a.localeCompare(b)); return { range: new monaco.Range(same + 1, 1, same + 1, lines[same].length + 1), text: `from ${module} import ${names.join(', ')}` } }
  const last = lines.findLastIndex((line) => /^(from|import)\s/.test(line))
  return last >= 0 ? { range: new monaco.Range(last + 1, lines[last].length + 1, last + 1, lines[last].length + 1), text: `\nfrom ${module} import ${name}` } : { range: new monaco.Range(1, 1, 1, 1), text: `from ${module} import ${name}\n\n\n` }
}
monaco.languages.registerCodeActionProvider('django-python', {
  provideCodeActions(model, _, context) {
    const actions = []
    for (const marker of context.markers) {
      const missing = /Nierozwiązane odwołanie „(\w+)”/.exec(marker.message)?.[1]
      if (missing && IMPORTS[missing]) actions.push({ title: `Importuj: from ${IMPORTS[missing]} import ${missing}`, kind: 'quickfix', isPreferred: true, diagnostics: [marker], edit: { edits: [{ resource: model.uri, textEdit: importEdit(model, missing, IMPORTS[missing]), versionId: undefined }] } })
      const unused = /^Nieużywany import/.test(marker.message)
      if (unused) {
        const line = model.getLineContent(marker.startLineNumber)
        const name = model.getValueInRange(new monaco.Range(marker.startLineNumber, marker.startColumn, marker.endLineNumber, marker.endColumn))
        const [head, tail = ''] = line.split(/\bimport\s+/)
        const rest = tail.split(',').map((entry) => entry.trim()).filter((entry) => entry && entry !== name && !entry.endsWith(` as ${name}`))
        const edit = rest.length && !tail.includes('(') ? { range: new monaco.Range(marker.startLineNumber, 1, marker.startLineNumber, line.length + 1), text: `${head}import ${rest.join(', ')}` } : /[()]/.test(line) || !/import/.test(line) ? null : { range: new monaco.Range(marker.startLineNumber, 1, marker.startLineNumber + 1, 1), text: '' }
        if (edit) actions.push({ title: 'Usuń nieużywany import', kind: 'quickfix', isPreferred: true, diagnostics: [marker], edit: { edits: [{ resource: model.uri, textEdit: edit, versionId: undefined }] } })
      }
    }
    return { actions, dispose() {} }
  },
})
monaco.languages.registerDocumentFormattingEditProvider('django-python', {
  provideDocumentFormattingEdits(model) {
    // Proste porządki: spacje na końcu wierszy, dwa puste wiersze przed klasą i funkcją, pusty wiersz na końcu.
    const text = model.getValue().replace(/[ \t]+$/gm, '').replace(/\t/g, '    ').replace(/\n{1,}((?:@.+\n)*(?:def|class|async def) )/g, (match, head, offset, all) => /^@/.test(all.slice(0, offset).split('\n').at(-1)) || /(^|\n)#.*$/.test(all.slice(0, offset)) ? match : `\n\n\n${head}`).replace(/\n{4,}/g, '\n\n\n').replace(/^\n+/, '').replace(/\n*$/, '\n')
    return text === model.getValue() ? [] : [{ range: model.getFullModelRange(), text }]
  },
})
monaco.editor.registerEditorOpener({ openCodeEditor(_, resource, selection) { if (resource.scheme !== 'django') return false; studio.open?.(resource.path.split('/').slice(2).join('/'), selection?.startLineNumber ?? selection?.lineNumber ?? 1, selection?.startColumn ?? selection?.column ?? 1); return true } })

// --- kolory ---
const rules = (c) => [['keyword', c.keyword], ['string', c.string], ['string.escape', c.keyword], ['escape', c.keyword], ['number', c.number], ['comment', c.comment, 'italic'], ['function', c.function], ['class', c.text], ['decorator', c.decorator], ['self', c.self], ['builtin', c.builtin], ['argument', c.argument], ['operator', c.text], ['identifier', c.text], ['delimiter', c.text],
  ['tag', c.tag], ['tag.html', c.tag], ['metatag', c.tag], ['attribute.name', c.attribute], ['attribute.value', c.string], ['delimiter.html', c.tag], ['delimiter.twig', c.keyword], ['keyword.twig', c.keyword], ['variable.twig', c.builtin], ['string.twig', c.string], ['number.twig', c.number], ['comment.twig', c.comment], ['comment.html', c.comment]].map(([token, foreground, fontStyle]) => ({ token, foreground, fontStyle }))
const DARK = { text: 'BCBEC4', keyword: 'CF8E6D', string: '6AAB73', number: '2AACB8', comment: '8C9098', function: '56A8F5', decorator: 'B3AE60', self: 'B277AB', builtin: '8F8FD0', argument: 'D0683F', tag: 'D5B778', attribute: 'BABABA' }
const LIGHT = { text: '080808', keyword: '0033B3', string: '067D17', number: '1750EB', comment: '6E6E6E', function: '00627A', decorator: '7D6B00', self: '94558D', builtin: '000080', argument: '660099', tag: '0033B3', attribute: '174AD4' }
const brackets = (color) => Object.fromEntries([1, 2, 3, 4, 5, 6].map((level) => [`editorBracketHighlight.foreground${level}`, color]))
const darkColors = (background) => ({ ...brackets('#BCBEC4'), 'editor.background': background, 'editorGutter.background': background, 'editor.foreground': '#BCBEC4', 'editorLineNumber.foreground': '#858992', 'editorLineNumber.activeForeground': '#A1A3AB', 'editor.lineHighlightBackground': '#26282E', 'editor.lineHighlightBorder': '#00000000', 'editor.selectionBackground': '#214283', 'editorCursor.foreground': '#CED0D6', 'editorIndentGuide.background1': '#313438', 'editorIndentGuide.activeBackground1': '#5A5D63', 'editorWidget.background': '#2B2D30', 'editorWidget.border': '#43454A', 'editorSuggestWidget.background': '#2B2D30', 'editorSuggestWidget.border': '#43454A', 'editorSuggestWidget.selectedBackground': '#43454A', 'editorSuggestWidget.highlightForeground': '#548AF7', 'editorHoverWidget.background': '#2B2D30', 'editorHoverWidget.border': '#43454A', 'list.hoverBackground': '#393B40', 'minimap.background': background, 'editorError.foreground': '#FA6675', 'editorWarning.foreground': '#F2C55C', 'scrollbarSlider.background': '#A6A6A635', focusBorder: '#3574F0' })
monaco.editor.defineTheme('django-dark', { base: 'vs-dark', inherit: true, rules: rules(DARK), colors: darkColors('#1E1F22') })
monaco.editor.defineTheme('django-oled', { base: 'vs-dark', inherit: true, rules: rules(DARK), colors: { ...darkColors('#000000'), 'editor.lineHighlightBackground': '#131417' } })
monaco.editor.defineTheme('django-light', { base: 'vs', inherit: true, rules: rules(LIGHT), colors: { ...brackets('#080808'), 'editor.background': '#FFFFFF', 'editor.foreground': '#080808', 'editorLineNumber.foreground': '#6C7080', 'editorLineNumber.activeForeground': '#3A3D4A', 'editor.lineHighlightBackground': '#F5F8FE', 'editor.lineHighlightBorder': '#00000000', 'editor.selectionBackground': '#A6D2FF', 'editorWidget.background': '#F7F8FA', 'editorSuggestWidget.background': '#FFFFFF', 'editorSuggestWidget.selectedBackground': '#D4E2FF', 'editorSuggestWidget.selectedForeground': '#000000', 'editorError.foreground': '#E55765', 'editorWarning.foreground': '#C27D04' } })

export { monaco }
