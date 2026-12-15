import { CODE, MORE } from './bank.js'

// Pytania przygotowujące do części pisemnej INF.04. Pierwsza odpowiedź w zapisie jest poprawna; kolejność miesza się przy wyświetlaniu.
// [pytanie, [poprawna, błędna, błędna, błędna], wyjaśnienie]
const SETS = {
  podstawy: ['Podstawy informatyki', 'INF.04.2', [
    ['Kolor #FF8000 w zapisie RGB to:', ['rgb(255, 128, 0)', 'rgb(255, 80, 0)', 'rgb(240, 128, 0)', 'rgb(255, 0, 128)'], 'FF to 255, 80 szesnastkowo to 8 · 16 = 128, a 00 to 0.'],
    ['Liczba 1011₂ zapisana dziesiętnie to:', ['11', '13', '7', '22'], '8 + 0 + 2 + 1 = 11.'],
    ['Liczba 45 w systemie dwójkowym to:', ['101101', '110101', '101011', '100101'], '32 + 8 + 4 + 1 = 45, czyli 101101.'],
    ['Liczba 2F₁₆ zapisana dziesiętnie to:', ['47', '31', '215', '45'], '2 · 16 + 15 = 47.'],
    ['Ile różnych wartości przechowa jeden bajt bez znaku?', ['256', '255', '128', '512'], '8 bitów daje 2⁸ = 256 wartości: od 0 do 255.'],
    ['Wynik działania 1010₂ AND 0110₂ to:', ['0010', '1110', '1100', '0000'], 'AND daje 1 tylko tam, gdzie obie liczby mają 1.'],
    ['Algorytm zapisany jako kolejne kroki w zwykłym języku to:', ['lista kroków', 'schemat blokowy', 'kod maszynowy', 'diagram klas'], 'Schemat blokowy jest graficzny, a lista kroków słowna.'],
    ['Który symbol schematu blokowego oznacza warunek?', ['romb', 'prostokąt', 'równoległobok', 'owal'], 'Prostokąt to operacja, równoległobok wejście lub wyjście, a owal początek i koniec.'],
    ['Rezultatem 17 % 5 jest:', ['2', '3', '3,4', '0'], 'Operator % zwraca resztę: 17 = 3 · 5 + 2.'],
    ['Wartość wyrażenia 7 / 2 dla dwóch liczb int w C# wynosi:', ['3', '3,5', '4', '1'], 'Dzielenie liczb całkowitych obcina część ułamkową.'],
    ['Kompresja bezstratna to taka, po której:', ['dane da się odtworzyć dokładnie', 'plik ma zawsze połowę rozmiaru', 'ginie część szczegółów obrazu', 'plik jest zaszyfrowany'], 'Przykłady formatów bezstratnych to ZIP i PNG.'],
  ]],
  algorytmy: ['Algorytmy i struktury danych', 'INF.04.3', [
    ['Struktura, z której element dodany ostatnio zdejmuje się jako pierwszy, to:', ['stos', 'kolejka', 'drzewo', 'tablica'], 'Stos działa według zasady LIFO: last in, first out.'],
    ['Kolejka działa według zasady:', ['FIFO', 'LIFO', 'FILO', 'SOLID'], 'First in, first out: pierwszy wchodzi, pierwszy wychodzi.'],
    ['Złożoność sortowania bąbelkowego w typowym przypadku to:', ['O(n²)', 'O(n)', 'O(log n)', 'O(1)'], 'Dwie zagnieżdżone pętle po n elementów.'],
    ['Wyszukiwanie binarne wymaga, żeby dane były:', ['posortowane', 'unikalne', 'liczbami całkowitymi', 'zapisane w pliku'], 'W każdym kroku odrzuca połowę zbioru, więc musi znać kierunek.'],
    ['Złożoność wyszukiwania binarnego to:', ['O(log n)', 'O(n)', 'O(n²)', 'O(n!)'], 'Zakres zmniejsza się o połowę w każdym kroku.'],
    ['Ile najwyżej porównań wykona wyszukiwanie liniowe w zbiorze 100 elementów?', ['100', '7', '50', '10 000'], 'W najgorszym razie sprawdzi każdy element.'],
    ['Algorytm, który w każdym kroku wybiera najkorzystniejszą lokalnie opcję, to algorytm:', ['zachłanny', 'rekurencyjny', 'dziel i zwyciężaj', 'losowy'], 'Przykład: wydawanie reszty od największego nominału.'],
    ['Funkcja, która wywołuje samą siebie, jest:', ['rekurencyjna', 'iteracyjna', 'wirtualna', 'abstrakcyjna'], 'Rekurencja potrzebuje warunku zakończenia.'],
    ['Metoda „dziel i zwyciężaj” jest podstawą sortowania:', ['szybkiego (quicksort)', 'bąbelkowego', 'przez wybieranie', 'przez wstawianie'], 'Quicksort dzieli zbiór na części i sortuje je osobno.'],
    ['Czemu służy wartownik w wyszukiwaniu liniowym?', ['pozwala pominąć sprawdzanie końca tablicy', 'sortuje tablicę', 'usuwa powtórzenia', 'szyfruje dane'], 'Szukana wartość na końcu gwarantuje zatrzymanie pętli.'],
    ['Wynikiem algorytmu Euklidesa dla liczb 24 i 36 jest:', ['12', '72', '6', '60'], 'Algorytm oblicza największy wspólny dzielnik.'],
    ['Struktura złożona z węzłów, w której każdy element wskazuje następny, to:', ['lista jednokierunkowa', 'tablica', 'macierz', 'rekord'], 'Tablica zajmuje ciągły obszar pamięci i nie potrzebuje wskaźników.'],
  ]],
  projekt: ['Projektowanie i cykl życia aplikacji', 'INF.04.3', [
    ['W modelu kaskadowym kolejny etap zaczyna się:', ['po zakończeniu poprzedniego', 'co dwa tygodnie', 'równolegle z poprzednim', 'po analizie ryzyka w każdym cyklu'], 'Etapy następują po sobie bez powrotów.'],
    ['Model, w którym każdy cykl zawiera analizę ryzyka, to model:', ['spiralny', 'kaskadowy', 'przyrostowy', 'V'], 'Analiza ryzyka jest główną cechą modelu spiralnego.'],
    ['Krótki, stały okres pracy zespołu w Scrumie to:', ['sprint', 'backlog', 'kanban', 'release'], 'Sprint trwa zwykle od jednego do czterech tygodni.'],
    ['Kto w Scrumie ustala kolejność zadań w rejestrze produktu?', ['Product Owner', 'Scrum Master', 'tester', 'każdy programista'], 'Product Owner odpowiada za wartość produktu.'],
    ['Diagram UML, który pokazuje aktorów i funkcje systemu, to diagram:', ['przypadków użycia', 'klas', 'sekwencji', 'wdrożenia'], 'Aktor to rola użytkownika albo zewnętrzny system.'],
    ['Wymaganie „strona ładuje się poniżej 2 sekund” jest wymaganiem:', ['niefunkcjonalnym', 'funkcjonalnym', 'biznesowym', 'prawnym'], 'Opisuje jakość działania, a nie funkcję.'],
    ['Wzorzec, który dzieli aplikację na model, widok i kontroler, to:', ['MVC', 'Singleton', 'DRY', 'CRUD'], 'Oddziela dane, prezentację i obsługę żądań.'],
    ['Wzorzec, który gwarantuje jeden egzemplarz klasy, to:', ['Singleton', 'Factory', 'Observer', 'Adapter'], 'Konstruktor jest prywatny, a obiekt zwraca metoda statyczna.'],
    ['Skrót CRUD oznacza operacje:', ['tworzenia, odczytu, zmiany i usuwania', 'kopiowania, zapisu, uruchamiania i debugowania', 'kompilacji i publikacji', 'kodowania znaków'], 'Create, Read, Update, Delete.'],
    ['Makieta interfejsu bez działającego kodu to:', ['prototyp graficzny (mockup)', 'kompilat', 'repozytorium', 'test jednostkowy'], 'Pozwala omówić układ ekranu przed programowaniem.'],
    ['Pielęgnacja oprogramowania (maintenance) obejmuje:', ['poprawki i zmiany po wdrożeniu', 'wybór języka programowania', 'pierwszą analizę wymagań', 'projekt bazy danych'], 'To ostatni i zwykle najdłuższy etap życia aplikacji.'],
  ]],
  obiekty: ['Programowanie obiektowe', 'INF.04.4', [
    ['Ukrywanie pól klasy i udostępnianie ich przez metody to:', ['hermetyzacja', 'dziedziczenie', 'polimorfizm', 'kompilacja'], 'Inna nazwa to enkapsulacja.'],
    ['Pole protected jest dostępne:', ['w klasie i klasach potomnych', 'wszędzie', 'tylko w tej klasie', 'tylko w metodzie Main'], 'private ogranicza dostęp do samej klasy, a public go nie ogranicza.'],
    ['Kilka metod o tej samej nazwie i różnych parametrach to:', ['przeciążanie', 'nadpisywanie', 'dziedziczenie', 'abstrakcja'], 'Nadpisywanie (override) zmienia metodę odziedziczoną o tych samych parametrach.'],
    ['Pole statyczne należy do:', ['klasy, więc jest wspólne dla obiektów', 'każdego obiektu osobno', 'metody, która je utworzyła', 'klasy bazowej każdego typu'], 'Dlatego nadaje się na licznik utworzonych obiektów.'],
    ['Klasy abstrakcyjnej nie można:', ['utworzyć przez new', 'dziedziczyć', 'wyposażyć w metody', 'umieścić w osobnym pliku'], 'Służy jako klasa bazowa.'],
    ['Metoda wywoływana automatycznie przy tworzeniu obiektu to:', ['konstruktor', 'destruktor', 'getter', 'interfejs'], 'Destruktor działa przy usuwaniu obiektu.'],
    ['Interfejs w C# określa:', ['jakie metody musi mieć klasa', 'wygląd okna', 'sposób kompilacji', 'prywatne pola klasy'], 'To umowa: klasa, która go implementuje, dostarcza te metody.'],
    ['Wywołanie tej samej metody na obiektach różnych klas z różnym skutkiem to:', ['polimorfizm', 'hermetyzacja', 'rekurencja', 'serializacja'], 'Wykonuje się wersja metody właściwa dla rzeczywistego typu obiektu.'],
    ['Ile razy wykona się pętla for (int i = 2; i < 10; i += 3)?', ['3', '4', '2', '8'], 'Zmienna i przyjmuje wartości 2, 5 i 8.'],
    ['Jaka jest wartość x po kodzie: int x = 5; int y = x++ * 2;', ['6', '5', '10', '12'], 'x++ zwraca starą wartość 5, a potem zwiększa x do 6. Zmienna y ma 10.'],
    ['W C# klasa może dziedziczyć po:', ['jednej klasie i wielu interfejsach', 'wielu klasach', 'jednej klasie i jednym interfejsie', 'żadnej klasie'], 'Wielodziedziczenie klas istnieje w C++ i Pythonie.'],
    ['Wyjątek obsługuje się w bloku:', ['catch (w Pythonie except)', 'finally', 'switch', 'using'], 'Blok finally wykonuje się zawsze, ale nie obsługuje wyjątku.'],
  ]],
  desktop: ['Aplikacje desktopowe', 'INF.04.5', [
    ['Okno, które blokuje resztę aplikacji do czasu zamknięcia, jest:', ['modalne', 'niemodalne', 'potomne', 'zadokowane'], 'W WPF otwiera je ShowDialog(), a niemodalne — Show().'],
    ['Język opisu interfejsu w WPF to:', ['XAML', 'HTML', 'JSON', 'SCSS'], 'XAML to odmiana XML.'],
    ['Panel WPF, który układa kontrolki w wierszach i kolumnach, to:', ['Grid', 'StackPanel', 'Canvas', 'WrapPanel'], 'StackPanel układa kontrolki jedna za drugą.'],
    ['Stan kontrolki, która odbiera znaki z klawiatury, to:', ['focus', 'hover', 'disabled', 'binding'], 'Aktywność przenosi się klawiszem Tab.'],
    ['Kontrolka do wyboru dokładnie jednej opcji z grupy to:', ['RadioButton', 'CheckBox', 'Slider', 'TextBox'], 'CheckBox pozwala zaznaczyć dowolną liczbę opcji.'],
    ['Która biblioteka służy do budowy okien w Javie?', ['Swing', 'WPF', 'Qt Designer', 'Electron'], 'WPF należy do .NET, a Electron korzysta z JavaScriptu.'],
    ['Wiązanie danych (data binding) w WPF:', ['łączy właściwość kontrolki z danymi', 'łączy dwa pliki projektu', 'kompiluje XAML', 'tworzy instalator'], 'Zmiana danych może automatycznie odświeżyć kontrolkę.'],
    ['Atrybut x:Name w XAML:', ['udostępnia kontrolkę w kodzie C#', 'ustawia tekst kontrolki', 'zmienia tytuł okna', 'dodaje zdarzenie'], 'Nazwa staje się polem klasy okna.'],
    ['Reakcję programu na kliknięcie przycisku zapisuje się w:', ['procedurze obsługi zdarzenia', 'konstruktorze klasy Button', 'pliku projektu', 'arkuszu stylów'], 'W XAML wskazuje ją atrybut Click.'],
    ['Długie obliczenia wykonane w wątku interfejsu powodują, że okno:', ['przestaje odpowiadać', 'zamyka się', 'przyspiesza', 'zmienia motyw'], 'Takie zadania przenosi się do osobnego wątku albo używa async/await.'],
  ]],
  mobilne: ['Aplikacje mobilne', 'INF.04.6', [
    ['Kontrolka Switch w .NET MAUI ma stan zapisany we właściwości:', ['IsToggled', 'IsChecked', 'Value', 'Enabled'], 'IsChecked ma CheckBox, a Value — Slider i Stepper.'],
    ['Zdarzenie kliknięcia przycisku w .NET MAUI to:', ['Clicked', 'Click', 'onTap', 'Pressed_Click'], 'Click to nazwa z WPF.'],
    ['Plik z uprawnieniami i głównymi ustawieniami aplikacji Android to:', ['AndroidManifest.xml', 'build.gradle', 'strings.xml', 'MainActivity.kt'], 'Wpisuje się tam na przykład dostęp do internetu.'],
    ['Jeden ekran aplikacji w systemie Android to zwykle:', ['Activity (aktywność)', 'Intent', 'Service', 'Manifest'], 'Intent służy między innymi do przejścia na inny ekran.'],
    ['Pole tekstowe z podpowiedzią w .NET MAUI tworzy znacznik:', ['<Entry Placeholder="…" />', '<TextBox Hint="…" />', '<Input Text="…" />', '<Label Placeholder="…" />'], 'Pole wielowierszowe to Editor.'],
    ['Znacznik OnPlatform w XAML pozwala:', ['ustawić inną wartość dla Androida i iOS', 'uruchomić emulator', 'dodać bazę danych', 'obrócić ekran'], 'Często służy do różnych marginesów na obu systemach.'],
    ['Język zalecany przez Google do tworzenia aplikacji Android to:', ['Kotlin', 'Swift', 'Ruby', 'PHP'], 'Swift służy do programowania na iOS.'],
    ['Gest dotknięcia kontrolki Image w MAUI obsługuje:', ['TapGestureRecognizer ze zdarzeniem Tapped', 'zdarzenie Clicked kontrolki Image', 'atrybut onclick', 'właściwość IsTouched'], 'Image nie ma zdarzenia Clicked; ma je ImageButton.'],
    ['Plik instalacyjny aplikacji Android ma rozszerzenie:', ['.apk', '.ipa', '.exe', '.jar'], 'Do sklepu Google Play wysyła się także format .aab.'],
    ['Aplikacja PWA to:', ['strona internetowa, którą można zainstalować', 'aplikacja napisana w Swift', 'emulator telefonu', 'plugin Android Studio'], 'Może działać bez sieci dzięki service workerowi.'],
    ['Emulator w Android Studio służy do:', ['uruchamiania aplikacji bez telefonu', 'projektowania ikon', 'publikacji w sklepie', 'kompresji obrazów'], 'Udaje urządzenie o wybranej wersji systemu i rozmiarze ekranu.'],
  ]],
  web: ['Zaawansowane aplikacje webowe', 'INF.04.7', [
    ['Domyślny port serwera deweloperskiego Angulara to:', ['4200', '3000', '8080', '5432'], 'Port 3000 był domyślny w Create React App, a Vite używa 5173.'],
    ['Hook do przechowywania stanu komponentu React to:', ['useState', 'useEffect', 'useRef', 'useMemo'], 'Zwraca parę: wartość i funkcję, która ją zmienia.'],
    ['Atrybut klasy CSS w JSX zapisuje się jako:', ['className', 'class', 'cssClass', 'styleName'], 'class jest słowem zastrzeżonym w JavaScripcie.'],
    ['Obiekt reprezentujący wynik operacji asynchronicznej w JavaScripcie to:', ['Promise', 'Callback', 'Event', 'Symbol'], 'Wynik odbiera się przez then albo await.'],
    ['TypeScript to:', ['JavaScript z kontrolą typów', 'framework CSS', 'baza danych', 'następca HTML'], 'Przed uruchomieniem zamienia się go na JavaScript.'],
    ['Angular, w odróżnieniu od Reacta, jest:', ['pełnym frameworkiem z routingiem i formularzami', 'biblioteką stylów', 'językiem programowania', 'serwerem HTTP'], 'React to biblioteka do budowy interfejsu.'],
    ['Dane z komponentu rodzica do dziecka w React przekazuje się przez:', ['props', 'state dziecka', 'localStorage', 'cookies'], 'Dziecko nie zmienia otrzymanych props.'],
    ['Format najczęściej używany przez REST API to:', ['JSON', 'CSV', 'DOCX', 'YAML'], 'Tekst JSON zamienia na obiekt JSON.parse.'],
    ['Metoda HTTP przeznaczona do usuwania zasobu to:', ['DELETE', 'GET', 'POST', 'PATCH'], 'GET odczytuje, POST tworzy, PUT i PATCH zmieniają.'],
    ['Kod odpowiedzi HTTP 404 oznacza:', ['nie znaleziono zasobu', 'błąd serwera', 'brak uprawnień', 'sukces'], 'Błędy serwera zaczynają się od 5, a brak uprawnień to 403.'],
    ['Atrybut key przy elementach listy w React:', ['pozwala rozpoznać elementy przy zmianach', 'ustawia kolejność sortowania', 'szyfruje dane', 'jest widoczny dla użytkownika'], 'Powinien być stały i niepowtarzalny, np. id z danych.'],
    ['Polecenie, które instaluje zależności z package.json, to:', ['npm install', 'npm start', 'node init', 'npx update'], 'npm start uruchamia skrypt start z tego pliku.'],
  ]],
  testy: ['Testowanie i dokumentacja', 'INF.04.8', [
    ['Test sprawdzający jedną metodę w oderwaniu od reszty programu to test:', ['jednostkowy', 'integracyjny', 'systemowy', 'akceptacyjny'], 'Test integracyjny sprawdza współpracę modułów.'],
    ['Testowanie bez znajomości kodu to metoda:', ['czarnej skrzynki', 'białej skrzynki', 'szarej listy', 'debugowania'], 'W metodzie białej skrzynki tester zna kod.'],
    ['Testy wydajnościowe sprawdzają:', ['szybkość i zachowanie pod obciążeniem', 'poprawność tłumaczeń', 'zgodność kolorów', 'pisownię w kodzie'], 'Mierzą na przykład czas odpowiedzi przy wielu użytkownikach.'],
    ['Miejsce, w którym debugger zatrzymuje program, to:', ['punkt przerwania (breakpoint)', 'punkt przywracania', 'commit', 'wyjątek'], 'Po zatrzymaniu można sprawdzić wartości zmiennych.'],
    ['Ponowne testy po zmianie kodu, które wykrywają nowe błędy w starych funkcjach, to testy:', ['regresji', 'alfa', 'obciążeniowe', 'użyteczności'], 'Warto je automatyzować.'],
    ['Wartości brzegowe dla przedziału 1–10 to między innymi:', ['0, 1, 10, 11', '3, 5, 7', 'tylko 5', '100, 1000'], 'Najwięcej błędów kryje się po obu stronach granic.'],
    ['Biblioteka do testów jednostkowych w Pythonie to:', ['unittest', 'NUnit', 'JUnit', 'Jest'], 'NUnit działa w C#, JUnit w Javie, a Jest w JavaScripcie.'],
    ['Testy przeprowadzane przez klienta przed odbiorem to testy:', ['akceptacyjne', 'jednostkowe', 'integracyjne', 'dymne'], 'Potwierdzają, że program spełnia wymagania.'],
    ['Komentarz dokumentacyjny metody powinien zawierać:', ['opis, parametry i zwracaną wartość', 'cały kod metody', 'hasło autora', 'historię awarii'], 'Egzaminator sprawdza te pola w części z dokumentacją.'],
    ['Błąd, po którym program działa, ale daje zły wynik, to błąd:', ['logiczny', 'składniowy', 'kompilacji', 'łączenia'], 'Kompilator go nie wykryje — pomagają testy.'],
    ['Metodyka, w której test powstaje przed kodem, to:', ['TDD', 'OOP', 'MVC', 'RAD'], 'Test-Driven Development: test, kod, poprawa kodu.'],
  ]],
  praca: ['Git, zespół i BHP', 'INF.04.1, 10, 11', [
    ['Polecenie, które zapisuje zmiany w lokalnym repozytorium, to:', ['git commit', 'git push', 'git clone', 'git pull'], 'git push wysyła zapisane zmiany na serwer.'],
    ['Nową gałąź w Git tworzy polecenie:', ['git branch nazwa', 'git merge nazwa', 'git add nazwa', 'git log nazwa'], 'git merge łączy gałęzie.'],
    ['Konflikt w Git powstaje, gdy:', ['dwie osoby zmieniły te same wiersze', 'plik jest za duży', 'brakuje internetu', 'repozytorium jest publiczne'], 'Trzeba ręcznie wybrać właściwą wersję.'],
    ['Górna krawędź monitora powinna znajdować się:', ['na wysokości oczu lub nieco niżej', 'pół metra nad oczami', 'na wysokości łokci', 'za oknem'], 'Głowa pozostaje wtedy w naturalnej pozycji.'],
    ['Po godzinie ciągłej pracy przy monitorze pracownikowi przysługuje przerwa:', ['5 minut', '30 minut', '1 godzina', '1 minuta'], 'Wlicza się ona do czasu pracy.'],
    ['Palący się komputer pod napięciem gasi się gaśnicą:', ['śniegową lub proszkową', 'wodną', 'pianową', 'wiadrem wody'], 'Woda i piana przewodzą prąd.'],
    ['Pierwszym krokiem pomocy osobie porażonej prądem jest:', ['odłączenie źródła prądu', 'podanie wody', 'sztuczne oddychanie', 'przeniesienie poszkodowanego'], 'Dotknięcie osoby pod napięciem zagraża ratującemu.'],
    ['Asertywność oznacza:', ['wyrażanie zdania z szacunkiem dla innych', 'uleganie każdej prośbie', 'narzucanie swojej woli', 'unikanie rozmów'], 'To postawa między uległością a agresją.'],
    ['Wykres Gantta przedstawia:', ['zadania projektu na osi czasu', 'strukturę klas', 'sprzedaż produktu', 'połączenia sieciowe'], 'Pokazuje także zależności między zadaniami.'],
    ['Burza mózgów służy do:', ['zebrania wielu pomysłów bez oceniania', 'oceny pracowników', 'podpisania umowy', 'testowania programu'], 'Ocena pomysłów następuje później.'],
    ['Licencja MIT pozwala:', ['używać i zmieniać kod, także komercyjnie', 'tylko czytać kod', 'używać kodu wyłącznie w szkole', 'usunąć informację o autorze'], 'Trzeba zachować informację o autorze i treść licencji.'],
  ]],
  angielski: ['Język angielski zawodowy', 'INF.04.9', [
    ['“The method returns null if the key is not found.” Co zwraca metoda, gdy nie ma klucza?', ['null', 'zero', 'wyjątek', 'pusty napis'], 'returns null if … not found — zwraca null, jeśli nie znaleziono.'],
    ['“deprecated” w dokumentacji oznacza, że funkcja jest:', ['wycofywana i niezalecana', 'nowa', 'szybsza od innych', 'płatna'], 'Może zniknąć w następnej wersji.'],
    ['“This parameter is optional” znaczy, że parametr:', ['można pominąć', 'jest wymagany', 'musi być liczbą', 'jest błędny'], 'Wymagany parametr to required parameter.'],
    ['“index out of range” to komunikat o:', ['odwołaniu poza tablicę', 'braku pamięci', 'złym haśle', 'braku pliku'], 'Pojawia się na przykład dla tab[10] w tablicy dziesięcioelementowej.'],
    ['“array” po polsku to:', ['tablica', 'pętla', 'zmienna', 'klasa'], 'Pętla to loop, a zmienna — variable.'],
    ['“The array must be sorted before calling this function.” Przed wywołaniem trzeba:', ['posortować tablicę', 'wyczyścić tablicę', 'skopiować tablicę', 'odwrócić tablicę'], 'must be sorted before — musi być posortowana przed.'],
    ['“inheritance” to w programowaniu obiektowym:', ['dziedziczenie', 'hermetyzacja', 'interfejs', 'wyjątek'], 'Hermetyzacja to encapsulation.'],
    ['“Pull request” to:', ['prośba o włączenie zmian do projektu', 'pobranie pliku z internetu', 'zgłoszenie awarii sieci', 'usunięcie gałęzi'], 'Zespół może przejrzeć kod przed połączeniem zmian.'],
    ['“Jump search divides the array into blocks.” Algorytm dzieli tablicę na:', ['bloki', 'litery', 'bajty', 'klasy'], 'Wyszukiwanie skokowe sprawdza najpierw końce bloków.'],
    ['“throws an exception” znaczy:', ['zgłasza wyjątek', 'usuwa wyjątek', 'zapisuje plik', 'ignoruje błąd'], 'Wyjątek obsługuje się w bloku catch.'],
    ['“case-sensitive” oznacza, że program:', ['rozróżnia wielkie i małe litery', 'ignoruje spacje', 'działa tylko w systemie Windows', 'sortuje alfabetycznie'], 'Dla niego „Ala” i „ala” to różne napisy.'],
  ]],
}

