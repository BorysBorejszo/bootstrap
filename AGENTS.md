# Kontekst projektu i instrukcje dla kolejnych sesji

Przeczytaj ten plik przed zmianami w projekcie. Ma pomóc wznowić pracę po utracie kontekstu rozmowy.

## Projekt

- Nazwa: **Bootstrap React Lab** (w interfejsie także „Programming Study Studio”).
- Aplikacja edukacyjna w języku polskim, z kursami Bootstrap, React, Python, WPF (C# / XAML), Django i Android (Kotlin / XML).
- Technologie: React 19, Vite 7, Bootstrap 5, `@babel/standalone` do kompilowania ćwiczeń JSX w przeglądarce `monaco-editor` (edytor we wszystkich kursach, ładowany dynamicznie) oraz `pyodide` (Python w WebAssembly, kursy Python i Django).
- Wymagania lokalne: Node.js i npm.
- Nie ma osobnej biblioteki routingu; nawigacja URL jest obsługiwana przez History API w `src/App.jsx`.

## Uruchamianie i komendy

- `npm install` — instalacja zależności.
- `npm run dev` — serwer deweloperski Vite.
- `npm run build` — build produkcyjny.
- `npm test` — testy Node uruchamiane przez `node --test`. Testy kursu Django trwają około dwóch minut; szybkie sprawdzenie danych: `node --test tests/course-data.test.js`.
- `npm run preview` — podgląd builda.

Build działa. Znane ostrzeżenie: bundel `@babel/standalone` przekracza limit 500 kB Vite (obecnie około 2,1 MB); podobnie wspólny kawałek Monaco (około 3,6 MB), ładowany po wejściu do kursu. Nie usuwaj ani nie zmieniaj konfiguracji Babel bez sprawdzenia działania edytora React.

## Struktura

- `src/main.jsx` — punkt wejściowy; ładuje Bootstrap, globalne style i `App`.
- `src/App.jsx` — stan aplikacji: bieżące miejsce, szkice, ukończone zadania, motyw i okna dialogowe.
- `src/courses.js` — spis kursów, kategorii i adresy URL (`pathOf`, `parsePath`). Nowy kurs dodaje się tutaj i w `workspaces` w `App.jsx`.
- `src/progress.js` — odczyt, zapis i kopia postępu oraz lista skrótów wycofanych kodów startowych (`RETIRED`).
- `src/components/CrashScreen.jsx` — ekran po nieoczekiwanym błędzie; `src/components/solution.js` — pliki wzorcowych rozwiązań.
- `src/components/Tour.jsx` i `tourSteps.js` — przewodnik po stronie. Krok podaje widok (`home` albo `task`) i selektor elementu; po zmianie nazwy klasy popraw też krok. Klucz `programming-lab-exam-przewodnik` oznacza, że był już pokazany.
- `src/assets/kursy/` — ikony technologii z zestawu Devicon (MIT); licencja leży obok. Pokazuje je `src/components/CourseIcon.jsx`, więc nowy kurs trzeba tam dopisać.
- `src/hints.js` — mocniejsze podpowiedzi Bootstrap i React.
- `src/styles.css` — style globalne, układy kursów, motywy i komponenty interfejsu.
- `src/components/HomePage.jsx` i `home.css` — strona główna: pierwszy ekran (`home-classic`) z kartami kursów, a pod nim (`home-more`) mapa kategorii i zadań. Animacje przewijania są na końcu `home.css` (`animation-timeline`), bez JavaScriptu; element na samym dole strony musi kończyć animację przed końcem przewijania. Panel „Dzisiaj” i lista narzędzi są w `inf04/WrittenExamCard.jsx`. Nową funkcję dopisz do tej listy.
- `src/components/WorkspaceComponents.jsx` — elementy wspólne: pasek górny, ustawienia, sidebar, treść zadania, lista wymagań, okna i dolny pasek.
- `src/components/jsx/` — stanowisko Bootstrap i React: `compile.js` (Babel, ochrona przed nieskończoną pętlą), `Preview.jsx` (ramka z własnym Bootstrapem), `CodeEditor.jsx`, `checks.js` i `bootstrapChecks.js`. `lab.js` to serwer ćwiczeniowy `/api`, `localStorage` ćwiczenia (klucz `programming-lab-react-<id>`) i uproszczony React Router. Podgląd rysuje kod ucznia we własnym drzewie Reacta, bo tryb ścisły aplikacji uruchamiałby efekty dwa razy.
- `src/features/steps.js` — `change` (zmiany w tekście) i `projectSteps` (projekt w krokach: kod startowy kroku to rozwiązanie poprzedniego).
- Zadania „Znajdź błąd” i „Projekt” są w `moreTasks.js` (bootstrap, react, python) i `bugsAndProject.js` (wpf, django, android). Zadania Bootstrap z tych kategorii działają na stanowisku React (`workspace: 'react'`).
- `src/features/bootstrap/`, `src/features/react/`, `src/features/python/` — dane lekcji i zadań; `react/checks.js` i `python/checks.js` zawierają warunki zaliczenia.
- `src/features/wpf/` — treść lekcji i zadań WPF, `WpfStudio.jsx` (powłoka środowiska) oraz moduły w `studio/`.
- `src/features/django/` — treść kursu Django (`tasks.js`, `lessons.js`, `starter.js`), `DjangoStudio.jsx` (powłoka środowiska) oraz moduły w `studio/`.
- `src/features/android/` — treść kursu Android (`tasks.js`, `lessons.js`, `exam.js`), `AndroidStudio.jsx` (powłoka środowiska), `AndroidWorkspace.jsx` (treść i wymagania), `harness.js` (sprawdzanie zadań), `storage.js` (zapis plików) oraz moduły w `studio/`.
- W folderze kursu `tasks.js` przechowuje zadania i kategorie, a `lessons.js` lekcje.
- `tests/course-data.test.js` — sprawdzenia kompletności, kategorii i identyfikatorów zadań oraz lekcji.
- `tests/inf04.test.js` — kod startowy i rozwiązania zadań INF.04 (Python, C#, WPF, MAUI), pytania i punktacja. Zadania React z tej ścieżki trzeba sprawdzić w przeglądarce.
- `tests/nauka.test.js` — powtórki, raport, plan, fiszki, quizy po lekcjach, oddawanie pracy, szablony i wydruk (ułamek sekundy).
- `tests/praca.test.js` — własny arkusz praktyczny i sprawdzanie pracy z dysku.
- `tests/wpf-studio.test.js` — testy interpretera C#, XAML, debuggera i wtyczki .NET.
- `tests/python-course.test.js` — to samo dla zadań i lekcji Python (kilka sekund).
- `tests/django-course.test.js` — uruchamia Django w Pyodide: kod startowy każdego zadania musi nie zaliczać, rozwiązanie musi zaliczać, a każdy projekt ma się uruchamiać.
- `tests/android-course.test.js` — zadania, lekcje, interpreter Kotlina, analiza kodu, projektant i debugger kursu Android (kilka sekund).
- `README.md` — podstawowe informacje i uruchomienie (może być mniej aktualny niż ten plik).

## Funkcje i zachowania, które trzeba zachować

1. **Strona główna i kursy:** użytkownik wybiera język na stronie głównej. Po wejściu do kursu sidebar służy do wyboru kategorii i zadań; powrót na stronę główną jest dostępny z sidebara. Progres każdego języka jest pokazany na stronie głównej i w sidebarze.
2. **Adresy URL:** kurs `/react`, kategoria `/react/usestate`, zadanie `/react/usestate/zad1`. Routing działa analogicznie dla wszystkich języków i zadań. Numer `zadN` oznacza pozycję zadania wewnątrz wybranej kategorii, liczoną od 1. Kategoria React o id `foundations` ma celowo slug `usestate`.
3. **Historia przeglądarki:** zmiana widoku aktualizuje URL, a Wstecz/Dalej (`popstate`) synchronizują adres i stan aplikacji. Bezpośrednie otwarcie lub odświeżenie głębokiego adresu ma odtwarzać wybrane miejsce nauki.
4. **Lekcje:** mają osobne adresy w formie `/{kurs}/lekcje/{kategoria}/lekcjaN`; parser ścieżek i `coursePath()` w `src/App.jsx` muszą pozostać spójne.
5. **Postęp i szkice:** postęp oraz robocze kody zapisują się w localStorage. Zapisywane są tylko szkice różne od kodu startowego, a `positions` pamięta ostatnie miejsce w każdym kursie. Po zmianie `code` istniejącego zadania dopisz skrót starej wersji do `RETIRED`, bo starsze zapisy zawierają komplet kodów startowych. Klucz postępu to `bootstrap-react-lab-progress-v1`, a motywu `programming-lab-theme`. Utrzymuj kompatybilność zapisanego formatu, bo użytkownik może mieć już lokalne postępy.
6. **Motywy:** ustawienia oferują jasny, ciemny i OLED. Kolor składni edytora musi być czytelny w każdym motywie; zmiana motywu nie może zamykać ustawień. Ustawienia są zapisywane lokalnie.
7. **Animacje:** animacja przejścia do kursu i zmiany motywu jest elementem interfejsu. Jeśli zmieniasz jej czas, zsynchronizuj czas JS i CSS tak, aby interakcja nie trwała dłużej niż widoczna animacja. Uwzględnij `prefers-reduced-motion`.
8. **Python:** korzysta z tego samego środowiska co Django (`DjangoStudio.jsx`, `kind: 'python'`), bez serwera, przeglądarki i bazy. Kod naprawdę się uruchamia, a testy zadań są w `features/python/checks.js`.
9. **Zadania:** każdy kurs ma kategorie grupujące zadania. Zachowuj przypisanie do istniejącej kategorii, unikalne id, treść, kod startowy, kryteria i wzorcowe rozwiązanie. Kod startowy nie może zaliczać zadania, a rozwiązanie musi — pilnują tego testy. Python zawiera też przygotowanie do INF.04 i kategorię testów jednostkowych.
10. **WPF:** osobny kurs `/wpf` z WPF Studio w układzie Visual Studio 2022. Nie osadzaj XAML.io w iframe. Szkic `MainWindow.xaml` korzysta ze wspólnego zapisu postępu; code-behind (`wpf-codebehind-<id>`), pozostałe pliki (`wpf-studio-files-<id>`) i punkty przerwania (`wpf-breakpoints-<id>`) zapisują się w localStorage — zachowaj te klucze. Moduły w `src/features/wpf/studio/`:
    - `csharpParser.js`, `csharpRuntime.js`, `csharpLibrary.js`, `csharpValues.js` — parser i interpreter C# na generatorach (dzięki nim działa praca krokowa). Wynik ma być zgodny z prawdziwym .NET w kulturze pl-PL; `tests/fixtures/csharp-b.*` to wydruk z prawdziwego .NET 8.
    - `xaml.js` — parser XAML z pozycjami w tekście i edycje fragmentów. Projektant nie może przepisywać całego pliku, bo niszczy to formatowanie użytkownika.
    - `wpfCore.js` — model kontrolek, style, szablony, wiązania, okna, planista i debugger; `WpfView.jsx` rysuje kontrolki w projektancie i w uruchomionej aplikacji.
    - `analysis.js` (lista błędów), `intellisense.js` i `monacoSetup.js` (podpowiedzi), `controls.js` i `wpfTypes.js` (metadane kontrolek), `Designer.jsx`, `panels.jsx`, `project.js`.
    - `dotnetClient.js` i `tools/vite-plugin-wpf.js` — kompilacja i uruchamianie przez lokalne .NET SDK. Wtyczka uruchamia kod na komputerze użytkownika, więc nie osłabiaj sprawdzania adresu, nagłówków i nazw plików ani nie włączaj jej poza `npm run dev`.
12. **React — sprawdzanie:** warunki badają działanie komponentu (kliknięcia, formularze, widoczny tekst), a nie słowa w kodzie. Nie wymagaj w nich niczego, czego nie ma w treści zadania. Warunek może być funkcją `async`: `await ui.answer()` wypuszcza odpowiedzi serwera (z numerem, np. 500, serwer odmawia), `ui.refresh()` odświeża stronę, a `ui.lab.calls` zawiera wysłane żądania.
11. **Django:** osobny kurs `/django` ze środowiskiem w układzie PyCharma (własne ikony, bez logo JetBrains). Działa prawdziwe Django 5.2 w Pyodide, w osobnym wątku.
    - Zadanie ma `main` (plik zapisywany we wspólnym `drafts`), `code`, `files`, `kind` (zestaw startowy z `starter.js`), `solution` (pliki) i `tests` (kod Pythona; docstring testu jest opisem warunku). Zaliczenie ustawia `markCompleted` po przejściu testów, a nie `checkTask`.
    - Pozostałe pliki zapisują się jako różnice w localStorage (`django-files-<id>`), układ okien w `django-studio-layout-v1`, a bazy SQLite w IndexedDB `django-studio` — zachowaj te klucze. Po zmianie danych przykładowych lub modeli startowych zwiększ `SEED_VERSION`.
    - `studio/runtime/studio.py` — cała strona Pythona: polecenia, serwer, konsola, testy, inspekcje i podpowiedzi. `engine.js` łączy ją z JS (wspólnie dla `worker.js` i testów), `client.js` wysyła polecenia do wątku. Program czekający na `input()` jest uruchamiany od nowa z zapamiętanymi odpowiedziami.
    - `preview.js` i `preview-shim.js` — przeglądarka w ramce `sandbox` bez `allow-same-origin`; nie dodawaj tego uprawnienia, bo kod strony ucznia uzyskałby dostęp do postępu.
    - W `DjangoStudio.jsx` źródłem prawdy o plikach jest `latest.current.files`, a stan Reacta służy do wyświetlania. Zapis treści edytora na podstawie samego stanu gubi znaki przy szybkim pisaniu.
    - `studio/runtime/django-5.2.20.zip` tworzy `tools/pack_django.py`; pliki Pyodide podaje `tools/vite-plugin-pyodide.js`.

13. **INF.04:** `src/features/inf04/index.js` dokłada do każdego kursu te same zadania i lekcje (`withInf04`), z konsolą w Pythonie albo C# (kurs WPF). Wspólne obiekty mają te same id, więc zaliczenie działa we wszystkich kursach. Kategorie z przedrostkiem `inf04-` tworzą osobną grupę w sidebarze; kategoria `inf04` należy do kursu Bootstrap.
    - Pole `workspace` zadania wybiera stanowisko niezależnie od kursu: `react`, `wpf`, `python`, `maui`, `csharp`, `quiz`, `article`, `exam`, `submit`, `android` (`placeOf` w `App.jsx`).
    - Warunki: `tests` (Python), `reactChecks` (React), `appChecks` (WPF, także zadania z `wpf/moreTasks.js`, MAUI, C# i Android). `appChecks` dostają uruchomioną aplikację z `features/maui/harness.js` i klikają w niej kontrolki — nie sprawdzaj zapisu kodu, jeśli da się sprawdzić działanie.
    - Drugi plik zadania MAUI ma szkic pod kluczem `<id>#cs`. Podejścia do testów i egzaminów są w localStorage pod `programming-lab-exam-<id>`.
    - Pytania (`theory.js` i `bank.js`) mają poprawną odpowiedź na pierwszym miejscu; kolejność miesza widok. `draw.js` losuje je według liczby wyświetleń i zapisuje historię (`programming-lab-exam-historia`). Id pytania powstaje z jego treści, więc poprawka treści zeruje jego historię. Pytania z zawodowe.edu.pl importuje sam użytkownik (`importer.js`, `ImportPanel.jsx`, klucz `programming-lab-exam-baza`); nie dodawaj ich do repozytorium. Tak samo jest z bazą Pracownia INF.04 (`parseWorkshop`, `WorkshopPanel.jsx`, id `pra-…`): strona nie podaje licencji, a plik `bank.js` odczytuj tylko przez `readConstant`, nigdy przez `eval`. Pliki tej bazy użytkownik wkłada do folderu `pytania`; `loadBundled` w `externalBank.js` dołącza je do aplikacji. Przeglądarka zapisuje katalog jako `catalog.json` albo `catalog.txt`, więc nie filtruj ich po rozszerzeniu (pomijany jest tylko `CZYTAJ.txt`). `trener.js` to cudze pytania na CC BY-SA 4.0: zachowaj nagłówek z autorami i podpis w `SourcePicker.jsx`. Tak samo `zpe.js` (CC BY-SA 3.0) i `javascript.js` (MIT). Nowe pytania z internetu dodawaj tylko wtedy, gdy ich licencja pozwala na kopiowanie. Bazę wybiera `externalBank.js`. W pytaniach z kodem podaj język, żeby dało się potwierdzić odpowiedź uruchomieniem.
    - Strony do nauki (`/egzamin-pisemny/powtorki`, `szybko`, `fiszki`, `sciagi`, `dokumenty`, `raport`, `plan`) są wpisami z polem `page` w `writtenExams` i mają widoki w `StudyPages.jsx`. Pytania i fiszki jedno po drugim pokazuje `Runner.jsx`.
    - Trzeci argument `openWritten(task, event, start)` uruchamia ćwiczenie od razu po wejściu (np. `ten`, `speed`, `five`, `learn`, id szablonu).
    - Wspólny zapis to `store` i `useSession` z `components/inf04/session.js`: klucze `programming-lab-exam-…`, a wszystkie widoki odświeżają się razem. Klucze: `historia`, `fiszki`, `dni` (punkty i cel), `plan`, `lekcje` (wyniki quizów), `ustawienia`, `dzial`, `rekord`, `sciaga`, `szablony`, `oddanie`, `miejsce` (ostatnio otwarta pozycja), `strona` (kurs wybrany na stronie głównej).
    - Historia odpowiedzi ma pola `seen`, `ok`, `good`, `box`, `due` (`answerCard` w `draw.js`). Starsze wpisy bez `due` czekają na powtórkę od razu.
    - Działy pytań ujednolica `topics.js`. Nowa baza powinna podawać `topic` z listy `TOPICS`; inaczej dział zgaduje `classify`.
    - Nowa lekcja wymaga trzech pytań w `lessonQuiz.js` (pilnuje tego test, także w zwykłych kursach). Pierwsza odpowiedź jest poprawna.
    - Punkty do celu dziennego dopisuje `logPoints`; `markCompleted` w `App.jsx` robi to samo za zadania.
    - `customExam.js` — własny arkusz: `parts` zawiera kopie wszystkich zadań (id z przedrostkiem `arkusz-`), a `sheetOf` wybiera z nich te z podejścia. Rola części to `role`; nie używaj pola `kind`, bo zadania Pythona mają własne.
    - `ownWork.js` (odczyt ZIP, rozpoznanie projektów, uwagi), `components/inf04/runWork.js` (uruchamianie w silnikach kursów) i `OwnWork.jsx` — sprawdzanie pracy z dysku. Plików nie zapisuj ani nie wysyłaj. Klucze: `arkusz` (ustawienia), `praca` (kryteria i oceny).
    - `submit.js` to model wirtualnego pulpitu i warunki oddania pracy, `criteria.js` samoocena i plan czasu. Kryteria pisz własnymi słowami.
    - Egzamin pisemny i powtórka mają też własne strony `/egzamin-pisemny` i `/egzamin-pisemny/powtorka` (`WrittenExamPage.jsx`), otwierane ze strony głównej. To te same zadania co w kursach.
    - Próbny arkusz (`parts`) osadza zwykłe stanowiska i zbiera ich wyniki przez `report`; punkty liczy `inf04/exam.js`.
    - Treści zadań są własne. Nie kopiuj arkuszy CKE.
14. **MAUI:** `features/maui/` korzysta z interpretera C# i silnika XAML z kursu WPF. Kontrolki mają wewnętrznie przedrostek `Maui`, a analiza błędów przełącza zestaw typów przez `mauiDialect`. Po zmianach w `wpf/studio/` uruchom też `tests/inf04.test.js`.
15. **Android:** osobny kurs `/android` ze środowiskiem w układzie Android Studio (własne ikony, bez logo). Całość jest symulacją w JS; nie ma Android SDK ani kompilatora.
    - Zadanie ma `main` (ścieżka pliku zapisywanego we wspólnym `drafts`), `code`, `files`, `open`, `solution` (pliki) i `appChecks`. Pozostałe pliki są różnicami w `android-files-<id>` (`storage.js`). Inne klucze: `android-breakpoints-<id>`, `android-data-<id>` (SharedPreferences i pliki aplikacji), `android-studio-layout-v1`. Zachowaj je.
    - `kotlinParser.js`, `kotlinRuntime.js`, `kotlinLibrary.js`, `values.js` — parser i interpreter Kotlina na generatorach. `apiKotlin.js` i `apiAndroid.js` to deklaracje bibliotek; korzystają z nich analiza, podpowiedzi i interpreter. Nowa funkcja wymaga deklaracji oraz implementacji w `kotlinLibrary.js` albo `androidClasses.js`.
    - `apiExtra.js` — klasy biblioteczne napisane w Kotlinie razem z działaniem (java.time, Timer, ListAdapter). Najprościej dodawać tam to, co nie wymaga dostępu do widoków. `MISSING` w `analysis.js` to lista bibliotek, których nie ma, z podpowiedzią zamiennika.
    - `androidCore.js` — aktywności, pętla zdarzeń, timery, korutyny i okna; `views.js` i `androidLayout.js` — atrybuty i układ widoków; `AndroidView.jsx` — rysowanie. Testy używają `virtualClock`, więc czekanie nic nie trwa.
    - `analysis.js` zgłasza błędy kompilacji. Wzorcowe rozwiązania i lekcje nie mogą mieć żadnych uwag.
    - Projektant (`Designer.jsx`, `designModel.js`) zmienia tylko potrzebne fragmenty XML. Używaj `insertEdit` z `designModel.js`, bo wersja dla XAML ma inne wcięcia atrybutów.
    - Reguły układania są w `designModel.js` (wstawianie, przesuwanie, połączenia) i `arrange.js` (Align, Chains, Center, Infer Constraints). Panel Attributes to `AttributesPanel.jsx`, jego pozycje opisuje `layoutInfo.js`, a pełna lista atrybutów jest w `attributeData.js` (wygenerowana z plików attrs.xml, nie edytuj jej ręcznie). Menu i pasek projektanta buduje `designMenu.js`.
    - Liczby formatuje się jak w `en-US` (kropka dziesiętna). Zadania i arkusz `examAndroid` mają własne treści.

16. **Przewijanie:** Bootstrap włącza płynne przewijanie strony, więc przy zmianie widoku podawaj `behavior: 'instant'` (`toTop` w `App.jsx`).
17. **Układ kursu:** na komputerze dolny pasek jest przyklejony (`sticky`), a panel boczny ma wybór kursu i skróty do stron egzaminu. Kolory nowych elementów bierz ze zmiennych `--lab-…`, bo liczniki z wpisanymi na stałe kolorami były nieczytelne w jasnym motywie.
18. **Wspólne udogodnienia:** `SearchDialog.jsx` (wyszukiwarka, Ctrl+K poza edytorami), `editorPrefs.js` (wielkość czcionki; każdy `monacoSetup.js` woła `connectEditors`), atrybut `data-syntax` na `<html>` (wyłączone kolorowanie), „Wróć do mojego kodu” (`replaced` w `App.jsx`), `useSplit.js` (klucz `programming-lab-split`), `useModal` w `WorkspaceComponents.jsx` (fokus w oknach dialogowych; użyj go w każdym nowym oknie).
19. **Kilka kart:** `App.jsx` słucha zdarzenia `storage` i przejmuje postęp, motyw i ustawienia edytora zapisane w innej karcie, żeby starsza karta ich nie nadpisała. Klucze eksportuje `progress.js`.
20. **Podpowiedzi w podglądzie React:** `Preview.jsx` pokazuje komunikat, gdy uczeń próbuje zmienić pole z `value`/`checked` bez `onChange` (React w wersji produkcyjnej nic o tym nie mówi). W kursach Python i Django Ctrl+Enter sprawdza zadanie.

## Wskazówki przy zmianach

- Odpowiadaj użytkownikowi po polsku i zachowuj polski język interfejsu.
- Trzymaj lekcje i zadania danego kursu w jego własnym folderze `src/features/{bootstrap,react,python,wpf,django,android}/`; współdzielone elementy UI umieszczaj w `src/components/`.
- Przy dodawaniu kursu, kategorii lub zadań sprawdź konfigurację tras w `src/App.jsx`, funkcje `coursePath()`/`parseCoursePath()`, widoki kursu oraz liczniki progresu na stronie głównej i w sidebarze.
- Nie zmieniaj slugów istniejących tras bez aktualizacji mapowania zgodności; istniejące linki i zakładki użytkownika powinny dalej działać.
- Zachowuj niezapisane zmiany użytkownika. Nie przywracaj ani nie czyść `dist/` automatycznie; zawartość tego folderu jest generowana przez build i może być śledzona w Git.
- Przed większą zmianą sprawdź `git status`, aby nie nadpisać cudzej pracy. Uruchamiaj testy lub dodatkową weryfikację zgodnie z bieżącą prośbą użytkownika.

## Ostatni znany stan

- Wszystkie kursy mają działające sprawdzanie, listę wymagań lub testów i wzorcowe rozwiązania.
- Kategorię „Algorytmy i listy” w Pythonie połączono z „Aplikacje i dane”; stary adres obsługuje `MERGED` w `courses.js`.
- Dawne adresy kategorii z literą „ł” (np. `/bootstrap/uk-ad-strony`) nadal prowadzą we właściwe miejsce.
- `npm run build` i `npm test` kończą się powodzeniem. Uruchamianie WPF przez .NET nie było sprawdzane na prawdziwym Windowsie.
