// Okna narzędzi: Projekt, Struktura, Problemy, konsola z kolorami ANSI, Baza danych i Przeglądarka.
import React, { useEffect, useMemo, useRef, useState } from 'react'
import { FileIcon, Icon } from './icons.jsx'

export function PanelHead({ title, children, close }) {
  return <header className="ds-panel-head"><strong>{title}</strong><span className="ds-panel-actions">{children}{close && <button type="button" onClick={close} aria-label={`Ukryj okno ${title}`} title="Ukryj"><Icon name="minus" /></button>}</span></header>
}

// --- Projekt ---
function buildTree(paths) {
  const root = { name: 'mysite', path: '', folders: new Map(), files: [] }
  for (const path of paths) {
    const parts = path.split('/')
    let node = root
    parts.slice(0, -1).forEach((name, index) => { if (!node.folders.has(name)) node.folders.set(name, { name, path: parts.slice(0, index + 1).join('/'), folders: new Map(), files: [] }); node = node.folders.get(name) })
    node.files.push({ name: parts.at(-1), path })
  }
  return root
}

export function ProjectTree({ files, active, changed, problems, mainPath, open, menu, openDatabase, hasDatabase, close, create }) {
  const [closed, setClosed] = useState(() => new Set(['@lib']))
  const tree = useMemo(() => buildTree([...files].sort((a, b) => a.localeCompare(b))), [files])
  const toggle = (path) => setClosed((current) => { const next = new Set(current); if (!next.delete(path)) next.add(path); return next })
  const severity = (path) => problems.some((problem) => problem.severity === 'error' && (problem.path === path || problem.path.startsWith(`${path}/`))) ? 'ds-tree-error' : ''
  const row = (key, depth, content, { className = '', ...props }) => <button type="button" key={key} className={`ds-tree-row ${className}`} style={{ paddingLeft: 8 + depth * 16 }} {...props}>{content}</button>
  const folder = (node, depth) => {
    const opened = !closed.has(node.path)
    return <React.Fragment key={`d${node.path}`}>
      {row(`f${node.path}`, depth, <><span className={`ds-arrow ${opened ? 'ds-arrow-open' : ''}`}>›</span><Icon name="folder" /><span className={node.path ? '' : 'ds-tree-root'}>{node.name}</span>{!node.path && <small>C:\mysite</small>}</>, { className: severity(node.path || '-'), onClick: () => toggle(node.path), onContextMenu: (event) => menu(event, { folder: node.path }), 'aria-expanded': opened })}
      {opened && [...node.folders.values()].map((entry) => folder(entry, depth + 1))}
      {opened && node.files.map((file) => row(file.path, depth + 1, <><span className="ds-arrow" /><FileIcon path={file.name} /><span>{file.name}</span>{file.path === mainPath && <b className="ds-tree-main" title="Główny plik zadania">●</b>}</>, { className: `${active === file.path ? 'ds-tree-active' : ''} ${severity(file.path)} ${changed.has(file.path) ? 'ds-tree-changed' : ''}`, onClick: () => open(file.path), onContextMenu: (event) => menu(event, { file: file.path }) }))}
      {opened && !node.path && hasDatabase && row('db', depth + 1, <><span className="ds-arrow" /><FileIcon path="db.sqlite3" /><span>db.sqlite3</span></>, { onClick: openDatabase })}
    </React.Fragment>
  }
  const libraries = !closed.has('@lib')
  return <section className="ds-panel" aria-label="Projekt">
    <PanelHead title="Projekt" close={close}><button type="button" onClick={create} title="Nowy plik" aria-label="Nowy plik"><Icon name="plus" /></button></PanelHead>
    <div className="ds-tree ds-scroll">
      {folder(tree, 0)}
      {row('lib', 0, <><span className={`ds-arrow ${libraries ? 'ds-arrow-open' : ''}`}>›</span><Icon name="database" /><span>Biblioteki zewnętrzne</span></>, { onClick: () => toggle('@lib'), 'aria-expanded': libraries })}
      {libraries && ['Python 3.14', 'Django 5.2.20', 'asgiref', 'sqlparse', 'tzdata'].map((name) => <div className="ds-tree-row ds-tree-library" style={{ paddingLeft: 44 }} key={name}>{name}</div>)}
    </div>
  </section>
}

