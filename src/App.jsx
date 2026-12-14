import React, { useEffect, useRef, useState } from 'react'

const tasks = [
  {
    id: 'button', category: 'buttons', level: 'ŁATWY', title: 'Pierwszy przycisk',
    task: 'Nadaj przyciskowi „Zapisz” standardowy niebieski wygląd przycisku Bootstrapa. Zmień tylko jego className.',
    hint: 'Wartość className w kodzie jest na razie pusta.',
    code: `<button className="" data-lab-id="button">\n  Zapisz\n</button>`,
    checks: [['button', ['btn', 'btn-primary']]],
  },
  {
    id: 'buttonVariants', category: 'buttons', level: 'ŁATWY', title: 'Warianty przycisków',
    task: 'Ustaw „Główna akcja” jako niebieski przycisk wypełniony kolorem, a „Wróć” jako szary przycisk z samym obrysem. Zmień className obu przycisków.',
    hint: 'Oba przyciski potrzebują klasy btn i osobnego wariantu.',
    code: `<div className="d-flex gap-3">\n  <button className="" data-lab-id="primary">Główna akcja</button>\n  <button className="" data-lab-id="secondary">Wróć</button>\n</div>`,
    checks: [['primary', ['btn', 'btn-primary']], ['secondary', ['btn', 'btn-outline-secondary']]],
  },
  {
    id: 'colorButtons', category: 'buttons', level: 'ŚREDNI', title: 'Przyciski w różnych kolorach',
    task: 'Ustaw kolory przycisków zgodnie z ich znaczeniem: „Zapisz” na zielono, „Usuń” na czerwono, „Ostrzeżenie” na żółto, a „Pomoc” na jasnoniebiesko. Uzupełnij className każdego przycisku.',
    hint: 'Użyj btn-success, btn-danger, btn-warning i btn-info. Każdy przycisk potrzebuje też klasy btn.',
    code: `<div className="d-flex flex-wrap gap-2">\n  <button className="" data-lab-id="save">Zapisz</button>\n  <button className="" data-lab-id="delete">Usuń</button>\n  <button className="" data-lab-id="warning">Ostrzeżenie</button>\n  <button className="" data-lab-id="help">Pomoc</button>\n</div>`,
    checks: [['save', ['btn', 'btn-success']], ['delete', ['btn', 'btn-danger']], ['warning', ['btn', 'btn-warning']], ['help', ['btn', 'btn-info']]],
  },
  {
    id: 'center', category: 'blocks', level: 'ŁATWY', title: 'Wyśrodkuj blok',
    task: 'Wyśrodkuj „Blok nr 1” wewnątrz kontenera data-lab-id="stage” zarówno poziomo, jak i pionowo. Zmień className kontenera.',
    hint: 'Dodaj do kontenera klasy flexbox Bootstrapa.',
    code: `<div className="" data-lab-id="stage">\n  <div className="demo-block">Blok nr 1</div>\n</div>`,
    checks: [['stage', ['d-flex', 'justify-content-center', 'align-items-center']]],
  },
  {
    id: 'spacing', category: 'blocks', level: 'ŁATWY', title: 'Padding i margin',
    task: 'Pierwszy blok (data-lab-id="padded”) wyróżnij jasnym tłem, obramowaniem i zaokrąglonymi rogami; dodaj mu też wyraźny odstęp wewnętrzny. Drugi (data-lab-id="margin”) oddziel od góry, nadaj mu niebieskie tło, biały tekst i mniejszy odstęp wewnętrzny.',
    hint: 'p-4 tworzy przestrzeń wewnątrz, a mt-4 odsuwa element od góry.',
    code: `<div className="lesson-example">\n  <div className="" data-lab-id="padded">Odstęp wewnątrz bloku</div>\n  <div className="" data-lab-id="margin">Odstęp na zewnątrz bloku</div>\n</div>`,
    checks: [['padded', ['p-4', 'bg-light', 'border', 'rounded']], ['margin', ['mt-4', 'p-2', 'bg-primary', 'text-white']]],
  },
  {
    id: 'typography', category: 'text', level: 'ŚREDNI', title: 'Kolory i hierarchia tekstu',
    task: 'Wyróżnij etykietę data-lab-id="eyebrow” kolorem i półgrubym krojem. Nagłówkowi data-lab-id="heading” nadaj duży rozmiar i pogrubienie, a opisowi data-lab-id="description” styl tekstu wprowadzającego oraz stonowany kolor.',
    hint: 'Połącz klasy koloru z klasami typograficznymi.',
    code: `<section className="lesson-example p-4">\n  <p className="" data-lab-id="eyebrow">KURS ONLINE</p>\n  <h2 className="" data-lab-id="heading">Nauka Bootstrapa</h2>\n  <p className="" data-lab-id="description">Twórz czytelne i responsywne strony.</p>\n</section>`,
    checks: [['eyebrow', ['text-primary', 'fw-semibold']], ['heading', ['display-6', 'fw-bold']], ['description', ['lead', 'text-secondary']]],
  },
  {
    id: 'colorPalette', category: 'text', level: 'ŚREDNI', title: 'Paleta kolorów',
    task: 'Zamień cztery etykiety w badge i przypisz im kolory zgodne z treścią: sukces — zielony, informacja — niebieski, ostrzeżenie — żółty, błąd — czerwony.',
    hint: 'Połącz text-bg- z nazwą koloru. Dodaj też klasę badge.',
    code: `<div className="d-flex flex-wrap gap-2">\n  <span className="" data-lab-id="success">Sukces</span>\n  <span className="" data-lab-id="info">Informacja</span>\n  <span className="" data-lab-id="warning">Ostrzeżenie</span>\n  <span className="" data-lab-id="danger">Błąd</span>\n</div>`,
    checks: [['success', ['badge', 'text-bg-success']], ['info', ['badge', 'text-bg-info']], ['warning', ['badge', 'text-bg-warning']], ['danger', ['badge', 'text-bg-danger']]],
  },
  {
    id: 'inf04Form', category: 'inf04', level: 'ŁATWY', title: 'Formularz z arkusza',
    task: 'Nadaj grupie formularza (data-lab-id="group”) klasę grupy formularza i margines ze wszystkich stron. Pole o id="website” wystylizuj jako kontrolkę formularza. Zachowaj powiązanie etykiety z polem.',
    hint: 'W React pamiętaj o className i htmlFor. Id etykiety musi pasować do id pola.',
    code: `<div className="" data-lab-id="group">\n  <label htmlFor="website">Adres WWW:</label>\n  <input id="website" className="" placeholder="https://example.com" />\n</div>`,
    checks: [['group', ['form-group', 'm-4']], ['input', ['form-control']]],
  },
  {
    id: 'inf04Switch', category: 'inf04', level: 'ŚREDNI', title: 'Przycisk i przełącznik',
    task: 'Nadaj przyciskowi „Zapisz” zielony styl. Drugą część zmień w przełącznik Bootstrapa: ostyluj jego kontener, pole wyboru i etykietę. Nie zmieniaj ich istniejącego powiązania.',
    hint: 'Użyj btn btn-success oraz form-check form-switch, form-check-input i form-check-label.',
    code: `<section className="lesson-example p-3">\n  <button className="" data-lab-id="button">Zapisz</button>\n  <div className="" data-lab-id="switch">\n    <input className="" type="checkbox" id="option" defaultChecked />\n    <label className="" htmlFor="option" data-lab-id="label">Włącz opcję</label>\n  </div>\n</section>`,
    checks: [['button', ['btn', 'btn-success']], ['switch', ['form-check', 'form-switch']], ['input', ['form-check-input']], ['label', ['form-check-label']]],
  },
  {
    id: 'inf04ButtonPalette', category: 'inf04', level: 'ŚREDNI', title: 'Warianty przycisków z tabeli',
    task: 'Nadaj wszystkim ośmiu elementom button wygląd przycisków. Dobierz wariant do etykiety: primary, secondary, success, danger, warning, info, light i dark. Uzupełnij className każdego przycisku.',
    hint: 'Każdy przycisk składa się z btn i jednej klasy btn-{wariant}.',
    code: `<div className="d-flex flex-wrap gap-2">\n  <button className="" data-lab-id="primary">Primary</button>\n  <button className="" data-lab-id="secondary">Secondary</button>\n  <button className="" data-lab-id="success">Success</button>\n  <button className="" data-lab-id="danger">Danger</button>\n  <button className="" data-lab-id="warning">Warning</button>\n  <button className="" data-lab-id="info">Info</button>\n  <button className="" data-lab-id="light">Light</button>\n  <button className="" data-lab-id="dark">Dark</button>\n</div>`,
    checks: [['primary', ['btn', 'btn-primary']], ['secondary', ['btn', 'btn-secondary']], ['success', ['btn', 'btn-success']], ['danger', ['btn', 'btn-danger']], ['warning', ['btn', 'btn-warning']], ['info', ['btn', 'btn-info']], ['light', ['btn', 'btn-light']], ['dark', ['btn', 'btn-dark']]],
  },
  {
    id: 'inf04Gallery', category: 'inf04', level: 'TRUDNY', title: 'Galeria zdjęć',
    task: 'W komponencie Galeria zaokrąglij rogi każdego zdjęcia i zachowaj dla niego margines 5 px. Pozostaw generowanie zdjęć przez map oraz istniejące atrybuty alt i key.',
    hint: 'Dodaj zdjęciu klasy rounded i m-1. Każdy element map potrzebuje stabilnego key.',
    code: `function Galeria() {\n  const zdjecia = [\n    { id: 1, title: "Krajobraz" },\n    { id: 2, title: "Góry" },\n  ]\n\n  return (\n    <div className="d-flex gap-3">\n      {zdjecia.map((zdjecie) => (\n        <article key={zdjecie.id} className="card p-2">\n          <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='90'%3E%3Crect width='100%25' height='100%25' fill='%23cfe2ff'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='14' fill='%230d6efd'%3EINF.04%3C/text%3E%3C/svg%3E" alt={zdjecie.title} className="rounded m-1" data-lab-id="photo" />\n          <h4 className="h6">{zdjecie.title}</h4>\n        </article>\n      ))}\n    </div>\n  )\n}`,
    checks: [['photo', ['rounded', 'm-1']]],
    codeChecks: ['zdjecia.map(', '<h4'],
  },
  {
    id: 'inf04Utilities', category: 'inf04', level: 'ŚREDNI', title: 'Odstępy i formatowanie tekstu',
    task: 'Sekcji nadaj odstęp wewnętrzny. Akapit data-lab-id="lead” ma mieć niebieski, wyrównany do lewej tekst w stylu lead, z każdym wyrazem rozpoczętym wielką literą. Akapit data-lab-id="nowrap” ma mieć zielony tekst w jednym wierszu oraz margines.',
    hint: 'Rozmiary m/p od 0 do 5 oznaczają rosnący odstęp. Połącz kilka klas w jednym className.',
    code: `<section className="">\n  <p className="" data-lab-id="lead">ważny opis strony</p>\n  <p className="" data-lab-id="nowrap">tekst w jednym wierszu</p>\n</section>`,
    checks: [['lead', ['p-4', 'text-primary', 'text-start', 'lead', 'text-capitalize']], ['nowrap', ['m-3', 'text-success', 'text-nowrap']]],
  },
  {
    id: 'form', category: 'forms', level: 'ŁATWY', title: 'Pole formularza',
    task: 'Uzupełnij className kontenera, etykiety i pola e-mail: dodaj odstęp pod grupą, nadaj etykiecie styl formularza, a polu wygląd standardowej kontrolki Bootstrap.',
    hint: 'W tym zadaniu uzupełnij trzy wartości className.',
    code: `<div className="" data-lab-id="group">\n  <label className="" htmlFor="email" data-lab-id="label">Adres e-mail</label>\n  <input id="email" className="" placeholder="imię@example.com" />\n</div>`,
    checks: [['group', ['mb-3']], ['label', ['form-label']], ['input', ['form-control']]],
  },
  {
    id: 'switch', category: 'forms', level: 'ŚREDNI', title: 'Przełącznik formularza',
    task: 'Zmień checkbox w przełącznik Bootstrapa. Ostyluj kontener, pole wyboru i etykietę; zachowaj istniejące powiązanie etykiety z polem.',
    hint: 'Uzupełnij klasy kontenera, inputa i label.',
    code: `<div className="" data-lab-id="wrap">\n  <input className="" type="checkbox" id="updates" />\n  <label className="" htmlFor="updates" data-lab-id="label">Powiadomienia</label>\n</div>`,
    checks: [['wrap', ['form-check', 'form-switch']], ['input', ['form-check-input']], ['label', ['form-check-label']]],
  },
  {
    id: 'alert', category: 'components', level: 'ŚREDNI', title: 'Komunikat alert',
    task: 'Element data-lab-id="alert” wystylizuj jako niebieski komunikat informacyjny Bootstrapa. Pozostaw jego atrybut określający rolę alertu.',
    hint: 'Alert potrzebuje klasy bazowej i wariantu informacyjnego.',
    code: `<div className="" role="alert" data-lab-id="alert">\n  Profil został zapisany.\n</div>`,
    checks: [['alert', ['alert', 'alert-info']]],
  },
  {
    id: 'card', category: 'components', level: 'ŚREDNI', title: 'Karta z cieniem',
    task: 'Zewnętrzny blok data-lab-id="card” zmień w kartę Bootstrapa i dodaj jej delikatny cień. Wewnętrznemu blokowi data-lab-id="body” nadaj układ treści karty.',
    hint: 'Klasy dodaj osobno do karty i jej zawartości.',
    code: `<div className="" data-lab-id="card">\n  <div className="" data-lab-id="body">\n    <h3>Moje notatki</h3>\n    <p>Trzy krótkie punkty do powtórki.</p>\n  </div>\n</div>`,
    checks: [['card', ['card', 'shadow-sm']], ['body', ['card-body']]],
  },
  {
    id: 'navbar', category: 'layout', level: 'ŚREDNI', title: 'Nawigacja strony',
    task: 'Ostyluj nav jako niebieski pasek nawigacyjny z jasnym tekstem i poziomym odstępem. Ustaw jego wewnętrzny kontener na pełną szerokość, a link CodeCamp jako markę paska.',
    hint: 'Uzupełnij klasy paska oraz marki. Podgląd ma trzy pozycje nawigacji.',
    code: `<nav className="" data-lab-id="nav">\n  <div className="" data-lab-id="container">\n    <a className="" data-lab-id="brand" href="#">CodeCamp</a>\n    <div className="nav-links">Zadania　 Kursy　 O nas</div>\n  </div>\n</nav>`,
    checks: [['nav', ['navbar', 'bg-primary', 'navbar-dark', 'px-3']], ['container', ['container-fluid']], ['brand', ['navbar-brand']]],
  },
  {
    id: 'grid', category: 'layout', level: 'TRUDNY', title: 'Responsywna siatka',
    task: 'Ułóż karty HTML, CSS i React w responsywnej siatce Bootstrapa: umieść je w kontenerze i wierszu z równymi odstępami. Od średniej szerokości ekranu każda karta ma zajmować jedną trzecią wiersza.',
    hint: 'Użyj kontenera, wiersza, kolumn dla średnich ekranów i odstępów siatki.',
    code: `<main className="" data-lab-id="container">\n  <div className="" data-lab-id="row">\n    <div className="" data-lab-id="col1"><div className="grid-card">HTML</div></div>\n    <div className="" data-lab-id="col2"><div className="grid-card">CSS</div></div>\n    <div className="" data-lab-id="col3"><div className="grid-card">React</div></div>\n  </div>\n</main>`,
    checks: [['container', ['container']], ['row', ['row', 'g-4']], ['col1', ['col-md-4']], ['col2', ['col-md-4']], ['col3', ['col-md-4']]],
  },
  {
    id: 'page', category: 'fullpage', level: 'WYZWANIE', title: 'Ostyluj całą stronę',
    task: 'Ostyluj całą stronę kursu. Ustaw jasne tło i wysokość co najmniej okna; niebieski pasek z jasnym tekstem i odstępami; wyśrodkowaną sekcję główną z wyróżnionym nagłówkiem, etykietą i opisem; widoczny niebieski przycisk; wyśrodkowaną kartę z cieniem i odstępem wewnętrznym; niebieski badge oraz wyśrodkowaną, stonowaną stopkę. Uzupełnij puste className w odpowiednich elementach.',
    hint: 'To największe zadanie. Zmieniaj klasy w kilku sekcjach JSX — podgląd aktualizuje się na bieżąco.',
    code: `<div className="" data-lab-id="page">\n  <nav className="" data-lab-id="nav">\n    <a className="" data-lab-id="brand" href="#">CodeCamp</a>\n    <span className="page-nav-links">Kursy　 Plan　 Kontakt</span>\n  </nav>\n  <main className="" data-lab-id="main">\n    <section className="" data-lab-id="hero">\n      <p className="" data-lab-id="eyebrow">KURS ONLINE · REACT</p>\n      <h1 className="" data-lab-id="title">Zbuduj coś<br />własnego.</h1>\n      <p className="" data-lab-id="intro">Praktyczna nauka front-endu, krok po kroku.</p>\n      <button className="" data-lab-id="cta">Zobacz kurs</button>\n    </section>\n    <section className="" data-lab-id="course">\n      <div className="" data-lab-id="courseBody">\n        <span className="" data-lab-id="badge">DLA POCZĄTKUJĄCYCH</span>\n        <h2>React od podstaw</h2>\n        <p>Komponenty, stan i pierwsza aplikacja.</p>\n      </div>\n    </section>\n  </main>\n  <footer className="" data-lab-id="footer">CodeCamp　·　Ucz się przez tworzenie</footer>\n</div>`,
    checks: [
      ['page', ['min-vh-100', 'bg-light']], ['nav', ['bg-primary', 'navbar-dark', 'px-4', 'py-3']], ['brand', ['navbar-brand', 'fw-bold']],
      ['main', ['container', 'py-5']], ['hero', ['text-center', 'mb-5']], ['eyebrow', ['text-primary', 'fw-semibold']],
      ['title', ['display-4', 'fw-bold']], ['intro', ['lead', 'text-secondary']], ['cta', ['btn', 'btn-primary', 'btn-lg']],
      ['course', ['card', 'shadow-sm', 'mx-auto']], ['courseBody', ['card-body', 'p-4']], ['badge', ['badge', 'text-bg-primary']], ['footer', ['text-center', 'text-secondary', 'py-4']],
    ],
  },
]

