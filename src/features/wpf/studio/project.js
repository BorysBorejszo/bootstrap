// Pliki projektu WPF: szablony, uzupełnianie przed kompilacją i eksport ZIP.
import { attr, isPropertyElement, parseXaml, XMLNS, XMLNS_X } from './xaml.js'

export const APP_FILES = [
  { id: 'app-xaml', name: 'App.xaml', content: '<Application x:Class="WpfCourse.App"\n             xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"\n             xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"\n             StartupUri="MainWindow.xaml">\n    <Application.Resources>\n\n    </Application.Resources>\n</Application>' },
  { id: 'app-cs', name: 'App.xaml.cs', content: 'using System.Windows;\n\nnamespace WpfCourse;\n\npublic partial class App : Application\n{\n}' },
]
export const REQUIRED_IDS = new Set(['app-xaml', 'app-cs', 'main-xaml', 'main-cs'])
const USINGS = 'using System;\nusing System.Windows;\nusing System.Windows.Controls;\n'

export const defaultCode = (name = 'MainWindow') => `${USINGS}\nnamespace WpfCourse;\n\npublic partial class ${name} : Window\n{\n    public ${name}()\n    {\n        InitializeComponent();\n    }\n}`

// Starsze szkice zawierały same metody; kompilator wymaga klasy, więc zachowujemy kod użytkownika i dodajemy otoczkę.
export function normalizeCode(source) {
  if (/\b(class|record|struct)\s+\w+/.test(source)) return source
  const body = source.replace(/^\s*using\s+[^;(]+;\s*$/gm, '').replace(/^\s*namespace\s+[^;{]+;?\s*$/gm, '').replace(/^\/\/ Kod C# dla tego okna\s*$/m, '').trim()
  return body ? defaultCode().replace(/\n}$/, `\n\n${body.split('\n').map((line) => line ? `    ${line}` : '').join('\n')}\n}`) : defaultCode()
}

const className = (name) => name.replace(/\.xaml(\.cs)?$|\.cs$/, '').replace(/[^\w]/g, '_')
export const TEMPLATES = {
  class: { label: 'Klasa', file: 'Klasa1.cs', make: (name) => [{ name, content: `using System;\n\nnamespace WpfCourse;\n\npublic class ${className(name)}\n{\n}` }] },
  window: { label: 'Okno (WPF)', file: 'Okno1.xaml', make: (name) => [{ name, content: `<Window x:Class="WpfCourse.${className(name)}"\n        xmlns="${XMLNS}"\n        xmlns:x="${XMLNS_X}"\n        Title="${className(name)}" Height="300" Width="400">\n    <Grid>\n\n    </Grid>\n</Window>` }, { name: `${name}.cs`, content: defaultCode(className(name)) }] },
  control: { label: 'Kontrolka użytkownika (WPF)', file: 'Kontrolka1.xaml', make: (name) => [{ name, content: `<UserControl x:Class="WpfCourse.${className(name)}"\n             xmlns="${XMLNS}"\n             xmlns:x="${XMLNS_X}"\n             Height="200" Width="300">\n    <Grid>\n\n    </Grid>\n</UserControl>` }, { name: `${name}.cs`, content: defaultCode(className(name)).replace(': Window', ': UserControl') }] },
  viewmodel: { label: 'ViewModel (INotifyPropertyChanged)', file: 'MainViewModel.cs', make: (name) => [{ name, content: `using System.ComponentModel;\nusing System.Runtime.CompilerServices;\n\nnamespace WpfCourse;\n\npublic class ${className(name)} : INotifyPropertyChanged\n{\n    private string tytul = "";\n\n    public string Tytul\n    {\n        get => tytul;\n        set { tytul = value; OnPropertyChanged(); }\n    }\n\n    public event PropertyChangedEventHandler? PropertyChanged;\n\n    private void OnPropertyChanged([CallerMemberName] string? name = null)\n        => PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(name));\n}` }] },
  dictionary: { label: 'Słownik zasobów (WPF)', file: 'Style.xaml', make: (name) => [{ name, content: `<ResourceDictionary xmlns="${XMLNS}"\n                    xmlns:x="${XMLNS_X}">\n\n</ResourceDictionary>` }] },
  enum: { label: 'Wyliczenie', file: 'Rodzaj.cs', make: (name) => [{ name, content: `namespace WpfCourse;\n\npublic enum ${className(name)}\n{\n    Pierwszy,\n    Drugi\n}` }] },
}

// Dopisuje x:Class i przestrzenie nazw w tej samej linii, więc numery linii w błędach kompilatora się zgadzają.
export function prepareForBuild(files) {
  return files.map((file) => {
    if (!file.name.endsWith('.xaml')) return file
    const { root, text, errors } = parseXaml(file.content)
    if (!root || errors.length || root.local === 'ResourceDictionary') return file
    const name = file.name.replace(/\.xaml$/, '')
    const code = files.find((entry) => entry.name === `${file.name}.cs`)?.content || ''
    const namespace = /namespace\s+([\w.]+)/.exec(code)?.[1] || 'WpfCourse'
    const spaces = `${attr(root, 'xmlns') === undefined ? ` xmlns="${XMLNS}"` : ''}${attr(root, 'xmlns:x') === undefined ? ` xmlns:x="${XMLNS_X}"` : ''}`
    const classAttribute = attr(root, 'x:Class') === undefined && code ? ` x:Class="${namespace}.${name}"` : ''
    if (!['Window', 'UserControl', 'Page', 'Application'].includes(root.local) && !isPropertyElement(root) && !root.prefix) return { ...file, content: `<Window${spaces}${classAttribute} Title="${name}" Width="520" Height="360">${text}</Window>` }
    return { ...file, content: text.slice(0, root.nameEnd) + classAttribute + spaces + text.slice(root.nameEnd) }
  })
}

export const projectFile = (framework = 'net8.0-windows') => `<Project Sdk="Microsoft.NET.Sdk">\n\n  <PropertyGroup>\n    <OutputType>WinExe</OutputType>\n    <TargetFramework>${framework}</TargetFramework>\n    <RootNamespace>WpfCourse</RootNamespace>\n    <Nullable>enable</Nullable>\n    <ImplicitUsings>enable</ImplicitUsings>\n    <UseWPF>true</UseWPF>\n  </PropertyGroup>\n\n</Project>\n`

const crcTable = Array.from({ length: 256 }, (_, value) => { let crc = value; for (let bit = 0; bit < 8; bit += 1) crc = crc & 1 ? 0xedb88320 ^ (crc >>> 1) : crc >>> 1; return crc >>> 0 })
function crc32(bytes) { let crc = 0xffffffff; for (const byte of bytes) crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8); return (crc ^ 0xffffffff) >>> 0 }

export function makeZip(entries) {
  const encoder = new TextEncoder()
  const locals = []
  const centrals = []
  let offset = 0
  for (const [fileName, text] of entries) {
    const name = encoder.encode(fileName)
    const content = text instanceof Uint8Array ? text : encoder.encode(text)
    const header = (size, signature, shift) => { const bytes = new Uint8Array(size + name.length); const view = new DataView(bytes.buffer); view.setUint32(0, signature, true); view.setUint16(4, 20, true); if (shift) view.setUint16(6, 20, true); view.setUint16(6 + shift, 0x800, true); view.setUint16(12 + (shift ? 2 : 0), 0x21, true); view.setUint32(14 + shift, crc32(content), true); view.setUint32(18 + shift, content.length, true); view.setUint32(22 + shift, content.length, true); view.setUint16(26 + shift, name.length, true); bytes.set(name, size); return { bytes, view } }
    const local = header(30, 0x04034b50, 0)
    const central = header(46, 0x02014b50, 2)
    central.view.setUint32(42, offset, true)
    locals.push(local.bytes, content)
    centrals.push(central.bytes)
    offset += local.bytes.length + content.length
  }
  const size = centrals.reduce((sum, record) => sum + record.length, 0)
  const end = new Uint8Array(22)
  const view = new DataView(end.buffer)
  view.setUint32(0, 0x06054b50, true); view.setUint16(8, entries.length, true); view.setUint16(10, entries.length, true); view.setUint32(12, size, true); view.setUint32(16, offset, true)
  const records = [...locals, ...centrals, end]
  const output = new Uint8Array(records.reduce((sum, record) => sum + record.length, 0))
  let cursor = 0
  for (const record of records) { output.set(record, cursor); cursor += record.length }
  return output
}

export function download(name, data, type = 'text/plain;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([data], { type }))
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = name
  anchor.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
