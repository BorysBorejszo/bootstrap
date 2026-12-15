import React, { useEffect, useMemo, useRef, useState } from 'react'

const BASE_FILES = [
  { id: 'app-xaml', name: 'App.xaml', type: 'xaml', content: '<Application x:Class="WpfCourse.App"\n             xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"\n             xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"\n             StartupUri="MainWindow.xaml">\n    <Application.Resources />\n</Application>' },
  { id: 'app-cs', name: 'App.xaml.cs', type: 'cs', content: 'using System.Windows;\n\nnamespace WpfCourse;\n\npublic partial class App : Application\n{\n}' },
]

// Te pliki mają stałe nazwy w eksportowanym projekcie .NET: można je edytować, ale nie zmieniać nazwy ani usuwać.
const PROJECT_FILE_IDS = ['app-xaml', 'app-cs', 'main-xaml', 'main-cs']
const PROJECT_FILE_NOTE = 'Wymagany plik projektu — nie można zmienić jego nazwy ani go usunąć.'
const isProjectFile = (file) => PROJECT_FILE_IDS.includes(file.id)

const TOOLBOX = {
  'Kontrolki': [
    ['Button', '<Button Content="Nowy przycisk" Margin="8" />'],
    ['TextBlock', '<TextBlock Text="Nowy tekst" Margin="8" />'],
    ['TextBox', '<TextBox Text="Wpisz tekst" Width="180" Margin="8" />'],
    ['CheckBox', '<CheckBox Content="Opcja" Margin="8" />'],
    ['RadioButton', '<RadioButton Content="Wariant" Margin="8" />'],
    ['ComboBox', '<ComboBox Width="180" Margin="8"><ComboBoxItem Content="Element 1" /><ComboBoxItem Content="Element 2" /></ComboBox>'],
    ['ListBox', '<ListBox Width="180" Margin="8"><ListBoxItem Content="Element 1" /><ListBoxItem Content="Element 2" /></ListBox>'],
    ['Slider', '<Slider Minimum="0" Maximum="100" Value="50" Width="180" Margin="8" />'],
    ['ProgressBar', '<ProgressBar Minimum="0" Maximum="100" Value="65" Width="180" Height="16" Margin="8" />'],
  ],
  'Układ': [
    ['Grid', '<Grid Margin="8"><TextBlock Text="Nowy układ" /></Grid>'],
    ['StackPanel', '<StackPanel Orientation="Vertical" Margin="8"><TextBlock Text="Nowa sekcja" /></StackPanel>'],
    ['Border', '<Border Background="#E8E7F5" Padding="12" Margin="8"><TextBlock Text="Panel" /></Border>'],
    ['Canvas', '<Canvas Height="180" Margin="8"><Button Content="Przesuń mnie" Canvas.Left="20" Canvas.Top="20" /></Canvas>'],
    ['DockPanel', '<DockPanel Margin="8"><TextBlock Text="Panel dokowany" /></DockPanel>'],
    ['WrapPanel', '<WrapPanel Margin="8"><Button Content="Element" /></WrapPanel>'],
  ],
}

const COMMON_PROPERTIES = [
  ['Text', 'Tekst'], ['Content', 'Zawartość'], ['x:Name', 'Nazwa'], ['Width', 'Szerokość'],
  ['Height', 'Wysokość'], ['Margin', 'Margines'], ['Padding', 'Wewnętrzny odstęp'],
  ['HorizontalAlignment', 'Wyrównanie poziome'], ['VerticalAlignment', 'Wyrównanie pionowe'],
  ['FontSize', 'Rozmiar czcionki'], ['Foreground', 'Kolor tekstu'], ['Background', 'Tło'],
  ['Grid.Row', 'Wiersz Grid'], ['Grid.Column', 'Kolumna Grid'], ['Click', 'Zdarzenie Click'],
  ['Canvas.Left', 'Pozycja X'], ['Canvas.Top', 'Pozycja Y'],
]

function parseXml(source) {
  try {
    const document = new DOMParser().parseFromString(source, 'application/xml')
    const parserError = document.querySelector('parsererror')
    if (parserError) return { error: 'Błąd składni XML/XAML. Sprawdź cudzysłowy i zamknięcie tagów.' }
    return { document, root: document.documentElement }
  } catch {
    return { error: 'Nie udało się odczytać dokumentu XAML.' }
  }
}

function visibleElementChildren(node) {
  return [...node.children].map((element, index) => ({ element, index }))
    .filter(({ element }) => !element.localName.includes('.') && !['RowDefinitions', 'ColumnDefinitions', 'Resources', 'Triggers'].includes(element.localName))
}

function nodeAtPath(root, path) {
  return path.reduce((node, index) => node?.children?.item(index) || null, root)
}

// Selektor CSS [x:Name] nie działa dla atrybutów z przestrzenią nazw, dlatego szukamy po getAttribute.
function findNamedElement(root, name) {
  if (!root) return null
  return [root, ...root.getElementsByTagName('*')].find((element) => element.getAttribute('x:Name') === name) || null
}

function ensureDesignCanvas(document) {
  const root = document.documentElement
  const layout = root.localName === 'Window' ? root.firstElementChild : null
  if (!layout) return null
  let canvas = [...layout.children].find((child) => child.localName === 'Canvas' && child.getAttribute('x:Name') === 'WpfStudioOverlay')
  if (!canvas) {
    canvas = document.createElementNS(layout.namespaceURI, 'Canvas')
    canvas.setAttributeNS('http://schemas.microsoft.com/winfx/2006/xaml', 'x:Name', 'WpfStudioOverlay')
    layout.appendChild(canvas)
  }
  return { canvas, path: [ [...root.children].indexOf(layout), [...layout.children].indexOf(canvas) ] }
}

function prettyXml(xml) {
  const tokens = xml.match(/<[^>]+>|[^<]+/g) || []
  const lines = []
  let depth = 0
  for (const token of tokens) {
    const trimmed = token.trim()
    if (!trimmed) continue
    const closing = /^<\//.test(trimmed)
    if (closing) depth = Math.max(0, depth - 1)
    lines.push(`${'    '.repeat(depth)}${trimmed}`)
    if (/^<[^!?/][^>]*[^/]?>$/.test(trimmed) && !/\/>$/.test(trimmed)) depth += 1
  }
  return lines.join('\n')
}

function serialize(document) {
  return prettyXml(new XMLSerializer().serializeToString(document))
}

function editNode(source, path, operation) {
  const parsed = parseXml(source)
  if (!parsed.document) return source
  const target = nodeAtPath(parsed.root, path)
  if (!target) return source
  operation(parsed.document, target)
  return serialize(parsed.document)
}

