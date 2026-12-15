// Warunki zadań React. Każda funkcja dostaje uruchomiony komponent (ui) i sprawdza, co widzi i robi użytkownik.
const HEADINGS = 'h1, h2, h3, h4, h5, h6'
const number = (ui) => Number(/-?\d+/.exec(ui.all(HEADINGS).map((entry) => ui.text(entry)).find((text) => /\d/.test(text)) || '')?.[0] ?? NaN)
const items = (ui) => ui.all('li')
const outside = (ui) => { const copy = ui.container.cloneNode(true); copy.querySelectorAll('ul, ol, form').forEach((entry) => entry.remove()); return ui.text(copy) }
const price = (ui, value) => new RegExp(`(^|[^\\d])${value}[.,]00`).test(ui.text())
const hasKeys = (_, code) => /\bkey\s*=\s*\{/.test(code) || 'Dodaj atrybut key={…}.'
const row = (ui, text) => items(ui).find((entry) => ui.text(entry).includes(text))
const cartButton = (ui, pattern) => ui.all('button').filter((entry) => pattern.test(ui.text(entry)))
const PLUS = /^[+＋]$/
const MINUS = /^[−–-]$/

export const reactChecks = {
  'react-task-jsx': [
    ['Nagłówek h1 z nazwą projektu', (ui) => ui.text(ui.one('h1')).length > 0],
    ['Akapit z krótkim opisem', (ui) => ui.all('p').some((entry) => ui.text(entry).length > 3)],
  ],
  'react-task-component': [
    ['App używa Greeting co najmniej dwa razy', (_, code) => (code.match(/<Greeting\b/g) || []).length >= 2],
    ['Na stronie są dwa powitania z różnymi imionami', (ui) => new Set(ui.all(HEADINGS).map((entry) => ui.text(entry))).size >= 2],
  ],
  'react-task-state': [
    ['„Dodaj” zwiększa wynik o 1', (ui) => { const before = number(ui); ui.click(ui.button(/dodaj/i)); return number(ui) === before + 1 }],
    ['„Odejmij” zmniejsza wynik o 1', (ui) => { const before = number(ui); ui.click(ui.button(/odejmij/i)); return number(ui) === before - 1 }],
    ['Wynik zmienia się przy każdym kliknięciu', (ui) => { const before = number(ui); for (let step = 0; step < 3; step += 1) ui.click(ui.button(/dodaj/i)); return number(ui) === before + 3 }],
  ],
  'react-task-map': [
    ['Trzy elementy li z tytułami zadań', (ui) => items(ui).length === 3 && ['Poznaj JSX', 'Zbuduj komponent', 'Użyj stanu'].every((title) => row(ui, title))],
    ['Lista powstaje przez map', (_, code) => /\.map\s*\(/.test(code)],
    ['Każdy element ma klucz key', hasKeys],
  ],
  'react-task-filter': [
    ['Na początku widać wszystkie zadania', (ui) => items(ui).length === 3],
    ['Wpisanie „JSX” zostawia jedno zadanie', (ui) => { ui.type(ui.one('input'), 'JSX'); return items(ui).length === 1 && Boolean(row(ui, 'Poznaj JSX')) }],
    ['Wielkość liter nie ma znaczenia', (ui) => { ui.type(ui.one('input'), 'zbuduj KOMP'); return items(ui).length === 1 && Boolean(row(ui, 'Zbuduj komponent')) }],
    ['Po wyczyszczeniu pola lista wraca', (ui) => { ui.type(ui.one('input'), 'xyz'); const empty = items(ui).length === 0; ui.type(ui.one('input'), ''); return empty && items(ui).length === 3 }],
  ],
  'react-task-app': [
    ['Formularz dodaje nowe zadanie', (ui) => { ui.type(ui.one('form input'), 'Nowe ćwiczenie'); ui.submit(); return Boolean(row(ui, 'Nowe ćwiczenie')) && items(ui).length === 2 }],
    ['Wysłanie formularza nie przeładowuje strony', (ui) => { ui.type(ui.one('form input'), 'Test'); return ui.submit() || 'Użyj event.preventDefault().' }],
    ['Zadanie można oznaczyć jako wykonane', (ui) => { const entry = items(ui)[0]; const before = ui.state(entry); ui.click(entry.querySelector('input, button') || entry); return !entry.isConnected && !ui.container.contains(entry) ? false : ui.state(entry) !== before }],
    ['Filtr ukrywa część zadań', (ui) => {
      ui.type(ui.one('form input'), 'Drugie'); ui.submit()
      ui.click(items(ui)[0].querySelector('input, button') || items(ui)[0])
      return ui.all('button, input[type=checkbox]').filter((entry) => !entry.closest('li, form')).some((entry) => { const before = items(ui).length; ui.click(entry); return items(ui).length < before })
    }],
  ],
  'react-task-site': [
    ['Pasek nawigacji i stopka', (ui) => Boolean(ui.one('nav') && ui.one('footer'))],
    ['Trzy karty kursów w siatce: row i col-md-4', (ui) => ui.all('.row > .col-md-4').length >= 3],
    ['Kursy powstają z tablicy przez map z key', (_, code) => /courses\s*\.map\s*\(/.test(code) && /\bkey\s*=\s*\{/.test(code)],
    ['Przycisk zmienia etykietę po kliknięciu', (ui) => ui.all('button').some((entry) => { const before = ui.text(entry); ui.click(entry); return ui.text(entry) !== before })],
  ],
  'react-task-conditional': [
    ['Kliknięcie pokazuje komunikat', (ui) => { const before = outside(ui).replace(ui.text(ui.one('button')), ''); ui.click(ui.one('button')); return outside(ui).replace(ui.text(ui.one('button')), '').length > before.length }],
    ['Drugie kliknięcie ukrywa komunikat', (ui) => { const before = ui.text(); ui.click(ui.one('button')); const middle = ui.text(); ui.click(ui.one('button')); return middle !== before && ui.text() === before }],
    ['Etykieta przycisku zależy od stanu', (ui) => { const before = ui.text(ui.one('button')); ui.click(ui.one('button')); return ui.text(ui.one('button')) !== before }],
  ],
  'react-task-form': [
    ['W polu można pisać', (ui) => { ui.type(ui.one('input'), 'Ola'); return ui.one('input').value === 'Ola' }],
    ['Po wysłaniu widać powitanie z imieniem', (ui) => { ui.type(ui.one('input'), 'Bożena'); ui.submit(); return ui.text().includes('Bożena') }],
    ['Same spacje dają komunikat o błędzie', (ui) => { const before = ui.text(); ui.type(ui.one('input'), '   '); ui.submit(); return ui.text().length > before.length }],
    ['Wysłanie nie przeładowuje strony', (ui) => ui.submit() || 'Użyj event.preventDefault().'],
  ],
  'react-task-sort': [
    ['Kolejność: CSS, JavaScript, React', (ui) => items(ui).map((entry) => ui.text(entry).match(/CSS|JavaScript|React/)?.[0]).join() === 'CSS,JavaScript,React'],
    ['Sortowana jest kopia tablicy', (_, code) => /\.(sort|toSorted)\s*\(/.test(code) && /\[\s*\.\.\.|\.slice\s*\(|\.toSorted\s*\(|\.concat\s*\(|Array\.from/.test(code)],
    ['Każdy element ma klucz key', hasKeys],
  ],
  'react-task-delete': [
    ['Każde zadanie ma przycisk „Usuń”', (ui) => items(ui).length === 2 && items(ui).every((entry) => ui.button(/usuń/i, entry))],
    ['Usuwa pierwsze zadanie, a drugie zostaje', (ui) => { ui.click(ui.button(/usuń/i, items(ui)[0])); return items(ui).length === 1 && Boolean(row(ui, 'Drugie zadanie')) }],
    ['Usuwa drugie zadanie, a pierwsze zostaje', (ui) => { ui.click(ui.button(/usuń/i, items(ui)[1])); return items(ui).length === 1 && Boolean(row(ui, 'Pierwsze zadanie')) }],
  ],
  'react-task-holiday-list': [
    ['Lista pokazuje cztery początkowe zadania', (ui) => items(ui).length === 4 && ['choinkę', 'pierniki', 'kartki', 'mieszkanie'].every((text) => row(ui, text))],
    ['Poprawne zadanie trafia na listę, a pole się czyści', (ui) => { ui.type(ui.one('form input'), '  Zapakować prezenty '); ui.submit(); return items(ui).length === 5 && ui.one('form input').value === '' }],
    ['Tekst krótszy niż 3 znaki daje błąd i nie jest dodawany', (ui) => { const before = ui.text(); ui.type(ui.one('form input'), '  ab  '); ui.submit(); return items(ui).length === 4 && ui.text().length > before.length }],
    ['Checkbox przekreśla i wyszarza zadanie', (ui) => { ui.click(row(ui, 'pierniki')?.querySelector('input[type=checkbox]')); const entry = row(ui, 'pierniki'); return entry.outerHTML.includes('text-decoration-line-through') && entry.outerHTML.includes('text-secondary') }],
    ['Liczniki zmieniają się po oznaczeniu zadania', (ui) => { const before = outside(ui); ui.click(row(ui, 'pierniki')?.querySelector('input[type=checkbox]')); return /\d/.test(before) && outside(ui) !== before }],
    ['„Usuń” usuwa wybrane zadanie', (ui) => { ui.click(ui.button(/usuń/i, row(ui, 'kartki'))); return items(ui).length === 3 && !row(ui, 'kartki') }],
    ['Pusta lista pokazuje komunikat', (ui) => { const before = outside(ui).replace(/\d/g, ''); while (items(ui).length) { const count = items(ui).length; ui.click(ui.button(/usuń/i, items(ui)[0])); if (items(ui).length >= count) return false } return outside(ui).replace(/\d/g, '').length > before.length }],
  ],
  'react-task-cart': [
    ['Pięć produktów z ceną i przyciskiem „Dodaj do koszyka”', (ui) => cartButton(ui, /dodaj do koszyka/i).length === 5 && [100, 40, 30, 15, 10].every((value) => price(ui, value))],
    ['Pusty koszyk pokazuje „Koszyk jest pusty”', (ui) => ui.text().includes('Koszyk jest pusty')],
    ['Ponowne dodanie zwiększa ilość i wartość pozycji', (ui) => { const add = () => ui.click(cartButton(ui, /dodaj do koszyka/i)[0]); add(); add(); return !ui.text().includes('Koszyk jest pusty') && price(ui, 200) && cartButton(ui, PLUS).length === 1 }],
    ['„+” i „−” zmieniają ilość', (ui) => { ui.click(cartButton(ui, /dodaj do koszyka/i)[1]); ui.click(cartButton(ui, PLUS)[0]); const more = price(ui, 80); ui.click(cartButton(ui, MINUS)[0]); return more && !price(ui, 80) }],
    ['Zejście do zera usuwa pozycję', (ui) => { ui.click(cartButton(ui, /dodaj do koszyka/i)[2]); if (ui.text().includes('Koszyk jest pusty')) return false; ui.click(cartButton(ui, MINUS)[0]); return ui.text().includes('Koszyk jest pusty') }],
    ['Suma obejmuje wszystkie produkty', (ui) => { ui.click(cartButton(ui, /dodaj do koszyka/i)[0]); ui.click(cartButton(ui, /dodaj do koszyka/i)[3]); return price(ui, 115) }],
  ],
  'react-task-form-validation': [
    ['Puste pola dają komunikat o błędzie', (ui) => { const before = ui.text(); ui.submit(); return ui.text().length > before.length }],
    ['Jedno puste pole też jest błędem', (ui) => { ui.submit(); const error = ui.text(); ui.type(ui.one('input'), 'ola@example.com'); ui.submit(); const partial = ui.text(); ui.type(ui.one('textarea'), 'Dzień dobry'); ui.submit(); return error.length > 0 && partial !== ui.text() }],
    ['Wypełniony formularz pokazuje inny komunikat', (ui) => { const before = ui.text(); ui.submit(); const error = ui.text(); ui.type(ui.one('input'), 'ola@example.com'); ui.type(ui.one('textarea'), 'Dzień dobry'); ui.submit(); return ui.text() !== error && ui.text().length > before.length }],
    ['Wysłanie nie przeładowuje strony', (ui) => ui.submit() || 'Użyj event.preventDefault().'],
  ],
}
