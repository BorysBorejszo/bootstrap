// Edytor Monaco dla kursu Android: Kotlin, XML i podpowiedzi oparte na analizie projektu.
import 'monaco-editor/esm/vs/editor/editor.all.js'
import * as monaco from 'monaco-editor/esm/vs/editor/editor.api.js'
import 'monaco-editor/esm/vs/basic-languages/kotlin/kotlin.contribution.js'
import 'monaco-editor/esm/vs/basic-languages/xml/xml.contribution.js'
import EditorWorker from 'monaco-editor/esm/vs/editor/editor.worker.js?worker'
import { connectEditors } from '../../../components/editorPrefs.js'
import { formatKotlin, kotlinCompletions, kotlinHover, kotlinSignature, libraryClass, references, xmlCompletions } from './intellisense.js'
import { addImport } from './analysis.js'
import { formatXml } from './formatXml.js'

self.MonacoEnvironment = { getWorker: () => new EditorWorker() }
connectEditors(monaco)

// Środowisko ustawia tu bieżące pliki i uwagi; korzystają z nich podpowiedzi.
export const studio = { files: [], problems: [], fixes: null, evaluate: null, open: null }
const pathOf = (model) => decodeURIComponent(model.uri.path).split('/').slice(2).join('/')
const ready = (model) => model.uri.scheme === 'android' && studio.files.length > 0
const filesWith = (model) => studio.files.map((file) => file.name === pathOf(model) ? { ...file, content: model.getValue() } : file)
const K = monaco.languages.CompletionItemKind
const KINDS = { method: K.Method, override: K.Method, property: K.Property, constant: K.Constant, variable: K.Variable, enum: K.EnumMember, class: K.Class, keyword: K.Keyword, snippet: K.Snippet, module: K.Module, color: K.Color }
const SNIPPET = monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet
const importEdits = (model, paths) => paths.map((path) => addImport(model.getValue(), path)).filter(Boolean).map((edit) => ({ range: new monaco.Range(edit.line + 1, 1, edit.line + 1, 1), text: edit.text }))