const hash = (text) => { let value = 7; for (const char of text) value = (value * 31 + char.codePointAt(0)) >>> 0; return value.toString(36) }
// Identyfikator powstaje z treści, więc zapisana historia przetrwa dopisanie nowych pytań.
const entry = (id, topic, [question, answers, why], code = '') => ({ id: `${id}-${hash(question + code)}`, question, code, answers, why, topic })
export const questionSets = Object.entries(SETS).map(([id, [title, unit, questions]]) => ({ id, title, unit, questions: [...[...questions, ...MORE[id]].map((row) => entry(id, title, row)), ...CODE.filter(([set]) => set === id).map(([, , question, code, answers, why]) => entry(id, title, [question, answers, why], code))] }))
export const questionBank = questionSets.flatMap((set) => set.questions)

export const EXAM = { count: 40, minutes: 60, pass: 20 }
export const SET_SIZE = 15
export const PASS = 0.8
const theory = (task) => ({ workspace: 'quiz', level: 'TEORIA', code: '', ...task })
export const theoryTasks = [
  ...questionSets.map((set) => theory({ id: `inf04-teoria-${set.id}`, category: 'inf04-theory', title: set.title, unit: set.unit, questions: set.questions, task: `${SET_SIZE} pytań wylosowanych z ${set.questions.length} w tym dziale. Każde ma jedną poprawną odpowiedź, a wyjaśnienie zobaczysz od razu. Zaliczenie: ${SET_SIZE * PASS} poprawnych odpowiedzi. Zakres: ${set.unit}.`, hint: 'Najpierw odrzuć odpowiedzi, które na pewno są błędne.' })),
  theory({ id: 'inf04-teoria-egzamin', category: 'inf04-exam', level: 'EGZAMIN', title: 'Próbny egzamin pisemny', mode: 'exam', task: `Jak na egzaminie: ${EXAM.count} losowych pytań, ${EXAM.minutes} minut i jedna poprawna odpowiedź w każdym pytaniu. Do zaliczenia potrzebujesz ${EXAM.pass} punktów (50%). Wyniki i wyjaśnienia zobaczysz na końcu. Bazę pytań wybierzesz przed startem.`, hint: 'Odpowiedz na wszystkie pytania. Za błędną odpowiedź nie ma punktów ujemnych.' }),
]
export const reviewTask = theory({ id: 'inf04-teoria-bledy', category: 'inf04-exam', title: 'Powtórka błędnych pytań', mode: 'mistakes', task: `Pytania, na które ostatnio odpowiedziałeś źle albo wcale, w próbnych egzaminach i zestawach tematycznych. Najwyżej ${SET_SIZE * 2} naraz. Poprawna odpowiedź usuwa pytanie z powtórki.`, hint: 'Przeczytaj wyjaśnienie także wtedy, gdy trafisz w dobrą odpowiedź.' })
