// Testy i wzorcowe rozwiązania zadań Python. Testy uruchamia prawdziwy Python; opis warunku to docstring testu.
// Program([odpowiedzi]) wykonuje zadanie.py i udostępnia program.wydruk oraz program["nazwa"].
const testy = (body) => `import unittest
from unittest import mock


class Testy(unittest.TestCase):
${body.trim().split('\n').map((line) => line ? `    ${line}` : '').join('\n')}
`

export const pythonChecks = {
  'python-exam-devices': {
    solution: `class Urzadzenie:
    def __init__(self, nazwa):
        self.nazwa = nazwa
        self.wlaczone = False

    def przelacz(self):
        self.wlaczone = not self.wlaczone


class Pralka(Urzadzenie):
    def __init__(self, nazwa, pojemnosc):
        super().__init__(nazwa)
        self.pojemnosc = pojemnosc

    def opis(self):
        return f"{self.nazwa}: pralka, {self.pojemnosc} kg"


class Lodowka(Urzadzenie):
    def __init__(self, nazwa, liczba_polek):
        super().__init__(nazwa)
        self.liczba_polek = liczba_polek

    def opis(self):
        return f"{self.nazwa}: lodówka, {self.liczba_polek} półki"


pralka = Pralka("Pralka A", 7)
lodowka = Lodowka("Lodówka B", 4)
pralka.przelacz()
print(pralka.opis(), pralka.wlaczone)
print(lodowka.opis(), lodowka.wlaczone)
`,
    tests: testy(`
def test_1(self):
    """Program działa bez błędów i wypisuje opisy obu urządzeń"""
    wydruk = Program().wydruk
    self.assertTrue("Pralka A" in wydruk and "Lodówka B" in wydruk, "Na wydruku brakuje nazwy pralki lub lodówki.")

def test_2(self):
    """Pralka i Lodowka dziedziczą po klasie Urzadzenie"""
    p = Program()
    for nazwa in ("Pralka", "Lodowka"):
        self.assertTrue(issubclass(p[nazwa], p["Urzadzenie"]), f"{nazwa} nie dziedziczy po Urzadzenie.")

def test_3(self):
    """przelacz() włącza urządzenie, a drugie użycie je wyłącza"""
    pralka = Program()["Pralka"]("X", 5)
    self.assertIs(pralka.wlaczone, False, "Nowe urządzenie powinno być wyłączone.")
    pralka.przelacz()
    self.assertIs(pralka.wlaczone, True, "Po pierwszym przelacz() urządzenie powinno być włączone.")
    pralka.przelacz()
    self.assertIs(pralka.wlaczone, False, "Po drugim przelacz() urządzenie powinno być wyłączone.")

def test_4(self):
    """opis() zwraca nazwę oraz pojemność albo liczbę półek"""
    p = Program()
    for klasa in ("Pralka", "Lodowka"):
        opis = p[klasa]("Model Q", 93).opis()
        self.assertIsInstance(opis, str, f"{klasa}.opis() powinno zwracać tekst przez return.")
        self.assertTrue("Model Q" in opis and "93" in opis, f"{klasa}.opis() nie zawiera wszystkich danych: {opis}")
`),
  },
  'python-exam-caesar': {
    solution: `def szyfr_cezara(tekst, przesuniecie):
    wynik = ""
    for znak in tekst:
        if "a" <= znak <= "z":
            wynik += chr((ord(znak) - ord("a") + przesuniecie) % 26 + ord("a"))
        elif "A" <= znak <= "Z":
            wynik += chr((ord(znak) - ord("A") + przesuniecie) % 26 + ord("A"))
        else:
            wynik += znak
    return wynik


tekst = "Inf.04 — Python!"
zaszyfrowany = szyfr_cezara(tekst, 3)
with open("wynik.txt", "w", encoding="utf-8") as plik:
    plik.write(zaszyfrowany)
print(zaszyfrowany)
`,
    tests: testy(`
def szyfr(self, tekst, ile):
    return Program()["szyfr_cezara"](tekst, ile)

def test_1(self):
    """„abc” przesunięte o 3 daje „def”"""
    self.assertEqual(self.szyfr("abc", 3), "def")

def test_2(self):
    """Alfabet się zawija: „xyz” daje „abc”"""
    self.assertEqual(self.szyfr("xyz", 3), "abc")
    self.assertEqual(self.szyfr("a", 27), "b")

def test_3(self):
    """Wielkość liter zostaje zachowana"""
    self.assertEqual(self.szyfr("AbZ", 1), "BcA")

def test_4(self):
    """Spacje, cyfry i znaki interpunkcyjne się nie zmieniają"""
    self.assertEqual(self.szyfr("a 1.,!", 2), "c 1.,!")

def test_5(self):
    """Plik wynik.txt zawiera zaszyfrowany tekst"""
    p = Program()
    with open("wynik.txt", encoding="utf-8") as plik:
        self.assertEqual(plik.read().strip(), "Lqi.04 — Sbwkrq!", "W pliku powinien być tekst „Inf.04 — Python!” przesunięty o 3.")
`),
  },
  'python-exam-array': {
    solution: `def wczytaj_liczby():
    liczby = []
    for indeks in range(5):
        liczby.append(int(input(f"Podaj liczbę {indeks + 1}: ")))
    return liczby


def najwieksza(liczby):
    return max(liczby)


def ile_parzystych(liczby):
    return sum(1 for liczba in liczby if liczba % 2 == 0)


wartosci = wczytaj_liczby()
print("Największa:", najwieksza(wartosci))
print("Parzyste:", ile_parzystych(wartosci))
`,
    tests: testy(`
def test_1(self):
    """wczytaj_liczby() zwraca pięć liczb całkowitych"""
    self.assertEqual(Program([4, 7, 2, 9, 5])["wartosci"], [4, 7, 2, 9, 5])

def test_2(self):
    """najwieksza() działa także dla liczb ujemnych"""
    funkcja = Program([1, 2, 3, 4, 5])["najwieksza"]
    self.assertEqual(funkcja([3, 11, 8]), 11)
    self.assertEqual(funkcja([-5, -2, -9]), -2)

def test_3(self):
    """ile_parzystych() liczy także zero i liczby ujemne"""
    funkcja = Program([1, 2, 3, 4, 5])["ile_parzystych"]
    self.assertEqual(funkcja([1, 2, 3, 4]), 2)
    self.assertEqual(funkcja([0, -4, 7]), 2)
    self.assertEqual(funkcja([1, 3]), 0)

def test_4(self):
    """Program wypisuje oba wyniki"""
    wydruk = Program([40, 7, 2, 91, 5]).wydruk
    self.assertTrue("91" in wydruk.split("5: 5")[-1] and "2" in wydruk.split("5: 5")[-1], "Na wydruku brakuje wyników.")
`),
  },
  'python-bank-account': {
    solution: `class KontoBankowe:
    def __init__(self, wlasciciel, saldo_poczatkowe=0):
        self.wlasciciel = wlasciciel
        self.saldo = saldo_poczatkowe

    def wplac(self, kwota):
        if kwota <= 0:
            return False
        self.saldo += kwota
        return True

    def wyplac(self, kwota):
        if kwota <= 0 or kwota > self.saldo:
            return False
        self.saldo -= kwota
        return True


konto = KontoBankowe("Ala", 100)
konto.wplac(50)
konto.wyplac(30)
print(konto.wlasciciel, konto.saldo)
`,
    tests: testy(`
def konto(self, saldo=100):
    return Program()["KontoBankowe"]("Test", saldo)

def test_1(self):
    """Wpłata zwiększa saldo, a wypłata je zmniejsza"""
    konto = self.konto()
    konto.wplac(50)
    self.assertEqual(konto.saldo, 150, "Po wpłacie 50 na konto ze 100 saldo powinno wynosić 150.")
    konto.wyplac(30)
    self.assertEqual(konto.saldo, 120, "Po wypłacie 30 saldo powinno wynosić 120.")

def test_2(self):
    """Kwoty zerowe i ujemne nie zmieniają salda"""
    konto = self.konto()
    for kwota in (0, -20):
        konto.wplac(kwota)
        konto.wyplac(kwota)
    self.assertEqual(konto.saldo, 100, "Saldo zmieniło się po operacji na kwocie 0 lub -20.")

def test_3(self):
    """Nie można wypłacić więcej, niż jest na koncie"""
    konto = self.konto()
    konto.wyplac(101)
    self.assertEqual(konto.saldo, 100, "Wypłata 101 z konta ze 100 nie powinna zmienić salda.")
    konto.wyplac(100)
    self.assertEqual(konto.saldo, 0, "Wypłata całego salda powinna być możliwa.")

def test_4(self):
    """Program wypisuje właściciela i końcowe saldo"""
    p = Program()
    self.assertIn(str(p["konto"].saldo), p.wydruk, "Na wydruku nie ma salda.")
`),
  },
  'python-library': {
    solution: `class Ksiazka:
    def __init__(self, tytul, autor):
        self.tytul = tytul
        self.autor = autor
        self.dostepna = True

    def wypozycz(self):
        if not self.dostepna:
            return False
        self.dostepna = False
        return True

    def oddaj(self):
        if self.dostepna:
            return False
        self.dostepna = True
        return True


ksiazka = Ksiazka("Hobbit", "J.R.R. Tolkien")
druga = Ksiazka("Solaris", "Stanisław Lem")
ksiazka.wypozycz()
print(ksiazka.tytul, ksiazka.dostepna)
print(druga.tytul, druga.dostepna)
`,
    tests: testy(`
def ksiazka(self):
    return Program()["Ksiazka"]("Test", "Autor")

def test_1(self):
    """Nowa książka jest dostępna, a po wypożyczeniu już nie"""
    ksiazka = self.ksiazka()
    self.assertIs(ksiazka.dostepna, True)
    self.assertTrue(ksiazka.wypozycz(), "Udane wypozycz() powinno zwrócić True.")
    self.assertIs(ksiazka.dostepna, False, "Po wypożyczeniu dostepna powinno być False.")

def test_2(self):
    """Drugie wypożyczenie zwraca False"""
    ksiazka = self.ksiazka()
    ksiazka.wypozycz()
    self.assertIs(ksiazka.wypozycz(), False, "Wypożyczonej książki nie można wypożyczyć ponownie.")

def test_3(self):
    """oddaj() przywraca dostępność"""
    ksiazka = self.ksiazka()
    ksiazka.wypozycz()
    ksiazka.oddaj()
    self.assertIs(ksiazka.dostepna, True, "Po oddaniu dostepna powinno być True.")

def test_4(self):
    """Program tworzy co najmniej dwie książki"""
    p = Program()
    ile = sum(isinstance(wartosc, p["Ksiazka"]) for wartosc in p.nazwy.values())
    listy = sum(isinstance(element, p["Ksiazka"]) for wartosc in p.nazwy.values() if isinstance(wartosc, (list, tuple)) for element in wartosc)
    self.assertGreaterEqual(ile + listy, 2, "Utwórz drugi obiekt klasy Ksiazka.")
`),
  },
  'python-vehicles': {
    solution: `class Pojazd:
    def __init__(self, marka, rok):
        self.marka = marka
        self.rok = rok

    def opis(self):
        return f"{self.marka}, {self.rok}"


class Samochod(Pojazd):
    def __init__(self, marka, rok, liczba_drzwi):
        super().__init__(marka, rok)
        self.liczba_drzwi = liczba_drzwi

    def opis(self):
        return f"{super().opis()}, drzwi: {self.liczba_drzwi}"


class Rower(Pojazd):
    def __init__(self, marka, rok, typ):
        super().__init__(marka, rok)
        self.typ = typ

    def opis(self):
        return f"{super().opis()}, rower {self.typ}"


auto = Samochod("Fiat", 2018, 5)
rower = Rower("Kross", 2023, "górski")
print(auto.opis())
print(rower.opis())
`,
    tests: testy(`
def test_1(self):
    """Samochod i Rower dziedziczą po klasie Pojazd"""
    p = Program()
    for nazwa in ("Samochod", "Rower"):
        self.assertTrue(issubclass(p[nazwa], p["Pojazd"]), f"{nazwa} nie dziedziczy po Pojazd.")

def test_2(self):
    """Konstruktory ustawiają markę i rok w klasie bazowej"""
    p = Program()
    for obiekt in (p["Samochod"]("Opel", 1999, 3), p["Rower"]("Giant", 1999, "miejski")):
        self.assertEqual(obiekt.rok, 1999, "Wywołaj super().__init__(marka, rok).")

def test_3(self):
    """opis() samochodu zawiera markę, rok i liczbę drzwi"""
    opis = str(Program()["Samochod"]("Opel", 1999, 37).opis())
    for tekst in ("Opel", "1999", "37"):
        self.assertTrue(tekst in opis, f"W opisie „{opis}” brakuje „{tekst}”.")

def test_4(self):
    """opis() roweru zawiera markę, rok i typ"""
    opis = str(Program()["Rower"]("Giant", 2001, "miejski").opis())
    for tekst in ("Giant", "2001", "miejski"):
        self.assertTrue(tekst in opis, f"W opisie „{opis}” brakuje „{tekst}”.")
`),
  },
  'python-shapes': {
    solution: `import math


class Prostokat:
    def __init__(self, szerokosc, wysokosc):
        self.szerokosc = szerokosc
        self.wysokosc = wysokosc

    def pole(self):
        return self.szerokosc * self.wysokosc


class Kolo:
    def __init__(self, promien):
        self.promien = promien

    def pole(self):
        return math.pi * self.promien ** 2


figury = [Prostokat(4, 3), Kolo(2)]
for figura in figury:
    print(figura.pole())
`,
    tests: testy(`
def test_1(self):
    """Pole prostokąta 5 × 7 to 35"""
    self.assertEqual(Program()["Prostokat"](5, 7).pole(), 35)

def test_2(self):
    """Pole koła o promieniu 3 to około 28,27"""
    pole = Program()["Kolo"](3).pole()
    self.assertIsNotNone(pole, "Metoda pole() nic nie zwraca. Użyj return.")
    self.assertTrue(abs(pole - 28.274) < 0.05, f"Otrzymano {pole}. Wzór: pi razy promień do kwadratu.")

def test_3(self):
    """Na liście figury są obiekty obu klas, a program wypisuje ich pola"""
    p = Program()
    klasy = {type(figura).__name__ for figura in p["figury"]}
    self.assertTrue({"Prostokat", "Kolo"} <= klasy, "Na liście powinien być prostokąt i koło.")
    self.assertGreaterEqual(len(p.wydruk.split()), 2, "Wypisz pole każdej figury.")
    self.assertNotIn("None", p.wydruk, "Program wypisuje None zamiast pola.")
`),
  },
  'python-shopping-cart': {
    solution: `class Koszyk:
    def __init__(self):
        self.produkty = []

    def dodaj_produkt(self, nazwa, cena):
        self.produkty.append((nazwa, cena))

    def usun_produkt(self, nazwa):
        for produkt in self.produkty:
            if produkt[0] == nazwa:
                self.produkty.remove(produkt)
                return True
        return False

    def oblicz_sume(self):
        return sum(cena for _, cena in self.produkty)


koszyk = Koszyk()
koszyk.dodaj_produkt("Zeszyt", 8.50)
koszyk.dodaj_produkt("Długopis", 4.20)
koszyk.usun_produkt("Gumka")
print(koszyk.oblicz_sume())
`,
    tests: testy(`
def koszyk(self):
    koszyk = Program()["Koszyk"]()
    koszyk.dodaj_produkt("Zeszyt", 8.5)
    koszyk.dodaj_produkt("Klej", 4)
    return koszyk

def test_1(self):
    """Suma dodanych produktów jest poprawna"""
    suma = self.koszyk().oblicz_sume()
    self.assertIsNotNone(suma, "oblicz_sume() nic nie zwraca. Użyj return.")
    self.assertAlmostEqual(suma, 12.5, msg="")

def test_2(self):
    """Pusty koszyk ma sumę 0"""
    self.assertEqual(Program()["Koszyk"]().oblicz_sume(), 0)

def test_3(self):
    """usun_produkt() usuwa wskazany produkt"""
    koszyk = self.koszyk()
    koszyk.usun_produkt("Zeszyt")
    self.assertEqual(koszyk.oblicz_sume(), 4, "Po usunięciu zeszytu suma powinna wynosić 4.")

def test_4(self):
    """Usunięcie nieistniejącego produktu nie powoduje błędu"""
    koszyk = self.koszyk()
    koszyk.usun_produkt("Rower")
    self.assertEqual(koszyk.oblicz_sume(), 12.5, "Suma nie powinna się zmienić.")
`),
  },
  'python-exam-rgb': {
    solution: `class KolorRGB:
    def __init__(self, czerwony, zielony, niebieski):
        for skladowa in (czerwony, zielony, niebieski):
            if not 0 <= skladowa <= 255:
                raise ValueError("Składowa musi być w zakresie 0–255")
        self.czerwony = czerwony
        self.zielony = zielony
        self.niebieski = niebieski

    def hex(self):
        return f"#{self.czerwony:02X}{self.zielony:02X}{self.niebieski:02X}"


kolor = KolorRGB(24, 120, 255)
print(kolor.hex())
print(KolorRGB(255, 255, 255).hex())
`,
    tests: testy(`
def test_1(self):
    """KolorRGB(24, 120, 255).hex() zwraca #1878FF"""
    self.assertEqual(str(Program()["KolorRGB"](24, 120, 255).hex()).upper(), "#1878FF")

def test_2(self):
    """Małe wartości mają dwie cyfry: #00050A"""
    self.assertEqual(str(Program()["KolorRGB"](0, 5, 10).hex()).upper(), "#00050A")

def test_3(self):
    """Wartości spoza zakresu 0–255 powodują ValueError"""
    klasa = Program()["KolorRGB"]
    for skladowe in ((256, 0, 0), (0, -1, 0), (0, 0, 300)):
        with self.subTest(skladowe), self.assertRaises(ValueError, msg=f"Kolor {skladowe} został przyjęty."):
            klasa(*skladowe)

def test_4(self):
    """Granice 0 i 255 są dozwolone"""
    self.assertEqual(str(Program()["KolorRGB"](255, 0, 255).hex()).upper(), "#FF00FF")
`),
  },
  'python-exam-sort': {
    solution: `def sortuj_przez_wybieranie(liczby):
    wynik = liczby.copy()
    for i in range(len(wynik)):
        indeks_min = i
        for j in range(i + 1, len(wynik)):
            if wynik[j] < wynik[indeks_min]:
                indeks_min = j
        wynik[i], wynik[indeks_min] = wynik[indeks_min], wynik[i]
    return wynik


print(sortuj_przez_wybieranie([7, 2, 9, 1, 4]))
`,
    tests: testy(`
def test_1(self):
    """Zwykła lista zostaje posortowana rosnąco"""
    self.assertEqual(Program()["sortuj_przez_wybieranie"]([7, 2, 9, 1, 4]), [1, 2, 4, 7, 9])

def test_2(self):
    """Działa dla powtórzeń, liczb ujemnych i pustej listy"""
    funkcja = Program()["sortuj_przez_wybieranie"]
    self.assertEqual(funkcja([3, -1, 3, 0]), [-1, 0, 3, 3])
    self.assertEqual(funkcja([]), [])

def test_3(self):
    """Lista przekazana do funkcji się nie zmienia"""
    dane = [3, 1, 2]
    self.assertEqual(Program()["sortuj_przez_wybieranie"](dane), [1, 2, 3])
    self.assertEqual(dane, [3, 1, 2], "Funkcja zmieniła oryginalną listę.")

def test_4(self):
    """Kod nie używa sort() ani sorted()"""
    import ast
    uzyte = {getattr(w.func, "id", getattr(w.func, "attr", "")) for w in ast.walk(ast.parse(Program().kod)) if isinstance(w, ast.Call)}
    self.assertFalse(uzyte & {"sort", "sorted"}, "Zapisz algorytm samodzielnie, bez gotowego sortowania.")
    self.assertEqual(Program()["sortuj_przez_wybieranie"]([2, 1]), [1, 2])
`),
  },
  'python-exam-search': {
    solution: `def znajdz_z_wartownikiem(liczby, szukana):
    dane = liczby.copy()
    dane.append(szukana)
    indeks = 0
    while dane[indeks] != szukana:
        indeks += 1
    if indeks == len(liczby):
        return -1
    return indeks


print(znajdz_z_wartownikiem([8, 3, 5, 2], 5))
`,
    tests: testy(`
def test_1(self):
    """Zwraca indeks znalezionej liczby"""
    funkcja = Program()["znajdz_z_wartownikiem"]
    self.assertEqual(funkcja([8, 3, 5, 2], 5), 2)
    self.assertEqual(funkcja([8, 3, 5, 2], 2), 3)

def test_2(self):
    """Przy powtórzeniach zwraca pierwsze wystąpienie"""
    self.assertEqual(Program()["znajdz_z_wartownikiem"]([4, 7, 7], 7), 1)

def test_3(self):
    """Gdy liczby nie ma, zwraca -1"""
    funkcja = Program()["znajdz_z_wartownikiem"]
    self.assertEqual(funkcja([8, 3], 9), -1)
    self.assertEqual(funkcja([], 1), -1)

def test_4(self):
    """Lista przekazana do funkcji się nie zmienia"""
    dane = [1, 2]
    self.assertEqual(Program()["znajdz_z_wartownikiem"](dane, 2), 1)
    self.assertEqual(dane, [1, 2], "Wartownik trafił do oryginalnej listy.")
`),
  },
  'python-exam-dice': {
    solution: `import random


def rzut_kostka():
    return random.randint(1, 6)


def rozegraj_runde():
    wyniki = []
    for numer in range(3):
        wynik = rzut_kostka()
        wyniki.append(wynik)
        print(f"Rzut {numer + 1}: {wynik}")
    return sum(wyniki)


print("Suma:", rozegraj_runde())
`,
    tests: testy(`
def test_1(self):
    """rzut_kostka() zwraca liczby całkowite od 1 do 6"""
    rzut = Program()["rzut_kostka"]
    wyniki = {rzut() for _ in range(400)}
    self.assertEqual(wyniki, {1, 2, 3, 4, 5, 6}, "W 400 rzutach powinny paść wszystkie wyniki od 1 do 6 i żadne inne.")

def test_2(self):
    """Runda to trzy rzuty, a wynikiem jest ich suma"""
    p = Program()
    p.nazwy["rzut_kostka"] = mock.Mock(side_effect=[6, 2, 5, 1, 1, 1])
    with mock.patch("builtins.print"):
        self.assertEqual(p["rozegraj_runde"](), 13, "Dla rzutów 6, 2 i 5 suma powinna wynosić 13.")

def test_3(self):
    """Program wypisuje każdy rzut i sumę"""
    self.assertGreaterEqual(len(Program().wydruk.strip().splitlines()), 4, "Wypisz trzy rzuty i sumę.")
`),
  },
  'python-exam-mail': {
    solution: `import math


class Przesylka:
    def __init__(self, adres, waga):
        if waga <= 0:
            raise ValueError("Waga musi być dodatnia")
        self.adres = adres
        self.waga = waga

    def oblicz_oplate(self):
        if self.waga <= 1:
            return 8
        return 8 + 2 * math.ceil((self.waga - 1) / 0.5)


przesylka = Przesylka("ul. Leśna 4", 1.7)
print(przesylka.oblicz_oplate())
`,
    tests: testy(`
def oplata(self, waga):
    return Program()["Przesylka"]("ul. Testowa 1", waga).oblicz_oplate()

def test_1(self):
    """Przesyłka do 1 kg kosztuje 8 zł"""
    self.assertEqual(self.oplata(0.3), 8)
    self.assertEqual(self.oplata(1), 8)

def test_2(self):
    """Każde rozpoczęte pół kilograma ponad 1 kg to 2 zł"""
    for waga, kwota in ((1.2, 10), (1.5, 10), (1.7, 12), (3, 16)):
        self.assertEqual(self.oplata(waga), kwota, f"Przesyłka {waga} kg powinna kosztować {kwota} zł.")

def test_3(self):
    """Waga zerowa lub ujemna powoduje ValueError"""
    for waga in (0, -2):
        with self.assertRaises(ValueError, msg=f"Waga {waga} została przyjęta."):
            self.oplata(waga)
`),
  },
  'python-exam-music': {
    solution: `class Odtwarzacz:
    def __init__(self, utwory):
        self.utwory = utwory
        self.indeks = 0

    def odtworz(self):
        if not self.utwory:
            return "Lista jest pusta"
        return self.utwory[self.indeks]

    def nastepny(self):
        if self.utwory:
            self.indeks = (self.indeks + 1) % len(self.utwory)
        return self.odtworz()

    def zapisz_liste(self, plik):
        with open(plik, "w", encoding="utf-8") as wyjscie:
            for utwor in self.utwory:
                wyjscie.write(utwor + "\\n")


player = Odtwarzacz(["Piosenka A", "Piosenka B"])
print(player.odtworz())
player.nastepny()
print(player.odtworz())
player.zapisz_liste("utwory.txt")
`,
    tests: testy(`
def player(self, *utwory):
    return Program()["Odtwarzacz"](list(utwory))

def test_1(self):
    """odtworz() zwraca bieżący tytuł"""
    self.assertEqual(self.player("A", "B").odtworz(), "A")

def test_2(self):
    """nastepny() przechodzi dalej, a po ostatnim utworze wraca na początek lub zostaje"""
    player = self.player("A", "B")
    player.nastepny()
    self.assertEqual(player.odtworz(), "B")
    player.nastepny()
    self.assertIn(player.odtworz(), ("A", "B"), "Indeks wyszedł poza listę.")

def test_3(self):
    """Pusta lista nie powoduje błędu"""
    player = self.player()
    player.nastepny()
    self.assertIsInstance(player.odtworz(), str, "Dla pustej listy odtworz() powinno zwrócić komunikat.")

def test_4(self):
    """zapisz_liste() zapisuje tytuły, po jednym w wierszu"""
    self.player("Żuraw", "B").zapisz_liste("test.txt")
    with open("test.txt", encoding="utf-8") as plik:
        self.assertEqual(plik.read().splitlines(), ["Żuraw", "B"])
`),
  },
  'python-exam-password': {
    solution: `import random
import string


class Pracownik:
    def __init__(self, imie, nazwisko, stanowisko):
        self.imie = imie
        self.nazwisko = nazwisko
        self.stanowisko = stanowisko

    def generuj_login(self):
        return (self.imie[0] + self.nazwisko).lower()


def generuj_haslo(dlugosc):
    znaki = [random.choice(string.ascii_letters), random.choice(string.digits)]
    while len(znaki) < dlugosc:
        znaki.append(random.choice(string.ascii_letters + string.digits))
    random.shuffle(znaki)
    return "".join(znaki)


pracownik = Pracownik("Jan", "Kowalski", "programista")
print(pracownik.generuj_login())
print(generuj_haslo(10))
`,
    tests: testy(`
def test_1(self):
    """Login powstaje z pierwszej litery imienia i nazwiska, małymi literami"""
    klasa = Program()["Pracownik"]
    self.assertEqual(klasa("Jan", "Kowalski", "x").generuj_login(), "jkowalski")
    self.assertEqual(klasa("Ewa", "Nowak", "x").generuj_login(), "enowak")

def test_2(self):
    """Hasło ma podaną długość"""
    funkcja = Program()["generuj_haslo"]
    for dlugosc in (4, 10):
        self.assertEqual(len(funkcja(dlugosc) or ""), dlugosc, f"Hasło powinno mieć {dlugosc} znaków.")

def test_3(self):
    """Każde hasło zawiera literę i cyfrę (200 prób)"""
    funkcja = Program()["generuj_haslo"]
    for _ in range(200):
        haslo = funkcja(4) or ""
        self.assertTrue(any(z.isalpha() for z in haslo) and any(z.isdigit() for z in haslo), f"Hasło „{haslo}” nie ma litery albo cyfry. Wylosuj po jednej osobno.")

def test_4(self):
    """Kolejne hasła są różne"""
    funkcja = Program()["generuj_haslo"]
    self.assertGreater(len({funkcja(10) for _ in range(5)}), 1, "Funkcja zwraca zawsze to samo hasło.")
`),
  },
  'python-test-caesar': {
    solution: `import unittest


def szyfr_cezara(tekst, przesuniecie):
    wynik = ""
    for znak in tekst:
        if "a" <= znak <= "z":
            wynik += chr((ord(znak) - ord("a") + przesuniecie) % 26 + ord("a"))
        elif "A" <= znak <= "Z":
            wynik += chr((ord(znak) - ord("A") + przesuniecie) % 26 + ord("A"))
        else:
            wynik += znak
    return wynik


class TestSzyfrCezara(unittest.TestCase):
    def test_szyfruje_litery(self):
        self.assertEqual(szyfr_cezara("abc", 2), "cde")

    def test_zawija_alfabet(self):
        self.assertEqual(szyfr_cezara("z", 3), "c")

    def test_zachowuje_wielkosc_liter(self):
        self.assertEqual(szyfr_cezara("AbC", 1), "BcD")

    def test_pozostawia_spacje_i_interpunkcje(self):
        self.assertEqual(szyfr_cezara("a b, c!", 1), "b c, d!")

    def test_zero_nie_zmienia_tekstu(self):
        self.assertEqual(szyfr_cezara("Ala ma kota", 0), "Ala ma kota")


if __name__ == "__main__":
    unittest.main()
`,
    tests: `import unittest


def szyfr(tekst, ile, zawijaj=True, wielkosc=True, inne=True, zero=True):
    ile = ile if ile or zero else 1
    wynik = ""
    for znak in tekst:
        if znak.isascii() and znak.isalpha():
            baza = ord("A") if znak.isupper() else ord("a")
            kod = ord(znak) - baza + ile
            nowy = chr((kod % 26 if zawijaj else kod) + baza)
            wynik += nowy if wielkosc else nowy.lower()
        else:
            wynik += znak if inne else ""
    return wynik


class Testy(unittest.TestCase):
    def wykrywa(self, opis, **zmiany):
        wynik = Program().testy(szyfr_cezara=lambda tekst, ile: szyfr(tekst, ile, **zmiany))
        self.assertFalse(wynik.wasSuccessful(), opis)

    def test_1(self):
        """Twoje testy przechodzą dla Twojej funkcji"""
        wynik = Program().testy()
        self.assertGreaterEqual(wynik.testsRun, 5, "Napisz co najmniej pięć testów.")
        self.assertTrue(wynik.wasSuccessful(), "Uruchom plik i sprawdź, który test się nie udaje.")

    def test_2(self):
        """Testy przechodzą dla wzorcowej funkcji"""
        self.assertTrue(Program().testy(szyfr_cezara=szyfr).wasSuccessful(), "Któryś test oczekuje złego wyniku.")

    def test_3(self):
        """Wykrywają brak zawijania alfabetu"""
        self.wykrywa("Testy przeszły, choć po „z” nie było powrotu do „a”.", zawijaj=False)

    def test_4(self):
        """Wykrywają zgubioną wielkość liter"""
        self.wykrywa("Testy przeszły, choć funkcja zamieniała wielkie litery na małe.", wielkosc=False)

    def test_5(self):
        """Wykrywają zgubione spacje i interpunkcję"""
        self.wykrywa("Testy przeszły, choć funkcja usuwała spacje i przecinki.", inne=False)

    def test_6(self):
        """Wykrywają błąd dla przesunięcia 0"""
        self.wykrywa("Testy przeszły, choć przesunięcie 0 zmieniało tekst.", zero=False)
`,
  },
  'python-test-bank': {
    solution: `import unittest


class KontoBankowe:
    def __init__(self, wlasciciel, saldo_poczatkowe=0):
        self.wlasciciel = wlasciciel
        self.saldo = saldo_poczatkowe

    def wplac(self, kwota):
        if kwota <= 0:
            return False
        self.saldo += kwota
        return True

    def wyplac(self, kwota):
        if kwota <= 0 or kwota > self.saldo:
            return False
        self.saldo -= kwota
        return True


class TestKontoBankowe(unittest.TestCase):
    def setUp(self):
        self.konto = KontoBankowe("Ala", 100)

    def test_saldo_poczatkowe(self):
        self.assertEqual(self.konto.saldo, 100)
        self.assertEqual(KontoBankowe("Ola").saldo, 0)

    def test_wplata_zwieksza_saldo(self):
        self.konto.wplac(50)
        self.assertEqual(self.konto.saldo, 150)

    def test_wyplata_zmniejsza_saldo(self):
        self.konto.wyplac(30)
        self.assertEqual(self.konto.saldo, 70)

    def test_brak_srodkow_odmawia_wyplaty(self):
        self.konto.wyplac(101)
        self.assertEqual(self.konto.saldo, 100)

    def test_kwota_niedodatnia_jest_odrzucona(self):
        for kwota in (0, -20):
            self.konto.wplac(kwota)
            self.konto.wyplac(kwota)
            self.assertEqual(self.konto.saldo, 100)


if __name__ == "__main__":
    unittest.main()
`,
    tests: `import unittest


class Testy(unittest.TestCase):
    def wykrywa(self, opis, **metody):
        p = Program()
        zepsute = type("KontoBankowe", (p["KontoBankowe"],), metody)
        self.assertFalse(p.testy(KontoBankowe=zepsute).wasSuccessful(), opis)

    def test_1(self):
        """Twoje testy przechodzą dla Twojej klasy"""
        wynik = Program().testy()
        self.assertGreaterEqual(wynik.testsRun, 4, "Napisz co najmniej cztery testy.")
        self.assertTrue(wynik.wasSuccessful(), "Uruchom plik i sprawdź, który test się nie udaje.")

    def test_2(self):
        """Klasa KontoBankowe działa poprawnie"""
        konto = Program()["KontoBankowe"]("X", 100)
        konto.wplac(20)
        konto.wyplac(50)
        konto.wyplac(500)
        konto.wplac(-5)
        self.assertEqual(konto.saldo, 70, "Po wpłacie 20, wypłacie 50 i dwóch błędnych operacjach ze 100 powinno zostać 70.")

    def test_3(self):
        """Wykrywają wpłatę, która nie zmienia salda"""
        self.wykrywa("Testy przeszły, choć wpłata nic nie robiła.", wplac=lambda self, kwota: kwota > 0)

    def test_4(self):
        """Wykrywają wypłatę ponad saldo"""
        def wyplac(self, kwota):
            if kwota <= 0:
                return False
            self.saldo -= kwota
            return True
        self.wykrywa("Testy przeszły, choć można było wypłacić więcej, niż jest na koncie.", wyplac=wyplac)

    def test_5(self):
        """Wykrywają przyjęcie kwoty ujemnej"""
        def wplac(self, kwota):
            self.saldo += kwota
            return True
        self.wykrywa("Testy przeszły, choć konto przyjęło ujemną wpłatę.", wplac=wplac)
`,
  },
  'python-test-rgb': {
    solution: `import unittest


class KolorRGB:
    def __init__(self, czerwony, zielony, niebieski):
        for skladowa in (czerwony, zielony, niebieski):
            if not 0 <= skladowa <= 255:
                raise ValueError("Składowa musi być w zakresie 0–255")
        self.czerwony = czerwony
        self.zielony = zielony
        self.niebieski = niebieski

    def hex(self):
        return f"#{self.czerwony:02X}{self.zielony:02X}{self.niebieski:02X}"


class TestKolorRGB(unittest.TestCase):
    def test_kolor_hex(self):
        self.assertEqual(KolorRGB(0, 128, 255).hex(), "#0080FF")

    def test_dolna_granica(self):
        self.assertEqual(KolorRGB(0, 0, 0).hex(), "#000000")

    def test_gorna_granica(self):
        self.assertEqual(KolorRGB(255, 255, 255).hex(), "#FFFFFF")

    def test_wartosc_ponizej_zakresu(self):
        with self.assertRaises(ValueError):
            KolorRGB(-1, 0, 0)

    def test_wartosc_powyzej_zakresu(self):
        with self.assertRaises(ValueError):
            KolorRGB(0, 256, 0)


if __name__ == "__main__":
    unittest.main()
`,
    tests: `import unittest


def zepsuty(dol, gora):
    class KolorRGB:
        def __init__(self, czerwony, zielony, niebieski):
            for wartosc in (czerwony, zielony, niebieski):
                if not dol <= wartosc <= gora:
                    raise ValueError
            self.skladowe = czerwony, zielony, niebieski

        def hex(self):
            return "#" + "".join(f"{wartosc:02X}" for wartosc in self.skladowe)
    return KolorRGB


class Testy(unittest.TestCase):
    def wykrywa(self, dol, gora, opis):
        self.assertFalse(Program().testy(KolorRGB=zepsuty(dol, gora)).wasSuccessful(), opis)

    def test_1(self):
        """Twoje testy przechodzą dla Twojej klasy"""
        wynik = Program().testy()
        self.assertGreaterEqual(wynik.testsRun, 5, "Napisz co najmniej pięć testów.")
        self.assertTrue(wynik.wasSuccessful(), "Uruchom plik i sprawdź, który test się nie udaje.")

    def test_2(self):
        """Klasa KolorRGB odrzuca wartości spoza zakresu"""
        klasa = Program()["KolorRGB"]
        for skladowe in ((-1, 0, 0), (0, 256, 0)):
            with self.assertRaises(ValueError, msg=f"Kolor {skladowe} został przyjęty."):
                klasa(*skladowe)

    def test_3(self):
        """Testy wykrywają brak dolnej granicy"""
        self.wykrywa(-1000, 255, "Testy przeszły, choć klasa przyjmowała liczby ujemne.")

    def test_4(self):
        """Testy wykrywają brak górnej granicy"""
        self.wykrywa(0, 1000, "Testy przeszły, choć klasa przyjmowała liczby większe niż 255.")

    def test_5(self):
        """Testy wykrywają odrzucanie poprawnych wartości 0 i 255"""
        self.wykrywa(1, 255, "Testy przeszły, choć klasa odrzucała 0.")
        self.wykrywa(0, 254, "Testy przeszły, choć klasa odrzucała 255.")
`,
  },
  'python-test-library': {
    solution: `import unittest


class Ksiazka:
    def __init__(self, tytul):
        self.tytul = tytul
        self.dostepna = True

    def wypozycz(self):
        if self.dostepna:
            self.dostepna = False
            return True
        return False

    def oddaj(self):
        if self.dostepna:
            return False
        self.dostepna = True
        return True


class TestKsiazka(unittest.TestCase):
    def setUp(self):
        self.ksiazka = Ksiazka("Hobbit")

    def test_mozna_wypozyczyc_dostepna_ksiazke(self):
        self.assertTrue(self.ksiazka.wypozycz())
        self.assertFalse(self.ksiazka.dostepna)

    def test_nie_mozna_wypozyczyc_ponownie(self):
        self.ksiazka.wypozycz()
        self.assertFalse(self.ksiazka.wypozycz())
        self.assertFalse(self.ksiazka.dostepna)

    def test_oddanie_przywraca_dostepnosc(self):
        self.ksiazka.wypozycz()
        self.assertTrue(self.ksiazka.oddaj())
        self.assertTrue(self.ksiazka.dostepna)

    def test_nie_mozna_oddac_juz_dostepnej(self):
        self.assertFalse(self.ksiazka.oddaj())
        self.assertTrue(self.ksiazka.dostepna)


if __name__ == "__main__":
    unittest.main()
`,
    tests: `import unittest


class Testy(unittest.TestCase):
    def wykrywa(self, opis, **metody):
        p = Program()
        zepsuta = type("Ksiazka", (p["Ksiazka"],), metody)
        self.assertFalse(p.testy(Ksiazka=zepsuta).wasSuccessful(), opis)

    def test_1(self):
        """Twoje testy przechodzą dla Twojej klasy"""
        wynik = Program().testy()
        self.assertGreaterEqual(wynik.testsRun, 4, "Napisz co najmniej cztery testy.")
        self.assertTrue(wynik.wasSuccessful(), "Uruchom plik i sprawdź, który test się nie udaje.")

    def test_2(self):
        """Metoda oddaj() działa poprawnie"""
        ksiazka = Program()["Ksiazka"]("X")
        self.assertIs(ksiazka.oddaj(), False, "Dostępnej książki nie można oddać: zwróć False.")
        ksiazka.wypozycz()
        self.assertIs(ksiazka.oddaj(), True, "Po oddaniu wypożyczonej książki zwróć True.")
        self.assertIs(ksiazka.dostepna, True)

    def test_3(self):
        """Wykrywają wypożyczenie, które nie zmienia stanu"""
        self.wykrywa("Testy przeszły, choć po wypożyczeniu książka nadal była dostępna.", wypozycz=lambda self: self.dostepna)

    def test_4(self):
        """Wykrywają ponowne wypożyczenie tej samej książki"""
        def wypozycz(self):
            self.dostepna = False
            return True
        self.wykrywa("Testy przeszły, choć książkę można było wypożyczyć dwa razy.", wypozycz=wypozycz)

    def test_5(self):
        """Wykrywają oddanie książki, która nie była wypożyczona"""
        def oddaj(self):
            self.dostepna = True
            return True
        self.wykrywa("Testy przeszły, choć oddano książkę, która była dostępna.", oddaj=oddaj)
`,
  },
}
