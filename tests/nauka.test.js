// Nauka do egzaminu: powtórki, raport, plan, fiszki, quizy po lekcjach, oddawanie pracy i szablony.
import test from 'node:test'
import assert from 'node:assert/strict'

import { courses } from '../src/courses.js'
import { cards } from '../src/features/inf04/cards.js'
import { criteria, criteriaCount, timePlan } from '../src/features/inf04/criteria.js'
import { answerCard, drawCustom, dueOf, emptyHistory, INTERVALS, readiness, recordAnswers, recordAttempt, startOfDay } from '../src/features/inf04/draw.js'
import { studyPage, writtenExamOf, writtenExams } from '../src/features/inf04/index.js'
import { lessonQuizzes } from '../src/features/inf04/lessonQuiz.js'
import { sheets } from '../src/features/inf04/sheets.js'
import { buildPlan, dayKey, emptyDays, lastDays, logDay, streakOf } from '../src/features/inf04/study.js'
import { addFolder, addNode, badName, copyNode, documentFile, nodeAt, removeNode, renameNode, setNode, shot, startDesk, SUBMIT_VARIANTS, submitChecks, zipNode } from '../src/features/inf04/submit.js'
import { templates, templateText } from '../src/features/inf04/templates.js'
import { questionBank } from '../src/features/inf04/theory.js'
import { TOPICS, topicOf } from '../src/features/inf04/topics.js'
import { placeCard, STEPS } from '../src/components/tourSteps.js'
import { sheetHtml } from '../src/components/inf04/print.js'

const DAY = 86400000
const noon = new Date(2026, 9, 5, 12).getTime()

test('każde pytanie trafia do jednego z działów, a raport liczy wszystkie', () => {
  for (const entry of questionBank) assert.ok(TOPICS.includes(topicOf(entry)), entry.question)
  const report = readiness(emptyHistory, questionBank)
  assert.equal(report.total, questionBank.length)
  assert.equal(report.points, null)
})

test('powtórki: dobra odpowiedź wydłuża odstęp, zła wraca od razu', () => {
  let card
  let now = noon
  for (const days of INTERVALS.slice(1)) {
    card = answerCard(card, true, now)
    assert.equal(Math.round((card.due - startOfDay(now)) / DAY), days)
    // Druga dobra odpowiedź tego samego dnia nie przesuwa terminu.
    assert.equal(answerCard(card, true, now).due, card.due)
    now = card.due + DAY / 2
  }
  const wrong = answerCard(card, false, now)
  assert.equal(wrong.box, 0)
  assert.ok(wrong.due <= now)
  // Historia sprzed powtórek nie ma terminów, więc wszystko czeka na powtórkę.
  assert.equal(dueOf({ questions: { [questionBank[0].id]: { seen: 2, ok: true } } }, questionBank, now).length, 1)
})

test('własny egzamin bierze tylko wybrane działy i najpierw błędne pytania', () => {
  const topic = TOPICS[1]
  const pool = questionBank.filter((entry) => topicOf(entry) === topic)
  const wrong = pool.slice(0, 5)
  const history = recordAnswers(emptyHistory, Object.fromEntries([...wrong.map((entry) => [entry.id, false]), ...pool.slice(5, 10).map((entry) => [entry.id, true])]), noon)
  const drawn = drawCustom({ topics: [topic], count: 8, order: 'weak' }, history, questionBank)
  assert.equal(drawn.length, 8)
  assert.ok(drawn.every((entry) => topicOf(entry) === topic))
  assert.ok(wrong.every((entry) => drawn.includes(entry)))
  for (const order of ['new', 'random']) assert.equal(new Set(drawCustom({ topics: [], count: 30, order }, history, questionBank)).size, 30)
  const session = { startedAt: 5, custom: {}, questions: drawn.map(({ id }) => ({ id })), answers: { [drawn[0].id]: 0 } }
  assert.deepEqual(recordAttempt(emptyHistory, { id: 'x', mode: 'exam' }, session, noon).exams, [{ at: 5, score: 1, total: 8, custom: true }])
})

test('raport wskazuje najsłabszy dział i przewiduje wynik', () => {
  const pool = (topic) => questionBank.filter((entry) => topicOf(entry) === topic).slice(0, 60)
  const results = Object.fromEntries([...pool(TOPICS[0]).map(({ id }) => [id, true]), ...pool(TOPICS[6]).map(({ id }) => [id, true]), ...pool(TOPICS[1]).map(({ id }) => [id, false])])
  const report = readiness(recordAnswers(emptyHistory, results, noon), questionBank)
  assert.equal(report.weakest[0].topic, TOPICS[1])
  assert.ok(report.points > 0 && report.points < 40)
})

