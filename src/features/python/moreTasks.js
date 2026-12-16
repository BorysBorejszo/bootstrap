// Zadania Python: rekurencja i algorytmy, szukanie błędów oraz projekt w krokach.
import { change, projectSteps } from '../steps.js'

const MAIN = 'zadanie.py'
const testy = (body) => `import io
import json
import os
import unittest
from contextlib import redirect_stdout


class Testy(unittest.TestCase):
${body.trim().split('\n').map((line) => line ? `    ${line}` : '').join('\n')}
`
const python = ({ solution, tests, ...task }) => ({ kind: 'python', main: MAIN, run: 'file', ...task, tests: testy(tests), solution: { [MAIN]: solution } })

const recursion = [
  {
    id: 'python-alg-factorial', level: 'ŁATWY', title: 'Silnia i potęga',
    task: 'Napisz dwie funkcje rekurencyjne, czyli takie, które wywołują same siebie:\n• silnia(n) zwraca iloczyn liczb od 1 do n. Silnia z 0 to 1.\n• potega(a, n) zwraca a podniesione do potęgi n dla n większego lub równego 0.\nNie używaj pętli, operatora ** ani modułu math.',
    hint: 'Każda rekurencja potrzebuje warunku końca. Zacznij od pytania: dla jakiego n znasz wynik od razu?',
    strongHint: 'silnia: jeśli n == 0, zwróć 1, w przeciwnym razie n * silnia(n - 1). potega: jeśli n == 0, zwróć 1, w przeciwnym razie a * potega(a, n - 1).',
    code: 'def silnia(n):\n    pass\n\n\ndef potega(a, n):\n    pass\n\n\nprint("5! =", silnia(5))\nprint("2 do potęgi 10 =", potega(2, 10))\n',
    solution: 'def silnia(n):\n    if n == 0:\n        return 1\n    return n * silnia(n - 1)\n\n\ndef potega(a, n):\n    if n == 0:\n        return 1\n    return a * potega(a, n - 1)\n\n\nprint("5! =", silnia(5))\nprint("2 do potęgi 10 =", potega(2, 10))\n',
    tests: `
def test_1(self):
    """silnia(5) to 120, a silnia(0) to 1"""
    p = Program()
    self.assertEqual(p["silnia"](5), 120)
    self.assertEqual(p["silnia"](0), 1)

def test_2(self):
    """potega(2, 10) to 1024, a potega(7, 0) to 1"""
    p = Program()
    self.assertEqual(p["potega"](2, 10), 1024)
    self.assertEqual(p["potega"](7, 0), 1)

def test_3(self):
    """Funkcje wywołują same siebie"""
    p = Program()
    for nazwa in ("silnia", "potega"):
        self.assertIn(nazwa, p[nazwa].__code__.co_names, f"Funkcja {nazwa} nie wywołuje samej siebie.")
`,
  },
  {
    id: 'python-alg-fibonacci', level: 'ŚREDNI', title: 'Ciąg Fibonacciego z pamięcią',
    task: 'Ciąg Fibonacciego zaczyna się od 0 i 1, a każdy następny wyraz jest sumą dwóch poprzednich: 0, 1, 1, 2, 3, 5, 8…\n• fib(n) zwraca wyraz o numerze n, licząc od 0.\n• Zwykła rekurencja liczy te same wyrazy wiele razy i dla n = 35 trwa bardzo długo. Zapamiętuj policzone wyniki w słowniku pamiec, żeby fib(200) działało od razu.',
    hint: 'Zanim policzysz wyraz, sprawdź, czy n jest już kluczem w słowniku.',
    strongHint: 'if n not in pamiec: pamiec[n] = fib(n - 1) + fib(n - 2), a na końcu return pamiec[n]. Słownik zacznij od {0: 0, 1: 1}.',
    code: 'pamiec = {}\n\n\ndef fib(n):\n    if n < 2:\n        return n\n    return fib(n - 1) + fib(n - 2)\n\n\nprint([fib(n) for n in range(10)])\n',
    solution: 'pamiec = {0: 0, 1: 1}\n\n\ndef fib(n):\n    if n not in pamiec:\n        pamiec[n] = fib(n - 1) + fib(n - 2)\n    return pamiec[n]\n\n\nprint([fib(n) for n in range(10)])\n',
    tests: `
def test_1(self):
    """Pierwsze wyrazy to 0, 1, 1, 2, 3, 5, 8, 13"""
    fib = Program()["fib"]
    self.assertEqual([fib(n) for n in range(8)], [0, 1, 1, 2, 3, 5, 8, 13])

def test_2(self):
    """Policzone wyrazy trafiają do słownika pamiec"""
    p = Program()
    p["fib"](20)
    self.assertEqual(p["pamiec"].get(20), 6765, "Po fib(20) w słowniku pod kluczem 20 powinno być 6765.")

def test_3(self):
    """fib(200) działa od razu"""
    p = Program()
    p["fib"](20)
    self.assertIn(19, p["pamiec"], "Najpierw zapamiętuj wyniki, inaczej fib(200) nigdy się nie skończy.")
    self.assertEqual(p["fib"](200), 280571172992510140037611932413038677189525)
`,
  },
  {
    id: 'python-alg-fraction', level: 'ŁATWY', title: 'NWD, NWW i skracanie ułamków',
    task: '• nwd(a, b) liczy największy wspólny dzielnik rekurencyjnie, algorytmem Euklidesa z resztą z dzielenia.\n• nww(a, b) liczy najmniejszą wspólną wielokrotność z użyciem nwd.\n• skroc(licznik, mianownik) zwraca krotkę ze skróconym ułamkiem, np. skroc(12, 18) daje (2, 3). Dla mianownika 0 zgłoś ValueError.\nNie używaj modułu math.',
    hint: 'NWD(a, b) jest takie samo jak NWD(b, reszta z a przez b). Gdy b wynosi 0, wynikiem jest a.',
    strongHint: 'return a if b == 0 else nwd(b, a % b). NWW to a * b // nwd(a, b). Ułamek skrócisz, dzieląc obie liczby całkowicie przez ich NWD.',
    code: 'def nwd(a, b):\n    pass\n\n\ndef nww(a, b):\n    pass\n\n\ndef skroc(licznik, mianownik):\n    pass\n\n\nprint("NWD(48, 36) =", nwd(48, 36))\nprint("NWW(4, 6) =", nww(4, 6))\nprint("12/18 =", skroc(12, 18))\n',
    solution: 'def nwd(a, b):\n    if b == 0:\n        return a\n    return nwd(b, a % b)\n\n\ndef nww(a, b):\n    return a * b // nwd(a, b)\n\n\ndef skroc(licznik, mianownik):\n    if mianownik == 0:\n        raise ValueError("Mianownik nie może być zerem")\n    dzielnik = nwd(licznik, mianownik)\n    return licznik // dzielnik, mianownik // dzielnik\n\n\nprint("NWD(48, 36) =", nwd(48, 36))\nprint("NWW(4, 6) =", nww(4, 6))\nprint("12/18 =", skroc(12, 18))\n',
    tests: `
def test_1(self):
    """nwd działa także dla liczb względnie pierwszych"""
    nwd = Program()["nwd"]
    self.assertEqual([nwd(48, 36), nwd(36, 48), nwd(17, 5)], [12, 12, 1])

def test_2(self):
    """nww(4, 6) to 12, a nww(5, 7) to 35"""
    nww = Program()["nww"]
    self.assertEqual([nww(4, 6), nww(5, 7)], [12, 35])

def test_3(self):
    """skroc zwraca krotkę liczb całkowitych"""
    skroc = Program()["skroc"]
    self.assertEqual(skroc(12, 18), (2, 3))
    self.assertEqual(skroc(5, 9), (5, 9))
    self.assertIsInstance(skroc(12, 18)[0], int, "Użyj dzielenia całkowitego //.")

def test_4(self):
    """Mianownik 0 zgłasza ValueError"""
    with self.assertRaises(ValueError):
        Program()["skroc"](1, 0)
`,
  },
  {
    id: 'python-alg-palindrome', level: 'ŁATWY', title: 'Palindromy i anagramy',
    task: '• palindrom(tekst) zwraca True, gdy tekst czytany od końca jest taki sam. Pomiń wielkość liter, spacje i znaki interpunkcyjne: „Kobyła ma mały bok” to palindrom.\n• anagramy(a, b) zwraca True, gdy oba teksty składają się z tych samych liter w innej kolejności, np. „kanar” i „karan”. Wielkość liter i spacje pomiń.',
    hint: 'Najpierw zostaw same litery i cyfry: pomoże metoda isalnum(). Dopiero potem porównuj.',
    strongHint: 'czysty = [znak for znak in tekst.lower() if znak.isalnum()]. Palindrom: czysty == czysty[::-1]. Anagramy: porównaj sorted() obu list.',
    code: 'def palindrom(tekst):\n    pass\n\n\ndef anagramy(a, b):\n    pass\n\n\nprint(palindrom("Kobyła ma mały bok"))\nprint(anagramy("kanar", "karan"))\n',
    solution: 'def same_litery(tekst):\n    return [znak for znak in tekst.lower() if znak.isalnum()]\n\n\ndef palindrom(tekst):\n    litery = same_litery(tekst)\n    return litery == litery[::-1]\n\n\ndef anagramy(a, b):\n    return sorted(same_litery(a)) == sorted(same_litery(b))\n\n\nprint(palindrom("Kobyła ma mały bok"))\nprint(anagramy("kanar", "karan"))\n',
    tests: `
def test_1(self):
    """Rozpoznaje zwykły palindrom i zwykłe słowo"""
    palindrom = Program()["palindrom"]
    self.assertIs(palindrom("kajak"), True)
    self.assertIs(palindrom("rower"), False)

def test_2(self):
    """Pomija wielkość liter, spacje i przecinki"""
    palindrom = Program()["palindrom"]
    self.assertIs(palindrom("Kobyła ma mały bok"), True)
    self.assertIs(palindrom("Zakopane, na pokaz"), True)

def test_3(self):
    """Rozpoznaje anagramy"""
    anagramy = Program()["anagramy"]
    self.assertIs(anagramy("Kanar", "karan"), True)
    self.assertIs(anagramy("kot", "koty"), False)

def test_4(self):
    """Liczba powtórzeń litery ma znaczenie"""
    self.assertIs(Program()["anagramy"]("baba", "abbb"), False)
`,
  },
  {
    id: 'python-alg-factors', level: 'ŚREDNI', title: 'Rozkład na czynniki pierwsze',
    task: '• czynniki(n) zwraca listę czynników pierwszych liczby n od najmniejszego, np. czynniki(60) daje [2, 2, 3, 5]. Dla n mniejszego od 2 zwróć pustą listę.\n• zapis(n) zwraca tekst z potęgami, np. zapis(60) daje „2^2 * 3 * 5”. Potęgi 1 nie pisz.\nDzielniki sprawdzaj tylko do pierwiastka z n, żeby funkcja była szybka dla dużych liczb.',
    hint: 'Dopóki n dzieli się przez dzielnik, dopisuj go do listy i dziel n. Potem przejdź do następnego dzielnika.',
    strongHint: 'while dzielnik * dzielnik <= n: … Jeśli po pętli n jest większe od 1, to też jest czynnikiem pierwszym.',
    code: 'def czynniki(n):\n    wynik = []\n    return wynik\n\n\ndef zapis(n):\n    pass\n\n\nprint(czynniki(60))\nprint("60 =", zapis(60))\n',
    solution: 'def czynniki(n):\n    wynik = []\n    dzielnik = 2\n    while dzielnik * dzielnik <= n:\n        while n % dzielnik == 0:\n            wynik.append(dzielnik)\n            n //= dzielnik\n        dzielnik += 1\n    if n > 1:\n        wynik.append(n)\n    return wynik\n\n\ndef zapis(n):\n    lista = czynniki(n)\n    czesci = []\n    for czynnik in sorted(set(lista)):\n        ile = lista.count(czynnik)\n        czesci.append(str(czynnik) if ile == 1 else f"{czynnik}^{ile}")\n    return " * ".join(czesci)\n\n\nprint(czynniki(60))\nprint("60 =", zapis(60))\n',
    tests: `
def test_1(self):
    """czynniki(60) to [2, 2, 3, 5], a czynniki(97) to [97]"""
    czynniki = Program()["czynniki"]
    self.assertEqual(czynniki(60), [2, 2, 3, 5])
    self.assertEqual(czynniki(97), [97])

def test_2(self):
    """Dla liczb 0 i 1 lista jest pusta"""
    czynniki = Program()["czynniki"]
    self.assertEqual([czynniki(0), czynniki(1)], [[], []])
    self.assertEqual(czynniki(4), [2, 2])

def test_3(self):
    """zapis(60) to „2^2 * 3 * 5”"""
    zapis = Program()["zapis"]
    self.assertEqual(zapis(60), "2^2 * 3 * 5")
    self.assertEqual(zapis(1024), "2^10")

def test_4(self):
    """Duża liczba pierwsza nie zajmuje dużo czasu"""
    p = Program()
    self.assertEqual(p["czynniki"](9), [3, 3])
    self.assertEqual(p["czynniki"](999999937), [999999937])
`,
  },
  {
    id: 'python-alg-bases', level: 'ŚREDNI', title: 'Systemy liczbowe',
    task: 'Napisz własne przeliczanie systemów liczbowych dla podstaw od 2 do 16:\n• na_system(liczba, podstawa) zwraca tekst, np. na_system(60, 16) daje „3C”, a na_system(0, 2) daje „0”.\n• na_dziesietny(zapis, podstawa) zwraca liczbę. Małe i duże litery działają tak samo.\n• Cyfra spoza systemu, np. „2” w systemie dwójkowym, zgłasza ValueError.\nNie używaj bin, oct, hex ani int z drugim argumentem.',
    hint: 'Kolejne reszty z dzielenia przez podstawę to cyfry od końca. Cyfry trzymaj w napisie „0123456789ABCDEF”.',
    strongHint: 'W drugą stronę: wynik = wynik * podstawa + wartość cyfry, po kolei od lewej. Wartość cyfry znajdziesz przez CYFRY.index(znak).',
    code: 'CYFRY = "0123456789ABCDEF"\n\n\ndef na_system(liczba, podstawa):\n    pass\n\n\ndef na_dziesietny(zapis, podstawa):\n    pass\n\n\nprint("60 szesnastkowo:", na_system(60, 16))\nprint("101101 dwójkowo to", na_dziesietny("101101", 2))\n',
    solution: 'CYFRY = "0123456789ABCDEF"\n\n\ndef na_system(liczba, podstawa):\n    if liczba == 0:\n        return "0"\n    wynik = ""\n    while liczba > 0:\n        wynik = CYFRY[liczba % podstawa] + wynik\n        liczba //= podstawa\n    return wynik\n\n\ndef na_dziesietny(zapis, podstawa):\n    wynik = 0\n    for znak in zapis.upper():\n        if znak not in CYFRY[:podstawa]:\n            raise ValueError(f"Cyfra {znak} nie należy do systemu o podstawie {podstawa}")\n        wynik = wynik * podstawa + CYFRY.index(znak)\n    return wynik\n\n\nprint("60 szesnastkowo:", na_system(60, 16))\nprint("101101 dwójkowo to", na_dziesietny("101101", 2))\n',
    tests: `
def test_1(self):
    """na_system działa dla systemów 2, 8 i 16"""
    f = Program()["na_system"]
    self.assertEqual([f(45, 2), f(64, 8), f(60, 16), f(255, 16)], ["101101", "100", "3C", "FF"])

def test_2(self):
    """Zero daje „0”"""
    self.assertEqual(Program()["na_system"](0, 2), "0")

def test_3(self):
    """na_dziesietny działa także dla małych liter"""
    f = Program()["na_dziesietny"]
    self.assertEqual([f("101101", 2), f("3C", 16), f("ff", 16)], [45, 60, 255])

def test_4(self):
    """Zła cyfra zgłasza ValueError"""
    f = Program()["na_dziesietny"]
    for zapis, podstawa in (("102", 2), ("8", 8), ("G1", 16)):
        with self.assertRaises(ValueError, msg=f"{zapis} w systemie {podstawa}"):
            f(zapis, podstawa)
`,
  },
  {
    id: 'python-alg-bubble', level: 'ŁATWY', title: 'Sortowanie bąbelkowe',
    task: 'Napisz funkcję sortuj(liczby). Porównuje ona sąsiednie elementy i zamienia je, gdy stoją w złej kolejności.\n• Zwróć krotkę: posortowaną kopię listy i liczbę przejść przez listę.\n• Jeśli w całym przejściu nie było żadnej zamiany, zakończ sortowanie. Dla posortowanej listy wykona się więc jedno przejście.\n• Nie zmieniaj listy podanej jako argument i nie używaj sort() ani sorted().',
    hint: 'Przed każdym przejściem ustaw zmienną zamiana na False. Zmień ją na True, gdy coś zamienisz.',
    strongHint: 'dane[i], dane[i + 1] = dane[i + 1], dane[i] zamienia dwa elementy miejscami. Pętlę zewnętrzną zapisz jako while True i przerwij przez break.',
    code: 'def sortuj(liczby):\n    dane = liczby.copy()\n    przejscia = 0\n    # Porównuj sąsiednie elementy\n    return dane, przejscia\n\n\nprint(sortuj([5, 1, 4, 2, 8]))\n',
    solution: 'def sortuj(liczby):\n    dane = liczby.copy()\n    przejscia = 0\n    while True:\n        przejscia += 1\n        zamiana = False\n        for i in range(len(dane) - 1):\n            if dane[i] > dane[i + 1]:\n                dane[i], dane[i + 1] = dane[i + 1], dane[i]\n                zamiana = True\n        if not zamiana:\n            break\n    return dane, przejscia\n\n\nprint(sortuj([5, 1, 4, 2, 8]))\n',
    tests: `
def test_1(self):
    """Sortuje rosnąco, także z powtórzeniami i liczbami ujemnymi"""
    sortuj = Program()["sortuj"]
    self.assertEqual(sortuj([5, -1, 4, 2, 4])[0], [-1, 2, 4, 4, 5])

def test_2(self):
    """Posortowana lista wymaga jednego przejścia"""
    self.assertEqual(Program()["sortuj"]([1, 2, 3, 4]), ([1, 2, 3, 4], 1))

def test_3(self):
    """Lista [5, 1, 4, 2, 8] wymaga trzech przejść"""
    self.assertEqual(Program()["sortuj"]([5, 1, 4, 2, 8]), ([1, 2, 4, 5, 8], 3))

def test_4(self):
    """Podana lista się nie zmienia"""
    dane = [3, 1, 2]
    wynik = Program()["sortuj"](dane)[0]
    self.assertEqual((dane, wynik), ([3, 1, 2], [1, 2, 3]))
`,
  },
  {
    id: 'python-alg-insertion', level: 'ŚREDNI', title: 'Sortowanie przez wstawianie',
    task: 'Tak układa się karty w ręce: bierzesz następną i wsuwasz ją w odpowiednie miejsce wśród już ułożonych.\n• sortuj(dane, malejaco=False) zwraca nową, posortowaną listę.\n• Dla malejaco=True kolejność jest odwrotna.\n• Funkcja ma działać także dla napisów.\nNie używaj sort(), sorted() ani reverse().',
    hint: 'Zapamiętaj wstawiany element w zmiennej, a większe elementy przesuwaj o jedno miejsce w prawo.',
    strongHint: 'for i in range(1, len(wynik)): element = wynik[i]; j = i - 1; while j >= 0 and wynik[j] > element: wynik[j + 1] = wynik[j]; j -= 1. Po pętli wynik[j + 1] = element.',
    code: 'def sortuj(dane, malejaco=False):\n    wynik = dane.copy()\n    return wynik\n\n\nprint(sortuj([7, 3, 9, 1]))\nprint(sortuj([7, 3, 9, 1], malejaco=True))\nprint(sortuj(["Ola", "Adam", "Ewa"]))\n',
    solution: 'def sortuj(dane, malejaco=False):\n    wynik = dane.copy()\n    for i in range(1, len(wynik)):\n        element = wynik[i]\n        j = i - 1\n        while j >= 0 and (wynik[j] < element if malejaco else wynik[j] > element):\n            wynik[j + 1] = wynik[j]\n            j -= 1\n        wynik[j + 1] = element\n    return wynik\n\n\nprint(sortuj([7, 3, 9, 1]))\nprint(sortuj([7, 3, 9, 1], malejaco=True))\nprint(sortuj(["Ola", "Adam", "Ewa"]))\n',
    tests: `
def test_1(self):
    """Sortuje liczby rosnąco"""
    self.assertEqual(Program()["sortuj"]([7, 3, 9, 1, 3]), [1, 3, 3, 7, 9])

def test_2(self):
    """malejaco=True odwraca kolejność"""
    self.assertEqual(Program()["sortuj"]([7, 3, 9, 1], malejaco=True), [9, 7, 3, 1])

def test_3(self):
    """Sortuje napisy i nie gubi się na pustej liście"""
    sortuj = Program()["sortuj"]
    self.assertEqual(sortuj(["Ola", "Adam", "Ewa"]), ["Adam", "Ewa", "Ola"])
    self.assertEqual(sortuj([]), [])

def test_4(self):
    """Zwraca nową listę, a nie zmienia podanej"""
    dane = [2, 1]
    wynik = Program()["sortuj"](dane)
    self.assertEqual((dane, wynik), ([2, 1], [1, 2]))
`,
  },
  {
    id: 'python-alg-binary-search', level: 'ŚREDNI', title: 'Wyszukiwanie binarne',
    task: 'W posortowanej liście nie trzeba sprawdzać wszystkich elementów. Patrzysz na środkowy i odrzucasz połowę, w której szukanej wartości nie może być.\n• szukaj(liczby, szukana) zwraca krotkę: indeks elementu i liczbę sprawdzonych elementów.\n• Gdy wartości nie ma, indeks wynosi -1.\nW liście z tysiącem liczb wystarczy sprawdzić najwyżej 10 elementów.',
    hint: 'Pamiętaj lewy i prawy koniec przeszukiwanego fragmentu. Środek to (lewy + prawy) // 2.',
    strongHint: 'while lewy <= prawy: gdy środkowy element jest za mały, lewy = srodek + 1, a gdy za duży, prawy = srodek - 1.',
    code: 'def szukaj(liczby, szukana):\n    sprawdzone = 0\n    for indeks, liczba in enumerate(liczby):\n        sprawdzone += 1\n        if liczba == szukana:\n            return indeks, sprawdzone\n    return -1, sprawdzone\n\n\nprint(szukaj([2, 5, 8, 12, 16, 23, 38], 23))\n',
    solution: 'def szukaj(liczby, szukana):\n    sprawdzone = 0\n    lewy = 0\n    prawy = len(liczby) - 1\n    while lewy <= prawy:\n        srodek = (lewy + prawy) // 2\n        sprawdzone += 1\n        if liczby[srodek] == szukana:\n            return srodek, sprawdzone\n        if liczby[srodek] < szukana:\n            lewy = srodek + 1\n        else:\n            prawy = srodek - 1\n    return -1, sprawdzone\n\n\nprint(szukaj([2, 5, 8, 12, 16, 23, 38], 23))\n',
    tests: `
def test_1(self):
    """Znajduje każdy element, także pierwszy i ostatni"""
    szukaj = Program()["szukaj"]
    liczby = [2, 5, 8, 12, 16, 23, 38]
    self.assertEqual([szukaj(liczby, liczba)[0] for liczba in liczby], [0, 1, 2, 3, 4, 5, 6])

def test_2(self):
    """Dla brakującej wartości i pustej listy zwraca -1"""
    szukaj = Program()["szukaj"]
    self.assertEqual([szukaj([1, 3, 5], 4)[0], szukaj([1, 3, 5], 9)[0], szukaj([], 1)[0]], [-1, -1, -1])

def test_3(self):
    """W tysiącu liczb sprawdza najwyżej 10 elementów"""
    szukaj = Program()["szukaj"]
    liczby = list(range(0, 2000, 2))
    najwiecej = max(szukaj(liczby, liczba)[1] for liczba in (0, 998, 1998, 777, -5))
    self.assertLessEqual(najwiecej, 10, f"Funkcja sprawdziła {najwiecej} elementów.")
`,
  },
  {
    id: 'python-alg-merge', level: 'TRUDNY', title: 'Sortowanie przez scalanie',
    task: 'To szybki algorytm rekurencyjny: dzieli listę na pół, sortuje obie połowy i scala je.\n• scal(a, b) łączy dwie posortowane listy w jedną posortowaną.\n• sortuj(dane) dzieli listę, wywołuje samą siebie dla obu połów i zwraca scalony wynik.\nNie używaj sort() ani sorted(). Lista 20 tysięcy liczb powinna posortować się w mniej niż kilka sekund.',
    hint: 'Przy scalaniu porównuj pierwsze jeszcze nieużyte elementy obu list i bierz mniejszy. Gdy jedna lista się skończy, dopisz resztę drugiej.',
    strongHint: 'if len(dane) <= 1: return dane. Potem srodek = len(dane) // 2 i return scal(sortuj(dane[:srodek]), sortuj(dane[srodek:])). W scal trzymaj indeksy i oraz j, bo pop(0) jest wolne.',
    code: 'def scal(a, b):\n    pass\n\n\ndef sortuj(dane):\n    pass\n\n\nprint(scal([1, 4, 9], [2, 3, 10]))\nprint(sortuj([38, 27, 43, 3, 9, 82, 10]))\n',
    solution: 'def scal(a, b):\n    wynik = []\n    i = j = 0\n    while i < len(a) and j < len(b):\n        if a[i] <= b[j]:\n            wynik.append(a[i])\n            i += 1\n        else:\n            wynik.append(b[j])\n            j += 1\n    return wynik + a[i:] + b[j:]\n\n\ndef sortuj(dane):\n    if len(dane) <= 1:\n        return dane[:]\n    srodek = len(dane) // 2\n    return scal(sortuj(dane[:srodek]), sortuj(dane[srodek:]))\n\n\nprint(scal([1, 4, 9], [2, 3, 10]))\nprint(sortuj([38, 27, 43, 3, 9, 82, 10]))\n',
    tests: `
def test_1(self):
    """scal łączy dwie posortowane listy"""
    scal = Program()["scal"]
    self.assertEqual(scal([1, 4, 9], [2, 3, 10]), [1, 2, 3, 4, 9, 10])
    self.assertEqual(scal([], [5]), [5])

def test_2(self):
    """sortuj porządkuje listę z powtórzeniami"""
    sortuj = Program()["sortuj"]
    self.assertEqual(sortuj([38, 27, 43, 3, 9, 3]), [3, 3, 9, 27, 38, 43])
    self.assertEqual(sortuj([]), [])

def test_3(self):
    """sortuj wywołuje samą siebie"""
    nazwy = Program()["sortuj"].__code__.co_names
    self.assertTrue("sortuj" in nazwy and "scal" in nazwy, "Użyj w sortuj wywołań sortuj i scal.")

def test_4(self):
    """Radzi sobie z 20 tysiącami liczb"""
    p = Program()
    dane = [(i * 7919) % 20011 for i in range(20000)]
    self.assertEqual(p["sortuj"](dane), sorted(dane))
`,
  },
  {
    id: 'python-alg-hanoi', level: 'TRUDNY', title: 'Wieże Hanoi',
    task: 'Na pręcie A leży n krążków, największy na dole. Przenieś je na pręt C. Za jednym razem możesz przełożyć jeden krążek i nie wolno położyć większego na mniejszym.\n• hanoi(n, z, na, przez) zwraca listę ruchów jako krotek, np. hanoi(2, "A", "C", "B") daje [("A", "B"), ("A", "C"), ("B", "C")].\n• Dla n = 0 lista jest pusta.\nRozwiązanie rekurencyjne ma tylko kilka wierszy.',
    hint: 'Aby przenieść n krążków, trzeba najpierw odłożyć n − 1 mniejszych na pręt pomocniczy, potem przenieść największy, a na końcu te mniejsze z powrotem na niego.',
    strongHint: 'return hanoi(n - 1, z, przez, na) + [(z, na)] + hanoi(n - 1, przez, na, z)',
    code: 'def hanoi(n, z, na, przez):\n    ruchy = []\n    return ruchy\n\n\nfor skad, dokad in hanoi(3, "A", "C", "B"):\n    print(skad, "->", dokad)\nprint("Liczba ruchów:", len(hanoi(3, "A", "C", "B")))\n',
    solution: 'def hanoi(n, z, na, przez):\n    if n == 0:\n        return []\n    return hanoi(n - 1, z, przez, na) + [(z, na)] + hanoi(n - 1, przez, na, z)\n\n\nfor skad, dokad in hanoi(3, "A", "C", "B"):\n    print(skad, "->", dokad)\nprint("Liczba ruchów:", len(hanoi(3, "A", "C", "B")))\n',
    tests: `
def test_1(self):
    """Jeden krążek to jeden ruch, a zero krążków to brak ruchów"""
    hanoi = Program()["hanoi"]
    self.assertEqual(hanoi(1, "A", "C", "B"), [("A", "C")])
    self.assertEqual(hanoi(0, "A", "C", "B"), [])

def test_2(self):
    """Dla n krążków jest 2^n − 1 ruchów"""
    hanoi = Program()["hanoi"]
    self.assertEqual([len(hanoi(n, "A", "C", "B")) for n in (2, 3, 6)], [3, 7, 63])

def test_3(self):
    """Wszystkie ruchy są dozwolone, a wieża trafia na pręt C"""
    prety = {"A": [4, 3, 2, 1], "B": [], "C": []}
    for skad, dokad in Program()["hanoi"](4, "A", "C", "B"):
        self.assertTrue(prety[skad], f"Na pręcie {skad} nie ma krążka.")
        krazek = prety[skad].pop()
        self.assertTrue(not prety[dokad] or prety[dokad][-1] > krazek, "Większy krążek trafił na mniejszy.")
        prety[dokad].append(krazek)
    self.assertEqual(prety["C"], [4, 3, 2, 1])
`,
  },
]

