// Zadania React: dane z serwera i podstrony, szukanie błędów oraz projekt w krokach.
// Serwer /api, localStorage i podstrony podaje components/jsx/lab.js. W warunkach ui.answer() wypuszcza odpowiedzi serwera.
import { change, projectSteps } from '../steps.js'

const rows = (ui) => ui.all('li')
const row = (ui, text) => { const found = rows(ui).find((entry) => ui.text(entry).includes(text)); if (!found) throw new Error(`Na liście nie ma pozycji „${text}”.`); return found }
const has = (ui, text) => ui.text().toLowerCase().includes(text.toLowerCase())
const asks = (ui, method) => ui.lab.calls.filter((call) => call.method === method)
const link = (ui, pattern) => { const found = ui.all('a').find((entry) => pattern.test(ui.text(entry))); if (!found) throw new Error('Nie znaleziono potrzebnego linku.'); return found }
const loaded = (test) => async (ui, code) => { await ui.answer(); return test(ui, code) }
const ENDLESS = 'Strona pyta serwer w kółko. Podaj useEffect tablicę zależności: [].'

const LOAD = `function App() {
  const [ksiazki, setKsiazki] = useState([])
  const [wczytywanie, setWczytywanie] = useState(true)

  useEffect(() => {
    fetch('/api/ksiazki')
      .then((odpowiedz) => odpowiedz.json())
      .then((dane) => {
        setKsiazki(dane)
        setWczytywanie(false)
      })
  }, [])

  return (
    <main className="container py-4">
      <h1 className="h3">Biblioteka</h1>
      {wczytywanie && <p>Wczytywanie…</p>}
      <ul className="list-group">
        {ksiazki.map((ksiazka) => (
          <li className="list-group-item" key={ksiazka.id}>{ksiazka.tytul}</li>
        ))}
      </ul>
    </main>
  )
}`
const ERROR = `function App() {
  const [ksiazki, setKsiazki] = useState([])
  const [stan, setStan] = useState('wczytywanie')

  async function wczytaj() {
    setStan('wczytywanie')
    try {
      const odpowiedz = await fetch('/api/ksiazki')
      if (!odpowiedz.ok) throw new Error('Błąd serwera')
      setKsiazki(await odpowiedz.json())
      setStan('gotowe')
    } catch {
      setStan('blad')
    }
  }

  useEffect(() => {
    wczytaj()
  }, [])

  return (
    <main className="container py-4">
      <h1 className="h3">Biblioteka</h1>
      {stan === 'wczytywanie' && <p>Wczytywanie…</p>}
      {stan === 'blad' && (
        <div className="alert alert-danger">
          Nie udało się wczytać książek.
          <button className="btn btn-sm btn-danger ms-2" onClick={wczytaj}>Spróbuj ponownie</button>
        </div>
      )}
      <ul className="list-group">
        {ksiazki.map((ksiazka) => (
          <li className="list-group-item" key={ksiazka.id}>{ksiazka.tytul}</li>
        ))}
      </ul>
    </main>
  )
}`
const SEARCH = `function App() {
  const [szukane, setSzukane] = useState('')
  const [ksiazki, setKsiazki] = useState([])

  useEffect(() => {
    fetch('/api/ksiazki')
      .then((odpowiedz) => odpowiedz.json())
      .then(setKsiazki)
  }, [])

  return (
    <main className="container py-4">
      <h1 className="h3">Szukaj książki</h1>
      <input className="form-control mb-3" placeholder="Tytuł" value={szukane} onChange={(event) => setSzukane(event.target.value)} />
      <ul className="list-group">
        {ksiazki.map((ksiazka) => (
          <li className="list-group-item" key={ksiazka.id}>{ksiazka.tytul}</li>
        ))}
      </ul>
    </main>
  )
}`
const POST = `function App() {
  const [ksiazki, setKsiazki] = useState([])
  const [tytul, setTytul] = useState('')
  const [blad, setBlad] = useState('')

  useEffect(() => {
    fetch('/api/ksiazki')
      .then((odpowiedz) => odpowiedz.json())
      .then(setKsiazki)
  }, [])

  async function dodaj(event) {
    event.preventDefault()
    // Wyślij tytuł na serwer i dopisz odpowiedź do listy
  }

  return (
    <main className="container py-4">
      <h1 className="h3">Nowa książka</h1>
      <form className="d-flex gap-2 mb-3" onSubmit={dodaj}>
        <input className="form-control" placeholder="Tytuł" value={tytul} onChange={(event) => setTytul(event.target.value)} />
        <button className="btn btn-primary">Dodaj</button>
      </form>
      {blad && <p className="text-danger">{blad}</p>}
      <ul className="list-group">
        {ksiazki.map((ksiazka) => (
          <li className="list-group-item" key={ksiazka.id}>{ksiazka.tytul}</li>
        ))}
      </ul>
    </main>
  )
}`
const CHANGE = `function App() {
  const [ksiazki, setKsiazki] = useState([])

  useEffect(() => {
    fetch('/api/ksiazki')
      .then((odpowiedz) => odpowiedz.json())
      .then(setKsiazki)
  }, [])

  async function zmien(ksiazka) {
    // PATCH: odwróć pole dostepna
  }

  async function usun(id) {
    // DELETE: usuń książkę z serwera, a potem z listy
  }

  return (
    <main className="container py-4">
      <h1 className="h3">Wypożyczalnia</h1>
      <ul className="list-group">
        {ksiazki.map((ksiazka) => (
          <li className="list-group-item d-flex gap-2 align-items-center" key={ksiazka.id}>
            <span className="me-auto">{ksiazka.tytul}</span>
            <button className="btn btn-sm btn-primary" onClick={() => zmien(ksiazka)}>{ksiazka.dostepna ? 'Wypożycz' : 'Oddaj'}</button>
            <button className="btn btn-sm btn-outline-danger" onClick={() => usun(ksiazka.id)}>Usuń</button>
          </li>
        ))}
      </ul>
    </main>
  )
}`
const NOTES = `function App() {
  const [notatki, setNotatki] = useState([])
  const [tekst, setTekst] = useState('')

  function dodaj(event) {
    event.preventDefault()
    if (!tekst.trim()) return
    setNotatki([...notatki, { id: Date.now() + Math.random(), tekst: tekst.trim() }])
    setTekst('')
  }

  return (
    <main className="container py-4">
      <h1 className="h3">Notatki</h1>
      <form className="d-flex gap-2 mb-3" onSubmit={dodaj}>
        <input className="form-control" placeholder="Nowa notatka" value={tekst} onChange={(event) => setTekst(event.target.value)} />
        <button className="btn btn-primary">Dodaj</button>
      </form>
      <ul className="list-group">
        {notatki.map((notatka) => (
          <li className="list-group-item d-flex" key={notatka.id}>
            <span className="me-auto">{notatka.tekst}</span>
            <button className="btn btn-sm btn-outline-danger" onClick={() => setNotatki(notatki.filter((inna) => inna.id !== notatka.id))}>Usuń</button>
          </li>
        ))}
      </ul>
    </main>
  )
}`
const PAGES = `import { BrowserRouter, Link, Route, Routes, useParams } from 'react-router-dom'

function Lista() {
  const [ksiazki, setKsiazki] = useState([])

  useEffect(() => {
    fetch('/api/ksiazki')
      .then((odpowiedz) => odpowiedz.json())
      .then(setKsiazki)
  }, [])

  return (
    <>
      <h1 className="h3">Książki</h1>
      <ul>
        {ksiazki.map((ksiazka) => (
          <li key={ksiazka.id}>{ksiazka.tytul}</li>
        ))}
      </ul>
    </>
  )
}

function Szczegoly() {
  // Odczytaj id z adresu i pobierz jedną książkę
  return <h1 className="h3">Szczegóły</h1>
}

function App() {
  return (
    <BrowserRouter>
      <nav className="navbar bg-body-tertiary px-3 gap-3 justify-content-start">
        <Link to="/">Książki</Link>
        <Link to="/regulamin">Regulamin</Link>
      </nav>
      <main className="container py-3">
        <Routes>
          <Route path="/" element={<Lista />} />
        </Routes>
      </main>
    </BrowserRouter>
  )
}`

