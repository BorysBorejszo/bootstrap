// Zadania Android: szukanie błędów i projekt w krokach. Warunki obsługują uruchomioną aplikację (harness.js).
import { LAYOUT, MAIN, SOURCE, STRINGS, activity, linear, manifest, onCreate, strings } from './studio/project.js'
import { MANIFEST, RES } from './studio/resources.js'
import { change, projectSteps } from '../steps.js'

const W = 'android:layout_width="wrap_content"\n    android:layout_height="wrap_content"'
const M = 'android:layout_width="match_parent"\n    android:layout_height="wrap_content"'
const v = (tag, id, size, ...rest) => `<${tag}${id ? `\n    android:id="@+id/${id}"` : ''}\n    ${size}${rest.map((entry) => `\n    ${entry}`).join('')} />`
const stack = (...views) => linear(views.join('\n\n'))
const widget = (...names) => names.map((name) => `android.widget.${name}`)
const LIST = 'android:layout_width="match_parent"\n    android:layout_height="match_parent"'

const AVERAGE = activity(widget('Button', 'EditText', 'TextView'), onCreate(`val wynik = findViewById<TextView>(R.id.wynik)
findViewById<Button>(R.id.oblicz).setOnClickListener {
    val a = findViewById<EditText>(R.id.pierwsza).text.toString().toInt()
    val b = findViewById<EditText>(R.id.druga).text.toString().toInt()
    val srednia = (a + b) / 2
    wynik.text = "Średnia: $srednia"
}`))
const START_CRASH = activity(widget('Button', 'TextView'), `private val napis = findViewById<TextView>(R.id.napis)
private var swieci = false

${onCreate(`findViewById<Button>(R.id.przelacz).setOnClickListener {
    swieci = true
    napis.text = if (swieci) "Lampa świeci" else "Lampa zgaszona"
}`)}`)
const CART = activity(widget('ArrayAdapter', 'Button', 'EditText', 'ListView', 'TextView'), `private val zadania = mutableListOf<String>()
private lateinit var adapter: ArrayAdapter<String>

${onCreate(`adapter = ArrayAdapter(this, android.R.layout.simple_list_item_1, zadania.toMutableList())
findViewById<ListView>(R.id.lista).adapter = adapter
val pole = findViewById<EditText>(R.id.zadanie)
findViewById<Button>(R.id.dodaj).setOnClickListener {
    findViewById<TextView>(R.id.ile).text = "Zadań: \${zadania.size}"
    zadania.add(pole.text.toString())
    pole.setText("")
}`)}`)
const SEND = activity(['android.content.Intent', ...widget('Button', 'EditText')], onCreate(`findViewById<Button>(R.id.dalej).setOnClickListener {
    val intent = Intent(this, WynikActivity::class.java)
    intent.putExtra("imie", findViewById<EditText>(R.id.imie).text.toString())
    intent.putExtra("punkty", findViewById<EditText>(R.id.punkty).text.toString())
    startActivity(intent)
}`))
const RECEIVE = activity(widget('TextView'), onCreate(`val imie = intent.getStringExtra("imię")
val punkty = intent.getIntExtra("punkty", 0)
val ocena = if (punkty > 50) "zdane" else "niezdane"
findViewById<TextView>(R.id.wynik).text = "$imie: $punkty pkt, $ocena"`, 'activity_wynik'), { name: 'WynikActivity' })
const RESULT = `${SOURCE}WynikActivity.kt`

