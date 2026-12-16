// Zadania Bootstrap sprawdzane na gotowej stronie: szukanie błędów i projekt w krokach. Działają na stanowisku React (workspace).
import { change, projectSteps } from '../steps.js'

const has = (element, ...names) => Boolean(element) && names.every((name) => name instanceof RegExp ? [...element.classList].some((entry) => name.test(entry)) : element.classList.contains(name))
const words = (element) => String(element?.textContent || '').replace(/\s+/g, ' ').trim()
const find = (ui, selector, text) => { const found = ui.all(selector).find((entry) => words(entry).toLowerCase().includes(text.toLowerCase())); if (!found) throw new Error(`Na stronie nie ma elementu ${selector} z tekstem „${text}”.`); return found }
const columnOf = (element) => element.closest('.row > *')
const labelled = (ui, text, type) => { const label = find(ui, 'label', text); const field = label.htmlFor && ui.all('[id]').find((entry) => entry.id === label.htmlFor); if (!field) throw new Error(`Etykieta „${text}” nie wskazuje pola. Sprawdź htmlFor i id.`); return type ? field.matches(type) && field : field }

const GRID = `<main className="container py-4">
  <h1 className="h3">Nasze kursy</h1>
  <div className="row g-3">
    <div>
      <div className="col-m-4"><div className="card p-3">HTML</div></div>
      <div className="col-m-4"><div className="card p-3">CSS</div></div>
      <div className="col-m-4"><div className="card p-3">JavaScript</div></div>
    </div>
  </div>
</main>`
const FORM = `<form className="container py-4">
  <div className="mb-3">
    <label className="form-label" htmlFor="imie">Imię</label>
    <input id="nazwisko" className="form-controll" />
  </div>
  <div className="mb-3">
    <label className="form-label" htmlFor="miasto">Miasto</label>
    <select id="miasto" className="form-selected">
      <option>Gdynia</option>
      <option>Lublin</option>
    </select>
  </div>
  <button type="button" className="btn-primary">Zapisz</button>
  <button type="button" className="btn btn-outline-secundary">Wyczyść</button>
</form>`
const CENTER = `<div className="p-3">
  <section className="bg-primary text-white rounded justify-content-center align-items-center" style={{ height: 180 }}>
    <h2>Promocja tygodnia</h2>
  </section>
  <section className="d-flex mt-3 p-3 border rounded">
    <strong>Koszyk</strong>
    <span className="justify-content-between">3 produkty</span>
  </section>
</div>`
const PHONE = `<main className="p-3">
  <h1 className="h3">Wycieczki</h1>
  <img alt="Góry" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1000' height='200'%3E%3Crect width='100%25' height='100%25' fill='%23cfe2ff'/%3E%3C/svg%3E" />
  <div className="row g-3 my-3">
    <div className="col-4"><div className="card p-3">Tatry: trzy dni w schronisku</div></div>
    <div className="col-4"><div className="card p-3">Bieszczady: weekend z przewodnikiem</div></div>
    <div className="col-4"><div className="card p-3">Sudety: wycieczka rowerowa</div></div>
  </div>
  <table className="table">
    <thead><tr><th>Wycieczka</th><th>Termin wyjazdu</th><th>Miejsce zbiórki</th><th>Cena za osobę</th></tr></thead>
    <tbody><tr><td>Tatry</td><td>12.06.2027</td><td>Dworzec&nbsp;autobusowy&nbsp;w&nbsp;Krakowie</td><td>450&nbsp;zł</td></tr></tbody>
  </table>
</main>`

