// Rysowanie widoków policzonych przez androidLayout.js oraz ekran emulatora.
import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { breakLines, horizontal, vertical } from './androidLayout.js'
import { cssOf, pickState } from './resources.js'
import { isNumeric, isPassword } from './views.js'
import { ICONS } from './icons.jsx'

const FONT = 'Roboto, "Segoe UI", system-ui, sans-serif'
let canvas = null
// Ta sama czcionka mierzy i rysuje tekst, więc wiersze łamią się tam, gdzie policzył je układ.
export function measureText(text, size, { bold, italic, mono, serif, width = Infinity, single, max, spacing = 0 } = {}) {
  canvas ||= document.createElement('canvas').getContext('2d')
  canvas.font = `${italic ? 'italic ' : ''}${bold ? 500 : 400} ${size}px ${mono ? 'monospace' : serif ? 'serif' : FONT}`
  const result = breakLines(text, width, single, max, (part) => canvas.measureText(part).width + spacing * size * part.length)
  return { ...result, w: Math.min(Math.ceil(result.w * 10) / 10 + 0.4, width) }
}

const FIT = { FIT_CENTER: ['contain', 'center'], FIT_XY: ['fill', 'center'], FIT_START: ['contain', 'left top'], FIT_END: ['contain', 'right bottom'], CENTER_CROP: ['cover', 'center'], CENTER_INSIDE: ['scale-down', 'center'], CENTER: ['none', 'center'], MATRIX: ['none', 'left top'] }
export function Drawable({ drawable, state = {}, fit = 'FIT_XY', tint = null, radius }) {
  const own = pickState(drawable, state)
  if (!own) return null
  const fill = { position: 'absolute', inset: 0, width: '100%', height: '100%', borderRadius: radius }
  if (own.kind === 'color') return <i className="av-fill" style={{ background: cssOf(tint ?? own.color) }} />
  if (own.kind === 'image') { const [objectFit, objectPosition] = FIT[fit] || FIT.FIT_CENTER; return <img alt="" draggable={false} src={own.src} style={{ ...fill, objectFit, objectPosition }} /> }
  if (own.kind === 'shape') {
    const { gradient, stroke } = own
    const colors = gradient?.colors.map(cssOf) || []
    return <i className="av-fill" style={{ background: gradient ? gradient.type === 'radial' ? `radial-gradient(circle, ${colors.join(',')})` : `linear-gradient(${90 - gradient.angle}deg, ${colors.join(',')})` : tint !== null ? cssOf(tint) : own.color !== null ? cssOf(own.color) : undefined, border: stroke ? `${stroke.width}px ${stroke.dashed ? 'dashed' : 'solid'} ${cssOf(stroke.color)}` : undefined, borderRadius: own.oval ? '50%' : own.corners?.map((value) => `${value}px`).join(' ') }} />
  }
  if (own.kind === 'layers') return own.items.map((entry, index) => <span key={index} className="av-fill" style={{ inset: `${entry.inset[1]}px ${entry.inset[2]}px ${entry.inset[3]}px ${entry.inset[0]}px` }}><Drawable drawable={entry.drawable} state={state} /></span>)
  if (own.kind === 'vector') { const aspect = { FIT_XY: 'none', CENTER_CROP: 'xMidYMid slice', FIT_START: 'xMinYMin meet', FIT_END: 'xMaxYMax meet' }[fit] || 'xMidYMid meet'; return <svg style={fill} viewBox={`0 0 ${own.box[0]} ${own.box[1]}`} preserveAspectRatio={aspect} aria-hidden="true">{own.paths.map((path, index) => <path key={index} d={path.d} transform={path.transform || undefined} fillRule={path.evenOdd ? 'evenodd' : undefined} fillOpacity={path.alpha} fill={path.fill === null ? 'none' : cssOf(tint ?? own.tint ?? path.fill)} stroke={path.stroke === null ? undefined : cssOf(tint ?? path.stroke)} strokeWidth={path.width || undefined} />)}</svg> }
  if (own.kind === 'icon') return <svg style={fill} viewBox="0 0 24 24" aria-hidden="true"><path d={ICONS[own.name] || ICONS.ic_menu_gallery} fill={tint === null ? '#757575' : cssOf(tint)} /></svg>
  return null
}