const taskCategories = [
  { id: 'inf04', title: 'INF.04 — style z arkuszy' },
  { id: 'buttons', title: 'Przyciski' },
  { id: 'blocks', title: 'Bloki i odstępy' },
  { id: 'text', title: 'Tekst i kolory' },
  { id: 'layout', title: 'Układ strony' },
  { id: 'forms', title: 'Formularze' },
  { id: 'components', title: 'Komponenty' },
  { id: 'fullpage', title: 'Cała strona' },
]

const studyLessons = [
  {
    id: 'basics', title: 'Klasy i przyciski', level: 'PODSTAWY',
    goal: 'Zacznij od dodawania gotowych klas Bootstrap do elementów JSX.',
    explanation: 'Bootstrap udostępnia gotowe klasy CSS. Wartość className może zawierać kilka klas oddzielonych spacją. Klasa btn ustawia bazowy wygląd, a btn-primary lub btn-success kolor wariantu. Dostępne warianty to primary, secondary, success, danger, warning, info, light i dark. Warianty obrysowane tworzą klasy btn-outline-{kolor}, np. btn-outline-danger. Rozmiar możesz zmienić przez btn-lg lub btn-sm. W JSX piszemy className zamiast HTML-owego class.',
    hint: 'Zmieniaj warianty, np. btn-primary na btn-success, btn-outline-danger albo btn-warning.',
    code: `<div className="lesson-example p-4 d-flex flex-wrap gap-2" data-lab-id="example">\n  <button className="btn btn-primary">Primary</button>\n  <button className="btn btn-secondary">Secondary</button>\n  <button className="btn btn-success">Success</button>\n  <button className="btn btn-danger">Danger</button>\n  <button className="btn btn-warning">Warning</button>\n  <button className="btn btn-info">Info</button>\n  <button className="btn btn-light">Light</button>\n  <button className="btn btn-dark">Dark</button>\n  <button className="btn btn-outline-danger">Outline danger</button>\n</div>`,
  },
  {
    id: 'colors', title: 'Kolory i tekst', level: 'PODSTAWY',
    goal: 'Poznaj kolory tematyczne Bootstrapa i naucz się ustawiać kolor tekstu, tła oraz obramowania.',
    explanation: 'Bootstrap 5.3 ma 8 kolorów tematycznych: primary (główny), secondary (drugorzędny), success (sukces), danger (błąd/niebezpieczeństwo), warning (ostrzeżenie), info (informacja), light (jasny) i dark (ciemny). Ustawiaj je klasami: text-primary zmienia tekst, bg-success tło, a border-danger obramowanie (do border-{kolor} dodaj bazowe border). Klasy text-bg-warning łączą tło i kontrastujący tekst. Kolory można stosować także w przyciskach: btn btn-success, btn-outline-danger. Bootstrap 5.3 dodaje bg-primary-subtle, border-primary-subtle i text-primary-emphasis dla delikatnego tła, obramowania i mocniejszego tekstu. Poza paletą tematyczną są też kolory bazowe blue, indigo, purple, pink, red, orange, yellow, green, teal, cyan, gray, black i white oraz skale od 100 do 900. Nie każdy z nich ma gotowe klasy text-* i bg-* — zwykle używa się ich przez Sass albo własne CSS. Zadbaj o kontrast tekstu na tle.',
    hint: 'W edytorze zmień nazwy klas, np. text-primary na text-danger albo bg-success na bg-warning.',
    code: `<section className="lesson-example p-4" data-lab-id="example">\n  <h2 className="h5 mb-3">8 kolorów tematycznych</h2>\n  <div className="d-flex flex-wrap gap-2 mb-4">\n    <span className="badge text-bg-primary">primary</span>\n    <span className="badge text-bg-secondary">secondary</span>\n    <span className="badge text-bg-success">success</span>\n    <span className="badge text-bg-danger">danger</span>\n    <span className="badge text-bg-warning">warning</span>\n    <span className="badge text-bg-info">info</span>\n    <span className="badge text-bg-light border">light</span>\n    <span className="badge text-bg-dark">dark</span>\n  </div>\n  <p className="text-success">text-success — zielony tekst</p>\n  <div className="bg-primary text-white p-2 rounded mb-2">bg-primary + text-white — niebieskie tło</div>\n  <div className="border border-danger rounded p-2 mb-2">border-danger — czerwone obramowanie</div>\n  <div className="text-primary-emphasis bg-primary-subtle border border-primary-subtle rounded p-2">Warianty subtle i emphasis (Bootstrap 5.3)</div>\n</section>`,
  },
  {
    id: 'spacing', title: 'Marginesy i odstępy', level: 'PODSTAWY',
    goal: 'Zobacz różnicę między marginesem na zewnątrz a paddingiem wewnątrz elementu.',
    explanation: 'Klasy odstępów mają postać właściwość-kierunek-rozmiar. m oznacza margin (zewnętrzny odstęp), p oznacza padding (wewnętrzny). Na przykład mt-3 dodaje margines u góry, a px-4 padding po bokach. Rozmiary 1–5 zwiększają odstęp.',
    hint: 'Zmień m-3, p-3 albo dodaj klasę kierunkową, np. mt-4.',
    code: `<div className="lesson-example p-3" data-lab-id="example">\n  <div className="bg-light border rounded p-3 mb-3" data-lab-id="padded">Padding: treść ma przestrzeń wewnątrz</div>\n  <div className="bg-primary text-white rounded p-2 mt-4" data-lab-id="margin">Margin: odstęp od poprzedniego elementu</div>\n</div>`,
  },
  {
    id: 'flex', title: 'Flexbox i wyrównywanie', level: 'ŚREDNIO',
    goal: 'Ułóż elementy w jednym wierszu, wyśrodkuj je i rozsuń na boki.',
    explanation: 'd-flex zmienia kontener w układ flex. justify-content-between rozkłada elementy wzdłuż wiersza, a align-items-center wyrównuje je w pionie. gap-3 dodaje równe przerwy. Wąski ekran może wymagać flex-column lub flex-wrap.',
    hint: 'Spróbuj justify-content-center, justify-content-between albo gap-4.',
    code: `<div className="lesson-example" data-lab-id="example">\n  <div className="d-flex justify-content-between align-items-center gap-3 p-3 border rounded" data-lab-id="toolbar">\n    <strong>Moje projekty</strong>\n    <button className="btn btn-primary" data-lab-id="new">Nowy projekt</button>\n  </div>\n</div>`,
  },
  {
    id: 'grid', title: 'Siatka responsywna', level: 'ŚREDNIO',
    goal: 'Podziel zawartość na kolumny, które na małym ekranie ułożą się jedna pod drugą.',
    explanation: 'System siatki składa się z row (wiersz) oraz kolumn. Klasa col-12 zajmuje całą szerokość telefonu; col-md-4 od średniego ekranu zajmuje jedną trzecią wiersza. g-3 ustawia odstępy pomiędzy kolumnami.',
    hint: 'Zmień col-md-4 na col-md-6, żeby każda karta zajęła połowę wiersza.',
    code: `<div className="lesson-example container" data-lab-id="example">\n  <div className="row g-3" data-lab-id="row">\n    <div className="col-12 col-md-4" data-lab-id="col1"><div className="grid-card">HTML</div></div>\n    <div className="col-12 col-md-4" data-lab-id="col2"><div className="grid-card">CSS</div></div>\n    <div className="col-12 col-md-4" data-lab-id="col3"><div className="grid-card">React</div></div>\n  </div>\n</div>`,
  },
  {
    id: 'forms', title: 'Formularze', level: 'ŚREDNIO',
    goal: 'Zbuduj czytelne pole formularza i poznaj połączenie etykiety z kontrolką.',
    explanation: 'form-label nadaje etykiecie odstęp, a form-control styluje input lub textarea. htmlFor etykiety powinno wskazywać id pola — dzięki temu kliknięcie etykiety wybiera pole. mb-3 dodaje przerwę między grupami.',
    hint: 'Spróbuj zmienić szerokość pola klasą w-75 albo dodać mb-3 do grupy.',
    code: `<div className="lesson-example p-4" data-lab-id="example">\n  <div className="mb-3" data-lab-id="group">\n    <label className="form-label" htmlFor="name" data-lab-id="label">Imię</label>\n    <input className="form-control" id="name" placeholder="Wpisz imię" data-lab-id="input" />\n  </div>\n  <button className="btn btn-primary" data-lab-id="submit">Zapisz</button>\n</div>`,
  },
  {
    id: 'components', title: 'Karty i komunikaty', level: 'WYŻEJ',
    goal: 'Połącz kilka komponentów w sekcję, która wygląda jak fragment prawdziwej aplikacji.',
    explanation: 'card tworzy ramkę komponentu, card-body dodaje jego wewnętrzny układ, a shadow-sm delikatny cień. alert alert-success komunikuje wynik działania. Bootstrap dostarcza też warianty primary, warning, danger i info.',
    hint: 'Edytuj klasy na karcie, jej zawartości i komunikacie.',
    code: `<div className="lesson-example p-3" data-lab-id="example">\n  <div className="card shadow-sm mb-3" data-lab-id="card">\n    <div className="card-body" data-lab-id="body">\n      <h3 className="h5" data-lab-id="title">Zadanie zapisane</h3>\n      <p className="text-secondary mb-0" data-lab-id="copy">Możesz kontynuować naukę.</p>\n    </div>\n  </div>\n  <div className="alert alert-success mb-0" data-lab-id="alert">Świetna robota!</div>\n</div>`,
  },
]

