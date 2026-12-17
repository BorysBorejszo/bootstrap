// Import pytań ze strony wyników egzaminu próbnego w serwisie zawodowe.edu.pl.
// Uczeń sam kopiuje stronę lub wczytuje zapisany plik. Aplikacja niczego nie pobiera i nie zawiera treści tego serwisu.
import { classify } from './topics.js'

export const SITE = 'https://zawodowe.edu.pl'
export const SITE_COUNT = 1057
const [CODE_START, CODE_END, IMAGE_START, IMAGE_END] = ['\u0001', '\u0002', '\u0003', '\u0004']
const BLOCK = /^(ADDRESS|ARTICLE|ASIDE|DIV|DL|DT|DD|FIELDSET|FIGURE|FOOTER|FORM|H[1-6]|HEADER|LI|MAIN|NAV|OL|P|SECTION|TABLE|TR|UL|BLOCKQUOTE)$/
const SKIP = /^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE|SVG|HEAD|BUTTON|SELECT|IFRAME)$/i

// Obraz z zapisanej strony ma lokalną ścieżkę, dlatego adres odtwarzamy z nazwy pliku. Inne adresy pomijamy.
export function imageAddress(source) {
  const name = /(?:^|\/)(\d+\.(?:png|jpe?g|webp|gif|svg))(?:\?.*)?$/i.exec(source || '')?.[1]
  return name ? `${SITE}/images/${name}` : ''
}

// Zamienia drzewo strony na tekst z podziałem na wiersze. Kod i obrazy dostają znaczniki.
export function pageText(node, inCode = false) {
  if (node.nodeType === 3) return inCode ? node.nodeValue : node.nodeValue.replace(/\s+/g, ' ')
  if (node.nodeType !== 1 && node.nodeType !== 9 && node.nodeType !== 11) return ''
  const name = (node.nodeName || '').toUpperCase()
  if (SKIP.test(name)) return ''
  if (name === 'BR') return '\n'
  if (name === 'IMG') { const address = imageAddress(node.getAttribute('src')); return address ? `${IMAGE_START}${address}${IMAGE_END}` : '' }
  const inner = [...node.childNodes].map((child) => pageText(child, inCode || name === 'PRE')).join('')
  if (name === 'PRE') return `\n${CODE_START}${inner.replace(/^\n+|\s+$/g, '')}${CODE_END}\n`
  if (name === 'TD' || name === 'TH') return `${inner.trim()}  `
  return BLOCK.test(name) ? `\n${inner}\n` : inner
}

const hash = (text) => { let value = 7; for (const char of text) value = (value * 31 + char.codePointAt(0)) >>> 0; return value.toString(36) }
const tidy = (text) => text.split('\n').map((line) => line.trim()).filter(Boolean).join('\n')

// Rozdziela treść na tekst, kod i obrazy.
function contentOf(text) {
  const code = []
  const images = []
  const plain = text.replace(/\u0001([^\u0002]*)\u0002/g, (_, part) => { code.push(part); return '\n' }).replace(/\u0003([^\u0004]*)\u0004/g, (_, address) => { images.push(address); return ' ' })
  return { text: tidy(plain), code: code.join('\n\n'), images }
}

const BADGE = /\s*(Poprawna odpowiedź|Twoja odpowiedź)(?!\.)/g
const VERDICT = /^[ \t]*(Poprawna odpowiedź\.|Niepoprawna odpowiedź\.|Brak odpowiedzi na to pytanie\.?)/m

