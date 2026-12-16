import { pythonChecks } from './checks.js'
import { morePythonCategories, morePythonTasks } from './moreTasks.js'

export const pythonTasks = [
  {
    id: 'python-exam-devices', level: 'INF.04 · 2025 · ZIMA', title: 'Urządzenia domowe — klasy potomne',
    task: 'Zadanie treningowe na podstawie tematu INF.04 ze stycznia 2025: zaprojektuj klasę Urzadzenie oraz klasy potomne Pralka i Lodowka. Uzupełnij konstruktory z super(), przełączanie stanu urządzenia i metody zwracające czytelny opis. Utwórz obiekty obu typów i pokaż ich działanie.',
    hint: 'Klasa bazowa przechowuje nazwę i stan. Pralka może mieć pojemnosc, a Lodowka — liczba_polek. Każda klasa potomna powinna wywołać super().__init__(nazwa).',
    code: `class Urzadzenie:\n    def __init__(self, nazwa):\n        self.nazwa = nazwa\n        self.wlaczone = False\n\n    def przelacz(self):\n        # Zmień stan urządzenia\n        pass\n\n\nclass Pralka(Urzadzenie):\n    def __init__(self, nazwa, pojemnosc):\n        # Wywołaj konstruktor klasy bazowej\n        pass\n\n    def opis(self):\n        pass\n\n\nclass Lodowka(Urzadzenie):\n    def __init__(self, nazwa, liczba_polek):\n        pass\n\n    def opis(self):\n        pass\n\n\npralka = Pralka("Pralka A", 7)\nlodowka = Lodowka("Lodówka B", 4)\npralka.przelacz()\nprint(pralka.opis(), pralka.wlaczone)\nprint(lodowka.opis(), lodowka.wlaczone)`,
  },
  {
    id: 'python-exam-caesar', level: 'INF.04 · 2025 · LATO', title: 'Szyfr Cezara — funkcja i plik',
    task: 'Zadanie treningowe inspirowane konsolową częścią arkusza INF.04 z czerwca 2025: napisz funkcję szyfrującą tekst szyfrem Cezara, która zachowuje wielkość liter i pozostawia znaki niebędące literami bez zmian. Następnie zapisz wynik do pliku tekstowego.',
    hint: 'Przesuwaj litery w zakresie alfabetu, używając ord() i chr() oraz modulo 26. Otwórz plik w trybie "w" i zapisz zaszyfrowany tekst.',
    code: `def szyfr_cezara(tekst, przesuniecie):\n    wynik = ""\n    for znak in tekst:\n        # Zaszyfruj litery, pozostałe znaki przepisz\n        wynik += znak\n    return wynik\n\n\ntekst = "Inf.04 — Python!"\nzaszyfrowany = szyfr_cezara(tekst, 3)\nwith open("wynik.txt", "w", encoding="utf-8") as plik:\n    plik.write(zaszyfrowany)\nprint(zaszyfrowany)`,
  },
  {
    id: 'python-exam-array', level: 'INF.04 · 2025 · TRENING', title: 'Analiza tablicy liczb',
    task: 'Zadanie treningowe z zakresu powtarzających się w arkuszach INF.04 programów konsolowych: uzupełnij funkcje, które wczytują liczby całkowite do listy, zwracają największy element i zliczają liczby parzyste. Wyświetl wyniki czytelnie.',
    hint: 'Użyj int() przy wczytywaniu, max() do maksimum i warunku liczba % 2 == 0 do zliczania parzystych.',
    code: `def wczytaj_liczby():\n    liczby = []\n    for indeks in range(5):\n        liczby.append(int(input(f"Podaj liczbę {indeks + 1}: ")))\n    return liczby\n\n\ndef najwieksza(liczby):\n    # Zwróć największą wartość\n    pass\n\n\ndef ile_parzystych(liczby):\n    # Policz liczby parzyste\n    pass\n\n\nwartosci = wczytaj_liczby()\nprint("Największa:", najwieksza(wartosci))\nprint("Parzyste:", ile_parzystych(wartosci))`,
  },
  {
    id: 'python-bank-account', level: 'PRAKTYKA · OOP', title: 'Konto bankowe',
    task: 'Utwórz klasę KontoBankowe z właścicielem i saldem początkowym. Dodaj metody wplac(kwota) oraz wyplac(kwota): akceptuj wyłącznie dodatnie kwoty, a wypłata nie może przekroczyć salda. Na końcu wykonaj kilka operacji i wypisz saldo.',
    hint: 'Wartość przechowuj w self.saldo. W metodzie wyplac sprawdź kwotę i saldo przed odjęciem; zwróć True lub False zależnie od wyniku.',
    code: `class KontoBankowe:\n    def __init__(self, wlasciciel, saldo_poczatkowe=0):\n        self.wlasciciel = wlasciciel\n        self.saldo = saldo_poczatkowe\n\n    def wplac(self, kwota):\n        # Dodaj tylko dodatnią kwotę\n        pass\n\n    def wyplac(self, kwota):\n        # Sprawdź kwotę i dostępne saldo\n        pass\n\n\nkonto = KontoBankowe("Ala", 100)\nkonto.wplac(50)\nkonto.wyplac(30)\nprint(konto.wlasciciel, konto.saldo)`,
  },
  {
    id: 'python-library', level: 'PRAKTYKA · OOP', title: 'Wypożyczalnia książek',
    task: 'Zaprojektuj klasę Ksiazka, która przechowuje tytuł, autora i informację, czy książka jest dostępna. Metoda wypozycz() zmienia dostępność tylko wtedy, gdy książka jest wolna, a oddaj() przywraca dostępność. Utwórz dwa obiekty i przetestuj metody.',
    hint: 'Przechowuj stan w atrybucie self.dostepna. Metody zwracają True, gdy operacja się powiedzie, oraz False, gdy książka jest już wypożyczona.',
    code: `class Ksiazka:\n    def __init__(self, tytul, autor):\n        self.tytul = tytul\n        self.autor = autor\n        self.dostepna = True\n\n    def wypozycz(self):\n        # Zmień stan dostępnej książki\n        pass\n\n    def oddaj(self):\n        # Przywróć dostępność\n        pass\n\n\nksiazka = Ksiazka("Hobbit", "J.R.R. Tolkien")\nksiazka.wypozycz()\nprint(ksiazka.tytul, ksiazka.dostepna)`,
  },
  {
    id: 'python-vehicles', level: 'DZIEDZICZENIE', title: 'Pojazdy i klasy potomne',
    task: 'Zdefiniuj klasę bazową Pojazd z marką i rokiem produkcji oraz metodą opis(). Utwórz klasy Samochod i Rower, które dziedziczą po Pojazd, dodają własne atrybuty i nadpisują opis(). Utwórz obiekty obu klas.',
    hint: 'W konstruktorach klas potomnych wywołaj super().__init__(marka, rok). Każda klasa potomna powinna zdefiniować metodę opis().',
    code: `class Pojazd:\n    def __init__(self, marka, rok):\n        self.marka = marka\n        self.rok = rok\n\n    def opis(self):\n        return f"{self.marka}, {self.rok}"\n\n\nclass Samochod(Pojazd):\n    def __init__(self, marka, rok, liczba_drzwi):\n        # Uzupełnij konstruktor klasy potomnej\n        pass\n\n    def opis(self):\n        pass\n\n\nclass Rower(Pojazd):\n    def __init__(self, marka, rok, typ):\n        pass\n\n    def opis(self):\n        pass\n\n\nauto = Samochod("Fiat", 2018, 5)\nrower = Rower("Kross", 2023, "górski")\nprint(auto.opis())\nprint(rower.opis())`,
  },
  {
    id: 'python-shapes', level: 'POLIMORFIZM', title: 'Figury i wspólna metoda pole()',
    task: 'Zbuduj klasy Prostokat i Kolo z metodą pole(). Każda klasa ma przechowywać potrzebne wymiary i obliczać pole według własnego wzoru. Umieść obiekty obu klas na jednej liście i w pętli wypisz ich pola.',
    hint: 'Polimorfizm polega tu na wywołaniu tej samej metody pole() dla obiektów różnych klas. Do koła możesz użyć math.pi.',
    code: `import math\n\nclass Prostokat:\n    def __init__(self, szerokosc, wysokosc):\n        self.szerokosc = szerokosc\n        self.wysokosc = wysokosc\n\n    def pole(self):\n        pass\n\n\nclass Kolo:\n    def __init__(self, promien):\n        self.promien = promien\n\n    def pole(self):\n        pass\n\n\nfigury = [Prostokat(4, 3), Kolo(2)]\nfor figura in figury:\n    print(figura.pole())`,
  },
  {
    id: 'python-shopping-cart', level: 'PROJEKT · OOP', title: 'Koszyk zakupowy jako klasa',
    task: 'Napisz klasę Koszyk, która przechowuje produkty jako pary nazwa–cena. Dodaj metody dodaj_produkt(), usun_produkt() i oblicz_sume(). Zadbaj o to, by usunięcie nieistniejącego produktu nie powodowało błędu. Przetestuj koszyk na kilku produktach.',
    hint: 'Przechowuj produkty w self.produkty. Użyj listy słowników albo krotek; sumę policz przez sum() i generator.',
    code: `class Koszyk:\n    def __init__(self):\n        self.produkty = []\n\n    def dodaj_produkt(self, nazwa, cena):\n        # Dodaj produkt do listy\n        pass\n\n    def usun_produkt(self, nazwa):\n        # Usuń produkt, jeśli istnieje\n        pass\n\n    def oblicz_sume(self):\n        # Zwróć sumę cen\n        pass\n\n\nkoszyk = Koszyk()\nkoszyk.dodaj_produkt("Zeszyt", 8.50)\nkoszyk.dodaj_produkt("Długopis", 4.20)\nprint(koszyk.oblicz_sume())`,
  },
  {
    id: 'python-exam-rgb', level: 'INF.04 · 2025 · LATO', title: 'Paleta RGB — walidacja i zapis koloru',
    task: 'Ćwiczenie inspirowane arkuszem INF.04 z czerwca 2025: napisz klasę KolorRGB przechowującą trzy składowe koloru. Sprawdź, czy każda mieści się w zakresie 0–255 (dla innej wartości zgłoś ValueError), dodaj metodę zwracającą zapis szesnastkowy #RRGGBB i utwórz kilka kolorów.',
    hint: 'Formatowanie f"{wartosc:02X}" zamienia liczbę na dwucyfrową wartość szesnastkową. Walidację wykonaj w konstruktorze.',
    code: `class KolorRGB:\n    def __init__(self, czerwony, zielony, niebieski):\n        # Sprawdź zakres każdej składowej\n        self.czerwony = czerwony\n        self.zielony = zielony\n        self.niebieski = niebieski\n\n    def hex(self):\n        # Zwróć kolor w formacie #RRGGBB\n        pass\n\n\nkolor = KolorRGB(24, 120, 255)\nprint(kolor.hex())`,
  },
  {
    id: 'python-exam-sort', level: 'INF.04 · 2022 · LATO', title: 'Sortowanie przez wybieranie',
    task: 'Ćwiczenie na podstawie algorytmu występującego w zadaniach INF.04: zaimplementuj sortowanie przez wybieranie. Funkcja ma przyjmować listę liczb i zwracać posortowaną listę rosnąco; nie używaj list.sort() ani sorted().',
    hint: 'Dla każdej pozycji znajdź indeks najmniejszego elementu w nieposortowanej części listy, a potem zamień oba elementy.',
    code: `def sortuj_przez_wybieranie(liczby):\n    wynik = liczby.copy()\n    for i in range(len(wynik)):\n        indeks_min = i\n        for j in range(i + 1, len(wynik)):\n            # Znajdź indeks najmniejszej wartości\n            pass\n        # Zamień elementy miejscami\n        pass\n    return wynik\n\n\nprint(sortuj_przez_wybieranie([7, 2, 9, 1, 4]))`,
  },
  {
    id: 'python-exam-search', level: 'INF.04 · 2022 · LATO', title: 'Wyszukiwanie z wartownikiem',
    task: 'Ćwiczenie inspirowane zadaniem INF.04 o przeszukiwaniu tablicy z wartownikiem. Napisz funkcję zwracającą indeks pierwszego wystąpienia szukanej liczby lub -1, jeśli jej nie ma. Nie zmieniaj listy przekazanej przez użytkownika.',
    hint: 'Dodaj szukaną wartość na końcu kopii listy jako wartownika. Po pętli sprawdź, czy znaleziony indeks wskazuje element oryginalnej listy.',
    code: `def znajdz_z_wartownikiem(liczby, szukana):\n    dane = liczby.copy()\n    dane.append(szukana)\n    indeks = 0\n    while dane[indeks] != szukana:\n        indeks += 1\n    # Odróżnij wartownika od znalezionego elementu\n    pass\n\n\nprint(znajdz_z_wartownikiem([8, 3, 5, 2], 5))`,
  },
  {
    id: 'python-exam-dice', level: 'INF.04 · 2024 · LATO', title: 'Gra w kości — wynik rundy',
    task: 'Ćwiczenie inspirowane egzaminacyjną grą w kości: napisz funkcję rzutu używającą random.randint(1, 6), a następnie funkcję rozgrywającą trzy rzuty i zwracającą ich sumę. Wypisz każdy wynik oraz sumę rundy.',
    hint: 'Zaimportuj moduł random. W funkcji rundy zbieraj wyniki w liście i na końcu zwróć sum(wyniki).',
    code: `import random\n\ndef rzut_kostka():\n    # Wylosuj liczbę od 1 do 6\n    pass\n\n\ndef rozegraj_runde():\n    wyniki = []\n    for numer in range(3):\n        wynik = rzut_kostka()\n        wyniki.append(wynik)\n        print(f"Rzut {numer + 1}: {wynik}")\n    return sum(wyniki)\n\n\nprint("Suma:", rozegraj_runde())`,
  },
  {
    id: 'python-exam-mail', level: 'INF.04 · 2023 · LATO', title: 'Poczta — klasa przesyłki i opłata',
    task: 'Ćwiczenie inspirowane aplikacją pocztową z INF.04: utwórz klasę Przesylka z adresem i wagą. Metoda oblicz_oplate() nalicza opłatę bazową 8 zł oraz 2 zł za każde rozpoczęte 0,5 kg ponad pierwszy kilogram. Dla wagi niedodatniej zgłoś ValueError.',
    hint: 'Liczbę rozpoczętych półkilogramowych przedziałów oblicz przez math.ceil((waga - 1) / 0.5), pamiętając, że dla wagi do 1 kg dopłata wynosi zero.',
    code: `import math\n\nclass Przesylka:\n    def __init__(self, adres, waga):\n        self.adres = adres\n        self.waga = waga\n\n    def oblicz_oplate(self):\n        # Waliduj wagę i oblicz opłatę\n        pass\n\n\nprzesylka = Przesylka("ul. Leśna 4", 1.7)\nprint(przesylka.oblicz_oplate())`,
  },
  {
    id: 'python-exam-music', level: 'INF.04 · 2024 · LATO', title: 'Odtwarzacz muzyki — stan i pliki',
    task: 'Ćwiczenie na podstawie tematu odtwarzacza muzyki z INF.04: utwórz klasę Odtwarzacz z listą ścieżek i indeksem bieżącego utworu. Dodaj metody odtworz(), nastepny() oraz zapisz_liste(plik), która zapisuje tytuły do pliku tekstowego.',
    hint: 'Pilnuj, by indeks nie wychodził poza listę (możesz zastosować modulo). Do zapisu użyj with open(..., encoding="utf-8").',
    code: `class Odtwarzacz:\n    def __init__(self, utwory):\n        self.utwory = utwory\n        self.indeks = 0\n\n    def odtworz(self):\n        # Zwróć bieżący tytuł lub komunikat, gdy lista jest pusta\n        pass\n\n    def nastepny(self):\n        # Przejdź do kolejnego utworu\n        pass\n\n    def zapisz_liste(self, plik):\n        # Zapisz tytuły, po jednym w wierszu\n        pass\n\n\nplayer = Odtwarzacz(["Piosenka A", "Piosenka B"])\nprint(player.odtworz())`,
  },
  {
    id: 'python-exam-password', level: 'INF.04 · 2023 · ZIMA', title: 'Dane pracownika i generator hasła',
    task: 'Ćwiczenie inspirowane formularzem danych pracownika z INF.04: utwórz klasę Pracownik z imieniem, nazwiskiem i stanowiskiem. Dodaj metodę generuj_login() oraz funkcję generuj_haslo(dlugosc), która tworzy hasło zawierające co najmniej jedną cyfrę i jedną literę.',
    hint: 'Do losowania znaków możesz użyć random.choice() i łańcuchów z modułu string. Login zbuduj z pierwszej litery imienia i nazwiska, a następnie zamień na małe litery.',
    code: `import random\nimport string\n\nclass Pracownik:\n    def __init__(self, imie, nazwisko, stanowisko):\n        self.imie = imie\n        self.nazwisko = nazwisko\n        self.stanowisko = stanowisko\n\n    def generuj_login(self):\n        # Zwróć login na bazie imienia i nazwiska\n        pass\n\n\ndef generuj_haslo(dlugosc):\n    # Utwórz losowe hasło z literą i cyfrą\n    pass\n\n\npracownik = Pracownik("Jan", "Kowalski", "programista")\nprint(pracownik.generuj_login())\nprint(generuj_haslo(10))`,
  },
  {
    id: 'python-test-caesar', category: 'unit-tests', level: 'TESTY JEDNOSTKOWE', title: 'Testy szyfru Cezara',
    task: 'Napisz testy unittest dla funkcji szyfr_cezara(tekst, przesuniecie). Sprawdź szyfrowanie zwykłych liter, zawijanie alfabetu (z → c przy przesunięciu 3), zachowanie wielkości liter, pozostawienie spacji i znaków interpunkcyjnych oraz przesunięcie równe zero. Uzupełnij przykładową funkcję, jeśli trzeba.',
    hint: 'Każdy przypadek umieść w osobnej metodzie zaczynającej się od test_. Użyj self.assertEqual i uruchom unittest.main().',
    code: `import unittest\n\ndef szyfr_cezara(tekst, przesuniecie):\n    wynik = ""\n    # Zaimplementuj szyfrowanie\n    return wynik\n\n\nclass TestSzyfrCezara(unittest.TestCase):\n    def test_szyfruje_litery(self):\n        self.assertEqual(szyfr_cezara("abc", 2), "cde")\n\n    def test_zawija_alfabet(self):\n        # Sprawdź literę z przesuniętą o 3\n        pass\n\n    def test_zachowuje_wielkosc_liter(self):\n        pass\n\n    def test_pozostawia_spacje_i_interpunkcje(self):\n        pass\n\n    def test_zero_nie_zmienia_tekstu(self):\n        pass\n\n\nif __name__ == "__main__":\n    unittest.main()`,
  },
  {
    id: 'python-test-bank', category: 'unit-tests', level: 'TESTY JEDNOSTKOWE', title: 'Testy konta bankowego',
    task: 'Utwórz zestaw unittest dla klasy KontoBankowe(wlasciciel, saldo_poczatkowe=0) z metodami wplac(kwota) i wyplac(kwota). Sprawdź poprawną wpłatę i wypłatę, odmowę wypłaty ponad saldo, odrzucenie kwoty ujemnej lub zerowej oraz saldo początkowe.',
    hint: 'Testuj stan konta po każdej operacji. Jeśli metody zwracają wartości logiczne, sprawdź je asercją assertTrue lub assertFalse.',
    code: `import unittest\n\nclass KontoBankowe:\n    def __init__(self, wlasciciel, saldo_poczatkowe=0):\n        self.wlasciciel = wlasciciel\n        self.saldo = saldo_poczatkowe\n\n    def wplac(self, kwota):\n        # Uzupełnij logikę\n        pass\n\n    def wyplac(self, kwota):\n        # Uzupełnij logikę\n        pass\n\n\nclass TestKontoBankowe(unittest.TestCase):\n    def setUp(self):\n        self.konto = KontoBankowe("Ala", 100)\n\n    def test_wplata_zwieksza_saldo(self):\n        pass\n\n    def test_wyplata_zmniejsza_saldo(self):\n        pass\n\n    def test_brak_srodkow_odmawia_wyplaty(self):\n        pass\n\n    def test_kwota_niedodatnia_jest_odrzucona(self):\n        pass\n\n\nif __name__ == "__main__":\n    unittest.main()`,
  },
  {
    id: 'python-test-rgb', category: 'unit-tests', level: 'TESTY JEDNOSTKOWE', title: 'Testy walidacji koloru RGB',
    task: 'Napisz testy jednostkowe dla klasy KolorRGB. Poprawny kolor 0, 128, 255 ma zwracać zapis #0080FF. Sprawdź też wartości graniczne 0 i 255 oraz to, że składowe spoza zakresu 0–255 powodują ValueError.',
    hint: 'Do sprawdzania wyjątków użyj with self.assertRaises(ValueError): i utwórz obiekt wewnątrz tego bloku.',
    code: `import unittest\n\nclass KolorRGB:\n    def __init__(self, czerwony, zielony, niebieski):\n        # Waliduj zakres każdej składowej\n        self.czerwony = czerwony\n        self.zielony = zielony\n        self.niebieski = niebieski\n\n    def hex(self):\n        return f"#{self.czerwony:02X}{self.zielony:02X}{self.niebieski:02X}"\n\n\nclass TestKolorRGB(unittest.TestCase):\n    def test_kolor_hex(self):\n        self.assertEqual(KolorRGB(0, 128, 255).hex(), "#0080FF")\n\n    def test_dolna_granica(self):\n        pass\n\n    def test_gorna_granica(self):\n        pass\n\n    def test_wartosc_ponizej_zakresu(self):\n        pass\n\n    def test_wartosc_powyzej_zakresu(self):\n        pass\n\n\nif __name__ == "__main__":\n    unittest.main()`,
  },
  {
    id: 'python-test-library', category: 'unit-tests', level: 'TESTY JEDNOSTKOWE', title: 'Testy wypożyczania książek',
    task: 'Dopisz testy unittest dla klasy Ksiazka: test udanego wypożyczenia, odmowy ponownego wypożyczenia, ponownego udostępnienia po oddaniu oraz odmowy oddania książki, która już jest dostępna. Sprawdź zarówno wynik metody, jak i stan atrybutu dostepna.',
    hint: 'Twórz świeży obiekt w setUp(), by testy nie wpływały na siebie. Sprawdź wynik metod przez assertTrue/assertFalse.',
    code: `import unittest\n\nclass Ksiazka:\n    def __init__(self, tytul):\n        self.tytul = tytul\n        self.dostepna = True\n\n    def wypozycz(self):\n        if self.dostepna:\n            self.dostepna = False\n            return True\n        return False\n\n    def oddaj(self):\n        # Zmień stan i zwróć informację, czy książkę oddano\n        pass\n\n\nclass TestKsiazka(unittest.TestCase):\n    def setUp(self):\n        self.ksiazka = Ksiazka("Hobbit")\n\n    def test_mozna_wypozyczyc_dostepna_ksiazke(self):\n        pass\n\n    def test_nie_mozna_wypozyczyc_ponownie(self):\n        pass\n\n    def test_oddanie_przywraca_dostepnosc(self):\n        pass\n\n    def test_nie_mozna_oddac_juz_dostepnej(self):\n        pass\n\n\nif __name__ == "__main__":\n    unittest.main()`,
  },
]

