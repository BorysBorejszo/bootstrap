// Własny arkusz praktyczny i sprawdzanie pracy wczytanej z dysku.
import test from 'node:test'
import assert from 'node:assert/strict'
import { deflateRawSync } from 'node:zlib'

import { courses } from '../src/courses.js'
import { compose, defaults, isReady, planMinutes, RANDOM, sheetOf } from '../src/features/inf04/customExam.js'
import { timePlan } from '../src/features/inf04/criteria.js'
import { examScore } from '../src/features/inf04/exam.js'
import { codeChecks, collect, decode, findProjects, imageSize, packageChecks, parseCriteria, readZip } from '../src/features/inf04/ownWork.js'
import { completeSharp, inspect, runConsole } from '../src/components/inf04/runWork.js'
import { desktopTasks } from '../src/features/inf04/desktop.js'
import { mobileTasks } from '../src/features/inf04/mobile.js'
import { androidExamTasks } from '../src/features/android/exam.js'
import { STRINGS } from '../src/features/android/studio/project.js'
import { consoleCs } from '../src/features/inf04/consoleCs.js'

const bytes = (text) => new TextEncoder().encode(text)
const source = (name, content) => { const data = typeof content === 'string' ? bytes(content) : content; return { name, size: data.length, read: async () => data } }
// Najprostsze archiwum: nagłówki plików, dane i spis na końcu.
function zip(files) {
  const parts = []; const index = []; let offset = 0
  for (const [name, content] of Object.entries(files)) {
    const data = typeof content === 'string' ? Buffer.from(content) : Buffer.from(content); const packed = deflateRawSync(data); const title = Buffer.from(name)
    const head = Buffer.alloc(30); head.writeUInt32LE(0x04034b50, 0); head.writeUInt16LE(8, 8); head.writeUInt16LE(title.length, 26)
    const entry = Buffer.alloc(46); entry.writeUInt32LE(0x02014b50, 0); entry.writeUInt16LE(8, 10); entry.writeUInt32LE(packed.length, 20); entry.writeUInt32LE(data.length, 24); entry.writeUInt16LE(title.length, 28); entry.writeUInt32LE(offset, 42)
    parts.push(head, title, packed); index.push(entry, title); offset += 30 + title.length + packed.length
  }
  const list = Buffer.concat(index); const end = Buffer.alloc(22); end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(Object.keys(files).length, 10); end.writeUInt32LE(list.length, 12); end.writeUInt32LE(offset, 16)
  return new Uint8Array(Buffer.concat([...parts, list, end]))
}
const png = (width, height) => { const data = Buffer.alloc(32); data.writeUInt32BE(0x89504e47, 0); data.writeUInt32BE(width, 16); data.writeUInt32BE(height, 20); return new Uint8Array(data) }
const HEADER = '# nazwa funkcji: suma\n# opis funkcji: dodaje liczby\n# parametry: a, b\n# zwracany typ i opis: int\n# autor: 12345678901\n'

test('własny arkusz: skład, czas i punkty zgadzają się z wyborem', () => {
  for (const [track, course] of Object.entries(courses)) {
    const item = course.tasks.find((task) => task.custom)
    assert.ok(item, track)
    assert.equal(new Set(item.parts.map((part) => part.id)).size, item.parts.length)
    assert.ok(item.parts.every((part) => part.id.startsWith('arkusz-') && !course.tasks.some((task) => task.id === part.id)))
    const choice = { ...defaults, console: item.groups.console[2].id, tests: RANDOM, app: 'webowa' }
    const sheet = compose(item, choice)
    assert.deepEqual(sheet.parts.map((part) => part.role), ['console', 'tests', 'app'])
    assert.equal(sheet.parts[0].id, item.groups.console[2].id)
    assert.equal(sheet.minutes, 60 + 35 + 80 + 25 + 15)
    const full = sheetOf(item, { sheet })
    assert.equal(full.parts.length, 3)
    const score = examScore(full, {})
    assert.equal(score.parts.at(-1).id, 'documentation')
    assert.ok(score.total > 10)
  }
  const item = courses.python.tasks.find((task) => task.custom)
  const short = compose(item, { ...defaults, documentation: false, minutes: '0' })
  assert.deepEqual([short.parts.length, short.minutes, short.documentation], [1, 0, false])
  assert.ok(examScore(sheetOf(item, { sheet: short }), {}).parts.every((part) => part.id !== 'documentation'))
  assert.equal(planMinutes(defaults), 100)
  assert.ok(isReady(defaults) && !isReady({ ...defaults, console: '' }))
  for (let round = 0; round < 20; round += 1) assert.equal(compose(item, { ...defaults, app: RANDOM }).parts.length, 2)
  assert.equal(timePlan(100, [['a', 60], ['b', 25]]).reduce((sum, part) => sum + part.minutes, 0), 100)
})

