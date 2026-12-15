// Warunki zaliczenia zadań Bootstrap (klasy na elementach) i React (zachowanie działającego komponentu).
import React from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { LIMIT } from './compile.js'

export { bootstrapRequirements } from './bootstrapChecks.js'

const wait = { quiet: false, logs: [] }
export const isChecking = () => wait.quiet
export const captureLog = (values) => wait.logs.push(values.map(String).join(' '))
const words = (text) => String(text || '').replace(/\s+/g, ' ').trim()

// Komponent zamontowany poza stroną, z pomocnikami do klikania i wpisywania tekstu.
function mount(Component) {
  const container = document.createElement('div')
  let failure = null
  const root = createRoot(container, { onUncaughtError: (error) => { failure ||= error }, onCaughtError: (error) => { failure ||= error } })
  flushSync(() => root.render(React.createElement(Component)))
  if (failure) { root.unmount(); throw failure }
  const need = (element, what) => { if (!element) throw new Error(what); return element }
  const act = (action) => { flushSync(action); if (failure) throw failure }
  const ui = {
    container, logs: wait.logs,
    all: (selector) => [...container.querySelectorAll(selector)],
    one: (selector) => need(container.querySelector(selector), `Na stronie nie ma elementu ${selector}.`),
    text: (element = container) => words(element.textContent),
    button: (pattern, inside = container) => need([...inside.querySelectorAll('button, input[type=submit]')].find((entry) => pattern.test(words(entry.textContent || entry.value))), 'Nie znaleziono potrzebnego przycisku.'),
    click(element) { act(() => need(element, 'Nie znaleziono elementu do kliknięcia.').click()) },
    type(element, value) {
      const field = need(element, 'Nie znaleziono pola tekstowego.')
      const prototype = field.localName === 'textarea' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype
      act(() => { Object.getOwnPropertyDescriptor(prototype, 'value').set.call(field, value); field.dispatchEvent(new Event('input', { bubbles: true })) })
    },
    choose(element, value) {
      const field = need(element, 'Nie znaleziono listy wyboru.')
      const option = need([...field.options || []].find((entry) => entry.value === value || words(entry.text) === value), `Lista nie ma opcji „${value}”.`)
      act(() => { Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(field, option.value); field.dispatchEvent(new Event('change', { bubbles: true })) })
    },
    submit(form = ui.one('form')) {
      const event = new Event('submit', { bubbles: true, cancelable: true })
      act(() => form.dispatchEvent(event))
      return event.defaultPrevented
    },
    state: (element) => element.outerHTML + [...element.querySelectorAll('input')].map((entry) => entry.checked),
    unmount: () => root.unmount(),
  }
  return ui
}

// Każdy warunek dostaje świeżo uruchomiony komponent. Wynik: true, false albo komunikat dla ucznia.
export function reactRequirements(checks, Component, code) {
  wait.quiet = true
  try {
    let stuck = false
    return checks.map(([label, test]) => {
      if (stuck) return { label, ok: false, message: '' }
      let ui
      wait.logs = []
      try {
        ui = mount(Component)
        const result = test(ui, code)
        return { label, ok: result === true, message: typeof result === 'string' ? result : '' }
      } catch (error) { stuck = error.message === LIMIT; return { label, ok: false, message: error.message } } finally { ui?.unmount() }
    })
  } finally { wait.quiet = false }
}
