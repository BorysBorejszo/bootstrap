import test from 'node:test'
import assert from 'node:assert/strict'

import { tasks as bootstrapTasks, taskCategories as bootstrapCategories } from '../src/features/bootstrap/tasks.js'
import { reactTasks, reactTaskCategories, reactSolutions } from '../src/features/react/tasks.js'
import { pythonTasks, pythonTaskCategories } from '../src/features/python/tasks.js'
import { wpfTasks, wpfTaskCategories } from '../src/features/wpf/tasks.js'
import { studyLessons as bootstrapLessons } from '../src/features/bootstrap/lessons.js'
import { reactLessons } from '../src/features/react/lessons.js'
import { pythonLessons } from '../src/features/python/lessons.js'
import { wpfLessons } from '../src/features/wpf/lessons.js'

const taskGroups = [
  ['Bootstrap', bootstrapTasks, bootstrapCategories],
  ['React', reactTasks, reactTaskCategories],
  ['Python', pythonTasks, pythonTaskCategories],
  ['WPF', wpfTasks, wpfTaskCategories],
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
      assert.ok(task.checks === undefined || Array.isArray(task.checks), `${language}/${task.id}: checks powinno być tablicą`)
      assert.ok(task.validate || (task.checks?.length ?? 0) > 0, `${language}/${task.id}: brak kryteriów zaliczenia`)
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

test('kod startowy nie zalicza zadań wymagających uzupełnienia', () => {
  for (const [, tasks] of taskGroups) {
    for (const task of tasks) {
      if (task.validate) assert.equal(task.validate(task.code), false, `${task.id}: kod startowy zalicza zadanie`)
    }
  }
})

test('każde zadanie React ma gotowe rozwiązanie', () => {
  for (const task of reactTasks) {
    assert.ok(reactSolutions[task.id], `${task.id}: brakuje rozwiązania`)
  }
})

test('lekcje mają unikalne identyfikatory i wymagane treści', () => {
  const lessons = [...bootstrapLessons, ...reactLessons, ...pythonLessons, ...wpfLessons]
  const ids = lessons.map(({ id }) => id)
  assert.equal(new Set(ids).size, ids.length, 'Identyfikatory lekcji muszą być unikalne')

  for (const lesson of lessons) {
    for (const field of ['id', 'title', 'goal', 'explanation', 'hint', 'code']) {
      assert.ok(lesson[field], `${lesson.id || 'Lekcja'}: brak pola ${field}`)
    }
  }
})