const AVERAGE = 'def srednia(oceny):\n    suma = 0\n    for i in range(1, len(oceny)):\n        suma += oceny[i]\n    return suma / len(oceny)\n\n\ndef najlepsza(oceny):\n    najwieksza = 0\n    for ocena in oceny:\n        if ocena > najwieksza:\n            ocena = najwieksza\n    return najwieksza\n\n\noceny = [5, 4, 3, 6]\nprint("Średnia:", srednia(oceny))\nprint("Najlepsza:", najlepsza(oceny))\n'
const BASKET = 'class Koszyk:\n    produkty = []\n\n    def __init__(self, klient):\n        self.klient = klient\n\n    def dodaj(self, nazwa, cena):\n        self.produkty.append((nazwa, cena))\n\n    def suma(self):\n        return sum(cena for nazwa, cena in self.produkty)\n\n\nola = Koszyk("Ola")\njan = Koszyk("Jan")\nola.dodaj("Zeszyt", 5)\nola.dodaj("Pióro", 20)\njan.dodaj("Ołówek", 2)\nprint("Ola:", ola.suma())\nprint("Jan:", jan.suma())\n'
const REMOVE = 'def usun_niedostateczne(oceny):\n    for ocena in oceny:\n        if ocena == 1:\n            oceny.remove(ocena)\n    return oceny\n\n\nmoje = [1, 1, 5, 1, 3]\nbez_jedynek = usun_niedostateczne(moje)\nprint("Wszystkie:", moje)\nprint("Bez jedynek:", bez_jedynek)\n'
const TICKET = 'def cena_biletu(wiek, student):\n    if wiek < 7:\n        cena = 0\n    if wiek < 18 or student:\n        cena = 10\n    else:\n        cena = 20\n    return cena\n\n\nwiek = input("Wiek: ")\nstudent = input("Student (tak/nie): ") == "Tak"\nprint("Cena biletu:", cena_biletu(wiek, student), "zł")\n'

