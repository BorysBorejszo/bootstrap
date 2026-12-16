# Bootstrap React Lab

Interaktywna aplikacja edukacyjna z kursami Bootstrap, React, Python, WPF (C# i XAML), Django oraz Android (Kotlin i XML). Każdy kurs zawiera osobne kategorie lekcji i zadań, a postęp zapisuje się w przeglądarce.

Bootstrap i React mają edytor JSX z podglądem w osobnej ramce, Python i Django środowisko w stylu PyCharma z prawdziwym Pythonem, WPF środowisko w układzie Visual Studio 2022, a Android środowisko w układzie Android Studio.

## Uruchomienie

Wymagany jest Node.js z npm.

```bash
npm install
npm run dev
```

Otwórz adres pokazany przez Vite w terminalu.

## Kursy

| Kurs | Zadania | Lekcje | Kategorie zadań |
| --- | ---: | ---: | --- |
| Bootstrap | 22 | 7 | INF.04 — style z arkuszy, Przyciski, Bloki i odstępy, Tekst i kolory, Układ strony, Formularze, Komponenty |
| React | 14 | 5 | Komponenty i stan, Listy i dane, Formularze, Projekty React |
| Python | 19 | 8 | Algorytmy i listy, Programowanie obiektowe, Aplikacje i dane, Testy jednostkowe |
| WPF | 6 | 3 | Podstawy XAML, Układ okna, Kontrolki i zdarzenia |
| Django | 18 | 10 | Widoki i adresy URL, Szablony, Modele i baza danych, Formularze i panel admina, Widoki klasowe i użytkownicy, API i testy |
| Android | 18 | 10 | Pierwsza aplikacja, Układy, Kontrolki, Listy, Ekrany i dane, Czas i tło |

Razem: 97 zadań i 43 lekcje, a do tego ścieżka INF.04 w każdym kursie.

## Przygotowanie do INF.04

Arkusz praktyczny narzuca rodzaj aplikacji: obok konsoli pojawia się wariant mobilny, desktopowy albo webowy. Dlatego każdy kurs zawiera całą ścieżkę (40 zadań i 13 lekcji, w kursie WPF 38 i 12, w kursie Android 46 i 13), a nie tylko zadania ze swojej technologii. Zaliczenie wspólnego zadania liczy się we wszystkich kursach.

| Kategoria | Zadania | Technologia |
| --- | ---: | --- |
| Konsola | 9 (WPF: 8) | Python, a w kursie WPF C# |
| Testy i dokumentacja | 3 (WPF: 2) | unittest albo MSTest, komentarze nagłówkowe |
| Aplikacja webowa | 4 | React i Bootstrap |
| Aplikacja desktopowa | 4 | WPF |
| Aplikacja mobilna | 5 | .NET MAUI w symulacji telefonu |
| Android Studio | 5 (tylko kurs Android) | Kotlin i XML w symulacji telefonu |
| Teoria | 10 zestawów | 442 pytań z wyjaśnieniami, w tym pytania z kodem |
| Próbne egzaminy | 5 | egzamin pisemny (40 pytań, 60 minut), trzy arkusze praktyczne (180 minut) i powtórka błędów; kurs Android ma czwarty arkusz, z aplikacją w Kotlinie |

Egzamin pisemny otwiera się wprost ze strony głównej (`/egzamin-pisemny`) i losuje pytania z wybranej bazy. Najpierw bierze te, których jeszcze nie było, więc kolejne egzaminy przechodzą przez całą bazę. Historia odpowiedzi zasila powtórkę błędów, która obejmuje wszystkie bazy. Numery na dole ekranu prowadzą do pytań i pokazują, na które nie ma jeszcze odpowiedzi, a po egzaminie można zostawić same błędne. Przed startem wybiera się bazę:

- **Zebrane z internetu** (domyślna, 484 pytania) — trzy zbiory poniżej razem.
- **INF.04 Trener** (213 pytań) — z projektu [mikoooo420/inf04-trener](https://github.com/mikoooo420/inf04-trener), autorzy: Mikołaj Jaworowski i współtwórcy, licencja [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/deed.pl). Plik `src/features/inf04/trener.js` i jego przeróbki trzeba udostępniać na tej samej licencji.
- **E-materiały ZPE** (208 pytań) — z [Zintegrowanej Platformy Edukacyjnej](https://zpe.gov.pl) MEN, autorzy: Contentplus.pl Sp. z o.o. i Akademia Finansów i Biznesu Vistula, licencja [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/deed.pl). Wybrano pytania pasujące do INF.04 i dopisano wyjaśnienia (`src/features/inf04/zpe.js`).
- **JavaScript** (63 pytania) — z projektu [javascript-questions](https://github.com/lydiahallie/javascript-questions), autorka: Lydia Hallie, licencja MIT (`src/features/inf04/javascript.js`).
- **Pytania tej aplikacji** (442) — własne.
- **zawodowe.edu.pl** — pytania wklejone przez użytkownika (opis niżej).
- **Wszystkie razem.**

CKE nie publikuje swojej bazy.

Można też zbudować własną bazę z pytań serwisu [zawodowe.edu.pl](https://zawodowe.edu.pl/egzamin/): po zakończeniu tamtejszego egzaminu INF.04 skopiuj stronę z wynikami (Ctrl+A, Ctrl+C) i wklej ją w zadaniu „Próbny egzamin pisemny”. Powtórzenia są pomijane. Od 40 pytań można wybrać tę bazę. Pytania zostają w przeglądarce i w kopii postępu; aplikacja ich nie zawiera, bo licencja serwisu nie obejmuje treści z arkuszy CKE.

Bazę ze strony [Pracownia INF.04](https://pracownia-inf04-929.naturafit.workers.dev/) (około 900 pytań z wyjaśnieniami) wczytuje się w panelu „Dodaj całą bazę Pracownia INF.04” z dwóch plików zapisanych z tej strony: `api/catalog` i `bank.js`. Po włożeniu obu plików do folderu `pytania` baza jest dostępna od razu dla każdego, kto uruchomi aplikację, także po `npm run build`. Strona łączy pytania kilku serwisów i nie podaje licencji, dlatego repozytorium ich nie zawiera. Nie wysyłaj tych plików do publicznego repozytorium.

Próbny arkusz liczy punkty za spełnione warunki i komentarze w kodzie. Próg wynosi 75%, jak na egzaminie, ale to własna punktacja aplikacji, a nie zasady oceniania CKE.

Czego aplikacja nie sprawdzi: pracy w prawdziwym Android Studio i Visual Studio, prawdziwego emulatora, dodawania plików do projektu, zrzutów ekranu, pakowania i czytelności nazw. Trzeba to przećwiczyć na prawdziwych narzędziach. MAUI jest symulacją, która obsługuje kontrolki i zdarzenia typowe dla arkuszy.

## Jak działa sprawdzanie

- **Bootstrap** — lista wymagań pokazuje, na których elementach brakuje klas.
- **React** — aplikacja uruchamia komponent, klika przyciski i wypełnia formularze, a potem sprawdza, co widać na stronie.
- **Python** — przycisk „Sprawdź” uruchamia program i testy w prawdziwym Pythonie. Przycisk ▶ (Shift+F10) uruchamia plik, także z `input()`.
- **WPF** — wymagania sprawdzają kod XAML i C#. Aplikację można uruchomić w symulacji albo, na Windowsie z .NET SDK, skompilować naprawdę (opis niżej).
- **Django** — „Sprawdź” uruchamia prawdziwe testy Django w przeglądarce.
- **Android** — wymagania uruchamiają aplikację w tle, klikają jej widoki i sprawdzają, co widać na ekranie.

Każde zadanie ma podpowiedź i wzorcowe rozwiązanie. Przycisk ↺ przywraca początkowy kod tylko bieżącego zadania.

## Wyszukiwanie i ustawienia

- **Szukaj** (Ctrl+K poza edytorem) znajduje zadania i lekcje ze wszystkich kursów.
- W **Ustawieniach** są motyw, podpowiedzi, kolorowanie składni i wielkość czcionki wszystkich edytorów.
- Po wstawieniu rozwiązania przycisk **Wróć do mojego kodu** przywraca Twoją wersję, dopóki nie przejdziesz do innego zadania. W kursach Python i Django wstawienie cofa Ctrl+Z w edytorze.

## Postęp

Postęp i kod zapisują się automatycznie w przeglądarce, a wybór kursu otwiera ostatnie miejsce. W **Ustawieniach** można pobrać kopię do pliku, wczytać ją na innym komputerze albo usunąć cały postęp. Kopia nie zawiera baz danych z ćwiczeń Django; aplikacja utworzy je od nowa.

## WPF Studio

Kurs WPF ma środowisko w układzie Visual Studio 2022: edytor C# i XAML z podpowiedziami, projektant okna, listę błędów, właściwości, eksplorator plików i debugger. Najważniejsze skróty: F5 uruchamia, F9 ustawia punkt przerwania, F10 i F11 wykonują kod krok po kroku, F7 przełącza kod i projektant. Pełna lista jest w menu **Pomoc → Skróty klawiszowe**.

Sposób uruchamiania wybiera się na pasku narzędzi:

- **Przeglądarka (symulacja)** — działa wszędzie i obsługuje debugger. Wykonuje popularną część C# i WPF, ale nie wszystko. Listę ograniczeń pokazuje **Pomoc → Co obsługuje symulacja**.
- **Windows (.NET)** — kompiluje projekt prawdziwym SDK i otwiera prawdziwe okno. Wymaga Windowsa, .NET SDK 6 lub nowszego i uruchomienia przez `npm run dev`. Pliki trafiają do folderu tymczasowego `programming-lab-wpf`.

## Środowisko Django

Kurs Django ma układ podobny do PyCharma: projekt z wieloma plikami, edytor z podpowiedziami i inspekcjami, terminal, konsolę Pythona, okno Run, przeglądarkę i bazę danych. W przeglądarce działa prawdziwy Python 3.14 (Pyodide) z Django 5.2, więc nie trzeba instalować Pythona ani mieć internetu. Pierwsze uruchomienie trwa kilka sekund.

- Serwer włącza zielony przycisk ▶ (Shift+F10) albo `python manage.py runserver` w terminalu. Zapisywanie jest automatyczne, a po zmianie pliku serwer i strona odświeżają się same.
- W terminalu działają między innymi `makemigrations`, `migrate`, `createsuperuser`, `test` i `startapp`.
- W bazie są konta `admin` / `admin` oraz `ola` / `ola`.
- Dwa razy Shift otwiera wyszukiwanie, Ctrl+B przechodzi do definicji, a Alt+Enter podpowiada poprawkę.

Ograniczenia: nie ma debuggera krokowego, instalowania pakietów przez pip, wysyłania poczty ani połączeń z siecią. Projekt można pobrać jako ZIP i uruchomić w zwykłym PyCharmie.

## Środowisko Android

Kurs Android ma układ Android Studio: drzewo projektu, edytor Kotlina i XML z podpowiedziami i automatycznym importem, projektant układu (paleta, Component Tree, Attributes, ograniczenia, Blueprint), emulator, Logcat, Build, Problems i debugger. Nazwy okien i poleceń są takie jak w prawdziwym programie.

Projektant układu działa według reguł z publicznego kodu Android Studio. Widok upuszczony w `ConstraintLayout` dostaje tylko położenie w edytorze (`tools:layout_editor_absoluteX/Y`), więc ograniczenia trzeba dodać: przeciągając kółka na bokach widoku, klikając plus w kwadracie ograniczeń panelu Attributes albo poleceniem Infer Constraints. Menu pod prawym przyciskiem ma polecenia Constrain, Organize, Align, Chains i Center. Ctrl + kliknięcie kółka usuwa połączenie, a Esc zaznacza rodzica.

- Shift+F10 uruchamia aplikację, Shift+F9 uruchamia debugger, F8 i F7 wykonują kod krok po kroku.
- Dwa razy Shift otwiera wyszukiwanie, Ctrl+B przechodzi do definicji, Alt+Enter podpowiada poprawkę, Ctrl+Alt+L formatuje kod.
- Emulator obsługuje obrót, tryb nocny i przycisk Wstecz. SharedPreferences przetrwają ponowne uruchomienie, a **Wipe Data** je usuwa.
- **File → Export to Zip File** zapisuje projekt z plikami Gradle dla prawdziwego Android Studio.

To symulacja: kod wykonuje własny interpreter Kotlina, a nie Android SDK. Obsługuje widoki, zdarzenia, listy, okna dialogowe, Intent, menu, cykl życia, timery, korutyny i daty java.time. Nie obsługuje Javy, Jetpack Compose, fragmentów, baz SQLite i Room, internetu ani rysowania na Canvas; błąd mówi wtedy wprost, czego brakuje. Listę pokazuje **Help → Co obsługuje symulacja**. Wyników nie porównano z prawdziwym kompilatorem Kotlina, a wyeksportowanego projektu nie otwierano jeszcze w Android Studio.

## Struktura kodu

- `src/App.jsx` — stan aplikacji i nawigacja; `src/courses.js` — spis kursów i adresy; `src/progress.js` — zapis i kopia postępu.
- `src/components/` — wspólne elementy interfejsu; w `jsx/` edytor, podgląd i sprawdzanie kursów Bootstrap i React.
- `src/features/inf04/` — wspólna ścieżka egzaminacyjna; `src/features/maui/` — symulacja .NET MAUI i konsola C#; `src/components/inf04/` — pytania, lekcje do czytania i próbne egzaminy.
- `src/features/{bootstrap,react,python,wpf,django,android}/` — zadania i lekcje poszczególnych kursów; w `wpf/`, `django/` i `android/` także ich środowiska.
- `tools/vite-plugin-wpf.js` — lokalna kompilacja projektów WPF, aktywna tylko w `npm run dev`.
- `tools/vite-plugin-pyodide.js` — udostępnia pliki Pythona z `node_modules`.
- `tools/pack_django.py` — buduje archiwum Django dla przeglądarki.
- `public/inf04/` — obrazy używane w zadaniach.
- `tests/` — testy uruchamiane przez `npm test`. Zadania Django sprawdza prawdziwe Django, co trwa około dwóch minut.

Więcej szczegółów dla osób rozwijających projekt jest w `AGENTS.md`.
