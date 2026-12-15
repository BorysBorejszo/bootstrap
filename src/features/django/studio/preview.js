// Małe „sieciowe wnętrze” podglądu: żądania do Django, ciasteczka, przekierowania i składanie strony z plikami statycznymi.
import shim from './preview-shim.js?raw'

export const HOST = 'http://127.0.0.1:8000'
const bytesOf = (text) => Uint8Array.from(atob(text), (char) => char.charCodeAt(0))
const decode = (bytes) => new TextDecoder().decode(bytes)
const escapeHtml = (text) => text.replace(/[&<>]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[char]))
function dataUrl(response) {
  return `data:${(response.type || 'application/octet-stream').replace(/\s/g, '')};base64,${response.base64}`
}
const textUrl = (type, text) => { let binary = ''; for (const byte of new TextEncoder().encode(text)) binary += String.fromCharCode(byte); return `data:${type};charset=utf-8;base64,${btoa(binary)}` }

export class DjangoSite {
  // send(method, path, headers, body) wywołuje Django w wątku Pythona.
  constructor(send) { this.send = send; this.cookies = new Map(); this.assets = new Map() }

  setCookie(text) {
    const [pair, ...attributes] = text.split(';')
    const split = pair.indexOf('=')
    const name = pair.slice(0, split).trim()
    const read = (key) => attributes.map((entry) => entry.trim()).find((entry) => entry.toLowerCase().startsWith(`${key}=`))?.slice(key.length + 1)
    const age = read('max-age')
    const expires = read('expires')
    if ((age !== undefined && Number(age) <= 0) || (age === undefined && expires && Date.parse(expires) <= Date.now())) this.cookies.delete(name)
    else this.cookies.set(name, { value: pair.slice(split + 1).trim(), hidden: attributes.some((entry) => /^\s*httponly\s*$/i.test(entry)) })
  }

  cookieText(visible = false) { return [...this.cookies].filter(([, cookie]) => !visible || !cookie.hidden).map(([name, cookie]) => `${name}=${cookie.value}`).join('; ') }

  async request(method, url, { headers = {}, body = null, contentType, referer } = {}) {
    const address = new URL(url, HOST)
    const all = { accept: '*/*', 'user-agent': navigator.userAgent, 'accept-language': 'pl', ...headers }
    const cookie = this.cookieText()
    if (cookie) all.cookie = cookie
    if (contentType) all['content-type'] = contentType
    if (referer) all.referer = referer
    if (method !== 'GET' && method !== 'HEAD') all.origin = HOST
    const answer = await this.send(method, `${address.pathname}${address.search}`, all, body ? new Uint8Array(body) : null)
    if (!answer.status) return { status: 0, error: answer.error, url: address.href }
    for (const [name, value] of answer.headers) if (name.toLowerCase() === 'set-cookie') this.setCookie(value.trim())
    const find = (name) => answer.headers.find(([key]) => key.toLowerCase() === name)?.[1]
    return { status: answer.status, headers: answer.headers, location: find('location'), type: find('content-type') || '', base64: answer.body, get bytes() { return bytesOf(answer.body) }, url: address.href }
  }

  // Żądanie razem z przekierowaniami, tak jak robi to przeglądarka.
  async follow(method, url, options = {}) {
    let current = url
    let verb = method
    let settings = options
    for (let step = 0; step < 12; step += 1) {
      const response = await this.request(verb, current, settings)
      if (!response.location || response.status < 300 || response.status > 399) return response
      const next = new URL(response.location, response.url)
      if (next.origin !== HOST) return { ...response, external: next.href }
      if (!next.hash) next.hash = new URL(current, HOST).hash
      if (response.status !== 307 && response.status !== 308) { verb = verb === 'HEAD' ? 'HEAD' : 'GET'; settings = { headers: settings.headers, referer: options.referer } }
      current = next.href
    }
    return { status: 0, error: 'Zbyt wiele przekierowań. Sprawdź, czy dwa adresy nie odsyłają do siebie nawzajem.', url: current }
  }

  async asset(url) {
    const key = url.href.split('#')[0]
    if (!this.assets.has(key)) this.assets.set(key, this.request('GET', key).then(async (response) => {
      if (response.status !== 200) return null
      if (!/css/.test(response.type)) return dataUrl(response)
      return textUrl('text/css', await this.css(decode(response.bytes), key))
    }))
    return this.assets.get(key)
  }

  async css(text, base) {
    const parts = []
    let last = 0
    for (const match of text.matchAll(/@import\s+(?:url\()?\s*["']?([^"')\s;]+)["']?\s*\)?|url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
      const address = match[1] || match[2]
      if (/^(data:|#|about:)/.test(address)) continue
      const url = new URL(address, base)
      const found = url.origin === HOST && await this.asset(url)
      if (!found) continue
      parts.push(text.slice(last, match.index), match[1] ? `@import url("${found}")` : `url("${found}")`)
      last = match.index + match[0].length
    }
    return parts.join('') + text.slice(last)
  }

  // Kompletna strona do ramki: lokalne pliki zamienione na data:, do tego adres bazowy i skrypt pośredniczący.
  async page(response, id, scroll = 0) {
    const isHtml = /html/.test(response.type)
    let source
    if (isHtml) source = decode(response.bytes)
    else if (/^image\//.test(response.type)) source = `<body style="margin:0;display:grid;min-height:100vh;place-items:center;background:#222"><img src="${dataUrl(response)}">`
    else {
      let text = decode(response.bytes)
      if (/json/.test(response.type)) try { text = JSON.stringify(JSON.parse(text), null, 2) } catch { /* Pokazujemy tekst bez zmian. */ }
      source = `<body style="margin:12px;background:#fff;color:#111"><pre style="white-space:pre-wrap;font:13px/1.5 Consolas,monospace">${escapeHtml(text)}</pre>`
    }
    const page = new DOMParser().parseFromString(source, 'text/html')
    const jobs = []
    const replace = (element, attribute) => {
      const address = element.getAttribute(attribute)
      if (!address || /^(data:|#|blob:)/.test(address)) return
      let url
      try { url = new URL(address, response.url) } catch { return }
      if (url.origin === HOST) jobs.push(this.asset(url).then((found) => { if (found) element.setAttribute(attribute, found); else if (element.localName !== 'img') element.removeAttribute(attribute) }))
    }
    page.querySelectorAll('link[rel~="stylesheet" i]').forEach((element) => replace(element, 'href'))
    page.querySelectorAll('script[src], img[src], source[src], video[src], audio[src]').forEach((element) => replace(element, 'src'))
    page.querySelectorAll('style').forEach((element) => jobs.push(this.css(element.textContent, response.url).then((text) => { element.textContent = text })))
    await Promise.all(jobs)
    // Automatyczne odświeżanie nie może zabierać kursora z edytora.
    page.querySelectorAll('[autofocus]').forEach((element) => element.removeAttribute('autofocus'))
    page.querySelectorAll('base').forEach((element) => element.remove())
    const base = page.createElement('base')
    base.href = response.url
    const script = page.createElement('script')
    script.textContent = `window.__page=${JSON.stringify({ id, url: response.url, cookies: this.cookieText(true), scroll }).replace(/</g, '\\u003c')};${shim.replace(/<\/script/gi, '<\\/script')}`
    page.head.prepend(base, script)
    return { title: page.title, html: `${page.doctype || !isHtml ? '<!DOCTYPE html>' : ''}${page.documentElement.outerHTML}` }
  }
}