const reactLessons = [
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

const reactTasks = [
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

const reactSolutions = {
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
}

function readClasses(code) {
  const classes = {}
  for (const match of code.matchAll(/<[^>]*data-lab-id="([\w-]+)"[^>]*>/gs)) {
    const classMatch = match[0].match(/className="([^"]*)"/)
    classes[match[1]] = classMatch?.[1] ?? ''
  }
  return classes
}

const colorFamilies = {
  blue: new Set(['blue', 'primary', 'info']),
  green: new Set(['green', 'success', 'teal']),
  red: new Set(['red', 'danger']),
  yellow: new Set(['yellow', 'warning', 'orange']),
  gray: new Set(['gray', 'grey', 'secondary']),
}

function colorFamily(color) {
  return Object.entries(colorFamilies).find(([, members]) => members.has(color))?.[0]
}

function hasExpectedClass(actual, expected) {
  if (actual.has(expected)) return true
  const expectedSpace = expected.match(/^([mp](?:[trblsexy])?)-([1-5])$/)
  if (expectedSpace) {
    const [, property, size] = expectedSpace
    if ([...actual].some((candidate) => {
      const match = candidate.match(/^([mp](?:[trblsexy])?)-([1-5])$/)
      return match && match[1] === property && Math.abs(Number(match[2]) - Number(size)) <= 1
    })) return true
  }
  const expectedMatch = expected.match(/^(.*-)(primary|success|danger|warning|info|secondary|light|dark)(.*)$/)
  if (!expectedMatch) return false
  const [, prefix, expectedColor, suffix] = expectedMatch
  const family = colorFamily(expectedColor)
  return [...actual].some((candidate) => {
    const match = candidate.match(/^(.*-)([a-z]+)(.*)$/)
    if (!match || match[1] !== prefix) return false
    const [, , candidateColor, candidateShade] = match
    const sameFamily = family && colorFamily(candidateColor) === family
    const bootstrapShade = candidateColor === expectedColor && /^-(?:subtle|emphasis|100|200|300|400|500|600|700|800|900)$/.test(candidateShade)
    return (sameFamily && candidateShade === suffix) || bootstrapShade
  })
}

function compileReactCode(source, Babel) {
  const text = source.trim()
  if (!text) return [null, 'Wpisz kod JSX, aby zobaczyć podgląd.']
  if (/<[A-Za-z][^>]*\bclassname\s*=/.test(text)) return [null, 'W JSX nazwa atrybutu jest rozróżniana wielkością liter. Użyj className z wielkim N.']
  if (/<[A-Za-z][^>]*\bclass\s*=/.test(text)) return [null, 'W JSX używaj className zamiast class.']

  try {
    const componentMatch = text.match(/(?:function\s+([A-Z][\w]*)\s*\(|(?:const|let|var)\s+([A-Z][\w]*)\s*=)/)
    let compiled
    let result
    if (componentMatch) {
      const componentName = componentMatch[1] || componentMatch[2]
      const componentSource = text
        .replace(/^\s*import\s+.*?;?\s*$/gm, '')
        .replace(/^\s*export\s+default\s+/gm, '')
        .replace(/^\s*export\s+(?=(?:function|const|let|var)\b)/gm, '')
      compiled = Babel.transform(`(() => { ${componentSource}\nreturn React.createElement(${componentName}); })()`, { presets: [['react', { runtime: 'classic' }]], filename: 'Przyklad.jsx' }).code
      result = new Function('React', 'useState', 'useEffect', 'useMemo', 'useRef', `return ${compiled};`)(React, React.useState, React.useEffect, React.useMemo, React.useRef)
    } else {
      compiled = Babel.transform(`(() => (<React.Fragment>${text}</React.Fragment>))()`, { presets: [['react', { runtime: 'classic' }]], filename: 'Przyklad.jsx' }).code
      result = new Function('React', 'useState', 'useEffect', 'useMemo', 'useRef', `return ${compiled};`)(React, React.useState, React.useEffect, React.useMemo, React.useRef)
    }
    return [result, '']
  } catch (error) {
    return [null, error.message || 'Nie udało się skompilować JSX.']
  }
}

class PreviewErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null } }
  static getDerivedStateFromError(error) { return { error } }
  render() {
    if (this.state.error) return <div className="preview-error"><strong>Błąd podczas renderowania komponentu.</strong><span>{this.state.error.message}</span><small>Sprawdź kod React i spróbuj ponownie.</small></div>
    return this.props.children
  }
}