function length(value) {
  if (!value || value === 'Auto' || value === '*') return undefined
  const parsed = Number.parseFloat(value)
  return Number.isFinite(parsed) ? `${parsed}px` : value
}

function margin(value) {
  const parts = (value || '0').split(',').map((part) => length(part.trim()) || '0')
  if (parts.length === 4) return `${parts[1]} ${parts[2]} ${parts[3]} ${parts[0]}`
  return parts[0]
}

function xamlStyle(element) {
  const freelyPositioned = element.hasAttribute('Canvas.Left') || element.hasAttribute('Canvas.Top') || element.parentElement?.localName === 'Canvas'
  const style = {
    position: freelyPositioned ? 'absolute' : undefined,
    left: freelyPositioned ? length(element.getAttribute('Canvas.Left') || '0') : undefined,
    top: freelyPositioned ? length(element.getAttribute('Canvas.Top') || '0') : undefined,
    width: length(element.getAttribute('Width')),
    height: length(element.getAttribute('Height')),
    margin: margin(element.getAttribute('Margin')),
    padding: margin(element.getAttribute('Padding')),
    color: element.getAttribute('Foreground') || undefined,
    background: element.getAttribute('Background') || undefined,
    fontSize: length(element.getAttribute('FontSize')),
    gridRow: element.hasAttribute('Grid.Row') ? Number(element.getAttribute('Grid.Row')) + 1 : undefined,
    gridColumn: element.hasAttribute('Grid.Column') ? Number(element.getAttribute('Grid.Column')) + 1 : undefined,
    justifySelf: ({ Left: 'start', Center: 'center', Right: 'end', Stretch: 'stretch' })[element.getAttribute('HorizontalAlignment')] || undefined,
    alignSelf: ({ Top: 'start', Center: 'center', Bottom: 'end', Stretch: 'stretch' })[element.getAttribute('VerticalAlignment')] || undefined,
  }
  if (element.localName === 'Button' || element.localName === 'TextBox') {
    style.width ||= undefined
  }
  return style
}

function xamlText(element) {
  return element.getAttribute('Text') || element.getAttribute('Content') || ''
}

function csharpHandlerBody(source, handler) {
  if (!handler) return ''
  const escaped = handler.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  const match = new RegExp(`\\b${escaped}\\s*\\([^)]*\\)\\s*\\{`, 'm').exec(source)
  if (!match) return ''
  let depth = 1
  let quote = ''
  let body = ''
  for (let index = match.index + match[0].length; index < source.length; index += 1) {
    const character = source[index]
    if (quote) {
      if (character === '\\') { body += character + (source[index + 1] || ''); index += 1; continue }
      if (character === quote) quote = ''
      body += character
      continue
    }
    if (character === '"' || character === "'") { quote = character; body += character; continue }
    if (character === '{') depth += 1
    if (character === '}' && --depth === 0) return body
    body += character
  }
  return ''
}