const DIM = { opacity: 0.38 }
function TextBlock({ view, color, children = null }) {
  const { n } = view
  const text = n.caps ? (n.text || '').toUpperCase() : n.text
  const gravity = n.gravity || 0
  const line = n.textSize * 1.172 * (n.lineMult || 1) + (n.lineExtra || 0)
  const style = { fontSize: n.textSize, lineHeight: `${line}px`, color: cssOf(color ?? n.textColor ?? 0xff000000), fontWeight: n.bold ? 500 : 400, fontStyle: n.italic ? 'italic' : undefined, fontFamily: n.mono ? 'monospace' : n.serif ? 'serif' : FONT, letterSpacing: n.letterSpacing ? `${n.letterSpacing}em` : undefined, textAlign: ['left', 'center', 'right'][horizontal(gravity) * 2], textDecoration: [n.paint & 16 ? 'line-through' : '', n.paint & 8 ? 'underline' : ''].join(' ').trim() || undefined }
  const [l, t, r, b] = n.pad
  const side = (name) => n.compound?.[name] && <span className="av-compound" style={{ width: n.compound[name].w, height: n.compound[name].h }}><Drawable drawable={n.compound[name].drawable} tint={n.iconTint ?? (n.material ? color ?? n.textColor : null)} /></span>
  const lines = n.maxLines && !n.singleLine ? { display: '-webkit-box', WebkitLineClamp: n.maxLines, WebkitBoxOrient: 'vertical', overflow: 'hidden' } : n.singleLine ? { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: n.ellipsize ? 'ellipsis' : undefined } : null
  return <span className="av-text" style={{ inset: view.kinds.has('Switch') || view.kinds.has('SwitchCompat') ? `${t}px ${r + (n.icon || 0)}px ${b}px ${l}px` : `${t}px ${r}px ${b}px ${l + (n.icon || 0)}px`, alignItems: ['flex-start', 'center', 'flex-end'][vertical(gravity) * 2], justifyContent: ['flex-start', 'center', 'flex-end'][horizontal(gravity) * 2], flexDirection: n.compound?.top || n.compound?.bottom ? 'column' : 'row', gap: n.compound ? n.compoundPad || 0 : 0 }}>{side('left')}{side('top')}<span style={{ ...style, ...lines, maxWidth: '100%' }}>{text}</span>{side('right')}{side('bottom')}{children}</span>
}

function Field({ view, app, design, state }) {
  const { n } = view
  const { res } = app
  const input = useRef(null)
  const [draft, setDraft] = useState(n.text)
  const focused = app.focused === view
  useEffect(() => { setDraft(n.text) }, [n.text, app.version]) // eslint-disable-line react-hooks/exhaustive-deps -- odrzucony znak ma zniknąć także wtedy, gdy tekst się nie zmienił
  useLayoutEffect(() => { const element = input.current; if (!element || design) return; if (focused && document.activeElement !== element) element.focus({ preventScroll: true }); else if (!focused && document.activeElement === element) element.blur() }, [focused, design])
  useLayoutEffect(() => { if (n.caret !== undefined && input.current && focused) { input.current.setSelectionRange(n.caret, n.caret); n.caret = undefined } })
  const [l, t, r, b] = n.pad
  const accent = res.color('?attr/colorPrimary')
  const box = n.parent?.kinds.has('TextInputLayout') ? n.parent : null
  const color = n.error || box?.n.error ? res.color('?attr/colorError') : focused ? accent : res.color('?attr/colorOutline')
  const multi = !n.singleLine && (n.inputType & 0x20000 || (n.maxLines || 2) > 1) && !isPassword(n.inputType || 0)
  const style = { position: 'absolute', inset: 0, width: '100%', height: '100%', padding: multi ? `${Math.max(t, (n.box.h - (n.textBlock?.h || 0)) * (n.gravitySet && vertical(n.gravity) === 0 ? 0 : 0.5))}px ${r}px ${b}px ${l}px` : `${t}px ${r}px ${b}px ${l}px`, border: 0, background: 'none', outline: 0, resize: 'none', font: `${n.bold ? 500 : 400} ${n.textSize}px ${FONT}`, lineHeight: multi ? `${n.textSize * 1.172}px` : undefined, color: cssOf(n.textColor), textAlign: ['left', 'center', 'right'][horizontal(n.gravity || 0) * 2], caretColor: cssOf(accent), '--av-hint': cssOf(n.hintColor ?? res.color('?attr/colorOnSurfaceVariant')) }
  const raised = box && (n.text || focused)
  const props = { ref: input, style, className: 'av-input', value: design ? n.text : draft, readOnly: design, disabled: !n.enabled, tabIndex: design ? -1 : undefined, spellCheck: false, 'aria-label': n.description || n.hint || box?.n.hint || n.idName || 'Pole tekstowe', placeholder: box ? raised ? '' : box.n.hint || '' : n.hint || '', inputMode: isNumeric(n.inputType || 0) ? n.inputType & 0x2000 ? 'decimal' : 'numeric' : undefined, onChange: (event) => { setDraft(event.target.value); app.write(view, event.target.value) }, onFocus: () => { if (!design) app.focus(view); app.refresh() }, onBlur: () => { if (!design && app.focused === view && document.hasFocus()) { app.focus(null); app.refresh() } }, onKeyDown: (event) => { event.stopPropagation(); if (event.key === 'Enter' && !multi) { event.preventDefault(); app.editorAction(view) } if (event.key === 'Escape') app.back() } }
  return <>
    {box ? <i className="av-fill" style={box.n.filled ? { background: cssOf(res.color('?attr/colorSurfaceContainerHighest')), borderBottom: `${focused ? 2 : 1}px solid ${cssOf(color)}`, borderRadius: '4px 4px 0 0' } : { border: `${focused ? 2 : 1}px solid ${cssOf(color)}`, borderRadius: 4 }} /> : n.bgSet ? <Drawable drawable={n.bg} state={state} tint={n.bgTint} /> : <i className="av-line" style={{ height: focused ? 2 : 1, background: cssOf(n.bgTint ?? color) }} />}
    {raised && box.n.hint && <span className="av-float" style={{ color: cssOf(color), background: box.n.filled ? 'none' : cssOf(res.color('?attr/colorSurface')), top: box.n.filled ? 6 : -8 }}>{box.n.hint}</span>}
    {multi ? <textarea {...props} /> : <input {...props} type={isPassword(n.inputType || 0) ? 'password' : 'text'} autoComplete="off" />}
    {n.error && <><b className="av-error-icon" title={n.error}>!</b>{focused && <span className="av-error">{n.error}</span>}</>}
  </>
}

