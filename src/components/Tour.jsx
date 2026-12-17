// Przewodnik po stronie: przyciemnia ekran, podświetla jeden element i opisuje go w dymku obok.
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useModal } from './WorkspaceComponents.jsx'
import { clamp, placeCard, STEPS } from './tourSteps.js'
import './tour.css'

export default function Tour({ index, go, close }) {
  const step = STEPS[index]
  const first = index === 0
  const last = index === STEPS.length - 1
  const panel = useModal()
  const main = useRef(null)
  const [layout, setLayout] = useState(null)

  // Animacje przewijania przesuwałyby podświetlane elementy, więc na czas przewodnika stoją.
  useLayoutEffect(() => { const root = document.documentElement; root.dataset.tour = ''; return () => { delete root.dataset.tour } }, [])
  useEffect(() => { main.current?.focus({ preventScroll: true }) }, [index])
  useEffect(() => {
    let frame = 0
    let found = null
    let before = ''
    // Zadanie wczytuje się chwilę, a układ strony może się zmienić, dlatego położenie śledzimy na bieżąco.
    const follow = () => {
      frame = requestAnimationFrame(follow)
      const element = step.target ? document.querySelector(step.target) : null
      if (element && element !== found) {
        found = element
        const { top, height } = element.getBoundingClientRect()
        // Wysoki element zaczyna się tuż pod górną krawędzią, niski staje w górnej części ekranu.
        // Na telefonie pasek kursu jest przyklejony u góry i nie może zasłaniać elementu.
        const bar = document.querySelector('.workspace-bar')?.offsetHeight || 0
        const room = height > window.innerHeight * 0.45 ? bar + 18 : (window.innerHeight - height) * 0.3
        window.scrollTo({ top: window.scrollY + top - room, behavior: 'instant' })
      }
      const card = panel.current
      if (!card) return
      const screen = { width: document.documentElement.clientWidth, height: window.innerHeight }
      let box = null
      if (element) {
        const rect = element.getBoundingClientRect()
        const left = clamp(rect.left - 6, 4, screen.width)
        const top = clamp(rect.top - 6, 4, screen.height)
        box = { left, top, width: Math.min(rect.right + 6, screen.width - 4) - left, height: Math.min(rect.bottom + 6, screen.height - 4) - top }
        if (box.width < 8 || box.height < 8) box = null
      }
      const next = { box, card: placeCard(box, { width: card.offsetWidth, height: card.offsetHeight }, screen) }
      const key = JSON.stringify(next)
      if (key !== before) { before = key; setLayout(next) }
    }
    if (!step.target) window.scrollTo({ top: 0, behavior: 'instant' })
    follow()
    return () => cancelAnimationFrame(frame)
  }, [step, panel])

  const keys = useRef(null)
  keys.current = (event) => {
    const command = event.ctrlKey || event.metaKey || event.altKey
    const run = event.key === 'Escape' ? close : command ? null : event.key === 'ArrowRight' && !last ? () => go(index + 1) : event.key === 'ArrowLeft' && !first ? () => go(index - 1) : null
    // Skróty strony, np. Ctrl+K, nie mogą otwierać okien pod przewodnikiem.
    if (run || (command && event.key?.toLowerCase() === 'k')) { event.preventDefault(); event.stopPropagation() }
    run?.()
  }
  useEffect(() => { const listen = (event) => keys.current(event); document.addEventListener('keydown', listen, true); return () => document.removeEventListener('keydown', listen, true) }, [])

  return <div className="tour">
    <div className={`tour-light ${layout?.box ? '' : 'tour-dark'}`} style={layout?.box || undefined} aria-hidden="true" />
    <section ref={panel} className={`tour-card ${layout ? '' : 'tour-waiting'}`} style={layout?.card} role="dialog" aria-modal="true" aria-labelledby="tour-title" aria-describedby="tour-text">
      <div aria-live="polite"><h2 id="tour-title">{step.title}</h2><p id="tour-text">{step.text}</p></div>
      {!first && !last && <div className="tour-progress"><progress max={STEPS.length - 2} value={index} aria-label="Postęp przewodnika" /><small>{index} z {STEPS.length - 2}</small></div>}
      <footer>{!last && <button type="button" className="tour-skip" onClick={close}>{first ? 'Nie teraz' : 'Zakończ'}</button>}
        {!first && <button type="button" onClick={() => go(index - 1)}>Wstecz</button>}
        <button type="button" ref={main} className="tour-next" onClick={() => last ? close() : go(index + 1)}>{first ? 'Oprowadź mnie' : last ? 'Zacznij naukę' : 'Dalej'}</button></footer>
    </section></div>
}