const dataTasks = [
  {
    id: 'react-data-load', level: 'ŁATWY', title: 'Książki z serwera',
    task: 'Pobierz książki z adresu /api/ksiazki po otwarciu strony i pokaż ich tytuły na liście.\n• Dopóki dane nie przyjdą, pokaż napis „Wczytywanie…”.\n• Gdy przyjdą, napis ma zniknąć.\n• Strona ma zapytać serwer tylko raz.\nSerwer jest częścią ćwiczenia i odpowiada po chwili, tak jak prawdziwy.',
    hint: 'Żądanie wyślij w useEffect. Odpowiedź zamienia na dane metoda json(), a obie operacje trwają, więc użyj .then() albo await.',
    strongHint: 'useEffect(() => { fetch(\'/api/ksiazki\').then((odpowiedz) => odpowiedz.json()).then((dane) => { setKsiazki(dane); setWczytywanie(false) }) }, [])',
    code: change(LOAD, [[`  useEffect(() => {
    fetch('/api/ksiazki')
      .then((odpowiedz) => odpowiedz.json())
      .then((dane) => {
        setKsiazki(dane)
        setWczytywanie(false)
      })
  }, [])
`, '  // Pobierz książki z /api/ksiazki\n'], ["      {wczytywanie && <p>Wczytywanie…</p>}\n", '']]),
    solution: LOAD,
    reactChecks: [
      ['Przed odpowiedzią serwera widać „Wczytywanie…”', (ui) => has(ui, 'Wczytywanie') && !rows(ui).length],
      ['Lista pokazuje cztery tytuły z serwera', loaded((ui) => rows(ui).length === 4 && ['Solaris', 'Lalka', 'Hobbit', 'Cyberiada'].every((title) => row(ui, title)))],
      ['Po wczytaniu napis znika', async (ui) => { const before = has(ui, 'Wczytywanie'); await ui.answer(); return before && !has(ui, 'Wczytywanie') }],
      ['Strona pyta serwer tylko raz', loaded((ui) => asks(ui, 'GET').length === 1 || (asks(ui, 'GET').length ? ENDLESS : false))],
    ],
  },
  {
    id: 'react-data-error', level: 'ŚREDNI', title: 'Gdy serwer nie działa',
    task: 'Teraz strona zakłada, że serwer zawsze odpowie poprawnie. Obsłuż błąd:\n• Gdy odpowiedź ma status błędu (np. 500), pokaż „Nie udało się wczytać książek” i przycisk „Spróbuj ponownie”.\n• Napis „Wczytywanie…” ma wtedy zniknąć.\n• Przycisk wysyła żądanie jeszcze raz. Gdy się uda, pokaż listę i ukryj komunikat.\nBłąd zobaczysz w podglądzie, gdy na chwilę zmienisz adres na /api/nie-ma.',
    hint: 'fetch nie zgłasza wyjątku przy statusie 404 ani 500. Trzeba sprawdzić pole ok odpowiedzi.',
    strongHint: 'Przenieś pobieranie do funkcji wczytaj. W niej: if (!odpowiedz.ok) throw new Error(\'Błąd serwera\'), a w catch ustaw stan błędu. Funkcję wywołaj w useEffect i w onClick przycisku.',
    code: LOAD, solution: ERROR,
    reactChecks: [
      ['Poprawna odpowiedź dalej pokazuje listę', loaded((ui) => rows(ui).length === 4 && !has(ui, 'Nie udało się'))],
      ['Przy błędzie 500 widać komunikat', async (ui) => { await ui.answer(500); return has(ui, 'Nie udało się wczytać książek') }],
      ['Przy błędzie znika „Wczytywanie…”', async (ui) => { await ui.answer(500); return has(ui, 'Nie udało się') && !has(ui, 'Wczytywanie') }],
      ['„Spróbuj ponownie” wczytuje listę i chowa komunikat', async (ui) => { await ui.answer(500); ui.click(ui.button(/spróbuj ponownie/i)); await ui.answer(); return rows(ui).length === 4 && !has(ui, 'Nie udało się') }],
    ],
  },
  {
    id: 'react-data-search', level: 'TRUDNY', title: 'Wyszukiwanie na serwerze',
    task: 'Serwer sam filtruje książki: /api/ksiazki?szukaj=sol zwraca tylko tytuły z „sol”.\n• Po każdej zmianie pola wyślij nowe zapytanie z wpisanym tekstem i pokaż wynik.\n• Wpisany tekst może zawierać znaki takie jak & lub spacja, więc zakoduj go.\n• Odpowiedzi mogą przyjść w złej kolejności. Na liście ma zostać wynik ostatniego zapytania.',
    hint: 'Tekst, od którego zależy żądanie, musi być w tablicy zależności useEffect. Znaki specjalne koduje encodeURIComponent.',
    strongHint: 'W useEffect ustaw let aktualne = true, zapisuj dane tylko if (aktualne), a na końcu zwróć funkcję () => { aktualne = false }. React wywoła ją przed kolejnym zapytaniem.',
    code: SEARCH,
    solution: change(SEARCH, [[`    fetch('/api/ksiazki')
      .then((odpowiedz) => odpowiedz.json())
      .then(setKsiazki)
  }, [])`, `    let aktualne = true
    fetch(\`/api/ksiazki?szukaj=\${encodeURIComponent(szukane)}\`)
      .then((odpowiedz) => odpowiedz.json())
      .then((dane) => {
        if (aktualne) setKsiazki(dane)
      })
    return () => {
      aktualne = false
    }
  }, [szukane])`]]),
    reactChecks: [
      ['Na początku widać wszystkie książki', loaded((ui) => rows(ui).length === 4)],
      ['Wpisanie „cyb” zostawia Cyberiadę', async (ui) => { await ui.answer(); ui.type(ui.one('input'), 'cyb'); await ui.answer(); return rows(ui).length === 1 && Boolean(row(ui, 'Cyberiada')) }],
      ['Szuka serwer, a nie strona', async (ui) => { await ui.answer(); ui.type(ui.one('input'), 'hob'); await ui.answer(); return asks(ui, 'GET').some((call) => /[?&]szukaj=hob/.test(call.address)) }],
      ['Znaki specjalne są zakodowane', async (ui) => { await ui.answer(); ui.type(ui.one('input'), 'a&b'); await ui.answer(); return asks(ui, 'GET').some((call) => /szukaj=a%26b/.test(call.address)) || 'Użyj encodeURIComponent.' }],
      ['Spóźniona odpowiedź nie zastępuje nowszej', async (ui) => { await ui.answer(); ui.type(ui.one('input'), 'sol'); ui.type(ui.one('input'), 'hob'); ui.lab.pending.reverse(); await ui.answer(); return rows(ui).length === 1 && ui.text(rows(ui)[0]).includes('Hobbit') || 'Na liście został wynik starszego zapytania.' }],
    ],
  },
  {
    id: 'react-data-post', level: 'ŚREDNI', title: 'Wysyłanie formularza na serwer',
    task: 'Uzupełnij funkcję dodaj:\n• Wyślij metodą POST na /api/ksiazki obiekt { tytul } zapisany jako JSON.\n• Serwer odsyła nową książkę z nadanym id. Dopisz ją do listy i wyczyść pole.\n• Dla pustego tytułu serwer odpowiada błędem 400 i obiektem { blad }. Pokaż jego treść i nie dopisuj nic do listy.\n• Po udanym dodaniu komunikat o błędzie ma zniknąć.',
    hint: 'Drugi argument fetch to obiekt z polami method, headers i body. Treść zamienia na tekst JSON.stringify.',
    strongHint: 'const odpowiedz = await fetch(\'/api/ksiazki\', { method: \'POST\', headers: { \'Content-Type\': \'application/json\' }, body: JSON.stringify({ tytul }) }); const dane = await odpowiedz.json(); if (!odpowiedz.ok) { setBlad(dane.blad); return }',
    code: POST,
    solution: change(POST, [['    // Wyślij tytuł na serwer i dopisz odpowiedź do listy\n', `    const odpowiedz = await fetch('/api/ksiazki', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tytul }),
    })
    const dane = await odpowiedz.json()
    if (!odpowiedz.ok) {
      setBlad(dane.blad)
      return
    }
    setKsiazki((obecne) => [...obecne, dane])
    setTytul('')
    setBlad('')
`]]),
    reactChecks: [
      ['Formularz wysyła POST z tytułem', async (ui) => { await ui.answer(); ui.type(ui.one('input'), 'Eden'); ui.submit(); await ui.answer(); return asks(ui, 'POST').length === 1 && asks(ui, 'POST')[0].body?.tytul === 'Eden' }],
      ['Nowa książka pojawia się na liście', async (ui) => { await ui.answer(); ui.type(ui.one('input'), 'Eden'); ui.submit(); await ui.answer(); return rows(ui).length === 5 && Boolean(row(ui, 'Eden')) }],
      ['Pole czyści się po dodaniu', async (ui) => { await ui.answer(); ui.type(ui.one('input'), 'Eden'); ui.submit(); await ui.answer(); return ui.one('input').value === '' }],
      ['Pusty tytuł pokazuje „Podaj tytuł” z serwera', async (ui) => { await ui.answer(); ui.submit(); await ui.answer(); return has(ui, 'Podaj tytuł') && rows(ui).length === 4 }],
      ['Udane dodanie chowa komunikat', async (ui) => { await ui.answer(); ui.submit(); await ui.answer(); const before = has(ui, 'Podaj tytuł'); ui.type(ui.one('input'), 'Eden'); ui.submit(); await ui.answer(); return before && !has(ui, 'Podaj tytuł') }],
    ],
  },
  {
    id: 'react-data-change', level: 'ŚREDNI', title: 'Zmiana i usuwanie na serwerze',
    task: 'Uzupełnij dwie funkcje. Każda książka ma adres /api/ksiazki/id, np. /api/ksiazki/3.\n• zmien wysyła PATCH z odwróconą wartością pola dostepna, a potem podmienia książkę na liście danymi z odpowiedzi.\n• usun wysyła DELETE i dopiero po odpowiedzi usuwa książkę z listy. Odpowiedź na DELETE nie ma treści.\n• Gdy serwer odpowie błędem, lista ma zostać bez zmian.',
    hint: 'Do podmiany jednego elementu służy map, a do usunięcia filter. Przed zmianą listy sprawdź odpowiedz.ok.',
    strongHint: 'setKsiazki((obecne) => obecne.map((inna) => inna.id === nowa.id ? nowa : inna)). Po DELETE nie wywołuj json().',
    code: CHANGE,
    solution: change(CHANGE, [['    // PATCH: odwróć pole dostepna\n', `    const odpowiedz = await fetch(\`/api/ksiazki/\${ksiazka.id}\`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dostepna: !ksiazka.dostepna }),
    })
    if (!odpowiedz.ok) return
    const nowa = await odpowiedz.json()
    setKsiazki((obecne) => obecne.map((inna) => (inna.id === nowa.id ? nowa : inna)))
`], ['    // DELETE: usuń książkę z serwera, a potem z listy\n', `    const odpowiedz = await fetch(\`/api/ksiazki/\${id}\`, { method: 'DELETE' })
    if (!odpowiedz.ok) return
    setKsiazki((obecne) => obecne.filter((ksiazka) => ksiazka.id !== id))
`]]),
    reactChecks: [
      ['„Wypożycz” wysyła PATCH na adres tej książki', async (ui) => { await ui.answer(); ui.click(ui.button(/wypożycz/i, row(ui, 'Hobbit'))); await ui.answer(); const [call] = asks(ui, 'PATCH'); return Boolean(call) && /\/3$/.test(call.address) && call.body?.dostepna === false }],
      ['Przycisk zmienia się na „Oddaj” i z powrotem', async (ui) => { await ui.answer(); ui.click(ui.button(/wypożycz/i, row(ui, 'Hobbit'))); await ui.answer(); ui.click(ui.button(/oddaj/i, row(ui, 'Hobbit'))); await ui.answer(); return Boolean(ui.button(/wypożycz/i, row(ui, 'Hobbit'))) }],
      ['„Usuń” wysyła DELETE i usuwa książkę z listy', async (ui) => { await ui.answer(); ui.click(ui.button(/usuń/i, row(ui, 'Lalka'))); await ui.answer(); return asks(ui, 'DELETE').length === 1 && rows(ui).length === 3 && !has(ui, 'Lalka') }],
      ['Przy błędzie serwera lista się nie zmienia', async (ui) => { await ui.answer(); ui.click(ui.button(/usuń/i, row(ui, 'Lalka'))); await ui.answer(500); ui.click(ui.button(/wypożycz/i, row(ui, 'Hobbit'))); await ui.answer(500); return asks(ui, 'DELETE').length === 1 && rows(ui).length === 4 && Boolean(ui.button(/wypożycz/i, row(ui, 'Hobbit'))) }],
    ],
  },
  {
    id: 'react-data-storage', level: 'ŚREDNI', title: 'Notatki, które zostają',
    task: 'Notatki znikają po odświeżeniu strony. Zapisuj je w pamięci przeglądarki (localStorage):\n• Przy starcie wczytaj zapisane notatki. Gdy nic nie zapisano, lista ma być pusta.\n• Zapisuj listę po każdym dodaniu i usunięciu.\nOdświeżenie strony sprawdzisz przyciskiem ↻ nad podglądem.',
    hint: 'localStorage przechowuje tylko tekst. Tablicę zamień przez JSON.stringify, a przy odczycie użyj JSON.parse.',
    strongHint: 'useState(() => JSON.parse(localStorage.getItem(\'notatki\')) || []) oraz useEffect(() => { localStorage.setItem(\'notatki\', JSON.stringify(notatki)) }, [notatki]).',
    code: NOTES,
    solution: change(NOTES, [['useState([])', "useState(() => JSON.parse(localStorage.getItem('notatki')) || [])"], ["  const [tekst, setTekst] = useState('')\n", `  const [tekst, setTekst] = useState('')

  useEffect(() => {
    localStorage.setItem('notatki', JSON.stringify(notatki))
  }, [notatki])
`]]),
    reactChecks: [
      ['Na początku lista jest pusta, a dodawanie działa', (ui) => { const before = rows(ui).length; ui.type(ui.one('input'), 'Kupić zeszyt'); ui.submit(); return before === 0 && rows(ui).length === 1 }],
      ['Notatki zostają po odświeżeniu', async (ui) => { for (const text of ['Kupić zeszyt', 'Powtórzyć pętle']) { ui.type(ui.one('input'), text); ui.submit() } await ui.answer(); ui.refresh(); await ui.answer(); return rows(ui).length === 2 && Boolean(row(ui, 'Powtórzyć pętle')) }],
      ['Usunięta notatka nie wraca', async (ui) => { for (const text of ['Pierwsza', 'Druga']) { ui.type(ui.one('input'), text); ui.submit() } ui.click(ui.button(/usuń/i, row(ui, 'Pierwsza'))); await ui.answer(); ui.refresh(); await ui.answer(); return rows(ui).length === 1 && Boolean(row(ui, 'Druga')) }],
    ],
  },
  {
    id: 'react-data-router', level: 'TRUDNY', title: 'Lista i strona szczegółów',
    task: 'Dodaj podstrony za pomocą React Router:\n• Tytuł na liście ma być linkiem do /ksiazki/id.\n• Pod tym adresem pokaż komponent Szczegoly: pobierz /api/ksiazki/id i wyświetl tytuł w nagłówku h1, autora i rok.\n• Dodaj link „Wróć do listy”.\n• Nieznany adres, np. /regulamin, ma pokazać „Nie ma takiej strony”.',
    hint: 'Zmienną część adresu zapisuje się po dwukropku: path="/ksiazki/:id". Odczytasz ją przez useParams. Gwiazdka jako ścieżka oznacza każdy inny adres.',
    strongHint: 'const { id } = useParams(), potem useEffect z fetch(`/api/ksiazki/${id}`) i zależnością [id]. Dopóki książki nie ma, zwróć <p>Wczytywanie…</p>.',
    code: PAGES,
    solution: change(PAGES, [['<li key={ksiazka.id}>{ksiazka.tytul}</li>', '<li key={ksiazka.id}><Link to={`/ksiazki/${ksiazka.id}`}>{ksiazka.tytul}</Link></li>'], [`  // Odczytaj id z adresu i pobierz jedną książkę
  return <h1 className="h3">Szczegóły</h1>`, `  const { id } = useParams()
  const [ksiazka, setKsiazka] = useState(null)

  useEffect(() => {
    fetch(\`/api/ksiazki/\${id}\`)
      .then((odpowiedz) => odpowiedz.json())
      .then(setKsiazka)
  }, [id])

  if (!ksiazka) return <p>Wczytywanie…</p>
  return (
    <>
      <h1 className="h3">{ksiazka.tytul}</h1>
      <p>{ksiazka.autor}, {ksiazka.rok}</p>
      <Link to="/">Wróć do listy</Link>
    </>
  )`], ['          <Route path="/" element={<Lista />} />\n', '          <Route path="/" element={<Lista />} />\n          <Route path="/ksiazki/:id" element={<Szczegoly />} />\n          <Route path="*" element={<p>Nie ma takiej strony</p>} />\n']]),
    reactChecks: [
      ['Tytuły są linkami', loaded((ui) => rows(ui).length === 4 && Boolean(link(ui, /Solaris/)))],
      ['Link otwiera szczegóły: tytuł w h1, autor i rok', async (ui) => { await ui.answer(); ui.click(link(ui, /Solaris/)); await ui.answer(); return ui.text(ui.one('h1')).includes('Solaris') && has(ui, 'Stanisław Lem') && has(ui, '1961') }],
      ['Każda książka ma swoją stronę', async (ui) => { await ui.answer(); ui.click(link(ui, /Hobbit/)); await ui.answer(); return has(ui, 'Tolkien') && has(ui, '1937') && !has(ui, 'Solaris') }],
      ['„Wróć do listy” wraca do wszystkich książek', async (ui) => { await ui.answer(); ui.click(link(ui, /Solaris/)); await ui.answer(); ui.click(link(ui, /wróć/i)); await ui.answer(); return rows(ui).length === 4 }],
      ['Nieznany adres pokazuje „Nie ma takiej strony”', async (ui) => { await ui.answer(); ui.click(link(ui, /Regulamin/)); await ui.answer(); return has(ui, 'Nie ma takiej strony') }],
    ],
  },
]

