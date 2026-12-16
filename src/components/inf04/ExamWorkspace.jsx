// Próbna część praktyczna: dwie aplikacje i dokumentacja, wspólny czas oraz punkty. Korzysta ze zwykłych stanowisk zadań.
import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { ConfirmDialog, LessonBrief, SolutionDialog } from '../WorkspaceComponents.jsx'
import { compose, defaults, isReady, planMinutes, PART_MINUTES, RANDOM, sheetOf } from '../../features/inf04/customExam.js'
import { criteria, timePlan } from '../../features/inf04/criteria.js'
import { documentationChecks, examScore } from '../../features/inf04/exam.js'
import { solutionOf } from '../solution.js'
import { clock, plural, useCountdown, useSession } from './session.js'
import './inf04.css'

const SELF = ['Zrzut ekranu każdej działającej części, z widocznym środowiskiem i paskiem zadań', 'Plik egzamin z systemem, środowiskami i językami', 'Folder z numerem zdającego i podfolderami z arkusza', 'Spakowany projekt i osobno pliki z kodem']
const STEP = 15
const minutesOf = (seconds = 0) => Math.round(seconds / 60)

// Kryteria, których aplikacja nie sprawdzi. Zaznacza się je po egzaminie, patrząc na własny kod.
function SelfCheck({ groups, marks, toggle, points, total }) {
  const ids = groups.flatMap((group) => group.items.map((entry) => entry.id))
  const criteriaCount = ids.length
  const own = ids.filter((id) => marks[id]).length
  const all = total + criteriaCount
  return <section className="self-check"><h2>Samoocena</h2><p>Egzaminator ocenia też rzeczy, których aplikacja nie sprawdzi. Przejrzyj swój kod i zaznacz, co się zgadza.</p>
    {groups.map((group) => <fieldset key={group.id}><legend>{group.title}<b>{group.items.filter((entry) => marks[entry.id]).length} / {group.items.length}</b></legend>{group.items.map((entry) => <div key={entry.id}><label><input type="checkbox" checked={Boolean(marks[entry.id])} onChange={() => toggle(entry.id)} /><span>{entry.label}</span></label><details><summary>Jak to sprawdzić</summary><p>{entry.how}</p></details></div>)}</fieldset>)}
    <p className="self-total" role="status">Sprawdzone automatycznie: <b>{points} z {total}</b>. Samoocena: <b>{own} z {criteriaCount}</b>. Razem: <b>{Math.round(((points + own) / all) * 100)}%</b>.</p></section>
}

const ROMAN = ['I', 'II', 'III', 'IV']
const SHORT = { console: 'Konsola', tests: 'Testy', app: 'Aplikacja' }
const kindOf = (part, index) => part.role || (index ? 'app' : 'console')
// Kod z komentarzami: w WPF i MAUI jest to plik C#, a nie opis okna w XAML.
function sourceOf(part, codeOf) {
  if (part.workspace === 'maui') return codeOf(part, 'cs')
  if (part.workspace !== 'wpf') return codeOf(part)
  try { return localStorage.getItem(`wpf-codebehind-${part.id}`) ?? part.codeBehind } catch { return part.codeBehind }
}
// Nowy własny arkusz zaczyna się od pustych plików, także tych zapisanych poza szkicem głównym.
function clearCode(part, saveCode) {
  saveCode(part, '', part.code)
  if (part.workspace === 'maui') saveCode(part, 'cs', part.codeBehind)
  try { for (const key of ['wpf-codebehind-', 'wpf-studio-files-', 'android-files-', 'android-data-', 'django-files-']) localStorage.removeItem(key + part.id) } catch { /* Bez dostępu do pamięci nie ma też starych plików. */ }
}

