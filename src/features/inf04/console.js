// Część konsolowa egzaminu INF.04 w Pythonie. Testy uruchamiają program ucznia tak samo jak w kursie Python.
const suite = (body) => `import random\nimport unittest\n\n\nclass Testy(unittest.TestCase):\n${body.trim().split('\n').map((line) => line ? `    ${line}` : '').join('\n')}\n`
const python = (task) => ({ kind: 'python', main: 'zadanie.py', run: 'file', workspace: 'python', ...task, tests: suite(task.tests), solution: { 'zadanie.py': task.solution } })

export const consolePython = [
  python({
    id: 'inf04-py-kostka', category: 'inf04-console', level: 'ŚREDNI', title: 'Klasa Kostka',
    task: `Napisz klasę Kostka do gry w kości.
• Pole klasy (statyczne) liczba_kostek zwiększa się o 1 przy każdym utworzeniu obiektu.
• Konstruktor bez argumentu losuje wartość 1–6. Kostka(5) ustawia podaną wartość, a wartość spoza 1–6 zastępuje liczbą 1.
• rzut() losuje nową wartość, ale tylko gdy pole zablokowana ma wartość False.
• slownie() zwraca wartość słownie: „jeden”, „dwa” … „sześć”.
• obraz() zwraca nazwę pliku, np. „kostka3.png”.
W programie głównym utwórz pięć kostek, wypisz wartość każdej z nich słownie, a na końcu liczbę utworzonych kostek.`,
    hint: 'Pole klasy zapisuje się bezpośrednio w class, a zmienia przez Kostka.liczba_kostek. Wartość domyślna None odróżnia konstruktor bez argumentu.',
    strongHint: 'if wartosc is None: self.wartosc = random.randint(1, 6). Słowa trzymaj w liście i czytaj SLOWA[self.wartosc - 1].',
    code: `import random


class Kostka:
    liczba_kostek = 0

    def __init__(self, wartosc=None):
        pass

    def rzut(self):
        pass

    def slownie(self):
        pass

    def obraz(self):
        pass


# Program główny
`,
    solution: `import random


class Kostka:
    SLOWA = ["jeden", "dwa", "trzy", "cztery", "pięć", "sześć"]
    liczba_kostek = 0

    def __init__(self, wartosc=None):
        if wartosc is None:
            self.wartosc = random.randint(1, 6)
        elif 1 <= wartosc <= 6:
            self.wartosc = wartosc
        else:
            self.wartosc = 1
        self.zablokowana = False
        Kostka.liczba_kostek += 1

    def rzut(self):
        if not self.zablokowana:
            self.wartosc = random.randint(1, 6)

    def slownie(self):
        return Kostka.SLOWA[self.wartosc - 1]

    def obraz(self):
        return f"kostka{self.wartosc}.png"


kostki = [Kostka() for _ in range(5)]
for kostka in kostki:
    print(kostka.slownie())
print("Liczba kostek:", Kostka.liczba_kostek)
`,
    tests: `
def test_1(self):
    """Konstruktor ustawia podaną wartość, a błędną zamienia na 1"""
    Kostka = Program()["Kostka"]
    self.assertEqual([Kostka(n).wartosc for n in (1, 5, 6, 0, 7, -3)], [1, 5, 6, 1, 1, 1])

def test_2(self):
    """Konstruktor bez argumentu losuje wartości 1–6"""
    Kostka = Program()["Kostka"]
    self.assertEqual({Kostka().wartosc for _ in range(400)}, {1, 2, 3, 4, 5, 6})

def test_3(self):
    """rzut() losuje, a zablokowana kostka się nie zmienia"""
    kostka = Program()["Kostka"](4)
    kostka.zablokowana = True
    for _ in range(60):
        kostka.rzut()
        self.assertEqual(kostka.wartosc, 4, "Zablokowana kostka zmieniła wartość.")
    kostka.zablokowana = False
    wyniki = set()
    for _ in range(400):
        kostka.rzut()
        wyniki.add(kostka.wartosc)
    self.assertEqual(wyniki, {1, 2, 3, 4, 5, 6})

def test_4(self):
    """slownie() i obraz() opisują wartość"""
    Kostka = Program()["Kostka"]
    self.assertEqual([Kostka(n).slownie() for n in range(1, 7)], ["jeden", "dwa", "trzy", "cztery", "pięć", "sześć"])
    self.assertEqual(Kostka(3).obraz(), "kostka3.png")

def test_5(self):
    """Pole liczba_kostek liczy obiekty, a program wypisuje ich pięć"""
    p = Program()
    Kostka = p["Kostka"]
    self.assertEqual(Kostka.liczba_kostek, 5, "Program główny powinien utworzyć pięć kostek.")
    Kostka(2)
    self.assertEqual(Kostka.liczba_kostek, 6)
    self.assertGreaterEqual(len(p.wydruk.split()), 6, "Wypisz wartość każdej kostki i liczbę kostek.")
`,
  }),
  python({
    id: 'inf04-py-lotto', category: 'inf04-console', level: 'ŚREDNI', title: 'Losowania lotto',
    task: `Program wczytuje liczbę losowań i dla każdego losuje 6 różnych liczb z zakresu 1–49.
• losowanie() zwraca listę sześciu różnych liczb.
• losuj_zestawy(ile) zwraca kolekcję dwuwymiarową: listę list.
• policz_wystapienia(zestawy) zwraca listę 49 liczników; indeks 0 odpowiada liczbie 1.
Wypisz każde losowanie w osobnym wierszu („Losowanie 1: …”), a potem 49 wierszy „Wystąpienia liczby 1: 2” i tak dalej.`,
    hint: 'random.sample(range(1, 50), 6) nie powtarza liczb. Licznik liczby n leży pod indeksem n - 1.',
    strongHint: 'liczniki = [0] * 49, a potem dwie pętle: for zestaw in zestawy, for liczba in zestaw: liczniki[liczba - 1] += 1.',
    code: `import random


def losowanie():
    pass


def losuj_zestawy(ile):
    pass


def policz_wystapienia(zestawy):
    pass


ile = int(input("Podaj liczbę losowań: "))
`,
    solution: `import random


def losowanie():
    return random.sample(range(1, 50), 6)


def losuj_zestawy(ile):
    return [losowanie() for _ in range(ile)]


def policz_wystapienia(zestawy):
    liczniki = [0] * 49
    for zestaw in zestawy:
        for liczba in zestaw:
            liczniki[liczba - 1] += 1
    return liczniki


ile = int(input("Podaj liczbę losowań: "))
zestawy = losuj_zestawy(ile)
for numer, zestaw in enumerate(zestawy, start=1):
    print(f"Losowanie {numer}:", *zestaw)
for liczba, licznik in enumerate(policz_wystapienia(zestawy), start=1):
    print(f"Wystąpienia liczby {liczba}: {licznik}")
`,
    tests: `
def test_1(self):
    """losowanie() zwraca 6 różnych liczb z zakresu 1–49"""
    p = Program([1])
    widziane = set()
    for _ in range(400):
        zestaw = p["losowanie"]()
        self.assertEqual(len(zestaw), 6)
        self.assertEqual(len(set(zestaw)), 6, "Liczby w losowaniu nie mogą się powtarzać.")
        widziane |= set(zestaw)
    self.assertEqual(widziane, set(range(1, 50)), "Powinny się trafiać wszystkie liczby od 1 do 49.")

def test_2(self):
    """losuj_zestawy(ile) zwraca listę losowań"""
    zestawy = Program([1])["losuj_zestawy"](7)
    self.assertEqual([len(zestaw) for zestaw in zestawy], [6] * 7)

def test_3(self):
    """policz_wystapienia() liczy każdą liczbę"""
    wynik = Program([1])["policz_wystapienia"]([[1, 2, 3, 4, 5, 49], [1, 2, 10, 20, 30, 49]])
    self.assertEqual(len(wynik), 49)
    self.assertEqual([wynik[0], wynik[2], wynik[48], wynik[40]], [2, 1, 2, 0])

def test_4(self):
    """Program wypisuje tyle losowań, ile podano, i 49 liczników"""
    wydruk = Program([4]).wydruk
    self.assertEqual(wydruk.count("Losowanie "), 4)
    self.assertEqual(wydruk.count("Wystąpienia liczby"), 49)
`,
  }),
  python({
    id: 'inf04-py-tablica', category: 'inf04-console', level: 'ŚREDNI', title: 'Klasa z tablicą liczb',
    task: `Napisz klasę Tablica, która przechowuje losowe liczby całkowite 1–1000.
• Tablica(rozmiar) tworzy prywatną listę (nazwa zaczyna się od _) z losowymi liczbami.
• wypisz() wypisuje wiersze w postaci „0: 125”, czyli indeks i wartość.
• znajdz(liczba) zwraca indeks pierwszego wystąpienia albo -1. Napisz pętlę; nie używaj index().
• wypisz_nieparzyste() wypisuje liczby nieparzyste i zwraca ich ilość.
• srednia() zwraca średnią arytmetyczną jako liczbę rzeczywistą.
Program główny tworzy tablicę większą niż 20 elementów i prezentuje wszystkie metody.`,
    hint: 'Pętla for indeks, wartosc in enumerate(self._liczby) daje naraz indeks i wartość.',
    strongHint: 'W znajdz() zwróć indeks od razu po trafieniu, a return -1 umieść po pętli. Nieparzysta: wartosc % 2 != 0.',
    code: `import random


class Tablica:
    def __init__(self, rozmiar):
        pass


# Program główny
`,
    solution: `import random


class Tablica:
    def __init__(self, rozmiar):
        self._liczby = [random.randint(1, 1000) for _ in range(rozmiar)]

    def wypisz(self):
        for indeks, wartosc in enumerate(self._liczby):
            print(f"{indeks}: {wartosc}")

    def znajdz(self, liczba):
        for indeks, wartosc in enumerate(self._liczby):
            if wartosc == liczba:
                return indeks
        return -1

    def wypisz_nieparzyste(self):
        ile = 0
        for wartosc in self._liczby:
            if wartosc % 2 != 0:
                print(wartosc)
                ile += 1
        return ile

    def srednia(self):
        return sum(self._liczby) / len(self._liczby)


tablica = Tablica(25)
tablica.wypisz()
print("Indeks liczby 100:", tablica.znajdz(100))
print("Liczby nieparzyste:")
print("Razem nieparzystych:", tablica.wypisz_nieparzyste())
print("Średnia:", tablica.srednia())
`,
    tests: `
def tablica(self, *liczby):
    obiekt = Program()["Tablica"](3)
    nazwa = next((n for n, w in vars(obiekt).items() if isinstance(w, list)), None)
    self.assertIsNotNone(nazwa, "Klasa nie ma listy z liczbami.")
    setattr(obiekt, nazwa, list(liczby))
    return obiekt

def wydruk(self, metoda):
    import contextlib, io
    tekst = io.StringIO()
    with contextlib.redirect_stdout(tekst):
        wynik = metoda()
    return wynik, tekst.getvalue()

def test_1(self):
    """Konstruktor tworzy prywatną listę losowych liczb 1–1000"""
    obiekt = Program()["Tablica"](3000)
    nazwa, lista = next(((n, w) for n, w in vars(obiekt).items() if isinstance(w, list)), ("", []))
    self.assertTrue(nazwa.startswith("_"), "Nazwę listy zacznij od podkreślenia, np. _liczby.")
    self.assertEqual(len(lista), 3000)
    self.assertTrue(all(1 <= n <= 1000 for n in lista))
    self.assertGreater(len(set(lista)), 500)

def test_2(self):
    """wypisz() pokazuje indeks i wartość"""
    obiekt = self.tablica(7, 12)
    self.assertEqual(self.wydruk(obiekt.wypisz)[1].split("\\n")[:2], ["0: 7", "1: 12"])

def test_3(self):
    """znajdz() zwraca pierwszy indeks albo -1, bez index()"""
    obiekt = self.tablica(4, 9, 9, 2)
    self.assertEqual([obiekt.znajdz(9), obiekt.znajdz(4), obiekt.znajdz(2), obiekt.znajdz(50)], [1, 0, 3, -1])
    self.assertNotIn(".index(", Program().kod)

def test_4(self):
    """wypisz_nieparzyste() wypisuje liczby i zwraca ich ilość"""
    wynik, tekst = self.wydruk(self.tablica(4, 9, 7, 2).wypisz_nieparzyste)
    self.assertEqual(wynik, 2)
    self.assertEqual(tekst.split(), ["9", "7"])

def test_5(self):
    """srednia() zwraca liczbę rzeczywistą, a program coś wypisuje"""
    self.assertAlmostEqual(self.tablica(1, 2, 2).srednia(), 5 / 3)
    self.assertGreater(len(Program().wydruk.split("\\n")), 20, "Utwórz tablicę większą niż 20 elementów i wypisz ją.")
`,
  }),
  python({
    id: 'inf04-py-cezar', category: 'inf04-console', level: 'ŚREDNI', title: 'Szyfr Cezara',
    task: `Napisz funkcję szyfruj(tekst, klucz), która przesuwa małe litery alfabetu łacińskiego o klucz.
• Przesunięcie zawija się: „xyz” z kluczem 3 daje „abc”.
• Klucz może być ujemny albo większy niż 26.
• Spacje zostają bez zmian.
Program pyta o tekst i o klucz, a potem wypisuje zaszyfrowany tekst.`,
    hint: 'Zamień literę na numer 0–25, dodaj klucz i weź resztę z dzielenia przez 26.',
    strongHint: 'numer = (ord(znak) - ord("a") + klucz) % 26, a litera to chr(ord("a") + numer). W Pythonie % daje wynik nieujemny także dla klucza ujemnego.',
    code: `def szyfruj(tekst, klucz):
    return tekst


tekst = input("Podaj tekst: ")
klucz = int(input("Podaj klucz: "))
`,
    solution: `def szyfruj(tekst, klucz):
    wynik = ""
    for znak in tekst:
        if znak == " ":
            wynik += znak
        else:
            numer = (ord(znak) - ord("a") + klucz) % 26
            wynik += chr(ord("a") + numer)
    return wynik


tekst = input("Podaj tekst: ")
klucz = int(input("Podaj klucz: "))
print("Zaszyfrowany tekst:", szyfruj(tekst, klucz))
`,
    tests: `
def szyfr(self, tekst, klucz):
    return Program(["a", 1])["szyfruj"](tekst, klucz)

def test_1(self):
    """Zwykłe przesunięcie: „kot” z kluczem 2"""
    self.assertEqual(self.szyfr("kot", 2), "mqv")

def test_2(self):
    """Zawijanie na końcu alfabetu"""
    self.assertEqual(self.szyfr("xyz", 3), "abc")

def test_3(self):
    """Klucz ujemny"""
    self.assertEqual(self.szyfr("abc", -1), "zab")

def test_4(self):
    """Klucz większy niż 26"""
    self.assertEqual([self.szyfr("abc", 29), self.szyfr("abc", -55)], ["def", "xyz"])

def test_5(self):
    """Spacje zostają na swoim miejscu"""
    self.assertEqual(self.szyfr("ala ma kota", 1), "bmb nb lpub")

def test_6(self):
    """Program wypisuje zaszyfrowany tekst"""
    self.assertIn("mqv", Program(["kot", 2]).wydruk)
`,
  }),
  python({
    id: 'inf04-py-sortowanie', category: 'inf04-console', level: 'ŚREDNI', title: 'Sortowanie przez wybieranie',
    task: `Program wczytuje 10 liczb całkowitych, sortuje je malejąco metodą przez wybieranie i wypisuje wynik w jednym wierszu.
• wczytaj(ile) zwraca listę wczytanych liczb.
• indeks_najwiekszej(liczby, od) zwraca indeks największej liczby, szukając od podanej pozycji.
• sortuj(liczby) zmienia kolejność w przekazanej liście, korzystając z poprzedniej funkcji.
Nie używaj sort() ani sorted().`,
    hint: 'W kroku i znajdź największą liczbę od pozycji i, a potem zamień ją z elementem i.',
    strongHint: 'liczby[i], liczby[najwieksza] = liczby[najwieksza], liczby[i] — to zamiana dwóch elementów w jednym wierszu.',
    code: `def wczytaj(ile):
    pass


def indeks_najwiekszej(liczby, od):
    pass


def sortuj(liczby):
    pass


liczby = wczytaj(10)
`,
    solution: `def wczytaj(ile):
    return [int(input(f"Liczba {numer}: ")) for numer in range(1, ile + 1)]


def indeks_najwiekszej(liczby, od):
    najwieksza = od
    for indeks in range(od + 1, len(liczby)):
        if liczby[indeks] > liczby[najwieksza]:
            najwieksza = indeks
    return najwieksza


def sortuj(liczby):
    for i in range(len(liczby) - 1):
        najwieksza = indeks_najwiekszej(liczby, i)
        liczby[i], liczby[najwieksza] = liczby[najwieksza], liczby[i]


liczby = wczytaj(10)
sortuj(liczby)
print("Posortowane:", *liczby)
`,
    tests: `
dane = [5, 1, 9, 3, 3, 8, 2, 7, 0, 4]

def test_1(self):
    """wczytaj(10) pobiera dziesięć liczb całkowitych"""
    p = Program(self.dane)
    self.assertEqual(len(p["liczby"]), 10)
    self.assertEqual(sorted(p["liczby"]), sorted(self.dane))

def test_2(self):
    """indeks_najwiekszej() szuka od podanej pozycji"""
    szukaj = Program(self.dane)["indeks_najwiekszej"]
    self.assertEqual([szukaj([9, 2, 5, 4], 0), szukaj([9, 2, 5, 4], 1), szukaj([-9, -2, -5], 0)], [0, 2, 1])

def test_3(self):
    """sortuj() układa liczby malejąco"""
    sortuj = Program(self.dane)["sortuj"]
    for lista in ([3, 1, 2], [1, 2, 3, 4], [5], [], [-1, -5, 0, 0]):
        kopia = list(lista)
        sortuj(kopia)
        self.assertEqual(kopia, sorted(lista, reverse=True))

def test_4(self):
    """Program wypisuje posortowane liczby i nie używa gotowego sortowania"""
    p = Program(self.dane)
    self.assertIn("9 8 7 5 4 3 3 2 1 0", p.wydruk.replace(",", ""))
    self.assertNotIn("sorted(", p.kod)
    self.assertNotIn(".sort(", p.kod)
`,
  }),
  python({
    id: 'inf04-py-wartownik', category: 'inf04-console', level: 'ŚREDNI', title: 'Wyszukiwanie z wartownikiem',
    task: `Program losuje 50 liczb z zakresu 1–100, pyta o szukaną liczbę i wyszukuje ją metodą z wartownikiem.
• szukaj(liczby, szukana) dopisuje szukaną na koniec listy, przechodzi listę pętlą while z jednym warunkiem, a na końcu usuwa wartownika.
• Zwraca indeks pierwszego wystąpienia albo -1.
Wypisz wylosowane liczby oddzielone przecinkami oraz wynik: „Liczba na pozycji: …” albo „Nie znaleziono liczby”.`,
    hint: 'Wartownik gwarantuje, że pętla się zatrzyma, więc nie trzeba sprawdzać końca listy.',
    strongHint: 'while liczby[indeks] != szukana: indeks += 1. Jeśli po pętli indeks wskazuje wartownika, liczby nie było.',
    code: `import random


def szukaj(liczby, szukana):
    pass


liczby = [random.randint(1, 100) for _ in range(50)]
`,
    solution: `import random


def szukaj(liczby, szukana):
    liczby.append(szukana)
    indeks = 0
    while liczby[indeks] != szukana:
        indeks += 1
    liczby.pop()
    if indeks == len(liczby):
        return -1
    return indeks


liczby = [random.randint(1, 100) for _ in range(50)]
szukana = int(input("Szukana liczba: "))
print(*liczby, sep=", ")
pozycja = szukaj(liczby, szukana)
if pozycja == -1:
    print("Nie znaleziono liczby")
else:
    print("Liczba na pozycji:", pozycja)
`,
    tests: `
def test_1(self):
    """szukaj() zwraca pierwszy indeks albo -1"""
    szukaj = Program([1])["szukaj"]
    self.assertEqual([szukaj([4, 7, 7, 1], n) for n in (4, 7, 1, 9)], [0, 1, 3, -1])
    self.assertEqual(szukaj([], 5), -1)

def test_2(self):
    """Wartownik jest dopisywany, a potem usuwany"""
    class Lista(list):
        rosla = False
        def append(self, wartosc):
            self.rosla = True
            super().append(wartosc)
        def insert(self, *dane):
            self.rosla = True
            super().insert(*dane)
        def __iadd__(self, inne):
            self.rosla = True
            return super().__iadd__(inne)
    lista = Lista([4, 7, 1])
    Program([1])["szukaj"](lista, 1)
    self.assertTrue(lista.rosla, "Dopisz szukaną liczbę na koniec listy.")
    self.assertEqual(list(lista), [4, 7, 1], "Po wyszukiwaniu usuń wartownika.")

def test_3(self):
    """Program wypisuje 50 liczb i wynik wyszukiwania"""
    p = Program([500])
    self.assertIn("Nie znaleziono liczby", p.wydruk)
    self.assertEqual(max(wiersz.count(",") for wiersz in p.wydruk.split("\\n")), 49, "Wypisz 50 liczb oddzielonych przecinkami.")
    self.assertRegex("".join(Program([n]).wydruk for n in range(1, 40)), r"Liczba na pozycji: \\d+")
`,
  }),
  python({
    id: 'inf04-py-nwd', category: 'inf04-console', level: 'ŁATWY', title: 'NWD i liczby pierwsze',
    task: `Napisz program, który wczytuje dwie liczby naturalne a i b.
• nwd(a, b) zwraca największy wspólny dzielnik obliczony algorytmem Euklidesa. Nie używaj math.gcd.
• czy_pierwsza(n) sprawdza dzielniki tylko do pierwiastka z n.
• pierwsze_do(n) zwraca listę liczb pierwszych nie większych niż n.
Wypisz NWD oraz wszystkie liczby pierwsze nie większe niż a.`,
    hint: 'W algorytmie Euklidesa powtarzaj: a, b = b, a % b, aż b będzie równe 0.',
    strongHint: 'Dzielniki sprawdzaj pętlą while dzielnik * dzielnik <= n. Liczby mniejsze od 2 nie są pierwsze.',
    code: `def nwd(a, b):
    pass


def czy_pierwsza(n):
    pass


def pierwsze_do(n):
    pass


a = int(input("a = "))
b = int(input("b = "))
`,
    solution: `def nwd(a, b):
    while b != 0:
        a, b = b, a % b
    return a


def czy_pierwsza(n):
    if n < 2:
        return False
    dzielnik = 2
    while dzielnik * dzielnik <= n:
        if n % dzielnik == 0:
            return False
        dzielnik += 1
    return True


def pierwsze_do(n):
    return [liczba for liczba in range(2, n + 1) if czy_pierwsza(liczba)]


a = int(input("a = "))
b = int(input("b = "))
print("NWD:", nwd(a, b))
print("Liczby pierwsze:", *pierwsze_do(a))
`,
    tests: `
def test_1(self):
    """nwd() działa dla różnych par liczb"""
    nwd = Program([6, 4])["nwd"]
    self.assertEqual([nwd(48, 18), nwd(18, 48), nwd(7, 5), nwd(9, 0), nwd(12, 12)], [6, 6, 1, 9, 12])

def test_2(self):
    """czy_pierwsza() rozpoznaje 0, 1, kwadraty i duże liczby"""
    pierwsza = Program([6, 4])["czy_pierwsza"]
    self.assertEqual([n for n in range(30) if pierwsza(n)], [2, 3, 5, 7, 11, 13, 17, 19, 23, 29])
    self.assertTrue(pierwsza(1000003))

def test_3(self):
    """Program wypisuje NWD i liczby pierwsze"""
    p = Program([24, 36])
    self.assertEqual(p["pierwsze_do"](11), [2, 3, 5, 7, 11])
    self.assertIn("12", p.wydruk)
    self.assertIn("2 3 5 7 11 13 17 19 23", p.wydruk.replace(",", "").replace("[", "").replace("]", ""))
    self.assertNotIn("gcd", p.kod)
`,
  }),
  python({
    id: 'inf04-py-hasla', category: 'inf04-console', level: 'ŚREDNI', title: 'Generator haseł',
    task: `Napisz funkcję generuj_haslo(dlugosc, wielkie, cyfry, specjalne).
• Hasło ma podaną długość i zawsze zawiera małe litery.
• Gdy wielkie, cyfry lub specjalne ma wartość True, hasło zawiera co najmniej jeden znak z tej grupy; gdy False — żadnego.
• Znaki specjalne: !@#$%^&*
Program główny wypisuje 5 haseł o długości 12 znaków ze wszystkimi grupami, każde w osobnym wierszu.`,
    hint: 'Najpierw wylosuj po jednym znaku z każdej wybranej grupy, resztę dobierz z połączonych grup, a na końcu pomieszaj.',
    strongHint: 'string.ascii_lowercase, string.ascii_uppercase i string.digits mają gotowe zestawy znaków. Kolejność zmienia random.shuffle(lista), a napis składa "".join(lista).',
    code: `import random
import string


def generuj_haslo(dlugosc, wielkie, cyfry, specjalne):
    pass


# Program główny
`,
    solution: `import random
import string


def generuj_haslo(dlugosc, wielkie, cyfry, specjalne):
    grupy = [string.ascii_lowercase]
    if wielkie:
        grupy.append(string.ascii_uppercase)
    if cyfry:
        grupy.append(string.digits)
    if specjalne:
        grupy.append("!@#$%^&*")
    znaki = [random.choice(grupa) for grupa in grupy]
    wszystkie = "".join(grupy)
    while len(znaki) < dlugosc:
        znaki.append(random.choice(wszystkie))
    random.shuffle(znaki)
    return "".join(znaki)


for _ in range(5):
    print(generuj_haslo(12, True, True, True))
`,
    tests: `
def hasla(self, *opcje):
    generuj = Program()["generuj_haslo"]
    return [generuj(*opcje) for _ in range(250)]

def test_1(self):
    """Hasło ma podaną długość i bywa różne"""
    hasla = self.hasla(10, True, True, True)
    self.assertEqual({len(h) for h in hasla}, {10})
    self.assertGreater(len(set(hasla)), 200)

def test_2(self):
    """Każda wybrana grupa znaków występuje w każdym haśle"""
    for haslo in self.hasla(6, True, True, True):
        self.assertTrue(any(z.islower() for z in haslo) and any(z.isupper() for z in haslo), haslo)
        self.assertTrue(any(z.isdigit() for z in haslo) and any(z in "!@#$%^&*" for z in haslo), haslo)

def test_3(self):
    """Niewybranych grup nie ma w haśle"""
    self.assertTrue(all(h.isalpha() and h.islower() for h in self.hasla(9, False, False, False)))
    self.assertTrue(all(h.isalnum() and h == h.lower() for h in self.hasla(9, False, True, False)))

def test_4(self):
    """Wymagane znaki nie stoją zawsze na początku"""
    self.assertGreater(len({next(i for i, z in enumerate(h) if z.isdigit()) for h in self.hasla(8, False, True, False)}), 3, "Pomieszaj znaki na końcu.")

def test_5(self):
    """Program wypisuje pięć haseł po 12 znaków"""
    self.assertEqual([len(h) for h in Program().wydruk.split()], [12] * 5)
`,
  }),
  python({
    id: 'inf04-py-notatki', category: 'inf04-console', level: 'ŚREDNI', title: 'Klasa Notatka',
    task: `Napisz klasę Notatka.
• Pole klasy _licznik zwiększa się przy każdym utworzeniu obiektu; obiekt zapamiętuje swój numer w prywatnym polu _id (pierwsza notatka ma 1).
• Tytuł i treść podaje się w konstruktorze; pola są chronione (_tytul, _tresc).
• wypisz() wypisuje tytuł i treść.
• diagnostyka() zwraca napis „id;tytul;tresc” oraz licznik na końcu, np. „1;Zakupy;Chleb;2”.
Program wczytuje tytuł i treść dwóch notatek, a potem dla każdej wywołuje wypisz() i wypisuje wynik diagnostyka().`,
    hint: 'Numer nadaj po zwiększeniu licznika: self._id = Notatka._licznik.',
    strongHint: 'return f"{self._id};{self._tytul};{self._tresc};{Notatka._licznik}"',
    code: `class Notatka:
    _licznik = 0

    def __init__(self, tytul, tresc):
        pass


# Program główny
`,
    solution: `class Notatka:
    _licznik = 0

    def __init__(self, tytul, tresc):
        Notatka._licznik += 1
        self._id = Notatka._licznik
        self._tytul = tytul
        self._tresc = tresc

    def wypisz(self):
        print("Tytuł:", self._tytul)
        print("Treść:", self._tresc)

    def diagnostyka(self):
        return f"{self._id};{self._tytul};{self._tresc};{Notatka._licznik}"


notatki = []
for _ in range(2):
    tytul = input("Tytuł: ")
    tresc = input("Treść: ")
    notatki.append(Notatka(tytul, tresc))
for notatka in notatki:
    notatka.wypisz()
    print(notatka.diagnostyka())
`,
    tests: `
dane = ["Zakupy", "Chleb", "Szkoła", "Egzamin"]

def test_1(self):
    """Licznik rośnie, a każda notatka ma własny numer"""
    Notatka = Program(self.dane)["Notatka"]
    self.assertEqual(Notatka._licznik, 2)
    nowa = Notatka("A", "B")
    self.assertEqual([Notatka._licznik, nowa._id], [3, 3])

def test_2(self):
    """diagnostyka() zwraca dane rozdzielone średnikami"""
    nowa = Program(self.dane)["Notatka"]("A", "B")
    self.assertEqual(nowa.diagnostyka(), "3;A;B;3")

def test_3(self):
    """Pola są chronione"""
    nowa = Program(self.dane)["Notatka"]("A", "B")
    self.assertTrue(all(nazwa.startswith("_") for nazwa in vars(nowa)), "Nazwy pól zacznij od podkreślenia.")
    self.assertEqual([nowa._tytul, nowa._tresc], ["A", "B"])

def test_4(self):
    """Program wypisuje obie notatki i diagnostykę"""
    wydruk = Program(self.dane).wydruk
    for tekst in ("Zakupy", "Egzamin", "1;Zakupy;Chleb;2", "2;Szkoła;Egzamin;2"):
        self.assertIn(tekst, wydruk)
`,
  }),
]

