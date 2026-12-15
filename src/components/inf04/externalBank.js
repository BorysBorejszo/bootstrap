// Bazy pytań do egzaminu pisemnego i wybór jednej z nich. Pytania zaimportowane zostają w przeglądarce ucznia i w kopii postępu.
import { useCallback, useMemo, useState } from 'react'
import { EXAM, questionBank } from '../../features/inf04/theory.js'
import { trainerQuestions } from '../../features/inf04/trener.js'
import { mergeQuestions, pageText, parsePage } from '../../features/inf04/importer.js'

const KEY = 'programming-lab-exam-baza'
const SOURCE = 'programming-lab-exam-zrodlo'
const loadSource = () => { try { return JSON.parse(localStorage.getItem(SOURCE)) } catch { return null } }
const load = () => { try { const saved = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(saved?.questions) ? saved : { questions: [] } } catch { return { questions: [] } } }
const readHtml = (html) => parsePage(pageText(new DOMParser().parseFromString(html, 'text/html').body))

export function useQuestionBank() {
  const [bank, setBank] = useState(load)
  const [chosen, setChosen] = useState(loadSource)
  const store = useCallback((next) => {
    try { if (next.questions.length) localStorage.setItem(KEY, JSON.stringify(next)); else localStorage.removeItem(KEY) } catch { return false }
    setBank(next)
    return true
  }, [])
  // sources: [{ html } albo { text }]
  const add = useCallback((sources) => {
    const current = load()
    let { questions } = current
    const result = { added: 0, repeated: 0, skipped: 0, problem: '' }
    for (const { html, text } of sources) {
      let parsed = html ? readHtml(html) : parsePage(text)
      if (parsed.problem && html && text) parsed = parsePage(text)
      if (parsed.problem) { result.problem = parsed.problem; continue }
      const merged = mergeQuestions(questions, parsed.questions)
      questions = merged.questions
      result.added += merged.added
      result.repeated += merged.repeated
      result.skipped += parsed.skipped
    }
    if (result.added && !store({ ...current, questions })) return { ...result, added: 0, problem: 'Przeglądarka nie ma miejsca na zapis pytań.' }
    return result
  }, [store])
  const choose = useCallback((id) => { setChosen(id); try { localStorage.setItem(SOURCE, JSON.stringify(id)) } catch { /* Wybór obowiązuje do zamknięcia karty. */ } }, [])
  const clear = useCallback(() => store({ questions: [] }), [store])
  return useMemo(() => {
    const imported = bank.questions
    const ready = imported.length >= EXAM.count
    const sources = [
      { id: 'trener', name: 'INF.04 Trener', questions: trainerQuestions },
      { id: 'zawodowe', name: 'zawodowe.edu.pl (wklejone)', questions: imported, disabled: !ready },
      { id: 'aplikacja', name: 'Pytania tej aplikacji', questions: questionBank },
      { id: 'wszystkie', name: 'Wszystkie razem', questions: [...trainerQuestions, ...imported, ...questionBank] },
    ]
    const source = sources.find((entry) => entry.id === chosen && !entry.disabled) || (ready ? sources[1] : sources[0])
    return { sources, source, imported, ready, all: sources[3].questions, add, choose, clear }
  }, [bank, chosen, add, choose, clear])
}
