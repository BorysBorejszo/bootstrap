export const reactLessons = [
  {
    id: 'react-components', title: 'Komponenty i JSX', level: 'PODSTAWY',
    goal: 'Zbuduj prosty komponent React i zobacz, jak JSX opisuje elementy interfejsu.',
    explanation: 'Komponent React to funkcja, której nazwa zaczyna się wielką literą. Zwraca JSX, czyli składnię podobną do HTML. W JSX używaj className dla klas CSS, a wyrażenia JavaScript umieszczaj w nawiasach klamrowych. Edytuj komponent i obserwuj podgląd.',
    hint: 'Spróbuj zmienić tekst nagłówka i dodać kolejny element JSX.',
    code: `function App() {\n  return (\n    <section className="card shadow-sm p-4 mx-auto">\n      <p className="small text-primary fw-bold">MÓJ PIERWSZY KOMPONENT</p>\n      <h2>Witaj w React</h2>\n      <p>Ten widok powstaje z komponentu App.</p>\n    </section>\n  )\n}`,
  },
  {
    id: 'react-state', title: 'Stan z useState', level: 'PODSTAWY',
    goal: 'Użyj useState, aby kliknięcie przycisku zmieniało dane i aktualizowało widok.',
    explanation: 'useState przechowuje wartość pomiędzy renderowaniami komponentu. Zwraca bieżący stan i funkcję do jego aktualizacji. Po wywołaniu setCount React ponownie renderuje komponent. Hook wywołuj na początku komponentu, a nie wewnątrz warunku.',
    hint: 'Zmień wartość początkową lub dodaj drugi przycisk, który zmniejsza licznik.',
    code: `function App() {\n  const [count, setCount] = React.useState(0)\n\n  return (\n    <section className="card shadow-sm p-4 mx-auto">\n      <p className="small text-primary fw-bold">USESTATE</p>\n      <h2>Licznik: {count}</h2>\n      <button className="btn btn-primary" onClick={() => setCount(count + 1)}>\n        Dodaj jeden\n      </button>\n    </section>\n  )\n}`,
  },
  {
    id: 'react-map', title: 'Listy z map', level: 'PRAKTYKA',
    goal: 'Wyświetl tablicę danych jako listę elementów interfejsu.',
    explanation: 'Metoda map przechodzi po elementach tablicy i zwraca nową wartość dla każdego z nich. W React często używa się jej do tworzenia list JSX. Każdy element listy powinien mieć stabilny atrybut key, który pomaga Reactowi rozpoznać zmienione elementy.',
    hint: 'Dodaj kolejny obiekt do tablicy albo pokaż przy każdym zadaniu jego priorytet.',
    code: `function App() {\n  const tasks = [\n    { id: 1, title: 'Poznaj JSX', done: true },\n    { id: 2, title: 'Użyj komponentu', done: false },\n    { id: 3, title: 'Zbuduj listę', done: false },\n  ]\n\n  return (\n    <section className="card shadow-sm p-4 mx-auto">\n      <p className="small text-primary fw-bold">RENDEROWANIE LIST</p>\n      <h2>Plan nauki</h2>\n      <ul className="list-group list-unstyled gap-2">\n        {tasks.map((task) => (\n          <li key={task.id}>\n            <span>{task.done ? '✓' : '○'}</span> {task.title}\n          </li>\n        ))}\n      </ul>\n    </section>\n  )\n}`,
  },
  {
    id: 'react-filter', title: 'Filtrowanie danych', level: 'PRAKTYKA',
    goal: 'Połącz useState, filter i map, aby przełączać widok listy.',
    explanation: 'filter tworzy nową tablicę zawierającą tylko elementy spełniające warunek. Tutaj stan określa, czy pokazać wszystkie pozycje, czy tylko aktywne. Następnie map zamienia przefiltrowane dane na elementy listy.',
    hint: 'Dodaj własny warunek filtrowania, na przykład według tekstu wpisanego w pole.',
    code: `function App() {\n  const [activeOnly, setActiveOnly] = React.useState(false)\n  const tasks = [\n    { id: 1, title: 'Poznaj JSX', done: true },\n    { id: 2, title: 'Użyj useState', done: false },\n    { id: 3, title: 'Zbuduj listę', done: false },\n  ]\n  const visibleTasks = tasks.filter((task) => !activeOnly || !task.done)\n\n  return (\n    <section className="card shadow-sm p-4 mx-auto">\n      <p className="small text-primary fw-bold">FILTER + MAP</p>\n      <h2>Moje zadania</h2>\n      <button className="btn btn-primary" onClick={() => setActiveOnly(!activeOnly)}>\n        {activeOnly ? 'Pokaż wszystkie' : 'Pokaż tylko aktywne'}\n      </button>\n      <ul className="list-group list-unstyled gap-2">\n        {visibleTasks.map((task) => <li key={task.id}>{task.title}</li>)}\n      </ul>\n    </section>\n  )\n}`,
  },
  {
    id: 'react-fullpage', title: 'Cała strona i style CSS', level: 'PROJEKT',
    goal: 'Napisz kompletną stronę React i jej style CSS w jednym pliku, a potem zmieniaj ją w edytorze.',
    explanation: 'Komponent może zawierać całą strukturę strony, a element style w JSX pozwala umieścić CSS bezpośrednio w pliku. W tym przykładzie style są ograniczone do klasy react-project, dzięki czemu nie zmieniają wyglądu panelu kursu. Edytuj JSX i reguły CSS, by przebudować stronę.',
    hint: 'Zmień treść hero, kolory w CSS lub dodaj nową kartę do sekcji.',
    code: `function App() {\n  const topics = ['Komponenty', 'Stan', 'Listy']\n\n  return (\n    <div className="react-project">\n      <style>{".react-project{font-family:Arial,sans-serif;color:#17233b;background:#f3f6fc;min-height:420px;padding-bottom:24px}.react-project nav{background:#173b72;color:white;padding:16px 24px;font-weight:bold}.react-project main{max-width:760px;margin:36px auto;padding:0 20px}.react-project .hero{background:white;border-radius:16px;padding:32px;box-shadow:0 10px 30px #173b7218}.react-project h1{font-size:38px;margin:8px 0}.react-project p{color:#60708a;line-height:1.6}.react-project .cards{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:22px}.react-project .topic{background:#e2ebfb;border-radius:10px;padding:16px;font-weight:bold}.react-project footer{text-align:center;color:#60708a;padding:20px}@media(max-width:600px){.react-project .cards{grid-template-columns:1fr}.react-project h1{font-size:30px}}"}</style>\n      <nav>ReactStart <span>　Kurs　 O nas</span></nav>\n      <main>\n        <section className="hero">\n          <p>NAUKA PRZEZ TWORZENIE</p>\n          <h1>Zbuduj swoją pierwszą aplikację</h1>\n          <p>Poznaj React krok po kroku i zamień pomysły w działające strony.</p>\n          <div className="cards">\n            {topics.map((topic) => <div className="topic" key={topic}>{topic}</div>)}\n          </div>\n        </section>\n      </main>\n      <footer>ReactStart · Twórz i ucz się</footer>\n    </div>\n  )\n}`,
  },
]