const CHECK = 'M9 16.2 4.800 12l-1.400 1.400L9 19 21 7l-1.400-1.400z'
function Toggle({ view, res }) {
  const { n } = view
  const on = n.checked
  const accent = cssOf(n.accent ?? res.color('?attr/colorPrimary'))
  const off = cssOf(res.color('?attr/colorOnSurfaceVariant'))
  const style = { top: (n.box.h - 32) / 2, left: 0 }
  if (view.kinds.has('CheckBox')) return <span className="av-mark" style={style}><i style={{ border: `2px solid ${on ? accent : off}`, background: on ? accent : 'none', borderRadius: 2 }}>{on && <svg viewBox="0 0 24 24"><path d={CHECK} fill={cssOf(res.color('?attr/colorOnPrimary'))} /></svg>}</i></span>
  if (view.kinds.has('RadioButton')) return <span className="av-mark" style={style}><i style={{ border: `2px solid ${on ? accent : off}`, borderRadius: '50%' }}>{on && <b style={{ background: accent }} />}</i></span>
  return <span className="av-switch" style={{ top: (n.box.h - 32) / 2, background: on ? accent : cssOf(res.color('?attr/colorSurfaceContainerHighest')), borderColor: on ? accent : cssOf(res.color('?attr/colorOutline')) }}><i style={{ background: cssOf(res.color(on ? '?attr/colorOnPrimary' : '?attr/colorOutline')), transform: on ? 'translate(20px) scale(1.5)' : undefined }} /></span>
}
function Bar({ view, app, design }) {
  const { n } = view
  const { res } = app
  const accent = cssOf(n.accent ?? res.color('?attr/colorPrimary'))
  const rest = cssOf(res.color('?attr/colorSecondaryContainer'))
  const slide = (event, phase) => { const bounds = event.currentTarget.getBoundingClientRect(); const scale = bounds.width / n.box.w; const pad = n.pad[0] * scale; const part = Math.max(0, Math.min(1, (event.clientX - bounds.left - pad) / (bounds.width - pad - n.pad[2] * scale))); const low = n.from ?? n.min; const high = n.to ?? n.max; app.seek(view, low + part * (high - low), phase) }
  const drag = design ? {} : { onPointerDown: (event) => { event.stopPropagation(); event.currentTarget.setPointerCapture(event.pointerId); slide(event, 'start') }, onPointerMove: (event) => { if (event.buttons) slide(event, 'move') }, onPointerUp: (event) => slide(event, 'end') }
  if (view.kinds.has('RatingBar')) { const size = n.box.w / n.stars; const pick = (event) => { const bounds = event.currentTarget.getBoundingClientRect(); const step = n.step || 0.5; app.seek(view, Math.min(n.stars, Math.max(step, Math.ceil((event.clientX - bounds.left) / bounds.width * n.stars / step) * step))) }; return <span className="av-stars" onClick={design ? undefined : pick}>{Array.from({ length: n.stars }, (_, index) => { const fill = Math.max(0, Math.min(1, n.rating - index)); return <svg key={index} viewBox="0 0 24 24" style={{ width: size, height: n.box.h }}><defs><linearGradient id={`s${n.id}-${index}`}><stop offset={fill} stopColor={accent} /><stop offset={fill} stopColor={rest} /></linearGradient></defs><path fill={`url(#s${n.id}-${index})`} d="M12 17.300 18.200 21l-1.600-7L22 9.200l-7.200-.6L12 2 9.200 8.600 2 9.200 7.500 14l-1.700 7z" /></svg> })}</span> }
  if (view.kinds.has('SeekBar') || view.kinds.has('Slider')) {
    const low = n.from ?? n.min; const high = n.to ?? n.max; const value = n.from === undefined ? n.progress : n.value
    const part = high > low ? (value - low) / (high - low) : 0
    const room = n.box.w - n.pad[0] - n.pad[2]
    const keys = (event) => { const step = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1 }[event.key]; if (step && !design) { event.preventDefault(); event.stopPropagation(); app.seek(view, value + step * (n.step || (n.from === undefined ? 1 : (high - low) / 20)), 'end') } }
    return <span className="av-seek" role="slider" tabIndex={design ? -1 : 0} aria-label={n.description || n.idName || 'Suwak'} aria-valuenow={value} aria-valuemin={low} aria-valuemax={high} onKeyDown={keys} {...drag}><i style={{ left: n.pad[0], width: room, background: rest }} /><i style={{ left: n.pad[0], width: room * part, background: accent }} /><b style={{ left: n.pad[0] + room * part, background: accent }} /></span>
  }
  if (n.horizontal) return <span className="av-progress"><i style={{ background: rest }} /><i className={n.indeterminate ? 'av-sweep' : ''} style={{ background: accent, width: n.indeterminate ? '30%' : `${(n.progress - n.min) / (n.max - n.min || 1) * 100}%` }} /></span>
  return <svg className={n.indeterminate ? 'av-spin' : ''} viewBox="0 0 48 48" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}><circle cx="24" cy="24" r="18" fill="none" stroke={accent} strokeWidth="4" strokeDasharray={n.indeterminate ? '80 60' : `${(n.progress - n.min) / (n.max - n.min || 1) * 113} 200`} transform="rotate(-90 24 24)" /></svg>
}
const MONTHS = ['styczeń', 'luty', 'marzec', 'kwiecień', 'maj', 'czerwiec', 'lipiec', 'sierpień', 'wrzesień', 'październik', 'listopad', 'grudzień']
export function DateGrid({ picker, app }) {
  const { n } = picker
  const [year, month, day] = n.date
  const first = (new Date(year, month, 1).getDay() + 6) % 7
  const days = new Date(year, month + 1, 0).getDate()
  const change = (next) => { const date = new Date(year, month + next, 1); n.date = [date.getFullYear(), date.getMonth(), Math.min(day, new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate())]; app.changed(); app.refresh() }
  return <div className="av-calendar" style={{ '--accent': cssOf(app.res.color('?attr/colorPrimary')), '--on-accent': cssOf(app.res.color('?attr/colorOnPrimary')), color: cssOf(app.res.color('?attr/colorOnSurface')) }}><header><button type="button" aria-label="Poprzedni miesiąc" onClick={() => change(-1)}>‹</button><b>{MONTHS[month]} {year}</b><button type="button" aria-label="Następny miesiąc" onClick={() => change(1)}>›</button></header><div>{['p', 'w', 'ś', 'c', 'p', 's', 'n'].map((name, index) => <small key={index}>{name}</small>)}{Array.from({ length: first }, (_, index) => <i key={`p${index}`} />)}{Array.from({ length: days }, (_, index) => <button type="button" key={index} aria-pressed={index + 1 === day} onClick={() => { n.date = [year, month, index + 1]; app.changed(); app.refresh() }}>{index + 1}</button>)}</div></div>
}
function TimeWheel({ picker, app }) { const { n } = picker; const set = (index, value, size) => { n.time = n.time.map((entry, at) => at === index ? (value + size) % size : entry); app.changed(); app.refresh() }; return <div className="av-time" style={{ color: cssOf(app.res.color('?attr/colorOnSurface')), '--accent': cssOf(app.res.color('?attr/colorPrimaryContainer')) }}>{[[0, 24, 'Godzina'], [1, 60, 'Minuta']].map(([index, size, label]) => <React.Fragment key={index}>{index === 1 && <b>:</b>}<span><button type="button" aria-label={`${label}: więcej`} onClick={() => set(index, n.time[index] + 1, size)}>▲</button><strong>{String(n.time[index]).padStart(2, '0')}</strong><button type="button" aria-label={`${label}: mniej`} onClick={() => set(index, n.time[index] - 1, size)}>▼</button></span></React.Fragment>)}</div> }

