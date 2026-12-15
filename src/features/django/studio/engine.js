// Wspólna obsługa Pythona dla przeglądarki (worker.js) i testów Node. Nie korzysta z DOM.
export async function createEngine({ loadPyodide, indexURL, django, source, emit, timezone = 0 }) {
  const py = await loadPyodide(indexURL ? { indexURL } : {})
  const version = py.runPython('import sys; f"{sys.version_info.major}.{sys.version_info.minor}"')
  py.unpackArchive(django, 'zip', { extractDir: `/lib/python${version}/site-packages` })
  py.FS.mkdirTree('/studio')
  py.FS.writeFile('/studio/studio.py', source)
  const studio = py.runPython('import sys; sys.path.append("/studio"); import studio; studio')
  studio.emit = emit
  studio.tz_offset = timezone
  studio.install()
  // Pyodide zamienia undefined na None, ale null na osobny obiekt JsNull.
  const toPython = (value) => value == null ? undefined : py.toPy(Array.isArray(value) || ArrayBuffer.isView(value) ? value : Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, entry ?? undefined])))
  const json = (text) => JSON.parse(text)

  const api = {
    open(files, database = null, plain = false) { studio.open_project(toPython(files), toPython(database), plain) },
    write(files) { studio.write_files(toPython(files)) },
    snapshot() { const proxy = studio.snapshot(); const files = proxy.toJs({ dict_converter: Object.fromEntries }); proxy.destroy(); return files },
    database() { const proxy = studio.read_database(); if (!proxy) return null; const bytes = proxy.toJs().slice(); proxy.destroy(); return bytes },
    run(argv, answers = [], skip = 0) { return json(studio.run_command(toPython(argv), toPython(answers), skip)) },
    // Nowy projekt: tabele, konta i dane przykładowe, bez wypisywania komunikatów.
    prepare(seed) {
      if (!seed) return { code: 0 }
      const messages = []
      studio.emit = (_, text) => messages.push(text)
      try {
        const migrated = api.run(['manage.py', 'migrate', '--verbosity', '0'])
        const result = migrated.code ? migrated : api.run(['-c', seed])
        return { ...result, log: messages.join('') }
      } finally { studio.emit = emit }
    },
    startServer() { return json(studio.start_server()) },
    request(method, path, headers = {}, body = null) { return json(studio.request(method, path, toPython(headers), toPython(body))) },
    console(line) { return json(studio.console_push(line)) },
    check(tests) { return json(studio.check_task(tests)) },
    tables() { return json(studio.database_tables()) },
    sql(text) { return json(studio.run_sql(text)) },
    lint(path, text) { return json(studio.lint(path, text)) },
    complete(path, text, line, column) { return json(studio.complete(path, text, line, column)) },
    describe(path, text, line, column) { return json(studio.describe(path, text, line, column)) },
    definition(path, text, line, column) { return json(studio.definition(path, text, line, column)) },
    info() { studio.boot(); return json(studio.project_info()) },
  }
  return { api, python: version }
}
