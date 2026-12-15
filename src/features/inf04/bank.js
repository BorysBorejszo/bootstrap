// Rozszerzona baza pytań do części pisemnej INF.04. Pytania są własne; zakres pochodzi z informatora CKE i publicznych zestawień tematów.
// Wiersz: pytanie ¦ odpowiedź poprawna ¦ błędna ¦ błędna ¦ błędna ¦ wyjaśnienie. Kolejność odpowiedzi miesza widok.
const rows = (text) => text.trim().split('\n').map((line) => { const [question, a, b, c, d, why] = line.split('¦').map((part) => part.trim()); return [question, [a, b, c, d], why] })

export const MORE = {
  podstawy: rows(String.raw`
Ile kibibajtów (KiB) ma jeden mebibajt (MiB)? ¦ 1024 ¦ 1000 ¦ 1048 ¦ 100 ¦ Przedrostki binarne rosną co 2¹⁰ = 1024. Dla MB i kB w układzie SI byłoby to 1000.
Liczba 77₈ zapisana dziesiętnie to: ¦ 63 ¦ 77 ¦ 56 ¦ 70 ¦ 7 · 8 + 7 = 63.
Liczba 200 w systemie szesnastkowym to: ¦ C8 ¦ C0 ¦ B8 ¦ D8 ¦ 12 · 16 + 8 = 200, a 12 zapisuje się jako C.
Liczba 1111 0000₂ zapisana szesnastkowo to: ¦ F0 ¦ E0 ¦ 0F ¦ FF ¦ Każde cztery bity odpowiadają jednej cyfrze: 1111 to F, 0000 to 0.
Składowa zielona koloru #2E7D32 ma wartość dziesiętną: ¦ 125 ¦ 46 ¦ 50 ¦ 113 ¦ Zielona to druga para: 7D = 7 · 16 + 13 = 125.
Wynik działania 1100₂ OR 0101₂ to: ¦ 1101 ¦ 0100 ¦ 1001 ¦ 1111 ¦ OR daje 1, gdy co najmniej jeden bit jest równy 1.
Wynik działania 1100₂ XOR 1010₂ to: ¦ 0110 ¦ 1110 ¦ 1000 ¦ 0001 ¦ XOR daje 1 tylko dla różnych bitów.
Przesunięcie liczby całkowitej o jeden bit w lewo (x << 1) oznacza: ¦ pomnożenie przez 2 ¦ podzielenie przez 2 ¦ dodanie 1 ¦ zmianę znaku ¦ Każda pozycja w systemie dwójkowym jest warta dwa razy więcej.
Negacją warunku (a > 5 && b < 3) jest: ¦ a <= 5 || b >= 3 ¦ a <= 5 && b >= 3 ¦ a < 5 || b > 3 ¦ a > 5 || b < 3 ¦ Prawo De Morgana: zaprzecza się oba warunki i zamienia „i” na „lub”.
Ile bitów ma jeden bajt? ¦ 8 ¦ 4 ¦ 10 ¦ 16 ¦ Osiem bitów daje 256 kombinacji.
Kodowanie, które zapisuje polskie litery i zawiera w sobie ASCII, to: ¦ UTF-8 ¦ Morse ¦ BCD ¦ Base64 ¦ Pierwsze 128 znaków UTF-8 ma te same kody co ASCII.
Które pamięci są ulotne? ¦ RAM ¦ ROM ¦ SSD ¦ dysk HDD ¦ Po wyłączeniu zasilania RAM traci zawartość.
Najszybszy z wymienionych nośników to dysk: ¦ SSD NVMe ¦ SSD SATA ¦ HDD 7200 obr./min ¦ HDD 5400 obr./min ¦ NVMe korzysta z magistrali PCIe, szybszej od SATA.
Protokół przeznaczony do przesyłania plików to: ¦ FTP ¦ SMTP ¦ DNS ¦ DHCP ¦ SMTP wysyła pocztę, DNS tłumaczy nazwy, a DHCP przydziela adresy.
Który protokół gwarantuje dostarczenie danych we właściwej kolejności? ¦ TCP ¦ UDP ¦ IP ¦ ICMP ¦ TCP potwierdza odbiór i ponawia wysyłkę. UDP tego nie robi.
Domyślny port protokołu HTTPS to: ¦ 443 ¦ 80 ¦ 21 ¦ 22 ¦ Port 80 należy do HTTP, 21 do FTP, a 22 do SSH.
Czym różni się HTTPS od HTTP? ¦ szyfruje przesyłane dane ¦ działa bez serwera ¦ kompresuje obrazy ¦ nie używa adresów ¦ Dane zabezpiecza protokół TLS.
Zadaniem serwera DNS jest: ¦ zamiana nazwy domeny na adres IP ¦ przydzielanie adresów MAC ¦ filtrowanie wirusów ¦ wysyłanie poczty ¦ Dzięki temu w przeglądarce wpisujemy nazwę zamiast liczb.
Kompilator to program, który: ¦ tłumaczy kod źródłowy na postać wykonywalną ¦ wykonuje kod wiersz po wierszu ¦ wyszukuje błędy logiczne ¦ przechowuje wersje plików ¦ Wykonywaniem kodu na bieżąco zajmuje się interpreter.
Które stwierdzenie o języku Python jest prawdziwe? ¦ typ zmiennej wynika z przypisanej wartości ¦ każdą zmienną trzeba zadeklarować z typem ¦ bloki obejmują klamry ¦ instrukcje musi kończyć średnik ¦ Python ma typowanie dynamiczne, a bloki wyznacza wcięcie.
Algorytm zapisany językiem zbliżonym do programowania, ale bez ścisłej składni, to: ¦ pseudokod ¦ kod bajtowy ¦ kod maszynowy ¦ skrypt powłoki ¦ Pozwala skupić się na logice zamiast na składni.
Zmienna logiczna może przyjąć: ¦ dwie wartości ¦ dowolną liczbę całkowitą ¦ trzy wartości ¦ jeden znak ¦ Są to prawda i fałsz.
Do przechowywania kwot pieniędzy w C# najlepiej nadaje się typ: ¦ decimal ¦ float ¦ double ¦ byte ¦ decimal zapisuje ułamki dziesiętne dokładnie, a float i double w przybliżeniu.
Pojedynczy znak w C# i Javie zapisuje się w: ¦ apostrofach ¦ cudzysłowie ¦ nawiasach kwadratowych ¦ odwrotnych apostrofach ¦ 'a' to char, a "a" to napis.
Skrót CDN oznacza: ¦ sieć serwerów dostarczających treści z bliskiej lokalizacji ¦ centralną bazę danych ¦ język opisu danych ¦ protokół szyfrowania ¦ CDN skraca czas wczytywania, bo plik przychodzi z pobliskiego serwera.
Chmura w modelu SaaS udostępnia: ¦ gotową aplikację przez internet ¦ same maszyny wirtualne ¦ wyłącznie sieć ¦ sprzęt do zabrania do domu ¦ IaaS daje infrastrukturę, PaaS platformę, a SaaS gotowy program.
Kontener Docker zawiera: ¦ aplikację razem z jej zależnościami ¦ cały fizyczny serwer ¦ tylko dokumentację ¦ kopię systemu Windows ¦ Dzięki temu aplikacja działa tak samo na różnych komputerach.
Normalizacja bazy danych służy głównie do: ¦ usunięcia powtarzających się danych ¦ zaszyfrowania tabel ¦ przyspieszenia internetu ¦ zmiany koloru raportów ¦ Dane zapisane raz trudniej rozspójnić.
Klucz podstawowy tabeli: ¦ jednoznacznie wskazuje wiersz ¦ może się powtarzać ¦ zawsze jest napisem ¦ szyfruje tabelę ¦ Nie może też mieć wartości NULL.
Polecenie SQL, które pobiera dane, to: ¦ SELECT ¦ INSERT ¦ UPDATE ¦ DROP ¦ INSERT dodaje, UPDATE zmienia, a DROP usuwa tabelę.
`),
  algorytmy: rows(String.raw`
Złożoność odczytu elementu tablicy o podanym indeksie to: ¦ O(1) ¦ O(n) ¦ O(log n) ¦ O(n²) ¦ Adres elementu oblicza się wprost z indeksu.
Dwie zagnieżdżone pętle, każda po n przebiegów, dają złożoność: ¦ O(n²) ¦ O(2n) ¦ O(n) ¦ O(log n) ¦ Wnętrze wykona się n · n razy.
Najgorszy przypadek sortowania szybkiego to: ¦ O(n²) ¦ O(n) ¦ O(n log n) ¦ O(1) ¦ Dzieje się tak, gdy podział jest skrajnie nierówny. Średnio jest O(n log n).
Funkcję „Cofnij” w edytorze najprościej oprzeć na: ¦ stosie ¦ kolejce ¦ drzewie ¦ tablicy jednoelementowej ¦ Ostatnia czynność jest cofana jako pierwsza, czyli LIFO.
Zadania drukowania w kolejności zgłoszeń przechowuje: ¦ kolejka ¦ stos ¦ zbiór ¦ słownik ¦ Kolejka działa według zasady FIFO.
Struktura przechowująca pary klucz–wartość to: ¦ słownik ¦ stos ¦ kolejka ¦ lista ¦ W C# to Dictionary, w Pythonie dict, a w C++ map.
Zbiór (set) różni się od listy tym, że: ¦ nie przechowuje powtórzeń ¦ ma zawsze 10 elementów ¦ przechowuje tylko napisy ¦ jest zawsze pusty ¦ Dodanie istniejącej wartości nic nie zmienia.
Iterator służy do: ¦ przechodzenia po kolejnych elementach kolekcji ¦ sortowania kolekcji ¦ usuwania kolekcji z pamięci ¦ szyfrowania danych ¦ Pętla foreach korzysta z iteratora.
Ostatni element tablicy o n elementach ma w C++ indeks: ¦ n - 1 ¦ n ¦ 0 ¦ n + 1 ¦ Numeracja zaczyna się od 0.
Ile elementów ma tablica double ceny[4][7]? ¦ 28 ¦ 11 ¦ 47 ¦ 24 ¦ 4 wiersze po 7 kolumn to 28 elementów.
Przekątna główna macierzy kwadratowej to elementy, dla których: ¦ indeks wiersza równa się indeksowi kolumny ¦ suma indeksów jest parzysta ¦ indeks wiersza wynosi 0 ¦ wartość jest największa ¦ Są to tab[0][0], tab[1][1] i kolejne.
Sito Eratostenesa wyznacza: ¦ liczby pierwsze ¦ największy wspólny dzielnik ¦ medianę ¦ silnię ¦ Kolejno wykreśla wielokrotności.
Wystarczy sprawdzić dzielniki liczby n do: ¦ pierwiastka z n ¦ n + 1 ¦ n do kwadratu ¦ liczby 10 ¦ Większy dzielnik ma zawsze parę mniejszą od pierwiastka.
Sortowanie bąbelkowe polega na: ¦ zamianie sąsiednich elementów ¦ dzieleniu zbioru na połowy ¦ losowaniu kolejności ¦ wstawianiu do drzewa ¦ Po każdym przejściu największy element trafia na koniec.
Sortowanie przez wstawianie: ¦ umieszcza kolejny element w już uporządkowanej części ¦ szuka za każdym razem minimum ¦ zawsze wymaga rekurencji ¦ działa tylko dla napisów ¦ Tak układa się karty w ręce.
Złożoność pamięciowa opisuje: ¦ ile pamięci potrzebuje algorytm ¦ ile wierszy ma kod ¦ jak długo trwa kompilacja ¦ ilu programistów go pisze ¦ Złożoność obliczeniowa opisuje liczbę operacji.
Rekurencja bez warunku zakończenia prowadzi do: ¦ przepełnienia stosu ¦ błędu składni ¦ usunięcia pliku ¦ szybszego działania ¦ Każde wywołanie zajmuje miejsce na stosie.
Szyfr Cezara polega na: ¦ przesunięciu liter o stałą liczbę pozycji ¦ zapisaniu tekstu od końca ¦ zamianie liter na liczby pierwsze ¦ usunięciu samogłosek ¦ Deszyfrowanie to przesunięcie o klucz ujemny.
Szyfrowanie symetryczne używa: ¦ jednego klucza do szyfrowania i deszyfrowania ¦ dwóch różnych kluczy ¦ braku klucza ¦ klucza zmienianego co literę ¦ Szyfrowanie asymetryczne ma klucz publiczny i prywatny.
Funkcja skrótu (hash) jest: ¦ jednokierunkowa ¦ odwracalna ¦ losowa dla tych samych danych ¦ rodzajem kompresji stratnej obrazu ¦ Z hasha nie da się wprost odtworzyć hasła.
Ile razy trzeba podzielić na pół zbiór 1024 elementów, żeby został jeden? ¦ 10 ¦ 512 ¦ 100 ¦ 24 ¦ 2¹⁰ = 1024.
Lista dwukierunkowa różni się od jednokierunkowej tym, że element: ¦ zna także poprzednika ¦ ma dwie wartości ¦ jest posortowany ¦ ma stały indeks ¦ Dzięki temu po liście można iść w obie strony.
Element drzewa, który nie ma dzieci, to: ¦ liść ¦ korzeń ¦ krawędź ¦ wierzchołek główny ¦ Korzeń nie ma rodzica.
W schemacie blokowym operację, na przykład x = x + 1, umieszcza się w: ¦ prostokącie ¦ rombie ¦ owalu ¦ równoległoboku ¦ Romb oznacza warunek, a równoległobok wejście lub wyjście.
Minimum z tablicy najlepiej szukać, zaczynając od: ¦ pierwszego elementu tablicy ¦ zera ¦ liczby 100 ¦ długości tablicy ¦ Zero dałoby zły wynik, gdy wszystkie liczby są dodatnie.
Medianą zbioru 3, 9, 1, 7, 5 jest: ¦ 5 ¦ 1 ¦ 9 ¦ 25 ¦ Po posortowaniu 1, 3, 5, 7, 9 środkowa jest liczba 5.
`),
  projekt: rows(String.raw`
Pierwszym krokiem tworzenia aplikacji na zamówienie jest: ¦ zebranie wymagań ¦ napisanie kodu ¦ wdrożenie ¦ testowanie ¦ Bez wymagań nie wiadomo, co ma powstać.
Diagram Gantta nie pokazuje wprost: ¦ jakości kodu ¦ czasu trwania zadań ¦ kolejności zadań ¦ terminów ¦ To harmonogram na osi czasu.
Skrót SMART opisuje: ¦ dobrze sformułowany cel ¦ rodzaj testów ¦ system kontroli wersji ¦ wzorzec projektowy ¦ Cel ma być konkretny, mierzalny, osiągalny, istotny i określony w czasie.
Litera S w SOLID oznacza, że klasa: ¦ ma jedną odpowiedzialność ¦ jest statyczna ¦ ma jeden obiekt ¦ nie ma metod ¦ Single Responsibility Principle.
Zasada DRY zaleca: ¦ unikanie powtarzania kodu ¦ pisanie długich funkcji ¦ brak komentarzy ¦ kopiowanie klas ¦ Don't Repeat Yourself: powtórzony fragment przenosi się do funkcji.
Zasada KISS zaleca: ¦ prostotę rozwiązania ¦ szyfrowanie kodu ¦ użycie wielu wzorców naraz ¦ pracę w parach ¦ Keep It Simple: prostszy kod łatwiej utrzymać.
Wzorzec, który daje prosty interfejs do złożonego systemu, to: ¦ Fasada ¦ Singleton ¦ Obserwator ¦ Iterator ¦ Klient korzysta z jednej klasy zamiast wielu.
Wzorzec, w którym obiekty są powiadamiane o zmianie innego obiektu, to: ¦ Obserwator ¦ Fabryka ¦ Adapter ¦ Fasada ¦ Na nim opiera się obsługa zdarzeń.
Wzorzec, który dopasowuje niezgodny interfejs klasy do oczekiwanego, to: ¦ Adapter ¦ Singleton ¦ Budowniczy ¦ Strategia ¦ Działa jak przejściówka.
W MVVM dane i polecenia dla widoku udostępnia: ¦ ViewModel ¦ Controller ¦ Router ¦ Model ¦ Widok łączy się z nim przez wiązanie danych.
Codzienne krótkie spotkanie zespołu scrumowego trwa do: ¦ 15 minut ¦ 2 godzin ¦ 1 dnia ¦ 1 godziny ¦ Zespół omawia postęp i przeszkody.
Lista zadań wybranych na bieżący sprint to: ¦ Sprint Backlog ¦ Product Owner ¦ Burndown ¦ Release ¦ Product Backlog zawiera całą listę produktu.
Kto dba o przestrzeganie zasad Scruma i usuwa przeszkody? ¦ Scrum Master ¦ Product Owner ¦ klient ¦ administrator bazy ¦ Nie wydaje poleceń zespołowi, tylko mu pomaga.
Tablica Kanban pokazuje: ¦ zadania w kolumnach według stanu ¦ strukturę klas ¦ koszty projektu ¦ wyniki testów wydajności ¦ Typowe kolumny to: do zrobienia, w trakcie, gotowe.
Agile stawia na: ¦ reagowanie na zmiany ¦ sztywny plan na lata ¦ pracę bez klienta ¦ obszerną dokumentację zamiast programu ¦ Mówi o tym Manifest Agile.
Skrót RAD oznacza: ¦ szybkie tworzenie aplikacji ¦ losowy dostęp do dysku ¦ zdalną administrację ¦ rejestr awarii ¦ Rapid Application Development: prototypy i gotowe komponenty.
Skrót IDE oznacza: ¦ zintegrowane środowisko programistyczne ¦ interfejs dysku sieciowego ¦ system identyfikacji ¦ język opisu danych ¦ Łączy edytor, kompilator i debugger.
Framework różni się od biblioteki tym, że: ¦ narzuca strukturę i sam wywołuje kod programisty ¦ nie zawiera kodu ¦ działa tylko w przeglądarce ¦ jest zawsze płatny ¦ Kod biblioteki wywołuje programista.
Relację „jest rodzajem” na diagramie klas przedstawia: ¦ dziedziczenie ¦ kompozycja ¦ agregacja ¦ zależność ¦ Kompozycja i agregacja oznaczają „składa się z”.
Trzy sekcje klasy na diagramie UML to: ¦ nazwa, pola, metody ¦ nazwa, autor, data ¦ wejście, wyjście, błąd ¦ kod, testy, opis ¦ Od góry: nazwa, atrybuty i operacje.
Znak minus przed polem na diagramie UML oznacza: ¦ dostęp prywatny ¦ wartość ujemną ¦ pole statyczne ¦ pole usunięte ¦ Plus oznacza public, a # protected.
Kolejność wywołań między obiektami w czasie przedstawia diagram: ¦ sekwencji ¦ klas ¦ wdrożenia ¦ pakietów ¦ Czas płynie na nim z góry na dół.
Analiza ryzyka w projekcie polega na: ¦ ustaleniu zagrożeń i sposobu reakcji ¦ liczeniu linii kodu ¦ wyborze koloru strony ¦ pisaniu testów ¦ Ocenia się prawdopodobieństwo i skutki.
Prototyp aplikacji tworzy się po to, by: ¦ wcześnie zebrać uwagi użytkownika ¦ zastąpić testy ¦ uniknąć wdrożenia ¦ zmniejszyć bazę danych ¦ Poprawki na tym etapie są najtańsze.
Optymalizacja aplikacji ma na celu: ¦ zwiększenie wydajności ¦ dodanie funkcji ¦ zmianę licencji ¦ usunięcie dokumentacji ¦ Na przykład krótszy czas odpowiedzi.
Wdrożenie aplikacji to: ¦ uruchomienie jej w środowisku docelowym ¦ napisanie pierwszej funkcji ¦ wybór języka ¦ rysowanie diagramu ¦ Od tej chwili korzystają z niej użytkownicy.
CI/CD oznacza: ¦ automatyczne budowanie, testowanie i dostarczanie zmian ¦ ręczne kopiowanie plików na serwer ¦ rodzaj bazy danych ¦ szkolenie zespołu ¦ Continuous Integration i Continuous Delivery.
W architekturze klient–serwer klient: ¦ wysyła żądania ¦ przechowuje całą bazę wszystkich użytkowników ¦ przydziela adresy IP ¦ zarządza innymi klientami ¦ Serwer odbiera żądanie i odsyła odpowiedź.
`),
  obiekty: rows(String.raw`
Obiekt to: ¦ egzemplarz klasy ¦ nazwa metody ¦ plik z kodem ¦ rodzaj pętli ¦ Klasa jest opisem, a obiekt powstaje na jej podstawie.
Składowa prywatna klasy jest dostępna: ¦ tylko w tej klasie ¦ w klasach potomnych ¦ w całym programie ¦ w tym samym folderze ¦ Klasom potomnym dostęp daje protected.
Słowo kluczowe dziedziczenia w Javie to: ¦ extends ¦ inherits ¦ base ¦ : ¦ W C# i C++ używa się dwukropka.
Interfejs w Javie implementuje się słowem: ¦ implements ¦ extends ¦ interface ¦ using ¦ extends służy do dziedziczenia po klasie.
Zapis class Kot : Zwierze w C# oznacza, że Zwierze jest klasą: ¦ bazową ¦ pochodną ¦ statyczną ¦ zaprzyjaźnioną ¦ Kot przejmuje jej składowe.
Metodę, którą można nadpisać w C#, oznacza się słowem: ¦ virtual ¦ static ¦ const ¦ sealed ¦ W klasie potomnej używa się override.
Słowo this w metodzie oznacza: ¦ bieżący obiekt ¦ klasę bazową ¦ ostatni argument ¦ metodę główną ¦ W Pythonie tę rolę pełni self.
Konstruktor klasy bazowej w Pythonie wywołuje: ¦ super().__init__() ¦ base() ¦ this.__init__() ¦ parent.init() ¦ W C# służy do tego base(...) po dwukropku.
Destruktor w C++ dla klasy Plik ma nazwę: ¦ ~Plik ¦ delete Plik ¦ !Plik ¦ Plik_end ¦ Wywołuje się przy usuwaniu obiektu.
Metoda statyczna: ¦ nie wymaga utworzenia obiektu ¦ ma dostęp do this ¦ działa tylko raz ¦ nie przyjmuje parametrów ¦ Wywołuje się ją przez nazwę klasy.
Właściwość w C# z blokami get i set służy do: ¦ kontrolowanego dostępu do pola ¦ tworzenia pętli ¦ obsługi wyjątków ¦ dziedziczenia ¦ W set można sprawdzić poprawność wartości.
Funkcja zaprzyjaźniona (friend) w C++: ¦ ma dostęp do prywatnych składowych klasy ¦ jest zawsze wirtualna ¦ należy do klasy bazowej ¦ nie może przyjmować argumentów ¦ Sama nie jest metodą tej klasy.
Klasa, po której nie można dziedziczyć, ma w C# słowo: ¦ sealed ¦ abstract ¦ partial ¦ virtual ¦ W Javie służy do tego final.
Instrukcja, która zgłasza wyjątek w C#, C++ i Javie, to: ¦ throw ¦ catch ¦ raise ¦ error ¦ raise jest w Pythonie.
Blok finally wykonuje się: ¦ niezależnie od wystąpienia wyjątku ¦ tylko po wyjątku ¦ tylko bez wyjątku ¦ przed blokiem try ¦ Nadaje się do zamykania plików.
Odwołanie do nieistniejącego indeksu tablicy w Javie zgłasza: ¦ ArrayIndexOutOfBoundsException ¦ NullPointerException ¦ ArithmeticException ¦ IOException ¦ Dzielenie liczb całkowitych przez zero daje ArithmeticException.
Operator porównania równości w C++ i C# to: ¦ == ¦ = ¦ := ¦ equals ¦ Pojedynczy znak = przypisuje wartość.
Zapis if (x = 5) w C++: ¦ przypisuje 5 i jest zawsze prawdziwy ¦ porównuje x z 5 ¦ nie kompiluje się ¦ jest zawsze fałszywy ¦ W C# taki zapis dla int jest błędem kompilacji.
Operator & przed nazwą zmiennej w C++ (np. &x) zwraca: ¦ adres zmiennej ¦ wartość zmiennej ¦ negację ¦ rozmiar typu ¦ Wartość spod adresu odczytuje operator *.
Przekazanie parametru przez referencję oznacza, że funkcja: ¦ może zmienić zmienną wywołującego ¦ dostaje kopię ¦ nie widzi zmiennej ¦ zwraca zawsze null ¦ W C# używa się ref, a w C++ znaku &.
Pętla, która zawsze wykona się przynajmniej raz, to: ¦ do…while ¦ while ¦ for ¦ foreach ¦ Warunek sprawdza się dopiero po wykonaniu bloku.
Instrukcja continue: ¦ przechodzi do następnego przebiegu pętli ¦ kończy pętlę ¦ kończy program ¦ powtarza ten sam przebieg ¦ Pętlę kończy break.
Krotka (tuple) w Pythonie: ¦ nie może być zmieniona po utworzeniu ¦ przechowuje tylko liczby ¦ jest zawsze posortowana ¦ ma najwyżej dwa elementy ¦ Niezmienne są też napisy.
Instrukcja with open("a.txt") as plik w Pythonie: ¦ sama zamknie plik ¦ usunie plik po odczycie ¦ zaszyfruje plik ¦ otworzy plik dwa razy ¦ Plik zostanie zamknięty także po wyjątku.
W Pythonie nową klasę definiuje słowo: ¦ class ¦ def ¦ struct ¦ object ¦ def definiuje funkcję.
Szablony w C++ i typy generyczne w C# pozwalają: ¦ pisać kod dla wielu typów danych ¦ tworzyć strony HTML ¦ ukrywać pola ¦ przyspieszyć dysk ¦ Przykład: List<T>.
Struktura i unia w języku C różnią się tym, że pola unii: ¦ zajmują to samo miejsce w pamięci ¦ są zawsze prywatne ¦ muszą być napisami ¦ mają stałe wartości ¦ Dlatego naraz można przechować jedną wartość.
Biblioteka dynamiczna w systemie Windows ma rozszerzenie: ¦ .dll ¦ .lib ¦ .so ¦ .obj ¦ .so występuje w systemie Linux.
`),
  desktop: rows(String.raw`
Panel WPF, który układa kontrolki jedna pod drugą, to: ¦ StackPanel ¦ Canvas ¦ Grid ¦ DockPanel ¦ Kierunek zmienia właściwość Orientation.
Panel WPF, w którym podaje się współrzędne kontrolki, to: ¦ Canvas ¦ StackPanel ¦ WrapPanel ¦ UniformGrid ¦ Służą do tego Canvas.Left i Canvas.Top.
Odstęp między krawędzią kontrolki a jej zawartością w WPF ustala: ¦ Padding ¦ Margin ¦ Border ¦ Spacing ¦ Margin to odstęp na zewnątrz kontrolki.
Tekst na przycisku WPF ustawia właściwość: ¦ Content ¦ Text ¦ Caption ¦ Value ¦ Text mają TextBox i TextBlock.
Zapis <RowDefinition Height="2*" /> oznacza wiersz: ¦ dwa razy wyższy od wiersza * ¦ o wysokości 2 pikseli ¦ widoczny dwa razy ¦ o wysokości zawartości ¦ Gwiazdka dzieli wolne miejsce proporcjonalnie.
Zapis Height="Auto" w definicji wiersza oznacza: ¦ wysokość dopasowaną do zawartości ¦ całe wolne miejsce ¦ wysokość ekranu ¦ brak wiersza ¦ Wolne miejsce zajmuje wiersz z gwiazdką.
Kontrolka WPF do wpisywania hasła to: ¦ PasswordBox ¦ TextBlock ¦ RichTextBox ¦ SecretBox ¦ Tekst odczytuje się z właściwości Password.
Kontrolka, w której wybiera się jedną pozycję z rozwijanej listy, to: ¦ ComboBox ¦ ListView ¦ TreeView ¦ Slider ¦ ListBox pokazuje pozycje cały czas.
Kolekcja, która powiadamia WPF o dodaniu elementu, to: ¦ ObservableCollection ¦ List ¦ Array ¦ Dictionary ¦ Zwykła lista nie odświeża kontrolki.
Interfejs, który zgłasza zmianę właściwości obiektu, to: ¦ INotifyPropertyChanged ¦ IDisposable ¦ IEnumerable ¦ IComparable ¦ Korzysta z niego wiązanie danych.
Wiązanie Mode=TwoWay oznacza, że: ¦ zmiana działa w obie strony ¦ działają dwa okna ¦ dane zapisują się dwa razy ¦ wiązanie działa raz ¦ Kontrolka zmienia dane, a dane kontrolkę.
Okno komunikatu w WPF i Windows Forms wyświetla: ¦ MessageBox.Show() ¦ alert() ¦ print() ¦ JOptionPane ¦ JOptionPane należy do biblioteki Swing.
Główne okno w bibliotece Swing tworzy klasa: ¦ JFrame ¦ Window ¦ Form ¦ Stage ¦ Stage to okno w JavaFX.
Wieloplatformowa biblioteka okienkowa dla C++ to: ¦ Qt ¦ WPF ¦ Swing ¦ UIKit ¦ Działa w systemach Windows, Linux i macOS.
Standardowa biblioteka okienkowa Pythona to: ¦ Tkinter ¦ Django ¦ NumPy ¦ Flask ¦ Django i Flask służą do aplikacji webowych.
Electron tworzy aplikacje desktopowe w: ¦ HTML, CSS i JavaScripcie ¦ C# i XAML ¦ Swifcie ¦ PHP ¦ Aplikacja działa na silniku Chromium.
Zdarzenie zgłaszane po wejściu kursora do pola tekstowego to: ¦ GotFocus ¦ Click ¦ LostFocus ¦ KeyUp ¦ LostFocus zgłasza się po opuszczeniu pola.
Wciśnięcie klawisza w WPF obsługuje zdarzenie: ¦ KeyDown ¦ MouseDown ¦ TextBlock ¦ Loaded ¦ KeyUp zgłasza się po puszczeniu klawisza.
Wartość zaznaczenia CheckBox w WPF odczytuje się z: ¦ IsChecked ¦ IsToggled ¦ Selected ¦ Value ¦ Może przyjąć true, false albo null.
Grupę przycisków RadioButton w WPF, które się wykluczają, można wskazać przez: ¦ GroupName ¦ TabIndex ¦ Tag ¦ Margin ¦ Bez niej decyduje wspólny panel.
Właściwość x:Class w pliku XAML wskazuje: ¦ klasę C# powiązaną z oknem ¦ styl CSS ¦ plik ikony ¦ rodzaj przycisku ¦ To klasa z pliku .xaml.cs.
Zasób zdefiniowany w Window.Resources pobiera się w XAML przez: ¦ {StaticResource nazwa} ¦ {Binding nazwa} ¦ #nazwa ¦ @nazwa ¦ Zasobem może być na przykład styl.
Technologia Windows Forms, w odróżnieniu od WPF: ¦ nie korzysta z XAML ¦ działa tylko w przeglądarce ¦ nie ma zdarzeń ¦ wymaga Javy ¦ Układ okna zapisuje się w niej w kodzie C#.
Okno wyboru pliku do odczytu w WPF tworzy klasa: ¦ OpenFileDialog ¦ SaveFileDialog ¦ FileStream ¦ FolderView ¦ SaveFileDialog wskazuje miejsce zapisu.
Metoda ShowDialog() w WPF zwraca wartość: ¦ po zamknięciu okna ¦ zanim okno się pojawi ¦ co sekundę ¦ nigdy ¦ Kod wywołujący czeka na zamknięcie okna modalnego.
`),
  mobilne: rows(String.raw`
Natywne aplikacje na iOS pisze się obecnie głównie w języku: ¦ Swift ¦ Kotlin ¦ Dart ¦ C++ ¦ Kotlin jest językiem aplikacji Android.
Flutter korzysta z języka: ¦ Dart ¦ Java ¦ TypeScript ¦ Swift ¦ Jeden kod działa na Androidzie i iOS.
React Native pozwala tworzyć aplikacje mobilne w: ¦ JavaScripcie ¦ PHP ¦ C# ¦ Pythonie ¦ Interfejs buduje się z komponentów React.
Następcą Xamarin.Forms jest: ¦ .NET MAUI ¦ WPF ¦ Silverlight ¦ ASP.NET ¦ MAUI działa na Androidzie, iOS, macOS i Windows.
Układ .NET MAUI, który układa kontrolki pionowo, to: ¦ VerticalStackLayout ¦ LinearLayout ¦ DockPanel ¦ FlexBox ¦ LinearLayout pochodzi z systemu Android.
Odstęp między kontrolkami w VerticalStackLayout ustala: ¦ Spacing ¦ Padding ¦ Orientation ¦ Gap ¦ Padding to margines wewnętrzny całego układu.
Układ Androida, w którym pozycję określają powiązania z innymi elementami, to: ¦ ConstraintLayout ¦ LinearLayout ¦ FrameLayout ¦ TableLayout ¦ Każdy widok ma ograniczenia poziome i pionowe.
Teksty interfejsu w projekcie Android przechowuje plik: ¦ strings.xml ¦ colors.xml ¦ build.gradle ¦ AndroidManifest.xml ¦ Ułatwia to tłumaczenie aplikacji.
Obrazy w projekcie Android umieszcza się w folderze: ¦ res/drawable ¦ res/values ¦ java ¦ gradle ¦ W kodzie są dostępne jako R.drawable.nazwa.
Identyfikator kontrolki w układzie XML Androida zapisuje się jako: ¦ android:id="@+id/nazwa" ¦ x:Name="nazwa" ¦ name="nazwa" ¦ id="#nazwa" ¦ W kodzie można ją znaleźć przez findViewById.
Metoda aktywności Androida wywoływana przy jej tworzeniu to: ¦ onCreate() ¦ onStop() ¦ main() ¦ onDestroy() ¦ Ustawia się w niej układ ekranu.
Do przejścia na inny ekran w Androidzie służy: ¦ Intent ¦ Toast ¦ Bundle ¦ Manifest ¦ Przekazuje się go do startActivity.
Krótki komunikat, który sam znika z ekranu Androida, to: ¦ Toast ¦ Intent ¦ Spinner ¦ Fragment ¦ Nie wymaga reakcji użytkownika.
Lista rozwijana w Androidzie to kontrolka: ¦ Spinner ¦ SeekBar ¦ CheckBox ¦ ImageView ¦ SeekBar to suwak.
Długą listę w Androidzie wydajnie wyświetla: ¦ RecyclerView ¦ TextView ¦ ScrollBar ¦ ImageButton ¦ Używa ponownie widoków, które zniknęły z ekranu.
Jednostka rozmiaru tekstu w Androidzie, zależna od ustawień użytkownika, to: ¦ sp ¦ px ¦ dp ¦ cm ¦ dp stosuje się do wymiarów i odstępów.
Małe ilości ustawień w Androidzie zapisuje się w: ¦ SharedPreferences ¦ AndroidManifest.xml ¦ pamięci RAM ¦ Logcat ¦ Przechowują pary klucz–wartość.
Lokalna baza danych dostępna w systemach Android i iOS to: ¦ SQLite ¦ Oracle ¦ MongoDB Atlas ¦ SQL Server ¦ Cała baza mieści się w jednym pliku.
Narzędzie budujące projekty Android to: ¦ Gradle ¦ npm ¦ NuGet ¦ Maven Central ¦ Zależności wpisuje się w plikach build.gradle.
Dostęp do aparatu na telefonie wymaga: ¦ zgody użytkownika ¦ połączenia z Wi-Fi ¦ trybu samolotowego ¦ konta w sklepie ¦ Uprawnienie trzeba też zadeklarować w manifeście.
Zużycie danych w aplikacji mobilnej ogranicza: ¦ zapisywanie pobranych danych w pamięci podręcznej ¦ częste odświeżanie całej strony ¦ większe obrazy ¦ wyłączenie kompresji ¦ Cache pozwala nie pobierać tego samego drugi raz.
Opublikowanie aplikacji w App Store wymaga: ¦ konta deweloperskiego Apple ¦ pliku .apk ¦ konta Google Play ¦ serwera Windows ¦ Plik .apk jest przeznaczony dla Androida.
Interfejs dopasowany do różnych szerokości ekranu nazywa się: ¦ responsywnym ¦ statycznym ¦ modalnym ¦ natywnym ¦ Układ zmienia się na przykład po obróceniu telefonu.
Zdarzenie zmiany przełącznika Switch w .NET MAUI to: ¦ Toggled ¦ Clicked ¦ CheckedChanged ¦ ValueChanged ¦ CheckedChanged ma CheckBox, a ValueChanged — Slider.
Okno z pytaniem w .NET MAUI wyświetla: ¦ DisplayAlert ¦ MessageBox.Show ¦ alert ¦ Toast.makeText ¦ Wywołuje się je z await.
`),
  web: rows(String.raw`
Aplikacja SPA: ¦ zmienia treść bez przeładowania całej strony ¦ ma dokładnie jeden plik CSS ¦ działa bez przeglądarki ¦ wymaga osobnej strony HTML dla każdego widoku ¦ Single Page Application pobiera tylko potrzebne dane.
REST API to: ¦ sposób komunikacji oparty na zasobach i metodach HTTP ¦ biblioteka stylów ¦ rodzaj bazy danych ¦ język programowania ¦ Zasób wskazuje adres, a operację metoda.
Metoda HTTP przeznaczona do utworzenia zasobu to: ¦ POST ¦ GET ¦ DELETE ¦ HEAD ¦ GET tylko odczytuje dane.
Kod HTTP 201 oznacza: ¦ utworzono zasób ¦ brak zasobu ¦ błąd serwera ¦ przekierowanie ¦ Kody 2xx oznaczają powodzenie.
Kod HTTP 500 oznacza: ¦ wewnętrzny błąd serwera ¦ brak strony ¦ sukces ¦ brak uprawnień ¦ Błędy klienta zaczynają się od 4.
Funkcja fetch() w JavaScripcie służy do: ¦ wysyłania żądań HTTP ¦ sortowania tablic ¦ rysowania grafiki ¦ zapisywania ciasteczek ¦ Zwraca Promise.
Skrót JWT oznacza: ¦ token z danymi o użytkowniku podpisany przez serwer ¦ narzędzie do testów ¦ format grafiki ¦ protokół poczty ¦ JSON Web Token służy między innymi do uwierzytelniania.
Atak, w którym użytkownik wpisuje w formularz fragment zapytania do bazy, to: ¦ SQL injection ¦ XSS ¦ CSRF ¦ DDoS ¦ Chronią przed nim zapytania z parametrami.
Wstrzyknięcie skryptu JavaScript na stronę to atak: ¦ XSS ¦ SQL injection ¦ brute force ¦ phishing ¦ Cross-Site Scripting: treść od użytkownika trzeba zabezpieczać przed wyświetleniem.
Atak CSRF polega na: ¦ wykonaniu akcji w imieniu zalogowanego użytkownika ¦ zgadywaniu haseł ¦ przeciążeniu serwera ¦ kradzieży dysku ¦ Formularz zabezpiecza losowy token.
WebSocket umożliwia: ¦ stałą komunikację w obie strony ¦ stylowanie strony ¦ kompilację kodu ¦ dostęp do dysku ¦ Przydaje się w czatach i grach.
Dane w localStorage: ¦ zostają po zamknięciu przeglądarki ¦ znikają po odświeżeniu ¦ są wysyłane z każdym żądaniem ¦ są dostępne dla wszystkich stron ¦ sessionStorage znika po zamknięciu karty.
Plik package.json zawiera: ¦ nazwę projektu, skrypty i zależności ¦ kod komponentów ¦ style strony ¦ hasła użytkowników ¦ Na jego podstawie działa npm install.
Node.js to: ¦ środowisko uruchamiające JavaScript poza przeglądarką ¦ framework CSS ¦ przeglądarka ¦ baza danych ¦ Pozwala pisać serwer w JavaScripcie.
Redux służy do: ¦ zarządzania stanem aplikacji ¦ testowania wydajności ¦ stylowania ¦ obsługi bazy danych ¦ Stan całej aplikacji jest w jednym miejscu.
Hook, który wykonuje kod po wyrenderowaniu komponentu React, to: ¦ useEffect ¦ useState ¦ useMemo ¦ useContext ¦ Drugi argument to lista zależności.
Wirtualny DOM w React: ¦ pozwala zmienić na stronie tylko to, co się różni ¦ zastępuje serwer ¦ przechowuje hasła ¦ jest bazą danych ¦ React porównuje dwie wersje drzewa.
Składnia pozwalająca pisać znaczniki w kodzie JavaScript to: ¦ JSX ¦ JSON ¦ SASS ¦ XSLT ¦ Zamienia się ją na wywołania funkcji.
W Angularze wartość w szablonie wyświetla zapis: ¦ {{ nazwa }} ¦ { nazwa } ¦ <% nazwa %> ¦ $nazwa ¦ Pojedyncze klamry stosuje React.
Kliknięcie w szablonie Angulara obsługuje zapis: ¦ (click)="zapisz()" ¦ onClick={zapisz} ¦ @click="zapisz" ¦ v-on="zapisz" ¦ @click to skrót z Vue.
Nowy komponent Angulara tworzy polecenie: ¦ ng generate component nazwa ¦ npm install nazwa ¦ ng serve nazwa ¦ npx react nazwa ¦ ng serve uruchamia serwer deweloperski.
Framework webowy napisany w Pythonie to: ¦ Django ¦ Laravel ¦ Express ¦ Spring ¦ Laravel działa w PHP, Express w Node.js, a Spring w Javie.
Framework webowy Microsoftu dla C# to: ¦ ASP.NET Core ¦ Symfony ¦ Flask ¦ Angular ¦ Symfony jest dla PHP, a Flask dla Pythona.
Klasa Bootstrapa, która tworzy małą etykietę, np. licznik, to: ¦ badge ¦ btn ¦ alert ¦ card ¦ Kolor dodaje na przykład text-bg-primary.
Siatka Bootstrapa dzieli wiersz na: ¦ 12 kolumn ¦ 10 kolumn ¦ 16 kolumn ¦ 6 kolumn ¦ Klasa col-6 zajmuje połowę szerokości.
Układ dwuwymiarowy z wierszami i kolumnami w CSS daje: ¦ display: grid ¦ display: inline ¦ float: left ¦ position: static ¦ Flexbox układa elementy w jednym wymiarze.
Wyrażenie regularne ^\d+$ pasuje do: ¦ napisu z samych cyfr ¦ pustego napisu ¦ dowolnych liter ¦ napisu ze spacją ¦ ^ i $ to początek i koniec, a \d+ co najmniej jedna cyfra.
WCAG to: ¦ wytyczne dostępności stron internetowych ¦ format wideo ¦ biblioteka JavaScript ¦ protokół sieciowy ¦ Dotyczą na przykład kontrastu i opisów obrazów.
Atrybut, który opisuje obraz dla czytnika ekranu, to: ¦ alt ¦ src ¦ class ¦ width ¦ Tekst widać też, gdy obraz się nie wczyta.
Słowo const w JavaScripcie oznacza, że: ¦ zmiennej nie można przypisać nowej wartości ¦ obiekt nie może mieć pól ¦ zmienna jest globalna ¦ wartość musi być liczbą ¦ Zawartość tablicy lub obiektu nadal można zmieniać.
Operator === w JavaScripcie porównuje: ¦ wartość i typ ¦ tylko wartość ¦ tylko typ ¦ adresy plików ¦ 5 === "5" daje false, a 5 == "5" daje true.
Serverless oznacza, że: ¦ infrastrukturą serwerów zarządza dostawca chmury ¦ aplikacja działa bez żadnego serwera ¦ strona nie ma kodu ¦ serwer stoi u klienta ¦ Programista dostarcza funkcje i płaci za ich użycie.
`),
  testy: rows(String.raw`
Test, który sprawdza współpracę modułów, to test: ¦ integracyjny ¦ jednostkowy ¦ akceptacyjny ¦ statyczny ¦ Moduły mogą działać osobno, a zawieść razem.
Testy funkcjonalne sprawdzają: ¦ czy program robi to, co powinien ¦ zużycie pamięci ¦ czas odpowiedzi ¦ wygodę obsługi ¦ Pozostałe odpowiedzi to testy niefunkcjonalne.
Testy bezpieczeństwa polegające na kontrolowanym ataku to testy: ¦ penetracyjne ¦ regresji ¦ jednostkowe ¦ dymne ¦ Szukają słabych punktów systemu.
Testy dymne (smoke tests) sprawdzają: ¦ czy najważniejsze funkcje w ogóle działają ¦ każdy wiersz kodu ¦ odporność na ogień ¦ tłumaczenia ¦ Wykonuje się je przed dokładniejszym testowaniem.
Automatyzacja testów opłaca się szczególnie, gdy testy: ¦ często się powtarzają ¦ wykonuje się raz ¦ dotyczą gustu użytkownika ¦ nie mają oczekiwanego wyniku ¦ Maszyna powtórzy je szybko i tak samo.
Narzędzie automatyzujące testy w przeglądarce to: ¦ Selenium ¦ Photoshop ¦ Postgres ¦ Gradle ¦ Klika elementy strony tak jak użytkownik.
Zgłoszenia błędów i zadania zespół może prowadzić w: ¦ Jira ¦ Paint ¦ JUnit ¦ Nginx ¦ JUnit służy do pisania testów.
Dobre zgłoszenie błędu zawiera: ¦ kroki potrzebne do odtworzenia problemu ¦ tylko słowo „nie działa” ¦ cały kod programu ¦ nazwisko winnego ¦ Przydają się też oczekiwany i otrzymany wynik.
Test jednostkowy powinien sprawdzać: ¦ jeden przypadek ¦ cały system naraz ¦ działanie internetu ¦ wygląd okna ¦ Wtedy od razu wiadomo, co zawiodło.
Atrapa (mock) w testach to: ¦ obiekt udający prawdziwą zależność ¦ błędny test ¦ raport z testów ¦ kopia bazy produkcyjnej ¦ Pozwala testować klasę bez bazy lub sieci.
Metoda assertEqual(a, b) zgłosi niepowodzenie, gdy: ¦ a i b są różne ¦ a i b są równe ¦ a jest liczbą ¦ b jest napisem ¦ Test przechodzi dla równych wartości.
Pokrycie kodu testami informuje, jaka część kodu: ¦ została wykonana podczas testów ¦ nie ma błędów ¦ ma komentarze ¦ jest zoptymalizowana ¦ Nawet 100% nie gwarantuje braku błędów.
Praca krokowa w debuggerze (Step Over) powoduje: ¦ wykonanie jednej instrukcji ¦ zakończenie programu ¦ pominięcie wszystkich błędów ¦ ponowną kompilację ¦ Step Into wchodzi do wywoływanej metody.
Kompilator wykryje: ¦ brak średnika w C# ¦ zły wzór na pole koła ¦ niewygodny interfejs ¦ zbyt wolne działanie ¦ To błąd składni. Pozostałe ujawniają testy.
Narzędzie, które tworzy dokumentację z komentarzy w kodzie C++, to: ¦ Doxygen ¦ Docker ¦ Selenium ¦ Webpack ¦ Dla Javy istnieje Javadoc.
Znacznik @param w komentarzu dokumentacyjnym opisuje: ¦ parametr funkcji ¦ autora ¦ zwracaną wartość ¦ wersję programu ¦ Zwracaną wartość opisuje @return.
Dokumentacja przeznaczona dla osoby korzystającej z programu to dokumentacja: ¦ użytkownika ¦ techniczna ¦ testowa ¦ kodu ¦ Zawiera instrukcję obsługi.
Dobry komentarz w kodzie wyjaśnia: ¦ dlaczego kod działa w ten sposób ¦ co oznacza znak + ¦ historię całej firmy ¦ każdy nawias ¦ Oczywiste rzeczy widać w samym kodzie.
Komentarz w Pythonie zaczyna się od: ¦ # ¦ // ¦ <!-- ¦ -- ¦ // jest w C++, C#, Javie i JavaScripcie.
Nazwa zmiennej w stylu snake_case to: ¦ liczba_prob ¦ liczbaProb ¦ LiczbaProb ¦ liczba-prob ¦ Taki styl zaleca PEP 8. liczbaProb to camelCase.
Refaktoryzacja polega na: ¦ poprawie budowy kodu bez zmiany działania ¦ dodawaniu nowych funkcji ¦ usunięciu testów ¦ tłumaczeniu interfejsu ¦ Bezpieczeństwo zmian dają testy.
Przegląd kodu (code review) to: ¦ sprawdzenie zmian przez inną osobę ¦ automatyczne formatowanie ¦ test wydajności ¦ kompilacja projektu ¦ Pomaga znaleźć błędy i dzielić się wiedzą.
Testy obciążeniowe wykonuje się, by sprawdzić: ¦ działanie przy wielu użytkownikach naraz ¦ kolory przycisków ¦ licencje bibliotek ¦ pisownię ¦ Pokazują, ile ruchu wytrzyma system.
Testy alfa przeprowadza się: ¦ wewnątrz firmy przed udostępnieniem ¦ po wycofaniu programu ¦ u przypadkowych klientów ¦ przed napisaniem kodu ¦ Testy beta wykonują wybrani użytkownicy z zewnątrz.
Scenariusz testowy powinien zawierać: ¦ warunki początkowe, kroki i oczekiwany wynik ¦ tylko datę ¦ kod całej aplikacji ¦ cenę programu ¦ Dzięki temu każdy wykona test tak samo.
`),
  praca: rows(String.raw`
Polecenie, które pobiera repozytorium po raz pierwszy, to: ¦ git clone ¦ git pull ¦ git init ¦ git push ¦ git pull aktualizuje już pobrane repozytorium.
Polecenie git pull: ¦ pobiera zmiany z serwera i łączy je z lokalnymi ¦ wysyła zmiany na serwer ¦ usuwa gałąź ¦ tworzy repozytorium ¦ Wysyłaniem zajmuje się git push.
Polecenie git add: ¦ dodaje zmiany do następnego commita ¦ tworzy gałąź ¦ wysyła pliki na serwer ¦ cofa zmiany ¦ Zapisuje je dopiero git commit.
Połączenie gałęzi z bieżącą wykonuje: ¦ git merge ¦ git branch ¦ git status ¦ git tag ¦ Przy zmianach w tych samych wierszach powstaje konflikt.
Plik .gitignore wskazuje: ¦ pliki pomijane przez Git ¦ autorów projektu ¦ listę błędów ¦ hasło do serwera ¦ Zwykle są w nim node_modules i pliki tymczasowe.
GitHub to: ¦ serwis przechowujący repozytoria Git ¦ system operacyjny ¦ edytor grafiki ¦ kompilator ¦ Git jest programem, a GitHub usługą.
Parafraza w rozmowie z klientem polega na: ¦ powtórzeniu jego wypowiedzi własnymi słowami ¦ przerwaniu mu ¦ zmianie tematu ¦ ocenie jego wiedzy ¦ Pozwala upewnić się, że dobrze rozumiemy.
Technika aktywnego słuchania to: ¦ zadawanie pytań doprecyzowujących ¦ przeglądanie telefonu ¦ kończenie zdań za rozmówcę ¦ milczenie bez reakcji ¦ Pokazuje rozmówcy, że go słuchamy.
Dobry negocjator: ¦ szuka rozwiązania korzystnego dla obu stron ¦ zawsze ustępuje ¦ podnosi głos ¦ ukrywa warunki umowy ¦ To strategia wygrana–wygrana.
Kompromis oznacza, że: ¦ obie strony częściowo ustępują ¦ wygrywa jedna strona ¦ spór trwa dalej ¦ decyduje los ¦ Każdy rezygnuje z części oczekiwań.
Konstruktywna informacja zwrotna powinna dotyczyć: ¦ konkretnego zachowania lub pracy ¦ cech charakteru ¦ wyglądu ¦ plotek ¦ Odbiorca wie wtedy, co poprawić.
Delegowanie zadań to: ¦ powierzenie ich innym członkom zespołu ¦ ich usunięcie ¦ wykonanie wszystkiego samemu ¦ odłożenie na później ¦ Warto dopasować zadania do umiejętności.
Zadaniem zespołowym przy tworzeniu aplikacji jest: ¦ burza mózgów nad funkcjami ¦ wpisanie jednej metody ¦ ustawienie własnego edytora ¦ zmiana tapety ¦ Wymaga udziału wielu osób.
Wypalenie zawodowe objawia się między innymi: ¦ długotrwałym zmęczeniem i niechęcią do pracy ¦ nadmiarem energii ¦ lepszą pamięcią ¦ krótszym snem bez skutków ¦ Pomaga odpoczynek i rozłożenie obowiązków.
Środkiem ochrony zbiorowej jest: ¦ ekran wyciszający hałas ¦ kask ¦ rękawice ¦ okulary ochronne ¦ Pozostałe chronią jedną osobę, więc są środkami indywidualnymi.
Zespół cieśni nadgarstka wiąże się z: ¦ długą pracą z myszą i klawiaturą w złej pozycji ¦ słabym internetem ¦ hałasem ¦ zbyt jasnym ekranem ¦ Pomagają przerwy i prosty nadgarstek.
Podczas pracy przy biurku kąt w łokciach powinien wynosić około: ¦ 90 stopni ¦ 30 stopni ¦ 180 stopni ¦ 10 stopni ¦ Przedramiona mają oparcie, a barki są rozluźnione.
Monitor względem okna najlepiej ustawić: ¦ bokiem do okna ¦ przodem do okna za monitorem ¦ ekranem w stronę okna ¦ na parapecie ¦ Zmniejsza to odblaski i kontrast.
Europejski numer alarmowy to: ¦ 112 ¦ 911 ¦ 100 ¦ 118 ¦ Pogotowie w Polsce ma też numer 999.
Nieprzytomną osobę, która oddycha, należy: ¦ ułożyć w pozycji bezpiecznej ¦ posadzić na krześle ¦ napoić wodą ¦ zostawić samą ¦ Pozycja boczna utrzymuje drożne drogi oddechowe.
Ryzyko zawodowe to: ¦ prawdopodobieństwo szkody związanej z pracą ¦ kara za spóźnienie ¦ rodzaj umowy ¦ premia za nadgodziny ¦ Ocenia je pracodawca.
Znak CC BY oznacza, że utwór wolno wykorzystać: ¦ pod warunkiem podania autora ¦ tylko za opłatą ¦ bez podawania autora ¦ wyłącznie prywatnie ¦ Dopisek NC wyklucza użycie komercyjne.
Autorskie prawa osobiste: ¦ nie wygasają i nie można ich sprzedać ¦ trwają 10 lat ¦ przechodzą na nabywcę programu ¦ wymagają rejestracji ¦ Sprzedać można autorskie prawa majątkowe.
Opublikowanie czyjegoś zdjęcia w internecie wymaga zwykle: ¦ zgody osoby na zdjęciu ¦ zgody dostawcy internetu ¦ opłaty skarbowej ¦ podania jej adresu ¦ Wizerunek jest chroniony prawem.
Oznaczenie polskiej normy to: ¦ PN ¦ ISO ¦ EN ¦ CE ¦ ISO to normy międzynarodowe, a EN europejskie.
Wiadomość, która podszywa się pod bank i prosi o hasło, to: ¦ phishing ¦ spam reklamowy ¦ backup ¦ firewall ¦ Nie należy klikać linku ani podawać danych.
`),
  angielski: rows(String.raw`
“loop” po polsku to: ¦ pętla ¦ warunek ¦ tablica ¦ zmienna ¦ Warunek to condition.
“exception handling” to: ¦ obsługa wyjątków ¦ zarządzanie pamięcią ¦ dziedziczenie ¦ uchwyt okna ¦ Używa bloków try i catch.
“encapsulation” to: ¦ hermetyzacja ¦ dziedziczenie ¦ polimorfizm ¦ kompilacja ¦ Chodzi o ukrycie pól klasy.
“Returns the number of elements in the list.” Metoda zwraca: ¦ liczbę elementów listy ¦ pierwszy element ¦ numer listy ¦ sumę elementów ¦ number of elements to liczba elementów.
“This field is required.” znaczy, że pole: ¦ trzeba wypełnić ¦ można pominąć ¦ jest ukryte ¦ jest tylko do odczytu ¦ Pole nieobowiązkowe to optional.
“read-only” oznacza: ¦ tylko do odczytu ¦ gotowy do wydania ¦ tylko do zapisu ¦ odczytany ¦ Wartości nie można zmienić.
“Access denied” to komunikat o: ¦ odmowie dostępu ¦ udanym logowaniu ¦ braku miejsca ¦ końcu pliku ¦ denied — odmówiono.
“syntax error” to błąd: ¦ składni ¦ sieci ¦ dysku ¦ logiczny ¦ Na przykład brakujący nawias.
“The connection timed out.” oznacza, że: ¦ przekroczono czas oczekiwania ¦ połączono pomyślnie ¦ połączenie jest szyfrowane ¦ zegar się śpieszy ¦ Serwer nie odpowiedział w wyznaczonym czasie.
“To add links inside the navbar, use a list.” Aby dodać odnośniki do paska, należy użyć: ¦ listy ¦ tabeli ¦ obrazu ¦ skryptu ¦ use a list — użyj listy.
“unit test” to test: ¦ jednostkowy ¦ jedności zespołu ¦ urządzenia ¦ systemowy ¦ unit to najmniejsza testowana część.
“maintenance” w cyklu życia programu to: ¦ utrzymanie ¦ projektowanie ¦ wdrożenie ¦ analiza ¦ Wdrożenie to deployment.
“requirements” to: ¦ wymagania ¦ wyniki ¦ zasoby ¦ zadania domowe ¦ Opisują, co program ma robić.
“default value” to wartość: ¦ domyślna ¦ błędna ¦ największa ¦ ukryta ¦ Obowiązuje, gdy nie podano innej.
“Do not call this method from the UI thread.” znaczy, że metody: ¦ nie wolno wywoływać z wątku interfejsu ¦ nie wolno zmieniać ¦ trzeba użyć w oknie ¦ nie da się usunąć ¦ UI thread to wątek interfejsu użytkownika.
“nested loop” to pętla: ¦ zagnieżdżona ¦ nieskończona ¦ pusta ¦ odwrócona ¦ Pętla nieskończona to infinite loop.
“variable” to: ¦ zmienna ¦ stała ¦ wartość ¦ funkcja ¦ Stała to constant.
“source code” to: ¦ kod źródłowy ¦ kod kreskowy ¦ źródło zasilania ¦ kod pocztowy ¦ To tekst programu napisany przez programistę.
“backup” to: ¦ kopia zapasowa ¦ aktualizacja ¦ awaria ¦ instalator ¦ Aktualizacja to update.
“Make sure the server is running.” oznacza: ¦ upewnij się, że serwer działa ¦ wyłącz serwer ¦ kup serwer ¦ przenieś serwer ¦ make sure — upewnij się.
“branch” w systemie Git to: ¦ gałąź ¦ zatwierdzenie ¦ znacznik ¦ serwer ¦ Zatwierdzenie to commit.
“bug” w programowaniu to: ¦ błąd ¦ wersja ¦ dodatek ¦ komentarz ¦ Usuwanie błędów to debugging.
“The method throws an error when the argument is negative.” Błąd wystąpi dla argumentu: ¦ ujemnego ¦ dodatniego ¦ pustego ¦ równego jeden ¦ Przykład: -5.
“user-friendly interface” to interfejs: ¦ przyjazny użytkownikowi ¦ wieloosobowy ¦ społecznościowy ¦ tekstowy ¦ Jest łatwy w obsłudze.
“deployment” to: ¦ wdrożenie ¦ testowanie ¦ dokumentacja ¦ zatrudnienie ¦ Zatrudnienie to employment.
“Once the user clicks the button, the form is submitted.” Formularz zostaje wysłany: ¦ po kliknięciu przycisku ¦ po wczytaniu strony ¦ co minutę ¦ przed kliknięciem ¦ once — gdy tylko.
`),
}

