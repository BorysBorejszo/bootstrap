import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

import { djangoLessons } from '../src/features/django/lessons.js'
import { djangoTasks } from '../src/features/django/tasks.js'
import { starterFiles, starterSeed } from '../src/features/django/starter.js'
import { createEngine } from '../src/features/django/studio/engine.js'

// Testy uruchamiają prawdziwe Django w Pyodide, więc trwają około minuty lub dwóch.
const runtime = new URL('../src/features/django/studio/runtime/', import.meta.url)
let output = ''
const { loadPyodide } = await import('pyodide')
const { api } = await createEngine({
  loadPyodide,
  django: new Uint8Array(readFileSync(new URL('django-5.2.20.zip', runtime))),
  source: readFileSync(new URL('studio.py', runtime), 'utf8'),
  emit: (_, text) => { output += text },
})

for (const task of djangoTasks) {
  test(`zadanie ${task.id}: kod startowy nie zalicza, a rozwiązanie zalicza`, () => {
    api.open(starterFiles(task))
    const start = api.check(task.tests)
    assert.ok(start.error || start.results.some((entry) => !entry.ok), 'kod startowy zalicza zadanie')
    api.write(task.solution)
    for (const command of task.solutionCommands || []) assert.equal(api.run(command).code, 0, output.slice(-500))
    const done = api.check(task.tests)
    assert.equal(done.error, null)
    assert.ok(done.results.length >= 3)
    assert.deepEqual(done.results.filter((entry) => !entry.ok), [])
  })
}

// Tak samo jak w aplikacji baza z danymi powstaje raz dla każdego rodzaju projektu.
const databases = new Map()
for (const item of [...djangoLessons, ...djangoTasks]) {
  test(`projekt ${item.id} uruchamia się`, () => {
    const seed = starterSeed(item)
    if (!databases.has(seed)) {
      api.open(starterFiles(item))
      const prepared = api.prepare(seed)
      assert.equal(prepared.code, 0, prepared.log)
      databases.set(seed, api.database())
    }
    api.open(starterFiles(item), databases.get(seed))
    output = ''
    if (item.main === 'zapytania.py') assert.equal(api.run([item.main]).code, 0, output)
    assert.equal(api.startServer().ok, true, output)
    if (!item.open) return
    const expected = { 'django-url-params': [404], 'django-lesson-auth': [302], 'django-owner': [302], 'django-lesson-admin': [302], 'django-admin': [302], 'django-bug-links': [500], 'django-bug-search': [500] }[item.id] || [200]
    const response = api.request('GET', item.open)
    assert.ok(expected.includes(response.status), `${item.open}: ${response.status} ${output.slice(-600)}`)
  })
}

test('terminal, pytania programu, konsola i baza danych', () => {
  const lesson = djangoLessons.find((entry) => entry.id === 'django-lesson-models')
  api.open(starterFiles(lesson))
  api.prepare(starterSeed(lesson))
  output = ''
  const question = api.run(['manage.py', 'createsuperuser', '--username', 'nowy', '--email', 'n@n.pl'])
  assert.equal(question.input.hidden, true)
  const done = api.run(['manage.py', 'createsuperuser', '--username', 'nowy', '--email', 'n@n.pl'], ['Trudne-haslo-9', 'Trudne-haslo-9'], question.input.skip)
  assert.equal(done.code, 0, output)
  assert.match(output, /Superuser created successfully/)
  output = ''
  assert.equal(api.run(['manage.py', 'nieznane']).code, 1)
  assert.match(output, /Unknown command/)
  output = ''
  api.console('from biblioteka.models import Ksiazka')
  api.console('Ksiazka.objects.count()')
  assert.match(output, /^7\s*$/m)
  assert.deepEqual(api.sql('SELECT username FROM auth_user ORDER BY id').rows.flat(), ['admin', 'ola', 'nowy'])
  assert.ok(api.tables().some((table) => table.name === 'biblioteka_ksiazka' && table.count === 7))
  const bytes = api.database()
  api.open(starterFiles(lesson), bytes)
  assert.equal(api.tables().find((table) => table.name === 'biblioteka_ksiazka').count, 7)
  api.write({ 'biblioteka/models.py': lesson.code.replace('    rok = ', '    opis = models.TextField(blank=True, default="")\n    rok = ') })
  assert.equal(api.run(['manage.py', 'makemigrations']).code, 0, output)
  assert.ok(Object.keys(api.snapshot()).some((name) => name.includes('0002_')))
})