function parseQuestion(block, last) {
  // Wewnątrz kodu też bywają wiersze zaczynające się od „A.”, więc na czas szukania odpowiedzi kod jest zasłonięty.
  const hidden = block.replace(/\u0001[^\u0002]*\u0002/g, (part) => '\u0001'.repeat(part.length))
  const verdict = VERDICT.exec(hidden)
  const end = verdict ? verdict.index : hidden.length
  const marks = [...hidden.slice(0, end).matchAll(/^[ \t]*([ABCD])\.(?=\s|$|\u0001|\u0003)/gm)]
  // Ostatnia pełna czwórka A, B, C, D to odpowiedzi; wcześniejsze litery mogą należeć do treści.
  let first = -1
  for (let i = 0; i + 3 < marks.length; i += 1) if (marks.slice(i, i + 4).map((mark) => mark[1]).join('') === 'ABCD') first = i
  const four = first < 0 ? [] : marks.slice(first, first + 4)
  let questionEnd = four[0]?.index
  let raw = four.map((mark, index) => block.slice(mark.index + mark[0].length, index < 3 ? four[index + 1].index : end))
  if (first < 0) {
    // Część pytań ma odpowiedzi bez liter, np. „Kod 1”. Są to cztery ostatnie wiersze przed wyjaśnieniem.
    const lines = [...hidden.slice(0, end).matchAll(/^[^\n]*\S[^\n]*$/gm)].filter((line) => !/^\s*(Poprawna|Twoja) odpowiedź\s*$/.test(line[0])).slice(-4)
    if (lines.length < 4) return null
    questionEnd = lines[0].index
    raw = lines.map((line, index) => block.slice(line.index, index < 3 ? lines[index + 1].index : end))
  }
  const chosen = raw.findIndex((text) => /Twoja odpowiedź(?!\.)/.test(text))
  // Dobra odpowiedź ucznia ma tylko podpis „Twoja odpowiedź”, a potwierdza ją zdanie pod spodem. Ono rozstrzyga, gdy podpisy się różnią.
  const correct = verdict?.[1].startsWith('Poprawna') && chosen >= 0 ? chosen : raw.findIndex((text) => /Poprawna odpowiedź(?!\.)/.test(text))
  if (correct < 0) return null
  const question = contentOf(block.slice(0, questionEnd))
  const answers = raw.map((text) => { const part = contentOf(text.replace(BADGE, ' ')); return { text: [part.text, part.code].filter(Boolean).join('\n'), image: part.images[0] || '' } })
  if ((!question.text && !question.code && !question.images.length) || answers.some((answer) => !answer.text && !answer.image)) return null
  let why = verdict ? contentOf(block.slice(end + verdict[0].length)).text : ''
  if (last) why = why.split('\n')[0]
  // W bazie poprawna odpowiedź stoi pierwsza. order pamięta układ ze strony, bo wyjaśnienia odwołują się do liter.
  const places = [correct, ...[0, 1, 2, 3].filter((index) => index !== correct)]
  return {
    id: `zaw-${hash(`${question.text}|${question.code}|${question.images}|${answers.map((answer) => answer.text + answer.image).sort()}`)}`,
    question: question.text || 'Wybierz poprawną odpowiedź.', code: question.code, images: question.images,
    answers: places.map((index) => answers[index].text), pictures: answers.some((answer) => answer.image) ? places.map((index) => answers[index].image) : undefined,
    order: [0, 1, 2, 3].map((index) => places.indexOf(index)), why, topic: 'zawodowe.edu.pl',
  }
}

// Zwraca { questions, skipped, problem }.
export function parsePage(text) {
  const source = String(text || '').replace(/\r/g, '').replace(/ /g, ' ')
  const other = /Kwalifikacja:\s*((?:INF|EE|E)\.\d+)/.exec(source)?.[1]
  if (other && other !== 'INF.04') return { questions: [], skipped: 0, problem: `To wyniki kwalifikacji ${other}. Wybierz egzamin INF.04.` }
  const heads = [...source.matchAll(/^[ \t]*Pytanie \d+[ \t]*$/gm)]
  if (!heads.length) return { questions: [], skipped: 0, problem: 'Nie widzę tu pytań. Skopiuj całą stronę z wynikami zakończonego egzaminu.' }
  const questions = []
  let skipped = 0
  heads.forEach((head, index) => {
    const parsed = parseQuestion(source.slice(head.index + head[0].length, heads[index + 1]?.index ?? source.length), index === heads.length - 1)
    if (parsed) questions.push(parsed); else skipped += 1
  })
  return { questions, skipped, problem: questions.length ? '' : 'Nie udało się odczytać poprawnych odpowiedzi. Skopiuj stronę z wynikami, a nie sam egzamin.' }
}

// Łączy nowe pytania z zapisanymi. Powtórzenia rozpoznaje po treści.
export function mergeQuestions(saved, fresh) {
  const known = new Map(saved.map((entry) => [entry.id, entry]))
  const before = known.size
  for (const entry of fresh) known.set(entry.id, known.get(entry.id)?.why ? known.get(entry.id) : entry)
  return { questions: [...known.values()], added: known.size - before, repeated: fresh.length - (known.size - before) }
}