const STEP3 = `function App() {
  const [punkty, setPunkty] = useState(0)

  function dodajTrzy() {
    setPunkty(punkty + 1)
    setPunkty(punkty + 1)
    setPunkty(punkty + 1)
  }

  return (
    <main className="container py-4">
      <h1 className="h3">Punkty: {punkty}</h1>
      <button className="btn btn-primary me-2" onClick={() => setPunkty(punkty + 1)}>Dodaj 1</button>
      <button className="btn btn-success" onClick={dodajTrzy}>Dodaj 3</button>
    </main>
  )
}`
const PUSH = `function App() {
  const [zakupy, setZakupy] = useState([
    { id: 1, nazwa: 'Chleb', kupione: false },
    { id: 2, nazwa: 'Mleko', kupione: false },
  ])
  const [nazwa, setNazwa] = useState('')

  function dodaj(event) {
    event.preventDefault()
    zakupy.push({ id: zakupy.length + 1, nazwa, kupione: false })
    setZakupy(zakupy)
  }

  function przelacz(produkt) {
    produkt.kupione = !produkt.kupione
    setZakupy(zakupy)
  }

  return (
    <main className="container py-4">
      <h1 className="h3">Zakupy</h1>
      <form className="d-flex gap-2 mb-3" onSubmit={dodaj}>
        <input className="form-control" value={nazwa} onChange={(event) => setNazwa(event.target.value)} />
        <button className="btn btn-primary">Dodaj</button>
      </form>
      <ul className="list-group">
        {zakupy.map((produkt) => (
          <li className="list-group-item" key={produkt.id}>
            <span className={produkt.kupione ? 'text-decoration-line-through' : ''}>{produkt.nazwa}</span>
            <button className="btn btn-sm btn-outline-success ms-2" onClick={() => przelacz(produkt)}>Kupione</button>
          </li>
        ))}
      </ul>
    </main>
  )
}`
const LOOP = `function App() {
  const [filmy, setFilmy] = useState([])

  useEffect(() => {
    fetch('/api/filmy')
      .then((odpowiedz) => odpowiedz.json())
      .then((dane) => setFilmy(dane))
  })

  return (
    <main className="container py-4">
      <h1 className="h3">Filmy</h1>
      {filmy.length && <p>Znaleziono: {filmy.length}</p>}
      <ul>
        {filmy.map((film) => <li key={film.id}>{film.tytul}</li>)}
      </ul>
    </main>
  )
}`
const KEYS = `function App() {
  const [uczniowie, setUczniowie] = useState(['Ala', 'Bartek', 'Celina'])

  return (
    <main className="container py-4">
      <h1 className="h3">Uwagi do uczniów</h1>
      <ul className="list-group">
        {uczniowie.map((imie, indeks) => (
          <li className="list-group-item d-flex gap-2" key={indeks}>
            <strong>{imie}</strong>
            <input className="form-control" placeholder="Uwaga" />
            <button className="btn btn-outline-danger" onClick={usun(imie)}>Usuń</button>
          </li>
        ))}
      </ul>
    </main>
  )

  function usun(imie) {
    return () => setUczniowie(uczniowie.filter((inny) => inny !== imie))
  }
}`
const points = (ui) => Number(/Punkty: (-?\d+)/.exec(ui.text())?.[1] ?? NaN)

