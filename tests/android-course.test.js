// Kurs Android: zadania, lekcje, język, analiza kodu, układy i debugger. Wszystko działa bez przeglądarki.
import test from 'node:test'
import assert from 'node:assert/strict'

import { androidTasks } from '../src/features/android/tasks.js'
import { androidLessons, androidStudyCategories } from '../src/features/android/lessons.js'
import { examAndroid } from '../src/features/android/exam.js'
import { checkApp, launch } from '../src/features/android/harness.js'
import { LAYOUT, MAIN, STRINGS, activity, asList, exportFiles, linear, onCreate, starterFiles, strings } from '../src/features/android/studio/project.js'
import { addImport, analyze, withImports } from '../src/features/android/studio/analysis.js'
import { parseKotlin } from '../src/features/android/studio/kotlinParser.js'
import { Interpreter, Scope } from '../src/features/android/studio/kotlinRuntime.js'
import { format, flt, dbl, realText } from '../src/features/android/studio/values.js'
import { AndroidApp, DEVICES, virtualClock } from '../src/features/android/studio/androidCore.js'
import { Debugger } from '../src/features/android/studio/debugger.js'
import { DesignHost, Draft, ViewMap, autoConnect, clearConstraints, connect, disconnect, forgetTargets, insertEdit, insertView, moveTo, setAttributes } from '../src/features/android/studio/designModel.js'
import { Scene, arrange, convertToConstraint } from '../src/features/android/studio/arrange.js'
import { formatXml } from '../src/features/android/studio/formatXml.js'
import { PALETTE, allAttributes, commonAttributes } from '../src/features/android/studio/layoutInfo.js'
import { parseXml } from '../src/features/android/studio/resources.js'
import { applyEdits, nodeAt } from '../src/features/wpf/studio/xaml.js'

const problemsOf = (files) => analyze(asList(files)).problems

for (const task of [...androidTasks, examAndroid]) {
  test(`${task.id}: kod startowy nie zalicza, a rozwiązanie zalicza`, () => {
    const start = starterFiles(task)
    const done = { ...start, ...task.solution }
    assert.ok(task.task && task.hint && task.strongHint && task.appChecks.length >= 3)
    assert.deepEqual(problemsOf(start).filter((entry) => entry.severity === 'error'), [], 'kod startowy ma błędy')
    assert.deepEqual(problemsOf(done), [], 'rozwiązanie ma uwagi')
    assert.ok(checkApp(asList(start), task.appChecks).some((entry) => !entry.ok), 'kod startowy zalicza zadanie')
    assert.deepEqual(checkApp(asList(done), task.appChecks).filter((entry) => !entry.ok), [])
  })
}

test('lekcje nie mają błędów i uruchamiają się', () => {
  for (const lesson of androidLessons) {
    assert.ok(androidStudyCategories.some((entry) => entry.id === lesson.category), lesson.id)
    assert.ok(lesson.steps.length >= 3, lesson.id)
    const files = starterFiles(lesson)
    assert.deepEqual(problemsOf(files), [], lesson.id)
    assert.equal(launch(asList(files)).screen(), 'MainActivity', lesson.id)
  }
  const open = (id) => launch(asList(starterFiles(androidLessons.find((lesson) => lesson.id === id))))
  assert.equal(open('android-lesson-lifecycle').click('dodaj').click('dodaj').rotate().text('licznik').split('\n')[0], 'Kliknięcia: 2')
  assert.equal(open('android-lesson-intent').write('liczba', '7').click('dalej').screen(), 'WynikActivity')
})

function run(body, top = '') {
  const { file, errors } = parseKotlin(`${top}\nfun main() {\n${body}\n}`)
  assert.deepEqual(errors, [])
  let out = ''
  const rt = new Interpreter([file], { print: (text) => { out += text }, trace: (error) => { throw error } })
  rt.sync(rt.callNamed({ fn: { k: 'name', name: 'main' }, args: [], typeArgs: [] }, new Scope(null, null)))
  return out.trimEnd().split('\n')
}