const bugs = [
  {
    id: 'android-bug-average', level: 'ŁATWY', title: 'Średnia bez połówek', main: MAIN,
    task: 'ZGŁOSZENIE: „Z ocen 4 i 5 aplikacja liczy średnią 4 zamiast 4.5. A gdy zostawię puste pole, cała się zamyka”.\nPopraw MainActivity. Wynik pokazuj jako „Średnia: 4.5”. Gdy któreś pole nie zawiera liczby, pokaż „Podaj dwie oceny”.',
    hint: 'Dzielenie dwóch liczb całkowitych daje liczbę całkowitą. Przyczynę zamknięcia znajdziesz w panelu Logcat.',
    strongHint: 'Użyj toIntOrNull() i sprawdź null. Średnia: (a + b) / 2.0.',
    code: AVERAGE, files: { [LAYOUT]: stack(v('EditText', 'pierwsza', M, 'android:hint="Pierwsza ocena"', 'android:inputType="number"'), v('EditText', 'druga', M, 'android:hint="Druga ocena"', 'android:inputType="number"'), v('Button', 'oblicz', M, 'android:text="Oblicz"'), v('TextView', 'wynik', M, 'android:textSize="22sp"')) },
    solution: { [MAIN]: change(AVERAGE, [['R.id.pierwsza).text.toString().toInt()', 'R.id.pierwsza).text.toString().toIntOrNull()'], ['R.id.druga).text.toString().toInt()', 'R.id.druga).text.toString().toIntOrNull()'], ['            val srednia = (a + b) / 2\n            wynik.text = "Średnia: $srednia"\n', '            if (a == null || b == null) {\n                wynik.text = "Podaj dwie oceny"\n            } else {\n                val srednia = (a + b) / 2.0\n                wynik.text = "Średnia: $srednia"\n            }\n']]) },
    appChecks: [
      ['Średnia z 4 i 5 to 4.5', (app) => app.write('pierwsza', '4').write('druga', '5').click('oblicz').text('wynik') === 'Średnia: 4.5'],
      ['Średnia z 3 i 5 to 4', (app) => /^Średnia: 4(\.0)?$/.test(app.write('pierwsza', '3').write('druga', '5').click('oblicz').text('wynik'))],
      ['Puste pole pokazuje „Podaj dwie oceny”', (app) => app.write('pierwsza', '3').click('oblicz').text('wynik') === 'Podaj dwie oceny'],
    ],
  },
  {
    id: 'android-bug-start', level: 'ŚREDNI', title: 'Aplikacja zamyka się przy starcie', main: MAIN,
    task: 'ZGŁOSZENIE: „Aplikacja zamyka się od razu po uruchomieniu. Wcześniej, w starszej wersji, dało się zapalić lampę, ale nie dało się jej zgasić”.\nPopraw oba błędy. Pierwsze kliknięcie ma pokazać „Lampa świeci”, drugie „Lampa zgaszona” i tak na zmianę.',
    hint: 'Pola klasy powstają przed wywołaniem onCreate. Czy układ jest już wtedy wczytany?',
    strongHint: 'Napis pobierz w onCreate, po setContentView, np. przez lateinit var. Stan odwracaj: swieci = !swieci.',
    code: START_CRASH, files: { [LAYOUT]: stack(v('TextView', 'napis', M, 'android:text="Lampa zgaszona"', 'android:textSize="26sp"'), v('Button', 'przelacz', M, 'android:text="Przełącz"')) },
    solution: { [MAIN]: change(START_CRASH, [['private val napis = findViewById<TextView>(R.id.napis)', 'private lateinit var napis: TextView'], ['        findViewById<Button>(R.id.przelacz)', '        napis = findViewById(R.id.napis)\n        findViewById<Button>(R.id.przelacz)'], ['swieci = true', 'swieci = !swieci']]) },
    appChecks: [
      ['Aplikacja się uruchamia', (app) => app.text('napis') === 'Lampa zgaszona'],
      ['Pierwsze kliknięcie zapala lampę', (app) => app.click('przelacz').text('napis') === 'Lampa świeci'],
      ['Drugie kliknięcie gasi lampę', (app) => app.click('przelacz').click('przelacz').text('napis') === 'Lampa zgaszona'],
      ['Trzecie kliknięcie znowu ją zapala', (app) => app.click('przelacz').click('przelacz').click('przelacz').text('napis') === 'Lampa świeci'],
    ],
  },
  {
    id: 'android-bug-adapter', level: 'ŚREDNI', title: 'Lista pozostaje pusta', main: MAIN,
    task: 'ZGŁOSZENIE: „Dodaję zadania, a lista jest cały czas pusta. Licznik się zmienia, ale zawsze pokazuje o jedno za mało”.\nZnajdź przyczyny i popraw MainActivity.',
    hint: 'Sprawdź, jaką listę dostaje adapter i skąd ma wiedzieć, że coś się w niej zmieniło.',
    strongHint: 'Przekaż adapterowi listę zadania, a nie jej kopię. Po add() wywołaj adapter.notifyDataSetChanged(), a licznik ustaw na końcu.',
    code: CART, files: { [LAYOUT]: stack(v('EditText', 'zadanie', M, 'android:hint="Zadanie"', 'android:inputType="text"'), v('Button', 'dodaj', M, 'android:text="Dodaj"'), v('TextView', 'ile', W, 'android:text="Zadań: 0"'), v('ListView', 'lista', LIST)) },
    solution: { [MAIN]: change(CART, [['zadania.toMutableList()', 'zadania'], ['            findViewById<TextView>(R.id.ile).text = "Zadań: ${zadania.size}"\n            zadania.add(pole.text.toString())\n', '            zadania.add(pole.text.toString())\n            adapter.notifyDataSetChanged()\n            findViewById<TextView>(R.id.ile).text = "Zadań: ${zadania.size}"\n']]) },
    appChecks: [
      ['Dodane zadanie widać na liście', (app) => app.write('zadanie', 'Matematyka').click('dodaj').items('lista').join() === 'Matematyka'],
      ['Kolejne zadania trafiają na koniec', (app) => app.write('zadanie', 'A').click('dodaj').write('zadanie', 'B').click('dodaj').items('lista').join() === 'A,B'],
      ['Licznik zgadza się z listą', (app) => app.write('zadanie', 'A').click('dodaj').text('ile') === 'Zadań: 1' && app.write('zadanie', 'B').click('dodaj').text('ile') === 'Zadań: 2'],
    ],
  },
  {
    id: 'android-bug-intent', level: 'TRUDNY', title: 'Drugi ekran gubi dane', main: MAIN, open: [MAIN, RESULT],
    task: 'ZGŁOSZENIE: „Wpisuję Ola i 80 punktów, a drugi ekran pokazuje »null: 0 pkt, niezdane«. Poza tym próg to 50 punktów, więc ktoś, kto ma dokładnie 50, powinien zdać”.\nBłędy są w dwóch plikach. Dla pustego pola punktów przekaż 0.',
    hint: 'Porównaj nazwy danych po obu stronach. Typ odczytu musi pasować do typu, który zapisano przez putExtra.',
    strongHint: 'Zamień tekst na liczbę przez toIntOrNull() ?: 0 jeszcze przed putExtra. Nazwa „imie” ma być taka sama w obu plikach, a warunek to punkty >= 50.',
    code: SEND, files: { [MANIFEST]: manifest(['WynikActivity']), [LAYOUT]: stack(v('EditText', 'imie', M, 'android:hint="Imię"', 'android:inputType="textPersonName"'), v('EditText', 'punkty', M, 'android:hint="Punkty"', 'android:inputType="number"'), v('Button', 'dalej', M, 'android:text="Dalej"')), [RESULT]: RECEIVE, [`${RES}layout/activity_wynik.xml`]: stack(v('TextView', 'wynik', M, 'android:textSize="22sp"')).replace('.MainActivity', '.WynikActivity') },
    solution: { [MAIN]: change(SEND, [['intent.putExtra("punkty", findViewById<EditText>(R.id.punkty).text.toString())', 'intent.putExtra("punkty", findViewById<EditText>(R.id.punkty).text.toString().toIntOrNull() ?: 0)']]), [RESULT]: change(RECEIVE, [['"imię"', '"imie"'], ['punkty > 50', 'punkty >= 50']]) },
    appChecks: [
      ['Ola z 80 punktami: „Ola: 80 pkt, zdane”', (app) => app.write('imie', 'Ola').write('punkty', '80').click('dalej').text('wynik') === 'Ola: 80 pkt, zdane'],
      ['50 punktów wystarcza, a 49 nie', (app) => app.write('imie', 'Jan').write('punkty', '50').click('dalej').text('wynik') === 'Jan: 50 pkt, zdane' && app.back().write('punkty', '49').click('dalej').text('wynik') === 'Jan: 49 pkt, niezdane'],
      ['Puste pole oznacza 0 punktów', (app) => app.write('imie', 'Ewa').click('dalej').text('wynik') === 'Ewa: 0 pkt, niezdane'],
    ],
  },
]

