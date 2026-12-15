// Aplikacja webowa na egzaminie INF.04: jeden komponent React ze stylami Bootstrapa.
const jsx = (task) => ({ workspace: 'react', ...task })
const label = (ui, pattern) => { const entry = ui.all('label').find((item) => pattern.test(ui.text(item))); if (!entry) throw new Error(`Brakuje etykiety pasującej do pola (${String(pattern).slice(1, -2)}).`); return (entry.htmlFor && ui.one(`#${entry.htmlFor}`)) || entry.querySelector('input, select, textarea') || (() => { throw new Error('Etykieta nie jest połączona z polem. Użyj htmlFor i id.') })() }
const classes = (element, ...names) => names.every((name) => element.classList.contains(name))
const noDom = (_, code) => !/document\s*\.|window\s*\.\s*alert/.test(code) || 'Zmieniaj stan komponentu zamiast elementów strony przez document.'
const PHOTOS = `const zdjecia = [
  { id: 0, alt: "Maki", plik: "kwiat1.svg", kategoria: 1, pobrania: 35 },
  { id: 1, alt: "Fiołki", plik: "kwiat2.svg", kategoria: 1, pobrania: 43 },
  { id: 2, alt: "Kot", plik: "zwierze1.svg", kategoria: 2, pobrania: 2 },
  { id: 3, alt: "Wilk", plik: "zwierze2.svg", kategoria: 2, pobrania: 0 },
  { id: 4, alt: "Lis", plik: "zwierze3.svg", kategoria: 2, pobrania: 13 },
  { id: 5, alt: "Auto miejskie", plik: "auto1.svg", kategoria: 3, pobrania: 8 },
  { id: 6, alt: "Auto sportowe", plik: "auto2.svg", kategoria: 3, pobrania: 21 },
]`
const card = (ui, alt) => { const image = ui.all('img').find((entry) => entry.alt === alt); if (!image) throw new Error(`Nie widać zdjęcia „${alt}”.`); let box = image.parentElement; while (box && !box.querySelector('button')) box = box.parentElement; if (!box) throw new Error('Zdjęcie nie ma przycisku „Pobierz”.'); return box }