monaco.languages.registerCompletionItemProvider('kotlin', {
  triggerCharacters: ['.'],
  provideCompletionItems(model, position) {
    if (!ready(model)) return { suggestions: [] }
    const before = model.getLineContent(position.lineNumber).slice(0, position.column - 1)
    if (/^\s*(\/\/|\*)/.test(before)) return { suggestions: [] }
    const word = /[\p{L}\p{Nd}_]*$/u.exec(before)[0]
    const range = new monaco.Range(position.lineNumber, position.column - word.length, position.lineNumber, position.column)
    const typedBrace = /^\s*[({]/.test(model.getLineContent(position.lineNumber).slice(position.column - 1))
    const items = kotlinCompletions(filesWith(model), pathOf(model), model.getOffsetAt(position))
    return { suggestions: items.map((item) => { const paths = [item.importPath, ...item.importPaths || []].filter(Boolean); const insert = typedBrace && item.kind === 'method' ? item.name : item.insert ?? item.name; return { label: { label: item.name, description: item.importPath ? item.importPath.slice(0, item.importPath.lastIndexOf('.')) : item.kind === 'method' ? /: ([^:()]+)$/.exec(item.detail || '')?.[1] : item.detail }, kind: KINDS[item.kind] ?? K.Text, detail: item.detail || '', documentation: item.documentation, insertText: insert, insertTextRules: item.snippet && insert !== item.name ? SNIPPET : undefined, range, sortText: `${item.kind === 'override' ? 0 : Math.min(9, (item.depth || 0) + (item.importPath ? 2 : 0))}${item.kind === 'variable' ? 0 : 1}${item.name}`, additionalTextEdits: paths.length ? importEdits(model, paths) : undefined } }) }
  },
})
monaco.languages.registerCompletionItemProvider('xml', {
  triggerCharacters: ['<', ' ', '"', ':', '/', '@'],
  provideCompletionItems(model, position) {
    if (!ready(model)) return { suggestions: [] }
    const before = model.getLineContent(position.lineNumber).slice(0, position.column - 1)
    const word = /[\w:.]*$/.exec(before)[0]
    const items = xmlCompletions(filesWith(model), pathOf(model), model.getOffsetAt(position), model.getValue())
    return { suggestions: items.map((item) => { const size = item.replace ?? word.length; return { label: { label: item.name, description: item.detail }, kind: KINDS[item.kind] ?? K.Text, insertText: item.insert ?? item.name, insertTextRules: item.snippet ? SNIPPET : undefined, filterText: item.filter || item.name, range: new monaco.Range(position.lineNumber, position.column - size, position.lineNumber, position.column), command: item.again ? { id: 'editor.action.triggerSuggest', title: '' } : undefined } }) }
  },
})
monaco.languages.registerHoverProvider('kotlin', { provideHover(model, position) {
  const word = model.getWordAtPosition(position)
  if (!word || !ready(model)) return null
  const offset = model.getOffsetAt({ lineNumber: position.lineNumber, column: word.startColumn + 1 })
  const value = studio.evaluate?.(word.word)
  const found = kotlinHover(filesWith(model), pathOf(model), offset)
  const contents = [...(value ? [{ value: `\`\`\`kotlin\n${word.word} = ${value}\n\`\`\`` }] : []), ...(found ? [{ value: `\`\`\`kotlin\n${found.text}\n\`\`\`` }] : []), ...(found?.from ? [{ value: found.from }] : [])]
  return contents.length ? { contents, range: new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn) } : null
} })
monaco.languages.registerSignatureHelpProvider('kotlin', { signatureHelpTriggerCharacters: ['(', ','], provideSignatureHelp(model, position) {
  const found = ready(model) && kotlinSignature(filesWith(model), pathOf(model), model.getOffsetAt(position))
  return found ? { value: { signatures: found.list.map((entry) => ({ label: entry.label, parameters: entry.params.map((label) => ({ label })) })), activeSignature: Math.max(0, found.list.findIndex((entry) => entry.params.length > found.active)), activeParameter: found.active }, dispose() {} } : null
} })
const locate = (entry) => { const model = monaco.editor.getModels().find((item) => item.uri.scheme === 'android' && pathOf(item) === entry.file); if (!model) return null; const start = model.getPositionAt(entry.s); const end = model.getPositionAt(entry.e); return { uri: model.uri, range: new monaco.Range(start.lineNumber, start.column, end.lineNumber, end.column) } }
export const usages = (model, position) => ready(model) ? references(filesWith(model), pathOf(model), model.getOffsetAt(position)) : null
for (const language of ['kotlin', 'xml']) {
  monaco.languages.registerDefinitionProvider(language, { provideDefinition(model, position) { const found = usages(model, position); const own = found?.list.find((entry) => entry.definition); if (own) return locate(own); const word = model.getWordAtPosition(position); if (word && ready(model) && language === 'kotlin' && libraryClass(word.word)) setTimeout(() => studio.open?.({ library: libraryClass(word.word) }), 0); return null } })
  monaco.languages.registerReferenceProvider(language, { provideReferences(model, position) { return (usages(model, position)?.list || []).map(locate).filter(Boolean) } })
  monaco.languages.registerRenameProvider(language, {
    resolveRenameLocation(model, position) { const word = model.getWordAtPosition(position); const found = usages(model, position); return word && found?.list.length ? { range: new monaco.Range(position.lineNumber, word.startColumn, position.lineNumber, word.endColumn), text: found.word } : { range: new monaco.Range(1, 1, 1, 1), text: '', rejectReason: 'Tej nazwy nie można zmienić, bo nie pochodzi z projektu.' } },
    provideRenameEdits(model, position, name) { if (!/^[\p{L}_][\p{L}\p{Nd}_]*$/u.test(name)) return { edits: [], rejectReason: 'Nieprawidłowa nazwa.' }; return { edits: usages(model, position).list.map(locate).filter(Boolean).map((place) => ({ resource: place.uri, versionId: undefined, textEdit: { range: place.range, text: name } })) } },
  })
  monaco.languages.registerCodeActionProvider(language, { provideCodeActions(model, range) {
    if (!ready(model)) return { actions: [], dispose() {} }
    const own = studio.problems.filter((entry) => entry.file === pathOf(model) && entry.line >= range.startLineNumber && entry.line <= range.endLineNumber)
    const actions = own.flatMap((problem) => studio.fixes?.(problem) || []).map((fix) => ({ title: fix.title, kind: 'quickfix', isPreferred: true, command: { id: 'android.fix', title: fix.title, arguments: [fix] } }))
    return { actions, dispose() {} }
  } })
}
monaco.editor.registerCommand('android.fix', (_, fix) => fix.run())
monaco.languages.registerColorProvider('xml', {
  provideDocumentColors(model) { if (model.uri.scheme !== 'android') return []; return [...model.getValue().matchAll(/#([\da-fA-F]{8}|[\da-fA-F]{6})\b/g)].map((match) => { const start = model.getPositionAt(match.index); const hex = match[1].length === 6 ? `FF${match[1]}` : match[1]; const at = (index) => parseInt(hex.slice(index, index + 2), 16) / 255; return { range: new monaco.Range(start.lineNumber, start.column, start.lineNumber, start.column + match[0].length), color: { alpha: at(0), red: at(2), green: at(4), blue: at(6) } } }) },
  provideColorPresentations(_, { color }) { const hex = (value) => Math.round(value * 255).toString(16).padStart(2, '0').toUpperCase(); return [{ label: `#${color.alpha < 1 ? hex(color.alpha) : ''}${hex(color.red)}${hex(color.green)}${hex(color.blue)}` }] },
})
export const formatText = (name, text) => name.endsWith('.xml') ? formatXml(name, text) : /\.kts?$/.test(name) ? formatKotlin(text) : text

const rules = (kw, string, number, comment, tag, attribute, annotation, type) => [{ token: 'keyword', foreground: kw }, { token: 'string', foreground: string }, { token: 'number', foreground: number }, { token: 'comment', foreground: comment }, { token: 'annotation', foreground: annotation }, { token: 'type.identifier', foreground: type }, { token: 'tag.xml', foreground: tag }, { token: 'delimiter.xml', foreground: tag }, { token: 'metatag.xml', foreground: tag }, { token: 'attribute.name.xml', foreground: attribute }, { token: 'attribute.value.xml', foreground: string }, { token: 'metatag.content.xml', foreground: attribute }]
const dark = rules('CF8E6D', '6AAB73', '2AACB8', '7A7E85', 'D5B778', 'BCBEC4', 'B3AE60', 'BCBEC4')
monaco.editor.defineTheme('android-dark', { base: 'vs-dark', inherit: true, rules: dark, colors: { 'editor.background': '#1E1F22', 'editor.foreground': '#BCBEC4', 'editorLineNumber.foreground': '#84888F', 'editor.lineHighlightBackground': '#26282E', 'editor.selectionBackground': '#214283' } })
monaco.editor.defineTheme('android-oled', { base: 'vs-dark', inherit: true, rules: dark, colors: { 'editor.background': '#000000', 'editor.foreground': '#CED0D6', 'editorLineNumber.foreground': '#84888F', 'editor.lineHighlightBackground': '#111214', 'editor.selectionBackground': '#214283' } })
monaco.editor.defineTheme('android-light', { base: 'vs', inherit: true, rules: rules('0033B3', '067D17', '1750EB', '707070', '0033B3', '174AD4', '7A7000', '000000'), colors: { 'editor.background': '#FFFFFF', 'editorLineNumber.foreground': '#686C7B', 'editor.lineHighlightBackground': '#F5F8FE' } })
export { monaco }