test('cel dzienny i seria dni', () => {
  const day = (offset) => new Date(2026, 9, 5 + offset)
  let state = emptyDays
  for (const offset of [-3, -2, -1]) state = logDay(state, 20, null, day(offset))
  assert.equal(streakOf(state, day(0)), 3)
  state = logDay(state, 19, null, day(0))
  assert.equal(streakOf(state, day(0)), 3)
  state = logDay(state, 5, 'zadanie', day(0))
  assert.equal(streakOf(state, day(0)), 4)
  assert.equal(logDay(state, 5, 'zadanie', day(0)), state)
  assert.equal(streakOf(state, day(2)), 0)
  assert.deepEqual(lastDays(state, 3, day(0)).map((entry) => entry.points), [20, 20, 24])
})

test('plan rozkłada cały materiał, zostawia arkusze na koniec i nie rośnie w trakcie dnia', () => {
  const items = Array.from({ length: 30 }, (_, index) => ({ id: `z${index}` }))
  const exams = [{ id: 'a1' }, { id: 'a2' }]
  const today = new Date(2026, 9, 5)
  const options = { plan: { date: '2026-10-19', days: [1, 2, 3, 4, 5] }, items, exams, today }
  const plan = buildPlan({ ...options, done: [], state: emptyDays })
  assert.equal(plan.days.length, 10)
  assert.equal(plan.days.flatMap((entry) => entry.items).length, 32)
  assert.deepEqual(plan.days.slice(-2).map((entry) => entry.items[0].id), ['a1', 'a2'])
  assert.ok(plan.days.every((entry) => ![0, 6].includes(entry.date.getDay())))
  const first = plan.today.items
  const later = buildPlan({ ...options, done: [first[0].id], state: logDay(emptyDays, 5, first[0].id, today) })
  assert.deepEqual(later.today.items, first)
  assert.equal(dayKey(new Date(2026, 0, 3)), '2026-01-03')
})

