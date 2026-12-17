// Nauka po jednej rzeczy naraz: powtórki, szybki test, gra na czas, pięć minut i fiszki.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { POINTS } from '../../features/inf04/study.js'
import { recordAnswers } from '../../features/inf04/draw.js'
import { Question } from './QuizParts.jsx'
import { clock, logPoints, plural, store } from './session.js'

const empty = (state) => state?.questions ? state : { questions: {}, exams: [], recorded: {} }
// Odpowiedź trafia od razu do historii, więc przerwanie w połowie niczego nie traci.
const record = (type, id, ok) => { store(type === 'card' ? 'fiszki' : 'historia', (state) => recordAnswers(empty(state), { [id]: ok })); logPoints(POINTS.answer) }

function Flashcard({ card, front, shown, show }) {
  const sides = { term: ['Pojęcie', card.term], english: ['Po angielsku', card.english], text: ['Wyjaśnienie', card.text] }
  const rest = Object.keys(sides).filter((side) => side !== front)
  return <div className="flashcard"><small>{card.topic}</small><strong className={front === 'text' ? 'flashcard-long' : ''} lang={front === 'english' ? 'en' : undefined}>{sides[front][1]}</strong>
    {shown ? <dl>{rest.map((side) => <div key={side}><dt>{sides[side][0]}</dt><dd lang={side === 'english' ? 'en' : undefined}>{sides[side][1]}</dd></div>)}</dl> : <button type="button" className="exam-primary" autoFocus onClick={show}>Pokaż odpowiedź</button>}</div>
}

// items: [{ type: 'question', entry, order } albo { type: 'card', card }]. seconds włącza zegar, a bonus dodaje sekundy za dobrą odpowiedź.
export default function Runner({ title, items, seconds = 0, bonus = 0, auto = false, front = 'term', again, close, done }) {
  const [index, setIndex] = useState(0)
  const [chosen, setChosen] = useState()
  const [shown, setShown] = useState(false)
  const [results, setResults] = useState([])
  const [end, setEnd] = useState(() => Date.now() + seconds * 1000)
  const [now, setNow] = useState(() => Date.now())
  const [over, setOver] = useState(false)
  const box = useRef(null)
  const left = Math.max(0, Math.round((end - now) / 1000))
  const finished = over || index >= items.length
  const item = items[index]
  const good = results.filter((entry) => entry.ok).length
  useEffect(() => { if (!seconds || finished) return undefined; const timer = setInterval(() => setNow(Date.now()), 250); return () => clearInterval(timer) }, [seconds, finished])
  useEffect(() => { if (seconds && now >= end) setOver(true) }, [seconds, now, end])
  useEffect(() => { if (finished) done?.(good, results.length) }, [finished]) // eslint-disable-line react-hooks/exhaustive-deps -- wynik zgłaszamy raz
  const next = useCallback(() => { setChosen(undefined); setShown(false); setIndex((value) => value + 1); box.current?.scrollIntoView({ block: 'start', behavior: 'instant' }) }, [])
  const answer = (ok) => {
    record(item.type, item.type === 'card' ? item.card.id : item.entry.id, ok)
    setResults((list) => [...list, { item, ok }])
    if (ok && bonus) setEnd((value) => value + bonus * 1000)
  }
  const choose = (value) => { if (chosen !== undefined) return; setChosen(value); answer(value === 0) }
  const rate = (ok) => { answer(ok); next() }
  // W grze na czas następne pytanie pojawia się samo, po chwili na zobaczenie poprawnej odpowiedzi.
  useEffect(() => { if (!auto || chosen === undefined) return undefined; const timer = setTimeout(next, chosen === 0 ? 350 : 1400); return () => clearTimeout(timer) }, [auto, chosen, next])
  const keys = useRef(null)
  keys.current = (event) => {
    if (finished || event.ctrlKey || event.altKey || event.metaKey || event.repeat || event.target.closest?.('input, select, textarea, [role="dialog"]')) return
    const position = ['1', '2', '3', '4'].includes(event.key) ? Number(event.key) - 1 : ['a', 'b', 'c', 'd'].indexOf(event.key?.toLowerCase())
    if (position < 0) return
    if (item.type === 'question') choose(item.order[position])
    else if (shown && position < 2) rate(position === 1)
  }
  useEffect(() => { const listen = (event) => keys.current(event); document.addEventListener('keydown', listen); return () => document.removeEventListener('keydown', listen) }, [])

  if (finished) {
    const wrong = results.filter((entry) => !entry.ok)
    return <div className="runner"><div className={`quiz-result ${good >= results.length / 2 && results.length ? 'quiz-passed' : ''}`} role="status"><strong>{title}: {seconds > 0 && left === 0 ? 'koniec czasu' : 'gotowe'}</strong><span>Dobrze: {good} z {results.length}{results.length ? ` (${Math.round((good / results.length) * 100)}%)` : ''}.</span>
      <div className="exam-buttons"><button type="button" className="exam-primary" autoFocus onClick={again}>Jeszcze raz</button><button type="button" className="exam-secondary" onClick={close}>Wróć</button></div></div>
      {wrong.length > 0 && <section className="runner-wrong"><h2>Do zapamiętania</h2><ul>{wrong.map(({ item: entry }, position) => <li key={position}>{entry.type === 'card' ? <><b>{entry.card.term}</b> ({entry.card.english}). {entry.card.text}</> : <><b>{entry.entry.question.replaceAll('`', '')}</b><br />{entry.entry.answers[0].replaceAll('`', '')}</>}</li>)}</ul></section>}</div>
  }
  return <div className="runner" ref={box}>
    <div className="runner-bar"><span>{auto ? <>Dobrze: <b>{good}</b></> : <><b>{index + 1}</b> z {items.length}</>}</span>{seconds > 0 && <span className={left < 10 ? 'exam-late' : ''} role="timer">Pozostało <b>{clock(left)}</b></span>}<button type="button" className="exam-secondary" onClick={() => results.length ? setOver(true) : close()}>Zakończ</button></div>
    {item.type === 'card'
      ? <><Flashcard key={item.card.id} card={item.card} front={front} shown={shown} show={() => setShown(true)} />{shown && <div className="exam-buttons runner-next"><button type="button" className="exam-secondary" onClick={() => rate(false)}>Nie wiem</button><button type="button" className="exam-primary" autoFocus onClick={() => rate(true)}>Wiem</button></div>}</>
      : <><Question key={`${item.entry.id}-${index}`} number={index + 1} entry={item.entry} order={item.order} chosen={chosen} revealed={chosen !== undefined} choose={choose} />{chosen !== undefined && !auto && <div className="runner-next"><button type="button" className="exam-primary" autoFocus onClick={next}>{index + 1 < items.length ? 'Dalej' : 'Pokaż wynik'}</button></div>}</>}
  </div>
}
// initial uruchamia zestaw od razu po wejściu na stronę.
export const useRunner = (build, initial) => {
  const prepare = (...args) => ({ key: Date.now(), args, ...build(...args) })
  const [run, setRun] = useState(() => { const first = initial ? prepare(initial) : null; return first?.items.length ? first : null })
  const start = (...args) => setRun(prepare(...args))
  return [run, start, useMemo(() => () => setRun(null), [])]
}
export const amount = (count) => `${count} ${plural(count, 'pytanie', 'pytania', 'pytań')}`