export function outline(source, path) {
  const result = []
  if (path.endsWith('.html')) {
    source.split('\n').forEach((line, index) => { for (const match of line.matchAll(/{%\s*(block|for|if|extends|include)\s+([^%]*)%}/g)) result.push({ name: `${match[1]} ${match[2].trim()}`, kind: 'b', line: index + 1, depth: Math.min(6, Math.floor(line.search(/\S/) / 4)) }) })
    return result
  }
  if (!path.endsWith('.py')) return result
  let owner = -1
  source.split('\n').forEach((line, index) => {
    const found = /^(\s*)(?:async\s+)?(class|def)\s+([\wÀ-ž]+)\s*(\([^)]*\))?/.exec(line)
    if (found) { result.push({ name: found[3] + (found[2] === 'def' ? found[4] || '()' : ''), short: found[3], kind: found[2] === 'class' ? 'C' : found[1] ? 'm' : 'f', line: index + 1, depth: found[1].length / 4 }); if (found[2] === 'class') owner = found[1].length; else if (!found[1]) owner = -1; return }
    const field = /^(\s*)([A-Za-z_À-ž][\wÀ-ž]*)\s*(?::[^=]+)?=[^=]/.exec(line)
    if (field && (field[1].length === 0 || (owner >= 0 && field[1].length === owner + 4))) result.push({ name: field[2], short: field[2], kind: field[1] ? 'p' : 'v', line: index + 1, depth: field[1].length / 4 })
  })
  return result
}

export function Structure({ entries, line, go, close }) {
  const current = entries.findLast((entry) => entry.line <= line)
  return <section className="ds-panel" aria-label="Struktura"><PanelHead title="Struktura" close={close} />
    <div className="ds-tree ds-scroll">{entries.length ? entries.map((entry) => <button type="button" key={entry.line + entry.name} className={`ds-tree-row ${current === entry ? 'ds-tree-active' : ''}`} style={{ paddingLeft: 10 + entry.depth * 16 }} onClick={() => go(entry.line)}><i className={`ds-kind ds-kind-${entry.kind}`}>{entry.kind}</i><span>{entry.name}</span></button>) : <p className="ds-empty">Ten plik nie ma klas ani funkcji.</p>}</div>
  </section>
}

export function Problems({ problems, open, close }) {
  const groups = [...new Set(problems.map((problem) => problem.path))].map((path) => [path, problems.filter((problem) => problem.path === path)])
  return <section className="ds-panel" aria-label="Problemy"><PanelHead title={`Problemy (${problems.length})`} close={close} />
    <div className="ds-scroll ds-problems">{groups.length ? groups.map(([path, list]) => <div key={path}><div className="ds-problem-file"><FileIcon path={path} /><strong>{path.split('/').at(-1)}</strong><small>{path}</small></div>
      {list.map((problem, index) => <button type="button" key={index} onClick={() => open(path, problem.line, problem.column)}><i className={`ds-severity ds-severity-${problem.severity}`} /><span>{problem.message}</span><small>:{problem.line}</small></button>)}</div>) : <p className="ds-empty">Nie znaleziono problemów w projekcie.</p>}</div>
  </section>
}

// --- tekst z konsoli ---
const ANSI = { 30: 'black', 31: 'red', 32: 'green', 33: 'yellow', 34: 'blue', 35: 'magenta', 36: 'cyan', 37: 'white', 90: 'dim' }
const LINKS = /(File "\/mysite\/([^"]+)", line (\d+))|(http:\/\/127\.0\.0\.1:8000\/?[^\s'"]*)|((?:\/mysite\/)([\w/.-]+\.(?:py|html))(?::(\d+))?)/g

