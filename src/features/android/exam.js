// Zadania w stylu części mobilnej INF.04, rozwiązywane w Kotlinie i XML. Treści są własne.
import { LAYOUT, MAIN, STRINGS, activity, linear, onCreate, strings } from './studio/project.js'
import { RES } from './studio/resources.js'

const NS = 'xmlns:android="http://schemas.android.com/apk/res/android"'
const W = 'android:layout_width="wrap_content"\n    android:layout_height="wrap_content"'
const M = 'android:layout_width="match_parent"\n    android:layout_height="wrap_content"'
const v = (tag, id, size, ...rest) => `<${tag}${id ? `\n    android:id="@+id/${id}"` : ''}\n    ${size}${rest.map((entry) => `\n    ${entry}`).join('')} />`
const inner = (text) => text.split('\n').map((line) => line ? `    ${line}` : '').join('\n')
const group = (attributes, ...views) => `<LinearLayout\n    ${attributes}>\n\n${views.map(inner).join('\n\n')}\n\n</LinearLayout>`
const START = activity([], onCreate())
const widget = (...names) => names.map((name) => `android.widget.${name}`)
const vector = (...paths) => `<vector ${NS}\n    android:width="96dp"\n    android:height="96dp"\n    android:viewportWidth="96"\n    android:viewportHeight="96">\n${paths.map(([fill, d]) => `    <path\n        android:fillColor="${fill}"\n        android:pathData="${d}" />`).join('\n')}\n</vector>\n`
const circle = (x, y, r) => `M${x - r},${y}a${r},${r} 0,1 1,${2 * r} 0a${r},${r} 0,1 1,-${2 * r} 0z`
const BOX = 'M16,4h64a12,12 0,0 1,12 12v64a12,12 0,0 1,-12 12h-64a12,12 0,0 1,-12 -12v-64a12,12 0,0 1,12 -12z'
const DOTS = { 1: [[48, 48]], 2: [[26, 26], [70, 70]], 3: [[26, 26], [48, 48], [70, 70]], 4: [[26, 26], [70, 26], [26, 70], [70, 70]], 5: [[26, 26], [70, 26], [48, 48], [26, 70], [70, 70]], 6: [[26, 24], [70, 24], [26, 48], [70, 48], [26, 72], [70, 72]] }
const drawable = (name) => `${RES}drawable/${name}.xml`
const DICE = Object.fromEntries([...Object.entries(DOTS).map(([number, dots]) => [drawable(`kostka${number}`), vector(['#FFECEFF1', BOX], ...dots.map(([x, y]) => ['#FF263238', circle(x, y, 8)]))]), [drawable('pytanie'), vector(['#FFB0BEC5', BOX], ['#FF263238', 'M40,66h14v12h-14z'], ['#FF263238', 'M28,36a20,20 0,1 1,30 17c-4,3 -5,4 -5,8h-11c0,-9 3,-12 8,-16a9,9 0,1 0,-12 -9z'])]])
const CATS = Object.fromEntries([['kot1', '#FFFFB74D'], ['kot2', '#FF90A4AE'], ['kot3', '#FF8D6E63'], ['kot4', '#FF4DB6AC']].map(([name, color]) => [drawable(name), vector([color, 'M18,12l20,16h20l20,-16v40a30,30 0,0 1,-60 0z'], ['#FF212121', circle(36, 46, 5)], ['#FF212121', circle(60, 46, 5)], ['#FFE91E63', 'M43,58h10l-5,6z'])]))
const code = (solution) => ({ [MAIN]: solution })
const task = (entry) => ({ category: 'inf04-android', main: MAIN, ...entry })

const diceLayout = linear(`${group(`${M}\n    android:gravity="center"\n    android:orientation="horizontal"`, ...[1, 2, 3, 4, 5].map((number) => v('ImageView', `k${number}`, 'android:layout_width="0dp"\n    android:layout_height="64dp"', 'android:layout_margin="4dp"', 'android:layout_weight="1"', 'android:contentDescription="Kość"', 'android:src="@drawable/pytanie"')))}\n\n${v('Button', 'rzuc', M, 'android:text="RZUĆ KOŚĆMI"')}\n\n${v('TextView', 'wynik', M, 'android:text="Wynik tego losowania: 0"', 'android:textSize="20sp"')}\n\n${v('TextView', 'suma', M, 'android:text="Wynik gry: 0"', 'android:textSize="20sp"')}\n\n${v('Button', 'resetuj', M, 'android:text="RESETUJ WYNIK"')}`)

