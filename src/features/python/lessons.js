export const pythonLessons = [
  {
    id: 'python-classes', title: 'Klasy i obiekty', level: 'PODSTAWY',
    goal: 'Zdefiniuj klasę, utwórz obiekty i poznaj rolę konstruktora __init__.',
    explanation: 'Klasa opisuje wspólny typ obiektów. Konstruktor __init__ uruchamia się przy tworzeniu obiektu. Parametr self oznacza konkretną instancję: przez self zapisujesz jej dane i wywołujesz metody. Atrybuty instancji są zwykle ustawiane w __init__.',
    hint: 'Utwórz kilka obiektów tej samej klasy z różnymi argumentami.',
    code: `class Ksiazka:\n    def __init__(self, tytul, autor):\n        self.tytul = tytul\n        self.autor = autor\n\n    def opis(self):\n        return f"{self.tytul} — {self.autor}"\n\n\nlektura = Ksiazka("Hobbit", "J.R.R. Tolkien")\nfantasy = Ksiazka("Solaris", "Stanisław Lem")\nprint(lektura.opis())\nprint(fantasy.opis())`,
  },
  {
    id: 'python-encapsulation', title: 'Metody i kontrola danych', level: 'PRAKTYKA',
    goal: 'Dodaj do klasy metody, które bezpiecznie zmieniają stan obiektu.',
    explanation: 'Metoda to funkcja zdefiniowana w klasie. Każda metoda instancji przyjmuje self jako pierwszy parametr. Zamiast zmieniać dane obiektu w wielu miejscach, umieść reguły w metodach, np. sprawdzaj, czy stan magazynu nie spadnie poniżej zera.',
    hint: 'Zaimplementuj pobierz(sztuki), która zmienia stan tylko przy dostępnej liczbie sztuk.',
    code: `class Magazyn:\n    def __init__(self, produkt, stan):\n        self.produkt = produkt\n        self.stan = stan\n\n    def pobierz(self, sztuki):\n        if sztuki <= self.stan:\n            self.stan -= sztuki\n            return True\n        return False\n\n    def uzupelnij(self, sztuki):\n        self.stan += sztuki\n\n\nmagazyn = Magazyn("zeszyt", 8)\nmagazyn.pobierz(3)\nprint(magazyn.stan)`,
  },
  {
    id: 'python-inheritance', title: 'Dziedziczenie i nadpisywanie', level: 'PRAKTYKA',
    goal: 'Rozszerz klasę bazową o klasy potomne, używając super() i własnych metod.',
    explanation: 'Klasa potomna dziedziczy atrybuty i metody klasy bazowej. W konstruktorze potomnym super().__init__(...) wywołuje konstruktor rodzica. Metoda o tej samej nazwie w klasie potomnej może nadpisać zachowanie bazowe. To częsty wzorzec zadań OOP: wspólne cechy urządzeń zapisuje się raz, a szczegóły w podtypach.',
    hint: 'Dodaj klasy potomne, np. Pralka i Lodowka, i każdej przypisz własną metodę opis().',
    code: `class Urzadzenie:\n    def __init__(self, nazwa, wlaczone=False):\n        self.nazwa = nazwa\n        self.wlaczone = wlaczone\n\n    def przelacz(self):\n        self.wlaczone = not self.wlaczone\n\n\nclass Pralka(Urzadzenie):\n    def __init__(self, nazwa, pojemnosc):\n        super().__init__(nazwa)\n        self.pojemnosc = pojemnosc\n\n    def opis(self):\n        return f"{self.nazwa}: {self.pojemnosc} kg"\n\n\npralka = Pralka("Pralka A", 7)\npralka.przelacz()\nprint(pralka.opis(), pralka.wlaczone)`,
  },
  {
    id: 'python-polymorphism', title: 'Polimorfizm', level: 'ROZWINIĘCIE',
    goal: 'Użyj wspólnego interfejsu do pracy z różnymi typami obiektów.',
    explanation: 'Polimorfizm pozwala wywołać tę samą metodę na różnych obiektach, mimo że każdy typ może wykonać ją inaczej. Pętla nie musi sprawdzać klasy obiektu — wystarczy, że obiekty udostępniają oczekiwaną metodę.',
    hint: 'Dodaj metodę moc() do klas potomnych i wywołaj ją w jednej pętli.',
    code: `class Urzadzenie:\n    def __init__(self, nazwa):\n        self.nazwa = nazwa\n\n    def pobor_mocy(self):\n        raise NotImplementedError\n\n\nclass Czajnik(Urzadzenie):\n    def pobor_mocy(self):\n        return 2000\n\n\nclass Telewizor(Urzadzenie):\n    def pobor_mocy(self):\n        return 120\n\n\nurzadzenia = [Czajnik("Czajnik"), Telewizor("TV")]\nfor urzadzenie in urzadzenia:\n    print(urzadzenie.nazwa, urzadzenie.pobor_mocy(), "W")`,
  },
  {
    id: 'python-composition', title: 'Kompozycja obiektów', level: 'ROZWINIĘCIE',
    goal: 'Zbuduj obiekt złożony z innych obiektów, gdy relacja „ma” pasuje lepiej niż dziedziczenie.',
    explanation: 'Kompozycja oznacza, że jeden obiekt przechowuje i wykorzystuje inne obiekty. Na przykład Biblioteka ma listę obiektów Ksiazka. Dzięki temu każda klasa odpowiada za własne dane, a klasa nadrzędna koordynuje działanie całości.',
    hint: 'Przekaż obiekty książek do konstruktora biblioteki i dodaj metodę wyszukującą tytuł.',
    code: `class Ksiazka:\n    def __init__(self, tytul, autor):\n        self.tytul = tytul\n        self.autor = autor\n\n\nclass Biblioteka:\n    def __init__(self, ksiazki=None):\n        self.ksiazki = ksiazki or []\n\n    def dodaj(self, ksiazka):\n        self.ksiazki.append(ksiazka)\n\n    def szukaj(self, tytul):\n        return [k for k in self.ksiazki if tytul.lower() in k.tytul.lower()]\n\n\nbiblioteka = Biblioteka([Ksiazka("Hobbit", "Tolkien")])\nprint(biblioteka.szukaj("hobbit")[0].autor)`,
  },
  {
    id: 'python-files', title: 'Pliki tekstowe', level: 'PRAKTYKA',
    goal: 'Czytaj dane z pliku i zapisuj wyniki w bezpieczny, przewidywalny sposób.',
    explanation: 'Konstrukcja with open(...) zamyka plik także wtedy, gdy podczas pracy wystąpi błąd. Kodowanie UTF-8 obsługuje polskie znaki. Tryb "r" służy do odczytu, "w" do nadpisania, a "a" do dopisania. Metoda read() odczytuje całość, a write() zapisuje tekst.',
    hint: 'Odczytaj plik linia po linii i użyj strip(), aby usunąć końcowe znaki nowej linii.',
    code: `with open("wejscie.txt", "r", encoding="utf-8") as plik:\n    linie = [linia.strip() for linia in plik]\n\nliczba_wierszy = len(linie)\nwith open("raport.txt", "w", encoding="utf-8") as plik:\n    plik.write(f"Liczba wierszy: {liczba_wierszy}\\n")\n    plik.write("\\n".join(linie))\n\nprint(liczba_wierszy)`,
  },
  {
    id: 'python-exceptions', title: 'Wyjątki i walidacja danych', level: 'PRAKTYKA',
    goal: 'Obsłuż błędne dane bez nagłego przerwania działania programu.',
    explanation: 'Dane wpisywane przez użytkownika nie zawsze mają poprawny format. Blok try/except pozwala obsłużyć konkretny wyjątek, na przykład ValueError przy konwersji tekstu na liczbę. Waliduj też wartości już po konwersji, np. czy liczba jest dodatnia. Lepiej przechwytywać określone wyjątki zamiast używać pustego except.',
    hint: 'Wczytaj wagę jako float w bloku try, a potem zgłoś ValueError, jeśli wartość nie jest dodatnia.',
    code: `def wczytaj_dodatnia_wage(tekst):\n    try:\n        waga = float(tekst)\n        if waga <= 0:\n            raise ValueError("Waga musi być dodatnia")\n        return waga\n    except ValueError as blad:\n        print("Niepoprawna wartość:", blad)\n        return None\n\n\nprint(wczytaj_dodatnia_wage("2.5"))\nprint(wczytaj_dodatnia_wage("-1"))`,
  },
  {
    id: 'python-recursion', title: 'Rekurencja', level: 'PRAKTYKA',
    goal: 'Zobacz, jak funkcja wywołuje samą siebie i kiedy się zatrzymuje.',
    explanation: 'Funkcja rekurencyjna rozwiązuje duży problem, wywołując samą siebie dla mniejszego. Zawsze potrzebuje warunku końca, czyli przypadku, w którym zwraca wynik od razu. Bez niego Python przerwie program błędem RecursionError po około tysiącu wywołań. W przykładzie każde wywołanie wypisuje swoje zagłębienie, więc widać, w jakiej kolejności liczą się wyniki.',
    hint: 'Uruchom program dla liczby 98765, a potem usuń warunek końca i sprawdź, jaki błąd się pojawi.',
    code: `def suma_cyfr(n, poziom=0):\n    print("  " * poziom + f"suma_cyfr({n})")\n    if n < 10:\n        return n\n    wynik = n % 10 + suma_cyfr(n // 10, poziom + 1)\n    print("  " * poziom + f"wynik dla {n}: {wynik}")\n    return wynik\n\n\nprint(suma_cyfr(4821))`,
  },
  {
    id: 'python-unit-tests', category: 'unit-tests', title: 'Testy jednostkowe', level: 'ROZWINIĘCIE',
    goal: 'Sprawdź działanie funkcji dla typowych danych oraz przypadków brzegowych.',
    explanation: 'Test jednostkowy sprawdza mały fragment programu niezależnie od interfejsu. Wbudowany moduł unittest udostępnia asercje, takie jak assertEqual i assertRaises. Dobre testy obejmują zwykły przypadek, wartości graniczne i błędne dane. Po zmianie implementacji uruchom je ponownie, by wykryć regresje.',
    hint: 'Przetestuj szyfr Cezara dla przesunięcia 0, zwykłej litery oraz znaku, który ma pozostać bez zmian.',
    code: `import unittest\n\ndef dodaj(a, b):\n    return a + b\n\n\nclass TestDodaj(unittest.TestCase):\n    def test_dwie_liczby_dodatnie(self):\n        self.assertEqual(dodaj(2, 3), 5)\n\n    def test_zero(self):\n        self.assertEqual(dodaj(0, 4), 4)\n\n\nif __name__ == "__main__":\n    unittest.main()`,
  },
]

// Każda lekcja to osobny projekt z jednym plikiem, który można uruchomić.
for (const lesson of pythonLessons) Object.assign(lesson, { kind: 'python', main: 'przyklad.py', run: 'file' })
pythonLessons.find((lesson) => lesson.id === 'python-files').files = { 'wejscie.txt': 'Pierwszy wiersz\nDrugi wiersz\nZażółć gęślą jaźń\n' }