test('logowanie i panel admina działają przez HTTP', () => {
  const lesson = djangoLessons.find((entry) => entry.id === 'django-lesson-admin')
  api.open(starterFiles(lesson))
  api.prepare(starterSeed(lesson))
  const cookies = {}
  const send = (method, path, body) => {
    const response = api.request(method, path, { cookie: Object.entries(cookies).map(([name, value]) => `${name}=${value}`).join('; '), ...(body ? { 'content-type': 'application/x-www-form-urlencoded' } : {}) }, body && new TextEncoder().encode(body))
    for (const [name, value] of response.headers) if (name === 'Set-Cookie') { const [key, content] = value.split(';')[0].split('='); cookies[key] = content }
    return { ...response, text: Buffer.from(response.body, 'base64').toString() }
  }
  const token = /name="csrfmiddlewaretoken" value="(\w+)"/.exec(send('GET', '/admin/login/').text)[1]
  assert.equal(send('POST', '/admin/login/?next=/admin/', `csrfmiddlewaretoken=${token}&username=admin&password=admin`).status, 302)
  assert.match(send('GET', '/admin/biblioteka/ksiazka/').text, /Solaris/)
  assert.equal(api.request('GET', '/static/admin/css/base.css').status, 200)
})

test('inspekcje i podpowiedzi korzystają z prawdziwych modeli', () => {
  const lesson = djangoLessons.find((entry) => entry.id === 'django-lesson-cbv')
  api.open(starterFiles(lesson))
  api.prepare(starterSeed(lesson))
  api.info()
  const labels = (path, text) => { const lines = text.split('\n'); return api.complete(path, text, lines.length, lines.at(-1).length + 1).map((entry) => entry.label) }
  const head = 'from django.shortcuts import get_object_or_404\nfrom .models import Ksiazka\n\ndef w(request):\n    '
  assert.ok(labels('biblioteka/views.py', `${head}Ksiazka.objects.`).includes('filter'))
  assert.ok(labels('biblioteka/views.py', `${head}Ksiazka.objects.filter(`).includes('tytul='))
  assert.ok(labels('biblioteka/views.py', `${head}k = get_object_or_404(Ksiazka, pk=1)\n    k.autor.`).includes('nazwisko'))
  assert.ok(labels('biblioteka/views.py', `${head}request.`).includes('GET'))
  assert.ok(labels('biblioteka/views.py', 'from django.shortcuts import ').includes('render'))
  assert.match(api.lint('a.py', 'def a()\n    pass')[0].message, /dwukropka/)
  assert.match(api.lint('a.py', 'print(b)')[0].message, /Nierozwiązane odwołanie „b”/)
  assert.equal(api.lint('x.html', 'a\n{% if x %}')[0].line, 2)
  assert.deepEqual(api.info().urls, ['lista', 'szczegoly', 'dodaj'])
  assert.equal(api.definition('biblioteka/views.py', `${head}Ksiazka`, 5, 8).file, 'biblioteka/models.py')
})

test('podpowiedzi działają także wtedy, gdy kod jest chwilowo błędny', () => {
  const lesson = djangoLessons.find((entry) => entry.id === 'django-lesson-models')
  api.open(starterFiles(lesson))
  api.info()
  const broken = `${lesson.code}\n\ndef policz():\n    return Ksiazka.objects.`
  api.write({ 'biblioteka/models.py': broken })
  api.info()
  const lines = broken.split('\n')
  assert.ok(api.complete('biblioteka/models.py', broken, lines.length, lines.at(-1).length + 1).some((entry) => entry.label === 'filter'))
  assert.equal(api.startServer().ok, false)
  api.write({ 'biblioteka/models.py': lesson.code })
  assert.equal(api.startServer().ok, true)
})
