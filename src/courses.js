// Spis kursów oraz adresy URL kategorii, zadań i lekcji.
import { tasks, taskCategories } from './features/bootstrap/tasks.js'
import { studyLessons } from './features/bootstrap/lessons.js'
import { reactLessons } from './features/react/lessons.js'
import { reactTasks, reactTaskCategories } from './features/react/tasks.js'
import { pythonLessons } from './features/python/lessons.js'
import { pythonTasks, pythonTaskCategories } from './features/python/tasks.js'
import { wpfLessons } from './features/wpf/lessons.js'
import { wpfTasks, wpfTaskCategories } from './features/wpf/tasks.js'
import { djangoLessons, djangoStudyCategories } from './features/django/lessons.js'
import { djangoTasks, djangoTaskCategories } from './features/django/tasks.js'
import { androidLessons, androidStudyCategories } from './features/android/lessons.js'
import { androidTasks, androidTaskCategories } from './features/android/tasks.js'
import { androidSheet, isExamCategory, withInf04 } from './features/inf04/index.js'

const basics = [{ id: 'basics', title: 'Podstawy' }]
const base = {
  bootstrap: { name: 'Bootstrap', icon: '🎨', short: 'B', description: 'Buduj responsywne interfejsy przy użyciu komponentów i klas Bootstrapa.', categories: taskCategories, tasks, lessons: studyLessons, studyCategories: basics },
  react: { name: 'React', icon: '⚛️', short: 'JS', description: 'Twórz komponenty, pracuj ze stanem i buduj interaktywne aplikacje.', categories: reactTaskCategories, tasks: reactTasks, lessons: reactLessons, studyCategories: basics },
  python: { name: 'Python', icon: '🐍', short: 'Py', description: 'Pisz i uruchamiaj programy: algorytmy, klasy, pliki i testy z zakresu INF.04.', categories: pythonTaskCategories, tasks: pythonTasks, lessons: pythonLessons, studyCategories: [{ id: 'oop', title: 'Python i OOP' }, { id: 'unit-tests', title: 'Testy jednostkowe' }] },
  wpf: { name: 'WPF', icon: '▦', short: 'X', description: 'Twórz aplikacje desktopowe w C# i XAML, układaj kontrolki i poznawaj projektowanie okien.', categories: wpfTaskCategories, tasks: wpfTasks, lessons: wpfLessons, studyCategories: wpfTaskCategories },
  django: { name: 'Django', icon: '🦄', short: 'dj', description: 'Twórz strony i API w Pythonie: widoki, szablony, modele, formularze i testy w środowisku podobnym do PyCharma.', categories: djangoTaskCategories, tasks: djangoTasks, lessons: djangoLessons, studyCategories: djangoStudyCategories },
  android: { name: 'Android', icon: '🤖', short: 'Kt', description: 'Twórz aplikacje mobilne w Kotlinie i XML: układy, listy, ekrany i korutyny w środowisku podobnym do Android Studio, z emulatorem.', categories: androidTaskCategories, tasks: androidTasks, lessons: androidLessons, studyCategories: androidStudyCategories },
}

// Arkusz INF.04 narzuca rodzaj aplikacji, więc każdy kurs dostaje całą ścieżkę egzaminacyjną. Kurs WPF ma część konsolową w C#, a kurs Android dodatkowy arkusz w Kotlinie.
export const courses = Object.fromEntries(Object.entries(base).map(([id, course]) => [id, withInf04(course, id === 'wpf' ? 'csharp' : 'python', id === 'android' ? [androidSheet] : [])]))
export { isExamCategory }

const categoryOf = (track, mode, item) => mode === 'tasks' ? item.category : courses[track].studyCategories.some((entry) => entry.id === item.category) ? item.category : courses[track].studyCategories[0].id
export const categoriesOf = (track, mode) => mode === 'tasks' ? courses[track].categories : courses[track].studyCategories
export const itemsOf = (track, mode, category) => (mode === 'tasks' ? courses[track].tasks : courses[track].lessons).filter((item) => categoryOf(track, mode, item) === category)
// Wszystkie pozycje w kolejności kategorii, żeby „Następne” przechodziło także między kategoriami.
export const sequenceOf = (track, mode) => categoriesOf(track, mode).flatMap((category) => itemsOf(track, mode, category.id))

const oldSlug = (value) => routeSlug(value.replace(/ł/gi, ' '))
function routeSlug(value) {
  return String(value).replace(/ł/g, 'l').replace(/Ł/g, 'L').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/&/g, ' i ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function categorySlug(track, category) {
  if (track === 'react' && category.id === 'foundations') return 'usestate'
  return routeSlug(category.title)
}

export function pathOf({ track, mode, id }) {
  const item = (mode === 'tasks' ? courses[track].tasks : courses[track].lessons).find((entry) => entry.id === id)
  const category = categoriesOf(track, mode).find((entry) => entry.id === categoryOf(track, mode, item))
  const number = itemsOf(track, mode, category.id).indexOf(item) + 1
  return mode === 'tasks' ? `/${track}/${categorySlug(track, category)}/zad${number}` : `/${track}/lekcje/${categorySlug(track, category)}/lekcja${number}`
}

// Adres bez kategorii lub numeru prowadzi do pierwszej pasującej pozycji.
export function parsePath(pathname) {
  const [track, ...rest] = pathname.split('/').filter(Boolean)
  if (!Object.hasOwn(courses, track || '')) return null
  const mode = rest[0] === 'lekcje' ? 'study' : 'tasks'
  const [slug, position] = mode === 'study' ? rest.slice(1) : rest
  const categories = categoriesOf(track, mode)
  const category = categories.find((entry) => categorySlug(track, entry) === slug)
    || categories.find((entry) => oldSlug(entry.title) === slug) // dawne adresy gubiły literę „ł”
    || categories[0]
  const items = itemsOf(track, mode, category.id)
  const number = Number((mode === 'study' ? /^lekcja(\d+)$/ : /^zad(\d+)$/).exec(position || '')?.[1]) || 1
  return { track, mode, id: items[Math.min(Math.max(number, 1), items.length) - 1].id, exact: Boolean(slug) }
}