const bugs = [
  {
    id: 'bootstrap-bug-grid', level: 'ŁATWY', title: 'Karty stoją jedna pod drugą', device: 'desktop',
    task: 'ZGŁOSZENIE: „Na komputerze trzy karty miały stać obok siebie, a każda zajmuje cały wiersz”.\nW kodzie są dwa błędy. Popraw je tak, aby od średniej szerokości ekranu karty zajmowały po jednej trzeciej wiersza.',
    hint: 'Przeczytaj uważnie nazwę klasy kolumny. Sprawdź też, co jest bezpośrednio w elemencie z klasą row.',
    strongHint: 'Średni ekran oznacza md: col-md-4. Kolumny muszą być bezpośrednimi dziećmi row, więc usuń dodatkowy div między nimi.',
    code: GRID, solution: change(GRID, [['    <div>\n      <div className="col-m-4"><div className="card p-3">HTML', '    <div className="col-md-4"><div className="card p-3">HTML'], ['      <div className="col-m-4"><div className="card p-3">CSS', '    <div className="col-md-4"><div className="card p-3">CSS'], ['      <div className="col-m-4"><div className="card p-3">JavaScript</div></div>\n    </div>\n', '    <div className="col-md-4"><div className="card p-3">JavaScript</div></div>\n']]),
    reactChecks: [
      ['Kolumny są bezpośrednio w elemencie row', (ui) => ui.one('.row').children.length === 3 && [...ui.one('.row').children].every((entry) => entry.querySelector('.card'))],
      ['Każda kolumna zajmuje jedną trzecią od średniego ekranu', (ui) => [...ui.one('.row').children].length === 3 && [...ui.one('.row').children].every((entry) => has(entry, 'col-md-4') || has(entry, 'col-md'))],
      ['Karty HTML, CSS i JavaScript dalej są na stronie', (ui) => ui.all('.card').map(words).join() === 'HTML,CSS,JavaScript' && ui.all('.row > * > .card').length === 3],
    ],
  },
  {
    id: 'bootstrap-bug-names', level: 'ŁATWY', title: 'Formularz bez stylu',
    task: 'ZGŁOSZENIE: „Pola wyglądają jak z lat dziewięćdziesiątych, przyciski też. Kliknięcie w napis »Imię« nie ustawia kursora w polu”.\nZnajdź pięć błędów: cztery w nazwach klas i jeden w powiązaniu etykiety z polem. Przycisk „Zapisz” ma być niebieski, a „Wyczyść” szary z obrysem.',
    hint: 'Bootstrap nie zgłasza błędu, gdy klasa nie istnieje. Porównaj nazwy litera po literze ze ściągą „React i Bootstrap”.',
    strongHint: 'Poprawne klasy: form-control, form-select, btn btn-primary, btn btn-outline-secondary. Pole imienia powinno mieć id="imie".',
    code: FORM, solution: change(FORM, [['id="nazwisko" className="form-controll"', 'id="imie" className="form-control"'], ['form-selected', 'form-select'], ['"btn-primary"', '"btn btn-primary"'], ['btn-outline-secundary', 'btn-outline-secondary']]),
    reactChecks: [
      ['Pole tekstowe i lista mają styl formularza', (ui) => has(ui.one('input'), 'form-control') && has(ui.one('select'), 'form-select')],
      ['Etykieta „Imię” wskazuje pole tekstowe', (ui) => Boolean(labelled(ui, 'Imię', 'input'))],
      ['„Zapisz” to niebieski przycisk', (ui) => has(find(ui, 'button', 'Zapisz'), 'btn', 'btn-primary')],
      ['„Wyczyść” to szary przycisk z obrysem', (ui) => has(find(ui, 'button', 'Wyczyść'), 'btn', 'btn-outline-secondary')],
    ],
  },
  {
    id: 'bootstrap-bug-flex', level: 'ŚREDNI', title: 'Napis nie chce stanąć na środku',
    task: 'ZGŁOSZENIE: „Napis »Promocja tygodnia« miał być na środku niebieskiego pola, a siedzi w rogu. Poniżej »Koszyk« i »3 produkty« miały być przy przeciwnych krawędziach, a stoją obok siebie”.\nKlasy do wyrównania już są, ale nie działają. Znajdź przyczynę w obu miejscach.',
    hint: 'Klasy justify-content i align-items działają tylko na elemencie, który jest kontenerem flex. Ustawiają jego dzieci, a nie jego samego.',
    strongHint: 'Niebieskiej sekcji brakuje d-flex. W drugiej sekcji przenieś justify-content-between ze span na jego rodzica.',
    code: CENTER, solution: change(CENTER, [['rounded justify-content-center', 'rounded d-flex justify-content-center'], ['d-flex mt-3', 'd-flex justify-content-between mt-3'], ['<span className="justify-content-between">', '<span>']]),
    reactChecks: [
      ['Niebieskie pole jest kontenerem flex', (ui) => has(find(ui, 'section', 'Promocja'), /^d-(inline-)?flex$/)],
      ['Napis stoi na środku w poziomie i w pionie', (ui) => { const box = find(ui, 'section', 'Promocja'); return has(box, /^d-(inline-)?flex$/, 'justify-content-center', 'align-items-center') }],
      ['Koszyk i liczba produktów są przy przeciwnych krawędziach', (ui) => { const box = find(ui, 'section', 'Koszyk'); return has(box, 'd-flex', 'justify-content-between') || has(box, 'd-flex') && has(find(ui, 'span', '3 produkty'), 'ms-auto') || has(box, 'd-flex') && has(find(ui, 'strong', 'Koszyk'), 'me-auto') }],
    ],
  },
  {
    id: 'bootstrap-bug-phone', level: 'TRUDNY', title: 'Strona rozjeżdża się na telefonie', device: 'phone',
    task: 'ZGŁOSZENIE: „Na telefonie zdjęcie wychodzi poza ekran, karty są tak wąskie, że tekst się łamie po jednym słowie, a tabeli nie da się przeczytać”.\nPopraw stronę:\n• zdjęcie ma dopasować się do szerokości ekranu,\n• karty na telefonie zajmują cały wiersz, a od średniego ekranu po jednej trzeciej,\n• tabela przewija się w poziomie we własnej ramce.',
    hint: 'Do zdjęć służy klasa img-fluid. Tabelę trzeba umieścić w dodatkowym elemencie z odpowiednią klasą.',
    strongHint: 'Kolumny: col-12 col-md-4 (samo col-md-4 też wystarczy). Tabela: <div className="table-responsive"><table className="table">…</table></div>.',
    code: PHONE, solution: change(PHONE, [['<img alt="Góry"', '<img className="img-fluid" alt="Góry"'], ['<div className="col-4"><div className="card p-3">Tatry', '<div className="col-12 col-md-4"><div className="card p-3">Tatry'], ['<div className="col-4"><div className="card p-3">Bieszczady', '<div className="col-12 col-md-4"><div className="card p-3">Bieszczady'], ['<div className="col-4"><div className="card p-3">Sudety', '<div className="col-12 col-md-4"><div className="card p-3">Sudety'], ['  <table className="table">', '  <div className="table-responsive">\n  <table className="table">'], ['  </table>\n', '  </table>\n  </div>\n']]),
    reactChecks: [
      ['Zdjęcie dopasowuje się do ekranu', (ui) => has(ui.one('img'), 'img-fluid') || has(ui.one('img'), 'w-100')],
      ['Na telefonie karta zajmuje cały wiersz', (ui) => ui.all('.row > *').length === 3 && ui.all('.row > *').every((entry) => !has(entry, /^col(-sm)?(-([1-9]|1[01]))?$/))],
      ['Od średniego ekranu są trzy karty w wierszu', (ui) => ui.all('.row > *').length === 3 && ui.all('.row > *').every((entry) => has(entry, /^col-md(-4)?$/))],
      ['Tabela przewija się we własnej ramce', (ui) => Boolean(ui.one('table').closest('.table-responsive')) && has(ui.one('table'), 'table')],
    ],
  },
]