test('archiwum w archiwum, polskie znaki i pomijane foldery', async () => {
  const inner = zip({ 'konsola/main.py': 'print("zażółć")\n', 'konsola/__pycache__/main.pyc': 'x' })
  const outer = zip({ '12345678901/konsola/konsola.zip': inner, '12345678901/dokumentacja/egzamin.txt': 'Windows 11, PyCharm, Python' })
  const result = await collect([source('praca.zip', outer), source('web/node_modules/react/index.js', 'x'), source('stare.rar', 'x')])
  assert.deepEqual(result.files.map((file) => file.name), ['praca.zip/12345678901/konsola/konsola.zip/konsola/main.py', 'praca.zip/12345678901/dokumentacja/egzamin.txt'])
  assert.equal(result.files[0].text, 'print("zażółć")\n')
  assert.ok(result.skipped >= 2 && result.problems.length === 1)
  assert.throws(() => readZip(bytes('to nie jest archiwum, tylko zwykły tekst')), /ZIP/)
  assert.equal(decode(new Uint8Array([0xbf, 0xf3, 0xb3, 0x77])), 'żółw')
  assert.deepEqual(imageSize(png(1920, 1080)), [1920, 1080])
})

test('praca: układ folderów, zrzuty i plik egzamin', async () => {
  const good = { '12345678901/konsola/konsola.zip': zip({ 'a.py': 'print(1)' }), '12345678901/dokumentacja/konsola1.png': png(1920, 1080), '12345678901/dokumentacja/web1.png': png(1920, 1080), '12345678901/dokumentacja/egzamin.docx': zip({ 'word/document.xml': '<w:t>Windows 11, Visual Studio Code, JavaScript</w:t>' }) }
  const load = (files) => collect(Object.entries(files).map(([name, content]) => source(name, content)))
  assert.deepEqual(packageChecks(await load(good)).filter((check) => !check.ok), [])
  const bad = packageChecks(await load({ 'Jan Nowak/main.py': 'print(1)', 'Jan Nowak/zrzut.png': png(400, 300), 'Jan Nowak/egzamin.txt': 'Windows 10' }))
  assert.deepEqual(bad.map((check) => check.ok), [false, false, false, false, true, false])
  assert.match(bad.at(-1).message, /środowiska, języka/)
})

test('projekty: rozpoznanie rodzaju i brak powtórzeń z archiwum', async () => {
  const files = [['p/konsola/main.py', 'x = 1'], ['p/konsola/konsola.zip', zip({ 'konsola/main.py': 'x = 1', 'konsola/test_main.py': 'import main' })], ['p/okno/Okno.csproj', '<Project/>'], ['p/okno/MainWindow.xaml', '<Window/>'], ['p/okno/MainWindow.xaml.cs', 'class A {}'], ['p/web/package.json', '{}'], ['p/web/src/App.jsx', 'export default function App() { return <p>a</p> }'], ['p/Kon/Kon.csproj', ''], ['p/Kon/Program.cs', 'class B {}']]
  const projects = findProjects((await collect(files.map(([name, content]) => source(name, content)))).files)
  assert.deepEqual(projects.map((project) => project.type).sort(), ['csharp', 'python', 'react', 'wpf'])
  assert.equal(projects.find((project) => project.type === 'python').files.length, 2)
})

