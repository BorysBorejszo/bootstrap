// Kompiluje i uruchamia projekty z kursu WPF przez lokalne .NET SDK.
// Działa wyłącznie w `npm run dev` i tylko dla żądań z tego samego komputera i tej samej strony,
// bo uruchamia na komputerze użytkownika kod napisany w edytorze.
import { spawn } from 'node:child_process'
import { mkdir, readdir, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { projectFile } from '../src/features/wpf/studio/project.js'

const LOOPBACK = new Set(['127.0.0.1', '::1', '::ffff:127.0.0.1'])
const LOCAL_HOST = /^(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?$/i
const FILE_NAME = /^[\p{L}\w][\p{L}\w .-]*\.(?:xaml|xaml\.cs|cs|txt|json|csv)$/u
const MAX_BODY = 2_000_000

export function rejectReason(request) {
  if (!LOOPBACK.has(request.socket?.remoteAddress)) return 'Dostęp tylko z tego komputera.'
  const { host = '', origin } = request.headers
  if (!LOCAL_HOST.test(host)) return 'Otwórz aplikację pod adresem localhost.'
  if (origin) { try { if (new URL(origin).host !== host) return 'Nieprawidłowe źródło żądania.' } catch { return 'Nieprawidłowe źródło żądania.' } }
  if (request.headers['sec-fetch-site'] && request.headers['sec-fetch-site'] !== 'same-origin') return 'Nieprawidłowe źródło żądania.'
  if (request.headers['x-wpf-studio'] !== '1') return 'Brak nagłówka WPF Studio.'
  return ''
}

export function validateProject(body) {
  if (!body || typeof body.id !== 'string' || !/^[\w-]{1,80}$/.test(body.id)) return 'Nieprawidłowy identyfikator projektu.'
  if (!Array.isArray(body.files) || !body.files.length || body.files.length > 100) return 'Nieprawidłowa lista plików.'
  const names = new Set()
  for (const file of body.files) {
    if (typeof file?.name !== 'string' || typeof file.content !== 'string' || !FILE_NAME.test(file.name) || file.name.includes('..')) return `Niedozwolona nazwa pliku: ${file?.name}`
    if (names.has(file.name.toLowerCase())) return `Powtórzona nazwa pliku: ${file.name}`
    names.add(file.name.toLowerCase())
  }
  return ''
}

export function parseDiagnostics(log) {
  const found = new Map()
  for (const line of log.split(/\r?\n/)) {
    const match = /^\s*(?:(.+?)\((\d+),(\d+)(?:,\d+,\d+)?\)|([^:(]+(?::\\[^:(]+)?))\s*:\s*(error|warning)\s+([A-Z]+\d+)\s*:\s*(.*?)(?:\s+\[[^\]]+\])?\s*$/.exec(line)
    if (!match) continue
    const file = (match[1] || match[4] || '').split(/[\\/]/).pop().trim()
    const problem = { file, line: Number(match[2] || 1), column: Number(match[3] || 1), severity: match[5], code: match[6], message: match[7] }
    found.set(`${file}:${problem.line}:${problem.column}:${problem.code}`, problem)
  }
  return [...found.values()]
}

export default function wpfRunner({ command = 'dotnet', platform = process.platform, root = path.join(tmpdir(), 'programming-lab-wpf'), framework = null, makeProject = projectFile } = {}) {
  let status = null
  let building = Promise.resolve()
  let running = null
  let lines = []
  let first = 0
  let exitCode = null

  const log = (text) => { for (const line of String(text).split(/\r?\n/)) if (line) lines.push(line); if (lines.length > 2000) { first += lines.length - 2000; lines = lines.slice(-2000) } }

  const execute = (args, cwd, timeout = 180_000) => new Promise((resolve) => {
    let output = ''
    let child
    try { child = spawn(command, args, { cwd, windowsHide: true, env: { ...process.env, DOTNET_CLI_UI_LANGUAGE: 'pl', DOTNET_NOLOGO: '1', DOTNET_CLI_TELEMETRY_OPTOUT: '1' } }) } catch (error) { resolve({ code: -1, output: error.message }); return }
    const timer = setTimeout(() => { output += '\nPrzekroczono limit czasu kompilacji.'; child.kill() }, timeout)
    child.stdout.setEncoding('utf8').on('data', (chunk) => { output += chunk })
    child.stderr.setEncoding('utf8').on('data', (chunk) => { output += chunk })
    child.on('error', (error) => { clearTimeout(timer); resolve({ code: -1, output: error.message }) })
    child.on('close', (code) => { clearTimeout(timer); resolve({ code, output }) })
  })

  async function getStatus() {
    if (status?.available) return status
    const { code, output } = await execute(['--list-sdks'], undefined, 20_000)
    const versions = code === 0 ? [...output.matchAll(/^(\d+)\.(\d+)\.\d+\S*/gm)].map((match) => ({ major: Number(match[1]), text: match[0] })).filter((entry) => entry.major >= 6) : []
    const best = versions.sort((a, b) => b.major - a.major)[0]
    const windows = platform === 'win32'
    status = { available: Boolean(best) && windows, canRun: Boolean(best) && windows, sdk: best?.text || null, framework: best ? framework || `net${best.major}.0-windows` : null, reason: !windows ? 'Aplikacje WPF działają tylko w systemie Windows.' : best ? '' : 'Nie znaleziono .NET SDK 6 lub nowszego. Zainstaluj je ze strony dotnet.microsoft.com i uruchom ponownie „npm run dev”.' }
    return status
  }

  function stop() {
    const child = running
    if (!child) return Promise.resolve()
    return new Promise((resolve) => { const timer = setTimeout(resolve, 4000); child.once('close', () => { clearTimeout(timer); resolve() }); child.kill() })
  }

  async function build({ id, files }) {
    const info = await getStatus()
    if (!info.available) return { ok: false, problems: [], log: info.reason }
    await stop()
    const directory = path.join(root, id)
    await mkdir(directory, { recursive: true })
    const keep = new Set(files.map((file) => file.name.toLowerCase()))
    for (const entry of await readdir(directory, { withFileTypes: true })) if (entry.isFile() && FILE_NAME.test(entry.name) && !keep.has(entry.name.toLowerCase())) await rm(path.join(directory, entry.name))
    await writeFile(path.join(directory, 'WpfCourse.csproj'), makeProject(info.framework))
    for (const file of files) await writeFile(path.join(directory, file.name), file.content)
    const started = Date.now()
    const result = await execute(['build', 'WpfCourse.csproj', '-nologo', '-v:m', '-clp:NoSummary'], directory)
    return { ok: result.code === 0, problems: parseDiagnostics(result.output), log: result.output.trim(), ms: Date.now() - started, directory, framework: info.framework }
  }

  async function run(project) {
    const result = await build(project)
    if (!result.ok) return result
    const output = path.join(result.directory, 'bin', 'Debug', result.framework)
    lines = []
    first = 0
    exitCode = null
    const executable = path.join(output, platform === 'win32' && process.platform === 'win32' ? 'WpfCourse.exe' : 'WpfCourse.dll')
    const child = executable.endsWith('.exe') ? spawn(executable, [], { cwd: output }) : spawn(command, [executable], { cwd: output })
    running = child
    child.stdout?.setEncoding('utf8').on('data', log)
    child.stderr?.setEncoding('utf8').on('data', log)
    child.on('error', (error) => { log(`Nie udało się uruchomić programu: ${error.message}`); if (running === child) running = null; exitCode = -1 })
    child.on('close', (code) => { exitCode = code ?? -1; if (running === child) running = null })
    return { ...result, running: true, pid: child.pid }
  }

  const readBody = (request) => new Promise((resolve, reject) => {
    const chunks = []
    let size = 0
    request.on('data', (chunk) => { size += chunk.length; if (size > MAX_BODY) { reject(new Error('Projekt jest za duży.')); request.destroy() } else chunks.push(chunk) })
    request.on('end', () => { try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')) } catch { reject(new Error('Nieprawidłowe dane.')) } })
    request.on('error', reject)
  })

  async function handle(request, response) {
    const send = (code, body) => { response.statusCode = code; response.setHeader('content-type', 'application/json; charset=utf-8'); response.setHeader('cache-control', 'no-store'); response.end(JSON.stringify(body)) }
    const reason = rejectReason(request)
    if (reason) { send(403, { error: reason }); return }
    const url = new URL(request.url, 'http://localhost')
    const action = url.pathname.replace(/^\/+/, '')
    try {
      if (request.method === 'GET' && action === 'status') { send(200, await getStatus()); return }
      if (request.method === 'GET' && action === 'output') { const since = Math.max(0, Number(url.searchParams.get('since')) || 0); send(200, { lines: lines.slice(Math.max(0, since - first)), next: first + lines.length, running: Boolean(running), exitCode }); return }
      if (request.method === 'POST' && action === 'stop') { await stop(); send(200, { ok: true }); return }
      if (request.method === 'POST' && (action === 'build' || action === 'run')) {
        const body = await readBody(request)
        const invalid = validateProject(body)
        if (invalid) { send(400, { error: invalid }); return }
        const job = building.then(() => action === 'run' ? run(body) : build(body))
        building = job.catch(() => {})
        const { directory, ...result } = await job
        send(200, result)
        return
      }
      send(404, { error: 'Nieznane polecenie.' })
    } catch (error) { send(500, { error: error.message }) }
  }

  return {
    name: 'wpf-runner',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__wpf', handle)
      server.httpServer?.once('close', () => { running?.kill() })
    },
  }
}
