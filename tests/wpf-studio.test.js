import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { wpfTasks } from '../src/features/wpf/tasks.js'
import { checkApp } from '../src/features/maui/harness.js'
import { wpfLessons } from '../src/features/wpf/lessons.js'
import { analyzeProject } from '../src/features/wpf/studio/analysis.js'
import { Interpreter, CsThrow } from '../src/features/wpf/studio/csharpRuntime.js'
import { csharpCompletions, formatCSharp } from '../src/features/wpf/studio/intellisense.js'
import { defaultCode, normalizeCode, prepareForBuild } from '../src/features/wpf/studio/project.js'
import { WpfRuntime } from '../src/features/wpf/studio/wpfCore.js'
import { applyEdits, attributeEdits, formatXaml, insertEdit, parseXaml, removeEdit } from '../src/features/wpf/studio/xaml.js'
import { parseDiagnostics, rejectReason, validateProject } from '../tools/vite-plugin-wpf.js'

const window = (content, attributes = '') => `<Window x:Class="WpfCourse.MainWindow" xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation" xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"${attributes}>\n    ${content}\n</Window>`
const code = (body, before = '') => `using System;\nusing System.Windows;\nusing System.Windows.Controls;\nusing System.ComponentModel;\nusing System.Collections.ObjectModel;\nnamespace WpfCourse;\n${before}\npublic partial class MainWindow : Window\n{\n${body}\n}`
const project = (xaml, cs) => [{ name: 'MainWindow.xaml', content: xaml }, { name: 'MainWindow.xaml.cs', content: cs }]
const codes = (files) => analyzeProject(files).problems.map((problem) => problem.code)

async function runConsole(source) {
  let output = ''
  const queue = []
  const interp = new Interpreter([{ name: 'Program.cs', content: source }], { output: (message, line) => { output += message + (line ? '\n' : '') }, spawn: (generator, frames) => queue.push({ generator, frames }), timer: (callback, ms) => setTimeout(() => { callback(); pump() }, ms) })
  const run = (thread) => { interp.frames = thread.frames; let value = thread.value; while (true) { const step = thread.generator.next(value); value = undefined; if (step.done) return; if (step.value.y === 'wait') { const { frames } = interp; step.value.task.then(() => queue.push({ generator: thread.generator, frames, value: step.value.task.value })); return } } }
  const pump = () => { while (queue.length) try { run(queue.shift()) } catch (error) { if (!(error instanceof CsThrow)) throw error } }
  queue.push({ generator: interp.callMember(interp.resolveType('Program'), 'Main', [], null), frames: [] })
  pump()
  await new Promise((resolve) => setTimeout(resolve, 150))
  return output
}

// Oczekiwany wydruk pochodzi z tego samego programu uruchomionego w prawdziwym .NET 8 (kultura pl-PL).
test('interpreter C# daje taki sam wynik jak .NET', async () => {
  const fixture = (name) => readFileSync(new URL(`./fixtures/${name}`, import.meta.url), 'utf8').replace(/\r\n/g, '\n')
  assert.equal((await runConsole(fixture('csharp-b.cs.txt'))).trimEnd(), fixture('csharp-b.out.txt').trimEnd())
})

test('parser XAML zgłasza błędy z numerem linii i nie gubi drzewa', () => {
  const broken = parseXaml('<Window>\n  <Grid>\n    <Button Content="a>\n  </Grid>\n</Window>')
  assert.ok(broken.errors.length > 0)
  assert.equal(broken.errors[0].line, 3)
  assert.ok(parseXaml('<A>\n<B/>\n</C>').errors.some((error) => error.line === 3))
  assert.deepEqual(parseXaml('<Window><!-- x --><Grid/></Window>').errors, [])
})

test('edycje projektanta zmieniają tylko potrzebny fragment', () => {
  const text = '<Grid>\n    <!-- uwaga -->\n    <Button   Content="A"\n              Width="10" />\n</Grid>'
  const { root } = parseXaml(text)
  const next = applyEdits(text, attributeEdits(text, root.children[0], { Width: 20, Height: 5 }))
  assert.ok(next.includes('<!-- uwaga -->') && next.includes('<Button   Content="A"\n              Width="20" Height="5" />'))
  assert.equal(applyEdits(text, removeEdit(text, root.children[0])), '<Grid>\n    <!-- uwaga -->\n</Grid>')
  assert.equal(applyEdits('<Grid />', insertEdit('<Grid />', parseXaml('<Grid />').root, '<Button />')), '<Grid>\n    <Button />\n</Grid>')
  assert.equal(formatXaml('<Grid><Button/><TextBlock>a</TextBlock></Grid>'), '<Grid>\n    <Button/>\n    <TextBlock>a</TextBlock>\n</Grid>')
})