function XamlElement({ element, path, selectedPath, onSelect, onDrop, onDragStart, onAction, runtimeText, runtimeProperties }) {
  const tag = element.localName
  const children = visibleElementChildren(element)
  const active = path.join('.') === selectedPath.join('.')
  const common = {
    'data-xaml-path': path.join('.'),
    className: `wpf-design-control ${active ? 'wpf-control-selected' : ''}`,
    style: xamlStyle(element),
    onClick: (event) => { event.stopPropagation(); onSelect(path) },
    onDragOver: (event) => { event.preventDefault(); event.stopPropagation() },
    onDrop: (event) => { event.stopPropagation(); onDrop(event, path, true) },
    onDragStart: (event) => { event.stopPropagation(); event.dataTransfer.setData('application/x-wpf-node', JSON.stringify(path)); onDragStart(path, event, event.currentTarget.getBoundingClientRect()) },
    draggable: tag !== 'Window',
  }
  const renderChildren = () => children.map(({ element: child, index }) => <XamlElement key={`${path.join('.')}-${index}`} element={child} path={[...path, index]} selectedPath={selectedPath} onSelect={onSelect} onDrop={onDrop} onDragStart={onDragStart} onAction={onAction} runtimeText={runtimeText} runtimeProperties={runtimeProperties} />)
  const runtime = runtimeProperties[element.getAttribute('x:Name')] || {}
  const runtimeStyle = runtime.Visibility === 'Collapsed' ? { display: 'none' } : runtime.Visibility === 'Hidden' ? { visibility: 'hidden' } : undefined

  if (tag === 'Window') return <div className="wpf-preview-window" style={{ width: Math.min(Number(element.getAttribute('Width')) || 540, 920), minHeight: Math.min(Number(element.getAttribute('Height')) || 360, 720) }}><div className="wpf-preview-titlebar"><span className="wpf-title-icon">▣</span>{element.getAttribute('Title') || 'Window'}<span className="wpf-title-actions">—　□　×</span></div><div className="wpf-preview-window-body">{renderChildren()}</div></div>
  if (tag === 'Grid') {
    const columns = Math.max(1, element.getElementsByTagNameNS('*', 'ColumnDefinition').length)
    const rows = Math.max(1, element.getElementsByTagNameNS('*', 'RowDefinition').length)
    return <div {...common} className={`${common.className} wpf-grid-container`} style={{ ...common.style, gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`, gridTemplateRows: rows > 1 ? `repeat(${rows}, minmax(38px, auto))` : undefined }}>{renderChildren()}</div>
  }
  if (tag === 'StackPanel' || tag === 'WrapPanel' || tag === 'DockPanel') return <div {...common} className={`${common.className} ${tag === 'StackPanel' && element.getAttribute('Orientation') === 'Horizontal' || tag === 'WrapPanel' ? 'wpf-stack-horizontal' : 'wpf-stack-vertical'}`}>{renderChildren()}</div>
  if (tag === 'Canvas') {
    const overlay = element.getAttribute('x:Name') === 'WpfStudioOverlay'
    return <div {...common} className={`${common.className} ${overlay ? 'wpf-free-canvas' : 'wpf-canvas-control'}`}>{renderChildren()}</div>
  }
  if (tag === 'TextBlock' || tag === 'Label') return <div {...common} style={{ ...common.style, ...runtimeStyle }} className={`${common.className} wpf-text-control`}>{runtimeText[element.getAttribute('x:Name')] ?? (xamlText(element) || renderChildren())}</div>
  if (tag === 'Button') return <button {...common} style={{ ...common.style, ...runtimeStyle }} disabled={runtime.IsEnabled === false} type="button" className={`${common.className} wpf-button-control`} onClick={(event) => { common.onClick(event); onAction(element.getAttribute('Click'), xamlText(element)) }}>{xamlText(element) || 'Button'}</button>
  if (tag === 'TextBox') return <input {...common} style={{ ...common.style, ...runtimeStyle }} disabled={runtime.IsEnabled === false} className={`${common.className} wpf-input-control`} value={runtime.Text ?? element.getAttribute('Text') ?? ''} onChange={(event) => onAction(element.getAttribute('TextChanged'), xamlText(element), { Text: event.target.value, name: element.getAttribute('x:Name') })} placeholder={element.getAttribute('ToolTip') || ''} readOnly={element.getAttribute('IsReadOnly') === 'True'} />
  if (tag === 'CheckBox' || tag === 'RadioButton') return <label {...common} style={{ ...common.style, ...runtimeStyle }} className={`${common.className} wpf-check-control`}><input type={tag === 'CheckBox' ? 'checkbox' : 'radio'} checked={runtime.IsChecked ?? element.getAttribute('IsChecked') === 'True'} onChange={(event) => onAction(event.target.checked ? element.getAttribute('Checked') : element.getAttribute('Unchecked'), xamlText(element), { IsChecked: event.target.checked, name: element.getAttribute('x:Name') })} />{xamlText(element) || tag}</label>
  if (tag === 'ComboBox' || tag === 'ListBox') return <select {...common} style={{ ...common.style, ...runtimeStyle }} disabled={runtime.IsEnabled === false} className={`${common.className} wpf-input-control`} size={tag === 'ListBox' ? Math.min(Math.max(children.length, 2), 5) : undefined} onChange={(event) => onAction(element.getAttribute('SelectionChanged'), xamlText(element), { SelectedIndex: event.target.selectedIndex, name: element.getAttribute('x:Name') })}>{children.map(({ element: child, index }) => <option key={index}>{xamlText(child) || `Element ${index + 1}`}</option>)}</select>
  if (tag === 'ComboBoxItem' || tag === 'ListBoxItem') return null
  if (tag === 'Border') return <div {...common} className={`${common.className} wpf-border-control`}>{renderChildren()}</div>
  if (tag === 'Slider') return <input {...common} style={{ ...common.style, ...runtimeStyle }} className={`${common.className} wpf-slider-control`} type="range" min={element.getAttribute('Minimum') || 0} max={element.getAttribute('Maximum') || 100} value={runtime.Value ?? element.getAttribute('Value') ?? 50} onChange={(event) => onAction(element.getAttribute('ValueChanged'), xamlText(element), { Value: Number(event.target.value), name: element.getAttribute('x:Name') })} />
  if (tag === 'ProgressBar') return <progress {...common} className={`${common.className} wpf-progress-control`} max={element.getAttribute('Maximum') || 100} value={element.getAttribute('Value') || 0} />
  return <div {...common} className={`${common.className} wpf-unsupported-control`}><span>{`<${tag}>`}</span>{renderChildren()}</div>
}

function makeToolElement(document, type) {
  const snippet = Object.values(TOOLBOX).flat().find(([name]) => name === type)?.[1]
  if (!snippet) return null
  const parsed = parseXml(`<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation">${snippet}</Window>`)
  return parsed.document?.documentElement.children.item(0) || null
}

function makeToolboxDragPreview(type) {
  const toolDocument = parseXml(`<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation">${Object.values(TOOLBOX).flat().find(([name]) => name === type)?.[1] || ''}</Window>`).document
  const source = toolDocument?.documentElement.firstElementChild
  if (!source) return null
  const label = xamlText(source) || type
  const preview = document.createElement('div')
  preview.className = 'wpf-drag-preview-host'
  Object.assign(preview.style, { position: 'fixed', left: '-10000px', top: '-10000px', width: 'max-content', padding: '4px', background: '#fafafa', color: '#24242b' })

  const tagClass = {
    Button: 'wpf-button-control', TextBlock: 'wpf-text-control', TextBox: 'wpf-input-control',
    CheckBox: 'wpf-check-control', RadioButton: 'wpf-check-control', ComboBox: 'wpf-input-control',
    ListBox: 'wpf-input-control', Slider: 'wpf-slider-control', ProgressBar: 'wpf-progress-control',
    Grid: 'wpf-grid-container', StackPanel: source.getAttribute('Orientation') === 'Horizontal' ? 'wpf-stack-horizontal' : 'wpf-stack-vertical',
    WrapPanel: 'wpf-stack-horizontal', DockPanel: 'wpf-stack-vertical', Border: 'wpf-border-control', Canvas: 'wpf-canvas-control',
  }[type] || 'wpf-unsupported-control'
  let control
  if (type === 'Button') {
    control = document.createElement('button'); control.type = 'button'; control.textContent = label
  } else if (type === 'TextBlock') {
    control = document.createElement('div'); control.textContent = label
  } else if (type === 'TextBox') {
    control = document.createElement('input'); control.value = source.getAttribute('Text') || 'Wpisz tekst'
  } else if (type === 'CheckBox' || type === 'RadioButton') {
    control = document.createElement('label')
    const input = document.createElement('input'); input.type = type === 'CheckBox' ? 'checkbox' : 'radio'
    control.append(input, document.createTextNode(label))
  } else if (type === 'ComboBox' || type === 'ListBox') {
    control = document.createElement('select')
    if (type === 'ListBox') control.size = 2
    for (const optionText of ['Element 1', 'Element 2']) { const option = document.createElement('option'); option.textContent = optionText; control.append(option) }
  } else if (type === 'Slider') {
    control = document.createElement('input'); control.type = 'range'; control.value = '50'
  } else if (type === 'ProgressBar') {
    control = document.createElement('progress'); control.max = 100; control.value = 65
  } else {
    control = document.createElement('div')
    if (type === 'Border') control.textContent = 'Panel'
    else if (['Grid', 'StackPanel', 'WrapPanel', 'DockPanel', 'Canvas'].includes(type)) {
      const child = visibleElementChildren(source)[0]?.element
      if (child) {
        const childPreview = document.createElement('div')
        childPreview.className = `wpf-design-control ${child.localName === 'Button' ? 'wpf-button-control' : 'wpf-text-control'}`
        childPreview.textContent = xamlText(child) || child.localName
        Object.assign(childPreview.style, xamlStyle(child))
        control.append(childPreview)
      }
    } else control.textContent = `<${type}>`
  }
  control.className = `wpf-design-control ${tagClass}`
  Object.assign(control.style, xamlStyle(source))
  preview.append(control)
  document.body.append(preview)
  return preview
}

function elementIsContainer(element) {
  return ['Grid', 'StackPanel', 'Canvas', 'Border', 'DockPanel', 'WrapPanel', 'Window'].includes(element?.localName)
}

function downloadText(fileName, text) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = fileName
  anchor.click()
  URL.revokeObjectURL(url)
}

const crcTable = Array.from({ length: 256 }, (_, value) => {
  let crc = value
  for (let bit = 0; bit < 8; bit += 1) crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1
  return crc >>> 0
})

function crc32(bytes) {
  let crc = 0xffffffff
  for (const byte of bytes) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

function makeZip(entries) {
  const encoder = new TextEncoder()
  const localRecords = []
  const centralRecords = []
  let offset = 0
  for (const [fileName, text] of entries) {
    const name = encoder.encode(fileName)
    const content = encoder.encode(text)
    const checksum = crc32(content)
    const local = new Uint8Array(30 + name.length + content.length)
    const localView = new DataView(local.buffer)
    localView.setUint32(0, 0x04034b50, true); localView.setUint16(4, 20, true); localView.setUint16(8, 0, true)
    localView.setUint16(12, 0x21, true); localView.setUint32(14, checksum, true); localView.setUint32(18, content.length, true)
    localView.setUint32(22, content.length, true); localView.setUint16(26, name.length, true)
    local.set(name, 30); local.set(content, 30 + name.length)
    localRecords.push(local)

    const central = new Uint8Array(46 + name.length)
    const centralView = new DataView(central.buffer)
    centralView.setUint32(0, 0x02014b50, true); centralView.setUint16(4, 20, true); centralView.setUint16(6, 20, true)
    centralView.setUint16(12, 0x21, true); centralView.setUint32(16, checksum, true); centralView.setUint32(20, content.length, true)
    centralView.setUint32(24, content.length, true); centralView.setUint16(28, name.length, true); centralView.setUint32(42, offset, true)
    central.set(name, 46); centralRecords.push(central)
    offset += local.length
  }
  const centralSize = centralRecords.reduce((sum, record) => sum + record.length, 0)
  const end = new Uint8Array(22)
  const endView = new DataView(end.buffer)
  endView.setUint32(0, 0x06054b50, true); endView.setUint16(8, entries.length, true); endView.setUint16(10, entries.length, true)
  endView.setUint32(12, centralSize, true); endView.setUint32(16, offset, true)
  const output = new Uint8Array(offset + centralSize + end.length)
  let cursor = 0
  for (const record of [...localRecords, ...centralRecords, end]) { output.set(record, cursor); cursor += record.length }
  return output
}

function readFiles(key, defaults) {
  try {
    const stored = JSON.parse(localStorage.getItem(key) || 'null')
    return Array.isArray(stored) ? stored : defaults
  } catch { return defaults }
}

function CodeEditor({ label, value, onChange }) {
  const numbers = value.split('\n').map((_, index) => index + 1)
  const textarea = useRef(null)
  return <div className="wpf-code-surface"><div className="wpf-code-gutter" aria-hidden="true">{numbers.map((number) => <span key={number}>{number}</span>)}</div><textarea ref={textarea} aria-label={label} spellCheck="false" value={value} onChange={(event) => onChange(event.target.value)} onScroll={(event) => { if (event.currentTarget.previousSibling) event.currentTarget.previousSibling.scrollTop = event.currentTarget.scrollTop }} /></div>
}

export default function WpfStudio({ item, mode, xaml, onXamlChange }) {
  const [codeBehind, setCodeBehind] = useState(() => {
    try { return localStorage.getItem(`wpf-codebehind-${item.id}`) || item.codeBehind || '// Kod C# dla tego okna\n' } catch { return item.codeBehind || '// Kod C# dla tego okna\n' }
  })
  const [files, setFiles] = useState(() => readFiles(`wpf-studio-files-${item.id}`, []))
  const [activeFileId, setActiveFileId] = useState('main-xaml')
  const [openFiles, setOpenFiles] = useState(['main-xaml'])
  const [selectedPath, setSelectedPath] = useState([])
  const [runtimeText, setRuntimeText] = useState({})
  const [runtimeProperties, setRuntimeProperties] = useState({})
  const [consoleLines, setConsoleLines] = useState(['WPF Studio gotowe. Edytuj XAML lub przeciągnij kontrolkę z Toolboxa.'])
  const [consoleOpen, setConsoleOpen] = useState(true)
  const [runStatus, setRunStatus] = useState('Zapisano lokalnie')
  const [expanded, setExpanded] = useState({ files: true, Kontrolki: true, Układ: true })
  const [dialog, setDialog] = useState(null)
  const [newFileName, setNewFileName] = useState('NowyWidok.xaml')
  const [treeMenu, setTreeMenu] = useState(null)
  const [search, setSearch] = useState('')
  const [showOutput, setShowOutput] = useState('Konsola')
  const lastDraggedPath = useRef(null)
  const dragOffset = useRef({ x: 0, y: 0 })
  const saveTimer = useRef(null)
  const parsed = useMemo(() => parseXml(xaml), [xaml])
  const selectedNode = parsed.root ? nodeAtPath(parsed.root, selectedPath) : null
  const selectedName = selectedNode?.getAttribute('x:Name') || ''
  const baseFiles = BASE_FILES.map((file) => files.find((entry) => entry.id === file.id) || file)
  const extraFiles = files.filter((file) => !BASE_FILES.some((entry) => entry.id === file.id))
  const fileList = [
    ...baseFiles,
    { id: 'main-xaml', name: 'MainWindow.xaml', type: 'xaml', content: xaml },
    { id: 'main-cs', name: 'MainWindow.xaml.cs', type: 'cs', content: codeBehind },
    ...extraFiles,
  ]
  const activeFile = fileList.find((file) => file.id === activeFileId) || fileList[2]
  const propertyChoices = {
    HorizontalAlignment: ['Left', 'Center', 'Right', 'Stretch'],
    VerticalAlignment: ['Top', 'Center', 'Bottom', 'Stretch'],
    Orientation: ['Vertical', 'Horizontal'],
    'Grid.Row': ['0', '1', '2', '3'],
    'Grid.Column': ['0', '1', '2', '3'],
  }

  useEffect(() => {
    try { setCodeBehind(localStorage.getItem(`wpf-codebehind-${item.id}`) || item.codeBehind || '// Kod C# dla tego okna\n') } catch { setCodeBehind(item.codeBehind || '// Kod C# dla tego okna\n') }
    setActiveFileId('main-xaml')
    setOpenFiles(['main-xaml'])
    setSelectedPath([])
    setRuntimeText({})
    setRuntimeProperties({})
    setConsoleLines(['WPF Studio gotowe. Edytuj XAML lub przeciągnij kontrolkę z Toolboxa.'])
    setFiles(readFiles(`wpf-studio-files-${item.id}`, []))
  }, [item.id, item.codeBehind])

  useEffect(() => {
    setRunStatus('Zapisywanie…')
    window.clearTimeout(saveTimer.current)
    saveTimer.current = window.setTimeout(() => {
      try {
        localStorage.setItem(`wpf-studio-files-${item.id}`, JSON.stringify(files))
        localStorage.setItem(`wpf-codebehind-${item.id}`, codeBehind)
        setRunStatus('Zapisano lokalnie')
      } catch { setRunStatus('Nie można zapisać w tej przeglądarce') }
    }, 350)
    return () => window.clearTimeout(saveTimer.current)
  }, [files, codeBehind, item.id])

  function contentOf(file) {
    if (file.id === 'main-xaml') return xaml
    if (file.id === 'main-cs') return codeBehind
    return file.content
  }

  function setContent(file, next) {
    if (file.id === 'main-xaml') onXamlChange(next)
    else if (file.id === 'main-cs') setCodeBehind(next)
    else setFiles((current) => current.some((entry) => entry.id === file.id)
      ? current.map((entry) => entry.id === file.id ? { ...entry, content: next } : entry)
      : [...current, { id: file.id, name: file.name, type: file.type, content: next }])
  }

  function editProperty(name, value) {
    onXamlChange(editNode(xaml, selectedPath, (document, node) => {
      if (value === '') node.removeAttribute(name)
      else if (name === 'x:Name') node.setAttributeNS('http://schemas.microsoft.com/winfx/2006/xaml', name, value)
      else node.setAttribute(name, value)
    }))
  }

  function addElement(type, targetPath = selectedPath, dropEvent = null) {
    if (!parsed.document || !parsed.root) return
    const document = parseXml(xaml).document
    if (!document) return
    const root = document.documentElement
    const target = nodeAtPath(root, targetPath)
    const designCanvas = dropEvent ? ensureDesignCanvas(document) : null
    const destination = designCanvas?.canvas || (target?.localName === 'Window' ? target.firstElementChild || target : elementIsContainer(target) ? target : target?.parentElement || root.firstElementChild || root)
    const destinationPath = designCanvas?.path || (target?.localName === 'Window' && target.firstElementChild ? [...targetPath, 0] : elementIsContainer(target) ? targetPath : targetPath.slice(0, -1))
    const newNode = makeToolElement(document, type)
    if (!newNode) return
    const imported = document.importNode(newNode, true)
    if (destination.localName === 'Canvas') {
      const coordinatePath = designCanvas?.path.slice(0, 1) || destinationPath
      const bounds = dropEvent && window.document.querySelector(`[data-xaml-path="${coordinatePath.join('.')}"]`)?.getBoundingClientRect()
      const left = bounds ? Math.max(0, Math.round(dropEvent.clientX - bounds.left - dragOffset.current.x)) : destination.children.length * 22 + 16
      const top = bounds ? Math.max(0, Math.round(dropEvent.clientY - bounds.top - dragOffset.current.y)) : destination.children.length * 22 + 16
      imported.setAttribute('Canvas.Left', String(left))
      imported.setAttribute('Canvas.Top', String(top))
    }
    destination.appendChild(imported)
    const updated = serialize(document)
    const childIndex = [...destination.children].indexOf(imported)
    setSelectedPath([...destinationPath, childIndex])
    onXamlChange(updated)
    setConsoleLines((current) => [`Dodano ${type} do ${destination.localName}.`, ...current].slice(0, 80))
  }

  function moveElement(event, targetPath, freePlace = false) {
    event.preventDefault()
    const draggedControl = event.dataTransfer.getData('application/x-wpf-control')
    if (draggedControl) { addElement(draggedControl, targetPath, event); return }
    const sourcePath = (() => { try { return JSON.parse(event.dataTransfer.getData('application/x-wpf-node')) } catch { return lastDraggedPath.current } })()
    if (!sourcePath || !parsed.document || sourcePath.length === 0 || sourcePath.join('.') === targetPath.join('.')) return
    const document = parseXml(xaml).document
    const root = document?.documentElement
    const source = root && nodeAtPath(root, sourcePath)
    const target = root && nodeAtPath(root, targetPath)
    if (!source || !target || source === root || source.contains(target)) return
    const designCanvas = ensureDesignCanvas(document)
    const destination = designCanvas?.canvas || (elementIsContainer(target) ? target : target.parentElement)
    if (!destination || source === destination || source.contains(destination)) return
    const destinationPath = designCanvas?.path || (elementIsContainer(target) ? targetPath : targetPath.slice(0, -1))
    source.remove()
    if (destination.localName === 'Canvas') {
      const coordinatePath = designCanvas?.path.slice(0, 1) || destinationPath
      const bounds = window.document.querySelector(`[data-xaml-path="${coordinatePath.join('.')}"]`)?.getBoundingClientRect()
      if (bounds) {
        source.setAttribute('Canvas.Left', String(Math.max(0, Math.round(event.clientX - bounds.left - dragOffset.current.x))))
        source.setAttribute('Canvas.Top', String(Math.max(0, Math.round(event.clientY - bounds.top - dragOffset.current.y))))
      }
    } else if (destination.localName === 'Grid') {
      const bounds = window.document.querySelector(`[data-xaml-path="${destinationPath.join('.')}"]`)?.getBoundingClientRect()
      const columns = [...destination.children].filter((child) => child.localName === 'ColumnDefinition').length || 1
      const rows = [...destination.children].filter((child) => child.localName === 'RowDefinition').length || 1
      if (bounds?.width && bounds?.height) {
        source.setAttribute('Grid.Column', String(Math.min(columns - 1, Math.floor((event.clientX - bounds.left) / (bounds.width / columns)))))
        source.setAttribute('Grid.Row', String(Math.min(rows - 1, Math.floor((event.clientY - bounds.top) / (bounds.height / rows)))))
      }
    } else if (destination.localName !== 'Canvas') {
      source.removeAttribute('Canvas.Left')
      source.removeAttribute('Canvas.Top')
    }
    destination.appendChild(source)
    const newPath = [...destinationPath, [...destination.children].indexOf(source)]
    setSelectedPath(newPath)
    onXamlChange(serialize(document))
    setConsoleLines((current) => [`Przeniesiono <${source.localName}> do ${destination.localName}.`, ...current].slice(0, 80))
  }

  function dropDesignSurface(event) {
    if (event.dataTransfer.getData('application/x-wpf-node')) {
      moveElement(event, [], true)
      return
    }
    const type = event.dataTransfer.getData('application/x-wpf-control')
    if (type) addElement(type, selectedPath, event)
  }

  function addFile() {
    const name = newFileName.trim()
    if (!name || fileList.some((file) => file.name.toLowerCase() === name.toLowerCase())) {
      setConsoleLines((current) => ['Podaj nieużywaną nazwę pliku.', ...current])
      return
    }
    const extension = name.split('.').at(-1).toLowerCase()
    const type = extension === 'xaml' ? 'xaml' : extension === 'cs' ? 'cs' : 'text'
    const template = type === 'xaml' ? '<UserControl xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation">\n    <Grid />\n</UserControl>' : type === 'cs' ? 'namespace WpfCourse;\n\npublic class NewClass\n{\n}' : ''
    const file = { id: `extra-${Date.now()}`, name, type, content: template }
    setFiles((current) => [...current, file])
    openFile(file.id)
    setDialog(null)
    setNewFileName('NowyWidok.xaml')
  }

  function openFile(id) {
    setActiveFileId(id)
    setOpenFiles((current) => current.includes(id) ? current : [...current, id])
  }

  function closeFile(id) {
    const rest = openFiles.filter((entry) => entry !== id)
    setOpenFiles(rest.length ? rest : ['main-xaml'])
    if (activeFileId === id) setActiveFileId(rest.at(-1) || 'main-xaml')
  }

  function renameFile(file) {
    const name = window.prompt('Nowa nazwa pliku:', file.name)
    if (!name?.trim() || fileList.some((entry) => entry.id !== file.id && entry.name.toLowerCase() === name.trim().toLowerCase())) return
    setFiles((current) => current.map((entry) => entry.id === file.id ? { ...entry, name: name.trim() } : entry))
  }

  function deleteFile(file) {
    if (!window.confirm(`Usunąć plik ${file.name} z projektu?`)) return
    setFiles((current) => current.filter((entry) => entry.id !== file.id))
    closeFile(file.id)
  }

  function runPreview() {
    if (parsed.error) {
      setShowOutput('Problemy')
      setConsoleLines((current) => [`BŁĄD XAML: ${parsed.error}`, ...current].slice(0, 80))
      return
    }
    setRuntimeText({})
    setRuntimeProperties({})
    setShowOutput('Konsola')
    setConsoleLines((current) => ['Podgląd uruchomiony. Zdarzenia C# obsługują przypisania Text, IsEnabled, Visibility, IsChecked, SelectedIndex i Value oraz MessageBox.Show/Console.WriteLine. Pełna kompilacja jest dostępna po eksporcie projektu .NET.', ...current].slice(0, 80))
  }

  function handleAction(handler, label, eventValue = null) {
    if (eventValue?.name) setRuntimeProperties((current) => ({ ...current, [eventValue.name]: { ...current[eventValue.name], ...Object.fromEntries(Object.entries(eventValue).filter(([key]) => key !== 'name')) } }))
    if (!handler) {
      if (!eventValue) setConsoleLines((current) => [`Kliknięto ${label || 'kontrolkę'}. Brak przypisanego zdarzenia.`, ...current].slice(0, 80))
      return
    }
    const body = csharpHandlerBody(codeBehind, handler)
    if (!body) {
      setConsoleLines((current) => [`Nie znaleziono metody C# ${handler}.`, ...current].slice(0, 80))
      return
    }
    const statements = body.replace(/\/\/[^\n]*/g, '').split(';').map((line) => line.trim()).filter(Boolean)
    const logs = []
    const assignedTexts = {}
    for (const statement of statements) {
      const message = statement.match(/MessageBox\.Show\s*\(\s*"((?:\\.|[^"])*)"/)
      if (message) { logs.push(`MessageBox: ${message[1].replace(/\\"/g, '"')}`); continue }
      const output = statement.match(/Console\.WriteLine\s*\(\s*"((?:\\.|[^"])*)"\s*\)/)
      if (output) { logs.push(output[1]); continue }
      const assignment = statement.match(/(?:this\.)?([A-Za-z_]\w*)\.(Text|IsEnabled|Visibility|IsChecked|SelectedIndex|Value)\s*=\s*(.+)$/)
      if (!assignment) continue
      const [, name, property, expression] = assignment
      const literal = expression.trim().match(/^(?:@)?"((?:\\.|[^"])*)"$/)
      const ref = expression.trim().match(/^(?:this\.)?([A-Za-z_]\w*)\.(Text|IsChecked|SelectedIndex|Value)$/)
      let value = literal ? literal[1].replace(/\\"/g, '"').replace(/\\n/g, '\n')
        : ref ? (ref[2] === 'Text' && assignedTexts[ref[1]] !== undefined ? assignedTexts[ref[1]] : eventValue?.name === ref[1] && eventValue[ref[2]] !== undefined ? eventValue[ref[2]] : runtimeProperties[ref[1]]?.[ref[2]] ?? (ref[2] === 'Text' ? findNamedElement(parsed.root, ref[1])?.getAttribute('Text') ?? '' : undefined))
          : expression.trim() === 'true' ? true : expression.trim() === 'false' ? false
            : expression.trim().match(/^Visibility\.(Visible|Hidden|Collapsed)$/)?.[1]
              ?? (Number.isFinite(Number(expression.trim())) && expression.trim() !== '' ? Number(expression.trim()) : undefined)
      if (value === undefined) { logs.push(`Podgląd nie obsługuje jeszcze wyrażenia: ${expression.trim()}`); continue }
      const nextValue = property === 'Text' ? String(value) : value
      if (property === 'Text') {
        assignedTexts[name] = nextValue
        setRuntimeText((current) => ({ ...current, [name]: nextValue }))
      }
      setRuntimeProperties((current) => ({ ...current, [name]: { ...current[name], [property]: nextValue } }))
      logs.push(`Ustawiono ${name}.${property} = ${String(value)}`)
    }
    setConsoleLines((current) => [`Wykonano ${handler} w podglądzie.${logs.length ? ` ${logs.join(' · ')}` : ''}`, ...current].slice(0, 80))
  }

  function exportFile() {
    const file = activeFile
    downloadText(file.name, contentOf(file))
  }

  function exportProject() {
    const projectDoc = parseXml(xaml).document
    if (!projectDoc) { setConsoleLines((current) => ['Najpierw popraw składnię XAML, aby wyeksportować projekt.', ...current]); return }
    const root = projectDoc.documentElement
    if (!root.hasAttribute('xmlns:x')) root.setAttribute('xmlns:x', 'http://schemas.microsoft.com/winfx/2006/xaml')
    root.setAttributeNS('http://schemas.microsoft.com/winfx/2006/xaml', 'x:Class', 'WpfCourse.MainWindow')
    let windowCode = codeBehind
    if (!/\bclass\s+MainWindow\b/.test(windowCode)) {
      const body = windowCode.replace(/^\s*using\s+[^;]+;\s*$/gm, '').replace(/^\s*namespace\s+[^;{]+;?\s*$/gm, '').trim()
      windowCode = `using System.Windows;\n\nnamespace WpfCourse;\n\npublic partial class MainWindow : Window\n{\n    public MainWindow() => InitializeComponent();\n${body ? `${body.split('\n').map((line) => `    ${line}`).join('\n')}\n` : ''}}`
    }
    const [app, appCs] = baseFiles.map((file) => file.content)
    const csproj = `<Project Sdk="Microsoft.NET.Sdk">\n  <PropertyGroup>\n    <OutputType>WinExe</OutputType>\n    <TargetFramework>net8.0-windows</TargetFramework>\n    <UseWPF>true</UseWPF>\n    <Nullable>enable</Nullable>\n    <ImplicitUsings>enable</ImplicitUsings>\n  </PropertyGroup>\n</Project>`
    const extra = extraFiles.map((file) => [file.name, file.content])
    const entries = [
      ['WpfCourse/WpfCourse.csproj', csproj],
      ['WpfCourse/App.xaml', app],
      ['WpfCourse/App.xaml.cs', appCs],
      ['WpfCourse/MainWindow.xaml', serialize(projectDoc)],
      ['WpfCourse/MainWindow.xaml.cs', windowCode],
      ...extra.map(([name, content]) => [`WpfCourse/${name}`, content]),
    ]
    const bytes = makeZip(entries)
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/zip' }))
    const anchor = document.createElement('a'); anchor.href = url; anchor.download = 'WpfCourse.zip'; anchor.click(); URL.revokeObjectURL(url)
    setConsoleLines((current) => [`Wyeksportowano ${entries.length} plików projektu .NET WPF.`, ...current])
  }

  function renderFileTree(file, indent = 0) {
    return <div className="wpf-tree-entry" key={file.id} style={{ paddingLeft: 10 + indent * 14 }} onContextMenu={(event) => { event.preventDefault(); setTreeMenu({ file, x: event.clientX, y: event.clientY }) }}>
      <button className={`wpf-tree-file ${activeFileId === file.id ? 'wpf-tree-file-active' : ''}`} onClick={() => openFile(file.id)}><span className={`wpf-file-badge wpf-file-${file.type}`}>{file.type === 'xaml' ? 'X' : file.type === 'cs' ? 'C#' : '◇'}</span>{file.name}</button>
    </div>
  }

  const shownToolbox = Object.fromEntries(Object.entries(TOOLBOX).map(([group, entries]) => [group, entries.filter(([name]) => name.toLowerCase().includes(search.toLowerCase()))]))
  const propertyKeys = selectedNode ? COMMON_PROPERTIES.filter(([name]) => {
    if (name === 'Text') return ['TextBlock', 'TextBox', 'Label'].includes(selectedNode.localName) || selectedNode.hasAttribute('Text')
    if (name === 'Content') return ['Button', 'CheckBox', 'RadioButton', 'ComboBoxItem', 'ListBoxItem'].includes(selectedNode.localName) || selectedNode.hasAttribute('Content')
    if (name === 'Click') return ['Button', 'MenuItem'].includes(selectedNode.localName)
    if (name.startsWith('Grid.')) return selectedNode.hasAttribute(name) || selectedNode.parentElement?.localName === 'Grid'
    if (name.startsWith('Canvas.')) return selectedNode.hasAttribute(name) || selectedNode.parentElement?.localName === 'Canvas'
    return true
  }) : []

  return <section className="wpf-studio" aria-label="WPF Studio — projektant i edytor">
    <header className="wpf-studio-toolbar"><div className="wpf-studio-brand"><span>▣</span><strong>WPF Studio</strong><small>Projekt WpfCourse</small></div><div className="wpf-studio-actions"><span className="wpf-save-state"><i />{runStatus}</span><button type="button" onClick={exportFile}>⇩ Plik</button><button type="button" onClick={exportProject}>⇩ Projekt .NET</button><button type="button" className="wpf-studio-run" onClick={runPreview}>▶ Odśwież podgląd</button><button type="button" aria-label="Nowy plik" onClick={() => setDialog('new-file')}>＋ Nowy plik</button></div></header>
    <div className="wpf-studio-body">
      <aside className="wpf-studio-left">
        <div className="wpf-studio-section-title"><span>EKSPLOATATOR ROZWIĄZAŃ</span><button aria-label="Nowy plik" onClick={() => setDialog('new-file')}>＋</button></div>
        <div className="wpf-solution-node">⌄　Solution 'WpfCourse'</div><div className="wpf-project-node">⌄　WpfCourse</div><div className="wpf-dependency-node">›　Dependencies</div>
        {baseFiles.map((file) => renderFileTree(file, 1))}{renderFileTree({ id: 'main-xaml', name: 'MainWindow.xaml', type: 'xaml' }, 1)}{renderFileTree({ id: 'main-cs', name: 'MainWindow.xaml.cs', type: 'cs' }, 2)}{extraFiles.map((file) => renderFileTree(file, 1))}
        <div className="wpf-left-separator" />
        <div className="wpf-studio-section-title"><span>TOOLBOX</span><span>⌕</span></div><input className="wpf-toolbox-search" aria-label="Szukaj kontrolki" placeholder="Szukaj…" value={search} onChange={(event) => setSearch(event.target.value)} />
        {Object.entries(shownToolbox).map(([group, entries]) => <section key={group} className="wpf-toolbox-group"><button className="wpf-toolbox-heading" onClick={() => setExpanded((current) => ({ ...current, [group]: !current[group] }))}>{expanded[group] ? '⌄' : '›'}　{group}</button>{expanded[group] && entries.map(([name, snippet]) => <button key={name} draggable className="wpf-toolbox-control" onClick={() => addElement(name)} onDragStart={(event) => {
          event.dataTransfer.setData('application/x-wpf-control', name)
          dragOffset.current = { x: 12, y: 12 }
          const ghost = makeToolboxDragPreview(name)
          if (ghost) {
            event.dataTransfer.setDragImage(ghost, dragOffset.current.x, dragOffset.current.y)
            window.setTimeout(() => ghost.remove(), 1000)
          }
        }} title="Kliknij lub przeciągnij do projektanta"><span>{name === 'TextBlock' ? 'T' : name === 'Button' ? '▣' : name === 'Grid' ? '▦' : '◇'}</span>{name}<small>{snippet.slice(1).split(/[\s/>]/)[0]}</small></button>)}</section>)}
      </aside>
      <main className="wpf-studio-center">
        <div className="wpf-design-tabs"><div className="wpf-design-file"><span>X</span>{mode === 'tasks' ? 'MainWindow.xaml' : 'Przyklad.xaml'}<i>●</i></div><div className="wpf-view-switch"><button className="wpf-view-current">Projektant</button><button onClick={() => openFile('main-xaml')}>XAML</button></div></div>
        <div className="wpf-design-caption"><strong>Projektant WPF</strong><span>Przeciągnij i upuść kontrolkę w dowolnym miejscu okna</span><button type="button" onClick={() => setSelectedPath([])}>Okno</button></div>
        <div className="wpf-design-surface" onDragOver={(event) => event.preventDefault()} onDrop={dropDesignSurface}>
          {parsed.error ? <div className="wpf-xml-error"><strong>Błąd w pliku XAML</strong><span>{parsed.error}</span></div> : parsed.root?.localName !== 'Window' ? <div className="wpf-xml-error"><strong>Projektant obsługuje Window</strong><span>Edytuj ten plik jako kod albo otwórz MainWindow.xaml.</span></div> : <XamlElement element={parsed.root} path={[]} selectedPath={selectedPath} onSelect={setSelectedPath} onDrop={moveElement} onDragStart={(path, event, bounds) => { lastDraggedPath.current = path; dragOffset.current = { x: event.clientX - bounds.left, y: event.clientY - bounds.top } }} onAction={handleAction} runtimeText={runtimeText} runtimeProperties={runtimeProperties} />}
        </div>
        <section className={`wpf-build-console ${consoleOpen ? 'wpf-console-open' : ''}`}>
          <div className="wpf-console-heading"><div><button onClick={() => setConsoleOpen((open) => !open)}>{consoleOpen ? '⌄' : '›'}　OUTPUT</button>{['Konsola', 'Problemy', 'Terminal'].map((tab) => <button key={tab} className={showOutput === tab ? 'wpf-console-tab-active' : ''} onClick={() => { setShowOutput(tab); setConsoleOpen(true) }}>{tab}</button>)}</div><button aria-label="Wyczyść wyjście" onClick={() => setConsoleLines([])}>⌫</button></div>
          {consoleOpen && <div className="wpf-console-content" role="log">{showOutput === 'Problemy' && parsed.error ? <div className="wpf-console-error">XAML　{parsed.error}</div> : showOutput === 'Terminal' ? <div>WPF Studio preview console — .NET runtime is not attached.</div> : consoleLines.map((line, index) => <div key={`${index}-${line}`} className={line.startsWith('BŁĄD') ? 'wpf-console-error' : ''}>{line}</div>)}</div>}
        </section>
        <footer className="wpf-studio-status"><span>▣ Ready</span><span>{activeFile?.type.toUpperCase()}　UTF-8　LF</span><span>{parsed.error ? 'XAML parse error' : 'Podgląd edukacyjny — bez kompilatora .NET'}</span></footer>
      </main>
      <aside className="wpf-studio-right">
        <div className="wpf-right-panel wpf-properties-panel"><div className="wpf-studio-section-title"><span>WŁAŚCIWOŚCI</span><span>{selectedNode?.localName || 'Window'}</span></div>{selectedNode && <><div className="wpf-selected-control"><span>◇</span><strong>{selectedNode.localName}</strong><small>{selectedName || 'Element'}</small></div><div className="wpf-properties-list">{propertyKeys.map(([name, label]) => <label key={name}><span>{label}</span>{propertyChoices[name] ? <select aria-label={label} value={selectedNode.getAttribute(name) || (name.includes('Alignment') ? 'Stretch' : '0')} onChange={(event) => editProperty(name, event.target.value)}>{propertyChoices[name].map((value) => <option key={value}>{value}</option>)}</select> : <input aria-label={label} value={selectedNode.getAttribute(name) || ''} onChange={(event) => editProperty(name, event.target.value)} />}</label>)}</div><button type="button" className="wpf-delete-control" disabled={!selectedPath.length} onClick={() => {
          const document = parseXml(xaml).document
          const node = document && nodeAtPath(document.documentElement, selectedPath)
          if (!node?.parentElement) return
          node.remove(); onXamlChange(serialize(document)); setSelectedPath(selectedPath.slice(0, -1))
        }}>Usuń zaznaczoną kontrolkę</button></>}</div>
        <div className="wpf-right-panel wpf-editor-panel"><div className="wpf-editor-tabs">{openFiles.map((id) => { const file = fileList.find((entry) => entry.id === id); if (!file) return null; return <button key={id} className={activeFileId === id ? 'wpf-editor-tab-active' : ''} onClick={() => setActiveFileId(id)}><span>{file.type === 'xaml' ? 'X' : file.type === 'cs' ? 'C#' : '◇'}</span>{file.name}<i role="button" aria-label={`Zamknij ${file.name}`} onClick={(event) => { event.stopPropagation(); closeFile(id) }}>×</i></button> })}</div><div className="wpf-editor-actions"><span>{activeFile?.name}{activeFile?.type === 'cs' ? ' · Podgląd: podstawowe akcje WPF; pełny C# po eksporcie .NET' : ''}</span><div><button title="Undo" onClick={() => setConsoleLines((current) => ['Cofanie zmian jest dostępne skrótem Ctrl+Z w edytorze.', ...current])}>↶</button><button title="Pobierz plik" onClick={exportFile}>⇩</button><button title="Usuń plik" disabled={!activeFileId.startsWith('extra-')} onClick={() => { const file = fileList.find((entry) => entry.id === activeFileId); if (file) deleteFile(file) }}>⌫</button></div></div>
          <CodeEditor label={`Edytor ${activeFile?.name || 'XAML'}`} value={contentOf(activeFile || fileList[2])} onChange={(value) => setContent(activeFile || fileList[2], value)} />
        </div>
      </aside>
    </div>
    {treeMenu && <div className="wpf-tree-context" style={{ left: treeMenu.x, top: treeMenu.y }} onMouseLeave={() => setTreeMenu(null)}><button disabled={isProjectFile(treeMenu.file)} title={isProjectFile(treeMenu.file) ? PROJECT_FILE_NOTE : undefined} onClick={() => { renameFile(treeMenu.file); setTreeMenu(null) }}>Zmień nazwę</button><button disabled={isProjectFile(treeMenu.file)} title={isProjectFile(treeMenu.file) ? PROJECT_FILE_NOTE : undefined} onClick={() => { deleteFile(treeMenu.file); setTreeMenu(null) }}>Usuń</button></div>}
    {dialog === 'new-file' && <div className="wpf-modal-backdrop" role="presentation" onClick={() => setDialog(null)}><form className="wpf-new-file-dialog" role="dialog" aria-modal="true" aria-label="Nowy plik" onSubmit={(event) => { event.preventDefault(); addFile() }} onClick={(event) => event.stopPropagation()}><h2>Dodaj plik do projektu</h2><label>Nazwa pliku<input autoFocus value={newFileName} onChange={(event) => setNewFileName(event.target.value)} placeholder="Widok.xaml lub Model.cs" /></label><small>Obsługiwane typy: .xaml, .cs i zwykły plik tekstowy.</small><div><button type="button" onClick={() => setDialog(null)}>Anuluj</button><button type="submit">Utwórz plik</button></div></form></div>}
  </section>
}