const bugTasks = [
  {
    id: 'react-bug-state', level: 'ŁATWY', title: 'Przycisk „Dodaj 3” dodaje 1',
    task: 'ZGŁOSZENIE: „Klikam »Dodaj 3«, a punktów przybywa tylko o jeden”.\nZnajdź przyczynę i popraw funkcję dodajTrzy. Przycisk „Dodaj 1” działa dobrze i ma tak zostać.',
    hint: 'Podczas jednego kliknięcia zmienna punkty ma cały czas tę samą wartość. Nowa pojawi się dopiero po odświeżeniu komponentu.',
    strongHint: 'Przekaż do setPunkty funkcję: setPunkty((obecne) => obecne + 1). Dostanie ona najnowszą wartość. Możesz też dodać 3 jednym wywołaniem.',
    code: STEP3, solution: change(STEP3, [[`    setPunkty(punkty + 1)
    setPunkty(punkty + 1)
    setPunkty(punkty + 1)
`, '    setPunkty((obecne) => obecne + 3)\n']]),
    reactChecks: [
      ['„Dodaj 3” zwiększa wynik o 3', (ui) => { ui.click(ui.button(/dodaj 3/i)); return points(ui) === 3 }],
      ['Dwa kliknięcia „Dodaj 3” dają 6', (ui) => { ui.click(ui.button(/dodaj 3/i)); ui.click(ui.button(/dodaj 3/i)); return points(ui) === 6 }],
      ['„Dodaj 1” dalej zwiększa wynik o 1', (ui) => { ui.click(ui.button(/dodaj 1/i)); return points(ui) === 1 }],
    ],
  },
  {
    id: 'react-bug-mutation', level: 'ŚREDNI', title: 'Lista zakupów się nie odświeża',
    task: 'ZGŁOSZENIE: „Dodaję produkt i nic się nie dzieje. Pojawia się dopiero, gdy zacznę pisać następny. Przycisk »Kupione« też nie działa od razu”.\nPopraw obie funkcje. Po dodaniu wyczyść też pole.',
    hint: 'React porównuje starą i nową wartość stanu. Jeśli to ta sama tablica, uznaje, że nic się nie zmieniło.',
    strongHint: 'Utwórz nową tablicę: setZakupy([...zakupy, nowy]). Przy zmianie jednego produktu: zakupy.map((inny) => inny.id === produkt.id ? { ...inny, kupione: !inny.kupione } : inny).',
    code: PUSH, solution: change(PUSH, [['    zakupy.push({ id: zakupy.length + 1, nazwa, kupione: false })\n    setZakupy(zakupy)\n', "    setZakupy([...zakupy, { id: zakupy.length + 1, nazwa, kupione: false }])\n    setNazwa('')\n"], ['    produkt.kupione = !produkt.kupione\n    setZakupy(zakupy)\n', '    setZakupy(zakupy.map((inny) => (inny.id === produkt.id ? { ...inny, kupione: !inny.kupione } : inny)))\n']]),
    reactChecks: [
      ['Nowy produkt widać od razu po dodaniu', (ui) => { ui.type(ui.one('input'), 'Masło'); ui.submit(); return rows(ui).length === 3 && Boolean(row(ui, 'Masło')) }],
      ['Pole czyści się po dodaniu', (ui) => { ui.type(ui.one('input'), 'Masło'); ui.submit(); return ui.one('input').value === '' }],
      ['„Kupione” od razu przekreśla produkt', (ui) => { ui.click(ui.button(/kupione/i, row(ui, 'Mleko'))); return row(ui, 'Mleko').innerHTML.includes('line-through') && !row(ui, 'Chleb').innerHTML.includes('line-through') }],
      ['Drugie kliknięcie cofa przekreślenie', (ui) => { ui.click(ui.button(/kupione/i, row(ui, 'Mleko'))); const before = row(ui, 'Mleko').innerHTML.includes('line-through'); ui.click(ui.button(/kupione/i, row(ui, 'Mleko'))); return before && !row(ui, 'Mleko').innerHTML.includes('line-through') }],
    ],
  },
  {
    id: 'react-bug-effect', level: 'ŚREDNI', title: 'Strona bez przerwy pyta serwer',
    task: 'ZGŁOSZENIE: „Serwer dostaje z tej strony setki zapytań na minutę. Poza tym przed wczytaniem filmów na ekranie wisi samotne 0”.\nW kodzie są dwa błędy. Popraw je tak, aby strona pytała serwer raz, a przed wczytaniem danych pod nagłówkiem nic nie było.',
    hint: 'Pierwszy błąd jest w useEffect. Drugi w warunku z &&: React wyświetla liczbę 0, w odróżnieniu od false.',
    strongHint: 'Dodaj do useEffect drugi argument: []. Warunek zapisz jako filmy.length > 0 && …',
    code: LOOP, solution: change(LOOP, [['setFilmy(dane))\n  })', 'setFilmy(dane))\n  }, [])'], ['{filmy.length && <p>', '{filmy.length > 0 && <p>']]),
    reactChecks: [
      ['Strona pyta serwer tylko raz', loaded((ui) => asks(ui, 'GET').length === 1 || ENDLESS)],
      ['Przed wczytaniem nie ma samotnego 0', (ui) => ui.text() === 'Filmy'],
      ['Po wczytaniu widać listę i liczbę filmów', loaded((ui) => rows(ui).length === 4 && has(ui, 'Znaleziono: 4'))],
    ],
  },
  {
    id: 'react-bug-key', level: 'TRUDNY', title: 'Uwaga przeskakuje na inną osobę',
    task: 'ZGŁOSZENIE: „Wpisałem uwagę przy Bartku, a potem usunąłem Alę. Uwaga pokazała się przy Celinie”.\nZnajdź przyczynę i ją usuń. Nie zmieniaj wyglądu listy.',
    hint: 'React rozpoznaje elementy listy po atrybucie key. Sprawdź, co się dzieje z numerami, gdy znika pierwszy element.',
    strongHint: 'Numer w tablicy zmienia się po usunięciu elementu. Użyj wartości, która należy do ucznia, np. key={imie}.',
    code: KEYS, solution: change(KEYS, [['map((imie, indeks) =>', 'map((imie) =>'], ['key={indeks}', 'key={imie}']]),
    reactChecks: [
      ['Uwaga zostaje przy Bartku po usunięciu Ali', (ui) => { ui.type(row(ui, 'Bartek').querySelector('input'), 'Pochwała'); ui.click(ui.button(/usuń/i, row(ui, 'Ala'))); return row(ui, 'Bartek').querySelector('input').value === 'Pochwała' && row(ui, 'Celina').querySelector('input').value === '' }],
      ['Usunięcie ze środka nie zmienia pozostałych uwag', (ui) => { ui.type(row(ui, 'Celina').querySelector('input'), 'Brak zadania'); ui.click(ui.button(/usuń/i, row(ui, 'Bartek'))); return rows(ui).length === 2 && row(ui, 'Celina').querySelector('input').value === 'Brak zadania' }],
      ['Lista dalej ma trzech uczniów z polem i przyciskiem', (ui) => rows(ui).length === 3 && rows(ui).every((entry) => entry.querySelector('input') && ui.button(/usuń/i, entry))],
    ],
  },
]