export const androidExamTasks = [
  task({
    id: 'inf04-android-sprzet', level: 'ŁATWY', title: 'Domowe urządzenia', main: LAYOUT, open: [LAYOUT, MAIN],
    task: 'Aplikacja steruje pralką i odkurzaczem. Zbuduj układ i działanie.\n• EditText numer z podpowiedzią „Podaj nr prania 1..12” i klawiaturą numeryczną, Button zatwierdz („ZATWIERDŹ”), TextView pranie („Numer prania: nie podano”).\n• „ZATWIERDŹ” wpisuje numer, np. „Numer prania: 5”. Wartość spoza zakresu 1–12 nie zmienia tekstu.\n• Button odkurzacz („WŁĄCZ”) i TextView stan („Odkurzacz wyłączony”). Kliknięcie zmienia teksty na „WYŁĄCZ” i „Odkurzacz włączony”, a kolejne je przywraca.',
    hint: 'Najpierw układ w activity_main.xml, potem kod w MainActivity.kt.', strongHint: 'val nr = numer.text.toString().toIntOrNull(); if (nr != null && nr in 1..12) … Stan odkurzacza trzymaj w polu Boolean.',
    code: linear(''),
    solution: { [LAYOUT]: linear([v('EditText', 'numer', M, 'android:hint="Podaj nr prania 1..12"', 'android:inputType="number"'), v('Button', 'zatwierdz', W, 'android:text="ZATWIERDŹ"'), v('TextView', 'pranie', W, 'android:text="Numer prania: nie podano"'), v('Button', 'odkurzacz', W, 'android:layout_marginTop="32dp"', 'android:text="WŁĄCZ"'), v('TextView', 'stan', W, 'android:text="Odkurzacz wyłączony"')].join('\n\n')), [MAIN]: activity(widget('Button', 'EditText', 'TextView'), `private var wlaczony = false\n\n${onCreate('findViewById<Button>(R.id.zatwierdz).setOnClickListener {\n    val numer = findViewById<EditText>(R.id.numer).text.toString().toIntOrNull()\n    if (numer != null && numer in 1..12) {\n        findViewById<TextView>(R.id.pranie).text = "Numer prania: $numer"\n    }\n}\nval odkurzacz = findViewById<Button>(R.id.odkurzacz)\nodkurzacz.setOnClickListener {\n    wlaczony = !wlaczony\n    odkurzacz.text = if (wlaczony) "WYŁĄCZ" else "WŁĄCZ"\n    findViewById<TextView>(R.id.stan).text = if (wlaczony) "Odkurzacz włączony" else "Odkurzacz wyłączony"\n}')}`) },
    appChecks: [
      ['Pole z podpowiedzią i klawiaturą numeryczną', (app) => app.hint('numer') === 'Podaj nr prania 1..12' && (app.state('numer').inputType & 15) === 2],
      ['Teksty początkowe', (app) => app.text('zatwierdz') === 'ZATWIERDŹ' && app.text('pranie') === 'Numer prania: nie podano' && app.text('odkurzacz') === 'WŁĄCZ' && app.text('stan') === 'Odkurzacz wyłączony'],
      ['„ZATWIERDŹ” wpisuje numer od 1 do 12', (app) => ['1', '5', '12'].every((value) => app.write('numer', value).click('zatwierdz').text('pranie') === `Numer prania: ${value}`)],
      ['Błędny numer niczego nie zmienia', (app) => { app.write('numer', '7').click('zatwierdz'); return ['0', '13', ''].every((value) => app.write('numer', value).click('zatwierdz').text('pranie') === 'Numer prania: 7') }],
      ['Przycisk odkurzacza przełącza stan', (app) => { app.click('odkurzacz'); const on = app.text('odkurzacz') === 'WYŁĄCZ' && app.text('stan') === 'Odkurzacz włączony'; app.click('odkurzacz'); return on && app.text('odkurzacz') === 'WŁĄCZ' && app.text('stan') === 'Odkurzacz wyłączony' }],
    ],
  }),
  task({
    id: 'inf04-android-kosci', level: 'ŚREDNI', title: 'Gra w kości',
    task: 'Układ i obrazy (kostka1–kostka6, pytanie) są gotowe. Dopisz działanie:\n• „RZUĆ KOŚĆMI” losuje pięć liczb od 1 do 6 i ustawia obrazy w widokach k1–k5.\n• TextView wynik pokazuje „Wynik tego losowania: …” z sumą oczek, a suma „Wynik gry: …” z sumą wszystkich rzutów.\n• „RESETUJ WYNIK” przywraca pytajniki i zera.',
    hint: 'Obraz zmienia setImageResource(R.drawable.nazwa). Identyfikatory kostek trzymaj w tablicy.', strongHint: 'val kostki = listOf(R.drawable.kostka1, …); val oczka = Random.nextInt(1, 7) albo (1..6).random(). Obraz to kostki[oczka - 1].',
    code: START, files: { ...DICE, [LAYOUT]: diceLayout },
    solution: code(activity(widget('Button', 'ImageView', 'TextView'), `private val kostki = listOf(\n    R.drawable.kostka1, R.drawable.kostka2, R.drawable.kostka3,\n    R.drawable.kostka4, R.drawable.kostka5, R.drawable.kostka6\n)\nprivate val widoki = listOf(R.id.k1, R.id.k2, R.id.k3, R.id.k4, R.id.k5)\nprivate var wynikGry = 0\n\n${onCreate('findViewById<Button>(R.id.rzuc).setOnClickListener { rzuc() }\nfindViewById<Button>(R.id.resetuj).setOnClickListener {\n    widoki.forEach { findViewById<ImageView>(it).setImageResource(R.drawable.pytanie) }\n    wynikGry = 0\n    pokaz(0)\n}')}\n\nprivate fun rzuc() {\n    var suma = 0\n    for (widok in widoki) {\n        val oczka = (1..6).random()\n        findViewById<ImageView>(widok).setImageResource(kostki[oczka - 1])\n        suma += oczka\n    }\n    wynikGry += suma\n    pokaz(suma)\n}\n\nprivate fun pokaz(suma: Int) {\n    findViewById<TextView>(R.id.wynik).text = "Wynik tego losowania: $suma"\n    findViewById<TextView>(R.id.suma).text = "Wynik gry: $wynikGry"\n}`)),
    appChecks: [
      ['Rzut pokazuje pięć kości', (app) => { app.click('rzuc'); return [1, 2, 3, 4, 5].every((number) => /^kostka[1-6]$/.test(app.image(`k${number}`))) }],
      ['Wynik losowania to suma oczek', (app) => Array.from({ length: 5 }, () => { app.click('rzuc'); const sum = [1, 2, 3, 4, 5].reduce((total, number) => total + Number(app.image(`k${number}`).at(-1)), 0); return app.text('wynik') === `Wynik tego losowania: ${sum}` }).every(Boolean)],
      ['Wynik gry sumuje rzuty', (app) => { let sum = 0; for (let index = 0; index < 3; index += 1) { app.click('rzuc'); sum += Number(/\d+$/.exec(app.text('wynik'))[0]) } return app.text('suma') === `Wynik gry: ${sum}` && sum > 0 }],
      ['Losowanie daje różne liczby', (app) => { const seen = new Set(); for (let index = 0; index < 20; index += 1) { app.click('rzuc'); seen.add([1, 2, 3, 4, 5].map((number) => app.image(`k${number}`)).join()) } return seen.size > 10 }],
      ['„RESETUJ WYNIK” przywraca początek', (app) => { app.click('rzuc').click('resetuj'); return app.text('wynik') === 'Wynik tego losowania: 0' && app.text('suma') === 'Wynik gry: 0' && [1, 2, 3, 4, 5].every((number) => app.image(`k${number}`) === 'pytanie') }],
    ],
  }),
  task({
    id: 'inf04-android-galeria', level: 'ŚREDNI', title: 'Galeria zdjęć',
    task: 'Układ ma ImageView zdjecie (pokazuje kot1), przyciski poprzednie i nastepne, EditText numer i SwitchMaterial tlo („Niebieskie tło”). Obrazy to kot1–kot4.\n• „Następne” po ostatnim zdjęciu wraca do pierwszego, a „Poprzednie” przed pierwszym przechodzi do ostatniego.\n• Wpisanie numeru od 1 do 4 od razu pokazuje to zdjęcie. Inna wartość niczego nie zmienia.\n• Włączony przełącznik ustawia tło ekranu (main) na #1565C0, wyłączony na #00796B. Na początku tło to #00796B.',
    hint: 'Zmianę tekstu na bieżąco zgłasza doAfterTextChanged albo TextWatcher.', strongHint: 'numer = (numer + 1) % zdjecia.size, a wstecz (numer + zdjecia.size - 1) % zdjecia.size.',
    code: START, files: { ...CATS, [LAYOUT]: linear([v('ImageView', 'zdjecie', 'android:layout_width="match_parent"\n    android:layout_height="300dp"', 'android:contentDescription="Zdjęcie kota"', 'android:src="@drawable/kot1"'), group(`${M}\n    android:orientation="horizontal"`, v('Button', 'poprzednie', 'android:layout_width="0dp"\n    android:layout_height="wrap_content"', 'android:layout_marginEnd="8dp"', 'android:layout_weight="1"', 'android:text="Poprzednie"'), v('Button', 'nastepne', 'android:layout_width="0dp"\n    android:layout_height="wrap_content"', 'android:layout_weight="1"', 'android:text="Następne"')), v('EditText', 'numer', M, 'android:hint="Numer zdjęcia"', 'android:inputType="number"', 'android:textColor="#FFFFFF"', 'android:textColorHint="#FFFFFF"'), v('com.google.android.material.switchmaterial.SwitchMaterial', 'tlo', W, 'android:text="Niebieskie tło"', 'android:textColor="#FFFFFF"')].join('\n\n'), 'android:background="#00796B"\n    android:orientation="vertical"\n    android:padding="16dp"') },
    solution: code(activity(['android.graphics.Color', 'android.widget.LinearLayout', 'androidx.core.widget.doAfterTextChanged', ...widget('Button', 'CompoundButton', 'EditText', 'ImageView')], `private val zdjecia = listOf(R.drawable.kot1, R.drawable.kot2, R.drawable.kot3, R.drawable.kot4)\nprivate var numer = 0\n\n${onCreate('findViewById<Button>(R.id.nastepne).setOnClickListener { pokaz((numer + 1) % zdjecia.size) }\nfindViewById<Button>(R.id.poprzednie).setOnClickListener { pokaz((numer + zdjecia.size - 1) % zdjecia.size) }\nfindViewById<EditText>(R.id.numer).doAfterTextChanged { tekst ->\n    val wybrany = tekst.toString().toIntOrNull()\n    if (wybrany != null && wybrany in 1..zdjecia.size) pokaz(wybrany - 1)\n}\nfindViewById<CompoundButton>(R.id.tlo).setOnCheckedChangeListener { _, wlaczony ->\n    val kolor = if (wlaczony) "#1565C0" else "#00796B"\n    findViewById<LinearLayout>(R.id.main).setBackgroundColor(Color.parseColor(kolor))\n}')}\n\nprivate fun pokaz(nowy: Int) {\n    numer = nowy\n    findViewById<ImageView>(R.id.zdjecie).setImageResource(zdjecia[numer])\n}`)),
    appChecks: [
      ['„Następne” przechodzi po kolei i wraca', (app) => { const seen = []; for (let index = 0; index < 4; index += 1) seen.push(app.click('nastepne').image('zdjecie')); return seen.join() === 'kot2,kot3,kot4,kot1' }],
      ['„Poprzednie” z pierwszego idzie do ostatniego', (app) => app.click('poprzednie').image('zdjecie') === 'kot4' && app.click('poprzednie').image('zdjecie') === 'kot3'],
      ['Numer od razu pokazuje zdjęcie', (app) => app.write('numer', '3').image('zdjecie') === 'kot3' && app.click('nastepne').image('zdjecie') === 'kot4'],
      ['Zły numer niczego nie zmienia', (app) => { app.write('numer', '2'); return ['0', '9', ''].every((value) => app.write('numer', value).image('zdjecie') === 'kot2') }],
      ['Przełącznik zmienia tło', (app) => app.color('main', 'background') === '#00796b' && app.toggle('tlo', true).color('main', 'background') === '#1565c0' && app.toggle('tlo', false).color('main', 'background') === '#00796b'],
    ],
  }),
  task({
    id: 'inf04-android-rejestracja', level: 'ŚREDNI', title: 'Rejestracja konta',
    task: 'Układ ma pola email, haslo, powtorz, przycisk zatwierdz i TextView komunikat. Na początku komunikat to „Autor: 00000000000”.\n• Adres bez znaku @: „Nieprawidłowy adres e-mail”.\n• Różne hasła: „Hasła się różnią”.\n• Poprawne dane: „Witaj ” i adres, np. „Witaj ola@szkola.pl”.\n• Hasło krótsze niż 6 znaków: „Hasło jest za krótkie”.\nSprawdzaj w kolejności: adres, długość hasła, zgodność haseł.',
    hint: 'Warunki sprawdź kolejno w when bez argumentu.', strongHint: 'komunikat.text = when { "@" !in email -> …; haslo.length < 6 -> …; haslo != powtorz -> …; else -> … }',
    code: START, files: { [LAYOUT]: linear([v('EditText', 'email', M, 'android:hint="Podaj e-mail"', 'android:inputType="textEmailAddress"'), v('EditText', 'haslo', M, 'android:hint="Podaj hasło"', 'android:inputType="textPassword"'), v('EditText', 'powtorz', M, 'android:hint="Powtórz hasło"', 'android:inputType="textPassword"'), v('Button', 'zatwierdz', M, 'android:text="ZATWIERDŹ"'), v('TextView', 'komunikat', M, 'android:text="Autor: 00000000000"', 'android:textSize="18sp"')].join('\n\n')) },
    solution: code(activity(widget('Button', 'EditText', 'TextView'), `${onCreate('findViewById<Button>(R.id.zatwierdz).setOnClickListener {\n    val email = tekst(R.id.email)\n    val haslo = tekst(R.id.haslo)\n    findViewById<TextView>(R.id.komunikat).text = when {\n        "@" !in email -> "Nieprawidłowy adres e-mail"\n        haslo.length < 6 -> "Hasło jest za krótkie"\n        haslo != tekst(R.id.powtorz) -> "Hasła się różnią"\n        else -> "Witaj $email"\n    }\n}')}\n\nprivate fun tekst(id: Int): String = findViewById<EditText>(id).text.toString()`)),
    appChecks: [
      ['Tekst początkowy z autorem', (app) => /^Autor: \d{11}$/.test(app.text('komunikat'))],
      ['Adres bez @', (app) => app.write('email', 'ola.szkola.pl').write('haslo', 'sekret1').write('powtorz', 'sekret1').click('zatwierdz').text('komunikat') === 'Nieprawidłowy adres e-mail'],
      ['Za krótkie hasło', (app) => app.write('email', 'ola@szkola.pl').write('haslo', 'abc').write('powtorz', 'abc').click('zatwierdz').text('komunikat') === 'Hasło jest za krótkie'],
      ['Różne hasła', (app) => app.write('email', 'ola@szkola.pl').write('haslo', 'sekret1').write('powtorz', 'sekret2').click('zatwierdz').text('komunikat') === 'Hasła się różnią'],
      ['Poprawne dane', (app) => app.write('email', 'ola@szkola.pl').write('haslo', 'sekret1').write('powtorz', 'sekret1').click('zatwierdz').text('komunikat') === 'Witaj ola@szkola.pl'],
      ['Kolejność sprawdzania: najpierw adres', (app) => app.click('zatwierdz').text('komunikat') === 'Nieprawidłowy adres e-mail'],
    ],
  }),
  task({
    id: 'inf04-android-wizyta', level: 'TRUDNY', title: 'Wizyta u weterynarza',
    task: 'Układ ma EditText wlasciciel, ListView gatunki, TextView opisWieku, SeekBar wiek, EditText cel, EditText godzina i Button ok.\n• Lista gatunki ma pozycje z tablicy gatunki: „Pies”, „Kot”, „Świnka morska”. Wybór ustawia maksimum suwaka: pies 18, kot 20, świnka 9.\n• opisWieku pokazuje „Ile ma lat? 4” i zmienia się razem z suwakiem.\n• „OK” pokazuje okno AlertDialog z tytułem „Wizyta” i tekstem w formacie: właściciel, gatunek, wiek, cel, godzina, np. „Jan Kos, Kot, 4, szczepienie, 16:00”.\n• Gdy gatunek nie jest wybrany, zamiast okna pojawia się Toast „Wybierz gatunek”.',
    hint: 'Listę napełni ArrayAdapter.createFromResource albo resources.getStringArray. Kliknięcie obsługuje setOnItemClickListener.', strongHint: 'Wybraną pozycję zapamiętaj w polu klasy, np. private var gatunek: String? = null. W setOnItemClickListener ustaw wiek.max.',
    code: START, files: { [STRINGS]: strings({ gatunki: ['Pies', 'Kot', 'Świnka morska'] }), [LAYOUT]: linear([v('EditText', 'wlasciciel', M, 'android:hint="Imię i nazwisko właściciela"', 'android:inputType="textPersonName"'), v('ListView', 'gatunki', 'android:layout_width="match_parent"\n    android:layout_height="150dp"', 'android:choiceMode="singleChoice"'), v('TextView', 'opisWieku', W, 'android:text="Ile ma lat? 0"'), v('SeekBar', 'wiek', M, 'android:max="20"'), v('EditText', 'cel', M, 'android:hint="Cel wizyty"', 'android:inputType="text"'), v('EditText', 'godzina', M, 'android:hint="Godzina"', 'android:inputType="time"', 'android:text="16:00"'), v('Button', 'ok', M, 'android:text="OK"')].join('\n\n')) },
    solution: code(activity(['androidx.appcompat.app.AlertDialog', ...widget('ArrayAdapter', 'Button', 'EditText', 'ListView', 'SeekBar', 'TextView', 'Toast')], `private val limity = listOf(18, 20, 9)\nprivate var gatunek: String? = null\n\n${onCreate('val gatunki = resources.getStringArray(R.array.gatunki)\nval wiek = findViewById<SeekBar>(R.id.wiek)\nval lista = findViewById<ListView>(R.id.gatunki)\nlista.adapter = ArrayAdapter(this, android.R.layout.simple_list_item_single_choice, gatunki)\nlista.setOnItemClickListener { _, _, pozycja, _ ->\n    gatunek = gatunki[pozycja]\n    wiek.max = limity[pozycja]\n}\nwiek.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {\n    override fun onProgressChanged(seekBar: SeekBar?, progress: Int, fromUser: Boolean) {\n        findViewById<TextView>(R.id.opisWieku).text = "Ile ma lat? $progress"\n    }\n\n    override fun onStartTrackingTouch(seekBar: SeekBar?) {}\n    override fun onStopTrackingTouch(seekBar: SeekBar?) {}\n})\nfindViewById<Button>(R.id.ok).setOnClickListener {\n    if (gatunek == null) {\n        Toast.makeText(this, "Wybierz gatunek", Toast.LENGTH_SHORT).show()\n    } else {\n        AlertDialog.Builder(this)\n            .setTitle("Wizyta")\n            .setMessage("${tekst(R.id.wlasciciel)}, $gatunek, ${wiek.progress}, ${tekst(R.id.cel)}, ${tekst(R.id.godzina)}")\n            .setPositiveButton("OK", null)\n            .show()\n    }\n}')}\n\nprivate fun tekst(id: Int): String = findViewById<EditText>(id).text.toString()`)),
    appChecks: [
      ['Lista gatunków', (app) => app.items('gatunki').join() === 'Pies,Kot,Świnka morska'],
      ['Gatunek ustawia maksimum suwaka', (app) => [[0, 18], [1, 20], [2, 9]].every(([index, limit]) => { app.row('gatunki', index); return app.state('wiek').max === limit })],
      ['Opis zmienia się razem z suwakiem', (app) => app.row('gatunki', 0).slide('wiek', 7).text('opisWieku') === 'Ile ma lat? 7'],
      ['Okno z danymi wizyty', (app) => { app.write('wlasciciel', 'Jan Kos').row('gatunki', 1).slide('wiek', 4).write('cel', 'szczepienie').click('ok'); const box = app.dialog(); return (box?.title === 'Wizyta' && box.text === 'Jan Kos, Kot, 4, szczepienie, 16:00') || `Okno: ${box ? `${box.title}, ${box.text}` : 'brak'}` }],
      ['Bez gatunku pojawia się Toast', (app) => app.write('wlasciciel', 'Jan Kos').click('ok').toast() === 'Wybierz gatunek' && app.dialog() === null],
    ],
  }),
]