export const docsPython = [
  python({
    id: 'inf04-py-komentarze', category: 'inf04-docs', level: 'ŁATWY', title: 'Nagłówek dokumentacyjny',
    task: `Egzaminator sprawdza komentarze nad klasą i funkcjami. Uzupełnij dokumentację programu.
Nad klasą Samochod wpisz komentarz z polami: nazwa klasy, pola, metody, informacje, autor.
Nad funkcją spalanie wpisz komentarz z polami: nazwa funkcji, opis funkcji, parametry, zwracany typ i opis, autor.
Przy parametrach wypisz każdy parametr z opisem. Jako autora podaj 11 cyfr zamiast nazwiska. Nie zmieniaj działania kodu.`,
    hint: 'Każda linia zaczyna się od #. Pola oddziel dwukropkiem, np. „# autor: 00000000000”.',
    strongHint: 'Nad funkcją opisz oba parametry: litry i kilometry. Gdy funkcja nic nie zwraca albo nie ma parametrów, wpisuje się „brak”.',
    code: `# nazwa klasy:
class Samochod:
    def __init__(self, marka, przebieg):
        self.marka = marka
        self.przebieg = przebieg

    def jedz(self, kilometry):
        self.przebieg += kilometry


# nazwa funkcji:
def spalanie(litry, kilometry):
    return litry / kilometry * 100


auto = Samochod("Fiat", 1000)
auto.jedz(250)
print(auto.marka, auto.przebieg)
print(round(spalanie(15, 250), 1))
`,
    solution: `# ********************************************
# nazwa klasy: Samochod
# pola: marka - nazwa producenta, przebieg - liczba przejechanych kilometrów
# metody: jedz - zwiększa przebieg
# informacje: Klasa opisuje samochód i jego przebieg.
# autor: 00000000000
# ********************************************
class Samochod:
    def __init__(self, marka, przebieg):
        self.marka = marka
        self.przebieg = przebieg

    def jedz(self, kilometry):
        self.przebieg += kilometry


# ********************************************
# nazwa funkcji: spalanie
# opis funkcji: Oblicza średnie zużycie paliwa na 100 km.
# parametry: litry - ilość zużytego paliwa, kilometry - długość trasy
# zwracany typ i opis: float - liczba litrów na 100 km
# autor: 00000000000
# ********************************************
def spalanie(litry, kilometry):
    return litry / kilometry * 100


auto = Samochod("Fiat", 1000)
auto.jedz(250)
print(auto.marka, auto.przebieg)
print(round(spalanie(15, 250), 1))
`,
    tests: `
def naglowek(self, poczatek):
    wiersze = Program().kod.split("\\n")
    numer = next(i for i, w in enumerate(wiersze) if w.startswith(poczatek))
    wynik = []
    for wiersz in reversed(wiersze[:numer]):
        if not wiersz.startswith("#"):
            break
        wynik.insert(0, wiersz.lstrip("# ").strip().lower())
    return wynik

def pole(self, wiersze, nazwa, *slowa):
    tekst = next((w.split(":", 1)[1].strip() for w in wiersze if w.startswith(nazwa) and ":" in w), None)
    self.assertTrue(tekst, f"Brakuje wypełnionego pola „{nazwa}”.")
    for slowo in slowa:
        self.assertIn(slowo, tekst, f"W polu „{nazwa}” opisz też: {slowo}.")
    return tekst

def test_1(self):
    """Komentarz klasy: nazwa, pola, metody i informacje"""
    opis = self.naglowek("class Samochod")
    self.pole(opis, "nazwa klasy", "samochod")
    self.pole(opis, "pola", "marka", "przebieg")
    self.pole(opis, "metody", "jedz")
    self.pole(opis, "informacje")

def test_2(self):
    """Komentarz funkcji: nazwa, opis, parametry i zwracany typ"""
    opis = self.naglowek("def spalanie")
    self.pole(opis, "nazwa funkcji", "spalanie")
    self.assertGreater(len(self.pole(opis, "opis funkcji")), 10, "Opisz, co robi funkcja.")
    self.pole(opis, "parametry", "litry", "kilometry")
    self.pole(opis, "zwracany typ", "float")

def test_3(self):
    """Autor to 11 cyfr, nie nazwisko"""
    for poczatek in ("class Samochod", "def spalanie"):
        self.assertRegex(self.pole(self.naglowek(poczatek), "autor"), r"^\\d{11}$")

def test_4(self):
    """Program działa tak samo jak wcześniej"""
    self.assertEqual(Program().wydruk, "Fiat 1250\\n6.0\\n")
`,
  }),
  python({
    id: 'inf04-py-testy-szyfru', category: 'inf04-docs', level: 'ŚREDNI', title: 'Testy jednostkowe szyfru',
    task: `Funkcja szyfruj(tekst, klucz) jest gotowa. Napisz dla niej testy w klasie TestSzyfru. Każdy przypadek to osobna metoda o nazwie, która mówi, co sprawdza:
• zwykłe przesunięcie małym kluczem,
• zawijanie na końcu alfabetu,
• klucz ujemny,
• klucz większy niż 26,
• tekst ze spacją.
Dobre testy przechodzą dla poprawnej funkcji i wykrywają każdą z pięciu zepsutych wersji.`,
    hint: 'Nazwa metody musi zaczynać się od test_, np. test_zawija_na_koncu_alfabetu. Wynik porównuj przez self.assertEqual.',
    strongHint: 'Oczekiwane wartości policz ręcznie: „xyz” z kluczem 3 to „abc”, a „abc” z kluczem 29 to „def”.',
    code: `import unittest


def szyfruj(tekst, klucz):
    wynik = ""
    for znak in tekst:
        if znak == " ":
            wynik += znak
        else:
            wynik += chr((ord(znak) - ord("a") + klucz) % 26 + ord("a"))
    return wynik


class TestSzyfru(unittest.TestCase):
    def test_przesuwa_litery(self):
        pass


if __name__ == "__main__":
    unittest.main()
`,
    solution: `import unittest


def szyfruj(tekst, klucz):
    wynik = ""
    for znak in tekst:
        if znak == " ":
            wynik += znak
        else:
            wynik += chr((ord(znak) - ord("a") + klucz) % 26 + ord("a"))
    return wynik


class TestSzyfru(unittest.TestCase):
    def test_przesuwa_litery_o_klucz(self):
        self.assertEqual(szyfruj("kot", 2), "mqv")

    def test_zawija_na_koncu_alfabetu(self):
        self.assertEqual(szyfruj("xyz", 3), "abc")

    def test_obsluguje_klucz_ujemny(self):
        self.assertEqual(szyfruj("def", -3), "abc")

    def test_obsluguje_klucz_wiekszy_niz_26(self):
        self.assertEqual(szyfruj("abc", 29), "def")

    def test_zachowuje_spacje(self):
        self.assertEqual(szyfruj("ab cd", 2), "cd ef")


if __name__ == "__main__":
    unittest.main()
`,
    tests: `
def dobra(self, tekst, klucz):
    return "".join(z if z == " " else chr((ord(z) - 97 + klucz) % 26 + 97) for z in tekst)

def wykrywa(self, opis, zepsuta):
    self.assertFalse(Program().testy(szyfruj=zepsuta).wasSuccessful(), opis)

def test_1(self):
    """Co najmniej pięć testów przechodzi dla poprawnej funkcji"""
    wynik = Program().testy()
    self.assertGreaterEqual(wynik.testsRun, 5, "Napisz osobną metodę dla każdego przypadku.")
    self.assertTrue(wynik.wasSuccessful(), "Uruchom plik i sprawdź, który test się nie udaje.")

def test_2(self):
    """Wykrywają funkcję, która nie przesuwa liter"""
    self.wykrywa("Testy przeszły, choć funkcja zwraca tekst bez zmian.", lambda tekst, klucz: tekst)

def test_3(self):
    """Wykrywają brak zawijania alfabetu"""
    self.wykrywa("Testy przeszły, choć „xyz” nie zawija się do „abc”.", lambda t, k: "".join(z if z == " " else chr(ord(z) + k) if k < 0 or k > 26 or ord(z) + k <= 122 else "?" for z in t) if 0 <= k <= 26 else self.dobra(t, k))

def test_4(self):
    """Wykrywają błąd przy kluczu ujemnym"""
    self.wykrywa("Testy przeszły, choć klucz ujemny działa jak dodatni.", lambda t, k: self.dobra(t, abs(k)))

def test_5(self):
    """Wykrywają błąd przy kluczu większym niż 26"""
    self.wykrywa("Testy przeszły, choć duży klucz jest ignorowany.", lambda t, k: t if k > 26 else self.dobra(t, k))

def test_6(self):
    """Wykrywają zgubione spacje"""
    self.wykrywa("Testy przeszły, choć funkcja usuwa spacje.", lambda t, k: self.dobra(t.replace(" ", ""), k))
`,
  }),
  python({
    id: 'inf04-py-testy-granic', category: 'inf04-docs', level: 'ŚREDNI', title: 'Wartości brzegowe',
    task: `Funkcja ocena(punkty) zamienia punkty 0–100 na wynik: poniżej 50 „niezdany”, od 50 do 74 „zdany”, od 75 „bardzo dobry”. Dla liczb spoza 0–100 zgłasza ValueError.
Błędy najczęściej kryją się na granicach. Napisz w klasie TestOceny testy, które sprawdzą obie strony każdej granicy: 49 i 50, 74 i 75, 0 i 100 oraz -1 i 101.`,
    hint: 'Wyjątek sprawdzisz tak: with self.assertRaises(ValueError): ocena(-1).',
    strongHint: 'Potrzebujesz porównań dla 0, 49, 50, 74, 75 i 100 oraz dwóch assertRaises: dla -1 i 101.',
    code: `import unittest


def ocena(punkty):
    if punkty < 0 or punkty > 100:
        raise ValueError("Punkty muszą być z zakresu 0–100")
    if punkty < 50:
        return "niezdany"
    if punkty < 75:
        return "zdany"
    return "bardzo dobry"


class TestOceny(unittest.TestCase):
    def test_srodek_przedzialu(self):
        self.assertEqual(ocena(60), "zdany")


if __name__ == "__main__":
    unittest.main()
`,
    solution: `import unittest


def ocena(punkty):
    if punkty < 0 or punkty > 100:
        raise ValueError("Punkty muszą być z zakresu 0–100")
    if punkty < 50:
        return "niezdany"
    if punkty < 75:
        return "zdany"
    return "bardzo dobry"


class TestOceny(unittest.TestCase):
    def test_granica_zdania(self):
        self.assertEqual(ocena(49), "niezdany")
        self.assertEqual(ocena(50), "zdany")

    def test_granica_oceny_bardzo_dobrej(self):
        self.assertEqual(ocena(74), "zdany")
        self.assertEqual(ocena(75), "bardzo dobry")

    def test_skrajne_poprawne_wartosci(self):
        self.assertEqual(ocena(0), "niezdany")
        self.assertEqual(ocena(100), "bardzo dobry")

    def test_odrzuca_wartosci_spoza_zakresu(self):
        with self.assertRaises(ValueError):
            ocena(-1)
        with self.assertRaises(ValueError):
            ocena(101)


if __name__ == "__main__":
    unittest.main()
`,
    tests: `
def wersja(self, dol=0, zdany=50, dobry=75, gora=100):
    def ocena(punkty):
        if punkty < dol or punkty > gora:
            raise ValueError("zakres")
        return "niezdany" if punkty < zdany else "zdany" if punkty < dobry else "bardzo dobry"
    return ocena

def wykrywa(self, opis, **granice):
    self.assertFalse(Program().testy(ocena=self.wersja(**granice)).wasSuccessful(), opis)

def test_1(self):
    """Testy przechodzą dla poprawnej funkcji"""
    wynik = Program().testy()
    self.assertGreaterEqual(wynik.testsRun, 3)
    self.assertTrue(wynik.wasSuccessful(), "Uruchom plik i sprawdź, który test się nie udaje.")

def test_2(self):
    """Pilnują granicy 49 / 50"""
    self.wykrywa("Nikt nie zauważył, że 50 punktów nie wystarcza.", zdany=51)
    self.wykrywa("Nikt nie zauważył, że 49 punktów wystarcza.", zdany=49)

def test_3(self):
    """Pilnują granicy 74 / 75"""
    self.wykrywa("Nikt nie zauważył przesunięcia progu na 76.", dobry=76)
    self.wykrywa("Nikt nie zauważył przesunięcia progu na 74.", dobry=74)

def test_4(self):
    """Pilnują krańców 0 i 100"""
    self.wykrywa("Nikt nie zauważył, że 0 zgłasza wyjątek.", dol=1)
    self.wykrywa("Nikt nie zauważył, że 100 zgłasza wyjątek.", gora=99)
    self.wykrywa("Nikt nie zauważył, że -1 jest dozwolone.", dol=-1)
    self.wykrywa("Nikt nie zauważył, że 101 jest dozwolone.", gora=101)
`,
  }),
]

