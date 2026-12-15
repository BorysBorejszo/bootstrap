// Ładowanie edytora Monaco (ten sam silnik co w VS Code) z obsługą C# i XAML. Moduł jest dociągany dopiero w kursie WPF.
import 'monaco-editor/esm/vs/editor/editor.all.js'
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api.js'
import 'monaco-editor/esm/vs/basic-languages/csharp/csharp.contribution.js'
import 'monaco-editor/esm/vs/basic-languages/xml/xml.contribution.js'
import EditorWorker from 'monaco-editor/esm/vs/editor/editor.worker.js?worker'
import { connectEditors } from '../../../components/editorPrefs.js'
import { csharpCompletions, csharpSignature, describeSymbol, findDefinition, findReferences, formatCSharp, xamlCompletions } from './intellisense.js'
import { formatXaml } from './xaml.js'

self.MonacoEnvironment = { getWorker: () => new EditorWorker() }
connectEditors(monaco)

// Studio ustawia tu bieżący projekt; podpowiedzi korzystają z niego przy każdym wywołaniu.
export const studio = { project: null, files: [], problems: [], open: null, createHandler: null, applyFix: null }
const fileOf = (model) => model.uri.path.split('/').pop()
const ready = (model) => model.uri.scheme === 'wpf' && studio.project

const K = monaco.languages.CompletionItemKind
const KINDS = { method: K.Method, property: K.Property, event: K.Event, field: K.Field, enum: K.EnumMember, enumType: K.Enum, class: K.Class, keyword: K.Keyword, snippet: K.Snippet, variable: K.Variable, module: K.Module, color: K.Color, value: K.Value }
const AS_SNIPPET = monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet

function toItem(entry, range, model) {
  const item = { label: { label: entry.name, description: entry.namespace ? `using ${entry.namespace}` : entry.kind === 'method' ? entry.type : entry.kind === 'snippet' ? '' : entry.type }, kind: KINDS[entry.kind] ?? K.Text, insertText: entry.insert ?? (entry.kind === 'method' ? `${entry.name}($0)` : entry.name), detail: entry.detail || entry.type || '', documentation: entry.documentation, range, sortText: `${entry.first ? 0 : entry.kind === 'keyword' ? 3 : entry.kind === 'snippet' ? 2 : 1}${entry.name}` }
  if (entry.snippet || entry.kind === 'snippet' || (entry.kind === 'method' && !entry.insert)) item.insertTextRules = AS_SNIPPET
  if (entry.kind === 'method' && !entry.insert) item.command = { id: 'editor.action.triggerParameterHints', title: '' }
  if (entry.retrigger) item.command = { id: 'editor.action.triggerSuggest', title: '' }
  if (entry.newHandler) { item.insertText = ''; item.filterText = model.getValueInRange(range) || ' '; item.command = { id: 'wpf.createHandler', title: '', arguments: [entry.newHandler] } }
  if (entry.namespace && model.getLanguageId() === 'csharp' && !new RegExp(`^\\s*using\\s+${entry.namespace.replace(/\./g, '\\.')}\\s*;`, 'm').test(model.getValue()) && !/^System(\.(Linq|Collections\.Generic|Threading|Threading\.Tasks))?$/.test(entry.namespace)) item.additionalTextEdits = [{ range: new monaco.Range(1, 1, 1, 1), text: `using ${entry.namespace};\n` }]
  return item
}

monaco.editor.registerCommand('wpf.createHandler', (_, request) => studio.createHandler?.(request))
monaco.editor.registerCommand('wpf.applyFix', (_, problem) => studio.applyFix?.(problem))