export const pythonTaskCategories = [
  { id: 'algorithms', title: 'Algorytmy i listy' },
  { id: 'oop', title: 'Programowanie obiektowe' },
  { id: 'applications', title: 'Aplikacje i dane' },
  { id: 'unit-tests', title: 'Testy jednostkowe' },
]
const pythonTaskCategoryById = {
  'python-exam-array': 'algorithms', 'python-exam-caesar': 'algorithms', 'python-exam-sort': 'algorithms', 'python-exam-search': 'algorithms', 'python-exam-dice': 'algorithms',
  'python-exam-devices': 'oop', 'python-bank-account': 'oop', 'python-library': 'oop', 'python-vehicles': 'oop', 'python-shapes': 'oop', 'python-shopping-cart': 'oop',
  'python-exam-rgb': 'applications', 'python-exam-mail': 'applications', 'python-exam-music': 'applications', 'python-exam-password': 'applications',
}
for (const task of pythonTasks) {
  task.category ||= pythonTaskCategoryById[task.id]
  task.kind = 'python'
  task.main = 'zadanie.py'
  task.run = 'file'
  task.tests = pythonChecks[task.id].tests
  task.solution = { [task.main]: pythonChecks[task.id].solution }
}
pythonTasks.push(...morePythonTasks)
pythonTaskCategories.splice(1, 0, morePythonCategories[0])
pythonTaskCategories.push(...morePythonCategories.slice(1))

export const pythonSources = [
  ['Zestawienie arkuszy (m.in. INF.04-02-25.01)', 'https://school-it.pl/arkusze-egzaminacyjne/'],
  ['Wykaz tematów i arkuszy INF.04', 'https://github.com/Technikum-TEB-Edukacja-we-Wroclawiu/INF.04-rozwiazania'],
]
