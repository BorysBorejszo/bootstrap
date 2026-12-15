// Sprawdzanie klas Bootstrapa w kodzie. Bez zależności od DOM, żeby działało też w testach Node.
const FAMILIES = { blue: ['primary', 'info'], yellow: ['warning', 'orange'] }
const COLORS = 'primary|success|danger|warning|info|secondary|light|dark'
const tagPattern = (id) => new RegExp(`<([\\w.]+)((?:[^>"'{}]|"[^"]*"|'[^']*'|\\{[^{}]*\\})*?\\bdata-lab-id="${id}"(?:[^>"'{}]|"[^"]*"|'[^']*'|\\{[^{}]*\\})*)>\\s*([^<{]*)`, 's')
const CLASSES = /\bclassName\s*=\s*(?:"([^"]*)"|'([^']*)'|\{\s*["'`]([^"'`]*)["'`]\s*\})/

// Dopuszczamy zbliżony odstęp (np. p-3 zamiast p-4) i pokrewny kolor, chyba że zadanie dotyczy właśnie koloru.
export function hasExpectedClass(actual, expected, strict = false) {
  if (actual.has(expected)) return true
  const space = /^([mp][trblsexy]?|g[xy]?)-([1-5])$/.exec(expected)
  if (space) return [...actual].some((name) => { const match = /^([mp][trblsexy]?|g[xy]?)-([1-5])$/.exec(name); return match && match[1] === space[1] && Math.abs(match[2] - space[2]) <= 1 })
  const color = new RegExp(`^(.*-)(${COLORS})$`).exec(expected)
  if (strict || !color) return false
  const family = Object.values(FAMILIES).find((members) => members.includes(color[2])) || []
  return [...actual].some((name) => family.some((other) => name === color[1] + other) || new RegExp(`^${color[1]}${color[2]}-(subtle|emphasis|[1-9]00)$`).test(name))
}

export function bootstrapRequirements(task, code) {
  const requirements = task.checks.map(([id, required]) => {
    const match = tagPattern(id).exec(code)
    if (!match) return { label: `Element data-lab-id="${id}"`, ok: false, message: 'Nie ma go w kodzie. Przywróć usunięty atrybut data-lab-id.' }
    const found = CLASSES.exec(match[2])
    const actual = new Set((found?.[1] ?? found?.[2] ?? found?.[3] ?? '').split(/\s+/).filter(Boolean))
    const missing = required.filter((name) => !hasExpectedClass(actual, name, task.strict)).length
    const text = match[3].replace(/\s+/g, ' ').trim()
    return { label: `<${match[1]}> ${text ? `„${text}”` : `data-lab-id="${id}"`}`, ok: !missing, message: missing ? `Pasujące klasy: ${required.length - missing} z ${required.length}` : '' }
  })
  for (const [fragment, label] of task.codeChecks || []) requirements.push({ label, ok: code.includes(fragment), message: '' })
  return requirements
}

// Wzorcowe rozwiązanie to kod startowy z uzupełnionymi klasami.
export function bootstrapSolution(task) {
  return task.checks.reduce((code, [id, required]) => code.replace(tagPattern(id), (tag) => tag.replace(CLASSES, (_, old = '') => `className="${[...new Set([...old.split(/\s+/).filter(Boolean), ...required])].join(' ')}"`)), task.code)
}
