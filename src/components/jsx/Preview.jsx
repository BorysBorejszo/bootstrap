// Podgląd strony w osobnej ramce: własny Bootstrap, własna szerokość ekranu i brak wpływu na wygląd aplikacji.
import React, { memo, useCallback, useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import bootstrap from 'bootstrap/dist/css/bootstrap.css?inline'
import styles from './preview.css?inline'

const PAGE = `<!DOCTYPE html><html lang="pl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><style>${bootstrap}</style><style>${styles}</style></head><body></body></html>`
export const DEVICES = [['auto', 'Dopasuj', 0], ['phone', 'Telefon', 390], ['tablet', 'Tablet', 768], ['desktop', 'Komputer', 1200]]

class Boundary extends React.Component {
  state = { error: null }
  static getDerivedStateFromError(error) { return { error } }
  componentDidCatch(error) { this.props.onError(error) }
  render() { return this.state.error ? null : this.props.children }
}

// memo: console.log w kodzie ucznia odświeża okno konsoli, a to nie może ponownie renderować jego komponentu.
export default memo(function Preview({ Component, device, full, version, onError, onNotice }) {
  const holder = useRef(null)
  const [body, setBody] = useState(null)
  const [size, setSize] = useState({ width: 0, height: 0 })
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setSize({ width: entry.contentRect.width, height: entry.contentRect.height }))
    observer.observe(holder.current)
    return () => observer.disconnect()
  }, [])
  const notice = useRef(onNotice)
  notice.current = onNotice
  const ready = useCallback((event) => {
    const page = event.currentTarget.contentDocument
    if (!page?.body) return
    // Linki i formularze nie mogą przeładować ramki, bo zniknąłby w niej cały podgląd.
    page.addEventListener('click', (click) => {
      const link = click.target.closest?.('a[href]')
      if (!link) return
      const address = link.getAttribute('href')
      if (/^https?:/i.test(address)) { link.target = '_blank'; link.rel = 'noreferrer'; return }
      click.preventDefault()
      if (address.length > 1 && address.startsWith('#')) page.getElementById(address.slice(1))?.scrollIntoView()
    })
    // Pole z value (albo checked) bez onChange nie reaguje na pisanie. React pisze o tym tylko w konsoli przeglądarki i tylko w trybie deweloperskim.
    const frozen = (field) => { const key = Object.keys(field).find((name) => name.startsWith('__reactProps$')); const props = key && field[key]; if (!props || props.onChange || props.readOnly || props.disabled) return ''; return ['checkbox', 'radio'].includes(field.type) ? (props.checked !== undefined ? 'checked' : '') : props.value !== undefined ? 'value' : '' }
    const describe = (field) => field.placeholder || field.name || field.id || (field.type === 'checkbox' ? 'pole wyboru' : 'pole')
    const warn = (field) => { const prop = frozen(field); if (prop) notice.current(`„${describe(field)}” ma ${prop}, ale nie ma onChange, więc nie da się go zmienić. Dodaj onChange, który zapisuje nową wartość w stanie.`) }
    page.addEventListener('beforeinput', (input) => { if (input.target.matches?.('input, textarea')) warn(input.target) })
    page.addEventListener('click', (click) => { if (click.target.matches?.('input[type=checkbox], input[type=radio]')) warn(click.target) })
    page.addEventListener('change', (change) => { if (change.target.matches?.('select')) warn(change.target) })
    page.addEventListener('submit', (submit) => { if (submit.defaultPrevented) return; submit.preventDefault(); notice.current('Formularz przeładowałby teraz stronę. W onSubmit wywołaj event.preventDefault().') })
    setBody(page.body)
  }, [])

  // Osobne drzewo Reacta: tryb ścisły aplikacji uruchamiałby efekty ucznia dwa razy, a w konsoli byłyby podwójne żądania.
  useEffect(() => {
    if (!body || !Component) return undefined
    const page = body.ownerDocument.createElement('div')
    page.className = full ? 'lab-page lab-page-full' : 'lab-page'
    body.replaceChildren(page)
    const root = createRoot(page)
    root.render(<Boundary onError={onError}><Component /></Boundary>)
    return () => { setTimeout(() => root.unmount()) }
  }, [body, Component, version, full, onError])
  const target = DEVICES.find(([id]) => id === device)?.[2] || 0
  const scale = target && size.width ? Math.min(1, size.width / target) : 1
  const width = target || '100%'
  return <div className="lab-preview-holder" ref={holder}>
    <iframe className={target && scale === 1 ? 'lab-preview-device' : ''} title="Podgląd strony" srcDoc={PAGE} onLoad={ready} style={{ width, height: target ? size.height / scale || '100%' : '100%', transform: scale < 1 ? `scale(${scale})` : undefined }} />
  </div>
})