test('język: liczby, kolekcje i klasy działają jak w Kotlinie', () => {
  assert.deepEqual(run('println(7 / 2); println(7.0 / 2); println(-7 % 3); println(2147483647 + 1); println(5L * 3); println(\'a\' + 1); println(\'c\' - \'a\'); println(1e10); println(0.1 + 0.2)'), ['3', '3.5', '-1', '-2147483648', '15', 'b', '2', '1.0E10', '0.30000000000000004'])
  assert.deepEqual(run('val o = Osoba("Jan"); println(o); println(o.copy(wiek = 5)); println(o == Osoba("Jan", 18)); val (i, w) = o; println("$i-$w")', 'data class Osoba(val imie: String, var wiek: Int = 18)'), ['Osoba(imie=Jan, wiek=18)', 'Osoba(imie=Jan, wiek=5)', 'true', 'Jan-18'])
  assert.deepEqual(run('val l = listOf(5, 3, 8, 1); println(l.sorted()); println(l.filter { it > 2 }.map { it * 1.5 }); println(l.groupBy { it % 2 == 0 }); println(l.joinToString("; ", "[", "]") { "<$it>" }); println(l.average())'), ['[1, 3, 5, 8]', '[7.5, 4.5, 12.0]', '{false=[5, 3, 1], true=[8]}', '[<5>; <3>; <8>; <1>]', '4.25'])
  assert.deepEqual(run('println(opis(Ok(3)) + opis(Blad)); try { dziel(1, 0) } catch (e: ArithmeticException) { println(e.message) } finally { println("koniec") }', 'sealed class Wynik\ndata class Ok(val v: Int) : Wynik()\nobject Blad : Wynik()\nfun opis(w: Wynik) = when (w) { is Ok -> "ok ${w.v} "\n Blad -> "blad" }\nfun dziel(a: Int, b: Int) = a / b'), ['ok 3 blad', 'divide by zero', 'koniec'])
  assert.deepEqual(run('outer@ for (a in 1..3) for (c in 1..3) { if (c == 2) continue@outer; if (a == 3) break@outer; println("$a$c") }\nvar s = 0; for (x in 10 downTo 1 step 3) s += x; println(s)'), ['11', '21', '22'])
})

test('zapis liczb zgadza się z wynikami programu w Javie', () => {
  for (const [value, text] of [[100, '100.0'], [12345678.9, '1.23456789E7'], [0.00001, '1.0E-5'], [0.001, '0.001'], [100 / 3, '33.333333333333336']]) assert.equal(realText(dbl(value)), text)
  assert.equal(realText(flt(2769647.233046323)), '2769647.2')
  assert.equal(realText(flt(0.1)), '0.1')
  const text = (pattern, ...args) => format(pattern, args, String)
  assert.equal(text('%.2f', dbl(12.345)), '12.35')
  assert.equal(text('%.0f', dbl(2.5)), '3')
  assert.equal(text('%,.2f', dbl(1234567.891)), '1,234,567.89')
  assert.equal(text('%05d|%-4d|%x|%+d', 42, 7, 255, 3), '00042|7   |ff|+3')
})

