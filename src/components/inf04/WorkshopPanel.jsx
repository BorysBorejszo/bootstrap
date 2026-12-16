// Wczytywanie całej bazy ze strony „Pracownia INF.04” z dwóch plików zapisanych przez ucznia.
import React, { useRef, useState } from 'react'
import { WORKSHOP, WORKSHOP_FILES } from '../../features/inf04/importer.js'
import { plural } from './session.js'

export default function WorkshopPanel({ bank }) {
  const { workshop } = bank
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState(null)
  const [over, setOver] = useState(false)
  const file = useRef(null)
  const read = async (list) => {
    const files = [...list]
    if (!files.length) return
    const { added, skipped, problem } = bank.addWorkshop(await Promise.all(files.map((entry) => entry.text())))
    if (added) bank.choose('pracownia')
    setMessage({ good: added > 0, text: problem || `Wczytano ${added} ${plural(added, 'pytanie', 'pytania', 'pytań')}.${skipped ? ` Pominięto ${skipped}, bo nie mają pewnej odpowiedzi.` : ''}` })
  }
  const drop = (event) => { event.preventDefault(); setOver(false); read(event.dataTransfer.files) }
  return <details className="import-panel" open={open} onToggle={(event) => setOpen(event.currentTarget.open)}>
    <summary><strong>Dodaj całą bazę Pracownia INF.04</strong><span>{workshop.length ? `${workshop.length} ${plural(workshop.length, 'pytanie', 'pytania', 'pytań')}` : 'nie wczytano'}</span></summary>
    <ol>
      <li>Otwórz <a href={WORKSHOP_FILES[0]} target="_blank" rel="noreferrer">katalog pytań</a> i naciśnij Ctrl+S, żeby zapisać plik. Jeśli przeglądarka pobrała go sama, przejdź dalej.</li>
      <li>Tak samo zapisz <a href={WORKSHOP_FILES[1]} target="_blank" rel="noreferrer">plik z wyjaśnieniami</a> (bank.js).</li>
      <li>Wczytaj oba pliki naraz: zaznacz je z wciśniętym Ctrl albo przeciągnij tutaj.</li>
    </ol>
    <div className={`import-actions import-drop ${over ? 'import-over' : ''}`} onDragOver={(event) => { event.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={drop}><button type="button" onClick={() => file.current.click()}>Wczytaj oba pliki…</button><input ref={file} type="file" multiple hidden aria-label="Pliki Pracowni INF.04" onChange={(event) => { const list = [...event.target.files]; event.target.value = ''; read(list) }} />
      {workshop.length > 0 && <button type="button" onClick={() => { bank.clear(true); setMessage({ good: true, text: 'Usunięto pytania tej bazy.' }) }}>Usuń tę bazę</button>}</div>
    {message && <p className={message.good ? 'quiz-good' : 'quiz-bad'} role="status">{message.text}</p>}
    <p className="import-note">Żeby nikt nie musiał ich wczytywać, włóż oba pliki do folderu <code>pytania</code> w projekcie.</p>
    <p className="import-note">Pytania ze strony <a href={WORKSHOP} target="_blank" rel="noreferrer">Pracownia INF.04</a> pochodzą z kilku serwisów, a strona nie podaje licencji. Zostają tylko w tej przeglądarce i w Twojej kopii postępu. Nie publikuj ich dalej. Ilustracje wymagają internetu.</p>
  </details>
}
