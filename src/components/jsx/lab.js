// Zaplecze ćwiczeń React: udawany serwer pod /api, pamięć przeglądarki oddzielona od postępu i podstrony w stylu React Router.
import React from 'react'

const DATA = {
  ksiazki: [
    { id: 1, tytul: 'Solaris', autor: 'Stanisław Lem', rok: 1961, dostepna: true },
    { id: 2, tytul: 'Lalka', autor: 'Bolesław Prus', rok: 1890, dostepna: false },
    { id: 3, tytul: 'Hobbit', autor: 'J.R.R. Tolkien', rok: 1937, dostepna: true },
    { id: 4, tytul: 'Cyberiada', autor: 'Stanisław Lem', rok: 1965, dostepna: true },
  ],
  filmy: [
    { id: 1, tytul: 'Nocny pociąg', gatunek: 'kryminał', cena: 12, wypozyczony: false },
    { id: 2, tytul: 'Wyprawa na biegun', gatunek: 'przygodowy', cena: 9, wypozyczony: true },
    { id: 3, tytul: 'Kot w kosmosie', gatunek: 'komedia', cena: 8, wypozyczony: false },
    { id: 4, tytul: 'Zagadka latarni', gatunek: 'kryminał', cena: 10, wypozyczony: false },
  ],
}
const copy = (value) => JSON.parse(JSON.stringify(value))
const json = (value, status = 200) => new Response(status === 204 ? null : JSON.stringify(value), { status, headers: { 'Content-Type': 'application/json' } })

class Memory {
  constructor(load = () => ({}), save = () => {}) { this.load = load; this.save = save }
  getItem(key) { return this.load()[key] ?? null }
  setItem(key, value) { this.save({ ...this.load(), [key]: String(value) }) }
  removeItem(key) { const next = { ...this.load() }; delete next[key]; this.save(next) }
  clear() { this.save({}) }
  key(index) { return Object.keys(this.load())[index] ?? null }
  get length() { return Object.keys(this.load()).length }
}
const temporary = () => { let data = {}; return new Memory(() => data, (next) => { data = next }) }
export const storageKey = (id) => `programming-lab-react-${id}`
const lasting = (id) => new Memory(() => { try { return JSON.parse(localStorage.getItem(storageKey(id))) || {} } catch { return {} } }, (next) => { try { localStorage.setItem(storageKey(id), JSON.stringify(next)) } catch { /* Bez miejsca w pamięci ćwiczenie działa do odświeżenia. */ } })

