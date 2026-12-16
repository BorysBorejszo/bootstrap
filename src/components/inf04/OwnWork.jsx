// Sprawdzanie pracy z dysku: pliki, kod, próbne uruchomienie i ocena według kryteriów. Pliki nie opuszczają przeglądarki.
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { criteria } from '../../features/inf04/criteria.js'
import { codeChecks, collect, findProjects, isSkipped, packageChecks, parseCriteria, typeName } from '../../features/inf04/ownWork.js'
import { inspect, runConsole } from './runWork.js'
import { plural, useSession } from './session.js'

const PASS = 75
const bytesOf = async (file) => new Uint8Array(await file.arrayBuffer())
const fromFile = (file, name = file.webkitRelativePath || file.name) => ({ name, size: file.size, read: () => bytesOf(file) })
// Folder upuszczony myszą przeglądarka podaje jako drzewo, a nie listę plików.
async function walk(entry, path = '') {
  const name = path + entry.name
  if (isSkipped(name)) return []
  if (entry.isFile) return [fromFile(await new Promise((resolve, reject) => entry.file(resolve, reject)), name)]
  const reader = entry.createReader()
  const list = []
  for (let part; (part = await new Promise((resolve, reject) => reader.readEntries(resolve, reject))).length;) list.push(...part)
  return (await Promise.all(list.map((child) => walk(child, `${name}/`)))).flat()
}

function Checks({ list }) {
  return <ul className="work-checks">{list.map((check) => <li key={check.label} className={check.ok ? 'work-ok' : ''}><i aria-hidden="true">{check.ok ? '✓' : '✕'}</i><span>{check.label}<span className="visually-hidden">{check.ok ? ', spełnione' : ', niespełnione'}</span>{check.message && <small>{check.message}</small>}</span></li>)}</ul>
}

function ProjectPanel({ project }) {
  const [state, setState] = useState(null)
  const [input, setInput] = useState('')
  const [entry, setEntry] = useState('')
  const [output, setOutput] = useState(null)
  const [busy, setBusy] = useState(false)
  const alive = useRef(true)
  const checks = useMemo(() => codeChecks(project), [project])
  useEffect(() => {
    alive.current = true
    inspect(project).then((result) => alive.current && (setState(result), setEntry(result.runnable?.[0] || '')), (error) => alive.current && setState({ errors: [], note: `Nie udało się sprawdzić projektu: ${error.message}` }))
    return () => { alive.current = false }
  }, [project])
  const run = async () => { setBusy(true); const result = await runConsole(project, entry, input ? input.split('\n') : []); if (alive.current) { setOutput(result); setBusy(false) } }
  const simulated = !['python', 'react'].includes(project.type)
  return <section className="work-project"><h2>{typeName(project.type)}</h2><p className="import-note">{project.root || 'Folder główny'}: {project.files.length} {plural(project.files.length, 'plik', 'pliki', 'plików')}</p>
    <div className="work-columns"><div><h3>Kod</h3><Checks list={checks} /></div>
      <div><h3>Uruchomienie</h3>{!state ? <p role="status">{project.type === 'python' ? 'Uruchamianie Pythona…' : 'Sprawdzanie…'}</p> : <>
        {state.errors.length > 0 ? <><p className="quiz-bad">{simulated ? 'Aplikacja znalazła problemy:' : 'Błędy w kodzie:'}</p><ul className="work-errors">{state.errors.map((error, index) => <li key={index}>{error.place && <b>{error.place}</b>} {error.message}</li>)}</ul>{simulated && <p className="import-note">Kod wykonuje symulacja, która nie zna całej biblioteki. Jeśli projekt działa w Twoim środowisku, pomiń ten komunikat.</p>}</>
          : !state.note && <p className="quiz-good">{state.controls ? 'Okno uruchamia się bez błędów.' : 'Nie znaleziono błędów składni.'}</p>}
        {state.note && <p>{state.note}</p>}
        {state.title !== undefined && state.title !== '' && <p>Tytuł: <b>{state.title}</b></p>}
        {state.controls?.length > 0 && <><p>Porównaj z rysunkiem w arkuszu:</p><ul className="work-controls">{state.controls.map((control, index) => <li key={index}><code>{control.name}</code> {control.type}</li>)}</ul></>}
        {state.texts?.length > 0 && <details><summary>Napisy na ekranie ({state.texts.length})</summary><ul className="work-errors">{state.texts.map((text) => <li key={text}>{text}</li>)}</ul></details>}</>}</div></div>
    {state?.runnable?.length > 0 && state.errors.length === 0 && <div className="work-run"><h3>Wypróbuj program</h3>
      {state.runnable.length > 1 && <label className="study-field">Plik<select value={entry} onChange={(event) => setEntry(event.target.value)}>{state.runnable.map((name) => <option key={name}>{name}</option>)}</select></label>}
      <label>Dane wpisywane z klawiatury, każda odpowiedź w osobnym wierszu<textarea rows={3} value={input} onChange={(event) => setInput(event.target.value)} /></label>
      <button type="button" className="exam-primary" disabled={busy} onClick={run}>{busy ? 'Działa…' : 'Uruchom'}</button>
      {output && <div role="status"><pre className="quiz-code">{output.text || '(program nic nie wypisał)'}</pre>{output.problem && <p className="quiz-bad">{output.problem}</p>}</div>}</div>}
  </section>
}

