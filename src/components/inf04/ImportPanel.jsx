import React, { useRef, useState } from 'react'
import { EXAM } from '../../features/inf04/theory.js'
import { SITE, SITE_COUNT } from '../../features/inf04/importer.js'
import { plural } from './session.js'

const describe = ({ added, repeated, skipped, problem }) => [
  added > 0 && `Dodano ${added} ${plural(added, 'nowe pytanie', 'nowe pytania', 'nowych pytań')}.`,
  !added && repeated > 0 && 'Wszystkie te pytania są już w bazie.', added > 0 && repeated > 0 && `Powtórzone: ${repeated}.`, skipped > 0 && `Nie udało się odczytać: ${skipped}.`, problem,
].filter(Boolean).join(' ')

export default function ImportPanel({ bank }) {
  const [message, setMessage] = useState(null)
  const [removing, setRemoving] = useState(false)
  const file = useRef(null)
  const { imported: questions, ready } = bank
  // Panel nie zwija się sam po imporcie, bo schowałby komunikat.
  const [open, setOpen] = useState(false)
  const add = (sources) => { const result = bank.add(sources); setMessage({ text: describe(result), good: result.added > 0 || result.repeated > 0 }) }
  const paste = (event) => {
    event.preventDefault()
    add([{ html: event.clipboardData.getData('text/html'), text: event.clipboardData.getData('text/plain') }])
  }
  const read = async (event) => { const files = [...event.target.files]; event.target.value = ''; if (files.length) add(await Promise.all(files.map(async (entry) => ({ html: await entry.text() })))) }
  return <details className="import-panel" open={open} onToggle={(event) => setOpen(event.currentTarget.open)}>
    <summary><strong>Dodaj pytania z zawodowe.edu.pl</strong><span>{questions.length} z {SITE_COUNT}</span></summary>
    <ol>
      <li>Otwórz <a href={`${SITE}/egzamin/`} target="_blank" rel="noreferrer">egzamin na zawodowe.edu.pl</a>, wybierz zawód technik programista i kwalifikację INF.04.</li>
      <li>Zakończ egzamin. Na stronie z wynikami naciśnij Ctrl+A, a potem Ctrl+C.</li>
      <li>Kliknij pole poniżej i naciśnij Ctrl+V. Każdy egzamin to do 40 pytań.</li>
    </ol>
    <textarea className="import-field" rows={2} value="" onChange={() => {}} onPaste={paste} placeholder="Wklej tu stronę z wynikami" aria-label="Wklej stronę z wynikami" spellCheck="false" />
    <div className="import-actions"><button type="button" onClick={() => file.current.click()}>Wczytaj zapisane strony…</button><input ref={file} type="file" accept=".html,.htm,text/html" multiple hidden onChange={read} />
      {questions.length > 0 && (removing ? <><button type="button" className="import-danger" onClick={() => { bank.clear(); setRemoving(false); setMessage(null) }}>Usuń {questions.length} {plural(questions.length, 'pytanie', 'pytania', 'pytań')}</button><button type="button" onClick={() => setRemoving(false)}>Zostaw</button></> : <button type="button" onClick={() => setRemoving(true)}>Usuń zaimportowane…</button>)}</div>
    {message && <p className={message.good ? 'quiz-good' : 'quiz-bad'} role="status">{message.text}</p>}
    {!ready && <p className="import-note">Tę bazę wybierzesz powyżej, gdy zbierzesz co najmniej {EXAM.count} pytań.</p>}
    <p className="import-note">Pytania zostają tylko w tej przeglądarce i w Twojej kopii postępu. Treści i wyjaśnienia: zawodowe.edu.pl (Bartosz Bryniarski, CC BY-NC 4.0) oraz arkusze CKE. Nie publikuj ich dalej.</p>
  </details>
}