const FIELDS = [v('EditText', 'opis', M, 'android:hint="Na co?"', 'android:inputType="text"'), v('EditText', 'kwota', M, 'android:hint="Kwota"', 'android:inputType="numberDecimal"'), v('Button', 'dodaj', M, 'android:text="Dodaj"'), v('TextView', 'suma', M, 'android:text="Razem: 0.00 zł"', 'android:textSize="22sp"'), v('ListView', 'lista', LIST)]
const CATEGORY = v('Spinner', 'kategoria', M, 'android:contentDescription="Kategoria"', 'android:entries="@array/kategorie"', 'android:minHeight="48dp"')
const FILTER = v('Spinner', 'filtr', M, 'android:contentDescription="Filtr"', 'android:entries="@array/filtry"', 'android:minHeight="48dp"')
const KINDS = ['jedzenie', 'dom', 'rozrywka']
const DATA = `${SOURCE}Wydatek.kt`
const spend = (app, text, amount, kind) => { app.write('opis', text).write('kwota', amount); if (kind) app.pick('kategoria', kind); return app.click('dodaj') }
const three = (app) => { spend(app, 'Chleb', '4.50', 'jedzenie'); spend(app, 'Lampa', '89', 'dom'); spend(app, 'Kino', '25.5', 'rozrywka'); return app }