test('analiza wykrywa typowe błędy ucznia', () => {
  const found = codes(project(window('<StackPanel Spacing="8"><TextBlock x:Name="Wynik"/><Button Click="Brak_Click"/><Buton/></StackPanel>'), code('void A() { Wynk.Text = "a"; int x = "b"; Wynik.Text = 5; if (x = 3) { } }\nint B(int a) { if (a > 1) return 1; }')))
  for (const expected of ['MC3072', 'MC3074', 'CS1061', 'CS0103', 'CS0029', 'CS0161']) assert.ok(found.includes(expected), `brak ${expected}: ${found}`)
  assert.ok(codes(project(window('<Grid/>'), 'using System.Windows;\npublic partial class MainWindow : Window { void A(Button b) { } }')).includes('CS0246'))
})

test('kod startowy zadań i lekcji WPF nie ma błędów składni', () => {
  for (const item of [...wpfTasks, ...wpfLessons]) {
    const problems = analyzeProject(project(item.code, item.codeBehind || defaultCode())).problems.filter((problem) => problem.severity === 'error' && !(item.id === 'wpf-button-event' && problem.code === 'CS1061'))
    assert.deepEqual(problems.map((problem) => `${problem.code} ${problem.message}`), [], item.id)
  }
})

test('wymagania zadań WPF: kod startowy nie zalicza, a rozwiązanie zalicza i nie ma błędów', () => {
  for (const task of wpfTasks.filter((entry) => !entry.appChecks)) {
    const csharp = task.solutionCode || task.codeBehind
    assert.ok(task.requirements(task.code, task.codeBehind).some(([, ok]) => !ok), `${task.id}: kod startowy zalicza zadanie`)
    assert.deepEqual(task.requirements(task.solution, csharp).filter(([, ok]) => !ok), [], task.id)
    assert.deepEqual(codes(project(task.solution, csharp)), [], task.id)
  }
})

test('małe aplikacje WPF: kod startowy nie zalicza, a rozwiązanie zalicza i nie ma błędów', () => {
  const live = wpfTasks.filter((entry) => entry.appChecks)
  assert.ok(live.length >= 10)
  for (const task of live) {
    assert.ok(checkApp(project(task.code, task.codeBehind), task.appChecks, 'wpf').some((entry) => !entry.ok), `${task.id}: kod startowy zalicza zadanie`)
    assert.deepEqual(checkApp(project(task.solution, task.solutionCode), task.appChecks, 'wpf').filter((entry) => !entry.ok), [], task.id)
    assert.deepEqual(codes(project(task.solution, task.solutionCode)), [], task.id)
    assert.ok(task.strongHint, task.id)
  }
})

test('IsLoaded działa w kodzie okna bez this', () => {
  assert.deepEqual(codes(project(window('<Slider ValueChanged="A"/>'), code('public MainWindow() { InitializeComponent(); }\nvoid A(object sender, RoutedPropertyChangedEventArgs<double> e) { if (!IsLoaded) return; }'))), [])
})

test('zadanie StackPanel można zaliczyć bez Spacing, którego WPF nie ma', () => {
  const task = wpfTasks.find((entry) => entry.id === 'wpf-stackpanel')
  const solved = task.code.replace('<TextBlock Text="Twoje imię" />', '<TextBlock Text="Twoje imię" Margin="0,0,0,8" />').replace('<TextBox />', '<TextBox Width="240" />')
  assert.ok(task.requirements(solved, '').every(([, ok]) => ok))
  assert.deepEqual(codes(project(solved, task.codeBehind)), [])
})

test('starsze szkice code-behind dostają klasę, a ich kod zostaje', () => {
  const next = normalizeCode('private void A_Click(object sender, RoutedEventArgs e)\n{\n    X.Text = "1";\n}')
  assert.match(next, /partial class MainWindow : Window/)
  assert.match(next, /X\.Text = "1";/)
  assert.equal(normalizeCode(next), next)
})

test('aplikacja działa: zdarzenia, wiązania, listy i okno dialogowe', async () => {
  const runtime = new WpfRuntime(project(window('<StackPanel><TextBox x:Name="Pole" Text="{Binding Imie, UpdateSourceTrigger=PropertyChanged}"/><TextBlock x:Name="Echo" Text="{Binding Imie}"/><ListBox x:Name="Lista" ItemsSource="{Binding Osoby}"/><Button x:Name="B" Click="B_Click"/></StackPanel>'), code('    public MainWindow() { InitializeComponent(); DataContext = new Vm(); }\n    void B_Click(object sender, RoutedEventArgs e) { var vm = (Vm)DataContext; vm.Osoby.Add(Pole.Text); if (MessageBox.Show("?", "", MessageBoxButton.YesNo) == MessageBoxResult.Yes) vm.Imie = "tak"; }', 'public class Vm : INotifyPropertyChanged { string i = "a"; public string Imie { get => i; set { i = value; PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(nameof(Imie))); } } public ObservableCollection<string> Osoby { get; } = new(); public event PropertyChangedEventHandler? PropertyChanged; }')))
  assert.deepEqual(runtime.interp.errors, [])
  runtime.start()
  const named = (name) => runtime.windows[0].named.get(name)
  assert.equal(named('Echo').value('Text'), 'a')
  named('Pole').set('Text', 'Ola', 'user')
  assert.equal(named('Echo').value('Text'), 'Ola')
  runtime.click(named('B'))
  assert.deepEqual(runtime.itemsOf(named('Lista')), ['Ola'])
  assert.equal(runtime.dialogs.length, 1)
  runtime.dialogs[0].close('Yes')
  assert.equal(named('Echo').value('Text'), 'tak')
  runtime.close(runtime.windows[0])
  assert.equal(runtime.dead, true)
})