export function ViewNode({ view, app, design = false, pathFor = null }) {
  const { n, kinds } = view
  const { res } = app
  if (n.visibility === 'gone' || !n.box) return null
  const { x, y, w, h } = n.box
  const state = { pressed: false, checked: Boolean(n.checked) || Boolean(n.rowOf?.n.checkedRows.has(view.n.row ?? -1)), enabled: n.enabled, selected: Boolean(n.selected === true), focused: app.focused === view }
  const is = (name) => kinds.has(name)
  const style = { left: x, top: y, width: w, height: h, visibility: n.visibility === 'invisible' && !is('Space') ? 'hidden' : undefined, opacity: n.alpha === 1 ? undefined : n.alpha, transform: n.rotation || n.rotationX || n.rotationY || n.scaleX !== 1 || n.scaleY !== 1 || n.tx || n.ty ? `translate(${n.tx}px,${n.ty}px) ${n.rotationX || n.rotationY ? `perspective(${app.device?.width * 3 || 1200}px) rotateX(${n.rotationX || 0}deg) rotateY(${n.rotationY || 0}deg) ` : ''}rotate(${n.rotation}deg) scale(${n.scaleX},${n.scaleY})` : undefined, transition: n.transition ? `transform ${n.transition}ms, opacity ${n.transition}ms` : undefined }
  const path = pathFor?.(view)
  const common = { className: 'av', style, 'data-path': path ?? undefined, 'data-id': n.idName || undefined }
  const tap = design ? {} : pressable(view, app)
  const radius = n.radius ?? 0
  let content = null
  const children = () => n.children.map((child, index) => <ViewNode key={index} view={child} app={app} design={design} pathFor={pathFor} />)
  const background = n.bg && <Drawable drawable={n.bg} state={state} tint={n.bgTint ?? null} />
  if (is('EditText')) return <div {...common} style={{ ...style, ...(n.enabled ? null : DIM) }} onPointerDown={(event) => event.stopPropagation()}><Field view={view} app={app} design={design} state={state} /></div>
  if (is('CompoundButton') && !is('ToggleButton')) content = <>{background}<Toggle view={view} res={res} /><TextBlock view={view} /></>
  else if (is('Button')) {
    const own = n.bgSet && n.bg && n.bg.kind !== 'color'
    const disabled = !n.enabled
    const fill = n.flat ? null : is('ToggleButton') ? res.color(n.checked ? '?attr/colorPrimaryContainer' : '?attr/colorSurfaceVariant') : n.bgTint ?? (n.bgSet && n.bg?.kind === 'color' ? res.color('?attr/colorPrimary') : res.color('?attr/colorPrimary'))
    const color = disabled ? res.color('?attr/colorOnSurface') : is('ToggleButton') ? res.color('?attr/colorOnSurface') : n.textColor
    // MaterialButton ignoruje android:background z kolorem; kolor ustawia backgroundTint.
    content = <>{own ? <Drawable drawable={n.bg} state={state} tint={n.bgTint ?? null} /> : <i className="av-button" style={{ inset: `${Math.min(4, h / 8)}px 0`, borderRadius: Math.min(radius, h / 2), background: disabled && !n.flat ? 'rgba(128,128,128,.25)' : fill === null || fill === undefined ? undefined : cssOf(fill), border: n.strokeWidth ? `${n.strokeWidth}px solid ${cssOf(n.strokeColor ?? 0)}` : undefined }} />}<TextBlock view={view} color={color} /></>
    return <div {...common} {...tap} role="button" tabIndex={design ? -1 : 0} aria-disabled={disabled} className="av av-press" style={{ ...style, ...(disabled ? { opacity: 0.6 } : null) }}>{content}</div>
  } else if (is('TextView')) {
    const mark = n.checkable && n.parent?.kinds.has('ListView') && n.parent.n.checkedRows.has(n.row)
    content = <>{background}<TextBlock view={view} />{n.checkMark && <span className="av-mark" style={{ right: 12, top: (h - 32) / 2 }}>{n.checkMark === 'box' ? <i style={{ border: `2px solid ${cssOf(res.color(mark ? '?attr/colorPrimary' : '?attr/colorOnSurfaceVariant'))}`, background: mark ? cssOf(res.color('?attr/colorPrimary')) : 'none', borderRadius: 2 }} /> : n.checkMark === 'radio' ? <i style={{ border: `2px solid ${cssOf(res.color(mark ? '?attr/colorPrimary' : '?attr/colorOnSurfaceVariant'))}`, borderRadius: '50%' }}>{mark && <b style={{ background: cssOf(res.color('?attr/colorPrimary')) }} />}</i> : mark ? '✓' : null}</span>}</>
  } else if (is('ImageView')) {
    const [l, t, r, b] = n.pad
    content = <>{background}{n.src ? <span className="av-clip" style={{ inset: `${t}px ${r}px ${b}px ${l}px` }}><Drawable drawable={n.src} state={state} fit={n.scaleType} tint={n.iconTint ?? null} /></span> : design && <span className="av-noimage">{n.idName || 'ImageView'}</span>}</>
    if (n.elevation) style.filter = `drop-shadow(0 ${n.elevation / 3}px ${n.elevation / 2}px rgba(0,0,0,.35))`
  } else if (is('ProgressBar') || is('Slider')) content = <>{background}<Bar view={view} app={app} design={design} /></>
  else if (is('NumberPicker')) { const wrap = (value) => value < n.from ? n.wrap ? n.to : null : value > n.to ? n.wrap ? n.from : null : value; content = <span className="av-number" style={{ color: cssOf(res.color('?attr/colorOnSurface')), '--accent': cssOf(res.color('?attr/colorPrimary')) }}><button type="button" aria-label="Mniej" onClick={() => !design && app.pickNumber(view, n.value - 1)}>{wrap(n.value - 1) ?? ''}</button><b>{n.value}</b><button type="button" aria-label="Więcej" onClick={() => !design && app.pickNumber(view, n.value + 1)}>{wrap(n.value + 1) ?? ''}</button></span> } else if (is('DatePicker')) content = <DateGrid picker={view} app={app} />
  else if (is('TimePicker')) content = <TimeWheel picker={view} app={app} />
  else if (is('SearchView')) content = <span className="av-search" style={{ background: cssOf(res.color('?attr/colorSurfaceContainerHigh')), color: cssOf(res.color('?attr/colorOnSurface')) }}>🔍<input aria-label={n.queryHint || 'Szukaj'} placeholder={n.queryHint || 'Search…'} readOnly={design} value={n.query} onChange={(event) => app.writeQuery(view, event.target.value)} onKeyDown={(event) => { event.stopPropagation(); if (event.key === 'Enter') app.editorAction(view) }} /></span>
  else if (is('Spinner')) content = <>{background}{children()}<span className="av-arrow" style={{ borderTopColor: cssOf(res.color('?attr/colorOnSurfaceVariant')), top: h / 2 - 3 }} /></>
  else if (is('ScrollView') || is('HorizontalScrollView') || is('RecyclerView') || is('ListView')) return <Scroller view={view} common={common} design={design} tap={tap}>{background}{children()}{design && !n.children.length && (is('RecyclerView') || is('ListView')) && Array.from({ length: Math.min(12, Math.ceil(h / 48)) }, (_, index) => <span key={index} className="av-sample" style={{ top: index * 48, color: cssOf(res.color('?attr/colorOnSurface')) }}>Item {index}</span>)}{n.divider > 0 && n.children.slice(0, -1).map((child, index) => <i key={`d${index}`} className="av-divider" style={{ top: child.n.box.y + child.n.box.h, height: n.divider, background: cssOf(n.dividerColor ?? (app.dark ? 0x24ffffff : 0x1f000000)) }} />)}</Scroller>
  else if (is('CardView')) { const shadow = n.elevation ? `0 ${Math.max(1, n.elevation / 2)}px ${n.elevation * 1.5}px rgba(0,0,0,.28)` : undefined; content = <><i className="av-fill" style={{ background: cssOf(n.card), borderRadius: n.radius, boxShadow: shadow, border: n.strokeWidth ? `${n.strokeWidth}px solid ${cssOf(n.strokeColor ?? 0)}` : undefined }} /><span className="av-clip" style={{ inset: 0, borderRadius: n.radius }}>{children()}</span></> } else if (is('Toolbar')) content = <>{background || <i className="av-fill" style={{ background: 'none' }} />}<BarContent app={app} design={design} title={n.title} subtitle={n.subtitle} color={n.titleColor ?? res.color('?attr/colorOnSurface')} menu={app.top?.toolbar === view ? app.top.menu : n.menu} up={app.top?.toolbar === view && app.top.up} icon={n.navIcon} />{children()}</>
  else if (is('TextInputLayout')) content = <>{children()}{(n.error || n.helperText) && <span className="av-helper" style={{ color: cssOf(res.color(n.error ? '?attr/colorError' : '?attr/colorOnSurfaceVariant')) }}>{n.error || n.helperText}</span>}</>
  else if (is('ViewGroup')) content = <>{background}{children()}</>
  else content = background
  if (!n.enabled) style.opacity = 0.38
  if (n.elevation && !is('CardView') && !is('ImageView') && n.bg) style.boxShadow = `0 ${n.elevation / 2}px ${n.elevation}px rgba(0,0,0,.3)`
  const active = Boolean(n.on.click || n.clickable || n.on.longClick || is('Spinner') || n.parent?.kinds.has('ListView'))
  return <div {...common} {...(active || is('ViewGroup') ? tap : {})} className={active ? 'av av-press' : 'av'} role={is('CheckBox') ? 'checkbox' : is('RadioButton') ? 'radio' : is('Switch') || is('SwitchCompat') ? 'switch' : is('Spinner') ? 'combobox' : active && !is('ViewGroup') ? 'button' : undefined} aria-checked={is('CompoundButton') ? Boolean(n.checked) : undefined} aria-label={is('ImageView') && n.description ? n.description : undefined} tabIndex={active && !design ? 0 : undefined}>{content}</div>
}
function pressable(view, app) {
  const open = () => { if (view.kinds.has('Spinner')) { app.openDropdown(view); return true } return app.tap(view) }
  const local = (event) => { const bounds = event.currentTarget.getBoundingClientRect(); const scale = bounds.width / (view.n.box.w || 1); return [(event.clientX - bounds.left) / scale, (event.clientY - bounds.top) / scale] }
  const touches = Boolean(view.n.on.touch)
  return {
    onClick: (event) => { if (view.n.longDone) { view.n.longDone = false; event.stopPropagation(); return } if (app.focused && !view.kinds.has('EditText')) { app.focus(null) } if (open()) event.stopPropagation() },
    onPointerDown: (event) => { clearTimeout(view.n.longTimer); if (touches) app.touchView(view, 0, ...local(event)); if (event.button === 0) { const own = view; view.n.longTimer = setTimeout(() => { if (app.longPress(own)) own.n.longDone = true }, 500) } },
    onPointerMove: (event) => { if (touches && event.buttons) app.touchView(view, 2, ...local(event)) },
    onPointerUp: (event) => { clearTimeout(view.n.longTimer); if (touches) app.touchView(view, 1, ...local(event)) },
    onPointerLeave: () => clearTimeout(view.n.longTimer),
    onContextMenu: (event) => { event.preventDefault(); clearTimeout(view.n.longTimer); if (app.longPress(view)) event.stopPropagation() },
    onKeyDown: (event) => { if ((event.key === 'Enter' || event.key === ' ') && event.target === event.currentTarget) { event.preventDefault(); event.stopPropagation(); open() } },
  }
}
function Scroller({ view, common, design, children, tap }) {
  const { n } = view
  const ref = useRef(null)
  useLayoutEffect(() => { const element = ref.current; if (n.scrollTo !== undefined) { element.scrollTo({ top: n.scrollTo }); n.scrollTo = undefined } if (n.scrollRow !== undefined) { const row = n.children[n.scrollRow]; if (row?.n.box) element.scrollTo({ top: row.n.box.y }); n.scrollRow = undefined } })
  return <div {...common} {...tap} ref={ref} className={`av ${n.horizontalList || view.kinds.has('HorizontalScrollView') ? 'av-scroll-x' : 'av-scroll'} ${design ? 'av-still' : ''}`}>{children}</div>
}