function SheetBuilder({ item, choice, set, begin }) {
  const { groups } = item
  const app = groups.apps.find((entry) => entry.id === choice.app)
  const tasks = (list) => list.map((task) => <option key={task.id} value={task.id}>{task.title}</option>)
  const minutes = planMinutes(choice)
  return <div className="exam-intro sheet-builder"><h2>Ułóż arkusz</h2>
    <label><span>Aplikacja konsolowa<small>{PART_MINUTES.console} min</small></span><select value={choice.console} onChange={(event) => set({ console: event.target.value })}><option value="">bez tej części</option><option value={RANDOM}>wylosuj zadanie</option>{tasks(groups.console)}</select></label>
    <label><span>Testy jednostkowe<small>{PART_MINUTES.tests} min</small></span><select value={choice.tests} onChange={(event) => set({ tests: event.target.value })}><option value="">bez tej części</option>{groups.tests.length > 1 && <option value={RANDOM}>wylosuj zadanie</option>}{tasks(groups.tests)}</select></label>
    <label><span>Aplikacja z interfejsem<small>{PART_MINUTES.app} min</small></span><select value={choice.app} onChange={(event) => set({ app: event.target.value, appTask: RANDOM })}><option value="">bez tej części</option><option value={RANDOM}>wylosuj rodzaj i zadanie</option>{groups.apps.map((entry) => <option key={entry.id} value={entry.id}>{entry.title}</option>)}</select></label>
    {app && <label><span>Zadanie do aplikacji</span><select value={choice.appTask} onChange={(event) => set({ appTask: event.target.value })}><option value={RANDOM}>wylosuj zadanie</option>{tasks(app.tasks)}</select></label>}
    <label><span>Dokumentacja<small>{PART_MINUTES.documentation} min</small></span><input type="checkbox" checked={choice.documentation} onChange={(event) => set({ documentation: event.target.checked })} /></label>
    <label><span>Czas</span><select value={choice.minutes} onChange={(event) => set({ minutes: event.target.value })}><option value="plan">według części: {minutes} min</option><option value="0">bez limitu</option>{[30, 45, 60, 90, 120, 180].map((value) => <option key={value} value={value}>{value} min</option>)}</select></label>
    <p className="import-note">{isReady(choice) ? 'Zaczynasz z pustym kodem. Kod z poprzedniego własnego arkusza zostanie wyczyszczony w wybranych zadaniach.' : 'Wybierz konsolę, testy albo aplikację. Sama dokumentacja nie ma czego opisywać.'}</p>
    <button type="button" className="exam-primary" disabled={!isReady(choice)} onClick={begin}>Rozpocznij arkusz</button></div>
}

