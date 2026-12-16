// Bazy pytań do egzaminu pisemnego i wybór jednej z nich. Pytania zaimportowane zostają w przeglądarce ucznia i w kopii postępu.
import { useCallback, useEffect, useMemo, useState } from 'react'
import { EXAM, questionBank } from '../../features/inf04/theory.js'
import { trainerQuestions } from '../../features/inf04/trener.js'
import { zpeQuestions } from '../../features/inf04/zpe.js'
import { javascriptQuestions } from '../../features/inf04/javascript.js'
import { mergeQuestions, pageText, parsePage, parseWorkshop } from '../../features/inf04/importer.js'

// Pytania z internetu na otwartych licencjach. Wolno je mieć w repozytorium, jeśli zostaje podpis autorów.
const openQuestions = [...trainerQuestions, ...zpeQuestions, ...javascriptQuestions]
const KEY = 'programming-lab-exam-baza'
const SOURCE = 'programming-lab-exam-zrodlo'
const loadSource = () => { try { return JSON.parse(localStorage.getItem(SOURCE)) } catch { return null } }
const load = () => { try { const saved = JSON.parse(localStorage.getItem(KEY)); return Array.isArray(saved?.questions) ? saved : { questions: [] } } catch { return { questions: [] } } }
const isWorkshop = (entry) => String(entry.id).startsWith('pra-')
const readHtml = (html) => parsePage(pageText(new DOMParser().parseFromString(html, 'text/html').body))

// Pliki z folderu `pytania` trafiają do aplikacji razem z nią, więc nikt nie musi ich wczytywać.
const files = import.meta.glob('/pytania/*', { query: '?raw', import: 'default' })
const saved = Object.entries(files).filter(([path]) => !path.endsWith('/CZYTAJ.txt'))
let bundled = { questions: [], problem: '', waiting: saved.length > 0 }
let pending = null
export const loadBundled = () => pending ||= Promise.all(saved.map(([, read]) => read()))
  .then((texts) => { const parsed = saved.length ? parseWorkshop(texts) : null; bundled = { questions: parsed?.questions || [], problem: !saved.length ? '' : parsed ? parsed.problem.replace(' Zaznacz oba pliki naraz.', '') : 'Pliki nie pochodzą ze strony Pracownia INF.04.', waiting: false } })
  .catch(() => { bundled = { questions: [], problem: 'Nie udało się odczytać plików.', waiting: false } })
  .then(() => bundled)

export function useQuestionBank() {
  const [built, setBuilt] = useState(bundled)
  useEffect(() => { let active = true; loadBundled().then((loaded) => { if (active) setBuilt(loaded) }); return () => { active = false } }, [])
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
  // Pracownia INF.04: nowy plik zastępuje poprzednią wersję tej bazy, a pytania z zawodowe.edu.pl zostają.
  const addWorkshop = useCallback((texts) => {
    const parsed = parseWorkshop(texts)
    if (!parsed || parsed.problem) return { added: 0, problem: parsed?.problem || 'To nie są pliki z tej strony. Potrzebne są pliki catalog i bank.js.' }
    const current = load()
    if (!store({ ...current, questions: [...current.questions.filter((entry) => !isWorkshop(entry)), ...parsed.questions] })) return { added: 0, problem: 'Przeglądarka nie ma miejsca na zapis pytań.' }
    return { added: parsed.questions.length, skipped: parsed.skipped, problem: '' }
  }, [store])
  const choose = useCallback((id) => { setChosen(id); try { localStorage.setItem(SOURCE, JSON.stringify(id)) } catch { /* Wybór obowiązuje do zamknięcia karty. */ } }, [])
  const clear = useCallback((workshop = false) => { const current = load(); store({ ...current, questions: current.questions.filter((entry) => isWorkshop(entry) !== workshop) }) }, [store])
  return useMemo(() => {
    const imported = bank.questions.filter((entry) => !isWorkshop(entry))
    const workshop = built.questions.length ? built.questions : bank.questions.filter(isWorkshop)
    const ready = imported.length >= EXAM.count
    const sources = [
      { id: 'pracownia', name: 'Pracownia INF.04', questions: workshop, disabled: workshop.length < EXAM.count },
      { id: 'otwarte', name: 'Zebrane z internetu', questions: openQuestions },
      { id: 'trener', name: 'Tylko INF.04 Trener', questions: trainerQuestions },
      { id: 'zpe', name: 'Tylko e-materiały ZPE', questions: zpeQuestions },
      { id: 'javascript', name: 'Tylko JavaScript', questions: javascriptQuestions },
      { id: 'zawodowe', name: 'zawodowe.edu.pl (wklejone)', questions: imported, disabled: !ready },
      { id: 'aplikacja', name: 'Pytania tej aplikacji', questions: questionBank },
      { id: 'wszystkie', name: 'Wszystkie razem', questions: [...openQuestions, ...workshop, ...imported, ...questionBank] },
    ]
    const source = sources.find((entry) => entry.id === chosen && !entry.disabled) || sources.find((entry) => entry.id === (workshop.length >= EXAM.count ? 'pracownia' : ready ? 'zawodowe' : 'otwarte'))
    return { sources, source, imported, workshop, bundled: built.questions.length > 0, folderProblem: built.problem, waiting: built.waiting, ready, all: sources.at(-1).questions, add, addWorkshop, choose, clear }
  }, [bank, built, chosen, add, addWorkshop, choose, clear])
}
