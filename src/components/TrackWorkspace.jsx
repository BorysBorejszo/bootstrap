import React from 'react'
import { EditorPane, LessonBrief, PreviewPane } from './WorkspaceComponents.jsx'

function TrackWorkspace({ mode, track, item, itemIndex, itemList, categoryTitle, taskDescriptionOpen, setTaskDescriptionOpen, pythonSources, passed, compileError, compileLoading, code, compiledExample, PreviewErrorBoundary, resetCurrentCode, gutterRef, editorRef, editorScroll, setEditorScroll, syntaxEnabled, highlightCode, highlightPythonCode, handleEditorKeyDown, updateCaretPosition, updateCode, updateSuggestions, autocompleteEnabled, keepCaretVisible, autocomplete, acceptCompletion, caretPosition, pythonInfo, closePythonInfo, showPythonInfo }) {
  return <>
    <LessonBrief mode={mode} track={track} itemIndex={itemIndex} itemList={itemList} categoryTitle={categoryTitle} item={item}
      taskDescriptionOpen={taskDescriptionOpen} setTaskDescriptionOpen={setTaskDescriptionOpen} pythonSources={pythonSources}
      passed={passed} compileError={compileError} compileLoading={compileLoading} />
    <section className="ide-panels">
      <PreviewPane mode={mode} track={track} item={item} compileError={compileError} passed={passed}
        compileLoading={compileLoading} code={code} compiledExample={compiledExample} PreviewErrorBoundary={PreviewErrorBoundary} />
      <EditorPane track={track} mode={mode} code={code} resetCurrentCode={resetCurrentCode} gutterRef={gutterRef} editorRef={editorRef}
        editorScroll={editorScroll} setEditorScroll={setEditorScroll} syntaxEnabled={syntaxEnabled} highlightCode={highlightCode} highlightPythonCode={highlightPythonCode}
        handleEditorKeyDown={handleEditorKeyDown} updateCaretPosition={updateCaretPosition} updateCode={updateCode}
        updateSuggestions={updateSuggestions} autocompleteEnabled={autocompleteEnabled} keepCaretVisible={keepCaretVisible}
        autocomplete={autocomplete} acceptCompletion={acceptCompletion} caretPosition={caretPosition} pythonInfo={pythonInfo} closePythonInfo={closePythonInfo} showPythonInfo={showPythonInfo} />
    </section>
  </>
}

export function PythonWorkspace({ mode, item, itemIndex, itemList, categoryTitle, taskDescriptionOpen, setTaskDescriptionOpen, pythonSources, passed, compileError, compileLoading, code, resetCurrentCode, gutterRef, editorRef, editorScroll, setEditorScroll, syntaxEnabled, highlightCode, highlightPythonCode, handleEditorKeyDown, updateCaretPosition, updateCode, updateSuggestions, autocompleteEnabled, keepCaretVisible, autocomplete, acceptCompletion, caretPosition, pythonInfo, closePythonInfo, showPythonInfo }) {
  return <>
    <LessonBrief mode={mode} track="python" itemIndex={itemIndex} itemList={itemList} categoryTitle={categoryTitle} item={item}
      taskDescriptionOpen={taskDescriptionOpen} setTaskDescriptionOpen={setTaskDescriptionOpen} pythonSources={pythonSources}
      passed={passed} compileError={compileError} compileLoading={compileLoading} />
    <section className="python-ide-layout" aria-label="Środowisko programowania Python">
      <aside className="pycharm-project-panel">
        <div className="pycharm-panel-heading">PROJECT</div>
        <div className="pycharm-project-name"><span>▾</span> python-oop</div>
        <div className="pycharm-tree-row"><span>▸</span> .venv</div>
        <div className="pycharm-tree-row"><span>▾</span> lessons</div>
        <div className="pycharm-tree-file"><span>Py</span> 01_klasy.py</div>
        <div className="pycharm-tree-file"><span>Py</span> 02_dziedziczenie.py</div>
        <div className="pycharm-tree-row"><span>▾</span> tasks</div>
        <div className={`pycharm-tree-file ${mode === 'tasks' ? 'pycharm-file-active' : ''}`}><span>Py</span> zadanie.py</div>
        <div className={`pycharm-tree-file ${mode === 'study' ? 'pycharm-file-active' : ''}`}><span>Py</span> przyklad.py</div>
        <div className="pycharm-tree-file pycharm-muted-file"><span>◇</span> README.md</div>
      </aside>
      <div className="python-editor-column">
        <div className="python-editor-tabs"><span className="python-editor-tab-active"><i>Py</i>{mode === 'tasks' ? 'zadanie.py' : 'przyklad.py'}<b>×</b></span><span className="python-editor-tab-path">python-oop / {mode === 'tasks' ? 'tasks' : 'lessons'}</span><div className="python-assist-actions"><button type="button" aria-label="Pokaż podpowiedzi Python" title="Podpowiedzi Python (Ctrl+Space)" onMouseDown={(event) => event.preventDefault()} onClick={() => updateSuggestions(code, editorRef.current?.selectionStart || 0, editorRef.current, true)}>✦</button><button type="button" aria-label="Pokaż parametry Python" title="Parametry (Ctrl+P)" onMouseDown={(event) => event.preventDefault()} onClick={() => showPythonInfo('parameters')}>P()</button><button type="button" aria-label="Pokaż dokumentację Python" title="Dokumentacja (Ctrl+Q)" onMouseDown={(event) => event.preventDefault()} onClick={() => showPythonInfo('documentation')}>i</button></div></div>
        <EditorPane track="python" mode={mode} code={code} resetCurrentCode={resetCurrentCode} gutterRef={gutterRef} editorRef={editorRef}
          editorScroll={editorScroll} setEditorScroll={setEditorScroll} syntaxEnabled={syntaxEnabled} highlightCode={highlightCode} highlightPythonCode={highlightPythonCode}
          handleEditorKeyDown={handleEditorKeyDown} updateCaretPosition={updateCaretPosition} updateCode={updateCode}
          updateSuggestions={updateSuggestions} autocompleteEnabled={autocompleteEnabled} keepCaretVisible={keepCaretVisible}
          autocomplete={autocomplete} acceptCompletion={acceptCompletion} caretPosition={caretPosition} pythonInfo={pythonInfo} closePythonInfo={closePythonInfo} showPythonInfo={showPythonInfo} />
        <section className="python-terminal" aria-label="Terminal">
          <div className="python-terminal-tabs"><strong>Terminal</strong><span>Python Console</span><span className="python-terminal-actions">＋　⌄　×</span></div>
          <div className="python-terminal-body"><div className="python-terminal-prompt"><span>PS</span> C:\python-oop&gt;</div><div className="python-terminal-message">Konsola gotowa. Wpisz polecenie lub uruchom plik Python lokalnie.</div><div className="python-terminal-caret" aria-hidden="true">› <i /></div></div>
          <div className="python-terminal-status">Python 3 <span>UTF-8</span> <span>LF</span></div>
        </section>
      </div>
    </section>
  </>
}

export function LessonWorkspace(props) {
  return <TrackWorkspace {...props} mode="study" />
}

export function TaskWorkspace(props) {
  return <TrackWorkspace {...props} mode="tasks" />
}