const inside = (body) => problemsOf({ ...starterFiles({ code: '', files: { [LAYOUT]: linear('<TextView\n    android:id="@+id/t"\n    android:layout_width="wrap_content"\n    android:layout_height="wrap_content" />\n\n<EditText\n    android:id="@+id/e"\n    android:layout_width="match_parent"\n    android:layout_height="wrap_content" />') } }), [MAIN]: withImports([{ name: MAIN, content: activity([], onCreate(`val t = findViewById<TextView>(R.id.t)\nval e = findViewById<EditText>(R.id.e)\nval p = 5\n${body}`)) }])[0].content }).filter((entry) => entry.severity === 'error')
test('analiza zgłasza błędy kompilacji i nie czepia się poprawnego kodu', () => {
  for (const body of ['val x: Int = "a"', 'p = 6', 'e.text = "a"', 't.text = 5', 'val s: String = null', 'nieMa()', 'if (p) {}', 'val d: Double = 5', 'listOf(1).add(2)', 'val w = when (p) { 1 -> "a" }', 'findViewById<Button>(R.id.brak)', 't.visibility = true', 'Toast.makeText("a", 1)', 'startActivity(Intent(this, Nowa::class.java))']) assert.ok(inside(body).length, body)
  for (const body of ['t.text = e.text', 'val x = e.text.toString().toIntOrNull() ?: 0\nt.text = "${x + 1}"', 't.setOnClickListener { it.visibility = View.GONE }', 'e.doAfterTextChanged { t.text = it.toString() }', 'Toast.makeText(this, "a", Toast.LENGTH_SHORT).show()', 'val c = compareBy<String> { it.length }\nt.text = listOf("a").sortedWith(c).first()', 't.postDelayed({ t.text = "x" }, 500)', 't.apply { text = "a"; textSize = 20f }']) assert.deepEqual(inside(body), [], body)
  const code = activity([], onCreate('val b: Button? = null'))
  assert.equal(addImport(code, 'android.widget.Button').text.trim(), 'import android.widget.Button')
})

test('błędy w plikach XML wskazują zasób i plik', () => {
  const files = { ...starterFiles({ code: activity([], onCreate()) }), [LAYOUT]: linear('<TextView\n    android:layout_width="wrap_content"\n    android:layout_height="wrap_content"\n    android:text="@string/brak" />\n<Buton\n    android:layout_width="wrap_content"\n    android:layout_height="wrap_content" />') }
  const messages = problemsOf(files).map((entry) => `${entry.file.split('/').pop()}: ${entry.message}`).join('\n')
  assert.match(messages, /activity_main\.xml: .*brak/)
  assert.match(messages, /activity_main\.xml: .*Buton/)
})

test('wyjątek zatrzymuje aplikację i wskazuje wiersz', () => {
  const app = launch(asList({ ...starterFiles({ code: withImports([{ name: MAIN, content: activity([], onCreate('findViewById<TextView>(R.id.t).setOnClickListener {\n    val lista = listOf(1)\n    println(lista[3])\n}')) }])[0].content }), [LAYOUT]: linear('<TextView\n    android:id="@+id/t"\n    android:layout_width="100dp"\n    android:layout_height="50dp" />') }))
  assert.throws(() => app.click('t'))
  assert.match(app.logs.map((entry) => entry.message).join('\n'), /FATAL EXCEPTION[\s\S]*IndexOutOfBoundsException[\s\S]*MainActivity\.kt:\d+/)
})

test('nieskończona pętla nie zawiesza sprawdzania', () => {
  const [result] = checkApp(asList(starterFiles({ code: activity([], onCreate('while (true) { }')) })), [['a', () => true]])
  assert.equal(result.ok, false)
  assert.ok(result.message)
})

test('debugger zatrzymuje się w wierszu, pokazuje zmienne i wznawia program', () => {
  const code = activity(['android.util.Log'], onCreate('var suma = 0\nfor (i in 1..3) {\n    suma += i\n}\nLog.d("Test", "suma $suma")'))
  const line = code.split('\n').findIndex((entry) => entry.includes('suma += i')) + 1
  const states = []
  const logs = []
  const clock = virtualClock()
  const app = new AndroidApp(asList(starterFiles({ code })), { device: DEVICES[0], clock, debug: new Debugger([{ file: 'MainActivity.kt', line, condition: 'i == 2' }]), hooks: { log: (entry) => logs.push(entry), paused: (state) => { if (state) states.push(state) } } })
  app.start()
  clock.advance(1000)
  assert.equal(states.length, 1)
  assert.equal(states[0].line, line)
  const frame = [...states[0].frames].reverse()[0]
  assert.equal(states[0].rt.evaluate('suma * 10', frame), 10)
  app.resume('continue')
  clock.advance(1000)
  assert.ok(logs.some((entry) => entry.message === 'suma 6'))
})

