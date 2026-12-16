// Własny arkusz praktyczny: uczeń wybiera części, a każda ma osobną kopię zadania, żeby stary kod nie podpowiadał rozwiązania.
import { consolePython, docsPython, examPython } from './console.js'
import { consoleCs, docsCs, examCs } from './consoleCs.js'
import { examWeb, webTasks } from './web.js'
import { desktopTasks, examDesktop } from './desktop.js'
import { androidExamTasks, examAndroid } from '../android/exam.js'
import { examMobile, mobileTasks } from './mobile.js'

const copy = (task) => ({ ...task, id: `arkusz-${task.id}`, title: task.title.replace(/^Aplikacja [^:]+: (.)/, (_, letter) => letter.toUpperCase()) })
const APPS = [
  ['webowa', 'Aplikacja webowa (React)', [...webTasks, examWeb]],
  ['desktopowa', 'Aplikacja desktopowa (WPF)', [...desktopTasks, examDesktop]],
  ['mobilna', 'Aplikacja mobilna (.NET MAUI)', [...mobileTasks, examMobile]],
  ['android', 'Aplikacja mobilna (Android Studio)', [...androidExamTasks, examAndroid]],
].map(([id, title, tasks]) => ({ id, title, tasks: tasks.map(copy) }))
// Minuty na część w pełnym arkuszu. Sprawdzenie i pakowanie dochodzą zawsze.
export const PART_MINUTES = { console: 60, tests: 35, app: 80, documentation: 25, check: 15 }
export const RANDOM = 'losowe'

export function customExam(language) {
  const sharp = language === 'csharp'
  const groups = {
    console: (sharp ? [...consoleCs, ...Object.values(examCs)] : [...consolePython, ...Object.values(examPython)]).map(copy),
    // Nagłówek dokumentacyjny jest osobną częścią arkusza.
    tests: (sharp ? docsCs : docsPython).filter((task) => !task.id.endsWith('komentarze')).map(copy),
    apps: APPS,
  }
  return {
    id: `inf04-egzamin-wlasny${sharp ? '-cs' : ''}`, workspace: 'exam', category: 'inf04-exam', level: 'EGZAMIN', title: 'Własny arkusz', code: '', custom: true, minutes: 180, pass: 75, groups,
    // Pełna lista części, żeby aplikacja zapisywała ich szkice.
    parts: [...groups.console, ...groups.tests, ...APPS.flatMap((entry) => entry.tasks)],
    task: 'Ułóż arkusz z części, które chcesz przećwiczyć: konsola, testy, aplikacja z interfejsem i dokumentacja. Zadania możesz wybrać albo wylosować.',
    hint: 'Gdy masz mało czasu, wybierz samą konsolę i dokumentację. To najkrótszy sposób na regularne ćwiczenie.',
  }
}

const pick = (list, choice) => !choice ? null : choice === RANDOM ? list[Math.floor(Math.random() * list.length)] : list.find((task) => task.id === choice) || null
export const defaults = { console: RANDOM, tests: '', app: '', appTask: RANDOM, documentation: true, minutes: 'plan' }
export const planMinutes = (choice) => Object.entries(PART_MINUTES).reduce((sum, [key, minutes]) => sum + (key === 'check' || choice[key] ? minutes : 0), 0)
// Sama dokumentacja nie ma czego opisywać, więc arkusz potrzebuje co najmniej jednego programu.
export const isReady = (choice) => Boolean(choice.console || choice.tests || choice.app)
export function compose(item, choice) {
  const { groups } = item
  const app = choice.app === RANDOM ? groups.apps[Math.floor(Math.random() * groups.apps.length)] : groups.apps.find((entry) => entry.id === choice.app)
  const parts = [['console', pick(groups.console, choice.console)], ['tests', pick(groups.tests, choice.tests)], ['app', app ? pick(app.tasks, choice.appTask) || pick(app.tasks, RANDOM) : null]].filter(([, task]) => task)
  return { parts: parts.map(([role, task]) => ({ role, id: task.id })), documentation: Boolean(choice.documentation), minutes: choice.minutes === 'plan' ? planMinutes(choice) : Number(choice.minutes) }
}
// Arkusz z zapisanego podejścia. Zwykłe arkusze przechodzą bez zmian.
export function sheetOf(item, session) {
  if (!item.custom || !session?.sheet) return { ...item, documentation: true }
  const parts = session.sheet.parts.map(({ role, id }) => { const task = item.parts.find((entry) => entry.id === id); return task && { ...task, role } }).filter(Boolean)
  return { ...item, parts, documentation: session.sheet.documentation, minutes: session.sheet.minutes }
}