export function ConsoleText({ chunks, openFile, openUrl }) {
  return useMemo(() => {
    const nodes = []
    let key = 0
    let style = { color: '', bold: false }
    for (const chunk of chunks) {
      for (const part of chunk.text.split(/(\x1b\[[\d;]*[A-Za-z])/)) {
        const code = /^\x1b\[([\d;]*)m$/.exec(part)
        if (code) { for (const value of (code[1] || '0').split(';').map(Number)) { if (!value) style = { color: '', bold: false }; else if (value === 1) style = { ...style, bold: true }; else if (ANSI[value]) style = { ...style, color: ANSI[value] } } continue }
        if (!part || part.startsWith('\x1b')) continue
        const className = `ds-out-${chunk.stream} ${style.color ? `ds-ansi-${style.color}` : ''} ${style.bold ? 'ds-ansi-bold' : ''}`
        const pieces = []
        let last = 0
        for (const match of part.matchAll(LINKS)) {
          if (match.index > last) pieces.push(part.slice(last, match.index))
          pieces.push(<button type="button" className="ds-console-link" key={match.index} onClick={() => match[4] ? openUrl(match[4]) : openFile(match[2] || match[6], Number(match[3] || match[7] || 1))}>{match[0]}</button>)
          last = match.index + match[0].length
        }
        pieces.push(part.slice(last))
        nodes.push(<span className={className} key={key}>{pieces}</span>)
        key += 1
      }
    }
    return nodes
  }, [chunks, openFile, openUrl])
}

// Okno z wydrukiem i wierszem poleceń; `question` to pytanie zadane przez uruchomiony program.
export function Console({ chunks, prompt, submit, question, answer, busy, interrupt, history, openFile, openUrl, label, complete, focusKey, mono = true }) {
  const [value, setValue] = useState('')
  const [index, setIndex] = useState(-1)
  const body = useRef(null)
  const input = useRef(null)
  const pinned = useRef(true)
  useEffect(() => { if (pinned.current && body.current) body.current.scrollTop = body.current.scrollHeight }, [chunks, question, busy, value])
  useEffect(() => { if (focusKey) input.current?.focus() }, [focusKey])
  useEffect(() => { if (question) input.current?.focus() }, [question])
  const send = () => { const text = value; setValue(''); setIndex(-1); pinned.current = true; if (question) answer(text); else submit(text) }
  const onKeyDown = (event) => {
    if (event.key === 'Enter' && !event.nativeEvent.isComposing) { event.preventDefault(); send() }
    else if (event.ctrlKey && event.key.toLowerCase() === 'c' && input.current.selectionStart === input.current.selectionEnd) { event.preventDefault(); setValue(''); interrupt(value) }
    else if ((event.key === 'ArrowUp' || event.key === 'ArrowDown') && !question) { event.preventDefault(); const next = Math.max(-1, Math.min(history.length - 1, index + (event.key === 'ArrowUp' ? 1 : -1))); setIndex(next); setValue(next < 0 ? '' : history[history.length - 1 - next]) }
    else if (event.key === 'Tab' && !question) { event.preventDefault(); const next = complete?.(value); if (next === undefined) setValue((text) => `${text}    `); else setValue(next) }
  }
  const visible = !busy || question
  return <div className={`ds-console ds-scroll ${mono ? '' : 'ds-console-readonly'}`} ref={body} onScroll={(event) => { const node = event.currentTarget; pinned.current = node.scrollHeight - node.scrollTop - node.clientHeight < 30 }} onMouseUp={() => { if (!String(window.getSelection())) input.current?.focus({ preventScroll: true }) }}>
    <pre><ConsoleText chunks={chunks} openFile={openFile} openUrl={openUrl} /></pre>
    {submit && <div className="ds-console-line"><label>{visible && <span className="ds-console-prompt">{question ? question.prompt : prompt}</span>}<input ref={input} type={question?.hidden ? 'password' : 'text'} autoComplete="off" autoCapitalize="off" spellCheck="false" aria-label={label} value={value} onChange={(event) => setValue(event.target.value)} onKeyDown={onKeyDown} readOnly={busy && !question} /></label></div>}
  </div>
}

// --- Baza danych ---
export function Database({ tables, query, refresh, close }) {
  const [opened, setOpened] = useState(null)
  const [sql, setSql] = useState('')
  const [result, setResult] = useState(null)
  const ask = async (text) => { if (text.trim()) setResult({ ...(await query(text)), sql: text }) }
  const show = (name) => { const text = `SELECT * FROM "${name}" LIMIT 200`; setOpened(name); setSql(text); ask(text) }
  const groups = [['Twoja aplikacja', tables.filter((table) => table.name.startsWith('biblioteka_'))], ['Tabele Django', tables.filter((table) => !table.name.startsWith('biblioteka_'))]]
  return <section className="ds-panel" aria-label="Baza danych"><PanelHead title="Baza danych" close={close}><button type="button" onClick={refresh} title="Odśwież" aria-label="Odśwież listę tabel"><Icon name="refresh" /></button></PanelHead>
    <div className="ds-database">
      <div className="ds-tree ds-scroll"><div className="ds-tree-row ds-tree-library"><FileIcon path="db.sqlite3" />db.sqlite3 <small>SQLite</small></div>
        {!tables.length && <p className="ds-empty">Baza jest pusta. Utworzy ją polecenie: python manage.py migrate</p>}
        {groups.filter(([, list]) => list.length).map(([title, list]) => <React.Fragment key={title}><div className="ds-tree-label">{title}</div>{list.map((table) => <details key={table.name} open={opened === table.name || undefined}><summary onDoubleClick={(event) => { event.preventDefault(); show(table.name) }}><Icon name="database" /><span>{table.name}</span><small>{table.count}</small><button type="button" onClick={(event) => { event.preventDefault(); show(table.name) }} aria-label={`Pokaż dane tabeli ${table.name}`}>Dane</button></summary>
          {table.columns.map((column) => <div className="ds-column" key={column.name}><i>{column.pk ? '🔑' : column.fk ? '↗' : '·'}</i>{column.name}<small>{column.type}{column.fk ? ` → ${column.fk}` : ''}</small></div>)}</details>)}</React.Fragment>)}
      </div>
      <form className="ds-sql" onSubmit={(event) => { event.preventDefault(); ask(sql) }}><textarea aria-label="Zapytanie SQL" value={sql} onChange={(event) => setSql(event.target.value)} rows={2} placeholder="SELECT * FROM biblioteka_ksiazka" spellCheck="false" onKeyDown={(event) => { if (event.ctrlKey && event.key === 'Enter') { event.preventDefault(); ask(sql) } }} /><button type="submit" title="Wykonaj (Ctrl+Enter)" aria-label="Wykonaj zapytanie SQL"><Icon name="run" /></button></form>
      <div className="ds-grid ds-scroll">{result?.error ? <p className="ds-sql-error">{result.error}</p> : result?.columns?.length ? <table><thead><tr>{result.columns.map((column, index) => <th key={index}>{column}</th>)}</tr></thead><tbody>{result.rows.map((row, index) => <tr key={index}>{row.map((cell, column) => <td key={column} className={cell === null ? 'ds-null' : typeof cell === 'number' ? 'ds-number' : ''}>{cell === null ? 'NULL' : String(cell)}</td>)}</tr>)}</tbody></table> : <p className="ds-empty">{result ? result.changed >= 0 ? `Gotowe. Zmienione wiersze: ${result.changed}` : 'Gotowe.' : 'Kliknij „Dane” przy tabeli albo wpisz zapytanie SQL.'}</p>}{result?.rows?.length === 0 && result.columns.length > 0 && <p className="ds-empty">Brak wierszy.</p>}</div>
    </div>
  </section>
}

// --- Przeglądarka ---
export function Browser({ view, address, setAddress, go, back, forward, canBack, canForward, reload, running, start, frameRef, loading, close, serverError }) {
  return <section className="ds-panel ds-browser" aria-label="Przeglądarka">
    <PanelHead title="Przeglądarka" close={close}><span className="ds-page-title">{view?.title}</span></PanelHead>
    <form className="ds-address" onSubmit={(event) => { event.preventDefault(); go(address) }}>
      <button type="button" onClick={back} disabled={!canBack} aria-label="Wstecz" title="Wstecz"><Icon name="back" /></button>
      <button type="button" onClick={forward} disabled={!canForward} aria-label="Dalej" title="Dalej"><Icon name="forward" /></button>
      <button type="button" onClick={reload} disabled={!running} aria-label="Odśwież stronę" title="Odśwież"><Icon name="refresh" /></button>
      <label><span>127.0.0.1:8000</span><input aria-label="Adres strony" value={address} onChange={(event) => setAddress(event.target.value)} spellCheck="false" /></label>
      {view?.status ? <b className={view.status >= 400 ? 'ds-status-bad' : ''} title="Kod odpowiedzi HTTP">{view.status}</b> : null}
    </form>
    <div className="ds-page">
      {loading && <div className="ds-page-loading" />}
      {!running ? <div className="ds-page-empty"><strong>{serverError ? 'Serwer nie może wystartować' : 'Serwer nie działa'}</strong><p>{serverError ? 'Popraw błąd opisany w oknie Run. Serwer spróbuje ponownie po zmianie pliku.' : 'Uruchom serwer Django, aby zobaczyć swoją stronę.'}</p>{!serverError && <button type="button" className="ds-primary" onClick={start}><Icon name="run" /> Uruchom serwer</button>}</div>
        : view?.error ? <div className="ds-page-empty ds-page-error"><strong>Strona nie odpowiada</strong><pre>{view.error}</pre></div>
          : view?.html ? <iframe ref={frameRef} title="Podgląd strony Django" sandbox="allow-scripts allow-forms allow-modals allow-popups allow-popups-to-escape-sandbox" srcDoc={view.html} /> : null}
    </div>
  </section>
}