test('projektant wstawia każdy widok z palety do obu rodzajów układu', () => {
  for (const item of PALETTE.flatMap((group) => group.items)) {
    if (item.tag === 'include') continue
    const text = linear('<TextView\n    android:id="@+id/a"\n    android:layout_width="wrap_content"\n    android:layout_height="wrap_content" />')
    const next = applyEdits(text, insertView(text, parseXml(text).root, item).edits)
    const { root, errors } = parseXml(next)
    assert.deepEqual(errors, [], item.tag)
    assert.equal(root.children.length, 2, item.tag)
    const lines = next.split('\n')
    const at = lines.findLastIndex((line) => line.startsWith(`    <${item.tag}`))
    assert.match(lines[at + 1], /^ {8}(android|style)/, `${item.tag}: złe wcięcie`)
  }
  const text = linear('<LinearLayout\n    android:id="@+id/w" />')
  const [inner] = parseXml(text).root.children
  assert.match(applyEdits(text, insertEdit(text, inner, '<Button\n    android:id="@+id/b" />')), /\n {8}<Button\n {12}android:id="@\+id\/b" \/>\n {4}<\/LinearLayout>/)
})

test('eksport zawiera pliki Gradle, kod i zasoby', () => {
  const names = exportFiles(asList(starterFiles({ code: activity([], onCreate()), files: { [STRINGS]: strings({ a: 'b' }) } }))).map(([name]) => name)
  for (const name of ['settings.gradle.kts', 'build.gradle.kts', 'app/build.gradle.kts', MAIN, LAYOUT, STRINGS, 'app/src/main/AndroidManifest.xml']) assert.ok(names.includes(`MojaAplikacja/${name}`), name)
})

test('formatowanie XML nie zmienia poprawnych plików i naprawia wcięcia', () => {
  for (const task of androidTasks) for (const [name, content] of Object.entries({ ...starterFiles(task), ...task.solution })) if (name.endsWith('.xml')) assert.equal(formatXml(name, content).replace(/\n\n/g, '\n'), `${content.trimEnd()}\n`.replace(/\n{2,}/g, '\n'), `${task.id} ${name}`)
  assert.equal(formatXml(LAYOUT, '<LinearLayout android:id="@+id/a"  android:orientation="vertical">\n<TextView\n          android:text="x > y"\n  android:textSize="2sp"/>\n  </LinearLayout>'), '<LinearLayout\n    android:id="@+id/a"\n    android:orientation="vertical">\n    <TextView\n        android:text="x > y"\n        android:textSize="2sp" />\n</LinearLayout>\n')
  assert.equal(formatXml(STRINGS, '<resources>\n<string name="a">Ala  <b>ma</b> kota</string>\n</resources>'), '<resources>\n    <string name="a">Ala  <b>ma</b> kota</string>\n</resources>\n')
})

