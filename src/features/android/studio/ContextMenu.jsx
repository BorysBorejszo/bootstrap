// Menu pod prawym przyciskiem z podmenu, obsługiwane myszą i klawiaturą.
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'

// Pozycja menu: { label, keys?, disabled?, checked?, title?, run } albo { label, items: [...] } albo '-'.
function Items({ entries, close, level = 0 }) {
  const [open, setOpen] = useState(-1)
  const own = useRef(null)
  // Podmenu otwiera się z tej strony, po której jest miejsce.
  useLayoutEffect(() => { const box = own.current; if (!box || !level) return; const bounds = box.getBoundingClientRect(); if (bounds.right > window.innerWidth - 4) box.classList.add('as-flip'); const over = bounds.bottom - window.innerHeight + 8; if (over > 0) box.style.marginTop = `${-over}px` }, [level])
  const keys = (event) => {
    const list = [...own.current.querySelectorAll(':scope > div > button:not(:disabled)')]
    const at = list.indexOf(document.activeElement)
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { event.preventDefault(); event.stopPropagation(); list[(at + (event.key === 'ArrowDown' ? 1 : list.length - 1)) % list.length]?.focus() }
    if (event.key === 'ArrowLeft' && level) { event.preventDefault(); event.stopPropagation(); own.current.parentElement.querySelector(':scope > button')?.focus() }
  }
  return <div ref={own} className={`as-menu ${level ? 'as-submenu' : 'as-menu-list'}`} role="menu" onKeyDown={keys}>{entries.map((entry, index) => entry === '-' ? <hr key={index} /> : <div key={`${entry.label}-${index}`} className="as-menu-item" onPointerEnter={() => setOpen(entry.items ? index : -1)}>
    <button type="button" role={entry.checked === undefined ? 'menuitem' : 'menuitemcheckbox'} aria-checked={entry.checked} aria-haspopup={entry.items ? 'menu' : undefined} aria-expanded={entry.items ? open === index : undefined} title={entry.title} disabled={entry.disabled || entry.items?.length === 0} onKeyDown={(event) => { if (entry.items && event.key === 'ArrowRight') { event.preventDefault(); event.stopPropagation(); setOpen(index); const item = event.currentTarget.parentElement; setTimeout(() => item.querySelector('.as-submenu button:not(:disabled)')?.focus(), 0) } }} onClick={() => { if (entry.items) { setOpen(open === index ? -1 : index); return } close(); entry.run() }}><span>{entry.checked !== undefined && <i className="as-check">{entry.checked ? '✓' : ''}</i>}{entry.label}</span>{entry.keys && <kbd>{entry.keys}</kbd>}{entry.items && <i className="as-more-arrow" aria-hidden="true">▸</i>}</button>
    {entry.items && open === index && <Items entries={entry.items} close={close} level={level + 1} />}
  </div>)}</div>
}
export default function ContextMenu({ x, y, entries, close }) {
  const own = useRef(null)
  const [at, setAt] = useState({ left: x, top: y })
  useLayoutEffect(() => { const bounds = own.current.getBoundingClientRect(); setAt({ left: Math.max(4, Math.min(x, window.innerWidth - bounds.width - 6)), top: Math.max(4, Math.min(y, window.innerHeight - bounds.height - 6)) }) }, [x, y, entries])
  useEffect(() => { const before = document.activeElement; own.current.querySelector('button:not(:disabled)')?.focus({ preventScroll: true }); return () => { if (before?.isConnected && !document.activeElement?.closest?.('.as-window')) before.focus?.({ preventScroll: true }) } }, [])
  return <div ref={own} className="as-context" style={at} onPointerDown={(event) => event.stopPropagation()} onContextMenu={(event) => event.preventDefault()}><Items entries={entries} close={close} /></div>
}