// id włącza trwałą pamięć (podgląd). Przy sprawdzaniu (hold) odpowiedzi czekają, aż test je wypuści.
export function createLab({ id = '', hold = false } = {}) {
  const lab = { localStorage: id ? lasting(id) : temporary(), sessionStorage: temporary() }
  const reset = ({ keep = false } = {}) => {
    lab.data = copy(DATA)
    lab.calls = []
    lab.pending = []
    lab.failure = 0
    if (!keep && !id) { lab.localStorage.clear(); lab.sessionStorage.clear() }
  }
  const answer = (method, address, body) => {
    if (lab.failure) return json({ blad: 'Serwer nie działa' }, lab.failure)
    const url = new URL(address, 'http://lab')
    const [, , name, key] = url.pathname.split('/')
    const list = lab.data[name]
    if (!list) return json({ blad: 'Nie ma takiego adresu' }, 404)
    if (!key) {
      if (method === 'GET') { const text = (url.searchParams.get('szukaj') || '').toLowerCase(); return json(list.filter((entry) => entry.tytul.toLowerCase().includes(text))) }
      if (method !== 'POST') return json({ blad: 'Ten adres nie obsługuje tej metody' }, 405)
      if (!String(body?.tytul || '').trim()) return json({ blad: 'Podaj tytuł' }, 400)
      const entry = { ...body, id: Math.max(0, ...list.map((item) => item.id)) + 1 }
      list.push(entry)
      return json(entry, 201)
    }
    const index = list.findIndex((entry) => String(entry.id) === key)
    if (index < 0) return json({ blad: 'Nie ma takiej pozycji' }, 404)
    if (method === 'DELETE') { list.splice(index, 1); return json(null, 204) }
    if (method === 'PATCH' || method === 'PUT') list[index] = { ...(method === 'PATCH' ? list[index] : {}), ...body, id: list[index].id }
    return json(list[index])
  }
  lab.fetch = (input, options = {}) => {
    const address = String(input?.url || input)
    if (!/^\/?api\//.test(address)) return hold ? Promise.reject(new TypeError('Podczas sprawdzania działa tylko serwer ćwiczeniowy /api.')) : window.fetch(input, options)
    const method = (options.method || 'GET').toUpperCase()
    let body = null
    try { body = options.body ? JSON.parse(options.body) : null } catch { body = null }
    const call = { method, address, body }
    lab.calls.push(call)
    return new Promise((resolve, reject) => {
      const stop = () => reject(new DOMException('Żądanie przerwane.', 'AbortError'))
      if (options.signal?.aborted) { stop(); return }
      options.signal?.addEventListener('abort', stop)
      const send = () => resolve(answer(method, address, body))
      if (hold) lab.pending.push(Object.assign(call, { send }))
      else setTimeout(send, 700)
    })
  }
  lab.reset = reset
  reset()
  return lab
}

// --- podstrony: te same nazwy co w react-router-dom, adres jest pamiętany w podglądzie ---
const { createElement: h, createContext, useContext, useEffect, useMemo, useState, Children } = React
const Place = createContext(null)
const Params = createContext({})
const usePlace = (name) => { const place = useContext(Place); if (!place) throw new Error(`${name} musi być wewnątrz <BrowserRouter>.`); return place }
const parts = (path) => path.split(/[?#]/)[0].split('/').filter(Boolean)
const match = (pattern, pathname) => {
  if (pattern === '*') return {}
  const wanted = parts(pattern)
  const given = parts(pathname)
  if (wanted.length !== given.length) return null
  const params = {}
  return wanted.every((part, index) => { if (part.startsWith(':')) { params[part.slice(1)] = decodeURIComponent(given[index]); return true } return part.toLowerCase() === given[index].toLowerCase() }) ? params : null
}
function Router({ children }) {
  const [history, setHistory] = useState({ list: ['/'], index: 0 })
  const value = useMemo(() => ({
    address: history.list[history.index],
    go: (to, { replace = false } = {}) => setHistory(({ list, index }) => {
      if (typeof to === 'number') return { list, index: Math.max(0, Math.min(list.length - 1, index + to)) }
      const next = to.startsWith('/') ? to : `${list[index].replace(/\/$/, '')}/${to}`
      return replace ? { list: list.map((entry, position) => position === index ? next : entry), index } : { list: [...list.slice(0, index + 1), next], index: index + 1 }
    }),
  }), [history])
  return h(Place.Provider, { value }, children)
}
const Route = () => null
function Routes({ children }) {
  const { address } = usePlace('<Routes>')
  const routes = Children.toArray(children).map(({ props }) => ({ ...props, path: props.index ? '/' : props.path || '/' }))
  for (const route of [...routes.filter(({ path }) => !/[:*]/.test(path)), ...routes.filter(({ path }) => path.includes(':')), ...routes.filter(({ path }) => path === '*')]) {
    const params = match(route.path, address)
    if (params) return h(Params.Provider, { value: params, key: route.path }, route.element)
  }
  return null
}
function Link({ to, replace, onClick, ...rest }) {
  const { go } = usePlace('<Link>')
  return h('a', { ...rest, href: to, onClick: (event) => { onClick?.(event); if (!event.defaultPrevented) { event.preventDefault(); go(to, { replace }) } } })
}
function NavLink({ className, end, ...rest }) {
  const { address } = usePlace('<NavLink>')
  const target = parts(rest.to)
  const here = parts(address)
  const isActive = target.every((part, index) => part === here[index]) && (target.length === here.length || (!end && target.length > 0))
  return h(Link, { ...rest, className: typeof className === 'function' ? className({ isActive }) : [className, isActive && 'active'].filter(Boolean).join(' '), 'aria-current': isActive ? 'page' : undefined })
}
function Navigate({ to, replace }) { const { go } = usePlace('<Navigate>'); useEffect(() => { go(to, { replace }) }, []); return null } // eslint-disable-line react-hooks/exhaustive-deps -- przenosi raz
export const router = {
  BrowserRouter: Router, HashRouter: Router, MemoryRouter: Router, Routes, Route, Link, NavLink, Navigate,
  useParams: () => useContext(Params),
  useNavigate: () => usePlace('useNavigate').go,
  useLocation: () => { const url = new URL(usePlace('useLocation').address, 'http://lab'); return { pathname: url.pathname, search: url.search, hash: url.hash } },
}
