// Import pytań ze strony wyników egzaminu próbnego w serwisie zawodowe.edu.pl.
// Uczeń sam kopiuje stronę lub wczytuje zapisany plik. Aplikacja niczego nie pobiera i nie zawiera treści tego serwisu.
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
