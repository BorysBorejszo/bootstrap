// Pytanie z odpowiedziami: wspólne dla egzaminu, powtórek i szybkich testów.
import React, { useState } from 'react'
import { LETTERS } from './print.js'

// Fragmenty w odwrotnych apostrofach to kod.
export const inline = (text) => text.split('`').map((part, index) => index % 2 ? <code key={index}>{part}</code> : part)

// Ilustracje z obcych stron wymagają internetu, więc brak obrazka trzeba nazwać wprost.
function Picture({ address, alt, ...rest }) {
  const [failed, setFailed] = useState(false)
  return failed ? <small className="quiz-no-image">Nie udało się wczytać ilustracji. Sprawdź połączenie z internetem.</small> : <img {...rest} src={address} alt={alt} referrerPolicy="no-referrer" onError={() => setFailed(true)} />
}

export function Question({ entry, order, number, chosen, revealed, choose, flagged, flag }) {
  return <fieldset className="quiz-question" id={`pytanie-${number}`}>
    <legend><span>{number}.</span> {inline(entry.question)}</legend>
    {flag && <button type="button" className="quiz-flag" aria-pressed={Boolean(flagged)} onClick={flag}><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.500 14V2.500h8l-1.600 3 1.600 3h-8" /></svg>Wrócę do tego</button>}
    {entry.code && <pre className="quiz-code" tabIndex={0}><code>{entry.code}</code></pre>}
    {entry.codes?.map(([language, source]) => <figure key={language} className="quiz-variant">{entry.codes.length > 1 && <figcaption>{language}</figcaption>}<pre className="quiz-code" tabIndex={0}><code>{source}</code></pre></figure>)}
    {entry.images?.map((address) => <Picture key={address} className="quiz-image" address={address} alt="Ilustracja do pytania" />)}
    <div className="quiz-answers">{order.map((answer, position) => {
      const state = revealed ? answer === 0 ? 'quiz-correct' : answer === chosen ? 'quiz-wrong' : '' : chosen === answer ? 'quiz-chosen' : ''
      return <button type="button" key={answer} className={state} aria-pressed={chosen === answer} disabled={revealed} onClick={() => choose(answer)}><b>{LETTERS[position]}</b><span>{inline(entry.answers[answer])}{entry.pictures?.[answer] && <Picture address={entry.pictures[answer]} alt={`Ilustracja do odpowiedzi ${LETTERS[position]}`} />}</span>{state === 'quiz-correct' && <i>poprawna</i>}{state === 'quiz-wrong' && <i>Twoja odpowiedź</i>}</button>
    })}</div>
    {revealed && <p className="quiz-why">{chosen === undefined && <b>Brak odpowiedzi. </b>}{entry.notes ? <><b>{LETTERS[order.indexOf(0)]}:</b> {inline(entry.notes[0])}{entry.why && entry.why !== entry.notes[0] ? ` ${entry.why}` : ''}{chosen > 0 && entry.notes[chosen] && <><br /><b>{LETTERS[order.indexOf(chosen)]}:</b> {inline(entry.notes[chosen])}</>}</> : inline(entry.why)}{entry.source && <small className="quiz-source">Źródło: {entry.source[1] ? <a href={entry.source[1]} target="_blank" rel="noreferrer">{entry.source[0]}</a> : entry.source[0]}</small>}</p>}
  </fieldset>
}