export const examPython = {
  film: python({
    id: 'inf04-egz-py-film', category: 'inf04-exam', level: 'EGZAMIN', title: 'Aplikacja konsolowa: klasa Film',
    task: `Napisz klasę Film.
• Chronione pola: _tytul (początkowo pusty napis) i _liczba_wypozyczen (początkowo 0).
• ustaw_tytul(tytul), pobierz_tytul() i pobierz_liczbe_wypozyczen().
• wypozycz() zwiększa liczbę wypożyczeń o 1.
W programie głównym utwórz film, wypisz wartości początkowe, ustaw tytuł wczytany z klawiatury i wypisz go, a potem wywołaj wypozycz() i wypisz liczbę wypożyczeń przed wywołaniem i po nim. Komunikaty mają być zrozumiałe.`,
    hint: 'Metody pobierz_… zwracają wartość pola, a ustaw_… ją zmienia.', strongHint: 'Cała klasa ma konstruktor bez parametrów i cztery krótkie metody.',
    code: '', solution: `class Film:
    def __init__(self):
        self._tytul = ""
        self._liczba_wypozyczen = 0

    def ustaw_tytul(self, tytul):
        self._tytul = tytul

    def pobierz_tytul(self):
        return self._tytul

    def pobierz_liczbe_wypozyczen(self):
        return self._liczba_wypozyczen

    def wypozycz(self):
        self._liczba_wypozyczen += 1


film = Film()
print("Tytuł początkowy:", film.pobierz_tytul())
print("Wypożyczenia początkowe:", film.pobierz_liczbe_wypozyczen())
film.ustaw_tytul(input("Podaj tytuł: "))
print("Nowy tytuł:", film.pobierz_tytul())
print("Wypożyczenia przed:", film.pobierz_liczbe_wypozyczen())
film.wypozycz()
print("Wypożyczenia po:", film.pobierz_liczbe_wypozyczen())
`,
    tests: `
def test_1(self):
    """Klasa Film ma chronione pola z wartościami początkowymi"""
    film = Program(["Dziady"])["Film"]()
    self.assertEqual([film._tytul, film._liczba_wypozyczen], ["", 0])

def test_2(self):
    """Tytuł ustawia się i odczytuje metodami"""
    film = Program(["Dziady"])["Film"]()
    film.ustaw_tytul("Rejs")
    self.assertEqual(film.pobierz_tytul(), "Rejs")

def test_3(self):
    """wypozycz() zwiększa liczbę o 1"""
    film = Program(["Dziady"])["Film"]()
    film.wypozycz()
    film.wypozycz()
    self.assertEqual(film.pobierz_liczbe_wypozyczen(), 2)

def test_4(self):
    """Obiekty nie dzielą danych"""
    Film = Program(["Dziady"])["Film"]
    a, b = Film(), Film()
    a.wypozycz()
    a.ustaw_tytul("A")
    self.assertEqual([b.pobierz_tytul(), b.pobierz_liczbe_wypozyczen()], ["", 0])

def test_5(self):
    """Program wczytuje tytuł i wypisuje go"""
    self.assertIn("Dziady", Program(["Dziady"]).wydruk)

def test_6(self):
    """Program pokazuje liczbę wypożyczeń przed i po"""
    import re
    liczby = re.findall(r"\\d+", Program(["Dziady"]).wydruk)
    self.assertEqual(liczby[-2:], ["0", "1"])
`,
  }),
  szyfr: python({
    id: 'inf04-egz-py-szyfr', category: 'inf04-exam', level: 'EGZAMIN', title: 'Aplikacja konsolowa: szyfr podstawieniowy',
    task: `Szyfr harcerski zamienia litery w parach z klucza: GA-DE-RY-PO-LU-KI. G zamienia się na A, a A na G; D na E i tak dalej. Litery spoza klucza i inne znaki zostają bez zmian. Wielkość liter jest zachowana.
• szyfruj(tekst, klucz) działa dla dowolnego klucza o parzystej długości; klucz domyślny to „GADERYPOLUKI”.
• czy_poprawny(klucz) zwraca True, gdy klucz ma parzystą, niezerową długość i żadna litera się nie powtarza (bez względu na wielkość).
Program wczytuje tekst i wypisuje go zaszyfrowanego, a potem odszyfrowanego tą samą funkcją.`,
    hint: 'Zbuduj słownik zamian: dla każdej pary dodaj wpis w obie strony.', strongHint: 'for i in range(0, len(klucz), 2): a, b = klucz[i], klucz[i + 1]; zamiany[a] = b; zamiany[b] = a — osobno dla wielkich i małych liter.',
    code: '', solution: `def czy_poprawny(klucz):
    klucz = klucz.upper()
    return len(klucz) > 0 and len(klucz) % 2 == 0 and len(set(klucz)) == len(klucz)


def szyfruj(tekst, klucz="GADERYPOLUKI"):
    zamiany = {}
    for i in range(0, len(klucz), 2):
        pierwsza, druga = klucz[i].upper(), klucz[i + 1].upper()
        zamiany[pierwsza] = druga
        zamiany[druga] = pierwsza
    wynik = ""
    for znak in tekst:
        zamieniony = zamiany.get(znak.upper(), znak)
        wynik += zamieniony.lower() if znak.islower() else zamieniony
    return wynik


tekst = input("Podaj tekst: ")
zaszyfrowany = szyfruj(tekst)
print("Zaszyfrowany:", zaszyfrowany)
print("Odszyfrowany:", szyfruj(zaszyfrowany))
`,
    tests: `
def szyfruj(self, *dane):
    return Program(["x"])["szyfruj"](*dane)

def test_1(self):
    """Litery z klucza zamieniają się w obie strony"""
    self.assertEqual(self.szyfruj("GADERYPOLUKI"), "AGEDYROPULIK")

def test_2(self):
    """Inne znaki zostają, a wielkość liter się nie zmienia"""
    self.assertEqual(self.szyfruj("Ala ma kota, 3 psy!"), "Gug mg iptg, 3 osr!")

def test_3(self):
    """Drugie szyfrowanie odtwarza tekst"""
    tekst = "Zbiórka o 8.00 przy rzece"
    self.assertEqual(self.szyfruj(self.szyfruj(tekst)), tekst)
    self.assertNotEqual(self.szyfruj(tekst), tekst)

def test_4(self):
    """Działa z innym kluczem"""
    self.assertEqual(self.szyfruj("kot", "KOTE"), "oke")

def test_5(self):
    """czy_poprawny() sprawdza długość i powtórzenia"""
    poprawny = Program(["x"])["czy_poprawny"]
    self.assertEqual([bool(poprawny(k)) for k in ("GADERYPOLUKI", "ABC", "", "ABAC", "aA", "xy")], [True, False, False, False, False, True])

def test_6(self):
    """Program wypisuje tekst zaszyfrowany i odszyfrowany"""
    wydruk = Program(["kogut"]).wydruk
    self.assertIn("ipalt", wydruk)
    self.assertIn("kogut", wydruk)
`,
  }),
  sito: python({
    id: 'inf04-egz-py-sito', category: 'inf04-exam', level: 'EGZAMIN', title: 'Aplikacja konsolowa: sito Eratostenesa',
    task: `Napisz program, który sitem Eratostenesa wyznacza liczby pierwsze z przedziału od 2 do n.
• utworz_tablice(n) zwraca listę n + 1 wartości True.
• sito(tablica) wykreśla wielokrotności: ustawia False pod indeksami liczb złożonych oraz 0 i 1. Wykreślanie kończy się na pierwiastku z n.
• pierwsze(tablica) zwraca listę indeksów, które zostały True.
Program wczytuje n. Gdy n jest mniejsze niż 2, wypisuje „Liczba musi być większa od 1”; w przeciwnym razie wypisuje liczby pierwsze oddzielone przecinkami i ich ilość.`,
    hint: 'Zewnętrzna pętla przechodzi po i, dopóki i * i nie przekroczy n. Wewnętrzna wykreśla i * i, i * i + i, …', strongHint: 'for wielokrotnosc in range(i * i, len(tablica), i): tablica[wielokrotnosc] = False',
    code: '', solution: `def utworz_tablice(n):
    return [True] * (n + 1)


def sito(tablica):
    tablica[0] = False
    tablica[1] = False
    i = 2
    while i * i < len(tablica):
        if tablica[i]:
            for wielokrotnosc in range(i * i, len(tablica), i):
                tablica[wielokrotnosc] = False
        i += 1


def pierwsze(tablica):
    return [indeks for indeks, zostala in enumerate(tablica) if zostala]


n = int(input("Podaj n: "))
if n < 2:
    print("Liczba musi być większa od 1")
else:
    tablica = utworz_tablice(n)
    sito(tablica)
    liczby = pierwsze(tablica)
    print(*liczby, sep=", ")
    print("Ilość:", len(liczby))
`,
    tests: `
def test_1(self):
    """utworz_tablice(n) zwraca n + 1 wartości True"""
    self.assertEqual(Program([10])["utworz_tablice"](5), [True] * 6)

def test_2(self):
    """sito() wykreśla liczby złożone"""
    tablica = [True] * 11
    Program([10])["sito"](tablica)
    self.assertEqual(tablica, [False, False, True, True, False, True, False, True, False, False, False])

def test_3(self):
    """Kwadraty liczb pierwszych też są wykreślone"""
    for n in (4, 9, 25, 49):
        tablica = [True] * (n + 1)
        Program([10])["sito"](tablica)
        self.assertFalse(tablica[n], f"{n} nie jest liczbą pierwszą.")

def test_4(self):
    """pierwsze() zwraca indeksy"""
    self.assertEqual(Program([10])["pierwsze"]([False, False, True, True, False]), [2, 3])

def test_5(self):
    """Program wypisuje liczby i ich ilość"""
    wydruk = Program([30]).wydruk
    self.assertIn("2, 3, 5, 7, 11, 13, 17, 19, 23, 29", wydruk)
    self.assertIn("10", wydruk.split("\\n")[-2])

def test_6(self):
    """Program odrzuca n mniejsze niż 2"""
    self.assertIn("Liczba musi być większa od 1", Program([1]).wydruk)
    self.assertNotIn("Liczba musi", Program([2]).wydruk)
`,
  }),
}
for (const task of Object.values(examPython)) task.code = `# ${task.title.split(': ')[1]}\n# Kod, nazwy i komentarze piszesz od zera — tak jak na egzaminie.\n`