// Uruchamia treść onCreate z układem: TextView t i Button b.
function demo(body, { top = '', members = '', files = {} } = {}) {
  const code = `package com.example.aplikacja\n\n${top}\nclass MainActivity : AppCompatActivity() {\n${members}\n    override fun onCreate(savedInstanceState: Bundle?) {\n        super.onCreate(savedInstanceState)\n        setContentView(R.layout.activity_main)\n        val t = findViewById<TextView>(R.id.t)\n${body}\n    }\n}\n`
  const list = withImports(asList({ ...starterFiles({ code }), [LAYOUT]: linear('<TextView\n    android:id="@+id/t"\n    android:layout_width="match_parent"\n    android:layout_height="wrap_content" />\n<Button\n    android:id="@+id/b"\n    android:layout_width="wrap_content"\n    android:layout_height="wrap_content" />\n<GridLayout\n    android:id="@+id/g"\n    android:layout_width="match_parent"\n    android:layout_height="wrap_content" />'), ...files }))
  assert.deepEqual(analyze(list).problems.filter((entry) => entry.severity === 'error').map((entry) => entry.message), [])
  return launch(list)
}
test('daty java.time liczą się jak w Javie', () => {
  const app = demo('val d = LocalDate.of(2025, 3, 9)\nval f = DateTimeFormatter.ofPattern("dd.MM.yyyy")\nt.text = listOf(d.plusDays(30).format(f), d.dayOfWeek, d.plusMonths(-13), ChronoUnit.DAYS.between(d, LocalDate.parse("24.12.2025", f)), Period.between(d, LocalDate.of(2027, 1, 1)), LocalTime.of(23, 50).plusMinutes(15), LocalDate.of(2024, 1, 31).plusMonths(1), try { LocalDate.parse("2025-02-30"); "ok" } catch (e: DateTimeParseException) { "zła" }).joinToString()')
  assert.equal(app.text('t'), '08.04.2025, SUNDAY, 2024-02-09, 290, P1Y9M23D, 00:05, 2024-02-29, zła')
})
test('Timer, ustawienia aktywności, format z Locale i nazwy z pakietem', () => {
  const timer = demo('var n = 0\nval z = timer(period = 1000) { n++; runOnUiThread { t.text = "$n" } }\nTimer().schedule(2500) { z.cancel() }', { top: 'import kotlin.concurrent.schedule' })
  assert.equal(timer.wait(1500).text('t'), '2')
  assert.equal(timer.wait(9000).text('t'), '3')
  assert.equal(demo('val p = getPreferences(MODE_PRIVATE)\np.edit { putInt("a", 5) }\nt.text = "%.1f".format(Locale.GERMANY, 2.5) + p.getInt("a", 0) + kotlin.math.sqrt(16.0) + (java.util.Date().time > 0)').text('t'), '2,554.0true')
  assert.equal(demo('val n: String? = null\nt.text = n').text('t'), '')
})
test('viewModels() w metodzie i ListAdapter', () => {
  const files = { 'app/src/main/java/com/example/aplikacja/Model.kt': 'package com.example.aplikacja\n\nimport androidx.lifecycle.MutableLiveData\nimport androidx.lifecycle.ViewModel\n\nclass Model : ViewModel() {\n    val stan = MutableLiveData(0)\n}\n' }
  const app = demo('val m: Model by viewModels()\nm.stan.observe(this) { t.text = "$it" }\nfindViewById<Button>(R.id.b).setOnClickListener { m.stan.value = m.stan.value!! + 1 }', { files })
  assert.equal(app.click('b').click('b').rotate().text('t'), '2')
})
test('przyciski dodawane do GridLayout trafiają do właściwych komórek', () => {
  const app = demo('val g = findViewById<GridLayout>(R.id.g)\ng.columnCount = 3\nfor (i in 0 until 9) {\n    val b = Button(this)\n    b.text = "$i"\n    b.layoutParams = GridLayout.LayoutParams(GridLayout.spec(i / 3), GridLayout.spec(i % 3, 1f)).apply { width = 0 }\n    g.addView(b)\n}')
  const boxes = app.find('g').n.children.map((view) => view.n.box)
  assert.ok(boxes[4].x > boxes[3].x && boxes[4].y > boxes[1].y && Math.abs(boxes[4].w - boxes[5].w) < 2)
})
test('brak biblioteki w symulacji jest nazwany wprost', () => {
  const messages = inside('val db = openOrCreateDatabase("a", 0, null)\nsupportFragmentManager.beginTransaction()').map((entry) => entry.message).join('\n')
  assert.match(messages, /nie obsługuje baz danych/)
  assert.match(messages, /nie obsługuje fragmentów/)
})

