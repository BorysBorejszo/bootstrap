import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { tasks, taskCategories } from './features/bootstrap/tasks.js'
import { studyLessons } from './features/bootstrap/lessons.js'
import { reactLessons } from './features/react/lessons.js'
import { reactTasks, reactTaskCategories, reactSolutions } from './features/react/tasks.js'
import { pythonLessons } from './features/python/lessons.js'
import { pythonTasks, pythonTaskCategories, pythonSources } from './features/python/tasks.js'
import { wpfLessons } from './features/wpf/lessons.js'
import { wpfTasks, wpfTaskCategories } from './features/wpf/tasks.js'
import { WpfLessons, WpfTasks } from './features/wpf/WpfWorkspace.jsx'
import BootstrapLessons from './features/bootstrap/Lessons.jsx'
import BootstrapTasks from './features/bootstrap/Tasks.jsx'
import ReactLessonsView from './features/react/Lessons.jsx'
import ReactTasksView from './features/react/Tasks.jsx'
import PythonLessonsView from './features/python/Lessons.jsx'
import PythonTasksView from './features/python/Tasks.jsx'
import { BottomBar, LearningSidebar, SolutionDialog, WorkspaceTopbar } from './components/WorkspaceComponents.jsx'
import HomePage from './components/HomePage.jsx'

const courseRoutes = {
  bootstrap: { categories: taskCategories, tasks, lessons: studyLessons },
  react: { categories: reactTaskCategories, tasks: reactTasks, lessons: reactLessons },
  python: { categories: pythonTaskCategories, tasks: pythonTasks, lessons: pythonLessons },
  wpf: { categories: wpfTaskCategories, tasks: wpfTasks, lessons: wpfLessons },
}

function routeSlug(value) {
  return String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
    .replace(/&/g, ' i ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

function categorySlug(track, category) {
  if (track === 'react' && category.id === 'foundations') return 'usestate'
  return routeSlug(category.title)
}

function studyCategoriesFor(track) {
  if (track === 'wpf') return [
    { id: 'xaml-basics', title: 'Podstawy XAML' },
    { id: 'layout', title: 'Układ okna' },
    { id: 'controls', title: 'Kontrolki i zdarzenia' },
  ]
  if (track === 'python') return [
    { id: 'oop', title: 'Python i OOP' },
    { id: 'unit-tests', title: 'Testy jednostkowe' },
  ]
  return [{ id: 'basics', title: 'Podstawy' }]
}

function coursePath(track, categoryId, mode = 'tasks', itemNumber = null) {
  if (mode === 'study') {
    const category = studyCategoriesFor(track).find((entry) => entry.id === categoryId) || studyCategoriesFor(track)[0]
    return `/${track}/lekcje/${categorySlug(track, category)}${itemNumber ? `/lekcja${itemNumber}` : ''}`
  }
  const category = courseRoutes[track]?.categories.find((entry) => entry.id === categoryId) || courseRoutes[track]?.categories[0]
  if (!category) return `/${track}`
  return `/${track}/${categorySlug(track, category)}${itemNumber ? `/zad${itemNumber}` : ''}`
}

function parseCoursePath(pathname) {
  const [track, ...segments] = pathname.split('/').filter(Boolean)
  const config = courseRoutes[track]
  if (!config) return null

  if (segments[0] === 'lekcje') {
    const studyCategories = studyCategoriesFor(track)
    const studyCategory = studyCategories.find((entry) => categorySlug(track, entry) === segments[1]) || studyCategories[0]
    const lessonList = ['python', 'wpf'].includes(track)
      ? config.lessons.filter((entry) => (entry.category || (track === 'python' ? 'oop' : 'xaml-basics')) === studyCategory.id)
      : config.lessons
    const lessonNumber = Number(segments[2]?.match(/^lekcja(\d+)$/)?.[1])
    return { track, mode: 'study', studyCategory: studyCategory.id, studyIndex: Number.isInteger(lessonNumber) && lessonNumber > 0 ? Math.min(lessonNumber - 1, Math.max(lessonList.length - 1, 0)) : 0 }
  }

  const category = config.categories.find((entry) => categorySlug(track, entry) === segments[0]) || config.categories[0]
  const categoryTasks = config.tasks.filter((entry) => entry.category === category.id)
  const taskNumber = Number(segments[1]?.match(/^zad(\d+)$/)?.[1])
  const taskIndex = Number.isInteger(taskNumber) && taskNumber > 0 ? Math.min(taskNumber - 1, Math.max(categoryTasks.length - 1, 0)) : 0
  return { track, mode: 'tasks', categoryId: category.id, taskId: categoryTasks[taskIndex]?.id }
}

function readClasses(code) {
  const classes = {}
  for (const match of code.matchAll(/<[^>]*data-lab-id="([\w-]+)"[^>]*>/gs)) {
    const classMatch = match[0].match(/className="([^"]*)"/)
    classes[match[1]] = classMatch?.[1] ?? ''
  }
  return classes
}

const colorFamilies = {
  blue: new Set(['blue', 'primary', 'info']),
  green: new Set(['green', 'success', 'teal']),
  red: new Set(['red', 'danger']),
  yellow: new Set(['yellow', 'warning', 'orange']),
  gray: new Set(['gray', 'grey', 'secondary']),
}

function colorFamily(color) {
  return Object.entries(colorFamilies).find(([, members]) => members.has(color))?.[0]
}

function hasExpectedClass(actual, expected) {
  if (actual.has(expected)) return true
  const expectedSpace = expected.match(/^([mp](?:[trblsexy])?)-([1-5])$/)
  if (expectedSpace) {
    const [, property, size] = expectedSpace
    if ([...actual].some((candidate) => {
      const match = candidate.match(/^([mp](?:[trblsexy])?)-([1-5])$/)
      return match && match[1] === property && Math.abs(Number(match[2]) - Number(size)) <= 1
    })) return true
  }
  const expectedMatch = expected.match(/^(.*-)(primary|success|danger|warning|info|secondary|light|dark)(.*)$/)
  if (!expectedMatch) return false
  const [, prefix, expectedColor, suffix] = expectedMatch
  const family = colorFamily(expectedColor)
  return [...actual].some((candidate) => {
    const match = candidate.match(/^(.*-)([a-z]+)(.*)$/)
    if (!match || match[1] !== prefix) return false
    const [, , candidateColor, candidateShade] = match
    const sameFamily = family && colorFamily(candidateColor) === family
    const bootstrapShade = candidateColor === expectedColor && /^-(?:subtle|emphasis|100|200|300|400|500|600|700|800|900)$/.test(candidateShade)
    return (sameFamily && candidateShade === suffix) || bootstrapShade
  })
}

function compileReactCode(source, Babel) {
  const text = source.trim()
  if (!text) return [null, 'Wpisz kod JSX, aby zobaczyć podgląd.']
  if (/<[A-Za-z][^>]*\bclassname\s*=/.test(text)) return [null, 'W JSX nazwa atrybutu jest rozróżniana wielkością liter. Użyj className z wielkim N.']
  if (/<[A-Za-z][^>]*\bclass\s*=/.test(text)) return [null, 'W JSX używaj className zamiast class.']

  try {
    const componentMatch = text.match(/(?:function\s+([A-Z][\w]*)\s*\(|(?:const|let|var)\s+([A-Z][\w]*)\s*=)/)
    let compiled
    let result
    if (componentMatch) {
      const componentName = componentMatch[1] || componentMatch[2]
      const componentSource = text
        .replace(/^\s*import\s+.*?;?\s*$/gm, '')
        .replace(/^\s*export\s+default\s+/gm, '')
        .replace(/^\s*export\s+(?=(?:function|const|let|var)\b)/gm, '')
      compiled = Babel.transform(`(() => { ${componentSource}\nreturn React.createElement(${componentName}); })()`, { presets: [['react', { runtime: 'classic' }]], filename: 'Przyklad.jsx' }).code
      result = new Function('React', 'useState', 'useEffect', 'useMemo', 'useRef', `return ${compiled};`)(React, React.useState, React.useEffect, React.useMemo, React.useRef)
    } else {
      compiled = Babel.transform(`(() => (<React.Fragment>${text}</React.Fragment>))()`, { presets: [['react', { runtime: 'classic' }]], filename: 'Przyklad.jsx' }).code
      result = new Function('React', 'useState', 'useEffect', 'useMemo', 'useRef', `return ${compiled};`)(React, React.useState, React.useEffect, React.useMemo, React.useRef)
    }
    return [result, '']
  } catch (error) {
    return [null, error.message || 'Nie udało się skompilować JSX.']
  }
}

class PreviewErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null } }
  static getDerivedStateFromError(error) { return { error } }
  render() {
    if (this.state.error) return <div className="preview-error"><strong>Błąd podczas renderowania komponentu.</strong><span>{this.state.error.message}</span><small>Sprawdź kod React i spróbuj ponownie.</small></div>
    return this.props.children
  }
}

