// Wyszukiwarka zadań i lekcji ze wszystkich kursów (Ctrl+K).
import React, { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { useModal } from './WorkspaceComponents.jsx'
import { cards } from '../features/inf04/cards.js'
import { studyPage, writtenExams } from '../features/inf04/index.js'
import { sheets } from '../features/inf04/sheets.js'
import { templates } from '../features/inf04/templates.js'
import { categoriesOf, courses, isExamCategory, itemsOf } from '../courses.js'

const plain = (text) => String(text || '').toLowerCase().replace(/ł/g, 'l').normalize('NFD').replace(/[̀-ͯ]/g, '')
const LIMIT = 40

// Zadania INF.04 powtarzają się w kursach, więc pokazujemy je raz: z bieżącego kursu, a na stronie głównej z pierwszego.
function buildIndex(track) {
  const order = [track, ...Object.keys(courses)].filter((id, index, list) => id && list.indexOf(id) === index)
  const seen = new Set()
  const list = []
  for (const id of order) for (const mode of ['tasks', 'study']) for (const category of categoriesOf(id, mode)) for (const item of itemsOf(id, mode, category.id)) {
    if (seen.has(item.id)) continue
    seen.add(item.id)
    const exam = isExamCategory(category.id)
    list.push({ track: id, mode, id: item.id, title: item.title, note: `${exam ? '' : `${courses[id].name} · `}${mode === 'study' ? 'lekcja · ' : ''}${category.title}`, level: item.level, own: id === track, title0: plain(item.title), place: plain(`${exam ? '' : courses[id].name} ${category.title} ${mode === 'study' ? 'lekcja' : 'zadanie'}`), text: plain(`${item.task || ''} ${item.goal || ''} ${item.explanation || ''}`) })
  }
  // Strony do nauki są poza kursami, więc mają własne wpisy.
  for (const { task, tab } of writtenExams) list.push({ written: task, id: `strona-${task.id}`, title: task.page ? task.title : `${task.title} (cała baza)`, note: 'INF.04 · nauka do egzaminu', title0: plain(`${task.title} ${tab}`), place: plain('inf.04 nauka egzamin pisemny'), text: plain(task.text || task.task) })
  const tool = (slug, start, title, note, text = '') => list.push({ written: studyPage(slug), start, id: `${slug}-${start}`, title, note, title0: plain(title), place: plain(note), text: plain(text) })
  for (const [start, title] of [['ten', 'Szybki test: 10 pytań'], ['speed', 'Szybki test: na czas'], ['five', 'Szybki test: mam 5 minut']]) tool('szybko', start, title, 'INF.04 · ćwiczenie')
  for (const sheet of sheets) tool('sciagi', sheet.id, sheet.title, 'INF.04 · ściąga', sheet.sections.map((section) => section.title).join(' '))
  for (const template of templates) tool('dokumenty', template.id, template.title, 'INF.04 · szablon', template.text)
  for (const card of cards) tool('fiszki', `szukaj:${card.term}`, card.term, `INF.04 · słownik · ${card.english}`, card.text)
  return list
}
export function findItems(list, query) {
  const words = plain(query).split(/\s+/).filter(Boolean)
  if (!words.length) return []
  return list.map((entry) => {
    let score = entry.own ? 1 : 0
    for (const word of words) { if (entry.title0.startsWith(word)) score += 12; else if (entry.title0.includes(word)) score += 8; else if (entry.place.includes(word)) score += 4; else if (entry.text.includes(word)) score += 1; else return null }
    return { entry, score }
  }).filter(Boolean).sort((a, b) => b.score - a.score).map(({ entry }) => entry)
}

export default function SearchDialog({ track, completed, open, openWritten, close }) {
  const index = useMemo(() => buildIndex(track), [track])
  const [query, setQuery] = useState('')
  const [chosen, setChosen] = useState(0)
  const results = useDeferredValue(findItems(index, query))
  const list = useRef(null)
  const panel = useModal()
  const shown = results.slice(0, LIMIT)
  useEffect(() => { list.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }) }, [chosen, query])
  const go = (entry) => { close(); if (entry.written) openWritten(entry.written, undefined, entry.start); else open(entry) }
  const keys = (event) => {
    if (event.key === 'Escape') { event.stopPropagation(); close() }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); setChosen(Math.max(0, Math.min(shown.length - 1, chosen + (event.key === 'ArrowDown' ? 1 : -1)))) }
    if (event.key === 'Enter' && shown[chosen]) { event.preventDefault(); go(shown[chosen]) }
  }
  return <div className="solution-layer search-layer"><button className="solution-backdrop" aria-label="Zamknij wyszukiwanie" onClick={close} tabIndex={-1} />
    <section ref={panel} className="search-dialog" role="dialog" aria-modal="true" aria-label="Szukaj zadania lub lekcji" onKeyDown={keys}>
      <input autoFocus type="search" role="combobox" aria-expanded={shown.length > 0} aria-controls="search-results" aria-activedescendant={shown[chosen] ? `search-${chosen}` : undefined} aria-label="Szukany tekst" placeholder="Szukaj zadania, lekcji lub pojęcia, np. RecyclerView" value={query} onChange={(event) => { setQuery(event.target.value); setChosen(0) }} />
      <ul id="search-results" role="listbox" aria-label="Wyniki" ref={list}>{shown.map((entry, position) => <li key={entry.id} id={`search-${position}`} role="option" aria-selected={position === chosen} onPointerMove={() => setChosen(position)} onClick={() => go(entry)}><span className="search-mark" aria-hidden="true">{completed.includes(entry.id) ? '✓' : ''}</span><span><strong>{entry.title}</strong><small>{entry.note}</small></span></li>)}</ul>
      <p role="status">{!query.trim() ? 'Wpisz fragment tytułu, kategorii albo treści.' : !results.length ? 'Nic nie znaleziono.' : results.length > LIMIT ? `Pierwsze ${LIMIT} z ${results.length} wyników` : ''}</p>
    </section></div>
}