export const webTasks = [
  jsx({
    id: 'inf04-web-galeria', category: 'inf04-web', level: 'TRUDNY', title: 'Kategorie zdjęć', device: 'desktop',
    task: `Zbuduj galerię z tablicy zdjecia. Kategorie: 1 — Kwiaty, 2 — Zwierzęta, 3 — Samochody.
• U góry nagłówek h1 „Kategorie zdjęć” i trzy przełączniki Bootstrapa (form-check form-switch form-check-inline) z etykietami kategorii. Na początku wszystkie są włączone.
• Pod spodem widać tylko zdjęcia z włączonych kategorii. Każdy blok ma zdjęcie (klasy rounded i m-1), nagłówek h4 „Pobrań: …” oraz przycisk „Pobierz” (btn btn-success).
• „Pobierz” zwiększa liczbę pobrań tylko tego zdjęcia.
Pliki obrazów leżą w folderze /inf04/.`,
    hint: 'Trzymaj w stanie osobno tablicę zdjęć i obiekt z włączonymi kategoriami. Widoczne zdjęcia wybierz przez filter.',
    strongHint: 'ustawListe(lista.map((z) => z.id === id ? { ...z, pobrania: z.pobrania + 1 } : z)) tworzy nową tablicę ze zmienionym jednym zdjęciem.',
    code: `${PHOTOS}

export default function App() {
  return (
    <main className="container py-3">
      <h1>Kategorie zdjęć</h1>
    </main>
  )
}
`,
    solution: `import { useState } from 'react'

${PHOTOS}
const kategorie = [
  { id: 1, nazwa: "Kwiaty" },
  { id: 2, nazwa: "Zwierzęta" },
  { id: 3, nazwa: "Samochody" },
]

export default function App() {
  const [lista, ustawListe] = useState(zdjecia)
  const [wlaczone, ustawWlaczone] = useState({ 1: true, 2: true, 3: true })

  const pobierz = (id) => ustawListe(lista.map((zdjecie) => zdjecie.id === id ? { ...zdjecie, pobrania: zdjecie.pobrania + 1 } : zdjecie))

  return (
    <main className="container py-3">
      <h1>Kategorie zdjęć</h1>
      {kategorie.map((kategoria) => (
        <div key={kategoria.id} className="form-check form-switch form-check-inline">
          <input id={\`kategoria-\${kategoria.id}\`} type="checkbox" className="form-check-input" checked={wlaczone[kategoria.id]} onChange={(event) => ustawWlaczone({ ...wlaczone, [kategoria.id]: event.target.checked })} />
          <label htmlFor={\`kategoria-\${kategoria.id}\`} className="form-check-label">{kategoria.nazwa}</label>
        </div>
      ))}
      <div className="d-flex flex-wrap">
        {lista.filter((zdjecie) => wlaczone[zdjecie.kategoria]).map((zdjecie) => (
          <div key={zdjecie.id}>
            <img src={\`/inf04/\${zdjecie.plik}\`} alt={zdjecie.alt} className="rounded m-1" width="220" />
            <h4>Pobrań: {zdjecie.pobrania}</h4>
            <button type="button" className="btn btn-success" onClick={() => pobierz(zdjecie.id)}>Pobierz</button>
          </div>
        ))}
      </div>
    </main>
  )
}
`,
    reactChecks: [
      ['Trzy włączone przełączniki z etykietami', (ui) => ['Kwiaty', 'Zwierzęta', 'Samochody'].every((name) => { const field = label(ui, new RegExp(name)); return field.type === 'checkbox' && field.checked && Boolean(field.closest('.form-switch')) }) || 'Każdy przełącznik to checkbox w elemencie z klasą form-switch.'],
      ['Widać siedem zdjęć z klasami rounded i m-1', (ui) => ui.all('img').length === 7 && ui.all('img').every((image) => classes(image, 'rounded', 'm-1') && image.alt)],
      ['Przełącznik ukrywa i przywraca kategorię', (ui) => { const field = label(ui, /Zwierzęta/); ui.click(field); const hidden = ui.all('img').length === 4; ui.click(label(ui, /Zwierzęta/)); return hidden && ui.all('img').length === 7 }],
      ['„Pobierz” zwiększa licznik tylko swojego zdjęcia', (ui) => { const button = () => card(ui, 'Fiołki').querySelector('button'); ui.click(button()); ui.click(button()); return /45/.test(ui.text(card(ui, 'Fiołki'))) && /35/.test(ui.text(card(ui, 'Maki'))) }],
      ['Licznik nie ginie po ukryciu kategorii', (ui) => { ui.click(card(ui, 'Lis').querySelector('button')); ui.click(label(ui, /Zwierzęta/)); ui.click(label(ui, /Zwierzęta/)); return /14/.test(ui.text(card(ui, 'Lis'))) }],
      ['Zielone przyciski i lista przez map z key', (ui, code) => ui.all('img').every((image) => classes(card(ui, image.alt).querySelector('button'), 'btn', 'btn-success')) && /\.map\s*\(/.test(code) && /\bkey\s*=\s*\{/.test(code)],
    ],
  }),
  jsx({
    id: 'inf04-web-film', category: 'inf04-web', level: 'ŚREDNI', title: 'Formularz filmu',
    task: `Przygotuj formularz dodawania filmu ze stylami Bootstrapa.
• Pole „Tytuł filmu” (form-control) i lista „Rodzaj” (form-control lub form-select) z opcjami: pusta, Komedia, Obyczajowy, Sensacyjny, Horror. Wartości opcji to 0, 1, 2, 3, 4.
• Przycisk „Dodaj” (btn btn-primary) zatwierdza formularz.
• Po zatwierdzeniu wypisz w konsoli: tytul: …; rodzaj: … — rodzaj jako numer, np. „tytul: Rejs; rodzaj: 1”.
Formularz nie może przeładować strony.`,
    hint: 'Zdarzenie onSubmit należy do form, a nie do przycisku. Zacznij jego obsługę od event.preventDefault().',
    strongHint: 'Pole: value={tytul} i onChange={(event) => ustawTytul(event.target.value)}. Tak samo działa select.',
    code: `export default function App() {
  return (
    <form className="p-3">

    </form>
  )
}
`,
    solution: `import { useState } from 'react'

const rodzaje = ["", "Komedia", "Obyczajowy", "Sensacyjny", "Horror"]

export default function App() {
  const [tytul, ustawTytul] = useState("")
  const [rodzaj, ustawRodzaj] = useState("0")

  const dodaj = (event) => {
    event.preventDefault()
    console.log(\`tytul: \${tytul}; rodzaj: \${rodzaj}\`)
  }

  return (
    <form className="p-3" onSubmit={dodaj}>
      <div className="form-group mb-3">
        <label htmlFor="tytul">Tytuł filmu</label>
        <input id="tytul" type="text" className="form-control" value={tytul} onChange={(event) => ustawTytul(event.target.value)} />
      </div>
      <div className="form-group mb-3">
        <label htmlFor="rodzaj">Rodzaj</label>
        <select id="rodzaj" className="form-control" value={rodzaj} onChange={(event) => ustawRodzaj(event.target.value)}>
          {rodzaje.map((nazwa, numer) => <option key={numer} value={numer}>{nazwa}</option>)}
        </select>
      </div>
      <button type="submit" className="btn btn-primary">Dodaj</button>
    </form>
  )
}
`,
    reactChecks: [
      ['Pole tytułu z etykietą i klasą form-control', (ui) => classes(label(ui, /Tytuł filmu/), 'form-control')],
      ['Lista z pięcioma opcjami o wartościach 0–4', (ui) => { const select = label(ui, /Rodzaj/); return select.localName === 'select' && [...select.options].map((entry) => entry.value).join() === '0,1,2,3,4' && ['Komedia', 'Obyczajowy', 'Sensacyjny', 'Horror'].every((name, index) => select.options[index + 1].text === name) }],
      ['Przycisk „Dodaj” typu submit z klasami btn btn-primary', (ui) => { const button = ui.button(/^dodaj$/i); return button.type === 'submit' && classes(button, 'btn', 'btn-primary') }],
      ['Zatwierdzenie nie przeładowuje strony', (ui) => ui.submit()],
      ['W konsoli pojawia się „tytul: Rejs; rodzaj: 3”', (ui) => { ui.type(label(ui, /Tytuł filmu/), 'Rejs'); ui.choose(label(ui, /Rodzaj/), '3'); ui.submit(); return ui.logs.some((line) => /tytul:\s*Rejs;\s*rodzaj:\s*3/.test(line)) || `W konsoli jest: ${ui.logs.at(-1) || 'nic'}` }],
    ],
  }),
  jsx({
    id: 'inf04-web-kursy', category: 'inf04-web', level: 'ŚREDNI', title: 'Zapis na kurs',
    task: `Strona pokazuje kursy z tablicy i przyjmuje zapisy.
• h2 „Liczba kursów: 3” (z długości tablicy) i lista numerowana ol z nazwami kursów.
• Formularz z polami „Imię i nazwisko:” oraz „Numer kursu:” (type="number", oba form-control) i przycisk „Zapisz do kursu” (btn btn-primary).
• Po zatwierdzeniu wypisz w konsoli imię i nazwisko, a w drugim wpisie nazwę wybranego kursu. Gdy kurs o takim numerze nie istnieje, drugi wpis brzmi „Nieprawidłowy numer kursu”.`,
    hint: 'Numeracja na liście zaczyna się od 1, a tablica od 0. Wartość pola tekstowego jest napisem — zamień ją przez Number().',
    strongHint: 'const kurs = kursy[Number(numer) - 1]; console.log(kurs ?? "Nieprawidłowy numer kursu")',
    code: `const kursy = ["Programowanie w C#", "Angular dla początkujących", "Kurs Django"]

export default function App() {
  return <div className="p-3"></div>
}
`,
    solution: `import { useState } from 'react'

const kursy = ["Programowanie w C#", "Angular dla początkujących", "Kurs Django"]

export default function App() {
  const [osoba, ustawOsobe] = useState("")
  const [numer, ustawNumer] = useState("")

  const zapisz = (event) => {
    event.preventDefault()
    console.log(osoba)
    console.log(kursy[Number(numer) - 1] ?? "Nieprawidłowy numer kursu")
  }

  return (
    <div className="p-3">
      <h2>Liczba kursów: {kursy.length}</h2>
      <ol>
        {kursy.map((kurs) => <li key={kurs}>{kurs}</li>)}
      </ol>
      <form onSubmit={zapisz}>
        <div className="form-group mb-2">
          <label htmlFor="osoba">Imię i nazwisko:</label>
          <input id="osoba" type="text" className="form-control" value={osoba} onChange={(event) => ustawOsobe(event.target.value)} />
        </div>
        <div className="form-group mb-2">
          <label htmlFor="numer">Numer kursu:</label>
          <input id="numer" type="number" className="form-control" value={numer} onChange={(event) => ustawNumer(event.target.value)} />
        </div>
        <button type="submit" className="btn btn-primary">Zapisz do kursu</button>
      </form>
    </div>
  )
}
`,
    reactChecks: [
      ['Nagłówek „Liczba kursów: 3” i lista ol', (ui, code) => /Liczba kursów:\s*3/.test(ui.text(ui.one('h2'))) && ui.all('ol li').length === 3 && /\.length/.test(code)],
      ['Dwa pola z etykietami i klasą form-control', (ui) => classes(label(ui, /Imię i nazwisko/), 'form-control') && label(ui, /Numer kursu/).type === 'number' && classes(label(ui, /Numer kursu/), 'form-control')],
      ['Przycisk „Zapisz do kursu”', (ui) => classes(ui.button(/zapisz do kursu/i), 'btn', 'btn-primary')],
      ['W konsoli są osoba i nazwa kursu', (ui) => { ui.type(label(ui, /Imię/), 'Ewa Lis'); ui.type(label(ui, /Numer/), '2'); ui.submit(); return ui.logs.slice(-2).join('|') === 'Ewa Lis|Angular dla początkujących' || `W konsoli jest: ${ui.logs.slice(-2).join(', ') || 'nic'}` }],
      ['Numery 0 i 4 dają „Nieprawidłowy numer kursu”', (ui) => ['0', '4'].every((number) => { ui.type(label(ui, /Imię/), 'Ewa Lis'); ui.type(label(ui, /Numer/), number); ui.submit(); return ui.logs.at(-1) === 'Nieprawidłowy numer kursu' })],
    ],
  }),
  jsx({
    id: 'inf04-web-hasla', category: 'inf04-web', level: 'TRUDNY', title: 'Menedżer haseł',
    task: `Formularz zapisuje dane logowania do tabeli.
• Pola: „Adres WWW”, „Login”, „Hasło” oraz checkbox „Generuj hasło automatycznie”.
• Zaznaczony checkbox wyłącza pole hasła (disabled). Przy zapisie powstaje wtedy losowe hasło o długości 10 znaków.
• „Zapisz” dodaje wiersz do tabeli Bootstrapa (klasa table) z adresem, loginem i hasłem, a potem czyści trzy pola tekstowe.
• Gdy adres lub login jest pusty, nic nie dodawaj i pokaż alert Bootstrapa (alert alert-danger) „Uzupełnij adres i login”. Po poprawnym zapisie alert znika.`,
    hint: 'Hasło losuj w funkcji: w pętli dobieraj znak z napisu ze wszystkimi dozwolonymi znakami.',
    strongHint: 'znaki[Math.floor(Math.random() * znaki.length)] daje losowy znak. Nowy wpis dodasz przez ustawWpisy([...wpisy, { adres, login, haslo }]).',
    code: `const znaki = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"

export default function App() {
  return <main className="container py-3"><h1 className="h3">Menedżer haseł</h1></main>
}
`,
    solution: `import { useState } from 'react'

const znaki = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"

function losoweHaslo(dlugosc) {
  let haslo = ""
  for (let i = 0; i < dlugosc; i += 1) haslo += znaki[Math.floor(Math.random() * znaki.length)]
  return haslo
}

export default function App() {
  const [adres, ustawAdres] = useState("")
  const [login, ustawLogin] = useState("")
  const [haslo, ustawHaslo] = useState("")
  const [automat, ustawAutomat] = useState(false)
  const [wpisy, ustawWpisy] = useState([])
  const [blad, ustawBlad] = useState(false)

  const zapisz = (event) => {
    event.preventDefault()
    const brak = !adres.trim() || !login.trim()
    ustawBlad(brak)
    if (brak) return
    ustawWpisy([...wpisy, { adres, login, haslo: automat ? losoweHaslo(10) : haslo }])
    ustawAdres("")
    ustawLogin("")
    ustawHaslo("")
  }

  return (
    <main className="container py-3">
      <h1 className="h3">Menedżer haseł</h1>
      {blad && <div className="alert alert-danger">Uzupełnij adres i login</div>}
      <form onSubmit={zapisz}>
        <label htmlFor="adres" className="form-label">Adres WWW</label>
        <input id="adres" type="text" className="form-control mb-2" value={adres} onChange={(event) => ustawAdres(event.target.value)} />
        <label htmlFor="login" className="form-label">Login</label>
        <input id="login" type="text" className="form-control mb-2" value={login} onChange={(event) => ustawLogin(event.target.value)} />
        <label htmlFor="haslo" className="form-label">Hasło</label>
        <input id="haslo" type="text" className="form-control mb-2" value={haslo} disabled={automat} onChange={(event) => ustawHaslo(event.target.value)} />
        <div className="form-check mb-3">
          <input id="automat" type="checkbox" className="form-check-input" checked={automat} onChange={(event) => ustawAutomat(event.target.checked)} />
          <label htmlFor="automat" className="form-check-label">Generuj hasło automatycznie</label>
        </div>
        <button type="submit" className="btn btn-primary">Zapisz</button>
      </form>
      <table className="table mt-3">
        <thead><tr><th>Adres WWW</th><th>Login</th><th>Hasło</th></tr></thead>
        <tbody>
          {wpisy.map((wpis, numer) => <tr key={numer}><td>{wpis.adres}</td><td>{wpis.login}</td><td>{wpis.haslo}</td></tr>)}
        </tbody>
      </table>
    </main>
  )
}
`,
    reactChecks: (() => {
      const fill = (ui, adres, login, haslo) => { ui.type(label(ui, /Adres/), adres); ui.type(label(ui, /^Login/), login); if (haslo) ui.type(label(ui, /^Hasło/), haslo); ui.submit() }
      const rows = (ui) => ui.all('tbody tr').map((row) => [...row.children].map((cell) => ui.text(cell)))
      return [
        ['Cztery pola z etykietami', (ui) => ['Adres', '^Login', '^Hasło'].every((name) => classes(label(ui, new RegExp(name)), 'form-control')) && label(ui, /Generuj/).type === 'checkbox'],
        ['Zapis dodaje wiersz do tabeli i czyści pola', (ui) => { fill(ui, 'https://example.com', 'ola', 'tajne1'); return Boolean(ui.one('table.table')) && rows(ui).some((row) => row.join('|').includes('https://example.com|ola|tajne1')) && [/Adres/, /^Login/, /^Hasło/].every((name) => label(ui, name).value === '') }],
        ['Kolejne wpisy nie zastępują poprzednich', (ui) => { fill(ui, 'a.pl', 'ola', '1'); fill(ui, 'b.pl', 'jan', '2'); return rows(ui).length === 2 }],
        ['Checkbox wyłącza pole hasła', (ui) => { ui.click(label(ui, /Generuj/)); return label(ui, /^Hasło/).disabled }],
        ['Generowane hasła mają 10 znaków i są różne', (ui) => { ui.click(label(ui, /Generuj/)); fill(ui, 'a.pl', 'ola'); fill(ui, 'b.pl', 'jan'); const made = rows(ui).map((row) => row.at(-1)); return made.length === 2 && made.every((value) => value.length === 10) && made[0] !== made[1] }],
        ['Puste pola dają czerwony alert, który potem znika', (ui) => { ui.submit(); const shown = ui.all('.alert.alert-danger').some((entry) => /Uzupełnij adres i login/.test(ui.text(entry))) && !rows(ui).length; fill(ui, 'a.pl', 'ola', 'x'); return shown && !ui.all('.alert-danger').length }],
      ]
    })(),
  }),
]

export const examWeb = jsx({
  id: 'inf04-egz-web', category: 'inf04-exam', level: 'EGZAMIN', title: 'Aplikacja webowa: wydatki', device: 'desktop',
  task: `Wykonaj w jednym komponencie React aplikację „Dziennik wydatków”. Style tylko z Bootstrapa.
• Nagłówek h1 „Dziennik wydatków”.
• Formularz: pole „Opis”, pole „Kwota” (type="number"), lista „Kategoria” z opcjami Jedzenie, Transport, Rozrywka; wszystkie z klasą form-control lub form-select. Przycisk „Dodaj wydatek” (btn btn-primary).
• Zatwierdzenie dodaje wydatek do listy ul z klasą list-group. Element li (list-group-item) pokazuje opis, kategorię i kwotę.
• Wydatku z pustym opisem albo kwotą nie większą od 0 nie dodawaj.
• Każdy element listy ma przycisk „Usuń” (btn btn-danger), który usuwa tylko ten wydatek.
• Pod listą akapit „Razem: 12.50 zł” z sumą widocznych wydatków, zawsze z dwoma miejscami po przecinku.
• Lista „Pokaż” z opcjami Wszystkie, Jedzenie, Transport, Rozrywka filtruje wydatki i sumę.`,
  hint: 'Sumę i widoczną listę obliczaj z tablicy wydatków. Nie trzymaj ich w osobnym stanie.', strongHint: 'widoczne.reduce((suma, w) => suma + w.kwota, 0).toFixed(2)',
  code: `export default function App() {\n  return null\n}\n`,
  solution: `import { useState } from 'react'

const kategorie = ["Jedzenie", "Transport", "Rozrywka"]

export default function App() {
  const [wydatki, ustawWydatki] = useState([])
  const [opis, ustawOpis] = useState("")
  const [kwota, ustawKwote] = useState("")
  const [kategoria, ustawKategorie] = useState(kategorie[0])
  const [filtr, ustawFiltr] = useState("Wszystkie")
  const [numer, ustawNumer] = useState(1)

  const dodaj = (event) => {
    event.preventDefault()
    if (!opis.trim() || !(Number(kwota) > 0)) return
    ustawWydatki([...wydatki, { id: numer, opis, kategoria, kwota: Number(kwota) }])
    ustawNumer(numer + 1)
    ustawOpis("")
    ustawKwote("")
  }

  const widoczne = wydatki.filter((wydatek) => filtr === "Wszystkie" || wydatek.kategoria === filtr)
  const suma = widoczne.reduce((razem, wydatek) => razem + wydatek.kwota, 0)

  return (
    <main className="container py-3">
      <h1>Dziennik wydatków</h1>
      <form onSubmit={dodaj}>
        <label htmlFor="opis">Opis</label>
        <input id="opis" type="text" className="form-control mb-2" value={opis} onChange={(event) => ustawOpis(event.target.value)} />
        <label htmlFor="kwota">Kwota</label>
        <input id="kwota" type="number" step="0.01" className="form-control mb-2" value={kwota} onChange={(event) => ustawKwote(event.target.value)} />
        <label htmlFor="kategoria">Kategoria</label>
        <select id="kategoria" className="form-select mb-3" value={kategoria} onChange={(event) => ustawKategorie(event.target.value)}>
          {kategorie.map((nazwa) => <option key={nazwa}>{nazwa}</option>)}
        </select>
        <button type="submit" className="btn btn-primary mb-4">Dodaj wydatek</button>
      </form>
      <label htmlFor="filtr">Pokaż</label>
      <select id="filtr" className="form-select mb-3" value={filtr} onChange={(event) => ustawFiltr(event.target.value)}>
        {["Wszystkie", ...kategorie].map((nazwa) => <option key={nazwa}>{nazwa}</option>)}
      </select>
      <ul className="list-group">
        {widoczne.map((wydatek) => (
          <li key={wydatek.id} className="list-group-item d-flex justify-content-between align-items-center">
            {wydatek.opis} ({wydatek.kategoria}): {wydatek.kwota.toFixed(2)} zł
            <button type="button" className="btn btn-danger" onClick={() => ustawWydatki(wydatki.filter((inny) => inny.id !== wydatek.id))}>Usuń</button>
          </li>
        ))}
      </ul>
      <p className="mt-3">Razem: {suma.toFixed(2)} zł</p>
    </main>
  )
}
`,
  reactChecks: (() => {
    const add = (ui, opis, kwota, kategoria = 'Jedzenie') => { ui.type(label(ui, /^Opis/), opis); ui.type(label(ui, /^Kwota/), kwota); ui.choose(label(ui, /^Kategoria/), kategoria); ui.submit() }
    const rows = (ui) => ui.all('ul.list-group li.list-group-item')
    return [
      ['Nagłówek i cztery pola ze stylami Bootstrapa', (ui) => /Dziennik wydatków/.test(ui.text(ui.one('h1'))) && [/^Opis/, /^Kwota/, /^Kategoria/, /^Pokaż/].every((name) => { const field = label(ui, name); return field.classList.contains('form-control') || field.classList.contains('form-select') })],
      ['Dodany wydatek trafia na listę', (ui) => { add(ui, 'Bilet', '4.4', 'Transport'); return rows(ui).length === 1 && /Bilet/.test(ui.text(rows(ui)[0])) && /Transport/.test(ui.text(rows(ui)[0])) }],
      ['Pusty opis i kwota 0 są odrzucane', (ui) => { add(ui, '', '5'); add(ui, 'Zero', '0'); add(ui, 'Minus', '-3'); return rows(ui).length === 0 }],
      ['Suma ma dwa miejsca po przecinku', (ui) => { const start = /Razem:\s*0[.,]00\s*zł/.test(ui.text()); add(ui, 'A', '0.1'); add(ui, 'B', '0.2'); return start && /Razem:\s*0[.,]30\s*zł/.test(ui.text()) }],
      ['„Usuń” kasuje tylko jeden wydatek', (ui) => { add(ui, 'Chleb', '5'); add(ui, 'Chleb', '5'); add(ui, 'Kino', '20', 'Rozrywka'); const button = rows(ui)[1].querySelector('button'); if (!classes(button, 'btn', 'btn-danger')) return 'Przycisk „Usuń” ma mieć klasy btn btn-danger.'; ui.click(button); return rows(ui).length === 2 && /Razem:\s*25[.,]00/.test(ui.text()) }],
      ['Filtr zmienia listę i sumę', (ui) => { add(ui, 'Chleb', '5'); add(ui, 'Kino', '20', 'Rozrywka'); ui.choose(label(ui, /^Pokaż/), 'Rozrywka'); const filtered = rows(ui).length === 1 && /Razem:\s*20[.,]00/.test(ui.text()); ui.choose(label(ui, /^Pokaż/), 'Wszystkie'); return filtered && rows(ui).length === 2 }],
      ['Lista powstaje przez map z key', (_, code) => /\.map\s*\(/.test(code) && /\bkey\s*=\s*\{/.test(code)],
      ['Zmiany idą przez stan, bez document', (ui, code) => /useState/.test(code) && noDom(ui, code)],
    ]
  })(),
})