const bugs = [
  {
    id: 'python-bug-average', level: 'ŁATWY', title: 'Zła średnia i najlepsza ocena',
    task: 'ZGŁOSZENIE: „Dla ocen 5, 4, 3, 6 program podaje średnią 3.25 i najlepszą ocenę 0. Powinno być 4.5 i 6. Dla pustej listy program w ogóle się wywala”.\nZnajdź i popraw błędy w obu funkcjach. Dla pustej listy obie mają zwracać 0.',
    hint: 'Wypisz w pętli wartość i oraz oceny[i]. Której oceny brakuje? W drugiej funkcji sprawdź, do czego przypisujesz wartość.',
    strongHint: 'Lista zaczyna się od indeksu 0, więc range(1, …) pomija pierwszą ocenę. W najlepsza przypisanie jest odwrócone: powinno być najwieksza = ocena.',
    code: AVERAGE, solution: 'def srednia(oceny):\n    if not oceny:\n        return 0\n    suma = 0\n    for ocena in oceny:\n        suma += ocena\n    return suma / len(oceny)\n\n\ndef najlepsza(oceny):\n    najwieksza = 0\n    for ocena in oceny:\n        if ocena > najwieksza:\n            najwieksza = ocena\n    return najwieksza\n\n\noceny = [5, 4, 3, 6]\nprint("Średnia:", srednia(oceny))\nprint("Najlepsza:", najlepsza(oceny))\n',
    tests: `
def test_1(self):
    """Średnia z 5, 4, 3, 6 to 4.5"""
    self.assertEqual(Program()["srednia"]([5, 4, 3, 6]), 4.5)

def test_2(self):
    """Najlepsza ocena z 5, 4, 3, 6 to 6"""
    self.assertEqual(Program()["najlepsza"]([5, 4, 3, 6]), 6)

def test_3(self):
    """Pusta lista daje 0 w obu funkcjach"""
    p = Program()
    self.assertEqual((p["srednia"]([]), p["najlepsza"]([])), (0, 0))

def test_4(self):
    """Jedna ocena jest jednocześnie średnią i najlepszą"""
    p = Program()
    self.assertEqual((p["srednia"]([4]), p["najlepsza"]([4])), (4, 4))
`,
  },
  {
    id: 'python-bug-shared', level: 'ŚREDNI', title: 'Klienci mają wspólny koszyk',
    task: 'ZGŁOSZENIE: „Jan kupił tylko ołówek za 2 zł, a program każe mu zapłacić 27 zł”.\nPopraw klasę Koszyk tak, aby każdy klient miał własne produkty. Nie zmieniaj programu pod klasą.',
    hint: 'Wypisz ola.produkty is jan.produkty. Co oznacza wynik True?',
    strongHint: 'Lista utworzona bezpośrednio w klasie jest jedna dla wszystkich obiektów. Przenieś ją do konstruktora: self.produkty = [].',
    code: BASKET, solution: change(BASKET, [['    produkty = []\n\n', ''], ['        self.klient = klient\n', '        self.klient = klient\n        self.produkty = []\n']]),
    tests: `
def test_1(self):
    """Ola płaci 25 zł, a Jan 2 zł"""
    wydruk = Program().wydruk
    self.assertIn("Ola: 25", wydruk)
    self.assertIn("Jan: 2\\n", wydruk + "\\n")

def test_2(self):
    """Nowy koszyk jest pusty"""
    p = Program()
    self.assertEqual(p["Koszyk"]("Ewa").suma(), 0)

def test_3(self):
    """Dodanie produktu zmienia tylko jeden koszyk"""
    Koszyk = Program()["Koszyk"]
    a, b = Koszyk("A"), Koszyk("B")
    a.dodaj("Gumka", 3)
    self.assertEqual((a.suma(), b.suma()), (3, 0))
`,
  },
  {
    id: 'python-bug-remove', level: 'ŚREDNI', title: 'Nie wszystkie jedynki znikają',
    task: 'ZGŁOSZENIE: „Z listy 1, 1, 5, 1, 3 program usuwa tylko część jedynek. Poza tym psuje moją listę ocen, a ja chcę ją zachować”.\nPopraw funkcję tak, aby zwracała nową listę bez jedynek i nie zmieniała podanej.',
    hint: 'Sprawdź, co się dzieje z numerami elementów, gdy pętla for idzie po liście, z której właśnie coś usuwasz.',
    strongHint: 'Zamiast usuwać, zbuduj nową listę: [ocena for ocena in oceny if ocena != 1].',
    code: REMOVE, solution: change(REMOVE, [['    for ocena in oceny:\n        if ocena == 1:\n            oceny.remove(ocena)\n    return oceny\n', '    return [ocena for ocena in oceny if ocena != 1]\n']]),
    tests: `
def test_1(self):
    """Z listy [1, 1, 5, 1, 3] zostaje [5, 3]"""
    self.assertEqual(Program()["usun_niedostateczne"]([1, 1, 5, 1, 3]), [5, 3])

def test_2(self):
    """Podana lista się nie zmienia"""
    dane = [1, 4, 1]
    wynik = Program()["usun_niedostateczne"](dane)
    self.assertEqual((dane, wynik), ([1, 4, 1], [4]))

def test_3(self):
    """Lista samych jedynek daje pustą listę"""
    self.assertEqual(Program()["usun_niedostateczne"]([1, 1, 1, 1]), [])
`,
  },
  {
    id: 'python-bug-ticket', level: 'TRUDNY', title: 'Automat biletowy',
    task: 'ZGŁOSZENIE: „Po wpisaniu wieku automat się zawiesza z błędem TypeError. Gdy kolega to obszedł, trzyletnie dziecko dostało bilet za 10 zł zamiast za darmo, a student, który wpisał »tak«, zapłacił 20 zł”.\nZasady: dzieci poniżej 7 lat jadą za darmo, osoby poniżej 18 lat i studenci płacą 10 zł, pozostali 20 zł. W programie są trzy błędy.',
    hint: 'input() zawsze zwraca tekst. Sprawdź też, które warunki wykonują się po kolei dla wieku 3.',
    strongHint: 'Zamień wiek przez int(). Drugi if zmień na elif, bo inaczej nadpisuje cenę dziecka. Odpowiedź porównuj po lower().',
    code: TICKET, solution: change(TICKET, [['    if wiek < 18 or student:', '    elif wiek < 18 or student:'], ['wiek = input("Wiek: ")', 'wiek = int(input("Wiek: "))'], ['input("Student (tak/nie): ") == "Tak"', 'input("Student (tak/nie): ").strip().lower() == "tak"']]),
    tests: `
def test_1(self):
    """Dorosły płaci 20 zł"""
    self.assertIn("20 zł", Program(["30", "nie"]).wydruk)

def test_2(self):
    """Trzyletnie dziecko jedzie za darmo"""
    self.assertIn("Cena biletu: 0 zł", Program(["3", "nie"]).wydruk)

def test_3(self):
    """Student płaci 10 zł po wpisaniu „tak” i „Tak”"""
    for odpowiedz in ("tak", "Tak"):
        self.assertIn("10 zł", Program(["21", odpowiedz]).wydruk)

def test_4(self):
    """Granice wieku: 6 lat za darmo, 7 i 17 za 10 zł, 18 za 20 zł"""
    cena = Program(["30", "nie"])["cena_biletu"]
    self.assertEqual([cena(6, False), cena(7, False), cena(17, False), cena(18, False)], [0, 10, 10, 20])
`,
  },
]