for (const [language, complete, triggers] of [['csharp', csharpCompletions, ['.']], ['xml', xamlCompletions, ['<', ' ', '"', '/', '{', ',', '=']]]) {
  monaco.languages.registerCompletionItemProvider(language, {
    triggerCharacters: triggers,
    provideCompletionItems(model, position) {
      if (!ready(model)) return { suggestions: [] }
      const text = model.getValue()
      const before = model.getLineContent(position.lineNumber).slice(0, position.column - 1)
      const word = language === 'xml' ? (/[\w:.]*$/.exec(before)?.[0] || '') : (/\w*$/.exec(before)?.[0] || '')
      const range = new monaco.Range(position.lineNumber, position.column - word.length, position.lineNumber, position.column)
      const seen = new Set()
      return { suggestions: complete(text, model.getOffsetAt(position), studio.project, fileOf(model)).filter((entry) => { const key = `${entry.kind === 'snippet'}${entry.name}`; if (seen.has(key)) return false; seen.add(key); return true }).map((entry) => toItem(entry, range, model)) }
    },
  })
  monaco.languages.registerHoverProvider(language, {
    provideHover(model, position) {
      const word = language === 'xml' ? model.getWordAtPosition(position) : model.getWordAtPosition(position)
      if (!word || !ready(model)) return null
      const offset = model.getOffsetAt({ lineNumber: position.lineNumber, column: word.startColumn })
      const found = describeSymbol(model.getValue(), offset, word.word, studio.project, fileOf(model))
      const value = studio.evaluate?.(word.word, model, position)
      const contents = []
      if (value !== undefined && value !== null) contents.push({ value: `\`\`\`csharp\n${word.word} = ${value}\n\`\`\`` })
      if (found) contents.push({ value: `\`\`\`csharp\n${found.title}\n\`\`\`` }, ...(found.text ? [{ value: found.text }] : []))
      return contents.length ? { contents, range: new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn) } : null
    },
  })
  const locate = (target) => { const model = monaco.editor.getModels().find((entry) => entry.uri.scheme === 'wpf' && fileOf(entry) === target.file); if (!model) return null; const start = model.getPositionAt(target.s); const end = model.getPositionAt(target.e); return { uri: model.uri, range: new monaco.Range(start.lineNumber, start.column, end.lineNumber, end.column) } }
  monaco.languages.registerDefinitionProvider(language, { provideDefinition(model, position) { const word = model.getWordAtPosition(position); const target = word && ready(model) && findDefinition(word.word, studio.project, fileOf(model)); return target ? locate(target) : null } })
  monaco.languages.registerReferenceProvider(language, { provideReferences(model, position) { const word = model.getWordAtPosition(position); return word && ready(model) ? findReferences(word.word, studio.files).map(locate).filter(Boolean) : [] } })
  monaco.languages.registerRenameProvider(language, {
    resolveRenameLocation(model, position) { const word = model.getWordAtPosition(position); if (!word || !ready(model) || !findDefinition(word.word, studio.project)) return { range: new monaco.Range(1, 1, 1, 1), text: '', rejectReason: 'Tej nazwy nie można zmienić — nie jest zdefiniowana w projekcie.' }; return { range: new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn), text: word.word } },
    provideRenameEdits(model, position, name) { if (!/^[A-Za-z_\u00C0-\uFFFF][\w\u00C0-\uFFFF]*$/.test(name)) return { edits: [], rejectReason: 'Nieprawidłowa nazwa.' }; const word = model.getWordAtPosition(position); return { edits: findReferences(word.word, studio.files).map(locate).filter(Boolean).map((place) => ({ resource: place.uri, textEdit: { range: place.range, text: name }, versionId: undefined })) } },
  })
  monaco.languages.registerDocumentFormattingEditProvider(language, { provideDocumentFormattingEdits(model) { if (!ready(model)) return []; const text = model.getValue(); const next = language === 'xml' ? formatXaml(text) : formatCSharp(text); return next === text ? [] : [{ range: model.getFullModelRange(), text: next }] } })
  monaco.languages.registerCodeActionProvider(language, { provideCodeActions(model, range) { const problems = studio.problems.filter((problem) => problem.fix && problem.file === fileOf(model) && problem.line >= range.startLineNumber && problem.line <= range.endLineNumber); const titles = { handler: (fix) => `Utwórz metodę ${fix.name}`, method: (fix) => `Utwórz metodę ${fix.name}()`, using: (fix) => `using ${fix.namespace};` }; return { actions: problems.map((problem) => ({ title: titles[problem.fix.kind](problem.fix), kind: 'quickfix', isPreferred: true, command: { id: 'wpf.applyFix', title: '', arguments: [problem] } })), dispose() {} } } })
}
monaco.languages.registerSignatureHelpProvider('csharp', {
  signatureHelpTriggerCharacters: ['(', ','],
  provideSignatureHelp(model, position) {
    const found = ready(model) && csharpSignature(model.getValue(), model.getOffsetAt(position), studio.project, fileOf(model))
    if (!found) return null
    return { value: { signatures: found.signatures.map((entry) => ({ label: `${entry.label}(${entry.params.join(', ')})`, parameters: entry.params.map((label) => ({ label })) })), activeSignature: 0, activeParameter: found.active }, dispose() {} }
  },
})
monaco.languages.registerColorProvider('xml', {
  provideDocumentColors(model) { const result = []; if (model.uri.scheme !== 'wpf') return result; for (const match of model.getValue().matchAll(/"#([\da-fA-F]{8}|[\da-fA-F]{6})"/g)) { const start = model.getPositionAt(match.index + 1); const hex = match[1].length === 8 ? match[1] : `FF${match[1]}`; const part = (index) => parseInt(hex.slice(index, index + 2), 16) / 255; result.push({ range: new monaco.Range(start.lineNumber, start.column, start.lineNumber, start.column + match[1].length + 1), color: { alpha: part(0), red: part(2), green: part(4), blue: part(6) } }) } return result },
  provideColorPresentations(_, info) { const hex = (value) => Math.round(value * 255).toString(16).padStart(2, '0').toUpperCase(); const { red, green, blue, alpha } = info.color; return [{ label: `#${alpha < 1 ? hex(alpha) : ''}${hex(red)}${hex(green)}${hex(blue)}` }] },
})
monaco.editor.registerEditorOpener({ openCodeEditor(_, resource, selection) { if (resource.scheme !== 'wpf') return false; studio.open?.(resource.path.split('/').pop(), selection?.startLineNumber ?? selection?.lineNumber ?? 1, selection?.startColumn ?? selection?.column ?? 1); return true } })

