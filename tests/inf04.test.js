// Ścieżka INF.04: każde zadanie musi nie zaliczać kodu startowego i zaliczać rozwiązanie. Zadania React sprawdza przeglądarka.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { categoriesOf, courses, isExamCategory, itemsOf } from '../src/courses.js'
import { consolePython, docsPython, examPython } from '../src/features/inf04/console.js'
import { consoleCs, docsCs, examCs } from '../src/features/inf04/consoleCs.js'
import { desktopTasks, examDesktop } from '../src/features/inf04/desktop.js'
import { examMobile, mobileTasks } from '../src/features/inf04/mobile.js'
import { examWeb, webTasks } from '../src/features/inf04/web.js'
import { EXAM, questionBank, questionSets, reviewTask, SET_SIZE, theoryTasks } from '../src/features/inf04/theory.js'
import { drawQuestions, emptyHistory, examQuotas, mistakesOf, recordAttempt } from '../src/features/inf04/draw.js'
import { imageAddress, mergeQuestions, parsePage, parseWorkshop, readConstant } from '../src/features/inf04/importer.js'
import { trainerQuestions } from '../src/features/inf04/trener.js'
import { zpeQuestions } from '../src/features/inf04/zpe.js'
import { javascriptQuestions } from '../src/features/inf04/javascript.js'
import { CODE } from '../src/features/inf04/bank.js'
import { documentationChecks, examScore } from '../src/features/inf04/exam.js'
import { inf04Lessons } from '../src/features/inf04/lessons.js'
import { checkApp, checkConsole, ConsoleProgram, launch } from '../src/features/maui/harness.js'
import { mauiDialect } from '../src/features/maui/types.js'
import { analyzeProject } from '../src/features/wpf/studio/analysis.js'
import { starterFiles } from '../src/features/django/starter.js'
import { createEngine } from '../src/features/django/studio/engine.js'

const NAMES = { wpf: 'MainWindow', maui: 'MainPage' }
const filesOf = (task, code, codeBehind) => task.workspace === 'csharp' ? [{ name: 'Program.cs', content: code }, ...(task.support || [])] : [{ name: `${NAMES[task.workspace]}.xaml`, content: code }, { name: `${NAMES[task.workspace]}.xaml.cs`, content: codeBehind }]
const check = (task, code, codeBehind) => task.workspace === 'csharp' ? checkConsole(filesOf(task, code), task.appChecks) : checkApp(filesOf(task, code, codeBehind), task.appChecks, task.workspace)

test('każdy kurs zawiera całą ścieżkę INF.04', () => {
  for (const [track, course] of Object.entries(courses)) {
    const categories = categoriesOf(track, 'tasks').filter((entry) => isExamCategory(entry.id))
    assert.equal(categories.length, track === 'android' ? 8 : 7, track)
    for (const category of categories) assert.ok(itemsOf(track, 'tasks', category.id).length >= 2, `${track}/${category.id}`)
    const kinds = new Set(course.tasks.map((task) => task.workspace))
    for (const kind of ['react', 'wpf', 'maui', 'quiz', 'exam', track === 'wpf' ? 'csharp' : 'python']) assert.ok(kinds.has(kind), `${track}: brak zadań ${kind}`)
    assert.ok(itemsOf(track, 'study', 'inf04-lessons').length >= 10)
    for (const items of [course.tasks, course.lessons]) assert.equal(new Set(items.map((item) => item.id)).size, items.length, `${track}: powtórzone id`)
  }
})

for (const task of [...consoleCs, ...docsCs, ...Object.values(examCs), ...desktopTasks, examDesktop, ...mobileTasks, examMobile]) {
  test(`${task.id}: kod startowy nie zalicza, a rozwiązanie zalicza`, () => {
    assert.ok(check(task, task.code, task.codeBehind).some((entry) => !entry.ok), 'kod startowy zalicza zadanie')
    assert.deepEqual(check(task, task.solution, task.solutionCode).filter((entry) => !entry.ok), [])
    assert.ok(task.task && task.hint && task.strongHint)
    const problems = analyzeProject(filesOf(task, task.solution, task.solutionCode), task.workspace === 'maui' ? mauiDialect : null).problems
    assert.deepEqual(problems.filter((entry) => entry.severity === 'error'), [])
  })
}

test('zadania webowe mają rozwiązania i warunki', () => {
  for (const task of [...webTasks, examWeb]) { assert.ok(task.reactChecks.length >= 4, task.id); assert.match(task.solution, /export default/); assert.notEqual(task.solution, task.code) }
})

