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

## Zadania

1. Niebieski przycisk.
2. Wyśrodkowanie bloku za pomocą flexboxa.
3. Pole formularza i etykieta.
4. Alert informacyjny.
5. Karta z cieniem.
6. Pasek nawigacyjny.
7. Responsywna siatka trzech kart.
8. Pełne stylowanie strony kursu.

Tryb **Lekcje** omawia klasy i przyciski, kolory oraz tekst, odstępy, flexbox, siatkę responsywną, formularze, karty i alerty. Edytor kompiluje JSX i komponenty React, więc można dodawać własne elementy, tekst, klasy, stan oraz obsługę zdarzeń. Podgląd renderuje cały wynik kodu po lewej.

Podgląd zmienia się podczas edycji klas `className`. Zadania są sprawdzane automatycznie na podstawie klas w edytowanym kodzie. Kod aplikacji znajduje się w `src/App.jsx`, a import Bootstrapa w `src/main.jsx`.