const FILE = 'App.jsx'
const project = projectSteps({ [FILE]: '<div>\n  {/* Tu powstanie strona kawiarni */}\n</div>' }, [
  {
    id: 'bootstrap-project-nav', title: 'Pasek nawigacji',
    task: 'Budujesz stronę kawiarni „Ziarno”. Zacznij od paska nawigacji:\n• Element nav z klasą paska, ciemnym tłem i jasnym tekstem.\n• Nazwa „Ziarno” jako marka paska.\n• Trzy linki: „Oferta”, „Cennik” i „Rezerwacja”, prowadzące do #oferta, #cennik i #rezerwacja.\n• Treść paska umieść w kontenerze.',
    hint: 'Pasek potrzebuje klas navbar i navbar-expand. Lista linków ma klasę navbar-nav, a link nav-link.',
    strongHint: '<nav className="navbar navbar-expand bg-dark navbar-dark"><div className="container">…</div></nav>. Zamiast navbar-dark możesz użyć data-bs-theme="dark".',
    edits: { [FILE]: [['  {/* Tu powstanie strona kawiarni */}\n', `  <nav className="navbar navbar-expand bg-dark navbar-dark">
    <div className="container">
      <a className="navbar-brand" href="#start">Ziarno</a>
      <div className="navbar-nav">
        <a className="nav-link" href="#oferta">Oferta</a>
        <a className="nav-link" href="#cennik">Cennik</a>
        <a className="nav-link" href="#rezerwacja">Rezerwacja</a>
      </div>
    </div>
  </nav>
`]] },
    reactChecks: [
      ['Pasek ma ciemne tło i jasny tekst', (ui) => { const nav = ui.one('nav'); return has(nav, 'navbar', /^(text-)?bg-(dark|black|primary|success|secondary)$/) && (has(nav, 'navbar-dark') || nav.dataset.bsTheme === 'dark') }],
      ['„Ziarno” jest marką paska', (ui) => has(find(ui, 'nav a, nav span', 'Ziarno'), 'navbar-brand')],
      ['Trzy linki nav-link prowadzą do sekcji', (ui) => ['Oferta', 'Cennik', 'Rezerwacja'].every((text) => { const link = find(ui, 'nav a', text); return has(link, 'nav-link') && link.closest('.navbar-nav') && link.getAttribute('href') === `#${text.toLowerCase()}` })],
      ['Treść paska jest w kontenerze', (ui) => Boolean(ui.one('nav > [class*=container] .navbar-brand'))],
    ],
  },
  {
    id: 'bootstrap-project-hero', title: 'Baner powitalny',
    task: 'Pod paskiem dodaj sekcję z id="start":\n• jasne tło, wyśrodkowany tekst i duży odstęp u góry i u dołu,\n• nagłówek h1 „Kawa palona na miejscu” w dużym, pogrubionym stylu,\n• jedno zdanie opisu w stylu tekstu wprowadzającego,\n• duży przycisk „Zarezerwuj stolik”, który prowadzi do #rezerwacja.',
    hint: 'Duże nagłówki to klasy display-1 do display-6. Przyciskiem może być też link z klasami btn.',
    strongHint: 'Sekcja: bg-light text-center py-5. Nagłówek: display-5 fw-bold. Opis: lead. Link: btn btn-primary btn-lg.',
    edits: { [FILE]: [['  </nav>\n', `  </nav>
  <section id="start" className="bg-light text-center py-5">
    <div className="container">
      <h1 className="display-5 fw-bold">Kawa palona na miejscu</h1>
      <p className="lead">Wpadnij na espresso albo zostań na ciasto.</p>
      <a className="btn btn-primary btn-lg" href="#rezerwacja">Zarezerwuj stolik</a>
    </div>
  </section>
`]] },
    reactChecks: [
      ['Sekcja ma jasne tło, wyśrodkowany tekst i duży odstęp', (ui) => has(ui.one('section#start'), /^bg-(light|body-tertiary|body-secondary|\w+-subtle)$/, /^(p|py)-[45]$/) && Boolean(ui.one('#start h1').closest('.text-center'))],
      ['Nagłówek jest duży i pogrubiony', (ui) => has(find(ui, '#start h1', 'Kawa palona na miejscu'), /^display-[1-6]$/, /^fw-(bold|bolder|semibold)$/)],
      ['Opis ma styl tekstu wprowadzającego', (ui) => words(ui.one('#start .lead')).length > 10],
      ['Duży przycisk prowadzi do rezerwacji', (ui) => { const link = find(ui, '#start a', 'Zarezerwuj stolik'); return has(link, 'btn', 'btn-lg', /^btn-(outline-)?(primary|dark|success|warning|danger|secondary)$/) && link.getAttribute('href') === '#rezerwacja' }],
    ],
  },
  {
    id: 'bootstrap-project-offer', title: 'Karty oferty', device: 'desktop',
    task: 'Dodaj sekcję z id="oferta" i nagłówkiem h2 „Oferta”. Pod nim ułóż trzy karty: „Kawa”, „Ciasta” i „Śniadania”.\n• Na telefonie karta zajmuje cały wiersz, a od średniego ekranu jedną trzecią.\n• Każda karta ma tytuł, zdanie opisu i taką samą wysokość.\n• Karta „Ciasta” ma zieloną etykietę „Nowość”.',
    hint: 'Potrzebujesz container, row i trzech kolumn. Wysokość 100% daje klasa h-100, a etykietę badge.',
    strongHint: '<div className="col-md-4"><div className="card h-100"><div className="card-body">…</div></div></div>, a etykieta: badge text-bg-success.',
    edits: { [FILE]: [['Zarezerwuj stolik</a>\n    </div>\n  </section>\n', `Zarezerwuj stolik</a>
    </div>
  </section>
  <section id="oferta" className="container py-5">
    <h2>Oferta</h2>
    <div className="row g-4">
      <div className="col-12 col-md-4">
        <div className="card h-100">
          <div className="card-body">
            <h3 className="card-title h5">Kawa</h3>
            <p className="card-text">Ziarna z Etiopii i Brazylii, palone co tydzień.</p>
          </div>
        </div>
      </div>
      <div className="col-12 col-md-4">
        <div className="card h-100">
          <div className="card-body">
            <h3 className="card-title h5">Ciasta <span className="badge text-bg-success">Nowość</span></h3>
            <p className="card-text">Pieczemy je rano, także bez glutenu.</p>
          </div>
        </div>
      </div>
      <div className="col-12 col-md-4">
        <div className="card h-100">
          <div className="card-body">
            <h3 className="card-title h5">Śniadania</h3>
            <p className="card-text">Codziennie do godziny 12.</p>
          </div>
        </div>
      </div>
    </div>
  </section>
`]] },
    reactChecks: [
      ['Sekcja „Oferta” ma trzy karty w jednym wierszu', (ui) => Boolean(find(ui, '#oferta h2', 'Oferta')) && ui.all('#oferta .row .card').length === 3],
      ['Karty zajmują całą szerokość telefonu i jedną trzecią komputera', (ui) => ui.all('#oferta .card').length === 3 && ui.all('#oferta .card').every((card) => has(columnOf(card), /^col-md(-4)?$/) && !has(columnOf(card), /^col(-sm)?(-([1-9]|1[01]))?$/))],
      ['Każda karta ma card-body, tytuł i opis', (ui) => ['Kawa', 'Ciasta', 'Śniadania'].every((text) => { const card = find(ui, '#oferta .card', text); return card.querySelector('.card-body .card-title') && words(card.querySelector('.card-body p')).length > 5 })],
      ['Karty mają równą wysokość', (ui) => ui.all('#oferta .card').length === 3 && ui.all('#oferta .card').every((card) => has(card, 'h-100'))],
      ['„Ciasta” mają zieloną etykietę „Nowość”', (ui) => { const badge = find(ui, '#oferta .badge', 'Nowość'); return has(badge, /^(text-)?bg-success$/) && words(badge.closest('.card')).includes('Ciasta') }],
    ],
  },
  {
    id: 'bootstrap-project-prices', title: 'Cennik w tabeli',
    task: 'Dodaj sekcję z id="cennik", jasnym tłem i nagłówkiem h2 „Cennik”. W niej tabelę:\n• kolumny „Produkt”, „Wielkość” i „Cena”, nagłówek tabeli w ciemnym stylu,\n• co najmniej cztery pozycje, a wiersze z naprzemiennym tłem,\n• ceny wyrównane do prawej (także nagłówek kolumny),\n• na wąskim ekranie tabela przewija się we własnej ramce.',
    hint: 'Komórki nagłówka to th w thead. Wyrównanie do prawej daje text-end.',
    strongHint: '<div className="table-responsive"><table className="table table-striped"><thead className="table-dark">…',
    edits: { [FILE]: [['Codziennie do godziny 12.</p>\n          </div>\n        </div>\n      </div>\n    </div>\n  </section>\n', `Codziennie do godziny 12.</p>
          </div>
        </div>
      </div>
    </div>
  </section>
  <section id="cennik" className="bg-light py-5">
    <div className="container">
      <h2>Cennik</h2>
      <div className="table-responsive">
        <table className="table table-striped">
          <thead className="table-dark">
            <tr><th>Produkt</th><th>Wielkość</th><th className="text-end">Cena</th></tr>
          </thead>
          <tbody>
            <tr><td>Espresso</td><td>30 ml</td><td className="text-end">8 zł</td></tr>
            <tr><td>Cappuccino</td><td>180 ml</td><td className="text-end">13 zł</td></tr>
            <tr><td>Herbata</td><td>300 ml</td><td className="text-end">11 zł</td></tr>
            <tr><td>Sernik</td><td>150 g</td><td className="text-end">16 zł</td></tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
`]] },
    reactChecks: [
      ['Sekcja „Cennik” ma jasne tło', (ui) => Boolean(find(ui, '#cennik h2', 'Cennik')) && has(ui.one('#cennik'), /^bg-(light|body-tertiary|body-secondary|\w+-subtle)$/)],
      ['Tabela ma trzy kolumny i co najmniej cztery pozycje', (ui) => ui.all('#cennik thead th').map(words).join() === 'Produkt,Wielkość,Cena' && ui.all('#cennik tbody tr').length >= 4 && ui.all('#cennik tbody tr').every((row) => row.children.length === 3)],
      ['Wiersze mają naprzemienne tło, a nagłówek jest ciemny', (ui) => has(ui.one('#cennik table'), 'table', 'table-striped') && (has(ui.one('#cennik thead'), 'table-dark') || has(ui.one('#cennik thead tr'), 'table-dark'))],
      ['Ceny są wyrównane do prawej', (ui) => ui.all('#cennik tr').length >= 5 && ui.all('#cennik tr').every((row) => has(row.lastElementChild, 'text-end'))],
      ['Tabela przewija się we własnej ramce', (ui) => Boolean(ui.one('#cennik .table-responsive table'))],
    ],
  },
  {
    id: 'bootstrap-project-booking', title: 'Formularz rezerwacji',
    task: 'Dodaj sekcję z id="rezerwacja" i nagłówkiem h2 „Rezerwacja”. W formularzu umieść:\n• pole „Imię”, pole „Telefon” typu tel i listę „Liczba osób” z opcjami od 1 do 4,\n• pole wyboru „Stolik przy oknie”,\n• przycisk „Wyślij” typu submit.\nEtykiety mają być powiązane z polami, a pola wystylizowane. Pola „Imię” i „Telefon” od średniego ekranu stoją obok siebie.',
    hint: 'Siatka działa też w formularzu: row i dwie kolumny col-md-6. Lista ma klasę form-select, a pole wyboru form-check-input.',
    strongHint: '<div className="form-check"><input id="okno" type="checkbox" className="form-check-input" /><label className="form-check-label" htmlFor="okno">Stolik przy oknie</label></div>',
    edits: { [FILE]: [['        </table>\n      </div>\n    </div>\n  </section>\n', `        </table>
      </div>
    </div>
  </section>
  <section id="rezerwacja" className="container py-5">
    <h2>Rezerwacja</h2>
    <form>
      <div className="row g-3">
        <div className="col-md-6">
          <label className="form-label" htmlFor="imie">Imię</label>
          <input id="imie" className="form-control" />
        </div>
        <div className="col-md-6">
          <label className="form-label" htmlFor="telefon">Telefon</label>
          <input id="telefon" type="tel" className="form-control" />
        </div>
      </div>
      <label className="form-label mt-3" htmlFor="osoby">Liczba osób</label>
      <select id="osoby" className="form-select">
        <option>1</option>
        <option>2</option>
        <option>3</option>
        <option>4</option>
      </select>
      <div className="form-check my-3">
        <input id="okno" type="checkbox" className="form-check-input" />
        <label className="form-check-label" htmlFor="okno">Stolik przy oknie</label>
      </div>
      <button type="submit" className="btn btn-primary">Wyślij</button>
    </form>
  </section>
`]] },
    reactChecks: [
      ['Pola „Imię” i „Telefon” są wystylizowane i mają etykiety', (ui) => Boolean(find(ui, '#rezerwacja h2', 'Rezerwacja')) && has(labelled(ui, 'Imię', 'input'), 'form-control') && has(labelled(ui, 'Telefon', 'input[type=tel]'), 'form-control')],
      ['Od średniego ekranu stoją obok siebie', (ui) => { const [a, b] = ['Imię', 'Telefon'].map((text) => columnOf(labelled(ui, text))); return Boolean(a && b) && a !== b && a.parentElement === b.parentElement && [a, b].every((entry) => has(entry, /^col-md(-6)?$/)) }],
      ['Lista „Liczba osób” ma opcje od 1 do 4', (ui) => { const list = labelled(ui, 'Liczba osób', 'select'); return has(list, 'form-select') && [...list.options].map((entry) => words(entry)).join() === '1,2,3,4' }],
      ['Pole wyboru ma styl Bootstrapa', (ui) => has(labelled(ui, 'Stolik przy oknie', 'input[type=checkbox]'), 'form-check-input') && Boolean(ui.one('.form-check .form-check-input'))],
      ['Przycisk „Wyślij” wysyła formularz', (ui) => { const button = find(ui, '#rezerwacja form button', 'Wyślij'); return button.type === 'submit' && has(button, 'btn', /^btn-(outline-)?(primary|dark|success|warning|danger|secondary)$/) }],
    ],
  },
  {
    id: 'bootstrap-project-footer', title: 'Stopka i układ całej strony', device: 'desktop',
    task: 'Dokończ stronę:\n• Na końcu dodaj footer z ciemnym tłem i jasnym tekstem. Z lewej „© Ziarno”, z prawej „ul. Młyńska 4, pon.–sob. 8–20”. Na telefonie oba teksty stoją jeden pod drugim.\n• Stopka ma być zawsze na dole okna, nawet gdy treści jest mało: cała strona ma mieć wysokość co najmniej okna i układ pionowy, a stopka ma odsunąć się do dołu.\n• Pasek nawigacji ma zostać u góry podczas przewijania.',
    hint: 'Kierunek elementów można zmienić od wybranej szerokości: flex-column flex-md-row. Wolne miejsce nad elementem zajmie mt-auto.',
    strongHint: 'Zewnętrzny div: d-flex flex-column min-vh-100. Stopka: mt-auto. Pasek: sticky-top.',
    edits: { [FILE]: [['<div>\n  <nav className="navbar ', '<div className="d-flex flex-column min-vh-100">\n  <nav className="navbar sticky-top '], ['Wyślij</button>\n    </form>\n  </section>\n', `Wyślij</button>
    </form>
  </section>
  <footer className="bg-dark text-light py-4 mt-auto">
    <div className="container d-flex flex-column flex-md-row justify-content-between">
      <span>© Ziarno</span>
      <span>ul. Młyńska 4, pon.–sob. 8–20</span>
    </div>
  </footer>
`]] },
    reactChecks: [
      ['Stopka ma ciemne tło i oba teksty', (ui) => { const footer = ui.one('footer'); return (has(footer, /^bg-(dark|black)$/, /^text-(light|white)$/) || has(footer, 'text-bg-dark')) && words(footer).includes('© Ziarno') && words(footer).includes('Młyńska 4') }],
      ['Teksty są obok siebie od średniego ekranu, a na telefonie jeden pod drugim', (ui) => { const box = [ui.one('footer'), ...ui.all('footer *')].find((entry) => has(entry, 'd-flex')); return has(box, 'flex-column', 'flex-md-row', 'justify-content-between') || has(box, 'flex-column', 'flex-md-row', 'justify-content-md-between') }],
      ['Strona wypełnia okno, a stopka jest na dole', (ui) => { const footer = ui.one('footer'); return has(footer.parentElement, 'd-flex', 'flex-column', 'min-vh-100') && has(footer, 'mt-auto') }],
      ['Pasek zostaje u góry', (ui) => has(ui.one('nav'), /^(sticky|fixed)-top$/)],
    ],
  },
], (step, before, after) => ({ ...step, code: before[FILE], solution: after[FILE] }))

const group = (category, tasks) => tasks.map((task) => ({ ...task, category, workspace: 'react', courseName: 'Bootstrap' }))
export const moreBootstrapCategories = [
  { id: 'bootstrap-bugs', title: 'Znajdź błąd' },
  { id: 'bootstrap-project', title: 'Projekt: strona kawiarni' },
]
export const moreBootstrapTasks = [...group('bootstrap-bugs', bugs), ...group('bootstrap-project', project)]