export default function ExamWorkspace({ item: base, passed, markCompleted, codeOf, saveCode, renderItem, ...brief }) {
  const [session, save] = useSession(base.id)
  const [kept, keep] = useSession('arkusz')
  const choice = { ...defaults, ...kept }
  // Zapis czasu i punktów tworzy nową sesję, a zadania na stanowiskach mają zostać tymi samymi obiektami.
  const sheetKey = JSON.stringify(session?.sheet)
  const item = useMemo(() => sheetOf(base, sheetKey ? { sheet: JSON.parse(sheetKey) } : null), [base, sheetKey])
  const [view, setView] = useState('sheet')
  const [asking, setAsking] = useState(null)
  const [checking, setChecking] = useState(false)
  const [solution, setSolution] = useState(null)
  const started = Boolean(session && (!base.custom || item.parts.length && session.sheet))
  const finished = Boolean(session?.finished)
  const building = Boolean(base.custom && !started)
  const left = useCountdown(session?.startedAt, item.minutes, Boolean(started && !finished && item.minutes))
  const report = useCallback((id, list) => save((current) => {
    if (!current || current.finished) return current
    const next = list.map(({ label, ok }) => ({ label, ok: Boolean(ok) }))
    return JSON.stringify(current.results?.[id]) === JSON.stringify(next) ? current : { ...current, results: { ...current.results, [id]: next } }
  }), [save])
  const documentation = building || !item.documentation ? [] : documentationChecks(sourceOf(item.parts[0], codeOf))
  const results = finished ? session.final : { ...session?.results, documentation }
  const { points, total, percent, parts } = examScore(building ? { ...item, parts: [] } : item, results)
  const good = percent >= item.pass
  // Program w Pythonie sprawdza się przyciskiem, więc na koniec sprawdzamy go jeszcze raz. Zapomniane kliknięcie nie może zabrać punktów.
  const finish = async () => {
    if (checking) return
    const python = item.parts.filter((entry) => entry.workspace === 'python')
    const late = {}
    setView('sheet')
    if (python.length) {
      setChecking(true)
      const { PythonGate } = await import('../../features/inf04/pythonGate.js')
      for (const entry of python) try { late[entry.id] = (await PythonGate.check(entry, codeOf(entry))).map(({ label, ok }) => ({ label, ok: Boolean(ok) })) } catch { /* Zostaje ostatni znany wynik tej części. */ }
      setChecking(false)
    }
    save((current) => current && ({ ...current, finished: true, final: { ...current.results, ...late, documentation } }))
  }
  useEffect(() => { if (left === 0) finish() }, [left]) // eslint-disable-line react-hooks/exhaustive-deps -- koniec czasu kończy podejście raz
  useEffect(() => { if (finished && good) markCompleted(item.id) }, [finished, good, item.id, markCompleted])
  const begin = () => {
    const sheet = base.custom ? compose(base, choice) : null
    const first = sheet ? sheet.parts[0].id : item.parts[0].id
    if (sheet) for (const { id } of sheet.parts) clearCode(base.parts.find((entry) => entry.id === id), saveCode)
    save({ startedAt: Date.now(), finished: false, results: {}, ...(sheet ? { sheet } : {}) })
    setView(first)
  }
  // Czas liczy się osobno dla każdej części, żeby było widać, która zabiera go za dużo.
  const running = started && !finished
  useEffect(() => {
    if (!running) return undefined
    const timer = setInterval(() => { if (!document.hidden) save((current) => current && !current.finished ? { ...current, spent: { ...current.spent, [view]: (current.spent?.[view] || 0) + STEP } } : current) }, STEP * 1000)
    return () => clearInterval(timer)
  }, [running, view, save])
  // Bez limitu plan pokazuje zwykły czas wybranych części.
  const shares = building ? [] : [...item.parts.map((entry, index) => [`${ROMAN[index]}. ${base.custom ? entry.title : index ? 'Aplikacja z interfejsem' : 'Aplikacja konsolowa'}`, PART_MINUTES[kindOf(entry, index)]]), ...(item.documentation ? [[`${ROMAN[item.parts.length]}. Dokumentacja i zrzuty`, PART_MINUTES.documentation]] : [])]
  const plan = building ? [] : timePlan(item.minutes || shares.reduce((sum, [, share]) => sum + share, PART_MINUTES.check), shares)
  const tracked = shares.length
  const kinds = building ? [] : item.parts.map(kindOf)
  const groups = criteria.filter((group) => group.id === 'R2' ? kinds.some((kind) => kind !== 'app') : group.id === 'R3' ? kinds.includes('app') : group.id === 'R4' ? item.documentation : true)
  const spent = building ? [] : [...item.parts.map((entry) => entry.id), 'sheet'].map((id) => session?.spent?.[id] || 0)
  const position = item.parts.findIndex((entry) => entry.id === view)
  const over = running && position >= 0 ? minutesOf(spent[position]) - plan[position].minutes : 0
  const part = building ? null : item.parts.find((entry) => entry.id === view)
  const tabs = [['sheet', finished ? 'Wynik' : 'Arkusz'], ...(building ? [] : item.parts.map((entry, index) => [entry.id, `${ROMAN[index]}. ${base.custom ? SHORT[entry.role] : entry.title.split(':')[0]}`]))]

  return <>
    {!part && <LessonBrief {...brief} mode="tasks" track="exam" item={item} passed={passed} />}
    {started && <div className="exam-strip exam-strip-top"><div role="tablist" aria-label="Części egzaminu">{tabs.map(([id, label]) => <button type="button" role="tab" key={id} aria-selected={view === id} onClick={() => setView(id)}>{label}{id !== 'sheet' && <small>{parts.find((entry) => entry.id === id).points}/{parts.find((entry) => entry.id === id).total}</small>}</button>)}</div>
      {!finished && <>{left !== null && <span className={left < Math.min(900, item.minutes * 10) ? 'exam-late' : ''}>Pozostało <b>{clock(left)}</b></span>}<button type="button" className="exam-primary" disabled={checking} onClick={() => setAsking({ title: 'Zakończyć egzamin?', text: `Masz teraz ${points} z ${total} punktów. Po zakończeniu wynik już się nie zmieni.`, action: 'Zakończ', cancel: 'Wróć do arkusza', run: finish })}>Zakończ</button></>}</div>}
    {over > 0 && <p className="time-warning" role="status">Ta część zajmuje już o {over} min więcej, niż przewiduje plan. Zapisz, co działa, i przejdź dalej.</p>}
    {part ? renderItem(part, { key: part.id, itemIndex: item.parts.indexOf(part), itemList: item.parts, categoryTitle: item.title, report, passed: false, inExam: !finished, markCompleted: () => {} }) : <section className="quiz-page"><div className="quiz-sheet">
      {checking && <p role="status" className="exam-checking">Sprawdzam kod w Pythonie…</p>}
      {finished && <div className={`quiz-result ${good ? 'quiz-passed' : ''}`} role="status"><strong>{good ? 'Wynik powyżej progu' : 'Poniżej progu 75%'}</strong><span>{points} z {total} {plural(total, 'punktu', 'punktów', 'punktów')} ({percent}%).</span>
        {parts.map((entry) => <details key={entry.id} open={entry.points < entry.total}><summary>{entry.title}<b>{entry.points} / {entry.total}</b></summary><ul>{entry.list.map((check) => <li key={check.label}><span>{check.ok ? '✓' : '✕'} {check.label}</span></li>)}</ul>{entry.id !== 'documentation' && <button type="button" className="exam-secondary" onClick={() => setSolution(item.parts.find((task) => task.id === entry.id))}>Pokaż wzorcowe rozwiązanie</button>}</details>)}
        <button type="button" className="exam-primary" onClick={base.custom ? () => { save(null); setView('sheet') } : begin}>{base.custom ? 'Ułóż nowy arkusz' : 'Nowe podejście'}</button></div>}
      {finished && <SelfCheck groups={groups} marks={session.self || {}} points={points} total={total} toggle={(id) => save((current) => ({ ...current, self: { ...current.self, [id]: !current.self?.[id] } }))} />}
      {building && <SheetBuilder item={base} choice={choice} set={(change) => keep({ ...choice, ...change })} begin={begin} />}
      {!building && <><div className="exam-intro"><h2>Plan czasu</h2><div className="plan-time">{plan.map((entry, index) => <div key={entry.title}><span>{entry.title}</span><b>{started && index < tracked ? `${minutesOf(spent[index])} z ${entry.minutes} min` : `${entry.minutes} min`}</b>{started && index < tracked && <progress max={entry.minutes} value={Math.min(entry.minutes, minutesOf(spent[index]))} className={minutesOf(spent[index]) > entry.minutes ? 'plan-over' : ''} aria-label={`Wykorzystany czas: ${entry.title}`} />}</div>)}</div></div>
      <div className="exam-intro"><h2>{started ? 'Treść arkusza' : 'Zanim zaczniesz'}</h2>
        {!started && <><ul><li>Masz {item.minutes} minut na obie aplikacje i dokumentację. Czas biegnie także po odświeżeniu strony.</li><li>Punkty liczą się na bieżąco: każdy spełniony warunek to 1 punkt. Próg wynosi {item.pass}%.</li><li>Części rozwiązujesz w dowolnej kolejności. Kod zostaje zapisany.</li></ul><button type="button" className="exam-primary" onClick={begin}>Rozpocznij egzamin</button></>}
        {started && item.parts.map((entry, index) => <section key={entry.id}><h3>Część {ROMAN[index]}. {entry.title}</h3><p className="exam-task">{entry.task}</p></section>)}
        {started && item.documentation && <section><h3>Część {ROMAN[item.parts.length]}. Dokumentacja</h3><p className="exam-task">W kodzie części I, nad klasą albo funkcją, umieść komentarz nagłówkowy z polami: nazwa, opis (przy klasie: informacje), parametry (przy klasie: pola), autor. Jako autora wpisz 11 cyfr.</p><ul className="exam-checks">{documentation.map((check) => <li key={check.label} className={check.ok ? 'requirement-ok' : ''}>{check.ok ? '✓' : '○'} {check.label}</li>)}</ul>
          <p className="exam-task">Na prawdziwym egzaminie oddajesz też pliki. Aplikacja ich nie sprawdzi, więc przećwicz to osobno:</p><ul>{SELF.map((entry) => <li key={entry}>{entry}</li>)}</ul></section>}
      </div></>}
    </div></section>}
    {solution && <SolutionDialog item={solution} files={solutionOf(solution.workspace, solution)} close={() => setSolution(null)} />}
    {asking && !finished && <ConfirmDialog {...asking} close={() => setAsking(null)} />}
  </>
}
