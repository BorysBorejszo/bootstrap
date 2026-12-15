import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { pythonLessons } from '../src/features/python/lessons.js'
import { pythonTasks } from '../src/features/python/tasks.js'
import { starterFiles } from '../src/features/django/starter.js'
import { createEngine } from '../src/features/django/studio/engine.js'

const runtime = new URL('../src/features/django/studio/runtime/', import.meta.url)
let output = ''
const { loadPyodide } = await import('pyodide')
const { api } = await createEngine({
  loadPyodide,
  django: new Uint8Array(readFileSync(new URL('django-5.2.20.zip', runtime))),
  source: readFileSync(new URL('studio.py', runtime), 'utf8'),
  emit: (_, text) => { output += text },
})

for (const task of pythonTasks) {
  test(`zadanie ${task.id}: kod startowy nie zalicza, a rozwiązanie zalicza`, () => {
    api.open(starterFiles(task), null, true)
    const start = api.check(task.tests)
    assert.ok(start.error || start.results.some((entry) => !entry.ok), 'kod startowy zalicza zadanie')
    api.write(task.solution)
    const done = api.check(task.tests)
    assert.equal(done.error, null)
    assert.ok(done.results.length >= 3)
    assert.deepEqual(done.results.filter((entry) => !entry.ok), [])
    assert.deepEqual(Object.keys(api.snapshot()), [task.main], 'sprawdzanie zostawiło pliki w projekcie')
  })
}

for (const lesson of pythonLessons) {
  test(`lekcja ${lesson.id} uruchamia się`, () => {
    api.open(starterFiles(lesson), null, true)
    output = ''
    assert.equal(api.run([lesson.main]).code, 0, output)
    assert.ok(output.trim(), 'program niczego nie wypisuje')
  })
}

test('input(), konsola i podpowiedzi działają bez Django', () => {
  const code = 'class Pies:\n    def __init__(self, imie):\n        self.imie = imie\n\n    def szczekaj(self):\n        return "Hau"\n\n\nimie = input("Imię: ")\nazor = Pies(imie)\nprint(azor.imie)\n'
  api.open({ 'zadanie.py': code }, null, true)
  output = ''
  const question = api.run(['zadanie.py'])
  assert.equal(question.input.prompt, 'Imię: ')
  assert.equal(api.run(['zadanie.py'], ['Azor'], question.input.skip).code, 0)
  assert.match(output, /Imię: Azor\nAzor/)
  output = ''
  api.console('from zadanie import Pies') // moduł pyta o dane, więc zobaczymy komunikat
  api.console('2 ** 10')
  assert.match(output, /1024/)
  const text = `${code}azor.`
  const line = text.split('\n').length
  const labels = api.complete('zadanie.py', text, line, 6).map((entry) => entry.label)
  assert.ok(labels.includes('imie') && labels.includes('szczekaj'), labels.join())
  api.write({ 'zadanie.py': 'print("a"\n' })
  const result = api.check('import unittest\nclass Testy(unittest.TestCase):\n    def test_1(self):\n        """Działa"""\n        Program()\n')
  assert.match(result.results[0].message, /w wierszu 1.*\n?.*nawias/s)
})
