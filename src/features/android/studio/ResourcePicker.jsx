// Okno „Pick a Resource”: zasoby projektu, zasoby systemu i atrybuty motywu pasujące do wybranej właściwości.
import React, { useMemo, useState } from 'react'
import { ANDROID_COLORS, ANDROID_DRAWABLES, cssOf, drawableOf } from './resources.js'
import { Drawable } from './AndroidView.jsx'

const TAB = { drawable: 'Drawable', mipmap: 'Mip Map', color: 'Color', string: 'String', dimen: 'Dimension', style: 'Style', layout: 'Layout', menu: 'Menu', array: 'Array', bool: 'Bool', integer: 'Integer' }
const THEME_COLORS = ['colorPrimary', 'colorOnPrimary', 'colorPrimaryContainer', 'colorOnPrimaryContainer', 'colorSecondary', 'colorOnSecondary', 'colorSecondaryContainer', 'colorTertiary', 'colorSurface', 'colorOnSurface', 'colorSurfaceVariant', 'colorOnSurfaceVariant', 'colorOutline', 'colorError', 'colorAccent']
const system = { color: Object.keys(ANDROID_COLORS).map((name) => `@android:color/${name}`), drawable: ANDROID_DRAWABLES.map((name) => `@android:drawable/${name}`) }
// Rodzaje zasobów, które przyjmuje dany atrybut.
export function resourceTypes(full, spec) {
  const name = full.slice(full.indexOf(':') + 1)
  if (full === 'layout' || name === 'listitem' || name === 'showIn') return ['layout']
  if (name === 'style' || /(TextAppearance|textAppearance)$/.test(name) || /^(theme|popupTheme)$/.test(name)) return ['style']
  if (/^(srcCompat|src)$/.test(name)) return ['drawable', 'mipmap', 'color']
  if (name === 'menu' || name === 'headerLayout') return ['menu']
  if (name === 'entries') return ['array']
  if (/(icon|Icon|Drawable|drawable(Start|End|Top|Bottom|Left|Right)\w*|checkMark|button|thumb|track|divider|background|foreground)$/.test(name) && spec?.types.some((type) => type === 'reference')) return ['drawable', ...(spec.types.includes('color') || /ground$/.test(name) ? ['color'] : []), 'mipmap']
  const types = spec?.types || []
  return [types.includes('color') && 'color', types.includes('dimension') && 'dimen', types.includes('string') && 'string', types.includes('integer') && 'integer', types.includes('boolean') && 'bool'].filter(Boolean)
}
export default function ResourcePicker({ types, value = '', res, title = 'Pick a Resource', onPick, close }) {
  const [tab, setTab] = useState(types[0])
  const [query, setQuery] = useState('')
  const [chosen, setChosen] = useState(value || '')
  const [custom, setCustom] = useState(/^#/.test(value) ? value : '#FF6750A4')
  const groups = useMemo(() => [['Project', [...(res.values[tab]?.keys() || [])].sort().map((name) => `@${tab}/${name}`)], ['android', system[tab] || []], ['Theme attributes', tab === 'color' ? THEME_COLORS.map((name) => `?attr/${name}`) : tab === 'dimen' ? ['?attr/actionBarSize'] : []]], [res, tab])
  const text = query.trim().toLowerCase()
  const rows = groups.map(([name, list]) => [name, list.filter((entry) => entry.toLowerCase().includes(text))]).filter(([, list]) => list.length)
  const preview = (entry) => tab === 'color' ? <span className="as-thumb" style={{ background: cssOf(res.color(entry) ?? 0) }} /> : tab === 'drawable' || tab === 'mipmap' ? <span className="as-thumb"><Drawable drawable={drawableOf(res, entry)} fit="FIT_CENTER" /></span> : null
  const note = (entry) => ['string', 'dimen', 'integer', 'bool'].includes(tab) && entry[0] === '@' ? String(res.values[tab].get(entry.split('/')[1]) ?? '') : ''
  const pick = (entry) => { if (entry) { onPick(entry); close() } }
  const solid = /^#([\da-f]{3,4}|[\da-f]{6}|[\da-f]{8})$/i.test(custom)
  return <div className="as-layer" onPointerDown={(event) => { if (event.target === event.currentTarget) close() }} onKeyDown={(event) => { if (event.key === 'Escape') { event.stopPropagation(); close() } }}><div className="as-window as-picker" role="dialog" aria-label={title}><h3>{title}</h3>
    <input autoFocus type="search" aria-label="Szukaj zasobu" placeholder="Szukaj zasobu" value={query} onChange={(event) => setQuery(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { event.preventDefault(); pick(rows[0]?.[1][0]) } }} />
    {types.length > 1 && <nav className="as-tabs">{types.map((name) => <button type="button" key={name} aria-pressed={tab === name} onClick={() => setTab(name)}>{TAB[name]}</button>)}</nav>}
    {tab === 'color' && <label className="as-custom">Custom<input type="color" aria-label="Własny kolor" value={`#${custom.replace('#', '').slice(-6).padStart(6, '0')}`} onChange={(event) => { const next = `#FF${event.target.value.slice(1).toUpperCase()}`; setCustom(next); setChosen(next) }} /><input aria-label="Zapis koloru" value={custom} onChange={(event) => { setCustom(event.target.value); setChosen(event.target.value) }} /></label>}
    <div className="as-picker-list">{rows.map(([name, list]) => <React.Fragment key={name}><h4>{name} ({list.length})</h4><ul className="as-resources">{list.map((entry) => <li key={entry}><button type="button" aria-pressed={entry === chosen} title={entry} onClick={() => setChosen(entry)} onDoubleClick={() => pick(entry)}>{preview(entry)}<b>{entry.split('/').at(-1)}</b><small>{note(entry)}</small></button></li>)}</ul></React.Fragment>)}{!rows.length && <p className="as-empty">Brak pasujących zasobów. Nowy zasób dodasz w oknie Resource Manager.</p>}</div>
    <footer><button type="button" onClick={close}>Cancel</button><button type="button" className="as-primary" disabled={!chosen || (chosen[0] === '#' && !solid)} onClick={() => pick(chosen)}>OK</button></footer>
  </div></div>
}
