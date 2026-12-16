// Prosty dostęp do Pythona dla sprawdzania prac: błędy składni i uruchomienie programu z gotowymi odpowiedziami.
import { call, onOutput, stopPython } from '../django/studio/client.js'

const LIMIT = 10000
export const PythonGate = {
  lint: (name, text) => call('lint', [name, text]),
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
