// Ekran telefonu z uruchomioną aplikacją .NET MAUI.
import React, { useState, useSyncExternalStore } from 'react'
import { dbl, raw, UiObject, unwrap } from '../wpf/studio/wpfCore.js'

const IMAGES = new Set(['pytanie', ...[1, 2, 3, 4, 5, 6].map((n) => `kostka${n}`), ...[1, 2, 3, 4].map((n) => `kot${n}`), ...['kwiat', 'zwierze', 'auto'].flatMap((name) => [1, 2, 3].map((n) => `${name}${n}`))])
export const imageUrl = (source) => { const name = String(source || ''); if (/^(https?|data):/.test(name)) return name; const base = name.split(/[\\/]/).pop().replace(/\.\w+$/, ''); return IMAGES.has(base) ? `/inf04/${base}.svg` : null }

const css = (value) => value?.f?.css
const nameOf = (value) => value?.name ?? value
const size = (ui, name) => { const value = raw(ui.value(name)); return value >= 0 ? value : undefined }
const edges = (value) => value?.f ? ['Top', 'Right', 'Bottom', 'Left'].map((side) => `${raw(value.f[side])}px`).join(' ') : undefined
const ALIGN = { Start: 'start', Center: 'center', End: 'end', Fill: 'stretch', StartAndExpand: 'start', CenterAndExpand: 'center', EndAndExpand: 'end', FillAndExpand: 'stretch' }
const TEXT_ALIGN = { Start: 'left', Center: 'center', End: 'right' }

function boxStyle(ui) {
  const style = { margin: edges(ui.value('Margin')), opacity: raw(ui.value('Opacity')), justifySelf: ALIGN[nameOf(ui.value('HorizontalOptions'))], alignSelf: ALIGN[nameOf(ui.value('VerticalOptions'))], width: size(ui, 'WidthRequest'), height: size(ui, 'HeightRequest') }
  if (ui.info.props.Padding && ui.has('Padding')) style.padding = edges(ui.value('Padding'))
  for (const [name, target] of [['MinimumWidthRequest', 'minWidth'], ['MinimumHeightRequest', 'minHeight'], ['MaximumWidthRequest', 'maxWidth'], ['MaximumHeightRequest', 'maxHeight']]) if (ui.has(name)) style[target] = raw(ui.value(name))
  const background = css(ui.value('BackgroundColor')) ?? css(ui.value('Background'))
  if (background) style.background = background
  const turn = [ui.has('Rotation') && `rotate(${raw(ui.value('Rotation'))}deg)`, ui.has('Scale') && `scale(${raw(ui.value('Scale'))})`, (ui.has('TranslationX') || ui.has('TranslationY')) && `translate(${raw(ui.value('TranslationX'))}px, ${raw(ui.value('TranslationY'))}px)`].filter(Boolean)
  if (turn.length) style.transform = turn.join(' ')
  if (ui.animation) style.transition = `opacity ${ui.animation}ms, transform ${ui.animation}ms`
  return style
}
function textStyle(ui) {
  const attributes = String(nameOf(ui.value('FontAttributes')) ?? '')
  const decoration = { Underline: 'underline', Strikethrough: 'line-through' }[nameOf(ui.info.props.TextDecorations && ui.value('TextDecorations'))]
  return { color: css(ui.value('TextColor')), fontSize: raw(ui.value('FontSize')), fontFamily: ui.value('FontFamily') || undefined, fontWeight: /Bold/.test(attributes) ? 700 : undefined, fontStyle: /Italic/.test(attributes) ? 'italic' : undefined, letterSpacing: ui.has('CharacterSpacing') ? raw(ui.value('CharacterSpacing')) : undefined, textDecoration: decoration }
}
const track = (list) => list?.length ? list.map((entry) => { const length = entry.value(entry.type === 'RowDefinition' ? 'Height' : 'Width'); return !length?.f || length.f.unit === 'Star' ? `minmax(0, ${length?.f.value ?? 1}fr)` : length.f.unit === 'Auto' ? 'auto' : `${length.f.value}px` }).join(' ') : 'minmax(0, 1fr)'

