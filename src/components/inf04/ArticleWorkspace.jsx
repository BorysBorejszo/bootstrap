// Lekcja do czytania: tekst, tabele i listy bez edytora.
import React from 'react'
import { LessonBrief } from '../WorkspaceComponents.jsx'
import './inf04.css'

export const Sections = ({ sections }) => sections.map((section) => <section key={section.title}>
    <h2>{section.title}</h2>
    {section.text && <p>{section.text}</p>}
    {section.table && <div className="article-table"><table><thead><tr>{section.table[0].map((cell, index) => cell ? <th key={index} scope="col">{cell}</th> : <td key={index} />)}</tr></thead><tbody>{section.table.slice(1).map((row) => <tr key={row[0]}>{row.map((cell, index) => index ? <td key={index}>{cell}</td> : <th key={index} scope="row">{cell}</th>)}</tr>)}</tbody></table></div>}
    {section.code && <pre tabIndex={0}><code>{section.code}</code></pre>}
    {section.list && <ul>{section.list.map((entry) => <li key={entry}>{entry}</li>)}</ul>}
    {section.after && <p>{section.after}</p>}
    {section.links && <ul>{section.links.map(([label, url]) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{label}</a></li>)}</ul>}
  </section>)

export default function ArticleWorkspace({ item, mode, ...brief }) {
  return <>
    <LessonBrief {...brief} mode={mode} track="article" item={item} />
    <section className="article-page"><article>
      <Sections sections={item.sections} />
    </article></section>
  </>
}
