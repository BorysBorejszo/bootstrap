// Ścieżka INF.04 wspólna dla wszystkich kursów. Wariant arkusza jest losowy, więc każdy kurs zawiera konsolę, web, desktop, aplikację mobilną, testy i teorię.
// Zadania to te same obiekty w każdym kursie, dlatego zaliczenie w jednym kursie działa w pozostałych.
import { consolePython, docsPython, examPython } from './console.js'
import { consoleCs, docsCs, examCs } from './consoleCs.js'
import { examWeb, webTasks } from './web.js'
import { desktopTasks, examDesktop } from './desktop.js'
import { examAndroid } from '../android/exam.js'
import { examMobile, mobileTasks } from './mobile.js'
import { reviewTask, theoryTasks } from './theory.js'
import { inf04Lessons } from './lessons.js'
import { submitTask } from './submit.js'
import { customExam } from './customExam.js'

// Strony egzaminu pisemnego dostępne wprost ze strony głównej.
export const writtenExams = [
  { path: '/egzamin-pisemny', tab: 'Egzamin', task: theoryTasks.find((task) => task.mode === 'exam') },
  { path: '/egzamin-pisemny/powtorka', tab: 'Błędy', task: reviewTask },
  ...[
    ['powtorki', 'Powtórki', 'Powtórki', 'Pytania wracają w rosnących odstępach: trudne częściej, opanowane rzadziej.'],
    ['szybko', 'Szybki test', 'Szybki test', '10 pytań, gra na czas albo pięć minut nauki z pytaniami i fiszkami.'],
    ['fiszki', 'Fiszki', 'Fiszki i słownik', 'Najważniejsze pojęcia po polsku i angielsku.'],
    ['sciagi', 'Ściągi', 'Ściągi', 'Kontrolki, algorytmy, składnia i skróty na jednej stronie.'],
    ['dokumenty', 'Dokumenty', 'Szablony dokumentów', 'Plan testów, raport z błędu, instrukcja i README do wypełnienia.'],
    ['sprawdz', 'Sprawdź pracę', 'Sprawdź swoją pracę', 'Wczytaj folder albo archiwum z rozwiązaniem arkusza. Pliki zostają w przeglądarce.'],
    ['raport', 'Raport', 'Raport gotowości', 'Skuteczność w działach, najsłabsze tematy i wyniki egzaminów.'],
    ['plan', 'Plan', 'Plan nauki', 'Zadania rozłożone na dni do egzaminu, cel dzienny i seria dni.'],
  ].map(([slug, tab, title, text]) => ({ path: `/egzamin-pisemny/${slug}`, tab, task: { id: `inf04-strona-${slug}`, page: slug, title, text } })),
]
export const studyPage = (slug) => writtenExams.find((entry) => entry.task.page === slug).task
export const writtenExamOf = (pathname) => writtenExams.find((entry) => entry.path === pathname.replace(/\/+$/, ''))?.task || null

export const isExamCategory = (id) => id.startsWith('inf04-')
export const inf04Categories = [
  { id: 'inf04-console', title: 'INF.04: konsola' },
  { id: 'inf04-docs', title: 'INF.04: testy i dokumentacja' },
  { id: 'inf04-web', title: 'INF.04: aplikacja webowa' },
  { id: 'inf04-desktop', title: 'INF.04: aplikacja desktopowa' },
  { id: 'inf04-mobile', title: 'INF.04: aplikacja mobilna' },
  { id: 'inf04-theory', title: 'INF.04: teoria' },
  { id: 'inf04-exam', title: 'INF.04: próbne egzaminy' },
]
export const inf04StudyCategories = [{ id: 'inf04-lessons', title: 'INF.04: przygotowanie' }]

const exam = (language, id, title, application, main) => ({
  id: `inf04-egzamin-${id}${language === 'csharp' ? '-cs' : ''}`, workspace: 'exam', category: 'inf04-exam', level: 'EGZAMIN', title, code: '', minutes: 180, pass: 75,
  parts: [(language === 'csharp' ? examCs : examPython)[main], application],
  task: `Próbny arkusz praktyczny: aplikacja konsolowa, ${application.title.split(':')[0].toLowerCase()} i dokumentacja. Masz 180 minut. Do zaliczenia potrzebujesz 75% punktów.`,
  hint: 'Zacznij od aplikacji konsolowej: zajmuje mniej czasu, a daje dużo punktów.',
})
const exams = (language) => [
  exam(language, 'mobilny', 'Próbny arkusz: wariant mobilny', examMobile, 'film'),
  exam(language, 'desktopowy', 'Próbny arkusz: wariant desktopowy', examDesktop, 'szyfr'),
  exam(language, 'webowy', 'Próbny arkusz: wariant webowy', examWeb, 'sito'),
]
// Arkusz z częścią mobilną w Android Studio, dostępny tylko w kursie Android.
export const androidSheet = exam('python', 'android', 'Próbny arkusz: wariant Android', examAndroid, 'film')
const paths = {
  python: [...consolePython, ...docsPython, submitTask, ...webTasks, ...desktopTasks, ...mobileTasks, ...theoryTasks, ...exams('python'), reviewTask, customExam('python')],
  csharp: [...consoleCs, ...docsCs, submitTask, ...webTasks, ...desktopTasks, ...mobileTasks, ...theoryTasks, ...exams('csharp'), reviewTask, customExam('csharp')],
}
const lessons = { python: inf04Lessons('python'), csharp: inf04Lessons('csharp') }

// Dokłada ścieżkę egzaminacyjną do kursu. language to język części konsolowej: „python” albo „csharp”, a sheets to dodatkowe arkusze kursu.
export const withInf04 = (course, language, sheets = []) => ({
  ...course,
  categories: [...course.categories, ...inf04Categories],
  tasks: [...course.tasks, ...sheets, ...paths[language]],
  studyCategories: [...course.studyCategories, ...inf04StudyCategories],
  lessons: [...course.lessons, ...lessons[language]],
})