// Pytania z kodem: [zestaw, język, treść, kod, odpowiedzi, wyjaśnienie]. Język pozwala testom uruchomić kod i potwierdzić wynik.
const OUT = 'Co wypisze podany program?'
export const CODE = [
  ['podstawy', 'python', OUT, 'print(17 // 5, 17 % 5)', ['3 2', '3.4 2', '2 3', '3 0'], '// to dzielenie całkowite, a % reszta z dzielenia.'],
  ['podstawy', 'python', OUT, 'print(int("101", 2))', ['5', '101', '3', '6'], 'Drugi argument int() to podstawa systemu: 101₂ = 5.'],
  ['podstawy', 'cpp', OUT, 'cout << 0x1F;', ['31', '1F', '16', '15'], '0x oznacza zapis szesnastkowy: 1 · 16 + 15 = 31.'],
  ['podstawy', 'js', OUT, 'console.log("5" + 3);', ['53', '8', '5 3', 'NaN'], 'Znak + z napisem łączy teksty, więc 3 zamienia się na "3".'],
  ['podstawy', 'js', OUT, 'console.log("5" - 3);', ['2', '53', '5-3', 'NaN'], 'Odejmowanie zamienia napis "5" na liczbę.'],
  ['podstawy', 'cs', OUT, 'int a = 7;\nint b = 2;\nConsole.WriteLine((double)a / b);', ['3,5', '3', '4', '3,0'], 'Rzutowanie na double włącza dzielenie rzeczywiste. W polskich ustawieniach separatorem jest przecinek.'],
  ['podstawy', 'python', OUT, 'print(6 & 3)', ['2', '9', '7', '3'], '110 AND 011 to 010, czyli 2.'],
  ['algorytmy', 'python', OUT, 'def f(n):\n    if n < 1:\n        return 0\n    return n + f(n - 1)\n\nprint(f(4))', ['10', '4', '24', '0'], 'Funkcja sumuje 4 + 3 + 2 + 1.'],
  ['algorytmy', 'python', OUT, 'def f(n):\n    return 1 if n <= 1 else n * f(n - 1)\n\nprint(f(5))', ['120', '15', '25', '5'], 'To silnia: 5 · 4 · 3 · 2 · 1.'],
  ['algorytmy', 'cpp', OUT, 'int a = 48, b = 18;\nwhile (b != 0) {\n    int r = a % b;\n    a = b;\n    b = r;\n}\ncout << a;', ['6', '18', '12', '0'], 'To algorytm Euklidesa, więc wynik jest największym wspólnym dzielnikiem.'],
  ['algorytmy', 'cpp', OUT, 'int suma = 0;\nint t[3][3] = {{1, 2, 3}, {4, 5, 6}, {7, 8, 9}};\nfor (int i = 0; i < 3; i++)\n    suma += t[i][i];\ncout << suma;', ['15', '45', '12', '6'], 'Pętla sumuje przekątną: 1 + 5 + 9.'],
  ['algorytmy', 'python', OUT, 'tekst = "kajak"\nprint(tekst == tekst[::-1])', ['True', 'False', 'kajak', 'None'], '[::-1] odwraca napis, a „kajak” jest palindromem.'],
  ['algorytmy', 'python', OUT, 'stos = []\nstos.append(1)\nstos.append(2)\nstos.append(3)\nprint(stos.pop(), stos.pop())', ['3 2', '1 2', '3 3', '2 1'], 'pop() zdejmuje ostatni element, czyli działa jak stos.'],
  ['algorytmy', 'js', OUT, 'let wynik = "";\nfor (const znak of "kod") wynik = znak + wynik;\nconsole.log(wynik);', ['dok', 'kod', 'kdo', 'd'], 'Każdy znak trafia na początek, więc napis się odwraca.'],
  ['algorytmy', 'python', OUT, 'liczby = [4, 9, 2, 7]\nm = liczby[0]\nfor x in liczby:\n    if x > m:\n        m = x\nprint(m)', ['9', '2', '4', '7'], 'Pętla wyszukuje największą wartość.'],
  ['algorytmy', 'cpp', 'Ile razy program wypisze gwiazdkę?', 'for (int i = 0; i < 3; i++)\n    for (int j = 0; j < i; j++)\n        cout << "*";', ['3', '9', '6', '2'], 'Wewnętrzna pętla wykona się kolejno 0, 1 i 2 razy.'],
  ['obiekty', 'cs', OUT, 'int x = 5;\nint y = ++x * 2;\nConsole.WriteLine($"{x} {y}");', ['6 12', '6 10', '5 10', '5 12'], '++x najpierw zwiększa zmienną, a potem podaje jej wartość.'],
  ['obiekty', 'csclass', OUT, 'class A { public virtual string Opis() { return "A"; } }\nclass B : A { public override string Opis() { return "B"; } }\n\nA obiekt = new B();\nConsole.WriteLine(obiekt.Opis());', ['B', 'A', 'AB', 'błąd kompilacji'], 'O wyborze metody wirtualnej decyduje rzeczywisty typ obiektu. To polimorfizm.'],
  ['obiekty', 'csclass', OUT, 'class Licznik\n{\n    public static int Ile = 0;\n    public Licznik() { Ile++; }\n}\n\nnew Licznik();\nnew Licznik();\nConsole.WriteLine(Licznik.Ile);', ['2', '0', '1', 'błąd kompilacji'], 'Pole statyczne jest wspólne, a konstruktor zwiększa je przy każdym obiekcie.'],
  ['obiekty', 'python', OUT, 'a = [1, 2, 3]\nb = a\nb.append(4)\nprint(len(a))', ['4', '3', '7', '1'], 'b = a nie kopiuje listy; obie nazwy wskazują ten sam obiekt.'],
  ['obiekty', 'python', OUT, 'class Zwierze:\n    def glos(self):\n        return "..."\n\nclass Pies(Zwierze):\n    def glos(self):\n        return "Hau"\n\nprint(Pies().glos())', ['Hau', '...', '...Hau', 'None'], 'Klasa Pies nadpisuje metodę klasy bazowej.'],
  ['obiekty', 'cpp', OUT, 'int x = 2;\nswitch (x) {\n    case 1: cout << "A";\n    case 2: cout << "B";\n    case 3: cout << "C"; break;\n    default: cout << "D";\n}', ['BC', 'B', 'BCD', 'ABC'], 'Po case 2 nie ma break, więc wykona się też case 3.'],
  ['obiekty', 'python', OUT, 'for i in range(2, 10, 3):\n    print(i, end=" ")', ['2 5 8', '2 5 8 11', '2 3 10', '3 6 9'], 'range zaczyna od 2, dodaje 3 i kończy przed 10.'],
  ['obiekty', 'python', OUT, 'try:\n    print(10 // 0)\nexcept ZeroDivisionError:\n    print("A")\nfinally:\n    print("B")', ['A, a w następnym wierszu B', 'tylko A', 'tylko B', '0 i B'], 'Wyjątek obsługuje except, a finally wykonuje się zawsze.'],
  ['obiekty', 'cpp', OUT, 'void zmien(int &a) { a = a * 2; }\n\nint main() {\n    int x = 3;\n    zmien(x);\n    cout << x;\n}', ['6', '3', '0', '9'], 'Parametr jest referencją, więc funkcja zmienia oryginalną zmienną.'],
  ['obiekty', 'cpp', OUT, 'void zmien(int a) { a = a * 2; }\n\nint main() {\n    int x = 3;\n    zmien(x);\n    cout << x;\n}', ['3', '6', '0', '9'], 'Funkcja dostaje kopię, więc oryginalna zmienna się nie zmienia.'],
  ['obiekty', 'python', OUT, 'def powitaj(imie="gość"):\n    return "Cześć, " + imie\n\nprint(powitaj())', ['Cześć, gość', 'Cześć, imie', 'Cześć, None', 'błąd braku argumentu'], 'Bez argumentu używana jest wartość domyślna.'],
  ['obiekty', 'cs', OUT, 'int[] t = { 3, 5, 8 };\nConsole.WriteLine(t[t.Length - 1]);', ['8', '3', '5', 'wyjątek indeksu'], 'Ostatni indeks to długość minus 1.'],
  ['obiekty', 'python', OUT, 'print([x * x for x in range(5) if x % 2 == 0])', ['[0, 4, 16]', '[1, 9]', '[0, 2, 4]', '[4, 16]'], 'Wyrażenie listowe bierze parzyste 0, 2, 4 i podnosi je do kwadratu.'],
  ['web', 'js', OUT, 'const liczby = [1, 2, 3, 4];\nconsole.log(liczby.filter((x) => x > 2).map((x) => x * 10).join());', ['30,40', '10,20,30,40', '3,4', '20,30,40'], 'filter zostawia 3 i 4, a map mnoży je przez 10.'],
  ['web', 'js', OUT, 'console.log([5, 1, 4].reduce((a, b) => a + b, 0));', ['10', '514', '5', '0'], 'reduce sumuje elementy, zaczynając od 0.'],
  ['web', 'js', OUT, 'const a = { x: 1 };\nconst b = a;\nb.x = 5;\nconsole.log(a.x);', ['5', '1', 'undefined', 'błąd, bo a jest const'], 'Obie stałe wskazują ten sam obiekt, a const nie chroni jego pól.'],
  ['web', 'js', OUT, 'const a = { x: 1, y: 2 };\nconst b = { ...a, x: 9 };\nconsole.log(a.x, b.x, b.y);', ['1 9 2', '9 9 2', '1 9 undefined', '9 1 2'], 'Operator ... kopiuje pola do nowego obiektu, a x zostaje nadpisane.'],
  ['web', 'js', 'W jakiej kolejności pojawią się litery?', 'console.log("A");\nPromise.resolve().then(() => console.log("B"));\nconsole.log("C");', ['A C B', 'A B C', 'B A C', 'C A B'], 'Funkcja z then wykona się dopiero po zakończeniu bieżącego kodu.'],
  ['web', 'js', OUT, 'console.log(typeof [1, 2]);', ['object', 'array', 'list', 'number'], 'Tablice są obiektami; rozpoznaje je Array.isArray.'],
  ['web', 'js', OUT, 'const { imie } = { imie: "Ola", wiek: 17 };\nconsole.log(imie);', ['Ola', '17', 'imie', 'undefined'], 'Destrukturyzacja odczytuje pole imie z obiektu.'],
  ['web', 'js', OUT, 'console.log(JSON.parse(\'{"a":[1,2,3]}\').a.length);', ['3', '1', '6', 'undefined'], 'JSON.parse tworzy obiekt, a pole a jest tablicą o trzech elementach.'],
  ['web', 'js', OUT, 'console.log(0 == "", 0 === "");', ['true false', 'true true', 'false false', 'false true'], '== zamienia typy przed porównaniem, a === porównuje też typ.'],
  ['web', '', 'Co pokaże przycisk po dwóch kliknięciach?', 'const [n, setN] = useState(0)\n\n<button onClick={() => setN(n + 2)}>{n}</button>', ['4', '2', '0', '22'], 'Każde kliknięcie dodaje 2 do stanu.'],
  ['web', '', 'Co jest błędem w tym komponencie React?', 'const [lista, setLista] = useState([])\n\nfunction dodaj(element) {\n  lista.push(element)\n}', ['stan jest zmieniany bez setLista', 'useState nie przyjmuje tablicy', 'funkcja musi być strzałkowa', 'brakuje średników'], 'React nie zauważy zmiany. Poprawnie: setLista([...lista, element]).'],
  ['web', '', 'Kiedy wykona się ten efekt?', 'useEffect(() => {\n  wczytajDane()\n}, [])', ['raz, po pierwszym wyświetleniu komponentu', 'po każdym renderowaniu', 'nigdy', 'tylko po kliknięciu'], 'Pusta lista zależności oznacza brak powodów do powtórzenia. (Tryb deweloperski StrictMode uruchamia go dodatkowo drugi raz).'],
  ['desktop', '', 'Jak zostaną ułożone przyciski?', '<StackPanel Orientation="Horizontal">\n    <Button Content="OK" />\n    <Button Content="Anuluj" />\n</StackPanel>', ['obok siebie w poziomie', 'jeden pod drugim', 'jeden na drugim', 'w przeciwnych rogach okna'], 'Bez tej właściwości StackPanel układa kontrolki pionowo.'],
  ['desktop', '', 'W którym miejscu siatki znajdzie się przycisk?', '<Button Grid.Row="1" Grid.Column="0" Content="OK" />', ['w drugim wierszu i pierwszej kolumnie', 'w pierwszym wierszu i pierwszej kolumnie', 'w pierwszym wierszu i drugiej kolumnie', 'w drugim wierszu i drugiej kolumnie'], 'Numeracja wierszy i kolumn zaczyna się od 0.'],
  ['desktop', '', 'Jakie marginesy ma kontrolka?', '<TextBox Margin="10,0,5,20" />', ['lewy 10, górny 0, prawy 5, dolny 20', 'górny 10, prawy 0, dolny 5, lewy 20', 'lewy 10, prawy 0, górny 5, dolny 20', 'wszystkie po 35'], 'Kolejność w WPF to: lewy, górny, prawy, dolny. W CSS jest inna.'],
  ['desktop', '', 'Co robi wiązanie w tym kodzie?', '<Slider x:Name="Suwak" Maximum="100" />\n<TextBlock Text="{Binding Value, ElementName=Suwak}" />', ['tekst pokazuje bieżącą wartość suwaka', 'suwak zmienia się po wpisaniu tekstu', 'tekst pokazuje słowo Value', 'suwak jest ukryty'], 'ElementName wskazuje kontrolkę, z której pochodzi wartość.'],
  ['desktop', '', 'Dlaczego ten kod zgłosi wyjątek dla pustego pola?', 'int wiek = int.Parse(Wiek.Text);', ['pustego napisu nie da się zamienić na liczbę', 'int nie przechowuje wieku', 'Text jest tylko do zapisu', 'brakuje słowa new'], 'Bezpieczniejsze jest int.TryParse, które zwraca false.'],
  ['mobilne', '', 'Co zrobi ten kod po kliknięciu przycisku?', 'private async void Zapisz_Clicked(object sender, EventArgs e)\n{\n    await DisplayAlert("Info", Imie.Text, "OK");\n}', ['pokaże okno z tekstem pola Imie', 'zapisze plik Info', 'zamknie aplikację', 'zmieni tekst przycisku na OK'], 'Argumenty DisplayAlert to tytuł, treść i tekst przycisku.'],
  ['mobilne', '', 'Na której platformie margines górny wyniesie 40?', '<OnPlatform x:TypeArguments="Thickness">\n    <On Platform="iOS" Value="0,40,0,0" />\n    <On Platform="Android" Value="0,10,0,0" />\n</OnPlatform>', ['tylko na iOS', 'tylko na Androidzie', 'na obu', 'na żadnej'], 'Druga liczba to margines górny.'],
  ['mobilne', '', 'Co widać na początku w polu Entry?', '<Entry Placeholder="Podaj imię" />', ['szary tekst podpowiedzi „Podaj imię”', 'wpisaną wartość „Podaj imię”', 'przycisk „Podaj imię”', 'zupełnie puste pole'], 'Podpowiedź znika po wpisaniu tekstu, a właściwość Text jest pusta.'],
  ['mobilne', '', 'Co opisuje ten fragment pliku AndroidManifest.xml?', '<uses-permission android:name="android.permission.INTERNET" />', ['zgodę na dostęp do internetu', 'adres strony aplikacji', 'nazwę aplikacji', 'ikonę aplikacji'], 'Bez tego wpisu aplikacja nie połączy się z siecią.'],
  ['testy', 'python', 'Dla jakiej wartości ten program wykryje błąd, jeśli pełnoletność zaczyna się w wieku 18 lat?', 'def pelnoletni(wiek):\n    return wiek > 18\n\nprint(pelnoletni(18))', ['18', '17', '19', '0'], 'Funkcja zwraca False dla 18, bo użyto > zamiast >=. Błąd kryje się na granicy.'],
  ['testy', '', 'Jaki wynik da ten test, jeśli suma(2, 2) zwraca 5?', 'def test_suma(self):\n    self.assertEqual(suma(2, 2), 4)', ['test się nie powiedzie', 'test przejdzie', 'test zostanie pominięty', 'program się nie skompiluje'], '5 i 4 są różne, więc asercja zgłosi niepowodzenie.'],
  ['testy', '', 'Co sprawdza ten test?', 'with self.assertRaises(ValueError):\n    ustaw_wiek(-1)', ['czy ujemny wiek zgłasza wyjątek', 'czy wiek zostanie zapisany', 'czy funkcja zwraca -1', 'czy funkcja działa szybko'], 'Test przejdzie tylko wtedy, gdy pojawi się ValueError.'],
  ['praca', '', 'Co oznaczają te znaczniki w pliku po poleceniu git merge?', '<<<<<<< HEAD\nkolor = "niebieski"\n=======\nkolor = "zielony"\n>>>>>>> nowy-wyglad', ['konflikt, który trzeba rozwiązać ręcznie', 'usunięty plik', 'udane połączenie', 'komentarz autora'], 'Zostaw właściwą wersję, usuń znaczniki i zrób commit.'],
  ['praca', '', 'Co zrobi ten ciąg poleceń?', 'git add .\ngit commit -m "Poprawia formularz"\ngit push', ['zapisze zmiany i wyśle je na serwer', 'pobierze projekt z serwera', 'utworzy nową gałąź', 'cofnie ostatnie zmiany'], 'add przygotowuje, commit zapisuje lokalnie, a push wysyła.'],
  ['projekt', '', 'Jaki wzorzec pokazuje ten kod?', 'class Ustawienia\n{\n    private static Ustawienia instancja;\n    private Ustawienia() { }\n    public static Ustawienia Pobierz()\n    {\n        if (instancja == null) instancja = new Ustawienia();\n        return instancja;\n    }\n}', ['Singleton', 'Obserwator', 'Fasada', 'Adapter'], 'Prywatny konstruktor i metoda statyczna pilnują jednego egzemplarza.'],
  ['projekt', '', 'Którą zasadę łamie ten kod?', 'double poleA = 3.14 * 2 * 2;\ndouble poleB = 3.14 * 5 * 5;\ndouble poleC = 3.14 * 9 * 9;', ['DRY, bo powtarza to samo obliczenie', 'hermetyzację, bo brakuje klasy', 'polimorfizm, bo brakuje override', 'żadną, bo tak jest najszybciej'], 'Obliczenie warto przenieść do jednej metody z parametrem.'],
  ['angielski', '', 'Z dokumentacji wynika, że metoda zwróci -1, gdy:', 'int IndexOf(string value)\nReturns the zero-based index of the first occurrence\nof value, or -1 if it is not found.', ['szukanego napisu nie ma', 'napis jest na początku', 'napis występuje dwa razy', 'indeks wynosi 1'], 'if it is not found — jeśli nie został znaleziony.'],
  ['angielski', '', 'Co według opisu robi parametr reverse?', 'sorted(iterable, *, key=None, reverse=False)\nIf reverse is set to True, the elements are sorted\nin descending order.', ['włącza sortowanie malejące', 'włącza sortowanie rosnące', 'usuwa powtórzenia', 'sortuje tylko napisy'], 'descending order — porządek malejący.'],
]
