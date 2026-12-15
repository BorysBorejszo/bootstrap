# Bootstrap React Lab

Interaktywna aplikacja edukacyjna z kursami Bootstrap, React, Python oraz WPF (C# i XAML). Każdy kurs zawiera osobne kategorie lekcji i zadań, a postęp zapisuje się w przeglądarce.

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

Razem: 58 zadań i 23 lekcje.

## Jak działa sprawdzanie

- **Bootstrap i React** — edytor kompiluje JSX w przeglądarce, a podgląd zmienia się podczas pisania. Zadania są sprawdzane automatycznie na podstawie klas i fragmentów kodu. Kurs React ma też gotowe rozwiązania.
- **Python** — rozwiązania są sprawdzane na podstawie treści kodu. Aplikacja nie uruchamia Pythona, a terminal jest elementem wyglądu stanowiska.
- **WPF** — zaliczenie zależy od kodu XAML. Podgląd symuluje proste zdarzenia C#, a pełny projekt .NET można wyeksportować jako ZIP i skompilować lokalnie.

Przycisk ↺ w edytorze przywraca początkowy kod tylko bieżącego zadania lub lekcji. Ukończone zadania i pozostałe szkice zostają bez zmian.

## Struktura kodu

- `src/App.jsx` — nawigacja, stan aplikacji, zapis postępu i obsługa edytora.
- `src/components/` — wspólne elementy interfejsu.
- `src/features/{bootstrap,react,python,wpf}/` — zadania i lekcje poszczególnych kursów; w `wpf/` także WPF Studio.
- `tests/` — testy kompletności danych kursów, uruchamiane przez `npm test`.

Więcej szczegółów dla osób rozwijających projekt jest w `AGENTS.md`.