function Picture({ ui, style, className, ...rest }) {
  const source = ui.value('Source')
  const url = imageUrl(source)
  const fit = { AspectFit: 'contain', AspectFill: 'cover', Fill: 'fill', Center: 'none' }[nameOf(ui.value('Aspect'))]
  if (!url) return <div {...rest} className={`${className} mv-image-missing`} style={style}>{source ? <>Brak obrazu<br />{source}</> : 'Image bez Source'}</div>
  return <img {...rest} className={className} alt={String(source)} src={url} style={{ ...style, objectFit: fit }} draggable="false" />
}

function Items({ rt, ui, common, style }) {
  const items = rt.itemsOf(ui)
  const [head, foot] = ['Header', 'Footer'].map((name) => ui.value(name))
  return <div {...common} className="mv-list" style={style} role="list">
    {head && <div className="mv-list-note">{head}</div>}
    {!items.length && ui.info.props.EmptyView && ui.value('EmptyView') && <div className="mv-list-note">{ui.value('EmptyView')}</div>}
    {items.map((item, index) => { const view = rt.itemView(ui, item); return <div key={index} role="listitem" tabIndex={0} className={`mv-item ${ui.selected.includes(index) ? 'mv-item-selected' : ''} ${ui.type === 'MauiListView' && nameOf(ui.value('SeparatorVisibility')) !== 'None' ? 'mv-item-line' : ''}`} style={ui.has('RowHeight') ? { height: raw(ui.value('RowHeight')) } : undefined} onClick={() => { rt.pick(ui, index); rt.flush() }} onKeyDown={(event) => { if (event.key === 'Enter') { rt.pick(ui, index); rt.flush() } }}>{view ? <El rt={rt} ui={view.value('Content') ? unwrap(view.value('Content')) : view} /> : rt.itemText(ui, item)}</div> })}
    {foot && <div className="mv-list-note">{foot}</div>}
  </div>
}

function PickerView({ rt, ui, common, style }) {
  const [open, setOpen] = useState(false)
  const items = rt.itemsOf(ui)
  const chosen = ui.selected.length ? items[ui.selected[0]] : null
  return <>
    <button {...common} type="button" className="mv-entry mv-picker" style={style} disabled={ui.value('IsEnabled') === false} onClick={() => setOpen(true)}>{chosen === null ? <span className="mv-placeholder">{ui.value('Title') || ' '}</span> : rt.itemText(ui, chosen)}</button>
    {open && <div className="mv-dialog-layer" onClick={() => setOpen(false)}><div className="mv-dialog" role="listbox" aria-label={ui.value('Title') || 'Lista wyboru'} onClick={(event) => event.stopPropagation()}>{ui.value('Title') && <strong>{ui.value('Title')}</strong>}<div className="mv-options">{items.map((item, index) => <button type="button" role="option" aria-selected={ui.selected.includes(index)} key={index} onClick={() => { setOpen(false); rt.pick(ui, index); rt.flush() }}>{rt.itemText(ui, item)}</button>)}</div></div></div>}
  </>
}

