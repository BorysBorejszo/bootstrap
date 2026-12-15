// Pliki projektu poza plikiem głównym zadania. Zapisujemy tylko różnice względem stanu startowego.
const keyOf = (item) => `android-files-${item.id}`

export function readFiles(item) {
  try {
    const saved = JSON.parse(localStorage.getItem(keyOf(item))) || {}
    return { changed: saved.changed && typeof saved.changed === 'object' ? saved.changed : {}, removed: Array.isArray(saved.removed) ? saved.removed : [] }
  } catch { return { changed: {}, removed: [] } }
}
export function writeFiles(item, value) {
  try {
    if (value && (Object.keys(value.changed).length || value.removed.length)) localStorage.setItem(keyOf(item), JSON.stringify(value))
    else localStorage.removeItem(keyOf(item))
    return true
  } catch { return false }
}

// Wstawia rozwiązanie do projektu. Plik główny zapisuje aplikacja, własne dodatkowe pliki zostają.
export function insertAndroidSolution(item) {
  const { changed, removed } = readFiles(item)
  const others = Object.fromEntries(Object.entries(item.solution).filter(([name]) => name !== item.main))
  return writeFiles(item, { changed: { ...changed, ...others }, removed: removed.filter((name) => !(name in item.solution)) })
}