function BarContent({ app, design, title, subtitle, color, menu, up, icon }) {
  const items = (menu?.n.items || []).filter((item) => item.n.visible)
  const direct = items.filter((item) => /always|ifRoom/.test(item.n.show)).slice(0, 4)
  const rest = items.filter((item) => !direct.includes(item))
  const css = cssOf(color)
  const more = () => { app.popup = { n: { menu: { n: { items: rest } }, options: true } }; app.changed(); app.refresh() }
  return <span className="av-bar" style={{ color: css }}>{(up || icon) && <button type="button" aria-label="W górę" className="av-up" onClick={() => !design && app.navigateUp()}>{icon ? <span className="av-compound" style={{ width: 24, height: 24 }}><Drawable drawable={icon} tint={color} /></span> : <svg viewBox="0 0 24 24"><path fill={css} d="M20 11H7.800l5.600-5.600L12 4l-8 8 8 8 1.400-1.400L7.800 13H20z" /></svg>}</button>}<span className="av-bar-title"><b>{title}</b>{subtitle && <small>{subtitle}</small>}</span>{direct.map((item, index) => <button type="button" key={index} title={item.n.title} disabled={!item.n.enabled} onClick={() => app.pickMenu(item)}>{item.n.icon ? <span className="av-compound" style={{ width: 24, height: 24 }}><Drawable drawable={item.n.icon} tint={color} /></span> : item.n.title.toUpperCase()}</button>)}{rest.length > 0 && <button type="button" aria-label="Więcej opcji" onClick={more}>⋮</button>}</span>
}