test('uwagi do kodu wskazują konkretne miejsca', () => {
  const check = (text) => codeChecks({ type: 'python', root: '', files: [{ name: 'main.py', text }] })
  assert.deepEqual(check(`${HEADER}def suma(a, b):\n    return a + b\n\ndef main():\n    wynik = suma(1, 2)\n    print(wynik)\n`).filter((entry) => !entry.ok), [])
  const bad = check('licznik = 0\nq = 5\nx1 = 3\ndef dodaj():\n    global licznik\n    licznik += 1\n').filter((entry) => !entry.ok)
  assert.equal(bad.length, 6)
  assert.ok(bad.some((entry) => entry.message.includes('q, x1')))
})

test('kryteria: numeracja i puste wiersze znikają, a treść zostaje', () => {
  assert.deepEqual(parseCriteria('R.1.1 Klasa ma konstruktor\n\n• Metoda zwraca wynik\n2) Okno ma tytuł\nOkno ma tytuł\n5 przycisków w jednym rzędzie'), ['Klasa ma konstruktor', 'Metoda zwraca wynik', 'Okno ma tytuł', '5 przycisków w jednym rzędzie'])
})

const project = (type, files) => ({ type, root: 'p', id: type, files: Object.entries(files).map(([name, text]) => ({ name: `p/${name}`, text })) })
test('wczytane aplikacje WPF, MAUI i Android uruchamiają się, a błędy mają numer wiersza', async () => {
  const [window, page] = [desktopTasks[0], mobileTasks[0]]
  const wpf = await inspect(project('wpf', { 'App.xaml': '<Application/>', 'MainWindow.xaml': window.solution, 'MainWindow.xaml.cs': window.solutionCode }))
  assert.deepEqual(wpf.errors, [])
  assert.equal(wpf.title, 'Paleta barw')
  assert.ok(wpf.controls.some((control) => control.name === 'Czerwony' && control.type === 'Slider'))
  const maui = await inspect(project('maui', { 'MainPage.xaml': page.solution, 'MainPage.xaml.cs': page.solutionCode, 'App.xaml.cs': 'class App {}' }))
  assert.deepEqual(maui.errors, [])
  assert.ok(maui.controls.length > 0)
  const task = androidExamTasks[0]
  const android = await inspect(project('android', Object.fromEntries(Object.entries({ [STRINGS]: task.files?.[STRINGS] || '', ...task.files, ...task.solution }).filter(([, text]) => text).map(([name, text]) => [name, text]))))
  assert.deepEqual(android.errors, [])
  assert.ok(android.controls.length > 0)
  const broken = await inspect(project('wpf', { 'MainWindow.xaml': window.solution, 'MainWindow.xaml.cs': window.solutionCode.replace('InitializeComponent();', 'InitializeComponent();\n    Brak.Text = "a";') }))
  assert.match(broken.errors[0].place, /MainWindow\.xaml\.cs, wiersz \d+/)
})

test('wczytany program C# działa także w zapisie bez klasy Program', async () => {
  const full = await runConsole(project('csharp', { 'Program.cs': consoleCs[0].solution }), 'Program.cs', ['5', '3', '8', '1', '2', '4'])
  assert.ok(full.text.length > 0)
  const short = project('csharp', { 'Program.cs': 'Console.Write("Imię: ");\nstring imie = Console.ReadLine();\nvar osoba = new Osoba(imie);\nConsole.WriteLine(osoba.Opis());\n\nclass Osoba\n{\n    private string imie;\n    public Osoba(string imie) { this.imie = imie; }\n    public string Opis() => $"Cześć, {imie}";\n}\n' })
  const checked = await inspect(short)
  assert.deepEqual(checked.errors, [])
  assert.deepEqual(checked.runnable, ['Program.cs'])
  assert.match((await runConsole(short, 'Program.cs', ['Ola'])).text, /Cześć, Ola/)
  assert.equal(completeSharp('using System;\nnamespace A;\nclass B { }').split('\n').length, 3)
  const endless = await runConsole(project('csharp', { 'Program.cs': 'while (true) { }' }), 'Program.cs', [])
  assert.match(endless.problem, /zbyt długo/)
})