function El({ rt, ui }) {
  if (!ui || (ui.info.props.IsVisible && ui.value('IsVisible') === false)) return null
  const enabled = ui.value('IsEnabled') !== false
  const style = ui.info.chain.includes('MauiView') ? boxStyle(ui) : {}
  const taps = ui.gestures?.a.length > 0
  const common = { ref: (element) => { if (element) rt.elements.set(ui.id, element); else rt.elements.delete(ui.id) } }
  if (taps) { common.role = 'button'; common.tabIndex = 0; common.onClick = () => { rt.tap(ui); rt.flush() }; common.onDoubleClick = () => { rt.tap(ui, 2); rt.flush() }; common.onKeyDown = (event) => { if (event.target === event.currentTarget && event.key === 'Enter') { rt.tap(ui); rt.flush() } }; style.cursor = 'pointer' }
  const change = (name, value) => { ui.set(name, value, 'user'); rt.flush() }
  const children = () => ui.children.a.map((item) => <El key={unwrap(item).id} rt={rt} ui={unwrap(item)} />)
  const child = (name = 'Content') => { const value = unwrap(ui.value(name)); return value instanceof UiObject ? <El rt={rt} ui={value} /> : value ? rt.text(value) : null }
  const border = (color, width) => css(color) ? { border: `${width || 1}px solid ${css(color)}` } : {}
  const gap = (name) => ui.has(name) ? raw(ui.value(name)) : 0

  switch (ui.type) {
    case 'MauiVerticalStackLayout': case 'MauiHorizontalStackLayout': case 'MauiStackLayout': {
      const horizontal = ui.type === 'MauiHorizontalStackLayout' || (ui.type === 'MauiStackLayout' && nameOf(ui.value('Orientation')) === 'Horizontal')
      return <div {...common} className={horizontal ? 'mv-h' : 'mv-v'} style={{ ...style, gap: gap('Spacing') }}>{children()}</div>
    }
    case 'MauiFlexLayout': return <div {...common} className="mv-flex" style={{ ...style, flexWrap: nameOf(ui.value('Wrap')) === 'Wrap' ? 'wrap' : 'nowrap', flexDirection: { Column: 'column', Row: 'row', RowReverse: 'row-reverse', ColumnReverse: 'column-reverse' }[nameOf(ui.value('Direction'))], justifyContent: nameOf(ui.value('JustifyContent')).replace(/(.)([A-Z])/g, '$1-$2').toLowerCase(), alignItems: nameOf(ui.value('AlignItems')).toLowerCase() }}>{children()}</div>
    case 'MauiGrid': case 'MauiAbsoluteLayout': {
      const [rows, columns] = ['RowDefinitions', 'ColumnDefinitions'].map((name) => ui.props.get(name)?.a || [])
      const place = (item, name, count) => { const at = Math.min(raw(item.props.get(`Grid.${name}`) ?? 0), Math.max(0, count - 1)); return `${at + 1} / span ${Math.max(1, Math.min(raw(item.props.get(`Grid.${name}Span`) ?? 1), Math.max(1, count) - at))}` }
      return <div {...common} className="mv-grid" style={{ ...style, gridTemplateRows: track(rows), gridTemplateColumns: track(columns), rowGap: gap('RowSpacing'), columnGap: gap('ColumnSpacing') }}>{ui.children.a.map((entry) => { const item = unwrap(entry); return <div className="mv-cell" key={item.id} style={{ gridRow: place(item, 'Row', rows.length), gridColumn: place(item, 'Column', columns.length) }}><El rt={rt} ui={item} /></div> })}</div>
    }
    case 'MauiScrollView': return <div {...common} className="mv-scroll" style={style}>{child()}</div>
    case 'MauiContentView': return <div {...common} className="mv-box" style={style}>{child()}</div>
    case 'MauiBorder': return <div {...common} className="mv-box" style={{ ...style, ...(css(ui.value('Stroke')) ? border(ui.value('Stroke'), raw(ui.value('StrokeThickness'))) : {}), borderRadius: Number(/RoundRectangle\s+([\d.]+)/.exec(ui.value('StrokeShape'))?.[1]) || undefined }}>{child()}</div>
    case 'MauiFrame': return <div {...common} className="mv-box mv-frame" style={{ ...style, ...border(ui.value('BorderColor'), 1), borderRadius: ui.has('CornerRadius') ? raw(ui.value('CornerRadius')) : undefined }}>{child()}</div>
    case 'MauiBoxView': return <div {...common} className="mv-boxview" style={{ ...style, background: css(ui.value('Color')) ?? style.background, borderRadius: ui.has('CornerRadius') ? raw(ui.value('CornerRadius').f.TopLeft) : undefined }} />
    case 'MauiLabel': { const wrap = nameOf(ui.value('LineBreakMode')); return <div {...common} className="mv-label" style={{ ...style, ...textStyle(ui), textAlign: TEXT_ALIGN[nameOf(ui.value('HorizontalTextAlignment'))], alignContent: ALIGN[nameOf(ui.value('VerticalTextAlignment'))], whiteSpace: wrap === 'WordWrap' || wrap === 'CharacterWrap' ? 'pre-wrap' : 'pre', textOverflow: /Truncation/.test(wrap) ? 'ellipsis' : undefined }}>{ui.value('Text')}</div> }
    case 'MauiButton': return <button {...common} type="button" className="mv-button" disabled={!enabled} style={{ ...style, ...textStyle(ui), ...border(ui.value('BorderColor'), raw(ui.value('BorderWidth'))), borderRadius: ui.has('CornerRadius') ? raw(ui.value('CornerRadius')) : undefined }} onClick={() => { rt.click(ui); rt.flush() }}>{ui.value('Text')}</button>
    case 'MauiImageButton': return <Picture ui={ui} {...common} className="mv-image" style={{ ...style, cursor: 'pointer', borderRadius: ui.has('CornerRadius') ? raw(ui.value('CornerRadius')) : undefined }} role="button" tabIndex={0} onClick={() => { rt.click(ui); rt.flush() }} onKeyDown={(event) => { if (event.key === 'Enter') { rt.click(ui); rt.flush() } }} />
    case 'MauiImage': return <Picture ui={ui} {...common} className="mv-image" style={style} />
    case 'MauiEntry': case 'MauiSearchBar': return <input {...common} className="mv-entry" style={{ ...style, ...textStyle(ui), textAlign: TEXT_ALIGN[nameOf(ui.value('HorizontalTextAlignment'))] }} type={ui.value('IsPassword') === true ? 'password' : 'text'} inputMode={{ Numeric: 'decimal', Telephone: 'tel', Email: 'email', Url: 'url' }[nameOf(ui.value('Keyboard'))]} autoComplete="off" placeholder={ui.value('Placeholder') || ''} maxLength={raw(ui.value('MaxLength')) || undefined} value={ui.value('Text') ?? ''} disabled={!enabled} readOnly={ui.value('IsReadOnly') === true} onChange={(event) => change('Text', event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') { rt.send(ui, ui.type === 'MauiEntry' ? 'Completed' : 'SearchButtonPressed'); rt.flush() } }} onFocus={() => rt.send(ui, 'Focused')} onBlur={() => rt.send(ui, 'Unfocused')} />
    case 'MauiEditor': return <textarea {...common} className="mv-entry" rows={3} style={{ ...style, ...textStyle(ui) }} placeholder={ui.value('Placeholder') || ''} value={ui.value('Text') ?? ''} disabled={!enabled} readOnly={ui.value('IsReadOnly') === true} onChange={(event) => change('Text', event.target.value)} />
    case 'MauiSwitch': { const on = ui.value('IsToggled') === true; return <button {...common} type="button" role="switch" aria-checked={on} className={`mv-switch ${on ? 'mv-switch-on' : ''}`} disabled={!enabled} style={{ ...style, background: on && css(ui.value('OnColor')) || undefined }} onClick={() => change('IsToggled', !on)}><i style={{ background: css(ui.value('ThumbColor')) }} /></button> }
    case 'MauiCheckBox': return <input {...common} type="checkbox" className="mv-check" style={{ ...style, accentColor: css(ui.value('Color')) }} checked={ui.value('IsChecked') === true} disabled={!enabled} onChange={(event) => change('IsChecked', event.target.checked)} />
    case 'MauiRadioButton': return <label {...common} className="mv-radio" style={{ ...style, color: css(ui.value('TextColor')) }}><input type="radio" checked={ui.value('IsChecked') === true} disabled={!enabled} onChange={() => change('IsChecked', true)} />{rt.text(ui.value('Content'))}</label>
    case 'MauiSlider': { const [low, high] = [raw(ui.value('Minimum')), raw(ui.value('Maximum'))]; return <input {...common} type="range" className="mv-slider" min={low} max={high} step={(high - low) / 1000 || 0.001} style={{ ...style, accentColor: css(ui.value('MinimumTrackColor')) }} value={raw(ui.value('Value'))} disabled={!enabled} onChange={(event) => change('Value', dbl(Number(event.target.value)))} /> }
    case 'MauiStepper': { const move = (direction) => change('Value', dbl(raw(ui.value('Value')) + direction * raw(ui.value('Increment')))); return <div {...common} className="mv-stepper" style={style}><button type="button" aria-label="Mniej" disabled={!enabled || raw(ui.value('Value')) <= raw(ui.value('Minimum'))} onClick={() => move(-1)}>−</button><button type="button" aria-label="Więcej" disabled={!enabled || raw(ui.value('Value')) >= raw(ui.value('Maximum'))} onClick={() => move(1)}>+</button></div> }
    case 'MauiProgressBar': return <progress {...common} className="mv-progress" style={{ ...style, accentColor: css(ui.value('ProgressColor')) }} max={1} value={raw(ui.value('Progress'))} />
    case 'MauiActivityIndicator': return ui.value('IsRunning') === true ? <div {...common} className="mv-spinner" style={style} /> : null
    case 'MauiDatePicker': { const value = ui.value('Date'); return <input {...common} type="date" className="mv-entry" style={{ ...style, ...textStyle(ui) }} value={value?.f ? new Date(value.f.ms).toISOString().slice(0, 10) : ''} disabled={!enabled} onChange={(event) => change('Date', event.target.value)} /> }
    case 'MauiTimePicker': return <input {...common} type="time" className="mv-entry" style={style} defaultValue={String(ui.value('Time') || '00:00').slice(0, 5)} disabled={!enabled} onChange={(event) => change('Time', event.target.value)} />
    case 'MauiPicker': return <PickerView rt={rt} ui={ui} common={common} style={{ ...style, ...textStyle(ui) }} />
    case 'MauiListView': case 'MauiCollectionView': return <Items rt={rt} ui={ui} common={common} style={style} />
    case 'MauiViewCell': return child('View')
    case 'MauiTextCell': return <div className="mv-textcell"><span style={{ color: css(ui.value('TextColor')) }}>{ui.value('Text')}</span>{ui.value('Detail') && <small style={{ color: css(ui.value('DetailColor')) }}>{ui.value('Detail')}</small>}</div>
    default: return <div {...common} className="mv-image-missing">{ui.unknown || ui.type.replace('Maui', '')}</div>
  }
}

function Dialog({ dialog }) {
  const [text, setText] = useState('')
  const dismiss = dialog.plain ? undefined : dialog.prompt || dialog.options ? null : false
  return <div className="mv-dialog-layer"><form className="mv-dialog" role="alertdialog" aria-label={dialog.title || 'Komunikat'} onSubmit={(event) => { event.preventDefault(); dialog.close(dialog.prompt ? text : dialog.plain ? null : true) }}>
    {dialog.title && <strong>{dialog.title}</strong>}{dialog.text && <p>{dialog.text}</p>}
    {dialog.prompt && <input className="mv-entry" autoFocus value={text} onChange={(event) => setText(event.target.value)} />}
    {dialog.options && <div className="mv-options">{dialog.options.map((option) => <button type="button" key={option} onClick={() => dialog.close(option)}>{option}</button>)}</div>}
    <div className="mv-dialog-buttons">{dialog.cancel && <button type={dialog.plain ? 'submit' : 'button'} autoFocus={Boolean(dialog.plain)} onClick={dialog.plain ? undefined : () => dialog.close(dialog.options ? dialog.cancel : dismiss)}>{dialog.cancel}</button>}{dialog.accept && <button type="submit" autoFocus={!dialog.prompt}>{dialog.accept}</button>}</div>
  </form></div>
}

class ViewBoundary extends React.Component {
  state = { error: null }
  static getDerivedStateFromError(error) { return { error } }
  render() { return this.state.error ? <div className="mv-image-missing">Nie udało się narysować ekranu: {this.state.error.message}</div> : this.props.children }
}

function Screen({ rt }) {
  useSyncExternalStore(rt.subscribe, rt.snapshot)
  const { page } = rt
  if (!page) return <div className="mv-stopped">Aplikacja została zatrzymana</div>
  const content = unwrap(page.value('Content'))
  return <>
    {page.value('Title') && <div className="mv-title">{page.value('Title')}</div>}
    <div className="mv-page" style={{ background: css(page.value('BackgroundColor')) ?? css(page.value('Background')), padding: page.has('Padding') ? edges(page.value('Padding')) : undefined }}>{content instanceof UiObject && <El rt={rt} ui={content} />}</div>
    {rt.dialogs.map((dialog) => <Dialog key={dialog.id} dialog={dialog} />)}
  </>
}

export default function Phone({ rt, token }) {
  return <div className="mv-phone" aria-label="Ekran telefonu"><div className="mv-status" aria-hidden="true"><span>9:41</span><span>▲ ▮</span></div><div className="mv-screen">{rt ? <ViewBoundary key={token}><Screen rt={rt} /></ViewBoundary> : <div className="mv-stopped">Napraw błędy, żeby uruchomić aplikację</div>}</div><div className="mv-home" aria-hidden="true" /></div>
}
