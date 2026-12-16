// Wirtualny pulpit do ćwiczenia oddawania pracy: foldery, archiwa, zrzuty ekranu i plik „egzamin”.
import React, { useEffect, useMemo, useState } from 'react'
import { ConfirmDialog, LessonBrief, Requirements } from '../WorkspaceComponents.jsx'
import { addFolder, addNode, badName, copyNode, documentFile, nodeAt, randomNumber, removeNode, renameNode, setNode, shot, startDesk, SUBMIT_VARIANTS, submitChecks, zipNode } from '../../features/inf04/submit.js'
import { useSession } from './session.js'
import './inf04.css'

const ICONS = { folder: 'M2 4.500h4.500L8 6h6v7H2Z', code: 'M4 2h5.500L12 4.500V14H4ZM6.500 8 5.500 9.500l1 1.500m3-3 1 1.500-1 1.500', zip: 'M3 2.500h10v11H3ZM8 2.500v2m0 1v1.500m0 1v3', image: 'M2 3h12v10H2Zm0 8 3.500-3.500 3 3 2-2L14 11', document: 'M4 2h5.500L12 4.500V14H4ZM6 7h4M6 9h4M6 11h3', other: 'M4 2h5.500L12 4.500V14H4Z' }
const KINDS = { folder: 'folder', code: 'kod', zip: 'archiwum', image: 'zrzut ekranu', document: 'dokument', other: 'plik' }
const AREAS = [['ekran', 'Cały ekran'], ['okno', 'Samo okno'], ['wycinek', 'Wycinek']]
const kindOf = (node) => node.type === 'folder' ? 'folder' : node.kind
const tree = (node, depth = 0) => Object.entries(node.children).map(([name, child]) => <React.Fragment key={name}><li style={{ paddingLeft: depth * 16 }}>{name}{child.type === 'folder' ? '/' : ''}</li>{child.type === 'folder' && tree(child, depth + 1)}</React.Fragment>)