// Kolory składni jak w motywach Visual Studio 2022.
const rules = (c) => [['keyword', c.keyword], ['keyword.flow', c.flow], ['type', c.type], ['class', c.type], ['string', c.string], ['string.escape', c.escape], ['number', c.number], ['comment', c.comment], ['comment.content.xml', c.comment], ['tag', c.tag], ['metatag', c.tag], ['attribute.name', c.attribute], ['attribute.value', c.value], ['delimiter', c.text], ['delimiter.xml', c.delimiter], ['identifier', c.text], ['namespace', c.text]].map(([token, foreground]) => ({ token, foreground }))
for (const [name, base, c, colors] of [
  ['wpf-dark', 'vs-dark', { keyword: '569CD6', flow: 'D8A0DF', type: '4EC9B0', string: 'D69D85', escape: 'FFD68F', number: 'B5CEA8', comment: '57A64A', tag: 'E6E6E6', attribute: '92CAF4', value: '569CD6', text: 'DCDCDC', delimiter: '9B9B9B' }, { 'editor.background': '#1e1e1e', 'editorLineNumber.foreground': '#7396A8', 'editorGutter.background': '#1e1e1e' }],
  ['wpf-oled', 'vs-dark', { keyword: '569CD6', flow: 'D8A0DF', type: '4EC9B0', string: 'D69D85', escape: 'FFD68F', number: 'B5CEA8', comment: '57A64A', tag: 'E6E6E6', attribute: '92CAF4', value: '569CD6', text: 'DCDCDC', delimiter: '9B9B9B' }, { 'editor.background': '#000000', 'editorGutter.background': '#000000', 'editorLineNumber.foreground': '#7396A8', 'minimap.background': '#000000' }],
  ['wpf-light', 'vs', { keyword: '0000FF', flow: '8F08C4', type: '2B91AF', string: 'A31515', escape: 'B776FB', number: '000000', comment: '008000', tag: 'A31515', attribute: 'DE0000', value: '0000FF', text: '000000', delimiter: '0000FF' }, { 'editor.background': '#ffffff', 'editorLineNumber.foreground': '#237893' }],
]) monaco.editor.defineTheme(name, { base, inherit: true, rules: rules(c), colors })

export { monaco }