function checkTask(lesson, code) {
  if (lesson.validate) return lesson.validate(code)
  const classes = readClasses(code)
  const classesPassed = lesson.checks.every(([target, required]) => {
    const actual = new Set((classes[target] || '').split(/\s+/).filter(Boolean))
    return required.every((name) => hasExpectedClass(actual, name))
  })
  return classesPassed && (lesson.codeChecks || []).every((fragment) => code.includes(fragment))
}

function highlightCode(source) {
  const tokenPattern = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|<\/?[A-Za-z][\w.-]*|\/?>|\b(?:const|let|var|function|return|if|else|new|true|false|null|undefined|import|from|export|default|async|await|throw|try|catch)\b|\b(?:React|useState|useEffect|useMemo|useRef|map|filter|reduce)\b|\b\d+(?:\.\d+)?\b)/g
  return source.split(tokenPattern).filter((part) => part !== undefined && part !== '').map((part, index) => {
    let tokenClass = ''
    if (/^(\/\*|\/\/)/.test(part)) tokenClass = 'syntax-comment'
    else if (/^("|'|`)/.test(part)) tokenClass = 'syntax-string'
    else if (/^<\/?[A-Za-z]/.test(part) || /^\/?>(?:)$/.test(part)) tokenClass = 'syntax-tag'
    else if (/^(const|let|var|function|return|if|else|new|true|false|null|undefined|import|from|export|default|async|await|throw|try|catch)$/.test(part)) tokenClass = 'syntax-keyword'
    else if (/^(React|useState|useEffect|useMemo|useRef|map|filter|reduce)$/.test(part)) tokenClass = 'syntax-function'
    else if (/^\d/.test(part)) tokenClass = 'syntax-number'
    return tokenClass ? <span className={tokenClass} key={index}>{part}</span> : part
  })
}

const jsxTag = (tag) => ({ label: tag, insert: `<${tag}></${tag}>`, kind: 'Element JSX' })
const jsxVoidTag = (tag) => ({ label: tag, insert: `<${tag} />`, kind: 'Element JSX' })
const codeCompletions = [
  jsxTag('button'), jsxTag('a'), jsxTag('article'), jsxTag('aside'), jsxTag('b'), jsxTag('div'), jsxTag('footer'),
  jsxTag('form'), jsxTag('h1'), jsxTag('h2'), jsxTag('h3'), jsxTag('header'), jsxTag('label'), jsxTag('li'),
  jsxTag('main'), jsxTag('nav'), jsxTag('ol'), jsxTag('option'), jsxTag('p'), jsxTag('section'), jsxTag('select'),
  jsxTag('span'), jsxTag('strong'), jsxTag('textarea'), jsxTag('ul'), jsxVoidTag('img'), jsxVoidTag('input'),
  { label: 'Button', insert: 'Button', kind: 'Komponent' },
  { label: 'onClick', insert: 'onClick={() => }', cursor: 12, kind: 'Zdarzenie React' },
  { label: 'onChange', insert: 'onChange={(event) => }', cursor: 21, kind: 'Zdarzenie React' },
  { label: 'onSubmit', insert: 'onSubmit={(event) => }', cursor: 21, kind: 'Zdarzenie React' },
  { label: 'className', insert: 'className=""', cursor: 10, kind: 'Atrybut JSX' },
  { label: 'htmlFor', insert: 'htmlFor=""', cursor: 9, kind: 'Atrybut JSX' },
  { label: 'value', insert: 'value={}', cursor: 7, kind: 'Atrybut JSX' },
  { label: 'key', insert: 'key={}', cursor: 5, kind: 'Atrybut JSX' },
  { label: 'useState', insert: 'React.useState()', cursor: 16, kind: 'Hook React' },
  { label: 'useEffect', insert: 'React.useEffect(() => {}, [])', cursor: 20, kind: 'Hook React' },
  { label: 'useMemo', insert: 'React.useMemo(() => , [])', cursor: 19, kind: 'Hook React' },
  { label: 'children', insert: 'children', kind: 'Props' },
  { label: 'props', insert: 'props', kind: 'Props' },
  { label: 'map', insert: 'map((item) => )', cursor: 12, kind: 'Metoda tablicy' },
  { label: 'filter', insert: 'filter((item) => )', cursor: 15, kind: 'Metoda tablicy' },
  { label: 'find', insert: 'find((item) => )', cursor: 13, kind: 'Metoda tablicy' },
  { label: 'reduce', insert: 'reduce((total, item) => total + item, 0)', kind: 'Metoda tablicy' },
  { label: 'const', insert: 'const ', kind: 'JavaScript' },
  { label: 'function', insert: 'function ', kind: 'JavaScript' },
  { label: 'return', insert: 'return ', kind: 'JavaScript' },
  { label: 'import', insert: 'import ', kind: 'JavaScript' },
  ...['btn', 'btn-primary', 'btn-secondary', 'btn-success', 'btn-danger', 'btn-warning', 'btn-info', 'btn-outline-primary', 'form-control', 'form-label', 'card', 'card-body', 'container', 'row', 'col-md-4', 'd-flex', 'gap-3', 'p-3', 'm-3', 'text-center', 'text-primary', 'bg-light'].map((name) => ({ label: name, insert: name, kind: 'Klasa Bootstrap' })),
]

const strongerHints = {
  button: 'W className przycisku „Zapisz” połącz klasę bazową btn z wariantem btn-primary.',
  buttonVariants: 'Dodaj btn btn-primary do „Główna akcja”, a btn btn-outline-secondary do „Wróć”.',
  colorButtons: 'W className dodaj btn oraz warianty: success dla Zapisz, danger dla Usuń, warning dla Ostrzeżenie i info dla Pomoc.',
  center: 'Na kontenerze data-lab-id="stage” użyj d-flex, justify-content-center i align-items-center.',
  spacing: 'Na data-lab-id="padded” użyj p-4, bg-light, border, rounded. Na data-lab-id="margin” użyj mt-4, p-2, bg-primary, text-white.',
  typography: 'Użyj text-primary i fw-semibold na etykiecie, display-6 i fw-bold na h2, a lead i text-secondary na opisie.',
  colorPalette: 'Dodaj badge oraz text-bg-success, text-bg-info, text-bg-warning i text-bg-danger do odpowiednich etykiet.',
  inf04Form: 'Dodaj form-group m-4 do kontenera oraz form-control do inputa o id website.',
  inf04Switch: 'Użyj btn btn-success na przycisku; form-check form-switch na wrapperze; form-check-input na inputie i form-check-label na labelu.',
  inf04ButtonPalette: 'Każdy button potrzebuje btn oraz wariantu odpowiadającego jego nazwie, np. btn-primary lub btn-success.',
  inf04Gallery: 'Na każdym img ustaw className="rounded m-1" i zachowaj alt oraz key.',
  inf04Utilities: 'Sekcji nadaj p-4; pierwszemu akapitowi text-primary text-start lead text-capitalize; drugiemu m-3 text-success text-nowrap.',
  form: 'Uzupełnij trzy className: mb-3 na grupie, form-label na labelu, form-control na inputie.',
  switch: 'Wrapper: form-check form-switch. Input: form-check-input. Label: form-check-label.',
  alert: 'Na elemencie data-lab-id="alert” ustaw alert oraz wariant alert-info.',
  card: 'Zewnętrzny element: card shadow-sm. Wewnętrzny element: card-body.',
  navbar: 'Nav: navbar bg-primary navbar-dark px-3. Wnętrze: container-fluid. Marka: navbar-brand.',
  grid: 'Main: container. Wiersz: row g-4. Każda kolumna: col-md-4.',
  page: 'Dodaj wymagane klasy Bootstrap do kontenera, nav, marki, main, hero, etykiety, h1, opisu, CTA, karty, badge i stopki.',
  'react-task-jsx': 'W komponencie App zwróć elementy h1 i p wewnątrz main.',
  'react-task-component': 'Zdefiniuj Greeting({ name }) i wyrenderuj <Greeting name="..." /> dwa razy z różnymi wartościami.',
  'react-task-state': 'Użyj React.useState(0). W obu onClick wywołaj setCount(count + 1) i setCount(count - 1).',
  'react-task-map': 'W liście użyj tasks.map(task => <li key={task.id}>{task.title}</li>).',
  'react-task-filter': 'Obsłuż input przez onChange i setQuery. Przed map użyj filter z porównaniem title.toLowerCase() i query.toLowerCase().',
  'react-task-app': 'Potrzebujesz onSubmit do dodawania do tasks przez setTasks, onClick do zmiany done oraz filter + map do wyświetlenia listy.',
  'react-task-holiday-list': 'Zrób całość w App: state dla zadań, inputa i błędu; filter policzy oba liczniki; formularz sprawdzi tekst po trim(). Użyj className="form-control", className="btn btn-success" oraz key={zadanie.id}.',
  'react-task-cart': 'Użyj klas Bootstrapa bg-info-subtle, container, row, border-bottom, btn-danger, text-primary-emphasis i fw-bold. Basket przechowuje tylko { productId, quantity }; dane produktu pobieraj przez find.',
  'react-task-site': 'Zbuduj stronę z navbar, container, row g-3 i kolumn col-md-4. Użyj btn btn-primary, useState i courses.map.',
}

function App() {
  const [track, setTrack] = useState('bootstrap')
  const [mode, setMode] = useState('tasks')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [solutionOpen, setSolutionOpen] = useState(false)
  const [autocompleteEnabled, setAutocompleteEnabled] = useState(true)
  const [syntaxEnabled, setSyntaxEnabled] = useState(true)
  const [hintVisible, setHintVisible] = useState(false)
  const [strongHintVisible, setStrongHintVisible] = useState(false)
  const [taskDescriptionOpen, setTaskDescriptionOpen] = useState(true)
  const [activeIndex, setActiveIndex] = useState(0)
  const [categoryId, setCategoryId] = useState('buttons')
  const [studyIndex, setStudyIndex] = useState(0)
  const allTasks = [...tasks, ...reactTasks]
  const [drafts, setDrafts] = useState(() => Object.fromEntries(allTasks.map((lesson) => [lesson.id, lesson.code])))
  const [studyDrafts, setStudyDrafts] = useState(() => Object.fromEntries([...studyLessons, ...reactLessons].map((lesson) => [lesson.id, lesson.code])))
  const [completed, setCompleted] = useState([])
  const gutterRef = useRef(null)
  const editorRef = useRef(null)
  const settingsRef = useRef(null)
  const [autocomplete, setAutocomplete] = useState(null)
  const [editorScroll, setEditorScroll] = useState({ top: 0, left: 0 })
  const [caretPosition, setCaretPosition] = useState({ line: 1, column: 1 })
  const activeStudyLessons = track === 'react' ? reactLessons : studyLessons
  const activeTasks = track === 'react' ? reactTasks : tasks
  const itemList = mode === 'tasks' ? (track === 'react' ? reactTasks : tasks.filter((entry) => entry.category === categoryId)) : activeStudyLessons
  const activeTask = activeTasks[activeIndex]
  const itemIndex = mode === 'tasks' ? itemList.findIndex((entry) => entry.id === activeTask?.id) : studyIndex
  const item = itemList[itemIndex]
  const code = mode === 'tasks' ? drafts[item.id] : studyDrafts[item.id]
  const [compiledState, setCompiledState] = useState({ element: null, error: '', loading: true })
  const passed = mode === 'tasks' && checkTask(item, code)

  useEffect(() => {
    if (!settingsOpen) return undefined
    const closeOnOutsideClick = (event) => { if (!settingsRef.current?.contains(event.target)) setSettingsOpen(false) }
    const closeOnEscape = (event) => { if (event.key === 'Escape') setSettingsOpen(false) }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsideClick)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [settingsOpen])

  useEffect(() => {
    if (!solutionOpen) return undefined
    const closeOnEscape = (event) => { if (event.key === 'Escape') setSolutionOpen(false) }
    document.addEventListener('keydown', closeOnEscape)
    return () => document.removeEventListener('keydown', closeOnEscape)
  }, [solutionOpen])

  useEffect(() => {
    let active = true
    setCompiledState({ element: null, error: '', loading: true })
    import('@babel/standalone').then((BabelModule) => {
      const Babel = BabelModule.default?.transform ? BabelModule.default : BabelModule
      const [element, error] = compileReactCode(code, Babel)
      if (active) setCompiledState({ element, error, loading: false })
    }).catch((error) => {
      if (active) setCompiledState({ element: null, error: error.message || 'Nie udało się załadować kompilatora JSX.', loading: false })
    })
    return () => { active = false }
  }, [code])

  const { element: compiledExample, error: compileError, loading: compileLoading } = compiledState

  useEffect(() => {
    if (mode === 'tasks' && passed) setCompleted((done) => done.includes(item.id) ? done : [...done, item.id])
  }, [mode, item.id, passed])

  const updateCode = (value) => {
    if (mode === 'tasks') setDrafts((current) => ({ ...current, [item.id]: value }))
    else setStudyDrafts((current) => ({ ...current, [item.id]: value }))
  }

  function updateSuggestions(value, cursor, textarea) {
    if (!autocompleteEnabled) { setAutocomplete(null); return }
    const before = value.slice(0, cursor)
    const match = before.match(/[A-Za-z_$][\w$-]*$/)
    if (!match || match[0].length < 1) { setAutocomplete(null); return }
    const prefix = match[0].toLowerCase()
    const matches = codeCompletions.filter((entry) => entry.label.toLowerCase().startsWith(prefix)).slice(0, 12)
    if (!matches.length) { setAutocomplete(null); return }
    const line = before.split('\n').length - 1
    const column = before.length - before.lastIndexOf('\n') - 1
    setAutocomplete({ items: matches, active: 0, start: cursor - match[0].length, end: cursor, top: Math.max(12, 15 + line * 25 - textarea.scrollTop + 24), left: Math.max(58, 59 + column * 8.4 - textarea.scrollLeft) })
  }

  function keepCaretVisible(textarea, value, cursor) {
    if (!textarea) return
    const before = value.slice(0, cursor)
    const line = before.split('\n').length - 1
    const column = before.length - before.lastIndexOf('\n') - 1
    const caretTop = 15 + line * 23
    const visibleTop = textarea.scrollTop
    const visibleBottom = visibleTop + textarea.clientHeight
    if (caretTop > visibleBottom - 30) textarea.scrollTop = caretTop - textarea.clientHeight + 40
    else if (caretTop < visibleTop + 10) textarea.scrollTop = caretTop - 15
    const caretLeft = 14 + column * 7.8
    const visibleLeft = textarea.scrollLeft
    const visibleRight = visibleLeft + textarea.clientWidth
    if (caretLeft > visibleRight - 20) textarea.scrollLeft = caretLeft - textarea.clientWidth + 32
    else if (caretLeft < visibleLeft + 8) textarea.scrollLeft = caretLeft - 14
    if (gutterRef.current) gutterRef.current.scrollTop = textarea.scrollTop
  }

  function updateCaretPosition(textarea) {
    if (!textarea) return
    const before = textarea.value.slice(0, textarea.selectionStart)
    setCaretPosition({ line: before.split('\n').length, column: before.length - before.lastIndexOf('\n') })
  }

  function acceptCompletion(entry = autocomplete?.items[autocomplete.active]) {
    if (!entry || !autocomplete) return
    const tagPrefixExists = entry.kind === 'Element JSX' && code[autocomplete.start - 1] === '<'
    const insertion = tagPrefixExists ? entry.insert.slice(1) : entry.insert
    const nextCode = `${code.slice(0, autocomplete.start)}${insertion}${code.slice(autocomplete.end)}`
    const nextCursor = autocomplete.start + (entry.cursor ?? (insertion.includes('>') ? insertion.indexOf('>') + 1 : insertion.length))
    updateCode(nextCode)
    setAutocomplete(null)
    requestAnimationFrame(() => editorRef.current?.setSelectionRange(nextCursor, nextCursor))
  }

  function handleEditorKeyDown(event) {
    if (autocomplete && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      event.preventDefault()
      const direction = event.key === 'ArrowDown' ? 1 : -1
      setAutocomplete((current) => ({ ...current, active: (current.active + direction + current.items.length) % current.items.length }))
      return
    }
    if (autocomplete && (event.key === 'Enter' || event.key === 'Tab')) {
      event.preventDefault()
      acceptCompletion()
      return
    }
    if (autocomplete && event.key === 'Escape') { setAutocomplete(null); return }
    const textarea = event.currentTarget
    const start = textarea.selectionStart
    const end = textarea.selectionEnd
    if ([')', ']', '}', '"', "'", '`'].includes(event.key) && code[start] === event.key && start === end) {
      event.preventDefault()
      textarea.setSelectionRange(start + 1, start + 1)
      updateCaretPosition(textarea)
      return
    }
    const pairs = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'", '`': '`' }
    if (pairs[event.key] && start === end && (event.key.length === 1)) {
      event.preventDefault()
      const closing = pairs[event.key]
      const next = `${code.slice(0, start)}${event.key}${closing}${code.slice(end)}`
      updateCode(next)
      const nextCursor = start + 1
      requestAnimationFrame(() => { editorRef.current?.setSelectionRange(nextCursor, nextCursor); updateCaretPosition(editorRef.current) })
      setAutocomplete(null)
      return
    }
    if (pairs[event.key] && start !== end && event.key.length === 1) {
      event.preventDefault()
      const selected = code.slice(start, end)
      const next = `${code.slice(0, start)}${event.key}${selected}${pairs[event.key]}${code.slice(end)}`
      updateCode(next)
      requestAnimationFrame(() => { editorRef.current?.setSelectionRange(start + 1, end + 1); updateCaretPosition(editorRef.current) })
      return
    }
    if (event.key === 'Tab') {
      event.preventDefault()
      const next = `${code.slice(0, start)}  ${code.slice(end)}`
      updateCode(next)
      requestAnimationFrame(() => { editorRef.current?.setSelectionRange(start + 2, start + 2); updateCaretPosition(editorRef.current) })
      return
    }
    if (event.key === 'Enter') {
      event.preventDefault()
      const lineStart = code.lastIndexOf('\n', start - 1) + 1
      const indent = code.slice(lineStart, start).match(/^\s*/)?.[0] || ''
      const before = code.slice(0, start)
      const after = code.slice(end)
      const opener = before.trimEnd().slice(-1)
      const closer = { '{': '}', '[': ']', '(': ')' }[opener]
      if (closer && after.startsWith(closer)) {
        const inserted = `\n${indent}  \n${indent}`
        const next = `${before}${inserted}${after}`
        updateCode(next)
        const nextCursor = start + indent.length + 3
        requestAnimationFrame(() => { editorRef.current?.setSelectionRange(nextCursor, nextCursor); keepCaretVisible(editorRef.current, next, nextCursor); updateCaretPosition(editorRef.current) })
      } else {
        const extraIndent = /[({\[]$/.test(before.trimEnd()) ? '  ' : ''
        const inserted = `\n${indent}${extraIndent}`
        const next = `${before}${inserted}${after}`
        updateCode(next)
        const nextCursor = start + inserted.length
        requestAnimationFrame(() => { editorRef.current?.setSelectionRange(nextCursor, nextCursor); keepCaretVisible(editorRef.current, next, nextCursor); updateCaretPosition(editorRef.current) })
      }
      setAutocomplete(null)
    }
  }

  function chooseLesson(index) { if (mode === 'tasks') { setActiveIndex(activeTasks.findIndex((entry) => entry.id === itemList[index]?.id)); setHintVisible(false); setStrongHintVisible(false); setSolutionOpen(false); setTaskDescriptionOpen(true) } else setStudyIndex(index) }
  function chooseCategory(nextCategory) { setCategoryId(nextCategory); setActiveIndex(tasks.findIndex((entry) => entry.category === nextCategory)); setHintVisible(false); setStrongHintVisible(false); setTaskDescriptionOpen(true) }
  function chooseTrack(nextTrack) { setTrack(nextTrack); setMode('tasks'); setStudyIndex(0); setCategoryId('buttons'); setActiveIndex(0); setHintVisible(false); setStrongHintVisible(false); setSolutionOpen(false); setTaskDescriptionOpen(true); setSidebarOpen(false) }
  function toggleHint() { if (hintVisible) { setHintVisible(false); setStrongHintVisible(false) } else setHintVisible(true) }
  function resetAll() { setCompleted([]); setDrafts(Object.fromEntries([...tasks, ...reactTasks].map((entry) => [entry.id, entry.code]))); setStudyDrafts(Object.fromEntries([...studyLessons, ...reactLessons].map((entry) => [entry.id, entry.code]))); setActiveIndex(0); setCategoryId('buttons'); setStudyIndex(0); setTrack('bootstrap'); setMode('tasks'); setTaskDescriptionOpen(true); setHintVisible(false); setStrongHintVisible(false) }

  const categoryTitle = taskCategories.find((category) => category.id === categoryId)?.title || ''

  return <main className="ide-shell">
    <button className="sidebar-edge-trigger" aria-label="Otwórz panel kategorii" onMouseEnter={() => setSidebarOpen(true)} onFocus={() => setSidebarOpen(true)} />
    <header className="workspace-bar">
      <button className="sidebar-trigger" onClick={() => setSidebarOpen(true)} aria-expanded={sidebarOpen} aria-controls="learning-sidebar"><span>☰</span> Kategorie i lekcje</button>
      <div className="workspace-current"><strong>{track === 'react' ? 'React' : 'Nauka Bootstrapa'}</strong><span> / </span>{item.title}</div>
      <span className="workspace-count">{itemIndex + 1} / {itemList.length}</span>
      <div className="settings-wrap" ref={settingsRef}>
        <button className="settings-trigger" aria-expanded={settingsOpen} aria-controls="editor-settings" onClick={() => setSettingsOpen((open) => !open)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z"/><path d="m19.4 15 .1.1a1.8 1.8 0 1 1-2.5 2.5l-.1-.1a1.8 1.8 0 0 0-3 .9v.2a1.8 1.8 0 1 1-3.6 0v-.2a1.8 1.8 0 0 0-3-.9l-.1.1a1.8 1.8 0 1 1-2.5-2.5l.1-.1a1.8 1.8 0 0 0-.9-3H3.7a1.8 1.8 0 1 1 0-3.6h.2a1.8 1.8 0 0 0 .9-3l-.1-.1a1.8 1.8 0 1 1 2.5-2.5l.1.1a1.8 1.8 0 0 0 3-.9v-.2a1.8 1.8 0 1 1 3.6 0v.2a1.8 1.8 0 0 0 3 .9l.1-.1a1.8 1.8 0 1 1 2.5 2.5l-.1.1a1.8 1.8 0 0 0 .9 3h.2a1.8 1.8 0 1 1 0 3.6h-.2a1.8 1.8 0 0 0-.9 3Z"/></svg><span>Ustawienia</span></button>
        {settingsOpen && <div className="settings-popover" id="editor-settings" role="group" aria-label="Ustawienia edytora">
          <strong>Ustawienia edytora</strong>
          <label><span>Podpowiedzi kodu</span><input type="checkbox" checked={autocompleteEnabled} onChange={(event) => { setAutocompleteEnabled(event.target.checked); if (!event.target.checked) setAutocomplete(null) }} /></label>
          <label><span>Kolorowanie składni</span><input type="checkbox" checked={syntaxEnabled} onChange={(event) => setSyntaxEnabled(event.target.checked)} /></label>
        </div>}
      </div>
    </header>
    {mode === 'tasks' && <nav className="open-task-tabs" aria-label="Otwarte zadania">
      {itemList.map((entry, index) => <button key={entry.id} className={`open-task-tab ${itemIndex === index ? 'open-task-tab-selected' : ''} ${completed.includes(entry.id) ? 'open-task-tab-done' : ''}`} onClick={() => chooseLesson(index)} aria-current={itemIndex === index ? 'page' : undefined}>
        <span className="open-task-tab-icon">{completed.includes(entry.id) ? '✓' : 'JS'}</span><span className="open-task-tab-name">{entry.title}</span><span className="open-task-tab-close" aria-hidden="true">{itemIndex === index ? '●' : ''}</span>
      </button>)}
      <span className="open-task-tabs-fill" />
    </nav>}
    <>
      <button className={`sidebar-backdrop ${sidebarOpen ? 'backdrop-open' : ''}`} aria-label="Zamknij panel kategorii" aria-hidden={!sidebarOpen} tabIndex={sidebarOpen ? 0 : -1} onClick={() => setSidebarOpen(false)} />
      <aside className={`learning-sidebar ${sidebarOpen ? 'sidebar-open' : ''}`} id="learning-sidebar" aria-label="Kategorie i lekcje" aria-hidden={!sidebarOpen} inert={!sidebarOpen} onMouseLeave={() => setSidebarOpen(false)}>
        <div className="sidebar-heading"><div><strong>Nauka</strong><small>Wybierz ścieżkę i temat</small></div><button onClick={() => setSidebarOpen(false)} aria-label="Zamknij panel">×</button></div>
        <div className="sidebar-section-label">ŚCIEŻKA</div>
      <nav className="sidebar-tracks" aria-label="Ścieżka nauki">
          <button className={track === 'bootstrap' ? 'sidebar-selected' : ''} onClick={() => chooseTrack('bootstrap')}>🎨　Nauka Bootstrapa</button>
          <button className={track === 'react' ? 'sidebar-selected' : ''} onClick={() => chooseTrack('react')}>⚛️　React</button>
        </nav>
        <>
          <div className="sidebar-section-label">TRYB</div>
          <nav className="sidebar-modes" aria-label="Tryb nauki">
            <button className={mode === 'tasks' ? 'sidebar-selected' : ''} onClick={() => { setMode('tasks'); setTaskDescriptionOpen(true); setHintVisible(false); setStrongHintVisible(false); setSolutionOpen(false); setSidebarOpen(false) }}>Zadania</button>
            <button className={mode === 'study' ? 'sidebar-selected' : ''} onClick={() => { setMode('study'); setHintVisible(false); setStrongHintVisible(false); setSolutionOpen(false); setSidebarOpen(false) }}>Lekcje</button>
          </nav>
        {track === 'bootstrap' && <>
          {mode === 'tasks' && <>
            <div className="sidebar-section-label">KATEGORIE</div>
            <nav className="sidebar-categories" aria-label="Kategorie zadań">
              {taskCategories.map((category) => <button key={category.id} className={categoryId === category.id ? 'sidebar-selected' : ''} onClick={() => { chooseCategory(category.id); setSidebarOpen(false) }}><span>{category.title}</span><small>{tasks.filter((entry) => entry.category === category.id).length}</small></button>)}
            </nav>
          </>}
        </>}
        </>
        <div className="sidebar-section-label">{mode === 'tasks' ? 'ZADANIA' : 'LEKCJE'}</div>
        <nav className="sidebar-lessons" aria-label={mode === 'tasks' ? 'Lista zadań' : 'Lista lekcji'}>
          {itemList.map((entry, index) => <button key={entry.id} className={itemIndex === index ? 'sidebar-selected' : ''} onClick={() => { chooseLesson(index); setSidebarOpen(false) }}><span className="sidebar-lesson-number">{mode === 'tasks' && completed.includes(entry.id) ? '✓' : String(index + 1).padStart(2, '0')}</span><span className="sidebar-lesson-name">{entry.title}</span><small>{entry.level}</small></button>)}
        </nav>
      <div className="sidebar-progress">{mode === 'tasks' ? `${completed.length} / ${allTasks.length} zadań ukończonych` : `${studyIndex + 1} / ${itemList.length} lekcji`}</div>
      </aside>
    </>
    <section className={`lesson-brief ${mode === 'tasks' && !taskDescriptionOpen ? 'lesson-brief-collapsed' : ''}`}>
      <div className="lesson-brief-copy"><div className="brief-eyebrow">{mode === 'tasks' ? `ZADANIE ${String(itemIndex + 1).padStart(2, '0')} / ${itemList.length}　•　${track === 'react' ? 'REACT' : categoryTitle.toUpperCase()}` : `${track === 'react' ? 'REACT' : 'BOOTSTRAP'} · LEKCJA ${String(itemIndex + 1).padStart(2, '0')} / ${itemList.length} — ${item.level}`}</div><h1>{item.title}</h1>{mode === 'tasks' ? <div className={`task-description-collapse ${taskDescriptionOpen ? 'task-description-open' : ''}`} id="task-description" aria-hidden={!taskDescriptionOpen}><div className="task-description-inner"><p style={item.id === 'react-task-cart' ? { whiteSpace: 'pre-line' } : undefined}>{item.task}</p></div></div> : <p>{item.goal}</p>}{mode === 'tasks' && <button className="task-description-toggle" type="button" aria-expanded={taskDescriptionOpen} aria-controls="task-description" onClick={() => setTaskDescriptionOpen((open) => !open)}>{taskDescriptionOpen ? 'Zwiń treść zadania' : 'Pokaż treść zadania'}<span aria-hidden="true">⌄</span></button>}</div>
      <div className={`brief-status ${passed ? 'passed' : ''} ${compileError ? 'compile-failed' : ''}`}><span>{compileError ? '!' : mode === 'study' ? '✎' : passed ? '✓' : '●'}</span>{compileError ? 'Błąd JSX' : compileLoading ? 'Kompiluję…' : mode === 'study' ? 'Edytowalny przykład' : passed ? 'Zaliczone' : 'W trakcie'}</div>
    </section>
    <section className="ide-panels">
      <div className="pane preview-pane">
        <div className="pane-title"><div><span className="pane-file-icon preview-file">◉</span><strong>Podgląd strony</strong><span className="pane-subtitle">localhost</span></div><span className="pane-options">···</span></div>
        {mode === 'study' && <div className="lesson-notes"><strong>Jak to działa</strong><p>{item.explanation}</p><small>✦　{item.hint}</small></div>}
        <div className="browser-bar"><span className="browser-dots"><i/><i/><i/></span><div className="address-bar"><span>⌂</span> http://localhost:5173/podglad</div><span className="refresh-mark">↻</span></div>
        <div className={`page-preview ${(mode === 'tasks' && item.id === 'page') || item.id === 'react-fullpage' ? 'full-page-preview' : ''}`}>
          <div className="preview-notice"><span className={compileError ? 'notice-error' : passed ? 'notice-pass' : mode === 'study' ? 'notice-study' : ''}>{compileError ? '!' : passed ? '✓' : mode === 'study' ? '✎' : '◌'}</span>{compileError ? 'Błąd kompilacji JSX' : compileLoading ? 'Kompilowanie kodu React…' : mode === 'study' ? 'Edytuj kod i obserwuj skompilowany podgląd' : passed ? 'Wymagania spełnione' : 'Podgląd kompiluje kod z edytora'}</div>
          <div className={`preview-stage-area preview-${item.id}`}>
            {compileLoading ? <div className="preview-loading">Kompilowanie podglądu…</div> : compileError ? <div className="preview-error"><strong>Błąd kompilacji JSX</strong><span>{compileError}</span><small>Popraw kod po prawej stronie.</small></div> : <PreviewErrorBoundary key={`${item.id}-${code}`}><div className="compiled-output">{compiledExample}</div></PreviewErrorBoundary>}
          </div>
        </div>
      </div>
      <div className="pane editor-pane">
        <div className="pane-title"><div><span className="pane-file-icon jsx-file">⚛</span><strong>{mode === 'tasks' ? 'App.jsx' : 'Przyklad.jsx'}</strong><span className="unsaved-dot" /></div><div className="editor-actions"><span>JSX</span><button onClick={resetAll} title="Przywróć początkowy kod">↺</button></div></div>
        <div className="editor-tip"><span>✦</span> {mode === 'tasks' ? <>Edytuj <code>className</code> w kodzie. Nie usuwaj atrybutu <code>data-lab-id</code> — łączy kod z kryteriami zadania.</> : track === 'react' ? <>Edytuj komponent, dane i JSX. W projekcie całej strony możesz zmieniać również CSS w elemencie <code>&lt;style&gt;</code>.</> : <>Pisz JSX albo cały komponent React. Kod jest kompilowany, a podgląd po lewej pokazuje jego wynik.</>}</div>
        <div className="code-editor">
          <div ref={gutterRef} className="line-numbers" aria-hidden="true" onWheel={(event) => { const textarea = editorRef.current; if (!textarea) return; event.preventDefault(); textarea.scrollTop += event.deltaY; textarea.scrollLeft += event.shiftKey ? event.deltaY : event.deltaX; setEditorScroll({ top: textarea.scrollTop, left: textarea.scrollLeft }); if (gutterRef.current) gutterRef.current.scrollTop = textarea.scrollTop }}>
            {code.split('\n').map((_, index) => <div key={index}>{index + 1}</div>)}
          </div>
          <pre className={`syntax-overlay ${syntaxEnabled ? '' : 'syntax-disabled'}`} aria-hidden="true"><code style={{ transform: `translate(${-editorScroll.left}px, ${-editorScroll.top}px)` }}>{syntaxEnabled ? highlightCode(code) : code}</code></pre>
          <textarea ref={editorRef} aria-label="Edytor kodu JSX" aria-autocomplete="list" spellCheck="false" value={code} onKeyDown={handleEditorKeyDown} onKeyUp={() => updateCaretPosition(editorRef.current)} onClick={() => updateCaretPosition(editorRef.current)} onSelect={() => updateCaretPosition(editorRef.current)} onChange={(event) => { const value = event.target.value; const cursor = event.target.selectionStart; updateCode(value); updateCaretPosition(event.target); updateSuggestions(value, cursor, event.target); requestAnimationFrame(() => keepCaretVisible(editorRef.current, value, cursor)) }} onScroll={(event) => { if (gutterRef.current) gutterRef.current.scrollTop = event.currentTarget.scrollTop; setEditorScroll({ top: event.currentTarget.scrollTop, left: event.currentTarget.scrollLeft }); if (autocomplete && editorRef.current) updateSuggestions(code, editorRef.current.selectionStart, event.currentTarget) }} />
          {autocomplete && <div className="completion-menu" role="listbox" aria-label="Podpowiedzi kodu" style={{ top: autocomplete.top, left: autocomplete.left }}>
            {autocomplete.items.map((entry, index) => <button key={`${entry.label}-${index}`} className={index === autocomplete.active ? 'completion-active' : ''} role="option" aria-selected={index === autocomplete.active} onMouseDown={(event) => event.preventDefault()} onClick={() => acceptCompletion(entry)}><span className="completion-icon">{entry.kind === 'Element HTML' ? '◇' : entry.kind === 'Hook React' ? '⚛' : 'ƒ'}</span><strong>{entry.label}</strong><small>{entry.kind}</small></button>)}
          </div>}
        </div>
        <footer className="editor-statusbar"><span><b>●</b> {track === 'react' ? 'React + JSX + CSS' : 'React JSX'}</span><span>Ln {caretPosition.line}, Col {caretPosition.column}　 UTF-8</span></footer>
      </div>
    </section>
    {solutionOpen && track === 'react' && mode === 'tasks' && <div className="solution-layer"><button className="solution-backdrop" aria-label="Zamknij rozwiązanie" onClick={() => setSolutionOpen(false)} /><section className="solution-dialog" role="dialog" aria-modal="true" aria-labelledby="solution-title"><header><div><h2 id="solution-title">Rozwiązanie: {item.title}</h2><p>Gotowy kod dla tego zadania</p></div><span className="solution-language">JSX</span><button className="solution-close" onClick={() => setSolutionOpen(false)} aria-label="Zamknij rozwiązanie">×</button></header><div className="solution-code-view"><div className="solution-line-numbers" aria-hidden="true">{reactSolutions[item.id].split('\n').map((_, index) => <span key={index}>{index + 1}</span>)}</div><pre><code>{highlightCode(reactSolutions[item.id])}</code></pre></div></section></div>}
    <footer className="bottom-bar"><span>Bootstrap React Lab <i>›</i> {item.title}</span>{mode === 'tasks' ? <div className="task-hint-area"><button className={`hint-toggle ${hintVisible ? 'hint-open' : ''}`} onClick={toggleHint} aria-label={hintVisible ? 'Ukryj podpowiedź' : 'Pokaż podpowiedź'} aria-expanded={hintVisible} aria-controls="task-hint" title={hintVisible ? 'Ukryj podpowiedź' : 'Pokaż podpowiedź'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4m-2-19a7 7 0 0 0-4 12.75c.6.4 1 1.05 1 1.75h6c0-.7.4-1.35 1-1.75A7 7 0 0 0 12 2Z" /></svg></button><button className={`hint-toggle strong-hint-toggle ${strongHintVisible ? 'hint-open' : ''}`} onClick={() => setStrongHintVisible((visible) => !visible)} disabled={!hintVisible} aria-label={strongHintVisible ? 'Ukryj mocniejszą podpowiedź' : 'Pokaż mocniejszą podpowiedź'} aria-expanded={strongHintVisible} aria-controls="strong-task-hint" title={hintVisible ? 'Mocniejsza podpowiedź' : 'Najpierw odkryj zwykłą podpowiedź'}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4m-2-19a7 7 0 0 0-4 12.75c.6.4 1 1.05 1 1.75h6c0-.7.4-1.35 1-1.75A7 7 0 0 0 12 2Z" /></svg></button>{hintVisible && <span id="task-hint">{item.hint}</span>}{strongHintVisible && <span className="strong-task-hint" id="strong-task-hint">{strongerHints[item.id] || 'Sprawdź wymagane elementy zadania i dopasuj do nich właściwe klasy lub funkcje.'}</span>}</div> : <span>{item.hint}</span>}<div className="bottom-controls">{track === 'react' && mode === 'tasks' && <button className="solution-trigger" onClick={() => setSolutionOpen(true)}>Pokaż rozwiązanie</button>}<button onClick={() => chooseLesson(Math.max(itemIndex - 1, 0))} disabled={itemIndex === 0}>← Poprzednie</button><button className="next-task" onClick={() => chooseLesson(Math.min(itemIndex + 1, itemList.length - 1))} disabled={(mode === 'tasks' && !passed) || itemIndex === itemList.length - 1}>{mode === 'tasks' ? 'Następne zadanie' : 'Następna lekcja'}　→</button></div></footer>
  </main>
}

export default App
