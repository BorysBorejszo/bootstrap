// Skrypt wstrzykiwany do podglądu strony. Ramka nie ma dostępu do aplikacji, więc linki, formularze i fetch przekazuje przez postMessage.
(() => {
  const page = window.__page
  const origin = new URL(page.url).origin
  const send = (message, transfer) => parent.postMessage({ django: page.id, ...message }, '*', transfer)
  const absolute = (address) => new URL(address || page.url, page.url)
  const local = (url) => url.origin === origin
  const navigate = (url, options = {}) => send({ type: 'navigate', url: url.href, ...options })

  const memory = () => { const data = new Map(); return { getItem: (key) => data.has(String(key)) ? data.get(String(key)) : null, setItem: (key, value) => { data.set(String(key), String(value)) }, removeItem: (key) => { data.delete(String(key)) }, clear: () => data.clear(), key: (index) => [...data.keys()][index] ?? null, get length() { return data.size } } }
  for (const name of ['localStorage', 'sessionStorage']) Object.defineProperty(window, name, { configurable: true, value: memory() })
  let cookies = page.cookies
  Object.defineProperty(document, 'cookie', { configurable: true, get: () => cookies, set: (value) => {
    const [pair] = String(value).split(';')
    cookies = [...cookies.split('; ').filter((entry) => entry && entry.split('=')[0] !== pair.split('=')[0].trim()), pair.trim()].join('; ')
    send({ type: 'cookie', value: String(value) })
  } })

  addEventListener('click', (event) => {
    const link = event.target.closest?.('a[href]')
    if (!link || event.defaultPrevented) return
    const address = link.getAttribute('href')
    if (/^(javascript|mailto|tel):/i.test(address)) return
    if (address.startsWith('#')) { event.preventDefault(); const target = address.length > 1 && document.getElementById(decodeURIComponent(address.slice(1))); if (target) target.scrollIntoView(); else scrollTo(0, 0); return }
    const url = absolute(address)
    event.preventDefault()
    if (local(url)) navigate(url)
    else nativeOpen.call(window, url.href, '_blank', 'noopener')
  })

  async function submit(form, submitter) {
    const read = (name, fallback) => submitter?.getAttribute(`form${name}`) ?? form.getAttribute(name) ?? fallback
    const url = absolute(read('action', ''))
    const data = new FormData(form, submitter || undefined)
    if (read('method', 'get').toLowerCase() !== 'post') { url.search = new URLSearchParams([...data].map(([key, value]) => [key, typeof value === 'string' ? value : value.name])).toString(); url.hash = ''; navigate(url); return }
    const multipart = read('enctype', '') === 'multipart/form-data'
    const request = new Response(multipart ? data : new URLSearchParams([...data].map(([key, value]) => [key, typeof value === 'string' ? value : value.name])))
    const body = await request.arrayBuffer()
    navigate(url, { method: 'POST', contentType: request.headers.get('content-type'), body })
  }
  addEventListener('submit', (event) => { if (event.defaultPrevented) return; event.preventDefault(); submit(event.target, event.submitter) })
  HTMLFormElement.prototype.submit = function () { submit(this) }
  const nativeOpen = window.open
  window.open = (address, ...rest) => {
    const url = absolute(address)
    if (!local(url)) return nativeOpen.call(window, address, ...rest)
    url.searchParams.delete('_popup')
    navigate(url)
    return null
  }

  const waiting = new Map()
  let counter = 0
  addEventListener('message', ({ data, source }) => { if (source !== parent || data?.reply === undefined) return; waiting.get(data.reply)?.(data); waiting.delete(data.reply) })
  const nativeFetch = window.fetch
  window.fetch = async (input, options) => {
    const request = new Request(input instanceof Request ? input : absolute(input).href, options)
    if (!local(new URL(request.url))) return nativeFetch(request)
    const id = ++counter
    const body = ['GET', 'HEAD'].includes(request.method) ? null : await request.arrayBuffer()
    const answer = await new Promise((resolve) => { waiting.set(id, resolve); send({ type: 'fetch', request: id, url: request.url, method: request.method, headers: Object.fromEntries(request.headers), body }) })
    if (!answer.status) throw new TypeError('Failed to fetch')
    const response = new Response([204, 304].includes(answer.status) ? null : answer.body, { status: answer.status, headers: answer.headers })
    Object.defineProperty(response, 'url', { value: answer.url })
    return response
  }
  // Panel admina (jQuery) korzysta jeszcze z XMLHttpRequest.
  window.XMLHttpRequest = class extends EventTarget {
    readyState = 0; status = 0; statusText = ''; responseText = ''; response = ''; responseType = ''; #headers = {}; #result = null; #stopped = false
    open(method, url) { this.method = method; this.url = url; this.#change(1) }
    setRequestHeader(name, value) { this.#headers[name] = value }
    overrideMimeType() {}
    getResponseHeader(name) { return this.#result?.headers.get(name) ?? null }
    getAllResponseHeaders() { return this.#result ? [...this.#result.headers].map(([name, value]) => `${name}: ${value}\r\n`).join('') : '' }
    abort() { this.#stopped = true }
    #fire(name) { const event = new Event(name); this[`on${name}`]?.(event); this.dispatchEvent(event) }
    #change(value) { this.readyState = value; this.#fire('readystatechange') }
    async send(body) {
      try {
        this.#result = await window.fetch(this.url, { method: this.method, headers: this.#headers, body: this.method.toUpperCase() === 'GET' ? undefined : body })
        const text = await this.#result.text()
        if (this.#stopped) return
        this.status = this.#result.status; this.statusText = this.#result.statusText; this.responseText = text; this.response = this.responseType === 'json' ? JSON.parse(text) : text
        this.#change(4); this.#fire('load')
      } catch { this.#change(4); this.#fire('error') }
      this.#fire('loadend')
    }
  }

  addEventListener('keydown', (event) => { if (event.key === 'F5' || (event.ctrlKey && event.key?.toLowerCase() === 'r')) { event.preventDefault(); send({ type: 'reload' }) } })
  addEventListener('scroll', () => send({ type: 'scroll', top: scrollY }), { passive: true })
  addEventListener('load', () => { const target = new URL(page.url).hash.slice(1); if (target) document.getElementById(decodeURIComponent(target))?.scrollIntoView(); else if (page.scroll) scrollTo(0, page.scroll) })
  document.currentScript.remove()
})()
