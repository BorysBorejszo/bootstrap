// Prosty dostęp do Pythona dla sprawdzania prac: błędy składni i uruchomienie programu z gotowymi odpowiedziami.
import { call, onOutput, stopPython } from '../django/studio/client.js'
import { starterFiles } from '../django/starter.js'
import { loadChanges } from '../django/studio/storage.js'

const LIMIT = 10000
export const PythonGate = {
  lint: (name, text) => call('lint', [name, text]),
  // Warunki zadania sprawdzone bez otwartego edytora, np. na koniec arkusza.
  async check(task, code) {
    const files = Object.fromEntries(Object.entries({ ...starterFiles(task), ...loadChanges(task.id), [task.main]: code }).filter(([, text]) => text !== null))
    let timer = 0
    try { await call('open', [files, null, true], 'praca'); timer = setTimeout(stopPython, 2 * LIMIT); return (await call('check', [task.tests], 'praca')).results } finally { clearTimeout(timer) }
  },
  async run(files, entry, input) {
    let text = ''
    onOutput((data) => { if (data.channel === 'praca') text += data.text })
    let timer = 0
    try {
      await call('open', [files, null, true], 'praca')
      // Zapętlony program da się przerwać tylko przez zamknięcie wątku.
      timer = setTimeout(stopPython, LIMIT)
      const result = await call('run', [[entry], input, 0], 'praca')
      return { text, problem: result.input ? `Program czeka na następną odpowiedź${result.input.prompt ? ` („${result.input.prompt.trim()}”)` : ''}. Dopisz ją w polu z danymi.` : '' }
    } catch (error) { return { text, problem: error.message === 'Przerwano' ? 'Program działał dłużej niż 10 sekund, więc został przerwany.' : error.message } } finally { clearTimeout(timer); onOutput(() => {}) }
  },
}