const START = `function App() {
  return (
    <main className="container py-4">
      <h1 className="h3">Wypożyczalnia filmów</h1>
    </main>
  )
}`
const FILE = 'App.jsx'
const film = (ui, title) => row(ui, title)
const addFilm = async (ui, title, price) => { const form = ui.one('form'); const [name, cost] = form.querySelectorAll('input'); ui.type(name, title); ui.type(cost, price); ui.submit(form); await ui.answer() }

const projectTasks = projectSteps({ [FILE]: START }, [
  {
    id: 'react-project-list', title: 'Lista filmów',
    task: 'Budujesz wypożyczalnię filmów. Zacznij od listy:\n• Po otwarciu strony pobierz filmy z /api/filmy. Każdy ma pola id, tytul, gatunek, cena i wypozyczony.\n• Do czasu odpowiedzi pokaż „Wczytywanie…”.\n• Każdy film pokaż jako li z tytułem, gatunkiem i ceną zapisaną jako „12 zł”.',
    hint: 'Potrzebujesz useState na tablicę filmów, useState na informację o wczytywaniu i useEffect z fetch.',
    strongHint: 'Zobacz lekcję „Dane z serwera”. Po wczytaniu użyj filmy.map((film) => <li key={film.id}>…</li>).',
    edits: { [FILE]: [['function App() {\n  return (', `function App() {
  const [filmy, setFilmy] = useState([])
  const [wczytywanie, setWczytywanie] = useState(true)

  useEffect(() => {
    fetch('/api/filmy')
      .then((odpowiedz) => odpowiedz.json())
      .then((dane) => {
        setFilmy(dane)
        setWczytywanie(false)
      })
  }, [])

  return (`], ['Wypożyczalnia filmów</h1>\n', `Wypożyczalnia filmów</h1>
      {wczytywanie && <p>Wczytywanie…</p>}
      <ul className="list-group">
        {filmy.map((film) => (
          <li className="list-group-item d-flex gap-3 align-items-center" key={film.id}>
            <strong>{film.tytul}</strong>
            <span className="text-secondary me-auto">{film.gatunek}</span>
            <span>{film.cena} zł</span>
          </li>
        ))}
      </ul>
`]] },
    reactChecks: [
      ['Przed odpowiedzią widać „Wczytywanie…”, a potem znika', async (ui) => { const before = has(ui, 'Wczytywanie'); await ui.answer(); return before && !has(ui, 'Wczytywanie') }],
      ['Lista ma cztery filmy', loaded((ui) => rows(ui).length === 4)],
      ['Film ma tytuł, gatunek i cenę', loaded((ui) => { const text = ui.text(film(ui, 'Nocny pociąg')); return text.includes('kryminał') && /12 zł/.test(text) })],
      ['Strona pyta serwer tylko raz', loaded((ui) => asks(ui, 'GET').length === 1 || ENDLESS)],
    ],
  },
  {
    id: 'react-project-filter', title: 'Szukanie i gatunki',
    task: 'Ułatw znalezienie filmu:\n• Dodaj pole tekstowe, które filtruje filmy po tytule. Wielkość liter nie ma znaczenia.\n• Dodaj listę select z opcją „wszystkie” i gatunkami. Gatunki weź z pobranych filmów, bez powtórzeń.\n• Oba filtry działają razem.\n• Gdy nic nie pasuje, pokaż „Brak filmów”. Nie pokazuj tego napisu podczas wczytywania.',
    hint: 'W stanie trzymaj tylko wpisany tekst i wybrany gatunek. Listę widocznych filmów obliczaj przy każdym renderowaniu przez filter.',
    strongHint: '[...new Set(filmy.map((film) => film.gatunek))] daje gatunki bez powtórzeń.',
    edits: { [FILE]: [['useState(true)\n', "useState(true)\n  const [szukane, setSzukane] = useState('')\n  const [gatunek, setGatunek] = useState('wszystkie')\n"], ['  }, [])\n\n  return (', `  }, [])

  const gatunki = [...new Set(filmy.map((film) => film.gatunek))]
  const widoczne = filmy.filter((film) =>
    film.tytul.toLowerCase().includes(szukane.toLowerCase()) &&
    (gatunek === 'wszystkie' || film.gatunek === gatunek))

  return (`], ['Wypożyczalnia filmów</h1>\n', `Wypożyczalnia filmów</h1>
      <div className="d-flex gap-2 mb-3">
        <input className="form-control" placeholder="Szukaj tytułu" value={szukane} onChange={(event) => setSzukane(event.target.value)} />
        <select className="form-select" value={gatunek} onChange={(event) => setGatunek(event.target.value)}>
          <option>wszystkie</option>
          {gatunki.map((nazwa) => <option key={nazwa}>{nazwa}</option>)}
        </select>
      </div>
`], ['        {filmy.map((film) => (', '        {widoczne.map((film) => ('], ['      <ul className="list-group">', '      {!wczytywanie && widoczne.length === 0 && <p>Brak filmów</p>}\n      <ul className="list-group">']] },
    reactChecks: [
      ['Pole filtruje po tytule bez względu na wielkość liter', async (ui) => { await ui.answer(); ui.type(ui.one('input'), 'KOT'); return rows(ui).length === 1 && Boolean(film(ui, 'Kot w kosmosie')) }],
      ['Lista ma „wszystkie” i trzy gatunki bez powtórzeń', loaded((ui) => ui.all('select option').map((entry) => ui.text(entry)).sort().join() === ['komedia', 'kryminał', 'przygodowy', 'wszystkie'].sort().join())],
      ['Wybór gatunku zostawia pasujące filmy', async (ui) => { await ui.answer(); ui.choose(ui.one('select'), 'kryminał'); return rows(ui).length === 2 && Boolean(film(ui, 'Zagadka latarni')) }],
      ['Oba filtry działają razem', async (ui) => { await ui.answer(); ui.choose(ui.one('select'), 'kryminał'); ui.type(ui.one('input'), 'nocny'); return rows(ui).length === 1 }],
      ['Brak wyników pokazuje „Brak filmów”', async (ui) => { const early = has(ui, 'Brak filmów'); await ui.answer(); ui.type(ui.one('input'), 'xyz'); return !early && has(ui, 'Brak filmów') }],
    ],
  },
  {
    id: 'react-project-add', title: 'Dodawanie filmu',
    task: 'Dodaj formularz nowego filmu:\n• Pierwsze pole to tytuł, drugie cena. Nowy film dostaje gatunek „nowości” i pole wypozyczony równe false.\n• Pusty tytuł albo cena, która nie jest liczbą większą od zera, pokazuje „Podaj tytuł i cenę” i niczego nie wysyła.\n• Poprawne dane wyślij metodą POST na /api/filmy, a film z odpowiedzi dopisz do listy. Cena ma być liczbą, nie tekstem.\n• Po dodaniu wyczyść pola i komunikat.',
    hint: 'Pole wyszukiwania trzymaj poza formularzem. Tekst na liczbę zamienia Number(), a dla złego tekstu daje NaN.',
    strongHint: 'if (!tytul.trim() || !(Number(cena) > 0)) { setBlad(\'Podaj tytuł i cenę\'); return }. Takie porównanie odrzuca też NaN.',
    edits: { [FILE]: [["useState('wszystkie')\n", "useState('wszystkie')\n  const [tytul, setTytul] = useState('')\n  const [cena, setCena] = useState('')\n  const [blad, setBlad] = useState('')\n"], ['  const gatunki =', `  async function dodaj(event) {
    event.preventDefault()
    if (!tytul.trim() || !(Number(cena) > 0)) {
      setBlad('Podaj tytuł i cenę')
      return
    }
    const odpowiedz = await fetch('/api/filmy', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tytul: tytul.trim(), cena: Number(cena), gatunek: 'nowości', wypozyczony: false }),
    })
    if (!odpowiedz.ok) return
    const nowy = await odpowiedz.json()
    setFilmy((obecne) => [...obecne, nowy])
    setTytul('')
    setCena('')
    setBlad('')
  }

  const gatunki =`], ['      </ul>\n', `      </ul>
      <h2 className="h5 mt-4">Nowy film</h2>
      <form className="d-flex gap-2" onSubmit={dodaj}>
        <input className="form-control" placeholder="Tytuł" value={tytul} onChange={(event) => setTytul(event.target.value)} />
        <input className="form-control" placeholder="Cena" value={cena} onChange={(event) => setCena(event.target.value)} />
        <button className="btn btn-primary">Dodaj</button>
      </form>
      {blad && <p className="text-danger mt-2">{blad}</p>}
`]] },
    reactChecks: [
      ['Poprawny film trafia na listę', async (ui) => { await ui.answer(); await addFilm(ui, 'Echo lasu', '15'); return rows(ui).length === 5 && /15 zł/.test(ui.text(film(ui, 'Echo lasu'))) }],
      ['Na serwer idzie cena jako liczba', async (ui) => { await ui.answer(); await addFilm(ui, 'Echo lasu', '15'); const body = asks(ui, 'POST')[0]?.body; return body?.cena === 15 && body.gatunek === 'nowości' && body.wypozyczony === false }],
      ['Błędne dane pokazują komunikat i nic nie wysyłają', async (ui) => { await ui.answer(); await addFilm(ui, '  ', '10'); const first = has(ui, 'Podaj tytuł i cenę'); await addFilm(ui, 'Echo lasu', 'abc'); return first && has(ui, 'Podaj tytuł i cenę') && !asks(ui, 'POST').length && rows(ui).length === 4 }],
      ['Po dodaniu pola i komunikat znikają', async (ui) => { await ui.answer(); await addFilm(ui, '', ''); await addFilm(ui, 'Echo lasu', '15'); return [...ui.one('form').querySelectorAll('input')].every((entry) => entry.value === '') && !has(ui, 'Podaj tytuł i cenę') && rows(ui).length === 5 }],
    ],
  },
  {
    id: 'react-project-rent', title: 'Wypożyczanie i zwrot',
    task: 'Pozwól wypożyczyć film:\n• Przy każdym filmie dodaj przycisk: „Wypożycz” dla wolnego, „Zwróć” dla wypożyczonego.\n• Kliknięcie wysyła PATCH na /api/filmy/id z odwróconym polem wypozyczony i podmienia film danymi z odpowiedzi.\n• Wypożyczony film ma mieć etykietę „wypożyczony”.\n• Pod nagłówkiem pokaż „Wypożyczone: 1, do zapłaty: 9 zł”. Liczby mają się zmieniać razem z listą i obejmować wszystkie filmy, także ukryte przez filtr.',
    hint: 'Podsumowanie oblicz z tablicy filmy, a nie z widocznych. Nie trzymaj go w stanie.',
    strongHint: 'const wypozyczone = filmy.filter((film) => film.wypozyczony). Sumę cen policzy reduce.',
    edits: { [FILE]: [['  const gatunki =', `  async function przelacz(film) {
    const odpowiedz = await fetch(\`/api/filmy/\${film.id}\`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ wypozyczony: !film.wypozyczony }),
    })
    if (!odpowiedz.ok) return
    const nowy = await odpowiedz.json()
    setFilmy((obecne) => obecne.map((inny) => (inny.id === nowy.id ? nowy : inny)))
  }

  const wypozyczone = filmy.filter((film) => film.wypozyczony)
  const suma = wypozyczone.reduce((razem, film) => razem + film.cena, 0)
  const gatunki =`], ['Wypożyczalnia filmów</h1>\n', 'Wypożyczalnia filmów</h1>\n      <p>Wypożyczone: {wypozyczone.length}, do zapłaty: {suma} zł</p>\n'], ['            <span>{film.cena} zł</span>\n', `            {film.wypozyczony && <span className="badge text-bg-warning">wypożyczony</span>}
            <span>{film.cena} zł</span>
            <button className="btn btn-sm btn-outline-primary" onClick={() => przelacz(film)}>{film.wypozyczony ? 'Zwróć' : 'Wypożycz'}</button>
`]] },
    reactChecks: [
      ['Wolny film ma „Wypożycz”, a wypożyczony „Zwróć” i etykietę', loaded((ui) => Boolean(ui.button(/^wypożycz$/i, film(ui, 'Nocny pociąg')) && ui.button(/zwróć/i, film(ui, 'Wyprawa'))) && /wypożyczony/.test(ui.text(film(ui, 'Wyprawa'))) && !/wypożyczony/.test(ui.text(film(ui, 'Nocny pociąg'))))],
      ['Kliknięcie wysyła PATCH i zmienia film', async (ui) => { await ui.answer(); ui.click(ui.button(/^wypożycz$/i, film(ui, 'Kot'))); await ui.answer(); const [call] = asks(ui, 'PATCH'); return Boolean(call) && /\/3$/.test(call.address) && call.body?.wypozyczony === true && Boolean(ui.button(/zwróć/i, film(ui, 'Kot'))) }],
      ['Na początku: „Wypożyczone: 1, do zapłaty: 9 zł”', loaded((ui) => has(ui, 'Wypożyczone: 1, do zapłaty: 9 zł'))],
      ['Podsumowanie zmienia się po wypożyczeniu i zwrocie', async (ui) => { await ui.answer(); ui.click(ui.button(/^wypożycz$/i, film(ui, 'Nocny'))); await ui.answer(); const more = has(ui, 'Wypożyczone: 2, do zapłaty: 21 zł'); ui.click(ui.button(/zwróć/i, film(ui, 'Wyprawa'))); await ui.answer(); return more && has(ui, 'Wypożyczone: 1, do zapłaty: 12 zł') }],
      ['Filtr nie zmienia podsumowania', async (ui) => { await ui.answer(); ui.type(ui.one('input'), 'kot'); return has(ui, 'Wypożyczone: 1, do zapłaty: 9 zł') }],
    ],
  },
  {
    id: 'react-project-memory', title: 'Zapamiętany wybór',
    task: 'Strona ma pamiętać ustawienia użytkownika:\n• Po odświeżeniu wraca wpisany tekst i wybrany gatunek.\n• Dodaj przycisk „Wyczyść filtry”, który ustawia pusty tekst i „wszystkie”. Pokazuj go tylko wtedy, gdy któryś filtr jest użyty.\n• Przy pierwszym wejściu, gdy nic nie zapisano, strona działa jak dotąd.\nOdświeżenie sprawdzisz przyciskiem ↻ nad podglądem.',
    hint: 'Wartość początkową podaj w useState jako funkcję odczytującą localStorage. Zapis zrób w useEffect zależnym od obu filtrów.',
    strongHint: 'useState(() => localStorage.getItem(\'szukane\') || \'\') oraz useEffect(() => { localStorage.setItem(\'szukane\', szukane); … }, [szukane, gatunek]).',
    edits: { [FILE]: [["setSzukane] = useState('')", "setSzukane] = useState(() => localStorage.getItem('szukane') || '')"], ["useState('wszystkie')", "useState(() => localStorage.getItem('gatunek') || 'wszystkie')"], ['  }, [])\n', `  }, [])

  useEffect(() => {
    localStorage.setItem('szukane', szukane)
    localStorage.setItem('gatunek', gatunek)
  }, [szukane, gatunek])

  function wyczysc() {
    setSzukane('')
    setGatunek('wszystkie')
  }
`], ['        </select>\n', "        </select>\n        {(szukane || gatunek !== 'wszystkie') && <button className=\"btn btn-outline-secondary text-nowrap\" onClick={wyczysc}>Wyczyść filtry</button>}\n"]] },
    reactChecks: [
      ['Przy pierwszym wejściu widać wszystkie filmy i nie ma „Wyczyść filtry”', loaded((ui) => rows(ui).length === 4 && ui.one('select').value === 'wszystkie' && !has(ui, 'Wyczyść filtry'))],
      ['Wpisany tekst zostaje po odświeżeniu', async (ui) => { await ui.answer(); ui.type(ui.one('input'), 'kot'); await ui.answer(); ui.refresh(); await ui.answer(); return ui.one('input').value === 'kot' && rows(ui).length === 1 }],
      ['Wybrany gatunek zostaje po odświeżeniu', async (ui) => { await ui.answer(); ui.choose(ui.one('select'), 'kryminał'); await ui.answer(); ui.refresh(); await ui.answer(); return ui.one('select').value === 'kryminał' && rows(ui).length === 2 }],
      ['„Wyczyść filtry” pokazuje wszystko i znika', async (ui) => { await ui.answer(); ui.choose(ui.one('select'), 'komedia'); ui.click(ui.button(/wyczyść filtry/i)); return rows(ui).length === 4 && !has(ui, 'Wyczyść filtry') }],
    ],
  },
  {
    id: 'react-project-pages', title: 'Podstrony',
    task: 'Zakończ projekt podziałem na strony:\n• Dotychczasowy komponent App zmień w Lista i pokazuj go pod adresem /.\n• Tytuł filmu ma być linkiem do /filmy/id.\n• Nowy komponent Film pobiera /api/filmy/id i pokazuje tytuł w h1, gatunek, cenę oraz link „Wróć”.\n• Gdy filmu nie ma (status 404), pokaż „Nie ma takiego filmu”.\n• Nowy App zawiera tylko BrowserRouter i trasy. Dodaj w nim też link „Polecamy” do /filmy/99, żeby sprawdzić brakujący film.',
    hint: 'Komponenty z react-router-dom są już dostępne, import możesz dopisać tak jak w prawdziwym projekcie. Numer filmu odczytasz przez useParams.',
    strongHint: 'W Film trzymaj stan film: null podczas wczytywania, false gdy odpowiedz.ok jest fałszywe, a w pozostałych przypadkach obiekt.',
    edits: { [FILE]: [['function App() {', `import { BrowserRouter, Link, Route, Routes, useParams } from 'react-router-dom'

function App() {
  return (
    <BrowserRouter>
      <nav className="navbar bg-body-tertiary px-3 gap-3 justify-content-start">
        <Link to="/">Filmy</Link>
        <Link to="/filmy/99">Polecamy</Link>
      </nav>
      <Routes>
        <Route path="/" element={<Lista />} />
        <Route path="/filmy/:id" element={<Film />} />
      </Routes>
    </BrowserRouter>
  )
}

function Film() {
  const { id } = useParams()
  const [film, setFilm] = useState(null)

  useEffect(() => {
    fetch(\`/api/filmy/\${id}\`)
      .then((odpowiedz) => (odpowiedz.ok ? odpowiedz.json() : false))
      .then(setFilm)
  }, [id])

  if (film === null) return <p className="container py-4">Wczytywanie…</p>
  return (
    <main className="container py-4">
      {film ? (
        <>
          <h1 className="h3">{film.tytul}</h1>
          <p>Gatunek: {film.gatunek}, cena: {film.cena} zł</p>
        </>
      ) : <p>Nie ma takiego filmu</p>}
      <Link to="/">Wróć</Link>
    </main>
  )
}

function Lista() {`], ['<strong>{film.tytul}</strong>', '<strong><Link to={`/filmy/${film.id}`}>{film.tytul}</Link></strong>']] },
    reactChecks: [
      ['Strona główna dalej pokazuje listę z filtrami', loaded((ui) => rows(ui).length === 4 && Boolean(ui.one('select')))],
      ['Tytuł prowadzi do strony filmu', async (ui) => { await ui.answer(); ui.click(link(ui, /Kot w kosmosie/)); await ui.answer(); return ui.text(ui.one('h1')).includes('Kot w kosmosie') && has(ui, 'komedia') && has(ui, '8 zł') && !rows(ui).length }],
      ['„Wróć” prowadzi na listę', async (ui) => { await ui.answer(); ui.click(link(ui, /Kot w kosmosie/)); await ui.answer(); ui.click(link(ui, /wróć/i)); await ui.answer(); return rows(ui).length === 4 }],
      ['Brakujący film pokazuje „Nie ma takiego filmu”', async (ui) => { await ui.answer(); ui.click(link(ui, /polecamy/i)); await ui.answer(); return has(ui, 'Nie ma takiego filmu') }],
    ],
  },
], (step, before, after) => ({ ...step, code: before[FILE], solution: after[FILE] }))

const group = (category, tasks) => tasks.map((task) => ({ ...task, category }))
export const moreReactCategories = [
  { id: 'react-data', title: 'Serwer i podstrony' },
  { id: 'react-bugs', title: 'Znajdź błąd' },
  { id: 'react-project', title: 'Projekt: wypożyczalnia filmów' },
]
export const moreReactTasks = [...group('react-data', dataTasks), ...group('react-bugs', bugTasks), ...group('react-project', projectTasks)]