export default function SubmitWorkspace({ item, passed, markCompleted, ...brief }) {
  const [saved, save] = useSession('oddanie')
  const [first] = useState(() => startDesk('mobilna', randomNumber()))
  const desk = saved?.root ? saved : first
  const [path, setPath] = useState([])
  const [picked, setPicked] = useState('')
  const [copied, setCopied] = useState(null)
  const [form, setForm] = useState(null)
  const [note, setNote] = useState('')
  const [asking, setAsking] = useState(null)
  const app = SUBMIT_VARIANTS[desk.variant]
  const here = nodeAt(desk.root, path)
  // Folder mógł zniknąć po rozpoczęciu od nowa w innej karcie.
  const place = here?.type === 'folder' ? path : []
  const folder = nodeAt(desk.root, place)
  const node = folder.children[picked]
  const checks = useMemo(() => submitChecks(desk), [desk])
  const ready = checks.every((check) => check.ok)
  useEffect(() => { if (ready) markCompleted(item.id) }, [ready, item.id, markCompleted])
  const update = (root, message = '', change = {}) => { save({ ...desk, root, ...change }); setNote(message); setForm(null) }
  const go = (next) => { setPath(next); setPicked(''); setForm(null); setNote('') }
  const open = (name) => { const child = folder.children[name]; if (child.type === 'folder') go([...place, name]); else { setPicked(name); setForm(child.kind === 'document' ? { type: 'document' } : null); if (child.kind !== 'document') setNote('') } }
  const reset = (variant) => { save(startDesk(variant, randomNumber())); setCopied(null); go([]) }
  const changeVariant = (variant) => setAsking({ title: 'Zacząć od nowa?', text: 'Pulpit wróci do stanu początkowego, a numer zdającego się zmieni.', action: 'Zacznij od nowa', danger: true, run: () => reset(variant) })
  const submitName = (event) => {
    event.preventDefault()
    const name = form.value.trim()
    const problem = badName(name) || (name !== form.from && folder.children[name] ? 'Taka nazwa już tu jest.' : '')
    if (problem) { setForm({ ...form, problem }); return }
    if (form.type === 'folder') update(addFolder(desk.root, place, name))
    else update(renameNode(desk.root, place, picked, name))
    setPicked(name)
  }
  const capture = (area) => { const name = `Zrzut ekranu ${desk.shots + 1}.png`; update(addNode(desk.root, place, name, shot(desk.running, area)), `Zapisano „${name}” w tym folderze.`, { shots: desk.shots + 1 }); setPicked(name) }
  const details = !node ? '' : node.kind === 'zip' ? `W archiwum: ${node.files.length > 14 ? `${node.files.slice(0, 14).join(', ')} i inne` : node.files.join(', ')}` : node.kind === 'image' ? `Na zrzucie: ${node.app ? `aplikacja „${node.app}”` : 'pulpit bez uruchomionej aplikacji'}, ${AREAS.find(([id]) => id === node.area)[1].toLowerCase()}.` : ''

  return <><LessonBrief {...brief} mode="tasks" track="submit" item={item} passed={passed} />
    <section className="quiz-page"><div className="quiz-sheet submit-sheet">
      <div className="exam-custom-row"><label>Drugi program<select value={desk.variant} onChange={(event) => changeVariant(event.target.value)}>{Object.entries(SUBMIT_VARIANTS).map(([id, entry]) => <option key={id} value={id}>{entry.title}</option>)}</select></label><button type="button" className="exam-secondary" onClick={() => changeVariant(desk.variant)}>Zacznij od nowa</button></div>
      <div className="exam-intro"><p>Twój numer zdającego: <b className="submit-number">{desk.number}</b></p><ul>
        <li>Na pulpicie utwórz folder o nazwie równej numerowi, a w nim podfoldery <code>konsola</code>, <code>{desk.variant}</code> i <code>dokumentacja</code>.</li>
        <li>Do podfolderów skopiuj projekty z folderu Projekty i spakuj je do <code>konsola.zip</code> i <code>{desk.variant}.zip</code>{app.heavy && ', bez folderu node_modules'}.</li>
        <li>Obok archiwów umieść pliki z kodem: <code>main.py</code>, {app.sources.map((name, index) => <React.Fragment key={name}>{index > 0 && ' i '}<code>{name}</code></React.Fragment>)}.</li>
        <li>W folderze dokumentacja zapisz zrzuty <code>konsola1.png</code> i <code>{desk.variant}1.png</code> oraz dokument <code>egzamin.docx</code>.</li></ul></div>

      <div className="desk" aria-label="Wirtualny pulpit" role="group">
        <div className="desk-bar"><nav aria-label="Ścieżka">{['Pulpit', ...place].map((name, index) => <React.Fragment key={index}>{index > 0 && <span aria-hidden="true">›</span>}<button type="button" aria-current={index === place.length ? 'location' : undefined} onClick={() => go(place.slice(0, index))}>{name}</button></React.Fragment>)}</nav></div>
        <div className="desk-tools">
          <button type="button" onClick={() => setForm({ type: 'folder', value: '' })}>Nowy folder</button>
          <button type="button" onClick={() => { update(addNode(desk.root, place, 'Nowy dokument.docx', documentFile()), 'Dokument utworzony. Zmień jego nazwę i wpisz treść.') }}>Nowy dokument</button>
          <button type="button" disabled={!copied} onClick={() => { const inside = copied.every((name, index) => place[index] === name); if (inside || !nodeAt(desk.root, copied)) { setNote(inside ? 'Nie można wkleić folderu do niego samego.' : 'Skopiowany plik już nie istnieje.'); return } update(copyNode(desk.root, copied, place), `Wklejono „${copied.at(-1)}”.`) }}>Wklej</button>
          <span />
          <button type="button" disabled={!node} onClick={() => { setCopied([...place, picked]); setNote(`Skopiowano „${picked}”. Przejdź do folderu i wybierz Wklej.`) }}>Kopiuj</button>
          <button type="button" disabled={!node} onClick={() => setForm({ type: 'rename', value: picked, from: picked })}>Zmień nazwę</button>
          <button type="button" disabled={!node} onClick={() => update(zipNode(desk.root, place, picked), 'Archiwum jest gotowe.')}>Spakuj do ZIP</button>
          <button type="button" disabled={!node} onClick={() => { update(removeNode(desk.root, place, picked), `Usunięto „${picked}”.`); setPicked('') }}>Usuń</button>
        </div>
        {form && form.type !== 'document' && <form className="desk-form" onSubmit={submitName}><label>{form.type === 'folder' ? 'Nazwa folderu' : 'Nowa nazwa'}<input autoFocus value={form.value} onChange={(event) => setForm({ ...form, value: event.target.value, problem: '' })} /></label><button type="submit" className="exam-primary">Zapisz</button><button type="button" className="exam-secondary" onClick={() => setForm(null)}>Anuluj</button>{form.problem && <small className="quiz-bad" role="alert">{form.problem}</small>}</form>}
        <ul className="desk-files">{Object.entries(folder.children).sort(([a, x], [b, y]) => (y.type === 'folder') - (x.type === 'folder') || a.localeCompare(b, 'pl')).map(([name, child]) => <li key={name} className={name === picked ? 'desk-picked' : ''}><button type="button" aria-pressed={name === picked} onClick={() => { setPicked(name); setForm(child.kind === 'document' && form?.type === 'document' ? form : null); setNote('') }} onDoubleClick={() => open(name)}><svg viewBox="0 0 16 16" aria-hidden="true"><path d={ICONS[kindOf(child)]} /></svg><span>{name}</span><small>{KINDS[kindOf(child)]}</small></button>{['folder', 'document'].includes(kindOf(child)) && <button type="button" className="desk-open" aria-label={`Otwórz: ${name}`} onClick={() => open(name)}>Otwórz</button>}</li>)}{!Object.keys(folder.children).length && <li className="desk-empty">Folder jest pusty.</li>}</ul>
        {form?.type === 'document' && node?.kind === 'document' && <div className="desk-document"><strong>{picked}</strong>{[['system', 'System operacyjny', 'np. Windows 11'], ['tools', 'Środowiska', `np. PyCharm, ${app.app}`], ['languages', 'Języki programowania', 'np. Python, C#']].map(([key, label, example]) => <label key={key}>{label}<input value={node[key]} placeholder={example} onChange={(event) => save({ ...desk, root: setNode(desk.root, place, picked, { ...node, [key]: event.target.value }) })} /></label>)}<button type="button" className="exam-secondary" onClick={() => setForm(null)}>Zamknij dokument</button></div>}
        <p className="desk-note" role="status">{note || details}</p>
        <div className="desk-taskbar"><div role="group" aria-label="Uruchomiona aplikacja"><b>Uruchom</b>{[['konsola', 'Konsola'], [desk.variant, app.title]].map(([id, label]) => <button type="button" key={id} aria-pressed={desk.running === id} onClick={() => save({ ...desk, running: desk.running === id ? '' : id })}>{label}</button>)}</div>
          <div role="group" aria-label="Zrzut ekranu"><b>Zrzut</b>{AREAS.map(([id, label]) => <button type="button" key={id} onClick={() => capture(id)}>{label}</button>)}</div></div>
      </div>
      <Requirements list={checks} />
      <details className="desk-tree"><summary>Wszystkie pliki</summary><ul>{tree(desk.root)}</ul></details>
    </div></section>
    {asking && <ConfirmDialog {...asking} close={() => setAsking(null)} />}
  </>
}
