import test from 'node:test'
import assert from 'node:assert/strict'

import { tasks as bootstrapTasks, taskCategories as bootstrapCategories } from '../src/features/bootstrap/tasks.js'
import { reactTasks, reactTaskCategories, reactSolutions } from '../src/features/react/tasks.js'
import { pythonTasks, pythonTaskCategories } from '../src/features/python/tasks.js'
import { wpfTasks, wpfTaskCategories } from '../src/features/wpf/tasks.js'
import { djangoTasks, djangoTaskCategories } from '../src/features/django/tasks.js'
import { androidTasks, androidTaskCategories } from '../src/features/android/tasks.js'
import { androidLessons } from '../src/features/android/lessons.js'
import { studyLessons as bootstrapLessons } from '../src/features/bootstrap/lessons.js'
import { reactLessons } from '../src/features/react/lessons.js'
import { pythonLessons } from '../src/features/python/lessons.js'
import { reactChecks } from '../src/features/react/checks.js'
import { bootstrapRequirements, bootstrapSolution } from '../src/components/jsx/bootstrapChecks.js'
import { solutionOf } from '../src/components/solution.js'
import { courses, parsePath, pathOf, sequenceOf } from '../src/courses.js'
import { wpfLessons } from '../src/features/wpf/lessons.js'
import { djangoLessons, djangoStudyCategories } from '../src/features/django/lessons.js'

const taskGroups = [
  ['Bootstrap', bootstrapTasks, bootstrapCategories],
  ['React', reactTasks, reactTaskCategories],
  ['Python', pythonTasks, pythonTaskCategories],
  ['WPF', wpfTasks, wpfTaskCategories],
  ['Django', djangoTasks, djangoTaskCategories],
  ['Android', androidTasks, androidTaskCategories],
]

test('każde zadanie ma komplet treści i unikalny identyfikator', () => {
  const allIds = taskGroups.flatMap(([, tasks]) => tasks.map(({ id }) => id))
  assert.equal(new Set(allIds).size, allIds.length, 'Identyfikatory zadań muszą być unikalne w całej aplikacji')

  for (const [language, tasks] of taskGroups) {
    for (const task of tasks) {
      assert.ok(task.id, `${language}: zadanie bez id`)
      assert.ok(task.title, `${language}/${task.id}: brak title`)
      assert.ok(task.task, `${language}/${task.id}: brak treści zadania`)
      assert.ok(task.hint, `${language}/${task.id}: brak podpowiedzi`)
      assert.ok(task.code, `${language}/${task.id}: brak kodu startowego`)
      assert.ok(task.requirements || task.tests || task.appChecks?.length || task.reactChecks?.length || reactChecks[task.id] || (task.checks?.length ?? 0) > 0, `${language}/${task.id}: brak kryteriów zaliczenia`)
      for (const [target] of task.checks ?? []) {
        assert.ok(task.code.includes(`data-lab-id="${target}"`), `${language}/${task.id}: brak elementu kontrolnego ${target}`)
      }
    }
  }
})

test('zadania są przypisane do niepustych kategorii tematycznych', () => {
  for (const [language, tasks, categories] of taskGroups) {
    const categoryIds = categories.map(({ id }) => id)
    assert.equal(new Set(categoryIds).size, categoryIds.length, `${language}: powtórzone id kategorii`)

    for (const task of tasks) {
      assert.ok(categoryIds.includes(task.category), `${language}/${task.id}: brak kategorii ${task.category}`)
    }

    for (const category of categories) {
      const count = tasks.filter((task) => task.category === category.id).length
      assert.ok(count >= 2, `${language}/${category.id}: kategoria powinna grupować co najmniej dwa zadania`)
    }
  }
})

test('zadania Bootstrap: kod startowy nie zalicza, a rozwiązanie zalicza', () => {
  for (const task of bootstrapTasks.filter((entry) => entry.checks)) {
    assert.ok(bootstrapRequirements(task, task.code).some((entry) => !entry.ok), `${task.id}: kod startowy zalicza zadanie`)
    assert.deepEqual(bootstrapRequirements(task, bootstrapSolution(task)).filter((entry) => !entry.ok), [], task.id)
  }
})