// --- strona „Pracownia INF.04” ---
// Strona łączy pytania kilku serwisów i nie podaje licencji, dlatego pliki wczytuje sam uczeń. Nie dodawaj tych pytań do repozytorium.
export const WORKSHOP = 'https://pracownia-inf04-929.naturafit.workers.dev'
export const WORKSHOP_FILES = [`${WORKSHOP}/api/catalog`, `${WORKSHOP}/bank.js`]
const WORKSHOP_NAMES = { EE: 'EE-Informatyk', PE: 'Praktyczny Egzamin', ZST: 'Zawodowe.edu.pl, ZST Płock', OG: 'Ogarnij Egzamin', ZW: 'Zawodnik', EP: 'Egzamin-Programista', DC: 'relacje zdających' }
const address = (value) => { try { const url = new URL(value); return url.protocol === 'https:' ? url.href : '' } catch { return '' } }
// Kilka odpowiedzi w bazie ma znaczniki zapisane jako &lt;canvas&gt;.
const clean = (text) => String(text ?? '').replace(/\r/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').trim()

// Odczytuje stałą z pliku bank.js bez uruchamiania obcego kodu: literał zamienia na JSON.
export function readConstant(text, name) {
  const head = new RegExp(`\\bconst\\s+${name}\\s*=\\s*(?=[{[])`).exec(text)
  if (!head) return null
  let out = ''
  let depth = 0
  for (let i = head.index + head[0].length; i < text.length; i += 1) {
    const char = text[i]
    if (char === '"' || char === "'") { let end = i + 1; while (end < text.length && text[end] !== char) end += text[end] === '\\' ? 2 : 1; const body = text.slice(i + 1, end); out += char === '"' ? `"${body}"` : `"${body.replace(/\\'/g, "'").replace(/\\?"/g, '\\"')}"`; i = end; continue }
    if (/[A-Za-z_$]/.test(char)) {
      const [word, join] = /^([\w$]+)(\s*\+\s*)?/.exec(text.slice(i, i + 120)).slice(1)
      // Sklejenie stałej z tekstem (adres relacji) skracamy do samego tekstu.
      if (!join) out += /^(true|false|null)$/.test(word) ? word : `"${word}"`
      i += word.length + (join?.length || 0) - 1
      continue
    }
    if (char === '{' || char === '[') depth += 1
    if (char === '}' || char === ']') depth -= 1
    out += char
    if (!depth) break
  }
  try { return JSON.parse(out.replace(/,(\s*[}\]])/g, '$1')) } catch { return null }
}

