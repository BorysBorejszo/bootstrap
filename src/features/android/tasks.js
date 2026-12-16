// Zadania kursu Android. Warunki obsługują widoki uruchomionej aplikacji (harness.js), a nie szukają słów w kodzie.
import { LAYOUT, MAIN, SOURCE, STRINGS, activity, constraint, linear, manifest, onCreate, row, strings } from './studio/project.js'
import { MANIFEST, RES } from './studio/resources.js'
import { androidExamTasks } from './exam.js'
import { androidExtraCategories, androidExtraTasks } from './bugsAndProject.js'

export const androidTaskCategories = [
  { id: 'android-first', title: 'Pierwsza aplikacja' },
  { id: 'android-layout', title: 'Układy' },
  { id: 'android-controls', title: 'Kontrolki' },
  { id: 'android-lists', title: 'Listy' },
  { id: 'android-screens', title: 'Ekrany i dane' },
  { id: 'android-time', title: 'Czas i tło' },
  ...androidExtraCategories,
  { id: 'inf04-android', title: 'INF.04: Android Studio' },
]
const NS = 'xmlns:android="http://schemas.android.com/apk/res/android"'
const W = 'android:layout_width="wrap_content"\n    android:layout_height="wrap_content"'
const M = 'android:layout_width="match_parent"\n    android:layout_height="wrap_content"'
// Krótki zapis widoku: znacznik, id, rozmiar i reszta atrybutów.
const v = (tag, id, size, ...rest) => `<${tag}${id ? `\n    android:id="@+id/${id}"` : ''}\n    ${size}${rest.map((entry) => `\n    ${entry}`).join('')} />`
const stack = (...views) => linear(views.join('\n\n'))
const EMPTY = linear('')
const START = activity([], onCreate())
const widget = (...names) => names.map((name) => `android.widget.${name}`)
const code = (solution) => ({ [MAIN]: solution })