// Układ ekranu w projektancie i emulatorze: pasek stanu, pasek aplikacji, treść i pasek gestów.
export function Screen({ app, design = false, pathFor, time, children }) {
  const { width, height } = app.device
  const { top, res } = app
  const bar = app.barHeight()
  const surface = cssOf(res.color(res.theme.windowBackground || '?attr/colorSurface') ?? res.color('?attr/colorSurface'))
  const ink = cssOf(res.color('?attr/colorOnSurface'))
  const room = top?.view ? app.layoutScreen() : null
  const statusBar = top?.statusBar !== undefined ? cssOf(top.statusBar) : !res.material3 ? cssOf(res.color('?attr/colorPrimaryDark')) : surface
  return <div className={`av-screen ${app.dark ? 'av-dark' : ''}`} style={{ width, height, background: surface, color: ink }}>
    <div className="av-status" style={{ background: statusBar, color: res.material3 && top?.statusBar === undefined ? ink : '#fff' }}><span>{time}</span><span>▾ ◢ ▮</span></div>
    {bar > 0 && <div className="av-appbar" style={{ background: top.barColor !== undefined && top.barColor !== null ? cssOf(top.barColor) : res.material3 ? surface : cssOf(res.color('?attr/colorPrimary')) }}><BarContent app={app} design={design} title={design ? res.values.string.get('app_name') || 'Moja aplikacja' : top.title} subtitle={top.subtitle} color={res.material3 ? res.color('?attr/colorOnSurface') : res.color('?attr/colorOnPrimary')} menu={top.menu} up={top.up || Boolean(top.entry?.parent)} /></div>}
    <div className="av-content" style={{ top: 24 + bar, height: room?.height ?? height - 48 - bar }}>{top?.view && <ViewNode view={top.view} app={app} design={design} pathFor={pathFor} />}</div>
    {children}
    <div className="av-gesture"><i style={{ background: ink }} /></div>
  </div>
}