const NS = 'xmlns:android="http://schemas.android.com/apk/res/android" xmlns:app="http://schemas.android.com/apk/res-auto" xmlns:tools="http://schemas.android.com/tools"'
const BOX = (tag, inner = '', more = '') => `<${tag} ${NS} android:layout_width="match_parent" android:layout_height="match_parent"${more}>\n${inner}\n</${tag}>\n`
const CONSTRAINT = 'androidx.constraintlayout.widget.ConstraintLayout'
const paletteItem = (title) => PALETTE.flatMap((group) => group.items).find((item) => item.title === title)
const projectFiles = (text) => Object.entries({ ...starterFiles(androidTasks[0]), [LAYOUT]: text }).map(([name, content]) => ({ name, content }))
const designed = (text) => { const host = new DesignHost(projectFiles(text), { device: DEVICES[0] }).load(text); assert.equal(host.error || null, null); return new ViewMap(host) }
const put = (text, title, place) => applyEdits(text, insertView(text, parseXml(text).root, paletteItem(title), place).edits)
const attributes = (text, index) => Object.fromEntries(parseXml(text).root.children[index].attrs.map((entry) => [entry.name, entry.value]))
const save = (text, changes) => applyEdits(text, [...changes].flatMap(([path, values]) => setAttributes(text, nodeAt(parseXml(text).root, path), values)))
const sceneOf = (text) => { const { root } = parseXml(text); const map = designed(text); return new Scene(text, map.box(root), map.widgets(root)) }

test('upuszczony widok dostaje takie atrybuty jak w Android Studio', () => {
  // ConstraintLayout: samo położenie w edytorze, bez ograniczeń.
  const free = attributes(put(BOX(CONSTRAINT), 'Button', { x: 120, y: 80 }), 0)
  assert.equal(free['tools:layout_editor_absoluteX'], '120dp')
  assert.equal(free['tools:layout_editor_absoluteY'], '80dp')
  assert.ok(!Object.keys(free).some((name) => name.startsWith('app:layout_constraint')))
  // LinearLayout: w pionie pełna szerokość, w poziomie waga.
  const column = attributes(put(BOX('LinearLayout', '', ' android:orientation="vertical"'), 'Button'), 0)
  assert.equal(column['android:layout_width'], 'match_parent')
  assert.equal(column['android:layout_height'], 'wrap_content')
  const row = attributes(put(BOX('LinearLayout'), 'Button'), 0)
  assert.equal(row['android:layout_weight'], '1')
  assert.equal(row['android:layout_width'], 'wrap_content')
  const cell = attributes(put(BOX('GridLayout'), 'Button', { row: 2, column: 1 }), 0)
  assert.deepEqual([cell['android:layout_row'], cell['android:layout_column']], ['2', '1'])
  // Nazwy id.
  let text = BOX(CONSTRAINT)
  for (const title of ['Phone', 'Switch', 'Switch', 'Button', 'Button', 'LinearLayout (vertical)']) text = put(text, title, { x: 0, y: 0 })
  assert.deepEqual(parseXml(text).root.children.map((node) => /\/(\w+)$/.exec(node.attrs.find((entry) => entry.name === 'android:id')?.value || '')?.[1]), ['editTextPhone', 'switch1', 'switch2', 'button', 'button2', undefined])
})

test('widoki z palety rysują się w każdym układzie bez błędów', () => {
  for (const [tag, more] of [[CONSTRAINT, ''], ['LinearLayout', ' android:orientation="vertical"'], ['FrameLayout', ''], ['RelativeLayout', ''], ['GridLayout', '']]) {
    for (const item of PALETTE.flatMap((group) => group.items)) {
      if (item.tag === 'include' || (tag !== CONSTRAINT && /constraintlayout\.widget\.(Group|Barrier|Guideline)/.test(item.tag))) continue
      const text = put(BOX(tag, '', more), item.title, { x: 10, y: 10, row: 0, column: 0, ...(item.pick ? { values: { [item.pick]: '@android:drawable/ic_menu_add' } } : {}) })
      designed(text)
      const problems = analyze(projectFiles(text)).problems.filter((problem) => problem.file === LAYOUT && problem.severity === 'error')
      assert.deepEqual(problems.map((problem) => problem.message), [], `${item.title} w ${tag}`)
    }
  }
})