const START = 'class Ksiazka:\n    pass\n'
const project = projectSteps({ [MAIN]: START }, [
  {
    id: 'python-project-book', title: 'Klasa Ksiazka',
    task: 'Budujesz program do obsługi biblioteki. Zacznij od klasy Ksiazka:\n• Konstruktor przyjmuje tytuł, autora i rok i zapisuje je w polach tytul, autor, rok.\n• Nowa książka jest dostępna: pole wypozyczona_przez ma wartość None.\n• Właściwość dostepna (z dekoratorem @property) zwraca True, gdy nikt książki nie ma.\n• str(ksiazka) daje np. „Solaris, Stanisław Lem (1961)”. Dla wypożyczonej dopisz na końcu „ - wypożycza Ola”.',
    hint: 'Tekst obiektu zwraca metoda __str__. Właściwość to metoda z @property, której używa się bez nawiasów.',
    strongHint: '@property nad def dostepna(self): return self.wypozyczona_przez is None.',
    edits: { [MAIN]: `class Ksiazka:
    def __init__(self, tytul, autor, rok):
        self.tytul = tytul
        self.autor = autor
        self.rok = rok
        self.wypozyczona_przez = None

    @property
    def dostepna(self):
        return self.wypozyczona_przez is None

    def __str__(self):
        opis = f"{self.tytul}, {self.autor} ({self.rok})"
        if not self.dostepna:
            opis += f" - wypożycza {self.wypozyczona_przez}"
        return opis
` },
    tests: `
def test_1(self):
    """Konstruktor zapisuje tytuł, autora i rok"""
    k = Program()["Ksiazka"]("Solaris", "Stanisław Lem", 1961)
    self.assertEqual((k.tytul, k.autor, k.rok), ("Solaris", "Stanisław Lem", 1961))

def test_2(self):
    """dostepna zależy od pola wypozyczona_przez"""
    k = Program()["Ksiazka"]("Solaris", "Stanisław Lem", 1961)
    self.assertIs(k.dostepna, True, "Nowa książka powinna być dostępna. Pamiętaj o @property.")
    k.wypozyczona_przez = "Ola"
    self.assertIs(k.dostepna, False)

def test_3(self):
    """str() opisuje dostępną i wypożyczoną książkę"""
    k = Program()["Ksiazka"]("Solaris", "Stanisław Lem", 1961)
    self.assertEqual(str(k), "Solaris, Stanisław Lem (1961)")
    k.wypozyczona_przez = "Ola"
    self.assertEqual(str(k), "Solaris, Stanisław Lem (1961) - wypożycza Ola")
`,
  },
  {
    id: 'python-project-library', title: 'Biblioteka i wyszukiwanie',
    task: 'Dodaj klasę Biblioteka, która przechowuje książki na liście ksiazki:\n• dodaj(ksiazka) dopisuje książkę. Jeśli jest już książka o tym samym tytule i autorze, zgłoś ValueError.\n• szukaj(tekst) zwraca listę książek, które mają ten tekst w tytule lub autorze. Wielkość liter nie ma znaczenia.\n• znajdz(tytul) zwraca jedną książkę o dokładnie takim tytule (wielkość liter bez znaczenia) albo None.',
    hint: 'Lista książek należy do konkretnej biblioteki, więc utwórz ją w konstruktorze.',
    strongHint: 'W szukaj użyj wyrażenia listowego z warunkiem tekst in k.tytul.lower() or tekst in k.autor.lower().',
    edits: { [MAIN]: [['        return opis\n', `        return opis


class Biblioteka:
    def __init__(self):
        self.ksiazki = []

    def dodaj(self, ksiazka):
        for inna in self.ksiazki:
            if (inna.tytul, inna.autor) == (ksiazka.tytul, ksiazka.autor):
                raise ValueError("Ta książka już jest w bibliotece")
        self.ksiazki.append(ksiazka)

    def szukaj(self, tekst):
        tekst = tekst.lower()
        return [k for k in self.ksiazki if tekst in k.tytul.lower() or tekst in k.autor.lower()]

    def znajdz(self, tytul):
        for ksiazka in self.ksiazki:
            if ksiazka.tytul.lower() == tytul.lower():
                return ksiazka
        return None
`]] },
    tests: `
def biblioteka(self):
    p = Program()
    b = p["Biblioteka"]()
    for dane in (("Solaris", "Stanisław Lem", 1961), ("Cyberiada", "Stanisław Lem", 1965), ("Lalka", "Bolesław Prus", 1890)):
        b.dodaj(p["Ksiazka"](*dane))
    return p, b

def test_1(self):
    """dodaj dopisuje książki, a każda biblioteka ma własną listę"""
    p, b = self.biblioteka()
    self.assertEqual((len(b.ksiazki), len(p["Biblioteka"]().ksiazki)), (3, 0))

def test_2(self):
    """Powtórzona książka zgłasza ValueError"""
    p, b = self.biblioteka()
    with self.assertRaises(ValueError):
        b.dodaj(p["Ksiazka"]("Lalka", "Bolesław Prus", 1890))
    self.assertEqual(len(b.ksiazki), 3)

def test_3(self):
    """szukaj sprawdza tytuł i autora bez względu na wielkość liter"""
    p, b = self.biblioteka()
    self.assertEqual([k.tytul for k in b.szukaj("LEM")], ["Solaris", "Cyberiada"])
    self.assertEqual([k.tytul for k in b.szukaj("lal")], ["Lalka"])

def test_4(self):
    """znajdz zwraca książkę albo None"""
    p, b = self.biblioteka()
    self.assertEqual(b.znajdz("solaris").rok, 1961)
    self.assertIsNone(b.znajdz("Sol"))
`,
  },
  {
    id: 'python-project-loans', title: 'Wypożyczanie i własne wyjątki',
    task: 'Dodaj wypożyczanie:\n• Utwórz własny wyjątek BladBiblioteki, który dziedziczy po Exception.\n• Biblioteka.wypozycz(tytul, osoba) zapisuje osobę przy książce. Zgłoś BladBiblioteki z tekstem „Nie ma takiej książki” albo „Książka jest już wypożyczona”.\n• Jedna osoba może mieć najwyżej 3 książki. Przy czwartej zgłoś BladBiblioteki „Limit 3 książek”.\n• oddaj(tytul) zwalnia książkę. Dla nieznanej zgłoś „Nie ma takiej książki”, a dla niewypożyczonej „Książka nie jest wypożyczona”.',
    hint: 'Najpierw sprawdź wszystkie przeszkody i zgłoś wyjątek przez raise. Dopiero na końcu zmień stan książki.',
    strongHint: 'Liczbę książek osoby policzysz: sum(1 for k in self.ksiazki if k.wypozyczona_przez == osoba).',
    edits: { [MAIN]: [['class Ksiazka:\n', 'class BladBiblioteki(Exception):\n    pass\n\n\nclass Ksiazka:\n'], ['                return ksiazka\n        return None\n', `                return ksiazka
        return None

    def wypozycz(self, tytul, osoba):
        ksiazka = self.znajdz(tytul)
        if ksiazka is None:
            raise BladBiblioteki("Nie ma takiej książki")
        if not ksiazka.dostepna:
            raise BladBiblioteki("Książka jest już wypożyczona")
        if sum(1 for k in self.ksiazki if k.wypozyczona_przez == osoba) >= 3:
            raise BladBiblioteki("Limit 3 książek")
        ksiazka.wypozyczona_przez = osoba

    def oddaj(self, tytul):
        ksiazka = self.znajdz(tytul)
        if ksiazka is None:
            raise BladBiblioteki("Nie ma takiej książki")
        if ksiazka.dostepna:
            raise BladBiblioteki("Książka nie jest wypożyczona")
        ksiazka.wypozyczona_przez = None
`]] },
    tests: `
def setUp(self):
    self.p = Program()
    self.b = self.p["Biblioteka"]()
    for numer in range(1, 6):
        self.b.dodaj(self.p["Ksiazka"](f"Tom {numer}", "Autor", 2000 + numer))

def blad(self, tekst, funkcja, *dane):
    with self.assertRaises(self.p["BladBiblioteki"]) as wynik:
        funkcja(*dane)
    self.assertEqual(str(wynik.exception), tekst)

def test_1(self):
    """wypozycz i oddaj zmieniają stan książki"""
    self.b.wypozycz("Tom 1", "Ola")
    self.assertEqual(self.b.znajdz("Tom 1").wypozyczona_przez, "Ola")
    self.b.oddaj("tom 1")
    self.assertIs(self.b.znajdz("Tom 1").dostepna, True)

def test_2(self):
    """Nieznana książka zgłasza BladBiblioteki"""
    self.blad("Nie ma takiej książki", self.b.wypozycz, "Inna", "Ola")
    self.blad("Nie ma takiej książki", self.b.oddaj, "Inna")

def test_3(self):
    """Nie można wypożyczyć zajętej ani oddać wolnej książki"""
    self.b.wypozycz("Tom 1", "Ola")
    self.blad("Książka jest już wypożyczona", self.b.wypozycz, "Tom 1", "Jan")
    self.assertEqual(self.b.znajdz("Tom 1").wypozyczona_przez, "Ola")
    self.blad("Książka nie jest wypożyczona", self.b.oddaj, "Tom 2")

def test_4(self):
    """Czwarta książka dla tej samej osoby przekracza limit"""
    for numer in (1, 2, 3):
        self.b.wypozycz(f"Tom {numer}", "Ola")
    self.blad("Limit 3 książek", self.b.wypozycz, "Tom 4", "Ola")
    self.b.wypozycz("Tom 4", "Jan")
`,
  },
  {
    id: 'python-project-file', title: 'Zapis do pliku JSON',
    task: 'Dane mają przetrwać zamknięcie programu:\n• zapisz(plik) zapisuje książki do pliku JSON jako listę słowników z polami tytul, autor, rok i wypozyczona_przez. Polskie litery mają być czytelne w pliku.\n• wczytaj(plik) zastępuje listę książek danymi z pliku.\n• Gdy pliku nie ma, wczytaj zostawia pustą bibliotekę i nie zgłasza błędu.',
    hint: 'Moduł json nie zna Twojej klasy, więc zamień książkę na słownik. Przy otwieraniu plików podaj encoding="utf-8".',
    strongHint: 'json.dump([vars(k) for k in self.ksiazki], f, ensure_ascii=False, indent=2). Brak pliku to wyjątek FileNotFoundError.',
    edits: { [MAIN]: [['class BladBiblioteki', 'import json\n\n\nclass BladBiblioteki'], ['            raise BladBiblioteki("Książka nie jest wypożyczona")\n        ksiazka.wypozyczona_przez = None\n', `            raise BladBiblioteki("Książka nie jest wypożyczona")
        ksiazka.wypozyczona_przez = None

    def zapisz(self, plik):
        with open(plik, "w", encoding="utf-8") as f:
            json.dump([vars(k) for k in self.ksiazki], f, ensure_ascii=False, indent=2)

    def wczytaj(self, plik):
        self.ksiazki = []
        try:
            with open(plik, encoding="utf-8") as f:
                dane = json.load(f)
        except FileNotFoundError:
            return
        for wpis in dane:
            ksiazka = Ksiazka(wpis["tytul"], wpis["autor"], wpis["rok"])
            ksiazka.wypozyczona_przez = wpis["wypozyczona_przez"]
            self.ksiazki.append(ksiazka)
`]] },
    tests: `
def setUp(self):
    self.p = Program()
    self.b = self.p["Biblioteka"]()
    self.b.dodaj(self.p["Ksiazka"]("Książę", "Niccolò Machiavelli", 1532))
    self.b.dodaj(self.p["Ksiazka"]("Lalka", "Bolesław Prus", 1890))
    self.b.wypozycz("Lalka", "Ola")

def test_1(self):
    """Plik zawiera listę słowników z czterema polami"""
    self.b.zapisz("test.json")
    with open("test.json", encoding="utf-8") as f:
        dane = json.load(f)
    self.assertEqual(dane[1], {"tytul": "Lalka", "autor": "Bolesław Prus", "rok": 1890, "wypozyczona_przez": "Ola"})

def test_2(self):
    """Polskie litery są czytelne w pliku"""
    self.b.zapisz("test.json")
    with open("test.json", encoding="utf-8") as f:
        self.assertIn("Książę", f.read(), "Użyj ensure_ascii=False.")

def test_3(self):
    """wczytaj odtwarza książki razem z wypożyczeniami"""
    self.b.zapisz("test.json")
    nowa = self.p["Biblioteka"]()
    nowa.wczytaj("test.json")
    nowa.wczytaj("test.json")
    self.assertEqual([str(k) for k in nowa.ksiazki], [str(k) for k in self.b.ksiazki])
    nowa.oddaj("Lalka")

def test_4(self):
    """Brak pliku daje pustą bibliotekę"""
    self.b.wczytaj("nie-ma.json")
    self.assertEqual(self.b.ksiazki, [])
`,
  },
  {
    id: 'python-project-report', title: 'Raport',
    task: 'Dodaj do klasy Biblioteka metodę raport(), która zwraca słownik:\n• „razem” i „wypozyczone”: liczby książek,\n• „autorzy”: słownik autor → liczba jego książek,\n• „najstarsza”: tytuł najstarszej książki albo None, gdy biblioteka jest pusta,\n• „dluznicy”: posortowana lista osób, które coś wypożyczyły, bez powtórzeń.',
    hint: 'Do zliczania autorów wystarczy słownik i metoda get z wartością domyślną 0.',
    strongHint: 'min(self.ksiazki, key=lambda k: k.rok).tytul da najstarszą, a sorted({…}) uporządkuje osoby bez powtórzeń.',
    edits: { [MAIN]: [['            ksiazka.wypozyczona_przez = wpis["wypozyczona_przez"]\n            self.ksiazki.append(ksiazka)\n', `            ksiazka.wypozyczona_przez = wpis["wypozyczona_przez"]
            self.ksiazki.append(ksiazka)

    def raport(self):
        wypozyczone = [k for k in self.ksiazki if not k.dostepna]
        autorzy = {}
        for ksiazka in self.ksiazki:
            autorzy[ksiazka.autor] = autorzy.get(ksiazka.autor, 0) + 1
        najstarsza = min(self.ksiazki, key=lambda k: k.rok).tytul if self.ksiazki else None
        return {
            "razem": len(self.ksiazki),
            "wypozyczone": len(wypozyczone),
            "autorzy": autorzy,
            "najstarsza": najstarsza,
            "dluznicy": sorted({k.wypozyczona_przez for k in wypozyczone}),
        }
`]] },
    tests: `
def setUp(self):
    p = Program()
    self.pusta = p["Biblioteka"]()
    self.b = p["Biblioteka"]()
    for dane in (("Solaris", "Lem", 1961), ("Lalka", "Prus", 1890), ("Eden", "Lem", 1959)):
        self.b.dodaj(p["Ksiazka"](*dane))
    self.b.wypozycz("Solaris", "Zosia")
    self.b.wypozycz("Lalka", "Adam")
    self.b.wypozycz("Eden", "Zosia")
    self.b.oddaj("Lalka")

def test_1(self):
    """Raport liczy książki i wypożyczenia"""
    r = self.b.raport()
    self.assertEqual((r["razem"], r["wypozyczone"]), (3, 2))

def test_2(self):
    """Raport zlicza książki autorów i podaje najstarszą"""
    r = self.b.raport()
    self.assertEqual((r["autorzy"], r["najstarsza"]), ({"Lem": 2, "Prus": 1}, "Lalka"))

def test_3(self):
    """Osoby są posortowane i bez powtórzeń"""
    self.b.wypozycz("Lalka", "Adam")
    self.assertEqual(self.b.raport()["dluznicy"], ["Adam", "Zosia"])

def test_4(self):
    """Pusta biblioteka nie powoduje błędu"""
    self.assertEqual(self.pusta.raport(), {"razem": 0, "wypozyczone": 0, "autorzy": {}, "najstarsza": None, "dluznicy": []})
`,
  },
  {
    id: 'python-project-menu', title: 'Menu programu',
    task: 'Połącz wszystko w program z menu. Na początku wczytaj plik biblioteka.json, a potem pytaj w pętli „Wybierz: ”:\n• 1 wypisuje wszystkie książki (albo „Brak książek”),\n• 2 pyta o tytuł, autora i rok i dodaje książkę,\n• 3 pyta o tytuł i osobę i wypożycza,\n• 4 pyta o tytuł i oddaje,\n• 0 zapisuje plik i kończy program.\nBłędy (np. limit książek albo rok, który nie jest liczbą) wypisz jako „Błąd: …” i wróć do menu. Dla innej odpowiedzi wypisz „Nie ma takiej opcji”. Pytania zadawaj w podanej kolejności. Menu zapisz wprost w pliku, bez bloku if __name__ == "__main__".',
    hint: 'Całą obsługę wyboru umieść w jednym try. Wyjątki BladBiblioteki i ValueError możesz złapać razem.',
    strongHint: 'while True: wybor = input("Wybierz: "), potem if / elif. except (BladBiblioteki, ValueError) as blad: print("Błąd:", blad). Pętlę kończy break.',
    edits: { [MAIN]: [['            "dluznicy": sorted({k.wypozyczona_przez for k in wypozyczone}),\n        }\n', `            "dluznicy": sorted({k.wypozyczona_przez for k in wypozyczone}),
        }


PLIK = "biblioteka.json"
biblioteka = Biblioteka()
biblioteka.wczytaj(PLIK)
print("1 lista, 2 dodaj, 3 wypożycz, 4 oddaj, 0 koniec")

while True:
    wybor = input("Wybierz: ")
    try:
        if wybor == "1":
            for ksiazka in biblioteka.ksiazki:
                print(ksiazka)
            if not biblioteka.ksiazki:
                print("Brak książek")
        elif wybor == "2":
            biblioteka.dodaj(Ksiazka(input("Tytuł: "), input("Autor: "), int(input("Rok: "))))
        elif wybor == "3":
            biblioteka.wypozycz(input("Tytuł: "), input("Osoba: "))
        elif wybor == "4":
            biblioteka.oddaj(input("Tytuł: "))
        elif wybor == "0":
            biblioteka.zapisz(PLIK)
            break
        else:
            print("Nie ma takiej opcji")
    except (BladBiblioteki, ValueError) as blad:
        print("Błąd:", blad)
`]] },
    tests: `
def setUp(self):
    if os.path.exists("biblioteka.json"):
        os.remove("biblioteka.json")

def test_1(self):
    """Pusta biblioteka wypisuje „Brak książek”, a 0 kończy program"""
    self.assertIn("Brak książek", Program(["1", "0"]).wydruk)

def test_2(self):
    """Można dodać, wypożyczyć i zobaczyć książkę"""
    wydruk = Program(["2", "Solaris", "Lem", "1961", "3", "Solaris", "Ola", "1", "0"]).wydruk
    self.assertIn("Solaris, Lem (1961) - wypożycza Ola", wydruk)

def test_3(self):
    """Błędy są wypisane, a program działa dalej"""
    wydruk = Program(["2", "Solaris", "Lem", "abc", "4", "Inna", "9", "1", "0"]).wydruk
    self.assertEqual(wydruk.count("Błąd:"), 2, "Program powinien wypisać dwa błędy.")
    self.assertIn("Nie ma takiej książki", wydruk)
    self.assertIn("Nie ma takiej opcji", wydruk)
    self.assertIn("Brak książek", wydruk)

def test_4(self):
    """Książki wracają po ponownym uruchomieniu"""
    Program(["2", "Solaris", "Lem", "1961", "0"])
    self.assertIn("Solaris, Lem (1961)", Program(["1", "0"]).wydruk)
`,
  },
], (step, before, after) => ({ ...step, code: before[MAIN], solution: after[MAIN] }))

const group = (category, tasks) => tasks.map((task) => python({ ...task, category }))
export const morePythonCategories = [
  { id: 'recursion', title: 'Rekurencja i sortowanie' },
  { id: 'python-bugs', title: 'Znajdź błąd' },
  { id: 'python-project', title: 'Projekt: biblioteka' },
]
export const morePythonTasks = [...group('recursion', recursion), ...group('python-bugs', bugs), ...group('python-project', project)]
