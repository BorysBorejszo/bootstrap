// Własne, proste ikony w stylu nowego interfejsu PyCharma (16×16, kolor z tekstu).
import React from 'react'

const PATHS = {
  menu: 'M2.5 4.5h11M2.5 8h11M2.5 11.5h11', folder: 'M2 4.5a1 1 0 0 1 1-1h3.2l1.6 1.7H13a1 1 0 0 1 1 1v5.3a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z',
  structure: 'M3 3h4v3H3zM9 10h4v3H9zM5 6v5.5h4M5 8.2h6V10', terminal: 'M2 3h12v10H2zM4.5 6l2.2 2-2.2 2M8 10.2h3.5', run: 'M5 3.2v9.6L12.8 8z', stop: 'M4 4h8v8H4z',
  problems: 'M8 2.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM8 5v3.6M8 10.6v.6', console: 'M3 3.5h10v9H3zM5 6.5h3M5 9h6', task: 'M3.5 2.5h9v11h-9zM5.5 6l1 1 1.8-2M5.5 10l1 1 1.8-2M9.5 6.3h1.6M9.5 10.3h1.6',
  browser: 'M8 2.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11zM2.6 8h10.8M8 2.5c2 1.8 2.6 3.4 2.6 5.5S10 11.7 8 13.5C6 11.7 5.4 10.1 5.4 8S6 4.3 8 2.5z',
  database: 'M3 4.3c0-1 2.2-1.8 5-1.8s5 .8 5 1.8-2.2 1.8-5 1.8-5-.8-5-1.8zM3 4.3v7.4c0 1 2.2 1.8 5 1.8s5-.8 5-1.8V4.3M3 8c0 1 2.2 1.8 5 1.8S13 9 13 8',
  search: 'M7 3a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM10 10l3.5 3.5', refresh: 'M12.8 6.5A5 5 0 1 0 13 9M13 3.5v3h-3', back: 'M10 3.5 5.5 8l4.5 4.5', forward: 'M6 3.5 10.5 8 6 12.5', close: 'M4.5 4.5l7 7M11.5 4.5l-7 7', plus: 'M8 3.5v9M3.5 8h9',
  expand: 'M9.5 3H13v3.5M6.5 13H3V9.5M13 3 9.3 6.7M3 13l3.7-3.7', trash: 'M3.5 4.5h9M6.5 4.5V3h3v1.5M4.5 4.5l.6 8.5h5.8l.6-8.5', minus: 'M3.5 8h9', reset: 'M3.2 6.5A5 5 0 1 1 3 9M3 3.5v3h3', down: 'M4.5 6.5 8 10l3.5-3.5', check: 'M3.5 8.5l3 3 6-7',
}
const FILLED = new Set(['run', 'stop'])

export function Icon({ name, size = 16 }) {
  return <svg className={`ds-icon ds-icon-${name}`} width={size} height={size} viewBox="0 0 16 16" aria-hidden="true" fill={FILLED.has(name) ? 'currentColor' : 'none'} stroke={FILLED.has(name) ? 'none' : 'currentColor'} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"><path d={PATHS[name]} /></svg>
}

export function FileIcon({ path }) {
  const [text, kind] = path.endsWith('.py') ? ['Py', 'py'] : path.endsWith('.html') ? ['‹›', 'html'] : path.endsWith('.css') ? ['#', 'css'] : path.endsWith('.js') ? ['JS', 'js'] : path.endsWith('.sqlite3') ? ['DB', 'db'] : ['≡', 'text']
  return <i className={`ds-file ds-file-${kind}`} aria-hidden="true">{text}</i>
}