test('przesuwanie i łączenie w ConstraintLayout zmienia margines, bias albo położenie w edytorze', () => {
  const text = put(BOX(CONSTRAINT), 'Button', { x: 100, y: 50 })
  const [node] = parseXml(text).root.children
  const box = { x: 100, y: 50, w: 100, h: 48 }
  const edges = (name, edge) => ({ start: 0, top: 0, end: 400, bottom: 800 })[edge]
  assert.deepEqual(moveTo(node, box, 130, 70, edges), { 'tools:layout_editor_absoluteX': '130dp', 'tools:layout_editor_absoluteY': '70dp' })
  const one = save(text, [['0', connect(node, box, 'start', 'parent', 'start')]])
  assert.equal(attributes(one, 0)['tools:layout_editor_absoluteX'], undefined)
  // Margines jest zaokrąglany w dół do wielokrotności 4.
  assert.equal(moveTo(parseXml(one).root.children[0], box, 39, 50, edges)['android:layout_marginStart'], '36dp')
  const two = save(one, [['0', connect(parseXml(one).root.children[0], box, 'end', 'parent', 'end', { margin: 8 })]])
  const both = parseXml(two).root.children[0]
  // Drugie połączenie do tego samego celu środkuje widok, więc margines nie powstaje.
  assert.equal(attributes(two, 0)['android:layout_marginEnd'], undefined)
  assert.equal(moveTo(both, { ...box, x: 146 }, 73, 50, edges)['app:layout_constraintHorizontal_bias'], '0.243')
  const cut = disconnect(both, { ...box, x: 146 }, 'end')
  assert.equal(cut['app:layout_constraintEnd_toEndOf'], null)
  assert.equal(clearConstraints(both, { ...box, x: 146 })['tools:layout_editor_absoluteX'], '146dp')
  const auto = autoConnect(new Draft(node, box), { x: { kind: 'center' }, y: { kind: 'low' } }).values
  assert.equal(auto['app:layout_constraintStart_toStartOf'], 'parent')
  assert.equal(auto['app:layout_constraintEnd_toEndOf'], 'parent')
  assert.equal(auto['android:layout_marginTop'], '16dp')
  const linked = connect(node, box, 'top', 'x', 'bottom')
  assert.equal(linked['app:layout_constraintTop_toBottomOf'], '@+id/x')
  assert.equal(forgetTargets(parseXml(save(text, [['0', linked]])).root.children[0], box, new Set(['x']))['app:layout_constraintTop_toBottomOf'], null)
})

test('polecenia Align, Chains, Center, Expand i Infer Constraints', () => {
  let text = BOX(CONSTRAINT)
  for (const [x, y] of [[40, 40], [180, 200], [90, 400]]) text = put(text, 'Button', { x, y })
  const run = (action, count = 3, source = text) => { const scene = sceneOf(source); arrange(scene, action, scene.widgets.slice(0, count)); const next = save(source, scene.changes()); designed(next); return next }
  const left = run('left')
  assert.equal(parseXml(left).root.children.filter((node) => node.attrs.some((entry) => entry.name === 'app:layout_constraintStart_toStartOf')).length, 2)
  const places = (source) => { const map = designed(source); return map.widgets(parseXml(source).root) }
  assert.equal(new Set(places(left).map((widget) => widget.x)).size, 1)
  const chain = run('chainY')
  const scene = sceneOf(chain)
  assert.equal(attributes(chain, 1)['app:layout_constraintTop_toBottomOf'], '@+id/button')
  assert.equal(attributes(chain, 1)['app:layout_constraintBottom_toTopOf'], '@+id/button3')
  arrange(scene, 'chainRemoveY', [scene.widgets[1]])
  const removed = save(chain, scene.changes())
  assert.equal(attributes(removed, 0)['app:layout_constraintBottom_toTopOf'], '@+id/button3')
  assert.equal(attributes(removed, 1)['app:layout_constraintTop_toBottomOf'], undefined)
  const center = attributes(run('parentX', 1), 0)
  assert.equal(center['app:layout_constraintStart_toStartOf'], 'parent')
  assert.equal(center['app:layout_constraintEnd_toEndOf'], 'parent')
  // Po Infer Constraints widoki zostają mniej więcej tam, gdzie były, i nie ma już ostrzeżeń.
  const before = places(text)
  const inferred = run('infer')
  places(inferred).forEach((widget, index) => { assert.ok(Math.abs(widget.x - before[index].x) <= 8 && Math.abs(widget.y - before[index].y) <= 8, `widok ${index}`) })
  assert.equal(analyze(projectFiles(inferred)).problems.filter((problem) => problem.file === LAYOUT && /ograniczeń/.test(problem.message)).length, 0)
})