const own = [
  // --- pierwsza aplikacja ---
  {
    id: 'android-hello', category: 'android-first', level: 'ŁATWY', title: 'Wizytówka', main: LAYOUT,
    task: 'Przygotuj wizytówkę w pionowym LinearLayout:\n• TextView o id imie z dowolnym imieniem i nazwiskiem, tekst 28sp, pogrubiony.\n• Pod nim TextView o id zawod z tekstem „Technik programista”, tekst 18sp.\n• Na dole Button o id kontakt z tekstem „Kontakt”.',
    hint: 'Rozmiar ustawia android:textSize, a pogrubienie android:textStyle="bold".', strongHint: 'W trybie Design możesz przeciągnąć TextView i Button z palety, a resztę ustawić w panelu Attributes.',
    code: EMPTY, solution: { [LAYOUT]: stack(v('TextView', 'imie', W, 'android:text="Anna Nowak"', 'android:textSize="28sp"', 'android:textStyle="bold"'), v('TextView', 'zawod', W, 'android:text="Technik programista"', 'android:textSize="18sp"'), v('Button', 'kontakt', W, 'android:text="Kontakt"')) },
    appChecks: [
      ['Imię i nazwisko: 28sp, pogrubione', (app) => /\S+ \S+/.test(app.text('imie')) && app.state('imie').textSize === 28 && Boolean(app.state('imie').bold)],
      ['Zawód „Technik programista”, 18sp', (app) => app.text('zawod') === 'Technik programista' && app.state('zawod').textSize === 18],
      ['Przycisk „Kontakt”', (app) => app.type('kontakt', 'Button') && app.text('kontakt') === 'Kontakt'],
      ['Widoki stoją jeden pod drugim', (app) => app.box('imie').y < app.box('zawod').y && app.box('zawod').y < app.box('kontakt').y],
    ],
  },
  {
    id: 'android-counter', category: 'android-first', level: 'ŁATWY', title: 'Licznik kliknięć', main: MAIN,
    task: 'Układ jest gotowy. Dopisz działanie:\n• Przycisk „+1” (plus) zwiększa licznik, a „−1” (minus) zmniejsza go, ale nigdy poniżej zera.\n• Przycisk „Zeruj” (zeruj) ustawia 0.\n• TextView licznik zawsze pokazuje aktualną liczbę.',
    hint: 'Liczbę trzymaj w polu klasy: private var licznik = 0.', strongHint: 'findViewById<Button>(R.id.plus).setOnClickListener { licznik++; pokaz() }. Przy odejmowaniu sprawdź if (licznik > 0).',
    code: START, files: { [LAYOUT]: stack(v('TextView', 'licznik', M, 'android:gravity="center"', 'android:text="0"', 'android:textSize="64sp"'), v('Button', 'plus', M, 'android:text="+1"'), v('Button', 'minus', M, 'android:text="−1"'), v('Button', 'zeruj', M, 'android:text="Zeruj"')) },
    solution: code(activity(widget('Button', 'TextView'), `private var licznik = 0\n\n${onCreate('findViewById<Button>(R.id.plus).setOnClickListener {\n    licznik++\n    pokaz()\n}\nfindViewById<Button>(R.id.minus).setOnClickListener {\n    if (licznik > 0) licznik--\n    pokaz()\n}\nfindViewById<Button>(R.id.zeruj).setOnClickListener {\n    licznik = 0\n    pokaz()\n}')}\n\nprivate fun pokaz() {\n    findViewById<TextView>(R.id.licznik).text = licznik.toString()\n}`)),
    appChecks: [
      ['„+1” zwiększa licznik', (app) => app.click('plus').click('plus').click('plus').text('licznik') === '3'],
      ['„−1” zmniejsza licznik', (app) => app.click('plus').click('plus').click('minus').text('licznik') === '1'],
      ['Licznik nie spada poniżej zera', (app) => app.click('minus').click('minus').text('licznik') === '0' && app.click('plus').text('licznik') === '1'],
      ['„Zeruj” ustawia 0', (app) => app.click('plus').click('plus').click('zeruj').text('licznik') === '0'],
    ],
  },
  {
    id: 'android-strings', category: 'android-first', level: 'ŁATWY', title: 'Teksty i kolory w zasobach', main: LAYOUT, open: [LAYOUT, STRINGS, `${RES}values/colors.xml`],
    task: 'Przenieś wartości z układu do zasobów:\n• W strings.xml dodaj powitanie („Witaj w bibliotece”) i godziny („Otwarte od 8 do 16”).\n• W colors.xml dodaj kolor glowny o wartości #1565C0.\n• W układzie użyj tych zasobów: teksty w widokach tytul i info, kolor jako textColor tytułu.',
    hint: 'W układzie tekst z zasobów zapisujesz jako @string/nazwa, a kolor jako @color/nazwa.', strongHint: '<string name="powitanie">Witaj w bibliotece</string>, a w układzie android:text="@string/powitanie".',
    code: stack(v('TextView', 'tytul', W, 'android:text="Witaj w bibliotece"', 'android:textColor="#1565C0"', 'android:textSize="26sp"'), v('TextView', 'info', W, 'android:text="Otwarte od 8 do 16"')),
    solution: { [LAYOUT]: stack(v('TextView', 'tytul', W, 'android:text="@string/powitanie"', 'android:textColor="@color/glowny"', 'android:textSize="26sp"'), v('TextView', 'info', W, 'android:text="@string/godziny"')), [STRINGS]: strings({ powitanie: 'Witaj w bibliotece', godziny: 'Otwarte od 8 do 16' }), [`${RES}values/colors.xml`]: '<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="black">#FF000000</color>\n    <color name="white">#FFFFFFFF</color>\n    <color name="glowny">#1565C0</color>\n</resources>\n' },
    appChecks: [
      ['Teksty są w strings.xml', (app) => app.app.res.values.string.get('powitanie') === 'Witaj w bibliotece' && app.app.res.values.string.get('godziny') === 'Otwarte od 8 do 16'],
      ['Kolor glowny jest w colors.xml', (app) => app.app.res.color('@color/glowny') === (0xff1565c0 | 0)],
      ['Tytuł korzysta z tekstu i koloru z zasobów', (app) => { const at = (name) => app.find('tytul').n.node.attrs.find((entry) => entry.name === `android:${name}`)?.value; return at('text') === '@string/powitanie' && at('textColor') === '@color/glowny' && app.color('tytul') === '#1565c0' }],
      ['Informacja korzysta z tekstu z zasobów', (app) => app.find('info').n.node.attrs.some((entry) => entry.value === '@string/godziny') && app.text('info') === 'Otwarte od 8 do 16'],
    ],
  },
  {
    id: 'android-fuel', category: 'android-first', level: 'ŚREDNI', title: 'Kalkulator paliwa', main: MAIN,
    task: 'Układ jest gotowy: pola dystans (km) i paliwo (litry), przycisk oblicz, TextView wynik.\n• Przycisk oblicza średnie zużycie na 100 km i pokazuje je z dwoma miejscami po przecinku, np. „7.50 l/100 km”.\n• Gdy pole jest puste, nie zawiera liczby albo dystans nie jest większy od zera, wynik pokazuje „Podaj poprawne dane”.',
    hint: 'toDoubleOrNull() zwraca null, gdy tekst nie jest liczbą.', strongHint: 'if (km == null || litry == null || km <= 0) … else wynik.text = "%.2f l/100 km".format(litry / km * 100)',
    code: START, files: { [LAYOUT]: stack(v('EditText', 'dystans', M, 'android:hint="Dystans w km"', 'android:inputType="numberDecimal"'), v('EditText', 'paliwo', M, 'android:hint="Paliwo w litrach"', 'android:inputType="numberDecimal"'), v('Button', 'oblicz', M, 'android:text="Oblicz"'), v('TextView', 'wynik', M, 'android:textSize="22sp"')) },
    solution: code(activity(widget('Button', 'EditText', 'TextView'), onCreate('val wynik = findViewById<TextView>(R.id.wynik)\nfindViewById<Button>(R.id.oblicz).setOnClickListener {\n    val km = findViewById<EditText>(R.id.dystans).text.toString().toDoubleOrNull()\n    val litry = findViewById<EditText>(R.id.paliwo).text.toString().toDoubleOrNull()\n    if (km == null || litry == null || km <= 0) {\n        wynik.text = "Podaj poprawne dane"\n    } else {\n        wynik.text = "%.2f l/100 km".format(litry / km * 100)\n    }\n}'))),
    appChecks: [
      ['400 km i 30 l daje 7.50 l/100 km', (app) => app.write('dystans', '400').write('paliwo', '30').click('oblicz').text('wynik') === '7.50 l/100 km'],
      ['Liczby z ułamkiem też działają', (app) => app.write('dystans', '123.5').write('paliwo', '8.2').click('oblicz').text('wynik') === '6.64 l/100 km'],
      ['Puste pola dają komunikat', (app) => app.click('oblicz').text('wynik') === 'Podaj poprawne dane'],
      ['Zerowy dystans daje komunikat', (app) => app.write('dystans', '0').write('paliwo', '5').click('oblicz').text('wynik') === 'Podaj poprawne dane'],
    ],
  },
  // --- układy ---
  {
    id: 'android-weights', category: 'android-layout', level: 'ŁATWY', title: 'Pasek z wagami', main: LAYOUT,
    task: 'W poziomym LinearLayout na całą szerokość ustaw trzy przyciski: wstecz („Wstecz”), start („Start”) i dalej („Dalej”).\n• Przyciski stoją obok siebie i wypełniają cały wiersz.\n• start jest dwa razy szerszy niż każdy z pozostałych.\nMarginesów nie dodawaj.',
    hint: 'Wolne miejsce dzieli android:layout_weight. Szerokość ustaw wtedy na 0dp.', strongHint: 'Wagi 1, 2 i 1 oraz layout_width="0dp" w każdym przycisku.',
    code: EMPTY, solution: { [LAYOUT]: linear(`<LinearLayout\n    ${M}\n    android:orientation="horizontal">\n\n${[['wstecz', 'Wstecz', 1], ['start', 'Start', 2], ['dalej', 'Dalej', 1]].map(([id, text, weight]) => v('Button', id, 'android:layout_width="0dp"\n    android:layout_height="wrap_content"', `android:layout_weight="${weight}"`, `android:text="${text}"`).split('\n').map((line) => `    ${line}`).join('\n')).join('\n\n')}\n\n</LinearLayout>`) },
    appChecks: [
      ['Trzy przyciski z właściwymi tekstami', (app) => app.text('wstecz') === 'Wstecz' && app.text('start') === 'Start' && app.text('dalej') === 'Dalej'],
      ['Przyciski stoją w jednym wierszu', (app) => { const [a, b, c] = ['wstecz', 'start', 'dalej'].map(app.box); return a.x < b.x && b.x < c.x && Math.abs(a.y - b.y) < 1 && Math.abs(b.y - c.y) < 1 }],
      ['start jest dwa razy szerszy', (app) => { const [a, b, c] = ['wstecz', 'start', 'dalej'].map(app.box); return Math.abs(b.w - 2 * a.w) < 1 && Math.abs(a.w - c.w) < 1 }],
      ['Przyciski wypełniają wiersz', (app) => { const [a, , c] = ['wstecz', 'start', 'dalej'].map(app.box); return c.x + c.w - a.x > 360 }],
    ],
  },
  {
    id: 'android-constraint', category: 'android-layout', level: 'ŚREDNI', title: 'Logowanie w ConstraintLayout', main: LAYOUT,
    task: 'Ułóż ekran logowania bez zagnieżdżania układów:\n• logo („Moja szkoła”, TextView) na środku w poziomie, 48dp od góry.\n• login i haslo (EditText) pod spodem, jeden pod drugim, na całą szerokość z marginesem 24dp po bokach. Hasło ma ukrywać znaki.\n• zaloguj („Zaloguj”, Button) pod hasłem, wyrównany do prawej krawędzi pola haslo.',
    hint: 'Szerokość 0dp i połączenia Start oraz End z parent rozciągną pole na całą szerokość.', strongHint: 'Przycisk: app:layout_constraintEnd_toEndOf="@id/haslo" i app:layout_constraintTop_toBottomOf="@id/haslo".',
    code: constraint(''), solution: { [LAYOUT]: constraint([
      v('TextView', 'logo', W, 'android:layout_marginTop="48dp"', 'android:text="Moja szkoła"', 'android:textSize="28sp"', 'app:layout_constraintEnd_toEndOf="parent"', 'app:layout_constraintStart_toStartOf="parent"', 'app:layout_constraintTop_toTopOf="parent"'),
      ...[['login', 'Login', 'textPersonName', 'logo'], ['haslo', 'Hasło', 'textPassword', 'login']].map(([id, hint, type, above]) => v('EditText', id, 'android:layout_width="0dp"\n    android:layout_height="wrap_content"', 'android:layout_marginStart="24dp"', 'android:layout_marginTop="16dp"', 'android:layout_marginEnd="24dp"', `android:hint="${hint}"`, `android:inputType="${type}"`, 'app:layout_constraintEnd_toEndOf="parent"', 'app:layout_constraintStart_toStartOf="parent"', `app:layout_constraintTop_toBottomOf="@id/${above}"`)),
      v('Button', 'zaloguj', W, 'android:layout_marginTop="16dp"', 'android:text="Zaloguj"', 'app:layout_constraintEnd_toEndOf="@id/haslo"', 'app:layout_constraintTop_toBottomOf="@id/haslo"'),
    ].join('\n\n')) },
    appChecks: [
      ['Główny układ to ConstraintLayout bez zagnieżdżeń', (app) => app.app.top.view.kinds.has('ConstraintLayout') && app.app.top.view.n.children.every((view) => !view.kinds.has('ViewGroup'))],
      ['Logo na środku, 48dp od góry', (app) => { const box = app.box('logo'); return app.text('logo') === 'Moja szkoła' && Math.abs(box.y - 48) < 1 && Math.abs(box.x + box.w / 2 - 205.5) < 1 }],
      ['Pola na całą szerokość z marginesem 24dp', (app) => ['login', 'haslo'].every((id) => { const box = app.box(id); return Math.abs(box.x - 24) < 1 && Math.abs(box.w - 363) < 1 })],
      ['Kolejność: logo, login, hasło, przycisk', (app) => { const list = ['logo', 'login', 'haslo', 'zaloguj'].map(app.box); return list.every((box, index) => !index || box.y >= list[index - 1].y + list[index - 1].h) }],
      ['Hasło ukrywa znaki', (app) => (app.state('haslo').inputType & 0xff0) === 0x80 || (app.state('haslo').inputType & 0xff) === 0x12],
      ['Przycisk wyrównany do prawej krawędzi hasła', (app) => { const [a, b] = ['zaloguj', 'haslo'].map(app.box); return app.text('zaloguj') === 'Zaloguj' && Math.abs(a.x + a.w - b.x - b.w) < 1 }],
    ],
  },
  {
    id: 'android-grid', category: 'android-layout', level: 'ŚREDNI', title: 'Klawiatura PIN', main: LAYOUT,
    task: 'Zbuduj klawiaturę w GridLayout o 3 kolumnach. Przyciski b1–b9 mają teksty od 1 do 9 i stoją po trzy w wierszu, a b0 („0”) stoi w czwartym wierszu w środkowej kolumnie. Kolumny mają równą szerokość i razem wypełniają ekran.',
    hint: 'W GridLayout równą szerokość kolumn daje android:layout_columnWeight="1" i szerokość 0dp.', strongHint: 'Przy zerze ustaw android:layout_row="3" i android:layout_column="1". Wiersze i kolumny liczymy od 0.',
    code: EMPTY, solution: { [LAYOUT]: linear(`<GridLayout\n    ${M}\n    android:columnCount="3">\n\n${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map((number) => v('Button', `b${number}`, 'android:layout_width="0dp"\n    android:layout_height="wrap_content"', ...(number ? [] : ['android:layout_row="3"', 'android:layout_column="1"']), 'android:layout_columnWeight="1"', `android:text="${number}"`).split('\n').map((line) => `    ${line}`).join('\n')).join('\n\n')}\n\n</GridLayout>`) },
    appChecks: [
      ['Dziesięć przycisków z cyframi', (app) => Array.from({ length: 10 }, (_, index) => app.text(`b${index}`) === String(index)).every(Boolean)],
      ['Cyfry 1–9 stoją po trzy w wierszu', (app) => [0, 1, 2].every((line) => { const [a, b, c] = [1, 2, 3].map((number) => app.box(`b${line * 3 + number}`)); return a.x < b.x && b.x < c.x && Math.abs(a.y - c.y) < 1 }) && app.box('b1').y < app.box('b4').y && app.box('b4').y < app.box('b7').y],
      ['Zero pod ósemką', (app) => Math.abs(app.box('b0').x - app.box('b8').x) < 1 && app.box('b0').y > app.box('b8').y],
      ['Kolumny są równe i wypełniają szerokość', (app) => { const boxes = ['b1', 'b2', 'b3'].map(app.box); return Math.max(...boxes.map((box) => box.w)) - Math.min(...boxes.map((box) => box.w)) < 2 && boxes[2].x + boxes[2].w - boxes[0].x > 360 }],
    ],
  },
  // --- kontrolki ---
  {
    id: 'android-checkbox', category: 'android-controls', level: 'ŁATWY', title: 'Zamówienie pizzy', main: MAIN,
    task: 'Pizza kosztuje 30 zł. Układ ma pola ser (+5 zł), szynka (+7 zł) i pieczarki (+4 zł) oraz TextView cena.\n• Po każdej zmianie cena pokazuje aktualną kwotę, np. „Cena: 42 zł”.\n• Przycisk zamow pokazuje Toast „Zamówiono za 42 zł” z aktualną kwotą.',
    hint: 'Napisz funkcję, która liczy cenę od nowa na podstawie isChecked każdego pola.', strongHint: 'listOf(R.id.ser, R.id.szynka, R.id.pieczarki).forEach { findViewById<CheckBox>(it).setOnCheckedChangeListener { _, _ -> pokaz() } }',
    code: START, files: { [LAYOUT]: stack(v('TextView', '', W, 'android:text="Pizza margherita, 30 zł"', 'android:textSize="20sp"'), v('CheckBox', 'ser', W, 'android:text="Dodatkowy ser (+5 zł)"'), v('CheckBox', 'szynka', W, 'android:text="Szynka (+7 zł)"'), v('CheckBox', 'pieczarki', W, 'android:text="Pieczarki (+4 zł)"'), v('TextView', 'cena', W, 'android:text="Cena: 30 zł"', 'android:textSize="24sp"'), v('Button', 'zamow', M, 'android:text="Zamów"')) },
    solution: code(activity(widget('Button', 'CheckBox', 'TextView', 'Toast'), `${onCreate('for (id in listOf(R.id.ser, R.id.szynka, R.id.pieczarki)) {\n    findViewById<CheckBox>(id).setOnCheckedChangeListener { _, _ ->\n        findViewById<TextView>(R.id.cena).text = "Cena: ${cena()} zł"\n    }\n}\nfindViewById<Button>(R.id.zamow).setOnClickListener {\n    Toast.makeText(this, "Zamówiono za ${cena()} zł", Toast.LENGTH_SHORT).show()\n}')}\n\nprivate fun cena(): Int {\n    var suma = 30\n    if (findViewById<CheckBox>(R.id.ser).isChecked) suma += 5\n    if (findViewById<CheckBox>(R.id.szynka).isChecked) suma += 7\n    if (findViewById<CheckBox>(R.id.pieczarki).isChecked) suma += 4\n    return suma\n}`)),
    appChecks: [
      ['Zaznaczenie dodatku zmienia cenę', (app) => app.toggle('szynka', true).text('cena') === 'Cena: 37 zł' && app.toggle('ser', true).text('cena') === 'Cena: 42 zł'],
      ['Odznaczenie przywraca cenę', (app) => app.toggle('ser', true).toggle('pieczarki', true).toggle('ser', false).text('cena') === 'Cena: 34 zł'],
      ['Wszystkie dodatki: 46 zł', (app) => app.toggle('ser', true).toggle('szynka', true).toggle('pieczarki', true).text('cena') === 'Cena: 46 zł'],
      ['Toast z aktualną kwotą', (app) => app.toggle('szynka', true).click('zamow').toast() === 'Zamówiono za 37 zł'],
    ],
  },
  {
    id: 'android-radio', category: 'android-controls', level: 'ŚREDNI', title: 'Przelicznik temperatury', main: MAIN,
    task: 'Układ ma pole wartosc, RadioGroup kierunek z przyciskami naF („°C na °F”, zaznaczony) i naC („°F na °C”), przycisk przelicz i TextView wynik.\n• Wynik ma jedno miejsce po przecinku i jednostkę, np. „68.0 °F” albo „20.0 °C”.\n• Puste pole ustawia w polu wartosc błąd (error) „Wpisz temperaturę”, a wynik zostaje bez zmian.',
    hint: 'F = C · 9 / 5 + 32. Zaznaczoną opcję podaje checkedRadioButtonId.', strongHint: 'pole.error = "Wpisz temperaturę" pokazuje błąd przy polu.',
    code: START, files: { [LAYOUT]: stack(v('EditText', 'wartosc', M, 'android:hint="Temperatura"', 'android:inputType="numberDecimal|numberSigned"'), `<RadioGroup\n    android:id="@+id/kierunek"\n    ${M}\n    android:checkedButton="@id/naF">\n\n    <RadioButton\n        android:id="@+id/naF"\n        android:layout_width="wrap_content"\n        android:layout_height="wrap_content"\n        android:text="°C na °F" />\n\n    <RadioButton\n        android:id="@+id/naC"\n        android:layout_width="wrap_content"\n        android:layout_height="wrap_content"\n        android:text="°F na °C" />\n\n</RadioGroup>`, v('Button', 'przelicz', M, 'android:text="Przelicz"'), v('TextView', 'wynik', M, 'android:textSize="28sp"')) },
    solution: code(activity(widget('Button', 'EditText', 'RadioGroup', 'TextView'), onCreate('val pole = findViewById<EditText>(R.id.wartosc)\nval kierunek = findViewById<RadioGroup>(R.id.kierunek)\nfindViewById<Button>(R.id.przelicz).setOnClickListener {\n    val wartosc = pole.text.toString().toDoubleOrNull()\n    if (wartosc == null) {\n        pole.error = "Wpisz temperaturę"\n        return@setOnClickListener\n    }\n    findViewById<TextView>(R.id.wynik).text =\n        if (kierunek.checkedRadioButtonId == R.id.naF) "%.1f °F".format(wartosc * 9 / 5 + 32)\n        else "%.1f °C".format((wartosc - 32) * 5 / 9)\n}'))),
    appChecks: [
      ['20 °C to 68.0 °F', (app) => app.write('wartosc', '20').click('przelicz').text('wynik') === '68.0 °F'],
      ['68 °F to 20.0 °C', (app) => app.click('naC').write('wartosc', '68').click('przelicz').text('wynik') === '20.0 °C'],
      ['Temperatury ujemne i ułamki', (app) => app.write('wartosc', '-40').click('przelicz').text('wynik') === '-40.0 °F' && app.write('wartosc', '36.6').click('przelicz').text('wynik') === '97.9 °F'],
      ['Puste pole pokazuje błąd', (app) => { app.write('wartosc', '10').click('przelicz').write('wartosc', '').click('przelicz'); return app.state('wartosc').error === 'Wpisz temperaturę' && app.text('wynik') === '50.0 °F' }],
    ],
  },
  {
    id: 'android-seekbar', category: 'android-controls', level: 'ŚREDNI', title: 'Mieszanie kolorów', main: MAIN,
    task: 'Trzy suwaki (czerwony, zielony, niebieski, każdy 0–255) ustawiają kolor tła widoku podglad. TextView kod pokazuje kolor jako #RRGGBB, wielkimi literami. Na początku wszystkie suwaki mają 0, a kod to „#000000”.',
    hint: 'Kolor z trzech liczb tworzy Color.rgb(r, g, b), a tło ustawia setBackgroundColor.', strongHint: 'Jeden obiekt OnSeekBarChangeListener możesz przekazać wszystkim suwakom. Kod: "#%02X%02X%02X".format(r, g, b).',
    code: START, files: { [LAYOUT]: stack(v('View', 'podglad', 'android:layout_width="match_parent"\n    android:layout_height="160dp"', 'android:background="#000000"'), v('TextView', 'kod', W, 'android:text="#000000"', 'android:textSize="24sp"'), ...['czerwony', 'zielony', 'niebieski'].map((id) => v('SeekBar', id, M, 'android:layout_marginTop="12dp"', 'android:max="255"'))) },
    solution: code(activity(['android.graphics.Color', 'android.view.View', ...widget('SeekBar', 'TextView')], `${onCreate('val suwaki = listOf(R.id.czerwony, R.id.zielony, R.id.niebieski).map { findViewById<SeekBar>(it) }\nval zmiana = object : SeekBar.OnSeekBarChangeListener {\n    override fun onProgressChanged(seekBar: SeekBar?, progress: Int, fromUser: Boolean) {\n        val (r, g, b) = suwaki.map { it.progress }\n        findViewById<View>(R.id.podglad).setBackgroundColor(Color.rgb(r, g, b))\n        findViewById<TextView>(R.id.kod).text = "#%02X%02X%02X".format(r, g, b)\n    }\n\n    override fun onStartTrackingTouch(seekBar: SeekBar?) {}\n    override fun onStopTrackingTouch(seekBar: SeekBar?) {}\n}\nsuwaki.forEach { it.setOnSeekBarChangeListener(zmiana) }')}`)),
    appChecks: [
      ['Czerwony suwak zmienia kolor i kod', (app) => app.slide('czerwony', 255).text('kod') === '#FF0000' && app.color('podglad', 'background') === '#ff0000'],
      ['Trzy suwaki mieszają kolor', (app) => app.slide('czerwony', 18).slide('zielony', 160).slide('niebieski', 5).text('kod') === '#12A005' && app.color('podglad', 'background') === '#12a005'],
      ['Powrót do zera daje #000000', (app) => app.slide('zielony', 80).slide('zielony', 0).text('kod') === '#000000'],
    ],
  },
  {
    id: 'android-spinner', category: 'android-controls', level: 'ŚREDNI', title: 'Bilet autobusowy', main: MAIN,
    task: 'Spinner strefa ma pozycje z tablicy strefy w strings.xml: „Strefa A”, „Strefa B”, „Strefa A+B” (już dodana). Switch ulgowy włącza zniżkę 50%.\n• Ceny: 4.00, 5.00 i 7.00 zł.\n• TextView cena pokazuje np. „Do zapłaty: 3.50 zł” i zmienia się od razu po każdej zmianie.\n• Także zaraz po uruchomieniu cena jest poprawna: „Do zapłaty: 4.00 zł”.',
    hint: 'Wybór w Spinnerze zgłasza onItemSelectedListener, a numer pozycji podaje selectedItemPosition.', strongHint: 'val ceny = listOf(4.0, 5.0, 7.0); ceny[strefa.selectedItemPosition] * if (ulgowy.isChecked) 0.5 else 1.0',
    code: START, files: { [STRINGS]: strings({ strefy: ['Strefa A', 'Strefa B', 'Strefa A+B'] }), [LAYOUT]: stack(v('Spinner', 'strefa', M, 'android:entries="@array/strefy"'), v('com.google.android.material.switchmaterial.SwitchMaterial', 'ulgowy', M, 'android:text="Bilet ulgowy"'), v('TextView', 'cena', M, 'android:textSize="24sp"')) },
    solution: code(activity(['android.view.View', ...widget('AdapterView', 'CompoundButton', 'Spinner', 'TextView')], `private val ceny = listOf(4.0, 5.0, 7.0)\n\n${onCreate('findViewById<Spinner>(R.id.strefa).onItemSelectedListener = object : AdapterView.OnItemSelectedListener {\n    override fun onItemSelected(parent: AdapterView<*>?, view: View?, position: Int, id: Long) = pokaz()\n    override fun onNothingSelected(parent: AdapterView<*>?) {}\n}\nfindViewById<CompoundButton>(R.id.ulgowy).setOnCheckedChangeListener { _, _ -> pokaz() }')}\n\nprivate fun pokaz() {\n    var cena = ceny[findViewById<Spinner>(R.id.strefa).selectedItemPosition]\n    if (findViewById<CompoundButton>(R.id.ulgowy).isChecked) cena /= 2\n    findViewById<TextView>(R.id.cena).text = "Do zapłaty: %.2f zł".format(cena)\n}`)),
    appChecks: [
      ['Cena zaraz po uruchomieniu', (app) => app.text('cena') === 'Do zapłaty: 4.00 zł'],
      ['Wybór strefy zmienia cenę', (app) => app.pick('strefa', 'Strefa A+B').text('cena') === 'Do zapłaty: 7.00 zł' && app.pick('strefa', 'Strefa B').text('cena') === 'Do zapłaty: 5.00 zł'],
      ['Zniżka działa od razu', (app) => app.pick('strefa', 2).toggle('ulgowy', true).text('cena') === 'Do zapłaty: 3.50 zł' && app.toggle('ulgowy', false).text('cena') === 'Do zapłaty: 7.00 zł'],
    ],
  },
  // --- listy ---
  {
    id: 'android-listview', category: 'android-lists', level: 'ŚREDNI', title: 'Lista zakupów', main: MAIN,
    task: 'Układ ma pole produkt, przycisk dodaj i ListView lista.\n• Przycisk dopisuje produkt na koniec listy i czyści pole. Pusty tekst i same spacje nie trafiają na listę.\n• Przytrzymanie wiersza usuwa produkt.\n• TextView ile pokazuje „Produktów: 2”. Na początku „Produktów: 0”.',
    hint: 'ArrayAdapter(this, android.R.layout.simple_list_item_1, produkty) łączy listę z widokiem. Po zmianie wywołaj notifyDataSetChanged().', strongHint: 'lista.setOnItemLongClickListener { _, _, pozycja, _ -> produkty.removeAt(pozycja); odswiez(); true }',
    code: START, files: { [LAYOUT]: stack(v('EditText', 'produkt', M, 'android:hint="Nazwa produktu"', 'android:inputType="text"'), v('Button', 'dodaj', M, 'android:text="Dodaj"'), v('TextView', 'ile', W, 'android:text="Produktów: 0"'), v('ListView', 'lista', 'android:layout_width="match_parent"\n    android:layout_height="match_parent"')) },
    solution: code(activity(widget('ArrayAdapter', 'Button', 'EditText', 'ListView', 'TextView'), `private val produkty = mutableListOf<String>()\nprivate lateinit var adapter: ArrayAdapter<String>\n\n${onCreate('adapter = ArrayAdapter(this, android.R.layout.simple_list_item_1, produkty)\nval lista = findViewById<ListView>(R.id.lista)\nlista.adapter = adapter\nlista.setOnItemLongClickListener { _, _, pozycja, _ ->\n    produkty.removeAt(pozycja)\n    odswiez()\n    true\n}\nval pole = findViewById<EditText>(R.id.produkt)\nfindViewById<Button>(R.id.dodaj).setOnClickListener {\n    val nazwa = pole.text.toString().trim()\n    if (nazwa.isNotEmpty()) {\n        produkty.add(nazwa)\n        pole.setText("")\n        odswiez()\n    }\n}')}\n\nprivate fun odswiez() {\n    adapter.notifyDataSetChanged()\n    findViewById<TextView>(R.id.ile).text = "Produktów: \${produkty.size}"\n}`)),
    appChecks: [
      ['Produkty trafiają na listę', (app) => app.write('produkt', 'Chleb').click('dodaj').write('produkt', 'Mleko').click('dodaj').items('lista').join() === 'Chleb,Mleko'],
      ['Pole czyści się po dodaniu', (app) => app.write('produkt', 'Chleb').click('dodaj').text('produkt') === ''],
      ['Puste teksty są pomijane', (app) => app.click('dodaj').write('produkt', '   ').click('dodaj').items('lista').length === 0],
      ['Licznik produktów', (app) => app.text('ile') === 'Produktów: 0' && app.write('produkt', 'Ser').click('dodaj').text('ile') === 'Produktów: 1'],
      ['Przytrzymanie usuwa wiersz', (app) => app.write('produkt', 'A').click('dodaj').write('produkt', 'B').click('dodaj').holdRow('lista', 0).items('lista').join() === 'B' && app.text('ile') === 'Produktów: 1'],
    ],
  },
  {
    id: 'android-recycler', category: 'android-lists', level: 'TRUDNY', title: 'Filmy w RecyclerView', main: `${SOURCE}FilmAdapter.kt`, open: [`${SOURCE}FilmAdapter.kt`, MAIN, `${RES}layout/wiersz_filmu.xml`],
    task: 'Klasa Film, układ wiersza i MainActivity są gotowe. Napisz adapter w FilmAdapter.kt:\n• Wiersz pokazuje tytuł w widoku tytul, a w widoku info rok i ocenę, np. „1999, ocena 8.7”.\n• Kliknięcie wiersza wywołuje funkcję poKliknieciu z wybranym filmem.\n• Filmy z oceną co najmniej 8.5 mają tytuł w kolorze #2E7D32, a pozostałe w czarnym.',
    hint: 'Wiersz tworzysz z pliku wiersz_filmu.xml przez LayoutInflater w onCreateViewHolder.', strongHint: 'Kolor ustaw w obu przypadkach, także czarny, bo wiersze są używane ponownie.',
    code: 'package com.example.aplikacja\n\nimport android.view.View\nimport android.view.ViewGroup\nimport androidx.recyclerview.widget.RecyclerView\n\nclass FilmAdapter(\n    private val filmy: List<Film>,\n    private val poKliknieciu: (Film) -> Unit\n) : RecyclerView.Adapter<FilmAdapter.Wiersz>() {\n\n    class Wiersz(widok: View) : RecyclerView.ViewHolder(widok)\n\n    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): Wiersz {\n        TODO("Utwórz wiersz z pliku wiersz_filmu.xml")\n    }\n\n    override fun onBindViewHolder(holder: Wiersz, position: Int) {\n        TODO("Wpisz dane filmu")\n    }\n\n    override fun getItemCount(): Int = 0\n}\n',
    files: {
      [LAYOUT]: linear(`${v('TextView', 'wybrany', M, 'android:padding="16dp"', 'android:text="Wybierz film"', 'android:textSize="20sp"')}\n\n${v('androidx.recyclerview.widget.RecyclerView', 'lista', 'android:layout_width="match_parent"\n    android:layout_height="match_parent"')}`, 'android:orientation="vertical"'),
      [`${SOURCE}Film.kt`]: 'package com.example.aplikacja\n\ndata class Film(val tytul: String, val rok: Int, val ocena: Double)\n',
      [MAIN]: activity(['android.widget.TextView', 'androidx.recyclerview.widget.LinearLayoutManager', 'androidx.recyclerview.widget.RecyclerView'], onCreate('val filmy = listOf(\n    Film("Matrix", 1999, 8.7),\n    Film("Shrek", 2001, 7.9),\n    Film("Incepcja", 2010, 8.8)\n)\nval lista = findViewById<RecyclerView>(R.id.lista)\nlista.layoutManager = LinearLayoutManager(this)\nlista.adapter = FilmAdapter(filmy) { film ->\n    findViewById<TextView>(R.id.wybrany).text = "Wybrano: ${film.tytul}"\n}')),
      [`${RES}layout/wiersz_filmu.xml`]: row(`<LinearLayout ${NS}\n    android:layout_width="match_parent"\n    android:layout_height="wrap_content"\n    android:orientation="vertical"\n    android:padding="16dp">\n\n    <TextView\n        android:id="@+id/tytul"\n        android:layout_width="match_parent"\n        android:layout_height="wrap_content"\n        android:textSize="20sp" />\n\n    <TextView\n        android:id="@+id/info"\n        android:layout_width="match_parent"\n        android:layout_height="wrap_content" />\n\n</LinearLayout>`),
    },
    solution: { [`${SOURCE}FilmAdapter.kt`]: 'package com.example.aplikacja\n\nimport android.graphics.Color\nimport android.view.LayoutInflater\nimport android.view.View\nimport android.view.ViewGroup\nimport android.widget.TextView\nimport androidx.recyclerview.widget.RecyclerView\n\nclass FilmAdapter(\n    private val filmy: List<Film>,\n    private val poKliknieciu: (Film) -> Unit\n) : RecyclerView.Adapter<FilmAdapter.Wiersz>() {\n\n    class Wiersz(widok: View) : RecyclerView.ViewHolder(widok) {\n        val tytul: TextView = widok.findViewById(R.id.tytul)\n        val info: TextView = widok.findViewById(R.id.info)\n    }\n\n    override fun onCreateViewHolder(parent: ViewGroup, viewType: Int): Wiersz {\n        val widok = LayoutInflater.from(parent.context).inflate(R.layout.wiersz_filmu, parent, false)\n        return Wiersz(widok)\n    }\n\n    override fun onBindViewHolder(holder: Wiersz, position: Int) {\n        val film = filmy[position]\n        holder.tytul.text = film.tytul\n        holder.info.text = "${film.rok}, ocena ${film.ocena}"\n        holder.tytul.setTextColor(if (film.ocena >= 8.5) Color.parseColor("#2E7D32") else Color.BLACK)\n        holder.itemView.setOnClickListener { poKliknieciu(film) }\n    }\n\n    override fun getItemCount(): Int = filmy.size\n}\n' },
    appChecks: [
      ['Lista pokazuje trzy filmy', (app) => app.items('lista').length === 3 && app.items('lista')[1].startsWith('Shrek')],
      ['Rok i ocena w drugim wierszu', (app) => app.items('lista')[0] === 'Matrix 1999, ocena 8.7'],
      ['Kliknięcie wybiera film', (app) => app.row('lista', 2).text('wybrany') === 'Wybrano: Incepcja'],
      ['Wysokie oceny na zielono, pozostałe na czarno', (app) => { const colors = app.find('lista').n.children.map((line) => (line.n.children[0].n.textColor & 0xffffff).toString(16).padStart(6, '0')); return colors.join() === '2e7d32,000000,2e7d32' }],
    ],
  },
  // --- ekrany i dane ---
  {
    id: 'android-two-screens', category: 'android-screens', level: 'ŚREDNI', title: 'Drugi ekran', main: MAIN, open: [MAIN, `${SOURCE}SzczegolyActivity.kt`, `${RES}layout/activity_szczegoly.xml`],
    task: 'Pierwszy ekran ma pola imie i wiek oraz przycisk dalej. Drugi ekran (SzczegolyActivity) ma TextView opis i przycisk wroc.\n• „Dalej” otwiera drugi ekran i przekazuje mu dane.\n• opis pokazuje „Ola, 17 lat, niepełnoletni” albo „Jan, 20 lat, pełnoletni”.\n• Gdy wiek nie jest liczbą, drugi ekran się nie otwiera, a Toast pokazuje „Podaj wiek”.\n• „Wróć” zamyka drugi ekran.',
    hint: 'Dane przekazuje intent.putExtra, a odbiera getStringExtra i getIntExtra.', strongHint: 'W drugim ekranie: val wiek = intent.getIntExtra("wiek", 0). Ekran zamyka finish().',
    code: START, files: { [MANIFEST]: manifest(['SzczegolyActivity']), [LAYOUT]: stack(v('EditText', 'imie', M, 'android:hint="Imię"', 'android:inputType="textPersonName"'), v('EditText', 'wiek', M, 'android:hint="Wiek"', 'android:inputType="number"'), v('Button', 'dalej', M, 'android:text="Dalej"')), [`${SOURCE}SzczegolyActivity.kt`]: activity([], onCreate('', 'activity_szczegoly'), { name: 'SzczegolyActivity' }), [`${RES}layout/activity_szczegoly.xml`]: stack(v('TextView', 'opis', M, 'android:textSize="22sp"'), v('Button', 'wroc', W, 'android:text="Wróć"')).replace('.MainActivity', '.SzczegolyActivity') },
    solution: { [MAIN]: activity(['android.content.Intent', ...widget('Button', 'EditText', 'Toast')], onCreate('findViewById<Button>(R.id.dalej).setOnClickListener {\n    val wiek = findViewById<EditText>(R.id.wiek).text.toString().toIntOrNull()\n    if (wiek == null) {\n        Toast.makeText(this, "Podaj wiek", Toast.LENGTH_SHORT).show()\n        return@setOnClickListener\n    }\n    val intent = Intent(this, SzczegolyActivity::class.java)\n    intent.putExtra("imie", findViewById<EditText>(R.id.imie).text.toString())\n    intent.putExtra("wiek", wiek)\n    startActivity(intent)\n}')), [`${SOURCE}SzczegolyActivity.kt`]: activity(widget('Button', 'TextView'), onCreate('val imie = intent.getStringExtra("imie")\nval wiek = intent.getIntExtra("wiek", 0)\nval status = if (wiek >= 18) "pełnoletni" else "niepełnoletni"\nfindViewById<TextView>(R.id.opis).text = "$imie, $wiek lat, $status"\nfindViewById<Button>(R.id.wroc).setOnClickListener { finish() }', 'activity_szczegoly'), { name: 'SzczegolyActivity' }) },
    appChecks: [
      ['„Dalej” otwiera drugi ekran', (app) => app.write('imie', 'Ola').write('wiek', '17').click('dalej').screen() === 'SzczegolyActivity'],
      ['Opis osoby niepełnoletniej', (app) => app.write('imie', 'Ola').write('wiek', '17').click('dalej').text('opis') === 'Ola, 17 lat, niepełnoletni'],
      ['Opis osoby pełnoletniej', (app) => app.write('imie', 'Jan').write('wiek', '20').click('dalej').text('opis') === 'Jan, 20 lat, pełnoletni'],
      ['Bez wieku pokazuje się Toast', (app) => app.write('imie', 'Ola').click('dalej').toast() === 'Podaj wiek' && app.screen() === 'MainActivity'],
      ['„Wróć” zamyka drugi ekran', (app) => app.write('imie', 'Ola').write('wiek', '17').click('dalej').click('wroc').screen() === 'MainActivity'],
    ],
  },
  {
    id: 'android-prefs', category: 'android-screens', level: 'ŚREDNI', title: 'Notatka, która zostaje', main: MAIN,
    task: 'Układ ma pole notatka, przyciski zapisz i usun oraz TextView stan.\n• „Zapisz” zachowuje treść w SharedPreferences, a stan pokazuje „Zapisano”.\n• Po ponownym uruchomieniu aplikacji pole ma zapisaną treść.\n• „Usuń” najpierw pyta w oknie AlertDialog z tytułem „Usunąć notatkę?” i przyciskami „Tak” i „Nie”. „Tak” czyści pole i usuwa zapis, a „Nie” niczego nie zmienia.',
    hint: 'Zapis: prefs.edit().putString("tresc", tekst).apply(). Odczyt: prefs.getString("tresc", "").', strongHint: 'AlertDialog.Builder(this).setTitle(…).setPositiveButton("Tak") { _, _ -> … }.setNegativeButton("Nie", null).show()',
    code: START, files: { [LAYOUT]: stack(v('EditText', 'notatka', M, 'android:gravity="top|start"', 'android:hint="Treść notatki"', 'android:inputType="textMultiLine"', 'android:minLines="4"'), v('Button', 'zapisz', M, 'android:text="Zapisz"'), v('Button', 'usun', M, 'android:text="Usuń"'), v('TextView', 'stan', M)) },
    solution: code(activity(['android.content.Context', 'androidx.appcompat.app.AlertDialog', ...widget('Button', 'EditText', 'TextView')], onCreate('val prefs = getSharedPreferences("notatki", Context.MODE_PRIVATE)\nval notatka = findViewById<EditText>(R.id.notatka)\nnotatka.setText(prefs.getString("tresc", ""))\n\nfindViewById<Button>(R.id.zapisz).setOnClickListener {\n    prefs.edit().putString("tresc", notatka.text.toString()).apply()\n    findViewById<TextView>(R.id.stan).text = "Zapisano"\n}\nfindViewById<Button>(R.id.usun).setOnClickListener {\n    AlertDialog.Builder(this)\n        .setTitle("Usunąć notatkę?")\n        .setPositiveButton("Tak") { _, _ ->\n            prefs.edit().remove("tresc").apply()\n            notatka.setText("")\n        }\n        .setNegativeButton("Nie", null)\n        .show()\n}'))),
    appChecks: [
      ['„Zapisz” pokazuje „Zapisano”', (app) => app.write('notatka', 'Kupić mleko').click('zapisz').text('stan') === 'Zapisano'],
      ['Notatka wraca po ponownym uruchomieniu', (app) => app.write('notatka', 'Kupić mleko').click('zapisz').restart().text('notatka') === 'Kupić mleko'],
      ['„Usuń” pyta o potwierdzenie', (app) => { app.write('notatka', 'A').click('zapisz').click('usun'); const box = app.dialog(); return box?.title === 'Usunąć notatkę?' && box.buttons.join() === 'Tak,Nie' }],
      ['„Nie” zostawia notatkę', (app) => app.write('notatka', 'A').click('zapisz').click('usun').answer('Nie').restart().text('notatka') === 'A'],
      ['„Tak” usuwa notatkę na stałe', (app) => { app.write('notatka', 'A').click('zapisz').click('usun').answer('Tak'); return app.text('notatka') === '' && app.restart().text('notatka') === '' }],
    ],
  },
  {
    id: 'android-menu', category: 'android-screens', level: 'ŚREDNI', title: 'Menu i obrót ekranu', main: MAIN, open: [MAIN, `${RES}menu/menu_glowne.xml`],
    task: 'Menu jest w res/menu/menu_glowne.xml: „Dodaj punkt” (dodaj) i „Wyczyść” (wyczysc).\n• Pokaż je w pasku aplikacji. „Dodaj punkt” zwiększa wynik o 1, „Wyczyść” ustawia 0.\n• TextView wynik pokazuje „Punkty: 3”.\n• Wynik nie może zniknąć po obróceniu telefonu.',
    hint: 'Menu tworzy onCreateOptionsMenu, a wybór obsługuje onOptionsItemSelected. Stan zapisuje onSaveInstanceState.', strongHint: 'menuInflater.inflate(R.menu.menu_glowne, menu); return true. W onCreate: punkty = savedInstanceState?.getInt("punkty") ?: 0.',
    code: START, files: { [`${RES}menu/menu_glowne.xml`]: `<?xml version="1.0" encoding="utf-8"?>\n<menu ${NS}>\n    <item\n        android:id="@+id/dodaj"\n        android:title="Dodaj punkt" />\n    <item\n        android:id="@+id/wyczysc"\n        android:title="Wyczyść" />\n</menu>\n`, [LAYOUT]: stack(v('TextView', 'wynik', M, 'android:text="Punkty: 0"', 'android:textSize="32sp"')) },
    solution: code(activity(['android.view.Menu', 'android.view.MenuItem', 'android.widget.TextView'], `private var punkty = 0\n\n${onCreate('punkty = savedInstanceState?.getInt("punkty") ?: 0\npokaz()')}\n\noverride fun onCreateOptionsMenu(menu: Menu): Boolean {\n    menuInflater.inflate(R.menu.menu_glowne, menu)\n    return true\n}\n\noverride fun onOptionsItemSelected(item: MenuItem): Boolean {\n    when (item.itemId) {\n        R.id.dodaj -> punkty++\n        R.id.wyczysc -> punkty = 0\n        else -> return super.onOptionsItemSelected(item)\n    }\n    pokaz()\n    return true\n}\n\noverride fun onSaveInstanceState(outState: Bundle) {\n    super.onSaveInstanceState(outState)\n    outState.putInt("punkty", punkty)\n}\n\nprivate fun pokaz() {\n    findViewById<TextView>(R.id.wynik).text = "Punkty: $punkty"\n}`)),
    appChecks: [
      ['Menu ma dwie pozycje', (app) => app.menu().join() === 'Dodaj punkt,Wyczyść'],
      ['„Dodaj punkt” zwiększa wynik', (app) => app.choose('Dodaj punkt').choose('Dodaj punkt').text('wynik') === 'Punkty: 2'],
      ['„Wyczyść” zeruje wynik', (app) => app.choose('Dodaj punkt').choose('Wyczyść').text('wynik') === 'Punkty: 0'],
      ['Obrót telefonu nie kasuje wyniku', (app) => { app.choose('Dodaj punkt').choose('Dodaj punkt').choose('Dodaj punkt').rotate(); return app.text('wynik') === 'Punkty: 3' && app.choose('Dodaj punkt').text('wynik') === 'Punkty: 4' }],
    ],
  },
  // --- czas ---
  {
    id: 'android-timer', category: 'android-time', level: 'ŚREDNI', title: 'Minutnik', main: MAIN,
    task: 'Pole sekundy przyjmuje liczbę, przycisk start rozpoczyna odliczanie, TextView zegar pokazuje pozostałe sekundy.\n• Po kliknięciu z wartością 3 zegar pokazuje kolejno „3”, „2”, „1”, a na końcu „Koniec!”.\n• W trakcie odliczania przycisk start jest wyłączony, po zakończeniu znów działa.\n• Pusta lub zerowa liczba niczego nie uruchamia.',
    hint: 'Użyj CountDownTimer albo korutyny z delay(1000).', strongHint: 'lifecycleScope.launch { for (i in ile downTo 1) { zegar.text = "$i"; delay(1000) }; zegar.text = "Koniec!" }',
    code: START, files: { [LAYOUT]: stack(v('EditText', 'sekundy', M, 'android:hint="Liczba sekund"', 'android:inputType="number"'), v('Button', 'start', M, 'android:text="Start"'), v('TextView', 'zegar', M, 'android:gravity="center"', 'android:textSize="64sp"')) },
    solution: code(activity(['androidx.lifecycle.lifecycleScope', 'kotlinx.coroutines.delay', 'kotlinx.coroutines.launch', ...widget('Button', 'EditText', 'TextView')], onCreate('val zegar = findViewById<TextView>(R.id.zegar)\nval start = findViewById<Button>(R.id.start)\nstart.setOnClickListener {\n    val ile = findViewById<EditText>(R.id.sekundy).text.toString().toIntOrNull() ?: 0\n    if (ile > 0) {\n        lifecycleScope.launch {\n            start.isEnabled = false\n            for (sekunda in ile downTo 1) {\n                zegar.text = sekunda.toString()\n                delay(1000)\n            }\n            zegar.text = "Koniec!"\n            start.isEnabled = true\n        }\n    }\n}'))),
    appChecks: [
      ['Zegar zaczyna od podanej liczby', (app) => app.write('sekundy', '3').click('start').wait(200).text('zegar') === '3' || `Zegar: „${app.text('zegar')}”`],
      ['Co sekundę zmniejsza wartość', (app) => { app.write('sekundy', '3').click('start').wait(1500); const second = app.text('zegar'); app.wait(1000); return second === '2' && app.text('zegar') === '1' }],
      ['Na końcu pokazuje „Koniec!”', (app) => app.write('sekundy', '3').click('start').wait(3600).text('zegar') === 'Koniec!'],
      ['Przycisk jest wyłączony w trakcie', (app) => { app.write('sekundy', '2').click('start').wait(500); const busy = !app.enabled('start'); app.wait(2500); return busy && app.enabled('start') }],
      ['Zero i puste pole niczego nie uruchamiają', (app) => { app.click('start').wait(1500); const empty = app.text('zegar'); app.write('sekundy', '0').click('start').wait(1500); return empty === '' && app.text('zegar') === '' }],
    ],
  },
  {
    id: 'android-slides', category: 'android-time', level: 'ŚREDNI', title: 'Slajdy', main: MAIN,
    task: 'Lista cytaty jest w kodzie. Przycisk start uruchamia pokaz: TextView slajd co 2 sekundy pokazuje następny tekst, a po ostatnim wraca do pierwszego.\n• Pierwszy tekst pojawia się od razu po kliknięciu start.\n• Przycisk stop zatrzymuje pokaz na bieżącym tekście.\n• Ponowne start wznawia pokaz od następnego tekstu i nie przyspiesza go, nawet po kilku kliknięciach.',
    hint: 'Zapamiętaj uruchomioną korutynę (Job) albo Runnable, żeby można było ją zatrzymać.', strongHint: 'Przed nowym launch wywołaj praca?.cancel(). Numer slajdu trzymaj w polu klasy.',
    code: activity([], `private val cytaty = listOf("Ucz się codziennie", "Pisz testy", "Czytaj dokumentację")\n\n${onCreate()}`), files: { [LAYOUT]: stack(v('TextView', 'slajd', 'android:layout_width="match_parent"\n    android:layout_height="200dp"', 'android:gravity="center"', 'android:textSize="26sp"'), v('Button', 'start', M, 'android:text="Start"'), v('Button', 'stop', M, 'android:text="Stop"')) },
    solution: code(activity(['androidx.lifecycle.lifecycleScope', 'kotlinx.coroutines.Job', 'kotlinx.coroutines.delay', 'kotlinx.coroutines.launch', ...widget('Button', 'TextView')], `private val cytaty = listOf("Ucz się codziennie", "Pisz testy", "Czytaj dokumentację")\nprivate var numer = 0\nprivate var praca: Job? = null\n\n${onCreate('findViewById<Button>(R.id.start).setOnClickListener {\n    praca?.cancel()\n    praca = lifecycleScope.launch {\n        while (true) {\n            findViewById<TextView>(R.id.slajd).text = cytaty[numer]\n            numer = (numer + 1) % cytaty.size\n            delay(2000)\n        }\n    }\n}\nfindViewById<Button>(R.id.stop).setOnClickListener { praca?.cancel() }')}`)),
    appChecks: [
      ['Pierwszy tekst od razu', (app) => app.click('start').wait(50).text('slajd') === 'Ucz się codziennie'],
      ['Zmiana co 2 sekundy i powrót na początek', (app) => { app.click('start').wait(2100); const second = app.text('slajd'); app.wait(2000); const third = app.text('slajd'); app.wait(2000); return second === 'Pisz testy' && third === 'Czytaj dokumentację' && app.text('slajd') === 'Ucz się codziennie' }],
      ['„Stop” zatrzymuje pokaz', (app) => app.click('start').wait(500).click('stop').wait(9000).text('slajd') === 'Ucz się codziennie'],
      ['Ponowne „Start” idzie dalej i nie przyspiesza', (app) => { app.click('start').wait(500).click('stop').click('start').wait(50); const next = app.text('slajd'); app.click('stop').click('start').wait(1900); return next === 'Pisz testy' && app.text('slajd') === 'Czytaj dokumentację' }],
    ],
  },
]
export const androidTasks = [...own, ...androidExtraTasks, ...androidExamTasks]
