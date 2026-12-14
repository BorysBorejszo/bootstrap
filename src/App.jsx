import React, { useEffect, useRef, useState } from 'react'

const tasks = [
  {
    id: 'button', category: 'buttons', level: 'ŁATWY', title: 'Pierwszy przycisk',
    task: 'Nadaj przyciskowi „Zapisz” niebieski styl Bootstrapa.',
    hint: 'Wartość className w kodzie jest na razie pusta.',
    code: `<button className="" data-lab-id="button">\n  Zapisz\n</button>`,
    checks: [['button', ['btn', 'btn-primary']]],
  },
  {
    id: 'buttonVariants', category: 'buttons', level: 'ŁATWY', title: 'Warianty przycisków',
    task: 'Nadaj pierwszemu przyciskowi styl niebieski, a drugiemu obrysowany szary.',
    hint: 'Oba przyciski potrzebują klasy btn i osobnego wariantu.',
    code: `<div className="d-flex gap-3">\n  <button className="" data-lab-id="primary">Główna akcja</button>\n  <button className="" data-lab-id="secondary">Wróć</button>\n</div>`,
    checks: [['primary', ['btn', 'btn-primary']], ['secondary', ['btn', 'btn-outline-secondary']]],
  },
  {
    id: 'colorButtons', category: 'buttons', level: 'ŚREDNI', title: 'Przyciski w różnych kolorach',
    task: 'Dobierz warianty do akcji: zielony Zapisz, czerwony Usuń, żółty Ostrzeżenie i jasnoniebieski przycisk Pomoc.',
    hint: 'Użyj btn-success, btn-danger, btn-warning i btn-info. Każdy przycisk potrzebuje też klasy btn.',
    code: `<div className="d-flex flex-wrap gap-2">\n  <button className="" data-lab-id="save">Zapisz</button>\n  <button className="" data-lab-id="delete">Usuń</button>\n  <button className="" data-lab-id="warning">Ostrzeżenie</button>\n  <button className="" data-lab-id="help">Pomoc</button>\n</div>`,
    checks: [['save', ['btn', 'btn-success']], ['delete', ['btn', 'btn-danger']], ['warning', ['btn', 'btn-warning']], ['help', ['btn', 'btn-info']]],
  },
  {
    id: 'center', category: 'blocks', level: 'ŁATWY', title: 'Wyśrodkuj blok',
    task: 'Ustaw blok nr 1 na środku kontenera w poziomie i pionie.',
    hint: 'Dodaj do kontenera klasy flexbox Bootstrapa.',
    code: `<div className="" data-lab-id="stage">\n  <div className="demo-block">Blok nr 1</div>\n</div>`,
    checks: [['stage', ['d-flex', 'justify-content-center', 'align-items-center']]],
  },
  {
    id: 'spacing', category: 'blocks', level: 'ŁATWY', title: 'Padding i margin',
    task: 'Dodaj pierwszyemu blokowi padding, jasne tło i obramowanie. Drugi odsuń od niego zewnętrznym marginesem.',
    hint: 'p-4 tworzy przestrzeń wewnątrz, a mt-4 odsuwa element od góry.',
    code: `<div className="lesson-example">\n  <div className="" data-lab-id="padded">Odstęp wewnątrz bloku</div>\n  <div className="" data-lab-id="margin">Odstęp na zewnątrz bloku</div>\n</div>`,
    checks: [['padded', ['p-4', 'bg-light', 'border', 'rounded']], ['margin', ['mt-4', 'p-2', 'bg-primary', 'text-white']]],
  },
  {
    id: 'typography', category: 'text', level: 'ŚREDNI', title: 'Kolory i hierarchia tekstu',
    task: 'Wyróżnij etykietę kolorem, nadaj nagłówkowi wyraźny rozmiar i ustaw opis jako lead.',
    hint: 'Połącz klasy koloru z klasami typograficznymi.',
    code: `<section className="lesson-example p-4">\n  <p className="" data-lab-id="eyebrow">KURS ONLINE</p>\n  <h2 className="" data-lab-id="heading">Nauka Bootstrapa</h2>\n  <p className="" data-lab-id="description">Twórz czytelne i responsywne strony.</p>\n</section>`,
    checks: [['eyebrow', ['text-primary', 'fw-semibold']], ['heading', ['display-6', 'fw-bold']], ['description', ['lead', 'text-secondary']]],
  },
  {
    id: 'colorPalette', category: 'text', level: 'ŚREDNI', title: 'Paleta kolorów',
    task: 'Nadaj etykietom kolory: sukcesowi zielony, informacji niebieski, ostrzeżeniu żółty i błędowi czerwony.',
    hint: 'Połącz text-bg- z nazwą koloru. Dodaj też klasę badge.',
    code: `<div className="d-flex flex-wrap gap-2">\n  <span className="" data-lab-id="success">Sukces</span>\n  <span className="" data-lab-id="info">Informacja</span>\n  <span className="" data-lab-id="warning">Ostrzeżenie</span>\n  <span className="" data-lab-id="danger">Błąd</span>\n</div>`,
    checks: [['success', ['badge', 'text-bg-success']], ['info', ['badge', 'text-bg-info']], ['warning', ['badge', 'text-bg-warning']], ['danger', ['badge', 'text-bg-danger']]],
  },
  {
    id: 'inf04Form', category: 'inf04', level: 'ŁATWY', title: 'Formularz z arkusza',
    task: 'Ostyluj grupę formularza jak w zadaniu egzaminacyjnym: dodaj form-group i margines m-4, a polu nadaj klasę form-control.',
    hint: 'W React pamiętaj o className i htmlFor. Id etykiety musi pasować do id pola.',
    code: `<div className="" data-lab-id="group">\n  <label htmlFor="website">Adres WWW:</label>\n  <input id="website" className="" placeholder="https://example.com" />\n</div>`,
    checks: [['group', ['form-group', 'm-4']], ['input', ['form-control']]],
  },
  {
    id: 'inf04Switch', category: 'inf04', level: 'ŚREDNI', title: 'Przycisk i przełącznik',
    task: 'Zrób zielony przycisk „Zapisz” i przełącznik Bootstrap z polem wyboru oraz przypisaną etykietą.',
    hint: 'Użyj btn btn-success oraz form-check form-switch, form-check-input i form-check-label.',
    code: `<section className="lesson-example p-3">\n  <button className="" data-lab-id="button">Zapisz</button>\n  <div className="" data-lab-id="switch">\n    <input className="" type="checkbox" id="option" defaultChecked />\n    <label className="" htmlFor="option" data-lab-id="label">Włącz opcję</label>\n  </div>\n</section>`,
    checks: [['button', ['btn', 'btn-success']], ['switch', ['form-check', 'form-switch']], ['input', ['form-check-input']], ['label', ['form-check-label']]],
  },
  {
    id: 'inf04ButtonPalette', category: 'inf04', level: 'ŚREDNI', title: 'Warianty przycisków z tabeli',
    task: 'Uzupełnij osiem wariantów przycisków wymienionych w materiałach INF.04: primary, secondary, success, danger, warning, info, light i dark.',
    hint: 'Każdy przycisk składa się z btn i jednej klasy btn-{wariant}.',
    code: `<div className="d-flex flex-wrap gap-2">\n  <button className="" data-lab-id="primary">Primary</button>\n  <button className="" data-lab-id="secondary">Secondary</button>\n  <button className="" data-lab-id="success">Success</button>\n  <button className="" data-lab-id="danger">Danger</button>\n  <button className="" data-lab-id="warning">Warning</button>\n  <button className="" data-lab-id="info">Info</button>\n  <button className="" data-lab-id="light">Light</button>\n  <button className="" data-lab-id="dark">Dark</button>\n</div>`,
    checks: [['primary', ['btn', 'btn-primary']], ['secondary', ['btn', 'btn-secondary']], ['success', ['btn', 'btn-success']], ['danger', ['btn', 'btn-danger']], ['warning', ['btn', 'btn-warning']], ['info', ['btn', 'btn-info']], ['light', ['btn', 'btn-light']], ['dark', ['btn', 'btn-dark']]],
  },
  {
    id: 'inf04Gallery', category: 'inf04', level: 'TRUDNY', title: 'Galeria zdjęć',
    task: 'Ostyluj zdjęcia jak w arkuszu: zaokrąglone rogi klasą rounded i margines 5 px. Zostaw generowanie elementów przez map.',
    hint: 'Użyj className="rounded" oraz style={{ margin: 5 }}. Każdy element map potrzebuje key.',
    code: `function Galeria() {\n  const zdjecia = [\n    { id: 1, title: "Krajobraz" },\n    { id: 2, title: "Góry" },\n  ]\n\n  return (\n    <div className="d-flex gap-3">\n      {zdjecia.map((zdjecie) => (\n        <article key={zdjecie.id} className="card p-2">\n          <img src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='90'%3E%3Crect width='100%25' height='100%25' fill='%23cfe2ff'/%3E%3Ctext x='50%25' y='50%25' dominant-baseline='middle' text-anchor='middle' font-family='sans-serif' font-size='14' fill='%230d6efd'%3EINF.04%3C/text%3E%3C/svg%3E" alt={zdjecie.title} className="" style={{ margin: 5 }} data-lab-id="photo" />\n          <h4 className="h6">{zdjecie.title}</h4>\n        </article>\n      ))}\n    </div>\n  )\n}`,
    checks: [['photo', ['rounded']]],
    codeChecks: ['zdjecia.map(', 'style={{ margin: 5 }}', '<h4'],
  },
  {
    id: 'inf04Utilities', category: 'inf04', level: 'ŚREDNI', title: 'Odstępy i formatowanie tekstu',
    task: 'Zastosuj egzaminacyjne klasy narzędziowe: padding i margin, kolor tekstu, wyrównanie, lead oraz text-capitalize.',
    hint: 'Rozmiary m/p od 0 do 5 oznaczają rosnący odstęp. Połącz kilka klas w jednym className.',
    code: `<section className="">\n  <p className="" data-lab-id="lead">ważny opis strony</p>\n  <p className="" data-lab-id="nowrap">tekst w jednym wierszu</p>\n</section>`,
    checks: [['lead', ['p-4', 'text-primary', 'text-start', 'lead', 'text-capitalize']], ['nowrap', ['m-3', 'text-success', 'text-nowrap']]],
  },
  {
    id: 'form', category: 'forms', level: 'ŁATWY', title: 'Pole formularza',
    task: 'Dodaj polu styl kontrolki formularza, etykiecie styl etykiety, a pod grupą zostaw czytelny odstęp.',
    hint: 'W tym zadaniu uzupełnij trzy wartości className.',
    code: `<div className="" data-lab-id="group">\n  <label className="" htmlFor="email" data-lab-id="label">Adres e-mail</label>\n  <input id="email" className="" placeholder="imię@example.com" />\n</div>`,
    checks: [['group', ['mb-3']], ['label', ['form-label']], ['input', ['form-control']]],
  },
  {
    id: 'switch', category: 'forms', level: 'ŚREDNI', title: 'Przełącznik formularza',
    task: 'Ostyluj checkbox jak przełącznik Bootstrapa i dopasuj klasę etykiety.',
    hint: 'Uzupełnij klasy kontenera, inputa i label.',
    code: `<div className="" data-lab-id="wrap">\n  <input className="" type="checkbox" id="updates" />\n  <label className="" htmlFor="updates" data-lab-id="label">Powiadomienia</label>\n</div>`,
    checks: [['wrap', ['form-check', 'form-switch']], ['input', ['form-check-input']], ['label', ['form-check-label']]],
  },
  {
    id: 'alert', category: 'components', level: 'ŚREDNI', title: 'Komunikat alert',
    task: 'Ostyluj komunikat jako niebieski alert informacyjny Bootstrapa.',
    hint: 'Alert potrzebuje klasy bazowej i wariantu informacyjnego.',
    code: `<div className="" role="alert" data-lab-id="alert">\n  Profil został zapisany.\n</div>`,
    checks: [['alert', ['alert', 'alert-info']]],
  },
  {
    id: 'card', category: 'components', level: 'ŚREDNI', title: 'Karta z cieniem',
    task: 'Zamień zwykły blok w kartę Bootstrapa, dodaj jej wnętrzu odstęp i cień całej karcie.',
    hint: 'Klasy dodaj osobno do karty i jej zawartości.',
    code: `<div className="" data-lab-id="card">\n  <div className="" data-lab-id="body">\n    <h3>Moje notatki</h3>\n    <p>Trzy krótkie punkty do powtórki.</p>\n  </div>\n</div>`,
    checks: [['card', ['card', 'shadow-sm']], ['body', ['card-body']]],
  },
  {
    id: 'navbar', category: 'layout', level: 'ŚREDNI', title: 'Nawigacja strony',
    task: 'Zaprojektuj pasek nawigacyjny z niebieskim tłem, jasnym tekstem i odstępami.',
    hint: 'Uzupełnij klasy paska oraz marki. Podgląd ma trzy pozycje nawigacji.',
    code: `<nav className="" data-lab-id="nav">\n  <div className="" data-lab-id="container">\n    <a className="" data-lab-id="brand" href="#">CodeCamp</a>\n    <div className="nav-links">Zadania　 Kursy　 O nas</div>\n  </div>\n</nav>`,
    checks: [['nav', ['navbar', 'bg-primary', 'navbar-dark', 'px-3']], ['container', ['container-fluid']], ['brand', ['navbar-brand']]],
  },
  {
    id: 'grid', category: 'layout', level: 'TRUDNY', title: 'Responsywna siatka',
    task: 'Ułóż trzy karty w siatce. Na szerszym ekranie mają stać obok siebie, z równymi przerwami.',
    hint: 'Użyj kontenera, wiersza, kolumn dla średnich ekranów i odstępów siatki.',
    code: `<main className="" data-lab-id="container">\n  <div className="" data-lab-id="row">\n    <div className="" data-lab-id="col1"><div className="grid-card">HTML</div></div>\n    <div className="" data-lab-id="col2"><div className="grid-card">CSS</div></div>\n    <div className="" data-lab-id="col3"><div className="grid-card">React</div></div>\n  </div>\n</main>`,
    checks: [['container', ['container']], ['row', ['row', 'g-4']], ['col1', ['col-md-4']], ['col2', ['col-md-4']], ['col3', ['col-md-4']]],
  },
  {
    id: 'page', category: 'fullpage', level: 'WYZWANIE', title: 'Ostyluj całą stronę',
    task: 'Uzupełnij klasy tak, by cała strona wyglądała jak dopracowana strona kursu: jasne tło, niebieska nawigacja, wyraźny nagłówek, karta kursu, przycisk i stopka.',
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

function readClasses(code) {
  const classes = {}
  for (const match of code.matchAll(/<[^>]*data-lab-id="([\w-]+)"[^>]*>/gs)) {
    const classMatch = match[0].match(/className="([^"]*)"/)
    classes[match[1]] = classMatch?.[1] ?? ''
  }
  return classes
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
  const classes = readClasses(code)
  const classesPassed = lesson.checks.every(([target, required]) => {
    const actual = new Set((classes[target] || '').split(/\s+/).filter(Boolean))
    return required.every((name) => actual.has(name))
  })
  return classesPassed && (lesson.codeChecks || []).every((fragment) => code.includes(fragment))
}

function App() {
  const [mode, setMode] = useState('tasks')
  const [activeIndex, setActiveIndex] = useState(0)
  const [categoryId, setCategoryId] = useState('buttons')
  const [studyIndex, setStudyIndex] = useState(0)
  const [drafts, setDrafts] = useState(() => Object.fromEntries(tasks.map((lesson) => [lesson.id, lesson.code])))
  const [studyDrafts, setStudyDrafts] = useState(() => Object.fromEntries(studyLessons.map((lesson) => [lesson.id, lesson.code])))
  const [completed, setCompleted] = useState([])
  const gutterRef = useRef(null)
  const itemList = mode === 'tasks' ? tasks.filter((entry) => entry.category === categoryId) : studyLessons
  const activeTask = tasks[activeIndex]
  const itemIndex = mode === 'tasks' ? itemList.findIndex((entry) => entry.id === activeTask?.id) : studyIndex
  const item = itemList[itemIndex]
  const code = mode === 'tasks' ? drafts[item.id] : studyDrafts[item.id]
  const [compiledState, setCompiledState] = useState({ element: null, error: '', loading: true })
  const passed = mode === 'tasks' && checkTask(item, code)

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

  function chooseLesson(index) { if (mode === 'tasks') setActiveIndex(tasks.findIndex((entry) => entry.id === itemList[index]?.id)); else setStudyIndex(index) }
  function chooseCategory(nextCategory) { setCategoryId(nextCategory); setActiveIndex(tasks.findIndex((entry) => entry.category === nextCategory)) }
  function resetAll() { setCompleted([]); setDrafts(Object.fromEntries(tasks.map((entry) => [entry.id, entry.code]))); setStudyDrafts(Object.fromEntries(studyLessons.map((entry) => [entry.id, entry.code]))); setActiveIndex(0); setCategoryId('buttons'); setStudyIndex(0) }

  const categoryTitle = taskCategories.find((category) => category.id === categoryId)?.title || ''

  return <main className="ide-shell">
    <header className="ide-topbar">
      <div className="ide-brand"><span className="ide-logo">B</span><span>bootstrap-lab</span><span className="ide-project">react-practice</span></div>
      <div className="ide-top-center"><span className="status-green" /> PODGLĄD NA ŻYWO</div>
      <div className="ide-top-right">React <span>+</span> Bootstrap 5</div>
    </header>
    <nav className="mode-tabs" aria-label="Tryb nauki">
      <button className={mode === 'tasks' ? 'mode-selected' : ''} onClick={() => setMode('tasks')}>▣　Zadania</button>
      <button className={mode === 'study' ? 'mode-selected' : ''} onClick={() => setMode('study')}>▤　Lekcje</button>
      <span>{mode === 'tasks' ? 'Ćwicz samodzielnie' : 'Poznaj klasy Bootstrap na przykładach'}</span>
    </nav>
    {mode === 'tasks' && <nav className="category-tabs" aria-label="Kategorie zadań">
      {taskCategories.map((category) => <button key={category.id} className={categoryId === category.id ? 'category-selected' : ''} onClick={() => chooseCategory(category.id)}>
        <span>{category.title}</span><small>{tasks.filter((entry) => entry.category === category.id).length}</small>
      </button>)}
    </nav>}
    <nav className="task-tabs" aria-label={mode === 'tasks' ? 'Lista zadań' : 'Lista lekcji'}>
      {itemList.map((entry, index) => <button key={entry.id} className={`task-tab ${itemIndex === index ? 'selected' : ''}`} onClick={() => chooseLesson(index)}>
        <span className="tab-icon">{mode === 'tasks' && completed.includes(entry.id) ? '✓' : String(index + 1).padStart(2, '0')}</span><span>{entry.title}</span><small>{entry.level}</small>
      </button>)}
      <span className="task-progress">{mode === 'tasks' ? `${completed.length} / ${tasks.length} ukończone` : `${studyIndex + 1} / ${studyLessons.length} lekcji`}</span>
    </nav>
    <section className="lesson-brief">
      <div><div className="brief-eyebrow">{mode === 'tasks' ? `ZADANIE ${String(itemIndex + 1).padStart(2, '0')} / ${itemList.length}　•　${categoryTitle.toUpperCase()}` : `LEKCJA ${String(itemIndex + 1).padStart(2, '0')} — TEMAT ${item.level}`}</div><h1>{item.title}</h1><p>{mode === 'tasks' ? item.task : item.goal}</p></div>
      <div className={`brief-status ${passed ? 'passed' : ''} ${compileError ? 'compile-failed' : ''}`}><span>{compileError ? '!' : mode === 'study' ? '✎' : passed ? '✓' : '●'}</span>{compileError ? 'Błąd JSX' : compileLoading ? 'Kompiluję…' : mode === 'study' ? 'Edytowalny przykład' : passed ? 'Zaliczone' : 'W trakcie'}</div>
    </section>
    <section className="ide-panels">
      <div className="pane preview-pane">
        <div className="pane-title"><div><span className="pane-file-icon preview-file">◉</span><strong>Podgląd strony</strong><span className="pane-subtitle">localhost</span></div><span className="pane-options">···</span></div>
        {mode === 'study' && <div className="lesson-notes"><strong>Jak to działa</strong><p>{item.explanation}</p><small>✦　{item.hint}</small></div>}
        <div className="browser-bar"><span className="browser-dots"><i/><i/><i/></span><div className="address-bar"><span>⌂</span> http://localhost:5173/podglad</div><span className="refresh-mark">↻</span></div>
        <div className={`page-preview ${mode === 'tasks' && item.id === 'page' ? 'full-page-preview' : ''}`}>
          <div className="preview-notice"><span className={compileError ? 'notice-error' : passed ? 'notice-pass' : mode === 'study' ? 'notice-study' : ''}>{compileError ? '!' : passed ? '✓' : mode === 'study' ? '✎' : '◌'}</span>{compileError ? 'Błąd kompilacji JSX' : compileLoading ? 'Kompilowanie kodu React…' : mode === 'study' ? 'Edytuj kod i obserwuj skompilowany podgląd' : passed ? 'Wymagania spełnione' : 'Podgląd kompiluje kod z edytora'}</div>
          <div className={`preview-stage-area preview-${item.id}`}>
            {compileLoading ? <div className="preview-loading">Kompilowanie podglądu…</div> : compileError ? <div className="preview-error"><strong>Błąd kompilacji JSX</strong><span>{compileError}</span><small>Popraw kod po prawej stronie.</small></div> : <PreviewErrorBoundary key={`${item.id}-${code}`}><div className="compiled-output">{compiledExample}</div></PreviewErrorBoundary>}
          </div>
        </div>
      </div>
      <div className="pane editor-pane">
        <div className="pane-title"><div><span className="pane-file-icon jsx-file">⚛</span><strong>{mode === 'tasks' ? 'App.jsx' : 'Przyklad.jsx'}</strong><span className="unsaved-dot" /></div><div className="editor-actions"><span>JSX</span><button onClick={resetAll} title="Przywróć początkowy kod">↺</button></div></div>
        <div className="editor-tip"><span>✦</span> {mode === 'tasks' ? <>Edytuj <code>className</code> w kodzie. Nie usuwaj atrybutu <code>data-lab-id</code> — łączy kod z kryteriami zadania.</> : <>Pisz JSX albo cały komponent React. Kod jest kompilowany, a podgląd po lewej pokazuje jego wynik.</>}</div>
        <div className="code-editor">
          <div ref={gutterRef} className="line-numbers" aria-hidden="true">{code.split('\n').map((_, index) => <div key={index}>{index + 1}</div>)}</div>
          <textarea aria-label="Edytor kodu JSX" spellCheck="false" value={code} onChange={(event) => updateCode(event.target.value)} onScroll={(event) => { if (gutterRef.current) gutterRef.current.scrollTop = event.currentTarget.scrollTop }} />
        </div>
        <footer className="editor-statusbar"><span><b>●</b> React JSX</span><span>Ln {code.split('\n').length}, Col 1　 UTF-8</span></footer>
      </div>
    </section>
    <footer className="bottom-bar"><span>Bootstrap React Lab <i>›</i> {item.title}</span><span>{mode === 'tasks' ? item.hint : item.hint}</span><div className="bottom-controls"><button onClick={() => chooseLesson(Math.max(itemIndex - 1, 0))} disabled={itemIndex === 0}>← Poprzednie</button><button className="next-task" onClick={() => chooseLesson(Math.min(itemIndex + 1, itemList.length - 1))} disabled={(mode === 'tasks' && !passed) || itemIndex === itemList.length - 1}>{mode === 'tasks' ? 'Następne zadanie' : 'Następna lekcja'}　→</button></div></footer>
  </main>
}

export default App