function checkTask(lesson, code) {
  if (lesson.validate) return lesson.validate(code)
  const classes = readClasses(code)
  const classesPassed = lesson.checks.every(([target, required]) => {
    const actual = new Set((classes[target] || '').split(/\s+/).filter(Boolean))
    return required.every((name) => hasExpectedClass(actual, name))
  })
  return classesPassed && (lesson.codeChecks || []).every((fragment) => code.includes(fragment))
}

function highlightCode(source) {
  const tokenPattern = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|<\/?[A-Za-z][\w.-]*|\/?>|\b(?:const|let|var|function|return|if|else|new|true|false|null|undefined|import|from|export|default|async|await|throw|try|catch)\b|\b(?:React|useState|useEffect|useMemo|useRef|map|filter|reduce)\b|\b\d+(?:\.\d+)?\b)/g
  return source.split(tokenPattern).filter((part) => part !== undefined && part !== '').map((part, index) => {
    let tokenClass = ''
    if (/^(\/\*|\/\/)/.test(part)) tokenClass = 'syntax-comment'
    else if (/^("|'|`)/.test(part)) tokenClass = 'syntax-string'
    else if (/^<\/?[A-Za-z]/.test(part) || /^\/?>(?:)$/.test(part)) tokenClass = 'syntax-tag'
    else if (/^(const|let|var|function|return|if|else|new|true|false|null|undefined|import|from|export|default|async|await|throw|try|catch)$/.test(part)) tokenClass = 'syntax-keyword'
    else if (/^(React|useState|useEffect|useMemo|useRef|map|filter|reduce)$/.test(part)) tokenClass = 'syntax-function'
    else if (/^\d/.test(part)) tokenClass = 'syntax-number'
    return tokenClass ? <span className={tokenClass} key={index}>{part}</span> : part
  })
}

function highlightPythonCode(source) {
  const tokenPattern = /(#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:class|def|return|if|elif|else|for|while|in|is|not|and|or|True|False|None|try|except|with|as|import|from|pass|raise|break|continue)\b|\b(?:self|super|print|range|len|int|str|float|list|dict|set|ord|chr|open|enumerate|sum|max|min)\b|\b\d+(?:\.\d+)?\b)/g
  return source.split(tokenPattern).filter((part) => part !== undefined && part !== '').map((part, index) => {
    let tokenClass = ''
    if (/^#/.test(part)) tokenClass = 'syntax-comment'
    else if (/^("|')/.test(part)) tokenClass = 'syntax-string'
    else if (/^(class|def|return|if|elif|else|for|while|in|is|not|and|or|True|False|None|try|except|with|as|import|from|pass|raise|break|continue)$/.test(part)) tokenClass = 'syntax-keyword'
    else if (/^(self|super|print|range|len|int|str|float|list|dict|set|ord|chr|open|enumerate|sum|max|min)$/.test(part)) tokenClass = 'syntax-function'
    else if (/^\d/.test(part)) tokenClass = 'syntax-number'
    return tokenClass ? <span className={tokenClass} key={index}>{part}</span> : part
  })
}

const jsxTag = (tag) => ({ label: tag, insert: `<${tag}></${tag}>`, kind: 'Element JSX' })
const jsxVoidTag = (tag) => ({ label: tag, insert: `<${tag} />`, kind: 'Element JSX' })
const codeCompletions = [
  jsxTag('button'), jsxTag('a'), jsxTag('article'), jsxTag('aside'), jsxTag('b'), jsxTag('div'), jsxTag('footer'),
  jsxTag('form'), jsxTag('h1'), jsxTag('h2'), jsxTag('h3'), jsxTag('header'), jsxTag('label'), jsxTag('li'),
  jsxTag('main'), jsxTag('nav'), jsxTag('ol'), jsxTag('option'), jsxTag('p'), jsxTag('section'), jsxTag('select'),
  jsxTag('span'), jsxTag('strong'), jsxTag('textarea'), jsxTag('ul'), jsxVoidTag('img'), jsxVoidTag('input'),
  { label: 'Button', insert: 'Button', kind: 'Komponent' },
  { label: 'onClick', insert: 'onClick={() => }', cursor: 12, kind: 'Zdarzenie React' },
  { label: 'onChange', insert: 'onChange={(event) => }', cursor: 21, kind: 'Zdarzenie React' },
  { label: 'onSubmit', insert: 'onSubmit={(event) => }', cursor: 21, kind: 'Zdarzenie React' },
  { label: 'className', insert: 'className=""', cursor: 10, kind: 'Atrybut JSX' },
  { label: 'htmlFor', insert: 'htmlFor=""', cursor: 9, kind: 'Atrybut JSX' },
  { label: 'value', insert: 'value={}', cursor: 7, kind: 'Atrybut JSX' },
  { label: 'key', insert: 'key={}', cursor: 5, kind: 'Atrybut JSX' },
  { label: 'useState', insert: 'React.useState()', cursor: 16, kind: 'Hook React' },
  { label: 'useEffect', insert: 'React.useEffect(() => {}, [])', cursor: 20, kind: 'Hook React' },
  { label: 'useMemo', insert: 'React.useMemo(() => , [])', cursor: 19, kind: 'Hook React' },
  { label: 'children', insert: 'children', kind: 'Props' },
  { label: 'props', insert: 'props', kind: 'Props' },
  { label: 'map', insert: 'map((item) => )', cursor: 12, kind: 'Metoda tablicy' },
  { label: 'filter', insert: 'filter((item) => )', cursor: 15, kind: 'Metoda tablicy' },
  { label: 'find', insert: 'find((item) => )', cursor: 13, kind: 'Metoda tablicy' },
  { label: 'reduce', insert: 'reduce((total, item) => total + item, 0)', kind: 'Metoda tablicy' },
  { label: 'const', insert: 'const ', kind: 'JavaScript' },
  { label: 'function', insert: 'function ', kind: 'JavaScript' },
  { label: 'return', insert: 'return ', kind: 'JavaScript' },
  { label: 'import', insert: 'import ', kind: 'JavaScript' },
  ...['btn', 'btn-primary', 'btn-secondary', 'btn-success', 'btn-danger', 'btn-warning', 'btn-info', 'btn-outline-primary', 'form-control', 'form-label', 'card', 'card-body', 'container', 'row', 'col-md-4', 'd-flex', 'gap-3', 'p-3', 'm-3', 'text-center', 'text-primary', 'bg-light'].map((name) => ({ label: name, insert: name, kind: 'Klasa Bootstrap' })),
]

const pythonCompletions = [
  { label: 'print', insert: 'print()', cursor: 6, kind: 'Funkcja wbudowana', signature: 'print(*objects, sep=" ", end="\\n")', detail: 'Wyświetla wartości w konsoli.' },
  { label: 'input', insert: 'input()', cursor: 6, kind: 'Funkcja wbudowana', signature: 'input(prompt="")', detail: 'Pobiera tekst wpisany przez użytkownika.' },
  { label: 'len', insert: 'len()', cursor: 4, kind: 'Funkcja wbudowana', signature: 'len(obj)', detail: 'Zwraca liczbę elementów obiektu.' },
  { label: 'range', insert: 'range()', cursor: 6, kind: 'Funkcja wbudowana', signature: 'range(start, stop, step)', detail: 'Tworzy zakres liczb całkowitych.' },
  { label: 'enumerate', insert: 'enumerate()', cursor: 10, kind: 'Funkcja wbudowana', signature: 'enumerate(iterable, start=0)', detail: 'Zwraca indeks i element podczas iteracji.' },
  { label: 'sum', insert: 'sum()', cursor: 4, kind: 'Funkcja wbudowana', signature: 'sum(iterable, start=0)', detail: 'Sumuje wartości w kolekcji.' },
  { label: 'min', insert: 'min()', cursor: 4, kind: 'Funkcja wbudowana', signature: 'min(iterable)', detail: 'Zwraca najmniejszą wartość.' },
  { label: 'max', insert: 'max()', cursor: 4, kind: 'Funkcja wbudowana', signature: 'max(iterable)', detail: 'Zwraca największą wartość.' },
  { label: 'sorted', insert: 'sorted()', cursor: 7, kind: 'Funkcja wbudowana', signature: 'sorted(iterable, key=None, reverse=False)', detail: 'Zwraca nową, posortowaną listę.' },
  { label: 'abs', insert: 'abs()', cursor: 4, kind: 'Funkcja wbudowana', signature: 'abs(number)', detail: 'Zwraca wartość bezwzględną.' },
  { label: 'round', insert: 'round()', cursor: 6, kind: 'Funkcja wbudowana', signature: 'round(number, ndigits=None)', detail: 'Zaokrągla liczbę.' },
  { label: 'int', insert: 'int()', cursor: 4, kind: 'Funkcja wbudowana', signature: 'int(value)', detail: 'Konwertuje wartość na liczbę całkowitą.' },
  { label: 'float', insert: 'float()', cursor: 6, kind: 'Funkcja wbudowana', signature: 'float(value)', detail: 'Konwertuje wartość na liczbę zmiennoprzecinkową.' },
  { label: 'str', insert: 'str()', cursor: 4, kind: 'Funkcja wbudowana', signature: 'str(object)', detail: 'Konwertuje wartość na tekst.' },
  { label: 'bool', insert: 'bool()', cursor: 5, kind: 'Funkcja wbudowana', signature: 'bool(value)', detail: 'Konwertuje wartość na prawdę lub fałsz.' },
  { label: 'list', insert: 'list()', cursor: 5, kind: 'Typ wbudowany', signature: 'list(iterable=())', detail: 'Tworzy listę.' },
  { label: 'dict', insert: 'dict()', cursor: 5, kind: 'Typ wbudowany', signature: 'dict(**kwargs)', detail: 'Tworzy słownik.' },
  { label: 'set', insert: 'set()', cursor: 4, kind: 'Typ wbudowany', signature: 'set(iterable=())', detail: 'Tworzy zbiór unikalnych elementów.' },
  { label: 'tuple', insert: 'tuple()', cursor: 6, kind: 'Typ wbudowany', signature: 'tuple(iterable=())', detail: 'Tworzy krotkę.' },
  { label: 'isinstance', insert: 'isinstance()', cursor: 11, kind: 'Funkcja wbudowana', signature: 'isinstance(object, classinfo)', detail: 'Sprawdza, czy obiekt jest danego typu.' },
  { label: 'open', insert: 'open()', cursor: 5, kind: 'Funkcja wbudowana', signature: 'open(file, mode="r", encoding=None)', detail: 'Otwiera plik do odczytu lub zapisu.' },
  { label: 'class', insert: 'class ', kind: 'Słowo kluczowe', signature: 'class Nazwa:', detail: 'Definiuje nową klasę.' },
  { label: 'def', insert: 'def ', kind: 'Słowo kluczowe', signature: 'def nazwa(parametry):', detail: 'Definiuje funkcję lub metodę.' },
  { label: 'if', insert: 'if ', kind: 'Słowo kluczowe', signature: 'if warunek:', detail: 'Wykonuje blok dla prawdziwego warunku.' },
  { label: 'elif', insert: 'elif ', kind: 'Słowo kluczowe', detail: 'Dodaje kolejny warunek w instrukcji if.' },
  { label: 'else', insert: 'else:', kind: 'Słowo kluczowe', detail: 'Wykonuje blok, gdy wcześniejsze warunki są fałszywe.' },
  { label: 'for', insert: 'for ', kind: 'Słowo kluczowe', signature: 'for element in kolekcja:', detail: 'Iteruje po elementach kolekcji.' },
  { label: 'while', insert: 'while ', kind: 'Słowo kluczowe', signature: 'while warunek:', detail: 'Powtarza blok, dopóki warunek jest prawdziwy.' },
  { label: 'in', insert: 'in ', kind: 'Słowo kluczowe', detail: 'Wskazuje kolekcję w pętli lub sprawdza przynależność.' },
  { label: 'pass', insert: 'pass', kind: 'Słowo kluczowe', detail: 'Wstawia pusty blok instrukcji.' },
  { label: 'import', insert: 'import ', kind: 'Słowo kluczowe', detail: 'Importuje moduł.' },
  { label: 'from', insert: 'from ', kind: 'Słowo kluczowe', detail: 'Importuje element z modułu.' },
  { label: 'as', insert: 'as ', kind: 'Słowo kluczowe', detail: 'Nadaje alias importowi lub zmiennej.' },
  { label: 'True', insert: 'True', kind: 'Stała', detail: 'Wartość logiczna prawda.' },
  { label: 'False', insert: 'False', kind: 'Stała', detail: 'Wartość logiczna fałsz.' },
  { label: 'None', insert: 'None', kind: 'Stała', detail: 'Brak wartości.' },
  { label: 'return', insert: 'return ', kind: 'Słowo kluczowe', detail: 'Zwraca wynik z funkcji.' },
  { label: 'self', insert: 'self', kind: 'Parametr metody', detail: 'Odnosi się do bieżącego obiektu klasy.' },
  { label: '__init__', insert: '__init__(self):\n    ', kind: 'Metoda specjalna', signature: 'def __init__(self, ...):', detail: 'Inicjalizuje nowy obiekt.' },
  { label: '__str__', insert: '__str__(self):\n    return ""', cursor: 27, kind: 'Metoda specjalna', signature: 'def __str__(self):', detail: 'Zwraca czytelną tekstową reprezentację obiektu.' },
  { label: 'super', insert: 'super()', cursor: 6, kind: 'Funkcja wbudowana', signature: 'super()', detail: 'Udostępnia metody klasy bazowej.' },
  { label: '@property', insert: '@property\n', kind: 'Dekorator', detail: 'Udostępnia metodę tak, jakby była atrybutem.' },
  { label: '@staticmethod', insert: '@staticmethod\n', kind: 'Dekorator', detail: 'Definiuje metodę, która nie przyjmuje self ani cls.' },
  { label: 'try', insert: 'try:\n    \nexcept Exception as error:\n    ', cursor: 10, kind: 'Słowo kluczowe', detail: 'Obsługuje wyjątki.' },
  { label: 'with', insert: 'with ', kind: 'Słowo kluczowe', detail: 'Zarządza zasobem, np. otwartym plikiem.' },
]

const pythonMemberCompletions = {
  list: [
    { label: 'append', insert: 'append()', cursor: 7, kind: 'Metoda listy', signature: 'append(object)', detail: 'Dodaje element na końcu listy.' },
    { label: 'extend', insert: 'extend()', cursor: 7, kind: 'Metoda listy', signature: 'extend(iterable)', detail: 'Dodaje elementy z innej kolekcji.' },
    { label: 'insert', insert: 'insert()', cursor: 7, kind: 'Metoda listy', signature: 'insert(index, object)', detail: 'Wstawia element pod wybranym indeksem.' },
    { label: 'remove', insert: 'remove()', cursor: 7, kind: 'Metoda listy', signature: 'remove(value)', detail: 'Usuwa pierwsze wystąpienie wartości.' },
    { label: 'pop', insert: 'pop()', cursor: 4, kind: 'Metoda listy', signature: 'pop(index=-1)', detail: 'Usuwa i zwraca element.' },
    { label: 'sort', insert: 'sort()', cursor: 5, kind: 'Metoda listy', signature: 'sort(key=None, reverse=False)', detail: 'Sortuje listę w miejscu.' },
    { label: 'reverse', insert: 'reverse()', cursor: 8, kind: 'Metoda listy', signature: 'reverse()', detail: 'Odwraca kolejność elementów.' },
    { label: 'count', insert: 'count()', cursor: 6, kind: 'Metoda listy', signature: 'count(value)', detail: 'Liczy wystąpienia wartości.' },
    { label: 'index', insert: 'index()', cursor: 6, kind: 'Metoda listy', signature: 'index(value)', detail: 'Zwraca indeks pierwszego wystąpienia.' },
    { label: 'clear', insert: 'clear()', cursor: 6, kind: 'Metoda listy', signature: 'clear()', detail: 'Usuwa wszystkie elementy.' },
  ],
  dict: [
    { label: 'get', insert: 'get()', cursor: 4, kind: 'Metoda słownika', signature: 'get(key, default=None)', detail: 'Pobiera wartość bez błędu dla brakującego klucza.' },
    { label: 'keys', insert: 'keys()', cursor: 5, kind: 'Metoda słownika', signature: 'keys()', detail: 'Zwraca klucze słownika.' },
    { label: 'values', insert: 'values()', cursor: 7, kind: 'Metoda słownika', signature: 'values()', detail: 'Zwraca wartości słownika.' },
    { label: 'items', insert: 'items()', cursor: 6, kind: 'Metoda słownika', signature: 'items()', detail: 'Zwraca pary klucz i wartość.' },
    { label: 'update', insert: 'update()', cursor: 7, kind: 'Metoda słownika', signature: 'update(other)', detail: 'Aktualizuje słownik innymi parami.' },
    { label: 'pop', insert: 'pop()', cursor: 4, kind: 'Metoda słownika', signature: 'pop(key)', detail: 'Usuwa klucz i zwraca jego wartość.' },
    { label: 'clear', insert: 'clear()', cursor: 6, kind: 'Metoda słownika', signature: 'clear()', detail: 'Usuwa wszystkie pary.' },
  ],
  str: [
    { label: 'lower', insert: 'lower()', cursor: 6, kind: 'Metoda tekstu', signature: 'lower()', detail: 'Zmienia litery na małe.' },
    { label: 'upper', insert: 'upper()', cursor: 6, kind: 'Metoda tekstu', signature: 'upper()', detail: 'Zmienia litery na wielkie.' },
    { label: 'strip', insert: 'strip()', cursor: 6, kind: 'Metoda tekstu', signature: 'strip(chars=None)', detail: 'Usuwa białe znaki z początku i końca.' },
    { label: 'split', insert: 'split()', cursor: 6, kind: 'Metoda tekstu', signature: 'split(sep=None, maxsplit=-1)', detail: 'Dzieli tekst na listę fragmentów.' },
    { label: 'replace', insert: 'replace()', cursor: 8, kind: 'Metoda tekstu', signature: 'replace(old, new)', detail: 'Zamienia fragment tekstu.' },
    { label: 'find', insert: 'find()', cursor: 5, kind: 'Metoda tekstu', signature: 'find(sub)', detail: 'Zwraca indeks tekstu lub -1.' },
    { label: 'count', insert: 'count()', cursor: 6, kind: 'Metoda tekstu', signature: 'count(sub)', detail: 'Liczy wystąpienia fragmentu.' },
    { label: 'startswith', insert: 'startswith()', cursor: 11, kind: 'Metoda tekstu', signature: 'startswith(prefix)', detail: 'Sprawdza początek tekstu.' },
    { label: 'endswith', insert: 'endswith()', cursor: 9, kind: 'Metoda tekstu', signature: 'endswith(suffix)', detail: 'Sprawdza koniec tekstu.' },
  ],
  file: [
    { label: 'read', insert: 'read()', cursor: 5, kind: 'Metoda pliku', signature: 'read(size=-1)', detail: 'Odczytuje zawartość pliku.' },
    { label: 'readline', insert: 'readline()', cursor: 9, kind: 'Metoda pliku', signature: 'readline()', detail: 'Odczytuje jeden wiersz.' },
    { label: 'readlines', insert: 'readlines()', cursor: 10, kind: 'Metoda pliku', signature: 'readlines()', detail: 'Odczytuje wiersze jako listę.' },
    { label: 'write', insert: 'write()', cursor: 6, kind: 'Metoda pliku', signature: 'write(text)', detail: 'Zapisuje tekst do pliku.' },
    { label: 'close', insert: 'close()', cursor: 6, kind: 'Metoda pliku', signature: 'close()', detail: 'Zamyka plik.' },
  ],
}

function getPythonReference(name, source) {
  const userFunction = [...source.matchAll(new RegExp(`^\\s*def\\s+${name}\\s*\\(([^)]*)\\)`, 'gm'))].at(-1)
  if (userFunction) return { title: name, signature: `${name}(${userFunction[1]})`, detail: 'Funkcja zdefiniowana w tym kodzie.' }
  const completion = [...pythonCompletions, ...Object.values(pythonMemberCompletions).flat()].find((entry) => entry.label === name)
  return completion ? { title: completion.label, signature: completion.signature || completion.label, detail: completion.detail || completion.kind } : null
}

function getPopupPosition(source, textarea) {
  const before = source.slice(0, textarea.selectionStart)
  const line = before.split('\n').length - 1
  const column = before.length - before.lastIndexOf('\n') - 1
  return { top: Math.max(12, 15 + line * 23 - textarea.scrollTop + 24), left: Math.max(58, 59 + column * 8.4 - textarea.scrollLeft) }
}

const strongerHints = {
  button: 'W className przycisku „Zapisz” połącz klasę bazową btn z wariantem btn-primary.',
  buttonVariants: 'Dodaj btn btn-primary do „Główna akcja”, a btn btn-outline-secondary do „Wróć”.',
  colorButtons: 'W className dodaj btn oraz warianty: success dla Zapisz, danger dla Usuń, warning dla Ostrzeżenie i info dla Pomoc.',
  center: 'Na kontenerze data-lab-id="stage” użyj d-flex, justify-content-center i align-items-center.',
  spacing: 'Na data-lab-id="padded” użyj p-4, bg-light, border, rounded. Na data-lab-id="margin” użyj mt-4, p-2, bg-primary, text-white.',
  typography: 'Użyj text-primary i fw-semibold na etykiecie, display-6 i fw-bold na h2, a lead i text-secondary na opisie.',
  colorPalette: 'Dodaj badge oraz text-bg-success, text-bg-info, text-bg-warning i text-bg-danger do odpowiednich etykiet.',
  inf04Form: 'Dodaj form-group m-4 do kontenera oraz form-control do inputa o id website.',
  inf04Switch: 'Użyj btn btn-success na przycisku; form-check form-switch na wrapperze; form-check-input na inputie i form-check-label na labelu.',
  inf04ButtonPalette: 'Każdy button potrzebuje btn oraz wariantu odpowiadającego jego nazwie, np. btn-primary lub btn-success.',
  inf04Gallery: 'Na każdym img ustaw className="rounded m-1" i zachowaj alt oraz key.',
  inf04Utilities: 'Sekcji nadaj p-4; pierwszemu akapitowi text-primary text-start lead text-capitalize; drugiemu m-3 text-success text-nowrap.',
  form: 'Uzupełnij trzy className: mb-3 na grupie, form-label na labelu, form-control na inputie.',
  switch: 'Wrapper: form-check form-switch. Input: form-check-input. Label: form-check-label.',
  alert: 'Na elemencie data-lab-id="alert” ustaw alert oraz wariant alert-info.',
  card: 'Zewnętrzny element: card shadow-sm. Wewnętrzny element: card-body.',
  navbar: 'Nav: navbar bg-primary navbar-dark px-3. Wnętrze: container-fluid. Marka: navbar-brand.',
  grid: 'Main: container. Wiersz: row g-4. Każda kolumna: col-md-4.',
  page: 'Dodaj wymagane klasy Bootstrap do kontenera, nav, marki, main, hero, etykiety, h1, opisu, CTA, karty, badge i stopki.',
  'react-task-jsx': 'W komponencie App zwróć elementy h1 i p wewnątrz main.',
  'react-task-component': 'Zdefiniuj Greeting({ name }) i wyrenderuj <Greeting name="..." /> dwa razy z różnymi wartościami.',
  'react-task-state': 'Użyj React.useState(0). W obu onClick wywołaj setCount(count + 1) i setCount(count - 1).',
  'react-task-map': 'W liście użyj tasks.map(task => <li key={task.id}>{task.title}</li>).',
  'react-task-filter': 'Obsłuż input przez onChange i setQuery. Przed map użyj filter z porównaniem title.toLowerCase() i query.toLowerCase().',
  'react-task-app': 'Potrzebujesz onSubmit do dodawania do tasks przez setTasks, onClick do zmiany done oraz filter + map do wyświetlenia listy.',
  'react-task-holiday-list': 'Zrób całość w App: state dla zadań, inputa i błędu; filter policzy oba liczniki; formularz sprawdzi tekst po trim(). Użyj className="form-control", className="btn btn-success" oraz key={zadanie.id}.',
  'react-task-cart': 'Użyj klas Bootstrapa bg-info-subtle, container, row, border-bottom, btn-danger, text-primary-emphasis i fw-bold. Basket przechowuje tylko { productId, quantity }; dane produktu pobieraj przez find.',
  'react-task-site': 'Zbuduj stronę z navbar, container, row g-3 i kolumn col-md-4. Użyj btn btn-primary, useState i courses.map.',
}

const PROGRESS_STORAGE_KEY = 'bootstrap-react-lab-progress-v1'

function readStoredProgress() {
  try {
    const saved = window.localStorage.getItem(PROGRESS_STORAGE_KEY)
    const parsed = saved ? JSON.parse(saved) : null
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function restoreDrafts(items, storedDrafts) {
  return Object.fromEntries(items.map((entry) => [
    entry.id,
    typeof storedDrafts?.[entry.id] === 'string' ? storedDrafts[entry.id] : entry.code,
  ]))
}

function App() {
  const allTasks = [...tasks, ...reactTasks, ...pythonTasks, ...wpfTasks]
  const allStudyLessons = [...studyLessons, ...reactLessons, ...pythonLessons, ...wpfLessons]
  const savedProgressRef = useRef(null)
  if (!savedProgressRef.current) savedProgressRef.current = readStoredProgress()
  const savedProgress = savedProgressRef.current
  const initialRoute = parseCoursePath(window.location.pathname)
  const initialTrack = initialRoute?.track || (['bootstrap', 'react', 'python', 'wpf'].includes(savedProgress.track) ? savedProgress.track : 'bootstrap')
  const initialMode = initialRoute?.mode || (['tasks', 'study'].includes(savedProgress.mode) ? savedProgress.mode : 'tasks')
  const initialTaskCollection = initialTrack === 'react' ? reactTasks : initialTrack === 'python' ? pythonTasks : initialTrack === 'wpf' ? wpfTasks : tasks
  const initialTaskCategoryList = initialTrack === 'react' ? reactTaskCategories : initialTrack === 'python' ? pythonTaskCategories : initialTrack === 'wpf' ? wpfTaskCategories : taskCategories
  const savedTask = initialTaskCollection.find((entry) => entry.id === savedProgress.activeTaskId)
  const initialCategory = initialRoute?.mode === 'tasks' ? initialRoute.categoryId : initialTaskCategoryList.some((category) => category.id === savedProgress.categoryId)
    ? savedProgress.categoryId
    : initialTaskCategoryList.some((category) => category.id === savedTask?.category) ? savedTask.category : initialTaskCategoryList[0].id
  const initialTaskList = initialTaskCollection.filter((entry) => entry.category === initialCategory)
  const initialVisibleTask = initialRoute?.mode === 'tasks'
    ? initialTaskList.find((entry) => entry.id === initialRoute.taskId) || initialTaskList[0]
    : initialTaskList.find((entry) => entry.id === savedProgress.activeTaskId) || initialTaskList[0]
  const initialActiveIndex = initialVisibleTask ? initialTaskCollection.findIndex((entry) => entry.id === initialVisibleTask.id) : 0
  const initialStudyCollection = initialTrack === 'react' ? reactLessons : initialTrack === 'python' ? pythonLessons : initialTrack === 'wpf' ? wpfLessons : studyLessons
  const savedStudyLesson = initialStudyCollection.find((entry) => entry.id === savedProgress.activeStudyId)
  const initialStudyCategory = initialRoute?.mode === 'study' ? initialRoute.studyCategory : initialTrack === 'python' && savedStudyLesson?.category === 'unit-tests' ? 'unit-tests' : initialTrack === 'wpf' ? savedStudyLesson?.category || 'xaml-basics' : 'oop'
  const initialVisibleStudyCollection = ['python', 'wpf'].includes(initialTrack) ? initialStudyCollection.filter((entry) => (entry.category || (initialTrack === 'python' ? 'oop' : 'xaml-basics')) === initialStudyCategory) : initialStudyCollection
  const initialStudyIndex = initialRoute?.mode === 'study' ? initialRoute.studyIndex : Math.max(0, initialVisibleStudyCollection.findIndex((entry) => entry.id === savedProgress.activeStudyId))
  const validTaskIds = new Set(allTasks.map((entry) => entry.id))
  const [track, setTrack] = useState(initialTrack)
  const [view, setView] = useState(initialRoute ? 'workspace' : 'home')
  const [theme, setTheme] = useState(() => {
    try {
      const savedTheme = localStorage.getItem('programming-lab-theme')
      return ['light', 'dark', 'oled'].includes(savedTheme) ? savedTheme : 'oled'
    } catch { return 'oled' }
  })
  const [mode, setMode] = useState(initialMode)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [solutionOpen, setSolutionOpen] = useState(false)
  const [autocompleteEnabled, setAutocompleteEnabled] = useState(true)
  const [syntaxEnabled, setSyntaxEnabled] = useState(true)
  const [hintVisible, setHintVisible] = useState(false)
  const [strongHintVisible, setStrongHintVisible] = useState(false)
  const [taskDescriptionOpen, setTaskDescriptionOpen] = useState(true)
  const [activeIndex, setActiveIndex] = useState(initialActiveIndex)
  const [categoryId, setCategoryId] = useState(initialCategory)
  const [studyIndex, setStudyIndex] = useState(initialStudyIndex)
  const [pythonStudyCategory, setPythonStudyCategory] = useState(initialStudyCategory)
  const [drafts, setDrafts] = useState(() => restoreDrafts(allTasks, savedProgress.drafts))
  const [studyDrafts, setStudyDrafts] = useState(() => restoreDrafts(allStudyLessons, savedProgress.studyDrafts))
  const [completed, setCompleted] = useState(() => Array.isArray(savedProgress.completed) ? savedProgress.completed.filter((id) => validTaskIds.has(id)) : [])
  const trackProgress = [
    { id: 'bootstrap', name: 'Bootstrap', icon: '🎨', description: 'Buduj responsywne interfejsy przy użyciu komponentów i klas Bootstrapa.', items: tasks },
    { id: 'react', name: 'React', icon: '⚛️', description: 'Twórz komponenty, pracuj ze stanem i buduj interaktywne aplikacje.', items: reactTasks },
    { id: 'python', name: 'Python', icon: '🐍', description: 'Poznaj programowanie obiektowe, algorytmy i przygotuj się do zadań INF.04.', items: pythonTasks },
    { id: 'wpf', name: 'WPF', icon: '▦', description: 'Twórz aplikacje desktopowe w C# i XAML, układaj kontrolki i poznawaj projektowanie okien.', items: wpfTasks },
  ].map((path) => {
    const done = path.items.filter((entry) => completed.includes(entry.id)).length
    return { ...path, taskCount: path.items.length, done, percent: path.items.length ? Math.round((done / path.items.length) * 100) : 0 }
  })
  const gutterRef = useRef(null)
  const editorRef = useRef(null)
  const settingsRef = useRef(null)
  const [autocomplete, setAutocomplete] = useState(null)
  const [editorScroll, setEditorScroll] = useState({ top: 0, left: 0 })
  const [caretPosition, setCaretPosition] = useState({ line: 1, column: 1 })
  const [pythonInfo, setPythonInfo] = useState(null)
  const activeStudyLessons = track === 'react' ? reactLessons : track === 'python' ? pythonLessons : track === 'wpf' ? wpfLessons : studyLessons
  const activeTasks = track === 'react' ? reactTasks : track === 'python' ? pythonTasks : track === 'wpf' ? wpfTasks : tasks
  const activeTaskCategories = track === 'react' ? reactTaskCategories : track === 'python' ? pythonTaskCategories : track === 'wpf' ? wpfTaskCategories : taskCategories
  const itemList = mode === 'tasks' ? activeTasks.filter((entry) => entry.category === categoryId) : ['python', 'wpf'].includes(track) ? activeStudyLessons.filter((entry) => (entry.category || (track === 'python' ? 'oop' : 'xaml-basics')) === pythonStudyCategory) : activeStudyLessons
  const activeTask = activeTasks[activeIndex]
  const itemIndex = mode === 'tasks' ? itemList.findIndex((entry) => entry.id === activeTask?.id) : studyIndex
  const item = itemList[itemIndex]
  const code = mode === 'tasks' ? drafts[item.id] : studyDrafts[item.id]
  const [compiledState, setCompiledState] = useState({ element: null, error: '', loading: true })
  const passed = mode === 'tasks' && checkTask(item, code)

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme
    try { localStorage.setItem('programming-lab-theme', theme) } catch { /* Motyw działa także bez dostępu do localStorage. */ }
  }, [theme])

  function animateChange(update, event) {
    const root = document.documentElement
    const bounds = event?.currentTarget?.getBoundingClientRect()
    const x = bounds ? bounds.left + bounds.width / 2 : window.innerWidth / 2
    const y = bounds ? bounds.top + bounds.height / 2 : window.innerHeight / 2
    const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y))
    root.style.setProperty('--reveal-x', `${x}px`)
    root.style.setProperty('--reveal-y', `${y}px`)
    root.style.setProperty('--reveal-radius', `${radius}px`)
    if (document.startViewTransition && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      document.startViewTransition(() => flushSync(update))
    } else update()
  }

  function chooseTheme(nextTheme, event) {
    if (nextTheme !== theme) animateChange(() => setTheme(nextTheme), event)
  }

  function navigateToPath(path, replace = false) {
    if (window.location.pathname === path) return
    window.history[replace ? 'replaceState' : 'pushState']({}, '', path)
  }

  function applyBrowserPath() {
    const route = parseCoursePath(window.location.pathname)
    if (!route) { setView('home'); return }
    const config = courseRoutes[route.track]
    setView('workspace')
    setTrack(route.track)
    setMode(route.mode)
    if (route.mode === 'tasks') {
      setCategoryId(route.categoryId)
      setActiveIndex(config.tasks.findIndex((entry) => entry.id === route.taskId))
    } else {
      setPythonStudyCategory(route.studyCategory)
      setStudyIndex(route.studyIndex)
    }
    setHintVisible(false)
    setStrongHintVisible(false)
    setAutocomplete(null)
    setPythonInfo(null)
    setSolutionOpen(false)
  }

  useEffect(() => {
    window.addEventListener('popstate', applyBrowserPath)
    return () => window.removeEventListener('popstate', applyBrowserPath)
  }, [])

  useEffect(() => {
    if (!settingsOpen) return undefined
    const closeOnOutsideClick = (event) => {
      const settings = settingsRef.current
      if (settings && (settings.contains(event.target) || event.composedPath?.().includes(settings))) return
      setSettingsOpen(false)
    }
    const closeOnEscape = (event) => { if (event.key === 'Escape') setSettingsOpen(false) }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [settingsOpen])

  useEffect(() => {
    if (!solutionOpen) return undefined
    const closeOnEscape = (event) => { if (event.key === 'Escape') setSolutionOpen(false) }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [solutionOpen])

  useEffect(() => {
    let active = true
    if (track === 'python' || track === 'wpf') {
      setCompiledState({ element: null, error: '', loading: false })
      return () => { active = false }
    }
    setCompiledState({ element: null, error: '', loading: true })
    import('@babel/standalone').then((BabelModule) => {
      const Babel = BabelModule.default?.transform ? BabelModule.default : BabelModule
      const [element, error] = compileReactCode(code, Babel)
      if (active) setCompiledState({ element, error, loading: false })
    }).catch((error) => {
      if (active) setCompiledState({ element: null, error: error.message || 'Nie udało się załadować kompilatora JSX.', loading: false })
    })
    return () => { active = false }
  }, [code, track])

  const { element: compiledExample, error: compileError, loading: compileLoading } = compiledState

  useEffect(() => {
    if (mode === 'tasks' && passed) setCompleted((done) => done.includes(item.id) ? done : [...done, item.id])
  }, [mode, item.id, passed])

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify({
          track,
          mode,
          categoryId,
          pythonStudyCategory,
          activeTaskId: mode === 'tasks' ? item.id : activeTask?.id,
          activeStudyId: mode === 'study' ? item.id : activeStudyLessons[studyIndex]?.id,
          completed,
          drafts,
          studyDrafts,
        }))
      } catch {
        // Storage can be disabled or full; the app remains usable for this session.
      }
    }, 250)
    return () => window.clearTimeout(timer)
  }, [track, mode, categoryId, pythonStudyCategory, item.id, activeTask?.id, activeStudyLessons, studyIndex, completed, drafts, studyDrafts])

  const updateCode = (value) => {
    if (mode === 'tasks') setDrafts((current) => ({ ...current, [item.id]: value }))
    else setStudyDrafts((current) => ({ ...current, [item.id]: value }))
  }

  function getPythonSuggestions(value, before, force) {
    const memberMatch = before.match(/\b([A-Za-z_]\w*)\.([A-Za-z_]\w*)?$/)
    if (memberMatch) {
      const [, receiver, typedMember = ''] = memberMatch
      let members
      if (receiver === 'self') {
        const names = new Set([
          ...[...value.matchAll(/\bself\.([A-Za-z_]\w*)/g)].map((match) => match[1]),
          ...[...value.matchAll(/^\s*def\s+([A-Za-z_]\w*)\s*\(\s*self\b[^)]*\)/gm)].map((match) => match[1]),
        ])
        members = [...names].map((name) => ({ label: name, insert: `${name}()`, kind: 'Atrybut lub metoda klasy', signature: `${name} — element bieżącego obiektu`, detail: 'Zdefiniowane w tej klasie.' }))
      } else {
        const escaped = receiver.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
        const assigned = new RegExp(`\\b${escaped}\\s*(?::[^=]+)?=\\s*`, 'g')
        const assignment = [...value.matchAll(assigned)].at(-1)?.[0] || ''
        const tail = value.slice(value.lastIndexOf(assignment) + assignment.length)
        const kind = /^(?:\[|list\s*\()/.test(tail) ? 'list'
          : /^(?:\{|dict\s*\()/.test(tail) ? 'dict'
            : /^(?:["'\u0060]|str\s*\()/.test(tail) ? 'str'
              : /^(?:open\s*\(|.*\bwith\s+open\([^\n]*\)\s+as\s*)/.test(tail) ? 'file' : ''
        members = kind ? pythonMemberCompletions[kind] : Object.values(pythonMemberCompletions).flat()
      }
      const prefix = typedMember.toLowerCase()
      return { prefix, start: before.length - typedMember.length, entries: members.filter((entry) => entry.label.toLowerCase().startsWith(prefix)).slice(0, 12) }
    }

    const word = before.match(/[A-Za-z_]\w*$/)
    const prefix = word?.[0].toLowerCase() || ''
    if (!prefix && !force) return { prefix, start: before.length, entries: [] }
    const localNames = [...value.matchAll(/^\s*(?:def|class)\s+([A-Za-z_]\w*)|^\s*([A-Za-z_]\w*)\s*=/gm)]
      .map((match) => match[1] || match[2])
      .filter((name) => name && !pythonCompletions.some((entry) => entry.label === name))
    const localEntries = [...new Set(localNames)].map((name) => ({ label: name, insert: name, kind: 'Nazwa z tego pliku', detail: 'Zdefiniowana w bieżącym kodzie.' }))
    return { prefix, start: before.length - (word?.[0].length || 0), entries: [...localEntries, ...pythonCompletions].filter((entry) => entry.label.toLowerCase().startsWith(prefix)).slice(0, 12) }
  }

  function updateSuggestions(value, cursor, textarea, force = false) {
    setPythonInfo(null)
    if (!autocompleteEnabled) { setAutocomplete(null); return }
    const before = value.slice(0, cursor)
    if (track === 'python') {
      const currentLine = before.slice(before.lastIndexOf('\n') + 1)
      if (/^\s*#/.test(currentLine)) { setAutocomplete(null); return }
      const suggestion = getPythonSuggestions(value, before, force)
      if (!suggestion.entries.length) { setAutocomplete(null); return }
      const line = before.split('\n').length - 1
      const column = before.length - before.lastIndexOf('\n') - 1
      setAutocomplete({ items: suggestion.entries, active: 0, start: suggestion.start, end: cursor, top: Math.max(12, 15 + line * 25 - textarea.scrollTop + 24), left: Math.max(58, 59 + column * 8.4 - textarea.scrollLeft) })
      return
    }
    const match = before.match(/[A-Za-z_$][\w$-]*$/)
    if (!match || match[0].length < 1) { setAutocomplete(null); return }
    const prefix = match[0].toLowerCase()
    const matches = codeCompletions.filter((entry) => entry.label.toLowerCase().startsWith(prefix)).slice(0, 12)
    if (!matches.length) { setAutocomplete(null); return }
    const line = before.split('\n').length - 1
    const column = before.length - before.lastIndexOf('\n') - 1
    setAutocomplete({ items: matches, active: 0, start: cursor - match[0].length, end: cursor, top: Math.max(12, 15 + line * 25 - textarea.scrollTop + 24), left: Math.max(58, 59 + column * 8.4 - textarea.scrollLeft) })
  }

  function keepCaretVisible(textarea, value, cursor) {
    if (!textarea) return
    const before = value.slice(0, cursor)
    const line = before.split('\n').length - 1
    const column = before.length - before.lastIndexOf('\n') - 1
    const caretTop = 15 + line * 23
    const visibleTop = textarea.scrollTop
    const visibleBottom = visibleTop + textarea.clientHeight
    if (caretTop > visibleBottom - 30) textarea.scrollTop = caretTop - textarea.clientHeight + 40
    else if (caretTop < visibleTop + 10) textarea.scrollTop = caretTop - 15
    const caretLeft = 14 + column * 7.8
    const visibleLeft = textarea.scrollLeft
    const visibleRight = visibleLeft + textarea.clientWidth
    if (caretLeft > visibleRight - 20) textarea.scrollLeft = caretLeft - textarea.clientWidth + 32
    else if (caretLeft < visibleLeft + 8) textarea.scrollLeft = caretLeft - 14
    if (gutterRef.current) gutterRef.current.scrollTop = textarea.scrollTop
  }

  function updateCaretPosition(textarea) {
    if (!textarea) return
    const before = textarea.value.slice(0, textarea.selectionStart)
    setCaretPosition({ line: before.split('\n').length, column: before.length - before.lastIndexOf('\n') })
  }

  function showPythonInfo(kind) {
    const textarea = editorRef.current
    if (!textarea || track !== 'python') return
    const before = textarea.value.slice(0, textarea.selectionStart)
    const after = textarea.value.slice(textarea.selectionEnd)
    const calledName = before.match(/([A-Za-z_]\w*)\s*\([^()]*$/)?.[1]
    const word = before.match(/([A-Za-z_]\w*)\s*$/)?.[1] || after.match(/^\s*([A-Za-z_]\w*)/)?.[1]
    const name = kind === 'parameters' ? calledName || word : word || calledName
    if (!name) {
      setPythonInfo({ title: kind === 'parameters' ? 'Informacje o parametrach' : 'Dokumentacja', signature: 'Ustaw kursor przy nazwie funkcji', detail: 'Kliknij nazwę w kodzie lub wpisz wywołanie funkcji.' })
      return
    }
    const reference = getPythonReference(name, code)
    setPythonInfo(reference ? { ...reference, ...getPopupPosition(code, textarea) } : { title: name, signature: name, detail: 'Brak krótkiego opisu dla tego symbolu.' })
    setAutocomplete(null)
  }

  function acceptCompletion(entry = autocomplete?.items[autocomplete.active]) {
    if (!entry || !autocomplete) return
    const tagPrefixExists = entry.kind === 'Element JSX' && code[autocomplete.start - 1] === '<'
    const insertion = tagPrefixExists ? entry.insert.slice(1) : entry.insert
    const nextCode = `${code.slice(0, autocomplete.start)}${insertion}${code.slice(autocomplete.end)}`
    const nextCursor = autocomplete.start + (entry.cursor ?? (insertion.includes('>') ? insertion.indexOf('>') + 1 : insertion.length))
    updateCode(nextCode)
    setAutocomplete(null)
    setPythonInfo(null)
    requestAnimationFrame(() => editorRef.current?.setSelectionRange(nextCursor, nextCursor))
  }

  function handleEditorKeyDown(event) {
    const textarea = event.currentTarget
    if (track === 'python' && pythonInfo && event.key === 'Escape') {
      event.preventDefault()
      setPythonInfo(null)
      return
    }
    if (track === 'python' && event.ctrlKey && event.code === 'Space') {
      event.preventDefault()
      updateSuggestions(textarea.value, textarea.selectionStart, textarea, true)
      return
    }
    if (track === 'python' && event.ctrlKey && event.key.toLowerCase() === 'p') {
      event.preventDefault()
      const before = textarea.value.slice(0, textarea.selectionStart)
      const name = before.match(/([A-Za-z_]\w*)\s*\([^()]*$/)?.[1]
      const reference = name && getPythonReference(name, code)
      setPythonInfo(reference ? { ...reference, top: 28, left: 62 } : null)
      setAutocomplete(null)
      return
    }
    if (track === 'python' && event.ctrlKey && event.key.toLowerCase() === 'q') {
      event.preventDefault()
      const before = textarea.value.slice(0, textarea.selectionStart)
      const after = textarea.value.slice(textarea.selectionEnd)
      const name = before.match(/([A-Za-z_]\w*)\s*$/)?.[1] || after.match(/^\s*([A-Za-z_]\w*)/)?.[1]
      const reference = name && getPythonReference(name, code)
      setPythonInfo(reference ? { ...reference, top: 28, left: 62 } : { title: name || 'Python', signature: name || 'Python', detail: 'Brak krótkiego opisu dla tego symbolu.' })
      setAutocomplete(null)
      return
    }
    if (autocomplete && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault()
      const direction = event.key === 'ArrowDown' ? 1 : -1
      setAutocomplete((current) => ({ ...current, active: (current.active + direction + current.items.length) % current.items.length }))
      return
    }
    if (autocomplete && (event.key === 'Enter' || event.key === 'Tab')) {
      event.preventDefault()
      acceptCompletion()
      return
    }
    if (autocomplete && event.key === 'Escape') { setAutocomplete(null); return }
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    if ([')', ']', '}', '"', "'", '`'].includes(event.key) && code[start] === event.key && start === end) {
      event.preventDefault()
      textarea.setSelectionRange(start + 1, start + 1)
      updateCaretPosition(textarea)
      return
    }
    const pairs = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'", '`': '`' }
    if (pairs[event.key] && start === end && (event.key.length === 1)) {
      event.preventDefault()
      if (track === 'python' && event.key === '(') {
        const name = code.slice(0, start).match(/([A-Za-z_]\w*)\s*$/)?.[1]
        const reference = name && getPythonReference(name, code)
        setPythonInfo(reference ? { ...reference, ...getPopupPosition(code, textarea) } : null)
      }
      const closing = pairs[event.key]
      const next = `${code.slice(0, start)}${event.key}${closing}${code.slice(end)}`
      updateCode(next)
      const nextCursor = start + 1
      requestAnimationFrame(() => { editorRef.current?.setSelectionRange(nextCursor, nextCursor); updateCaretPosition(editorRef.current) })
      setAutocomplete(null)
      return
    }
    if (pairs[event.key] && start !== end && event.key.length === 1) {
      event.preventDefault()
      const selected = code.slice(start, end)
      const next = `${code.slice(0, start)}${event.key}${selected}${pairs[event.key]}${code.slice(end)}`
      updateCode(next)
      requestAnimationFrame(() => { editorRef.current?.setSelectionRange(start + 1, end + 1); updateCaretPosition(editorRef.current) })
      return
    }
    if (event.key === 'Tab') {
      event.preventDefault()
      const next = `${code.slice(0, start)}  ${code.slice(end)}`
      updateCode(next)
      requestAnimationFrame(() => { editorRef.current?.setSelectionRange(start + 2, start + 2); updateCaretPosition(editorRef.current) })
      return
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      const lineStart = code.lastIndexOf('\n', start - 1) + 1
      const indent = code.slice(lineStart, start).match(/^\s*/)?.[0] || ''
      const before = code.slice(0, start)
      const after = code.slice(end)
      const opener = before.trimEnd().slice(-1)
      const closer = { '{': '}', '[': ']', '(': ')' }[opener]
      if (closer && after.startsWith(closer)) {
        const inserted = `\n${indent}  \n${indent}`
        const next = `${before}${inserted}${after}`
        updateCode(next)
        const nextCursor = start + indent.length + 3
        requestAnimationFrame(() => { editorRef.current?.setSelectionRange(nextCursor, nextCursor); keepCaretVisible(editorRef.current, next, nextCursor); updateCaretPosition(editorRef.current) })
      } else {
        const extraIndent = /[({\[]$/.test(before.trimEnd()) ? '  ' : ''
        const inserted = `\n${indent}${extraIndent}`
        const next = `${before}${inserted}${after}`
        updateCode(next)
        const nextCursor = start + inserted.length
        requestAnimationFrame(() => { editorRef.current?.setSelectionRange(nextCursor, nextCursor); keepCaretVisible(editorRef.current, next, nextCursor); updateCaretPosition(editorRef.current) })
      }
      setAutocomplete(null)
    }
  }

  function chooseLesson(index) {
    if (mode === 'tasks') {
      const selectedTask = itemList[index]
      setActiveIndex(activeTasks.findIndex((entry) => entry.id === selectedTask?.id))
      navigateToPath(coursePath(track, categoryId, 'tasks', index + 1))
      setHintVisible(false); setStrongHintVisible(false); setSolutionOpen(false); setTaskDescriptionOpen(true)
    } else {
      setStudyIndex(index)
      navigateToPath(coursePath(track, ['python', 'wpf'].includes(track) ? pythonStudyCategory : 'basics', 'study', index + 1))
    }
  }
  function choosePythonStudyCategory(nextCategory) {
    setPythonStudyCategory(nextCategory)
    setStudyIndex(0)
    navigateToPath(coursePath(track, nextCategory, 'study'))
  }
  function chooseCategory(nextCategory) {
    const collection = track === 'react' ? reactTasks : track === 'python' ? pythonTasks : track === 'wpf' ? wpfTasks : tasks
    setCategoryId(nextCategory)
    setActiveIndex(collection.findIndex((entry) => entry.category === nextCategory))
    navigateToPath(coursePath(track, nextCategory))
    setHintVisible(false); setStrongHintVisible(false); setTaskDescriptionOpen(true)
  }
  function chooseMode(nextMode) {
    setMode(nextMode)
    if (nextMode === 'tasks') navigateToPath(coursePath(track, categoryId))
    else navigateToPath(coursePath(track, ['python', 'wpf'].includes(track) ? pythonStudyCategory : 'basics', 'study'))
    setHintVisible(false); setStrongHintVisible(false); setSolutionOpen(false); setAutocomplete(null); setPythonInfo(null)
  }
  function chooseTrack(nextTrack, event) {
    animateChange(() => {
      const categories = courseRoutes[nextTrack].categories
      const nextCategory = categories[0].id
      const collection = courseRoutes[nextTrack].tasks
      navigateToPath(`/${nextTrack}`)
      setTrack(nextTrack); setView('workspace'); setMode('tasks'); setStudyIndex(0); setCategoryId(nextCategory)
      if (nextTrack === 'python') setPythonStudyCategory('oop')
      if (nextTrack === 'wpf') setPythonStudyCategory('xaml-basics')
      setActiveIndex(collection.findIndex((entry) => entry.category === nextCategory))
      setHintVisible(false); setStrongHintVisible(false); setSolutionOpen(false); setAutocomplete(null); setTaskDescriptionOpen(true); setSidebarOpen(false)
    }, event)
  }
  function goHome() { navigateToPath('/'); setView('home') }
  function toggleHint() { if (hintVisible) { setHintVisible(false); setStrongHintVisible(false) } else setHintVisible(true) }
  function resetAll() { setCompleted([]); setDrafts(Object.fromEntries([...tasks, ...reactTasks, ...pythonTasks, ...wpfTasks].map((entry) => [entry.id, entry.code]))); setStudyDrafts(Object.fromEntries([...studyLessons, ...reactLessons, ...pythonLessons, ...wpfLessons].map((entry) => [entry.id, entry.code]))); setActiveIndex(0); setCategoryId('buttons'); setStudyIndex(0); setTrack('bootstrap'); setMode('tasks'); navigateToPath(coursePath('bootstrap', 'buttons')); setTaskDescriptionOpen(true); setHintVisible(false); setStrongHintVisible(false) }

  const categoryTitle = activeTaskCategories.find((category) => category.id === categoryId)?.title || ''
  const workspaceViews = {
    bootstrap: { study: BootstrapLessons, tasks: BootstrapTasks },
    react: { study: ReactLessonsView, tasks: ReactTasksView },
    python: { study: PythonLessonsView, tasks: PythonTasksView },
    wpf: { study: WpfLessons, tasks: WpfTasks },
  }
  const ActiveWorkspace = workspaceViews[track][mode]

  if (view === 'home') return <HomePage paths={trackProgress} chooseTrack={chooseTrack} />

  return <main className="ide-shell">
    <button className="sidebar-edge-trigger" aria-label="Otwórz panel kategorii" onMouseEnter={() => setSidebarOpen(true)} onFocus={() => setSidebarOpen(true)} />
    <WorkspaceTopbar
      track={track} item={item} itemIndex={itemIndex} itemList={itemList}
      settingsRef={settingsRef} settingsOpen={settingsOpen} setSettingsOpen={setSettingsOpen} theme={theme} chooseTheme={chooseTheme}
      autocompleteEnabled={autocompleteEnabled} setAutocompleteEnabled={setAutocompleteEnabled}
      setAutocomplete={setAutocomplete} syntaxEnabled={syntaxEnabled} setSyntaxEnabled={setSyntaxEnabled}
      setSidebarOpen={setSidebarOpen} mode={mode} completed={completed} chooseLesson={chooseLesson}
    />
    <LearningSidebar
      sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} track={track} mode={mode}
      setMode={chooseMode} setTaskDescriptionOpen={setTaskDescriptionOpen} setHintVisible={setHintVisible}
      setStrongHintVisible={setStrongHintVisible} setSolutionOpen={setSolutionOpen} categoryId={categoryId}
      taskCategories={activeTaskCategories} tasks={activeTasks} chooseCategory={chooseCategory} itemList={itemList}
      itemIndex={itemIndex} completed={completed} chooseLesson={chooseLesson}
      studyIndex={studyIndex} pythonStudyCategory={pythonStudyCategory} choosePythonStudyCategory={choosePythonStudyCategory}
      studyCategories={studyCategoriesFor(track)}
      trackProgress={trackProgress} goHome={goHome}
    />
    <ActiveWorkspace item={item} itemIndex={itemIndex} itemList={itemList} categoryTitle={categoryTitle}
      taskDescriptionOpen={taskDescriptionOpen} setTaskDescriptionOpen={setTaskDescriptionOpen} pythonSources={pythonSources}
      passed={passed} compileError={compileError} compileLoading={compileLoading} code={code} compiledExample={compiledExample}
      PreviewErrorBoundary={PreviewErrorBoundary} resetAll={resetAll} gutterRef={gutterRef} editorRef={editorRef}
      editorScroll={editorScroll} setEditorScroll={setEditorScroll} syntaxEnabled={syntaxEnabled} highlightCode={highlightCode}
      highlightPythonCode={highlightPythonCode}
      handleEditorKeyDown={handleEditorKeyDown} updateCaretPosition={updateCaretPosition} updateCode={updateCode}
      updateSuggestions={updateSuggestions} autocompleteEnabled={autocompleteEnabled} keepCaretVisible={keepCaretVisible}
      autocomplete={autocomplete} acceptCompletion={acceptCompletion} caretPosition={caretPosition}
      pythonInfo={pythonInfo} closePythonInfo={() => setPythonInfo(null)} showPythonInfo={showPythonInfo} />
    {solutionOpen && track === 'react' && mode === 'tasks' && <SolutionDialog item={item} close={() => setSolutionOpen(false)} solutions={reactSolutions} highlightCode={highlightCode} />}
    <BottomBar track={track} mode={mode} item={item} hintVisible={hintVisible} strongHintVisible={strongHintVisible}
      strongerHints={strongerHints} setStrongHintVisible={setStrongHintVisible} toggleHint={toggleHint} passed={passed}
      itemIndex={itemIndex} itemList={itemList} chooseLesson={chooseLesson} setSolutionOpen={setSolutionOpen} />
  </main>
}

export default App