test('teoria: cztery różne odpowiedzi i pula wystarczająca na egzamin', () => {
  assert.equal(new Set(questionBank.map((entry) => entry.id)).size, questionBank.length)
  for (const entry of questionBank) { assert.equal(new Set(entry.answers).size, 4, entry.question); assert.ok(entry.why, entry.question) }
  assert.ok(questionBank.length >= 400)
  for (const set of questionSets) assert.ok(set.questions.length >= SET_SIZE * 2, set.id)
})

test('kolejne egzaminy pisemne przechodzą przez całą bazę, a błędy trafiają do powtórki', () => {
  const exam = theoryTasks.find((task) => task.mode === 'exam')
  const quotas = examQuotas()
  assert.equal([...quotas.values()].reduce((sum, value) => sum + value, 0), EXAM.count)
  let history = emptyHistory
  let rounds = 0
  const seen = new Set()
  while (seen.size < questionBank.length && rounds < 40) {
    const questions = drawQuestions(exam, history)
    assert.equal(new Set(questions.map((entry) => entry.id)).size, EXAM.count)
    questions.forEach((entry) => seen.add(entry.id))
    rounds += 1
    history = recordAttempt(history, exam, { startedAt: rounds, questions, answers: Object.fromEntries(questions.map((entry) => [entry.id, 0])) })
  }
  assert.ok(rounds <= Math.ceil(questionBank.length / EXAM.count) + 2, `potrzeba ${rounds} egzaminów`)
  assert.equal(mistakesOf(history).length, 0)
  const questions = drawQuestions(exam, history)
  const session = { startedAt: 99, questions, answers: { [questions[0].id]: 0, [questions[1].id]: 2 } }
  history = recordAttempt(history, exam, session)
  assert.equal(mistakesOf(history).length, EXAM.count - 1, 'brak odpowiedzi też jest błędem')
  assert.equal(recordAttempt(history, exam, session), history, 'podejście liczy się raz')
  const review = drawQuestions(reviewTask, history)
  assert.equal(review.length, SET_SIZE * 2)
  assert.equal(mistakesOf(recordAttempt(history, reviewTask, { startedAt: 100, questions: review, answers: Object.fromEntries(review.map((entry) => [entry.id, 0])) })).length, EXAM.count - 1 - review.length)
})

test('powtórka zbiera błędy ze wszystkich baz', () => {
  const history = { ...emptyHistory, questions: { [trainerQuestions[0].id]: { seen: 1, ok: false }, [zpeQuestions[0].id]: { seen: 2, ok: false }, [zpeQuestions[1].id]: { seen: 1, ok: true } } }
  const drawn = drawQuestions(reviewTask, history, [...trainerQuestions, ...zpeQuestions])
  assert.deepEqual(drawn.map((entry) => entry.id).sort(), [trainerQuestions[0].id, zpeQuestions[0].id].sort())
})

