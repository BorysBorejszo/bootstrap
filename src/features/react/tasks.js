export const reactTasks = [
  {
    id: 'react-task-jsx', category: 'react', level: '1 · ŁATWY', title: 'Pierwszy komponent',
    task: 'Uzupełnij komponent App: pokaż nagłówek h1 z nazwą swojego projektu oraz krótki opis w akapicie. Zwróć poprawny JSX.',
    hint: 'Komponent React jest funkcją, która zwraca JSX. Elementy umieść we wspólnym elemencie nadrzędnym.',
    code: `function App() {\n  return (\n    <main>\n      {/* Dodaj nagłówek h1 i krótki opis */}\n    </main>\n  )\n}`,
    checks: [], validate: (code) => /function\s+App\s*\(/.test(code) && /<main\b/.test(code) && /<h1\b/.test(code) && /<p\b/.test(code),
  },
  {
    id: 'react-task-component', category: 'react', level: '2 · ŁATWY', title: 'Komponent z props',
    task: 'Utwórz komponent Greeting, który przyjmuje imię przez props i wyświetla je w nagłówku. W komponencie App użyj Greeting co najmniej dwa razy z różnymi imionami.',
    hint: 'Przekaż dane do komponentu jako atrybuty JSX, a następnie odczytaj je w funkcji komponentu.',
    code: `function App() {\n  return (\n    <main className="card shadow-sm p-4 mx-auto">\n      {/* Użyj Greeting z dwoma różnymi imionami */}\n    </main>\n  )\n}\n\nfunction Greeting({ name }) {\n  return <h2>Witaj, {name}!</h2>\n}`,
    checks: [], validate: (code) => /function\s+Greeting\s*\(/.test(code) && /name/.test(code) && (code.match(/<Greeting\b/g) || []).length >= 2,
  },
  {
    id: 'react-task-state', category: 'react', level: '3 · ŚREDNI', title: 'Licznik z useState',
    task: 'Dokończ licznik. Przycisk „Dodaj” ma zwiększać wartość, a „Odejmij” zmniejszać ją. Pokaż bieżący wynik w nagłówku.',
    hint: 'Oba przyciski powinny aktualizować ten sam stan. Kliknięcie powoduje ponowne renderowanie widoku.',
    code: `function App() {\n  const [count, setCount] = React.useState(0)\n\n  return (\n    <section className="card shadow-sm p-4 mx-auto">\n      <h2>Wynik: {count}</h2>\n      <button className="btn btn-primary">Odejmij</button>\n      <button className="btn btn-primary">Dodaj</button>\n    </section>\n  )\n}`,
    checks: [], validate: (code) => /(?:React\.)?useState\s*\(/.test(code) && /setCount/.test(code) && (code.match(/onClick\s*=/g) || []).length >= 2 && /count/.test(code),
  },
  {
    id: 'react-task-map', category: 'react', level: '4 · ŚREDNI', title: 'Lista zadań przez map',
    task: 'Wyświetl wszystkie pozycje z tablicy tasks jako elementy li. Każdy element listy ma mieć stabilny klucz key.',
    hint: 'Użyj map na tablicy i przekaż identyfikator elementu do atrybutu key.',
    code: `function App() {\n  const tasks = [\n    { id: 1, title: 'Poznaj JSX' },\n    { id: 2, title: 'Zbuduj komponent' },\n    { id: 3, title: 'Użyj stanu' },\n  ]\n\n  return (\n    <section className="card shadow-sm p-4 mx-auto">\n      <h2>Plan nauki</h2>\n      <ul className="list-group list-unstyled">\n        {/* Wygeneruj element li dla każdego zadania */}\n      </ul>\n    </section>\n  )\n}`,
    checks: [], validate: (code) => /\.map\s*\(/.test(code) && /list-group-item/.test(code) && /key\s*=/.test(code) && /task\.title/.test(code),
  },
  {
    id: 'react-task-filter', category: 'react', level: '5 · TRUDNY', title: 'Wyszukiwarka z filter',
    task: 'Dodaj pole wyszukiwania, które filtruje tablicę zadań po tytule. Wyniki wyrenderuj jako listę. Wyszukiwanie ma działać bez względu na wielkość liter.',
    hint: 'Przechowuj wpisany tekst w stanie, użyj filter przed map i porównuj tekst po zamianie na małe litery.',
    code: `function App() {\n  const [query, setQuery] = React.useState('')\n  const tasks = [\n    { id: 1, title: 'Poznaj JSX' },\n    { id: 2, title: 'Zbuduj komponent' },\n    { id: 3, title: 'Użyj stanu' },\n  ]\n  const visibleTasks = tasks\n\n  return (\n    <section className="card shadow-sm p-4 mx-auto">\n      <h2>Wyszukaj zadanie</h2>\n      <input className="form-control" value={query} placeholder="Wpisz tytuł" />\n      <ul className="list-group list-unstyled">{visibleTasks.map((task) => <li className="list-group-item" key={task.id}>{task.title}</li>)}</ul>\n    </section>\n  )\n}`,
    checks: [], validate: (code) => /\.filter\s*\(/.test(code) && /\.map\s*\(/.test(code) && /onChange\s*=/.test(code) && /toLowerCase\s*\(/.test(code) && /useState/.test(code),
  },
  {
    id: 'react-task-app', category: 'react', level: '6 · PROJEKT', title: 'Mini aplikacja zadań',
    task: 'Rozbuduj listę do mini aplikacji: dodaj nowe zadanie z formularza, oznaczaj je jako wykonane i pozwól filtrować listę. Zachowaj renderowanie elementów przez map.',
    hint: 'Przechowuj listę i tekst formularza w stanie. Przy zmianach tablicy używaj aktualizatora stanu, a przyciski połącz z handlerami.',
    code: `function App() {\n  const [tasks, setTasks] = React.useState([\n    { id: 1, title: 'Poznaj useState', done: false },\n  ])\n  const [title, setTitle] = React.useState('')\n  const [showOpen, setShowOpen] = React.useState(false)\n  const visibleTasks = tasks\n\n  return (\n    <section className="card shadow-sm p-4 mx-auto">\n      <h2>Moje zadania</h2>\n      <form>\n        <input className="form-control" value={title} placeholder="Nowe zadanie" />\n        <button className="btn btn-primary" type="submit">Dodaj</button>\n      </form>\n      <button className="btn btn-primary" onClick={() => setShowOpen(!showOpen)}>Filtruj</button>\n      <ul className="list-group list-unstyled">{visibleTasks.map((task) => <li className="list-group-item" key={task.id}>{task.title} <button className="btn btn-primary">Gotowe</button></li>)}</ul>\n    </section>\n  )\n}`,
    checks: [], validate: (code) => /setTasks/.test(code) && /onSubmit\s*=/.test(code) && /onChange\s*=/.test(code) && /\.filter\s*\(/.test(code) && /\.map\s*\(/.test(code) && /onClick\s*=/.test(code) && /done/.test(code),
  },
  {
    id: 'react-task-site', category: 'react', level: '7 · WYZWANIE', title: 'Strona kursu z Bootstrapem',
    task: 'Zbuduj responsywną stronę kursu w jednym komponencie App. Użyj wyłącznie klas Bootstrapa do stylowania: paska nawigacji, sekcji powitalnej, siatki kart kursów i stopki. Kursy renderuj z tablicy, a przycisk rozpoczęcia ma zmieniać etykietę przez useState.',
    hint: 'Połącz navbar, container, row, col-md-4, karty i przyciski Bootstrapa. Wyrenderuj kursy przez map z key={course.id}.',
    code: `function App() {\n  const [started, setStarted] = React.useState(false)\n  const courses = [\n    { id: 1, title: 'React od podstaw' },\n    { id: 2, title: 'Interfejsy webowe' },\n    { id: 3, title: 'JavaScript praktycznie' },\n  ]\n\n  return (\n    <div className="container-fluid bg-light min-vh-100 py-4">\n      <nav className="navbar navbar-dark bg-primary rounded px-3 mb-4">\n        <a className="navbar-brand fw-bold" href="#">ReactStart</a>\n        <span className="navbar-text text-white">Kurs · O nas</span>\n      </nav>\n      <main className="container">\n        <section className="card shadow-sm p-4 mb-4">\n          <p className="small text-primary fw-bold mb-2">NAUKA PRZEZ TWORZENIE</p>\n          <h1 className="display-6 fw-bold">Zbuduj swoją pierwszą aplikację</h1>\n          <p className="lead text-secondary">Poznaj React krok po kroku.</p>\n          <button className="btn btn-primary align-self-start" onClick={() => setStarted(!started)}>{started ? 'Kontynuuj' : 'Rozpocznij'}</button>\n        </section>\n        <section className="row g-3">\n          {/* Wyrenderuj karty kursów jako kolumny col-md-4 */}\n        </section>\n      </main>\n      <footer className="text-center text-secondary py-4">ReactStart · Twórz i ucz się</footer>\n    </div>\n  )\n}`,
    checks: [], validate: (code) => /\.map\s*\(/.test(code) && /useState/.test(code) && /onClick\s*=/.test(code) && /<nav\b/.test(code) && /<footer\b/.test(code) && /container/.test(code) && /row\s+g-/.test(code) && /col-md-4/.test(code) && /btn\s+btn-primary/.test(code),
  },
  {
    id: 'react-task-conditional', category: 'react', level: '8 · ŚREDNI', title: 'Warunkowe renderowanie',
    task: 'Po kliknięciu przycisku pokaż lub ukryj komunikat. Zmień jego etykietę zależnie od stanu.',
    hint: 'Przechowuj widoczność w useState i użyj warunku JSX do pokazania komunikatu.',
    code: `function App() {\n  const [visible, setVisible] = React.useState(false)\n\n  return (\n    <section className="card shadow-sm p-4 mx-auto">\n      <h2>Panel informacji</h2>\n      <button className="btn btn-primary" onClick={() => setVisible(!visible)}>\n        Zmień widok\n      </button>\n      {/* Pokaż komunikat tylko, gdy visible jest true */}\n    </section>\n  )\n}`,
    checks: [], validate: (code) => /useState/.test(code) && /setVisible/.test(code) && /onClick\s*=/.test(code) && (/visible\s*&&/.test(code) || /visible\s*\?/.test(code)),
  },
  {
    id: 'react-task-form', category: 'react', level: '9 · ŚREDNI', title: 'Formularz z walidacją',
    task: 'Zbuduj kontrolowany formularz imienia. Po wysłaniu pokaż komunikat powitalny, a dla pustej wartości wyświetl informację o błędzie.',
    hint: 'Połącz input z useState przez value i onChange. Formularz obsłuż przez onSubmit i sprawdź tekst po trim().',
    code: `function App() {\n  const [name, setName] = React.useState('')\n  const [message, setMessage] = React.useState('')\n\n  return (\n    <section className="card shadow-sm p-4 mx-auto">\n      <h2>Przywitaj się</h2>\n      <form>\n        <input className="form-control" value={name} placeholder="Twoje imię" />\n        <button className="btn btn-primary" type="submit">Wyślij</button>\n      </form>\n      <p>{message}</p>\n    </section>\n  )\n}`,
    checks: [], validate: (code) => /useState/.test(code) && /onChange\s*=/.test(code) && /onSubmit\s*=/.test(code) && /preventDefault\s*\(/.test(code) && /\.trim\s*\(/.test(code),
  },
  {
    id: 'react-task-sort', category: 'react', level: '10 · TRUDNY', title: 'Sortowanie danych',
    task: 'Posortuj kursy alfabetycznie po tytule przed wyświetleniem ich na liście. Nie modyfikuj oryginalnej tablicy.',
    hint: 'Utwórz kopię tablicy, posortuj ją przez sort i localeCompare, a następnie wyrenderuj przez map.',
    code: `function App() {\n  const courses = [\n    { id: 1, title: 'React' },\n    { id: 2, title: 'CSS' },\n    { id: 3, title: 'JavaScript' },\n  ]\n\n  return (\n    <section className="card shadow-sm p-4 mx-auto">\n      <h2>Kursy alfabetycznie</h2>\n      <ul className="list-group list-unstyled">\n        {/* Posortuj kursy i pokaż każdy jako li */}\n      </ul>\n    </section>\n  )\n}`,
    checks: [], validate: (code) => /\.sort\s*\(/.test(code) && /localeCompare\s*\(/.test(code) && /\.map\s*\(/.test(code) && /key\s*=/.test(code),
  },
  {
    id: 'react-task-delete', category: 'react', level: '11 · TRUDNY', title: 'Usuwanie elementów z listy',
    task: 'Dodaj do każdego elementu listy przycisk „Usuń”. Kliknięcie ma usunąć tylko wybraną pozycję z tablicy przechowywanej w stanie.',
    hint: 'Przekaż id do handlera, utwórz nową tablicę przez filter i przekaż ją do setTasks.',
    code: `function App() {\n  const [tasks, setTasks] = React.useState([\n    { id: 1, title: 'Pierwsze zadanie' },\n    { id: 2, title: 'Drugie zadanie' },\n  ])\n\n  return (\n    <section className="card shadow-sm p-4 mx-auto">\n      <h2>Moje zadania</h2>\n      <ul className="list-group list-unstyled">\n        {tasks.map((task) => (\n          <li className="list-group-item" key={task.id}>{task.title} <button className="btn btn-primary">Usuń</button></li>\n        ))}\n      </ul>\n    </section>\n  )\n}`,
    checks: [], validate: (code) => /useState/.test(code) && /setTasks/.test(code) && /\.filter\s*\(/.test(code) && /\.map\s*\(/.test(code) && /onClick\s*=/.test(code) && /task\.id/.test(code),
  },
  {
    id: 'react-task-holiday-list', category: 'react', level: '12 · PROJEKT', title: 'Zadania przedświąteczne',
    task: 'W jednym komponencie App zbuduj aplikację „Zadania przedświąteczne”. Użyj początkowych zadań z kodu. Pokaż liczniki, kontrolowany formularz i listę. Dodawaj tekst po trim() tylko wtedy, gdy ma co najmniej 3 znaki; błąd pokaż pod formularzem, a po poprawnym dodaniu wyczyść pole. Checkbox ma przełączać done, przycisk Usuń usuwać wybrane zadanie, a pusta lista ma pokazywać komunikat. Do stylowania używaj Bootstrapa: jasne tło, wyśrodkowana treść, czerwony nagłówek, zielone przyciski, a wykonane zadania przekreśl klasą text-decoration-line-through i wyszarz klasą text-secondary. Zostaw komentarze z imieniem, nazwiskiem i klasą na początku oraz końcu kodu. Na koniec przygotuj folder IMIĘ NAZWISKO/web i skopiuj do niego projekt bez node_modules.',
    hint: 'W stanie trzymaj tablicę zadań, tekst inputa i błąd. Liczniki policz przez filter, formularz obsłuż onSubmit, a useRef(5) wykorzystaj do unikalnych id. Listę wyrenderuj przez map z key={zadanie.id}.',
    code: `// Imię Nazwisko, klasa\nfunction App() {\n  const [zadania, setZadania] = React.useState([\n    { id: 1, text: 'Kupić choinkę', done: true },\n    { id: 2, text: 'Upiec pierniki', done: false },\n    { id: 3, text: 'Wysłać kartki', done: false },\n    { id: 4, text: 'Posprzątać mieszkanie', done: false },\n  ])\n  const [tekst, setTekst] = React.useState('')\n  const [blad, setBlad] = React.useState('')\n\n  // Dodaj funkcje do dodawania, oznaczania i usuwania zadań\n  // Oblicz liczniki na podstawie tablicy zadania\n\n  return (\n    <main className="container py-4">\n      <section className="container col-lg-7 col-xl-6 mx-auto">\n        <h2 className="text-center">Zadania przedświąteczne</h2>\n        {/* Dodaj formularz, liczniki i listę zadań */}\n      </section>\n    </main>\n  )\n}\n// Imię Nazwisko, klasa`,
    checks: [], validate: (code) => /useState/.test(code) && /Kupić choinkę/.test(code) && /Upiec pierniki/.test(code) && /Wysłać kartki/.test(code) && /Posprzątać mieszkanie/.test(code) && /done:\s*true/.test(code) && /done:\s*false/.test(code) && /setZadania/.test(code) && /setTekst/.test(code) && /setBlad/.test(code) && /\.filter\s*\(/.test(code) && /\.map\s*\(/.test(code) && /onSubmit\s*=/.test(code) && /preventDefault\s*\(/.test(code) && /\.trim\s*\(/.test(code) && /form-control/.test(code) && /btn/.test(code) && /key\s*=\s*\{\s*zadanie\.id\s*\}/.test(code) && /onChange\s*=/.test(code) && /checked=\{zadanie\.done\}/.test(code) && /onClick\s*=.*usunZadanie/s.test(code) && /\.length\s*<\s*3/.test(code),
  },
  {
    id: 'react-task-cart', category: 'react', level: '13 · PROJEKT', title: 'Świąteczne zakupy',
    task: `Zbuduj aplikację „Świąteczne zakupy” w jednym komponencie App. Użyj React, JSX i klas Bootstrapa do całego stylowania.\n\nDANE I STAN\n• Zapisz poza App stałą listę pięciu produktów z polami id, name, price: Choinka 120 cm — 100 zł, Lampki LED — 40 zł, Bombki (12 szt.) — 30 zł, Łańcuch — 15 zł, Skarpeta na prezenty — 10 zł.\n• W stanie React przechowuj wyłącznie koszyk: tablicę obiektów { productId, quantity }. Nazwy i ceny pobieraj z listy produktów, a liczbę sztuk i sumę obliczaj podczas renderowania.\n• Aktualizuj tablice niemutowalnie, zachowuj unikalne key niezależne od indeksu.\n\nWYGLĄD I DZIAŁANIE\n• Użyj Bootstrapowego jasnoniebieskiego tła, wyśrodkuj treść w kontenerze, a nagłówek wyróżnij niebieskim kolorem i wyśrodkuj.\n• Pokaż produkty jeden pod drugim: nazwę, cenę z dwoma miejscami po przecinku i czerwony przycisk „Dodaj do koszyka”.\n• Pusty koszyk pokazuje „Koszyk jest pusty”. Dodanie produktu dodaje go z ilością 1 albo zwiększa jego ilość.\n• W koszyku pokaż dla każdego produktu przyciski „−” i „+”, liczbę sztuk i wartość pozycji. „+” zwiększa ilość; „−” zmniejsza ją, a zejście do zera usuwa pozycję. Liczba sztuk i suma aktualizują się od razu; sumę pokaż pogrubioną.\n• Do odstępów użyj klas Bootstrapa m- i p-.\n\nODDANIE\nW pliku App.js (lub App.jsx) umieść komentarze z imieniem, nazwiskiem i klasą w pierwszej i ostatniej linii; wpisz tam własne dane. Utwórz folder o nazwie składającej się z imienia i nazwiska, w nim folder web, a gotowy projekt skopiuj do web bez node_modules.`,
    hint: 'Rozbij zadanie na trzy części: renderowanie produktów, dodawanie do koszyka i zmianę ilości. Każda zmiana stanu powinna tworzyć nową tablicę.',
    code: `// Imię Nazwisko, klasa: wpisz swoje dane
const products = [
  { id: 1, name: 'Choinka 120 cm', price: 100 },
  { id: 2, name: 'Lampki LED', price: 40 },
  { id: 3, name: 'Bombki (12 szt.)', price: 30 },
  { id: 4, name: 'Łańcuch', price: 15 },
  { id: 5, name: 'Skarpeta na prezenty', price: 10 },
]

function App() {
  // W stanie przechowuj tylko productId i quantity.
  const [basket, setBasket] = React.useState([])

  function addToBasket(productId) {
    // Dodaj nową pozycję albo zwiększ quantity bez mutowania tablicy.
  }

  function changeQuantity(productId, change) {
    // Zmień ilość; usuń pozycję, gdy ilość spadnie do zera.
  }

  const totalItems = 0 // Oblicz liczbę sztuk z basket.
  const totalPrice = 0 // Oblicz sumę na podstawie products i basket.

  return (
    <div className="container-fluid bg-info-subtle min-vh-100 py-4">
      <main className="container">
        <div className="row justify-content-center">
          <section className="col-lg-8 col-xl-7">
        <h2 className="text-center text-primary-emphasis mb-4">Świąteczne zakupy</h2>
        <h3 className="h4 mt-4">Produkty</h3>
        <div>
          {products.map((product) => (
            <div className="row align-items-center g-2 border-bottom py-3" key={product.id}>
              <span className="col-12 col-sm">{product.name}</span>
              <span className="col-5 col-sm-auto text-sm-end">{product.price.toFixed(2)} zł</span>
              <span className="col-7 col-sm-auto text-end"><button className="btn btn-danger btn-sm" onClick={() => addToBasket(product.id)}>Dodaj do koszyka</button></span>
            </div>
          ))}
        </div>
        <h3 className="h4 mt-4">Koszyk</h3>
        {basket.length === 0 ? (
          <p>Koszyk jest pusty</p>
        ) : (
          <>
            {/* Wyświetl zawartość koszyka, przyciski ilości i podsumowanie. */}
          </>
        )}
          </section>
        </div>
      </main>
    </div>
  )
}
// Imię Nazwisko, klasa: wpisz swoje dane`,
    checks: [],
    validate: (code) => {
      const requirements = [
        /const\s+products\s*=\s*\[/,
        /name:\s*['"]Choinka 120 cm['"],\s*price:\s*100/,
        /name:\s*['"]Lampki LED['"],\s*price:\s*40/,
        /name:\s*['"]Bombki \(12 szt\.\)['"],\s*price:\s*30/,
        /name:\s*['"]Łańcuch['"],\s*price:\s*15/,
        /name:\s*['"]Skarpeta na prezenty['"],\s*price:\s*10/,
        /function\s+App\s*\(/,
        /React\.useState\(\s*\[\s*\]\s*\)/,
        /productId/,
        /quantity/,
        /products\.map\s*\(/,
        /basket\.map\s*\(/,
        /key=\{(?:product|item|entry|basketItem)\.(?:id|productId)/,
        /onClick\s*=.*addToBasket/s,
        /onClick\s*=.*changeQuantity/s,
        /setBasket\s*\(/,
        /\.filter\s*\(/,
        /\.reduce\s*\(/,
        /toFixed\(\s*2\s*\)/,
        /bg-info-subtle/,
        /text-primary-emphasis/,
        /btn-danger/,
        /Koszyk jest pusty/,
        /Liczba sztuk/,
        /Suma/,
        /Imię Nazwisko, klasa:/,
      ]
      return requirements.every((requirement) => requirement.test(code))
    },
  },
]

reactTasks.push({
  id: 'react-task-form-validation', category: 'forms', level: '14 · ŚREDNI', title: 'Walidacja formularza kontaktowego',
  task: 'Zbuduj kontrolowany formularz kontaktowy z polami e-mail i wiadomość. Po wysłaniu zatrzymaj przeładowanie strony, sprawdź czy oba pola zawierają treść i pokaż komunikat sukcesu albo błędu.',
  hint: 'Przechowuj wartości w useState, podepnij value/onChange do pól, a walidację wykonaj w onSubmit po trim().',
  code: `function App() {\n  const [email, setEmail] = React.useState('')\n  const [message, setMessage] = React.useState('')\n  const [status, setStatus] = React.useState('')\n\n  function handleSubmit(event) {\n    // Zatrzymaj wysłanie i zwaliduj oba pola\n  }\n\n  return (\n    <form className="card p-4" onSubmit={handleSubmit}>\n      <label className="form-label" htmlFor="email">E-mail</label>\n      <input id="email" className="form-control mb-3" value={email} onChange={(event) => setEmail(event.target.value)} />\n      <label className="form-label" htmlFor="message">Wiadomość</label>\n      <textarea id="message" className="form-control mb-3" value={message} onChange={(event) => setMessage(event.target.value)} />\n      <button className="btn btn-primary" type="submit">Wyślij</button>\n      <p>{status}</p>\n    </form>\n  )\n}`,
  checks: [], validate: (code) => /useState/.test(code) && /onChange\s*=/.test(code) && /onSubmit\s*=/.test(code) && /preventDefault\s*\(/.test(code) && /\.trim\s*\(/.test(code) && /setStatus/.test(code),
})

export const reactTaskCategories = [
  { id: 'foundations', title: 'Komponenty i stan' },
  { id: 'collections', title: 'Listy i dane' },
  { id: 'forms', title: 'Formularze' },
  { id: 'projects', title: 'Projekty React' },
]

const reactTaskCategoryById = {
  'react-task-jsx': 'foundations', 'react-task-component': 'foundations', 'react-task-state': 'foundations', 'react-task-conditional': 'foundations',
  'react-task-map': 'collections', 'react-task-filter': 'collections', 'react-task-sort': 'collections', 'react-task-delete': 'collections',
  'react-task-form': 'forms', 'react-task-form-validation': 'forms', 'react-task-app': 'projects', 'react-task-site': 'projects', 'react-task-holiday-list': 'projects', 'react-task-cart': 'projects',
}
// Every task has one category used by the language-specific navigation.
for (const task of reactTasks) task.category = reactTaskCategoryById[task.id]

export const reactSolutions = {
  'react-task-jsx': `function App() {
  return (
    <main className="container py-4">
      <section className="card shadow-sm p-4">
        <h1 className="h2">Moja aplikacja</h1>
        <p className="lead mb-0">Uczę się React krok po kroku.</p>
      </section>
    </main>
  )
}`,
  'react-task-component': `function App() {
  return (
    <main className="card shadow-sm p-4 mx-auto">
      <Greeting name="Ala" />
      <Greeting name="Olek" />
    </main>
  )
}
function Greeting({ name }) {
  return <h2 className="h4">Witaj, {name}!</h2>
}`,
  'react-task-state': `function App() {
  const [count, setCount] = React.useState(0)

  return (
    <section className="card shadow-sm p-4 mx-auto">
      <h2>Wynik: {count}</h2>
      <button className="btn btn-outline-secondary me-2" onClick={() => setCount(count - 1)}>
        Odejmij
      </button>
      <button className="btn btn-success" onClick={() => setCount(count + 1)}>
        Dodaj
      </button>
    </section>
  )
}`,
  'react-task-map': `function App() {\n  const tasks = [\n    { id: 1, title: 'Poznaj JSX' },\n    { id: 2, title: 'Zbuduj komponent' },\n    { id: 3, title: 'Użyj stanu' },\n  ]\n\n  return (\n    <section className="card shadow-sm p-4 mx-auto">\n      <h2>Plan nauki</h2>\n      <ul className="list-group list-unstyled">\n        {tasks.map((task) => (\n          <li className="list-group-item" key={task.id}>{task.title}</li>\n        ))}\n      </ul>\n    </section>\n  )\n}`,
  'react-task-filter': `function App() {
  const [query, setQuery] = React.useState('')
  const tasks = [
    { id: 1, title: 'Poznaj JSX' },
    { id: 2, title: 'Zbuduj komponent' },
    { id: 3, title: 'Użyj stanu' },
  ]
  const visibleTasks = tasks.filter((task) =>
    task.title.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <section className="card shadow-sm p-4 mx-auto">
      <h2>Wyszukaj zadanie</h2>
      <input className="form-control"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Wpisz tytuł"
      />
      <ul className="list-group list-unstyled">
        {visibleTasks.map((task) => (
          <li className="list-group-item" key={task.id}>{task.title}</li>
        ))}
      </ul>
    </section>
  )
}`,
  'react-task-app': `function App() {
  const [tasks, setTasks] = React.useState([
    { id: 1, title: 'Poznaj useState', done: false },
  ])
  const [title, setTitle] = React.useState('')
  const [showOpen, setShowOpen] = React.useState(false)
  const visibleTasks = tasks.filter((task) => !showOpen || !task.done)

  function addTask(event) {
    event.preventDefault()
    if (!title.trim()) return

    setTasks((current) => [
      ...current,
      { id: Date.now(), title, done: false },
    ])
    setTitle('')
  }

  function toggleTask(id) {
    setTasks((current) =>
      current.map((task) =>
        task.id === id ? { ...task, done: !task.done } : task
      )
    )
  }

  return (
    <section className="card shadow-sm p-4 mx-auto">
      <h2>Moje zadania</h2>
      <form onSubmit={addTask}>
        <input className="form-control"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="Nowe zadanie"
        />
        <button className="btn btn-primary" type="submit">Dodaj</button>
      </form>
      <button className="btn btn-primary" onClick={() => setShowOpen(!showOpen)}>Filtruj</button>
      <ul className="list-group list-unstyled">
        {visibleTasks.map((task) => (
          <li className="list-group-item" key={task.id}>
            <button className="btn btn-primary" onClick={() => toggleTask(task.id)}>
              {task.done ? '✓' : '○'}
            </button>
            {task.title}
          </li>
        ))}
      </ul>
    </section>
  )
}`,
  'react-task-site': `function App() {
  const [started, setStarted] = React.useState(false)
  const courses = [
    { id: 1, title: 'React od podstaw' },
    { id: 2, title: 'Interfejsy webowe' },
    { id: 3, title: 'JavaScript praktycznie' },
  ]

  return (
    <div className="container-fluid bg-light min-vh-100 py-4">
      <nav className="navbar navbar-dark bg-primary rounded px-3 mb-4">
        <a className="navbar-brand fw-bold" href="#">ReactStart</a>
        <span className="navbar-text text-white">Kurs · O nas</span>
      </nav>
      <main className="container">
        <section className="card shadow-sm p-4 mb-4">
          <p className="small text-primary fw-bold mb-2">NAUKA PRZEZ TWORZENIE</p>
          <h1 className="display-6 fw-bold">Zbuduj swoją pierwszą aplikację</h1>
          <p className="lead text-secondary">Poznaj React krok po kroku.</p>
          <button className="btn btn-primary align-self-start" onClick={() => setStarted(!started)}>
            {started ? 'Kontynuuj' : 'Rozpocznij'}
          </button>
        </section>
        <section className="row g-3">
          {courses.map((course) => (
            <div className="col-md-4" key={course.id}>
              <article className="card shadow-sm h-100 p-3">
                <h2 className="h5">{course.title}</h2>
              </article>
            </div>
          ))}
        </section>
      </main>
      <footer className="text-center text-secondary py-4">CodeStart · Twórz i ucz się</footer>
    </div>
  )
}`,
  'react-task-conditional': `function App() {
  const [visible, setVisible] = React.useState(false)

  return (
    <section className="card shadow-sm p-4 mx-auto">
      <h2>Panel informacji</h2>
      <button
        className="btn btn-primary"
        onClick={() => setVisible(!visible)}
      >
        {visible ? 'Ukryj komunikat' : 'Pokaż komunikat'}
      </button>
      {visible && <p className="alert alert-info mt-3">To jest dodatkowa informacja.</p>}
    </section>
  )
}`,
  'react-task-form': `function App() {
  const [name, setName] = React.useState('')
  const [message, setMessage] = React.useState('')

  function submit(event) {
    event.preventDefault()
    const trimmedName = name.trim()
    setMessage(
      trimmedName
        ? 'Witaj, ' + trimmedName + '!'
        : 'Wpisz imię przed wysłaniem.'
    )
  }

  return (
    <section className="card shadow-sm p-4 mx-auto">
      <h2>Przywitaj się</h2>
      <form onSubmit={submit}>
        <input className="form-control"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Twoje imię"
        />
        <button className="btn btn-primary" type="submit">Wyślij</button>
      </form>
      {message && <p className="alert alert-info mt-3">{message}</p>}
    </section>
  )
}`,
  'react-task-sort': `function App() {\n  const courses = [\n    { id: 1, title: 'React' },\n    { id: 2, title: 'CSS' },\n    { id: 3, title: 'JavaScript' },\n  ]\n  const sortedCourses = [...courses].sort((a, b) =>\n    a.title.localeCompare(b.title)\n  )\n\n  return (\n    <section className="card shadow-sm p-4 mx-auto">\n      <h2>Kursy alfabetycznie</h2>\n      <ul className="list-group list-unstyled">\n        {sortedCourses.map((course) => (\n          <li className="list-group-item" key={course.id}>{course.title}</li>\n        ))}\n      </ul>\n    </section>\n  )\n}`,
  'react-task-delete': `function App() {\n  const [tasks, setTasks] = React.useState([\n    { id: 1, title: 'Pierwsze zadanie' },\n    { id: 2, title: 'Drugie zadanie' },\n  ])\n\n  function removeTask(id) {\n    setTasks((current) => current.filter((task) => task.id !== id))\n  }\n\n  return (\n    <section className="card shadow-sm p-4 mx-auto">\n      <h2>Moje zadania</h2>\n      <ul className="list-group list-unstyled">\n        {tasks.map((task) => (\n          <li className="list-group-item" key={task.id}>\n            {task.title}\n            <button className="btn btn-primary" onClick={() => removeTask(task.id)}>Usuń</button>\n          </li>\n        ))}\n      </ul>\n    </section>\n  )\n}`,
  'react-task-holiday-list': `// Imię Nazwisko, klasa\nfunction App() {\n  const [zadania, setZadania] = React.useState([\n    { id: 1, text: 'Kupić choinkę', done: true },\n    { id: 2, text: 'Upiec pierniki', done: false },\n    { id: 3, text: 'Wysłać kartki', done: false },\n    { id: 4, text: 'Posprzątać mieszkanie', done: false },\n  ])\n  const [tekst, setTekst] = React.useState('')\n  const [blad, setBlad] = React.useState('')\n  const liczbaDoZrobienia = zadania.filter((zadanie) => !zadanie.done).length\n  const liczbaZrobionych = zadania.filter((zadanie) => zadanie.done).length\n  const nastepneId = React.useRef(5)\n\n  function dodajZadanie(event) {\n    event.preventDefault()\n    const nowyTekst = tekst.trim()\n    if (nowyTekst.length < 3) {\n      setBlad('Wpisz zadanie (co najmniej 3 znaki).')\n      return\n    }\n    setZadania([...zadania, { id: nastepneId.current, text: nowyTekst, done: false }])\n    nastepneId.current += 1\n    setTekst('')\n    setBlad('')\n  }\n\n  function zmienStatus(id) {\n    setZadania(zadania.map((zadanie) =>\n      zadanie.id === id ? { ...zadanie, done: !zadanie.done } : zadanie\n    ))\n  }\n\n  function usunZadanie(id) {\n    setZadania(zadania.filter((zadanie) => zadanie.id !== id))\n  }\n\n  return (\n    <main className="container-fluid bg-warning-subtle min-vh-100 py-4">\n      <section className="container col-lg-7 col-xl-6 mx-auto">\n        <h2 className="text-center text-danger-emphasis mb-4">Zadania przedświąteczne</h2>\n        <form onSubmit={dodajZadanie}>\n          <label className="form-label" htmlFor="nowe-zadanie">Nowe zadanie</label>\n          <div className="d-flex gap-2">\n            <input id="nowe-zadanie" className="form-control" value={tekst} onChange={(event) => setTekst(event.target.value)} />\n            <button className="btn btn-success flex-shrink-0" type="submit">Dodaj</button>\n          </div>\n          {blad && <p className="fw-bold text-danger mt-2">{blad}</p>}\n        </form>\n        <p className="mt-3">Do zrobienia: {liczbaDoZrobienia}, zrobione: {liczbaZrobionych}</p>\n        {zadania.length === 0 ? <p>Brak zadań do wyświetlenia.</p> : (\n          <ul className="list-unstyled">\n            {zadania.map((zadanie) => (\n              <li className="d-flex align-items-center justify-content-between gap-3 border-bottom py-2" key={zadanie.id}>\n                <label className="d-flex align-items-center gap-2" htmlFor={'zadanie-' + zadanie.id}>\n                  <input id={'zadanie-' + zadanie.id} className="form-check-input m-0" type="checkbox" checked={zadanie.done} onChange={() => zmienStatus(zadanie.id)} />\n                  <span className={zadanie.done ? 'text-secondary text-decoration-line-through' : ''}>{zadanie.text}</span>\n                </label>\n                <button className="btn btn-success btn-sm flex-shrink-0" type="button" onClick={() => usunZadanie(zadanie.id)}>Usuń</button>\n              </li>\n            ))}\n          </ul>\n        )}\n      </section>\n    </main>\n  )\n}\n// Imię Nazwisko, klasa`,
  'react-task-cart': `// Imię Nazwisko, klasa: wpisz swoje dane
const products = [
  { id: 1, name: 'Choinka 120 cm', price: 100 },
  { id: 2, name: 'Lampki LED', price: 40 },
  { id: 3, name: 'Bombki (12 szt.)', price: 30 },
  { id: 4, name: 'Łańcuch', price: 15 },
  { id: 5, name: 'Skarpeta na prezenty', price: 10 },
]
function App() {
  const [basket, setBasket] = React.useState([])
  function addToBasket(productId) {
    setBasket((current) => {
      const found = current.find((item) => item.productId === productId)
      return found ? current.map((item) => item.productId === productId ? { ...item, quantity: item.quantity + 1 } : item) : [...current, { productId, quantity: 1 }]
    })
  }
  function changeQuantity(productId, change) {
    setBasket((current) => current.map((item) => item.productId === productId ? { ...item, quantity: item.quantity + change } : item).filter((item) => item.quantity > 0))
  }
  const totalItems = basket.reduce((sum, item) => sum + item.quantity, 0)
  const totalPrice = basket.reduce((sum, item) => sum + products.find((product) => product.id === item.productId).price * item.quantity, 0)
  return (
    <div className="container-fluid bg-info-subtle min-vh-100 py-4">
      <main className="container">
        <div className="row justify-content-center">
          <section className="col-lg-8 col-xl-7">
            <h2 className="text-center text-primary-emphasis mb-4">Świąteczne zakupy</h2>
            <h3 className="h4 mt-4">Produkty</h3>
            {products.map((product) => (
              <div className="row align-items-center g-2 border-bottom py-3" key={product.id}>
                <span className="col-12 col-sm">{product.name}</span>
                <span className="col-5 col-sm-auto text-sm-end">{product.price.toFixed(2)} zł</span>
                <span className="col-7 col-sm-auto text-end"><button className="btn btn-danger btn-sm" onClick={() => addToBasket(product.id)}>Dodaj do koszyka</button></span>
              </div>
            ))}
            <h3 className="h4 mt-4">Koszyk</h3>
            {basket.length === 0 ? <p>Koszyk jest pusty</p> : <>
              {basket.map((item) => {
                const product = products.find((entry) => entry.id === item.productId)
                return (
                  <div className="row align-items-center g-2 border-bottom py-3" key={item.productId}>
                    <span className="col-12 col-sm">{product.name}</span>
                    <span className="col-5 col-sm-auto text-sm-end">{(product.price * item.quantity).toFixed(2)} zł</span>
                    <span className="col-7 col-sm-auto text-end d-flex align-items-center justify-content-end gap-2">
                      <button className="btn btn-danger btn-sm" onClick={() => changeQuantity(item.productId, -1)} aria-label="Zmniejsz ilość">−</button>
                      {item.quantity}
                      <button className="btn btn-danger btn-sm" onClick={() => changeQuantity(item.productId, 1)} aria-label="Zwiększ ilość">+</button>
                    </span>
                  </div>
                )
              })}
              <p className="mt-3">Liczba sztuk: {totalItems}</p>
              <p className="fw-bold">Suma: {totalPrice.toFixed(2)} zł</p>
            </>}
          </section>
        </div>
      </main>
    </div>
  )
}
// Imię Nazwisko, klasa: wpisz swoje dane`,
  'react-task-form-validation': `function App() {
  const [email, setEmail] = React.useState('')
  const [message, setMessage] = React.useState('')
  const [status, setStatus] = React.useState('')

  function handleSubmit(event) {
    event.preventDefault()
    setStatus(email.trim() && message.trim() ? 'Wiadomość gotowa do wysłania.' : 'Uzupełnij oba pola.')
  }

  return (
    <form className="card p-4" onSubmit={handleSubmit}>
      <label className="form-label" htmlFor="email">E-mail</label>
      <input id="email" className="form-control mb-3" value={email} onChange={(event) => setEmail(event.target.value)} />
      <label className="form-label" htmlFor="message">Wiadomość</label>
      <textarea id="message" className="form-control mb-3" value={message} onChange={(event) => setMessage(event.target.value)} />
      <button className="btn btn-primary" type="submit">Wyślij</button>
      <p>{status}</p>
    </form>
  )
}`,
}
