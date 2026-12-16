// Próbna część praktyczna: dwie aplikacje i dokumentacja, wspólny czas oraz punkty. Korzysta ze zwykłych stanowisk zadań.
import React, { useCallback, useEffect, useState } from 'react'
import { ConfirmDialog, LessonBrief } from '../WorkspaceComponents.jsx'
import { documentationChecks, examScore } from '../../features/inf04/exam.js'
import { clock, plural, useCountdown, useSession } from './session.js'
import './inf04.css'

const SELF = ['Zrzut ekranu każdej działającej części, z widocznym środowiskiem i paskiem zadań', 'Plik egzamin z systemem, środowiskami i językami', 'Folder z numerem zdającego i podfolderami z arkusza', 'Spakowany projekt i osobno pliki z kodem']

export default function ExamWorkspace({ item, passed, markCompleted, codeOf, renderItem, ...brief }) {
  const [session, save] = useSession(item.id)
  const [view, setView] = useState('sheet')
  const [asking, setAsking] = useState(null)
  const started = Boolean(session)
  const finished = Boolean(session?.finished)
  const left = useCountdown(session?.startedAt, item.minutes, started && !finished)
  const report = useCallback((id, list) => save((current) => {
    if (!current || current.finished) return current
    const next = list.map(({ label, ok }) => ({ label, ok: Boolean(ok) }))
    return JSON.stringify(current.results?.[id]) === JSON.stringify(next) ? current : { ...current, results: { ...current.results, [id]: next } }
  }), [save])
  const documentation = documentationChecks(codeOf(item.parts[0]))
  const results = finished ? session.final : { ...session?.results, documentation }
  const { points, total, percent, parts } = examScore(item, results)
  const good = percent >= item.pass
  const finish = () => { save((current) => ({ ...current, finished: true, final: { ...current.results, documentation } })); setView('sheet') }
  useEffect(() => { if (left === 0) finish() }, [left]) // eslint-disable-line react-hooks/exhaustive-deps -- koniec czasu kończy podejście raz
  useEffect(() => { if (finished && good) markCompleted(item.id) }, [finished, good, item.id, markCompleted])
  const begin = () => { save({ startedAt: Date.now(), finished: false, results: {} }); setView(item.parts[0].id) }
  const part = item.parts.find((entry) => entry.id === view)
  const tabs = [['sheet', finished ? 'Wynik' : 'Arkusz'], ...item.parts.map((entry, index) => [entry.id, `${['I', 'II'][index]}. ${entry.title.split(':')[0]}`])]

  return <>
    {!part && <LessonBrief {...brief} mode="tasks" track="exam" item={item} passed={passed} />}
    {started && <div className="exam-strip exam-strip-top"><div role="tablist" aria-label="Części egzaminu">{tabs.map(([id, label]) => <button type="button" role="tab" key={id} aria-selected={view === id} onClick={() => setView(id)}>{label}{id !== 'sheet' && <small>{parts.find((entry) => entry.id === id).points}/{parts.find((entry) => entry.id === id).total}</small>}</button>)}</div>
      {!finished && <><span className={left < 900 ? 'exam-late' : ''}>Pozostało <b>{clock(left ?? 0)}</b></span><button type="button" className="exam-primary" onClick={() => setAsking({ title: 'Zakończyć egzamin?', text: `Masz teraz ${points} z ${total} punktów. Po zakończeniu wynik już się nie zmieni.`, action: 'Zakończ', cancel: 'Wróć do arkusza', run: finish })}>Zakończ</button></>}</div>}
    {part ? renderItem(part, { key: part.id, itemIndex: item.parts.indexOf(part), itemList: item.parts, categoryTitle: item.title, report, passed: false, markCompleted: () => {} }) : <section className="quiz-page"><div className="quiz-sheet">
      {finished && <div className={`quiz-result ${good ? 'quiz-passed' : ''}`} role="status"><strong>{good ? 'Wynik powyżej progu' : 'Poniżej progu 75%'}</strong><span>{points} z {total} {plural(total, 'punktu', 'punktów', 'punktów')} ({percent}%).</span>
        {parts.map((entry) => <details key={entry.id} open={entry.points < entry.total}><summary>{entry.title}<b>{entry.points} / {entry.total}</b></summary><ul>{entry.list.map((check) => <li key={check.label}><span>{check.ok ? '✓' : '✕'} {check.label}</span></li>)}</ul></details>)}
        <button type="button" className="exam-primary" onClick={begin}>Nowe podejście</button></div>}
      <div className="exam-intro"><h2>{started ? 'Treść arkusza' : 'Zanim zaczniesz'}</h2>
        {!started && <><ul><li>Masz {item.minutes} minut na obie aplikacje i dokumentację. Czas biegnie także po odświeżeniu strony.</li><li>Punkty liczą się na bieżąco: każdy spełniony warunek to 1 punkt. Próg wynosi {item.pass}%.</li><li>Części rozwiązujesz w dowolnej kolejności. Kod zostaje zapisany.</li></ul><button type="button" className="exam-primary" onClick={begin}>Rozpocznij egzamin</button></>}
        {started && item.parts.map((entry, index) => <section key={entry.id}><h3>Część {['I', 'II'][index]}. {entry.title}</h3><p className="exam-task">{entry.task}</p></section>)}
        {started && <section><h3>Część III. Dokumentacja</h3><p className="exam-task">W kodzie aplikacji konsolowej, nad klasą albo funkcją, umieść komentarz nagłówkowy z polami: nazwa, opis (przy klasie: informacje), parametry (przy klasie: pola), autor. Jako autora wpisz 11 cyfr.</p><ul className="exam-checks">{documentation.map((check) => <li key={check.label} className={check.ok ? 'requirement-ok' : ''}>{check.ok ? '✓' : '○'} {check.label}</li>)}</ul>
          <p className="exam-task">Na prawdziwym egzaminie oddajesz też pliki. Aplikacja ich nie sprawdzi, więc przećwicz to osobno:</p><ul>{SELF.map((entry) => <li key={entry}>{entry}</li>)}</ul></section>}
      </div>
    </div></section>}
    {asking && !finished && <ConfirmDialog {...asking} close={() => setAsking(null)} />}
  </>
}