// Część II próbnego arkusza w kursie Android.
export const examAndroid = {
  id: 'inf04-egz-android', workspace: 'android', category: 'inf04-exam', level: 'EGZAMIN', title: 'Aplikacja mobilna: wypożyczalnia rowerów', main: LAYOUT, open: [LAYOUT, MAIN],
  task: `Wykonaj aplikację mobilną w Kotlinie z układem XML. Tytuł aplikacji (app_name) to „Wypożyczalnia rowerów”.
Elementy ekranu, od góry:
• klient — EditText z podpowiedzią „Imię i nazwisko”.
• rodzaj — Spinner z pozycjami z tablicy rodzaje: Miejski, Górski, Elektryczny.
• opisGodzin — TextView, na początku „Liczba godzin: 1”.
• godziny — SeekBar od 1 do 12, na początku 1.
• kask — CheckBox „Kask (+5 zł)”.
• koszt — TextView, na początku „Koszt: 10 zł”.
• zamow — Button „Zarezerwuj” z tłem #2E7D32 i białym tekstem.
Działanie:
• Cena za godzinę: Miejski 10 zł, Górski 15 zł, Elektryczny 25 zł. Kask to jednorazowe 5 zł. Koszt i opis godzin zmieniają się od razu po każdej zmianie.
• „Zarezerwuj” pokazuje AlertDialog z tytułem „Rezerwacja” i tekstem, np. „Jan Kos, Górski, 3 h, 50 zł”.
• Gdy pole klient jest puste, okno ma tytuł „Błąd” i tekst „Podaj imię i nazwisko”.`,
  hint: 'Koszt licz w jednej funkcji wywoływanej przy każdej zmianie.', strongHint: 'Zakres suwaka ustawiają android:min="1" i android:max="12". Kolor przycisku to android:backgroundTint.',
  code: linear(''), files: { [STRINGS]: strings({}) },
  solution: {
    [LAYOUT]: linear([v('EditText', 'klient', M, 'android:hint="Imię i nazwisko"', 'android:inputType="textPersonName"'), v('Spinner', 'rodzaj', M, 'android:entries="@array/rodzaje"'), v('TextView', 'opisGodzin', W, 'android:text="Liczba godzin: 1"'), v('SeekBar', 'godziny', M, 'android:max="12"', 'android:min="1"'), v('CheckBox', 'kask', W, 'android:text="Kask (+5 zł)"'), v('TextView', 'koszt', W, 'android:text="Koszt: 10 zł"', 'android:textSize="24sp"'), v('Button', 'zamow', M, 'android:backgroundTint="#2E7D32"', 'android:text="Zarezerwuj"', 'android:textColor="#FFFFFF"')].join('\n\n')),
    [STRINGS]: strings({ rodzaje: ['Miejski', 'Górski', 'Elektryczny'] }).replace('Moja aplikacja', 'Wypożyczalnia rowerów'),
    [MAIN]: activity(['android.view.View', 'androidx.appcompat.app.AlertDialog', ...widget('AdapterView', 'Button', 'CheckBox', 'EditText', 'SeekBar', 'Spinner', 'TextView')], `private val ceny = listOf(10, 15, 25)\nprivate lateinit var rodzaj: Spinner\nprivate lateinit var godziny: SeekBar\nprivate lateinit var kask: CheckBox\n\n${onCreate('rodzaj = findViewById(R.id.rodzaj)\ngodziny = findViewById(R.id.godziny)\nkask = findViewById(R.id.kask)\n\nrodzaj.onItemSelectedListener = object : AdapterView.OnItemSelectedListener {\n    override fun onItemSelected(parent: AdapterView<*>?, view: View?, position: Int, id: Long) = pokaz()\n    override fun onNothingSelected(parent: AdapterView<*>?) {}\n}\ngodziny.setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {\n    override fun onProgressChanged(seekBar: SeekBar?, progress: Int, fromUser: Boolean) = pokaz()\n    override fun onStartTrackingTouch(seekBar: SeekBar?) {}\n    override fun onStopTrackingTouch(seekBar: SeekBar?) {}\n})\nkask.setOnCheckedChangeListener { _, _ -> pokaz() }\n\nfindViewById<Button>(R.id.zamow).setOnClickListener {\n    val klient = findViewById<EditText>(R.id.klient).text.toString().trim()\n    if (klient.isEmpty()) {\n        okno("Błąd", "Podaj imię i nazwisko")\n    } else {\n        okno("Rezerwacja", "$klient, ${rodzaj.selectedItem}, ${godziny.progress} h, ${koszt()} zł")\n    }\n}')}\n\nprivate fun koszt(): Int {\n    val dodatek = if (kask.isChecked) 5 else 0\n    return ceny[rodzaj.selectedItemPosition] * godziny.progress + dodatek\n}\n\nprivate fun pokaz() {\n    findViewById<TextView>(R.id.opisGodzin).text = "Liczba godzin: \${godziny.progress}"\n    findViewById<TextView>(R.id.koszt).text = "Koszt: \${koszt()} zł"\n}\n\nprivate fun okno(tytul: String, tekst: String) {\n    AlertDialog.Builder(this).setTitle(tytul).setMessage(tekst).setPositiveButton("OK", null).show()\n}`),
  },
  appChecks: [
    ['Tytuł aplikacji i kolory przycisku', (app) => app.title() === 'Wypożyczalnia rowerów' && app.color('zamow', 'background') === '#2e7d32' && app.color('zamow') === '#ffffff'],
    ['Pole, lista i teksty początkowe', (app) => app.hint('klient') === 'Imię i nazwisko' && app.items('rodzaj').join() === 'Miejski,Górski,Elektryczny' && app.text('opisGodzin') === 'Liczba godzin: 1' && app.text('koszt') === 'Koszt: 10 zł' && app.text('kask') === 'Kask (+5 zł)'],
    ['Suwak od 1 do 12', (app) => app.state('godziny').min === 1 && app.state('godziny').max === 12 && app.slide('godziny', 0).value('godziny') === 1],
    ['Liczba godzin zmienia opis i koszt', (app) => app.slide('godziny', 4).text('opisGodzin') === 'Liczba godzin: 4' && app.text('koszt') === 'Koszt: 40 zł'],
    ['Rodzaj roweru zmienia koszt', (app) => app.slide('godziny', 2).pick('rodzaj', 1).text('koszt') === 'Koszt: 30 zł' && app.pick('rodzaj', 2).text('koszt') === 'Koszt: 50 zł'],
    ['Kask dolicza 5 zł', (app) => app.toggle('kask', true).text('koszt') === 'Koszt: 15 zł' && app.toggle('kask', false).text('koszt') === 'Koszt: 10 zł'],
    ['Rezerwacja pokazuje komplet danych', (app) => { app.write('klient', 'Jan Kos').pick('rodzaj', 1).slide('godziny', 3).toggle('kask', true).click('zamow'); const box = app.dialog(); return (box?.title === 'Rezerwacja' && box.text === 'Jan Kos, Górski, 3 h, 50 zł') || `Okno: ${box ? `${box.title}, ${box.text}` : 'brak'}` }],
    ['Brak nazwiska daje błąd', (app) => { app.click('zamow'); const box = app.dialog(); return box?.title === 'Błąd' && box.text === 'Podaj imię i nazwisko' }],
  ],
}
