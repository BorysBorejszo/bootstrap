# Bootstrap React Lab

Interaktywna aplikacja edukacyjna z kursami Bootstrap, React, Python, WPF (C# i XAML) oraz Django. Każdy kurs zawiera osobne kategorie lekcji i zadań, a postęp zapisuje się w przeglądarce.

Kurs React oferuje edytor JSX z podglądem, Python ma stanowisko inspirowane PyCharmem z terminalem, a WPF ma wielopanelowy warsztat XAML z toolboxem kontrolek, eksploratorem plików, edytorem C# i wizualnym projektantem obsługiwanej części XAML. Projektant WPF renderuje podgląd edukacyjny w przeglądarce i nie uruchamia kompilatora .NET.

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
| Bootstrap | 19 | 7 | INF.04 — style z arkuszy, Przyciski, Bloki i odstępy, Tekst i kolory, Układ strony, Formularze, Komponenty |
| React | 14 | 5 | Komponenty i stan, Listy i dane, Formularze, Projekty React |
| Python | 19 | 8 | Algorytmy i listy, Programowanie obiektowe, Aplikacje i dane, Testy jednostkowe |
| WPF | 6 | 3 | Podstawy XAML, Układ okna, Kontrolki i zdarzenia |
| Django | 18 | 10 | Widoki i adresy URL, Szablony, Modele i baza danych, Formularze i panel admina, Widoki klasowe i użytkownicy, API i testy |

Razem: 76 zadań i 33 lekcje.

## Jak działa sprawdzanie

- **Bootstrap i React** — edytor kompiluje JSX w przeglądarce, a podgląd zmienia się podczas pisania. Zadania są sprawdzane automatycznie na podstawie klas i fragmentów kodu. Kurs React ma też gotowe rozwiązania.
- **Python** — rozwiązania są sprawdzane na podstawie treści kodu. Aplikacja nie uruchamia Pythona, a terminal jest elementem wyglądu stanowiska.
- **WPF** — zaliczenie zależy od kodu XAML. Aplikację można uruchomić w symulacji w przeglądarce albo, na Windowsie z .NET SDK, skompilować i otworzyć naprawdę (opis niżej).
- **Django** — przycisk „Sprawdź” uruchamia prawdziwe testy Django w przeglądarce i pokazuje wynik każdego warunku.

Przycisk ↺ w edytorze przywraca początkowy kod tylko bieżącego zadania lub lekcji. Ukończone zadania i pozostałe szkice zostają bez zmian.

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

## Struktura kodu

- `src/App.jsx` — nawigacja, stan aplikacji, zapis postępu i obsługa edytora.
- `src/components/` — wspólne elementy interfejsu.
- `src/features/{bootstrap,react,python,wpf,django}/` — zadania i lekcje poszczególnych kursów; w `wpf/` i `django/` także ich środowiska.
- `tools/vite-plugin-wpf.js` — lokalna kompilacja projektów WPF, aktywna tylko w `npm run dev`.
- `tools/vite-plugin-pyodide.js` — udostępnia pliki Pythona z `node_modules`.
- `tools/pack_django.py` — buduje archiwum Django dla przeglądarki.
- `tests/` — testy uruchamiane przez `npm test`. Zadania Django sprawdza prawdziwe Django, co trwa około dwóch minut.

Więcej szczegółów dla osób rozwijających projekt jest w `AGENTS.md`.
