# Kontekst projektu i instrukcje dla kolejnych sesji

Przeczytaj ten plik przed zmianami w projekcie. Ma pomóc wznowić pracę po utracie kontekstu rozmowy.

## Projekt

- Nazwa: **Bootstrap React Lab** (w interfejsie także „Programming Study Studio”).
- Aplikacja edukacyjna w języku polskim, z kursami Bootstrap, React, Python i WPF (C# / XAML).
- Technologie: React 19, Vite 7, Bootstrap 5 oraz `@babel/standalone` do kompilowania ćwiczeń JSX w przeglądarce.
- Wymagania lokalne: Node.js i npm.
- Nie ma osobnej biblioteki routingu; nawigacja URL jest obsługiwana przez History API w `src/App.jsx`.

## Uruchamianie i komendy

- `npm install` — instalacja zależności.
- `npm run dev` — serwer deweloperski Vite.
- `npm run build` — build produkcyjny.
- `npm test` — testy Node uruchamiane przez `node --test`.
- `npm run preview` — podgląd builda.

Build działa. Znane ostrzeżenie: bundel `@babel/standalone` przekracza limit 500 kB Vite (obecnie około 2,1 MB). Nie usuwaj ani nie zmieniaj konfiguracji Babel bez sprawdzenia działania edytora React.

## Struktura

- `src/main.jsx` — punkt wejściowy; ładuje Bootstrap, globalne style i `App`.
- `src/App.jsx` — główne sterowanie aplikacją: wybór kursu/trybu/kategorii/zadania, routing, zapisywanie postępu, ustawienia, edytor, podpowiedzi i kompilowanie JSX.
- `src/styles.css` — style globalne, układy kursów, motywy i komponenty interfejsu.
- `src/components/HomePage.jsx` — strona wyboru ścieżki programowania.
- `src/components/WorkspaceComponents.jsx` — elementy wspólne: pasek górny, sidebar, treść zadania, podgląd, edytor, okno rozwiązania i dolny pasek.
- `src/components/TrackWorkspace.jsx` — układ stanowiska kursu i osobny układ PyCharm dla Pythona.
- `src/features/bootstrap/`, `src/features/react/`, `src/features/python/` — osobne pliki danych i komponenty lekcji/zadań dla każdego języka.
- `src/features/wpf/` — treść lekcji i zadań WPF oraz własne wielopanelowe WPF Studio.
- W folderze kursu `tasks.js` przechowuje zadania i kategorie, `lessons.js` lekcje, a `Tasks.jsx`/`Lessons.jsx` widoki kursu.
- `tests/course-data.test.js` — sprawdzenia kompletności, kategorii i identyfikatorów zadań oraz lekcji.
- `README.md` — podstawowe informacje i uruchomienie (może być mniej aktualny niż ten plik).

## Funkcje i zachowania, które trzeba zachować

1. **Strona główna i kursy:** użytkownik wybiera język na stronie głównej. Po wejściu do kursu sidebar służy do wyboru kategorii i zadań; powrót na stronę główną jest dostępny z sidebara. Progres każdego języka jest pokazany na stronie głównej i w sidebarze.
2. **Adresy URL:** kurs `/react`, kategoria `/react/usestate`, zadanie `/react/usestate/zad1`. Routing działa analogicznie dla wszystkich języków i zadań. Numer `zadN` oznacza pozycję zadania wewnątrz wybranej kategorii, liczoną od 1. Kategoria React o id `foundations` ma celowo slug `usestate`.
3. **Historia przeglądarki:** zmiana widoku aktualizuje URL, a Wstecz/Dalej (`popstate`) synchronizują adres i stan aplikacji. Bezpośrednie otwarcie lub odświeżenie głębokiego adresu ma odtwarzać wybrane miejsce nauki.
4. **Lekcje:** mają osobne adresy w formie `/{kurs}/lekcje/{kategoria}/lekcjaN`; parser ścieżek i `coursePath()` w `src/App.jsx` muszą pozostać spójne.
5. **Postęp i szkice:** postęp oraz robocze kody zapisują się w localStorage. Klucz postępu to `bootstrap-react-lab-progress-v1`, a motywu `programming-lab-theme`. Utrzymuj kompatybilność zapisanego formatu, bo użytkownik może mieć już lokalne postępy.
6. **Motywy:** ustawienia oferują jasny, ciemny i OLED. Kolor składni edytora musi być czytelny w każdym motywie; zmiana motywu nie może zamykać ustawień. Ustawienia są zapisywane lokalnie.
7. **Animacje:** animacja przejścia do kursu i zmiany motywu jest elementem interfejsu. Jeśli zmieniasz jej czas, zsynchronizuj czas JS i CSS tak, aby interakcja nie trwała dłużej niż widoczna animacja. Uwzględnij `prefers-reduced-motion`.
8. **Python:** edytor ma wygląd inspirowany PyCharmem i terminal na dole, bez podglądu strony. Podpowiedzi, parametry i dokumentacja Python są dostępne w edytorze.
9. **Zadania:** każdy kurs ma kategorie grupujące zadania. Zachowuj przypisanie do istniejącej kategorii, unikalne id, treść, kod startowy i kryteria walidacji. Python zawiera też przygotowanie do INF.04 i kategorię testów jednostkowych.
10. **WPF:** osobny kurs `/wpf` z kategoriami zadań i lekcji. `src/features/wpf/WpfStudio.jsx` to lokalne środowisko z eksploratorem plików, Toolboxem, edytorem XAML/C#, projektantem, inspektorem właściwości, konsolą i eksportem projektu `.NET` jako ZIP. Podgląd renderuje obsługiwany podzbiór kontrolek w przeglądarce; nie uruchamia kompilatora ani środowiska .NET. Nie osadzaj XAML.io w iframe. Szkice XAML korzystają ze wspólnego zapisu postępu; code-behind i dodatkowe pliki zapisują się w localStorage.

## Wskazówki przy zmianach

- Odpowiadaj użytkownikowi po polsku i zachowuj polski język interfejsu.
- Trzymaj lekcje i zadania danego kursu w jego własnym folderze `src/features/{bootstrap,react,python,wpf}/`; współdzielone elementy UI umieszczaj w `src/components/`.
- Przy dodawaniu kursu, kategorii lub zadań sprawdź konfigurację tras w `src/App.jsx`, funkcje `coursePath()`/`parseCoursePath()`, widoki kursu oraz liczniki progresu na stronie głównej i w sidebarze.
- Nie zmieniaj slugów istniejących tras bez aktualizacji mapowania zgodności; istniejące linki i zakładki użytkownika powinny dalej działać.
- Zachowuj niezapisane zmiany użytkownika. Nie przywracaj ani nie czyść `dist/` automatycznie; zawartość tego folderu jest generowana przez build i może być śledzona w Git.
- Przed większą zmianą sprawdź `git status`, aby nie nadpisać cudzej pracy. Uruchamiaj testy lub dodatkową weryfikację zgodnie z bieżącą prośbą użytkownika.

## Ostatni znany stan

- Routing zagnieżdżony dla kursów, kategorii i zadań został zaimplementowany w `src/App.jsx`.
- Kurs WPF korzysta z osobnych danych `src/features/wpf/tasks.js`, `lessons.js` i własnego środowiska WPF Studio inspirowanego układem IDE do XAML.
- Ręcznie sprawdzono w przeglądarce `/react`, `/react/usestate`, `/react/usestate/zad2`, odświeżenie oraz Wstecz/Dalej.
- `npm run build` kończy się powodzeniem; pozostaje opisane wyżej ostrzeżenie o dużym bundlu Babel.
- Po ostatnim buildzie w `git status` widoczne były zmiany wygenerowanych plików w `dist/` oraz `src/App.jsx`. Sprawdź bieżący status przed edycją lub czyszczeniem tych plików.