test('fiszki, ściągi i szablony są kompletne', () => {
  assert.ok(cards.length >= 80)
  assert.equal(new Set(cards.map((card) => card.id)).size, cards.length)
  for (const card of cards) assert.ok(card.term && card.english && card.text.length > 15 && TOPICS.includes(card.topic), card.term)
  for (const topic of TOPICS) assert.ok(cards.some((card) => card.topic === topic), topic)
  for (const sheet of sheets) for (const section of sheet.sections) {
    if (!section.table) continue
    assert.ok(section.table.every((row) => row.length === section.table[0].length), `${sheet.id}: ${section.title}`)
    assert.equal(new Set(section.table.map((row) => row[0])).size, section.table.length, section.title)
  }
  for (const template of templates) { assert.equal(new Set(template.fields.map((field) => field.id)).size, template.fields.length); assert.match(templateText(template, { [template.fields[0].id]: 'Test' }), /^# .+\n\n## .+\n\nTest\n/) }
})

test('każda lekcja ma trzy pytania z czterema różnymi odpowiedziami', () => {
  const lessons = new Set(Object.values(courses).flatMap((course) => course.lessons.map((lesson) => lesson.id)))
  assert.deepEqual([...lessons].filter((id) => !lessonQuizzes[id]), [])
  assert.deepEqual(Object.keys(lessonQuizzes).filter((id) => !lessons.has(id)), [])
  for (const [id, questions] of Object.entries(lessonQuizzes)) {
    assert.equal(questions.length, 3, id)
    for (const entry of questions) { assert.equal(new Set(entry.answers).size, 4, entry.question); assert.ok(entry.why, entry.question) }
  }
})

test('strony do nauki mają własne adresy', () => {
  assert.equal(new Set(writtenExams.map((entry) => entry.path)).size, writtenExams.length)
  for (const entry of writtenExams) { assert.equal(writtenExamOf(entry.path), entry.task); assert.ok(entry.tab && entry.task.title) }
  assert.equal(studyPage('raport').page, 'raport')
})

test('oddawanie pracy: pełna praca przechodzi w każdym wariancie, a typowe błędy są wykrywane', () => {
  for (const [variant, app] of Object.entries(SUBMIT_VARIANTS)) {
    const number = '12345678901'
    const desk = startDesk(variant, number)
    assert.ok(submitChecks(desk).every((check) => !check.ok))
    let { root } = desk
    const main = [number]
    root = addFolder(root, [], number)
    for (const name of ['konsola', variant, 'dokumentacja']) root = addFolder(root, main, name)
    for (const [name, sources] of [['konsola', ['main.py']], [variant, app.sources]]) {
      root = copyNode(root, ['Projekty', name], [...main, name])
      if (app.heavy && name === variant) {
        const heavy = zipNode(root, [...main, name], name)
        assert.match(submitChecks({ variant, number, root: heavy }).find((check) => check.label.includes('node_modules')).message, /node_modules/)
        root = removeNode(root, [...main, name, name], 'node_modules')
      }
      root = zipNode(root, [...main, name], name)
      for (const source of sources) root = copyNode(root, ['Projekty', name, source], [...main, name])
      root = addNode(root, [...main, 'dokumentacja'], `${name}1.png`, shot(name, 'ekran'))
    }
    root = addNode(root, [...main, 'dokumentacja'], 'egzamin.docx', { ...documentFile(), system: 'Windows 11', tools: app.app, languages: 'C#' })
    const bad = (next, pattern) => assert.ok(submitChecks({ variant, number, root: next }).some((check) => pattern.test(check.message)), String(pattern))
    assert.deepEqual(submitChecks({ variant, number, root }).filter((check) => !check.ok), [], variant)
    assert.ok(nodeAt(root, ['Projekty', variant, app.junk]), 'oryginał projektu nie może się zmienić')
    bad(setNode(root, [...main, 'dokumentacja'], 'konsola1.png', shot('konsola', 'okno')), /całego ekranu/)
    bad(setNode(root, [...main, 'dokumentacja'], 'konsola1.png', shot('', 'ekran')), /nie widać działającej/)
    bad(renameNode(root, [], number, 'Jan Nowak'), /inną nazwę/)
    bad(renameNode(root, [...main, 'konsola'], 'konsola.zip', 'program.zip'), /program\.zip/)
    bad(setNode(root, [...main, 'dokumentacja'], 'egzamin.docx', documentFile()), /systemu, środowisk, języków/)
  }
  assert.ok(badName('a/b') && badName(' ') && !badName('konsola'))
})

test('arkusz praktyczny: plan czasu i samoocena', () => {
  for (const minutes of [180, 150]) assert.equal(timePlan(minutes).reduce((sum, part) => sum + part.minutes, 0), minutes)
  const ids = criteria.flatMap((group) => group.items.map((entry) => entry.id))
  assert.equal(new Set(ids).size, criteriaCount)
  assert.ok(criteria.every((group) => group.items.every((entry) => entry.how)))
})

test('wydruk ma wszystkie pytania, klucz i bezpieczny HTML', () => {
  const entry = { question: 'Co robi `<b>`?', answers: ['pogrubia', '<script>', 'nic', 'ukrywa'], code: 'a < b' }
  const html = sheetHtml({ title: 'Test', minutes: 10, questions: [{ entry, order: [2, 0, 1, 3] }] })
  assert.ok(html.includes('<code>&lt;b&gt;</code>') && html.includes('&lt;script&gt;') && !html.includes('<script>'))
  assert.match(html, /<b>1\.<\/b> B<\/li>/)
})

test('przewodnik: dymek mieści się na ekranie, a gdy jest miejsce, nie zasłania elementu', () => {
  assert.ok(!STEPS[0].target && !STEPS.at(-1).target && STEPS.slice(1, -1).every((step) => step.target && step.text))
  const card = { width: 360, height: 230 }
  for (const screen of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) for (const box of [null, { left: 4, top: 4, width: 50, height: 40 }, { left: 4, top: screen.height - 60, width: screen.width - 8, height: 56 }, { left: 10, top: 18, width: screen.width - 20, height: screen.height - 30 }]) {
    const { left, top } = placeCard(box, card, screen)
    assert.ok(left >= 0 && top >= 0 && left + card.width <= screen.width && top + card.height <= screen.height)
    if (box && box.height < 100) assert.ok(left >= box.left + box.width || left + card.width <= box.left || top >= box.top + box.height || top + card.height <= box.top)
  }
})