// Kryteria wkleja użytkownik ze swoich zasad oceniania. Bez nich działa lista z aplikacji.
function Marking() {
  const [saved, save] = useSession('praca')
  const state = { text: '', own: false, marks: {}, ...saved }
  const [draft, setDraft] = useState(state.text)
  const pasted = useMemo(() => parseCriteria(state.text), [state.text])
  const own = state.own && pasted.length > 0
  const groups = own ? [{ id: 'own', title: 'Kryteria z arkusza', items: pasted.map((label) => ({ id: `w-${label}`, label })) }] : criteria
  const items = groups.flatMap((group) => group.items)
  const done = items.filter((entry) => state.marks[entry.id]).length
  const percent = Math.round((done / items.length) * 100)
  const set = (change) => save((current) => ({ text: '', own: false, marks: {}, ...current, ...change }))
  return <section className="self-check"><h2>Ocena według kryteriów</h2>
    <p>Wklej kryteria z zasad oceniania swojego arkusza, po jednym w wierszu. Potem zaznaczaj te, które Twoja praca spełnia.</p>
    <label className="work-paste"><span className="visually-hidden">Kryteria z zasad oceniania</span><textarea rows={5} value={draft} placeholder={'Np.\nKlasa ma konstruktor z dwoma parametrami\nPrzycisk „Dodaj” dopisuje element do listy'} onChange={(event) => setDraft(event.target.value)} /></label>
    <div className="exam-buttons"><button type="button" className="exam-primary" disabled={!parseCriteria(draft).length} onClick={() => set({ text: draft, own: true })}>Użyj tych kryteriów</button>{own && <button type="button" className="exam-secondary" onClick={() => set({ own: false })}>Pokaż listę z aplikacji</button>}{done > 0 && <button type="button" className="exam-secondary" onClick={() => set({ marks: {} })}>Odznacz wszystko</button>}</div>
    <div className="work-marks">{groups.map((group) => <fieldset key={group.id}><legend>{group.title}<b>{group.items.filter((entry) => state.marks[entry.id]).length} / {group.items.length}</b></legend>{group.items.map((entry) => <div key={entry.id}><label><input type="checkbox" checked={Boolean(state.marks[entry.id])} onChange={() => set({ marks: { ...state.marks, [entry.id]: !state.marks[entry.id] } })} /><span>{entry.label}</span></label>{entry.how && <details><summary>Jak to sprawdzić</summary><p>{entry.how}</p></details>}</div>)}</fieldset>)}</div>
    <p className="self-total" role="status">Spełnione: <b>{done} z {items.length}</b> ({percent}%).{done > 0 && <> <b className={percent >= PASS ? 'quiz-good' : 'quiz-bad'}>{percent >= PASS ? 'Próg 75% osiągnięty.' : 'Poniżej progu 75%.'}</b></>}</p></section>
}

export default function OwnWork() {
  const [work, setWork] = useState(null)
  const [busy, setBusy] = useState(false)
  const [over, setOver] = useState(false)
  const folder = useRef(null)
  const archive = useRef(null)
  const load = async (sources) => {
    setBusy(true); setWork(null)
    try { const list = await sources; const result = await collect(list); setWork({ key: Date.now(), ...result, projects: findProjects(result.files), checks: packageChecks(result) }) }
    catch (error) { setWork({ key: Date.now(), files: [], archives: [], skipped: 0, problems: [error.message], projects: [], checks: [] }) }
    setBusy(false)
  }
  const choose = (event) => { const files = [...event.target.files]; event.target.value = ''; if (files.length) load(files.map((file) => fromFile(file))) }
  const drop = (event) => { event.preventDefault(); setOver(false); const entries = [...event.dataTransfer.items].map((item) => item.webkitGetAsEntry?.()).filter(Boolean); if (entries.length) load(Promise.all(entries.map((entry) => walk(entry))).then((lists) => lists.flat())); else if (event.dataTransfer.files.length) load([...event.dataTransfer.files].map((file) => fromFile(file))) }
  return <>
    <div className={`work-drop ${over ? 'work-over' : ''}`} onDragOver={(event) => { event.preventDefault(); setOver(true) }} onDragLeave={() => setOver(false)} onDrop={drop}>
      <p>Przeciągnij tu folder z pracą albo plik .zip.</p>
      <div className="exam-buttons"><button type="button" className="exam-primary" disabled={busy} onClick={() => folder.current.click()}>Wybierz folder</button><button type="button" className="exam-secondary" disabled={busy} onClick={() => archive.current.click()}>Wybierz pliki lub ZIP</button></div>
      <input ref={folder} type="file" hidden webkitdirectory="" onChange={choose} /><input ref={archive} type="file" hidden multiple onChange={choose} />
      <small>Python, C#, WPF, .NET MAUI, Android i React. Foldery node_modules, bin i obj są pomijane.</small></div>
    {busy && <p role="status">Wczytywanie plików…</p>}
    {work && <div key={work.key}>
      <p role="status">Wczytane pliki: <b>{work.files.length}</b>. Projekty: <b>{work.projects.length}</b>.</p>
      {work.problems.length > 0 && <ul className="work-errors quiz-bad">{work.problems.map((text) => <li key={text}>{text}</li>)}</ul>}
      {work.projects.map((project) => <ProjectPanel key={project.id} project={project} />)}
      {work.files.length > 0 && !work.projects.length && <p>Nie znaleziono plików z kodem. Wybierz folder, w którym jest projekt.</p>}
      {work.checks.length > 0 && <section className="work-project"><h2>Oddanie pracy</h2><p className="import-note">Nazwy mogą się różnić między arkuszami, więc porównaj je z instrukcją.</p><Checks list={work.checks} /></section>}
    </div>}
    <Marking />
  </>
}