test('każda pozycja kursu ma własny adres URL', () => {
  const seen = new Set()
  for (const track of Object.keys(courses)) for (const mode of ['tasks', 'study']) for (const item of sequenceOf(track, mode)) {
    const path = pathOf({ track, mode, id: item.id })
    assert.ok(!seen.has(path), path)
    seen.add(path)
    assert.ok(item.title && item.hint, `${item.id}: brak tytułu lub podpowiedzi`)
    assert.deepEqual(parsePath(path), { track, mode, id: item.id, exact: true })
  }
  assert.equal(pathOf({ track: 'react', mode: 'tasks', id: 'react-task-jsx' }), '/react/usestate/zad1')
  assert.equal(pathOf({ track: 'bootstrap', mode: 'tasks', id: 'grid' }), '/bootstrap/uklad-strony/zad2')
  assert.equal(parsePath('/bootstrap/uk-ad-strony/zad2').id, 'grid', 'stary adres powinien dalej działać')
  assert.equal(parsePath('/python/algorytmy-i-listy/zad1').id, 'python-exam-array', 'adres połączonej kategorii powinien dalej działać')
  assert.equal(parsePath('/nieznany'), null)
  assert.equal(parsePath('/react/nie-ma/zad99').track, 'react')
})

test('każde zadanie React ma gotowe rozwiązanie', () => {
  for (const task of [...reactTasks, ...bootstrapTasks.filter((entry) => entry.workspace === 'react')]) {
    assert.ok(task.solution || reactSolutions[task.id], `${task.id}: brakuje rozwiązania`)
    assert.ok((task.reactChecks || reactChecks[task.id])?.length >= 2, `${task.id}: brakuje wymagań`)
  }
})

test('zadania i lekcje Django mają pliki, rozwiązania i kategorie', () => {
  for (const task of djangoTasks) {
    assert.ok(task.solution[task.main], `${task.id}: rozwiązanie nie zawiera pliku ${task.main}`)
    assert.ok(task.strongHint, `${task.id}: brak mocniejszej podpowiedzi`)
  }
  for (const lesson of djangoLessons) {
    assert.ok(djangoStudyCategories.some(({ id }) => id === lesson.category), `${lesson.id}: brak kategorii ${lesson.category}`)
    assert.ok(lesson.main && lesson.steps.length >= 3, `${lesson.id}: brak pliku głównego lub kroków`)
  }
})

test('każdy kurs ma szukanie błędów i projekt, a kod następnego kroku jest rozwiązaniem poprzedniego', () => {
  for (const [language, tasks, categories] of taskGroups) {
    const group = (title) => { const found = categories.find((entry) => entry.title.startsWith(title)); return tasks.filter((task) => task.category === found?.id) }
    assert.ok(group('Znajdź błąd').length >= 4, `${language}: za mało zadań z błędami`)
    const steps = group('Projekt: ')
    assert.equal(steps.length, 6, language)
    for (const task of [...group('Znajdź błąd'), ...steps]) assert.ok(task.strongHint, `${task.id}: brak mocniejszej podpowiedzi`)
    const track = { Bootstrap: 'react', React: 'react', WPF: 'wpf' }[language]
    if (track) for (const [index, task] of steps.entries()) if (index) assert.equal(task.code, solutionOf(track, steps[index - 1])[0][1], task.id)
  }
})

test('lekcje mają unikalne identyfikatory i wymagane treści', () => {
  const lessons = [...bootstrapLessons, ...reactLessons, ...pythonLessons, ...wpfLessons, ...djangoLessons, ...androidLessons]
  const ids = lessons.map(({ id }) => id)
  assert.equal(new Set(ids).size, ids.length, 'Identyfikatory lekcji muszą być unikalne')

  for (const lesson of lessons) {
    for (const field of ['id', 'title', 'goal', 'explanation', 'hint', 'code']) {
      assert.ok(lesson[field], `${lesson.id || 'Lekcja'}: brak pola ${field}`)
    }
  }
})
