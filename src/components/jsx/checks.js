// Warunki zaliczenia zadań Bootstrap (klasy na elementach) i React (zachowanie działającego komponentu).
import React from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import { LIMIT } from './compile.js'

export { bootstrapRequirements } from './bootstrapChecks.js'

const wait = { logs: [] }
export const captureLog = (values) => wait.logs.push(values.map(String).join(' '))
const words = (text) => String(text || '').replace(/\s+/g, ' ').trim()

// Jeden obrót pętli zdarzeń. MessageChannel działa bez opóźnień także w karcie w tle.
const tick = () => new Promise((resolve) => { const { port1, port2 } = new MessageChannel(); port1.onmessage = () => { port1.close(); resolve() }; port2.postMessage(0) })

// Komponent zamontowany poza stroną, z pomocnikami do klikania i wpisywania tekstu.
function mount(Component, lab) {
  const container = document.createElement('div')
  let failure = null
  let root = null
  const render = () => {
    root = createRoot(container, { onUncaughtError: (error) => { failure ||= error }, onCaughtError: (error) => { failure ||= error } })
    flushSync(() => root.render(React.createElement(Component)))
    if (failure) { root.unmount(); throw failure }
  }
  render()
  const need = (element, what) => { if (!element) throw new Error(what); return element }
  const act = (action) => { flushSync(action); if (failure) throw failure }
  const ui = {
    container, logs: wait.logs, lab,
    // Serwer odpowiada na wszystkie czekające żądania, a strona się odświeża. Z numerem błędu serwer odmawia.
    async answer(failWith = 0) {
      for (let quiet = 0, round = 0; quiet < 2 && round < 30; round += 1) {
        if (lab.pending.length) quiet = 0; else quiet += 1
        lab.failure = failWith
        lab.pending.splice(0).forEach((call) => call.send())
        lab.failure = 0
        for (let step = 0; step < 4; step += 1) await tick()
        if (failure) throw failure
      }
    },
    // Odświeżenie strony: komponent startuje od nowa, a localStorage zostaje.
    refresh() { root.unmount(); lab.reset({ keep: true }); render() },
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
export async function reactRequirements(checks, Component, code, lab) {
  const list = []
  let stuck = false
  for (const [label, test] of checks) {
    if (stuck) { list.push({ label, ok: false, message: '' }); continue }
    let ui
    wait.logs = []
    lab.reset()
    try {
      ui = mount(Component, lab)
      const result = await test(ui, code)
      list.push({ label, ok: result === true, message: typeof result === 'string' ? result : '' })
    } catch (error) { stuck = error.message === LIMIT; list.push({ label, ok: false, message: error.message }) } finally { ui?.unmount() }
  }
  return list
}