test('debugger zatrzymuje się na punkcie przerwania i przechodzi krokami', () => {
  const cs = code('    public MainWindow()\n    {\n        InitializeComponent();\n        int a = 1;\n        a = Dwa(a);\n        Title = a.ToString();\n    }\n    int Dwa(int x)\n    {\n        return x * 2;\n    }')
  const line = cs.split('\n').findIndex((entry) => entry.includes('a = Dwa(a)')) + 1
  const stops = []
  const runtime = new WpfRuntime(project(window('<Grid/>'), cs), { breakpoints: [{ file: 'MainWindow.xaml.cs', line }], hooks: { pause: (state) => stops.push(state.node.line) } })
  runtime.start()
  assert.deepEqual(stops, [line])
  assert.equal(runtime.evaluate('a + 1', runtime.paused.frame), 2)
  runtime.continue('into')
  assert.equal(stops[1], line + 5)
  runtime.continue('out')
  assert.equal(stops[2], line + 1)
  runtime.continue()
  assert.equal(runtime.windows[0].value('Title'), '2')
  runtime.exit()
})

test('nieobsłużony wyjątek wskazuje wiersz', () => {
  let paused = null
  const runtime = new WpfRuntime(project(window('<Grid/>'), code('    public MainWindow()\n    {\n        InitializeComponent();\n        int.Parse("x");\n    }')), { hooks: { pause: (state) => { paused = state } } })
  runtime.start()
  assert.equal(paused.exception.name, 'FormatException')
  assert.equal(paused.node.line, 13)
  runtime.exit()
})

test('IntelliSense zna kontrolki z XAML i typy zmiennych', () => {
  const cs = code('    void A() { var lista = new System.Collections.Generic.List<string>(); Przycisk.')
  const { project: model } = analyzeProject(project(window('<Button x:Name="Przycisk"/>'), cs))
  assert.ok(csharpCompletions(cs, cs.indexOf('Przycisk.') + 9, model, 'MainWindow.xaml.cs').some((entry) => entry.name === 'Content'))
  assert.equal(formatCSharp('class A\n{\nint x;\n}'), 'class A\n{\n    int x;\n}')
})

test('przygotowanie do kompilacji zachowuje numery linii', () => {
  const [file] = prepareForBuild(project('<Grid>\n<Button/>\n</Grid>', defaultCode()))
  assert.equal(file.content.split('\n').length, 3)
  assert.match(file.content, /^<Window .*x:Class="WpfCourse\.MainWindow"/)
})

test('lokalny serwer .NET odrzuca obce żądania i niebezpieczne nazwy', () => {
  const request = (headers, remoteAddress = '127.0.0.1') => ({ socket: { remoteAddress }, headers: { host: 'localhost:5173', 'x-wpf-studio': '1', ...headers } })
  assert.equal(rejectReason(request({ origin: 'http://localhost:5173' })), '')
  assert.ok(rejectReason(request({ origin: 'https://example.com' })))
  assert.ok(rejectReason(request({ host: 'example.com' })))
  assert.ok(rejectReason(request({ 'x-wpf-studio': undefined })))
  assert.ok(rejectReason(request({}, '192.168.1.5')))
  const files = (name) => ({ id: 'zadanie', files: [{ name, content: '' }] })
  assert.equal(validateProject(files('MainWindow.xaml.cs')), '')
  for (const name of ['../x.cs', 'a\\b.cs', 'Directory.Build.targets', 'x.csproj', 'a/b.cs']) assert.ok(validateProject(files(name)), name)
  assert.ok(validateProject({ ...files('a.cs'), id: '../x' }))
})

test('błędy dotnet build trafiają na listę błędów', () => {
  const [problem] = parseDiagnostics('C:\\tmp\\WpfCourse\\MainWindow.xaml.cs(12,9): error CS0103: Nazwa „x” nie istnieje w bieżącym kontekście [C:\\tmp\\WpfCourse\\WpfCourse_abc_wpftmp.csproj]')
  assert.deepEqual([problem.file, problem.line, problem.column, problem.code, problem.severity], ['MainWindow.xaml.cs', 12, 9, 'CS0103', 'error'])
})