test('zamiana LinearLayout na ConstraintLayout zachowuje wygląd', () => {
  const text = BOX('LinearLayout', '    <TextView\n        android:id="@+id/a"\n        android:layout_width="match_parent"\n        android:layout_height="wrap_content"\n        android:text="A" />\n    <Button\n        android:id="@+id/b"\n        android:layout_width="wrap_content"\n        android:layout_height="wrap_content"\n        android:layout_gravity="center_horizontal"\n        android:layout_marginTop="20dp"\n        android:text="B" />', ' android:orientation="vertical"')
  const { root } = parseXml(text)
  const map = designed(text)
  const next = convertToConstraint(text, root, map)
  assert.equal(parseXml(next).root.name, CONSTRAINT)
  assert.deepEqual(parseXml(next).errors, [])
  const after = designed(next).widgets(parseXml(next).root)
  map.widgets(root).forEach((widget, index) => assert.ok(Math.abs(widget.x - after[index].x) <= 2 && Math.abs(widget.y - after[index].y) <= 2, `${widget.x},${widget.y} → ${after[index].x},${after[index].y}\n${next}`))
})

test('panel Attributes ma pozycje z Android Studio', () => {
  const known = new Set(allAttributes('Button', CONSTRAINT))
  const common = commonAttributes('Button', known).map((name) => name.replace(/^.*:/, ''))
  assert.deepEqual(common.slice(0, 11), ['style', 'stateListAnimator', 'onClick', 'elevation', 'insetLeft', 'insetRight', 'insetTop', 'insetBottom', 'background', 'backgroundTint', 'backgroundTintMode'])
  assert.ok(known.has('app:layout_constraintHorizontal_bias') && known.has('android:layout_marginStart') && !known.has('android:layout_weight'))
  assert.ok(allAttributes('TextView', 'LinearLayout').includes('android:layout_weight'))
  // Wszystkie proponowane atrybuty są poprawne w XML, więc nie tworzą błędów.
  const names = commonAttributes('EditText', new Set(allAttributes('EditText', CONSTRAINT)))
  assert.ok(names.includes('android:inputType'))
  const text = BOX(CONSTRAINT, '    <Button\n        android:layout_width="wrap_content"\n        android:layout_height="wrap_content"\n        android:insetTop="2dp"\n        android:keyboardNavigationCluster="true"\n        app:iconPadding="4dp"\n        android:rotationX="20" />')
  const unknown = analyze(projectFiles(text)).problems.filter((problem) => /Nieznany atrybut/.test(problem.message)).map((problem) => problem.message)
  assert.deepEqual(unknown, [])
})

test('styl dziedziczy wartości po całym łańcuchu rodziców', () => {
  const layout = linear('<TextView\n    android:id="@+id/t"\n    style="@style/C"\n    android:layout_width="wrap_content"\n    android:layout_height="wrap_content"\n    android:text="x" />')
  const styles = '<resources>\n    <style name="A"><item name="android:textSize">30sp</item></style>\n    <style name="A.B"><item name="android:textStyle">bold</item></style>\n    <style name="C" parent="A.B"><item name="android:textColor">#FF0000</item></style>\n</resources>'
  const app = launch(asList({ ...starterFiles(androidLessons[0]), [LAYOUT]: layout, 'app/src/main/res/values/styles.xml': styles }))
  const view = app.state('t')
  assert.equal(view.textSize, 30)
  assert.equal(view.bold, true)
  assert.equal(app.color('t'), '#ff0000')
})