test('projekty z szablonów Visual Studio i Android Studio nie dostają fałszywych błędów', async () => {
  const namespaces = 'xmlns="http://schemas.microsoft.com/dotnet/2021/maui" xmlns:x="http://schemas.microsoft.com/winfx/2009/xaml"'
  const maui = {
    'M/M.csproj': '', 'M/AppShell.xaml': '<Shell/>', 'M/Platforms/Android/MainActivity.cs': 'public class MainActivity : MauiAppCompatActivity { }',
    'M/Resources/Styles/Colors.xaml': '<ResourceDictionary><Color x:Key="Primary">#512BD4</Color></ResourceDictionary>', 'M/Resources/Styles/Styles.xaml': '<ResourceDictionary><Style TargetType="Label" x:Key="Headline" /></ResourceDictionary>',
    'M/MainPage.xaml': `<ContentPage ${namespaces} x:Class="M.MainPage"><VerticalStackLayout><Label x:Name="Opis" Text="Start" TextColor="{StaticResource Primary}" Style="{StaticResource Headline}" /><Button Text="Klik" Clicked="Klik" /></VerticalStackLayout></ContentPage>`,
    'M/MainPage.xaml.cs': 'namespace M;\npublic partial class MainPage : ContentPage\n{\n    public MainPage() { InitializeComponent(); }\n    private void Klik(object? sender, EventArgs e)\n    {\n        Opis.Text = "Koniec";\n        SemanticScreenReader.Announce(Opis.Text);\n    }\n}',
  }
  const ns = 'xmlns:android="http://schemas.android.com/apk/res/android"'
  const main = 'A/app/src/main/'
  const android = {
    [`${main}AndroidManifest.xml`]: `<manifest ${ns}><application android:icon="@mipmap/ic_launcher" android:label="@string/app_name"><activity android:name=".MainActivity" android:exported="true"><intent-filter><action android:name="android.intent.action.MAIN" /><category android:name="android.intent.category.LAUNCHER" /></intent-filter></activity></application></manifest>`,
    [`${main}res/mipmap-anydpi/ic_launcher.xml`]: `<adaptive-icon ${ns}><background android:drawable="@drawable/brak" /></adaptive-icon>`, [`${main}res/drawable/kot.png`]: png(40, 40),
    [`${main}res/layout/activity_main.xml`]: `<LinearLayout ${ns} android:layout_width="match_parent" android:layout_height="match_parent"><ImageView android:id="@+id/obraz" android:layout_width="90dp" android:layout_height="90dp" android:src="@drawable/kot" /></LinearLayout>`,
    [`${main}java/com/example/moja/MainActivity.kt`]: 'package com.example.moja\n\nimport android.os.Bundle\nimport androidx.appcompat.app.AppCompatActivity\n\nclass MainActivity : AppCompatActivity() {\n    override fun onCreate(savedInstanceState: Bundle?) {\n        super.onCreate(savedInstanceState)\n        setContentView(R.layout.activity_main)\n    }\n}',
    'A/app/src/androidTest/java/com/example/moja/ExampleTest.kt': 'import org.junit.Test',
  }
  for (const files of [maui, android]) {
    const projects = findProjects((await collect(Object.entries(files).map(([name, content]) => source(name, content)))).files)
    assert.equal(projects.length, 1)
    const result = await inspect(projects[0])
    assert.deepEqual(result.errors, [])
    assert.equal(result.controls.length, 1)
  }
})
