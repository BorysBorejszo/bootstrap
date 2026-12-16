// Szablony dokumentów do wypełnienia. Pole: [id, etykieta, przykład, liczba wierszy].
export const templates = [
  { id: 'plan-testow', title: 'Plan testów', text: 'Opisuje, co, jak i kiedy będzie testowane.', fields: [
    ['nazwa', 'Nazwa programu i wersja', 'Menedżer haseł 1.0', 1], ['cel', 'Cel testów', 'Sprawdzenie, czy generator tworzy hasła zgodne z wybranymi opcjami.', 2], ['zakres', 'Co testujemy', 'Długość hasła, wielkie litery, cyfry, znaki specjalne, kopiowanie.', 3], ['poza', 'Czego nie testujemy', 'Działania na systemie Linux.', 2], ['rodzaje', 'Rodzaje testów', 'Jednostkowe (MSTest), funkcjonalne, interfejsu.', 2], ['srodowisko', 'Środowisko', 'Windows 11, .NET 8, rozdzielczość 1920 × 1080.', 2], ['koniec', 'Kiedy kończymy', 'Wszystkie przypadki wykonane i brak błędów krytycznych.', 2], ['osoby', 'Kto testuje i do kiedy', 'Jan Nowak, 20 stycznia.', 1],
  ] },
  { id: 'przypadek', title: 'Przypadek testowy', text: 'Jeden test krok po kroku, z oczekiwanym wynikiem.', fields: [
    ['id', 'Numer i nazwa', 'T-05. Logowanie błędnym hasłem', 1], ['warunki', 'Warunki początkowe', 'Konto ola@szkola.pl istnieje.', 2], ['dane', 'Dane', 'E-mail: ola@szkola.pl, hasło: zle123', 2], ['kroki', 'Kroki', '1. Otwórz ekran logowania.\n2. Wpisz dane.\n3. Kliknij „Zaloguj”.', 4], ['oczekiwany', 'Oczekiwany wynik', 'Komunikat „Błędne hasło”. Użytkownik zostaje na ekranie logowania.', 2], ['otrzymany', 'Otrzymany wynik', 'Zgodny z oczekiwanym.', 2], ['ocena', 'Ocena', 'Zaliczony', 1],
  ] },
  { id: 'raport-bledu', title: 'Raport z błędu', text: 'Pozwala programiście odtworzyć i naprawić błąd.', fields: [
    ['tytul', 'Tytuł', 'Aplikacja zamyka się po usunięciu ostatniej notatki', 1], ['wersja', 'Wersja i środowisko', 'Notatki 1.2, Android 14, Pixel 8', 1], ['waga', 'Waga', 'Krytyczny: aplikacja przestaje działać', 1], ['kroki', 'Kroki do odtworzenia', '1. Dodaj jedną notatkę.\n2. Przytrzymaj ją.\n3. Wybierz „Usuń”.', 4], ['oczekiwany', 'Oczekiwane działanie', 'Lista jest pusta i widać napis „Brak notatek”.', 2], ['otrzymany', 'Rzeczywiste działanie', 'Aplikacja się zamyka.', 2], ['zalaczniki', 'Załączniki', 'zrzut1.png, log.txt', 1],
  ] },
  { id: 'instrukcja', title: 'Instrukcja użytkownika', text: 'Dla osoby, która nie zna się na programowaniu.', fields: [
    ['nazwa', 'Nazwa programu', 'Kalkulator paliwa', 1], ['cel', 'Do czego służy', 'Oblicza koszt podróży na podstawie trasy, spalania i ceny paliwa.', 2], ['wymagania', 'Wymagania', 'Windows 10 lub nowszy.', 2], ['instalacja', 'Instalacja', '1. Uruchom plik setup.exe.\n2. Kliknij „Dalej”.', 3], ['uzycie', 'Jak używać', '1. Wpisz długość trasy.\n2. Wpisz spalanie i cenę.\n3. Kliknij „Oblicz”.', 4], ['problemy', 'Częste problemy', 'Pojawia się „Podaj liczbę”: użyj przecinka zamiast kropki.', 3], ['pomoc', 'Pomoc', 'pomoc@example.com', 1],
  ] },
  { id: 'readme', title: 'README projektu', text: 'Pierwszy plik, który widzi osoba oglądająca repozytorium.', fields: [
    ['nazwa', 'Nazwa projektu', 'Wypożyczalnia książek', 1], ['opis', 'Opis', 'Aplikacja do wypożyczania książek w szkolnej bibliotece.', 2], ['technologie', 'Technologie', 'React 19, Bootstrap 5, Vite', 2], ['uruchomienie', 'Uruchomienie', 'npm install\nnpm run dev', 3], ['funkcje', 'Funkcje', 'Lista książek, wyszukiwanie, wypożyczenie i zwrot.', 3], ['autor', 'Autor i licencja', 'Ola Lis, licencja MIT', 1],
  ] },
].map((entry) => ({ ...entry, fields: entry.fields.map(([id, label, example, rows]) => ({ id, label, example, rows })) }))

// Gotowy dokument w formacie Markdown. Puste pola zostają widoczne jako „—”.
export const templateText = (template, values = {}) => `# ${template.title}\n\n${template.fields.map(({ id, label }) => `## ${label}\n\n${(values[id] || '').trim() || '—'}`).join('\n\n')}\n`