function Dialog({ dialog, app }) {
  const { options, buttons } = dialog.n
  const { res } = app
  const width = Math.min(app.device.width - 48, 400)
  const { view } = options
  const height = useMemo(() => { if (!view) return 0; app.engine.measure(view, { mode: view.n.lp.w === -2 ? 1 : 2, size: width - 48 }, { mode: 1, size: app.device.height * 0.6 }); app.engine.place(view, 0, 0, view.n.mw, view.n.mh); return view.n.mh }, [app, view, width, app.version]) // eslint-disable-line react-hooks/exhaustive-deps -- wersja oznacza zmianę widoków
  const color = cssOf(res.color('?attr/colorOnSurface'))
  const action = (key) => { const button = buttons[key]; return button && button.n.visibility !== 'gone' && <button type="button" disabled={!button.n.enabled} style={{ color: cssOf(button.n.textColor) }} onClick={() => app.tap(button)}>{button.n.text}</button> }
  return <div className="av-scrim" onClick={(event) => { if (event.target === event.currentTarget) app.outside(dialog) }}><div className="av-dialog" role="alertdialog" aria-label={options.title || 'Okno dialogowe'} style={{ width, background: cssOf(res.color('?attr/colorSurfaceContainerHigh')), color }}>
    {options.picker ? <>{options.picker.kinds.has('DatePicker') ? <DateGrid picker={options.picker} app={app} /> : <TimeWheel picker={options.picker} app={app} />}<footer><button type="button" style={{ color: cssOf(res.color('?attr/colorPrimary')) }} onClick={() => app.outside(dialog)}>Cancel</button><button type="button" style={{ color: cssOf(res.color('?attr/colorPrimary')) }} onClick={() => app.confirmPicker(dialog)}>OK</button></footer></> : <>
      {(options.title || options.icon) && <h3>{options.icon && <span className="av-compound" style={{ width: 24, height: 24 }}><Drawable drawable={options.icon} tint={res.color('?attr/colorPrimary')} /></span>}{options.title}</h3>}
      {options.message && <p style={{ color: cssOf(res.color('?attr/colorOnSurfaceVariant')) }}>{options.message}</p>}
      {options.items && <ul>{options.items.list.map((text, index) => <li key={index}><button type="button" onClick={() => app.pickDialogItem(dialog, index)}>{options.items.kind !== 'plain' && <i className={options.items.kind === 'single' ? 'av-round' : ''} style={{ borderColor: cssOf(res.color('?attr/colorPrimary')), background: options.items.checked.has(index) ? cssOf(res.color('?attr/colorPrimary')) : 'none' }} />}{text}</button></li>)}</ul>}
      {view && <div className="av-dialog-view" style={{ height }}><ViewNode view={view} app={app} /></div>}
      <footer>{action('neutral')}<span />{action('negative')}{action('positive')}</footer></>}
  </div></div>
}
function Menu({ popup, app }) {
  const { anchor } = popup.n
  let place = { right: 8, top: 32 }
  if (anchor) { let x = 0; let y = 24 + app.barHeight(); for (let current = anchor; current; current = current.n.parent) { x += current.n.box?.x || 0; y += current.n.box?.y || 0 } place = { left: Math.min(x, app.device.width - 200), top: Math.min(y + (anchor.n.box?.h || 0), app.device.height - 200) } }
  return <div className="av-layer" onClick={() => app.back()}><div className="av-menu" role="menu" style={{ ...place, background: cssOf(app.res.color('?attr/colorSurfaceContainer')), color: cssOf(app.res.color('?attr/colorOnSurface')) }} onClick={(event) => event.stopPropagation()}>{popup.n.menu.n.header && <b>{popup.n.menu.n.header}</b>}{popup.n.menu.n.items.filter((item) => item.n.visible).map((item, index) => <button type="button" role="menuitem" key={index} disabled={!item.n.enabled} onClick={() => app.pickMenu(item, popup)}>{item.n.title}{item.n.checkable && <i>{item.n.checked ? '☑' : '☐'}</i>}{item.n.sub && <i>▸</i>}</button>)}</div></div>
}
function Dropdown({ app }) {
  const { view, rows } = app.dropdown
  let x = 0; let y = 24 + app.barHeight()
  for (let current = view; current; current = current.n.parent) { x += current.n.box?.x || 0; y += current.n.box?.y || 0 }
  const width = Math.max(view.n.box.w, 160)
  let total = 0
  const placed = rows.map((row) => { app.engine.measure(row, { mode: 2, size: width }, row.n.lp?.h > 0 ? { mode: 2, size: row.n.lp.h } : { mode: 0, size: 0 }); app.engine.place(row, 0, 0, width, row.n.mh); const top = total; total += row.n.mh; return [row, top] })
  const height = Math.min(total, app.device.height - 120)
  return <div className="av-layer" onClick={() => app.back()}><div className="av-menu av-dropdown" role="listbox" style={{ left: Math.max(8, Math.min(x, app.device.width - width - 8)), top: Math.max(32, Math.min(y, app.device.height - height - 40)), width, height, background: cssOf(app.res.color('?attr/colorSurfaceContainer')) }} onClick={(event) => event.stopPropagation()}>{placed.map(([row, top], index) => <button type="button" role="option" aria-selected={index === view.n.selected} key={index} aria-label={row.n.text || undefined} style={{ top, height: row.n.mh, background: index === view.n.selected ? cssOf(app.res.color('?attr/colorSecondaryContainer')) : undefined }} onClick={() => app.select(view, index)}><ViewNode view={row} app={app} design /></button>)}</div></div>
}

