// Punktacja próbnej części praktycznej. Oddzielona od widoku, żeby dało się ją testować.
const COMMENT = /\/\*[\s\S]*?\*\/|(?:^[ \t]*(?:#|\/\/).*(?:\n|$))+/gm
const field = (text, names) => new RegExp(`(?:^|\\n)[\\s*#/]*(?:${names})[^:\\n]*:[ \\t]*\\S`, 'i').test(text)

// Trzy punkty za dokumentację: opis, dane wejściowe i numer zdającego w jednym komentarzu nagłówkowym.
export function documentationChecks(code) {
  const comments = String(code || '').replace(/\r/g, '').match(COMMENT) || []
  const best = comments.map((text) => [field(text, 'nazwa') && field(text, 'opis|informacje'), field(text, 'parametry|pola'), /autor[^:\n]*:[ \t]*\d{11}\b/i.test(text)]).sort((a, b) => b.filter(Boolean).length - a.filter(Boolean).length)[0] || [false, false, false]
  return ['Komentarz nagłówkowy z nazwą i opisem', 'W komentarzu są parametry albo pola', 'Autor to 11 cyfr'].map((label, index) => ({ label, ok: best[index] }))
}

export function examScore(item, results = {}) {
  const size = (entry) => (entry.reactChecks || entry.appChecks)?.length ?? (entry.tests.match(/def test_/g) || []).length
  const parts = [...item.parts.map((entry) => ({ id: entry.id, title: entry.title, total: size(entry) })), ...(item.documentation === false ? [] : [{ id: 'documentation', title: 'Dokumentacja', total: 3 }])].map((entry) => { const list = results?.[entry.id] || []; return { ...entry, list, points: list.filter((check) => check.ok).length } })
  const points = parts.reduce((sum, entry) => sum + entry.points, 0)
  const total = parts.reduce((sum, entry) => sum + entry.total, 0)
  return { parts, points, total, percent: total ? Math.floor((points / total) * 100) : 0 }
}
