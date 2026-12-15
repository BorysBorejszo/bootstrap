import React from 'react'

export function WorkspaceTopbar({ track, item, itemIndex, itemList, settingsRef, settingsOpen, setSettingsOpen, autocompleteEnabled, setAutocompleteEnabled, setAutocomplete, syntaxEnabled, setSyntaxEnabled, theme, chooseTheme, setSidebarOpen, mode, completed, chooseLesson }) {
  return <>
    <header className="workspace-bar">
      <button className="sidebar-trigger" onClick={() => setSidebarOpen(true)}><span>☰</span> Kategorie i lekcje</button>
      <div className="workspace-current"><strong>{track === 'react' ? 'React' : track === 'python' ? 'Python · OOP' : track === 'wpf' ? 'WPF · C# / XAML' : track === 'django' ? 'Django · Python' : 'Nauka Bootstrapa'}</strong><span> / </span>{item.title}</div>
      <span className="workspace-count">{itemIndex + 1} / {itemList.length}</span>
      <div className="settings-wrap" ref={settingsRef} onPointerDown={(event) => event.stopPropagation()}>
        <button className="settings-trigger" aria-expanded={settingsOpen} aria-controls="editor-settings" onClick={() => setSettingsOpen((open) => !open)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z"/><path d="m19.4 15 .1.1a1.8 1.8 0 1 1-2.5 2.5l-.1-.1a1.8 1.8 0 0 0-3 .9v.2a1.8 1.8 0 1 1-3.6 0v-.2a1.8 1.8 0 0 0-3-.9l-.1.1a1.8 1.8 0 1 1-2.5-2.5l-.1-.1a1.8 1.8 0 0 0-.9-3H3.7a1.8 1.8 0 1 1 0-3.6h.2a1.8 1.8 0 0 0 .9-3l-.1-.1a1.8 1.8 0 1 1 2.5-2.5l.1.1a1.8 1.8 0 0 0 3-.9v-.2a1.8 1.8 0 1 1 3.6 0v.2a1.8 1.8 0 0 0 3 .9l.1-.1a1.8 1.8 0 1 1 2.5 2.5l-.1.1a1.8 1.8 0 0 0 .9 3h.2a1.8 1.8 0 1 1 0 3.6h-.2a1.8 1.8 0 0 0-.9 3Z"/></svg><span>Ustawienia</span></button>
        {settingsOpen && <div className="settings-popover" id="editor-settings" role="group" aria-label="Ustawienia edytora">
          <strong>Ustawienia</strong>
          <span className="settings-section-label">Motyw aplikacji</span>
          <div className="theme-options" role="group" aria-label="Motyw aplikacji">
            <button type="button" className={theme === 'light' ? 'theme-option theme-option-selected' : 'theme-option'} aria-pressed={theme === 'light'} onClick={(event) => chooseTheme('light', event)}><span className="theme-swatch theme-swatch-light" aria-hidden="true" />Jasny</button>
            <button type="button" className={theme === 'dark' ? 'theme-option theme-option-selected' : 'theme-option'} aria-pressed={theme === 'dark'} onClick={(event) => chooseTheme('dark', event)}><span className="theme-swatch theme-swatch-dark" aria-hidden="true" />Ciemny</button>
            <button type="button" className={theme === 'oled' ? 'theme-option theme-option-selected' : 'theme-option'} aria-pressed={theme === 'oled'} onClick={(event) => chooseTheme('oled', event)}><span className="theme-swatch theme-swatch-oled" aria-hidden="true" />OLED</button>
          </div>
          <span className="settings-section-label settings-editor-label">Edytor</span>
          <label><span>Podpowiedzi kodu</span><input type="checkbox" checked={autocompleteEnabled} onChange={(event) => { setAutocompleteEnabled(event.target.checked); if (!event.target.checked) setAutocomplete(null) }} /></label>
          <label><span>Kolorowanie składni</span><input type="checkbox" checked={syntaxEnabled} onChange={(event) => setSyntaxEnabled(event.target.checked)} /></label>
        </div>}
      </div>
    </header>
    {mode === 'tasks' && <nav className="open-task-tabs" aria-label="Otwarte zadania">
      {itemList.map((entry, index) => <button key={entry.id} className={`open-task-tab ${itemIndex === index ? 'open-task-tab-selected' : ''} ${completed.includes(entry.id) ? 'open-task-tab-done' : ''}`} onClick={() => chooseLesson(index)} aria-current={itemIndex === index ? 'page' : undefined}>
        <span className="open-task-tab-icon">{completed.includes(entry.id) ? '✓' : track === 'python' ? 'Py' : track === 'wpf' ? 'X' : track === 'django' ? 'dj' : 'JS'}</span><span className="open-task-tab-name">{entry.title}</span><span className="open-task-tab-close" aria-hidden="true">{itemIndex === index ? '●' : ''}</span>
      </button>)}
      <span className="open-task-tabs-fill" />
    </nav>}
  </>
}

export function LearningSidebar({ sidebarOpen, setSidebarOpen, track, mode, setMode, setTaskDescriptionOpen, setHintVisible, setStrongHintVisible, setSolutionOpen, categoryId, taskCategories, tasks, chooseCategory, itemList, itemIndex, completed, chooseLesson, studyIndex, pythonStudyCategory, choosePythonStudyCategory, studyCategories = [], trackProgress, goHome }) {
  return <>
    <div className={`sidebar-backdrop ${sidebarOpen ? 'backdrop-open' : ''}`} aria-hidden="true" />
    <aside className={`learning-sidebar ${sidebarOpen ? 'sidebar-open' : ''}`} id="learning-sidebar" aria-label="Kategorie i lekcje" aria-hidden={!sidebarOpen} inert={!sidebarOpen} onMouseLeave={() => setSidebarOpen(false)}>
      <div className="sidebar-heading"><div><strong>Nauka</strong><small>Twoja ścieżka programowania</small></div></div>
      <button className="sidebar-home-button" onClick={goHome}><span aria-hidden="true">⌂</span> Strona główna</button>
      <div className="sidebar-active-track">{trackProgress.find((path) => path.id === track)?.icon}<span>{trackProgress.find((path) => path.id === track)?.name}</span></div>
      <div className="sidebar-section-label">TRYB</div>
      <nav className="sidebar-modes" aria-label="Tryb nauki">
        <button className={mode === 'tasks' ? 'sidebar-selected' : ''} onClick={() => { setMode('tasks'); setTaskDescriptionOpen(true); setHintVisible(false); setStrongHintVisible(false); setSolutionOpen(false) }}>Zadania</button>
        <button className={mode === 'study' ? 'sidebar-selected' : ''} onClick={() => { setMode('study'); setHintVisible(false); setStrongHintVisible(false); setSolutionOpen(false) }}>Lekcje</button>
      </nav>
      {mode === 'tasks' && <>
        <div className="sidebar-section-label">KATEGORIE ZADAŃ</div>
        <nav className="sidebar-categories" aria-label={`Kategorie zadań ${track}`}>
          {taskCategories.map((category) => <button key={category.id} className={categoryId === category.id ? 'sidebar-selected' : ''} onClick={() => chooseCategory(category.id)}><span>{category.title}</span><small>{tasks.filter((entry) => entry.category === category.id).length}</small></button>)}
        </nav>
      </>}
      {studyCategories.length > 1 && mode === 'study' && <>
        <div className="sidebar-section-label">KATEGORIE LEKCJI</div>
        <nav className="sidebar-categories" aria-label={`Kategorie lekcji ${track}`}>
          {studyCategories.map((category) => <button key={category.id} className={pythonStudyCategory === category.id ? 'sidebar-selected' : ''} onClick={() => choosePythonStudyCategory(category.id)}><span>{category.title}</span><small>{category.count}</small></button>)}
        </nav>
      </>}
      <div className="sidebar-section-label">{mode === 'tasks' ? 'ZADANIA' : 'LEKCJE'}</div>
      <nav className="sidebar-lessons" aria-label={mode === 'tasks' ? 'Lista zadań' : 'Lista lekcji'}>
        {itemList.map((entry, index) => <button key={entry.id} className={itemIndex === index ? 'sidebar-selected' : ''} onClick={() => chooseLesson(index)}><span className="sidebar-lesson-number">{mode === 'tasks' && completed.includes(entry.id) ? '✓' : String(index + 1).padStart(2, '0')}</span><span className="sidebar-lesson-name">{entry.title}</span><small>{entry.level}</small></button>)}
      </nav>
      <div className="sidebar-progress" aria-label="Postęp według ścieżki">
        <strong>POSTĘP W NAUCE</strong>
        {trackProgress.map((path) => <div className="sidebar-progress-path" key={path.id}>
          <div><span>{path.icon} {path.name}</span><small>{path.done}/{path.taskCount}</small></div>
          <div className="sidebar-progress-track" role="progressbar" aria-label={`Postęp w nauce ${path.name}`} aria-valuemin={0} aria-valuemax={path.taskCount} aria-valuenow={path.done}><span style={{ width: `${path.percent}%` }} /></div>
        </div>)}
        <small>Progres zapisuje się automatycznie</small>
      </div>
    </aside>
  </>
}

export function LessonBrief({ mode, track, itemIndex, itemList, categoryTitle, item, taskDescriptionOpen, setTaskDescriptionOpen, pythonSources, passed, compileError, compileLoading }) {
  return <section className={`lesson-brief ${mode === 'tasks' && !taskDescriptionOpen ? 'lesson-brief-collapsed' : ''}`}>
    <div className="lesson-brief-copy"><div className="brief-eyebrow">{mode === 'tasks' ? `ZADANIE ${String(itemIndex + 1).padStart(2, '0')} / ${itemList.length}　•　${track === 'react' ? 'REACT' : track === 'python' ? `PYTHON · ${categoryTitle.toUpperCase()}` : track === 'wpf' ? `WPF · ${categoryTitle.toUpperCase()}` : categoryTitle.toUpperCase()}` : `${track === 'react' ? 'REACT' : track === 'python' ? 'PYTHON · OOP' : track === 'wpf' ? 'WPF · C# / XAML' : 'BOOTSTRAP'} · LEKCJA ${String(itemIndex + 1).padStart(2, '0')} / ${itemList.length} — ${item.level}`}</div>
      <h1>{item.title}</h1>
      {mode === 'tasks' ? <div className={`task-description-collapse ${taskDescriptionOpen ? 'task-description-open' : ''}`} id="task-description" aria-hidden={!taskDescriptionOpen}><div className="task-description-inner"><p style={item.id === 'react-task-cart' ? { whiteSpace: 'pre-line' } : undefined}>{item.task}</p>{track === 'python' && <small className="python-source-note">{pythonSources}<a href="https://school-it.pl/arkusze-egzaminacyjne/" target="_blank" rel="noreferrer">zestawienie arkuszy (m.in. INF.04-02-25.01)</a>, <a href="https://github.com/Technikum-TEB-Edukacja-we-Wroclawiu/INF.04-rozwiazania" target="_blank" rel="noreferrer">wykaz tematów i arkuszy INF.04</a></small>}</div></div> : <p>{item.goal}</p>}
      {mode === 'tasks' && <button className="task-description-toggle" type="button" aria-expanded={taskDescriptionOpen} aria-controls="task-description" onClick={() => setTaskDescriptionOpen((open) => !open)}>{taskDescriptionOpen ? 'Zwiń treść zadania' : 'Pokaż treść zadania'}<span aria-hidden="true">⌄</span></button>}
    </div>
    <div className={`brief-status ${passed ? 'passed' : ''} ${compileError ? 'compile-failed' : ''}`}><span>{compileError ? '!' : mode === 'study' ? '✎' : passed ? '✓' : '●'}</span>{compileError ? 'Błąd JSX' : compileLoading ? 'Kompiluję…' : mode === 'study' ? 'Edytowalny przykład' : passed ? 'Zaliczone' : 'W trakcie'}</div>
  </section>
}

export function PreviewPane({ mode, track, item, compileError, passed, compileLoading, code, compiledExample, PreviewErrorBoundary }) {
  return <div className="pane preview-pane">
    <div className="pane-title"><div><span className="pane-file-icon preview-file">◉</span><strong>Podgląd strony</strong><span className="pane-subtitle">localhost</span></div><span className="pane-options">···</span></div>
    {mode === 'study' && <div className="lesson-notes"><strong>Jak to działa</strong><p>{item.explanation}</p><small>✦　{item.hint}</small></div>}
    <div className="browser-bar"><span className="browser-dots"><i/><i/><i/></span><div className="address-bar"><span>⌂</span> http://localhost:5173/podglad</div><span className="refresh-mark">↻</span></div>
    <div className={`page-preview ${(mode === 'tasks' && item.id === 'page') || item.id === 'react-fullpage' ? 'full-page-preview' : ''}`}>
      <div className="preview-notice"><span className={compileError ? 'notice-error' : passed ? 'notice-pass' : mode === 'study' ? 'notice-study' : ''}>{track === 'python' ? 'Py' : track === 'wpf' ? 'X' : compileError ? '!' : passed ? '✓' : mode === 'study' ? '✎' : '◌'}</span>{track === 'python' ? 'Edytor pokazuje kod Python 3 (bez uruchamiania kodu)' : track === 'wpf' ? 'Przejdź do kursu WPF, aby otworzyć projektanta XAML' : compileError ? 'Błąd kompilacji JSX' : compileLoading ? 'Kompilowanie kodu React…' : mode === 'study' ? 'Edytuj kod i obserwuj skompilowany podgląd' : passed ? 'Wymagania spełnione' : 'Podgląd kompiluje kod z edytora'}</div>
      <div className={`preview-stage-area preview-${item.id}`}>
        {track === 'python' ? <pre className="python-code-preview"><code>{code}</code></pre> : compileLoading ? <div className="preview-loading">Kompilowanie podglądu…</div> : compileError ? <div className="preview-error"><strong>Błąd kompilacji JSX</strong><span>{compileError}</span><small>Popraw kod po prawej stronie.</small></div> : <PreviewErrorBoundary key={`${item.id}-${code}`}><div className="compiled-output">{compiledExample}</div></PreviewErrorBoundary>}
      </div>
    </div>
  </div>
}

export function EditorPane({ track, mode, code, resetCurrentCode, gutterRef, editorRef, editorScroll, setEditorScroll, syntaxEnabled, highlightCode, highlightPythonCode, handleEditorKeyDown, updateCaretPosition, updateCode, updateSuggestions, autocompleteEnabled, keepCaretVisible, autocomplete, acceptCompletion, caretPosition, pythonInfo, closePythonInfo, showPythonInfo }) {
  return <div className="pane editor-pane">
    <div className="pane-title"><div><span className="pane-file-icon jsx-file">{track === 'python' ? 'Py' : '⚛'}</span><strong>{track === 'python' ? (mode === 'tasks' ? 'zadanie.py' : 'przyklad.py') : mode === 'tasks' ? 'App.jsx' : 'Przyklad.jsx'}</strong><span className="unsaved-dot" /></div><div className="editor-actions"><span>{track === 'python' ? 'PYTHON 3' : 'JSX'}</span><button onClick={resetCurrentCode} title="Przywróć początkowy kod">↺</button></div></div>
    <div className="editor-tip"><span>✦</span> {track === 'python' ? <>Python 3 · Ctrl+Space: podpowiedzi · Ctrl+P: parametry · Ctrl+Q: dokumentacja.</> : mode === 'tasks' ? <>Edytuj <code>className</code> w kodzie. Nie usuwaj atrybutu <code>data-lab-id</code> — łączy kod z kryteriami zadania.</> : track === 'react' ? <>Edytuj komponent, dane i JSX. W projekcie całej strony możesz zmieniać również CSS w elemencie <code>&lt;style&gt;</code>.</> : <>Pisz JSX albo cały komponent React. Kod jest kompilowany, a podgląd po lewej pokazuje jego wynik.</>}</div>
    <div className="code-editor">
      <div ref={gutterRef} className="line-numbers" aria-hidden="true" onWheel={(event) => { const textarea = editorRef.current; if (!textarea) return; event.preventDefault(); textarea.scrollTop += event.deltaY; textarea.scrollLeft += event.shiftKey ? event.deltaY : event.deltaX; setEditorScroll({ top: textarea.scrollTop, left: textarea.scrollLeft }); if (gutterRef.current) gutterRef.current.scrollTop = textarea.scrollTop }}>
        {code.split('\n').map((_, index) => <div key={index}>{index + 1}</div>)}
      </div>
      <pre className={`syntax-overlay ${syntaxEnabled ? '' : 'syntax-disabled'}`} aria-hidden="true"><code style={{ transform: `translate(${-editorScroll.left}px, ${-editorScroll.top}px)` }}>{syntaxEnabled ? track === 'python' ? highlightPythonCode(code) : highlightCode(code) : code}</code></pre>
      <textarea ref={editorRef} aria-label={track === 'python' ? 'Edytor kodu Python' : 'Edytor kodu JSX'} aria-autocomplete="list" spellCheck="false" value={code} onKeyDown={handleEditorKeyDown} onKeyUp={() => updateCaretPosition(editorRef.current)} onClick={() => updateCaretPosition(editorRef.current)} onSelect={() => updateCaretPosition(editorRef.current)} onChange={(event) => { const value = event.target.value; const cursor = event.target.selectionStart; updateCode(value); updateCaretPosition(event.target); updateSuggestions(value, cursor, event.target); requestAnimationFrame(() => keepCaretVisible(editorRef.current, value, cursor)) }} onScroll={(event) => { if (gutterRef.current) gutterRef.current.scrollTop = event.currentTarget.scrollTop; setEditorScroll({ top: event.currentTarget.scrollTop, left: event.currentTarget.scrollLeft }); if (autocomplete && editorRef.current) updateSuggestions(code, editorRef.current.selectionStart, event.currentTarget) }} />
      {autocomplete && <div className="completion-menu" role="listbox" aria-label="Podpowiedzi kodu" style={{ top: autocomplete.top, left: autocomplete.left }}>
        {autocomplete.items.map((entry, index) => <button key={`${entry.label}-${index}`} className={index === autocomplete.active ? 'completion-active' : ''} role="option" aria-selected={index === autocomplete.active} onMouseDown={(event) => event.preventDefault()} onClick={() => acceptCompletion(entry)}><span className="completion-icon">{entry.kind === 'Element HTML' ? '◇' : entry.kind === 'Hook React' ? '⚛' : entry.kind.startsWith('Metoda') ? 'M' : entry.kind === 'Słowo kluczowe' ? '⌘' : 'ƒ'}</span><strong>{entry.label}</strong><small>{entry.kind}</small></button>)}
      </div>}
      {track === 'python' && pythonInfo && <div className="python-info-popup" role="status" style={{ top: pythonInfo.top, left: pythonInfo.left }}><div><strong>{pythonInfo.title}</strong><button type="button" aria-label="Zamknij podpowiedź" onClick={closePythonInfo}>×</button></div><code>{pythonInfo.signature}</code><span>{pythonInfo.detail}</span></div>}
    </div>
    <footer className="editor-statusbar"><span><b>●</b> {track === 'python' ? 'Python 3' : track === 'react' ? 'React + JSX + CSS' : 'React JSX'}</span><span>Ln {caretPosition.line}, Col {caretPosition.column}　 UTF-8</span></footer>
  </div>
}

export function SolutionDialog({ item, close, solutions, highlightCode }) {
  return <div className="solution-layer"><button className="solution-backdrop" aria-label="Zamknij rozwiązanie" onClick={close} /><section className="solution-dialog" role="dialog" aria-modal="true" aria-labelledby="solution-title"><header><div><h2 id="solution-title">Rozwiązanie: {item.title}</h2><p>Gotowy kod dla tego zadania</p></div><span className="solution-language">JSX</span><button className="solution-close" onClick={close} aria-label="Zamknij rozwiązanie">×</button></header><div className="solution-code-view"><div className="solution-line-numbers" aria-hidden="true">{solutions[item.id].split('\n').map((_, index) => <span key={index}>{index + 1}</span>)}</div><pre><code>{highlightCode(solutions[item.id])}</code></pre></div></section></div>
}

export function BottomBar({ track, mode, item, hintVisible, strongHintVisible, setStrongHintVisible, strongerHints, toggleHint, passed, itemIndex, itemList, chooseLesson, setSolutionOpen }) {
  return <footer className="bottom-bar"><span>Bootstrap React Lab <i>›</i> {item.title}</span>{mode === 'tasks' ? <div className="task-hint-area"><button className={`hint-toggle ${hintVisible ? 'hint-open' : ''}`} onClick={toggleHint} aria-label={hintVisible ? 'Ukryj podpowiedź' : 'Pokaż podpowiedź'} aria-expanded={hintVisible} aria-controls="task-hint" title={hintVisible ? 'Ukryj podpowiedź' : 'Pokaż podpowiedź'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4m-2-19a7 7 0 0 0-4 12.75c.6.4 1 1.05 1 1.75h6c0-.7.4-1.35 1-1.75A7 7 0 0 0 12 2Z" /></svg></button><button className={`hint-toggle strong-hint-toggle ${strongHintVisible ? 'hint-open' : ''}`} onClick={() => setStrongHintVisible((visible) => !visible)} disabled={!hintVisible} aria-label={strongHintVisible ? 'Ukryj mocniejszą podpowiedź' : 'Pokaż mocniejszą podpowiedź'} aria-expanded={strongHintVisible} aria-controls="strong-task-hint" title={hintVisible ? 'Mocniejsza podpowiedź' : 'Najpierw odkryj zwykłą podpowiedź'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4m-2-19a7 7 0 0 0-4 12.75c.6.4 1 1.05 1 1.75h6c0-.7.4-1.35 1-1.75l-.1-.1a1.8 1.8 0 0 0-3 .9v.2a1.8 1.8 0 1 1-3.6 0v-.2a1.8 1.8 0 0 0-3-.9l-.1.1a1.8 1.8 0 1 1-2.5-2.5l.1-.1a1.8 1.8 0 0 0-.9-3H3.7a1.8 1.8 0 1 1 0-3.6h.2a1.8 1.8 0 0 0 .9-3l-.1-.1a1.8 1.8 0 1 1 2.5-2.5l.1.1a1.8 1.8 0 0 0 3-.9v-.2a1.8 1.8 0 1 1 3.6 0v.2a1.8 1.8 0 0 0 3 .9l-.1.1a1.8 1.8 0 1 1 2.5 2.5l.1.1a1.8 1.8 0 0 0 .9 3h.2a1.8 1.8 0 1 1 0 3.6h-.2a1.8 1.8 0 0 0-.9 3Z" /></svg></button>{hintVisible && <span id="task-hint">{item.hint}</span>}{strongHintVisible && <span className="strong-task-hint" id="strong-task-hint">{strongerHints[item.id] || 'Sprawdź wymagane elementy zadania i dopasuj do nich właściwe klasy lub funkcje.'}</span>}</div> : <span>{item.hint}</span>}<div className="bottom-controls">{track === 'react' && mode === 'tasks' && <button className="solution-trigger" onClick={() => setSolutionOpen(true)}>Pokaż rozwiązanie</button>}<button onClick={() => chooseLesson(Math.max(itemIndex - 1, 0))} disabled={itemIndex === 0}>← Poprzednie</button><button className="next-task" onClick={() => chooseLesson(Math.min(itemIndex + 1, itemList.length - 1))} disabled={(mode === 'tasks' && !passed) || itemIndex === itemList.length - 1}>{mode === 'tasks' ? 'Następne zadanie' : 'Następna lekcja'}　→</button></div></footer>
}