const project = projectSteps({ [LAYOUT]: linear(''), [MAIN]: activity([], onCreate()) }, [
  {
    id: 'android-project-layout', title: 'Wygląd ekranu', main: LAYOUT,
    task: 'Budujesz aplikację do zapisywania wydatków. Zacznij od ekranu w pionowym LinearLayout:\n• EditText opis z podpowiedzią „Na co?”.\n• EditText kwota z podpowiedzią „Kwota” i klawiaturą do liczb z ułamkiem.\n• Button dodaj z tekstem „Dodaj”.\n• TextView suma z tekstem „Razem: 0.00 zł”, 22sp.\n• ListView lista, która zajmuje resztę ekranu.',
    hint: 'Podpowiedź w polu to android:hint, a rodzaj klawiatury ustawia android:inputType.', strongHint: 'Kwota: android:inputType="numberDecimal". Lista: szerokość i wysokość match_parent.',
    edits: { [LAYOUT]: stack(...FIELDS) },
    appChecks: [
      ['Pola opis i kwota mają podpowiedzi', (app) => app.hint('opis') === 'Na co?' && app.hint('kwota') === 'Kwota'],
      ['Kwota przyjmuje liczby z ułamkiem', (app) => /numberDecimal/.test(app.find('kwota').n.node?.attrs.find((entry) => entry.name === 'android:inputType')?.value || '')],
      ['Przycisk „Dodaj” i suma 22sp', (app) => app.type('dodaj', 'Button') && app.text('dodaj') === 'Dodaj' && app.text('suma') === 'Razem: 0.00 zł' && app.state('suma').textSize === 22],
      ['Widoki stoją jeden pod drugim, a lista zajmuje resztę ekranu', (app) => app.type('lista', 'ListView') && app.box('opis').y < app.box('kwota').y && app.box('kwota').y < app.box('dodaj').y && app.box('dodaj').y < app.box('suma').y && app.box('suma').y < app.box('lista').y && app.box('lista').h > 200],
    ],
  },
  {
    id: 'android-project-add', title: 'Dodawanie wydatków', main: MAIN, open: [MAIN, DATA],
    task: 'W pliku Wydatek.kt jest gotowa klasa z opisem i kwotą. Dopisz działanie w MainActivity:\n• „Dodaj” tworzy Wydatek i dopisuje go do listy. Wiersz wygląda tak: „Chleb: 4.50 zł”.\n• suma pokazuje łączną kwotę, np. „Razem: 93.50 zł”.\n• Po dodaniu oba pola są puste.\nOdświeżanie ekranu umieść w osobnej funkcji odswiez(), przyda się w następnych krokach. Wpisane dane na razie zawsze będą poprawne.',
    hint: 'Adapter może przechowywać napisy. Tekst z dwoma miejscami po kropce daje "%.2f".format(kwota).', strongHint: 'W odswiez(): adapter.clear(), potem adapter.addAll(wydatki.map { it.toString() }), a suma to wydatki.sumOf { it.kwota }.',
    given: { [DATA]: 'package com.example.aplikacja\n\ndata class Wydatek(val opis: String, val kwota: Double) {\n    override fun toString(): String = "$opis: ${"%.2f".format(kwota)} zł"\n}\n' },
    edits: { [MAIN]: activity(widget('ArrayAdapter', 'Button', 'EditText', 'ListView', 'TextView'), `private val wydatki = mutableListOf<Wydatek>()
private lateinit var adapter: ArrayAdapter<String>

${onCreate(`adapter = ArrayAdapter(this, android.R.layout.simple_list_item_1)
findViewById<ListView>(R.id.lista).adapter = adapter
findViewById<Button>(R.id.dodaj).setOnClickListener { dodaj() }`)}

private fun dodaj() {
    val opis = findViewById<EditText>(R.id.opis)
    val kwota = findViewById<EditText>(R.id.kwota)
    wydatki.add(Wydatek(opis.text.toString(), kwota.text.toString().toDouble()))
    opis.setText("")
    kwota.setText("")
    odswiez()
}

private fun odswiez() {
    adapter.clear()
    adapter.addAll(wydatki.map { it.toString() })
    findViewById<TextView>(R.id.suma).text = "Razem: \${"%.2f".format(wydatki.sumOf { it.kwota })} zł"
}`) },
    appChecks: [
      ['Wydatek pojawia się na liście', (app) => spend(app, 'Chleb', '4.50').items('lista').join() === 'Chleb: 4.50 zł'],
      ['Kolejne wydatki trafiają pod spód', (app) => { spend(app, 'Chleb', '4.50'); return spend(app, 'Lampa', '89').items('lista').join('|') === 'Chleb: 4.50 zł|Lampa: 89.00 zł' }],
      ['Suma obejmuje wszystkie wydatki', (app) => { spend(app, 'Chleb', '4.50'); return spend(app, 'Lampa', '89').text('suma') === 'Razem: 93.50 zł' }],
      ['Po dodaniu pola są puste', (app) => { spend(app, 'Chleb', '4.50'); return app.text('opis') === '' && app.text('kwota') === '' && app.items('lista').length === 1 }],
    ],
  },
  {
    id: 'android-project-validate', title: 'Sprawdzanie danych', main: MAIN,
    task: 'Teraz pusta kwota zamyka aplikację. Zabezpiecz dodawanie:\n• Pusty opis (także same spacje) pokazuje Toast „Podaj opis”.\n• Kwota, która nie jest liczbą większą od zera, pokazuje Toast „Podaj poprawną kwotę”.\n• Opis zapisuj bez spacji na początku i na końcu.\n• Przy błędzie nic nie dodawaj i zostaw wpisany tekst.',
    hint: 'toDoubleOrNull() zwraca null zamiast zgłaszać wyjątek. Spacje z brzegów usuwa trim().', strongHint: 'val liczba = kwota.text.toString().toDoubleOrNull(); if (liczba == null || liczba <= 0) { Toast.makeText(…).show(); return }',
    edits: { [MAIN]: [['import android.widget.TextView\n', 'import android.widget.TextView\nimport android.widget.Toast\n'], ['        wydatki.add(Wydatek(opis.text.toString(), kwota.text.toString().toDouble()))\n', `        val nazwa = opis.text.toString().trim()
        if (nazwa.isEmpty()) {
            Toast.makeText(this, "Podaj opis", Toast.LENGTH_SHORT).show()
            return
        }
        val liczba = kwota.text.toString().toDoubleOrNull()
        if (liczba == null || liczba <= 0) {
            Toast.makeText(this, "Podaj poprawną kwotę", Toast.LENGTH_SHORT).show()
            return
        }
        wydatki.add(Wydatek(nazwa, liczba))
`]] },
    appChecks: [
      ['Pusty opis pokazuje „Podaj opis”', (app) => spend(app, '   ', '5').toast() === 'Podaj opis' && app.items('lista').length === 0],
      ['Pusta kwota i zero pokazują „Podaj poprawną kwotę”', (app) => { const empty = spend(app, 'Chleb', '').toast() === 'Podaj poprawną kwotę'; return empty && spend(app, 'Chleb', '0').toast() === 'Podaj poprawną kwotę' && app.items('lista').length === 0 }],
      ['Przy błędzie tekst zostaje w polach', (app) => spend(app, 'Chleb', '0').text('opis') === 'Chleb' && app.items('lista').length === 0],
      ['Opis jest zapisany bez zbędnych spacji', (app) => spend(app, '  Obiad ', '12.30').items('lista').join() === 'Obiad: 12.30 zł'],
    ],
  },
  {
    id: 'android-project-filter', title: 'Kategorie i filtr', main: MAIN, open: [MAIN, DATA, LAYOUT],
    task: 'W układzie są już dwa Spinnery: kategoria (jedzenie, dom, rozrywka) i filtr (wszystkie oraz te same trzy).\n• Dopisz do klasy Wydatek pole kategoria i zapisuj w nim wybraną kategorię. Wiersz na liście: „Chleb: 4.50 zł (jedzenie)”.\n• Filtr pokazuje tylko wydatki z wybranej kategorii, a „wszystkie” całą listę.\n• suma dotyczy widocznych wydatków.',
    hint: 'Wybrany tekst to spinner.selectedItem.toString(). Zmianę filtra zgłasza onItemSelectedListener.', strongHint: 'Dodaj funkcję widoczne(), która zwraca wydatki.filter { … }, i użyj jej w odswiez() do listy oraz sumy.',
    given: { [LAYOUT]: stack(FIELDS[0], FIELDS[1], CATEGORY, FIELDS[2], FILTER, FIELDS[3], FIELDS[4]), [STRINGS]: strings({ kategorie: KINDS, filtry: ['wszystkie', ...KINDS] }) },
    edits: {
      [DATA]: 'package com.example.aplikacja\n\ndata class Wydatek(val opis: String, val kwota: Double, val kategoria: String) {\n    override fun toString(): String = "$opis: ${"%.2f".format(kwota)} zł ($kategoria)"\n}\n',
      [MAIN]: [['import android.widget.ArrayAdapter\n', 'import android.view.View\nimport android.widget.AdapterView\nimport android.widget.ArrayAdapter\n'], ['import android.widget.ListView\n', 'import android.widget.ListView\nimport android.widget.Spinner\n'], ['setOnClickListener { dodaj() }\n', `setOnClickListener { dodaj() }
        findViewById<Spinner>(R.id.filtr).onItemSelectedListener = object : AdapterView.OnItemSelectedListener {
            override fun onItemSelected(parent: AdapterView<*>?, view: View?, position: Int, id: Long) {
                odswiez()
            }

            override fun onNothingSelected(parent: AdapterView<*>?) {}
        }
`], ['Wydatek(nazwa, liczba)', 'Wydatek(nazwa, liczba, findViewById<Spinner>(R.id.kategoria).selectedItem.toString())'], ['    private fun odswiez() {\n', `    private fun widoczne(): List<Wydatek> {
        val filtr = findViewById<Spinner>(R.id.filtr).selectedItem.toString()
        return wydatki.filter { filtr == "wszystkie" || it.kategoria == filtr }
    }

    private fun odswiez() {
`], ['wydatki.map { it.toString() }', 'widoczne().map { it.toString() }'], ['wydatki.sumOf', 'widoczne().sumOf']],
    },
    appChecks: [
      ['Wiersz pokazuje kategorię', (app) => spend(app, 'Lampa', '89', 'dom').items('lista').join() === 'Lampa: 89.00 zł (dom)'],
      ['Filtr zostawia jedną kategorię', (app) => three(app).pick('filtr', 'dom').items('lista').join() === 'Lampa: 89.00 zł (dom)'],
      ['Suma dotyczy widocznych wydatków', (app) => { const all = three(app).text('suma') === 'Razem: 119.00 zł'; return all && app.pick('filtr', 'rozrywka').text('suma') === 'Razem: 25.50 zł' }],
      ['„wszystkie” przywraca całą listę', (app) => three(app).pick('filtr', 'dom').pick('filtr', 'wszystkie').items('lista').length === 3 && app.says('(rozrywka)')],
    ],
  },
  {
    id: 'android-project-delete', title: 'Usuwanie z pytaniem', main: MAIN,
    task: 'Pozwól usunąć wydatek:\n• Przytrzymanie wiersza otwiera AlertDialog z tytułem „Usunąć wydatek?”, treścią wiersza oraz przyciskami „Tak” i „Nie”.\n• „Tak” usuwa ten wydatek, a „Nie” nic nie zmienia.\n• Usuwanie ma działać poprawnie także przy włączonym filtrze: numer wiersza na ekranie to nie numer na pełnej liście.',
    hint: 'Przytrzymanie obsługuje setOnItemLongClickListener. Wydatek pobierz z listy widocznych, a nie ze wszystkich.', strongHint: 'val wydatek = widoczne()[pozycja], a po „Tak”: wydatki.remove(wydatek); odswiez(). Listener musi zwrócić true.',
    edits: { [MAIN]: [['import androidx.appcompat.app.AppCompatActivity\n', 'import androidx.appcompat.app.AlertDialog\nimport androidx.appcompat.app.AppCompatActivity\n'], ['        findViewById<ListView>(R.id.lista).adapter = adapter\n', `        val lista = findViewById<ListView>(R.id.lista)
        lista.adapter = adapter
        lista.setOnItemLongClickListener { _, _, pozycja, _ ->
            zapytaj(widoczne()[pozycja])
            true
        }
`], ['    private fun widoczne()', `    private fun zapytaj(wydatek: Wydatek) {
        AlertDialog.Builder(this)
            .setTitle("Usunąć wydatek?")
            .setMessage(wydatek.toString())
            .setPositiveButton("Tak") { _, _ ->
                wydatki.remove(wydatek)
                odswiez()
            }
            .setNegativeButton("Nie", null)
            .show()
    }

    private fun widoczne()`]] },
    appChecks: [
      ['Przytrzymanie pyta o wydatek', (app) => { const box = three(app).holdRow('lista', 0).dialog(); return box?.title === 'Usunąć wydatek?' && box.text.includes('Chleb') && box.buttons.join() === 'Tak,Nie' }],
      ['„Tak” usuwa wydatek i zmienia sumę', (app) => three(app).holdRow('lista', 1).answer('Tak').items('lista').length === 2 && app.text('suma') === 'Razem: 30.00 zł'],
      ['„Nie” niczego nie zmienia', (app) => three(app).holdRow('lista', 1).answer('Nie').items('lista').length === 3],
      ['Przy włączonym filtrze znika właściwy wydatek', (app) => three(app).pick('filtr', 'rozrywka').holdRow('lista', 0).answer('Tak').pick('filtr', 'wszystkie').items('lista').join('|') === 'Chleb: 4.50 zł (jedzenie)|Lampa: 89.00 zł (dom)'],
    ],
  },
  {
    id: 'android-project-save', title: 'Zapis danych', main: MAIN,
    task: 'Ostatni krok: wydatki mają zostać po zamknięciu aplikacji.\n• Zapisuj je w SharedPreferences po każdym dodaniu i usunięciu.\n• Przy starcie wczytaj zapisane wydatki i od razu pokaż listę oraz sumę.\n• Opis może zawierać dowolne znaki oprócz nowego wiersza i tabulatora, także średnik i przecinek.\n• Przy pierwszym uruchomieniu lista jest pusta.',
    hint: 'SharedPreferences przechowuje tekst. Połącz wydatki w jeden napis: wiersz na wydatek, a pola rozdziel znakiem, którego nie ma w opisie.', strongHint: 'Zapis: wydatki.joinToString("\\n") { "${it.opis}\\t${it.kwota}\\t${it.kategoria}" }. Odczyt: tekst.lines().filter { it.isNotEmpty() }, a potem split("\\t").',
    edits: { [MAIN]: [['import android.os.Bundle\n', 'import android.content.Context\nimport android.os.Bundle\n'], ['        val lista = findViewById<ListView>(R.id.lista)\n', '        wczytaj()\n        val lista = findViewById<ListView>(R.id.lista)\n'], ['            override fun onNothingSelected(parent: AdapterView<*>?) {}\n        }\n', '            override fun onNothingSelected(parent: AdapterView<*>?) {}\n        }\n        odswiez()\n'], ['        kwota.setText("")\n        odswiez()\n', '        kwota.setText("")\n        zapisz()\n        odswiez()\n'], ['                wydatki.remove(wydatek)\n', '                wydatki.remove(wydatek)\n                zapisz()\n'], ['    private fun widoczne()', `    private fun zapisz() {
        val tekst = wydatki.joinToString("\\n") { "\${it.opis}\\t\${it.kwota}\\t\${it.kategoria}" }
        getSharedPreferences("wydatki", Context.MODE_PRIVATE).edit().putString("lista", tekst).apply()
    }

    private fun wczytaj() {
        val tekst = getSharedPreferences("wydatki", Context.MODE_PRIVATE).getString("lista", "") ?: ""
        for (wiersz in tekst.lines().filter { it.isNotEmpty() }) {
            val pola = wiersz.split("\\t")
            wydatki.add(Wydatek(pola[0], pola[1].toDouble(), pola[2]))
        }
    }

    private fun widoczne()`]] },
    appChecks: [
      ['Wydatki wracają po ponownym uruchomieniu', (app) => three(app).restart().items('lista').join('|') === 'Chleb: 4.50 zł (jedzenie)|Lampa: 89.00 zł (dom)|Kino: 25.50 zł (rozrywka)'],
      ['Suma jest policzona od razu po starcie', (app) => three(app).restart().text('suma') === 'Razem: 119.00 zł'],
      ['Usunięty wydatek nie wraca', (app) => three(app).holdRow('lista', 0).answer('Tak').restart().items('lista').length === 2],
      ['Średnik i przecinek w opisie niczego nie psują', (app) => spend(app, 'Ser, szynka; sok', '20', 'jedzenie').restart().items('lista').join() === 'Ser, szynka; sok: 20.00 zł (jedzenie)'],
    ],
  },
], (step, before, after) => {
  const { [step.main]: code, ...files } = before
  return { ...step, code, files, solution: Object.fromEntries(Object.entries(after).filter(([name, text]) => name === step.main || before[name] !== text)) }
})

const group = (category, tasks) => tasks.map((task) => ({ ...task, category }))
export const androidExtraCategories = [
  { id: 'android-bugs', title: 'Znajdź błąd' },
  { id: 'android-project', title: 'Projekt: dziennik wydatków' },
]
export const androidExtraTasks = [...group('android-bugs', bugs), ...group('android-project', project)]
