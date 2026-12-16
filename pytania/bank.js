const sourceHints = {
  "EE:567": "Błąd pojawia się przy przekazaniu danych między częściami systemu. Test integracyjny sprawdza ich współpracę.",
  "EE:39": "Wystarczy wywołać jedną funkcję z danymi wejściowymi i porównać wynik z oczekiwanym.",
  "EE:2": "Podziel zapis na pary. Dla każdej liczysz pierwsza cyfra × 16 + druga. 1A = 16 + 10, 40 = 64, FF = 240 + 15.",
  "EE:165": "Algorytm Euklidesa kończy się przy reszcie zero. Ostatni niezerowy dzielnik to NWD. Dla tych liczb NWW wynosi 210.",
  "EE:410": "1010 OR 0011 daje 1011, czyli 11. Jedna kreska działa na bitach, dwie kreski sprawdzają prawdziwość warunków.",
  "EE:594": "Osiem bitów daje 2⁸ możliwości. Typ bez znaku wykorzystuje wszystkie na 0–255. Znak zwykłego char zależy od implementacji.",
  "EE:301": "sizeof oblicza rozmiar w bajtach. W tym zapisie za rezerwację surowej pamięci odpowiada malloc.",
  "EE:450": "Wyjątek propaguje się do wywołującego. Gdy nigdzie nie ma obsługi, typowy program konsolowy kończy działanie z błędem.",
  "EE:452": "Dzielnik jest znany podczas działania. Wyjątek można przechwycić w C#. Całkowite dzielenie przez zero w C++ ma inne zasady.",
  "EE:511": "Postman jest klientem API. Node.js jest środowiskiem uruchomieniowym, w którym możesz napisać własny serwer lub klienta.",
  "EE:482": "Qt zapewnia okna, kontrolki i mechanizm sygnałów i slotów. WPF kojarz z .NET, a Node.js z uruchamianiem JavaScript.",
  "EE:507": "Słowo webowy ma znaczenie. Android Studio kojarz z aplikacjami mobilnymi. Eclipse obsługuje projekty serwerowe Javy.",
  "EE:475": "IDE to Integrated Development Environment. Debugger jest jedną z jego funkcji.",
  "EE:627": "Klient wysyła żądanie, serwer egzekwuje reguły i uprawnienia, a warstwa danych utrwala zmianę.",
  "EE:188": "POST mówi, jaką metodą wysłano żądanie. JSON określa zapis danych. Odpowiedź na POST również może zawierać JSON.",
  "EE:374": "Obiekt prosty i grupa mają wspólną operację. Klient może jej użyć dla dowolnego poziomu drzewa.",
  "EE:418": "Konstruktor inicjalizuje nowy obiekt, np. przypisuje datę i pacjenta do pól.",
  "EE:606": "Interfejs określa kontrakt. Klasa abstrakcyjna też może wymagać implementacji metod i dodatkowo przechowywać wspólny stan.",
  "EE:615": "W Func ostatni parametr typu określa wynik. Tutaj funkcja przyjmuje int i zwraca double. Bez parametrów typu nie da się ustalić wyniku.",
  "EE:5": "W spirali ryzyko wyznacza pracę w kolejnym obiegu. W modelu V zestawia się etapy specyfikacji i projektowania z poziomami testów.",
  "EE:210": "Iteracja to runda pracy. Przyrost to działająca nowa część produktu. Informacja zwrotna pomaga doprecyzować wymagania.",
  "EE:360": "Iteracja to runda pracy. Przyrost to działająca nowa część produktu. Informacja zwrotna pomaga doprecyzować wymagania.",
  "EE:214": "Użytkownicy beta korzystają z wersji przed wydaniem i zgłaszają problemy w realnych warunkach.",
  "EE:357": "Zanim wdrożysz rozwiązanie, ustalasz zakres i tworzysz działający kod. W rzeczywistym procesie dochodzą m.in. projektowanie i testy.",
  "EE:345": "Specyfikacja zabezpieczeń wyjaśnia sposób ochrony zasobów. Schemat klient–serwer pokazuje podział ról technicznych.",
  "EE:383": "Kompilacja tłumaczy program do postaci docelowej lub pośredniej. Linker może utworzyć gotowy plik wykonywalny.",
  "EE:557": "Podział pozostawia jedną część długości n−1. Suma prac n + (n−1) + … rośnie kwadratowo.",
  "EE:585": "Wyrażenie niezależne od indeksu można obliczyć wcześniej. Wszystkie elementy nadal muszą zostać przetworzone.",
  "EE:588": "Suma to 18. Ostatnia operacja dzieli ją przez trzy i zmienia wynik w średnią.",
  "EE:7": "Każda liczba złożona ma dzielnik nie większy od swojego pierwiastka. Spróbuj sprawdzić w ten sposób 19 oraz 21.",
  "EE:202": "Sam romb oznacza decyzję. O powtarzaniu instrukcji mówi strzałka wracająca do tego samego warunku.",
  "EE:101": "Interpolacja oblicza wyrażenie w klamrach i wstawia wynik w tekst.",
  "EE:287": "PN to oznaczenie krajowe. PN-EN wskazuje przyjęcie normy europejskiej jako Polskiej Normy.",
  "EE:379": "Znaki towarowe, wynalazki i wzory przemysłowe łączy własność przemysłowa. Dobra niematerialne to pojęcie szersze.",
  "EE:583": "Autorstwo stanowi więź twórcy z utworem. Trzeba je odróżniać od praw do korzystania z utworu na określonych polach.",
  "EE:224": "Przedrostki binarne zmieniają się co 1024. Dziesiętny terabajt ma 1000 gigabajtów.",
  "EE:144": "Java i Kotlin współpracują z Android SDK. Kod C++ jest też możliwy przez NDK, np. dla komponentów natywnych.",
  "EE:225": "W zestawie egzaminacyjnym profesjonalna karta graficzna była wskazówką prowadzącą do stacji roboczej."
};

// Numery odpowiadają punktom w poszczególnych relacjach.
const juneReport = "https://discord.com/channels/723560181996191914/909192230168821801/";
const reportedQuestions = [
  {
    number: 8, tag: "Narzędzia", url: juneReport + "1513530903983423638",
    title: "W oknie Project w PyCharmie zaznaczasz dwa pliki. Które polecenie pokaże różnice między ich treściami?",
    options: ["Find in Files", "Compare Files", "Compare with Clipboard", "Show History"],
    key: 1, why: "Compare Files zestawia oba zaznaczone pliki i wyróżnia różniące się wiersze. Find in Files wyszukuje tekst, Compare with Clipboard porównuje ze schowkiem, a Show History pokazuje historię zmian."
  },
  {
    number: 18, tag: "Tablice", url: juneReport + "1513530903983423638",
    title: "W Javie masz dwie niepuste tablice int[] a i int[] b. Które wyrażenie dodaje pierwszy element a do ostatniego elementu b, także gdy tablice mają różne długości?",
    options: ["a[1] + b[b.length - 1]", "a[0] + b[b.length]", "a[0] + b[a.length - 1]", "a[0] + b[b.length - 1]"],
    key: 3, why: "Pierwszy indeks to 0. Dla b o długości 3 indeksy to 0, 1 i 2, więc ostatni to b.length - 1. Użycie a.length wyznaczyłoby indeks na podstawie długości innej tablicy."
  },
  {
    number: 21, tag: "Typy danych", url: juneReport + "1513534588566241312",
    title: "Ile spośród typów C# short, int, float, long, double i bool należy do typów całkowitych?",
    options: ["2", "4", "3", "5"],
    key: 2, why: "Policz short, int i long. Typy float i double są zmiennoprzecinkowe, nawet gdy zapiszesz w nich wartość 2. Typ bool przechowuje true albo false."
  },
  {
    date: "2026-06-03", number: 13, tag: "Git", url: juneReport + "1511676486287888506",
    title: "Chcesz pobrać nowe zatwierdzenia ze zdalnego repozytorium origin i obejrzeć je przed scaleniem. Które polecenie zaktualizuje lokalne informacje o zdalnych gałęziach i pozostawi bieżącą gałąź bez zmian?",
    options: ["git push origin", "git merge origin/main", "git fetch origin", "git pull origin main"],
    key: 2, why: "fetch pobiera obiekty i aktualizuje odwołania takie jak origin/main. Następnie możesz porównać obie historie. pull dodatkowo integruje zmiany, merge je scala, a push wysyła zatwierdzenia na serwer."
  },
  {
    date: "2026-06-03", number: 19, tag: "jQuery", url: juneReport + "1511676486287888506",
    title: "Na stronie jest jeden element .wzor i jeden kontener #lista. Który zapis jQuery umieści kopię elementu na końcu kontenera, zachowując oryginał na dotychczasowym miejscu?",
    options: ['$(".wzor").clone().appendTo("#lista")', '$(".wzor").appendTo("#lista")', '$("#lista").clone().appendTo(".wzor")', '$(".wzor").clone()'],
    key: 0, why: "clone() tworzy kopię, a appendTo() wstawia ją do wskazanego kontenera. Samo appendTo() przeniosłoby oryginał. Samo clone() tworzy kopię poza drzewem dokumentu."
  },
  {
    date: "2026-06-03", number: 23, tag: "C++", url: juneReport + "1511676486287888506",
    title: "W C++ klasa Licznik ma publiczne statyczne pole suma. Jak odczytać je przez nazwę klasy?",
    options: ["Licznik.suma", "Licznik->suma", "Licznik:suma", "Licznik::suma"],
    key: 3, why: "Po nazwie klasy użyj operatora zakresu ::. Kropka służy do dostępu przez obiekt, a strzałka przez wskaźnik. Pojedynczy dwukropek nie jest operatorem zakresu."
  },
  {
    date: "2026-06-03", number: 28, tag: "Narzędzia", url: juneReport + "1511676486287888506",
    title: 'W package.json zapisano "scripts": {"dev": "vite --port 4000", "build": "vite build"}. Co uruchomi polecenie npm run dev w katalogu tego projektu?',
    options: ["Instalację pakietu dev", "Serwer Vite na porcie 4000", "Budowanie wersji produkcyjnej", "Aktualizację zależności deweloperskich"],
    key: 1, why: "npm run dev wykonuje polecenie przypisane do klucza dev w sekcji scripts. W tym projekcie jest to vite --port 4000. Za budowanie wersji produkcyjnej odpowiada osobny skrypt build."
  },
  {
    date: "2026-06-03", number: 31, tag: "Testowanie", url: juneReport + "1511676486287888506",
    title: "Który przykład jest skryptem testowym automatyzującym sprawdzenie formularza logowania?",
    options: ["Dokument wymieniający ryzyka i zakres testów", "Raport z liczbą wykrytych usterek", "Kod wpisujący dane, wysyłający formularz i sprawdzający wynik asercją", "Lista danych kont używanych do testów"],
    key: 2, why: "Skrypt wykonuje kroki testu i weryfikuje zachowanie aplikacji, np. sprawdza widoczność komunikatu. Plan określa zakres, raport opisuje wyniki, a same dane wejściowe nie wykonują testu."
  },
  {
    date: "2026-06-03", number: "konwersja", tag: "C#", url: juneReport + "1511653528664277103",
    title: 'W C# program przechodzi po tablicy string[] dane = {"A", "10", "x"} i dla każdego napisu wywołuje Convert.ToInt32(napis, 16). Jaki wyjątek wystąpi przy ostatnim elemencie?',
    options: ["IndexOutOfRangeException", "FormatException", "OverflowException", "NullReferenceException"],
    key: 1, why: "W systemie szesnastkowym A oznacza 10, a napis 10 oznacza 16. Samo x nie jest cyfrą tego systemu, więc konwersja zgłasza FormatException. Program ma prawidłowy indeks, żaden napis nie jest null, a zakres int nie został przekroczony."
  }
].map(({number, date = "2026-06-08", options, ...question}) => ({
  ...question, id: "DC:" + date + ":" + number, source: "DC", number,
  opts: options.map(text => ({text, pics: []})), pics: [], refs: []
}));

// Indeks przeglądu baz INF.04. Wpisy zawierają wyłącznie identyfikatory źródłowe.
const studyIndex = {
"groups": [
[
"EE:1",
"PE:254",
"ZST:201"
],
[
"EE:2",
"ZST:17",
"ZW:6"
],
[
"EE:3",
"PE:21",
"ZST:19",
"ZST:61",
"OG:16",
"OG:626",
"ZW:24",
"EP:2",
"EP:60",
"EP:82"
],
[
"ZW:46",
"EE:4",
"PE:43",
"ZST:45",
"ZST:202"
],
[
"ZST:60",
"EE:5",
"ZW:44"
],
[
"EE:6",
"PE:23",
"ZST:12",
"OG:488",
"ZW:26",
"EP:5",
"EP:84"
],
[
"EE:7",
"PE:15",
"ZST:5",
"OG:300",
"ZW:18",
"EP:6",
"EP:76"
],
[
"ZST:14",
"EE:8",
"ZW:56"
],
[
"EE:9",
"PE:13",
"ZST:50",
"OG:312",
"ZW:16",
"EP:8",
"EP:74"
],
[
"EE:10",
"PE:6",
"ZST:1",
"OG:715",
"ZW:9",
"EP:9",
"EP:67"
],
[
"EE:11",
"PE:27",
"ZST:34",
"OG:630",
"ZW:30",
"EP:10",
"EP:88"
],
[
"ZW:12",
"EE:12",
"ZST:52"
],
[
"ZST:41",
"EE:13",
"ZW:57"
],
[
"EE:14",
"PE:42",
"ZST:3",
"OG:192",
"EP:13",
"EP:103"
],
[
"ZST:29",
"EE:15",
"ZW:55"
],
[
"EE:16",
"PE:35",
"ZST:32",
"OG:271",
"ZW:38",
"EP:15",
"EP:96"
],
[
"EE:17",
"PE:253",
"ZST:203",
"OG:495",
"EP:309"
],
[
"EE:18",
"ZST:31",
"ZW:8"
],
[
"ZW:5",
"EE:19",
"ZST:46"
],
[
"EE:20",
"PE:30",
"ZST:57",
"OG:690",
"ZW:33",
"EP:18",
"EP:91"
],
[
"EE:21",
"ZST:204"
],
[
"EE:22",
"PE:251",
"EP:307"
],
[
"EE:23",
"PE:46",
"ZST:48",
"OG:711",
"ZW:49",
"EP:19",
"EP:107"
],
[
"ZST:38",
"EE:24",
"ZW:20"
],
[
"EE:25",
"PE:250",
"ZST:206"
],
[
"EE:26",
"PE:182",
"ZST:182",
"OG:106",
"ZW:185",
"EP:239"
],
[
"EE:27",
"PE:181",
"ZST:181",
"OG:69",
"ZW:184",
"EP:238"
],
[
"EE:28",
"ZST:39",
"ZW:7"
],
[
"EE:29",
"ZST:18",
"OG:43",
"ZW:11"
],
[
"EE:30",
"EE:197",
"ZST:254",
"OG:320",
"OG:348",
"ZW:31"
],
[
"EE:31",
"EE:208",
"PE:36",
"ZST:6",
"ZST:264",
"OG:434",
"OG:562",
"ZW:39",
"EP:46",
"EP:97"
],
[
"EE:32",
"EE:214",
"ZST:37",
"ZST:269",
"ZW:40"
],
[
"EE:33",
"PE:61",
"ZST:62",
"ZST:207",
"OG:335",
"OG:619",
"ZW:64",
"EP:122"
],
[
"EE:34",
"ZST:63",
"ZW:66"
],
[
"EE:35",
"ZST:64",
"ZW:67"
],
[
"EE:36",
"ZST:65",
"ZW:68"
],
[
"EE:37",
"PE:66",
"ZST:66",
"OG:188",
"ZW:69",
"EP:126"
],
[
"EE:38",
"ZST:67",
"ZW:70"
],
[
"EE:39",
"ZW:71"
],
[
"EE:40",
"ZST:69",
"ZW:72"
],
[
"EE:41",
"ZST:70",
"ZW:73"
],
[
"EE:42",
"PE:71",
"ZST:71",
"OG:465",
"ZW:74",
"EP:131"
],
[
"EE:43",
"PE:72",
"ZST:72",
"OG:189",
"ZW:75",
"EP:132"
],
[
"EE:44",
"ZST:73",
"ZW:76"
],
[
"EE:45",
"PE:74",
"ZST:74",
"OG:452",
"ZW:77",
"EP:134"
],
[
"EE:46",
"PE:75",
"ZST:75",
"OG:120",
"ZW:78",
"EP:135"
],
[
"EE:47",
"PE:76",
"ZST:76",
"OG:351",
"ZW:79",
"EP:136"
],
[
"EE:48",
"PE:77",
"ZST:77",
"OG:155",
"ZW:80",
"EP:137"
],
[
"EE:49",
"ZST:78",
"ZW:81"
],
[
"EE:50",
"PE:79",
"ZST:79",
"OG:576",
"ZW:82",
"EP:139"
],
[
"EE:51",
"PE:80",
"ZST:80",
"OG:498",
"ZW:83",
"EP:140"
],
[
"EE:52",
"ZST:81",
"ZW:84"
],
[
"EE:53",
"PE:82",
"ZW:85",
"EP:142"
],
[
"EE:54",
"PE:83",
"ZST:83",
"OG:598",
"ZW:86",
"EP:143"
],
[
"EE:55",
"ZST:84",
"ZW:87"
],
[
"EE:56",
"PE:85",
"ZST:85",
"OG:25",
"EP:145"
],
[
"EE:57",
"EE:187",
"PE:33",
"ZST:2",
"ZST:246",
"OG:336",
"OG:643",
"ZW:36",
"EP:25",
"EP:94"
],
[
"EE:58",
"ZST:86",
"ZW:90"
],
[
"EE:59",
"ZST:87",
"ZW:91"
],
[
"EE:60",
"PE:89",
"ZST:88",
"OG:256",
"ZW:92",
"EP:148"
],
[
"EE:61",
"ZST:89",
"ZW:93"
],
[
"EE:62",
"PE:91",
"ZST:90",
"OG:217",
"ZW:94",
"EP:150"
],
[
"EE:63",
"PE:92",
"ZST:208",
"ZW:95",
"EP:151"
],
[
"EE:64",
"ZST:92",
"EP:152"
],
[
"EE:65",
"PE:94",
"ZST:93",
"OG:333",
"ZW:97",
"EP:153"
],
[
"EE:66",
"PE:95",
"ZST:94",
"OG:177",
"ZW:98",
"EP:154"
],
[
"EE:67",
"PE:96",
"ZST:95",
"OG:677",
"ZW:99",
"EP:155"
],
[
"EE:68",
"PE:97",
"ZST:96",
"OG:623",
"ZW:100",
"EP:156"
],
[
"EE:69",
"ZST:97",
"ZW:101"
],
[
"EE:70",
"ZST:98",
"ZW:102"
],
[
"EE:71",
"PE:100",
"ZST:99",
"OG:146",
"ZW:103",
"EP:159"
],
[
"EE:72",
"PE:101",
"ZST:100",
"OG:425",
"ZW:104",
"EP:160"
],
[
"EE:73",
"PE:102",
"ZST:101",
"OG:698",
"ZW:105",
"EP:161"
],
[
"EE:74",
"PE:103",
"ZST:102",
"OG:24",
"ZW:106",
"EP:162"
],
[
"EE:75",
"ZST:103",
"ZW:107"
],
[
"EE:76",
"PE:105",
"ZST:104",
"OG:422",
"ZW:108",
"EP:164"
],
[
"EE:77",
"PE:106",
"ZST:105",
"OG:268",
"ZW:109",
"EP:165"
],
[
"EE:78",
"PE:107",
"ZST:106",
"OG:359",
"ZW:110",
"EP:166"
],
[
"EE:79",
"ZST:107",
"OG:706",
"ZW:111"
],
[
"EE:80",
"PE:109",
"ZST:108",
"OG:667",
"ZW:112",
"EP:168"
],
[
"EE:81",
"PE:110",
"ZST:109",
"OG:71",
"ZW:113",
"EP:169"
],
[
"EE:82",
"PE:111",
"ZST:110",
"ZST:209",
"OG:78",
"OG:655",
"ZW:114",
"EP:170"
],
[
"EE:83",
"ZST:111",
"ZW:115"
],
[
"EE:84",
"PE:113",
"ZST:112",
"OG:149",
"ZW:116",
"EP:172"
],
[
"EE:85",
"ZST:113",
"ZW:117"
],
[
"EE:86",
"PE:115",
"ZST:114",
"OG:126",
"ZW:118",
"EP:174"
],
[
"EE:87",
"ZST:115",
"ZW:119"
],
[
"EE:88",
"PE:117",
"ZST:116",
"OG:392",
"ZW:120",
"EP:176"
],
[
"EE:89",
"ZST:117",
"ZW:121"
],
[
"EE:90",
"PE:119",
"ZST:118",
"OG:725",
"ZW:122",
"EP:178"
],
[
"EE:91",
"PE:120",
"ZST:119",
"OG:605",
"ZW:123",
"EP:179"
],
[
"EE:92",
"PE:121",
"ZST:120",
"ZW:124",
"EP:180"
],
[
"EE:93",
"ZST:121",
"ZW:125"
],
[
"EE:94",
"ZST:122",
"ZW:126"
],
[
"EE:95",
"PE:124",
"ZST:123",
"OG:150",
"ZW:127",
"EP:183"
],
[
"EE:96",
"PE:125",
"ZST:124",
"OG:546",
"EP:184"
],
[
"EE:97",
"ZST:125",
"OG:466",
"ZW:129",
"EP:185"
],
[
"EE:98",
"PE:127",
"ZST:126",
"OG:190",
"ZW:130",
"EP:186"
],
[
"EE:99",
"ZST:127",
"ZW:131",
"EP:187"
],
[
"EE:100",
"PE:129",
"ZST:128",
"OG:98",
"EP:188"
],
[
"EE:101",
"PE:130",
"ZST:129",
"OG:309",
"ZW:133",
"EP:189"
],
[
"EE:102",
"ZST:130",
"ZW:134"
],
[
"EE:103",
"ZST:131",
"ZW:135"
],
[
"EE:105",
"ZST:132",
"ZW:137"
],
[
"EE:106",
"ZW:138"
],
[
"EE:107",
"ZST:134",
"ZW:139"
],
[
"EE:108",
"ZW:140"
],
[
"EE:109",
"ZST:135",
"ZW:141"
],
[
"EE:110",
"PE:139",
"ZST:136",
"OG:240",
"ZW:142",
"EP:196"
],
[
"EE:111",
"ZST:137",
"ZW:143"
],
[
"EE:112",
"PE:141",
"ZST:138",
"ZW:144"
],
[
"EE:113",
"PE:142",
"ZST:139",
"OG:15",
"ZW:145",
"EP:199"
],
[
"EE:114",
"PE:143",
"ZST:140",
"OG:243",
"ZW:146",
"EP:200"
],
[
"EE:115",
"ZST:141",
"ZW:147"
],
[
"EE:116",
"PE:145",
"ZST:142",
"OG:396",
"ZW:148",
"EP:202"
],
[
"EE:117",
"ZST:143",
"ZW:149"
],
[
"ZST:144",
"EE:118",
"PE:147",
"OG:648",
"EP:204"
],
[
"EE:119",
"ZST:145",
"ZW:151"
],
[
"EE:120",
"ZST:146",
"ZW:152"
],
[
"EE:121",
"ZST:147"
],
[
"EE:122",
"ZST:148",
"ZW:154"
],
[
"EE:123",
"PE:152",
"ZST:149",
"OG:524",
"ZW:155",
"EP:209"
],
[
"EE:124",
"PE:153",
"ZST:150",
"OG:195",
"ZW:156",
"EP:210"
],
[
"EE:125",
"PE:154",
"ZST:151",
"OG:625",
"EP:211"
],
[
"EE:126",
"PE:155",
"ZST:152",
"OG:61",
"ZW:158",
"EP:212"
],
[
"ZW:159",
"EE:127"
],
[
"EE:128",
"PE:157",
"ZST:154",
"OG:410",
"ZW:160",
"EP:214"
],
[
"EE:129",
"ZST:155",
"ZW:161"
],
[
"EE:130",
"ZST:156",
"ZW:162"
],
[
"EE:131",
"ZST:157",
"ZW:163"
],
[
"EE:132",
"ZST:158",
"ZW:164"
],
[
"EE:133",
"ZST:159",
"ZW:165"
],
[
"EE:134",
"ZST:160",
"ZW:166"
],
[
"EE:135",
"ZST:161",
"ZW:167"
],
[
"EE:136",
"ZW:168"
],
[
"EE:137",
"PE:166",
"ZST:163",
"OG:615",
"ZW:169"
],
[
"EE:138",
"ZST:164",
"OG:747",
"ZW:170"
],
[
"EE:139",
"EE:173",
"PE:226",
"ZST:179",
"ZST:236",
"ZW:182"
],
[
"ZW:183",
"EE:140",
"PE:180",
"ZST:180",
"OG:236",
"EP:237"
],
[
"EE:141",
"PE:249",
"ZST:210",
"OG:207",
"EP:305"
],
[
"EE:142",
"PE:248",
"ZST:211"
],
[
"EE:143",
"PE:247",
"ZST:212",
"OG:347",
"EP:303"
],
[
"EE:144",
"ZST:213"
],
[
"EE:145",
"ZST:168",
"ZW:174"
],
[
"EE:146",
"ZST:214"
],
[
"EE:147",
"PE:178",
"ZST:178",
"ZST:215",
"OG:288",
"OG:372",
"ZW:181",
"EP:235"
],
[
"EE:148",
"PE:245",
"ZST:216",
"OG:285",
"EP:301"
],
[
"EE:149",
"PE:244",
"ZST:217",
"OG:568",
"EP:300"
],
[
"EE:150",
"PE:243",
"ZST:218",
"OG:110",
"EP:299"
],
[
"EE:151",
"PE:242",
"ZST:219",
"OG:34",
"EP:298"
],
[
"EE:152",
"PE:241",
"ZST:220",
"OG:764",
"EP:297"
],
[
"EE:153",
"PE:240",
"ZST:221",
"OG:222",
"EP:296"
],
[
"EE:154",
"PE:239",
"ZST:222"
],
[
"EE:155",
"PE:238",
"ZST:223",
"EP:294"
],
[
"EE:156",
"ZST:165",
"ZW:171"
],
[
"EE:157",
"PE:237",
"ZST:224",
"OG:173",
"EP:293"
],
[
"EE:158",
"PE:236",
"ZST:225",
"OG:721",
"EP:292"
],
[
"EE:159",
"PE:235",
"ZST:226",
"OG:63",
"EP:291"
],
[
"EE:160",
"ZST:227"
],
[
"EE:161",
"PE:233",
"ZST:228",
"OG:660",
"EP:289"
],
[
"EE:162",
"ZST:229",
"EP:288"
],
[
"EE:163",
"ZST:177",
"ZW:180"
],
[
"EE:164",
"PE:231",
"ZST:230",
"OG:402",
"EP:287"
],
[
"EE:165",
"PE:230",
"ZST:231",
"OG:474",
"EP:286"
],
[
"EE:166",
"ZST:169",
"ZW:175"
],
[
"EE:167",
"PE:229",
"ZST:232",
"OG:529",
"EP:285"
],
[
"EE:168",
"PE:228",
"ZST:233",
"OG:497",
"EP:284"
],
[
"EE:169",
"ZST:166",
"ZW:172"
],
[
"EE:170",
"PE:173",
"ZST:170",
"ZST:234",
"ZW:176",
"EP:230"
],
[
"EE:171",
"ZST:176",
"OG:85",
"ZW:179"
],
[
"EE:172",
"PE:227",
"ZST:235",
"OG:133",
"EP:283"
],
[
"EE:174",
"PE:225",
"ZST:237",
"OG:361",
"EP:281"
],
[
"EE:175",
"ZST:171",
"OG:504",
"ZW:177"
],
[
"EE:176",
"ZST:167",
"ZW:173"
],
[
"EE:177",
"PE:224",
"ZST:238",
"EP:280"
],
[
"EE:178",
"ZST:172",
"ZW:178"
],
[
"EE:179",
"PE:223",
"ZST:239",
"OG:245",
"EP:279"
],
[
"EE:180",
"PE:10",
"ZST:36",
"ZST:240",
"OG:72",
"OG:734",
"ZW:13",
"EP:54",
"EP:71"
],
[
"PE:1",
"EE:181",
"ZST:25",
"ZST:241",
"OG:31",
"OG:328",
"ZW:4",
"EP:51",
"EP:62"
],
[
"EE:182",
"PE:47",
"ZST:49",
"ZST:242",
"OG:602",
"OG:708",
"ZW:50",
"EP:22",
"EP:108"
],
[
"EE:183",
"PE:59",
"ZST:27",
"ZST:243",
"ZW:62"
],
[
"EE:184",
"PE:12",
"ZST:42",
"ZST:244",
"OG:151",
"OG:485",
"ZW:15",
"EP:42",
"EP:73"
],
[
"EE:185",
"ZST:58",
"ZW:25"
],
[
"EE:186",
"PE:55",
"ZST:22",
"ZST:245",
"OG:306",
"OG:454",
"ZW:58",
"EP:21",
"EP:116"
],
[
"EE:188",
"PE:31",
"ZST:24",
"ZST:247",
"ZW:34"
],
[
"EE:189",
"PE:58",
"ZST:4",
"ZST:248",
"OG:518",
"OG:652",
"EP:31",
"EP:119"
],
[
"EE:190",
"PE:19",
"ZST:56",
"ZST:249",
"ZW:22"
],
[
"EE:191",
"ZST:250",
"OG:287"
],
[
"EE:192",
"PE:11",
"ZST:7",
"ZST:251",
"ZW:14"
],
[
"EE:193",
"ZST:33",
"OG:23",
"ZW:52"
],
[
"EE:194",
"PE:60",
"ZST:30",
"ZST:252",
"OG:8",
"OG:438",
"ZW:63",
"EP:56",
"EP:121"
],
[
"EE:195",
"PE:16",
"ZST:51",
"OG:526",
"ZW:19",
"EP:23",
"EP:77"
],
[
"EE:196",
"ZST:253"
],
[
"EE:198",
"PE:14",
"ZST:43",
"ZST:255",
"OG:467",
"ZW:17",
"EP:26",
"EP:75"
],
[
"EE:199",
"PE:56",
"ZST:10",
"ZST:256",
"OG:205",
"OG:696",
"ZW:59",
"EP:57",
"EP:117"
],
[
"EE:200",
"PE:39",
"ZST:15",
"ZST:257",
"OG:152",
"OG:294",
"ZW:42",
"EP:43",
"EP:100"
],
[
"EE:201",
"PE:44",
"ZST:11",
"ZST:258",
"ZW:47"
],
[
"EE:202",
"PE:29",
"ZST:9",
"ZST:259",
"OG:161",
"OG:426",
"ZW:32",
"EP:36",
"EP:90"
],
[
"EE:203",
"PE:50",
"ZST:20",
"ZST:260",
"OG:254",
"OG:694",
"ZW:53",
"EP:45",
"EP:111"
],
[
"EE:204",
"PE:26",
"ZST:53",
"ZST:261",
"OG:91",
"OG:733",
"ZW:29",
"EP:40",
"EP:87"
],
[
"EE:205",
"PE:38",
"ZST:40",
"ZST:262",
"ZW:41"
],
[
"EE:206",
"ZST:13",
"ZW:28"
],
[
"EE:207",
"PE:45",
"ZST:16",
"ZST:263",
"ZW:48"
],
[
"EE:209",
"PE:34",
"ZST:54",
"ZST:265",
"ZW:37"
],
[
"EE:210",
"PE:51",
"ZST:55",
"ZW:54"
],
[
"EE:211",
"PE:40",
"ZST:8",
"ZST:266",
"ZW:43"
],
[
"EE:212",
"PE:18",
"ZST:26",
"ZST:267",
"OG:593",
"OG:693",
"ZW:21",
"EP:38",
"EP:79"
],
[
"EE:213",
"PE:32",
"ZST:23",
"ZST:268",
"ZW:35"
],
[
"EE:215",
"ZST:44"
],
[
"EE:216",
"PE:57",
"ZST:59",
"ZST:270",
"ZW:60",
"EP:118"
],
[
"EE:217",
"PE:24",
"ZST:28",
"ZST:271",
"OG:140",
"OG:167",
"ZW:27",
"EP:55",
"EP:85"
],
[
"EE:218",
"PE:20",
"ZST:35",
"ZST:272",
"ZW:23"
],
[
"EE:219",
"PE:335",
"ZST:273"
],
[
"EE:220",
"ZST:274"
],
[
"EE:221",
"ZST:275"
],
[
"EE:222",
"ZST:276"
],
[
"EE:223",
"ZST:277"
],
[
"EE:225",
"ZST:279"
],
[
"EE:226",
"ZST:280"
],
[
"EE:227",
"ZST:281"
],
[
"EE:228",
"PE:344",
"ZST:282"
],
[
"EE:229",
"PE:345",
"ZST:283"
],
[
"EE:230",
"ZST:284"
],
[
"EE:231",
"ZST:285"
],
[
"EE:232",
"ZST:286"
],
[
"EE:233",
"ZST:287"
],
[
"EE:234",
"PE:350",
"ZST:288"
],
[
"EE:235",
"ZST:289"
],
[
"EE:236",
"ZST:290"
],
[
"EE:237",
"ZST:291"
],
[
"EE:238",
"ZST:292"
],
[
"EE:239",
"ZST:293"
],
[
"EE:240",
"ZST:294"
],
[
"EE:241",
"ZST:295"
],
[
"EE:242",
"ZST:296"
],
[
"EE:243",
"ZST:297"
],
[
"EE:244",
"ZST:298"
],
[
"EE:245",
"ZST:299"
],
[
"EE:246",
"ZST:300"
],
[
"EE:248",
"ZST:302"
],
[
"EE:249",
"ZST:303"
],
[
"EE:250",
"ZST:304"
],
[
"EE:251",
"ZST:305"
],
[
"EE:252",
"ZST:306"
],
[
"EE:253",
"ZST:307"
],
[
"EE:254",
"ZST:308"
],
[
"EE:255",
"ZST:309"
],
[
"EE:256",
"ZST:310"
],
[
"EE:257",
"ZST:311"
],
[
"EE:258",
"ZST:312"
],
[
"EE:259",
"ZST:313"
],
[
"EE:260",
"ZST:314"
],
[
"EE:261",
"PE:385",
"ZST:315"
],
[
"EE:262",
"ZST:316"
],
[
"EE:263",
"ZST:317"
],
[
"EE:264",
"ZST:318"
],
[
"EE:265",
"ZST:319"
],
[
"EE:266",
"ZST:320"
],
[
"EE:267",
"ZST:321"
],
[
"EE:268",
"ZST:322"
],
[
"EE:269",
"ZST:323"
],
[
"EE:270",
"ZST:324"
],
[
"EE:271",
"ZST:325"
],
[
"EE:272",
"ZST:326"
],
[
"EE:273",
"ZST:327"
],
[
"EE:274",
"ZST:328"
],
[
"EE:275",
"ZST:329"
],
[
"EE:276",
"ZST:330"
],
[
"EE:277",
"ZST:331"
],
[
"EE:278",
"ZST:332"
],
[
"EE:279",
"ZST:333"
],
[
"EE:280",
"ZST:334"
],
[
"EE:281",
"ZST:335"
],
[
"EE:282",
"ZST:336"
],
[
"EE:283",
"ZST:337"
],
[
"EE:284",
"ZST:338"
],
[
"EE:285",
"ZST:339"
],
[
"EE:286",
"ZST:340"
],
[
"EE:287",
"ZST:341"
],
[
"EE:288",
"OG:458"
],
[
"EE:289",
"ZST:343"
],
[
"EE:290",
"ZST:344",
"OG:389"
],
[
"EE:291",
"ZST:345"
],
[
"EE:292",
"ZST:346",
"OG:354"
],
[
"EE:293",
"ZST:347"
],
[
"EE:294",
"ZST:348",
"OG:594"
],
[
"EE:295",
"ZST:349"
],
[
"EE:296",
"ZST:350",
"OG:561"
],
[
"EE:297",
"ZST:351"
],
[
"EE:298",
"ZST:352"
],
[
"EE:299",
"ZST:353",
"OG:656"
],
[
"EE:300",
"ZST:354"
],
[
"EE:301",
"ZST:355",
"OG:692"
],
[
"EE:302",
"ZST:356"
],
[
"EE:303",
"ZST:357"
],
[
"EE:304",
"ZST:358",
"OG:105"
],
[
"EE:305",
"ZST:359"
],
[
"EE:306",
"ZST:360"
],
[
"EE:307",
"ZST:361"
],
[
"EE:308",
"ZST:362"
],
[
"EE:309",
"ZST:363"
],
[
"EE:310",
"ZST:364"
],
[
"EE:311",
"ZST:365"
],
[
"EE:312",
"ZST:366"
],
[
"EE:313",
"ZST:367"
],
[
"EE:314",
"ZST:368"
],
[
"EE:315",
"ZST:369"
],
[
"EE:316",
"ZST:370"
],
[
"EE:318",
"ZST:372"
],
[
"EE:319",
"ZST:373"
],
[
"EE:320",
"ZST:374"
],
[
"EE:321",
"ZST:375"
],
[
"EE:322",
"ZST:376"
],
[
"EE:323",
"ZST:377"
],
[
"EE:324",
"ZST:378"
],
[
"EE:325",
"ZST:379"
],
[
"EE:326",
"ZST:380"
],
[
"EE:327",
"OG:159"
],
[
"EE:328",
"ZST:382"
],
[
"EE:329",
"ZST:383"
],
[
"EE:330",
"ZST:384"
],
[
"EE:331",
"ZST:385"
],
[
"EE:332",
"ZST:386"
],
[
"EE:333",
"ZST:387"
],
[
"EE:334",
"ZST:388"
],
[
"EE:335",
"ZST:389"
],
[
"EE:336",
"ZST:390"
],
[
"EE:337",
"ZST:391"
],
[
"EE:338",
"ZST:392"
],
[
"EE:339",
"ZST:393"
],
[
"EE:340",
"ZST:394"
],
[
"EE:341",
"ZST:395"
],
[
"EE:342",
"ZST:396"
],
[
"EE:343",
"ZST:397"
],
[
"EE:344",
"ZST:398"
],
[
"EE:345",
"ZST:399"
],
[
"EE:347",
"PE:415",
"ZST:401"
],
[
"EE:348",
"ZST:402"
],
[
"EE:349",
"ZST:403"
],
[
"EE:350",
"ZST:404"
],
[
"EE:351",
"ZST:405"
],
[
"EE:352",
"ZST:406"
],
[
"EE:353",
"ZST:407"
],
[
"EE:354",
"ZST:408"
],
[
"EE:355",
"ZST:409"
],
[
"EE:356",
"ZST:410"
],
[
"EE:357",
"ZST:411"
],
[
"EE:358",
"ZST:412"
],
[
"EE:359",
"ZST:413"
],
[
"EE:360",
"ZST:414"
],
[
"EE:361",
"ZST:415"
],
[
"EE:362",
"ZST:416"
],
[
"EE:363",
"ZST:417"
],
[
"EE:364",
"ZST:418"
],
[
"EE:365",
"ZST:419"
],
[
"EE:366",
"ZST:420"
],
[
"EE:367",
"ZST:421"
],
[
"EE:368",
"ZST:422"
],
[
"EE:369",
"ZST:423"
],
[
"EE:370",
"ZST:424"
],
[
"EE:371",
"ZST:425"
],
[
"EE:372",
"ZST:426"
],
[
"EE:373",
"ZST:427"
],
[
"EE:374",
"ZST:428"
],
[
"EE:375",
"ZST:429"
],
[
"EE:376",
"ZST:430"
],
[
"EE:377",
"ZST:431"
],
[
"EE:378",
"ZST:432"
],
[
"EE:379",
"ZST:433"
],
[
"EE:380",
"ZST:434"
],
[
"EE:381",
"ZST:435"
],
[
"EE:382",
"ZST:436"
],
[
"EE:383",
"ZST:437"
],
[
"EE:384",
"ZST:438"
],
[
"EE:385",
"ZST:439"
],
[
"EE:386",
"ZST:440"
],
[
"EE:387",
"ZST:441"
],
[
"EP:459",
"EE:388",
"ZST:442"
],
[
"EE:389",
"ZST:443"
],
[
"EE:390",
"ZST:444"
],
[
"EE:391",
"ZST:445"
],
[
"EE:392",
"ZST:446"
],
[
"EE:393",
"ZST:447"
],
[
"EE:394",
"ZST:448"
],
[
"EE:396",
"ZST:450"
],
[
"EE:397",
"ZST:451"
],
[
"EE:398",
"ZST:452"
],
[
"EE:399",
"ZST:453"
],
[
"EE:400",
"ZST:454"
],
[
"EE:401",
"ZST:455"
],
[
"EE:402",
"ZST:456",
"OG:60"
],
[
"EE:403",
"ZST:457",
"OG:701"
],
[
"EE:404",
"ZST:458",
"OG:279"
],
[
"EE:405",
"ZST:459"
],
[
"EE:406",
"ZST:460"
],
[
"EE:407",
"ZST:461"
],
[
"EE:408",
"ZST:462",
"OG:493"
],
[
"EE:409",
"ZST:463",
"OG:654"
],
[
"EE:410",
"ZST:464"
],
[
"EE:411",
"ZST:465"
],
[
"EE:412",
"ZST:466"
],
[
"EE:413",
"ZST:467"
],
[
"EE:414",
"ZST:468"
],
[
"EE:415",
"ZST:469"
],
[
"EE:416",
"ZST:470"
],
[
"EE:417",
"ZST:471"
],
[
"EE:418",
"ZST:472"
],
[
"EE:419",
"ZST:473"
],
[
"EE:420",
"ZST:474"
],
[
"EE:421",
"ZST:475"
],
[
"EE:422",
"ZST:476"
],
[
"EE:423",
"ZST:477"
],
[
"EE:424",
"ZST:478"
],
[
"EE:425",
"ZST:479"
],
[
"EE:426",
"ZST:480"
],
[
"EE:427",
"ZST:481"
],
[
"EE:428",
"ZST:482"
],
[
"EE:429",
"ZST:483"
],
[
"EE:430",
"ZST:484"
],
[
"EE:431",
"ZST:485"
],
[
"EE:432",
"ZST:486"
],
[
"EE:433",
"ZST:487"
],
[
"EE:434",
"ZST:488"
],
[
"EE:435",
"ZST:489"
],
[
"EE:436",
"ZST:490"
],
[
"EE:437",
"ZST:491"
],
[
"EE:438",
"ZST:492"
],
[
"EE:439",
"ZST:493"
],
[
"EE:440",
"ZST:494",
"OG:100"
],
[
"EE:441",
"ZST:495"
],
[
"EE:442",
"ZST:496",
"OG:41"
],
[
"EE:443",
"ZST:497"
],
[
"EE:444",
"ZST:498"
],
[
"EE:445",
"ZST:499"
],
[
"EE:446",
"ZST:500"
],
[
"EE:447",
"ZST:501"
],
[
"EE:448",
"ZST:502"
],
[
"EE:449",
"ZST:503"
],
[
"EE:450",
"ZST:504"
],
[
"EE:451",
"ZST:505",
"OG:5"
],
[
"EE:453",
"PE:552",
"ZST:507"
],
[
"EE:454",
"ZST:508"
],
[
"EE:455",
"ZST:509"
],
[
"EE:456",
"ZST:510"
],
[
"EE:457",
"ZST:511"
],
[
"EE:458",
"ZST:512"
],
[
"EE:459",
"ZST:513"
],
[
"EE:460",
"ZST:514"
],
[
"EE:461",
"ZST:515"
],
[
"EE:462",
"ZST:516"
],
[
"EE:463",
"ZST:517"
],
[
"EE:464",
"ZST:518"
],
[
"EE:465",
"ZST:519"
],
[
"EE:466",
"ZST:520"
],
[
"EE:467",
"ZST:521"
],
[
"EE:468",
"ZST:522"
],
[
"EE:470",
"ZST:524"
],
[
"EE:471",
"ZST:525"
],
[
"EE:472",
"ZST:526"
],
[
"EE:473",
"ZST:527"
],
[
"EE:474",
"ZST:528"
],
[
"ZST:529",
"EE:475"
],
[
"EE:476",
"EE:494",
"EE:508",
"PE:549",
"ZST:530",
"ZST:548",
"ZST:562"
],
[
"EE:477",
"ZST:531"
],
[
"EE:478",
"ZST:532"
],
[
"EE:479",
"ZST:533"
],
[
"EE:480",
"ZST:534"
],
[
"EE:481",
"ZST:535"
],
[
"EE:482",
"OG:116"
],
[
"EE:483",
"PE:550",
"ZST:537"
],
[
"EE:484",
"ZST:538"
],
[
"EE:485",
"ZST:539"
],
[
"EE:486",
"PE:332",
"ZST:540"
],
[
"EE:487",
"ZST:541"
],
[
"EE:488",
"ZST:542"
],
[
"EE:489",
"ZST:543"
],
[
"EE:490",
"ZST:544"
],
[
"EE:491",
"ZST:545"
],
[
"EE:492",
"ZST:546"
],
[
"EE:493",
"ZST:547"
],
[
"EE:495",
"ZST:549"
],
[
"EE:496",
"ZST:550"
],
[
"EE:497",
"ZST:551"
],
[
"EE:498",
"ZST:552"
],
[
"EE:499",
"ZST:553"
],
[
"ZST:554",
"EE:500"
],
[
"EE:501",
"PE:547",
"ZST:555"
],
[
"EE:502",
"ZST:556"
],
[
"EE:503",
"PE:546",
"ZST:557"
],
[
"EE:504",
"PE:325",
"ZST:558"
],
[
"EE:505",
"PE:324",
"ZST:559"
],
[
"EE:506",
"ZST:560"
],
[
"EE:507",
"ZST:561"
],
[
"EE:509",
"PE:321",
"ZST:563"
],
[
"EE:510",
"ZST:564"
],
[
"EE:511",
"ZST:565"
],
[
"EE:512",
"ZST:566"
],
[
"EE:513",
"ZST:567"
],
[
"EE:514",
"ZST:568"
],
[
"EE:515",
"ZST:569"
],
[
"EE:516",
"ZST:570"
],
[
"EE:517",
"PE:543",
"ZST:571"
],
[
"EE:518",
"PE:542",
"ZST:572"
],
[
"EE:519",
"ZST:573"
],
[
"EE:520",
"ZST:574"
],
[
"EE:521",
"PE:541",
"ZST:575"
],
[
"EE:522",
"ZST:576"
],
[
"EE:523",
"ZST:577"
],
[
"EE:524",
"ZST:578"
],
[
"EE:525",
"ZST:579"
],
[
"EE:526",
"ZST:580"
],
[
"EE:527",
"ZST:581"
],
[
"EE:528",
"ZST:582"
],
[
"EE:529",
"ZST:583"
],
[
"EE:530",
"ZST:584"
],
[
"EE:531",
"PE:309",
"ZST:585"
],
[
"EE:532",
"ZST:586"
],
[
"EE:533",
"ZST:587"
],
[
"EE:534",
"ZST:588"
],
[
"EE:535",
"ZST:589"
],
[
"EE:536",
"ZST:590"
],
[
"EE:537",
"ZST:591"
],
[
"EE:538",
"ZST:592"
],
[
"EE:539",
"ZST:593"
],
[
"EE:540",
"ZST:594"
],
[
"EE:541",
"ZST:595"
],
[
"EE:542",
"PE:299",
"ZST:596"
],
[
"EE:543",
"ZST:597"
],
[
"EE:544",
"ZST:598"
],
[
"EE:545",
"ZST:599"
],
[
"EE:546",
"ZST:600"
],
[
"EE:547",
"ZST:601"
],
[
"EE:548",
"ZST:602"
],
[
"EE:549",
"ZST:603"
],
[
"EE:550",
"PE:293",
"ZST:604"
],
[
"EE:551",
"ZST:605"
],
[
"EE:552",
"ZST:606"
],
[
"EE:553",
"PE:183",
"ZST:183",
"ZW:186"
],
[
"EE:554",
"PE:184",
"ZST:184",
"OG:457",
"ZW:187",
"EP:241"
],
[
"EE:555",
"ZST:185",
"ZW:188"
],
[
"EE:556",
"PE:186",
"ZW:189",
"EP:243"
],
[
"EE:557",
"ZST:187",
"ZW:190",
"EP:244"
],
[
"EE:558",
"PE:188",
"ZST:188",
"OG:763",
"ZW:191",
"EP:245"
],
[
"EE:559",
"ZST:189",
"ZW:192"
],
[
"EE:560",
"ZST:190",
"OG:148",
"ZW:193"
],
[
"EE:561",
"ZST:191",
"ZW:194"
],
[
"EE:562",
"PE:192",
"ZST:192",
"OG:610",
"ZW:195",
"EP:249"
],
[
"EE:563",
"ZST:193",
"ZW:196"
],
[
"EE:564",
"PE:194",
"ZST:194",
"OG:631",
"ZW:197",
"EP:251"
],
[
"EE:565",
"PE:195",
"ZST:195",
"OG:368",
"ZW:198",
"EP:252"
],
[
"EE:566",
"PE:196",
"ZST:196",
"OG:28",
"ZW:199",
"EP:253"
],
[
"EE:567",
"ZST:197",
"ZW:200"
],
[
"EE:568",
"ZST:198",
"ZW:201"
],
[
"EE:569",
"ZST:199",
"ZW:202"
],
[
"EE:570",
"ZST:200",
"ZW:203"
],
[
"EE:571",
"ZW:204"
],
[
"EE:572",
"PE:203",
"ZW:206",
"EP:259"
],
[
"EE:573",
"PE:204",
"ZW:207",
"EP:260"
],
[
"EE:574",
"PE:205",
"ZW:208",
"EP:261"
],
[
"EE:575",
"ZW:209"
],
[
"EE:576",
"ZW:210"
],
[
"EE:577",
"ZW:211"
],
[
"EE:578",
"PE:209",
"ZW:212",
"EP:265"
],
[
"EE:579",
"ZW:213"
],
[
"ZW:214",
"EE:580",
"PE:211",
"EP:267"
],
[
"EE:581",
"ZW:215"
],
[
"EE:582",
"PE:213",
"EP:269"
],
[
"EE:585",
"PE:216",
"EP:272"
],
[
"EE:586",
"PE:217",
"EP:273"
],
[
"EE:588",
"PE:219",
"EP:275"
],
[
"EE:590",
"PE:221",
"EP:277"
],
[
"EE:599",
"PE:263",
"EP:319"
],
[
"EE:603",
"EP:323"
],
[
"EE:610",
"PE:274",
"EP:330"
],
[
"EE:612",
"EP:333"
],
[
"EE:614",
"PE:279",
"EP:335"
],
[
"EP:336",
"EE:615",
"PE:280"
],
[
"EE:617",
"PE:282",
"EP:338"
],
[
"EE:619",
"PE:284",
"EP:340"
],
[
"PE:48",
"ZST:47",
"OG:415",
"ZW:51",
"EP:58",
"EP:109"
],
[
"PE:62",
"ZST:173"
],
[
"PE:133",
"ZST:175"
],
[
"OG:621",
"ZST:91"
],
[
"ZST:186",
"OG:297"
],
[
"OG:172",
"ZST:205"
],
[
"ZST:609",
"OG:366"
],
[
"ZST:620",
"OG:675"
],
[
"ZST:621",
"ZST:650",
"ZST:675",
"ZST:731"
],
[
"ZST:626",
"OG:315"
],
[
"ZST:633",
"ZST:742"
],
[
"ZST:638",
"OG:248"
],
[
"ZST:644",
"ZST:694"
],
[
"ZST:649",
"OG:523"
],
[
"ZST:655",
"ZST:743"
],
[
"ZST:656",
"OG:263"
],
[
"ZST:661",
"OG:476"
],
[
"ZST:668",
"ZST:745"
],
[
"ZST:676",
"OG:70"
],
[
"ZST:679",
"OG:761"
],
[
"ZST:689",
"ZST:735"
],
[
"ZST:700",
"ZST:734"
],
[
"ZST:706",
"OG:40"
],
[
"ZST:707",
"OG:95"
],
[
"ZST:708",
"OG:688"
],
[
"ZST:709",
"OG:169"
],
[
"ZST:710",
"OG:196"
],
[
"ZST:711",
"OG:147"
],
[
"ZST:712",
"OG:633"
],
[
"ZST:713",
"OG:201"
],
[
"ZST:714",
"OG:144"
],
[
"ZST:715",
"OG:376"
],
[
"ZST:716",
"OG:52"
],
[
"ZST:717",
"OG:566"
],
[
"ZST:718",
"OG:121"
],
[
"ZST:719",
"OG:542"
],
[
"ZST:720",
"OG:647"
],
[
"ZST:721",
"OG:11"
],
[
"ZST:722",
"OG:174"
],
[
"ZST:723",
"OG:304"
],
[
"ZST:727",
"OG:339"
],
[
"ZST:729",
"OG:99"
],
[
"ZST:737",
"OG:479"
],
[
"ZST:740",
"OG:386"
],
[
"ZST:746",
"OG:206"
],
[
"ZST:753",
"OG:390"
]
],
"order": [
"EE:1",
"EE:2",
"EE:3",
"ZW:46",
"ZST:60",
"EE:6",
"EE:7",
"ZST:14",
"EE:9",
"EE:10",
"EE:11",
"ZW:12",
"ZST:41",
"EE:14",
"ZST:29",
"EE:16",
"EE:17",
"EE:18",
"ZW:5",
"EE:20",
"EE:21",
"EE:22",
"EE:23",
"ZST:38",
"EE:25",
"EE:26",
"EE:27",
"EE:28",
"EE:29",
"EE:30",
"EE:31",
"EE:32",
"EE:33",
"EE:34",
"EE:35",
"EE:36",
"EE:37",
"EE:38",
"EE:39",
"EE:40",
"EE:41",
"EE:42",
"EE:43",
"EE:44",
"EE:45",
"EE:46",
"EE:47",
"EE:48",
"EE:49",
"EE:50",
"EE:51",
"EE:52",
"EE:53",
"EE:54",
"EE:55",
"EE:56",
"EE:57",
"EE:58",
"EE:59",
"EE:60",
"EE:61",
"EE:62",
"EE:63",
"EE:64",
"EE:65",
"EE:66",
"EE:67",
"EE:68",
"EE:69",
"EE:70",
"EE:71",
"EE:72",
"EE:73",
"EE:74",
"EE:75",
"EE:76",
"EE:77",
"EE:78",
"EE:79",
"EE:80",
"EE:81",
"EE:82",
"EE:83",
"EE:84",
"EE:85",
"EE:86",
"EE:87",
"EE:88",
"EE:89",
"EE:90",
"EE:91",
"EE:92",
"EE:93",
"EE:94",
"EE:95",
"EE:96",
"EE:97",
"EE:98",
"EE:99",
"EE:100",
"EE:101",
"EE:102",
"EE:103",
"EE:105",
"EE:106",
"EE:107",
"EE:108",
"EE:109",
"EE:110",
"EE:111",
"EE:112",
"EE:113",
"EE:114",
"EE:115",
"EE:116",
"EE:117",
"ZST:144",
"EE:119",
"EE:120",
"EE:121",
"EE:122",
"EE:123",
"EE:124",
"EE:125",
"EE:126",
"ZW:159",
"EE:128",
"EE:129",
"EE:130",
"EE:131",
"EE:132",
"EE:133",
"EE:134",
"EE:135",
"EE:136",
"EE:137",
"EE:138",
"EE:139",
"ZW:183",
"EE:141",
"EE:142",
"EE:143",
"EE:144",
"EE:145",
"EE:146",
"EE:147",
"EE:148",
"EE:149",
"EE:150",
"EE:151",
"EE:152",
"EE:153",
"EE:154",
"EE:155",
"EE:156",
"EE:157",
"EE:158",
"EE:159",
"EE:160",
"EE:161",
"EE:162",
"EE:163",
"EE:164",
"EE:165",
"EE:166",
"EE:167",
"EE:168",
"EE:169",
"EE:170",
"EE:171",
"EE:172",
"EE:174",
"EE:175",
"EE:176",
"EE:177",
"EE:178",
"EE:179",
"EE:180",
"PE:1",
"EE:182",
"EE:183",
"EE:184",
"EE:185",
"EE:186",
"EE:188",
"EE:189",
"EE:190",
"EE:191",
"EE:192",
"EE:193",
"EE:194",
"EE:195",
"EE:196",
"EE:198",
"EE:199",
"EE:200",
"EE:201",
"EE:202",
"EE:203",
"EE:204",
"EE:205",
"EE:206",
"EE:207",
"EE:209",
"EE:210",
"EE:211",
"EE:212",
"EE:213",
"EE:215",
"EE:216",
"EE:217",
"EE:218",
"EE:219",
"EE:220",
"EE:221",
"EE:222",
"EE:223",
"EE:224",
"EE:225",
"EE:226",
"EE:227",
"EE:228",
"EE:229",
"EE:230",
"EE:231",
"EE:232",
"EE:233",
"EE:234",
"EE:235",
"EE:236",
"EE:237",
"EE:238",
"EE:239",
"EE:240",
"EE:241",
"EE:242",
"EE:243",
"EE:244",
"EE:245",
"EE:246",
"EE:247",
"EE:248",
"EE:249",
"EE:250",
"EE:251",
"EE:252",
"EE:253",
"EE:254",
"EE:255",
"EE:256",
"EE:257",
"EE:258",
"EE:259",
"EE:260",
"EE:261",
"EE:262",
"EE:263",
"EE:264",
"EE:265",
"EE:266",
"EE:267",
"EE:268",
"EE:269",
"EE:270",
"EE:271",
"EE:272",
"EE:273",
"EE:274",
"EE:275",
"EE:276",
"EE:277",
"EE:278",
"EE:279",
"EE:280",
"EE:281",
"EE:282",
"EE:283",
"EE:284",
"EE:285",
"EE:286",
"EE:287",
"EE:288",
"EE:289",
"EE:290",
"EE:291",
"EE:292",
"EE:293",
"EE:294",
"EE:295",
"EE:296",
"EE:297",
"EE:298",
"EE:299",
"EE:300",
"EE:301",
"EE:302",
"EE:303",
"EE:304",
"EE:305",
"EE:306",
"EE:307",
"EE:308",
"EE:309",
"EE:310",
"EE:311",
"EE:312",
"EE:313",
"EE:314",
"EE:315",
"EE:316",
"EE:317",
"EE:318",
"EE:319",
"EE:320",
"EE:321",
"EE:322",
"EE:323",
"EE:324",
"EE:325",
"EE:326",
"EE:327",
"EE:328",
"EE:329",
"EE:330",
"EE:331",
"EE:332",
"EE:333",
"EE:334",
"EE:335",
"EE:336",
"EE:337",
"EE:338",
"EE:339",
"EE:340",
"EE:341",
"EE:342",
"EE:343",
"EE:344",
"EE:345",
"EE:346",
"EE:347",
"EE:348",
"EE:349",
"EE:350",
"EE:351",
"EE:352",
"EE:353",
"EE:354",
"EE:355",
"EE:356",
"EE:357",
"EE:358",
"EE:359",
"EE:360",
"EE:361",
"EE:362",
"EE:363",
"EE:364",
"EE:365",
"EE:366",
"EE:367",
"EE:368",
"EE:369",
"EE:370",
"EE:371",
"EE:372",
"EE:373",
"EE:374",
"EE:375",
"EE:376",
"EE:377",
"EE:378",
"EE:379",
"EE:380",
"EE:381",
"EE:382",
"EE:383",
"EE:384",
"EE:385",
"EE:386",
"EE:387",
"EP:459",
"EE:389",
"EE:390",
"EE:391",
"EE:392",
"EE:393",
"EE:394",
"EE:395",
"EE:396",
"EE:397",
"EE:398",
"EE:399",
"EE:400",
"EE:401",
"EE:402",
"EE:403",
"EE:404",
"EE:405",
"EE:406",
"EE:407",
"EE:408",
"EE:409",
"EE:410",
"EE:411",
"EE:412",
"EE:413",
"EE:414",
"EE:415",
"EE:416",
"EE:417",
"EE:418",
"EE:419",
"EE:420",
"EE:421",
"EE:422",
"EE:423",
"EE:424",
"EE:425",
"EE:426",
"EE:427",
"EE:428",
"EE:429",
"EE:430",
"EE:431",
"EE:432",
"EE:433",
"EE:434",
"EE:435",
"EE:436",
"EE:437",
"EE:438",
"EE:439",
"EE:440",
"EE:441",
"EE:442",
"EE:443",
"EE:444",
"EE:445",
"EE:446",
"EE:447",
"EE:448",
"EE:449",
"EE:450",
"EE:451",
"EE:452",
"EE:453",
"EE:454",
"EE:455",
"EE:456",
"EE:457",
"EE:458",
"EE:459",
"EE:460",
"EE:461",
"EE:462",
"EE:463",
"EE:464",
"EE:465",
"EE:466",
"EE:467",
"EE:468",
"EE:469",
"EE:470",
"EE:471",
"EE:472",
"EE:473",
"EE:474",
"ZST:529",
"EE:476",
"EE:477",
"EE:478",
"EE:479",
"EE:480",
"EE:481",
"EE:482",
"EE:483",
"EE:484",
"EE:485",
"EE:486",
"EE:487",
"EE:488",
"EE:489",
"EE:490",
"EE:491",
"EE:492",
"EE:493",
"EE:495",
"EE:496",
"EE:497",
"EE:498",
"EE:499",
"ZST:554",
"EE:501",
"EE:502",
"EE:503",
"EE:504",
"EE:505",
"EE:506",
"EE:507",
"EE:509",
"EE:510",
"EE:511",
"EE:512",
"EE:513",
"EE:514",
"EE:515",
"EE:516",
"EE:517",
"EE:518",
"EE:519",
"EE:520",
"EE:521",
"EE:522",
"EE:523",
"EE:524",
"EE:525",
"EE:526",
"EE:527",
"EE:528",
"EE:529",
"EE:530",
"EE:531",
"EE:532",
"EE:533",
"EE:534",
"EE:535",
"EE:536",
"EE:537",
"EE:538",
"EE:539",
"EE:540",
"EE:541",
"EE:542",
"EE:543",
"EE:544",
"EE:545",
"EE:546",
"EE:547",
"EE:548",
"EE:549",
"EE:550",
"EE:551",
"EE:552",
"EE:553",
"EE:554",
"EE:555",
"EE:556",
"EE:557",
"EE:558",
"EE:559",
"EE:560",
"EE:561",
"EE:562",
"EE:563",
"EE:564",
"EE:565",
"EE:566",
"EE:567",
"EE:568",
"EE:569",
"EE:570",
"EE:571",
"EE:572",
"EE:573",
"EE:574",
"EE:575",
"EE:576",
"EE:577",
"EE:578",
"EE:579",
"ZW:214",
"EE:581",
"EE:582",
"EE:583",
"EE:584",
"EE:585",
"EE:586",
"EE:587",
"EE:588",
"EE:589",
"EE:590",
"EE:591",
"EE:592",
"EE:593",
"EE:594",
"EE:595",
"EE:596",
"EE:597",
"EE:598",
"EE:599",
"EE:600",
"EE:601",
"EE:602",
"EE:603",
"EE:604",
"EE:605",
"EE:606",
"EE:607",
"EE:608",
"EE:609",
"EE:610",
"EE:611",
"EE:612",
"EE:613",
"EE:614",
"EP:336",
"EE:616",
"EE:617",
"EE:618",
"EE:619",
"EE:620",
"EE:621",
"EE:622",
"EE:623",
"EE:624",
"EE:625",
"EE:626",
"EE:627",
"EE:628",
"EE:629",
"EE:630",
"EE:631",
"PE:48",
"PE:62",
"PE:86",
"PE:133",
"PE:202",
"PE:275",
"PE:418",
"PE:419",
"PE:420",
"PE:421",
"PE:422",
"PE:423",
"PE:424",
"PE:425",
"PE:426",
"PE:427",
"PE:428",
"PE:429",
"PE:430",
"PE:431",
"PE:432",
"PE:433",
"PE:434",
"PE:435",
"PE:436",
"PE:437",
"PE:438",
"PE:439",
"PE:440",
"PE:441",
"PE:442",
"PE:443",
"PE:444",
"PE:445",
"PE:446",
"PE:447",
"PE:448",
"PE:449",
"PE:450",
"PE:451",
"PE:452",
"PE:453",
"PE:454",
"PE:455",
"PE:456",
"PE:457",
"PE:458",
"PE:459",
"PE:460",
"PE:461",
"PE:462",
"PE:463",
"PE:464",
"PE:465",
"PE:466",
"PE:467",
"PE:468",
"PE:469",
"PE:470",
"PE:471",
"PE:472",
"PE:473",
"PE:474",
"PE:475",
"PE:476",
"PE:477",
"PE:478",
"PE:479",
"PE:480",
"PE:481",
"PE:482",
"PE:483",
"PE:484",
"PE:485",
"PE:486",
"PE:487",
"PE:488",
"PE:489",
"PE:490",
"PE:491",
"PE:492",
"PE:493",
"PE:494",
"PE:496",
"PE:497",
"PE:498",
"PE:499",
"PE:501",
"PE:502",
"PE:503",
"PE:504",
"PE:505",
"PE:506",
"PE:507",
"PE:508",
"PE:509",
"PE:510",
"PE:511",
"PE:512",
"PE:513",
"PE:514",
"PE:515",
"PE:516",
"PE:517",
"PE:518",
"PE:519",
"PE:520",
"PE:521",
"PE:522",
"PE:523",
"PE:524",
"PE:525",
"PE:526",
"PE:527",
"PE:528",
"PE:529",
"PE:530",
"PE:531",
"PE:532",
"PE:533",
"PE:534",
"PE:535",
"PE:536",
"PE:537",
"PE:538",
"PE:539",
"ZST:82",
"OG:621",
"ZST:133",
"ZST:186",
"OG:172",
"ZST:342",
"ZST:400",
"ZST:607",
"ZST:608",
"ZST:609",
"ZST:610",
"ZST:611",
"ZST:612",
"ZST:613",
"ZST:614",
"ZST:615",
"ZST:616",
"ZST:617",
"ZST:618",
"ZST:619",
"ZST:620",
"ZST:621",
"ZST:622",
"ZST:623",
"ZST:624",
"ZST:625",
"ZST:626",
"ZST:627",
"ZST:628",
"ZST:629",
"ZST:630",
"ZST:631",
"ZST:632",
"ZST:633",
"ZST:634",
"ZST:635",
"ZST:636",
"ZST:637",
"ZST:638",
"ZST:639",
"ZST:640",
"ZST:641",
"ZST:642",
"ZST:643",
"ZST:644",
"ZST:645",
"ZST:646",
"ZST:647",
"ZST:648",
"ZST:649",
"ZST:651",
"ZST:652",
"ZST:653",
"ZST:654",
"ZST:655",
"ZST:656",
"ZST:657",
"ZST:658",
"ZST:659",
"ZST:660",
"ZST:661",
"ZST:662",
"ZST:663",
"ZST:664",
"ZST:665",
"ZST:666",
"ZST:667",
"ZST:668",
"ZST:669",
"ZST:670",
"ZST:671",
"ZST:672",
"ZST:673",
"ZST:674",
"ZST:676",
"ZST:677",
"ZST:678",
"ZST:679",
"ZST:680",
"ZST:681",
"ZST:682",
"ZST:683",
"ZST:684",
"ZST:685",
"ZST:686",
"ZST:687",
"ZST:689",
"ZST:690",
"ZST:691",
"ZST:692",
"ZST:693",
"ZST:695",
"ZST:696",
"ZST:697",
"ZST:698",
"ZST:699",
"ZST:700",
"ZST:701",
"ZST:702",
"ZST:703",
"ZST:704",
"ZST:705",
"ZST:706",
"ZST:707",
"ZST:708",
"ZST:709",
"ZST:710",
"ZST:711",
"ZST:712",
"ZST:713",
"ZST:714",
"ZST:715",
"ZST:716",
"ZST:717",
"ZST:718",
"ZST:719",
"ZST:720",
"ZST:721",
"ZST:722",
"ZST:723",
"ZST:724",
"ZST:725",
"ZST:726",
"ZST:727",
"ZST:728",
"ZST:729",
"ZST:730",
"ZST:732",
"ZST:733",
"ZST:736",
"ZST:737",
"ZST:738",
"ZST:739",
"ZST:740",
"ZST:741",
"ZST:744",
"ZST:746",
"ZST:747",
"ZST:748",
"ZST:749",
"ZST:750",
"ZST:751",
"ZST:752",
"ZST:753",
"ZST:754",
"ZST:755",
"ZST:756",
"ZST:757",
"ZST:758",
"ZST:759",
"ZST:760",
"ZST:761",
"ZST:762",
"ZST:763",
"OG:45",
"OG:84",
"OG:182",
"OG:208",
"OG:291",
"OG:381",
"OG:440",
"OG:502",
"OG:527",
"OG:651",
"OG:664",
"OG:756",
"ZW:10",
"ZST:688",
"ZW:61",
"EP:460",
"EP:461"
],
"added": [
"ZST:688",
"ZW:61",
"EP:460",
"EP:461"
],
"answers": {
"EP:336": [
"bool",
"O wyniku delegata Func decyduje ostatni parametr typu."
],
"EP:459": [
"Biblioteka statyczna jest wbudowywana",
"Kod z biblioteki statycznej jest do\u0142\u0105czany podczas konsolidacji. Bibliotek\u0119 wsp\u00f3\u0142dzielon\u0105 \u0142aduje system przy starcie programu albo p\u00f3\u017aniej."
],
"EP:460": [
"Za pomoc\u0105 funkcji dlopen()",
"W systemie Linux program mo\u017ce wywo\u0142a\u0107 dlopen(), a w Windows LoadLibrary(). Dzi\u0119ki temu mo\u017ce do\u0142adowa\u0107 opcjonalny modu\u0142 ju\u017c w trakcie dzia\u0142ania."
],
"EP:461": [
"Dekompilacja to proces",
"Dekompilator odtwarza zapis dzia\u0142ania programu w j\u0119zyku wy\u017cszego poziomu. Nazwy lokalne, komentarze i pierwotna struktura kodu mog\u0105 by\u0107 nie do odzyskania."
]
},
"notes": {
"ZST:144": "P\u0119tla wykonuje osiem iteracji. W ka\u017cdej losuje liter\u0119 i dopisuje j\u0105 do napisu wynik. Po p\u0119tli napis ma osiem znak\u00f3w.",
"ZW:46": "Przy losowym porz\u0105dku klasyczne sortowanie b\u0105belkowe ma \u015brednio kwadratow\u0105 liczb\u0119 operacji. QuickSort ma \u015brednio \u0398(n log n), cho\u0107 w najgorszym przypadku r\u00f3wnie\u017c \u0398(n\u00b2).",
"ZW:61": "Sortowanie przez zliczanie przechodzi przez n element\u00f3w i tablic\u0119 k licznik\u00f3w. St\u0105d \u0398(n+k). Gdy k = O(n), czas jest liniowy wzgl\u0119dem n.",
"ZW:183": "Pierwszy argument typu to klucz (int), a drugi to warto\u015b\u0107 (string). Zapis new MojaTablica<int, string>() tworzy obiekt.",
"ZW:214": "b = 0 jest przypisaniem o wyniku typu int. Warunek if w tym przyk\u0142adzie C# wymaga bool, wi\u0119c kompilator odrzuci zapis. Por\u00f3wnanie ma posta\u0107 b == 0.",
"ZST:688": "Node.js uruchamia JavaScript poza przegl\u0105dark\u0105. Korzysta z silnika V8 i zapewnia m.in. dost\u0119p do plik\u00f3w oraz sieci."
},
"previews": {
"ZW:46": {
"title": "Kt\u00f3ra z podanych operacji na tablicy n r\u00f3\u017cnych element\u00f3w ma w klasycznej implementacji \u015bredni\u0105 z\u0142o\u017cono\u015b\u0107 czasow\u0105 \u0398(n\u00b2), przy jednakowo prawdopodobnych uporz\u0105dkowaniach danych wej\u015bciowych?",
"opts": [
{
"text": "Wyszukiwanie binarne.",
"pics": []
},
{
"text": "Wypisanie element\u00f3w.",
"pics": []
},
{
"text": "Sortowanie b\u0105belkowe.",
"pics": []
},
{
"text": "Sortowanie szybkie.",
"pics": []
}
],
"key": 2,
"pics": []
},
"ZW:12": {
"title": "Okna dialogowe niemodalne s\u0142u\u017c\u0105 do",
"opts": [
{
"text": "kontrolowania stanu aplikacji poprzez systemy menu.",
"pics": []
},
{
"text": "blokowania dzia\u0142ania aplikacji na czas wprowadzenia i zatwierdzenia danych.",
"pics": []
},
{
"text": "kontrolowania ustawie\u0144 aplikacji, jako okno pozostaj\u0105ce otwarte na ekranie przez ca\u0142y czas trwania aplikacji.",
"pics": []
},
{
"text": "wy\u015bwietlania komunikat\u00f3w z konieczno\u015bci\u0105 ich potwierdzenia, aby dalej kontynuowa\u0107 dzia\u0142anie aplikacji.",
"pics": []
}
],
"key": 2,
"pics": []
},
"ZW:5": {
"title": "Mechanizm obietnic (ang. promises) w j\u0119zyku JavaScript ma na celu",
"opts": [
{
"text": "zast\u0105pi\u0107 mechanizm dziedziczenia w programowaniu obiektowym.",
"pics": []
},
{
"text": "obs\u0142u\u017cy\u0107 przechwytywanie b\u0142\u0119d\u00f3w aplikacji.",
"pics": []
},
{
"text": "poprawi\u0107 czytelno\u015b\u0107 kodu synchronicznego.",
"pics": []
},
{
"text": "obs\u0142u\u017cy\u0107 funkcjonalno\u015b\u0107 zwi\u0105zan\u0105 z kodem asynchronicznym.",
"pics": []
}
],
"key": 3,
"pics": []
},
"ZW:159": {
"title": "\u015arodowiskiem programistycznym firmy Apple przeznaczonym do tworzenia aplikacji m.in. dla iOS, z u\u017cyciem j\u0119zyk\u00f3w Swift i Objective-C, jest",
"opts": [
{
"text": "Android Studio",
"pics": []
},
{
"text": "NetBeans",
"pics": []
},
{
"text": "Xcode",
"pics": []
},
{
"text": "React Native",
"pics": []
}
],
"key": 2,
"pics": []
},
"ZW:183": {
"title": "W j\u0119zyku C# zdefiniowano klas\u0119 generyczn\u0105 MojaTablica<TKey, TValue>, kt\u00f3ra przechowuje warto\u015bci typu TValue pod kluczami typu TKey. Pokazany kod tworzy kolekcj\u0119 z napisami jako kluczami i warto\u015bciami. Kt\u00f3ra deklaracja utworzy tak\u0105 kolekcj\u0119 z liczbami ca\u0142kowitymi jako kluczami i napisami jako warto\u015bciami?\n```\nMojaTablica<string, string> tab1 = new MojaTablica<string, string>();\ntab1[\"good\"] = \"dobry\";\n\n```",
"opts": [
{
"text": "MojaTablica<int, string> tab2 = MojaTablica<int, string>();",
"pics": []
},
{
"text": "int[] tab2 = new MojaTablica<int, string>();",
"pics": []
},
{
"text": "MojaTablica<int, string> tab2 = new MojaTablica<int, string>();",
"pics": []
},
{
"text": "int tab2 = new MojaTablica<int, string>();",
"pics": []
}
],
"key": 2,
"pics": []
},
"ZW:214": {
"title": "W przedstawionym fragmencie kodu C# zmienne a, b i wynik maj\u0105 typ int. B\u0142\u0105d w kodzie polega na tym, \u017ce\n```\nif (b = 0)\n   Console.WriteLine(\"nie nale\u017cy dzieli\u0107 przez 0\");\nelse\n   wynik = a / b;\n\n```",
"opts": [
{
"text": "w warunku powinna by\u0107 sprawdzona warto\u015b\u0107 zmiennej a",
"pics": []
},
{
"text": "warunek powinien by\u0107 zast\u0105piony p\u0119tl\u0105 while",
"pics": []
},
{
"text": "w warunku jest przypisanie zamiast por\u00f3wnania",
"pics": []
},
{
"text": "warunek nie ma sensu, \u015brodowisko uruchomieniowe samo sprawdzi argument dzielenia",
"pics": []
}
],
"key": 2,
"pics": [
"https://api.zawodnik-inf.pl/media/images/e4649b42fb82aa2a.png"
]
},
"OG:621": {
"title": "Jaki kod mo\u017ce by\u0107 zwi\u0105zany z tre\u015bci\u0105 wygenerowan\u0105 w trakcie dzia\u0142ania programu Java? Exception in thread \"main\" java.lang.ArithmeticException: / by zero",
"opts": [
{
"text": "if (x > y) ...",
"pics": []
},
{
"text": "x = 0;",
"pics": []
},
{
"text": "x = tablica[6];",
"pics": []
},
{
"text": "x = x % y;",
"pics": []
}
],
"key": 3,
"pics": []
},
"OG:172": {
"title": "Przedstawione kody zawieraj\u0105 realizacj\u0119 funkcji oraz jeden zdefiniowany test automatyczny, kt\u00f3ry weryfikuje dzia\u0142anie funkcji w przypadku, gdy argumentem jest liczba ujemna. W miejsce kropek nale\u017cy doda\u0107 drugi test, kt\u00f3ry sprawdzi funkcjonalno\u015b\u0107 funkcji, kiedy argumentem jest liczba dodatnia. Kt\u00f3ry z poni\u017cszych kod\u00f3w jest odpowiedni do tego testu? export function fun1(number) { if (number < 0) number = number * (-1); return number; }describe('fun1', () => { it('test1', () => { const result = fun1(-1); expect(result).toBe(1); }) ... }) it('test2', () => { const result = fun1(1); expect(result).toBe(result+1); })A.it('test2', () => { const result = fun1(2); expect(result).toBe(-2); })B. it('test2', () => { const result = fun1(2); expect(result).toBe(2); })C.it('test2', () => { const result = fun1(1); expect(result).toBe(-1); })D.",
"opts": [
{
"text": "Odpowied\u017a A",
"pics": []
},
{
"text": "Odpowied\u017a B",
"pics": []
},
{
"text": "Odpowied\u017a C",
"pics": []
},
{
"text": "Odpowied\u017a D",
"pics": []
}
],
"key": 2,
"pics": []
},
"OG:45": {
"title": "W przedstawionej ramce znajduje si\u0119 fragment opisu metody compile j\u0119zyka Java wykorzystywanej w kontek\u015bcie wyra\u017ce\u0144 regularnych. Kt\u00f3ry symbol powinien by\u0107 u\u017cyty, aby znale\u017a\u0107 dopasowanie na ko\u0144cu tekstu? MetacharacterDescription |Find a match for any one of the patterns separated by | as in: cat|dog|fish .Find just one instance of any character ^Finds a match as the beginning of a string as in: ^Hello $Finds a match at the end of the string as in: World$ \\dFind a digit \\sFind a whitespace character \\bFind a match at the beginning of a word like this: \\bWORD, or at the end of a word like this: WORD\\b \\uxxxxFind the Unicode character specified by the hexadecimal number xxxx \u0179r\u00f3d\u0142o https://www.w3schools.com/java/java_regex.asp dost\u0119p 20.08.2020",
"opts": [
{
"text": "$",
"pics": []
},
{
"text": ".",
"pics": []
},
{
"text": "^",
"pics": []
},
{
"text": "|",
"pics": []
}
],
"key": 0,
"pics": []
},
"OG:84": {
"title": "Jak\u0105 nazw\u0119 nosi framework CSS, kt\u00f3ry s\u0142u\u017cy do definiowania wygl\u0105du stron internetowych i kt\u00f3rego klasy zosta\u0142y u\u017cyte w przedstawionym przyk\u0142adzie?\n\n\r\n  <button class=\"btn btn-primary dropdown-toggle\" type=\"button\">\r\n</button>",
"opts": [
{
"text": "Angular",
"pics": []
},
{
"text": "Bootstrap",
"pics": []
},
{
"text": "Symfony",
"pics": []
},
{
"text": "Yaml",
"pics": []
}
],
"key": 1,
"pics": []
},
"OG:182": {
"title": "Jakie narz\u0119dzie jest najbardziej odpowiednie do identyfikacji b\u0142\u0119d\u00f3w w trakcie dzia\u0142ania programu?",
"opts": [
{
"text": "Debugger",
"pics": []
},
{
"text": "Interpreter",
"pics": []
},
{
"text": "Kompilator",
"pics": []
},
{
"text": "Linker",
"pics": []
}
],
"key": 0,
"pics": []
},
"OG:208": {
"title": "Kt\u00f3re z wymienionych poni\u017cej b\u0142\u0119d\u00f3w podczas wykonywania programu mo\u017cna obs\u0142u\u017cy\u0107 poprzez zastosowanie wyj\u0105tk\u00f3w?",
"opts": [
{
"text": "B\u0142\u0105d dzielenia przez zero",
"pics": []
},
{
"text": "B\u0142\u0105d kompilacyjny",
"pics": []
},
{
"text": "B\u0142\u0105d w sk\u0142adni",
"pics": []
},
{
"text": "Niekompatybilno\u015b\u0107 typ\u00f3w danych w kodzie",
"pics": []
}
],
"key": 0,
"pics": []
},
"OG:291": {
"title": "W jakiej okoliczno\u015bci nale\u017cy umie\u015bci\u0107 poszkodowanego w pozycji bezpiecznej?",
"opts": [
{
"text": "Gdy poszkodowany cierpi na krwotok zewn\u0119trzny",
"pics": []
},
{
"text": "Gdy poszkodowany jest nieprzytomny, ale oddycha",
"pics": []
},
{
"text": "Gdy poszkodowany jest \u015bwiadomy, lecz ma uraz ko\u0144czyny",
"pics": []
},
{
"text": "Gdy poszkodowany nie oddycha",
"pics": []
}
],
"key": 1,
"pics": []
},
"OG:381": {
"title": "Jak\u0105 wydajno\u015b\u0107 posiada sie\u0107, kt\u00f3ra przesy\u0142a 500 MB danych w czasie 10 sekund?",
"opts": [
{
"text": "40 Mbps",
"pics": []
},
{
"text": "400 Mbps",
"pics": []
},
{
"text": "50 Mbps",
"pics": []
},
{
"text": "500 Mbps",
"pics": []
}
],
"key": 1,
"pics": []
},
"OG:440": {
"title": "Jakiego kodu dotyczy tre\u015b\u0107 wygenerowana w trakcie dzia\u0142ania programu Java?",
"opts": [
{
"text": "Kodu 1",
"pics": []
},
{
"text": "Kodu 2",
"pics": []
},
{
"text": "Kodu 3",
"pics": []
},
{
"text": "Kodu 4",
"pics": []
}
],
"key": 3,
"pics": [
"https://ogarnijegzamin.pl/images/53850.jpg"
]
},
"OG:502": {
"title": "W zaprezentowanym kodzie ukazano jedno z fundamentalnych za\u0142o\u017ce\u0144 programowania obiektowego. Czym ono jest? public class Owoc { } public class Truskawka extends Owoc { } public class Jablko extends Owoc { }",
"opts": [
{
"text": "abstrakcja",
"pics": []
},
{
"text": "dziedziczenie",
"pics": []
},
{
"text": "hermetyzacja",
"pics": []
},
{
"text": "polimorfizm",
"pics": []
}
],
"key": 1,
"pics": [
"https://ogarnijegzamin.pl/images/53820.jpg"
]
},
"OG:527": {
"title": "Kod XAML zaprezentowany powy\u017cej zostanie wy\u015bwietlony jako:",
"opts": [
{
"text": "A",
"pics": []
},
{
"text": "B",
"pics": []
},
{
"text": "C",
"pics": []
},
{
"text": "D",
"pics": []
}
],
"key": 3,
"pics": [
"https://ogarnijegzamin.pl/images/53776.jpg"
]
},
"OG:651": {
"title": "Do zada\u0144 widoku w architekturze MVVM (Model-View-ViewModel) nale\u017cy",
"opts": [
{
"text": "obs\u0142uga interakcji u\u017cytkownika, stworzenie UI",
"pics": []
},
{
"text": "przechowywanie \u015bci\u0105gni\u0119tych i przetworzonych informacji",
"pics": []
},
{
"text": "przekazywanie danych do widoku oraz wymiana informacji z modelem",
"pics": []
},
{
"text": "zarz\u0105dzanie logik\u0105 aplikacji - obejmuje wdra\u017canie algorytm\u00f3w",
"pics": []
}
],
"key": 0,
"pics": []
},
"OG:664": {
"title": "Na r\u00f3wnowa\u017cnych pod wzgl\u0119dem funkcjonalnym listingach fragment\u00f3w aplikacji Angular oraz React.js utworzono list\u0119 punktowan\u0105, kt\u00f3ra zawiera:\n\nDefinicja typu:\n\nKod Angular:\n\nKod React.js:",
"opts": [
{
"text": "Jedynie jeden element o tre\u015bci Harry Potter.",
"pics": []
},
{
"text": "Tak\u0105 liczb\u0119 element\u00f3w, ile znajduje si\u0119 w tablicy books; w ka\u017cdym punkcie listy umieszczony jest jeden element tablicy.",
"pics": []
},
{
"text": "Tyle element\u00f3w, ile znajduje si\u0119 w tablicy books; w ka\u017cdym punkcie listy widnieje element o tre\u015bci {book}.",
"pics": []
},
{
"text": "Wy\u0142\u0105cznie jeden element o tre\u015bci Harry Potter, Hobbit, W\u0142adca pier\u015bcieni.",
"pics": []
}
],
"key": 1,
"pics": []
},
"OG:756": {
"title": "Kt\u00f3ry z operator\u00f3w w j\u0119zyku C++ s\u0142u\u017cy do pobierania adresu zmiennej?",
"opts": [
{
"text": "&",
"pics": []
},
{
"text": "*",
"pics": []
},
{
"text": ">",
"pics": []
},
{
"text": "delete",
"pics": []
}
],
"key": 0,
"pics": []
},
"ZW:10": {
"title": "Przedstawiony pseudokod sortuje rosn\u0105co tablic\u0119 pi\u0119ciu liczb. Kt\u00f3ry zestaw struktur danych i zmiennych jest w nim u\u017cywany?\n```\ndla i od 0 do 3:\n    dla j od 0 do 3-i:\n        je\u015bli tab[j] > tab[j+1]:\n            tmp = tab[j]\n            tab[j] = tab[j+1]\n            tab[j+1] = tmp\n```",
"opts": [
{
"text": "jeden tablicowy, dwa liczbowe do kontroli p\u0119tli, jeden do zamiany element\u00f3w miejscami",
"pics": []
},
{
"text": "jeden tablicowy, jeden liczbowy do kontroli p\u0119tli, dwa do zamiany element\u00f3w miejscami",
"pics": []
},
{
"text": "dwa tablicowe, jeden liczbowy do kontroli p\u0119tli",
"pics": []
},
{
"text": "dwa tablicowe, dwa do zamiany element\u00f3w miejscami",
"pics": []
}
],
"key": 0,
"pics": []
},
"ZW:61": {
"title": "Sortujemy n liczb ca\u0142kowitych o kluczach z zakresu od 0 do k-1. Kt\u00f3ry algorytm w standardowej wersji gwarantuje czas \u0398(n+k), a wi\u0119c czas liniowy dla k = O(n)?",
"opts": [
{
"text": "przez scalanie",
"pics": []
},
{
"text": "b\u0105belkowego",
"pics": []
},
{
"text": "przez zliczanie",
"pics": []
},
{
"text": "kube\u0142kowego",
"pics": []
}
],
"key": 2,
"pics": []
}
}
};

const additionalZawodnik = [
  {
    "id": "ZW:459",
    "number": 459,
    "source": "ZW",
    "tag": "algorytmy",
    "url": "https://zawodnik-inf.pl/inf-04/wszystkie-pytania/",
    "title": "Który z podanych algorytmów w wersji stabilnej sortuje n liczb całkowitych w czasie O(n) w najgorszym przypadku, jeżeli zakres kluczy ma k możliwych wartości i k = O(n)?",
    "opts": [
      {
        "text": "Sortowanie przez wstawianie.",
        "pics": []
      },
      {
        "text": "Sortowanie bąbelkowe.",
        "pics": []
      },
      {
        "text": "Sortowanie szybkie.",
        "pics": []
      },
      {
        "text": "Sortowanie przez zliczanie.",
        "pics": []
      }
    ],
    "key": 3,
    "pics": [],
    "refs": []
  },
  {
    "id": "ZW:470",
    "number": 470,
    "source": "ZW",
    "tag": "algorytmy · c#",
    "url": "https://zawodnik-inf.pl/inf-04/wszystkie-pytania/",
    "title": "Przedstawiony kod zapisuje w indeksSzukanej indeks ostatniego wystąpienia szukanej wartości albo -1, jeśli jej nie ma. Która zmiana drugiej pętli pozwala ograniczyć liczbę sprawdzanych elementów, zachowując ten wynik także przy powtórzeniach wartości i działając bezpiecznie dla pustej tablicy?\n```\nint[] tab = new int[1000];\nint i, szukana = 20, indeksSzukanej = -1;\n\nRandom rnd = new Random();\nfor (i = 0; i < tab.Length; i++) {\n    tab[i] = rnd.Next(0, 255);\n}\n\nfor (i = 0; i < tab.Length; i++) {\n           if (tab[i] == szukana)\n               indeksSzukanej = i;\n      }\n\n```",
    "opts": [
      {
        "text": "zastąpić całą drugą pętlę (linie 9-12) kodem: i = tab.Length - 1; while (i >= 0 && tab[i] != szukana) i--; indeksSzukanej = i;",
        "pics": []
      },
      {
        "text": "i++; po linii 11",
        "pics": []
      },
      {
        "text": "i = 0;  while(i < tab.Length)  zamiast linii 5",
        "pics": []
      },
      {
        "text": "if (tab[i] != szukana) zamieniając warunek w linii 10",
        "pics": []
      }
    ],
    "key": 0,
    "pics": [],
    "refs": []
  },
  {
    "id": "ZW:537",
    "number": 537,
    "source": "ZW",
    "tag": "programowanie",
    "url": "https://zawodnik-inf.pl/inf-04/wszystkie-pytania/",
    "title": "Aplikacja przechowuje ceny w złotych z dokładnością do grosza, bez części mniejszych niż grosz, w typie float. Która zamiana reprezentacji pozwala zachować tę dokładność i wykonywać dodawanie cen na liczbach całkowitych?",
    "opts": [
      {
        "text": "zespolony.",
        "pics": []
      },
      {
        "text": "zmiennoprzecinkowy double.",
        "pics": []
      },
      {
        "text": "int oraz zaokrąglać ceny zawsze w górę do pełnych złotych.",
        "pics": []
      },
      {
        "text": "stałoprzecinkowy, przechowując całkowitą liczbę groszy, np. 12,34 zł jako 1234.",
        "pics": []
      }
    ],
    "key": 3,
    "pics": [],
    "refs": []
  }
];

const imageFiles = {
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-3.jpg": "5c10ffd66bdf5c1615925844.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-6.jpg": "2f44eaa0d5e123a2d90e982e.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-7.jpg": "5cba497127fd92c572bd4567.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-9.jpg": "0b6dc2fb49c8561ef9cb5b7e.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-10.jpg": "aed8d863e8c01ffdd3a6b203.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-11.jpg": "bae6d4995233297a7635d870.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-14.jpg": "b6486645782e37f60d7348f0.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-16.jpg": "c690d23161be11a6b69594a3.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-17.jpg": "d242fcddc4f6721a1a42bae9.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-20.jpg": "04b3ff7adfb84c67310a1ca9.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-22.jpg": "b8b94661e3c9cd07b1a4af60.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-23.jpg": "457be627404d9c63ef9a35a6.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-26.jpg": "9a5b747357cb5dbd3eded09a.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-27.jpg": "e282ddf94e0bf856dc78877e.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-31.jpg": "f45f7f52b2b35ef999443e3c.png",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-33.jpg": "b2062e44907a01791cad01f1.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-37.jpg": "7792fef8f44a66c431905b9c.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-42.jpg": "458136f62b544ed55f8639f6.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-43.jpg": "70cb9b4ad3afb116b54044e6.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-45.jpg": "0fc494fef56c2a66106d360f.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-46.jpg": "b2433fde965ead51f6f490ef.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-47.jpg": "4e45523da2f023a58fc03b3d.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-48.jpg": "e496945fd445026a03ce6eb4.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-50.jpg": "7c0fe3af5cae6e143ec6e1a3.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-51.jpg": "40d6b8ed426a2aa02647fece.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-53.jpg": "0077c469381fb8fc1c231bf8.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-54.jpg": "eb185fc9d423f70afc5bfc1b.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-56.jpg": "4c6131eec7ce93b97d0bf1c8.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-57.jpg": "365b1c8ed681d77f0aa820b7.png",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-60.jpg": "c80b89c0c92aa7c65e2bc99e.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-62.jpg": "e7f042f9f8881119e772037b.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-63.jpg": "fc5acf827845f32f19eed352.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-65.jpg": "4b89bf235d70a176edb1e880.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-66.jpg": "a48d4de2aea6c963c7de6baf.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-67.jpg": "40258caedef01dead806772a.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-68.jpg": "37419a353ab1e71101cddbf0.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-71.jpg": "585df7f4837526bb7c66362c.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-72.jpg": "ccf42e286c4e0d9564d594ee.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-73.jpg": "9fb5af00503f276324e66389.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-74.jpg": "639db5bba3ad64e46b8b4fae.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-76.jpg": "9ac17af60f84372f948f2377.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-77.jpg": "9684d274b78f68bf8cd26c22.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-78.jpg": "7f254aa2e8ee4e779b7b50c6.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-80.jpg": "3708019beeb906a9571bfaed.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-81.jpg": "514b9875f52e7302bc7a9ca6.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-82.jpg": "d396cd38cb435e9cb3f8d11d.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-84.jpg": "a0a6638a89a5de90fffa7411.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-86.jpg": "c3e2c2ce3a019b6cfb2a0d8e.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-88.jpg": "12a5d6971aabd36a757190a9.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-90.jpg": "ae04807b6625b57556c775c9.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-91.jpg": "7661bb9558f2952b5d1f6adb.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-92.jpg": "d93c35e19127f84070c7c6e1.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-95.jpg": "05ea7ed5f34a13e0c20b97ee.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-96.jpg": "d9012fc31e75d0c58191958a.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-98.jpg": "05f821b2ad98e85380afd050.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-100.jpg": "4b85c58ae9c787b07593c1e4.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-101.jpg": "ce843cde8a593c6e70f241e0.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-110.jpg": "2b26a0488c465c8b49cedc51.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-113.jpg": "f354e6db71fd84be97f1e9f6.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-114.jpg": "320b2f718709541033a5ecc0.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-116.jpg": "44512120d8756da8ce0f091e.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-123.jpg": "d8f2ef4d7381e143f6ae4af9.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-124.jpg": "4f66ce4259e0f35aa8dfe75a.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-125.jpg": "84e7b76f98e635d08df81a27.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-126.jpg": "e375cfc5c18286c2f2532dcd.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-128.jpg": "38a1c6f030648143d0f83642.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-141.jpg": "1453644faddfa4defb99f376.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-143.jpg": "ff95577f8353ac8c7f48d339.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-147.jpg": "8bb01ee83b7e01ff44078aa0.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-148.jpg": "4a9346d2af23a585c9ab3d35.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-149.jpg": "b8b9155b302d10b3958116cf.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-150.jpg": "f241265eacb349f87b85d060.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-151.jpg": "986fc307048f33228a3fde59.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-152.jpg": "90ae7b98057222cc8081a8b5.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-153.jpg": "1faa70be9c08e0f2e354daf3.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-155.jpg": "15a34b8e94fa90fc01869ca4.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-157.jpg": "590d01c286f9f3aed704f537.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-158.jpg": "d4e7e5a13b0162e69fea9286.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-159.jpg": "f2fe570e970bed1c97a3fb42.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-161.jpg": "9a5ba9a549a00c39fff043d5.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-164.jpg": "389389b29c2a8a5aba2b84ae.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-165.jpg": "f2335b8133831514b8cf3330.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-167.jpg": "4be4b8bb79ddc1dcbce1875a.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-168.jpg": "39049da6c2d453c1b262f44d.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-172.jpg": "7df99216c9728a5c136e419c.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-174.jpg": "2191ccef336c51b409511a12.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-177.jpg": "aabbf62c785e3ef5e48836c5.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-179.jpg": "861f742d2c57fdbeaa92f595.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-180.jpg": "258055bb13242132688ad598.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/1.jpg": "c19fb34a145c4607c1dd8f7e.png",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-182.jpg": "2fb3a1f7d04615f683412301.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-184.jpg": "cbbf7c41be0022706f66e320.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-186.jpg": "5383fe9878a74f0f9de6333a.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-189.jpg": "96888645ee76d7dbafb01775.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-191.jpg": "384dc009525961c48f010fbb.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-194.jpg": "40973b13036d519403cff70d.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-195.jpg": "f10f7910ddd196e369b12670.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-198.jpg": "cfbf1c9f8f7e83f096659baf.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-199.jpg": "e17b79db6449656c856c435f.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-200.jpg": "c32910cdf92aafc58f71577b.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-202.jpg": "781e7a63b18daf4c28ae6a4b.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-203.jpg": "1e6b63a762d4644d399c148c.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-204.jpg": "9e0dc612ba43bc562b478006.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-212.jpg": "262cb226a3f315da9d4e8984.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-217.jpg": "faa805fe771cdc4318512b1c.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-554.jpg": "e102f063c308281deb724205.png",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-556.jpg": "f656933d0d303bec508f570e.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-558.jpg": "190bf13b34ca2869fd9df0d0.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-562.jpg": "534ab236058209f4dcdaa21a.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-564.jpg": "6912b9410bae1f1fce57cf54.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-565.jpg": "faafb0c5976563983d144fab.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-566.jpg": "1edaec6029038642f4f6dbbb.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-572.jpg": "0faeda9b4ccd9a57b8bf2efa.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-573.jpg": "0221fe915835fc7e1223a547.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-574.jpg": "3fdbc36db83a2929b18d5038.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-578.jpg": "6f7cfd3ab10705e0cf6960d0.jpg",
  "https://api.zawodnik-inf.pl/media/images/e4649b42fb82aa2a.png": "e2e1c3c50cadcf030d2f3044.png",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-582.jpg": "15666adfd5c72408f2ddb9f3.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-585.jpg": "0337035901d73e935cc6c9a9.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-586.jpg": "ee8a5a8a23f9fc05a6a130be.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-588.jpg": "68c8663d4fd98b7e88a3809f.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-590.jpg": "453758539622f67fbb28c38b.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-610.jpg": "1b2757d47e2a199deb4a60d5.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-614.jpg": "6ee91fba0d67d5551e650726.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-617.jpg": "feed92a862be4f8f85cb71ce.jpg",
  "https://ee-informatyk.pl/src/img/quizy/inf04/inf04-619.jpg": "7ec271258cae1e492d91cf82.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/49.jpg": "24d5cddfe261a5719816dc01.png",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/421.jpg": "140fe886bebb9718b516a51c.png",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/424.jpg": "d7aebfc776dc3c043df79270.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/426.jpg": "d640e0e55d96b5b9cd20eb0f.png",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/430.jpg": "7e953c2072469966f678ea67.png",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/435.jpg": "84b2c583f1f31471a677ff2f.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/438.jpg": "581ca2a17b6cf4baac86d893.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/440.jpg": "44ef1d0a15b5f3ff8a30685f.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/443.jpg": "4b21d3852dffb62cc3004ba8.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/447.jpg": "7b3cc5ba88fdd6741e943864.png",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/449.jpg": "19ba9e80c3a5be013dbcde5c.png",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/450.jpg": "d6a2fdcef79fdb2e174919c9.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/452.jpg": "a4e6afe3221c0efc80435ee7.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/456.jpg": "84be65804422495c4ad07d4e.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/458.jpg": "32c8ca3391d890071741bc74.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/462.jpg": "d02d2cd2ec92ca3806442f7f.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/464.jpg": "88ff8045b802236bad6b78bd.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/465.jpg": "945118fde4b82bfbbdb1b8b0.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/467.jpg": "45d0ac56bd7bb6cc392e3752.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/468.jpg": "12fae898d7f8f2dfa4fed543.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/469.jpg": "41f7bd31d76a960d607f86cd.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/470.jpg": "79b0b9dec6df4d944e0c906e.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/471.jpg": "94a6b69220f6f1ac1e9e7be7.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/472.jpg": "226b224d684bb3082fb79263.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/473.jpg": "2b291e794204b29d4287db7e.png",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/476.jpg": "fd32793fb66d397caef194ef.png",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/477.jpg": "dc19bc38b08ca64de07362ea.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/478.jpg": "3ad04724ae8ca7e51b34549b.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/479.jpg": "da9e47a8048ce925a8966cce.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/482.jpg": "85e5df79e0687a3d3c7d5c72.png",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/483.jpg": "6b283cfd71426af1663cc794.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/484.jpg": "da91820c287b788f1985b305.png",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/485.jpg": "c8ae95548439d842d858b161.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/487.jpg": "356c48ac9f64461550e24a9e.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/488.jpg": "34e43702b34506d769d58853.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/490.jpg": "c00a0f0cddcd3909c42ac754.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/492.jpg": "15843f2d700feff24f3f1970.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/496.jpg": "efb5793358f70e2e02f0f8b4.png",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/497.jpg": "e82566dc79376c1e145e1951.png",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/498.jpg": "9fb1d515e2f05c65e278033a.png",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/501.jpg": "ace93214a7640701aa8fd7af.png",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/503.jpg": "3ecbe762cf5cf5444a8f2413.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/505.jpg": "af883114a2a2029e9c51172d.png",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/509.jpg": "dffaf150e622a54b5e36208e.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/513.jpg": "7e9cf9590d3f8171f8667aa5.png",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/514.jpg": "a93e8bb3c01ec4d7b2f1fefa.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/516.jpg": "c89a4bb58fe7743c6d9ed560.png",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/521.jpg": "1bbf355192eeba5ee0022fc3.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/523.jpg": "cd098cd20f9c69439e71df21.png",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/525.jpg": "9ac2d68f58186c387f39a27e.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/526.jpg": "e61678252c0b479396cbe308.png",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/529.jpg": "36353a17c9847b17fa6cafdf.png",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/530.jpg": "330735ee4d2dbec7b1378b2a.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/534.jpg": "a16579fca014bd2ba4464733.png",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/535.jpg": "e3ffc6a7bf1d8c29eb1a76e1.png",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/536.jpg": "a1f9d9ee262fe8411a344f10.jpg",
  "https://www.praktycznyegzamin.pl/inf04/teoria/wszystko/inf04/539.jpg": "c071ed05c3dcfb8d428202ee.jpg",
  "https://ogarnijegzamin.pl/images/53850.jpg": "6b9525b81967397a92aa31ba.jpg",
  "https://ogarnijegzamin.pl/images/53820.jpg": "b4a110ba449b1b838e824469.jpg",
  "https://ogarnijegzamin.pl/images/53776.jpg": "a582b4b4f302e1133ace8df1.jpg"
};

const imageDimensions = {"0077c469381fb8fc1c231bf8.jpg":[477,226],"0221fe915835fc7e1223a547.jpg":[896,659],"0337035901d73e935cc6c9a9.jpg":[1278,161],"04b3ff7adfb84c67310a1ca9.jpg":[1086,704],"05ea7ed5f34a13e0c20b97ee.jpg":[301,182],"05f821b2ad98e85380afd050.jpg":[489,128],"0b6dc2fb49c8561ef9cb5b7e.jpg":[666,286],"0faeda9b4ccd9a57b8bf2efa.jpg":[1191,521],"0fc494fef56c2a66106d360f.jpg":[492,350],"12a5d6971aabd36a757190a9.jpg":[187,91],"12fae898d7f8f2dfa4fed543.jpg":[461,192],"140fe886bebb9718b516a51c.png":[794,306],"1453644faddfa4defb99f376.jpg":[579,182],"15666adfd5c72408f2ddb9f3.jpg":[767,592],"15843f2d700feff24f3f1970.jpg":[334,68],"15a34b8e94fa90fc01869ca4.jpg":[968,249],"190bf13b34ca2869fd9df0d0.jpg":[1287,460],"19ba9e80c3a5be013dbcde5c.png":[557,126],"1b2757d47e2a199deb4a60d5.jpg":[983,406],"1bbf355192eeba5ee0022fc3.jpg":[159,116],"1e6b63a762d4644d399c148c.jpg":[431,53],"1edaec6029038642f4f6dbbb.jpg":[1286,129],"1faa70be9c08e0f2e354daf3.jpg":[957,148],"2191ccef336c51b409511a12.jpg":[718,777],"226b224d684bb3082fb79263.jpg":[1132,841],"24d5cddfe261a5719816dc01.png":[670,1126],"258055bb13242132688ad598.jpg":[782,412],"262cb226a3f315da9d4e8984.jpg":[487,103],"2b26a0488c465c8b49cedc51.jpg":[579,155],"2b291e794204b29d4287db7e.png":[432,324],"2f44eaa0d5e123a2d90e982e.jpg":[794,219],"2fb3a1f7d04615f683412301.jpg":[752,145],"320b2f718709541033a5ecc0.jpg":[581,122],"32c8ca3391d890071741bc74.jpg":[414,89],"330735ee4d2dbec7b1378b2a.jpg":[319,96],"34e43702b34506d769d58853.jpg":[567,110],"356c48ac9f64461550e24a9e.jpg":[1146,166],"36353a17c9847b17fa6cafdf.png":[305,100],"365b1c8ed681d77f0aa820b7.png":[745,74],"3708019beeb906a9571bfaed.jpg":[642,340],"37419a353ab1e71101cddbf0.jpg":[254,136],"384dc009525961c48f010fbb.jpg":[847,693],"389389b29c2a8a5aba2b84ae.jpg":[409,125],"38a1c6f030648143d0f83642.jpg":[170,172],"39049da6c2d453c1b262f44d.jpg":[954,122],"3ad04724ae8ca7e51b34549b.jpg":[344,43],"3ecbe762cf5cf5444a8f2413.jpg":[579,57],"3fdbc36db83a2929b18d5038.jpg":[1317,659],"40258caedef01dead806772a.jpg":[599,102],"40973b13036d519403cff70d.jpg":[838,174],"40d6b8ed426a2aa02647fece.jpg":[185,96],"41f7bd31d76a960d607f86cd.jpg":[1134,110],"44512120d8756da8ce0f091e.jpg":[635,87],"44ef1d0a15b5f3ff8a30685f.jpg":[424,131],"453758539622f67fbb28c38b.jpg":[1285,314],"457be627404d9c63ef9a35a6.jpg":[1148,284],"458136f62b544ed55f8639f6.jpg":[247,101],"45d0ac56bd7bb6cc392e3752.jpg":[1131,85],"4a9346d2af23a585c9ab3d35.jpg":[605,47],"4b21d3852dffb62cc3004ba8.jpg":[654,280],"4b85c58ae9c787b07593c1e4.jpg":[501,167],"4b89bf235d70a176edb1e880.jpg":[889,439],"4be4b8bb79ddc1dcbce1875a.jpg":[912,308],"4c6131eec7ce93b97d0bf1c8.jpg":[887,170],"4e45523da2f023a58fc03b3d.jpg":[534,249],"4f66ce4259e0f35aa8dfe75a.jpg":[476,643],"514b9875f52e7302bc7a9ca6.jpg":[218,80],"534ab236058209f4dcdaa21a.jpg":[1285,248],"5383fe9878a74f0f9de6333a.jpg":[758,271],"581ca2a17b6cf4baac86d893.jpg":[265,169],"585df7f4837526bb7c66362c.jpg":[682,282],"590d01c286f9f3aed704f537.jpg":[893,481],"5c10ffd66bdf5c1615925844.jpg":[641,170],"5cba497127fd92c572bd4567.jpg":[815,344],"639db5bba3ad64e46b8b4fae.jpg":[149,54],"68c8663d4fd98b7e88a3809f.jpg":[1298,217],"6912b9410bae1f1fce57cf54.jpg":[1292,252],"6b283cfd71426af1663cc794.jpg":[569,132],"6b9525b81967397a92aa31ba.jpg":[603,70],"6ee91fba0d67d5551e650726.jpg":[500,403],"6f7cfd3ab10705e0cf6960d0.jpg":[1437,258],"70cb9b4ad3afb116b54044e6.jpg":[262,84],"7661bb9558f2952b5d1f6adb.jpg":[414,404],"7792fef8f44a66c431905b9c.jpg":[173,133],"781e7a63b18daf4c28ae6a4b.jpg":[495,569],"79b0b9dec6df4d944e0c906e.jpg":[1136,291],"7b3cc5ba88fdd6741e943864.png":[372,188],"7c0fe3af5cae6e143ec6e1a3.jpg":[257,33],"7df99216c9728a5c136e419c.jpg":[711,731],"7e953c2072469966f678ea67.png":[296,183],"7e9cf9590d3f8171f8667aa5.png":[400,145],"7ec271258cae1e492d91cf82.jpg":[800,800],"7f254aa2e8ee4e779b7b50c6.jpg":[270,124],"84b2c583f1f31471a677ff2f.jpg":[230,277],"84be65804422495c4ad07d4e.jpg":[275,97],"84e7b76f98e635d08df81a27.jpg":[319,242],"85e5df79e0687a3d3c7d5c72.png":[698,227],"861f742d2c57fdbeaa92f595.jpg":[453,195],"88ff8045b802236bad6b78bd.jpg":[1130,70],"8bb01ee83b7e01ff44078aa0.jpg":[642,135],"90ae7b98057222cc8081a8b5.jpg":[364,131],"945118fde4b82bfbbdb1b8b0.jpg":[612,19],"94a6b69220f6f1ac1e9e7be7.jpg":[331,96],"9684d274b78f68bf8cd26c22.jpg":[428,569],"96888645ee76d7dbafb01775.jpg":[740,237],"986fc307048f33228a3fde59.jpg":[927,345],"9a5b747357cb5dbd3eded09a.jpg":[1036,641],"9a5ba9a549a00c39fff043d5.jpg":[479,124],"9ac17af60f84372f948f2377.jpg":[297,170],"9ac2d68f58186c387f39a27e.jpg":[212,201],"9e0dc612ba43bc562b478006.jpg":[595,460],"9fb1d515e2f05c65e278033a.png":[159,70],"9fb5af00503f276324e66389.jpg":[675,69],"a0a6638a89a5de90fffa7411.jpg":[636,60],"a16579fca014bd2ba4464733.png":[330,218],"a1f9d9ee262fe8411a344f10.jpg":[692,338],"a48d4de2aea6c963c7de6baf.jpg":[325,45],"a4e6afe3221c0efc80435ee7.jpg":[501,338],"a582b4b4f302e1133ace8df1.jpg":[740,800],"a93e8bb3c01ec4d7b2f1fefa.jpg":[203,175],"aabbf62c785e3ef5e48836c5.jpg":[974,91],"ace93214a7640701aa8fd7af.png":[698,242],"ae04807b6625b57556c775c9.jpg":[458,402],"aed8d863e8c01ffdd3a6b203.jpg":[834,196],"af883114a2a2029e9c51172d.png":[313,248],"b2062e44907a01791cad01f1.jpg":[164,86],"b2433fde965ead51f6f490ef.jpg":[284,46],"b4a110ba449b1b838e824469.jpg":[316,151],"b6486645782e37f60d7348f0.jpg":[506,157],"b8b9155b302d10b3958116cf.jpg":[392,46],"b8b94661e3c9cd07b1a4af60.jpg":[1071,651],"bae6d4995233297a7635d870.jpg":[1099,685],"c00a0f0cddcd3909c42ac754.jpg":[821,370],"c071ed05c3dcfb8d428202ee.jpg":[579,101],"c19fb34a145c4607c1dd8f7e.png":[584,86],"c32910cdf92aafc58f71577b.jpg":[329,49],"c3e2c2ce3a019b6cfb2a0d8e.jpg":[468,209],"c690d23161be11a6b69594a3.jpg":[1152,195],"c80b89c0c92aa7c65e2bc99e.jpg":[256,36],"c89a4bb58fe7743c6d9ed560.png":[621,224],"c8ae95548439d842d858b161.jpg":[1130,29],"cbbf7c41be0022706f66e320.jpg":[788,135],"ccf42e286c4e0d9564d594ee.jpg":[389,152],"cd098cd20f9c69439e71df21.png":[523,202],"ce843cde8a593c6e70f241e0.jpg":[163,105],"cfbf1c9f8f7e83f096659baf.jpg":[760,806],"d02d2cd2ec92ca3806442f7f.jpg":[1131,173],"d242fcddc4f6721a1a42bae9.jpg":[1030,740],"d396cd38cb435e9cb3f8d11d.jpg":[577,691],"d4e7e5a13b0162e69fea9286.jpg":[675,117],"d640e0e55d96b5b9cd20eb0f.png":[507,407],"d6a2fdcef79fdb2e174919c9.jpg":[1143,145],"d7aebfc776dc3c043df79270.jpg":[232,182],"d8f2ef4d7381e143f6ae4af9.jpg":[611,313],"d9012fc31e75d0c58191958a.jpg":[379,509],"d93c35e19127f84070c7c6e1.jpg":[316,151],"da91820c287b788f1985b305.png":[611,461],"da9e47a8048ce925a8966cce.jpg":[1135,115],"dc19bc38b08ca64de07362ea.jpg":[399,75],"dffaf150e622a54b5e36208e.jpg":[279,230],"e102f063c308281deb724205.png":[1385,170],"e17b79db6449656c856c435f.jpg":[876,57],"e282ddf94e0bf856dc78877e.jpg":[821,523],"e2e1c3c50cadcf030d2f3044.png":[1285,149],"e375cfc5c18286c2f2532dcd.jpg":[688,505],"e3ffc6a7bf1d8c29eb1a76e1.png":[698,317],"e496945fd445026a03ce6eb4.jpg":[239,96],"e61678252c0b479396cbe308.png":[223,127],"e7f042f9f8881119e772037b.jpg":[568,454],"e82566dc79376c1e145e1951.png":[227,376],"eb185fc9d423f70afc5bfc1b.jpg":[338,314],"ee8a5a8a23f9fc05a6a130be.jpg":[1289,555],"efb5793358f70e2e02f0f8b4.png":[354,777],"f10f7910ddd196e369b12670.jpg":[367,162],"f2335b8133831514b8cf3330.jpg":[635,599],"f241265eacb349f87b85d060.jpg":[337,340],"f2fe570e970bed1c97a3fb42.jpg":[947,405],"f354e6db71fd84be97f1e9f6.jpg":[351,134],"f45f7f52b2b35ef999443e3c.png":[719,200],"f656933d0d303bec508f570e.jpg":[1295,94],"faa805fe771cdc4318512b1c.jpg":[896,154],"faafb0c5976563983d144fab.jpg":[1285,249],"fc5acf827845f32f19eed352.jpg":[603,70],"fd32793fb66d397caef194ef.png":[313,206],"feed92a862be4f8f85cb71ce.jpg":[381,191],"ff95577f8353ac8c7f48d339.jpg":[693,239]};

const reviewedWarnings = {
  "EE:400": "Zarówno wyszukiwanie binarne, jak i sortowanie bąbelkowe można zapisać iteracyjnie lub rekurencyjnie.",
  "EE:434": "Pusta klasa w C++ nie wymaga deklaracji pól ani własnych metod czy destruktora.",
  "EE:440": "W C++ opis metod czysto wirtualnych i brak możliwości utworzenia instancji wskazują na klasę abstrakcyjną. Dwa warianty pasują.",
  "EE:442": "Klasę bazową wskazuje się przez podanie jej nazwy po dwukropku. Nie oznacza jej żadne z wymienionych słów kluczowych.",
  "EE:623": "REST dopuszcza różne reprezentacje zasobów, w tym JSON, XML i HTML.",
  "EE:231": "Połączenie z cache zależy od architektury. Współczesny rdzeń ma wewnętrzne połączenie z pamięcią podręczną.",
  "PE:468": "Proponowana zmiana znajduje pierwsze zamiast ostatniego wystąpienia. Bez sprawdzenia granicy może też wyjść poza tablicę.",
  "EE:252": "Slack i Microsoft Teams umożliwiają rozmowy głosowe oraz wideo.",
  "EE:289": "Zarówno zapis stałoprzecinkowy, jak i zmiennoprzecinkowy może reprezentować ułamki. Odpowiedzi pomijają różnicę w położeniu przecinka.",
  "EE:321": "Rekurencję stosuje się zarówno do obliczania liczb Fibonacciego, jak i w QuickSort. Pytanie nie ustala kryterium częstości.",
  "EE:335": "Tablice Kanban są dostępne zarówno w Jira, jak i w Trello.",
  "ZST:658": "SEARCH, GET, POST i DELETE są zarejestrowanymi metodami HTTP. SEARCH jest rzadziej spotykana.",
  "EE:519": "Żadna z podanych technologii nie zapewnia zestawu funkcji jQuery w zakresie DOM, zdarzeń i żądań sieciowych.",
  "EE:586": "Listingi pokazują inne operacje. Aby były równoważne, musiałyby wykonywać to samo działanie.",
  "ZST:753": "Wartość this w zwykłej funkcji przekazanej do setTimeout zależy od środowiska uruchomienia. Pytanie nie określa tego środowiska.",
  "ZST:736": "MQTT jest popularne w IoT, ale urządzenia IoT mogą też komunikować się przez HTTP.",
  "EE:33": "W Javie zapis w podwójnych cudzysłowach oznacza String. Dla char należałoby zapisać 'T'.",
  "EE:64": "Wypadek w drodze do pracy ma odrębną definicję. Wśród odpowiedzi brak jednoznacznego przykładu wypadku przy pracy.",
  "PE:537": "Przy zapisie złotych w całkowitych groszach mnoży się kwotę przez 100. Wskazany wariant myli kierunek przesunięcia przecinka."
};
const reviewedAnswers = {
  "EE:223": "1000",
  "ZST:612": "W interfejsie można definiować implementacje metod statycznych"
};

const questionVideos = {"PE:62": [63, 1238, 890], "PE:86": [87, 1196, 828], "PE:133": [134, 1594, 828], "PE:202": [202, 948, 652], "PE:451": [451, 154, 184], "PE:466": [466, 400, 192], "PE:512": [512, 140, 186]};

const optionExplanations = {"EE:1":["Zbyt niskie podłokietniki utrudniają podparcie przedramion przy klawiaturze.","Zbyt wysokie podłokietniki wymuszają uniesienie barków.","Podparcie lędźwi utrzymuje naturalne wygięcie kręgosłupa.","Tak duże pochylenie szyi zwiększa jej obciążenie."],"EE:2":["AA to 10 × 16 + 10, czyli 170.","AA to 170, a 41 to 4 × 16 + 1, czyli 65.","AA = 170, 41 = 65, FF = 255.","41 to 65, bo ostatnia cyfra dodaje 1 do 64."],"EE:3":["Pop usuwa ostatni dodany element, czyli stos działa według LIFO.","Metody nie dają dostępu do elementu po dowolnym indeksie.","FIFO wymaga usuwania najwcześniej dodanego elementu.","Brakuje operacji na węzłach i gałęziach."],"ZW:46":["Wyszukiwanie binarne w uporządkowanej tablicy potrzebuje Θ(log n) porównań.","Każdy element wypisujesz raz, więc koszt to Θ(n).","Klasyczna wersja porównuje sąsiednie elementy w kolejnych przebiegach. Średnio daje to Θ(n²).","Quicksort ma średnio Θ(n log n), choć w pesymistycznym przypadku może mieć Θ(n²)."],"ZST:60":["Każdy obieg spirali obejmuje identyfikację i ocenę ryzyka przed dalszymi pracami.","Wodospad porządkuje prace w sekwencję faz. Analiza ryzyka nie jest jego wyróżniającym etapem.","Prototypowanie służy głównie sprawdzeniu wymagań i uzyskaniu informacji zwrotnej.","W pytaniu chodzi o model Boehma, w którym analiza ryzyka jest częścią każdej iteracji."],"EE:6":["Pętla przechodzi od ostatniego znaku do pierwszego. Wartość początkowa output dodaje jeszcze spację przed wynikiem.","Kod przechodzi po wszystkich znakach i nie szuka żadnej określonej wartości.","Kod nie porównuje napisu z jego odwróceniem i nie zwraca wyniku logicznego.","Kod odwraca kolejność wejściową bez porównywania wartości znaków."],"EE:7":["Liczby parzyste większe od 2 odpadają, gdy test znajdzie dzielnik 2.","Program wypisuje liczbę tylko wtedy, gdy żadna wartość test od 2 do number − 1 jej nie dzieli.","Znalezienie dzielnika ustawia check na false i wyklucza liczbę.","check to flaga logiczna. Dzielniki sprawdza się za pomocą zmiennej test."],"ZST:14":["Wyjątki służą zgłaszaniu i obsłudze błędów.","Hermetyzacja określa, kto może korzystać ze składowych klasy, np. dzięki modyfikatorowi private.","Polimorfizm pozwala używać jednego interfejsu dla obiektów o różnym zachowaniu.","Dziedziczenie pozwala definiować klasę pochodną na podstawie klasy bazowej."],"EE:9":["Metody widzą własne GoldPoints oraz dostępne składowe klasy bazowej.","Brakuje Id, które jest protected i jest dostępne w klasie pochodnej.","W zamyśle pytania GoldPoints należy do klasy, Name jest public, a Id jest protected. Deklaracja GoldPoints ma na obrazku literówkę składniową C#.","Age ma modyfikator private w Customer, więc GoldCustomer nie ma do niego bezpośredniego dostępu."],"EE:10":["Każda metoda ma nazwę Move, ale różnią się liczbą albo typem parametrów.","Przeciążenie operatora wymaga deklaracji operatora, np. operator +.","Wspólna nazwa jest dozwolona, gdy sygnatury metod różnią się parametrami.","Konstruktor nazywałby się Point i nie miałby typu zwrotnego void."],"EE:11":["Text określa napis na belce, Cursor wskaźnik myszy, a BackColor kolor tła.","UseWaitCursor włącza kursor oczekiwania. Nie wybiera konkretnego typu wskaźnika.","Name identyfikuje obiekt w kodzie, a BackgroundImage ustawia obraz tła.","Name, UseWaitCursor i BackgroundImage dotyczą odpowiednio identyfikatora, oczekiwania i obrazu."],"ZW:12":["Obsługa menu nie wymaga otwierania okna dialogowego.","Blokowanie głównego okna do zatwierdzenia jest cechą okna modalnego.","Otwarte okno niemodalne pozwala nadal używać głównego okna. Długość jego otwarcia zależy od aplikacji.","Obowiązkowe potwierdzenie komunikatu jest przykładem dialogu modalnego."],"ZST:41":["Blur oznacza utratę fokusu przez poprzednią kontrolkę.","Kliknięta kontrolka, która przyjmuje fokus, otrzymuje zdarzenie focus.","Keyup oznacza puszczenie klawisza.","Validating dotyczy walidacji danych. Kliknięcie może ją pośrednio wywołać przy opuszczaniu innej kontrolki."],"EE:14":["Slider to suwak do wyboru wartości z zakresu.","Stepper zmienia wartość krokowo za pomocą przycisków.","Ilustracja pokazuje przełącznik dwustanowy. IsToggled ustawione na true włącza go na starcie.","Entry z IsPassword służy do wpisywania maskowanego tekstu."],"ZST:29":["Tapped oznacza dotknięcie elementu listy.","Toggled dotyczy przełączenia stanu elementu takiego jak Switch.","ValueChanged reaguje na zmianę wartości, np. suwaka.","Clicked dotyczy przycisku. W pytaniu gest wykonano na pozycji listy."],"EE:16":["Kod wiązania odwołuje się do danych lub właściwości obiektu, bez eksportu plików.","Obsługa zdarzenia wymaga przypięcia procedury do zdarzenia, np. Clicked.","Android ustawia tekst z viewmodel.userName, a XAML pobiera Value z suwaka.","Powiadomienia mogą aktualizować wiązanie, ale sam Binding nie jest mechanizmem obietnic ani operacji asynchronicznych."],"EE:17":["Brakuje przypisania wartości osobno do systemu iOS.","Pojedyncza wartość Thickness oznacza równy odstęp ze wszystkich stron.","Górne 20 jednostek przypisano Androidowi, a dla iOS ustawiono zera.","W kolejności lewo, góra, prawo, dół druga wartość wynosi 20 tylko dla iOS."],"EE:18":["Podane porty nie są domyślną parą dla narzędzi użytych w pytaniu.","To domyślne porty Create React App i Angular CLI. Inne narzędzia React mogą używać innego portu, np. Vite korzysta z 5173.","Angular CLI domyślnie używa 4200, więc 8080 wymagałby konfiguracji.","Angular CLI startuje domyślnie na 4200. Podane porty można ustawić ręcznie."],"ZW:5":["Dziedziczenie opisuje relacje między klasami. Promise reprezentuje przyszły wynik operacji.","Promise przekazuje również błędy przez odrzucenie, ale obsługuje także pomyślne zakończenie operacji.","Najważniejszym zastosowaniem Promise są operacje kończące się później.","Promise pozwala uruchomić dalszy kod po uzyskaniu wyniku lub obsłużyć odrzucenie."],"EE:20":["Na przycisku jest napis BTN_1, a osobny span pokazuje zmienną zm1.","Obie wersje zaczynają od zera i zwiększają zm1 przy każdym kliknięciu.","Zero jest wartością początkową, a po pierwszym kliknięciu licznik powinien pokazać 1.","Poza przyciskiem jest też span z aktualną wartością zm1."],"EE:21":["Napisanie jednej funkcji to wydzielona praca programistyczna.","Dokumentacja całości wymaga zebrania informacji od autorów poszczególnych części. Sam opis mógłby przygotować wyznaczony członek zespołu.","Repozytorium jest wspólne dla zespołu, ale jego techniczną konfigurację może wykonać jedna osoba.","Test jednej funkcji można przypisać pojedynczej osobie."],"EE:22":["Przy wyniku 1 asercja oczekuje result + 1, czyli 2, i test upada.","Dodatni argument 2 pozostaje dodatni, więc wynik −2 jest błędny.","Dla 2 warunek number < 0 jest fałszywy. Funkcja powinna zwrócić 2.","Dodatnia jedynka pozostaje 1, więc oczekiwanie −1 jest błędne."],"EE:23":["Dokumentacja wymienia before i after jako dwie wartości labelPosition.","Etykieta może być przed przyciskiem albo po nim.","Dokumentacja zaleca konkretny element mat-radio-group, gdy układ dokumentu na to pozwala. Opcja przytacza nazwę bez prefiksu mat-.","Value grupy odzwierciedla wartość aktualnie wybranego przycisku, a nie zestaw etykiet."],"ZST:38":["Algorytm skacze co kilka pozycji do potencjalnego bloku, potem szuka w nim liniowo.","Zakres rośnie wykładniczo, a po znalezieniu granic typowo działa wyszukiwanie binarne.","Wyszukiwanie trójdzielne wybiera jeden z trzech przedziałów i ponawia podział.","Wyszukiwanie binarne porównuje ze środkiem i odrzuca połowę zakresu, aż znajdzie element."],"EE:25":["To pytanie o powód zakupu. Nie oddaje wymogu dotyczącego wydajności.","To prośba o doprecyzowanie skali ruchu.","Wypowiedź interpretuje emocje klientki zamiast streścić jej wymaganie.","Rozmówczyni swoimi słowami streszcza wymaganie wydajności przy zmiennym obciążeniu."],"EE:26":["Imię i nazwisko pasują do String, ale wiek i środki są tu napisami zamiast liczb.","String reprezentuje dane tekstowe, int wiek, float liczbę rzeczywistą, a boolean stan przełącznika. W systemie finansowym warto użyć dokładnej reprezentacji kwot.","Double reprezentuje liczbę rzeczywistą, ale short nie oddaje stanu konta tak jak boolean.","Char przechowuje pojedynczy znak, a short nie jest typem logicznym."],"EE:27":["Rysunek pokazuje zakładki Overview i API do przełączania widoków.","Ikony z nazwami skrzynek tworzą menu nawigacyjne.","Widoczne siatki dni to selektory daty.","Małe zaokrąglone etykiety, np. Dogs ok, są osobnymi elementami listy udogodnień."],"EE:28":["Znak # rozpoczyna komentarz do końca wiersza, jeśli znajduje się poza napisem.","Wykrzyknik sam w sobie nie otwiera komentarza. Występuje np. w operatorze !=.","Cudzysłowy wyznaczają literał łańcucha, np. pusty napis.","W Pythonie // oznacza dzielenie z zaokrągleniem w dół."],"EE:29":["T-SQL tworzy procedurę słowem CREATE. Typ obiektu podaje się przed nazwą.","W T-SQL po CREATE PROCEDURE wpisuje się nazwę procedury, np. dbo.dodajUsera.","Nazwa następuje po PROCEDURE, a nie po samym CREATE.","ADD nie jest poleceniem tworzenia procedury."],"EE:30":["Typ logiczny opisuje stan prawda/fałsz, bez cyfr dziesiętnych.","Typ łańcuchowy zapisuje tekst i nie określa skali liczby.","DECIMAL(p,s) określa liczbę cyfr p oraz s cyfr po przecinku. Przed przecinkiem mieści się do p − s cyfr.","Typ zmiennoprzecinkowy przechowuje liczby w postaci zależnej od wykładnika, z inną charakterystyką dokładności."],"EE:31":["Pięć oznacza łączną liczbę zadań. Część jest wykonywana kolejno.","W żadnym okresie cztery zadania nie odbywają się równocześnie.","W pierwszym tygodniu projekt aplikacji i grafika nakładają się.","W każdym tygodniu są najwyżej dwa równoczesne zadania i potrzeba dwóch osób, gdy się nakładają."],"EE:32":["Podział na kategorie zależy od planu testów i nie definiuje bety.","Przypadki testowe mogą wspierać różne etapy. Beta może też polegać na swobodnym korzystaniu z aplikacji.","Beta pozwala sprawdzić aplikację u wybranych użytkowników przed szerszą publikacją.","Program beta aplikacji prowadzi jej wydawca. Google udostępnia narzędzia dystrybucji."],"EE:33":["Zm1 ma typ int. Znak 'T' może być przekonwertowany na jego kod, a napis \"T\" nie.","Zm2 ma typ float i jest przeznaczona do liczb zmiennoprzecinkowych.","Zm4 ma typ boolean i przyjmuje true lub false.","Klucz traktuje T jako pojedynczy znak. W Javie char przechowuje 'T', a literalne \"T\" wymaga String."],"EE:34":["Odwdzięczenie się po przysłudze opisuje reguła wzajemności.","Sugerowanie się zachowaniem innych opisuje społeczny dowód słuszności.","Po podjęciu zobowiązania ludzie częściej działają dalej w zgodzie z wcześniejszą decyzją.","Podporządkowanie się ekspertowi opisuje reguła autorytetu."],"EE:35":["Virtual dotyczy wyboru implementacji metody. Zwykłe pola nie korzystają z takiej dyspozycji.","Konstruktor nie deklaruje wirtualnej implementacji w C++ ani C#.","Metoda virtual pozwala wywołać przesłonięcie z konkretnej klasy obiektu przez referencję typu bazowego.","Funkcja zaprzyjaźniona sama w sobie nie jest metodą klasy, której zaufanie jej przyznano."],"EE:36":["Visual Studio udostępnia szablony WPF, pracę z XAML i narzędzia debugowania .NET.","NetBeans jest kojarzony głównie z Javą i nie jest dedykowany do WPF.","PyCharm jest środowiskiem przeznaczonym głównie do Pythona.","Xamarin Studio służyło przede wszystkim do wytwarzania aplikacji mobilnych i nie jest standardowym środowiskiem WPF."],"EE:37":["Zwykły znak Creative Commons ma dwie litery C. Przekreślone C jest oznaczeniem konkretnego statusu.","Przekreślone C to Public Domain Mark, oznaczenie utworu znanego jako wolny od ograniczeń prawa autorskiego.","Samo C w okręgu to znak copyright. Na rysunku jest przekreślenie.","Prawo cytatu wynika z przepisów i nie jest oznaczane tym symbolem."],"EE:38":["Metoda abstract nie ma tutaj implementacji w klasie deklarującej.","Modyfikator abstract pozwala dziedziczyć. Zakaz dziedziczenia w C# wyraża sealed.","Klasa pochodna bez abstract musi zapewnić implementację odziedziczonej metody abstrakcyjnej.","Klasa deklaruje metodę do zaimplementowania w klasie pochodnej. Nie da się utworzyć jej instancji bezpośrednio."],"EE:39":["Test wydajności mierzy zachowanie przy ustalonym obciążeniu. Może być wykonywany na różnych etapach.","Test kompatybilności sprawdza działanie w różnych środowiskach.","Test wdrożeniowy odnosi się do instalacji i uruchomienia rozwiązania w środowisku docelowym.","Test jednostkowy sprawdza mały fragment kodu niezależnie od reszty i można go pisać równolegle z implementacją."],"EE:40":["WCAG dąży do zrozumiałości informacji. Uproszczony język bywa pomocny.","Alternatywy tekstowe udostępniają sens treści nietekstowej osobom bez dostępu do obrazu.","WCAG wymaga minimalnego kontrastu tekstu. Kilka motywów to możliwa realizacja, chociaż standard nie nakazuje określonej liczby motywów.","WCAG wymaga możliwości powiększania tekstu w określonych warunkach, nie jednego stałego rozmiaru."],"EE:41":["Standardowe sortowanie bąbelkowe zamienia sąsiadów tylko wtedy, gdy ich kolejność jest błędna. Równe elementy zachowują kolejność.","Standardowe wstawianie przesuwa elementy o większym kluczu, a równe pozostawia na miejscu.","Typowy quicksort może zamienić elementy o tym samym kluczu podczas partycjonowania.","Standardową stabilną implementację sortowania przez zliczanie można uzyskać, uwzględniając kolejność równych kluczy."],"EE:42":["Jeden String to imie. Plec jest typu char i przechowuje jeden znak.","Deklaracje obejmują String oraz typy proste. Nie ma dwóch typów strukturalnych.","String to imię, short i int to liczby całkowite, char to znak, a boolean to wartość logiczna.","Ani short, ani int nie jest tu typem rzeczywistym."],"EE:43":["Licznik jest wspólny, ale można go modyfikować w klasie. Nie ma modyfikatora final ani readonly.","Static oznacza pole należące do klasy. Wszystkie instancje korzystają z tej samej wartości.","Osobną wartość dla każdej instancji miałoby pole bez static.","Private ogranicza dostęp z zewnątrz, a kod klasy może przypisać nową wartość."],"EE:44":["Pamięć podręczna przechowuje treści przyspieszające ich ponowne pobranie.","Witryna może zapisać ciasteczko w przeglądarce i odczytać je w kolejnych żądaniach.","Stan sesji zazwyczaj przechowuje serwer. Przeglądarka trzyma jedynie identyfikator sesji.","Formularz zbiera dane, ale sam nie zapisuje ich trwale u użytkownika."],"EE:45":["Deklaracja abstract pasuje do wspólnej klasy Figura. Konkretne figury dostarczają własne wzory.","Trapez jest klasą konkretną i powinien mieć działającą metodę liczenia pola.","Czworokąt nie obejmuje trójkąta, a metoda ma być wspólna dla całej hierarchii.","Trójkąt jest jednym z typów figur i powinien implementować odpowiedni wzór."],"EE:46":["Konstruktor jest użyty przy new MojaKlasa() i nosi nazwę klasy.","Pole odczytuje się bez nawiasów wywołania.","Zapis obj1.rysunek() wywołuje metodę na instancji obj1.","Obiekt utworzono przez new MojaKlasa() i zapisano w zmiennej obj1."],"EE:47":["Zdarzenie 3 obsługuje LostFocus, czyli utratę fokusu.","Zdarzenie 4 jest przypisane do naciśnięcia klawisza.","Wybór zmienia zaznaczenie. SelectionChanged wywołuje Funkcja1, która pokazuje Zdarzenie 1.","Zdarzenie 2 dotyczy wejścia przeciąganego elementu nad kontrolkę."],"EE:48":["Algorytmy 2 i 3 mają podane koszty silniowy oraz sześcienny.","Koszt n³ rośnie szybciej niż liniowe n.","W tabeli algorytm 4 ma najwolniej rosnący koszt, O(n). Dla małych danych znaczenie mają też stałe czasowe.","Algorytmy 1 i 5 są kwadratowe, więc dla dużych danych ich koszty rosną szybciej."],"EE:49":["WPF służy do tworzenia aplikacji okienkowych dla Windows i korzysta z XAML.","Symfony jest frameworkiem PHP do aplikacji serwerowych i webowych.","Xamarin jest kojarzony głównie z wieloplatformowymi aplikacjami mobilnymi.","Angular służy głównie do interfejsów webowych."],"EE:50":["Jednowymiarowa tablica używałaby int[] i jednego rozmiaru.","Przecinek w int[,] oznacza dwa wymiary, a new int[3,3] tworzy prostokątną tablicę.","Stos można zadeklarować jako Stack<int> i używać Push i Pop.","Listę o zmiennej długości można zadeklarować jako List<int>."],"EE:51":["P1 jest private i nie jest dostępne bezpośrednio z programu głównego.","P3 jest public, ale p4 jest protected.","Tylko p3 ma modyfikator public.","P4 i p5 mają modyfikator protected, który nie udostępnia ich dowolnemu kodowi."],"EE:52":["ObservableCollection powiadamia przez CollectionChanged o zmianach kolekcji, np. dodaniu lub wymianie elementu. Zmiany właściwości obiektów wymagają dodatkowych powiadomień.","KeyedCollection zapewnia dostęp przez klucz, ale standardowo nie powiadamia interfejsu o zmianach.","Collection to podstawowa kolekcja bez powiadomień wymaganych w zadaniu.","ReadOnlyCollection zapewnia widok tylko do odczytu, bez takich powiadomień."],"EE:53":["Angularowe ngFor i reactowe map tworzą po jednym li na każdy tytuł w books.","Zapis {{book}} w Angularze i {book} w JSX wstawiają aktualną wartość zmiennej.","Tablica nie jest wstawiana jako jeden napis. Każda iteracja tworzy osobny li.","Oba warianty iterują po całej tablicy, więc pokazują też Hobbit i Władcę pierścieni."],"EE:54":["Run Code Analysis uruchamia analizę kodu, bez usuwania wyników kompilacji.","Batch Build buduje wybrane konfiguracje projektu.","Build Solution kompiluje rozwiązanie i wytwarza pliki.","Clean Solution czyści pliki wygenerowane podczas budowania, w tym wyniki kompilacji."],"EE:55":["Przypadki testowe wynikają z oczekiwanego działania, które trzeba ustalić najpierw.","Architekturę projektuje się z uwzględnieniem ustalonego celu i wymagań.","Dobór typów i zmiennych następuje przy projektowaniu lub implementacji.","Analiza ustala, czego potrzebuje klient i jakie warunki ma spełnić aplikacja."],"EE:56":["Klasa nav-item należy do poszczególnych li, a link otrzymuje nav-link.","Fragment dokumentacji pokazuje listę ul z klasą navbar-nav.","Nawigacja nie jest listą numerowaną, a nav-item przypisuje się do pozycji.","W pokazanym wzorcu lista ul ma klasę navbar-nav, a każda pozycja li klasę nav-item."],"EE:57":["FindViewById pobiera Button, a setOnClickListener obsługuje kliknięcie.","Wybór daty obsługuje kontrolka daty i związane z nią zdarzenie. Tutaj pobierany jest Button.","Zmianę stanu Switch zwykle obsługuje OnCheckedChangeListener.","Zmianę wpisywanego tekstu zwykle śledzi TextWatcher."],"EE:58":["Obsługę operacji asynchronicznych zapewniają np. zadania, obietnice lub callbacki.","Klasa pochodna może przejąć zachowanie klasy bazowej i dodać bardziej szczegółowe zachowanie.","Stałe deklaruje się odpowiednimi modyfikatorami, np. const.","Widoczność określają m.in. public, protected i private."],"EE:59":["Unit testing to testowanie jednostek kodu, np. funkcji.","Performance testing mierzy wydajność, w tym czas odpowiedzi i przepustowość.","Integration testing sprawdza współpracę komponentów.","Security testing sprawdza ochronę aplikacji i danych."],"EE:60":["Zapis nie znajduje się w definicji klasy i tworzy funkcję przez operator strzałki.","Po prawej jest funkcja, a nie literał tablicy w nawiasach kwadratowych.","JavaScriptowy zapis nie deklaruje interfejsu. Tworzy wywoływalną funkcję.","(x, y) => x % y oznacza funkcję strzałkową, która zwraca resztę z dzielenia."],"EE:61":["Mierzalność oznacza, że można sprawdzić realizację obiektywnym wskaźnikiem.","Ambitny cel wymaga wysiłku i stanowi wyzwanie.","Terminowy cel ma ustalony termin osiągnięcia.","Cel specyficzny jest konkretnie zdefiniowany."],"EE:62":["Wynik rośnie o 1, bez dodawania wartości odrzuconej cyfry.","Każde DIV 10 usuwa jedną końcową cyfrę, a wynik++ zlicza usunięte cyfry do osiągnięcia zera.","Algorytm nie sprawdza dzielników i ma tylko jedną liczbę wejściową.","Schemat wczytuje jedną liczbę, a w pętli zlicza jej cyfry."],"EE:63":["Kod 4 oblicza x % y. Przy całkowitym y równym 0 Java zgłasza ArithmeticException.","Odczyt spoza tablicy może zgłosić ArrayIndexOutOfBoundsException, nie błąd dzielenia.","Sam warunek x > y porównuje wartości.","Przypisanie zera do x nie wykonuje dzielenia."],"EE:64":["Okoliczności nie wskazują związku dobrowolnego szkolenia w czasie wolnym z poleceniem pracodawcy ani obowiązkami.","Samo zdarzenie w miejscu pracy nie wystarcza. Przewlekła choroba nie wskazuje na wymaganą przyczynę zewnętrzną.","Tę opcję wskazuje klucz źródła, ale ZUS odróżnia wypadek w drodze do pracy od wypadku przy pracy. Brakuje jednoznacznej poprawnej odpowiedzi.","Urlop wypoczynkowy co do zasady nie stanowi wykonywania czynności związanych z pracą."],"EE:65":["Funkcja wykonuje return liczba i ma typ int, więc opis „zwracana: brak” jest błędny.","Funkcja przyjmuje jedną liczbę i nie podnosi jej do potęgi.","Znak minus jest usuwany przez mnożenie przez −1, bez potęgowania.","Abs przyjmuje int i zmienia znak liczby ujemnej, a liczbę nieujemną zwraca bez zmiany. Opis pomija szczególny przypadek przepełnienia."],"EE:66":["Lista zawiera mnożenie, dzielenie, inkrementację, dekrementację i resztę z dzielenia.","Przypisanie reprezentują np. = i +=. Samo ++ modyfikuje wartość przez zwiększenie.","Operatory logiczne to m.in. &&, „lub” logiczne i !.","Operatory porównania to np. ==, < i >=."],"EE:67":["Scenariusz nie mierzy czasu reakcji ani przepustowości.","Sprawdzany jest cały formularz z perspektywy użytkownika, a nie izolowana funkcja.","Nie testuje się różnych przeglądarek, systemów ani urządzeń.","Scenariusz sprawdza, czy formularz poprawnie waliduje pola i zgodę."],"EE:68":["10 jest największą wartością w tablicy, ale funkcja nie wybiera maksimum.","Zero jest początkowym stanem akumulatora. Pętla dodaje do niego każdy element.","Wynik to 0 + 3 + 4 + 2 + 4 + 10 + 0, czyli 23.","Wartość 20 pomija pierwszy element 3, a pętla startuje od i = 0."],"EE:69":["DES to szyfr symetryczny. Szyfrowanie pozwala odzyskać dane po podaniu klucza.","RSA jest algorytmem asymetrycznym używanym m.in. do podpisów i szyfrowania.","AES to szyfr symetryczny, który służy do szyfrowania i odszyfrowywania.","MD5 generuje skrót danych. Ze względu na kolizje nie nadaje się do zastosowań wymagających ochrony kryptograficznej."],"EE:70":["Taki zapis oznacza 84, czyli 0x54.","A = 1010, 4 = 0100. Połączenie grup daje 10100100.","Ostatnia grupa 0010 oznacza 2, więc zapis odpowiada A2.","Uzupełnienie do ośmiu bitów daje 01011100, czyli 0x5C."],"EE:71":["ComboBox to lista rozwijana, a RadioButton nie odpowiada dwóm niezależnym kwadratowym polom.","ListBox i TextBox pasują, ale zamiast dwóch pól wyboru użyto RadioButton.","Widoczna lista to ListBox, pole edycji to TextBox, a dwa niezależne stany to CheckBox.","Label wyświetla nieedytowalną etykietę, a w oknie pokazano pole do wpisania imienia."],"EE:72":["Stepper zwykle pozwala zwiększać lub zmniejszać wartość o krok.","W układzie Androida lista rozwijana mogłaby być np. elementem Spinner.","Suwak do ustawiania wartości reprezentuje w Androidzie np. SeekBar.","Element XML Switch reprezentuje przełącznik dwóch stanów."],"EE:73":["OEM opisuje model dystrybucji lub licencjonowania. Nie oznacza prawa do modyfikowania kodu.","Open source umożliwia dostęp do kodu, jego modyfikowanie i redystrybucję na warunkach licencji.","Freeware oznacza darmowe używanie programu. Dostęp do kodu i prawo do zmian nie wynikają automatycznie.","Shareware jest zwykle udostępniane do wypróbowania przed zakupem."],"EE:74":["0x73 daje 7 × 16 + 3, więc nie 108.","0x wskazuje zapis szesnastkowy. 7 × 16 + 3 to 115, a cout domyślnie wypisuje liczby dziesiętnie.","Zapis 73 jest tutaj szesnastkowy. Bez prefiksu 0x oznaczałby inną liczbę.","Program przypisuje a konkretną niezerową wartość."],"EE:75":["Zmienna ma typ i może przechowywać obiekt lub odniesienie do niego.","Wskaźnik przechowuje adres, np. adres obiektu klasy.","Instrukcja jest operacją programu, np. przypisaniem.","Klasa definiuje typ obiektów wraz z ich polami i metodami."],"EE:76":["Funkcja zwraca true przy pierwszym dopasowaniu, bez sprawdzania pozostałych elementów.","Pętla porównuje argument z kolejnymi elementami i zwraca true, gdy trafi na równość.","Te liczby są wpisane do tablicy na stałe. Sprawdzane jest członkostwo argumentu.","Od 0 do 4 zmienia się indeks i, a argument może oznaczać dowolną liczbę całkowitą."],"EE:77":["Owoc::Owoc definiuje konstruktor klasy Owoc poza jej deklaracją, a this-> odwołuje się do pól bieżącego obiektu.","Construct:: wskazuje błędną klasę. Konstruktor należy do Owoc.","Użyto niewłaściwego zakresu Construct:: i kropki zamiast strzałki dla wskaźnika this.","Owoc::Owoc jest poprawne, ale w C++ this jest wskaźnikiem, więc trzeba użyć this->."],"EE:78":["Liczby 12 i 34 mają typ int, a parametry funkcji mają typ int*.","*a odczytuje wartość spod adresu, jeśli a jest wskaźnikiem. Dla a typu int ten zapis jest błędny.","Operator & pobiera adres zmiennej typu int i przekazuje int*, zgodnie z sygnaturą.","Zmienne m i n są wartościami całkowitymi. Funkcja wymaga ich adresów."],"EE:79":["Int przechowuje liczby całkowite.","Double jest wbudowanym typem zmiennoprzecinkowym C++.","Number nie jest wbudowanym typem C++.","Numeric nie jest wbudowanym typem do deklarowania zmiennych C++."],"EE:80":["C to znak wypełnienia, a nie docelowy rozmiar.","N to nowa długość. Gdy jest mniejsza, resize zachowuje pierwsze n znaków.","Większe n rozszerza napis i opcjonalnie wypełnia dodane miejsca znakiem c.","Wartość znaku c nie rozstrzyga o zmianie rozmiaru."],"EE:81":["Push_back dodaje na końcu wektora. Na początku wstawiłoby np. insert(begin(), wartość).","Usuwanie ostatniego elementu wykonuje np. pop_back. Tutaj jest push_back.","Kod nie usuwa elementów. W kolejnych iteracjach dodaje 2*i.","Push_back dopisuje na końcu kolejno 0, 2, …, 18."],"EE:82":["N rośnie do 7, a dopiero osiem sprawdzeń wymagałoby dalszego działania po n = 7.","Pięć to liczba prawdziwych wyników. Ostatnie fałszywe sprawdzenie też się liczy.","Warunek nie jest sprawdzany dla n = 1, bo wcześniej następuje n++.","Warunek sprawdza się dla n równego 2, 3, 4, 5, 6 i 7. Dla 7 pętla się kończy."],"EE:83":["Interpreter typowo uruchamia program bez osobnego etapu utworzenia pliku wykonywalnego.","Kompilator tłumaczy kod na kod maszynowy lub pośredni i zgłasza błędy kompilacji. Moduł wykonywalny może wymagać jeszcze linkera.","Debugger pozwala zatrzymać program, krokowo go wykonać i oglądać stan.","Dekompilator próbuje odtworzyć postać zbliżoną do źródła z gotowego kodu."],"EE:84":["Quicksort dzieli dane względem elementu zwanego pivotem.","Sortowanie przez wybór wyszukuje minimum lub maksimum w nieposortowanej części.","Sortowanie przez wstawianie lokuje następny element we właściwym miejscu posortowanej części.","Powtarzanie zamian sąsiadów aż do przebiegu bez zamian to sortowanie bąbelkowe."],"EE:85":["Wzajemne wsparcie ułatwia współpracę i utrzymanie zaangażowania.","Terminowa realizacja obowiązków pozwala innym zaplanować zależne zadania.","Stawianie wyłącznie własnego interesu przed wspólnym celem utrudnia współpracę.","Branie odpowiedzialności pozwala wyjaśnić decyzje i naprawiać błędy."],"EE:86":["Fn wywołuje siebie z a − 1. Warunek a == 1 działa jako przypadek bazowy.","Funkcja fn wywołuje fun, czyli inną nazwę. Kod sam nie wykazuje rekurencji pośredniej.","Obie gałęzie zwracają stałe i nie wywołują funkcji.","(a−1)+2 to wyrażenie arytmetyczne, bez wywołania fn."],"EE:87":["Activity jest podstawowym komponentem Androida, który udostępnia okno interakcji.","Screens może być potoczną nazwą widoków, ale nie jest klasą komponentu oczekiwaną w pytaniu.","Fragment jest częścią interfejsu osadzaną w aktywności. Nazwa klasy to Fragment.","W Androidzie istnieje klasa Window, ale Activity zarządza ekranem jako komponentem aplikacji."],"EE:88":["A++ zwiększa a przed wykonaniem ciała pętli, więc pierwszą wypisaną wartością jest 2.","Przy porównaniu starej wartości 6 warunek jest fałszywy. Zwiększona do 7 wartość nie zostaje wypisana.","Wyniki zaczynają się od 2, bo inkrementacja zachodzi w warunku przed wyświetleniem.","Warunek porównuje starą wartość a, a cout widzi już wartość większą o 1. Wypisze od 2 do 6."],"EE:89":["Mówienie przekazuje znaczenie za pomocą słów i jest komunikacją werbalną.","Mimika to komunikacja niewerbalna.","Postawa ciała przekazuje sygnały niewerbalnie.","Gestykulacja wykorzystuje ruch, bez konieczności użycia słów."],"EE:90":["Window w WPF i JFrame w Swing służą do tworzenia okna, a strzałka wskazuje pole w jego wnętrzu.","Podane nazwy nie są kontrolkami edytowalnego pola w tych bibliotekach.","Wskazane klasy pola edycji nazywają się TextBox oraz JTextField.","TextBox i JTextField służą do wprowadzania tekstu w WPF i Swing."],"EE:91":["Oba wskaźniki wskazują instancje KlasaPochodna. Wirtualna metoda kieruje oba wywołania do implementacji pochodnej.","Pierwsze wywołanie nie wybiera Bazowa na podstawie typu wskaźnika, bo metoda jest virtual.","Drugi wskaźnik wskazuje obiekt pochodny i wywołuje jego metodę.","Żaden wskaźnik nie wskazuje instancji KlasaBazowa. Oba obiekty utworzono przez new KlasaPochodna()."],"EE:92":["Kod nie pokazuje przesłaniania metod ani wywołań różnych implementacji.","Nie zadeklarowano klasy abstrakcyjnej ani metod abstrakcyjnych.","Extends oznacza, że Truskawka i Jablko są klasami pochodnymi po Owoc.","Fragment nie pokazuje ukrywania pól i ich udostępniania przez metody."],"EE:93":["PostScript jest językiem opisu stron, zwykle kojarzonym z drukiem.","PHP służy głównie do wykonywania kodu po stronie serwera.","Angular jest rozwijany w TypeScripcie, który jest transpilowany do JavaScriptu.","C# jest wykorzystywany m.in. w .NET, ale nie jest językiem implementacji Angulara."],"EE:94":["Bezpieczeństwo zazwyczaj bada się w testach niefunkcjonalnych, choć konkretne wymagania ochrony da się testować funkcyjnie.","Optymalizację ocenia się np. analizą kodu lub pomiarem wydajności.","Wydajność mierzy się w odrębnych testach niefunkcjonalnych.","Funkcjonalne sprawdzenie weryfikuje, czy aplikacja pokazuje oczekiwane elementy i dane."],"EE:95":["Atrybut Title ma przypisaną wartość, a setTitle jest operacją zapisu.","Tytuł na belce jest inną właściwością niż identyfikator obiektu.","WPF używa Title, a Swing setTitle. W obu przypadkach ustawiono napis Tekst jako tytuł.","Tekst to literał napisu. Kod nie zapisuje wartości do zmiennej Tekst."],"EE:96":["Akapit tworzyłby element p. Przykłady celują w element h1.","Oba przykłady mają wstawić napis do h1. Dosłowny listing React na ilustracji ma błędy zapisu, więc klucz opisuje zamierzony efekt.","Wartość title w przykładzie jest przekazana komponentowi i wykorzystana jako treść h1.","Tytuł karty przeglądarki ustawia się np. elementem title w head."],"EE:97":["Public udostępnia metodę także kodowi spoza klasy i jej potomków.","Private ogranicza dostęp również dla zwykłego kodu klasy potomnej.","Reinterpret_cast w C++ jest rzutowaniem, a nie modyfikatorem dostępu.","Protected pozwala na użycie metody w klasie i klasach pochodnych, z regułami zależnymi od języka."],"EE:98":["I rośnie co 2, a tmp += i sumuje liczby 0, 2, …, 100. Do etykiety trafi 2550.","Do etykiety przekazywana jest jedna wartość sumy.","Warunek kroku i += 2 pomija liczby nieparzyste.","Pętla nie wyświetla kolejnych liczb i przechodzi tylko przez wartości parzyste."],"EE:99":["Wirus wyróżnia się zdolnością zarażania plików lub innych struktur.","Keylogger rejestruje wpisywane klawisze, aby pozyskać informacje.","Robak rozprzestrzenia się samodzielnie, zwykle przez sieć.","Rootkit ukrywa obecność komponentów i może utrzymywać dostęp o wysokich uprawnieniach."],"EE:100":["Printf przetwarza specyfikatory formatu, zamiast wypisywać szablon i argumenty.","%s znajduje się na początku, a %.2f wymusza dwie cyfry po kropce dla b.","%s wstawia Wynik, %d wypisuje 5, %.2f daje 5.12, a %f wypisuje sumę z sześcioma cyframi po kropce. Dosłowny format wprowadza też spacje wokół + i =.","Format i argumenty są używane do zbudowania wyjściowego napisu, nie wyświetlane oddzielnie."],"EE:101":["Podwójne klamry w szablonie Angulara oznaczają interpolację i nie wchodzą do wyniku.","Klamry JSX oznaczają wyrażenie JavaScript, które zostaje obliczone.","Oba warianty obliczają 2 + 2 i wyświetlają 4 jako treść nagłówka.","Klamry są elementami składni szablonu. Wyświetla się jedynie wynik."],"EE:102":["Zakres dotyczy indeksów, a nie wartości zapisanej w elemencie.","Dla długości n ostatni prawidłowy indeks to n−1. Błąd spowoduje też indeks ujemny.","Wszystkie indeksy od 0 do n−1 są poprawne.","Wartość elementu nie musi mieć żadnego związku z jego indeksem."],"EE:103":["W standardowej RKO u dorosłych z oddechami wykonuje się 30 uciśnięć na cykl.","W standardowym schemacie RKO osoby dorosłej wykonuje się 30 uciśnięć i 2 oddechy.","U dorosłego standardowy stosunek to 30:2, jeśli ratownik wykonuje oddechy. Gdy nie może ich wykonywać, prowadzi uciśnięcia.","Jeden oddech na 20 uciśnięć nie jest standardowym cyklem RKO dorosłych."],"EE:105":["ToggleClass dodaje klasę, gdy jej brakuje, albo usuwa, gdy jest obecna.","SwitchClass z jQuery UI służy do zamiany klas. Zwykłe przełączanie stanu w jQuery realizuje toggleClass.","ChangeClass nie jest standardową metodą jQuery.","BingClass nie jest metodą jQuery."],"EE:106":["Framework dostarcza elementy i definiuje, jak aplikacja ma być zorganizowana lub uruchamiana.","To ogólny opis biblioteki, z której funkcji wywołujący korzysta w swoim kodzie.","Projektant wizualny może należeć do narzędzi frameworka, lecz przeciąganie elementów nie definiuje frameworka.","Tworzenie, uruchamianie i debugowanie kodu w jednym narzędziu to opis środowiska IDE."],"EE:107":["Do pokazywania funkcjonalności służą np. diagramy przypadków użycia.","Diagram pokazuje harmonogram. Analiza kosztów wymaga dodatkowych danych.","Diagram przedstawia zadania na osi czasu, ułatwiając planowanie i śledzenie harmonogramu.","Do strukturalnych zależności elementów systemu służą np. diagramy komponentów."],"EE:108":["Logika biznesowa i algorytmy mają odrębne miejsce od warstwy widoku.","Widok prezentuje interfejs i przekazuje interakcje użytkownika do właściwej warstwy.","Udostępnianie danych widokowi i komunikacja z modelem są zadaniami ViewModel.","Dane domenowe przechowuje Model lub warstwa danych."],"EE:109":["Milimetr jest miarą fizyczną. Układy Androida zwykle określają wymiary w dp.","Ta sama liczba pikseli daje inny rozmiar elementu na ekranach o różnej gęstości.","Dp skaluje wymiary według gęstości ekranu. Rozmiary tekstu w Androidzie zwykle podaje się w sp.","Punkt to jednostka typograficzna. Typowe wymiary układu w Androidzie zapisuje się w dp."],"EE:110":["Logo 4 to Xcode, używane m.in. dla iOS.","Logo 1 to Android Studio, używane do aplikacji na Androida.","Logo 3 to Xamarin, narzędzie do wieloplatformowych aplikacji mobilnych.","Logo 2 to Angular, framework webowy. Bywa częścią rozwiązania hybrydowego, ale sam służy przede wszystkim do tworzenia aplikacji webowych."],"EE:111":["Joomla i WordPress to przede wszystkim systemy zarządzania treścią.","Android Studio i Xamarin dotyczą przede wszystkim aplikacji mobilnych.","ASP.NET Core, Django, Angular i React to typowe technologie webowe. Node.js jest środowiskiem uruchomieniowym, więc nazwa wspólnej kategorii jest uproszczona.","Visual Studio i Eclipse to środowiska programistyczne."],"EE:112":["Kropka nie jest składnią nazwanego importu. Po imporcie React można odwołać się do React.Component.","Nawiasy kwadratowe nie są składnią nazwanego importu w modułach JavaScript.","Bez nawiasów klamrowych pobierany jest eksport domyślny, nawet gdy lokalna nazwa brzmi Component.","Component to eksport nazwany, więc zapisuje się go w klamrach."],"EE:113":["Warunek przepuszcza indeksy 1, 2, 4, 5, 7 i 8. Wartości pod tymi indeksami wymagają wcześniejszej inicjalizacji tablicy, której listing nie pokazuje.","Indeksy 0, 3, 6 i 9 są podzielne przez 3, ale warunek odrzuca je przez != 0.","Operator % dotyczy indeksu i, nie wartości tablica[i].","Kod nie sprawdza parzystości danych. Filtruje indeksy według reszty z dzielenia przez 3."],"EE:114":["Model prototypowy kładzie nacisk na wersję próbną do doprecyzowania wymagań.","Cotygodniowe sprinty i regularne dostarczanie przyrostów wskazują na podejście zwinne.","Model kaskadowy układa pracę w kolejne fazy zamiast krótkich sprintów.","Model spiralny jest iteracyjny, ale wyróżnia się systematyczną analizą ryzyka."],"EE:115":["C# jest używany np. w ASP.NET Core.","JavaScript może być używany po stronie przeglądarki, a kod aplikacji Django powstaje w Pythonie.","Django to framework webowy dla Pythona.","Java ma własne frameworki webowe, np. Spring."],"EE:116":["Slider ma ustawione IsVisible=False.","Wszystkie cztery elementy mają BackgroundColor ustawione na Blue.","Slider ma ThumbColor, czyli kolor uchwytu, a Stepper nie określa koloru czcionki.","Tekst etykiety, wartość liczbowa i podpowiedź pola to różne właściwości, choć używają cyfry 5."],"EE:117":["NetBeans obsługuje Javę i można w nim tworzyć aplikacje desktopowe, np. z Swing.","SharpDevelop był środowiskiem dla języków .NET.","PyCharm jest przeznaczony głównie dla Pythona.","Visual Studio jest kojarzone z C# i C++, a NetBeans z Javą."],"ZST:144":["Generator tworzy losowe indeksy, które są od razu zamieniane na litery.","Pętla nie przypisuje liczb do tablicy. Dopisuje znaki do napisu.","Losowanie odbywa się w każdej z ośmiu iteracji.","Po każdej iteracji do wyniku dochodzi jedna litera. Górna granica Next jest wyłączna, więc ostatni znak puli zostaje tu pominięty."],"EE:119":["Zagrożenie jest źródłem szkody, np. nieosłonięty przewód pod napięciem.","Skutki to następstwa zdarzenia, np. uraz. Same nie mówią, jak prawdopodobne jest zdarzenie.","Ciężkość skutków jest jednym z parametrów oceny ryzyka zawodowego.","Definicja wskazuje na możliwość zdarzeń związanych z pracą i szkód, zwłaszcza dla zdrowia pracowników."],"EE:120":["iOS to platforma mobilna Apple, dla której Swift jest podstawowym językiem natywnego programowania.","LG UX jest nakładką opartą na Androidzie.","Natywny rozwój aplikacji na Androida opiera się przede wszystkim na Kotlinie i Javie.","UWP to platforma aplikacji dla Windows, zwykle kojarzona m.in. z C# i C++."],"EE:121":["Pierwsze dwa warunki łączy alternatywa, więc np. 200 przejdzie, bo jest większe od 10.","Obie granice przedziału muszą być spełnione jednocześnie, a wartości ujemne dopuszcza osobne x < 0.","Opcja ma to samo wyrażenie co A. Przyjmuje także 0, bo 0 < 100.","Cały warunek wymaga x < 0, więc odrzuca poprawne wartości z przedziału (10, 100)."],"EE:122":["Pola przechowują dane, a metody wykonują operacje związane z klasą lub obiektem.","Oba pojęcia to rodzaje metod. Brakuje odpowiednika zmiennej.","Hermetyzacja i dziedziczenie to zasady organizacji klas, więc nie są odpowiednikami zmiennych i funkcji.","Pole przechowuje stan, lecz kwalifikator dostępu tylko określa widoczność składowej."],"EE:123":["nazwa4 widnieje przy parametrze for. Kod obsługi formularza odczytuje uchwyt, a nie odwołanie etykiety.","W pokazanym React nazwa2 jest atrybutem name, a w Angular identyfikatorem id. W tych miejscach kod jej nie odczytuje.","W React ref powiązano z this.nazwa1, a Angular rejestruje kontrolkę w formularzu pod name=\"nazwa1\".","W React nazwa3 to id pola, a w Angular jego klasa CSS. Żadna z tych nazw nie jest użytym kluczem obiektu formularza ani własnością ref."],"EE:124":["if ocenia warunek jeden raz. Na schemacie po przypisaniu strzałka wraca do warunku.","do wykonuje przypisanie przynajmniej raz, a warunek ma dodatkowo przeciwny znak porównania.","while sprawdza y != 100 przed pierwszym wykonaniem i wraca do niego po każdym przypisaniu.","Ta wersja z if umieszcza przypisanie w gałęzi else i nie powtarza operacji."],"EE:125":["Koszt n log n wymagałby dodatkowej pracy zależnej od log n na element albo porównywalnego podziału danych.","Wyszukiwanie liniowe sprawdza najwyżej liczbę elementów proporcjonalną do n, po jednym w każdej iteracji.","Stały koszt nie opisuje najgorszego przypadku, bo przy braku trafienia trzeba sprawdzić całą rozpatrywaną część tablicy.","Brakuje drugiego przebiegu zależnego od n wykonywanego dla każdego elementu."],"EE:126":["Ten kod nie porównuje wartości nrTel poprawnie dla każdej gałęzi. Same stałe 999, 998 i 997 są warunkami prawdziwymi.","Łańcuch if–else if–else sprawdza kolejne numery i kończy na dokładnie jednej gałęzi, tak jak switch z break.","Pierwsze przypisanie może zostać nadpisane, bo else należy do następnego if, a nie do warunku dla 999.","Zapis z => po gałęziach if nie jest poprawną instrukcją warunkową w pokazanym języku."],"ZW:159":["Android Studio jest środowiskiem przeznaczonym głównie dla Androida.","NetBeans jest ogólnym środowiskiem kojarzonym z Javą i nie jest środowiskiem Apple do aplikacji iOS.","Xcode to środowisko Apple, które obsługuje m.in. Swift, Objective-C i budowanie aplikacji iOS.","React Native służy do budowy aplikacji wieloplatformowych, a przy tworzeniu wersji na iOS korzysta m.in. z narzędzi Xcode."],"EE:128":["Tablicy rozdzielczej nie oznacza rysunek przedstawiający palec naciskający przycisk obok płomieni.","Czerwony znak z przyciskiem wskazuje ręczny ostrzegacz, którym uruchamia się alarm pożarowy.","Symbol wskazuje zgłoszenie pożaru za pomocą przycisku, a nie odcięcie zasilania.","Piktogram pokazuje ręczne uruchomienie alarmu. Stanowisko sterowania urządzeniem gaśniczym ma inne przeznaczenie."],"EE:129":["Trello organizuje pracę na tablicach i kartach, nie prowadzi historii rewizji plików.","Jira śledzi zadania i zgłoszenia. Może integrować się z systemem kontroli wersji.","Git zapisuje zmiany w repozytorium i pozwala pracować na gałęziach oraz wracać do wersji.","Bugzilla śledzi zgłoszenia błędów, a nie wersje kodu."],"EE:130":["1110₂ to 14, a suma składników ma wynosić 22.","10111₂ to 23, o jeden więcej od poprawnej sumy.","1001₂ to 9, czyli tylko drugi składnik działania.","1101₂ to 13, a 1001₂ to 9. Suma 22 daje 10110₂."],"EE:131":["Metoda abstrakcyjna musi umożliwiać implementację w klasie potomnej. Nie obowiązuje zasada, że jest prywatna.","Konkretna klasa potomna dostarcza implementację. Ciało może być dowolne zgodnie z kontraktem metody.","W klasie bazowej zapisuje się deklarację bez ciała, a implementację zapewnia klasa potomna.","Puste ciało {} nadal jest implementacją. Dla metody abstrakcyjnej chodzi o brak ciała."],"EE:132":["Debugger IDE może łączyć się z przeglądarką, lecz zwykłe błędy działającej aplikacji najprościej odczytać w samej konsoli przeglądarki.","Kod interfejsu uruchamia przeglądarka, której konsola pokazuje błędy i ślady stosu.","Narzędzia serwerowe śledzą backend lub etap budowania, a tutaj mowa o błędach uruchomienia kodu w przeglądarce.","Kompilator lub transpilator zgłasza problemy na etapie budowania. Błędy wykonywania kodu frontendu widać w przeglądarce."],"EE:133":["Plan testów wyznacza zakres, zasoby i harmonogram, zanim zacznie się wykonywanie testów.","Specyfikacja procedury opisuje kroki, które wykona tester.","Test Log zapisuje przebieg konkretnych wykonań, wykonawcę i rezultat.","Raport końcowy podsumowuje wyniki oraz wnioski na poziomie całego testowania."],"EE:134":["Funkcja wykonuje operację. Podane elementy opisują stan samochodu.","Pole przechowuje dane obiektu, np. markę, rocznik lub tablicę parametrów.","Interfejs określa kontrakt, a nie przechowuje podanych wartości dla obiektu.","Metody mogłyby zwracać lub modyfikować te wartości, ale przechowują je pola."],"EE:135":["Napis nie pasuje do oczekiwanego parametru liczbowego, jeśli język nie dopuszcza takiej konwersji niejawnej.","Nieistniejący typ powoduje błąd rozpoznania nazwy typu.","Literał 243 jest poprawną wartością typu int.","Wywołanie bez przypisania to prawidłowe użycie funkcji void."],"EE:136":["Cross-platform oznacza tworzenie aplikacji na różne platformy, często mobilne. Nie wskazuje nauki backendu i baz danych.","Kurs C# może być przydatny, lecz sam opis nie obejmuje frontendowego frameworka, backendu i baz.","React dotyczy interfejsu, Node.js warstwy serwerowej, a SQL pracy z relacyjną bazą.","Tematem są narzędzia graficzne, a nie programowanie poszczególnych warstw aplikacji."],"EE:137":["Znaczniki /* i */ otwierają i zamykają komentarz blokowy, który może przejść do następnego wiersza.","Brak zapisu w odpowiedzi nie wskazuje pary znaczników obsługiwanej przez Javę.","// komentuje do końca danego wiersza. Nie zamyka komentarza drugim //.","Potrójny cudzysłów w Javie służy do literałów blokowych, a nie komentarzy."],"EE:138":["float i double używają zapisu zmiennoprzecinkowego.","int, short i long przechowują liczby całkowite. Można je wykorzystać do zapisu stałoprzecinkowego z umówioną skalą.","bool i string reprezentują odpowiednio logikę i tekst, a char znak. Zestaw nie stanowi typów do stałoprzecinkowych obliczeń.","long long to typ całkowity, ale long double nadal jest zmiennoprzecinkowy."],"EE:139":["1 i −1 są liczbami. Mogą mieć umowne znaczenie w pewnych językach, lecz nie są dwiema wartościami typu logicznego.","true oraz false to dwie wartości logiczne.","Dowolna liczba całkowita wymaga typu liczbowego lub jawnej interpretacji jako warunek.","Typ logiczny opisuje dwie wartości, więc nie można wybierać trzech dowolnych liczb."],"ZW:183":["Typy parametrów są trafne, ale konstrukcja obiektu wymaga tutaj operatora new.","Po lewej zapisano tablicę liczb, a po prawej konstruowana jest kolekcja MojaTablica.","Pierwszy parametr int oznacza typ klucza, drugi string typ wartości. Po prawej new tworzy ten sam typ kolekcji.","Zmienna int przechowuje pojedynczą liczbę, więc nie można do niej przypisać obiektu kolekcji."],"EE:141":["Tablica sześciu elementów ma indeksy 0–5, więc 5 wskazuje ostatni element.","0 odczytuje pierwszy element tablicy.","1 wskazuje drugi element i mieści się w granicach.","7 przekracza najwyższy indeks 5, co powoduje ArrayIndexOutOfBoundsException."],"EE:142":["Kolejka FIFO jako pierwszy oddaje najdawniej dodany element.","Drzewo odwzorowuje hierarchię. Ostatnie wstawienie nie definiuje dostępu do danych.","Tablica umożliwia dostęp do dowolnego indeksu. Można na niej zbudować stos, ale sama nie zapewnia reguły LIFO.","Stos oddaje ostatnio dodany element jako pierwszy, czyli dokładnie najnowszą operację do cofnięcia."],"EE:143":["Fotograf to pierwsza etykieta w pionowym StackLayout, więc leży nad obrazem.","Na najwyższym poziomie elementy układają się pionowo, lecz drugi StackLayout obejmuje przyciski i jest poziomy.","Wewnętrzny StackLayout ma Orientation=\"Horizontal\" i zawiera przyciski Like oraz Share.","Orientacja zewnętrznego układu jest pionowa, więc obraz oraz sąsiednie elementy są w kolejnych wierszach."],"EE:144":["Java obsługuje tworzenie zwykłych aplikacji Androida w Android Studio.","Objective-C jest związany głównie z aplikacjami na platformy Apple.","C++ można wykorzystać przez Android NDK, zwłaszcza dla kodu natywnego. Przez to pytanie wymaga doprecyzowania zakresu.","Swift jest głównym językiem aplikacji Apple. W tym zestawie chodzi o standardową obsługę Android Studio."],"EE:145":["Biblioteka również udostępnia gotowe funkcjonalności, więc sama ta cecha nie rozróżnia obu narzędzi.","Framework nadaje strukturę aplikacji i zwykle wywołuje napisany przez programistę kod w przewidzianych miejscach.","API jest typowe także dla biblioteki.","Wyspecjalizowane funkcje, np. do obliczeń lub XML, często dostarcza właśnie biblioteka."],"EE:146":["Na końcu umieszcza się kopię szukanej wartości, żeby pętla miała pewne miejsce zatrzymania. Potem sprawdza się, czy trafienie nastąpiło przed wartownikiem.","Przeszukiwanie sekwencyjne sprawdza elementy w kolejności bez wymogu sortowania.","Liczba elementów może być dowolna. Wartownika umieszcza się za danymi lub tymczasowo na ostatniej pozycji.","Wartownik zapewnia zatrzymanie nawet wtedy, gdy szukanej wartości w danych nie ma."],"EE:147":["wypisz() to zwykła metoda statyczna. Nie wywołuje się automatycznie przy zniszczeniu obiektu.","Nazwa z tyldą oznacza destruktor. To on działa przy końcu życia obiektu.","pracownik() to konstruktor, który działa przy tworzeniu obiektu.","operator== definiuje operację porównania, a nie usuwania obiektu."],"EE:148":["Względny adres src wskazuje plik jquery-3.5.1.min.js w stosunku do lokalizacji strony.","Kod w HTML umieszcza się pomiędzy znacznikami skryptu bez atrybutu src.","Do wskazania konkretnego dostawcy zewnętrznego potrzeba byłoby jego adresu, np. URL CDN.","min.js jest częścią nazwy pliku oznaczającej wersję zminimalizowaną."],"EE:149":["Reszta z dzielenia przez 1000 jest zawsze mniejsza niż 1000.","Operator % ogranicza wynik do 0–999.","Wynik jest całkowitą resztą i zwykle nie dzieli się przez 1000.","rand() zwraca liczbę nieujemną, a % 1000 pozostawia resztę z zakresu 0–999."],"EE:150":["Działanie x + i podwyższa lokalną wartość x. Wyświetlana jest jednak inna zmienna o tej samej nazwie w main.","Parametr int x jest kopią x z main. Zmiana kopii nie wpływa na wartość wyświetlaną w main.","return i zapisuje 50 w zmiennej wynik. Kod wypisuje x, a nie wynik.","Inicjalizacja 1 sprawiłaby, że main wypisałby 1, bo nadal nie otrzymuje lokalnej zmiany."],"EE:151":["Składnia przypomina obiekt JavaScript. JSON wymaga podwójnego cudzysłowu wokół nazw kluczy i tekstów.","Wewnątrz fragmentu klucze i napisy mają poprawne cudzysłowy, a liczby są zapisane bez nich. Aby fragment był samodzielnym JSON-em, trzeba objąć pole \"osoby\" klamrami zewnętrznego obiektu.","Znaczniki w nawiasach ostrych tworzą XML, więc nie pasują do składni JSON.","Deklaracja struct należy do zapisu struktur w językach programowania, nie do formatu JSON."],"EE:152":["x ma wartość początkową przypisaną przed pętlą.","Operator << z cout oznacza wypisywanie, więc nie wczytuje kolejnej wartości.","Wystartuje dla każdej wartości x. Gdy jedno porównanie jest fałszywe, drugie pozostaje prawdziwe.","x != 0 || x != 5 jest zawsze prawdziwe, bo x nie może być równocześnie równe 0 i 5."],"EE:153":["Test jednostkowy sprawdza pojedynczą funkcję lub moduł. Tu mierzone są czasy i zachowanie całego systemu.","Czasy odpowiedzi oraz zachowanie przy wielu użytkownikach są podstawowymi miarami wydajności.","Widok interfejsu występuje w scenariuszu, ale tester ocenia szybkość renderowania, a nie zgodność kontrolek lub wyglądu.","Notatki nie opisują ataków, uprawnień ani naruszeń danych. Badane jest tempo działania."],"EE:154":["Liniowość opisuje przebieg lub koszt algorytmu, lecz nie gwarantuje, że radzi sobie z niepełną informacją.","Iteracja polega na powtarzaniu kroków. Można jej użyć zarówno w algorytmie dokładnym, jak i przybliżonym.","Heurystyka używa reguł lub wskaźników, aby uzyskać użyteczny wynik bez gwarancji rozwiązania dokładnego.","Rekurencja opisuje sposób rozwiązywania problemu przez wywołania na mniejszych przypadkach."],"EE:155":["^ oznacza początek napisu lub wiersza w odpowiednim trybie.","Pionowa kreska rozdziela alternatywne wzorce, np. kot albo pies.","Znak $ kotwiczy dopasowanie na końcu. Java może także dopasować go tuż przed końcowym znakiem nowej linii.","Kropka dopasowuje jeden znak z wyjątkami zależnymi od ustawień. Nie ustanawia pozycji na końcu."],"EE:156":["Kod Java jest zwykle kompilowany do bajtkodu dla JVM, który może wykonać maszyna wirtualna danej platformy.","Kod PHP uruchamia środowisko PHP, bez wymogu ręcznej kompilacji do kodu procesora przed uruchomieniem.","Perl przetwarza kod przez swój interpreter. W zwykłym użyciu nie przygotowuje się pliku maszynowego dla konkretnego procesora.","W typowym modelu kompilacji C++ kompilator wytwarza pliki maszynowe dla wybranej architektury."],"EE:157":["SearchView to pole wyszukiwania. Nie wyświetla skali oceny z gwiazdkami.","ProgressBar pokazuje postęp, np. w formie paska.","RatingBar przedstawia ocenę graficznie, a rating=\"2.5\" ustawia dwie i pół gwiazdki.","Switch to przełącznik dwustanowy. checked=\"true\" tylko ustawia go w pozycji włączonej."],"EE:158":["W C# // rozpoczyna komentarz jednoliniowy, a Console.WriteLine(i) wyświetla bieżący element.","# służy w C# m.in. do dyrektyw preprocesora. Ta linia tylko wypisuje element.","// ma poprawną składnię, ale błędnie opisano działanie. Tablica otrzymuje wartości wcześniej.","Opis wypisywania jest trafny, lecz # nie jest początkiem zwykłego komentarza jednoliniowego C#."],"EE:159":["Angular (ngSubmit) i React onSubmit wywołują kod, gdy użytkownik zatwierdzi formularz.","Wyświetlenie następuje po zatwierdzeniu formularza, a nie przy każdej zmianie tekstu.","f jest formularzem Angular, a e zdarzeniem React. Funkcje odczytują z nich wartości, bez przypisywania im zawartości inputa.","Pokazany kod odczytuje wpisane dane. Nie ustawia wartości początkowej pola."],"EE:160":["Bezpośrednie new dla klasy abstrakcyjnej jest zabronione. Można tworzyć obiekty konkretnej klasy pochodnej.","Klasa abstrakcyjna może zawierać publiczne pola, choć kontrola dostępu bywa lepszym projektem.","Taka klasa może definiować metody wirtualne z implementacją do przesłonięcia.","Dziedziczenie jest jednym z głównych zastosowań klasy abstrakcyjnej."],"EE:161":["DescendantAdded dotyczy dodania elementu do drzewa potomków, nie wartości kontrolki.","ValueChanged następuje po zmianie wartości. Argument zdarzenia udostępnia nową wartość.","Unfocused oznacza utratę fokusu. Zmiana wartości nie musi temu towarzyszyć.","SizeChanged dotyczy zmiany rozmiarów elementu."],"EE:162":["Zarozumiałość utrudnia słuchanie drugiej strony i dostrzeżenie jej interesów.","Egoizm skłania do skupienia wyłącznie na sobie, co ogranicza możliwość wypracowania porozumienia.","Opanowanie pomaga utrzymać spokojny tok rozmowy i trafnie reagować pod presją.","Niepewność utrudnia jasne komunikowanie stanowiska i podejmowanie decyzji."],"EE:163":["26 może wyjść po dodaniu cyfr 1, 10 i 15 bez uwzględnienia ich pozycji.","1·16² + 10·16 + 15 = 256 + 160 + 15 = 431.","6890 odpowiada innej liczbie, 1AEA₁₆. Trzy cyfry 1AF dają 431.","257 to 101₁₆. W 1AF trzeba jeszcze uwzględnić 10·16 i 15."],"EE:164":["git init inicjuje repozytorium, git add . przygotowuje jego zawartość, a git commit -m zapisuje rewizję z komunikatem first commit.","commit dodaje rewizję. Nie zamyka projektu ani nie eksportuje historii do archiwum.","Kopię istniejącego zdalnego repozytorium zwykle tworzy git clone, którego tu nie ma.","Żadne polecenie nie pobiera danych z serwera. Do tego służy np. git fetch lub git pull."],"EE:165":["Schemat przekształca dwie wartości przez odejmowanie, zamiast przeglądać zbiór w poszukiwaniu maksimum.","Algorytm nie sprawdza pierwszości ani liczb z żadnego przedziału.","NWW można obliczyć później na podstawie NWD i obu liczb, ale ten schemat go bezpośrednio nie daje.","Algorytm Euklidesa odejmuje mniejszą wartość od większej, nie zmieniając ich wspólnego dzielnika. Końcowa równa wartość to NWD."],"EE:166":["Diagram związków encji opisuje dane i relacje, np. tabele oraz klucze.","Diagram Venna pokazuje relacje między zbiorami, np. ich część wspólną.","Diagram aktywności UML opisuje przebieg procesu i decyzje, a nie harmonogram pracy osób.","Diagram Gantta pokazuje zadania na osi czasu, ułatwiając śledzenie harmonogramu i odpowiedzialności."],"EE:167":["Zapis private: pochodzi z C++, a pole instancji i przypisanie poza odpowiednim kontekstem nie pasują do interfejsu Java.","Java nie dopuszcza konstruktora ani pola instancji w interfejsie.","Metoda instancji z ciałem od Java 8 wymaga m.in. default, którego brak w tym kodzie.","Obie metody mają same sygnatury zakończone średnikami, do zaimplementowania przez klasę."],"EE:168":["Fasada udostępnia uproszczony punkt wejścia do złożonego podsystemu.","Prototyp tworzy obiekty przez kopiowanie istniejącego obiektu.","Dekorator dokłada zachowania do pojedynczego obiektu przez opakowanie go.","Kompozyt pozwala obsługiwać pojedyncze elementy i złożone grupy przez wspólny interfejs."],"EE:169":["To opis programu proceduralnego z funkcjami i globalnym stanem.","Dyspozytor zdarzeń to architektura spotykana także poza programowaniem obiektowym.","Instancje przechowują własny stan i wykonują operacje przez metody, współpracując w realizacji zadania.","Warunki definiujące cel nie mówią, w jaki sposób obiekty koordynują realizację."],"EE:170":["Ucisk nerwu pośrodkowego w nadgarstku może wywoływać drętwienie kciuka, palca wskazującego i środkowego.","Kifoza opisuje krzywiznę kręgosłupa. Nie tłumaczy typowego rozkładu czucia w tych palcach.","Zespół suchego oka daje objawy ze strony oczu, np. pieczenie.","Dyskopatia dotyczy krążka międzykręgowego. Opisane w pytaniu umiejscowienie jest typowe dla cieśni nadgarstka."],"EE:171":["char to podstawowy typ znakowy.","unsigned i float to podstawowe typy liczbowe.","float to typ podstawowy, mimo że class i struct są typami złożonymi.","Klasa, struktura i unia służą do definiowania typów złożonych z pól."],"EE:172":["do sprawdza warunek po pierwszej iteracji i w pokazanej wersji nie podnosi i.","if podejmuje decyzję jednokrotnie, a schemat wraca do warunku po każdej zmianie sumy.","Warunek w for porównuje i z liczbą, a poza tym else nie może wystąpić bez powiązanego if.","while sprawdza sumę przed każdym wejściem, zwiększa i w pętli i wypisuje sumę po zakończeniu."],"EE:174":["Kod używa etykiety, choć okno ma pole tekstowe. Brakuje też przycisku na dole.","TextBox odpowiada górnemu polu, a dalej są dwa CheckBox, trzy RadioButton i przycisk.","ListBox byłby listą pozycji, a kwadraty widoczne na obrazie są osobnymi polami wyboru.","ComboBox tworzy rozwijaną listę. Na obrazie są niezależne kwadratowe CheckBox."],"EE:175":["operator deklaruje operator lub jego przeciążenie, a nie wspólne pole.","virtual pozwala na polimorficzne wywołanie metod w C++. Nie określa współdzielenia wartości pola.","Pole static należy do klasy i jest wspólne dla wszystkich instancji, więc może przechowywać ich licznik.","register było wskazówką dotyczącą zmiennych lokalnych. Nie pozwala współdzielić pola klasy."],"EE:176":["Klasa definiuje typ, a obiekt jest konkretną wartością z własnym stanem tej klasy.","Typem jest klasa. Obiekt w tym kontekście to instancja typu.","Typ obiektu jest zwykle ustalany przez istniejącą definicję klasy, która opisuje jego pola i metody.","Utworzenie obiektu na podstawie klasy daje konkretną instancję."],"EE:177":["YAML jest formatem zapisu danych i konfiguracji, a nie zestawem klas CSS.","Angular może używać widocznych klas, ale nie są zdefiniowane przez sam Angular.","Symfony jest frameworkiem backendowym PHP i nie dostarcza tych nazw klas CSS.","col-sm i col-md oznaczają kolumny siatki Bootstrapa, a btn-primary styl przycisku."],"EE:178":["Debugger pozwala zatrzymać wykonanie i sprawdzić wartości zmiennych w aktualnym miejscu programu.","Interpreter wykonuje program. Samo jego użycie nie daje śledzenia stanu w wybranym momencie.","Analizator składni bada strukturę kodu, bez wglądu w bieżące wartości podczas działania.","Maszyna wirtualna dostarcza środowisko wykonania. Inspekcję stanu wykonuje się narzędziem debugującym."],"EE:179":["a przyjmuje kolejno 1, 3, 5, 7 i 9. Po pięciu odjęciach 3 od 20 zostaje 5.","Wynik 2 wymagałby sześciu odjęć, ale po pięciu iteracjach a ma już 11.","Wynik 11 odpowiada tylko trzem wykonaniom pętli. Warunek przepuszcza jeszcze a=7 i a=9.","20 to wartość przed pętlą. Pętla wykona się, ponieważ początkowe a=1 spełnia warunek."],"EE:180":["Koperta, drukarka i lupa to ikony glyphicon, których celem nie jest wskazywanie liczby elementów.","Obok News, Comments i Updates widać małe liczniki, które odpowiadają pokazanej definicji Badge.","Komunikaty Success i Info są przykładami elementów Alert.","To przykładowe przyciski Bootstrapa w kilku kolorach, bez liczników związanych z odsyłaczami."],"PE:1":["Po dwukropku podano Vehicle. Oznacza to, że Car ma klasę bazową.","C# nie definiuje przyjaźni klas w tej składni. Dwukropek wskazuje dziedziczenie.","Zapis class Car : Vehicle w C# deklaruje klasę Car dziedziczącą po Vehicle.","Dziedziczenie nie daje bezpośredniego dostępu do prywatnych pól Vehicle."],"EE:182":["Atrybuty switchMinWidth, textOn i textOff należą do przełącznika Switch.","SeekBar ustawia wartość w zakresie przez przesuwanie suwaka, bez stanów TAK i NIE o tej składni.","Spinner przedstawia rozwijany wybór pozycji, a nie przełącznik dwustanowy.","RatingBar przedstawia ocenę, zwykle przy pomocy gwiazdek, bez opisanych stanów."],"EE:183":["Optymalizacja większych fragmentów jest zadaniem optymalizatora lub JIT i nie definiuje interpretacji.","Generowanie kodu maszynowego to podstawowe zadanie kompilatora natywnego.","Interpreter realizuje instrukcje w trakcie działania skryptu, ewentualnie po przekształceniu go do postaci pośredniej.","Analiza składni może być etapem pracy interpretera, ale nie powoduje sama uruchomienia programu."],"EE:184":["NC oznacza ograniczenie do zastosowań niekomercyjnych.","Wymóg bez zmian występowałby przy oznaczeniu ND, którego tutaj nie ma.","CC BY-NC pozwala wykonywać adaptacje i remiksy na zasadach niekomercyjnych, przy zachowaniu atrybucji.","Wymóg tej samej licencji wynikałby z klauzuli SA, której tutaj nie widać."],"EE:185":["Pola i metody są obiektowe, ale kwerenda dotyczy zwykle baz danych, a rekurencja jest niezależną techniką.","Zmienne, procedury i funkcje opisują także programowanie proceduralne.","Klasy modelują typy i tworzą obiekty, a hermetyzacja kontroluje dostęp do ich wnętrza.","Polimorfizm należy do OOP, ale wyzwalacze kojarzą się m.in. z bazami danych i nie są jego filarem."],"EE:186":["Pula obejmuje wyłącznie małe litery, wielkie litery i cyfry, bez osobnej grupy znaków specjalnych.","i przyjmuje wartości 0–7. To osiem iteracji, czyli osiem znaków.","Pętla daje dokładnie osiem znaków, a losowanie nie wymusza pojawienia się każdej kategorii.","Każdy znak wybierany jest z jednej wspólnej puli, więc hasło może zawierać małe i wielkie litery oraz cyfry, lecz nie gwarantuje każdej grupy."],"EE:188":["jQuery może obsługiwać żądania i odpowiedzi, ale sama biblioteka nie jest formatem danych.","JSON zapisuje obiekty i tablice w tekście, który backend może wysłać i który frontend odczytuje.","POST to metoda żądania HTTP. Format odpowiedzi może nadal być JSON.","SSH służy głównie do zdalnego dostępu i bezpiecznego transportu, a nie do zapisu danych API frontendu."],"EE:189":["W tabeli przez zliczanie oznaczono O(n). Koszt uwzględniający zakres to O(n+k), więc liniowość wymaga odpowiednio małego k.","Według tabeli sortowanie bąbelkowe ma koszt O(n²).","Scalanie z O(n log n) skaluje się lepiej od metod kwadratowych, lecz tabela przypisuje zliczaniu niższy rząd.","Tabela pokazuje tutaj O(n²). W sprzyjającym rozkładzie danych w kubełkach algorytm może mieć lepszy koszt."],"EE:190":["Bugzilla służy głównie do śledzenia zgłoszeń błędów.","Git śledzi zmiany plików i historię kodu.","Jira umożliwia zarządzanie projektami i zadaniami oraz rejestrowanie błędów.","Jasmine jest frameworkiem testowym JavaScript."],"EE:191":["Kod implementuje dokładnie Pole() i Obwod() oraz zwraca a*b i 2*a+2*b.","Samo Pole() nie realizuje abstrakcyjnej metody Obwod(), więc klasa nie będzie konkretną implementacją.","LiczPole() i LiczObwod() mają inne nazwy, więc nie przesłaniają zadeklarowanych metod bazowych.","Metoda abstrakcyjna nie może mieć podanego ciała. Zostawienie abstrakcyjnego Obwod() także nie odpowiada konkretnej klasie."],"EE:192":["Zrozumiałość języka i przewidywalność działania należą głównie do zasady zrozumiałości.","Wystarczający czas dotyczy obsługi interfejsu, czyli zasady funkcjonalności.","Percepcja wymaga, aby użytkownik mógł odebrać treść i elementy interfejsu, np. przez dobry kontrast czy tekst alternatywny.","Dostępność z klawiatury jest częścią zasady funkcjonalności."],"EE:193":["catch przechwytuje odpowiedni rodzaj wyjątku i zawiera kod obsługi.","try obejmuje kod, w którym wyjątek może wystąpić.","throw zgłasza wyjątek, który ma zostać przechwycony.","finally wykonuje czynności końcowe, niezależnie od wystąpienia wyjątku."],"EE:194":["Tabela przypisuje Krzysztofowi Angular, framework budowania frontendowych aplikacji.","Inkscape i Corel Draw wspierają przygotowanie grafiki, a nie implementację aplikacji webowej.","HTML i CSS są podstawą frontendu, więc ta odpowiedź jest sensowna dla prostego interfejsu. Klucz wyróżnia znajomość Angulara przy budowie aplikacji.","Django i .NET w tym zestawieniu wskazują przede wszystkim na technologie zaplecza."],"EE:195":["j zaczyna od 2 i po każdym zapisie rośnie o 2, więc przyjmuje kolejne liczby parzyste aż do 20.","Pętla przypisuje j z krokiem 2, a nie kolejne liczby naturalne od 1.","Wartość j zmienia się po każdym zapisie, więc tylko pierwszy element jest równy 2.","0–9 to indeksy i. Do tablicy zapisuje się j, a nie i."],"EE:196":["Java należy do tradycyjnych, oficjalnie obsługiwanych języków tworzenia aplikacji Androida.","Android NDK pozwala użyć C++ dla komponentów natywnych lub implementować natywną warstwę aplikacji. Bez wskazania warstwy pytanie jest nieostre.","Objective-C jest typowy dla ekosystemu Apple.","Swift jest szeroko stosowany dla platform Apple. Klucz dotyczy standardowego podejścia do Androida."],"EE:198":["Brakuje drugiego pola Entry przeznaczonego na nazwisko.","Zgoda RODO i przełącznik powinny być w jednym wierszu, bo obejmuje je poziomy StackLayout.","Kod nie zawiera dodatkowej kontrolki z przyciskami minus i plus.","Rysunek pokazuje dwa Entry, etykietę i przełącznik w jednym wierszu, suwak oraz przycisk na dole."],"EE:199":["LIFO opisuje regułę zdejmowania ze stosu. W kodzie zapisano pary klucz–wartość.","Pary w klamrach nie tworzą deklaracji klasy ani typu struct w Pythonie.","Stos można zbudować np. przy pomocy listy i append/pop, ale tutaj nie ma operacji LIFO.","Literał z parami postaci klucz: wartość w klamrach tworzy słownik. Nazwę można odczytać po symbolu pierwiastka."],"EE:200":["protected umożliwia użycie składowej wewnątrz klasy i w klasach pochodnych.","To stwierdzenie pasuje do prostego rozumienia private. protected zapewnia dostęp klasom pochodnym.","Zwykłe wywołanie spoza klasy wymagałoby dostępności publicznej, której tu nie ma.","Konstrukcja pokazuje modyfikator protected. W C++, gdzie istnieje friend, zaprzyjaźniony kod uzyskuje dostęp również do składowych chronionych."],"EE:201":["Obiekt obserwowany powiadamia swoich subskrybentów, gdy jego stan ulegnie zmianie.","Dopasowanie interfejsu do potrzeb użytkownika to decyzja aplikacji. Obserwator opisuje mechanizm powiadamiania.","Interakcja może być jednym ze zdarzeń, ale obsługa wyjątków nie jest zadaniem tego wzorca.","Wzorzec definiuje zależność między nadawcą i odbiorcami. Nie określa, czy praca jest synchroniczna."],"EE:202":["Sam if nie wraca po wykonaniu do wcześniejszego warunku.","switch wybiera przypadek zgodny z wartością. Nie odtwarza pętli z rysunku.","try wyznacza obszar obsługi wyjątków. Schemat nie pokazuje wyjątku.","while sprawdza number != 10 przed każdą iteracją, a ciało zwiększa number o 2."],"EE:203":["Typy zmiennoprzecinkowe wymagałyby np. List<double>.","int jawnie określa typ każdego elementu w tej liście.","Lista list wymagałaby np. List<List<int>>.","int jest typem liczb całkowitych w C#, więc List<int> przechowuje takie liczby."],"EE:204":["Wykres nie dotyczy podatności, uwierzytelniania ani uprawnień.","Test funkcjonalny ocenia poprawność działania, a wykres skupia się na czasie odpowiedzi.","Czasy połączenia, żądania i odpowiedzi to miary wydajności serwisu WWW.","Użyteczność dotyczy np. łatwości wykonania zadania przez człowieka, a tu mierzony jest czas reakcji systemu."],"EE:205":["152 to 98 w zapisie szesnastkowym. A0 to 160.","Kanał zielony 251 daje FB, natomiast FE oznacza 254.","A0 i FE po konwersji dałyby 160 i 254 zamiast podanych wartości.","152 = 9·16+8, a 251 = 15·16+11. Po zapisaniu kanałów R, G i B wychodzi 98 FB 98."],"EE:206":["Lojalność i uczciwość budują zaufanie. Nieśmiałość może utrudniać zabieranie głosu i obronę warunków.","Asertywność pomaga, lecz pesymizm i buta utrudniają konstruktywną rozmowę.","Reputacja pomaga budować zaufanie. Przekora i porywczość zwiększają ryzyko konfliktu.","Intuicja pomaga rozpoznać sygnały, cierpliwość daje czas na uzgodnienia, a asertywność chroni interesy bez narzucania stanowiska."],"EE:207":["Typowym środowiskiem dla C# było Visual Studio.","Eclipse i NetBeans można rozszerzyć o C++, ale wspólnym pierwotnym zastosowaniem była Java.","Dla Pythona JetBrains oferuje PyCharm. Wymieniona trójka nie powstała dla Pythona.","IntelliJ IDEA, Eclipse i NetBeans są historycznie związane z tworzeniem aplikacji w Javie."],"EE:209":["Podejrzenie urazu kręgosłupa wymaga unikania niepotrzebnego przemieszczania. Sam uraz nie jest wskazaniem do ułożenia na boku.","W pierwszej pomocy ocenia się reakcję i prawidłowy oddech. Przy jego braku potrzebna jest resuscytacja i wezwanie pomocy.","Właściwy warunek to utrata przytomności przy prawidłowym oddechu i bez podejrzenia poważnego urazu. Pozycja pomaga utrzymać drożność dróg oddechowych.","Sama przytomność z urazem pleców nie uzasadnia pozycji bocznej. Należy ograniczyć ruch."],"EE:210":["Agile pozwala cyklicznie doprecyzowywać priorytety i modyfikować zakres na podstawie informacji zwrotnej.","Model V wiąże etapy projektowe z odpowiadającymi im poziomami testów. Jego podstawowa struktura zakłada wcześniejsze określanie wymagań.","Model kaskadowy przechodzi przez kolejne etapy. Późna zmiana często oznacza powrót do już zamkniętego etapu.","PRINCE2 kładzie nacisk na zarządzanie i nadzór etapami. Może współpracować z Agile, ale samo w sobie nie opisuje tej techniki odkrywania zakresu."],"EE:211":["NetBeans jest związany głównie z Javą i nie jest standardowym środowiskiem desktopowego C#.","Eclipse jest przede wszystkim kojarzony z Javą, także gdy obsługuje inne języki przez wtyczki.","PyCharm służy głównie do projektów Python.","Visual Studio ma wsparcie kompilatora, debuggera i projektów desktopowych C#, np. WPF."],"EE:212":["6 byłoby wynikiem zaokrąglenia do najbliższej liczby całkowitej, którego kod nie wykonuje.","596 wymagałoby np. przesunięcia wartości o dwa miejsca dziesiętne. W kodzie nie ma mnożenia przez 100.","int(x) i rzutowanie (int) odrzucają część ułamkową dodatniej wartości 5,96, zostawiając 5.","5,96 pozostaje wartością x. Do b trafia wynik konwersji na int."],"EE:213":["Angular może być częścią aplikacji hybrydowej przez dodatkowe narzędzia. Pytanie dotyczy jego podstawowego przeznaczenia.","Backend obsługuje logikę po stronie serwera. Angular służy głównie do tworzenia interfejsu klienta.","Aplikacja desktopowa może opakować frontend z Angulara, ale sam Angular nie jest natywnym frameworkiem desktopowym.","Angular udostępnia komponenty, obsługę formularzy i inne mechanizmy do budowania frontendu aplikacji webowej."],"EE:215":["Sortowanie w miejscu zmienia jedną tablicę. Przy zwykłej zamianie dwóch elementów wystarcza jedna zmienna tymczasowa.","Klasyczna wersja używa jednej tablicy, liczników dwóch pętli oraz zmiennej tymczasowej na potrzeby zamiany.","Przy standardowym układzie brakuje drugiego licznika pętli, a jedna zmienna tymczasowa już wystarczy do zamiany.","Druga tablica jest zbędna, natomiast typowa implementacja ma dwa indeksy i zmienną pomocniczą."],"EE:216":["Najkrótsza ścieżka to problem optymalizacji grafowej. Samo określenie celu nie definiuje metody podziału problemu.","Dziel i zwyciężaj rozbija problem na mniejsze przypadki, rozwiązuje je i składa wynik.","Problem komiwojażera dotyczy wyznaczenia trasy po wierzchołkach.","Heurystyka wspomaga znajdowanie dobrych rozwiązań, ale nie musi rozkładać problemu na części."],"EE:217":["RAD opisuje sposób rozwoju oprogramowania, a nie środowisko do pracy.","„Szybkiego” odpowiada angielskiemu rapid, ale „środowisko programowania” nie oddaje application development.","Zintegrowane środowisko programistyczne to IDE.","Rapid Application Development dosłownie oznacza szybki rozwój aplikacji. Prototypy wspierają w nim szybkie iteracje."],"EE:218":["Xamarin historycznie umożliwiał tworzenie wieloplatformowych aplikacji mobilnych w C#.","Xcode jest przeznaczony głównie do tworzenia aplikacji na platformy Apple.","React Native tworzy aplikacje wieloplatformowe głównie w JavaScript lub TypeScript.","Android Studio skupia się na aplikacjach Androida, głównie w Kotlinie lub Javie."],"EE:219":["GTX 1050 Ti to osobna karta, ale w tej grupie RX 580 zwykle oferuje większą wydajność.","Wśród tych modeli RX 580 jest typowo najszybsza dla gier. Pojemność i szyna pamięci są wskazówkami, choć o wyniku decyduje także architektura i gra.","UHD 630 to dużo słabszy układ zintegrowany, który korzysta z pamięci operacyjnej.","R7 240 to starsza karta klasy budżetowej o słabszej wydajności niż RX 580 i GTX 1050 Ti."],"EE:220":["HDD z talerzami 7200 RPM ma opóźnienia mechaniczne i niższą przepustowość niż podany SSD NVMe.","3500 MB/s to najwyższa zadeklarowana prędkość odczytu w zestawieniu.","Mechaniczny HDD 5400 RPM nie zbliża się do zadeklarowanej prędkości SSD 3500 MB/s.","550 MB/s to dużo mniej od 3500 MB/s w odpowiedzi z NVMe."],"EE:221":["Liczba rdzeni wskazuje możliwości obliczeń równoległych, a nie częstotliwość pracy.","Taktowanie w Hz opisuje liczbę cykli na sekundę. Rzeczywista wydajność zależy również od innych właściwości procesora.","Rozmiar cache wpływa na dostęp do danych, ale nie jest miarą taktowania.","Gniazdo procesora określa zgodność z płytą główną."],"EE:222":["Pojemność opisuje ilość danych dostępną na dysku.","W klasycznym HDD większe RPM zmniejsza czas oczekiwania na odpowiedni fragment obracającego się talerza.","Interfejs ogranicza maksymalny transfer, ale w typowym dysku talerzowym istotne są też ograniczenia mechaniki.","Pamięć podręczna pomaga dla wybranych operacji i chwilowych transferów. Nie określa szybkości obracania talerzy."],"EE:223":["Przejście od kilo do mega to skok o 10³ w systemie dziesiętnym.","Jeden przedrostek SI to w tym przypadku mnożnik 1000, nie 100.","Klucz używa dawnej konwencji binarnej. Poprawny współczesny zapis tej relacji to 1 MiB = 1024 KiB.","Według przedrostków SI 1 MB = 1000 kB. Wariant 1000 jest poprawny, jeśli konsekwentnie stosujemy te nazwy."],"EE:224":["1024 to relacja jednostek binarnych: 1 TiB = 1024 GiB. Źródło stosuje ją błędnie do symboli TB i GB.","1 TB i 1 GB to wielokrotności dziesiętne bajta. Ich stosunek wynosi dokładnie 1000.","2048 GiB to 2 TiB. Nie jest to przelicznik jednej jednostki.","512 GiB to 0,5 TiB, czyli połowa jednostki binarnej."],"EE:225":["Zintegrowana grafika może wystarczyć do prostego CAD. Przy cięższym modelowaniu dedykowany układ daje większy zapas.","Quadro to linia profesjonalnych kart przeznaczona m.in. dla stacji roboczych CAD.","Dotyk to metoda obsługi. Nie określa wydajności modelowania i renderowania.","Duża pamięć RAM nie zapewnia sama wygodnej pracy interaktywnej z zaawansowanym modelem 3D."],"EE:226":["DDR3 to starsza generacja z mniejszym potencjałem przepustowości.","DDR4 nadal może być dobrym wyborem dla zgodnej platformy. W ramach pytania nowszy standard ma wyższą typową przepustowość.","DDR5 zapewnia w tej grupie największy potencjał przepustowości, o ile procesor i płyta są z nim zgodne.","LPDDR4 kładzie nacisk na niski pobór mocy i często jest lutowana w urządzeniach przenośnych."],"EE:227":["Wykonanie wymaga wcześniejszego pobrania i zdekodowania instrukcji.","Procesor najpierw musi poznać bity rozkazu, by móc je zdekodować.","Fetch dostarcza rozkaz do dalszych etapów.","Write Back utrwala wynik po wykonaniu, często w rejestrze, jeśli instrukcja tego wymaga."],"EE:228":["Formaty danych mogą być częścią ISA, ale zestaw nie ogranicza się do danych w pamięci.","ISA definiuje dostępne rozkazy i ich znaczenie, czyli interfejs widoczny dla oprogramowania.","Cache jest głównie szczegółem implementacji procesora. Poszczególne procesory mogą mieć tę samą ISA i różne cache.","Fizyczna komunikacja między podzespołami należy do projektu sprzętu, a nie zestawu rozkazów."],"EE:229":["Długotrwałe przechowywanie systemu zapewnia nośnik, np. SSD.","RAM przechowuje aktywne dane i instrukcje, podczas gdy są potrzebne wykonującym je programom.","Wymiana danych z urządzeniami zależy od kontrolerów i warstwy wejścia/wyjścia.","Zawartość zwykłej RAM znika bez zasilania, więc nie nadaje się na trwałą kopię zapasową."],"EE:230":["DMA obsługuje transfery urządzeń bez ciągłego angażowania CPU. Nie jest ogólnym kontrolerem pamięci dla dostępu procesora.","W starszej architekturze kontroler pamięci znajdował się w mostku północnym. W typowej współczesnej architekturze jest w procesorze, więc pytanie opisuje starszy układ.","Karta graficzna może korzystać z własnej pamięci lub współdzielić RAM, lecz nie odpowiada za ogólny dostęp CPU do RAM.","Zasilacz dostarcza energię. Nie przesyła danych między procesorem a pamięcią."],"EE:231":["Klucz zakłada starszy lub bardzo uproszczony schemat z magistralą. W typowym współczesnym CPU wewnętrzny cache ma własne połączenie z rdzeniem.","Przerwanie sygnalizuje zdarzenie wymagające reakcji CPU. Nie jest techniką zwykłych transferów cache.","Cache przyspiesza obsługę danych i nie wymaga dostępu do RAM przy trafieniu.","Współczesny cache zintegrowany z procesorem jest dostępny przez wewnętrzne połączenia, bez mostka systemowego. Dla tej interpretacji D jest trafniejsze od klucza A."],"EE:232":["Same urządzenia to tylko część systemu i nie uwzględniają ludzi, procedur ani programów.","System informatyczny łączy środki techniczne i organizacyjne do przetwarzania danych.","System może przetwarzać wiele typów informacji, a definicja obejmuje coś więcej niż samo oprogramowanie.","Sieć jest przykładowym składnikiem technicznym. System obejmuje też sposób przetwarzania i użytkowania informacji."],"EE:233":["Wentylacja jest przede wszystkim instalacją techniczną, nawet jeśli może być sterowana informatycznie.","PESEL to rejestr danych ludności przetwarzany przez system informatyczny, więc dobrze ilustruje relację z pytania.","Monitoring jest przykładem systemu informatycznego zbierającego pomiary. Bardziej jednoznacznym przykładem systemu informacji jako przedmiotu przetwarzania jest rejestr PESEL.","Sterowanie sygnalizacją to przede wszystkim przykład systemu technicznego sterującego procesem."],"EE:234":["Lokalny serwer może stanowić element infrastruktury, ale pytanie dotyczy typowej usługi chmurowej udostępnianej przez dostawcę.","Kopia może znajdować się miejscowo po synchronizacji, choć dane chmurowe utrzymuje infrastruktura dostawcy.","Dostawca usług utrzymuje zdalną infrastrukturę, do której klient uzyskuje dostęp przez sieć.","Dysk optyczny jest osobnym lokalnym nośnikiem i nie jest warunkiem korzystania z chmury."],"EE:235":["CMS zarządza treściami. Obsługa transakcji wymaga od niego dodatkowych funkcji sklepowych.","ERP wspiera procesy firmy, np. gospodarkę magazynową. Może integrować się ze sklepem.","CRM zarządza relacjami z klientami i kontaktami sprzedażowymi. Nie jest typowym mechanizmem realizacji zakupów online.","E-commerce obejmuje katalog, koszyk, zamówienia i płatności, czyli niezbędne funkcje sprzedaży internetowej."],"EE:236":["Sprzedaż może stanowić dodatkową funkcję, ale portal społecznościowy skupia się na relacjach i wymianie treści.","Publikowanie treści, komentowanie i komunikacja umożliwiają tworzenie społeczności.","Kopie zapasowe są własnością usług przechowywania i utrzymania systemu, a nie główną funkcją dla użytkowników.","Analiza biznesowa może być dodatkiem dla reklamodawców lub twórców, lecz nie podstawową funkcją portalu."],"EE:237":["Nadmierne udostępnianie danych zwiększa ryzyko podszycia się i niepożądanego kontaktu.","Silne, unikatowe hasło utrudnia przejęcie konta. Unikanie go pogarsza bezpieczeństwo.","Ustawienia prywatności pozwalają kontrolować widoczność profilu i publikacji. Warto okresowo sprawdzić, czy nadal odpowiadają potrzebom.","Zgłaszanie treści pomaga w moderacji. Nie zastępuje kontroli nad udostępnianiem własnych danych."],"EE:238":["E-sklep bezpośrednio realizuje proces biznesowy, obsługując sprzedaż i zamówienia klientów.","Wentylacja zapewnia warunki techniczne w budynku. Sama nazwa nie wskazuje systemu obsługi procesów sprzedaży.","Sterowanie ruchem służy głównie zarządzaniu infrastrukturą drogową.","Nawigacja może wspierać biznes, np. logistykę, ale ogólny przykład oznacza usługę wyznaczania trasy. E-sklep jest bezpośrednim zastosowaniem biznesowym."],"EE:239":["Rozdzielczość zmienia sposób wyświetlania. Nie udostępnia treści osobie, która nie widzi ekranu.","Czytnik przekształca tekst i semantyczną strukturę strony na mowę lub zapis brajlowski. Strona powinna współpracować z czytnikiem użytkownika.","Regulacja rozmiaru czcionki pomaga osobom słabowidzącym, ale nie zastępuje odczytu treści przez osoby niewidome.","Zmniejszenie liczby obrazów nie rozwiązuje problemu. Istotne są odpowiednie opisy i możliwość odczytania reszty treści."],"EE:240":["Są to ogólne cechy projektu, ale żadna z nazw nie odwzorowuje czterech nadrzędnych zasad WCAG.","WCAG grupuje wymagania w cztery zasady znane jako POUR: postrzegalność, funkcjonalność, zrozumiałość i solidność.","Wersja mobilna i szybkość mogą poprawiać doświadczenie, ale nie tworzą zestawu czterech zasad standardu.","Prostota i przejrzystość mogą pomagać w spełnieniu wymagań, lecz nie zastępują zasad postrzegalności ani obsługi interfejsu."],"EE:241":["A to minimalny poziom spełnienia kryteriów WCAG.","AA to poziom pośredni, z wymaganiami szerszymi niż A.","AAA jest najwyższym z trzech poziomów zgodności, po A i AA.","Poziomy WCAG dotyczą dostępności treści niezależnie od urządzenia."],"EE:242":["W gwieździe każde urządzenie ma własne połączenie z centralnym punktem.","W pierścieniu urządzenia łączą się z sąsiadami, tworząc pętlę.","W magistrali wszystkie urządzenia korzystają ze wspólnego kabla, który stanowi szkielet sieci.","Siatka wykorzystuje wiele niezależnych połączeń między węzłami."],"EE:243":["Urządzenia dzielą wspólny przewód, więc brakuje osobnych łączy między parami.","Urządzenia łączy punkt centralny, np. przełącznik.","W prostym pierścieniu każdy węzeł łączy się bezpośrednio z dwoma sąsiadami.","Pełna siatka ma bezpośrednie łącze między każdą parą węzłów."],"EE:244":["IP odpowiada za adresowanie i trasowanie, a pakiety mogą zginąć po drodze.","UDP wysyła datagramy bez potwierdzania dostarczenia i gwarancji kolejności.","TCP potwierdza odebrane dane, ponawia utracone fragmenty i dostarcza bajty w kolejności.","HTTP definiuje komunikację aplikacji, a niezawodność zapewnia warstwa transportowa."],"EE:245":["Dwie warstwy nie obejmują całego stosu, od transmisji lokalnej po aplikację.","Klasyczny TCP/IP ma warstwy dostępu do sieci, internetową, transportową i aplikacji.","Model pięciowarstwowy to spotykana wersja dydaktyczna, która rozdziela warstwę fizyczną i łącza danych.","Siedem warstw ma model OSI."],"EE:246":["W sieci bezprzewodowej ruch do urządzeń końcowych biegnie drogą radiową.","Współdzielone pasmo, przeszkody i inne źródła fal mogą pogorszyć odbiór.","Ochronę trzeba włączyć i skonfigurować, np. przez WPA2 lub WPA3.","Duże zagęszczenie urządzeń może zmniejszać wydajność, ale sieć nadal może działać."],"EE:247":["500 MB / 10 s to 50 MB/s, czyli megabajtów, a nie megabitów na sekundę.","500 MB / 10 s × 8 bitów na bajt = 400 Mb/s.","500 MB to objętość danych, a przepustowość oznacza ilość danych na sekundę.","40 Mb/s przez 10 sekund daje 400 Mb, czyli 50 MB."],"EE:248":["Pobieranie oznacza przepływ w przeciwnym kierunku, z serwera do urządzenia.","Przesyłanie z komputera lokalnego na serwer to wysyłanie, po angielsku upload.","Przesyłanie jest ogólnym określeniem i nie wskazuje kierunku.","Streaming oznacza odtwarzanie lub przetwarzanie danych w miarę ich napływania."],"EE:249":["Odbiorca odczytuje bity w odstępach wyznaczonych przez wspólne taktowanie lub zegar odzyskany z sygnału.","Przerwy i osobne jednostki przesyłania bez wspólnego taktu są typowe dla transmisji asynchronicznej.","Odbiorca musi znać moment próbkowania uzgodniony z nadajnikiem.","Elastyczność zależy od protokołu, a wyróżnikiem synchronii jest skoordynowane taktowanie."],"EE:250":["Wymóg wspólnego taktowania opisuje transmisję synchroniczną.","Sztywne ramy czasowe wynikające ze wspólnego taktu wiążą się z transmisją synchroniczną.","Nadajnik może robić przerwy między znakami. Odbiornik wykrywa początek danych, np. z bitu startu, bez ciągłego wspólnego zegara.","Niezawodność zależy m.in. od jakości łącza i mechanizmów wykrywania błędów."],"EE:251":["Udostępnianie haseł zwiększa ryzyko nieuprawnionego dostępu i utrudnia rozliczanie zmian.","Brak aktualizacji pozostawia znane usterki bezpieczeństwa w systemie.","Silne hasło jest trudniejsze do odgadnięcia, a unikalne ogranicza skutki wycieku z innego serwisu.","Pliki z niezaufanych źródeł mogą zawierać szkodliwy kod."],"EE:252":["Slack też obsługuje rozmowy audio i wideo przez Huddles. To poprawny przykład, więc pytanie jest niejednoznaczne.","Teams obsługuje połączenia i spotkania audio-wideo. To odpowiedź z klucza, ale Slack również ma taką funkcję.","Google Drive służy do przechowywania i udostępniania plików. Spotkania prowadzi się w Google Meet.","Notion służy głównie do dokumentacji i organizacji pracy."],"EE:253":["Brak odpowiedzi bywa uzasadniony, ale ogólna zasada netykiety to uprzejma komunikacja.","Tekst pisany samymi wielkimi literami często jest odczytywany jako krzyk.","Ton dobiera się do odbiorcy i sytuacji. W rozmowie oficjalnej stosuje się inne formy niż w prywatnej.","Szacunek do autora oznacza przestrzeganie zasad udostępniania jego treści."],"EE:254":["8 to 1000₂. Pominięto jedynkę na pozycji o wadze 2.","1010₂ = 1 × 8 + 0 × 4 + 1 × 2 + 0 × 1 = 10.","12 to 1100₂, czyli 8 + 4.","14 to 1110₂, czyli 8 + 4 + 2."],"EE:255":["FE oznacza 15 × 16 + 14 = 254.","FF oznacza 15 × 16 + 15 = 255.","100 w zapisie szesnastkowym oznacza 16² = 256.","EF oznacza 14 × 16 + 15 = 239."],"EE:256":["Dla 5 mamy 00000101. Odwrócenie bitów i dodanie 1 daje 11111010 + 1 = 11111011.","To zapis dodatniej liczby 5.","11111101 reprezentuje −3, ponieważ 253 − 256 = −3.","10000101 to −5 w kodzie znak–moduł, a w U2 daje 133 − 256 = −123."],"EE:257":["Samo odwrócenie bitów daje kod uzupełnień do jedności. W U2 trzeba jeszcze dodać 1.","U2 pozwala zapisywać liczby ujemne i wykonywać dodawanie tym samym układem, który obsługuje liczby dodatnie.","Odczyt dziesiętny jest możliwy dla wielu reprezentacji. Wyróżnikiem U2 jest sposób zapisu znaku i wykonywania rachunków.","Konwersja do HEX polega na grupowaniu bitów po cztery."],"EE:258":["11001₂ oznacza 25, podczas gdy dodawane liczby to 11 i 6.","10101₂ oznacza 21, więc wynik jest o 4 za duży.","1011₂ + 0110₂ = 10001₂, czyli 11 + 6 = 17.","11101₂ oznacza 29, więc nie jest sumą tych dwóch liczb."],"EE:259":["Tylko najbardziej znacząca pozycja ma jedynkę w obu liczbach. AND daje 1000.","1110 to wynik OR, które zachowuje jedynkę z dowolnej z dwóch liczb.","1100 powtarza prawy argument. Na drugiej pozycji lewy argument ma zero, więc wynik też musi mieć zero.","1010 powtarza lewy argument. Na trzeciej pozycji prawy argument ma zero."],"EE:260":["Edytor tekstowy pozwala wpisać cyfry, ale sam nie przelicza podstaw systemu.","Kalkulator programisty ma tryby HEX i BIN, więc od razu pokaże ten sam wynik w obu zapisach.","Arkusz może użyć funkcji konwersji, ale trzeba dobrać funkcję i podać argumenty.","W przeglądarce można otworzyć przelicznik, ale to przelicznik wykonuje konwersję."],"EE:261":["Word służy do edycji dokumentów, bez wbudowanego trybu przeliczania podstaw.","Tryb Programisty w kalkulatorze systemowym, np. w Windows, pokazuje tę samą liczbę w BIN, DEC i HEX.","GIMP edytuje obrazy. Obsługa zapisu HEX przy kolorach nie jest ogólnym przelicznikiem systemów.","Przeglądarka grafów służy do wyświetlania zależności między węzłami."],"EE:262":["Ransomware blokuje system lub dostęp do danych i żąda zapłaty za ich odzyskanie.","Ukryte zbieranie danych jest charakterystyczne dla spyware.","DDoS przeciąża usługę ruchem. Okup za odszyfrowanie danych to inny mechanizm.","Wyświetlanie reklam jest charakterystyczne dla adware."],"EE:263":["Trojan ukrywa szkodliwe działanie pod pozorem legalnego programu. Może zawierać keylogger, ale nazwa mówi o sposobie podszycia się.","Keylogger zapisuje naciśnięcia klawiszy, więc może przechwycić tekst wpisywany w polu hasła.","Spyware to szersza kategoria oprogramowania szpiegującego. Keylogger precyzyjniej opisuje rejestrowanie klawiatury.","Adware przede wszystkim wyświetla niechciane reklamy."],"EE:264":["Phishing polega na podszywaniu się pod zaufany podmiot, żeby skłonić odbiorcę do ujawnienia danych, np. danych logowania.","Zalewanie usługi ruchem jest charakterystyczne dla DoS lub DDoS.","Odczyt danych z pamięci operacyjnej to techniczna kradzież danych, a nie oszustwo oparte na podszywaniu się.","Blokowanie dostępności usługi jest celem ataku odmowy usługi, a nie wyróżnikiem phishingu."],"EE:265":["Phishing wykorzystuje podszywanie się, żeby nakłonić odbiorcę do ujawnienia danych.","Atakujący w ataku MITM pośredniczy w cudzej komunikacji, żeby ją odczytać lub zmienić.","DDoS to rozproszony atak odmowy usługi. Nadmiar ruchu przeciąża usługę i utrudnia dostęp zwykłym użytkownikom.","SQL Injection dotyczy błędnej obsługi danych trafiających do zapytań bazy, bez konieczności zalewania serwera ruchem."],"EE:266":["Kopia pomaga odzyskać dane po szkodzie, ale sama nie wykrywa szkodliwych plików.","Aktualny antywirus wykrywa i blokuje część zagrożeń przez skanowanie plików i obserwację zachowania programów.","Unikanie publicznych sieci ogranicza pewne zagrożenia, ale wirus może dostać się na komputer choćby przez załącznik.","Silne hasła zabezpieczają konta, ale nie rozpoznają złośliwego kodu."],"EE:267":["Szyfrowanie zapewniają m.in. protokoły TLS oraz VPN. Główną funkcją firewalla jest filtrowanie ruchu.","Firewall zezwala na połączenia zgodne z regułami i blokuje pozostałe, np. dostęp do zamkniętego portu.","Firewall może ograniczać wybrany ruch wychodzący, ale nie usuwa błędów systemowych ani nie gwarantuje ochrony przed wyciekiem.","WAF specjalizuje się w ochronie aplikacji webowych. Zwykła zapora przede wszystkim egzekwuje reguły ruchu."],"EE:268":["Uporczywe nękanie w sieci może bezpośrednio wywołać stres, lęk i poczucie zagrożenia.","Nadmierne korzystanie z mediów społecznościowych również może wpływać na samopoczucie. Cyberstalking oznacza bezpośrednie nękanie osoby.","Nieprawidłowa postawa szkodzi głównie zdrowiu fizycznemu, np. kręgosłupowi.","Przesyłanie niezaszyfrowanych plików zagraża przede wszystkim poufności danych."],"EE:269":["Depresja dotyczy zdrowia psychicznego.","Długotrwałe siedzenie może przeciążać kręgosłup, mięśnie i stawy, więc bezpośrednio wpływa na zdrowie fizyczne.","Uzależnienie od gier to przede wszystkim problem psychiczny i behawioralny.","Fałszywe informacje są zagrożeniem informacyjnym i społecznym."],"EE:270":["Dłuższe korzystanie utrwala nawyk ciągłego sprawdzania serwisów.","Regularne przerwy dają kontrolę nad czasem korzystania i przerywają automatyczny nawyk sięgania po urządzenie.","Sama zmiana pory nie zmniejsza czasu przed ekranem, a nocne korzystanie może zakłócać sen.","Więcej aplikacji rozrywkowych daje dodatkowe okazje do nadmiernego korzystania."],"EE:271":["Równowaga pozwala utrzymywać relacje bezpośrednie i korzystać z zalet kontaktu przez internet.","Całkowite odcięcie nie jest konieczne. Problemem jest zastępowanie wszystkich realnych relacji aktywnością online.","Więcej czasu przed ekranem może wypierać aktywności i kontakty poza internetem.","Unikanie kontaktów osobistych pogłębia izolację zamiast jej przeciwdziałać."],"EE:272":["Bez kopii jeden błąd, awaria lub atak może spowodować trwałą utratę danych.","Aktualizacje usuwają znane luki, a regularne kopie pozwalają odzyskać dane po awarii lub ataku.","Jeśli ktoś zgubi urządzenie, brak szyfrowania ułatwi odczyt danych osobie, która je znajdzie.","Przydzielaj dostęp indywidualnie, żeby dało się go cofnąć i ustalić, kto wykonał operację."],"EE:273":["Stare oprogramowanie może pozostawiać znane luki pozwalające ominąć zabezpieczenia.","Hasło utrudnia logowanie, ale bez szyfrowania zawartość nośnika może nadal być czytelna po podłączeniu go do innego urządzenia.","Szyfrowanie chroni zawartość przed odczytem bez klucza, również po utracie urządzenia.","Aplikacje rozrywkowe nie zapewniają ochrony plików i mogą same wymagać uprawnień."],"EE:274":["Szerokie ujawnianie prywatnych informacji zwiększa ich zasięg i ryzyko niechcianego wykorzystania.","Ustawienia prywatności pozwalają dobrać odbiorców postów, zdjęć i informacji profilowych.","Przekazanie loginu i hasła umożliwia publikowanie w cudzym imieniu.","Weryfikacja informacji ogranicza ryzyko publikacji treści, które mogą naruszyć Twoją wiarygodność."],"EE:275":["Unikalne hasła ograniczają przejmowanie innych kont po wycieku z jednej usługi.","Podejrzany link może prowadzić do fałszywego formularza lub pliku. Ujawnienie danych logowania grozi przejęciem konta.","Zmiana hasła jest wskazana po podejrzeniu wycieku. Sama okresowa zmiana nie jest ryzykowna w sposób opisany w pytaniu.","Drugi składnik zwiększa ochronę konta, gdy ktoś pozna samo hasło."],"EE:276":["Publiczny wpis zwiększa zasięg danych i utrudnia kontrolę nad ich dalszym użyciem.","Pseudonim może utrudnić powiązanie profilu z prawdziwym nazwiskiem, choć nie gwarantuje anonimowości.","E-mail może zostać przejęty lub przekazany dalej. Hasła lepiej przechowywać w menedżerze haseł.","Zdjęcie może ujawniać m.in. miejsce, twarz lub inne dane, których nie zamierzasz podać."],"EE:277":["Stały dostęp do lokalizacji lub kontaktów zwiększa ilość danych, które aplikacja może odczytać.","Wyłączenie zbędnych uprawnień ogranicza dostęp np. do kontaktów i dokładnej lokalizacji.","Brak weryfikacji zwiększa ryzyko używania aplikacji gromadzącej dane ponad potrzebę.","Minimalizacja danych polega na przekazywaniu informacji potrzebnych do działania wybranej funkcji."],"EE:278":["Anonimowość to jeden ze sposobów zmniejszenia ryzyka. Ochronie podlegają również dane osób, które można zidentyfikować.","Ochrona ogranicza nieuprawniony odczyt i wykorzystanie danych oraz wymaga, aby przetwarzanie odbywało się na określonych zasadach.","Dostęp prawnie uprawnionych instytucji podlega odrębnym zasadom. Utrudnianie ich pracy nie jest celem ochrony.","Marketing jest przykładowym celem przetwarzania, który musi mieć podstawę prawną."],"EE:279":["RODO to ogólne rozporządzenie Unii Europejskiej dotyczące ochrony danych osobowych.","DMCA jest ustawą Stanów Zjednoczonych dotyczącą praw autorskich w środowisku cyfrowym.","Creative Commons to system licencji umożliwiający udostępnianie utworów na określonych warunkach.","Open Source Initiative jest organizacją zajmującą się licencjami open source."],"EE:280":["Dane osobowe opisują możliwą do zidentyfikowania osobę. To inna kategoria prawna.","Własność intelektualna obejmuje m.in. prawa autorskie do utworów i patenty na wynalazki.","Ochrona prywatności określa zasady posługiwania się danymi osób, a nie zakres praw twórców.","Pliki w chmurze mogą zawierać chronione utwory, ale sposób ich przechowywania nie definiuje własności intelektualnej."],"EE:281":["Licencja open source określa dozwolone użycie. Przestrzeganie jej warunków daje uprawnienie do korzystania z programu.","Publiczne udostępnienie chronionego filmu co do zasady wymaga zgody uprawnionego lub innej podstawy prawnej.","Zakup licencji daje prawo korzystania w ustalonym zakresie.","Uprawniony użytkownik może zrobić kopię zapasową, jeśli jest potrzebna do korzystania z programu."],"EE:282":["Publiczny punkt Wi-Fi sam w sobie nie zwiększa bezpieczeństwa transakcji.","HTTPS i poprawny certyfikat danego adresu pomagają potwierdzić połączenie z właściwą domeną i chronić dane w transmisji. Sprawdź również sam adres.","Numer karty i kod bezpieczeństwa wysłane e-mailem mogą trafić do osób trzecich.","Brak aktualizacji przeglądarki pozostawia znane błędy, które mogą narazić dane."],"EE:283":["Zapisany w przeglądarce numer oznacza kolejną lokalizację, z której mogą wyciec dane karty.","Karta wirtualna lub jednorazowy kod ogranicza ujawnianie stałych danych i możliwość ponownego użycia danych transakcji.","Nieznany nadawca może wykorzystać otrzymane dane do nieuprawnionych płatności.","Forum naraża dane na dostęp szerokiego grona odbiorców i ich dalsze rozpowszechnianie."],"EE:284":["Wspólne wymagania mogą wręcz ułatwiać handel, gdy produkty są zgodne z tymi samymi normami.","Normy ujednolicają m.in. wymiary, metody badań i techniczne wymagania bezpieczeństwa.","Norma jest dokumentem technicznym. Liczba aktów prawnych nie jest miarą celu normalizacji.","Wdrażanie może kosztować, ale celem jest ujednolicenie i przewidywalna jakość."],"EE:285":["Wspólne parametry i metody badań ułatwiają współdziałanie produktów i ocenę jakości usług.","Wspólne wymagania pozostawiają miejsce na różne produkty o zgodnych cechach.","Kontrola nadal jest potrzebna, by sprawdzić, czy wymagania są spełnione.","Normy mogą ułatwiać wdrożenia dzięki wspólnym interfejsom i znanym kryteriom."],"EE:286":["ISO jest oznaczeniem norm wydawanych przez Międzynarodową Organizację Normalizacyjną.","PN oznacza Polską Normę. Może przyjmować normę międzynarodową jako PN-ISO.","EN oznacza normę europejską.","CE to oznakowanie zgodności wyrobu z właściwymi wymaganiami unijnymi, a nie oznaczenie normy."],"EE:287":["ISO wydaje normy międzynarodowe.","PN oznacza Polską Normę przyjętą przez Polski Komitet Normalizacyjny.","EN oznacza normę europejską. Jej polskie wdrożenie może mieć oznaczenie PN-EN.","IEC oznacza międzynarodową organizację normalizacyjną z dziedziny elektrotechniki i jej normy."],"EE:288":["float używa mantysy i wykładnika. Pozycja przecinka zmienia się z wykładnikiem.","Klucz traktuje int jako przypadek ze skalą zero. W zwykłej klasyfikacji int to typ całkowity, a do liczb stałoprzecinkowych przechowuje się w nim wartości w ustalonej skali, np. grosze.","double również ma zmienny wykładnik, choć zwykle daje większą precyzję niż float.","Zależy od języka. DECIMAL(p,s) w SQL ma ustaloną skalę kolumny. Bez kontekstu języka pytanie jest niejednoznaczne."],"EE:289":["Klucz wskazuje tę opcję, ale stała skala też pozwala zapisywać ułamki, np. 1234 przy skali 2 oznacza 12,34. Różnicą jest stała skala wobec zmiennego wykładnika.","Obie reprezentacje mogą obejmować liczby ujemne i dodatnie.","Zużycie pamięci zależy od wybranej szerokości reprezentacji. Sama skala o nim nie decyduje.","Typy zmiennoprzecinkowe przechowują m.in. wartości dodatnie, ujemne i zero."],"EE:290":["bool reprezentuje wartości logiczne true oraz false.","char przechowuje znak lub jednostkę kodową.","float przechowuje liczby zmiennoprzecinkowe.","int służy do reprezentowania liczb całkowitych."],"EE:291":["Wartości rzeczywiste obsługuje m.in. typ zmiennoprzecinkowy.","Wartość tekstową przechowuje się jako znak lub łańcuch.","Typ logiczny ma dwie wartości: true i false.","Bity są fizyczną reprezentacją wielu typów. O bool decyduje zbiór wartości logicznych."],"EE:292":["char reprezentuje pojedynczy znak lub jednostkę kodową zależnie od języka.","string służy do zapisu ciągu znaków, również pustego lub dłuższego od jednego.","boolean opisuje prawdę i fałsz.","float opisuje przybliżone liczby zmiennoprzecinkowe."],"EE:293":["Ta odpowiedź zamienia miejscami role typu znakowego i łańcucha.","Typ znakowy reprezentuje jeden znak lub jednostkę kodową, a łańcuch przechowuje ich ciąg.","Wartości liczbowe obsługują m.in. int i float.","Wartości logiczne należą do typu bool. Część zdania o łańcuchu jest poprawna, ale opis typu znakowego jest błędny."],"EE:294":["int jest typem całkowitym. Literał tekstowy „Jan” nie reprezentuje liczby typu int.","float jest typem zmiennoprzecinkowym. Tekst nie jest pasującym inicjalizatorem.","std::string może zostać zainicjalizowany przez literał tekstowy. Pełny zapis to std::string name = \"Jan\"; z nagłówkiem <string>.","bool nie przechowa napisu. W C++ wskaźnik na taki literał może się skonwertować do wartości logicznej true, lecz napis zostaje utracony."],"EE:295":["string przechowa napis \"true\" jako tekst. Jeżeli pytanie dotyczy wartości logicznej true bez cudzysłowu, potrzebny jest bool.","bool przechowuje wartość logiczną true. Cudzysłów w treści należy rozumieć jako wyróżnienie słowa.","int po konwersji może przechować liczbę 1, ale modeluje liczbę, a nie wartość logiczną.","float po konwersji reprezentowałby 1,0, a nie wartość typu logicznego."],"EE:296":["int jest prostym typem liczbowym.","char jest prostym typem znakowym.","struct grupuje pola, które mogą mieć różne typy, pod jedną nazwą.","bool jest typem prostym przechowującym prawdę lub fałsz."],"EE:297":["Array grupuje kilka elementów jednego typu, więc różni się od pojedynczej wartości prostej.","Tablica to typ złożony, którego elementy są dostępne przez indeksy.","W C i C++ tablica często konwertuje się na wskaźnik do pierwszego elementu, ale sama nim nie jest.","Typ logiczny ma wartości true i false. Tablica może przechowywać wiele takich wartości lub elementy innego typu."],"EE:298":["Tablica o rozmiarze jeden może mieć jeden element. Ogólny typ dopuszcza ich więcej.","Jednemu poprawnemu indeksowi odpowiada jeden element. Ten element może sam być obiektem złożonym.","Tablica może zawierać wiele elementów, a każdy ma własny indeks, np. 0 lub 1.","Tablica typu bool przechowuje elementy logiczne, ale typ elementów można też wybrać inaczej."],"EE:299":["Jedna para nawiasów kwadratowych określa jeden wymiar i trzy elementy typu int.","Dwie pary nawiasów oznaczają dwa wymiary. Tu są trzy wiersze po trzy liczby.","Brakuje drugiego wymiaru i rozmiaru pierwszego. Bez inicjalizatora lub odpowiedniego kontekstu nie jest to pełna definicja tablicy.","Trzy pary nawiasów tworzą tablicę trójwymiarową."],"EE:300":["Indeksy numeryczne opisują typową tablicę indeksowaną liczbami.","Tablica asocjacyjna odnajduje wartość przez klucz, np. przez nazwę użytkownika.","Zmiana rozmiaru jest możliwa w wielu strukturach. Sama nie opisuje sposobu dostępu przez klucz.","Klucz i wartość nie muszą mieć typu tekstowego."],"EE:301":["malloc rezerwuje blok pamięci o zadanej liczbie bajtów. W C++ dla typowanych tablic częściej stosuje się std::vector albo new[].","free zwalnia pamięć uzyskaną z malloc i pokrewnych funkcji.","sizeof podaje rozmiar obiektu lub typu w bajtach. Nie przydziela miejsca.","delete[] zwalnia tablicę utworzoną przez new[]."],"EE:302":["struct pozwala nazwać i pogrupować pola różnych typów, np. imię i wiek jednej osoby.","int w Pythonie oznacza pojedynczą liczbę całkowitą.","W Javie typ logiczny nazywa się boolean. Przechowuje jedną wartość, a nie zestaw pól.","float w C oznacza pojedynczą liczbę zmiennoprzecinkową."],"EE:303":["Każde pole struktury ma własny obszar. Pola unii współdzielą pamięć, więc zapis do innego pola nadpisuje reprezentację poprzedniego.","Typy wszystkich pól unii są zadeklarowane z góry, więc nie oznacza ona dynamicznego typowania.","Dla tych samych pól struktura często jest większa, ale to skutek współdzielenia pamięci w unii. Rozmiary mogą też się zrównać, np. dla jednego pola.","union jest standardowym elementem C i obsługują go współczesne kompilatory."],"EE:304":["<stdio.h> udostępnia funkcje plikowe w stylu C, m.in. fopen. W tym pytaniu chodzi o strumienie plików C++.","<fstream> udostępnia std::ifstream, std::ofstream oraz std::fstream.","<fileio.h> nie jest standardowym nagłówkiem biblioteki C++.","<iostream> dostarcza standardowe strumienie, m.in. cin i cout. Klasy strumieni plikowych są w <fstream>."],"EE:305":["Otwieranie i zamykanie obejmują cykl życia uchwytu, ale pomijają pracę z zawartością.","Typowy cykl to otwarcie pliku, odczyt lub zapis i zamknięcie uchwytu.","Tworzenie i usuwanie są przydatne, ale nie opisują podstaw odczytu i zapisu.","Zmiana rozszerzenia modyfikuje nazwę, bez wykonywania podstawowych operacji na zawartości."],"EE:306":["Typ logiczny odpowiada za prawdę i fałsz. Wskaźnik ma typ wskazywanego obiektu.","Wskaźnik wskazuje adres obiektu albo zawiera wartość pustą. Przykład to int* p = &x.","malloc przydziela pamięć i zwraca wskaźnik. Sam wskaźnik nie wykonuje alokacji.","Tekst w C zwykle przechowuje się w tablicy znaków. Wskaźnik może wskazywać jej początek."],"EE:307":["Operator & użyty przed zmienną zwraca jej adres, np. &x.","Operator * przed wskaźnikiem odczytuje wskazywany obiekt. W deklaracji oznacza typ wskaźnikowy.","Operator > porównuje wartości. Nie zwraca adresu zmiennej.","delete zwalnia pamięć obiektu zaalokowanego przez new."],"EE:308":["Iterator udostępnia kolejne elementy. Wykonanie kopii wymaga dodatkowego zapisania ich w docelowej kolekcji.","Iterator kojarzy pozycję z elementem i pozwala przejść do następnego, np. przez ++ w C++.","Niektóre języki udostępniają usuwanie przez specjalny iterator, ale jego podstawowe zadanie to przechodzenie.","Zmiana typu kolekcji wymaga konwersji lub utworzenia innej kolekcji."],"EE:309":["Lista utrzymuje kolejność elementów, ale sama nie wymusza usuwania najwcześniej dodanego.","Stos ma porządek LIFO, czyli ostatni dodany schodzi pierwszy.","Kolejka zdejmuje najwcześniej dodany element i dopisuje nowe na końcu.","Wektor pozwala odwoływać się do pozycji przez indeks. Można na nim zbudować kolejkę, ale sam jej porządku nie narzuca."],"EE:310":["Zwykła lista pozwala wybrać różne pozycje i nie wymusza pobrania ostatnio dodanej.","Stos udostępnia wierzchołek. Ostatni dodany element opuszcza go pierwszy, zgodnie z LIFO.","Kolejka FIFO jako pierwszą zwraca najstarszą pozycję.","Dwa indeksy opisują położenie w tablicy, a nie kolejność dodawania."],"EE:311":["Przy stałej liczbie elementów tablica zwykle korzysta z zwartego układu i prostego adresowania.","Gdy elementy często się pojawiają i znikają, lista może rosnąć oraz wstawiać elementy bez przesuwania całej reszty. Koszt zależy od implementacji i pozycji.","Tablica daje dostęp do pozycji przez indeks w stałym czasie. Lista wiązana zwykle wymaga przejścia po elementach.","Znany rozmiar ułatwia przydzielenie raz odpowiedniej tablicy."],"EE:312":["Strukturę dobiera się do operacji, np. zbiór do unikalności, mapę do wyszukiwania po kluczu i kolejkę do FIFO.","Sortowanie jest potrzebne tylko wtedy, gdy problem wymaga ustalenia kolejności.","Zmiana języka nie rozwiązuje problemu doboru reprezentacji i operacji na danych.","Testowanie pomaga sprawdzić projekt, ale najpierw potrzebny jest model danych, który można przetestować."],"EE:313":["Lista zwykle dopuszcza powtórzenia.","Tablica nie sprawdza unikalności wpisywanych elementów.","Zbiór odrzuca element, który już do niego należy, zgodnie z używaną definicją równości.","Kolejka priorytetowa porządkuje według priorytetu i może zawierać duplikaty."],"EE:314":["Mapa wiąże wartości z kluczami. HashMap ma zwykle średnio stały koszt wyszukania po kluczu przy dobrze rozłożonych skrótach.","HashMap zwykle ma narzut pamięci na klucze i strukturę tablicy mieszającej.","Dynamiczny rozmiar występuje także w innych kolekcjach. Mapę wyróżnia dostęp przez klucz.","HashMap nie gwarantuje porządku. Uporządkowane mapy to odrębne implementacje, np. TreeMap."],"EE:315":["Długość kodu sama nie mówi, jak efektywnie będą przechowywane dane.","Sposób zaalokowania pamięci wpływa na zużycie zasobów, możliwość zmiany rozmiaru i koszt dostępu.","Dobór kompilatora może wpływać na wydajność programu, ale nie zastępuje projektu danych.","Debugger pomaga analizować działanie gotowej implementacji."],"EE:316":["Lista również może udostępniać operację usunięcia z końca. Sama ta operacja nie określa wymaganej kolejności całego procesu.","Stos automatycznie oddaje ostatnio dodany element jako pierwszy, np. przy cofaniu działań.","LIFO odtwarza odwrotną kolejność dodawania, bez sortowania według wartości.","Stos udostępnia przede wszystkim wierzchołek. Do wyszukiwania po kluczu lepiej pasuje mapa."],"EE:317":["Pseudokod opisuje decyzje tekstowo przez instrukcje warunkowe.","Schemat blokowy również pokazuje warunki, ale częściej przedstawia cały przepływ algorytmu, w tym pętle i inne operacje.","Drzewo jasno pokazuje alternatywne decyzje jako rozgałęzienia i ich rezultaty jako liście.","Lista kroków pokazuje kolejność, ale rozgałęzienia są w niej mniej czytelne niż w drzewie."],"EE:318":["Pseudokodu zwykle nie da się bezpośrednio wykonać. Można na jego podstawie napisać implementację w wybranym języku.","Pseudokod opisuje algorytm na wyższym poziomie niż instrukcje maszynowe.","Opisuje logikę za pomocą czytelnych słów i prostych konstrukcji, bez wymogu znajomości składni konkretnego języka.","Pseudokod może opisać operacje na strukturze, ale sam tej struktury nie tworzy."],"EE:319":["QuickSort zwykle wyjaśnia się rekurencyjnie. Da się też napisać jego wersję iteracyjną z własnym stosem.","Typowy BubbleSort używa pętli do kolejnych przebiegów i porównywania sąsiadów.","Wskazana wersja Fibonacciego liczy mniejsze wyrazy przez kolejne wywołania funkcji.","DFS często korzysta z rekurencji, ale istnieje też wersja iteracyjna z jawnym stosem."],"EE:320":["Strony używają tego samego tajnego klucza do szyfrowania i odszyfrowywania, np. w AES.","Szyfr korzysta z klucza, który musi pozostać tajny.","Para różnych kluczy jest cechą kryptografii asymetrycznej.","Szyfrowanie działa na danych binarnych, więc ich format może być dowolny."],"EE:321":["Sumę najprościej policzyć pętlą. Można zapisać ją rekurencyjnie, ale zwykle niewiele to daje.","Wyszukiwanie binarne można napisać rekurencyjnie lub iteracyjnie, zawężając zakres o połowę.","Fib(n) = Fib(n−1) + Fib(n−2) wprost daje przykład rekurencji z przypadkami bazowymi. W praktyce często używa się wydajniejszych wersji.","QuickSort także jest typowym algorytmem rekurencyjnym. Słowo „najczęściej” czyni pytanie niejednoznacznym."],"EE:322":["Sama wielokrotność wywołań lub iteracja nie definiuje rekurencji.","Podział na niezależne funkcje to modularność, a nie rekurencja.","Funkcja rozwiązuje mniejszy przypadek, wywołując samą siebie bezpośrednio lub pośrednio. Potrzebuje warunku zakończenia.","Rekurencję można stosować do liczb, drzew i wielu innych danych."],"EE:323":["O(1) opisuje koszt ograniczony stałą, niezależną od rozmiaru wejścia.","Dla O(n) koszt rośnie co najwyżej proporcjonalnie do liczby danych. Tak działa pojedyncze przejście po tablicy.","O(n²) odpowiada kosztowi kwadratowemu, np. przy sprawdzaniu każdej pary elementów.","O(log n) jest kosztem logarytmicznym, typowym dla zmniejszania zakresu o połowę."],"EE:324":["Wyszukiwanie binarne zawęża zakres o połowę, więc ma O(log n).","Merge Sort scala po O(n) pracy na każdym z log n poziomów, co daje O(n log n).","Bubble Sort w najgorszym przypadku wykonuje około n(n−1)/2 porównań, czyli ma O(n²).","Koszt Dijkstry zależy od reprezentacji grafu. Wersja z macierzą też może mieć O(V²), więc bez podania implementacji pytanie nie jest w pełni jednoznaczne."],"EE:325":["Sortowanie przez wstawianie średnio przesuwa kwadratowo wiele elementów.","Typowy QuickSort po rozsądnych podziałach ma średnio O(n log n). Niekorzystne podziały mogą dać O(n²).","Sortowanie bąbelkowe średnio wykonuje kwadratowo wiele porównań.","Sortowanie przez wybór szuka kolejnego minimum. Niezależnie od danych wykonuje około n(n−1)/2 porównań."],"EE:326":["Bąbelkowe zwykle wykonuje kwadratowo wiele porównań i zamian, co kosztuje na dużym zbiorze.","QuickSort zwykle jest szybki dla ogólnych danych porównywalnych, ze średnim kosztem O(n log n).","Zliczanie może być szybsze przy liczbach o ograniczonym zakresie, ale koszt O(n+k) zależy od zakresu k.","Wstawianie sprawdza się na małych lub prawie posortowanych danych. Średnio na dużym losowym zbiorze kosztuje O(n²)."],"EE:327":["Sortowanie rosnące z wykrywaniem braku zamian kończy po pierwszym przejściu, z kosztem O(n).","Przy docelowym porządku rosnącym tablica malejąca ma najwięcej odwróconych par i wymaga najwięcej zamian.","Losowa kolejność zwykle wymaga wielu przebiegów.","Powtórzenia mogą ograniczyć liczbę zamian, ale same nie oznaczają uporządkowania."],"EE:328":["Sortowanie przez wybór cyklicznie wybiera minimum z niesortowanej części.","Bąbelkowe wykonuje powtarzane przebiegi porównujące sąsiadów.","QuickSort rozdziela dane względem pivota i niezależnie sortuje obie części.","Sortowanie przez wstawianie powiększa posortowany prefiks po jednym elemencie."],"EE:329":["Wyszukiwanie liniowe sprawdza elementy po kolei i nie zakłada ich porządku.","Wyszukiwanie binarne odrzuca jedną połowę na podstawie porównania ze środkiem. Porządek danych czyni to założenie poprawnym.","Tablica haszująca szuka przez skrót klucza, niezależnie od porządku wartości.","Wyszukiwanie sekwencyjne to przejście po elementach, więc kolejność sortowania nie jest wymagana."],"EE:330":["Stos sprawia, że najnowszy węzeł jest obsługiwany przed wcześniejszymi. To typowe dla DFS.","Kolejka FIFO najpierw przetwarza wcześniej znalezione węzły, dzięki czemu BFS odwiedza graf poziomami.","Lista może implementować kolejkę, ale sama nie określa porządku FIFO.","Drzewo może reprezentować dane wejściowe lub wynik przeszukiwania, ale kolejnością steruje kolejka."],"EE:331":["Niektóre aplikacje projektowe mają diagramy przepływu, ale to funkcja modelowania, która nie odróżnia narzędzi zarządzania.","Śledzenie statusów, terminów i wykonanych prac pozwala koordynować projekt na bieżąco.","Interfejsy projektuje się m.in. w narzędziach do makiet i prototypów.","Analiza statystyczna może wspierać raporty, lecz nie stanowi podstawowej funkcji programu do zarządzania projektami."],"EE:332":["Animacje tworzy się w programach do grafiki i animacji.","Optymalizację kodu wykonuje programista przy użyciu m.in. profilera, kompilatora i edytora.","Program projektowy pomaga dzielić pracę na zadania, przydzielać odpowiedzialność i kontrolować terminy.","Bazę danych tworzy się w systemie zarządzania bazą i jego narzędziach administracyjnych."],"EE:333":["Strukturę katalogów przedstawia drzewo plików.","Wykres Gantta pokazuje zadania na osi czasu i ich daty realizacji. Może też pokazywać zależności.","Łączenie projektów należy do zarządzania portfelem. Gantt służy przede wszystkim do harmonogramowania zadań.","Przepływ danych między procesami pokazuje diagram przepływu danych."],"EE:334":["Rejestr błędów pokazuje defekty oraz ich statusy. Nie definiuje samego wykresu Gantta.","Wykres umieszcza zadania na osi czasu. Długość paska oznacza czas trwania.","Relacje tabel przedstawia np. diagram encji i relacji.","Lista użytkowników identyfikuje osoby. Wykres Gantta wyróżnia się wymiarem czasu."],"EE:335":["Jira również pozwala korzystać z tablic Kanban. Jeśli pytanie dopuszcza jedną odpowiedź, jest niejednoznaczne.","Trello organizuje pracę wokół tablic, list i kart. To odpowiedź z klucza, lecz Jira również ma Kanban.","Photoshop służy głównie do edycji grafiki rastrowej.","Word jest edytorem dokumentów. Można narysować w nim tablicę, ale nie jest to jego podstawowa funkcja."],"EE:336":["Wersje produktów można ewidencjonować w Jirze, ale samo narzędzie nie zarządza wersją systemu operacyjnego.","Do grafiki 3D służą narzędzia takie jak Blender.","Jira pozwala rejestrować zgłoszenia i zadania, przypisywać je osobom, śledzić statusy i sporządzać raporty.","Arkusze edytuje się w programach kalkulacyjnych, np. w Excelu."],"EE:337":["git push wysyła zatwierdzenia do zdalnego repozytorium.","git commit tworzy lokalne zatwierdzenie ze zmian wcześniej dodanych do indeksu, np. przez git add.","git clone tworzy lokalną kopię istniejącego repozytorium.","git pull pobiera zmiany i integruje je z bieżącą gałęzią."],"EE:338":["git pull łączy pobranie zmian z ich integracją, np. scaleniem lub rebase zależnie od konfiguracji.","git commit zapisuje zatwierdzenie z lokalnych zmian.","Nową gałąź tworzy np. git branch albo git switch -c.","git rm usuwa plik z katalogu roboczego i rejestruje usunięcie w indeksie."],"EE:339":["git clone pobiera repozytorium wraz z historią i tworzy jego lokalną kopię.","Zmiany gałęzi można scalać przez git merge.","Za utworzenie zatwierdzenia odpowiada git commit.","Klonowanie jest operacją odczytu na źródle. Nie usuwa zdalnego repozytorium."],"EE:340":["git fetch pobiera zdalne zmiany. Samo git merge nie pobiera ich przez sieć.","git merge integruje historię wskazanej gałęzi z bieżącą gałęzią.","Nowe lokalne repozytorium tworzy git init.","Cofnięcie zmian można utrwalić za pomocą git revert. Scalanie integruje historię."],"EE:341":["Harmonogram powstaje na podstawie zakresu pracy, który trzeba najpierw ustalić.","Rozmowa o potrzebach biznesowych wyjaśnia problem, oczekiwany efekt i kryteria akceptacji.","Przydział ról pomaga zorganizować wykonanie już określonej pracy.","Język dobiera się do wymagań, ograniczeń i środowiska, które najpierw trzeba poznać."],"EE:342":["Przycisk uruchamia akcję, np. zapis, po kliknięciu.","Pole tekstowe umożliwia wpisywanie, zaznaczanie i edytowanie znaków.","Pasek narzędziowy grupuje polecenia. Wpisywanie tekstu wymaga oddzielnej kontrolki.","Okno wyboru pliku służy do wskazania pliku. Ewentualna ścieżka wpisywana w nim również używa pola tekstowego."],"EE:343":["Bezpośrednia komunikacja równorzędnych urządzeń jest charakterystyczna dla architektury peer-to-peer.","Klient wysyła żądanie, a serwer obsługuje wspólną usługę i odsyła odpowiedź. Przechowywanie danych na serwerze to typowy przykład.","Klienci mogą działać bez bezpośredniej komunikacji między sobą. Kluczowy jest jednak ich związek z serwerem.","Serwer zwykle aktywnie obsługuje żądanie, np. wykonując obliczenia lub odczyt danych."],"EE:344":["Programowanie strukturalne koncentruje się na konstrukcjach sterujących, np. sekwencji, warunkach i pętlach.","W obiektowości klasy mogą dziedziczyć zachowanie, a polimorfizm pozwala używać wspólnego interfejsu dla różnych implementacji.","Podejście proceduralne organizuje kod wokół procedur operujących na danych.","Podejście funkcyjne opiera się na funkcjach i kompozycji. Występuje w nim polimorfizm typów, ale dziedziczenie klas nie jest jego podstawą."],"EE:345":["Plan zarządzania opisuje kto, kiedy i co wykonuje. Nie definiuje reguł dostępu do danych.","Specyfikacja zabezpieczeń określa mechanizmy, np. uwierzytelnianie, autoryzację czy szyfrowanie.","Sam opis ról klienta i serwera nie wystarcza do ustalenia metod ochrony.","Projekt interfejsu definiuje interakcje i układ. O bezpieczeństwie danych decydują też reguły poza interfejsem."],"EE:346":["Listę rozwijaną najczęściej stosuje się do wyboru wartości. Da się ją użyć jako menu, ale pasek menu służy do tego bezpośrednio.","Pasek menu pokazuje dostępne sekcje lub grupy poleceń, między którymi użytkownik może przechodzić.","Pole tekstowe służy do wprowadzania danych, np. tekstu wyszukiwania.","Przyciski radiowe wybierają jedną opcję z grupy, np. wariant dostawy."],"EE:347":["Osobne wersje natywne również są możliwe, ale zwiększają koszt utrzymania wspólnego interfejsu. Mogą być właściwe przy innych wymaganiach.","W aplikacji webowej responsywny układ dostosowuje widok do ekranu i sposobu obsługi. Dla natywnych platform może być potrzebna też warstwa wieloplatformowa.","Wersja ograniczona do Windows nie obejmuje pozostałych platform.","Zgodność zależy również od logiki, dostępnych interfejsów systemowych i testów."],"EE:348":["Zazwyczaj dane lub usługi są skupione po stronie serwera. To typowy element modelu, choć serwer można też rozproszyć fizycznie.","Uruchamianie programu na kliencie nie definiuje modelu. Najważniejsze jest udostępnianie usługi przez serwer.","Właśnie rozróżnienie odbiorcy usługi i jej dostawcy opisuje ten model.","Żądania mogą być synchroniczne albo asynchroniczne."],"EE:349":["Losowe rozmieszczenie utrudnia znalezienie akcji i przewidywanie układu.","Czytelny tekst i przewidywalna hierarchia pomagają szybko odczytać treść i znaleźć potrzebne działanie.","Paleta sama nie przesądza o użyteczności. Liczą się m.in. kontrast oraz czytelne stany elementów.","Cofnięcie pomaga użytkownikowi bezpiecznie poprawić przypadkową akcję."],"EE:350":["Wybór struktury wpływa na koszt odczytu, wstawiania, wyszukiwania i zużycie pamięci. Trzeba dopasować go do najczęstszych operacji.","Język dostarcza różne implementacje, ale dobór struktury zaczyna się od potrzeb aplikacji.","Ograniczenia sprzętowe są istotne, jednak trzeba też znać rozmiary danych i typy operacji.","Struktury mają różne koszty, np. przeszukiwanie listy jest zwykle liniowe, a wyszukiwanie w mapie haszującej średnio stałe."],"EE:351":["Podział ról pozwala przypisać interfejs i żądania klientowi, a obsługę usługi serwerowi.","Serwer często centralnie obsługuje żądania i reguły biznesowe, dzięki czemu klienci korzystają z jednej usługi.","Klient może wykonywać część obliczeń, ale nawet wtedy serwer pełni odrębną rolę.","Tryb offline może korzystać z lokalnej kopii danych. Brak komunikacji z serwerem nie definiuje jednak architektury klient-serwer."],"EE:352":["Bez uzgodnionych wymagań trudniej określić granice odpowiedzialności i bezpiecznie planować zmiany.","Podział na moduły o jawnych interfejsach pozwala modyfikować funkcje bez przebudowy całej aplikacji.","Brak dokumentacji utrudnia ustalenie, od czego zależy zmieniany fragment.","Wygląd nie określa struktury i zależności między funkcjami."],"EE:353":["Wieloplatformowość może umożliwiać współdzielenie kodu, ale do działania interfejsu nadal potrzebne mogą być różne widoki lub gesty.","Widok dostosowany do rozmiaru ekranu, sterowania dotykiem czy klawiaturą poprawia użyteczność w danym środowisku.","Sam komplet funkcji nie gwarantuje, że będą wygodne w użyciu, jeśli układ nie pasuje do urządzenia.","Nadal trzeba sprawdzać działanie i czytelność interfejsu na docelowych urządzeniach."],"EE:354":["Odpowiednie mechanizmy, np. kontrola dostępu i szyfrowanie, ograniczają nieuprawniony odczyt lub modyfikację danych.","Prostszy formularz może ograniczyć zakres zbieranych informacji, ale nie zastępuje technicznej ochrony.","Bez testów trudniej wykryć błędy w zabezpieczeniach i w obsłudze danych.","Estetyka pomaga w obsłudze, jednak sama nie zabezpiecza dostępu do danych."],"EE:355":["Dokument przekłada oczekiwania na funkcje, ograniczenia i kryteria akceptacji, które zespół może wdrożyć i zweryfikować.","Rozmowa z deweloperami ułatwia ocenę wykonalności, ale wymagania i priorytety trzeba ustalić z klientem.","Makieta pomaga zrozumieć widok. Nie opisuje w pełni logiki, reguł bezpieczeństwa i kryteriów akceptacji.","Pominięcie wymagań technicznych pozostawia niejasne decyzje o integracji, wydajności i ochronie danych."],"EE:356":["Cel określa, jaki problem projekt ma rozwiązać i jaki efekt ma osiągnąć. Warto doprecyzować, po czym poznamy, że został osiągnięty.","Harmonogram określa kolejność prac i terminy. Wynika z celu projektu.","Dobór technologii opisuje sposób wykonania rozwiązania, przy już zdefiniowanym celu.","Pomiar postępów pozwala ocenić realizację celu, który trzeba wcześniej ustalić."],"EE:357":["Ten skrót obejmuje początek projektu, ustalenie wymagań, wykonanie i dostarczenie. Pełny cykl zwykle obejmuje też projektowanie, testowanie i utrzymanie.","Opis wymienia część działań, ale pomija m.in. analizę, główną implementację i przekazanie rozwiązania.","Analiza, implementacja i testy są ważne, lecz w tej liście brakuje planowania i wdrożenia.","Zaproponowana kolejność umieszcza implementację po testowaniu i aktualizacji. Nie obejmuje też analizy wymagań."],"EE:358":["Planowanie rozpisuje zakres, zasoby i terminy.","Analiza ustala potrzeby użytkownika i przekłada je na wymagania.","Implementacja zamienia wymagania na działający kod.","Testowanie sprawdza rozwiązanie względem już ustalonych wymagań."],"EE:359":["Umiejętności i doświadczenie pozwalają obsadzić role odpowiednimi osobami.","Dostępna technologia mówi o narzędziach i pomija kompetencje zespołu.","Z wymagań technicznych wynikają potrzebne role. Trzeba jeszcze ustalić, kto je obsadzi.","Budżet ogranicza koszty, a przydział zadań wymaga też znajomości kompetencji."],"EE:360":["Klasyczny waterfall przechodzi kolejno przez fazy projektu.","Zespół w kolejnych cyklach dostarcza użyteczne części produktu i dostosowuje plan do informacji zwrotnej.","Prototyp pomaga sprawdzić pomysł. Samo prototypowanie nie zakłada dostarczania kolejnych użytecznych części produktu.","Spirala również używa iteracji, ale jej wyróżnikiem jest analiza ryzyka w każdym cyklu."],"EE:361":["Scrum organizuje pracę w sprintach, żeby dostarczać przyrosty i zbierać informację zwrotną.","Limity zadań w toku pozwalają zauważyć zatory i ograniczyć liczbę nieukończonych zadań.","Waterfall porządkuje pracę w kolejnych fazach. Nie stosuje limitów zadań w toku jako podstawowej praktyki.","Prototyp służy do sprawdzania pomysłów, a tutaj chodzi o usprawnianie przepływu pracy."],"EE:362":["Diagram Gantta pokazuje zadania na osi czasu. Scrum opiera planowanie na backlogach.","Product backlog porządkuje możliwe zmiany w produkcie. Zespół wybiera z niego pracę na sprint.","Specyfikacja opisuje wymagania lub rozwiązanie techniczne, ale nie porządkuje pracy według priorytetów.","Lista osób pomaga ustalić obsadę ról. Nie opisuje pracy nad produktem."],"EE:363":["Same etapy nie pokazują, kiedy i przez kogo będą wykonywane.","Terminy i osoby są potrzebne, ale brakuje podziału na etapy oraz konkretne zadania.","Czas i budżet podają ograniczenia. Z takiego spisu nie wynika jeszcze kolejność zadań ani ich obsada.","Kompletny harmonogram wiąże etapy i zadania z terminami oraz zasobami."],"EE:364":["Model spiralny w kolejnych obiegach wraca do planów i ryzyk.","Model przyrostowy powtarza pracę projektową podczas dostarczania następnych części.","W klasycznym ujęciu faza się kończy, zanim rozpocznie się kolejna. Powrót do poprzedniego etapu wymagałby zmiany planu.","W Agile plan i wymagania są regularnie aktualizowane po sprawdzeniu rezultatów pracy."],"EE:365":["Podczas implementacji zespół realizuje zapisane wcześniej wymagania.","Testowanie sprawdza, czy rezultat spełnia opisane wymagania.","Analiza określa, co system ma robić i jakie ograniczenia ma spełniać, np. czas odpowiedzi.","Planowanie ustala ogólny zakres, terminy i zasoby. Szczegóły wymagań dopracowuje analiza."],"EE:366":["Pełny produkt przed oceną oznacza późną informację zwrotną. Prototyp można ocenić dużo wcześniej.","Prototyp pokazuje wybrane elementy rozwiązania, dzięki czemu użytkownik może je ocenić przed pełną implementacją.","Krótkie cykle występują w wielu podejściach. Cechą wyróżniającą tutaj jest stworzenie prototypu.","Kompletny harmonogram z góry kojarzy się z modelem sekwencyjnym. Prototyp może zmienić plan po konsultacjach."],"EE:367":["Scrum także wspiera przejrzystość, ale najczęściej rozpoznaje się go po sprintach i regularnej inspekcji.","Tablica pokazuje, jakie zadania oczekują, które są wykonywane i które zakończono. Limity pracy w toku pomagają zauważyć zatory.","Agile to szeroka grupa podejść. Nie narzuca żadnej konkretnej techniki wizualizacji.","Waterfall dzieli projekt na fazy. Tablica wizualizująca bieżący przepływ nie definiuje tego modelu."],"EE:368":["Sprint backlog dotyczy jednego sprintu. Obejmuje cel, wybrane elementy i plan pracy.","Product backlog to uporządkowana lista pracy potrzebnej do rozwoju całego produktu.","Diagram Gantta pokazuje terminy i zależności czasowe między zadaniami.","Harmonogram opisuje wykonanie zadań w czasie. Backlog może porządkować funkcjonalności jeszcze bez przypisania dat."],"EE:369":["Waterfall opiera się na kolejnych fazach. Późna zmiana może wymagać cofnięcia się do wcześniejszych ustaleń.","Kanban też pozwala zmieniać priorytety. Pytanie jest szerokie i nie podaje cechy, która jednoznacznie go wyklucza.","Po ocenie przyrostu można uporządkować backlog na nowo i wybrać inną pracę do następnego sprintu.","Model spiralny także może dostosowywać wymagania w kolejnych cyklach. Jego wyróżnikiem jest nacisk na ryzyko."],"EE:370":["Równoległe fazy nie pasują do klasycznego, sekwencyjnego przebiegu waterfall.","Regularne iteracyjne zmiany bardziej pasują do Agile i modeli iteracyjnych.","Przegląd rezultatu fazy jest możliwy, ale osobne systemowe testowanie po każdej fazie nie definiuje modelu.","Rezultat ukończonej fazy staje się wejściem dla fazy następnej."],"EE:371":["Planowanie może określić terminy i sposób testowania, ale moduły nie są wtedy gotowe do integracji.","Analiza identyfikuje wymagania i zależności. Nie wykonuje testów działającego systemu.","Podczas implementacji integruje się moduły i sprawdza ich współpracę. W modelach z osobną fazą testów testy integracyjne przypisuje się jej.","Wdrożenie udostępnia system w środowisku docelowym. Przeważnie podstawową integrację i jej testy wykonuje się wcześniej."],"EE:372":["Kompozyt pozwala obsługiwać pojedyncze elementy i grupy jako wspólną strukturę.","Metoda szablonowa ustala przebieg algorytmu, a nie interfejs do podsystemów.","Fasada udostępnia proste wejście do wielu operacji ukrytych w podsystemie.","Singleton ogranicza liczbę instancji klasy. Nie musi upraszczać komunikacji z podsystemem."],"EE:373":["Struktury drzewiaste obsługuje Kompozyt.","Klasa bazowa wyznacza kolejność algorytmu. Podklasy mogą dostarczyć implementacje wybranych kroków.","Jednorodna kolekcja to sposób przechowywania. Nie mówi, kto implementuje kroki algorytmu.","Wzorzec określa tok operacji. Zarządzanie instancjami to osobny problem."],"EE:374":["Kompozyt korzysta ze wspólnego interfejsu. Nie wymaga pojedynczej klasy zarządzającej całością.","Liście i grupy mają wspólny interfejs, więc np. metodę rysowania można wywołać na elemencie i całej grupie.","Ogólny interfejs komunikacji nie wyjaśnia, po co tak samo obsługiwać liście i ich grupy.","Zmienne zachowanie obiektu to zastosowanie m.in. Strategii lub Stanu."],"EE:375":["Metoda szablonowa to wzorzec behawioralny. Określa kolejność kroków algorytmu.","Fasada to wzorzec strukturalny. Udostępnia prosty interfejs do złożonego podsystemu.","Fabryka abstrakcyjna jest wzorcem kreacyjnym. Wytwarza rodziny powiązanych obiektów.","Obserwator to wzorzec behawioralny. Powiadamia subskrybentów o zmianach."],"EE:376":["Prawa majątkowe są ograniczone w czasie. Typowy termin to 70 lat od śmierci twórcy.","Prawa osobiste chronią więź twórcy z utworem, np. autorstwo. W prawie polskim ta ochrona nie ma terminu wygaśnięcia.","Prawa pokrewne, np. do fonogramu, mają własne ustawowe terminy ochrony.","Licencja określa zasady korzystania z utworu. Jest odrębna od autorskich praw osobistych."],"EE:377":["50 lat od publikacji nie jest zasadą dla praw majątkowych do zwykłego utworu o znanym autorze.","Co do zasady w UE okres wynosi 70 lat od śmierci autora. Dla niektórych utworów są odrębne reguły.","Podstawowego terminu nie liczy się od daty powstania utworu.","Bezterminowa jest w Polsce ochrona praw osobistych. Prawa majątkowe wygasają."],"EE:378":["Odpowiednie oświadczenie może być środkiem cywilnym zależnym od naruszenia. Przeprosiny w mediach nie są automatyczną karą.","Licencje open source pozostają dostępne. Naruszenie nie ustanawia powszechnego zakazu ich używania.","Przy niektórych naruszeniach ustawa przewiduje odpowiedzialność karną, np. grzywnę lub pozbawienie wolności.","Naruszenie może wpływać na konkretną licencję i jej warunki. Nie ma ogólnej zasady unieważniania każdej licencji."],"EE:379":["Znak jest dobrem niematerialnym, ale pytanie dotyczy szczegółowej kategorii prawa.","Znak towarowy podlega prawu własności przemysłowej, podobnie jak np. wzór przemysłowy.","Prawa majątkowe do utworu mogą obejmować np. projekt logo, ale ochrona znaku ma osobną podstawę.","Prawa pokrewne chronią np. wykonania artystyczne i fonogramy."],"EE:380":["Sama sprzedaż licencji nie przesądza o tym, czy wolno modyfikować i rozpowszechniać kod.","GNU GPL zezwala na modyfikację i dalszą dystrybucję przy zachowaniu warunków licencji, w tym obowiązków dotyczących kodu źródłowego.","Shareware zwykle reguluje próbne używanie programu. Dostęp do źródeł i prawo ich modyfikacji z niego nie wynika.","OEM opisuje model dystrybucji, często razem ze sprzętem. Nie daje samodzielnie praw do publikacji zmian."],"EE:381":["Tłumaczenie podczas działania może wykonywać kompilator JIT. Klucz porównuje klasyczną kompilację przed startem z interpretacją.","Kompilator AOT tłumaczy kod przed uruchomieniem programu. Może wytworzyć kod maszynowy lub pośredni.","Interpreter wykonuje instrukcje źródłowe lub pośrednie. Nie musi generować kodu maszynowego przed osobną kompilacją.","Samodzielny plik wykonywalny typowo pochodzi z kompilacji i linkowania."],"EE:382":["Tłumaczenie kodu należy do kompilatora.","Błędy składniowe sprawdza parser, zwykle część kompilatora lub interpretera.","Debugger pozwala ustawić punkt przerwania, zajrzeć do zmiennych i wykonać następną instrukcję.","Plik wykonywalny zazwyczaj powstaje po kompilacji i linkowaniu."],"EE:383":["Tłumaczenie w trakcie użycia kojarzy się z interpretacją lub JIT, a klucz dotyczy tradycyjnej kompilacji przed uruchomieniem.","W tradycyjnym procesie kompilacja wraz z linkowaniem mogą utworzyć plik wykonywalny. Sama kompilacja może też dać plik obiektowy albo kod pośredni.","Błąd logiczny w trakcie działania pomaga znaleźć debugger lub testy.","Wykonywanie po jednej instrukcji to funkcja debuggera."],"EE:384":["Bibliotekę można dołączyć statycznie albo ładować w czasie wykonania. Nie jest ograniczona do momentu kompilacji.","Biblioteka udostępnia jednostki kodu, np. funkcje i klasy, które program może wywoływać.","Niezależna aplikacja ma własny punkt wejścia. Biblioteka udostępnia interfejs innemu programowi.","Biblioteka może zawierać dane i stałe, ale jej definicja obejmuje kod do wielokrotnego użycia."],"EE:385":["Kod źródłowy jest materiałem wejściowym kompilatora.","W typowym procesie budowania programu kompilacja natywna i linkowanie razem dają plik wykonywalny.","Diagnostyka pojawia się przy błędach lub ostrzeżeniach. Nie jest głównym produktem poprawnej kompilacji.","To także prawidłowy wynik wielu kompilatorów, np. bytecode Javy. Pytanie zakłada wariant natywny i nie mówi tego wprost."],"EE:386":["Interpreter na bieżąco odczytuje i wykonuje instrukcje. Nie musi tłumaczyć każdej z nich na oddzielną instrukcję maszynową.","Samodzielny plik wykonywalny jest typowym rezultatem kompilacji i linkowania.","Analiza struktury kodu może być etapem wspólnym dla kompilatora i interpretera. Sama nie stanowi wykonania programu.","Tworzenie bibliotek jest osobnym procesem kompilacji i linkowania."],"EE:387":["Za tłumaczenie źródeł odpowiada kompilator albo interpreter, zależnie od środowiska.","Debugger pozwala zatrzymać program przy błędzie i sprawdzić stan zmiennych oraz stos wywołań.","Dokumentację można generować np. narzędziem Doxygen. Debugger może jedynie pomóc zrozumieć działanie programu.","Historię zmian utrzymuje system kontroli wersji, np. Git."],"EP:459":["Linker kopiuje potrzebne fragmenty biblioteki statycznej do pliku wykonywalnego. Kod współdzielony pozostaje w oddzielnym pliku ładowanym przy starcie lub później.","Istotą biblioteki współdzielonej jest to, że kilka procesów może korzystać z tego samego pliku, a system może współdzielić strony jego kodu.","Rozszerzenie jest tylko oznaczeniem formatu. Różni się sposób dołączania i moment ładowania kodu.","To odwrócenie mechanizmów. Bibliotekę statyczną dołącza linker, a bibliotekę współdzieloną ładuje system lub program."],"EE:389":["Napisanie pliku źródłowego poprzedza uruchomienie.","Kompilator tłumaczy kod. W typowym procesie nie odpowiada za wykonanie końcowej aplikacji.","Po uruchomieniu programu natywnego procesor wykonuje przetłumaczone instrukcje. Program interpretowany może mieć inny przebieg startu.","Kod pośredni powstaje podczas tłumaczenia, a pytanie dotyczy wykonania wyniku."],"EE:390":["Kompilator może uprościć lub zoptymalizować wynikowy kod bez zmiany jego zamierzonego działania.","Tłumaczenie na kod maszynowy jest celem klasycznej kompilacji natywnej.","Śledzenie faktycznego działania należy do debuggera, profilera lub innego narzędzia pomiarowego.","Kompilator analizuje składnię przed wytworzeniem kodu."],"EE:391":["Obserwowanie uruchomionego programu jest zadaniem debuggera lub profilera.","Kompilator tłumaczy kod na kod maszynowy albo pośredni. W klasycznym procesie natywnym wraz z linkerem może utworzyć plik wykonywalny.","Łączenie gotowego kodu oraz odwołań do bibliotek należy do linkera.","Historię wersji śledzi system kontroli wersji, np. Git."],"EE:392":["Interpreter wykonuje instrukcje kodu źródłowego lub pośredniego podczas działania. Nie musi za każdym razem wytwarzać kodu maszynowego.","Tworzenie samodzielnego pliku wykonywalnego jest typowe dla kompilacji natywnej i linkowania.","Łączenie bibliotek na etapie budowy to zadanie linkera. Sam interpreter może importować dostępne moduły.","Interpreter pozwala wykonać program. Optymalizacja wydajności produkcyjnej nie jest jego definicją."],"EE:393":["Na etapie budowy linker może zapisać zależność od biblioteki. Jej kod zostanie załadowany później.","Oddzielna biblioteka jest wczytywana przy uruchomieniu procesu lub na żądanie w trakcie jego działania.","Plik dynamiczny zawiera skompilowany kod i informacje potrzebne do ładowania.","Do pliku wykonywalnego kopiuje się kod bibliotek statycznych."],"EE:394":["Debugger jest opcjonalny dla obu sposobów wykonania.","W klasycznym porównaniu kompilacja AOT odbywa się przed uruchomieniem, a interpreter wykonuje instrukcje na bieżąco.","Programowanie obiektowe i proceduralne można zarówno kompilować, jak i interpretować.","Biblioteki dynamiczne oraz statyczne powstają w procesie budowy. Interpretacja nie wyznacza rodzaju biblioteki."],"EE:395":["Punkty przerwania i obserwacja zmiennych pomagają odtworzyć, co dochodzi do błędu podczas wykonania.","Kompilator najczęściej zgłasza problemy wykrywalne przed uruchomieniem, np. błędy typów.","Interpreter uruchamia instrukcje i może zgłosić wyjątek. Debugger pozwala jeszcze zatrzymać wykonanie i obejrzeć przyczynę.","Linker łączy skompilowane moduły i sprawdza ich odwołania. Nie śledzi pracy uruchomionej aplikacji."],"EE:396":["Komentarze można zachować przy dowolnym podziale kodu. Funkcje porządkują zachowanie programu.","Funkcję można wywołać z kilku miejsc i przetestować osobno, co ułatwia ponowne użycie i debugowanie.","Za budowę odpowiada kompilator albo skonfigurowane narzędzie budowania.","Funkcje pomagają ograniczyć wspólny stan, ale język nadal może pozwalać im na używanie zmiennych globalnych."],"EE:397":["Przepełnienie licznika wymaga odpowiedniej reprezentacji danych. Zastąpienie pętli nie zmienia zakresu liczb.","Rekurencja może uprościć zapis, gdy ten sam algorytm działa na mniejszych podproblemach, np. poddrzewach. Nie gwarantuje szybszego wykonania.","Wielowątkowość dotyczy wykonywania pracy równocześnie. Nie określa, jak najlepiej zapisać pojedynczy algorytm.","Wiek kompilatora nie uzasadnia wyboru rekurencji. Trzeba uwzględnić jej koszt, m.in. użycie stosu."],"EE:398":["Sortowanie bąbelkowe zwykle porównuje sąsiednie pary w zagnieżdżonych pętlach.","Wzór F(n) = F(n − 1) + F(n − 2) naturalnie prowadzi do rekurencji, choć prosty wariant wielokrotnie przelicza te same wartości.","Wyszukiwanie liniowe zwykle sprawdza kolejne elementy zwykłą pętlą.","Sortowanie przez wstawianie zwykle przesuwa elementy w pętli, powiększając uporządkowany fragment."],"EE:399":["Zasięg danych globalnych nie określa, kiedy wywołania się zatrzymają.","Przypadek bazowy kończy wywołania. Każdy krok rekurencyjny musi się do niego przybliżać.","Pętla może zastąpić całą implementację, ale nie naprawia warunku końca w istniejącej funkcji rekurencyjnej.","Debugger pozwala zobaczyć zbyt głęboki stos wywołań. Nie dodaje potrzebnego warunku."],"EE:400":["Wyszukiwanie binarne może zawężać zakres w pętli albo wywoływać się dla mniejszej połowy. To odpowiedź z klucza.","Sortowanie bąbelkowe także można zapisać w obu wersjach: po przejściu po tablicy rekurencyjnie sortować krótszy fragment. Pytanie ma co najmniej dwie odpowiedzi.","Opis nie precyzuje, jaki algorytm mapowania ma na myśli. Przypisanie wartości do klucza nie wymaga typowo rekurencji.","Wytwarzanie kolejnych wartości można zorganizować na wiele sposobów. Opis nie identyfikuje konkretnego algorytmu, który należy przekształcić."],"EE:401":["Nowe dane w bazie powstają przy jej modyfikacji, np. przez INSERT. Deklaracja dotyczy nazwy w kodzie.","Deklaracja wprowadza nazwę zmiennej i informację o jej typie. W niektórych językach typ jest wywnioskowany.","Nadanie wartości początkowej to inicjalizacja, która w niektórych językach może być częścią deklaracji.","Deklaracja nie jest ograniczona do pamięci na wyniki obliczeń. Przykładowo deklaracja extern w C++ może nie tworzyć obiektu."],"EE:402":["Słowo int oznacza typ całkowity, a liczba to nazwa zmiennej.","Słowo float oznacza typ zmiennoprzecinkowy.","Słowo char oznacza typ znakowy. Formalnie w C++ jest też typem całkowitym, ale zadanie wprost porównuje int z typem znakowym.","Słowo bool oznacza typ logiczny o wartościach true i false. Formalnie C++ zalicza go do typów całkowitych, ale klucz używa węższego znaczenia."],"EE:403":["Koniunkcja jest prawdziwa wtedy, gdy oba operandy są prawdziwe. Dla dwóch zer daje false mimo równych wartości.","Alternatywa jest prawdziwa, gdy któryś operand jest prawdziwy. Dwie różne wartości również mogą dać true.","Operator == porównuje wartości. Dla równych wartości, np. 3 i 3, zwraca true.","Operator != zwraca true dla różnych wartości."],"EE:404":["Definicja class Student tworzy własny typ złożony, nawet gdy ciało klasy jest puste.","bool to typ podstawowy. Zapis deklaruje zmienną, a nie odrębny typ.","int to typ podstawowy. Zapis tworzy zmienną i przypisuje jej wartość początkową.","float to typ podstawowy. Zapis inicjalizuje zmienną zmiennoprzecinkową."],"EE:405":["Wejście pobiera dane spoza programu, np. z klawiatury, pliku lub sieci.","Dodawanie funkcji zmienia kod, a wejście dostarcza dane uruchomionemu programowi.","Zmiana stanu wewnątrz programu nie musi dostarczać danych z zewnętrznego źródła.","Usuwanie błędów to debugowanie, niezależne od etapów wejścia i wyjścia."],"EE:406":["Przypisanie wykorzystuje pojedynczy znak = i zapisuje wartość.","Podwójne == porównuje wartości i zwraca wynik logiczny.","Operator ! zmienia wartość logiczną na przeciwną.","Operator ++ zwiększa wartość o jeden."],"EE:407":["== porównuje dwa obiekty pod względem równości. Sam nie sprawdza, czy jeden znajduje się wewnątrz listy.","Wyrażenie element in lista zwraca informację o tym, czy lista zawiera element.","is porównuje tożsamość dwóch obiektów. Nie przeszukuje listy.","and łączy warunki. Do sprawdzenia zawartości listy trzeba użyć operatora przynależności."],"EE:408":["if sprawdza warunek i wykonuje blok najwyżej raz przy każdym dojściu do niego.","while sprawdza warunek przed każdym przebiegiem i powtarza blok, dopóki warunek jest prawdziwy.","break kończy pętlę lub switch i nie powoduje powtórzenia.","switch wybiera przypadek na podstawie wartości. Sam z siebie nie wraca na początek."],"EE:409":["Nagłówek math.h pochodzi z biblioteki standardowej C. W Pythonie dostępny jest moduł math.","Moduł sys zawiera m.in. argumenty programu i informacje o interpreterze. Należy do biblioteki standardowej Pythona.","Nagłówek stdio.h pochodzi z C i zawiera funkcje wejścia oraz wyjścia.","vector to nagłówek biblioteki standardowej C++. Python ma m.in. wbudowany typ list."],"EE:410":["Operator logicznej alternatywy w C++ to ||. Może pominąć obliczenie drugiego operandu.","Operator bitowy OR daje 1 na pozycjach, na których co najmniej jeden operand ma 1.","Bitowy XOR zapisuje się ^. Daje 1 tam, gdzie bity są różne.","Przesunięcie bitowe w prawo zapisuje się >>."],"EE:411":["Polimorfizm pozwala używać wspólnego interfejsu dla obiektów o różnym zachowaniu.","Hermetyzacja organizuje stan i kontroluje dostęp do reprezentacji obiektu.","Klasa pochodna przejmuje składowe klasy bazowej według reguł języka. To klasy tworzą relację dziedziczenia.","Abstrakcja modeluje istotne cechy i operacje, pomijając zbędne szczegóły."],"EE:412":["Wykorzystanie klasy bazowej do budowy klasy pochodnej opisuje dziedziczenie.","Oznaczenie pola jako private pozwala np. wymusić zmianę stanu przez metodę, która sprawdzi jego poprawność.","Ta sama nazwa metod może wystąpić przy przeciążaniu lub przesłanianiu. Nie mówi, kto ma dostęp do danych.","Klasa abstrakcyjna może definiować wspólny kontrakt. Sama abstrakcyjność nie ogranicza dostępu do poszczególnych pól."],"EE:413":["Obiekt może mieć relacje z innymi obiektami, ale polimorfizm nie oznacza tworzenia go z wielu niezależnych klas naraz.","To samo wywołanie przez wspólny interfejs może uruchomić inną implementację zależnie od rzeczywistego typu obiektu.","Klasy i obiekty są podstawą modelu obiektowego. Nie opisują różnych zachowań pod wspólnym interfejsem.","Ukrywanie pól i kontrola dostępu to hermetyzacja."],"EE:414":["Pole przechowuje dane zadeklarowane w klasie. Pole instancyjne należy do obiektu, a pole statyczne do klasy.","Obiekt jest instancją klasy i może zawierać wiele pól.","Metoda wykonuje operację. Może odczytywać pole lub zapisywać jego wartość.","Konstruktor inicjalizuje obiekt i może ustalać początkowe wartości pól."],"EE:415":["Podział na funkcje i procedury jest podstawą programowania proceduralnego.","Relacyjna baza może być częścią aplikacji napisanej w dowolnym paradygmacie.","Klasy i obiekty modelują dane oraz zachowania, np. konto z saldem i operacją wpłaty.","Heurystyka jest techniką rozwiązywania problemów. Programowanie obiektowe dopuszcza dowolne algorytmy."],"EE:416":["Wartość lokalną deklaruje się w metodzie. Pole jest składową klasy poza zakresem pojedynczego wywołania.","Pole może być stałe lub statyczne, ale nie definiuje automatycznie globalnej stałej.","Pola takie jak saldo czy nazwa przechowują dane opisujące stan obiektu.","Operacje wykonują metody, często korzystając z danych zapisanych w polach."],"EE:417":["public pozwala na dostęp spoza klasy zgodnie z regułami języka.","private ogranicza zwykły dostęp do klasy deklarującej. Języki mogą przewidywać wyjątki, np. friend w C++.","protected zwykle daje dostęp także klasom pochodnym.","static określa przynależność do klasy zamiast instancji, a poziom dostępu ustala się osobno."],"EE:418":["Czynności przy końcu życia obiektu wykonuje destruktor, jeżeli język go przewiduje.","Konstruktor ustawia początkowy stan nowo powstającego obiektu, np. inicjalizuje jego pola.","Po zniszczeniu obiektu jego pola nie mogą być już zwyczajnie ustawiane.","Dodawanie metod jest zmianą definicji klasy. Konstruktor ustawia stan instancji."],"EE:419":["Nowy obiekt powstaje przy użyciu konstruktora.","Pola można inicjalizować w konstruktorze albo inicjalizatorze składowej.","Destruktor kończy życie obiektu i może zwolnić posiadane zasoby. W C++ zwalnianie samej pamięci jest odrębnym etapem.","Test jednostkowy sprawdza zachowanie kodu. Destruktor wykonuje czynności związane z końcem życia obiektu."],"EE:420":["Składowa statyczna jest związana z klasą. W przypadku pola instancje korzystają ze wspólnej wartości.","Dostęp do składowej ogranicza np. private. Metoda statyczna może mieć różny poziom widoczności.","Wywoływanie destruktora nie jest cechą składowej statycznej.","Zmienna lokalna należy do zakresu funkcji lub bloku, zamiast stanowić składową klasy."],"EE:421":["Metoda statyczna należy do klasy i wymaga wywołania.","Konstruktor kopiujący inicjalizuje nowy obiekt na podstawie istniejącego obiektu tej samej klasy.","Destruktor działa przy końcu życia obiektu.","Zaprzyjaźnienie przyznaje dostęp do składowych klasy, bez automatycznego kopiowania."],"EE:422":["Public umożliwia dostęp również spoza hierarchii klas.","Private ogranicza dostęp do wnętrza klasy i jej przyjaciół w C++.","Protected umożliwia dostęp klasie oraz jej klasom pochodnym.","Static określa powiązanie pola z klasą, nie jego widoczność."],"EE:423":["Tworzenie obiektu uruchamia konstruktor.","Deklaracja friend w C++ pozwala wskazanej funkcji korzystać z prywatnych i chronionych składowych klasy.","Dziedziczenie wielokrotne wynika z listy klas bazowych.","Funkcja zaprzyjaźniona może modyfikować prywatne pola przekazanego obiektu, jeśli nie jest on stały."],"EE:424":["Można zdefiniować klasę bez metod statycznych.","Przy tworzeniu obiektu inicjalizację zapewnia konstruktor, który w wielu przypadkach kompilator deklaruje niejawnie.","Funkcja zaprzyjaźniona zapewnia dostęp do składowych klasy i jest opcjonalna.","Inicjalizacja obiektu nie wymaga rozgałęzienia if."],"EE:425":["W C++ konstruktor nie deklaruje typu zwracanego.","Konstruktor ma nazwę klasy i inicjalizuje obiekt. W jego deklaracji pomija się typ wyniku.","Konstruktor służy do inicjalizacji obiektu.","Destruktor kończy życie obiektu, konstruktor działa przy jego tworzeniu."],"EE:426":["Public udostępnia składową kodowi spoza klasy.","Private ogranicza bezpośredni dostęp do klasy i jej przyjaciół.","Protected daje dostęp klasom pochodnym, lecz nie dowolnemu kodowi zewnętrznemu.","Static wiąże składową z klasą i nie określa uprawnień dostępu."],"EE:427":["Klasa pochodna korzysta ze składowych klasy bazowej bez ponownego ich definiowania. Prywatne składowe nadal podlegają ograniczeniom dostępu.","Friend w C++ nadaje określony dostęp. Nie ustanawia dziedziczenia między klasami.","Klasa pochodna może mieć własne konstruktory i destruktor.","Wielodziedziczenie zależy od języka. Sama klasa pochodna nie uzyskuje bezpośrednio dostępu do prywatnych pól baz."],"EE:428":["Jedno pole statyczne może przechowywać wspólną wartość, np. liczbę utworzonych obiektów.","Oddzielną wartość dla każdej instancji przechowuje pole instancyjne.","Klasa zaprzyjaźniona uzyskuje prawa dostępu. Statyczność nie nadaje tych uprawnień.","Wywoływanie destruktora nie jest zastosowaniem pola statycznego."],"EE:429":["private dotyczy widoczności. Zwykłe pole prywatne pozostaje częścią instancji.","Pole statyczne należy do klasy i według reguł języka może zostać zainicjowane przed utworzeniem jej instancji.","protected ustala dostęp także dla klas pochodnych. Nie powoduje wcześniejszej inicjalizacji pola.","public ustala dostępność pola, a nie moment jego inicjalizacji."],"EE:430":["Obiekty tworzy się przez konstruktor lub fabrykę. Przyjaźń nie zmienia mechanizmu tworzenia.","Deklaracja friend w C++ nadaje określonej funkcji prawo dostępu do prywatnych i chronionych składowych klasy.","Dostęp pozwala w razie potrzeby odczytać dane, ale funkcja nie ma obowiązku niczego kopiować.","Przyjaźń poszerza dostęp dla określonej funkcji. Zakres dostępu ogólnego wyznaczają modyfikatory."],"EE:431":["Konstruktor jest specjalną składową klasy. Można przenieść definicję poza jej ciało, ale nadal pozostaje składową.","Deklaracja friend może przyznać funkcji spoza klasy dostęp do jej prywatnych i chronionych składowych.","Metoda statyczna danej klasy także może używać prywatnych składowych, lecz nadal należy do klasy nawet przy definicji poza jej ciałem.","Destruktor jest specjalną składową kończącą życie obiektu. Nie jest funkcją zewnętrzną."],"EE:432":["Dziedziczenie ustanawia relację klasy pochodnej i bazowej. Przyjaźń nadaje uprawnienia bez dziedziczenia.","Własne modyfikatory dostępu klasy zaprzyjaźnionej nie muszą się zmieniać.","Jeśli pierwsza klasa wskaże drugą jako friend, składowe drugiej uzyskują dostęp do prywatnych i chronionych składowych pierwszej.","Klasa zaprzyjaźniona nadal może definiować metody statyczne."],"EE:433":["Metody są zadeklarowane w klasie. Sama statyczność nie pozwala dopisywać ich w czasie działania.","Pole statyczne współdzielą wszystkie obiekty danej klasy. Zmiana jego wartości jest widoczna przy każdym odczycie tego samego pola.","Dostęp ograniczają modyfikatory widoczności. Składowa statyczna może być publiczna.","Koniec życia obiektu wynika z reguł zarządzania pamięcią lub czasu życia. Statyczność składowej nie usuwa instancji."],"EE:434":["Pola są opcjonalne. W C++ poprawnym przykładem jest nawet class A {};.","Jeśli programista go nie deklaruje, kompilator może zadeklarować go niejawnie.","Własne metody też są opcjonalne, więc pytanie ma więcej niż jedną poprawną odpowiedź.","Słowo class można zastąpić przez struct. W C++ struct również definiuje klasę, z innym domyślnym dostępem."],"EE:435":["W C# klasa statyczna może zawierać dane i operacje w postaci składowych statycznych.","C# wymaga, aby członkowie klasy statycznej byli statyczni. Nie powstają jej instancje.","Klasa statyczna w C# nie może być klasą bazową dla klasy pochodnej.","Reguły zakończenia procesu dotyczą wielu typów danych. Cechą wyróżniającą jest brak instancji."],"EE:436":["Tworzenie obiektu bez źródła należy do zwykłego konstruktora, np. domyślnego.","Konstruktor kopiujący inicjalizuje nowy obiekt na podstawie innego obiektu, np. przez T(const T&). Własna implementacja decyduje o szczegółach kopiowania.","Źródłem może być zwykły obiekt tej samej klasy. Konstruktor kopiujący nie wymaga klasy pochodnej.","Kopiowanie zostawia poprzedni obiekt. Przenoszenie to oddzielny mechanizm i też nie niszczy automatycznie źródła."],"EE:437":["Zestaw niezależnych klas nie tworzy hierarchii dziedziczenia.","Klasy bazowe dostarczają wspólną część klasom pochodnym. Te mogą tworzyć dalsze poziomy hierarchii.","Taka sama widoczność składowych nie tworzy relacji między klasami.","Hierarchia opisuje relacje baz i klas pochodnych. Wielodziedziczenie może być dozwolone zależnie od języka."],"EE:438":["Dane właściwe tylko jednej klasie pochodnej powinny znajdować się blisko zachowania, które ich używa.","Wspólne pola można zdefiniować raz w bazie, żeby nie powtarzać ich w każdej klasie pochodnej.","Prywatność opisuje widoczność składowej, a dobór pól do bazy zależy od tego, co jest wspólne.","Statyczne użycie pola nie rozstrzyga, czy jest wspólne wszystkim klasom pochodnym."],"EE:439":["Klasa pochodna może dodawać własne metody i wyspecjalizować zachowanie.","Klasa pochodna przejmuje składowe bazy. Zasady dostępu nadal rozstrzygają, których może używać bezpośrednio.","Koniec życia instancji nie wynika z jej miejsca w hierarchii.","Klasa pochodna już stanowi część hierarchii i często może zostać bazą kolejnego typu."],"EE:440":["Klasa abstrakcyjna może zawierać metody z implementacją.","W C++ wystarczy, że klasa pozostawia co najmniej jedną metodę czysto wirtualną bez końcowego przesłonięcia. Może zawierać obok niej zwykłe metody.","Klasa abstrakcyjna nie musi dziedziczyć. Może być samodzielnie zdefiniowaną bazą.","To również prawidłowy opis. Klasy abstrakcyjnej nie można bezpośrednio utworzyć, ale można po niej dziedziczyć. Klucz wskazuje B."],"EE:441":["Metodę wirtualną można wywołać także spoza klasy, jeśli jest dostępna.","Klasa pochodna może przesłonić metodę. Wywołanie przez bazowy wskaźnik lub referencję wybierze wersję rzeczywistego typu obiektu.","Metoda wirtualna jest związana z instancją i może używać jej danych.","Wirtualność nie oznacza, że metoda musi być wywoływana w konstruktorze."],"EE:442":["class służy do deklarowania klasy. Nie istnieje osobne słowo kluczowe oznaczające bazę, więc klucz A jest uproszczeniem.","public może poprzedzać nazwę bazy w zapisie class D : public B. Wskazuje tryb dziedziczenia, a rzeczywistą bazą jest nazwa B.","virtual przy nazwie bazy oznacza szczególny wariant dziedziczenia wirtualnego. Nie jest konieczne przy każdej bazie.","base nie jest słowem kluczowym języka C++."],"EE:443":["Dodanie metody do bazy tylko ustala zachowanie bazowe.","Klasa pochodna dostarcza własną wersję odziedziczonej metody o zgodnej sygnaturze. W C++ przesłanianie dynamiczne dotyczy metody wirtualnej.","Zmiana widoczności mówi o dostępie. Nie tworzy sama nowej wersji zachowania.","Metodę przesłania się przez własną implementację w klasie pochodnej. Nie trzeba kopiować kodu."],"EE:444":["Klasa statyczna w C# nie daje instancji, ale nie może też być bazą.","Klasa abstrakcyjna może definiować wspólną bazę oraz operacje dla potomków. Bezpośrednio nie można jej utworzyć.","Pochodność nie przesądza, czy da się utworzyć instancję. Istnieją konkretne klasy pochodne.","Klasa finalna może mieć instancje, a jej kluczową cechą jest brak możliwości dziedziczenia."],"EE:445":["W typowym modelu każdy samochód jest pojazdem. Odwrócenie oznaczałoby, że każdy pojazd jest samochodem.","Relacja Samochód → Pojazd spełnia test „jest rodzajem”. Samochód może korzystać ze wspólnych cech pojazdów.","Samotna klasa bez bazy i potomków nie pokazuje przykładu dziedziczenia.","Brak powiązania między klasami nie realizuje hierarchii."],"EE:446":["Przy wywołaniu metody wirtualnej można ustalić jej implementację z rzeczywistego typu obiektu podczas wykonania.","Zwykłą metodę bazową można wywołać bez mechanizmu wirtualnego. Ten staje się ważny przy wyborze implementacji potomka.","Metoda wirtualna korzysta z instancji i może odczytywać jej niestatyczne pola.","O liczbie klas bazowych decydują reguły dziedziczenia języka. Metody wirtualne dotyczą wyboru implementacji."],"EE:447":["Kierunek jest odwrotny. To klasa pochodna dziedziczy po bazie.","Klasa bazowa dostarcza wspólną część typów pochodnych, np. pola pojazdu i metodę hamowania.","Baza może obejmować zwykłe metody. Wirtualność jest potrzebna tylko przy określonych modelach zachowania.","Bycie klasą bazową właśnie oznacza, że inna klasa po niej dziedziczy."],"EE:448":["try obejmuje kod mogący zgłosić wyjątek, a catch zajmuje się przechwyceniem zgodnego wyjątku.","throw zgłasza wyjątek, ale handle nie jest słowem kluczowym C++.","except kojarzy się z Pythonem, a finally z językami takimi jak Java. C++ stosuje catch.","raise służy do zgłaszania wyjątków np. w Pythonie, a w C++ robi to throw."],"EE:449":["throw może zgłosić nowy lub istniejący obiekt. Pusty zapis throw; ponownie zgłasza aktualny wyjątek.","throw przekazuje sterowanie do pasującego bloku catch. Może to być obsługa w wywołującej funkcji.","Samo throw nie oznacza końca procesu. Koniec następuje m.in. wtedy, gdy wyjątek pozostanie nieobsłużony.","Zasięg lokalnych zmiennych wynika z bloku otoczonego klamrami."],"EE:450":["Obsługa może znajdować się w bloku catch wyżej w stosie. Bez żadnego pasującego bloku program nie przejdzie dalej zwyczajnie.","Kompilator nie usuwa efektu poprawnie napisanej instrukcji throw dlatego, że obsługi nie widać obok.","Gdy w C++ nie znajdzie się żadna pasująca obsługa, wywoływane jest std::terminate.","Instrukcja throw już została wykonana. Brak obsługi nie powoduje jej automatycznego usunięcia."],"EE:451":["handle nie jest słowem kluczowym obsługi wyjątków w C++.","Blok try obejmuje chroniony kod, a catch przechwytuje wyjątek. W rzeczywistym C++ trzeba dodać np. catch (const std::exception& e) albo catch (...).","except to m.in. składnia Pythona. W C++ używa się catch.","C++ nie ma bloku finally. Zwalnianie zasobów często realizują destruktory obiektów."],"EE:452":["Błąd składniowy uniemożliwia poprawne wczytanie lub skompilowanie kodu, więc blok obsługi zwykle się nie uruchomi.","W wielu językach dzielenie całkowite przez zero zgłasza wyjątek czasu wykonania. C++ nie rzuca automatycznie wyjątku dla takiej operacji, więc trzeba samemu sprawdzić dzielnik.","Błąd kompilacji zatrzymuje budowę programu. Obsługa wyjątków działa podczas wykonania.","Niezgodność typów może zostać wykryta przy kompilacji. Wyjątkiem można obsługiwać konkretne błędy typów ujawnione dopiero podczas wykonania."],"EE:453":["Funkcja obsługi błędów może pomóc zareagować na błąd. Sama nie definiuje typu wyjątku.","Dziedziczenie po std::exception jest standardową konwencją. Własny typ można potem przechwycić także jako std::exception. Język dopuszcza też inne typy wyjątków.","Pusty blok catch może zignorować błąd, ale nie definiuje klasy wyjątku.","throw to instrukcja zgłaszająca istniejącą wartość wyjątku. Sama nie definiuje typu."],"EE:454":["Przeciążenie psychiczne zalicza się zwykle do zagrożeń psychospołecznych lub psychofizycznych.","Ultrafiolet jest promieniowaniem oddziałującym na skórę i oczy, więc stanowi czynnik fizyczny.","Relacje zespołowe mogą zwiększać stres. To czynnik psychospołeczny, a nie promieniowanie lub hałas.","Niedopasowanie stanowiska zwiększa obciążenie układu ruchu. Opis dotyczy ergonomii."],"EE:455":["Ostrość widzenia zależy m.in. od wzroku i warunków oświetlenia. Bezpośrednim skutkiem hałasu jest obciążenie słuchu.","Długi kontakt z hałasem może uszkadzać słuch i zwiększać zmęczenie.","Choroby skóry częściej wiążą się z czynnikami takimi jak drażniące substancje lub promieniowanie UV.","Hałas może pogarszać koncentrację, więc wzrost wydajności nie jest typowym skutkiem."],"EE:456":["Promieniowanie elektromagnetyczne to czynnik fizyczny.","Stres i monotonia obciążają uwagę oraz samopoczucie, więc zalicza się je do czynników psychofizycznych.","Zanieczyszczenie powietrza może oznaczać czynniki chemiczne lub biologiczne, zależnie od typu zanieczyszczenia.","Nadmiar światła i olśnienie są czynnikami fizycznymi związanymi z oświetleniem."],"EE:457":["Powtarzalna praca częściej obniża czujność i zaangażowanie, niż zwiększa motywację.","Monotonia utrudnia utrzymanie uwagi, przez co rośnie ryzyko przeoczenia błędu.","Powtarzalność zadań nie poprawia ogólnej kondycji. Nieruchoma pozycja może wręcz męczyć.","Monotonia może pogłębiać obciążenie psychiczne. Nie świadczy o większej odporności."],"EE:458":["Samo zachorowanie w trakcie zatrudnienia nie dowodzi związku z warunkami pracy.","W Polsce potrzebny jest związek z narażeniem zawodowym i obecność choroby w oficjalnym wykazie chorób zawodowych.","Długość zwolnienia nie określa, czy zachorowanie ma przyczynę zawodową.","Choroba zawodowa może wystąpić w różnych sektorach, jeśli występuje odpowiednie narażenie."],"EE:459":["Opóźnienie projektu bez urazu ani śmierci nie spełnia definicji.","Oprócz nagłości, związku z pracą i urazu lub śmierci definicja ustawowa wymaga także przyczyny zewnętrznej.","Awaria może wymagać pomocy technicznej bez powodowania uszczerbku na zdrowiu.","Udział osób trzecich może stanowić przyczynę zewnętrzną, lecz nadal potrzebne są pozostałe warunki."],"EE:460":["Zatyczki chronią słuch osoby, która je nosi. To ochrona indywidualna.","Ekran akustyczny ogranicza rozchodzenie się dźwięku w przestrzeni, chroniąc osoby w danej strefie.","Okulary chronią oczy pojedynczego użytkownika. To ochrona indywidualna.","Kask chroni głowę użytkownika. To ochrona indywidualna."],"EE:461":["Mata antypoślizgowa ma chronić przed poślizgnięciem i upadkiem.","Panele pochłaniają część dźwięku i ograniczają pogłos, szczególnie gdy źródła hałasu znajdują się w biurze.","Zamknięte okno może ograniczyć hałas uliczny, ale nie rozwiązuje problemu rozmów i odbić dźwięku w biurze.","Lampy wpływają na widoczność i olśnienie. Nie pochłaniają dźwięku."],"EE:462":["100 lx jest poniżej typowego poziomu potrzebnego do czytania i pisania przy biurku.","200 lx może wystarczyć do niektórych prostszych czynności, ale to za mało dla typowego obszaru pracy przy biurku.","Typowym minimum dla obszaru zadania przy pracy biurowej, np. czytania i pisania, jest 500 lx.","Niektóre bardziej wymagające zadania potrzebują mocniejszego oświetlenia. Pytanie dotyczy typowego minimum biurowego."],"EE:463":["Pomiary i przeglądy pomagają wykryć uszkodzenia izolacji lub zabezpieczeń. Wykryte usterki trzeba następnie usunąć.","Ergonomiczne fotele zmniejszają obciążenie mięśni i kręgosłupa.","Kontrola jakości powietrza może wykryć zagrożenia oddechowe, nie elektryczne.","Technologia ekranu nie zastępuje sprawnej instalacji i ochrony przeciwporażeniowej."],"EE:464":["Filtr ogranicza odbicia i olśnienie, co może zmniejszać zmęczenie oczu. Nie daje gwarancji ochrony przed trwałą wadą wzroku.","Słuchawki ograniczają docierający hałas. Nie usuwają odblasków na ekranie.","Komfort cieplny dotyczy całego stanowiska. Sama stabilna temperatura nie usuwa przeciążenia wzroku.","Podkładka ma wpływ na ułożenie rąk. Nie ogranicza odblasków."],"EE:465":["Regulacja fotela i biurka pozwala dostosować pozycję do wzrostu oraz zmniejszyć obciążenie kręgosłupa.","Właściwe ustawienie monitora także odciąża szyję. To jeden składnik szerszego dopasowania stanowiska.","Dobre oświetlenie poprawia widoczność. Nie zastępuje regulacji siedziska i wysokości blatu.","Cichsze pomieszczenie może poprawić koncentrację. Nie koryguje pozycji ciała."],"EE:466":["Sprawniejsze wykonywanie zadań samo w sobie nie jest objawem alarmowym.","Nagły ostry ból w klatce może mieć poważną przyczynę i wymaga pilnej oceny.","Sama potliwość w gorącym otoczeniu może wynikać z oddawania ciepła. Nagłe osłabienie lub splątanie zmienia ocenę sytuacji.","Chwilowy spadek nastroju sam w sobie nie wskazuje na stan nagły w opisywanym porównaniu."],"EE:467":["Sprawdzenie zagrożeń, np. ruchu drogowego lub prądu, pomaga podejść do osoby bez narażania siebie i innych.","RKO zależy od wyniku oceny reakcji i prawidłowego oddechu. Najpierw trzeba bezpiecznie dotrzeć do poszkodowanego.","Silne krwawienie wymaga pilnej reakcji, gdy tylko można udzielić bezpiecznej pomocy.","Pomoc należy wezwać szybko. Sprawdzenie bezpieczeństwa miejsca nadal jest pierwszym krokiem przy podejściu."],"EE:468":["Podtrzymanie pozycji poszkodowanego może być częścią pomocy. Nie usuwa zagrożeń z miejsca zdarzenia.","Rozpoznaj i usuń zagrożenie tylko wtedy, gdy możesz to zrobić bezpiecznie. W razie ryzyka odgradza się miejsce i wzywa służby.","Oświetlenie może pomóc dostrzec zagrożenia, ale samo ich nie eliminuje.","Opatrunek służy do zaopatrzenia rany. Nie zabezpiecza otoczenia."],"EE:469":["Przytomna osoba z urazem kończyny zwykle nie potrzebuje pozycji bezpiecznej tylko z powodu tego urazu.","Pozycja boczna pomaga chronić drogi oddechowe u nieprzytomnego, który oddycha prawidłowo. Dalej trzeba kontrolować oddech.","Brak prawidłowego oddechu jest wskazaniem do RKO oraz użycia AED, jeśli jest dostępne.","Przy silnym krwawieniu kluczowe jest jego tamowanie. O ułożeniu decyduje cała ocena stanu poszkodowanego."],"EE:470":["997 to numer kojarzony z policją. W zgłoszeniach medycznych wybierz 112 lub 999.","998 to numer kojarzony ze strażą pożarną. W zgłoszeniach medycznych wybierz 112 lub 999.","112 to ogólny numer alarmowy, przez który można wezwać zespół ratownictwa medycznego. Bezpośrednim numerem medycznym jest też 999.","113 nie jest numerem do wezwania pogotowia ratunkowego w Polsce."],"EE:471":["Przemywanie i suszenie nie zatrzymują silnego krwawienia. Tamowanie ma pierwszeństwo.","Najważniejszy jest bezpośredni, mocny nacisk na ranę. Utrzymuj ucisk i wezwij pomoc. Unoszenie kończyny nie zastępuje ucisku.","Bandaż bez ucisku zbyt słabo ogranicza krwawienie. Najpierw trzeba mocno uciskać ranę.","Przy silnym krwotoku czekanie zwiększa utratę krwi. Trzeba od razu tamować krwawienie."],"EE:472":["Nagły ucisk lub silny ból w klatce, który promieniuje do ręki, jest jednym z typowych objawów. Wymaga pilnej pomocy.","Ból po posiłku często ma przyczynę trawienną. Sam moment posiłku nie pozwala jednak wykluczyć problemu z sercem.","Gorączka i dreszcze częściej wskazują na zakażenie niż na typowy zawał.","Obniżony nastrój sam nie jest typowym nagłym objawem zawału."],"EE:473":["U dorosłego typowa sekwencja to 30 uciśnięć i 2 oddechy. Jeśli nie możesz wykonywać oddechów, prowadź ciągłe uciśnięcia i postępuj według wskazówek dyspozytora.","20 do 5 nie jest standardowym stosunkiem uciśnięć do oddechów u dorosłych.","Samo uciskanie jest możliwe, ale wykonuje się je w sposób ciągły. Nie kończy się po 10 uciśnięciach.","Same wdechy nie zapewniają krążenia krwi podczas typowego zatrzymania krążenia."],"EE:474":["PyCharm jest środowiskiem przeznaczonym głównie dla Pythona.","Visual Studio ma narzędzia Microsoftu do C# i .NET, w tym debugger i szablony projektów.","Eclipse kojarzy się głównie z Javą i udostępnia obsługę innych języków przez wtyczki.","NetBeans jest wykorzystywany m.in. do tworzenia aplikacji w Javie. Do natywnego rozwoju .NET typowym wyborem jest Visual Studio."],"ZST:529":["Zintegrowane narzędzia obejmują cały proces tworzenia programu, w tym debugowanie.","Silnik wykonuje pewne zadania programu, ale nie jest środowiskiem jego tworzenia.","Integrated Development Environment to zintegrowane środowisko programistyczne.","Edytor i debugger są częściami IDE, a nie rozwinięciem skrótu."],"EE:476":["Testowanie jest jednym z etapów, a RAD pomaga szybko przejść od pomysłu do działającego prototypu.","Gotowe komponenty i wizualne projektowanie ograniczają ilość ręcznie pisanego kodu.","Środowiska RAD mogą zawierać debugger. Przykładem jest Delphi.","RAD to podejście do tworzenia aplikacji, niezależne od używanego systemu."],"EE:477":["Kompilator może przygotować plik wykonywalny aplikacji desktopowej.","Debugger pozwala prześledzić wykonanie kodu i sprawdzić zawartość zmiennych.","Edytor może służyć do przygotowania ikon, grafik i innych zasobów.","Taką odpowiedź przewiduje klucz dla typowej aplikacji natywnej. Aplikacje desktopowe oparte na technologiach webowych mogą korzystać z przeglądarki do testów."],"EE:478":["Kod wpisuje się w edytorze.","Debugger umożliwia zatrzymanie programu, wykonanie jednej instrukcji naraz i sprawdzenie zmiennych, co pomaga znaleźć przyczynę błędu.","Plik wykonywalny zwykle powstaje w procesie kompilacji i łączenia.","Kompilacją zajmuje się kompilator. Debugger obserwuje wykonanie programu."],"EE:479":["Te trzy narzędzia pozwalają pisać, budować i badać działanie programu w jednym środowisku.","Przeglądarka może być przydatna przy tworzeniu aplikacji webowych, lecz zestaw pomija debugger.","Serwer WWW i kontrola wersji to przydatne integracje. Brakuje edytora i debuggera.","Takie narzędzia mogą wspierać pracę, ale zestaw nie zawiera podstawowych narzędzi do budowania i debugowania programu."],"EE:480":["System operacyjny udostępnia środowisko uruchomieniowe dla aplikacji.","Framework dostarcza gotowe elementy oraz strukturę, w której umieszcza się własny kod.","Edytor graficzny może być narzędziem frameworka, lecz sam nie wyznacza struktury programu.","Moduł bazy danych może być jedną z części frameworka."],"EE:481":["Qt jest kojarzony głównie z aplikacjami GUI w C++.","WPF pozwala budować okna dla Windows w .NET, zwykle z UI w XAML i logiką w C#.","Spring jest używany głównie do aplikacji serwerowych w Javie.","React służy głównie do tworzenia interfejsów webowych z komponentów JavaScript lub TypeScript."],"EE:482":["Node.js to środowisko uruchomieniowe JavaScript, używane m.in. po stronie serwera.","WPF to technologia desktopowa Windows, typowo łączona z C# i XAML.","Qt udostępnia dla C++ m.in. klasy okien, elementy interfejsu oraz mechanizm sygnałów i slotów.","Aplikacje Flutter pisze się przede wszystkim w języku Dart."],"EE:483":["Niskopoziomowy dostęp zapewniają zwykle interfejsy systemowe. Framework często ukrywa te szczegóły za własnym API.","Zarządzaniem wersjami aplikacji i jej zależności zajmują się odrębne narzędzia. Framework nie zarządza wersjami systemu operacyjnego.","Gotowe okna, przyciski i obsługa zdarzeń pozwalają skupić się na funkcjach aplikacji.","Dodatkowa warstwa może nawet zwiększać użycie pamięci. Wynik zależy od frameworka i aplikacji."],"EE:484":["Aplikacje przeglądarkowe typowo wykorzystują technologie takie jak React lub Angular.","Windows Presentation Foundation tworzy aplikacje okienkowe dla Windows z kontrolkami, zdarzeniami i wiązaniem danych.","Narzędziem do przetwarzania danych w Pythonie może być pandas.","WPF może wyświetlać dane z urządzeń, ale służy przede wszystkim do budowy interfejsu desktopowego."],"EE:485":["Django obsługuje aplikacje webowe, np. żądania HTTP i modele danych.","Qt ma kontrolki graficzne i mechanizm sygnałów oraz slotów do reagowania na zdarzenia.","TensorFlow służy przede wszystkim do obliczeń i modeli uczenia maszynowego.","Express obsługuje logikę serwera WWW w Node.js."],"EE:486":["Przycisk to kontrolka, która umożliwia użytkownikowi wywołanie działania, np. zapisania pliku.","HTML opisuje strony WWW. Może występować w aplikacji desktopowej osadzającej silnik przeglądarki.","REST opisuje sposób komunikacji z usługą. Użytkownik nie widzi API jako kontrolki.","Routing kieruje do właściwego widoku lub procedury obsługi."],"EE:487":["Dialog modalny blokuje interakcję z oknem nadrzędnym do zamknięcia. Przy niemodalnym można nadal pracować w oknie nadrzędnym.","Położenie przed innymi oknami nie decyduje o modalności. Liczy się blokowanie interakcji.","Ta odpowiedź odwraca znaczenie obu pojęć. To dialog niemodalny umożliwia dalszą interakcję.","Dialogi modalne są typowe w interfejsach graficznych, np. przy potwierdzaniu usunięcia pliku."],"EE:488":["HTML opisuje strukturę dokumentu. Jest językiem znaczników.","C++ jest szeroko stosowany w programach desktopowych, m.in. z biblioteką Qt.","PHP jest kojarzony głównie z aplikacjami webowymi po stronie serwera.","JavaScript też pozwala tworzyć aplikacje desktopowe, np. przez Electron. C++ to klasyczny wybór do aplikacji natywnych."],"EE:489":["XAML może wskazać funkcję obsługi zdarzenia, ale kod reakcji zwykle implementuje się osobno.","XAML pozwala deklaratywnie opisać okna, układ kontrolek, style i wiązania danych.","XAML opisuje UI. Optymalizacja wymaga pomiaru i zmiany wąskiego gardła aplikacji.","Dostęp do bazy danych realizują np. zapytania SQL i kod aplikacji."],"EE:490":["Pole wyboru jest samodzielną kontrolką. Pozycja menu może zachowywać się podobnie, jeśli jest zaznaczalna.","MenuItem reprezentuje pozycję menu lub wejście do podmenu.","ScrollBar służy do przewijania zawartości.","Canvas jest kontenerem do swobodnego rozmieszczania elementów."],"EE:491":["Miejsce zdefiniowania metody nie sprawi jeszcze, że wywoła ją kliknięcie.","Zdarzenie Click musi mieć podpiętą metodę, która wykona się po kliknięciu.","Okno modalne może zostać otwarte jako skutek kliknięcia, jeśli tak zaprogramowano jego obsługę.","W XAML można podpiąć obsługę atrybutem Click, ale można zrobić to też w kodzie."],"EE:492":["Qt pozwala reagować na kliknięcie, ruch myszy lub puszczenie przycisku.","NumPy przetwarza tablice i wykonuje obliczenia numeryczne.","Django obsługuje aplikacje webowe po stronie serwera.","TensorFlow służy przede wszystkim do pracy z modelami uczenia maszynowego."],"EE:493":["Xcode jest przeznaczony przede wszystkim do platform Apple.","Android Studio łączy m.in. Android SDK, Gradle, debugger i emulator w jednym IDE.","Visual Studio obsługuje tworzenie aplikacji wieloplatformowych, np. w .NET MAUI. Standardowe natywne narzędzie Androida to Android Studio.","PyCharm skupia się na Pythonie, a typowy stos natywny Androida korzysta z Kotlina lub Javy."],"EE:495":["Android Studio jest przeznaczone głównie do aplikacji na Androida.","VS Code może służyć jako edytor kodu. Natywny zestaw narzędzi do budowania i uruchamiania aplikacji iOS dostarcza Xcode.","Xcode udostępnia SDK, kompilator i symulator iOS.","Eclipse jest dobrze znany z narzędzi do Javy, podczas gdy natywne projekty na iOS korzystają z narzędzi Apple."],"EE:496":["Kompilator buduje aplikację, debugger śledzi jej wykonanie, a emulator uruchamia system telefonu w środowisku testowym.","Edytor i kontrola wersji pomagają w pracy, ale zestaw nie zawiera narzędzia symulującego telefon.","Ten zestaw kojarzy się bardziej z aplikacjami WWW i analizą danych.","Klient FTP przesyła pliki. Zestaw nie zapewnia budowania i uruchamiania aplikacji na wirtualnym urządzeniu."],"EE:497":["Genymotion udostępnia wirtualne urządzenia z Androidem do uruchamiania aplikacji.","TensorFlow obsługuje obliczenia i modele ML.","Postman wysyła żądania do API i sprawdza odpowiedzi.","NumPy pomaga wykonywać obliczenia na tablicach."],"EE:498":["Edytor układów pozwala układać kontrolki i podglądać widoki Androida oparte na XML.","Debugger PyCharm pomaga śledzić kod Pythona.","Narzędzie bazy danych zarządza schematami i danymi, podczas gdy układ interfejsu wymaga edytora UI.","Kompilator przetwarza kod Javy. Nie zapewnia wizualnego projektu układu kontrolek."],"EE:499":["Swift jest głównym wyborem przy natywnych aplikacjach na platformy Apple.","Java jest oficjalnie obsługiwana przez Android SDK. Kotlin jest również natywnie obsługiwany i obecnie preferowany przez Google.","Objective-C jest używany przede wszystkim na platformach Apple, zwłaszcza w starszych projektach.","Python może działać na Androidzie przez dodatkowe frameworki, lecz nie należy do podstawowego stosu Android SDK."],"ZST:554":["Swift to język używany do tworzenia natywnych aplikacji na iOS, np. ze SwiftUI.","Typowy stos Androida wykorzystuje Kotlin lub Javę. Swift był projektowany z myślą o platformach Apple.","Program w Swift może zapisywać dane, ale język służy do tworzenia całych aplikacji.","W Swift można pisać testy. Język służy też do implementacji interfejsu i logiki aplikacji."],"EE:501":["Przycisk może uruchomić przejście, ale sam służy do wywołania dowolnego działania.","ListView wyświetla listę. Przejście wymaga dopisania odpowiedniej obsługi kliknięcia.","Navigation Drawer jest wysuwanym menu, z którego użytkownik wybiera ekran lub sekcję.","Pasek narzędziowy może zawierać akcje nawigacyjne, ale jego ogólną funkcją jest udostępnianie tytułu i poleceń ekranu."],"EE:502":["SharedPreferences zapisuje lokalnie proste wartości klucz–wartość, np. wybrany motyw.","Rejestr systemowy jest charakterystyczny dla Windows, podczas gdy Android oferuje własne mechanizmy przechowywania.","Android udostępnia również zapisywanie lokalne, np. pliki albo SQLite.","Pamięć RAM przechowuje stan tymczasowy. Dane mogą przepaść po zakończeniu procesu."],"EE:503":["Monitor wymaga odczytywania danych systemowych i uwzględnienia ograniczeń platformy. Prostota zależy od zakresu.","Podstawowy zegar odczytuje czas systemowy i odświeża widok. Może działać bez bazy i serwera.","Analiza finansowa zwykle obejmuje przetwarzanie danych, reguły i prezentację wyników.","Zaawansowane zarządzanie projektami oznacza wiele ekranów, danych i reguł biznesowych."],"EE:504":["C++ współpracuje z niektórymi odmianami XAML, np. C++/WinRT, ale pytanie dotyczy typowego wyboru.","W Javie układ może być zapisany w innych odmianach XML, np. FXML lub XML Androida.","W WPF interfejs opisuje się w XAML, a zdarzenia i logikę zwykle implementuje w C#.","Objective-C jest typowy dla starszych aplikacji Apple, które korzystają z narzędzi takich jak UIKit."],"EE:505":["Wydajność pomaga spełniać oczekiwania użytkowników, ale sama nie wystarcza do dopuszczenia aplikacji do sklepu.","Publikacja wymaga spełnienia warunków sklepu, przygotowania podpisanej wersji i informacji o aplikacji.","Limit 10 MB nie jest wspólną zasadą sklepów mobilnych.","Sklepy dopuszczają także aplikacje wymagające internetu."],"EE:506":["Godzinę można odczytać z zegara systemowego przy każdym wyświetleniu.","Kontakty wymagają trwałego zapisu i wyszukiwania danych takich jak imiona i numery. Android może je udostępniać przez dostawcę kontaktów.","Aparat może zapisywać obrazy jako pliki. Baza bywa używana do indeksowania zdjęć, ale nie jest potrzebna do ich wykonania.","Prosty kalkulator może obliczać wynik w pamięci, bez zapisywania historii."],"EE:507":["Eclipse obsługuje Javę i może obsługiwać narzędzia do tworzenia aplikacji webowych.","Xcode jest przeznaczony głównie dla ekosystemu Apple.","Android Studio obsługuje Javę, lecz jego typowym celem są aplikacje na Androida.","PyCharm skupia się na Pythonie, np. projektach z Django."],"EE:509":["Git przechowuje historię zmian i może pomóc znaleźć zmianę, od której pojawił się błąd.","Chrome DevTools pozwala badać DOM, ruch sieciowy, błędy konsoli i wykonywanie JavaScript.","Postman nadaje się do sprawdzania API. Nie służy do inspekcji DOM i kodu działającego na stronie.","Blender służy do tworzenia grafiki i animacji 3D."],"EE:510":["Narzędzie graficzne może pomóc przygotować zasoby UI, podczas gdy kod wymaga odrębnych narzędzi.","Emulator pomaga sprawdzać działanie na urządzeniu mobilnym. Nie jest podstawą pracy nad każdą aplikacją WWW.","Edytor umożliwia pisanie kodu, debugger pomaga go prześledzić, a integracja z Git wspiera pracę na zmianach.","Obsługa bazy jest przydatna w części projektów, zależnie od zaplecza aplikacji."],"EE:511":["Postman umożliwia wysłanie żądania HTTP z wybranymi danymi i sprawdzenie statusu, nagłówków i odpowiedzi.","Blender służy do pracy z grafiką 3D.","Arkusz nadaje się do analizy zebranych danych. Nie jest typowym klientem do ręcznego testowania HTTP.","Node.js pozwala napisać własny klient lub test przez bibliotekę. Postman udostępnia gotowe narzędzia do tego celu."],"EE:512":["Android Studio jest ukierunkowany na aplikacje Android i typowe języki tego ekosystemu.","PyCharm obsługuje projekty Pythona, środowiska wirtualne i debugowanie. Wybrane edycje oferują integracje z Django.","Xcode jest przeznaczony dla projektów na platformy Apple.","Unity służy przede wszystkim do tworzenia gier i aplikacji interaktywnych, zwykle w C#."],"EE:513":["Django to framework Pythona dostarczający routing, widoki i warstwę obsługi danych.","Angular to framework frontendu oparty na TypeScript.","React buduje interfejs z komponentów JavaScript lub TypeScript.","ASP.NET Core należy do ekosystemu .NET, typowo z C#."],"EE:514":["Node.js uruchamia JavaScript poza przeglądarką. Nie definiuje modelu komponentów UI.","React opiera UI na komponentach, często funkcjach napisanych w JavaScript lub TypeScript z JSX.","Django tworzy warstwę webową głównie w Pythonie, a widoki mogą używać szablonów HTML.","ASP.NET Core jest frameworkiem .NET, najczęściej używanym z C#."],"EE:515":["Aplikacje mobilne mogą rozmawiać z usługą zbudowaną na Node.js. Samo środowisko jest przeznaczone do uruchamiania JavaScript poza przeglądarką.","Node.js jest środowiskiem uruchomieniowym. Obsługuje usługi serwerowe oraz asynchroniczne operacje, np. odczyt danych z sieci.","Do wizualnego UI przeglądarki wykorzystuje się narzędzia takie jak React lub Angular.","Można uruchamiać skrypty testowe na Node.js, ale testowanie API to jedno z wielu zastosowań uruchamiania JS."],"EE:516":["Angular standardowo wykorzystuje TypeScript do komponentów i ich zachowania.","Django używa Pythona po stronie serwera. Może zwracać strony używające TypeScript po stronie klienta.","ASP.NET Core służy do budowy aplikacji w .NET. TypeScript może pojawić się w odrębnym frontendzie.","jQuery może być używane w TypeScript dzięki definicjom typów, ale biblioteka nie narzuca struktury komponentów."],"EE:517":["jQuery może działać na stronie otwieranej w telefonie. Nie jest frameworkiem natywnych aplikacji mobilnych.","Selektory, np. $('.opcja'), wyszukują elementy, a metody takie jak .on() podpinają zdarzenia.","Standardowy cel jQuery to DOM dokumentu webowego. Natywne okna obsługują np. Qt i WPF.","jQuery może wysłać żądanie do API, ale strukturę bazy określa się po stronie serwera."],"EE:518":["Django należy do ekosystemu Pythona.","Angular buduje frontend przy pomocy TypeScript.","ASP.NET Core umożliwia pisanie m.in. API i aplikacji webowych w C#.","React służy do budowania UI z komponentów JavaScript lub TypeScript."],"EE:519":["Bootstrap dostarcza głównie style, układ i gotowe elementy UI.","Klucz wybiera Lodash jako bibliotekę pomocniczą JS. Jej główną funkcją są operacje na danych, a jQuery służy m.in. do manipulacji DOM. Żadna odpowiedź nie jest bezpośrednim odpowiednikiem jQuery.","TypeScript rozwija JavaScript o typowanie statyczne. Nie zastępuje metod jQuery.","Express jest frameworkiem HTTP działającym na serwerze w Node.js."],"EE:520":["JavaScript jest szeroko używany na serwerze przez Node.js, więc ranking zależy od przyjętej miary i okresu.","PHP powstał z myślą o aplikacjach webowych po stronie serwera i występuje m.in. w WordPressie. To odpowiedź oczekiwana przez klucz.","HTML opisuje strukturę dokumentu. Dynamiczny HTML może być generowany przez język serwerowy.","CSS opisuje wygląd gotowego dokumentu i nie realizuje logiki serwerowej."],"EE:521":["Stan po stronie serwera może być w sesji. Ciasteczko zwykle przechowuje tylko jej identyfikator.","Przeglądarka zachowuje małą wartość, np. identyfikator sesji lub preferencję, i zgodnie z jej zakresem dołącza ją do żądań.","Za dynamiczny interfejs odpowiadają skrypty, które mogą jedynie odczytywać dostępne ustawienia.","Baza może zapisywać dane niezależnie od ciasteczka. Samo ciasteczko zapisuje przeglądarka."],"EE:522":["Nagłówki przenoszą identyfikator lub token, ale sam stan trzeba jeszcze powiązać z użytkownikiem.","Serwer może przypisać stan do identyfikatora sesji przekazywanego, np. w cookie, i odczytać go przy następnym żądaniu.","Formularz zbiera dane, ale sam nie zachowuje informacji pomiędzy żądaniami.","Selektory CSS wskazują elementy do stylowania, bez zarządzania sesjami."],"EE:523":["Nagłówki należą do żądania HTTP i nie są elementem widocznym w samym formularzu.","W zwykłym formularzu użytkownik potrzebuje pola na identyfikator i sposobu na podanie hasła, np. pola typu password.","Element graficzny może być dodatkiem, np. logo. Uwierzytelnienie go nie wymaga.","Tabela może przechowywać konta, ale formularz może korzystać np. z zewnętrznego dostawcy tożsamości."],"EE:524":["HTTP służy zwykle do komunikacji między klientem a aplikacją webową.","Backend wysyła instrukcje SQL przez sterownik do relacyjnej bazy danych, by np. odczytać lub zapisać rekordy.","CSS odpowiada za prezentację strony.","JavaScript może korzystać ze sterownika bazy po stronie serwera. Zapytania do relacyjnej bazy wykonuje się wtedy za pomocą SQL."],"EE:525":["Sama baza użytkowników występuje w wielu aplikacjach, także w tych bez sprzedaży.","Koszyk gromadzi produkty, a proces zamówienia umożliwia finalizację zakupu.","Poczta może przesłać potwierdzenie zamówienia, lecz pozostaje funkcją pomocniczą.","Grafika 3D może prezentować produkt, ale nie obsługuje zakupu."],"EE:526":["Hasło nie powinno być zapisywane w ciasteczku. Typowym rozwiązaniem jest identyfikator sesji.","Język lub motyw to niewielkie wartości, które pozwalają odtworzyć preferencje przy następnej wizycie.","Technicznie małą wartość z bazy da się skopiować do cookie, lecz baza jest oddzielnym magazynem i zwykle nie kopiuje się jej w ten sposób.","Kod UI typowo dostarczają osobne pliki skryptów, podczas gdy cookie służy do niewielkich danych."],"EE:527":["Formularz pomaga przyjąć dane. Sam fakt jego wyświetlenia niczego nie zabezpiecza.","Logowanie ustala tożsamość użytkownika. Autoryzacja po stronie serwera sprawdza jego dostęp do zasobu.","CSS może ukryć element widoku, jednak nie ograniczy dostępu do danych lub operacji na serwerze.","Sposób renderowania nie zastępuje sprawdzania uprawnień przed zwróceniem treści lub wykonaniem akcji."],"EE:528":["Git śledzi zmiany w repozytorium i może pośrednio pomóc znaleźć zmianę wprowadzającą błąd.","Selenium steruje przeglądarką i sprawdza przepływy użytkownika, np. kliknięcie przycisku i zmianę widoku.","Photoshop edytuje grafikę.","WordPress to system zarządzania treścią, który sam może być przedmiotem testu."],"EE:529":["Dokumentacja wyjaśnia działanie kodu, ale sama nie potwierdza zgodności z wymaganiami.","Walidacja sprawdza, czy uzyskane działanie odpowiada założeniom lub wymaganiom.","Kompilacja wykrywa część błędów, np. składniowych, ale poprawnie skompilowany kod może zachowywać się niewłaściwie.","Publikacja udostępnia wersję aplikacji. Może następować po walidacji."],"EE:530":["Założenie bazy to część implementacji albo przygotowania środowiska testowego.","Test ujawnia niepoprawne zachowanie, a debugowanie pomaga ustalić jego przyczynę.","Tworzenie interfejsu jest implementacją. Test interfejsu sprawdza już przygotowane kontrolki.","Zbudowanie programu pozwala uruchomić testy, ale samo nie potwierdza poprawnego działania."],"EE:531":["Dokumentacja opisuje działanie programu.","Debugowanie polega na zlokalizowaniu przyczyny obserwowanego błędu i jej usunięciu.","Nowe funkcje powstają podczas rozbudowy programu, a debugowanie usuwa usterki.","Publikacja przenosi gotową wersję do użytkowników lub na serwer."],"EE:532":["Usunięcie nieużywanego kodu upraszcza program i może zmniejszyć rozmiar artefaktu. Zysk czasu wykonania zależy m.in. od kompilatora.","Sama liczba warunków nie daje przewagi. Dodatkowe warunki mogą spowolnić lub przyspieszyć kod zależnie od przypadku.","Komentarze pomagają czytelnikowi, ale nie skracają wykonywanych obliczeń.","Krótszy zakres życia zmiennej może pomóc zależnie od implementacji. Samo przeniesienie jej do lokalnego zakresu nie gwarantuje optymalizacji, więc pytanie dopuszcza szerszą interpretację."],"EE:533":["Selenium może uruchomić przeglądarkę, wykonać sekwencję kliknięć i sprawdzić wynik.","Postman również pozwala automatyzować testy API. Selenium jest oczekiwaną odpowiedzią, jeśli chodzi o interfejs w przeglądarce.","Blender służy do grafiki 3D.","Edytor może uruchamiać testy przez rozszerzenia lub terminal, podczas gdy Selenium dostarcza właściwy mechanizm sterowania przeglądarką."],"EE:534":["Działająca część programu nie dowodzi, że usterka jest nieszkodliwa. Trzeba ocenić i zarejestrować jej skutki.","Po poprawce ponownie uruchamia się przypadek, w którym wystąpił błąd, i sprawdza potencjalne regresje.","Zgłoszenie zwykle trafia do zespołu. Poinformowanie użytkownika nie zastępuje weryfikacji poprawki.","Usunięcie modułu może wyłączyć wymaganą funkcję. Naprawa powinna zachować oczekiwaną funkcjonalność."],"EE:535":["Optymalizacja zmienia sposób realizacji zadania, np. eliminuje powtarzane obliczenia bez zmiany wyniku.","Test jednostkowy sprawdza mały fragment programu. Może wykryć problem, ale nie usuwa go samodzielnie.","Budowa UI dodaje kontrolki i widoki. Samo ich dodanie nie gwarantuje lepszej wydajności.","Komentarze poprawiają czytelność, a czas wykonania zależy od wykonywanych instrukcji."],"EE:536":["Tryb debugowania ustawia się w narzędziu lub konfiguracji uruchomienia.","Komentarz opisuje intencję, założenie lub powód nietypowej decyzji w kodzie.","Zmienna powstaje przez deklarację w wykonywalnym kodzie.","Komentarz nie zmienia wykonywanego algorytmu."],"EE:537":["Lista wykrytych usterek należy przede wszystkim do raportu z testów lub systemu zgłoszeń.","Opis funkcji, klas i ważnych zmiennych ułatwia zrozumienie odpowiedzialności poszczególnych części kodu.","Plan promocji opisuje odbiorców i strategię produktu.","Konfigurację serwera zwykle opisuje dokumentacja wdrożeniowa."],"EE:538":["Szczegóły kodu są przydatne głównie w dokumentacji technicznej dla programistów.","Dokumentacja pomocy pozwala użytkownikowi wykonać konkretne zadanie, np. wyeksportować raport.","Zestaw przypadków i ich wyników należy do dokumentacji testów.","Plan dalszego rozwoju opisuje przyszłe funkcje, podczas gdy pomoc dotyczy korzystania z dostępnej wersji."],"EE:539":["Użytkownik powinien wiedzieć, jak zainstalować i skonfigurować program oraz wykonać typowe czynności.","Wewnętrzne tablice i struktury są ważne dla programisty, podczas gdy instrukcja koncentruje się na czynnościach użytkownika.","Plan wdrożenia opisuje przejście na produkcję, zwykle dla administratorów i zespołu technicznego.","Dobór edytora lub kompilatora przydaje się przy rozwijaniu aplikacji."],"EE:540":["Usterki zapisuje się w raportach z testów lub w systemie zgłoszeń.","Dokumentacja opisuje m.in. wymagania środowiska, instalację, konfigurację i uruchomienie aplikacji na produkcji.","Plan marketingowy dotyczy promocji i grupy docelowej.","Instrukcja użytkownika opisuje korzystanie z działającej aplikacji."],"EE:541":["Dokumentacja testów utrwala sposób wykonania testu, oczekiwania i rzeczywiste wyniki.","Plan wdrożenia ustala, jak uruchomić wersję na produkcji.","Optymalizacja dotyczy zmian wydajnościowych. Dopiero pomiary przed i po zmianie należą do wyników testu.","Parametry serwera można odnotować jako warunki testu, ale same nie opisują procedury ani wyników."],"EE:542":["Instrukcja może pomóc zainstalować aplikację przed pierwszym uruchomieniem.","Testy jednostkowe należą do dokumentacji testowej lub programistycznej. Użytkownik nie potrzebuje ich do obsługi programu.","Przykłady korzystania z funkcji to podstawowa część instrukcji użytkownika.","Wskazówki dotyczące typowych problemów pomagają samodzielnie korzystać z programu."],"EE:543":["Zarządzanie bazą jest zadaniem narzędzi administracyjnych. Dokumentacja może wskazać, jak skonfigurować połączenie z bazą.","Dokumentacja przekazuje administratorowi kroki instalacji, wymagania i konfigurację produkcji.","Wydajność mierzy się w testach, których wyniki trafiają do raportu.","Zadania śledzi się w systemie zgłoszeń. Kontrola wersji przechowuje historię zmian plików."],"EE:544":["Wydajność to wymaganie niefunkcjonalne. Poprawność zachowania względem wymagań sprawdzają testy funkcjonalne.","Testy funkcjonalne sprawdzają, co system robi. Niefunkcjonalne oceniają, jak działa, np. jak szybko reaguje.","Podział wynika z celu testu. Oba rodzaje mogą wykonywać testerzy lub automaty.","Każdą warstwę można ocenić funkcjonalnie i niefunkcjonalnie, np. sprawdzić wynik API i jego czas odpowiedzi."],"EE:545":["Sprawdzenie, czy poprawne dane dają dostęp, bada funkcję logowania.","Duże obciążenie pozwala zmierzyć właściwości takie jak czas odpowiedzi i liczba błędów.","Jeśli sprawdzasz akcję wykonywaną przez przycisk, testujesz funkcję.","Poprawne tworzenie konta i reakcje na błędne dane to wymagania funkcjonalne."],"EE:546":["Photoshop służy do obróbki grafiki. Może pomóc przygotować obrazek do zgłoszenia.","Jira pozwala zapisać usterkę, przypisać ją do osoby i śledzić jej stan.","Blender służy do grafiki i animacji 3D.","Git zapisuje zmiany w kodzie. Śledzenie zgłoszeń zależy od innych funkcji platformy, np. Issues w GitHubie."],"EE:547":["Testy obciążeniowe sprawdzają, jak system reaguje na równoczesne żądania lub dużą ilość danych.","W teście użyteczności obserwuje się, czy osoba potrafi znaleźć i wykonać daną czynność oraz gdzie napotyka trudności.","Test funkcjonalny sprawdza poprawność działania. Funkcja może działać zgodnie z wymaganiami i nadal być trudna do znalezienia.","Test zgodności porównuje system z określonym standardem, wymaganiem lub środowiskiem."],"EE:548":["Implementację opisują dokumenty techniczne. Scenariusz mówi, jak sprawdzić uzyskane działanie.","Warunki wstępne określają stan startowy. Kroki i oczekiwane wyniki pozwalają odtworzyć test i ocenić rezultat.","Dokumentacja może być punktem odniesienia, ale nie zastępuje instrukcji wykonania konkretnego testu.","Plan wdrożenia wskazuje, jak uruchomić wersję produkcyjną, a test opisuje sposób sprawdzenia konkretnego zachowania."],"EE:549":["Test funkcjonalny może sprawdzić, czy pojedyncze żądanie zwraca prawidłowy wynik.","Test obciążeniowy symuluje np. wielu użytkowników jednocześnie i mierzy, czy aplikacja zachowuje wymagane czasy i dostępność.","Test zgodności bada przestrzeganie wymagań, bez konieczności zadawania dużego obciążenia.","Testy bezpieczeństwa dotyczą właściwości zabezpieczeń, np. egzekwowania uprawnień."],"EE:550":["Pomiar czasu odpowiedzi jest typowy dla testów wydajności.","Testy interfejsu sprawdzają m.in. prezentację kontrolek i reakcje na działania użytkownika.","Badanie wymogów prawnych to test zgodności. Nie opisuje ogólnego celu testów UI.","Test może wskazać usterkę lub wąskie gardło, a kod poprawia się w osobnym kroku."],"EE:551":["Wydajność opisuje szybkość i wykorzystanie zasobów. Prototyp może jeszcze nie mieć rzeczywistego zaplecza.","Test interfejsu weryfikuje układ i interakcje, np. czy przycisk przenosi do odpowiedniego ekranu prototypu.","Zgodność dotyczy spełniania konkretnej normy lub wymagania.","Test obciążeniowy zwykle wymaga działającego systemu, na który można skierować ruch."],"EE:552":["Samo dodanie testów do IDE nie sprawia, że wykonują się samoczynnie.","Skrypty i narzędzia automatycznie wykonują kroki testu, porównują wynik i raportują niepowodzenie.","Testy mobilne mogą być ręczne lub automatyczne. Platforma nie rozstrzyga o metodzie.","Kompilacja tłumaczy kod i może go optymalizować. Nie zastępuje wykonania testów."],"EE:553":["IU może odnosić się do jednostki całkowitoliczbowej lub jednostki instrukcji. Operacje zmiennoprzecinkowe to domena FPU.","AU to ogólne określenie jednostki arytmetycznej. Skrót nie wskazuje na jej specjalizację w liczbach zmiennoprzecinkowych.","Floating-Point Unit wykonuje operacje zmiennoprzecinkowe, np. na wartościach float i double.","ALU w szkolnym podziale odpowiada głównie za arytmetykę całkowitą i logikę. FPU to precyzyjniejsza nazwa dla podanej funkcji."],"EE:554":["Konstruktor bez parametrów nie otrzymuje istniejącego obiektu, z którego mógłby kopiować stan.","Mieszkaniec(Mieszkaniec&) przyjmuje referencję do obiektu tej samej klasy. Typowy wariant C++ przyjmuje const Mieszkaniec&.","Dwa napisy służą do inicjalizacji wybranych pól. Nie przekazują całego obiektu.","Pięć wartości może zainicjalizować wszystkie pola, ale parametr nie jest referencją do obiektu Mieszkaniec."],"EE:555":["Pierwsze dwa warunki ograniczają x do 10–99. Reszta z dzielenia przez 4 musi wynosić zero.","Alternatywa x > 9 lub x < 100 jest prawdziwa dla każdej liczby całkowitej, a x / 4 oznacza iloraz.","Alternatywa przyjmuje każdą liczbę dwucyfrową i każdą wielokrotność 4. Przepuści np. 11 lub 100.","Zakres obejmuje wartości od 1, a iloraz równy zero dotyczy głównie małych wartości. Potrzebne są warunki zakresu i podzielności naraz."],"EE:556":["Przy takim samym początkowym a i bez przepełnienia a++ przypisze do b starą wartość, a ++a nową, o jeden większą.","Oba zapisy są poprawne składniowo, jeśli a dopuszcza inkrementację.","Dla początkowego a = 5 pierwszy zapis daje b = 5, a drugi b = 6.","Obie formy zwiększają a. Różnią się wartością zwracaną wyrażeniu przypisania."],"EE:557":["Przeciętny quicksort jest O(n log n), podczas gdy sortowanie bąbelkowe zwykle potrzebuje O(n²).","Niektóre algorytmy mogą być szybsze, np. zliczanie dla małego zakresu kluczy.","Klasyczny quicksort ma czas O(n²) w pesymistycznym przypadku, np. przy kolejnych skrajnych podziałach.","Element rozdzielający określa rozmiar podproblemów. Podziały zbliżone do połówek dają O(n log n), skrajnie nierówne mogą dać O(n²)."],"EE:558":["Angular tworzy jeden element p dla każdego tagu przez ngFor, a React robi to samo przez map. Wyjdą trzy paragrafy: tag1, tag2 i tag3.","Pętla powtarza całe p, więc tekst nie trafia do jednego wspólnego paragrafu.","W tablicy są trzy wartości. Kod nie wybiera pierwszej osobno.","Zapis {{tag}} w Angularze i {tag} w JSX wstawia wartość zmiennej, np. tag1, bez nawiasów."],"EE:559":["Android używa standardowych kwalifikatorów gęstości katalogów, a iOS oznaczeń skali zamiast dopisku PPI.","Użyj @2x i @3x w nazewnictwie iOS oraz np. drawable-hdpi, drawable-xhdpi i drawable-xxhdpi na Androidzie. W odpowiedzi źródłowej zapis -xhpi zawiera literówkę.","W iOS używa się @, a nazwy plików Androida nie kodują gęstości przez dopiski w rodzaju -32x32.","Katalogi z kwalifikatorami gęstości to mechanizm Androida. iOS rozróżnia warianty skali np. przez @2x i @3x lub katalog zasobów."],"EE:560":["Stos oddaje ostatnio dodany element jako pierwszy, więc nowy dokument wyprzedziłby starszy.","Sterta sprawdza się, gdy zadania mają priorytety. Tu decyduje ich kolejność dodawania.","LIFO odwraca kolejność przyjmowania, jak w stosie.","FIFO oddaje najpierw najstarsze zadanie. Nowe trafia na koniec kolejki."],"EE:561":["Wyświetlanie danych w przeglądarce jest zadaniem warstwy prezentacji, nawet jeżeli serwer przygotował te dane.","Obsługa kliknięć i innych zdarzeń kontrolek zwykle odbywa się w przeglądarce.","Sprawdzanie pól podczas pisania jest często realizowane w przeglądarce. Backend nadal powinien zweryfikować dane po wysłaniu.","Backend wykonuje zapytania do bazy i kontroluje dostęp do danych przed zwróceniem wyniku przeglądarce."],"EE:562":["Jeśli klasa C# nie definiuje konstruktora, kompilator może zapewnić konstruktor bezparametrowy.","Deklaracja i utworzenie obiektu przez new Dokument() są tu poprawne.","Na obrazie nie ma własnego konstruktora wymagającego argumentów.","Pole autor oznaczono jako protected. Kod poza klasą i jej pochodnymi nie uzyska do niego dostępu przez doc.autor."],"EE:563":["W typowej wersji wystarczy jeden warunek porównujący sąsiadów, używany wielokrotnie.","Tablica ma n pozycji. Odczyt n + 1 elementów wyszedłby poza jej granicę.","Liczba porównań zwykle rośnie proporcjonalnie do n². Stałe 2n kroków nie wystarczy do klasycznej realizacji.","Pętla zewnętrzna wykonuje kolejne przebiegi. Wewnętrzna porównuje pary sąsiadów, zwykle w coraz krótszym zakresie."],"EE:564":["Atrybut Click wskazuje metodę fun1 przypisaną do przycisku OK.","Utrata fokusu wymagałaby np. powiązania LostFocus, a pola opcji nie mają takiego powiązania na obrazie.","Inicjalizacja należy np. do konstruktora lub zdarzenia Loaded. Tutaj wywołanie następuje po kliknięciu.","Metoda przycisku może wykonać różne akcje, lecz fragment nie zawiera kodu usuwającego kontrolkę."],"EE:565":["Warunek z zerem wyznacza koniec napisu. Odjęcie 32 jest wykonywane dopiero po osobnym sprawdzeniu zakresu.","Znaki od 97 do 122 to małe litery ASCII a–z. Odjęcie 32 przesuwa je do zakresu A–Z.","Cyfry, znaki interpunkcyjne i pozostałe znaki poza podanym zakresem pozostają bez zmian.","Dla wielkich liter ASCII konwersja na małe wymagałaby dodania 32 po sprawdzeniu innego zakresu."],"EE:566":["Na obrazie Klasa1 znajduje się po symbolu dziedziczenia, więc jest klasą bazową.","Potomkiem jest Klasa2. Klasa1 wskazano jako jej przodka.","W każdym z przykładów po nazwie deklarowanej Klasa2 wskazano bazową Klasa1.","Pokazany fragment deklaruje Klasa2 jako pochodną. Nie wynika z niego, czy ma własne klasy pochodne."],"EE:567":["Test wydajnościowy mierzy np. czasy odpowiedzi lub przepustowość.","Test bezpieczeństwa bada np. kontrolę dostępu lub prawidłowe rozdzielenie uprawnień.","Test integracyjny wykrywa, czy moduły wymieniają dane w oczekiwanym formacie i prawidłowo reagują na siebie.","Test jednostkowy sprawdza mały fragment w izolacji. Połączenie modułów jest przedmiotem testu integracyjnego."],"EE:568":["Sekwencja odrębnych etapów przypomina kaskadę. Samo szacowanie ryzyka nie wprowadza krótkich iteracji.","W krótkich cyklach zespół realizuje i sprawdza kolejne części rozwiązania, a informacje zwrotne kształtują dalszy plan.","Ustalenie pełnego projektu z góry ogranicza możliwość zmiany wymagań na podstawie kolejnych przyrostów.","Testy mogą powstawać przed kodem w TDD, lecz nie trzeba z góry opracowywać testów całego projektu."],"EE:569":["Dziedziczenie łączy klasy, ale samo nie wyjaśnia wyboru wersji metody w czasie wykonania.","Przeciążenie rozróżnia funkcje na podstawie ich sygnatur, zwykle już podczas kompilacji.","Hermetyzacja chroni stan i ukrywa szczegóły implementacji klasy.","Funkcja wirtualna wywołana przez wskaźnik do klasy bazowej wybiera implementację według rzeczywistego typu obiektu."],"EE:570":["MVVM rozdziela role na widok, model i ViewModel. Liczba fizycznych plików nie jest istotą wzorca.","Widok zwykle deklaruje kontrolki. Korzysta z danych i poleceń udostępnianych przez ViewModel.","Widok odpowiada za prezentację, model za dane i reguły, a ViewModel przygotowuje stan i akcje dla widoku.","Interfejs to tylko warstwa View. Pozostałe warstwy odpowiadają za stan i zachowanie."],"EE:571":["throw zgłasza wyjątek, który następnie może zostać przechwycony.","Blok try otacza kod, w którym może wystąpić błąd.","finally zawiera kod wykonywany niezależnie od wystąpienia wyjątku, np. zwolnienie zasobu.","catch przechwytuje odpowiadający mu rodzaj wyjątku i zawiera reakcję programu."],"EE:572":["Emulator może być urządzeniem używanym podczas debugowania. Pokazane okno służy do zarządzania tymi urządzeniami.","Android Virtual Device Manager wyświetla urządzenia wirtualne oraz umożliwia ich utworzenie i uruchomienie.","Aplikację buduje Gradle przy użyciu odpowiednich narzędzi kompilacji. Pokazane okno konfiguruje urządzenia.","Rozmiar danych na dysku jest tu parametrem urządzenia. Okno zarządza całymi konfiguracjami emulatora."],"EE:573":["Widać pola imię, nazwisko i adres, dwa przyciski opcji Kobieta i Mężczyzna, listę ze strzałką oraz OK i Anuluj.","Kobieta i Mężczyzna mają okrągłe kontrolki wyboru, więc pełnią rolę opcji.","Imię, nazwisko i adres są wewnątrz pól edycyjnych. Dwa okrągłe elementy należą do grupy opcji.","Czwarty prostokąt ma strzałkę i jest listą rozwijaną. Widać trzy pola edycyjne."],"EE:574":["Dla d ≠ 0 pierwsza gałąź łączy dwa różne przypadki. Brak klamer powoduje też nieprawidłowe powiązanie else.","Warunek d >= 0 obejmuje również wartości dodatnie, podczas gdy jeden pierwiastek występuje tylko dla d == 0. Ostatni cout jest ponadto poza gałęzią.","Zapis d = 0 przypisuje zero i w C++ daje wynik warunku równoważny fałszowi. Porównanie ma postać d == 0.","Dla d < 0 kod wypisuje brak pierwiastków, dla d == 0 jeden, a pozostały przypadek d > 0 daje dwa."],"EE:575":["Konto Google lub Apple może służyć do logowania. Samo konto osobiste nie zastępuje dostępu deweloperskiego.","Apple używa dziś App Store Connect. Google Search Console służy do monitorowania witryn w wyszukiwarce, nie do publikowania aplikacji.","Google Analytics zbiera statystyki. Keynote służy do tworzenia prezentacji.","Google Play Console służy do publikacji w Google Play. Do publikacji aplikacji Apple używa się dziś App Store Connect, historycznie części iTunes Connect."],"EE:576":["Interpreter analizuje i wykonuje program w ramach tego samego procesu uruchomienia. Nie musi tworzyć osobnego pliku wykonywalnego.","Konsolidator łączy moduły i biblioteki oraz wiąże odwołania do symboli.","Kompilator tłumaczy kod na inną postać, np. kod maszynowy lub bajtowy. Wykonanie jest odrębnym etapem.","Debugger obserwuje lub kontroluje działanie programu, żeby pomóc znaleźć błędy."],"EE:577":["Dialog modalny może mieć kontrolki takie jak pola tekstowe i przyciski. Modalność dotyczy dostępu do innych okien.","Otrzymanie zdarzenia przez inne okno nie znosi modalności. Użytkownik zwykle musi najpierw zamknąć dialog.","Dialog nadal obsługuje własne zdarzenia, jednak blokuje dostęp użytkownika do okna nadrzędnego.","Modalność oznacza blokadę interakcji użytkownika z pozostałymi oknami. Dokładny zakres zależy od tego, czy dialog jest modalny dla okna, czy dla całej aplikacji."],"EE:578":["Deklaracja friend wewnątrz klasy przyznaje uprawnienie. Sama funkcja nie staje się metodą tej klasy.","Przyjaźń w C++ udostępnia także elementy protected.","W C++ zaprzyjaźniona może być także cała klasa lub szablon.","Funkcja friend może uzyskać dostęp do składowych private, nawet jeśli jest zdefiniowana poza klasą. Nagłówek ilustracji myli języki: chodzi o C++, nie C#."],"EE:579":["float może reprezentować liczby ułamkowe, podczas gdy unsigned sam oznacza unsigned int.","double jest zmiennoprzecinkowy, a char to typ znakowy zaliczany do całkowitych.","unsigned i long bez dalszych słów kluczowych oznaczają typy całkowite.","float i double przybliżają liczby rzeczywiste w zapisie zmiennoprzecinkowym, przy czym double ma zwykle większą precyzję."],"ZW:214":["Dzielenie jest zapisane jako a / b, więc to b jest mianownikiem. Zero w a nie przeszkadza, gdy b ≠ 0.","Tu potrzebna jest jednokrotna decyzja, czy wykonać dzielenie. Pętla nie naprawia błędnego przypisania.","b = 0 przypisuje liczbę i daje wynik typu int. W C# if wymaga bool, więc trzeba napisać b == 0.","Środowisko może zgłosić wyjątek przy dzieleniu przez zero, ale ten kod najpierw trzeba skompilować. Jawny warunek pozwala obsłużyć ten przypadek."],"EE:581":["Django udostępnia routing, widoki i warstwę dostępu do danych po stronie serwera. Korzysta z Pythona.","Xamarin służył do tworzenia aplikacji mobilnych w .NET.","React to przede wszystkim biblioteka interfejsu. Renderowanie po stronie serwera nie czyni z samego Reacta kompletnym zapleczem.","Angular odpowiada głównie za frontend i może pobierać dane z odrębnego API."],"EE:582":["Niebieskie strzałki pokazują dzielenie na fragmenty aż do pojedynczych elementów. Pomarańczowe przedstawiają scalanie w uporządkowane ciągi.","Sortowanie kubełkowe kierowałoby wartości do kubełków według zakresu. Tutaj tablicę dzieli się według położenia elementów.","Sortowanie przez wybieranie wyszukuje minimum z nieposortowanej części przy każdym przebiegu. Nie dzieli tablicy na podproblemy.","Algorytm bąbelkowy zamienia miejscami nieuporządkowanych sąsiadów. Na rysunku widać rekursywny podział i scalanie."],"EE:583":["Urzędowe dokumenty są wyłączone spod prawa autorskiego na podstawie art. 4 ustawy.","Autorskie prawa osobiste, np. autorstwo utworu, chronią więź twórcy z utworem i nie podlegają zrzeczeniu ani zbyciu. Art. 16.","Prawa majątkowe mogą zostać przeniesione i wygasają po upływie ustawowego okresu.","Proste informacje prasowe są wyłączone spod ochrony prawa autorskiego na podstawie art. 4 ustawy."],"EE:584":["Ekran ogranicza narażenie na hałas u wszystkich osób w chronionym obszarze.","Gaśnica służy do ochrony przeciwpożarowej otoczenia. Nie jest wyposażeniem osłaniającym ciało jednej osoby.","Barierka zabezpiecza przed upadkiem wszystkich znajdujących się w chronionej strefie.","Okulary osłaniają wzrok konkretnej osoby, więc są środkiem ochrony indywidualnej."],"EE:585":["Zmniejszenie liczby iteracji do 500 pozostawi połowę elementów bez przetworzenia.","Równoważna pętla while również wykona to samo obliczenie dla każdego elementu.","Math.Pow(4, 3) daje za każdym razem 64, więc można wyliczyć stałą raz. W C# Math.Pow zwraca double, a wynik przypisywany do int wymaga konwersji lub całkowitej stałej 64.","Ręczne zapisanie 1000 operacji pogorszyłoby czytelność. Można zachować pętlę i przenieść powtarzane obliczenie przed nią."],"EE:586":["W bloku Angular (click) wywołuje fun1 po kliknięciu OK. Klucz dotyczy tego fragmentu. Pokazany React generuje paragrafy i nie jest równoważny.","Styl przycisku jest wskazany przez class=\"btn\". fun1 to funkcja wywoływana przy kliknięciu.","Ilustracja nie pokazuje mechanizmu obsługi wyjątków ani awarii. Angular reaguje na kliknięcie, a React renderuje listę.","Kod Angulara wywołuje fun1 dopiero po kliknięciu. React w pokazanym bloku renderuje tagi bez wywoływania tej funkcji."],"EE:587":["Szablon może obsługiwać też typy nieliczbowe, o ile zapewniają operacje wymagane przez jego kod.","Szablon C++ jest konstrukcją do programowania generycznego. Szablon HTML to inne pojęcie.","Ten sam szablon klasy lub funkcji działa dla różnych typów przekazanych jako parametry, o ile spełniają jego wymagania.","Konkretna instancja ma wybrane typy, ale z tego samego szablonu powstają różne instancje."],"EE:588":["Liczba elementów to tbl.Length, czyli 5. Kod wykorzystuje ją jako dzielnik.","Pętla oblicza sumę 161, lecz ostatnia instrukcja dzieli ją przez 5.","Kod odczytuje po jednym elemencie na iterację. Jedno dzielenie następuje dopiero po pętli.","Po zsumowaniu 19, 34, 23, 54 i 31 program dzieli 161 przez 5. Wynik zmiennoprzecinkowy to 32,2."],"EE:589":["Sam WordPress zarządza treścią. Funkcje sklepu dostarcza np. dodatkowa wtyczka WooCommerce.","Librus Synergia obsługuje m.in. frekwencję i oceny w szkołach.","PrestaShop zarządza ofertą, koszykiem i zamówieniami sklepu internetowego.","ePUAP służy do komunikacji elektronicznej z administracją publiczną."],"EE:590":["JSX używa składni przypominającej znaczniki HTML w JavaScripcie. Ilustracja przedstawia dane, nie znaczniki.","XML grupuje dane w otwierających i zamykających znacznikach, takich jak <produkt>.","YAML często wykorzystuje wcięcia i myślniki. Pokazane cudzysłowy, klamry i nawiasy są charakterystyczne dla JSON, choć YAML może przyjąć podobną składnię przepływową.","Pokazano fragment struktury JSON: tablicę obiektów o kluczach w cudzysłowach. Pełny dokument z kluczem produkty potrzebowałby jeszcze zewnętrznych klamer."],"EE:591":["bool przechowuje wartości logiczne true i false.","decimal nie jest wbudowanym typem logicznym C++. Kojarzy się np. z typem liczbowym w C#.","std::byte reprezentuje bajt danych. Typ logiczny przechowuje dwie wartości o znaczeniu prawdy i fałszu.","char jest typem znakowym. Może być konwertowany w warunku, ale przechowuje więcej niż dwie wartości."],"EE:592":["Wartość 50 dB może występować w innych kryteriach akustycznych. Bez wskazania normy nie jest ogólną granicą pracy biurowej.","Źródła egzaminacyjne wskazują różnie. CIOP podaje 55 dB(A) dla wskazanych prac administracyjnych i projektowych według kryterium uciążliwości, a nie ogólną granicę 45 dB.","40 dB może dotyczyć określonej kategorii hałasu, np. od wyposażenia budynku. Wyniku nie da się przenieść bez podania rodzaju pomiaru.","CIOP wskazuje 55 dB(A) dla równoważnego poziomu dźwięku przy określonych pracach administracyjnych i projektowych. Pytanie nie wskazuje kryterium, więc pozostaje sporne."],"EE:593":["Asemblacja tłumaczy instrukcje asemblera na kod maszynowy.","Lustro to dosłowne skojarzenie z angielskim reflection, ale termin programistyczny to refleksja.","Instancjonowanie tworzy konkretny obiekt danej klasy. Refleksja umożliwia badanie jego typu.","Refleksja umożliwia odczyt informacji o typach, polach i metodach programu, np. podczas jego działania."],"EE:594":["Bajtowy typ bez znaku obejmuje co najmniej wartości 0–255.","Znakowość zwykłego char zależy od implementacji, więc pełny dodatni zakres 0–255 nie jest gwarantowany.","Może przechować każdą z tych wartości, ale obejmuje szerszy zakres i nie jest tu najmniejszym typem.","Może przechować 0–255, lecz obsługuje również liczby ujemne i ma znacznie szerszy zakres."],"EE:595":["Metoda abstrakcyjna deklaruje zachowanie, które zwykle implementuje klasa pochodna.","Getter odczytuje wartość pola.","Setter ustawia wartość pola i może wcześniej ją zweryfikować.","Wirtualność pozwala nadpisać metodę, niezależnie od tego, co metoda robi z polem."],"EE:596":["Typy proste, np. int, przechowują wartości bezpośrednio.","Delegat reprezentuje jedną lub więcej metod o zgodnej sygnaturze, które można później wywołać.","Pozycję w pliku obsługuje strumień, np. za pomocą metody Seek.","Po kolekcji porusza się enumerator, np. IEnumerator."],"EE:597":["Postman wysyła żądania HTTP i pozwala sprawdzać odpowiedzi oraz wykonywać testy API.","Podgląd interfejsu nie jest tu wskazanym narzędziem do wysyłania i sprawdzania żądań.","PuTTY służy głównie do połączeń terminalowych, np. SSH.","Ta nazwa nie wskazuje narzędzia do testowania REST API użytego w pytaniu."],"EE:598":["Właściwa funkcja to printf. Kolejno %s drukuje napis, %c znak, %d liczbę całkowitą ze znakiem i %f liczbę zmiennoprzecinkową.","%c i %s odwracają kolejność tekstu i znaku. %u jest bez znaku, a %x wypisuje zapis szesnastkowy.","%f na pierwszej pozycji oczekuje liczby, a %s na trzeciej napisu.","%d oczekuje liczby całkowitej, a nie napisu. %c na końcu formatuje znak."],"EE:599":["Enum tworzy własny typ wartości wyliczeniowych, ale pozostałe wymienione konstrukcje też definiują typy.","Klasa tworzy typ użytkownika, lecz jest tylko jednym z przykładów.","Struktura też definiuje typ użytkownika, ale nie jest jedyną taką konstrukcją.","Wszystkie trzy konstrukcje, enum, class i struct, pozwalają definiować typy."],"EE:600":["Wartość 1 jest logicznie prawdziwa. Operator ! ją neguje, a 5 jest już wartością prawdziwą po konwersji na bool.","Konwersja niezerowego int na bool i jego negacja mają określone działanie.","Niezerowe 5 jest konwertowane na true, a operator ! zwraca false.","Operator ! wykonuje negację logiczną. Nie odwraca bitów i nie daje wartości szesnastkowej 0xE."],"EE:601":["Quicksort dzieli dane względem pivota, a potem osobno sortuje każdą część.","Kruskal buduje drzewo rozpinające zachłannie, dodając kolejne najlżejsze krawędzie, które nie tworzą cyklu.","Dijkstra wybiera kolejny wierzchołek o najmniejszej znanej odległości, co jest strategią zachłanną.","Sortowanie przez wstawianie rozszerza posortowany fragment o jeden element, bez podziału na niezależne podproblemy."],"EE:602":["Równoległobok oznacza zwykle wejście lub wyjście danych.","Elipsa lub zaokrąglony kształt terminala oznacza początek albo koniec.","Trójkąt nie jest standardowym symbolem rozpoczęcia ani zakończenia.","Prostokąt oznacza operację, np. przypisanie lub obliczenie."],"EE:603":["Pseudokod może zapisać algorytm, ale nie jest jedyną poprawną formą.","Algorytm to ciąg kroków, który można zapisać pseudokodem, narysować lub opisać słownie.","Schemat blokowy obrazuje kroki i przepływ, lecz to tylko jedna z form.","Instrukcje zapisane słowami wystarczą, jeśli są jednoznaczne, ale są też inne formy."],"EE:604":["To górna granica liczby bezpośrednich klas bazowych w C# i Javie. Python dopuszcza ich więcej.","Python dopuszcza wiele klas bazowych przy zgodnej hierarchii, ale C# i Java dopuszczają najwyżej jedną.","Brak jawnej klasy bazowej da się zapisać, ale żaden z tych języków nie zakazuje dziedziczenia.","Dwie bezpośrednie klasy bazowe są możliwe w Pythonie, ale niemożliwe w C# i Javie."],"EE:605":["Obiekt otrzymuje potrzebną zależność w argumencie konstruktora, bez samodzielnego jej tworzenia.","Opis odpowiada wstrzykiwaniu zależności przez konstruktor.","Dziedziczenie oznacza relację podtypu, a tu konstruktor przyjmuje argument.","Odwrócenie zależności polega na zależności od abstrakcji. Wstrzyknięcie konstruktorem jest konkretnym sposobem przekazywania obiektu."],"EE:606":["Obie konstrukcje mogą opisywać kontrakt do zaimplementowania. Klasa abstrakcyjna może też posiadać stan obiektu i konstruktor.","Zwykła klasa zazwyczaj opisuje kompletną implementację i można tworzyć jej instancje.","Struktura jest typem wartościowym i może implementować interfejs.","Unia służy do reprezentowania alternatywnych danych współdzielących pamięć, a nie kontraktu metod."],"EE:607":["Rozszerzenie .sc nie jest standardem pliku z kodem C#.","Rozszerzenie .cc jest używane dla kodu źródłowego C++.","Kompilator i narzędzia .NET oczekują plików źródłowych C# z rozszerzeniem .cs.","Rozszerzenie .cp nie jest typowym rozszerzeniem C#."],"EE:608":["Tablica prostokątna lub jednowymiarowa tablica wartości to inne reprezentacje.","W tablicy postrzępionej wiersze mogą mieć różne długości, choć nie muszą.","Długość podtablicy nie musi być nieparzysta.","Tablica postrzępiona to tablica tablic, np. int[][], której podtablice mogą mieć różne długości."],"EE:609":["To fałszywe zdanie. Skrót nie przechowuje pełnej informacji o wejściu, a kryptograficzny skrót projektuje się tak, by znalezienie wejścia było trudne.","Wynik zastosowania funkcji to skrót, po angielsku hash.","Typowy algorytm skrótu zwraca stałą długość wyniku niezależnie od długości wejścia.","Z samego skrótu nie da się jednoznacznie odzyskać pierwotnych danych. Różne wejścia mogą dać ten sam wynik."],"EE:610":["Server nie tworzy ani nie wymaga jednej konkretnej implementacji Repository.","Diagram pokazuje konkretną relację. W konstruktorze Server otrzymuje Repository jako argument.","Repository jest interfejsem używanym przez Server, a nie klasą wywodzącą się z Server.","Server polega na interfejsie Repository. Można więc podstawić RepositoryImpl lub RepositoryMock."],"EE:611":["Git nie ma w tym poleceniu trybu --medium.","--hard ustawia HEAD, indeks i katalog roboczy na wskazany stan. Zmiany nie pozostają w stage.","--mixed zmienia HEAD i indeks, pozostawiając zmiany w katalogu roboczym jako niestage'owane.","--soft przesuwa HEAD bez zmiany indeksu i plików roboczych, więc różnice do docelowego commita zostają w stage."],"EE:612":["Sprawdzanie wyniku ma sens dopiero po przygotowaniu danych i wykonaniu operacji.","Ta kolejność zaczyna od asercji przed uzyskaniem wyniku i kończy przygotowaniem.","Operacja na starcie nie ma jeszcze przygotowanego stanu.","Arrange przygotowuje stan, Act wykonuje testowaną operację, a Assert sprawdza wynik."],"EE:613":["YAGNI odradza tworzenie funkcji, które jeszcze nie są potrzebne.","DRY oznacza Don't Repeat Yourself. Wiedza lub reguła powinna mieć jedno źródło.","SOLID grupuje pięć zasad projektowania obiektowego.","KISS zaleca możliwie proste rozwiązania, niezależnie od tego, czy występuje powtórzenie."],"EE:614":["Diagram klas pokazywałby klasy, ich pola, operacje i relacje. Tutaj widać aktorów oraz cele.","ERD przedstawia encje danych i relacje między nimi, nie aktorów systemu i ich interakcje.","Ludziki oznaczają aktorów, a owale, np. Serve page, reprezentują przypadki użycia.","Diagram aktywności przedstawiałby przepływ kroków i decyzje zamiast aktorów powiązanych z owalami."],"EP:336":["double to typ drugiego argumentu.","Delegat Func zwraca wartość. Do metody bez wyniku służy np. Action.","int jest typem pierwszego argumentu.","W Func<int, double, bool> ostatni parametr typu określa wynik, czyli bool."],"EE:616":["double ma większą precyzję od float, ale używa reprezentacji binarnej i nie zapisuje dokładnie wielu ułamków dziesiętnych.","dynamic odracza sprawdzanie typu do czasu wykonania. Nie definiuje reprezentacji liczbowej.","decimal pozwala dokładnie reprezentować wiele ułamków o skończonym rozwinięciu dziesiętnym, np. 0,1.","float to binarny typ zmiennoprzecinkowy o mniejszej precyzji od double."],"EE:617":["& oznacza m.in. bitową koniunkcję, niezwiązaną z dostępem przez indeks.","Deklaracja this[int i] pozwala czytać i zapisywać elementy składnią obiekt[i].","Nawiasy okrągłe wywołują metodę lub delegat. Indekser używa nawiasów kwadratowych.","Zapis (type) służy do jawnej konwersji, a nie dostępu do elementu."],"EE:618":["Git nie odczytuje z tej nazwy listy ignorowanych ścieżek.","Ustawienia Git mają inne pliki, a reguły ignorowania w repozytorium zapisuje się w .gitignore.","Prawidłowa nazwa zaczyna się od .git, po którym następuje ignore.",".gitignore zawiera wzorce ignorowanych ścieżek, stosowane do plików nieśledzonych."],"EE:619":["Najpierw pisze się nieprzechodzący test, potem minimum kodu, które sprawi, że test przejdzie, a na końcu poprawia strukturę kodu.","TDD reguluje kolejność pracy. Wzorzec projektowy opisuje strukturę rozwiązania powtarzalnego problemu.","Testy mogą pomagać dokumentować zachowanie, ale TDD wymaga napisania ich przed implementacją.","Pierwsza odpowiedź odpowiada cyklowi fail, pass, refactor widocznemu na obrazku."],"EE:620":["Pure nie występuje w rozwinięciu tego skrótu.","Super nie jest tu nazwą rodzaju strony ani aplikacji.","Simple oznacza prostą, a aplikacja jednostronicowa może być złożona.","Single-Page Application działa w obrębie jednego dokumentu, dynamicznie zmieniając widok."],"EE:621":["ORM odwzorowuje obiekty i relacje języka na dane w tabelach relacyjnych.","M oznacza Mapping, czyli odwzorowanie, a nie Macro.","R oznacza Relational, ponieważ chodzi o relacyjną bazę danych.","M oznacza Mapping. Chodzi o technikę mapowania obiektów na relacyjne dane."],"EE:622":["POST zleca przetworzenie danych i w typowym REST API często tworzy element kolekcji.","PUT zapisuje pełną reprezentację zasobu pod danym adresem. Do częściowych modyfikacji często stosuje się PATCH.","HEAD pobiera nagłówki takie jak dla GET, bez ciała odpowiedzi.","GET pobiera reprezentację zasobu bez modyfikowania jej na żądanie klienta."],"EE:623":["JSON jest najczęstszy w REST API, ale REST nie wymaga jednego formatu. To klucz przyjęty w zadaniu.","JWT jest formatem tokenu, używanym np. do przenoszenia oświadczeń o tożsamości.","XML też może być formatem w REST API. Zadanie zakłada popularniejszy JSON, więc jego sformułowanie jest nieprecyzyjne.","REST może stosować HTML jako reprezentację, ale do typowej wymiany danych między programami w zadaniu chodzi o JSON."],"EE:624":["Przy XSS treść pochodząca od użytkownika może zostać zinterpretowana przez przeglądarkę jako skrypt strony.","Hijacking oznacza przejęcie np. sesji. Pytanie opisuje sposób dostarczenia skryptu do strony.","SQL Injection dotyczy zapytań do bazy danych. Nie jest nazwą wstrzykiwania skryptu wykonywanego w przeglądarce.","Data poisoning polega na zanieczyszczaniu danych, np. zbioru uczącego, a nie na wstrzykiwaniu skryptu do strony."],"EE:625":["Substancje drażniące lub toksyczne mogą stanowić zagrożenia chemiczne.","Klucz jest błędny. Drobnoustroje i inne czynniki biologiczne mogą stanowić zagrożenie zawodowe.","Hałas, drgania czy promieniowanie należą do zagrożeń fizycznych.","Stres i nadmierne obciążenie pracą mogą stanowić zagrożenia psychofizyczne."],"EE:626":["Najpierw ustala się potrzeby, potem projektuje i implementuje rozwiązanie, sprawdza jego działanie i wdraża.","Lista pomija analizę wymagań, implementację i testowanie. Wdrożenie samo nie tworzy aplikacji.","Analiza potrzeb powinna dostarczyć podstaw do projektowania przed implementacją i wdrożeniem.","Brakuje zaimplementowania aplikacji, która ma zostać przetestowana i wdrożona."],"EE:627":["Przechowywanie danych jest domeną bazy danych lub innego magazynu.","Statyczne strony HTML może udostępniać serwer WWW bez wykonywania logiki aplikacji.","Serwer aplikacyjny wykonuje logikę biznesową i obsługuje żądania aplikacji.","Renderowanie grafiki interfejsu zwykle odbywa się w przeglądarce lub innym kliencie."],"EE:628":["M to model opisujący dane lub logikę domeny, a nie dowolny moduł.","Model odpowiada za dane i logikę dziedzinową, widok prezentuje wynik, a kontroler koordynuje obsługę wejścia.","V i C oznaczają View i Controller.","Wersja i komponent nie są nazwami ról w MVC."],"EE:629":["Dijkstra wyznacza najkrótsze ścieżki od jednego źródła, gdy wagi krawędzi są nieujemne.","Kruskal wyznacza minimalne drzewo rozpinające. Minimalizuje sumę krawędzi drzewa, a nie drogę między wierzchołkami.","Floyd–Warshall też rozwiązuje problem najkrótszych ścieżek, ale dla wszystkich par. Bez doprecyzowania pytanie ma dwie trafne odpowiedzi.","Prim buduje minimalne drzewo rozpinające, a nie zbiór najkrótszych dróg."],"EE:630":["Znormalizowane tabele połączone relacjami to klasyczny model relacyjny.","Bazy NoSQL często przechowują np. zagnieżdżone dokumenty ze skopiowanymi danymi. Inne stosują także modele grafowe lub klucz–wartość.","NoSQL może przechowywać liczby, zagnieżdżone struktury oraz inne typy danych zależnie od silnika.","Niektóre bazy są dokumentowe i używają formatu podobnego do JSON, ale pozostałe stosują inne modele."],"EE:631":["Modularyzacja rozdziela kod na części. Enkapsulacja kontroluje dostęp do wnętrza danej części.","Klasa udostępnia publiczny sposób użycia, zachowując prywatny stan i implementację.","Przenoszenie cech klasy bazowej do pochodnej opisuje dziedziczenie.","Interfejs wyznacza kontrakt. Ukrywanie sposobu realizacji kontraktu to osobna zasada."],"PE:48":["Obie abstrakcyjne metody mają wymagane sygnatury i działające obliczenia: a razy b oraz 2a plus 2b.","Zaimplementowano tylko Pole(). Konkretna klasa nadal nie spełnia kontraktu Obwod().","Nazwy LiczPole() i LiczObwod() są inne, więc nowe metody niczego nie nadpisują w klasie Figura.","Metoda abstrakcyjna Pole() nie może mieć tu ciała. Zmienione LiczObwod() również nie implementuje Obwod()."],"PE:62":["Debugger śledziłby wykonanie i wartości zmiennych, zamiast budować widok.","Kreator kodu Java generowałby zapis w Javie. W tym zadaniu projektant zapisuje układ w XAML.","Wizualny projektant GUI zamienia rozmieszczenie kontrolek i ich właściwości na deklaracje XAML.","Kompilator przetwarza gotowy zapis. Tutaj narzędzie tworzy zapis układu na podstawie elementów rozkładanych wizualnie."],"PE:86":["Kod Java służy np. do logiki kontrolek. Projektant generuje w tym przykładzie opis układu XML.","Samo umieszczenie przycisku tworzy jego deklarację w układzie. Kod reakcji na kliknięcie jest osobnym krokiem.","Projektant zapisuje typy, właściwości i położenie kontrolek w deklaratywnym XML-u.","Reakcję na dotyk trzeba obsłużyć w logice aplikacji. Projektant układu tworzy widok."],"PE:133":["Gdy main wywołuje sprawdz przed jej definicją, wcześniejszy prototyp daje kompilatorowi wymaganą deklarację.","Warunek if może użyć wyniku bool bez porównania z true. Dopisanie porównania nie deklaruje funkcji.","Pętla for może mieć pojedynczą instrukcję jako ciało bez klamer. Brak wcześniejszej deklaracji pozostanie.","sprawdz jest wywoływaną funkcją, więc trzeba zadeklarować jej sygnaturę, a nie osobną zmienną."],"PE:202":["Projekty wieloplatformowe mogą obsługiwać trzy platformy, ale w pokazanej konfiguracji nie ma celu Windows UWP.","Pokazany projekt ma dwa cele mobilne, Android i iOS.","Pomija widoczny cel Android i dodaje Windows UWP, którego projekt nie wskazuje.","Pomija widoczny cel iOS i uwzględnia niepokazany Windows UWP."],"PE:275":["Predicate<T> reprezentuje metodę przyjmującą argument i zwracającą bool.","Func reprezentuje wywoływalną metodę zwracającą wynik.","Task reprezentuje operację asynchroniczną i jej stan. Można na niego czekać, ale sam Task nie jest typem delegata.","Action reprezentuje wywoływalną metodę niewracającą wyniku."],"PE:418":["Java zwykle jest kompilowana do bajtkodu maszyny wirtualnej.","C++ zazwyczaj wymaga skompilowania do kodu maszynowego przed uruchomieniem.","C# jest zwykle kompilowany do kodu IL, a potem obsługiwany przez środowisko .NET.","Python uruchamia plik źródłowy bez osobnej ręcznej kompilacji. CPython może wewnętrznie przetwarzać go do bajtkodu."],"PE:419":["RelativeLayout określa pozycje względem rodzica lub innych elementów.","AbsoluteLayout pozwala podać współrzędne położenia. Można używać wartości bezwzględnych zależnie od wybranych ustawień.","FlexLayout porządkuje elementy w elastycznym układzie względem osi i dostępnej przestrzeni.","StackLayout układa kontrolki jedna po drugiej wzdłuż jednej osi."],"PE:420":["Prototyp GUI służy do sprawdzania wyglądu i interakcji przed zaimplementowaniem całej aplikacji.","Projektowanie to szerszy proces. Utworzenie działającej atrapy interfejsu nazywamy konkretnie prototypowaniem.","Testowanie sprawdza gotowy fragment lub prototyp. Polecenie pyta, jak nazwać jego utworzenie.","Analiza identyfikuje potrzeby i wymagania, a nie tworzy atrapę interfejsu."],"PE:421":["Umieszczenie metody dopiero w klasach poziomu III powiela implementacje i nie wymusza jej w klasach poziomu II.","Dwie istniejące klasy mogą mieć metodę, ale nowa klasa dziedzicząca po Samochód nie musi jej wtedy definiować.","Deklaracja dopiero na poziomie II nie narzuca kontraktu nowej klasie wywodzącej się bezpośrednio z Samochód.","Abstrakcyjna metoda w Samochód ustanawia kontrakt dla konkretnych klas potomnych, a Osobowy i Ciężarowy mogą implementować ją inaczej."],"PE:422":["Oryginalny tekst piosenki może podlegać ochronie jako utwór słowny.","Krótkie opowiadanie może być twórczym utworem. Ochrona nie zależy od długości.","Prawo autorskie nie obejmuje samych pojęć matematycznych. Oryginalny sposób ich przedstawienia może być chroniony.","Twórcza treść artykułu może podlegać ochronie, nawet gdy użyte idee lub odkrycia same w sobie nie podlegają."],"PE:423":["Do devDependencies dodaje się pakiet opcją --save-dev, a skrót to -D.","Za inicjalizację pliku package.json odpowiada npm init. Instalacja pakietu nie zastępuje inicjalizacji projektu.","npm install bootstrap --save instaluje pakiet w node_modules i standardowo zapisuje go w dependencies. W poleceniu użyj dwóch zwykłych minusów.",".npmrc to konfiguracja npm. Instalacja pakietu nie wymaga zmiany tego pliku."],"PE:424":["Po czterech iteracjach a ma 31, nie 30. Pętla wykona się jeszcze raz, bo b wynosi wtedy 7.","Kolejne wartości a to 3, 7, 15, 31 i 63. Licznik b rośnie od 3 do 8 i zatrzymuje pętlę po piątym wykonaniu.","To stan po czterech iteracjach. Warunek b < 8 jest wtedy jeszcze prawdziwy.","Piąta iteracja po a = 31 daje 31 × 2 + 1 = 63, nie 62."],"PE:425":["W typowym silnie typowanym języku liczby nie porównuje się bezpośrednio z literałem false.","Napis \"false\" jest wartością tekstową, a false to literał logiczny.","Struktura danych nie jest sama wartością logiczną. Jej pole mogłoby mieć taki typ.","false ma typ logiczny. Ten typ przyjmuje również wartość true."],"PE:426":["Menedżer pokazuje pakiety SDK i ich stan, a nie instalator środowiska RAD.","Widoczne narzędzie aktualizuje pakiet Android Emulator. Urządzenie wirtualne uruchamia się z poziomu menedżera urządzeń.","Zakładka Tools pokazuje narzędzia SDK, ich wersje i dostępność aktualizacji.","Menedżer dotyczy Android SDK. Nie instaluje pakietów do tworzenia aplikacji dla iOS."],"PE:427":["Wybór skrajnego elementu z części nieposortowanej to idea sortowania przez wybieranie.","Bierze się następny element i wstawia w odpowiednie miejsce już posortowanego fragmentu.","Rekurencyjne dzielenie zbioru stosują np. sortowanie przez scalanie i quicksort.","Wielokrotne porównywanie sąsiadów i zamiana miejsc charakteryzują sortowanie bąbelkowe."],"PE:428":["Stack układa elementy wzdłuż jednej osi, bez naturalnego podziału na tygodnie i dni.","Grid modeluje siatkę wierszy i kolumn. Dzień dostaje komórkę wynikającą z tygodnia i dnia tygodnia.","Flex może zawijać elementy, ale dla stałych kolumn i wierszy wygodniej przypisać im komórki Grid.","W układzie Absolute trzeba ręcznie wyliczać współrzędne każdej komórki."],"PE:429":["Złożoność O(log n) rośnie wolniej od liniowej O(n). Typowym przykładem jest wyszukiwanie binarne.","O(n+m) złożoność co najmniej liniowa względem n przy nieujemnym m.","To złożoność liniowa, taka sama klasa wzrostu jak w wyszukiwaniu liniowym.","Złożoność kwadratowa rośnie szybciej od liniowej."],"PE:430":["Pod napisem i przełącznikiem widać zdjęcie. To ImageView, a nie kompaktowy element akcji typu Chip.","Widać pole tekstowe, przełącznik z suwakiem, obraz oraz gwiazdki oceny.","ToggleButton to przycisk dwustanowy. Na ekranie jest przełącznik Switch z przesuwanym uchwytem.","Gwiazdki stanowią RatingBar. SeekBar miałby tor z przesuwanym uchwytem."],"PE:431":["Source jest zapisane jako tekst wewnątrz przycisku. Nie tworzy elementu Image.","Button nie ma atrybutu Src ładującego obraz jako jego treść.","Img nie jest tu typem kontrolki XAML, a zapis znacznika jest niepoprawny.","Button otrzymuje jako zawartość element Image. Atrybut Source wskazuje plik grafika.jpg."],"PE:432":["Test jednostkowy sprawdza mały fragment w izolacji, bez konieczności łączenia modułów.","Testy interfejsu mogą sprawdzać interakcję z ekranem, ale pytanie dotyczy współpracy modułów.","Testy wdrożeniowe badają np. działanie w docelowym środowisku po instalacji.","Testy integracyjne sprawdzają, czy osobno przetestowane moduły poprawnie wymieniają dane i współpracują."],"PE:433":["Angular należy do front-endu, ale Django najczęściej obsługuje warstwę serwerową.","React.js służy do budowy widoku, a ASP.NET typowo obsługuje warstwę serwerową.","Spring i Node.js są typowymi technologiami serwerowymi w tym zestawieniu.","Angular i React.js budują interfejs użytkownika działający po stronie przeglądarki."],"PE:434":["Pola zadeklarowane w klasie przechowują dane składające się na stan każdej instancji.","Kwalifikator dostępu określa, skąd można używać składowej, a nie jakie dane zawiera obiekt.","Metody opisują operacje i zachowanie. Mogą korzystać z pól.","Zmienne to szersze pojęcie obejmujące np. wartości lokalne w metodzie. Tutaj chodzi o składowe klasy."],"PE:435":["Oba te pola są oznaczone private, więc kod w programie głównym nie ma do nich bezpośredniego dostępu.","liczba2 jest oznaczone protected, więc zwykły kod poza klasą nie może go odczytać bezpośrednio.","nazwa i liczba widnieją w sekcji public, dostępnej z kodu programu głównego.","liczba2 jest protected, a nazwa2 i czyDodatnia są private."],"PE:436":["Sam obraz nie zastępuje dostępu do informacji z dźwięku. Dla różnych osób przydają się np. napisy i transkrypcje.","Ograniczanie kompatybilności nie rozwiązuje problemów osób z niepełnosprawnościami.","Ciemny tekst na jasnym żółtym może zapewnić wysoki kontrast, jeśli zachowano właściwe zestawienie barw.","Dopasowanie do marki nie zapewnia czytelnego kontrastu ani obsługi technologii wspomagających."],"PE:437":["Klasa z metodą bez implementacji nie może być bezpośrednio instancjonowana.","Klasa deklarująca metodę abstrakcyjną jest abstrakcyjna, więc instancję tworzy się dopiero na podstawie konkretnej implementacji.","Klasa abstrakcyjna może definiować pola i przechowywać stan.","Możliwość dziedziczenia pozwala klasom pochodnym implementować abstrakcyjną metodę."],"PE:438":["NWW wymaga zwykle co najmniej dwóch liczb. Tutaj mnożone są kolejno malejące argumenty od n do 1.","Kod stosuje mnożenie, a nie dodawanie.","Wywołanie dla 5 zwraca 5 × 4 × 3 × 2 × 1, czyli 120.","Fibonacci wymaga sumy dwóch wcześniejszych wyrazów. Tutaj jest jedno wywołanie rekurencyjne."],"PE:439":["Angular odwołuje się do f bez zadeklarowania tej referencji w formularzu. W React właściwość zdarzenia nazywa się onSubmit.","Angular wywołuje metodę na zdarzeniu ngSubmit i przekazuje referencję f. React przekazuje funkcję jako onSubmit.","W Angularze potrzebne jest wiązanie zdarzenia. W React this jest obiektem, a nie funkcją obsługi.","W Angularze dla ngForm używa się ngSubmit. W React zapis zatwierdz() wywołuje funkcję w trakcie renderowania."],"PE:440":["Tablica int[] i indeks int są odpowiednie dla tego problemu.","Warunek jest fałszywy od razu, więc pętla nie dochodzi nawet do pierwszego wykonania.","Inicjalizator tworzy prawidłową tablicę z siedmioma liczbami.","Początkowo i wynosi 0, więc i > 7 jest fałszywe. Poprawną granicą byłoby i < tablica.Length."],"PE:441":["ListBox zwykle pokazuje listę od razu. Nie jest to kontrolka otwierana strzałką.","ComboBox rozwija listę i pozwala wybrać jedną pozycję.","ViewBox skaluje zawartość, zamiast udostępniać listę wyboru.","CheckBox ustawia lub usuwa pojedyncze zaznaczenie. Nie rozwija zestawu opcji."],"PE:442":["Rozmowa opóźnia zahamowanie silnego krwawienia.","Odkażanie rany nie tamuje krwawienia i w tej sytuacji nie jest pierwszą czynnością.","Bezpośredni ucisk ogranicza utratę krwi. Opatrunek uciskowy pomaga ten ucisk utrzymać.","Luźne osłonięcie rany nie zapewnia wystarczającego ucisku."],"PE:443":["Hashtable wyszukuje po kluczach. Tutaj klucze mają typ String, a nie kolejne indeksy całkowite.","Państwo jest kluczem, a stolica wartością. Nie ma dodatkowego indeksu liczbowego.","Pierwszy parametr String oznacza typ klucza. Nazwa państwa, np. Poland, wskazuje odpowiadającą stolicę.","Typy w nawiasach opisują klucze i wartości. Cały obiekt nie jest jednym napisem."],"PE:444":["Test wdrożeniowy sprawdza poprawność działania po instalacji w docelowym środowisku.","Test skalowalności bada zachowanie przy zwiększaniu obciążenia lub zasobów.","Testy użyteczności pokazują, na czym użytkownicy się blokują, np. wykonując ścieżkę zakupową.","Test jednostkowy sprawdza fragment kodu w izolacji. Nie wyjaśni, czy użytkownik rozumie nawigację."],"PE:445":["Ruch kursora wywołuje MouseMove.","Naciśnięcie bocznego przycisku jest zdarzeniem przycisku, nie obrotu rolki.","Wciśnięcie lewego lub prawego przycisku wywołuje zdarzenie naciśnięcia, np. MouseDown.","MouseWheel odpowiada obrotowi kółka przewijania."],"PE:446":["Destruktor może zwalniać zasoby, ale nie zawsze sam zwalnia pamięć zajmowaną przez obiekt.","Wywołanie jest związane z niszczeniem obiektu, a nie dowolnym użyciem go w trakcie życia.","Konstruktor inicjalizuje obiekt na początku, a destruktor wykonuje czynności końcowe.","Destruktor może np. zamknąć plik lub zwolnić posiadany zasób, gdy kończy się czas życia obiektu."],"PE:447":["Powielanie identycznej metody w każdej klasie mija się z celem dziedziczenia.","Jedna implementacja protected w Osoba daje dostęp wszystkim klasom pochodnym, także przyszłym.","Kod byłby zduplikowany, a przyszłe klasy dziedziczące bezpośrednio z Osoba mogłyby go nie odziedziczyć.","Student i inne gałęzie drzewa nie dostałyby metody za pośrednictwem klasy Pracownik."],"PE:448":["Brute force opiera się na wielu próbach zgadnięcia wartości. Nie opisuje osadzania skryptu w serwisie.","SQL Injection dotyczy poleceń bazy danych, a tutaj mowa o skrypcie po stronie przeglądarki.","Cross-site scripting polega na wykonaniu obcej treści jako skryptu w kontekście zaufanej witryny.","Path traversal dotyczy dostępu do plików poza przewidzianą ścieżką, bez wykonywania kodu JavaScript w przeglądarce."],"PE:449":["W tablicy odczytuje się element przez indeks. Rysunek pokazuje adres kolejnego węzła.","Pojedynczy węzeł może być strukturą, ale strzałki pokazują, w jaki typ kolekcji połączono węzły.","Wektor zwykle przechowuje elementy w kolejnych miejscach pamięci, bez adresu następnego elementu.","Każdy węzeł zawiera wartość i odsyłacz do kolejnego. null kończy listę jednokierunkową."],"PE:450":["Center centruje widok w dostępnej przestrzeni.","Fill rozciąga widok na szerokość albo wysokość rodzica w danej osi.","Start przesuwa widok do początku osi, np. w lewo albo do góry.","End dosuwa widok do końca osi, np. w prawo albo do dołu."],"PE:451":["Cyfra 1 jest pochylona, ale niebieska. Kod wymaga zielonego tekstu.","Cyfra 2 jest niebieska i pogrubiona, w przeciwieństwie do zielonego pochyłego tekstu z kodu.","Cyfra 3 odpowiada zielonemu i pochylonemu tekstowi. Cursor ustawia dodatkowo wskaźnik myszy na pióro.","Cyfra 4 jest zielona, ale pogrubiona zamiast pochylona."],"PE:452":["Prześlij pojawia się przy stanie 2, co widać w warunku obok tego przycisku.","Obie wersje sprawdzają stan równy 1 przed umieszczeniem przycisku Modyfikuj.","Warunki stan == 1 i stan == 2 wzajemnie się wykluczają.","Stan 2 spełnia warunek wyświetlenia przycisku Prześlij."],"PE:453":["Czas wykonywania szyfrowania mierzy test wydajności, mimo że badana funkcja wiąże się z bezpieczeństwem.","Sprawdzenie przepełnienia bufora wykrywa klasę podatności mogącą naruszać bezpieczeństwo aplikacji.","Poprawność poszczególnych metod w izolacji jest domeną testów jednostkowych.","Kontrola wymaganych pól jest testem funkcjonalnym walidacji formularza, o ile nie bada określonej podatności."],"PE:454":["Klasa pochodna może dodawać własne pola i zajmować więcej pamięci.","Uchwyt typu bazowego może wskazywać obiekt klasy pochodnej. To standardowy przykład polimorfizmu.","W C++ kopiowanie przez wartość jest możliwe, ale obcina część pochodną. Polimorficzny dostęp zachowuje referencja lub wskaźnik.","Typ rzeczywistego obiektu się nie zmienia, ale można używać go za pośrednictwem referencji typu bazowego. Pytanie jest w tym punkcie nieprecyzyjne."],"PE:455":["private ogranicza dostęp, a nie decyduje o tym, czy składowa należy do klasy zamiast do instancji.","static oznacza składową klasy. Dostęp nie wymaga wcześniejszego utworzenia obiektu.","virtual dotyczy polimorfizmu metod, a nie współdzielenia wartości przez instancje.","final może zapobiegać ponownemu przypisaniu w Javie, ale samo nie powoduje, że składowa jest klasowa."],"PE:456":["Dokumentacja testowa zawiera scenariusze, dane testowe i wyniki. Tych rozdziałów tu nie ma.","Architektura, wymagania sprzętowe i technologie opisują konstrukcję systemu.","Instrukcja użytkownika opisywałaby obsługę i wykonywanie konkretnych czynności.","Instrukcja wdrożeniowa skupiałaby się na instalacji, konfiguracji i uruchomieniu."],"PE:457":["Sortowanie przez wstawianie jest stabilne w standardowej wersji i może być liniowe dla już posortowanych danych, ale w najgorszym przypadku ma O(n²).","Stabilne sortowanie bąbelkowe może mieć liniowy najlepszy przypadek po optymalizacji, ale najgorszy jest kwadratowy.","Typowa wersja quicksorta jest niestabilna. Średni czas to O(n log n), a najgorszy O(n²).","Stabilne sortowanie przez zliczanie ma O(n + k), gdzie k to zakres wartości. Jest liniowe w n, jeśli k = O(n)."],"PE:458":["Właściwość etykiety Text otrzymuje tekst z prefiksem i obliczonym wynikiem.","wynik jest zmienną, a nie właściwością obiektu Label.","Sam zapis Text nie wskazuje, że zmiana dotyczy etykieta1.","Nie można przypisać napisu do zmiennej wskazującej kontrolkę Label zamiast do jej właściwości."],"PE:459":["8B nie daje 213, ponieważ pierwsza cyfra oznacza osiem szesnastek.","8B to 8 × 16 + 11 = 139. Środkowa składowa 00 daje 0.","123 równa się 7 × 16 + 11. Tutaj pierwsza cyfra to 8.","Wynik 138 wychodzi dla 8A, ale B ma wartość 11, więc wynik to 139."],"PE:460":["Kod stworzony w pracy może należeć do pracodawcy lub być poufny. Do publikacji potrzebna jest odpowiednia zgoda.","Pomaganie innym w ogólnych zagadnieniach jest dopuszczalne bez ujawniania kodu i informacji pracodawcy.","Świadome omijanie kontroli jakości zwiększa ryzyko wad i szkód.","Ujawnianie bieżących prac osobom spoza firmy może naruszać poufność."],"PE:461":["Sekretarka jest określoną rolą pracownika. Nie obejmuje innych ról.","Logistyk stanowi szczególny przypadek pracownika.","Pracownik wyraża wspólne cechy wszystkich wymienionych stanowisk.","Kierownik jest konkretną rolą. Pozostałe klasy nie muszą od niej dziedziczyć."],"PE:462":["Romb z rzymskim III oznacza klasę III.","Symbol uziemienia ochronnego wskazuje na ochronę przez połączenie z przewodem ochronnym w klasie I.","Pojedynczy kwadrat nie odpowiada symbolowi przewodu ochronnego.","Podwójny kwadrat oznacza klasę II z izolacją podwójną lub wzmocnioną."],"PE:463":["MouseWheel uruchamia funkcję przy obrocie kółka.","MouseMove jest uruchamiane po ruchu kursora nad obrazem.","MouseUp wywołuje zd1 przy zwolnieniu przycisku. Typ przycisku można sprawdzić w argumencie zdarzenia.","MouseDown odpowiada wciśnięciu przycisku, przed jego zwolnieniem."],"PE:464":["Kolekcja przechowuje elementy. W opisie chodzi o obiekt, który pozwala po nich przechodzić.","Klucz podstawowy identyfikuje rekord. Nie ma operacji przejścia do następnego elementu.","Iterator udostępnia bieżący element i daje możliwość przejścia do następnego.","Indeks jest pozycją w tablicy. Sam nie definiuje uogólnionego sposobu przeglądania kolekcji."],"PE:465":["Dzielenie jako działanie arytmetyczne jest wiązane przed dodawaniem, porównaniem i przypisaniem.","Dodawanie ma niższy priorytet niż dzielenie, ale wyższy niż porównanie i przypisanie.","Przypisanie ma niższy priorytet niż działania arytmetyczne i porównanie równości.","Porównanie równości jest wykonywane po tych działaniach arytmetycznych, ale przed przypisaniem."],"PE:466":["Slider miałby suwak na torze, a Entry pole do wpisywania tekstu. Na ekranie są dwa przyciski i napis.","Picker wyświetla listę wyboru. Wartość na filmie jest zmieniana przyciskami plus i minus, bez listy.","Switch ma tylko stan włączony i wyłączony. Tutaj przyciski zmieniają wartość liczbową.","Stepper zwiększa lub zmniejsza wartość krokowo, a Label wyświetla liczbę poniżej przycisków."],"PE:467":["Scenariusz sprawdza składnię adresu. Poprawny adres nie musi odpowiadać imieniu i nazwisku.","To test wymagalności treści wiadomości, poza walidacją adresu.","Przed @ musi występować część lokalna. Podany niepoprawny adres sprawdza kolejny przypadek walidacji.","To ogólny test kompletności formularza, nie kolejny przypadek sprawdzający składnię e-maila."],"PE:468":["Źródło wybiera A, bo zatrzymuje się po znalezieniu elementu. Kod zmienia jednak wynik na pierwsze wystąpienie i może wyjść poza tablicę. Żadna opcja bezpiecznie nie zachowuje ostatniego wystąpienia.","Dodatkowe i++ przy postępie sterowanym przez for pomija elementy i może pominąć ostatnie trafienie.","Linia 5 należy do losowania wartości przed wyszukiwaniem. Podmiana na while wymagałaby też inkrementacji.","Odwrócenie porównania zapamięta pozycje niepasujące do szukanej wartości."],"PE:469":["Opis podaje, że standardowo pokazywany jest tylko jeden komponent offcanvas jednocześnie.","W opisie wymieniono zarówno przyciski, jak i kotwice jako wyzwalacze.","Offcanvas może wysuwać się z lewej, prawej, góry lub dołu.","Panel daje się ukryć poza obszarem widocznym i wysunąć po wyzwoleniu."],"PE:470":["Pierwsza wewnętrzna pętla dodaje spacje od lewej. Kod nie wyrównuje gwiazdek do lewego brzegu jak wynik 1.","Liczba gwiazdek to i, więc nie rośnie o 2 jak w piramidzie z wyniku 2.","W niepustych liniach liczba gwiazdek wzrasta o 1, bez powtarzania długości.","Dla i od 0 do 5 wypisuje się 6 − i spacji i i gwiazdek. Pierwszy wiersz nie ma gwiazdek, a dalsze są wyrównane do prawej."],"PE:471":["Analiza leksykalna, składniowa i semantyczna prowadzą do wygenerowania kodu wynikowego. To etapy kompilacji.","Interpreter wykonuje program na bieżąco, a lista opisuje też generowanie i optymalizację kodu wynikowego.","Debugowanie analizuje działanie programu, np. z punktami przerwania i obserwacją zmiennych.","Linkowanie łączy skompilowane jednostki i rozwiązuje odwołania. Nie analizuje składni źródła."],"PE:472":["Brakuje ramki Rodzaj z trzema opcjami, którą tworzy GroupBox.","Widać obraz, listę trzech kwiatów, trzy RadioButton, pole Opis i oba przyciski.","Brakuje obrazu podanego przez osobny element Image.","Widać tylko dwie opcje rodzaju i jeden przycisk, a kod deklaruje odpowiednio trzy i dwa."],"PE:473":["W kreatorze są zaznaczone Android i iOS, co daje dwa mobilne cele kompilacji.","Zaznaczono iOS, ale również Android. Nie jest to projekt wyłącznie na urządzenia Apple.","To kreator New Mobile App z wyborem platform natywnych, a nie projekt strony WWW.","Android jest zaznaczony, Windows UWP jest niezaznaczony, a projekt jest aplikacją mobilną."],"PE:474":["float jest zmiennoprzecinkowy, ale short to liczba całkowita.","long jest całkowity, a char oznacza znak lub kod znaku zależnie od języka.","Oba typy są zwykle całkowite.","Chodzi o float i double. W odpowiedzi występuje literówka doobule."],"PE:475":["Testy można przechowywać w repozytorium, ale kontrola wersji nie zarządza scenariuszami testowymi.","Diagram Gantta pokazuje harmonogram. Kontrola wersji zapisuje zmiany plików.","Repozytorium umożliwia prześledzenie zmian w czasie, porównanie wersji i powrót do poprzedniego stanu.","Zarządzanie testami leży po stronie narzędzi testowych i automatyzacji. Kontrola wersji może przechowywać ich pliki."],"PE:476":["Kolejka jest klasą bezpośrednio nadrzędną, ale sama dziedziczy po Kolekcja.","Zbiór i Lista są w osobnych gałęziach i nie należą do łańcucha przodków LIFO.","Łańcuch dziedziczenia prowadzi od LIFO przez Kolejka do Kolekcja.","Własne metody LIFO nie są odziedziczone. Wynikają z deklaracji w samej klasie."],"PE:477":["Wszystkie podane imiona zaczynają się na J, ale żadne nie kończy się na a.","Joanna, Janina i Jowita zaczynają się na wielkie J oraz kończą na małe a, spełniając oba warunki.","Końcowe litery to n, w i n. Warunek sprawdza końcowe a.","Imiona kończą się na i, z i z, a nie a."],"PE:478":["15 daje resztę zero zarówno z dzielenia przez 3, jak i przez 5, więc prawdziwe są obie części warunku.","5 dzieli się przez 5, ale nie przez 3.","3 dzieli się przez 3, ale nie przez 5.","12 dzieli się przez 3, ale daje resztę 2 z dzielenia przez 5."],"PE:479":["Fabryka abstrakcyjna tworzy rodziny powiązanych produktów i nie ogranicza liczby instancji do jednej.","Budowniczy składa obiekt etapami. Może zbudować wiele instancji.","Singleton udostępnia jedną instancję. Po pierwszym utworzeniu kolejne odwołania uzyskują ten sam obiekt.","Metoda wytwórcza pozwala podklasie wybrać typ tworzonego produktu, bez wymogu jednej instancji."],"PE:480":["Generator dostarcza sekwencję wartości pseudolosowych. Te algorytmy wyznaczają stałej długości odcisk podanego wejścia.","Heurystyka szuka praktycznego przybliżenia rozwiązania. Wyliczenie skrótu jest ściśle określoną operacją.","SHA-1, SHA-2 i MD5 są funkcjami skrótu. MD5 i SHA-1 nie są dziś bezpieczne tam, gdzie potrzeba odporności na kolizje.","Szyfrowanie symetryczne pozwala odtworzyć tekst przy użyciu klucza. Funkcja skrótu nie ma operacji odszyfrowania."],"PE:481":["W React brakuje klamer wokół wyrażenia i obsługi zmiany. Zapis Angulara zawiera tylko próbę powiązania zdarzenia.","W React value ustala wartość, lecz bez aktualizacji stanu po zmianie pole jest efektywnie tylko do odczytu. W Angularze wpisano stały tekst.","value=\"input1\" jest literałem, a nie odczytem stanu. Angular wiąże wartość pola przez ngModel zamiast ngForm.","React odczytuje stan przez value i aktualizuje go przez onChange. Angular używa dwukierunkowego [(ngModel)]."],"PE:482":["Oba języki są na liście szablonów, co wystarcza do wybrania tego zestawu.","Widać C++, ale nie Javę. JavaScript jest innym językiem niż Java.","JavaScript jest dostępny, ale Java nie występuje w pokazanym rozwijanym menu.","Menu zawiera C# i C++, ale nie pokazuje osobnej pozycji ANSI C."],"PE:483":["protected daje dostęp podklasie. Pozwala też na dostęp wewnątrz tego pakietu, który zgodnie z założeniem zawiera tylko te dwie klasy.","public dopuszcza dostęp dla innych klas również spoza pakietu.","private ogranicza dostęp do samej klasy Samochod, więc blokuje odczyt pola bezpośrednio w Ciezarowka.","final ogranicza możliwość późniejszego przypisania. Sam nie chroni pola przed odczytem."],"PE:484":["Krzysiek pracuje nad obszarem Klienci aż do początku tygodnia 4. Przed integracją nie ma wolnego pełnego tygodnia.","Zadanie Ewy kończy się z początkiem tygodnia 3. Ma wolny pełny tydzień przed integracją, która zaczyna się w tygodniu 4.","Darek pracuje nad raportami aż do tygodnia 4. Nie zdąży wykonać dodatkowej integracji wcześniej.","Ada zajmuje się koszykiem i checkoutem niemal do rozpoczęcia integracji, bez pełnego wolnego tygodnia."],"PE:485":["Definicja dotyczy ukrywania pól i metod oraz kontrolowania dostępu do nich. To hermetyzacja.","Polimorfizm pozwala używać wspólnego interfejsu do różnych implementacji.","Funkcje zaprzyjaźnione wspomniano jako wyjątek uprawniony do dostępu. Definicja opisuje ogólną zasadę ukrywania.","Dziedziczenie dotyczy relacji między klasami, a nie chowania wnętrza klasy."],"PE:486":["Prawo osobiste obejmuje oznaczenie autorstwa oraz nadzór nad sposobem korzystania. Zgoda na eksploatację jest odrębną kwestią majątkową, którą pytanie miesza z osobistą.","Prawo cytatu pozwala w określonych granicach przytaczać utwory. Nie jest prawem do oznaczania własnego autorstwa.","Prawo majątkowe dotyczy korzystania i rozporządzania utworem, lecz oznaczenie autorstwa i nadzór należą do osobistych.","Prawa pokrewne chronią między innymi wykonania i nagrania, a nie opisane tu uprawnienia twórcy."],"PE:487":["Gwiazdki tworzą ocenę wielostopniową, a pole wyboru ma dwa stany.","Przełącznik mobilny zmienia stan włączone lub wyłączone, tak jak zaznaczenie odrębnego pola wyboru.","Okrągłe przyciski RadioButton służą do wybrania jednej opcji z grupy.","Suwak wskazuje wartość z zakresu, a nie stan tak lub nie."],"PE:488":["Czas odpowiedzi i zachowanie przy zwiększaniu obciążenia to wymagania wydajnościowe.","Funkcjonalność mówi przede wszystkim, jakie operacje system ma udostępniać.","Wsparcie dotyczy np. utrzymania, testowalności czy dostosowania systemu, a pytanie koncentruje się na wydajności pod obciążeniem.","Użyteczność opisuje łatwość obsługi. Czas odpowiedzi i skalowanie klasyfikuje się jako wydajność."],"PE:489":["lista jest nazwą zmiennej. Nie można użyć tej nazwy jak konstruktora typu generycznego.","new tworzy instancję List<String>, a nawiasy wywołują jej konstruktor bezargumentowy.","Nazwa typu podana po znaku przypisania nie tworzy obiektu ani nie zawiera argumentu typu String.","Konstruktor musi nosić nazwę List, a elementami mają być napisy, nie obiekty typu List."],"PE:490":["Wartość 3 spełnia przypadek Fizz. Wywołanie nie bada gałęzi podzielności przez 5.","Wywołanie dla 5 jest odpowiednie, lecz poprawny oczekiwany wynik to Buzz.","Operator => po gotowym wywołaniu FizzBuzz(5) sprawia, że pokazana instrukcja ma błędną składnię.","Test wywołuje funkcję z 5 i sprawdza dokładnie napis Buzz, zgodnie ze specyfikacją."],"PE:491":["Sprawdzają zgodność funkcji ze specyfikacją, np. czy przycisk poprawnie zapisuje dane.","Mierzą działanie systemu pod określonym ruchem, np. czas odpowiedzi przy setkach żądań.","Szukają luk i sprawdzają mechanizmy ochrony, np. uprawnienia do danych.","Obserwacja odbiorców podczas wykonywania zadań pokazuje, gdzie się zatrzymują i jak używają interfejsu."],"PE:492":["W pokazanej instrukcji występują wywołania fib, a nie funkcje z biblioteki takiej jak <cmath>.","Przeciążenie wymaga kilku deklaracji o tej samej nazwie i różnych parametrach. Pokazano tylko fib(int).","Funkcja wywołuje samą siebie z argumentami n−1 i n−2, a następnie dodaje wyniki tych wywołań.","Na fragmencie widać samodzielną funkcję. Nie ma tu klasy ani obiektu."],"PE:493":["Mapa myśli porządkuje pomysły tematycznie. Jej gałęzie nie pokazują, kiedy zaczyna się i kończy zadanie.","Tabela może rejestrować daty, ale diagram Gantta pokazuje od razu kolejność i nakładanie się zadań na osi czasu.","Każdy pasek reprezentuje zadanie, jego początek, koniec i czas trwania. Na harmonogramie można też pokazać zależności.","Cykl życia wyznacza etapy projektu. Sam podział na etapy nie pokazuje harmonogramu konkretnych zadań."],"PE:494":["ASP.NET Core jest frameworkiem platformy .NET, typowo używanym z C#.","Angular jest frameworkiem front-endowym opartym na TypeScript.","Django to framework webowy Pythona, z którego korzysta się m.in. do tworzenia widoków i współpracy z bazą.","React jest biblioteką JavaScript do budowania interfejsów."],"PE:496":["Hierarchia klas przedstawiałaby klasy oraz ich relacje. Tutaj edytowane są wartości jednej wybranej kontrolki.","Do wyboru rodzaju kontrolki służy Toolbox, w którym są pozycje takie jak Button i Label.","Widoczny selektor koloru ustawia właściwość wybranej kontrolki, a nie dane manifestu.","Panel Properties udostępnia właściwości aktualnie zaznaczonej kontrolki, np. pędzel tła, tekst i układ."],"PE:497":["Error List pokazuje komunikaty błędów i ostrzeżenia wraz z miejscem ich wystąpienia.","Lista Common WPF Controls zawiera kontrolki przeciągane do interfejsu, np. Button i RadioButton. To Toolbox.","Properties pokazuje wartości właściwości zaznaczonego elementu, a nie katalog dostępnych kontrolek.","Solution Explorer przedstawia strukturę rozwiązania, w tym projekty, pliki i zależności."],"PE:498":["111000110₂ to 454₁₀. Suma liczb z ilustracji wynosi 492₁₀.","101011001₂ to 345, a 10010011₂ to 147. Suma 492 w zapisie binarnym daje 111101100.","111011011₂ to 475, czyli o 17 mniej od wyniku dodawania.","001101111₂ to 111. Już pierwszy składnik, 345, jest od niego większy."],"PE:499":["finally służy do wykonania czynności końcowych, niezależnie od tego, czy wystąpił wyjątek.","catch przechwytuje zgłoszony wyjątek określonego typu i umożliwia reakcję.","throw zgłasza wyjątek, np. throw new MojWyjatek(). Definicja samego typu wyjątku jest osobna.","try wyznacza blok instrukcji, w których wykonanie może zakończyć się wyjątkiem."],"PE:501":["Na liście są urządzenia wirtualne, wersje Androida oraz parametry symulowanego sprzętu. Pole Akcja służy do uruchamiania i zatrzymywania emulatora.","Wybór urządzenia z Androidem wskazuje środowisko uruchomienia. Nie zmienia narzędzia analizującego wykonanie programu.","Zasoby aplikacji to m.in. pliki tekstów i grafiki. Tabela pokazuje parametry emulowanego telefonu.","Kompilator przekształca kod projektu. Wersja Androida i procesor na liście są parametrami urządzenia wirtualnego."],"PE:502":["List<String> to typ kolekcji, który może przechowywać dane podpięte do kontrolki.","ListBoxItem oznacza pojedynczy element listy. Nie wskazuje zewnętrznej kolekcji.","Za pomocą Items można dodawać elementy ręcznie. Zadanie wskazuje na podpięcie źródła danych przez właściwość.","ItemsSource pozwala zasilić listę kolekcją. Kolekcja z mechanizmem powiadomień, np. ObservableCollection, umożliwia odświeżanie listy po zmianach."],"PE:503":["Brown przypisano do BorderBrush, czyli pędzla obramowania.","White jest wartością Foreground, czyli koloru tekstu.","Pen jest wartością Cursor. Określa wygląd wskaźnika myszy.","O kolorze tła decyduje Background=\"Teal\"."],"PE:504":["Bezpieczeństwo transmisji sprawdzają testy bezpieczeństwa, np. weryfikujące szyfrowanie.","Ta odpowiedź powtarza polecenie i nie podaje celu testów.","Po zmianie w module regresja sprawdza, czy nadal działają funkcje, które działały przed zmianą.","Czas i zużycie zasobów mierzą testy wydajności, także wtedy, gdy żadnej funkcji nie zmieniono."],"PE:505":["Pięć pól ma dostęp inny niż publiczny, ale trzy prywatne pozostają niedostępne dla klas potomnych.","Klasa ma sześć pól. pole4 jest publiczne, więc nie spełnia warunku ograniczonego dostępu.","Trzy pola oznaczone private widzi klasa definiująca, lecz nie jej potomkowie.","protected mają pole3 i pole5. Modyfikator static w pole5 oznacza wspólne pole klasy i nie zmienia poziomu dostępu."],"PE:506":["Cofanie zachowuje kolejność odwiedzania. Stos pozwala zdjąć ostatnio odwiedzony artykuł.","Sprawdzanie pisowni wymaga szybkiego ustalenia, czy dane słowo istnieje w słowniku. Tablica mieszająca umożliwia taki test przeciętnie w czasie stałym.","Odpowiedź powtarza A. Historia potrzebuje kolejności, a zwykła tablica mieszająca nie zapewnia jej do cofania.","Przechodzenie kolejno po zdjęciach wymaga zachowania porządku, np. w tablicy lub liście."],"PE:507":["Kompletność dokumentacji sprawdza przegląd dokumentacji.","Obserwacja, jak użytkownik orientuje się w interfejsie i wykonuje zadania, pozwala zmierzyć łatwość obsługi.","Jednoczesna aktywność wielu osób to scenariusz do testu obciążenia i wydajności.","Sprawdzenie obecności kontrolek względem wymagań nie pokazuje, czy użytkownik potrafi intuicyjnie z nich skorzystać."],"PE:508":["Konstruktor domyślny może być bezparametrowy. Kopiujący potrzebuje obiektu, z którego pobierze stan.","W C++ typowa deklaracja to Klasa(const Klasa& inny). Referencja pozwala odczytać istniejący obiekt bez kopiowania go przy przekazywaniu.","Parametr reprezentuje cały obiekt źródłowy. Konstruktor może z niego odczytać wszystkie potrzebne pola.","W C++ warianty konstruktora kopiującego podlegają regułom sygnatury. Pierwszy parametr jest referencją do obiektu tej samej klasy, a ewentualne kolejne muszą mieć wartości domyślne."],"PE:509":["Polimorfizm pozwala używać wspólnego interfejsu z różnymi implementacjami. Tutaj występuje jedna funkcja Licz.","Licz(k) wywołuje Licz(k−1). Dla k równego zero kończy z wynikiem 0; kolejne wywołania sumują wartości przy powrocie.","Fragment nie deklaruje żadnej klasy bazowej ani pochodnej.","W kodzie nie ma obiektu ani reguł ograniczających dostęp do jego stanu. Jest funkcja i lokalna zmienna result."],"PE:510":["MouseLeave zgłasza moment opuszczenia obszaru kontrolki przez wskaźnik.","MouseDown zgłasza naciśnięcie przycisku myszy.","MouseMove zgłasza ruch wskaźnika. Samo zatrzymanie nie jest kolejnym ruchem.","MouseHover występuje po tym, jak wskaźnik pozostaje przez chwilę nad kontrolką."],"PE:511":["AbsoluteLayout rozmieszcza elementy za pomocą podanych współrzędnych lub proporcji. Nie daje siatki wierszy i kolumn.","Grid ma definicje wierszy i kolumn. Kontrolki można przypisywać do konkretnych komórek.","StackLayout układa elementy w jednym kierunku, poziomo albo pionowo.","Frame otacza zawartość, np. obramowaniem. Wewnątrz niego można umieścić Grid, ale sam nie wyznacza komórek."],"PE:512":["Obie marki trafiają do grupy samochody, a wszystkie rasy do grupy psy. Każda grupa rozstrzyga swój wybór osobno.","Unikalna nazwa dla każdego pola tworzy oddzielną grupę dla każdego przycisku. Można wtedy zaznaczyć obie marki jednocześnie.","Pusta nazwa pozostawia grupowanie domyślne. Nie definiuje podziału na samochody i psy.","Wspólna nazwa połączyłaby wszystkie pola w jedną grupę. Wybór rasy odznaczałby zaznaczoną markę."],"PE:513":["Nawiasy kwadratowe dotyczą m.in. tablic. Parametry Map podaje się razem po nazwie typu.","Nawiasy okrągłe sugerują wywołanie, a nie deklarację typu generycznego.","Map jest już zadeklarowanym interfejsem. Słowo kluczowe interface służy do definiowania interfejsu, nie zmiennej.","Map<K,V> przyjmuje typ klucza i typ wartości. Integer to klucz, String to wartość, a Pracownicy jest nazwą zmiennej."],"PE:514":["a i b są typu int, który pozwala na użyte operacje. Problem występuje w samym warunku.","-= to poprawny operator przypisania z odejmowaniem. W ciele pętli a -= b oznacza a = a - b.","Pokazany warunek zawsze przypisuje zero, więc ciało pętli w ogóle się nie wykona.","W while (a = 0) znak = przypisuje zero. Wyrażenie ma wartość 0, więc warunek jest fałszywy. Porównanie równości zapisuje się ==."],"PE:515":["Dwie stałe operacje dla każdego z n elementów dają liczbę kroków proporcjonalną do 2n, czyli O(n).","O(n²) wymagałoby np. przejścia przez wszystkie n elementów osobno dla każdego elementu.","Nie opisano drugiego niezależnego rozmiaru wejścia m. Obie operacje dotyczą tej samej tablicy.","O(log n) jest typowe dla zmniejszania zakresu, np. o połowę. Tu odwiedzany jest każdy element."],"PE:516":["Opcja Pixel 5 – API 30 znajduje się pod Android Emulators. Uruchomienie projektu z tym celem załaduje aplikację na emulatorze Pixel 5.","Pixel 5 – API 30 oznacza urządzenie Android. Cele iOS są w osobnych podmenu.","Windows Machine to inna, osobna pozycja listy nad podmenu emulatorów.","To menu celu uruchomienia projektu. Sam emulator, bez projektu, uruchamia się np. z menedżera urządzeń."],"PE:517":["Położenie na szczycie hierarchii nie blokuje tworzenia obiektów konkretnej klasy bazowej z dostępnym konstruktorem.","final w Javie blokuje dziedziczenie po klasie. Nadal można utworzyć jej instancję.","Z klasy abstrakcyjnej nie tworzy się obiektu bezpośrednio. Można tworzyć obiekty jej konkretnych potomków.","Zaprzyjaźnienie w C++ nadaje szczególny dostęp do składowych innej klasy. Nie wpływa na możliwość tworzenia instancji."],"PE:518":["Opisana reakcja jest łagodna i bez wstrząsu. Nasilona reakcja z objawami oddechowymi stanowiłaby inną sytuację.","Nasilona duszność z sinieniem może wskazywać na poważne niedotlenienie. NFZ wymienia nasiloną duszność wśród wskazań do wezwania pogotowia.","W opisanym wariancie problem trwa tydzień, bez informacji o nagłym pogorszeniu. Utrzymujące się objawy nadal wymagają oceny.","Dreszcze powiązano z chłodnym pomieszczeniem. Nie opisano gwałtownego pogorszenia, zaburzenia świadomości ani innego ostrego objawu."],"PE:519":["Angular warunkowo renderuje zawartość przez *ngIf. W JSX operator && zwraca przycisk tylko przy prawdziwym warunku, jeśli this.isComplete wskazuje pole.","*ngFor powtarza widok dla elementów kolekcji. Zapis z let i => nie jest poprawnym warunkowym wyrażeniem JSX.","Część React może działać dla zmiennej w zasięgu. Część Angular nie używa dyrektywy warunkowej i nie realizuje wymaganego działania.","W kodzie Angular isComplete() wymagałoby metody, podczas gdy zadanie opisuje pole. W JSX operator => nie zastępuje operatora &&."],"PE:520":["finally zwykle wykona się niezależnie od powodzenia pobrania. Domyślne dane ustawione tam mogłyby nadpisać poprawne wyniki.","try obejmuje próbę pobrania. Ustawianie danych tylko po błędzie należy do procedury obsługi tego wyjątku.","switch i match wybierają gałąź na podstawie wartości. Przechwycenie wyjątku zapewnia odrębna konstrukcja.","catch obsługuje wyjątek, a odpowiednikiem w Pythonie jest except. W podanej odpowiedzi zapis expect to literówka."],"PE:521":["zmienna1 ma typ int, czyli pojedynczą wartość całkowitą.","zmienna2 ma typ float, czyli pojedynczą wartość zmiennoprzecinkową.","string oznacza łańcuch znaków. W C# jest aliasem typu referencyjnego System.String i reprezentuje sekwencję znaków.","char oznacza pojedynczy znak, a nie łańcuch."],"PE:522":["Dziedziczenie opisuje relację między klasą bazową i pochodną. Nie jest składowym podprogramem.","Pole przechowuje stan, np. liczbę lub referencję, i nie wykonuje samodzielnie instrukcji.","Metoda to podprogram składowy klasy, np. metoda aktualizująca stan jej instancji.","Funkcja zaprzyjaźniona uzyskuje dostęp do chronionych i prywatnych składowych. Nie musi być metodą klasy nadającej ten dostęp."],"PE:523":["Jedna definicja w Samochód wystarcza. Powtarzanie jej w Osobowy i Ciężarowy powiela kod.","Definicje w klasach poziomu III powtarzałyby identyczne zachowanie w pięciu miejscach.","Samochód jest wspólnym przodkiem. Dostępna w klasach potomnych metoda przechodzi przez oba poziomy dziedziczenia.","Definiowanie metody w każdej klasie zwiększa ryzyko rozbieżności przy przyszłych zmianach."],"PE:524":["Awaria lub utrata wspólnego serwera może pozbawić dostępu do obu partycji naraz.","Chmura zapewnia kopię niezależną od lokalnego serwera. Szyfrowanie ogranicza dostęp osób bez klucza.","Prywatne pendrive’y łatwo zgubić. Firma ma nad nimi ograniczoną kontrolę i trudniej potwierdzić kompletność kopii.","Komputery pracowników nie tworzą niezależnej od siedziby kopii. Same mogą być narażone na awarię lub atak w sieci lokalnej."],"PE:525":["Pętla startuje z b = 7 i kończy przy b = 0. Nie kończy z b = 1.","Przy b = 7 ciało wykona się siedem razy, po czym b spadnie do zera. Ósmy przyrost do 16 nie występuje.","c pozostaje równe 1, więc przyrost a wynosi 2. Siedem iteracji daje a = 14, a ostatnie b-- daje b = 0.","To ta sama para co w B. a = 16 wymagałoby dodatkowej iteracji przy b = 0, której warunek zabrania."],"PE:526":["Z samego posiadania obiektu Ksiazka nie wynika dostęp. protected dopuszcza wywołanie z wnętrza klasy i odpowiednich klas pochodnych.","Naukowa i Beletrystyka dziedziczą po Ksiazka. Dzięki protected metoda jest dostępna w metodach tych klas oraz w Ksiazka.","Dostęp ograniczony wyłącznie do Ksiazka odpowiadałby private, a tutaj zadeklarowano protected.","Kod dowolnego wywołującego nie zyskuje dostępu tylko dlatego, że ma obiekt klasy pochodnej. Znaczenie ma miejsce wywołania."],"PE:527":["Instrukcje wyboru i iteracji to narzędzia programowania strukturalnego. Mogą być w metodach, ale nie opisują projektu klasy.","Pola opisują stan, metody zachowanie, a dziedziczenie porządkuje relacje i wspólne cechy klas.","Skupienie na funkcjach i ich zależnościach pasuje do projektu proceduralnego. Brakuje podziału na obiekty i ich stan.","Zdarzenia i procedury ich obsługi charakteryzują model zdarzeniowy. Można go łączyć z OOP, ale to tylko część projektu."],"PE:528":["PlaceholderColor=\"Blue\" nadaje podpowiedzi kolor niebieski. BackgroundColor=\"Green\" zmienia tło.","TextColor=\"Green\" dotyczy tekstu wpisanego przez użytkownika. Nie ustawiono koloru podpowiedzi.","PlaceholderColor=\"Green\" zmienia właśnie podpowiedź. Wpisywany tekst pozostaje brązowy.","Podpowiedź będzie niebieska zgodnie z PlaceholderColor. Zielony dotyczy wpisywanego tekstu."],"PE:529":["Zwykły TextBox służy do edycji prostego tekstu. Ilustracja pokazuje różne formatowanie w obrębie jednej treści.","TabControl organizuje widoki w zakładkach. Fragment nie pokazuje nagłówków ani przełączania kart.","Label prezentuje treść i zwykle nie jest kontrolką do jej edycji przez użytkownika.","Widać pogrubione i pochylone fragmenty jednej edytowalnej treści. RichTextBox pozwala zachować takie formatowanie."],"PE:530":["Klasa1 dziedziczy po Klasa2 i korzysta z jej chronionych składowych zgodnie z regułami języka. W Pythonie ochrona jest przede wszystkim konwencją nazewniczą.","Dziedziczenie nie zmienia wszystkich modyfikatorów dostępu w protected. Prywatne składowe nie stają się dostępne tylko przez dziedziczenie.","Klasa pochodna może dodawać własne pola i metody do tych, które otrzymuje od klasy bazowej.","friend to osobna deklaracja w C++. Nie jest prefiksem przy odwołaniu do składowej i nie jest wymagany przez pokazane dziedziczenie."],"PE:531":["Liniowe sprawdza kolejne elementy i w najgorszym przypadku potrzebuje O(n) porównań.","Metoda bąbelkowa porządkuje dane przez zamiany sąsiadów. Nie wyszukuje wskazanego klucza.","Porównanie z elementem środkowym pozwala odrzucić połowę uporządkowanego zakresu, co daje O(log n) dla tablicy.","Wartownik może zmniejszyć liczbę warunków sprawdzanych w pętli wyszukiwania liniowego. Złożoność nadal jest liniowa."],"PE:532":["Routing wybiera widok lub trasę na podstawie adresu. JSON może opisywać konfigurację, ale nie określa sposobu routingu.","Dyrektywy Angulara zmieniają strukturę lub zachowanie widoku. JSON jest niezależny od frameworka.","Baza może przechowywać dokumenty w JSON lub podobnym formacie, ale sam JSON nie zarządza przechowywaniem ani zapytaniami.","JSON zapisuje wartości, obiekty i tablice w formie tekstowej. Interfejs API może przesyłać w nim dane między klientem i serwerem."],"PE:533":["Brute force polega na sprawdzaniu wielu kandydatów, np. przy zgadywaniu hasła. Opis dotyczy dostępu do plików poza dozwolonym zakresem.","XSS dotyczy wykonywania niepożądanego skryptu w przeglądarce użytkownika. Sam dostęp do plików serwera nie wskazuje na XSS.","SQL Injection dotyczy niepoprawnego rozdzielenia danych wejściowych i poleceń bazy relacyjnej. Tutaj problemem są pliki i katalogi.","Path Traversal to odwołanie do plików poza przewidzianym katalogiem przez niewłaściwie kontrolowane ścieżki. Sam szerszy opis może też pasować do ogólnego błędu kontroli dostępu."],"PE:534":["Poziomy zewnętrzny LinearLayout ustawiłby pole, obraz i suwak obok siebie. Na ekranie są kolejno w pionie.","Zewnętrzny układ pionowy ustawia pole, obraz, rząd etykiet i suwak jeden pod drugim. Wewnętrzny układ poziomy układa trzy Chipy w jednym rzędzie.","SeekBar znalazłby się w tym samym poziomym rzędzie co Chipy. Na ilustracji jest pod nimi.","W pionowym LinearLayout każdy Chip dostałby osobny wiersz. Na ilustracji trzy etykiety są obok siebie."],"PE:535":["Panel przebiegu debugowania mógłby pokazać stos wywołań lub wartości zmiennych. Tu są identyfikatory i opisy błędów.","Wyniki testów jednostkowych pokazują nazwy testów i ich status. Na ilustracji widać kody błędów kodu źródłowego.","Brak komunikatów o urządzeniu, instalacji pakietu i uruchamianiu aplikacji. Widoczne wpisy dotyczą projektu i linii kodu.","Nagłówek Error List i wpisy takie jak CS1002 oraz CS0165 wskazują błędy kompilacji, np. brak średnika i użycie niezainicjalizowanej zmiennej."],"PE:536":["Oba fragmenty wypisują indeks z pętli, identyfikator i nazwę. Indeks zaczyna się od 0, więc pierwszy wiersz to „0: 1 Mercedes”.","Pętle obejmują trzy samochody. Nie ograniczają się do pierwszego i nie wypisują roku.","Żaden fragment nie odczytuje car.year. Odczytywane są car.id i car.name oraz indeks z pętli.","Trzy rekordy się zgadzają, ale zamiast roku na początku każdego wiersza pojawia się indeks."],"PE:537":["Typ zespolony przechowuje część rzeczywistą i urojoną. Cena w złotych nie wymaga tych dwóch składowych.","double daje większą precyzję niż float, ale nadal jest typem zmiennoprzecinkowym i nie zapewnia dokładności wszystkich kwot dziesiętnych.","Zaokrąglanie w górę zmieniałoby cenę, np. z 12,34 zł na 13 zł. Program utraciłby informacje o groszach.","Klucz wskazuje reprezentację stałoprzecinkową, np. 12,34 zł → 1234 grosze. Przy zapisie mnożymy przez 100; przesunięcie przecinka w lewo dotyczy odczytu w złotych."],"PE:538":["YaST służy do zarządzania i konfiguracji systemu w dystrybucjach SUSE. Nie zapisuje zależności w package.json.","pkg to między innymi menedżer pakietów FreeBSD. Nie jest typowym narzędziem do instalowania zależności projektu JavaScript.","YUM zarządza systemowymi pakietami RPM w dystrybucjach z rodziny Red Hat.","npm zarządza zależnościami projektów JavaScript. Polecenie npm install bootstrap dodaje Bootstrap do projektu."],"PE:539":["Przytoczona konwencja mówi o małych literach alfabetu łacińskiego. Znaki diakrytyczne nie należą do tego zapisu nazw.","W nazwach z cytatu używa się małych liter. Przykładowy blok to search-form.","Podwójne podkreślenie oddziela nazwę bloku od elementu, np. search-form__input. Nie oddziela wyrazów w jednej nazwie.","Słowa w nazwie oddziela się myślnikiem, np. search-form."],"ZST:82":["Każdy z trzech napisów tworzy osobny element li. Angular podstawia wartość przez {{book}}, a React przez {book}.","Nawiasy określają miejsce obliczenia wyrażenia. Wyrenderowana jest wartość book, np. „Hobbit”.","Tablica nie jest wstawiana jako całość do jednego li. Element li powstaje osobno dla każdej pozycji.","Żaden z fragmentów nie zatrzymuje iteracji po pierwszym tytule. Powstaną trzy elementy."],"OG:621":["Operator > wykonuje porównanie. Sam nie wykonuje dzielenia ani obliczania reszty.","Przypisanie zera do x nie zgłasza wyjątku. Problem wystąpiłby dopiero, gdyby zero było dzielnikiem.","Nieprawidłowy indeks tablicy może zgłosić ArrayIndexOutOfBoundsException, czyli inny wyjątek.","Operator % oblicza resztę z dzielenia. Dla całkowitego y równego zero Java zgłosi ArithmeticException: / by zero."],"ZST:133":["Framework daje strukturę aplikacji i komponenty. Przykładowo to framework może wywoływać kod aplikacji, gdy przyjdzie żądanie.","Opis pasuje bardziej do biblioteki lub zbioru typów. Brakuje szkieletu i zasad organizacji całego programu.","Przeciąganie kontrolek służy projektantowi interfejsu. Framework może istnieć bez takiego edytora.","To opis środowiska programistycznego IDE. Edycja i uruchamianie kodu są czym innym niż szkielet działania aplikacji."],"ZST:186":["Dla początkowego a = 5 zapis a++ daje b = 5, a ++a daje b = 6. W obu przypadkach a kończy jako 6. Zakładamy wartość bez przepełnienia.","Obie formy są poprawne dla podanych języków. Zmienia się moment zwrócenia wartości względem inkrementacji.","W pierwszym zapisie b dostaje starą wartość a, a w drugim nową, zwiększoną o jeden.","Obie formy zmieniają a. Różnią się wartością wyrażenia przekazaną do b."],"OG:172":["Dla argumentu 1 funkcja zwraca 1, a asercja porównuje wynik z nim samym zwiększonym o 1, czyli z 2.","Dodatni argument 2 omija mnożenie przez −1. Oczekiwane −2 jest więc błędne.","Dla argumentu 2 warunek number < 0 jest fałszywy. Funkcja zwraca 2, co dokładnie sprawdza toBe(2).","Dla argumentu 1 funkcja zwraca 1, a nie −1."],"ZST:342":["float ma wykładnik odpowiadający za przesuwanie skali. Należy do typów zmiennoprzecinkowych.","int jest typem całkowitym. W ujęciu egzaminacyjnym można go potraktować jako zapis ze stałą skalą, np. przechowując 1234 jako 12,34. Sam C++ nazywa go typem całkowitym.","double ma szerszą precyzję niż float na typowych platformach, ale również jest zmiennoprzecinkowy.","long double pozostaje typem zmiennoprzecinkowym. Dodanie long nie nadaje mu stałej liczby miejsc po przecinku."],"ZST:400":["Typowa lista rozwijana służy do wybrania wartości z zestawu. Można jej nadać nawigację, lecz nie jest to jej podstawowa funkcja.","Menu grupuje opcje nawigacji, np. odnośniki do Ustawień, Profilu i Zamówień.","Obszar tekstowy służy do wpisywania wielowierszowego tekstu.","Przycisk opcji pozwala wybrać jeden wariant z grupy, np. format wysyłki."],"ZST:607":["FTP oznacza File Transfer Protocol i został zaprojektowany do przesyłania plików między klientem a serwerem.","Za pomocą HTTP także można pobrać lub przesłać plik, lecz jest to ogólny protokół żądanie–odpowiedź używany w sieci WWW.","SMTP służy do wysyłania poczty elektronicznej. Załącznik jest częścią wiadomości, a nie osobnym transferem FTP.","POP3 służy klientowi do pobierania wiadomości z serwera pocztowego."],"ZST:608":["Postman wysyła żądania HTTP i pokazuje status, nagłówki i treść. Pozwala sprawdzić konkretny punkt końcowy REST bez klikania po interfejsie aplikacji.","Git śledzi zmiany w repozytorium i ułatwia współpracę nad kodem. Nie służy jako klient HTTP do testowania API.","Selenium steruje przeglądarką przy testowaniu interfejsu. Bezpośrednie sprawdzanie odpowiedzi API prościej wykonać klientem HTTP.","Jasmine jest frameworkiem testowym JavaScript. Testy API można w nim napisać, ale Postman dostarcza gotowy klient żądań i podgląd odpowiedzi."],"ZST:609":["push() dopisuje argumenty na końcu i zwraca nową długość tablicy.","pop() usuwa i zwraca ostatni element.","shift() usuwa i zwraca pierwszy element.","unshift() dodaje elementy na początku, przesuwając dotychczasowe elementy."],"ZST:610":["S, O, L, I i D odnoszą się do zasad pojedynczej odpowiedzialności, otwarcia–zamknięcia, podstawienia Liskov, segregacji interfejsów oraz odwrócenia zależności.","Zasady dotyczą projektowania klas i zależności, a nie wykonywania testów określonej platformy.","Scrum porządkuje pracę zespołu. SOLID skupia się na konstrukcji kodu, niezależnie od sposobu zarządzania projektem.","SOLID nie określa formatu ani zawartości dokumentacji. Wpływa np. na to, od jakich interfejsów zależy klasa."],"ZST:611":["=== to porównanie ścisłe. 1 === \"1\" zwraca false, bo nie zachodzi konwersja napisu na liczbę.","== może konwertować typy. Z tego powodu 1 == \"1\" daje true.","Pojedynczy znak = przypisuje prawą wartość do lewej strony.","!= sprawdza nierówność z dopuszczeniem konwersji typów. Ścisła nierówność to !==."],"ZST:612":["Klucz wskazuje A, ale dotyczy to metod abstrakcyjnych bez modyfikatorów. Współczesny interfejs może mieć także metody default, static i private, więc „wszystkie” jest zbyt mocne.","Interfejs może rozszerzać kilka innych interfejsów. Nie może dziedziczyć po klasach.","To prawdziwe stwierdzenie od Javy 8. Metodę ze słowem static można zdefiniować z ciałem i wywołać na nazwie interfejsu.","Pola interfejsu są niejawnie public static final. Nie można nadać im dostępu protected."],"ZST:613":["Zasięg określa, z których miejsc kodu wolno odwoływać się do nazwy. Zmienna lokalna może być dostępna tylko wewnątrz danego bloku.","Zużycie pamięci wynika m.in. z typu danych i sposobu przechowywania. Nie mówi, gdzie nazwa jest widoczna.","Zakres liczbowy mówi, jakie wartości może reprezentować typ, np. 32-bitowy int.","Czas życia opisuje, jak długo istnieje zmienna lub obiekt w pamięci. Zasięg dotyczy widoczności nazwy w kodzie."],"ZST:614":["COBOL służy głównie do utrzymania systemów biznesowych i przetwarzania danych. Spośród odpowiedzi to on nie jest typowym narzędziem do tworzenia aplikacji mobilnych.","Kotlin jest powszechnie używany do natywnych aplikacji na Androida.","React Native pozwala budować aplikacje mobilne z wykorzystaniem JavaScript lub TypeScript.","Flutter i Dart służą m.in. do tworzenia aplikacji na Androida i iOS z jednej bazy kodu."],"ZST:615":["Pseudoklasa :hover dopasowuje element, gdy wskaźnik nad nim się znajduje. Można wtedy zmienić np. kolor tła.","CSS nie ma standardowej pseudoklasy :click. Kliknięcie obsługuje m.in. zdarzenie click w JavaScript.",":over nie jest pseudoklasą CSS. Istnieje zdarzenie JavaScript mouseover.",":mouse nie jest standardowym selektorem stanu w CSS."],"ZST:616":["Factory Method oddziela tworzenie obiektu od korzystania z niego. Podklasa lub odpowiednia implementacja decyduje, jaki produkt powstanie.","Observer informuje subskrybentów o zmianie stanu obiektu.","Decorator opakowuje istniejący obiekt, aby dodać mu zachowanie bez zmiany jego klasy.","Adapter dopasowuje jeden interfejs do drugiego, aby istniejące elementy mogły ze sobą współpracować."],"ZST:617":["fetch() wysyła żądanie sieciowe i zwraca Promise z obiektem Response, gdy odpowiedź jest dostępna.","Elementy tablicy wybiera się np. za pomocą filter(). fetch nie przegląda tablicy.","Strukturę DOM zmieniają np. append() i remove(). Dane z fetch można wykorzystać do tych zmian w osobnym kroku.","Kolekcję można uporządkować przez sort() lub toSorted(). fetch nie wykonuje sortowania."],"ZST:618":["Przedmiotem testu jednostkowego jest pojedynczy element, np. funkcja. Zewnętrzną zależność można zastąpić testowym odpowiednikiem.","Test integracyjny sprawdza współpracę modułów, np. zapis formularza w bazie.","Test systemowy wykonuje się na zintegrowanej aplikacji jako całości.","Test akceptacyjny weryfikuje przydatność i spełnienie wymagań z perspektywy odbiorcy."],"ZST:619":["JSON odwzorowuje obiekty i tablice oraz łatwo przechodzi między kodem JavaScript i typowymi API webowymi.","XML też umożliwia wymianę strukturalnych danych, m.in. w usługach SOAP. W nowych webowych API częściej spotyka się JSON.","CSV dobrze przenosi tabele złożone z wierszy i kolumn. Dane zagnieżdżone łatwiej opisać w JSON.","YAML jest popularny przy konfiguracji i opisach systemów, np. w CI oraz Kubernetes. Rzadziej stanowi format odpowiedzi API."],"ZST:620":["Zdarzenie load obiektu window zachodzi po wczytaniu dokumentu i jego podstawowych zasobów zależnych. window.onload jest właściwością obsługi tego zdarzenia.","document.ready nie jest takim zdarzeniem przeglądarki. jQuery ready i DOMContentLoaded dotyczą gotowości drzewa DOM i zachodzą wcześniej.","page.complete nie jest standardowym zdarzeniem. Istnieje właściwość document.readyState, której wartością może być complete.","window.render nie jest standardowym zdarzeniem końca ładowania. Renderowanie może powtarzać się po zmianach dokumentu."],"ZST:621":["JWT opisuje sposób zapisu zestawu deklaracji w tokenie opartym na JSON. Podpis może chronić integralność, lecz zwykły podpisany token nie ukrywa treści.","JWT jest formatem tokenu. Token można przesłać np. nagłówkiem HTTP, ale sam nie ustala zasad komunikacji.","Bazy dokumentowe mogą przechowywać dokumenty podobne do JSON. JWT odnosi się do przenośnego tokenu z deklaracjami.","JWT to standard danych. Istnieją biblioteki do obsługi JWT, ale formularze waliduje się odrębnymi narzędziami."],"ZST:622":["Django to framework webowy Pythona. Zdecydowanie nie należy do ekosystemu JavaScript jako framework.","Angular jest frameworkiem front-endowym opartym na TypeScript, który kompiluje się do JavaScript.","Vue.js jest frameworkiem JavaScript do budowania interfejsów komponentowych.","React oficjalnie jest biblioteką JavaScript do interfejsów. Przy ścisłym rozróżnieniu biblioteki i frameworka odpowiedź D też daje się obronić."],"ZST:623":["Promise reprezentuje wynik operacji dostępny później, np. pobierania danych. Wynik lub błąd można obsłużyć przez then lub await i catch.","Zmienna przechowuje lub wskazuje wartość. Sama nie opisuje stanu operacji asynchronicznej.","Funkcja może być synchroniczna albo asynchroniczna. Sam typ Function nie daje mechanizmu oczekiwania na wynik.","Zwykły obiekt nie ma z definicji stanów oczekiwania, sukcesu i odrzucenia. Te zachowania zapewnia Promise."],"ZST:624":["PUT zastępuje reprezentację zasobu pod znanym adresem i jest idempotentne. Do częściowych zmian często stosuje się też PATCH.","GET odczytuje zasób. Standardowa semantyka tej metody nie przewiduje modyfikacji danych na żądanie klienta.","POST przekazuje dane do przetworzenia, często tworzy rekord. Może wywoływać zmiany, lecz PUT jest odpowiedzią o standardowej semantyce zastąpienia zasobu pod znanym adresem.","DELETE zleca usunięcie zasobu. Nie zapisuje jego nowej reprezentacji."],"ZST:625":["Minimum Viable Product zawiera dość funkcji, by oddać go odbiorcom i sprawdzić założenia produktu na ich podstawie.","Obsługa wielu typów danych nie definiuje MVP. Zakwestionowany jest zakres pierwszej wersji produktu.","„Najbardziej wartościowy program” nie jest rozwinięciem MVP w pracy produktowej.","MVP może opisywać produkt mobilny, lecz nie oznacza platformy testowej ani emulatora."],"ZST:626":["React nie wywołuje w cyklu życia komponentów klasy metody componentWillPublish().","componentDidMount() wywołuje się po zamontowaniu komponentu. To miejsce m.in. na rozpoczęcie subskrypcji.","componentWillUnmount() wywołuje się przed usunięciem komponentu i pozwala zakończyć subskrypcje.","componentDidUpdate() wywołuje się po aktualizacji komponentu będącego już na stronie."],"ZST:627":["Reguła @media pozwala dostosować styl do szerokości ekranu lub innych cech urządzenia, np. zmienić liczbę kolumn.","WebSocket utrzymuje dwukierunkowy kanał komunikacji. Nie steruje układem strony dla telefonu lub komputera.","REST API udostępnia zasoby aplikacji. Responsywność zależy od sposobu renderowania interfejsu.","Local Storage zapisuje wartości lokalnie w przeglądarce, np. preferencje. Nie zmienia samodzielnie układu strony."],"ZST:628":["Jenkins wykonuje zdefiniowany potok, np. po nowym commicie pobiera kod, uruchamia kompilację i publikuje artefakt.","Postman służy do tworzenia i testowania żądań API. Testy mogą być częścią potoku, ale narzędzie nie jest ogólnym serwerem CI.","Figma służy do projektowania i prototypowania interfejsów. Nie automatyzuje kompilacji kodu aplikacji.","Swagger i OpenAPI opisują interfejs API i mogą generować dokumentację lub kod. Nie zastępują serwera automatyzacji kompilacji."],"ZST:629":["ORM mapuje obiekty i ich pola na relacyjne tabele i kolumny. Zapis obiektu przekłada na operacje bazy.","Niezawodność operacyjna dotyczy utrzymania działania systemu. W tym kontekście ORM odnosi się do mapowania relacyjnego.","Organizacja adresowalnych zasobów może należeć do architektury webowej. Nie opisuje zamiany obiektów na rekordy tabel.","Renderowanie tworzy wynik prezentowany odbiorcy. ORM zajmuje się warstwą zapisu i odczytu danych."],"ZST:630":["HTML służy do oznaczania struktury treści, np. nagłówków i akapitów. Jest językiem znaczników.","Python pozwala zapisywać algorytmy i wykonywać instrukcje sterujące.","Ruby to język programowania, wykorzystywany m.in. przez Ruby on Rails.","Kotlin to język programowania z typowaniem statycznym, używany m.in. na Androidzie."],"ZST:631":["HTTPS chroni komunikację HTTP poprzez TLS. Zapewnia szyfrowanie transmisji i przy poprawnej weryfikacji certyfikatu potwierdza tożsamość serwera.","Zwykłe FTP nie szyfruje transmisji. FTPS i SFTP są osobnymi sposobami zapewnienia bezpiecznego transferu plików.","SMTP odpowiada za dostarczanie poczty. Może działać z TLS, ale sam skrót nie oznacza zabezpieczonej komunikacji webowej.","Zwykłe HTTP nie zapewnia szyfrowania połączenia. Dodanie TLS daje HTTPS."],"ZST:632":["Kontener uruchamia aplikację wraz z pakietami i plikami potrzebnymi w jej izolowanym środowisku. Korzysta z jądra systemu gospodarza.","Kontener może uruchomić usługę webową, ale sam nie jest graficznym edytorem ani menedżerem kodu.","W kontenerze można uruchomić bazę NoSQL. Izolacja aplikacji jest jednak czymś innym niż baza danych.","Testy UI można uruchomić w kontenerze, ale do wykonania testów potrzebne jest odrębne narzędzie, np. Selenium."],"ZST:633":["CSS Animations używa reguł @keyframes do opisania zmian w czasie, np. przesunięcia, koloru i przezroczystości.","SQL pobiera i zmienia dane w bazie. Wynik może dostarczyć dane do widoku, ale nie opisuje ruchu.","XML Schema opisuje dopuszczalną strukturę dokumentu XML. Nie określa przebiegu animacji strony.","Nagłówki HTTP przekazują metadane żądań i odpowiedzi. Samą animację definiuje styl lub skrypt strony."],"ZST:634":["Zależność przekazuje kod zewnętrzny, np. jako parametr konstruktora. Klasa może dzięki temu dostać rzeczywistą usługę albo zamiennik do testów.","Optymalizacja zapytania to np. dobór indeksu lub zmiana planu wykonania. Nie definiuje sposobu, w jaki obiekt uzyskuje zależności.","Kompilacja tłumaczy kod na inną postać wykonawczą. Przekazywanie obiektów zależnych odbywa się na poziomie projektu aplikacji.","Projekt UI dotyczy układu i interakcji. DI można zastosować np. do dostarczenia repozytorium zarówno warstwie widoku, jak i usługom."],"ZST:635":["camelCase zaczyna się małą literą i oznacza kolejne słowa wielką literą. Jest typową konwencją nazw zmiennych i funkcji, np. loadUser.","snake_case rozdziela słowa podkreślnikami. Jest używany w niektórych zespołach i API, lecz nie dominuje w typowym kodzie JavaScript.","PascalCase zaczyna się wielką literą. W JavaScript jest typowy np. dla klas i komponentów React, nie dla większości zwykłych zmiennych.","kebab-case występuje np. w klasach CSS, nazwach pakietów lub plików. Myślnik jest operatorem, więc nie może oddzielać słów w identyfikatorze JavaScript."],"ZST:636":["npm instaluje wpisane w package.json zależności z rejestru i utrwala ich wersje w pliku blokady.","Git przechowuje historię zmian plików. Może wersjonować package.json, ale według niego niczego nie instaluje.","Docker buduje i uruchamia obrazy kontenerów. W środku obrazu można uruchomić npm, który pobierze zależności projektu.","Postman wysyła żądania i pozwala testować API. Nie rozwiązuje wersji bibliotek JavaScript."],"ZST:637":["PWA to aplikacja webowa o właściwościach zbliżonych do natywnej, np. możliwej instalacji, a z service workerem także działania części funkcji offline.","PWA opisuje właściwości gotowej aplikacji. Można je uzyskać za pomocą różnych frameworków albo bez frameworka.","CMS organizuje publikowanie i edycję zawartości. Instalowalność lub pracę offline projektuje się osobno.","Biblioteka graficzna może animować elementy PWA, ale właściwości PWA zależą m.in. od manifestu i innych mechanizmów przeglądarki."],"ZST:638":["CSS opisuje style, np. kolor tekstu, margines oraz układ Flexbox lub Grid.","HTML określa znaczenie i strukturę elementów. Można podłączyć styl w dokumencie HTML, ale reguły nadal zapisuje się w CSS.","JavaScript odpowiada m.in. za zachowanie i może zmieniać klasy lub style. Składnię samych stylów określa CSS.","PHP najczęściej działa na serwerze i może wygenerować HTML lub CSS. Przeglądarka interpretuje styl jako CSS."],"ZST:639":["MongoDB przechowuje dokumenty w bazie NoSQL. Nie służy do prowadzenia repozytorium i zarządzania rewizjami plików.","Git jest rozproszonym systemem kontroli wersji. Lokalna kopia ma zwykle historię repozytorium.","SVN, czyli Subversion, jest scentralizowanym systemem kontroli wersji.","Mercurial jest rozproszonym systemem kontroli wersji, podobnie jak Git."],"ZST:640":["API definiuje operacje dostępne dla innego kodu oraz sposób przekazywania argumentów i odbierania wyników. Może to być np. metoda biblioteki lub punkt końcowy HTTP.","Narzędzie do testów UI klika i sprawdza ekran. API jest udostępnianą umową między komponentami, choć może być celem testów.","Kompresja ogranicza rozmiar danych, np. gzipem. API może z niej korzystać, ale funkcja API jest inna.","Silnik relacyjnej bazy przechowuje tabele i wykonuje zapytania. Może udostępniać API, tak jak wiele innych programów."],"ZST:641":["AJAX pozwala pobrać lub przesłać dane w tle, np. przez fetch. Skrypt może zaktualizować fragment strony bez pobierania na nowo dokumentu.","HTML5 opisuje strukturę i udostępnia elementy oraz funkcje platformy webowej. Samo oznaczenie elementu HTML nie pobiera nowych danych w tle.","SQL wykonuje zapytania do bazy. Przeglądarka może pośrednio wywołać takie zapytanie przez API, ale SQL nie aktualizuje jej widoku.","CSS3 opisuje wygląd i animacje. Może zmienić wygląd po interakcji, lecz samo nie wykona asynchronicznego żądania danych."],"ZST:642":["Mechanizm wykrywa obiekty, do których działający kod nie może już dotrzeć, i odzyskuje ich pamięć.","Szybsze sortowanie polega np. na doborze algorytmu lub ograniczeniu porównań. Odzyskiwanie pamięci nie porządkuje wartości.","Usunięcie elementu z widoku jest operacją na interfejsie. Jego pamięć może zostać odzyskana później, o ile nie ma już osiągalnej referencji.","Kompresja zmniejsza rozmiar przechowywanych danych. Garbage collector odzyskuje pamięć obiektów, których program już nie używa."],"ZST:643":["Express dostarcza serwerowe trasy i middleware dla Node.js. Jest frameworkiem webowym, więc wśród odpowiedzi to on nie służy do tworzenia i uruchamiania testów.","Mocha uruchamia testy JavaScript i pozwala grupować przypadki przez describe i it.","Jest uruchamia zestawy testów JavaScript i oferuje m.in. asercje oraz podstawianie zależności.","Jasmine to framework testowy z mechanizmem grupowania testów i porównywania wyników."],"ZST:644":["Lazy loading odkłada pobranie lub inicjalizację zasobu, np. zdjęcia poza ekranem, aż użytkownik go potrzebuje.","Pamięć podręczna pozwala ponownie użyć już pobranego zasobu. Lazy loading decyduje, kiedy pobrać go pierwszy raz.","Kompresja zmniejsza liczbę bajtów. Odroczone ładowanie może zadziałać równie dobrze bez zmiany formatu pliku.","Narzędzie pomiarowe obserwuje szybkość ładowania. Lazy loading to technika zmieniająca jego przebieg."],"ZST:645":["MongoDB przechowuje dokumenty BSON w kolekcjach. Jest przykładem dokumentowej bazy NoSQL.","MySQL jest silnikiem relacyjnej bazy, z tabelami oraz zapytaniami SQL.","PostgreSQL jest obiektowo-relacyjnym silnikiem SQL. Obsługa typu JSONB nie zamienia jego podstawowego modelu w NoSQL.","Standardowy Oracle Database w tym zestawie oznacza system relacyjny. Osobny produkt Oracle NoSQL Database to co innego."],"ZST:646":["Content Delivery Network dostarcza treści z rozproszonych lokalizacji, np. cache’uje obrazy na serwerach geograficznie blisko odbiorcy.","Przechodzenie między domenami jest możliwe dzięki odnośnikom i przekierowaniom. Nie jest rozwinięciem CDN.","CDN może dostarczać skompresowane pliki, lecz pojęcie oznacza całą sieć dostarczania treści, nie pojedynczy węzeł kompresji.","Treści można opisać np. w HTML. CDN zajmuje się dostarczeniem plików do odbiorcy, nie ich notacją."],"ZST:647":["React Native pozwala pisać kod aplikacji mobilnych w JavaScript lub TypeScript i wyświetlać interfejs przy użyciu komponentów natywnych.","Spring Boot służy głównie do budowania aplikacji serwerowych na JVM. Może dostarczyć API aplikacji mobilnej.","ASP.NET Core służy głównie aplikacjom webowym i API na platformie .NET. Nie zapewnia sam w sobie natywnego interfejsu mobilnego.","Django to framework serwerowy Pythona. Może zasilać aplikację mobilną danymi, ale nie odpowiada za jej interfejs."],"ZST:648":["CI regularnie integruje zmiany i sprawdza je automatycznymi kompilacjami i testami. Continuous delivery utrzymuje kod gotowy do wdrożenia, a continuous deployment może automatycznie wdrażać go dalej.","Projektowanie interfejsu dla klienta może poprzedzać kodowanie. CI/CD opisuje dalszy proces integracji, testowania i wydawania zmian.","Implementacja i dostarczanie kodu są częścią pracy, ale nie wyjaśniają automatycznej ciągłej integracji i weryfikacji zmian.","Izolacja komponentów jest decyzją architektoniczną. CI/CD działa także w projekcie wdrażanym jako jedna aplikacja."],"ZST:649":["Element <video> pozwala osadzić nagranie i opcjonalnie wyświetlić kontrolki odtwarzania, np. przez atrybut controls.","HTML nie definiuje elementu <media> do filmów. Element <source> wskazuje źródło pliku wewnątrz <video> albo <audio>.","HTML nie definiuje elementu <movie> do osadzania nagrania.","HTML nie definiuje elementu <player> jako odtwarzacza. Kontrolki można włączyć atrybutem controls w elemencie <video>."],"ZST:651":["Figma umożliwia tworzenie ekranów, komponentów i prototypów z przejściami. Nadaje się do przygotowania makiet przed implementacją.","Jenkins automatyzuje kompilowanie, testowanie i wdrażanie. Makietę należy stworzyć w narzędziu projektowym.","Postman testuje żądania i odpowiedzi API. Nie pozwala zaprojektować układu ekranu aplikacji.","Webpack łączy moduły projektu i przygotowuje zasoby wynikowe. Nie służy do rysowania interfejsu."],"ZST:652":["Binary Search szuka wartości w uporządkowanych danych, zawężając zakres o połowę. Wymaga porządku, lecz sam go nie tworzy.","Quick Sort dzieli dane według elementu odniesienia i sortuje powstałe części.","Merge Sort dzieli dane, sortuje części, a następnie scala je w uporządkowaną całość.","Bubble Sort porównuje sąsiednie elementy i zamienia je, aż dane będą uporządkowane."],"ZST:653":["GraphQL pozwala klientowi opisać, których pól potrzebuje, a środowisko wykonawcze rozwiązuje to zapytanie według schematu API.","GraphQL operuje na relacjach między danymi, ale sam nie rysuje wykresów ani diagramów.","Serwer GraphQL może pobierać dane z bazy relacyjnej, grafowej lub innego źródła. Nie jest bazą danych.","Odpowiedź GraphQL często jest zakodowana w JSON. GraphQL definiuje zapytania do API oraz sposób ich wykonania."],"ZST:654":["SVG reprezentuje wykresy i ilustracje jako skalowalne kształty wektorowe. Można zmieniać ich atrybuty i animować je w przeglądarce.","SVG ma składnię XML, ale sam XML nie określa znaczenia kształtu, jego współrzędnych ani animacji.","CSV może dostarczyć wartości do wykresu. Do ich narysowania potrzebna jest np. reprezentacja SVG.","JSON może przenieść dane lub konfigurację wykresu, ale nie wyświetla grafiki samodzielnie."],"ZST:655":["WebSocket daje utrzymywane połączenie, w którym klient i serwer mogą samodzielnie wysyłać wiadomości, np. w czacie. Klasyczna wersja działa nad TCP.","Aplikację używającą WebSocket można testować. Sam WebSocket definiuje komunikację, a nie wykonywanie testów.","WebSocket obsługuje ramki tekstowe i binarne. To protokół transmisji, a format treści wiadomości ustala aplikacja.","Biblioteka formularzy zarządza m.in. wartościami i walidacją pól. WebSocket może przesyłać dane między aplikacją a serwerem."],"ZST:656":["componentDidMount() wywołuje się po zamontowaniu komponentu klasowego. Można wtedy korzystać z zamontowanych elementów i rozpocząć subskrypcję.","Historyczne componentWillMount() dotyczy etapu przed zamontowaniem. Jest też przestarzałą nazwą metody cyklu życia.","componentDidUpdate() dotyczy kolejnych aktualizacji zamontowanego już komponentu. Nie jest wywoływane przy pierwszym montażu.","componentWillUnmount() wywołuje się przed usunięciem komponentu. To moment na zwolnienie zasobów."],"ZST:657":["W TDD najpierw powstaje test oczekiwanego zachowania, potem kod, przez który test przechodzi, a na końcu można uporządkować implementację.","Dokumentacja typów nie jest etapem cyklu TDD. Ważny jest test, który może wykryć brak oczekiwanego zachowania.","Projekt techniczny może być opisany w osobnym dokumencie. TDD odnosi się do kolejności pisania testu i kodu.","Plan wdrożenia opisuje organizację publikacji systemu. TDD pracuje na etapie implementacji."],"ZST:658":["SEARCH jest poprawną, zarejestrowaną przez IANA metodą rozszerzenia WebDAV według RFC 5323. Klucz traktuje ją jak metodę spoza podstawowego zestawu, ale pytanie tego nie precyzuje.","GET to standardowa metoda odczytu reprezentacji zasobu.","POST to standardowa metoda przekazania danych do przetworzenia przez zasób.","DELETE to standardowa metoda żądająca usunięcia powiązania zasobu z jego adresem. Każda z podanych metod jest poprawna, jeśli uwzględnić rozszerzenia."],"ZST:659":["Normalizacja porządkuje zależności i ogranicza wielokrotny zapis tego samego faktu. Dzięki temu łatwiej uniknąć anomalii wstawienia, aktualizacji i usunięcia.","Integralność zyskuje dzięki spójnym zależnościom. Zmniejszenie rozmiaru bywa skutkiem ubocznym, a nie celem kosztem poprawności.","Celowe powielanie danych dla szybszego odczytu bywa denormalizacją. Wymaga dodatkowego dbania o spójność.","Rozbicie tabel może dać więcej tabel, ale wykonuje się je ze względu na zależności między danymi. Sam wzrost liczby tabel nie jest celem."],"ZST:660":["Ponowne używanie kodu bywa pożyteczne, lecz nie jest nazwą żadnej z pięciu zasad SOLID.","Single Responsibility Principle to litera S. Klasa lub moduł powinny mieć jeden główny powód do zmiany.","Open/Closed Principle to litera O. Zachowanie powinno dać się rozszerzyć przy ograniczaniu koniecznych zmian istniejącego kodu.","Dependency Inversion Principle to litera D. Zależności między warstwami należy opierać na abstrakcjach."],"ZST:661":["JavaScript nie ma wbudowanego typu Integer. Zwykłe liczby całkowite używają typu Number, a do dowolnie dużych liczb całkowitych służy BigInt.","Boolean jest typem prostym zawierającym true i false.","String to typ prosty reprezentujący tekst.","Object to typ, do którego należą m.in. zwykłe obiekty, tablice i funkcje."],"ZST:662":["W XSS przeglądarka innej osoby może zinterpretować niezaufaną treść jako kod strony. Odpowiednie kodowanie danych w kontekście wyjścia pomaga temu zapobiec.","Optymalizacja zmniejsza np. czas renderowania lub rozmiar skryptu. XSS jest problemem bezpieczeństwa.","Framework front-endowy pomaga budować układ i interakcje. Ochrona przed XSS jest odrębnym wymaganiem.","Protokoły takie jak HTTP i WebSocket definiują komunikację. XSS określa klasę błędów w aplikacjach webowych."],"ZST:663":["Monolit grupuje funkcje w jedną jednostkę wdrażania. W mikroserwisach funkcje dzieli się pomiędzy odrębnie uruchamiane usługi.","Niezależne wdrożenie pozwala aktualizować jedną usługę bez przebudowy całej aplikacji.","Komunikacja przez API lub komunikaty pozwala usługom wywoływać się bez łączenia ich w jeden proces.","Można zwiększyć liczbę instancji jednej przeciążonej usługi bez skalowania pozostałych."],"ZST:664":["BEM rozwija się jako Block, Element, Modifier. W nazwie menu__item_active widać blok menu, element item i modyfikator active.","Rozszerzenia przeglądarek są osobnymi programami. Skrót BEM opisuje organizację nazw CSS.","Szyfrowanie danych na backendzie jest działaniem ochronnym. BEM określa znaczenie klas, nie ukrywa danych.","Bootstrap ma własne nazwy komponentów, a BEM jest niezależną konwencją nazewniczą."],"ZST:665":["React Native tworzy UI mobilne. Projekty mogą też udostępnić wersję webową przez zgodną warstwę React Native for Web. Sam React Native skupia się na platformach natywnych.","Angular skupia się na webie, ale może też tworzyć hybrydowe aplikacje mobilne, np. z Ionic. Przy szerokim rozumieniu pytania to również możliwy wybór.","Vue.js buduje UI webowe. Może być też wykorzystany w aplikacji mobilnej z dodatkowym środowiskiem, np. przez hybrydową warstwę webową.","jQuery ułatwia operacje na DOM i obsługę zdarzeń w przeglądarce. Nie oferuje własnej warstwy natywnych komponentów mobilnych."],"ZST:666":["Deep linking prowadzi użytkownika bezpośrednio do konkretnego widoku lub zasobu. Sam mechanizm nie zmniejsza wagi ani kosztu ładowania strony.","Minifikacja zmniejsza rozmiar kodu, np. usuwając zbędne znaki. Pozwala wysłać mniej danych.","Lazy loading opóźnia pobranie zasobów, których użytkownik jeszcze nie potrzebuje. Może odciążyć pierwsze załadowanie.","CDN dostarcza treści z bliższego węzła i może odciążyć serwer źródłowy, ograniczając opóźnienia."],"ZST:667":["REST organizuje API wokół reprezentacji zasobów i ograniczeń architektonicznych, np. bezstanowości. W praktyce API często używa operacji HTTP takich jak GET i PUT.","Framework testowy może wywoływać endpointy REST. REST określa sposób projektowania API.","HTTP może przenosić dane, ale REST jest stylem architektonicznym. Treścią odpowiedzi może być np. JSON lub obraz.","Biblioteka bazy wykonuje operacje na danych. API REST może ją wykorzystywać za kulisami, lecz opisuje interfejs dostępny klientom."],"ZST:668":["Silnik przygotowuje powiązania nazw przed wykonaniem instrukcji. Nie przesuwa fizycznie kodu: funkcja może być od razu dostępna, var ma początkowo undefined, a let i const przed inicjalizacją są niedostępne.","Hoisting wpływa na widoczne zachowanie języka, np. dostępność funkcji przed miejscem deklaracji. Nie jest tylko sposobem przyspieszania programu.","Odzyskiwanie pamięci nieosiągalnych obiektów to garbage collection. Hoisting dotyczy przygotowania deklaracji.","Zewnętrzne skrypty ładuje m.in. element script lub import. Hoisting dotyczy wiązania nazw w zakresie."],"ZST:669":["package.json zawiera metadane projektu, listy zależności i skrypty npm. Formatem pliku jest JSON, a package.json to jego ustalona nazwa.","Niektóre biblioteki mogą czytać XML, ale config.xml nie jest standardowym manifestem projektu Node.js.","Projekty mogą mieć własną konfigurację INI. npm nie odczytuje z settings.ini zależności i skryptów projektu.","Node.js nie oczekuje w katalogu projektu standardowego pliku node.config. Osobne narzędzia mogą używać własnych plików konfiguracyjnych."],"ZST:670":["Zdarzenie po obsłużeniu na elemencie docelowym może dotrzeć do jego rodziców. Umożliwia to np. obsługę kliknięć wielu przycisków przez wspólny element nadrzędny.","Wspólna obsługa przez rodzica może oszczędzić słuchacze, ale bubbling oznacza sam kierunek propagacji zdarzenia.","Kolejka zdarzeń i pętla zdarzeń ustalają moment wykonania kodu. Bubbling ustala, do których elementów w DOM może dotrzeć jedno zdarzenie.","Konsola może pokazać błąd obsługi zdarzenia. Propagacja odbywa się w drzewie DOM."],"ZST:671":["W JavaScript metoda to funkcja powiązana z właściwością obiektu, a nie odrębny typ wartości.","Instrukcja return może zwrócić obiekt, np. z danymi użytkownika.","Brak instrukcji return daje wartość undefined.","Funkcja wykonująca dodawanie może zwrócić wynik typu number."],"ZST:672":["Webpack śledzi importy od punktu wejścia i składa moduły w pliki do uruchomienia w przeglądarce.","Interfejs mobilny tworzy np. React Native. Webpack przygotowuje pliki do wdrożenia.","Jest lub Vitest uruchamia testy i sprawdza asercje.","Baza danych przechowuje i wyszukuje rekordy, podczas gdy Webpack przetwarza kod i zasoby."],"ZST:673":["Po utworzeniu wartości jej stan pozostaje stały. Aktualizacja daje nową wartość.","Przypisywanie funkcji do zmiennych wynika z traktowania funkcji jako wartości pierwszej klasy.","Niezmienność może ułatwiać współbieżność, lecz nie gwarantuje wykonywania równoległego.","Odzyskiwanie pamięci obiektów to zadanie mechanizmu garbage collection."],"ZST:674":["Webpack przetwarza moduły i przygotowuje paczki plików. Nie utrzymuje stanu komponentów.","Redux przechowuje stan w store i aktualizuje go na podstawie akcji.","MobX obserwuje dane i reaguje na zmiany stanu.","Context API może przekazywać współdzielony stan do potomków, zwykle razem z useState lub useReducer."],"ZST:676":["map() buduje nową tablicę z wyników funkcji wywołanej dla kolejnych elementów. Samo map() nie zmienia tablicy wejściowej.","splice() usuwa, podmienia lub wstawia elementy bezpośrednio w tablicy wejściowej.","sort() zmienia kolejność elementów w tej samej tablicy. Wersja tworząca kopię to toSorted().","push() dopisuje elementy do tablicy i zwraca jej nową długość."],"ZST:677":["Rebase odtwarza serię commitów na nowej podstawie, przez co ich identyfikatory zwykle się zmieniają.","Nowe repozytorium zakłada git init.","Konflikt może wystąpić w trakcie rebase. Po ręcznej naprawie git rebase --continue wznawia operację.","Kopię repozytorium można przygotować przez git clone lub git bundle."],"ZST:678":["IndexedDB przechowuje w przeglądarce dane indeksowane lokalnie i udostępnia transakcje.","Indeks wyszukiwarki opisuje strony WWW. IndexedDB przechowuje dane wybranej aplikacji u użytkownika.","IndexedDB działa po stronie klienta i nie wykonuje zapytań SQL.","API oferuje własne indeksy obiektów i transakcje, podczas gdy format pliku określa sposób zapisu danych."],"ZST:679":["Canvas udostępnia obszar do rysowania przez API JavaScript, np. kontekst 2D.","HTML nie definiuje znacznika draw służącego do rysowania.","HTML nie definiuje osobnego elementu graphic.","SVG także rysuje grafikę, ale jako elementy wektorowe w dokumencie. Polecenie jest zbyt szerokie, żeby jednoznacznie odrzucić SVG."],"ZST:680":["Shadow DOM umożliwia tworzenie odrębnego drzewa DOM i zakresu stylów komponentu. Nie jest granicą bezpieczeństwa JavaScriptu.","Cienie wizualne dodaje się np. przez CSS box-shadow.","Grafikę 3D może renderować np. WebGL. Shadow DOM organizuje strukturę komponentu.","Virtual DOM to reprezentacja w pamięci na potrzeby aktualizacji widoku. Shadow DOM jest faktycznym drzewem w przeglądarce."],"ZST:681":["Lighthouse wykonuje audyt strony i raportuje metryki ładowania, m.in. LCP.","Postman jest używany do wysyłania żądań i testowania API.","Docker opakowuje środowisko aplikacji w kontener. Pomiar wydajności strony wymaga osobnego narzędzia.","Webpack buduje paczki. Rozmiary paczek wpływają na wydajność, ale Webpack sam nie wykonuje pełnego audytu strony."],"ZST:682":["Wasm to format binarnych modułów wykonywanych przez odpowiednie środowisko, w tym przeglądarkę.","Do automatyzacji testów przeglądarkowych używa się np. Playwrighta lub Cypressa.","Aplikacje mobilne można tworzyć np. w React Native. Wasm jest formatem wykonywalnego kodu.","CSS może być dołączany do aplikacji przez narzędzie budujące lub przez HTML. Nie wymaga Wasm."],"ZST:683":["Service worker może obsługiwać żądania i udostępniać zapisane zasoby, dzięki czemu aplikacja działa także offline.","Renderowanie DOM to mechanizm przeglądarki wykorzystywany przez zwykłe strony i PWA.","PWA działa przy użyciu standardowych interfejsów webowych i nie musi dostarczać osobnej maszyny wirtualnej.","Koder mediów przetwarza audio lub wideo. PWA może działać bez obsługi mediów."],"ZST:684":["Dane od użytkownika zostają potraktowane przez bazę jako część polecenia SQL. Parametryzacja oddziela dane od kodu zapytania.","Optymalizacja zmienia np. plan wykonania i indeksy, aby przyspieszyć poprawne zapytanie.","Import służy do wczytywania rekordów z pliku lub innego systemu.","Automatyczne budowanie zapytań może odbywać się bezpiecznie z użyciem parametrów."],"ZST:685":["Wspólny schemat wiąże cykle zmian usług. Mikroserwisy zwykle odpowiadają samodzielnie za swoje dane.","Niezależne wydania są charakterystyczne. Jedna usługa może być wdrożona bez wydania całego systemu.","Izolacja ogranicza zasięg awarii, o ile połączenia między usługami są na to przygotowane.","Osobna odpowiedzialność za usługę umożliwia zespołom samodzielny rozwój i wdrażanie."],"ZST:686":["CSS Grid rozmieszcza elementy jednocześnie w wierszach i kolumnach.","Zmniejszanie rozmiaru CSS zapewnia np. minifikacja. Grid deklaruje układ.","Pliki grafiki mogą używać formatu PNG lub SVG. Grid określa położenie elementu.","Grid to funkcja CSS dostępna bez instalowania biblioteki komponentów."],"ZST:687":["Debounce zwykle uruchamia funkcję po przerwie w serii wywołań, np. po zakończeniu wpisywania tekstu.","Zdarzenia nadal powstają. Opóźniane jest wykonanie ich reakcji.","Debounce jest zachowaniem w czasie działania programu, niezależnym od kompilacji.","Odśmiecanie pamięci i zasięg zmiennych to odrębne mechanizmy."],"ZST:689":["CORS pozwala serwerowi wskazać przez nagłówki, którym pochodzeniom przeglądarka może udostępnić odpowiedź. Pochodzenie obejmuje protokół, host i port.","Bazy danych komunikują się przez własne protokoły. CORS dotyczy polityki przeglądarki.","Aplikacja natywna może wywoływać HTTP bez przeglądarkowej kontroli CORS.","Nagłówki cache i kompresja pomagają przyspieszyć ładowanie. CORS dotyczy zasad dostępu między pochodzeniami."],"ZST:690":["Utrzymywanie niskiej złożoności funkcji ułatwia czytanie i testowanie, więc maksymalizowanie jej przeczy zasadom czystego kodu.","Wyraziste nazwy i prosta struktura sprawiają, że intencję widać w kodzie.","Ograniczenie odpowiedzialności funkcji ułatwia jej rozwijanie i testowanie.","Spójne nazewnictwo ułatwia rozpoznawanie wspólnych pojęć w projekcie."],"ZST:691":["Redux utrzymuje stan w store, a reduktory wyznaczają nowy stan na podstawie akcji.","Do budowy aplikacji mobilnej można użyć np. React Native. Redux nadaje się też do stron i innych aplikacji.","Zarządzanie stanem może wpływać na wydajność, ale Redux nie jest narzędziem do jej mierzenia ani automatycznego przyspieszania Reacta.","Historię zmian kodu śledzi np. Git. Redux organizuje aktualny stan działającej aplikacji."],"ZST:692":["Singleton ogranicza tworzenie do jednej instancji danego typu w przyjętym zakresie i zapewnia do niej dostęp.","Observer powiadamia obserwatorów o zmianie. Może działać z dowolną liczbą instancji.","Factory ukrywa sposób tworzenia obiektów. Sama nie ogranicza ich liczby.","Decorator opakowuje obiekt i rozszerza jego zachowanie."],"ZST:693":["localStorage zapisuje pary klucz–wartość w obrębie pochodzenia strony i zachowuje je między sesjami, o ile użytkownik lub przeglądarka ich nie usunie.","Zwykła zmienna w pamięci RAM znika po zamknięciu lub przeładowaniu strony.","localStorage jest obsługiwane przez przeglądarkę użytkownika bez połączenia z bazą na serwerze.","Przeglądarka udostępnia API kluczy i wartości. Dane nie wygasają automatycznie po zakończeniu sesji."],"ZST:695":["Dyrektywy takie jak v-if są kojarzone z Vue. W React warunki zapisuje się m.in. zwykłymi wyrażeniami JavaScript w JSX.","JSX łączy składnię podobną do HTML z wyrażeniami JavaScript przy opisie komponentu.","Virtual DOM służy jako model widoku na potrzeby obliczenia zmian w React.","Hooki takie jak useState i useEffect umożliwiają komponentom funkcyjnym korzystanie ze stanu i efektów."],"ZST:696":["Destrukturyzacja rozpakowuje pozycje tablicy lub właściwości obiektu, np. const {id} = user.","Nieużywany kod może usuwać optymalizator. Destrukturyzacja wprowadza powiązania zmiennych.","Przypisywane wartości zachowują swój typ, o ile nie wykonasz dodatkowej konwersji.","Zapis określa, które wartości przypisać. Jest widoczny dla programisty, niezależnie od optymalizacji."],"ZST:697":["Cypress automatyzuje użycie przeglądarki, na przykład wpisanie danych do formularza i sprawdzenie komunikatu. Ma także tryb testów komponentów.","Biblioteki takie jak MUI dostarczają gotowe elementy interfejsu. Cypress może je testować.","Cypress uruchamia testy, podczas gdy baza danych służy do zapisu i odczytu danych.","Kompilację TypeScript wykonuje np. tsc. Testy korzystają z wyniku przygotowania kodu."],"ZST:698":["Kompilacja sprawdza m.in. składnię i typy, ale „testy kompilacyjne” nie są standardowym poziomem testów jak pozostałe trzy. Można jednak pisać testy sprawdzające, czy kod przechodzi kompilację.","Testy jednostkowe sprawdzają mały fragment, np. pojedynczą funkcję obliczeniową.","Testy integracyjne sprawdzają działanie połączonych elementów, np. serwisu z bazą.","Test end-to-end wykonuje całą ścieżkę użytkownika, np. od logowania do zakupu."],"ZST:699":["Dostawca chmury przydziela zasoby i obsługuje infrastrukturę, a programista dostarcza funkcję albo usługę.","Kod back-end nadal może działać w modelu serverless jako zarządzana funkcja.","Zarządzana baza SQL może działać w tym modelu. Rodzaj bazy nie definiuje serverless.","Kompilacja w przeglądarce jest działaniem po stronie klienta. Serverless dotyczy obsługi zasobów w chmurze."],"ZST:700":["Docker buduje obrazy zawierające aplikację i zależności oraz uruchamia z nich kontenery.","MongoDB jest przykładem bazy NoSQL. Docker może uruchomić ją w kontenerze.","Framework mobilny dostarcza elementy i API do budowy aplikacji. Docker dostarcza jej środowisko uruchomieniowe.","Narzędzia takie jak Lighthouse mierzą wydajność strony. Docker może odtworzyć środowisko pomiaru."],"ZST:701":["„Routing Database” nie jest standardowym modelem danych w tym zestawie. Tabele routingu służą do wybierania tras w sieci.","Model relacyjny przechowuje dane w tabelach i używa relacji między rekordami.","Model grafowy przechowuje węzły i łączące je krawędzie.","Model dokumentowy przechowuje odrębne dokumenty o możliwej zagnieżdżonej strukturze."],"ZST:702":["ESLint analizuje kod bez uruchamiania i stosuje reguły wykrywające np. nieużywane zmienne.","Babel może przekształcać nowszą składnię na starszy JavaScript. ESLint zgłasza naruszenia reguł.","Frameworki testowe wykonują kod i asercje. ESLint sprawdza zapis kodu.","npm, pnpm lub Yarn instalują zależności. ESLint korzysta z zainstalowanych reguł."],"ZST:703":["Powtórne GET ma ten sam zamierzony wpływ na stan serwera co pojedyncze wywołanie, nawet gdy odczytana treść się zmienia.","Ponowny POST może np. utworzyć kolejny zasób. Idempotencja wymaga dodatkowego mechanizmu.","PATCH może zwiększać licznik przy każdym wywołaniu. Nie jest z definicji idempotentny.","CONNECT ustanawia tunel. HTTP nie zalicza tej metody do metod idempotentnych."],"ZST:704":["Po pierwszym załadowaniu dokumentu kod po stronie klienta zmienia widok i może aktualizować adres bez przeładowania całości.","SPA opisuje sposób działania aplikacji webowej. Nie określa metody projektowania interfejsu mobilnego.","Format danych taki jak JSON może być używany przez SPA, ale nie jest rodzajem aplikacji.","Techniki optymalizacji, np. dzielenie paczek, można stosować niezależnie od architektury SPA."],"ZST:705":["TypeScript sprawdza typy statycznie przed uruchomieniem. Jego typy zwykle znikają w wygenerowanym JavaScripcie.","JavaScript sprawdza typy wartości w czasie wykonania. Ta sama zmienna może kolejno przechowywać liczbę i napis.","PHP pozwala deklarować typy, ale zasadniczo sprawdza je w czasie działania.","Ruby używa dynamicznego typowania. Zmienne nie mają ustalonego z góry typu wartości."],"ZST:706":["Ponieważ y jest napisem, operator + zamienia 5 na napis i skleja obie wartości. Wynik to tekst „510”.","15 byłoby wynikiem po konwersji y na liczbę albo zapisaniu go bez cudzysłowu.","JavaScript dopuszcza połączenie napisu i liczby. Nie ma tu błędu wykonania.","Obie zmienne zostały przypisane i wyrażenie wyznacza konkretną wartość."],"ZST:707":["filter zachowuje 2 i 4, bo tylko dla nich reszta z dzielenia przez dwa wynosi zero.","Ten zestaw zawiera liczby nieparzyste i wynikałby z warunku num % 2 !== 0.","Pierwotna tablica pozostaje cała, ale konsola wypisuje nową tablicę result.","Tekst „2,4” można uzyskać przez join. filter zwraca tablicę, a log dostaje ją bez konwersji."],"ZST:708":["Kolejne wywołania dają iloczyn 5 × 4 × 3 × 2 × 1 = 120.","24 jest wartością silnia(4). Pierwsze wywołanie mnoży ją jeszcze przez 5.","60 powstałoby po pominięciu mnożenia przez 2. Warunek kończy rekurencję dopiero przy n = 1.","Pierwsze wywołanie zwraca 5 razy wynik wywołania dla 4. Sam argument nie jest wynikiem."],"ZST:709":["continue pomija parzyste i dodaje tylko 1 + 3 + 5 + 7 + 9 = 25.","45 to suma 0–9 bez pomijania któregokolwiek składnika.","30 nie wynika z zakresu 0–9. Jedyna aktualizacja x dodaje w każdej nieparzystej iteracji dokładnie i.","20 to suma wartości parzystych 0 + 2 + 4 + 6 + 8. Te wartości omija continue."],"ZST:710":["Obiekt dog korzysta z nadpisanej metody Dog.speak, a odziedziczony konstruktor ustawia name na Rex.","Ten komunikat pochodzi z Animal.speak. W obiekcie Dog zostaje ona przesłonięta.","Dog.speak zawiera return i zwraca gotowy napis.","speak jest zdefiniowana w Dog. Wywołanie istniejącej metody jest poprawne."],"ZST:711":["$result przyjmuje kolejno 0, 5 i 8. Wartości po 8 są mniejsze, więc maksimum pozostaje bez zmian.","24 jest sumą wszystkich elementów. Kod zastępuje wynik, kiedy znajdzie większą liczbę.","5 jest pierwszym kandydatem, lecz później pętla trafia na 8.","7 jest ostatnim elementem, ale warunek 7 > 8 jest fałszywy."],"ZST:712":["typeof null zwraca historyczne object, undefined daje undefined, tablica daje object, a NaN jest typu number.","Operator typeof nie zwraca kategorii null ani array. Tablicę można rozpoznać przez Array.isArray.","Pierwszy, drugi i czwarty wynik się zgadzają. Tablica przez typeof daje object.","NaN oznacza szczególną wartość liczbową. typeof zwraca wtedy number."],"ZST:713":["Split rozdziela dwa słowa. Select zmienia pierwszą literę każdego, a Join z pustym separatorem skleja Hello i World.","ToUpper działa wyłącznie na s[0], a łączenie przez pusty separator usuwa spację.","Taki wynik dałby separator ze spacją. Kod używa pustego separatora.","Wynik ma wielkie H i W po wykonaniu char.ToUpper na początku słów."],"ZST:714":["Literały a oraz b wskazują ten sam obiekt z puli. new tworzy odrębny obiekt c, a equals porównuje zawartość.","a == c jest false, bo == dla tych obiektów sprawdza tożsamość.","a == b jest true, ponieważ identyczne literały napisowe są internowane.","a.equals(c) jest true mimo różnych referencji, bo oba napisy mają tę samą treść."],"ZST:715":["Po rozwiązaniu obietnicy pierwszy then wypisuje success. Drugi dostaje wartość first then zwróconą przez pierwszy.","Drugi then czeka na wynik pierwszego. Nie może wypisać go przed success.","Pierwszy then zwraca napis, więc łańcuch przechodzi do następnego handlera.","Przed zwróceniem first then pierwszy handler wypisuje wartość obietnicy, czyli success."],"ZST:716":["filter zachowuje laptop za 1000 i tablet za 750. map zastępuje obiekty ich nazwami.","Cena telefonu wynosi 500 i nie spełnia warunku price > 600.","Tak wygląda wynik po samym filter. map zostawia tylko nazwy.","Mapa działa po filtrze. Telefon jest usunięty wcześniej."],"ZST:717":["Licznik rośnie przed wypisaniem, a continue pomija 3. Pętla zaczynająca iterację od i = 4 zwiększa je do 5 i wypisuje 5.","Początkowe 0 nigdy nie trafia do console.log, bo przed pierwszym logiem działa i++.","Warunek i === 3 uruchamia continue przed logowaniem.","Kod wypisuje po zwiększeniu i, więc nie wypisze 0. Pomija 3 i osiąga 5."],"ZST:718":["Domyślna lista powstaje raz przy definicji. Wywołania bez drugiego argumentu dopisują 1, 2 i 4 do niej, a osobne [] dostaje 3.","Taki wynik dałoby tworzenie nowej listy przy każdym wywołaniu bez argumentu.","Argument [] jest oddzielną listą. Nie podmienia wartości domyślnej.","Trzecie wywołanie nie zapisuje 3 do listy używanej domyślnie. append dopisuje na koniec."],"ZST:719":["new ustawia name na John. Wywołanie metody znalezionej na prototypie używa person jako this.","Właściwość name istnieje, ponieważ przypisał ją konstruktor.","sayHello jest osiągalna przez łańcuch prototypów instancji.","Interpolacja dotyczy this.name, któremu przypisano napis, a nie całego obiektu."],"ZST:720":["Reprezentacja binarna ma ograniczoną dokładność. Suma daje 0.30000000000000004, co przy === nie jest równe liczbie 0.3.","To wynik ścisłej arytmetyki dziesiętnej. JavaScript dla tych wartości wykonuje obliczenia binarne.","Porównanie faktycznie daje false, ale drugie logowanie pokazuje niezaokrąglony wynik typowej konsoli.","Ścisła równość porównuje obie wartości bez tolerancji, więc różnica daje false."],"ZST:721":["Prefiks $ oznacza interpolację. W nawiasach klamrowych podstawiane są wartości zmiennych i wynik wyrażenia 5 + 10.","{x} i {y} są zastępowane wartościami 5 oraz 10.","Interpolacja oblicza całe wyrażenie x + y. Nie wypisuje jego zapisu.","Zapis $\"...\" z wyrażeniami w klamrach jest poprawną składnią interpolacji w C#."],"ZST:722":["Dla każdego i jest n wartości j, a dla każdej pary i, j kolejnych n wartości k. Przypisanie wykona się n³ razy.","Dwie pętle dawałyby n². Wewnętrzna pętla zwiększa liczbę iteracji jeszcze n razy.","Żadna pętla nie zmienia licznika geometrycznie ani nie dzieli zakresu na połowy.","Przetwarzanie jednej osi miałoby koszt liniowy, ale kod iteruje po trzech."],"ZST:723":["filter pozostawia 2 i 4. map podwaja te liczby do 4 i 8, a list tworzy listę wyników.","To podwojone liczby nieparzyste. Warunek x % 2 == 0 wybiera parzyste.","Dostaniesz tę listę po samym map zastosowanym do całego zestawu.","data pozostaje takie samo, ale wypisywany jest result po filtrze i przekształceniu."],"ZST:724":["Axios obsługuje asynchroniczne żądania HTTP przez obietnice. Polecenie nie uzasadnia rankingu popularności, a testowalność zależy od projektu kodu.","Moment.js służy do operacji na datach i czasie.","D3.js służy głównie do wizualizacji danych w dokumentach webowych.","Underscore.js to zestaw funkcji narzędziowych. Nie służy przede wszystkim do wykonywania i testowania żądań asynchronicznych."],"ZST:725":["Spread w wywołaniu rozwija wartości iterowalne na argumenty, a w literale obiektu kopiuje własne wyliczalne właściwości do nowego obiektu.","Można połączyć tablice przez spread w literale, ale zapis nie scala automatycznie różnych typów.","Typ rozpoznaje się np. przez typeof albo Array.isArray.","Liczbę zamienia w tekst np. String(liczba). Sama liczba nie jest iterowalna."],"ZST:726":["CSRF to Cross-Site Request Forgery. Polega na nakłonieniu przeglądarki do wysłania niezamierzonego żądania w kontekście zalogowanej sesji.","Renderowanie po stronie klienta to CSR i dotyczy sposobu budowania widoku.","Nazwa opisuje rzekomy filtr odpowiedzi. Skrót CSRF dotyczy fałszerstwa żądania.","CSS to arkusze stylów. CSRF dotyczy bezpieczeństwa żądań, a nie wyglądu formularzy."],"ZST:727":["Element <video> osadza film i może udostępnić własne kontrolki odtwarzania.","HTML nie definiuje znacznika <media>. Do wyboru źródła służy np. <source> wewnątrz <video>.","HTML nie definiuje znacznika <film>.","Odtwarzanie można wywołać metodą play() elementu multimedialnego. Nie istnieje odpowiadający jej znacznik <play>."],"ZST:728":["Panel Performance rejestruje wykonywanie skryptów, renderowanie i zdarzenia na osi czasu.","Webpack buduje pliki wyjściowe. Może pomóc analizować wielkość paczek, ale nie zastępuje profilu wykonywania kodu.","Babel przekształca składnię JavaScript. Nie rejestruje wykonywania aplikacji w przeglądarce.","npm instaluje pakiety i uruchamia skrypty projektu. Sam nie wykonuje profilu strony."],"ZST:729":["Podzapytanie oblicza średnią pensję. WHERE zostawia pracowników powyżej niej, a COUNT(*) liczy pozostawione wiersze.","AVG wyznacza wartość pomocniczą. Na zewnątrz SELECT zwraca COUNT(*).","Porównanie używa średniej, czyli AVG, i operatora >. Nie używa maksimum ani równości.","Skalarne podzapytanie z AVG jest poprawne jako prawa strona porównania."],"ZST:730":["=== sprawdza ścisłą równość bez konwersji. Przykładowo 5 === „5” jest fałszywe.","Zwykłe przypisanie wykonuje operator =.","Sam opis „porównanie wartości” pomija wymóg zgodności typów. Porównanie == może dokonać konwersji.","Napisy skleja m.in. operator +."],"ZST:732":["Wspólną metodę można wywołać np. na figurze, a koło i prostokąt policzą pole według własnych reguł.","Ukrywanie wnętrza klasy charakteryzuje hermetyzację.","Utworzenie klasy pochodnej to dziedziczenie. Może ułatwiać polimorfizm, ale opisuje inną operację.","Wiele postaci konstruktora to przeciążanie. Nie opisuje dynamicznego wyboru zachowania według typu obiektu."],"ZST:733":["JSX umożliwia zapis drzewa komponentów w składni podobnej do HTML osadzonej w JavaScripcie.","XML jest językiem znaczników. Podobieństwo zapisu do JSX nie oznacza, że komponenty React są zwykle definiowane w XML.","YAML jest formatem tekstowym używanym np. w konfiguracjach, a nie standardową składnią komponentów React.","Markdown może być źródłem treści osadzanych w stronie. Drzewo komponentów zapisuje się zwykle w JSX."],"ZST:736":["MQTT jest popularny w IoT, ponieważ umożliwia lekką komunikację publikuj–subskrybuj przez brokera.","HTTP również występuje w systemach IoT. Przy brzmieniu pytania bez doprecyzowania nie da się go odrzucić jako niestosowanego.","FTP służy do przesyłania plików. Nie jest typowym protokołem wymiany lekkich komunikatów telemetrycznych.","SMTP służy do wysyłania poczty, a nie do typowej wymiany danych pomiarowych w IoT."],"ZST:737":["b = a kopiuje referencję. Obie zmienne wskazują ten sam obiekt, więc zmiana przez b daje 20 także przy odczycie przez a.","10 pozostałoby przy utworzeniu niezależnej kopii obiektu. Tutaj istnieje jedna wspólna właściwość value.","value istnieje w obiekcie i ma ustawioną wartość liczbową.","Obie zmienne zadeklarowano przed użyciem, więc nie powstaje ReferenceError."],"ZST:738":["QuickSort rozdziela elementy względem pivota i rekurencyjnie sortuje części. Średni czas wynosi O(n log n).","Wyszukiwanie binarne odnajduje element w posortowanym zbiorze. Nie sortuje wejścia.","Przeszukiwanie wszerz odwiedza graf poziomami za pomocą kolejki.","Kompresja ma zmniejszyć rozmiar danych. QuickSort uporządkowuje elementy."],"ZST:739":["Po każdym porównaniu odpada połowa pozostałego zakresu. Można to zrobić najwyżej około log₂ n razy.","O(n) jest luźnym górnym ograniczeniem, ale opisuje też prosty skan. Dla wyszukiwania binarnego szukamy ciaśniejszego O(log n).","O(n²) jest znacznie słabszym ograniczeniem. Nie ma tu podwójnej pętli po całej tablicy.","O(n log n) może dotyczyć sortowania. Zakładamy, że tablica jest już uporządkowana."],"ZST:740":["Luźne == porównuje 5 z numerycznym napisem „5” po konwersji. Ścisłe === odrzuca różnicę typu int i string.","Pierwsze true się zgadza, ale drugi operator wymaga zgodności typu.","Drugie false się zgadza. Pierwsze porównanie PHP wykonuje po konwersji napisu numerycznego.","Luźne porównanie zapisuje true, a ścisłe false. Wariant zamienia ich role."],"ZST:741":["Singleton udostępnia jedną instancję klasy w ustalonym zakresie i kontroluje jej tworzenie.","Do koordynowania komunikacji między wieloma składnikami służy np. Mediator.","Jedna instancja może ograniczyć liczbę obiektów. Ogólna optymalizacja pamięci nie definiuje wzorca.","Dane wejściowe w zapytaniu SQL należy oddzielać od składni przez parametryzację. Singleton tego nie zapewnia."],"ZST:744":["Przeglądarka pobiera obraz odroczony dopiero w pobliżu obszaru widocznego dla użytkownika. Nie musi czekać, aż obraz wejdzie w kadr.","Kompresja zmniejsza rozmiar pliku. Lazy loading opóźnia moment pobrania.","Zasady pamięci podręcznej służą do ponownego użycia już pobranych danych.","Transfer opisuje np. HTTP. Lazy loading określa, kiedy zacząć transfer."],"ZST:746":["Deklaracja var jest dostępna w funkcji od początku z wartością undefined. Dopiero linia z przypisaniem daje 1.","Przy var zmienna istnieje przed linią przypisania. W analogicznym miejscu z let dostęp przed deklaracją byłby błędem.","Drugi log wykonuje się po przypisaniu a = 1.","Przed pierwszym logiem działa hoisting deklaracji, ale nie przenosi się inicjalizator."],"ZST:747":["Pętla zdarzeń planuje kolejne zadania, gdy stos wywołań się opróżnia. Dzięki temu wyniki operacji asynchronicznych są obsługiwane przez kod JavaScript.","React obsługuje własne zdarzenia interfejsu, ale pętla zdarzeń działa w środowisku JavaScript niezależnie od Reacta.","Pętla steruje kolejnością wykonywania zadań w środowisku, nie definiuje protokołu przesyłania danych.","Cykl życia komponentów Angulara dotyczy tworzenia, aktualizacji i niszczenia ich instancji."],"ZST:748":["React nie udostępnia publicznego API React.stateManager.","Redux jest zewnętrzną biblioteką powszechnie używaną do współdzielonego stanu w React.","Context przekazuje stan do potomków. Można go połączyć z useState lub useReducer.","useState jest wbudowanym hookiem zarządzającym stanem komponentu."],"ZST:749":["CI polega na częstym integrowaniu zmian w repozytorium i automatycznym sprawdzaniu każdej zmiany, np. przez budowanie i testy.","Praca przyrostowa może dotyczyć każdej aplikacji. Sama nie wymaga automatycznej integracji kodu.","Monitorowanie produkcji mierzy zachowanie wdrożonej usługi. CI sprawdza poprawność zmian w repozytorium.","CI opisuje proces zespołowy i jego automatyzację, a nie protokół przesyłania danych."],"ZST:750":["ESLint sprawdza kod bez jego wykonywania według reguł analizy składni i jakości.","Webpack analizuje zależności na potrzeby pakowania, ale nie jest właściwym linterem.","Babel przekształca składnię. Do zgłaszania naruszeń reguł służy ESLint.","Jest służy do wykonywania testów i asercji."],"ZST:751":["Service worker działa w kontekście przeglądarki osobnym od konkretnej strony i może np. obsłużyć żądanie z cache.","Hosting udostępnia pliki z serwera. Service worker wykonuje kod u użytkownika.","Wydajność można mierzyć np. Lighthouse. Service worker może wpłynąć na ładowanie przez obsługę cache.","Może obsługiwać żądania HTTP przez zdarzenie fetch. Sam nie jest protokołem."],"ZST:752":["Linear Sequential Flow opisuje liniowy przebieg prac, zbliżony do modelu kaskadowego, a pozostałe odpowiedzi organizują elementy aplikacji.","MVC rozdziela model, widok i kontroler. Można go użyć w aplikacji mobilnej.","MVVM rozdziela model, widok i ViewModel. Często współpracuje z wiązaniem danych w UI.","Clean Architecture organizuje kod wokół domeny i definiuje kierunek zależności między warstwami."],"ZST:753":["Zwykły callback setTimeout nie dziedziczy this z greet. Taki wynik jest możliwy np. w Node.js, gdy obiekt timera nie ma name. W przeglądarce this.name może być pustym napisem lub nazwą okna, więc wynik zależy od środowiska.","Aby uzyskać John, callback musi zachować this z greet, np. przez funkcję strzałkową lub bind(this).","Standardowy setTimeout wywołuje callback z obiektem środowiska. Odczyt nieistniejącej właściwości obiektu daje undefined.","Brak właściwości domyślnie daje undefined. null pojawiłoby się tylko wtedy, gdy tę właściwość tak ustawiono."],"ZST:754":["Klasa w Javie ma jedną bezpośrednią nadklasę. Może przy tym implementować wiele interfejsów.","Java nie pozwala klasie wskazać kilku klas po extends. Wielu interfejsów nie należy mylić z wieloma nadklasami.","Dziedziczenie jest dostępne przez extends.","Dziedziczenie bywa właściwe dla relacji „jest rodzajem”. W niektórych projektach preferuje się kompozycję, ale Java nie wprowadza ogólnego zakazu."],"ZST:755":["Test jednostkowy sprawdza mały fragment w izolacji, np. wynik jednej metody dla kilku danych.","Integracyjny sprawdza połączenie elementów, np. serwisu z bazą. To szerszy zakres.","Systemowy bada działanie kompletnego systemu.","Akceptacyjny weryfikuje spełnienie wymagań biznesowych przez rozwiązanie."],"ZST:756":["Obiekty różnych typów mogą realizować wspólny kontrakt na własne sposoby. Np. metoda pole() zachowuje się inaczej dla koła i prostokąta.","Przejęcie metod z klasy bazowej to dziedziczenie. Polimorfizm dotyczy różnych zachowań pod wspólnym interfejsem.","Ograniczenie do jednej postaci zaprzecza możliwości jednolitej obsługi różnych implementacji.","Obiekt ma konkretną klasę, lecz może być używany przez różne typy bazowe lub interfejsy."],"ZST:757":["Wzorzec kontroluje tworzenie jednej instancji klasy i zapewnia do niej wspólny punkt dostępu.","Tworzenie wielu instancji jest zwykłą cechą klas oraz wzorców takich jak Factory.","Singleton nie gwarantuje wydajniejszej komunikacji. Dotyczy liczby instancji.","Dziedziczenie nie stanowi mechanizmu gwarantującego jedną instancję ani automatyczną oszczędność pamięci."],"ZST:758":["Debugowanie obejmuje odtworzenie problemu, prześledzenie jego przyczyny i sprawdzenie naprawy.","Kompilowanie przekształca kod na postać docelową i może zgłosić niektóre błędy.","Interpretowanie wykonuje instrukcje programu. Nie opisuje procesu diagnozowania błędów.","Kompensowanie oznacza korygowanie skutków operacji, np. w transakcjach rozproszonych."],"ZST:759":["Git zapisuje zmiany w commitach i pozwala porównywać historie oraz pracować na gałęziach.","Docker uruchamia aplikacje w kontenerach. Obrazy można wersjonować, ale to nie jest kontrola wersji kodu.","Jenkins automatyzuje budowanie i testowanie. Może pobierać kod z Gita.","Kubernetes zarządza uruchomionymi kontenerami i usługami, a nie historią plików źródłowych."],"ZST:760":["Refaktoryzacja zmienia strukturę kodu, np. wydziela powtarzający się fragment do metody, zachowując obserwowalne zachowanie.","Usunięcie martwego kodu może być refaktoryzacją. Usunięcie funkcjonalności zmieniłoby zachowanie i wyszłoby poza nią.","Nowa funkcja widoczna dla użytkownika zmienia zachowanie aplikacji.","Zmiana algorytmu może być refaktoryzacją, jeżeli zachowuje kontrakt i poprawia strukturę. Sama optymalizacja czasu nie jest definicją refaktoryzacji."],"ZST:761":["Kontroler odbiera i interpretuje wejście, wywołuje model lub usługi i wybiera odpowiedź. To najlepsza z opcji, ale zasadnicza logika biznesowa zwykle należy do modelu albo warstwy usług.","Za dane i stan odpowiada model wraz z warstwą zapisu.","Prezentacja danych jest zadaniem widoku.","Kontroler może używać sesji przy obsłudze żądania, ale jej zarządzanie nie definiuje kontrolera."],"ZST:762":["__del__ jest finalizatorem obiektu. Nie jest gwarantowane, że zadziała od razu po del lub przy każdym zakończeniu programu.","__init__ inicjalizuje już utworzoną instancję po __new__.","__str__ zwraca przyjazną reprezentację obiektu na potrzeby np. str i print.","__repr__ zwraca reprezentację przeznaczoną głównie dla programisty, np. przy debugowaniu."],"ZST:763":["Selenium WebDriver steruje przeglądarką, np. klika elementy i odczytuje wyniki potrzebne do asercji.","Jira służy do zarządzania zadaniami i zgłoszeniami. Można w niej zgłosić błąd znaleziony testem.","Slack służy do komunikacji i może odbierać powiadomienia z testów.","Trello organizuje zadania na tablicach. Nie steruje przeglądarką."],"OG:45":["$ jest kotwicą końca tekstu, np. World$ dopasuje słowo World na końcu. Tryb wielowierszowy rozszerza działanie na końce linii.","Kropka dopasowuje jeden znak, z wyjątkami dla znaków końca linii zależnymi od flag.","^ jest kotwicą początku, czyli przeciwnym położeniem.","Pionowa kreska wyznacza alternatywę między wzorcami, np. cat albo dog."],"OG:84":["Angular jest frameworkiem JavaScript. Można połączyć go z Bootstrapem, ale to nie jego wbudowane klasy.","btn, btn-primary i dropdown-toggle są klasami stosowanymi przez Bootstrap do stylowania przycisków i list rozwijanych.","Symfony jest frameworkiem PHP działającym przede wszystkim po stronie serwera.","YAML jest formatem tekstowym do zapisu danych i ustawień, a nie frameworkiem CSS."],"OG:182":["Debugger zatrzymuje działający program na punktach przerwania i pozwala sprawdzać zmienne oraz stos wywołań.","Interpreter wykonuje instrukcje i może zgłaszać błędy, ale sam sposób wykonania nie daje funkcji diagnostycznych debuggera.","Kompilator diagnozuje problemy przy tłumaczeniu kodu. Nie służy głównie do śledzenia działającego programu.","Linker łączy skompilowane pliki i rozwiązuje symbole przed uruchomieniem programu."],"OG:208":["Dzielenie przez zero może zgłosić wyjątek podczas wykonania, np. przy dzieleniu całkowitym w Javie. Szczegóły zależą od języka i rodzaju liczb.","Błąd kompilacji zatrzymuje przygotowanie programu do wykonania. Blok try/catch nie przechwytuje nieudanej kompilacji programu.","Błąd składni zwykle uniemożliwia uruchomienie kodu. W niektórych językach kod wczytywany dynamicznie może zgłosić osobny wyjątek składniowy.","Niezgodność wykryta statycznie zatrzyma kompilację. Błędy typów wykrywane w czasie działania, np. błędne rzutowanie, mogą jednak być wyjątkami."],"OG:291":["Krwotok wymaga przede wszystkim tamowania krwawienia. Sam krwotok nie jest wskazaniem do pozycji bezpiecznej.","Nieprzytomna osoba oddychająca prawidłowo może wymagać pozycji bocznej, aby utrzymać drożność dróg oddechowych. Trzeba wezwać pomoc i kontrolować oddech.","Świadomość i izolowany uraz kończyny nie uzasadniają ułożenia w pozycji bocznej. Postępowanie zależy od urazu.","Gdy nie ma prawidłowego oddechu, potrzebne są wezwanie pomocy oraz rozpoczęcie resuscytacji i użycie AED, jeśli jest dostępne."],"OG:381":["40 Mb/s oznaczałoby 5 MB/s, czyli tylko 50 MB w 10 s.","500 MB ÷ 10 s = 50 MB/s. Bajt ma 8 bitów, więc to 400 Mb/s.","50 jest poprawną liczbą w MB/s, a odpowiedzi są w Mb/s.","500 MB jest ilością przesłanych danych. Nie jest przepływnością w bitach na sekundę."],"OG:440":["Przypisanie zera do x nie wykonuje dzielenia ani obliczania reszty.","Odczyt tablica[6] może się nie udać przy niewłaściwym indeksie. Wtedy wyjątek dotyczy zakresu tablicy.","Porównanie x > y samo nie może dać wyjątku dzielenia przez zero.","Operator % oblicza resztę. Gdy y jest całkowitym zerem, Java zgłasza ArithmeticException z komunikatem „/ by zero”."],"OG:502":["Abstrakcja polega na wyróżnieniu istotnych cech typu. Kod bezpośrednio pokazuje powiązanie klas przez extends.","Obie klasy owoców deklarują Owoc jako nadklasę za pomocą extends, czyli dziedziczą po niej.","Kod nie pokazuje pól ukrywanych przez private ani kontrolowanego interfejsu dostępu.","Dziedziczenie może umożliwić polimorfizm, ale tu nie pokazano wywołania różnych implementacji pod wspólnym typem."],"OG:527":["Wariant A pomija pole Nazwisko, a w kodzie są dwa elementy Entry.","Wariant B zawiera nieobecne w kodzie przyciski plus i minus oraz pomija przełącznik.","W wariancie C przełącznik znajduje się poniżej napisu. Zagnieżdżony StackLayout ma orientację poziomą.","D pokazuje oba pola, etykietę i włączony przełącznik w jednym wierszu, suwak ustawiony w połowie oraz przycisk Zapisz."],"OG:651":["Widok buduje UI i odbiera działania użytkownika. Logikę związaną z działaniami może zlecać przez polecenia ViewModelu.","Przechowywanie i pobieranie danych należy zwykle do modelu, repozytorium lub serwisu danych.","ViewModel dostarcza widokowi dane w postaci do prezentacji i kontaktuje się z modelem.","Algorytmy i logika domenowa należą do modelu bądź usług. Logika prezentacji może należeć do ViewModelu."],"OG:664":["Trzy tytuły są zapisane w tablicy. Pętla nie zatrzymuje się po pierwszym wpisie, więc „Harry Potter” jest tylko pierwszym punktem.","Oryginalny listing tworzy trzy elementy li: „Harry Potter”, „Hobbit” i „Władca pierścieni”. Angular powtarza li przez *ngFor, React zwraca jedno li dla każdego elementu w map().","W oryginalnym listingu {{book}} w Angularze oraz {book} w Reactu wstawiają wartość zmiennej. Żaden z zapisów nie wyświetla dosłownego tekstu „{book}”.","Zwrócenie osobnego li w iteracji rozdziela tytuły na trzy wiersze. Kod nie łączy napisów w pojedynczy element."],"OG:756":["Jednoargumentowe &x zwraca adres x, np. na potrzeby ustawienia wskaźnika.","Jednoargumentowe *p odwołuje się do obiektu pod adresem już zapisanym we wskaźniku p.","Operator > porównuje wartości. Nie odczytuje adresu zmiennej.","delete zwalnia dynamicznie utworzony obiekt wskazywany przez przekazany wskaźnik."],"ZW:10":["tab przechowuje elementy. i i j sterują pętlami, a tmp tymczasowo zachowuje jedną wartość podczas zamiany.","Pętle mają dwa liczniki. W zamianie używany jest tylko jeden dodatkowy tmp.","tab[j] i tab[j+1] to dwa elementy tej samej tablicy, a i i j są osobnymi licznikami.","Kod używa jednej tablicy oraz jednej dodatkowej wartości tmp. i i j sterują iteracją."],"ZST:688":["Node.js wykonuje JavaScript poza przeglądarką przy użyciu silnika V8 i dostarcza API m.in. dla plików i sieci.","Do tworzenia aplikacji mobilnych służy np. React Native. Node może wspierać proces budowania.","React jest przykładem biblioteki UI. Node.js uruchamia kod, np. proces serwera.","MongoDB jest przykładem bazy NoSQL. Aplikacja w Node może się z nią komunikować."],"ZW:61":["Zliczanie wykonuje pracę nad n elementami i k licznikami. Gdy k = O(n), Θ(n+k) daje Θ(n).","Scalanie w typowej wersji wykonuje Θ(n log n) operacji, niezależnie od zakresu kluczy.","Bąbelkowe może wymagać Θ(n²), np. dla kolejności odwrotnej.","Czas sortowania kubełkowego zależy od rozdziału kluczy i sortowania kubełków. Standardowo nie gwarantuje Θ(n+k) dla dowolnych danych."],"EP:460":["dlopen oraz LoadLibrary ładują moduł podczas działania, np. jako wtyczkę. Kod biblioteki może pozostać w osobnym pliku zamiast powiększać plik wykonywalny.","Bibliotekę dynamiczną można załadować przy starcie programu albo jawnie w czasie jego działania.","Dynamiczne ładowanie może mieć koszt inicjalizacji. Nie przesądza o wydajności samego kodu biblioteki i umożliwia używanie wtyczek.","gcc tłumaczy i linkuje program. Bibliotekę na żądanie otwiera funkcja systemowa wywołana przez działający kod."],"EP:461":["Istnieją dekompilatory generujące pseudokod lub przybliżony kod wysokiego poziomu dla kodu maszynowego.","Dekompilator próbuje odtworzyć logikę programu. Komentarze, nazwy lokalnych zmiennych i konstrukcje przekształcone przez optymalizację mogą być utracone.","Dekompilować można zarówno część programów w kodzie maszynowym, jak i niektóre formaty pośrednie, np. bajtkod.","Wiele różnych źródeł może przełożyć się na taki sam kod maszynowy. Nie da się wtedy ustalić pierwotnego zapisu."],"DC:2026-06-08:8":["Find in Files wyszukuje tekst w plikach. Nie zestawia ich wersji linia po linii.","Compare Files otwiera widok różnic między dwoma wybranymi plikami.","Compare with Clipboard porównuje zapis z zawartością schowka, a nie dwa wybrane pliki.","Show History pokazuje wcześniejsze rewizje pliku w historii lokalnej lub systemie wersjonowania."],"DC:2026-06-08:18":["a[1] wybiera drugi element i może być poza zakresem, jeśli a ma jeden element.","b.length jest liczbą elementów. Ostatni dostępny indeks to b.length - 1.","Indeks obliczany z długości a może wskazywać zły element b albo wyjść poza jego zakres.","Tablice Javy są indeksowane od zera. a[0] jest pierwszym elementem a, a ostatni indeks b to b.length - 1."],"DC:2026-06-08:21":["Po policzeniu short, int i long są trzy typy całkowite, nie dwa.","float i double są zmiennoprzecinkowe, a bool logiczny. Żaden nie zwiększa liczby typów całkowitych do czterech.","short, int i long przechowują liczby całkowite. Pozostałe trzy typy należą do innych kategorii.","Wariant wymaga zaliczenia co najmniej dwóch z typów float, double i bool do całkowitych, co byłoby błędem."],"DC:2026-06-03:13":["push wysyła lokalne zatwierdzenia na serwer. Pytanie dotyczy pobierania informacji.","merge zmienia lokalną historię bieżącej gałęzi na podstawie już posiadanej referencji.","fetch pobiera obiekty i aktualizuje odwołania zdalne, np. origin/main, bez integracji z bieżącą gałęzią.","pull pobiera i od razu integruje zdalną gałąź z bieżącą, np. przez merge lub rebase zależnie od konfiguracji."],"DC:2026-06-03:19":["clone kopiuje .wzor, a appendTo umieszcza kopię na końcu #lista. Oryginał zachowuje położenie.","appendTo przeniesie już istniejący .wzor do kontenera, bo cel jest tylko jeden.","Klonowany jest kontener #lista i trafia do .wzor. Pytanie wymaga kopiowania w drugim kierunku.","clone tworzy kopię, ale bez wstawienia do dokumentu pozostaje ona poza jego drzewem."],"DC:2026-06-03:23":["Kropka pozwala odwoływać się do elementu przez obiekt, np. licznik.suma. Sama nazwa klasy nie jest obiektem.","Operator -> wymaga po lewej wskaźnika lub obiektu udostępniającego taki operator.","Pojedynczy dwukropek występuje w innych konstrukcjach C++, np. na liście inicjalizacyjnej. Nie kwalifikuje składowej klasy.","Operator :: kwalifikuje składową nazwą klasy. Dostęp do publicznego pola statycznego nie wymaga instancji."],"DC:2026-06-03:28":["npm run uruchamia skrypt z scripts. Pakiety instaluje się np. npm install.","Klucz dev wskazuje vite --port 4000, więc w tym projekcie działa serwer na porcie 4000.","Konfiguracja przypisuje vite build do klucza build. To oddzielny skrypt.","Aktualizacja zależności może wymagać npm update. Podany skrypt dev tego nie robi."],"DC:2026-06-03:31":["Opis ryzyk i zakresu pomaga zaplanować testy. Nie wykonuje działań na formularzu.","Raport pokazuje wyniki testowania, ale sam nie wywołuje testu.","Skrypt automatyzuje kroki i zawiera asercję weryfikującą wynik, np. pojawienie się komunikatu.","Lista kont jest źródłem danych dla testu. Bez kodu nikt nie wysyła formularza i nie sprawdza wyniku."],"DC:2026-06-03:konwersja":["Iteracja dochodzi do istniejącego trzeciego elementu. Nie ma wyjścia poza tablicę.","x nie jest cyfrą szesnastkową. Convert.ToInt32 odrzuca z tego powodu format napisu.","OverflowException oznaczałby ważny zapis liczbowy spoza zakresu int. Tu problemem jest znak.","Napis x istnieje i jest przekazywany jako argument. Nie zachodzi odwołanie do składowej wartości null."],"ZW:459":["Sortowanie przez wstawianie może wykonać O(n²) przesunięć przy odwrotnej kolejności.","Sortowanie bąbelkowe wymaga w najgorszym przypadku O(n²) porównań i zamian, nawet w stabilnej odmianie.","Typowy QuickSort jest niestabilny i ma koszt O(n²) w najgorszym przypadku.","Stabilna wersja zliczania używa k liczników i sum prefiksowych, a elementy rozmieszcza z zachowaniem kolejności równych kluczy. Koszt O(n+k) jest tu liniowy."],"ZW:470":["Skan od końca może przerwać po pierwszym trafieniu. Warunek i >= 0 jest sprawdzany przed odczytem tab[i], więc dla pustej tablicy wynikiem jest -1.","Dodatkowe i++ pomija część indeksów i może przeoczyć ostatnie wystąpienie.","Zmiana pierwszej pętli nie optymalizuje wyszukiwania. Sama zamiana for na while też nie wystarcza do przerwania skanu po właściwym trafieniu.","Warunek != zapisywałby indeks elementu różnego od szukanego, czyli zmieniałby znaczenie wyniku."],"ZW:537":["Typ zespolony przechowuje część rzeczywistą i urojoną, których cena w groszach nie potrzebuje.","double ma większą precyzję niż float, ale część kwot dziesiętnych nadal nie ma dokładnej reprezentacji binarnej.","Zaokrąglanie do złotych traci informację o groszach, np. zmienia 12,34 zł w 13 zł.","Jedna jednostka oznacza grosz. 1234 + 266 daje dokładnie 1500 groszy, o ile wynik mieści się w wybranym typie całkowitym."]};