test('pytania ZPE i JavaScript mają komplet danych, podpis autorów i licencję', () => {
  const open = [...trainerQuestions, ...zpeQuestions, ...javascriptQuestions]
  assert.equal(zpeQuestions.length, 208)
  assert.equal(javascriptQuestions.length, 63)
  assert.equal(new Set(open.map((entry) => entry.id)).size, open.length)
  for (const entry of [...zpeQuestions, ...javascriptQuestions]) {
    assert.equal(new Set(entry.answers).size, 4, entry.id)
    assert.ok(entry.answers.every(Boolean) && entry.question && entry.why && entry.topic, entry.id)
    assert.match(entry.source[1], /^https:\/\//)
    for (const text of [entry.question, entry.why, ...entry.answers]) { assert.equal(text.split('`').length % 2, 1, `${entry.id}: ${text}`); assert.doesNotMatch(text, /⟦|&(lt|gt|amp);|<img/, entry.id) }
  }
  assert.equal(new Set(open.map((entry) => entry.topic)).size, 13, 'nowe pytania trafiają do tych samych działów')
  const source = (name) => readFileSync(new URL(`../src/features/inf04/${name}`, import.meta.url), 'utf8')
  assert.match(source('zpe.js'), /CC BY-SA 3\.0/)
  assert.match(source('javascript.js'), /Permission is hereby granted/)
})

test('baza INF.04 Trener jest kompletna i wystarcza na egzamin', () => {
  assert.equal(trainerQuestions.length, 213)
  assert.equal(new Set(trainerQuestions.map((entry) => entry.id)).size, 213)
  for (const entry of trainerQuestions) { assert.equal(new Set(entry.answers).size, 4, entry.id); assert.ok(entry.question && entry.why && entry.topic, entry.id) }
  const drawn = drawQuestions(theoryTasks.find((task) => task.mode === 'exam'), emptyHistory, trainerQuestions)
  assert.equal(new Set(drawn.map((entry) => entry.id)).size, EXAM.count)
  assert.equal(new Set(drawn.map((entry) => entry.topic)).size, 13, 'egzamin ma objąć każdy dział')
  assert.match(readFileSync(new URL('../src/features/inf04/trener.js', import.meta.url), 'utf8'), /CC BY-SA 4\.0/)
})

test('pliki Pracowni INF.04 dają pytania bez powtórzeń i bez spornych kluczy', () => {
  const row = (id, title, opts, key, more = {}) => ({ id, title, source: id.split(':')[0], opts: opts.map((text) => ({ text, pics: [] })), key, pics: [], url: `https://example.com/${id.replace(':', '/')}`, refs: [id], ...more })
  const catalog = JSON.stringify({ counts: {}, rows: [
    row('EE:1', 'Ile to 2 + 2?\r\n```js\nA. kod\n```', ['3', '4', '5', '6'], 1, { pics: ['https://example.com/a.jpg'] }), row('PE:7', 'Ile wynosi 2 + 2?', ['3', '4', '5', '6'], 1),
    row('EE:2', 'Sporne?', ['a', 'b', 'c', 'd'], 0), row('EE:3', 'Bez klucza?', ['a', 'b', 'c', 'd'], -1), row('EE:4', 'Poprawiony klucz?', ['a', 'b', 'c', 'd'], 0), row('EE:5', '', [], -1, { lazy: true }),
  ] })
  const script = `const sourceHints = {"EE:4": "Wskazówka."};\nconst base = "https://x.pl/";\nconst reportedQuestions = [\n  {number: 8, tag: "X", url: "15", title: 'Cytat "x" i it\\'s?', options: ['$(".a")', 'b', 'c', 'd'], key: 2, why: "Bo tak."},\n];\nconst additionalZawodnik = [\n  {id: "ZW:9", source: "ZW", url: base + "9", title: 'Cytat "x" i it\\'s?', opts: [{text: '$(".a")', pics: []}, {text: "b"}, {text: "c"}, {text: "d"},], key: 0, pics: []},\n];\nconst studyIndex = {groups: [["EE:1", "PE:7"]], order: ["EE:1"], previews: {"EE:5": {"title": "Uzupełnione?", "opts": [{"text":"a"},{"text":"b"},{"text":"c"},{"text":"d"}], "key": 3, "pics": []}}};\nconst imageFiles = {"https://example.com/a.jpg": "plik.jpg"};\nconst reviewedWarnings = {"EE:2": "Dwie odpowiedzi pasują."};\nconst reviewedAnswers = {"EE:4": "c"};\nconst optionExplanations = {"EE:1": ["n3", "n4", "n5", "n6"]};`
  const { questions, skipped, problem } = parseWorkshop([script, catalog])
  assert.equal(problem, '')
  assert.deepEqual(questions.map((entry) => [entry.id, entry.answers[0]]), [['pra-EE-1', '4'], ['pra-EE-4', 'c'], ['pra-EE-5', 'd'], ['pra-DC-2026-06-08-8', 'c'], ['pra-ZW-9', '$(".a")']])
  assert.equal(skipped, 2)
  const [first] = questions
  assert.deepEqual([first.question, first.code, first.order.indexOf(0), first.notes[0]], ['Ile to 2 + 2?', 'A. kod', 1, 'n4'])
  assert.deepEqual(first.images, ['https://pracownia-inf04-929.naturafit.workers.dev/ilustracje/plik.jpg'])
  assert.equal(questions[1].why, 'Wskazówka.')
  assert.equal(questions[4].question, 'Cytat "x" i it\'s?')
  assert.match(parseWorkshop([catalog]).problem, /bank\.js/)
  assert.match(parseWorkshop([script]).problem, /katalogu/)
  assert.equal(parseWorkshop(['cokolwiek']), null)
  assert.equal(readConstant('const a = [alert(1)]', 'a'), null, 'kod z pliku nie może się wykonać')
})

test('import odczytuje stronę wyników i pomija powtórzenia', () => {
  const page = (kind = 'INF.04') => `Wyniki egzaminu\nKwalifikacja: ${kind} - Projektowanie\nPytanie 1\nPierwsze?\n\u0001A. kod\nB. kod\u0002\nA. raz\nB. dwa\nPoprawna odpowiedź\nC. trzyTwoja odpowiedź\nD. cztery\nNiepoprawna odpowiedź. Bo dwa.\nPytanie 2\nDrugie?\u0003https://zawodowe.edu.pl/images/7.png\u0004\nA. e\nB. f\nC. g\nD. hTwoja odpowiedź\nPoprawna odpowiedź. Bo h.\nPytanie 3\nTrzecie?\nA. i\nB. j\nC. k\nD. l\nBrak odpowiedzi na to pytanie.\nPytanie 4\nCzwarte?\nA. mPoprawna odpowiedź\nB. n\nC. o\nD. p\nBrak odpowiedzi na to pytanie. Bo m.\nStopka strony`
  const { questions, skipped, problem } = parsePage(page())
  assert.equal(problem, '')
  assert.equal(skipped, 1, 'pytanie bez zaznaczonej poprawnej odpowiedzi trzeba pominąć')
  assert.deepEqual(questions.map((entry) => [entry.question, entry.answers[0], entry.order.indexOf(0), entry.why]), [['Pierwsze?', 'dwa', 1, 'Bo dwa.'], ['Drugie?', 'h', 3, 'Bo h.'], ['Czwarte?', 'm', 0, 'Bo m.']])
  assert.equal(questions[0].code, 'A. kod\nB. kod')
  assert.deepEqual(questions[1].images, ['https://zawodowe.edu.pl/images/7.png'])
  assert.deepEqual(mergeQuestions(questions, parsePage(page()).questions).added, 0)
  const bare = parsePage('Pytanie 1\nKtóry kod?\nKod 3\nKod 1\nPoprawna odpowiedź\nKod 2Twoja odpowiedź\nKod 4\nNiepoprawna odpowiedź. Bo tak.').questions[0]
  assert.deepEqual([bare.question, bare.answers, bare.order], ['Który kod?', ['Kod 1', 'Kod 3', 'Kod 2', 'Kod 4'], [1, 0, 2, 3]], 'odpowiedzi bez liter')
  assert.match(parsePage(page('INF.03')).problem, /INF\.03/)
  assert.ok(parsePage('cokolwiek').problem)
  assert.equal(imageAddress('./wyniki_files/123.png'), 'https://zawodowe.edu.pl/images/123.png')
  assert.equal(imageAddress('javascript:alert(1)'), '')
  const exam = theoryTasks.find((task) => task.mode === 'exam')
  const pool = Array.from({ length: 90 }, (_, index) => ({ id: `zaw-${index}`, topic: 'zawodowe.edu.pl' }))
  assert.ok(drawQuestions(exam, emptyHistory, pool).every((entry) => entry.id.startsWith('zaw-')))
})

test('odpowiedzi w pytaniach z kodem JavaScript i C# zgadzają się z wynikiem programu', () => {
  for (const [, language, question, code, answers] of CODE.filter((entry) => ['js', 'cs', 'csclass'].includes(entry[1]) && !/\.then/.test(entry[3]))) {
    let text = ''
    if (language === 'js') new Function('console', code)({ log: (...values) => { text += `${values.join(' ')}\n` } })
    else {
      const split = language === 'cs' ? 0 : code.lastIndexOf('\n\n')
      const program = new ConsoleProgram([{ name: 'Program.cs', content: `using System;\n${code.slice(0, split)}\nclass Program { static void Main() {\n${code.slice(split)}\n} }` }])
      program.start()
      text = program.text
    }
    assert.equal(text.trim(), answers[0], `${question}\n${code}`)
  }
})

test('próbny egzamin liczy punkty i sprawdza komentarz nagłówkowy', () => {
  const exam = courses.react.tasks.find((task) => task.id === 'inf04-egzamin-webowy')
  const all = (count) => Array.from({ length: count }, (_, index) => ({ label: String(index), ok: true }))
  assert.equal(examScore(exam, {}).percent, 0)
  const [first, second] = examScore(exam, {}).parts
  const full = examScore(exam, { [first.id]: all(first.total), [second.id]: all(second.total), documentation: all(3) })
  assert.equal(full.percent, 100)
  assert.equal(first.total, 6)
  assert.deepEqual(documentationChecks('print(1)').map((entry) => entry.ok), [false, false, false])
  assert.deepEqual(documentationChecks('# nazwa funkcji: suma\n# opis funkcji: dodaje\n# parametry: a - liczba\n# autor: 00000000000\ndef suma(a): pass').map((entry) => entry.ok), [true, true, true])
  assert.deepEqual(documentationChecks('/*\r\n nazwa klasy: Film\r\n pola: tytul\r\n informacje: opis filmu\r\n autor: Jan\r\n*/').map((entry) => entry.ok), [true, true, false])
  assert.deepEqual(documentationChecks('# nazwa funkcji:\n# opis funkcji:\n# parametry:\n# autor:').map((entry) => entry.ok), [false, false, false])
})

test('lekcje C#, WPF i MAUI uruchamiają się bez błędów', () => {
  const lessons = [...new Map([...inf04Lessons('python'), ...inf04Lessons('csharp')].map((item) => [item.id, item])).values()]
  for (const lesson of lessons) {
    assert.ok(lesson.title && lesson.goal && lesson.explanation && lesson.hint && lesson.code, lesson.id)
    if (lesson.workspace === 'article') assert.ok(lesson.sections.length >= 3, lesson.id)
    if (!['maui', 'wpf', 'csharp'].includes(lesson.workspace)) continue
    const files = filesOf(lesson, lesson.code, lesson.codeBehind)
    assert.deepEqual(analyzeProject(files, lesson.workspace === 'maui' ? mauiDialect : null).problems.filter((entry) => entry.severity === 'error'), [], lesson.id)
    if (lesson.workspace === 'csharp') { let failed = 'nie zakończono'; const program = new ConsoleProgram(files, { input: ['x', '1', '2', '3'] }); program.start((error) => { failed = error }); assert.equal(failed, null, lesson.id); assert.ok(program.text.trim()) } else launch(files, lesson.workspace).rt.exit()
  }
})

test('MAUI: błędy wskazują plik i właściwość z WPF jest odrzucana', () => {
  const [task] = mobileTasks
  const broken = filesOf(task, task.solution.replace('Text="Zatwierdź" Clicked', 'Content="Zatwierdź" Click'), task.solutionCode.replace('NumerPrania.Text', 'NumerPrania.Content'))
  const messages = analyzeProject(broken, mauiDialect).problems.map((entry) => `${entry.file}: ${entry.message}`).join('\n')
  assert.match(messages, /MainPage\.xaml: Właściwość „Content” nie istnieje w typie Button/)
  assert.match(messages, /MainPage\.xaml: Właściwość „Click” nie istnieje/)
  assert.match(messages, /MainPage\.xaml\.cs: Typ „Label” nie zawiera składowej „Content”/)
  // Analiza MAUI nie może zmienić działania kursu WPF.
  assert.deepEqual(analyzeProject(filesOf(desktopTasks[0], desktopTasks[0].solution, desktopTasks[0].solutionCode)).problems.filter((entry) => entry.severity === 'error'), [])
})

test('nieskończona pętla nie zawiesza sprawdzania', () => {
  const loop = [{ name: 'Program.cs', content: 'class Program { static void Main() { while (true) { } } }' }]
  const [first, second] = checkConsole(loop, [['a', (c) => Boolean(c.run())], ['b', (c) => Boolean(c.run())]])
  assert.match(first.message, /zbyt długo/)
  assert.match(second.message, /zbyt długo/)
})

const runtime = new URL('../src/features/django/studio/runtime/', import.meta.url)
let output = ''
const { loadPyodide } = await import('pyodide')
const { api } = await createEngine({ loadPyodide, django: new Uint8Array(readFileSync(new URL('django-5.2.20.zip', runtime))), source: readFileSync(new URL('studio.py', runtime), 'utf8'), emit: (_, text) => { output += text } })
for (const task of [...consolePython, ...docsPython, ...Object.values(examPython)]) {
  test(`${task.id}: kod startowy nie zalicza, a rozwiązanie zalicza`, () => {
    api.open(starterFiles(task), null, true)
    const start = api.check(task.tests)
    assert.ok(start.error || start.results.some((entry) => !entry.ok), 'kod startowy zalicza zadanie')
    api.write(task.solution)
    const done = api.check(task.tests)
    assert.equal(done.error, null)
    assert.deepEqual(done.results.filter((entry) => !entry.ok), [])
    assert.equal(done.results.length, (task.tests.match(/def test_/g) || []).length)
  })
}
for (const lesson of inf04Lessons('python').filter((item) => item.workspace === 'python')) {
  test(`lekcja ${lesson.id} uruchamia się`, () => {
    api.open(starterFiles(lesson), null, true)
    output = ''
    assert.equal(api.run([lesson.main]).code, 0, output)
    assert.ok(output.trim())
  })
}
