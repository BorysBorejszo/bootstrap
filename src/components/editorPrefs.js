// Wielkość czcionki wspólna dla wszystkich edytorów. Każdy kurs ma własną wielkość podstawową, a ustawienie ją przesuwa.
export const FONT_SIZES = [[-1, 'Mała'], [0, 'Zwykła'], [2, 'Duża'], [5, 'Bardzo duża']]
let shift = 0
let monaco = null
const base = new WeakMap()

function apply(editor) {
  if (!base.has(editor)) { const { EditorOption: option } = monaco.editor; base.set(editor, [editor.getOption(option.fontSize), editor.getOption(option.lineHeight)]) }
  const [fontSize, lineHeight] = base.get(editor)
  editor.updateOptions({ fontSize: fontSize + shift, lineHeight: Math.round(lineHeight * (fontSize + shift) / fontSize) })
}
export function setEditorFont(value) {
  const next = FONT_SIZES.some(([size]) => size === value) ? value : 0
  if (next === shift) return
  shift = next
  monaco?.editor.getEditors().forEach(apply)
}
// Wywołuje każdy moduł, który wczytuje Monaco; edytor jest wspólny, więc nasłuch zakładamy raz.
export function connectEditors(api) {
  if (monaco) return
  monaco = api
  monaco.editor.onDidCreateEditor((editor) => { queueMicrotask(() => { if (shift && editor.getContainerDomNode()?.isConnected) apply(editor) }) })
}