export function Emulator({ app, scale, name, onRestart }) {
  const [, redraw] = useState(0)
  useEffect(() => { const timer = setInterval(() => redraw((value) => value + 1), 20000); return () => clearInterval(timer) }, [])
  const { width, height } = app.device
  const time = new Date(app.now()).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })
  const dead = app.state !== 'running' || app.away
  return <div className="av-phone" style={{ width: (width + 20) * scale, height: (height + 20) * scale }}><div className="av-frame" style={{ width: width + 20, height: height + 20, transform: `scale(${scale})` }}>
    {dead ? <div className="av-screen av-home" style={{ width, height }}><div className="av-status"><span>{time}</span><span>▾ ◢ ▮</span></div><button type="button" onClick={() => app.away ? app.reopen() : onRestart()}><i>🤖</i>{name}</button>
      {app.state === 'crashed' && <div className="av-scrim"><div className="av-dialog av-system" role="alertdialog" aria-label="Aplikacja przestała działać"><h3>{name} przestaje działać</h3><p>{app.failure?.text}</p><ul><li><button type="button" onClick={onRestart}>Otwórz aplikację ponownie</button></li></ul></div></div>}</div>
      : <Screen app={app} time={time}>
        {app.snack && <div className="av-snack" role="status"><span>{app.snack.text}</span>{app.snack.action && <button type="button" onClick={() => app.snackAction()}>{app.snack.action.label}</button>}</div>}
        {app.dropdown && <Dropdown app={app} />}
        {app.popup && <Menu popup={app.popup} app={app} />}
        {app.dialogs.map((dialog, index) => <Dialog key={index} dialog={dialog} app={app} />)}
        {app.toasts[0] && <div className="av-toast" role="status" key={app.toasts[0].id}><i>🤖</i>{app.toasts[0].text}</div>}
        {app.external && <div className="av-external"><h3>{app.external.name}</h3><p>{app.external.text}</p><small>W emulatorze kursu widać tylko przekazane dane.</small><button type="button" onClick={() => app.back()}>Wróć do aplikacji</button></div>}
        {app.anr && <div className="av-scrim"><div className="av-dialog av-system" role="alertdialog" aria-label="Aplikacja nie odpowiada"><h3>{name} nie odpowiada</h3><ul><li><button type="button" onClick={() => app.exit()}>Zamknij aplikację</button></li><li><button type="button" onClick={() => app.waitMore()}>Czekaj</button></li></ul></div></div>}
      </Screen>}
  </div></div>
}