// texts: zawartość obu plików w dowolnej kolejności. Zwraca { questions, skipped, problem }.
export function parseWorkshop(texts) {
  const fail = (problem) => ({ questions: [], skipped: 0, problem })
  const script = texts.find((text) => /\bconst\s+studyIndex\s*=/.test(text))
  let data = null
  for (const text of texts) if (text !== script && !data) try { const parsed = JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1)); if (Array.isArray(parsed.rows)) data = parsed } catch { /* To nie jest katalog. */ }
  if (!data && !script) return null
  if (!data) return fail('Brakuje pliku katalogu. Zaznacz oba pliki naraz.')
  if (!script) return fail('Brakuje pliku bank.js. Zaznacz oba pliki naraz.')
  const index = readConstant(script, 'studyIndex')
  if (!Array.isArray(index?.groups)) return fail('Plik bank.js ma inny układ niż wcześniej, więc nie da się go odczytać.')
  const part = (name, empty) => readConstant(script, name) || empty
  // Relacje zdających są zapisane skrótowo: numer i data zamiast identyfikatora, odpowiedzi jako zwykłe napisy.
  const reported = part('reportedQuestions', []).filter((row) => Array.isArray(row?.options)).map(({ number, date = '2026-06-08', options, ...row }) => ({ ...row, id: `DC:${date}:${number}`, source: 'DC', url: WORKSHOP, opts: options.map((text) => ({ text })) }))
  const rows = [...data.rows, ...reported, ...part('additionalZawodnik', [])].filter((row) => typeof row?.id === 'string' && Array.isArray(row.opts)).map((row) => ({ ...row, refs: Array.isArray(row.refs) ? row.refs : [row.id] }))
  const byId = new Map(rows.map((row) => [row.id, row]))
  // Poprawki autora strony: uzupełnione treści, sprawdzone klucze i pytania bez jednoznacznej odpowiedzi.
  for (const [id, preview] of Object.entries(index.previews || {})) if (byId.get(id)?.lazy) Object.assign(byId.get(id), preview, { lazy: false })
  for (const [id, why] of Object.entries(index.notes || {})) if (byId.has(id)) byId.get(id).why = why
  for (const [id, [prefix, why]] of Object.entries(index.answers || {})) { const row = byId.get(id); const found = row?.opts.filter((entry) => clean(entry.text).startsWith(prefix)); if (found?.length === 1) { Object.assign(row, { key: row.opts.indexOf(found[0]), why }); delete row.ungraded } }
  for (const [id, message] of Object.entries(part('reviewedWarnings', {}))) if (byId.has(id)) byId.get(id).ungraded = message
  for (const [id, text] of Object.entries(part('reviewedAnswers', {}))) { const key = byId.get(id)?.opts.findIndex((entry) => entry.text === text) ?? -1; if (key >= 0) byId.get(id).key = key }
  const byRef = new Map(rows.flatMap((row) => row.refs.map((ref) => [ref, row])))
  const leader = new Map()
  for (const group of index.groups) { const cards = group.map((id) => byId.get(id) || byRef.get(id)).filter(Boolean); for (const card of cards) leader.set(card.id, cards[0].id) }
  const chosen = new Set()
  for (const id of [...(index.order || []), ...rows.map((row) => row.id)]) { const row = byId.get(id) || byRef.get(id); const top = row && (leader.get(row.id) || row.id); if (top && !Object.hasOwn(index.variants || {}, top)) chosen.add(top) }
  const hints = part('sourceHints', {})
  const explained = part('optionExplanations', {})
  const files = part('imageFiles', {})
  const picture = (url) => files[url] ? `${WORKSHOP}/ilustracje/${encodeURIComponent(files[url])}` : address(url)
  const questions = []
  let skipped = 0
  for (const id of chosen) {
    const row = byId.get(id)
    const { key, opts } = row
    const doubtful = row.ungraded || row.refs.some((ref) => ['EE:604', 'EE:625', 'EE:629'].includes(ref)) || (/terabajt|1 tb/i.test(row.title) && clean(opts[key]?.text).startsWith('1024'))
    if (row.lazy || doubtful || !clean(row.title) || opts.length !== 4 || !(key >= 0 && key < 4) || opts.filter((entry) => !clean(entry.text) && !entry.pics?.length).length > 1) { skipped += 1; continue }
    const places = [key, ...[0, 1, 2, 3].filter((at) => at !== key)]
    const code = []
    const question = tidy(clean(row.title).replace(/```(?:\w*\n)?([\s\S]*?)```/g, (_, block) => { code.push(block.replace(/^\n+|\s+$/g, '')); return '\n' }))
    const pictures = opts.map((entry) => entry.pics?.length ? picture(entry.pics[0]) : '')
    const notes = explained[id]
    questions.push({
      id: `pra-${id.replace(/\W+/g, '-')}`, question: question || 'Wybierz poprawną odpowiedź.', code: code.join('\n\n'), images: (row.pics || []).map(picture).filter(Boolean),
      answers: places.map((at) => clean(opts[at].text).replace(/```(?:\w*\n)?|```/g, '') || (opts[at].pics?.length ? '' : '(brak treści w źródle)')), pictures: pictures.some(Boolean) ? places.map((at) => pictures[at]) : undefined,
      order: [0, 1, 2, 3].map((at) => places.indexOf(at)), why: clean(row.why || row.refs.map((ref) => hints[ref]).find(Boolean)), notes: Array.isArray(notes) && notes.length === 4 ? places.map((at) => clean(notes[at])) : undefined,
      topic: classify(`${row.tag || ''} ${question}`, opts.map((entry) => entry.text).join(' ')), source: [WORKSHOP_NAMES[row.source] || 'Pracownia INF.04', address(row.url)],
    })
  }
  return { questions, skipped, problem: questions.length ? '' : 'W plikach nie ma pytań z podaną poprawną odpowiedzią.' }
}
