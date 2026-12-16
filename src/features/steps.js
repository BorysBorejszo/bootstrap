// Projekt krok po kroku: każdy krok zaczyna się od gotowego rozwiązania poprzedniego, więc można wejść w dowolne miejsce.
// Zmiana to [co, na co]; pierwszy tekst musi wystąpić w pliku dokładnie raz. Zamiast listy zmian można podać całą treść pliku.
export function change(text, changes) {
  if (typeof changes === 'string') return changes
  return changes.reduce((result, [from, to]) => {
    if (result.split(from).length !== 2) throw new Error(`Fragment nie występuje dokładnie raz: ${from}`)
    return result.replace(from, () => to)
  }, text)
}
const apply = (files, edits = {}) => ({ ...files, ...Object.fromEntries(Object.entries(edits).map(([name, changes]) => [name, change(files[name] ?? '', changes)])) })

// given to zmiany, które uczeń dostaje na start kroku, a edits to jego praca. make zamienia pliki przed i po na zadanie kursu.
export function projectSteps(files, steps, make) {
  let current = files
  return steps.map(({ given, edits, ...step }) => {
    const before = apply(current, given)
    current = apply(before, edits)
    return make({ level: 'PROJEKT', ...step }, before, current)
  })
}
