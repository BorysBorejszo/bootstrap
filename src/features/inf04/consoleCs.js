// Część konsolowa egzaminu INF.04 w C# dla kursu WPF. Warunki wywołują klasy i metody programu ucznia.
const cs = (task) => ({ workspace: 'csharp', ...task })
const range = (from, to) => Array.from({ length: to - from + 1 }, (_, index) => from + index)
const list = (items) => [...items].sort((a, b) => a - b).join()
const isPrivate = (c, type, name) => { const member = c.interp.classes.get(type)?.decl.members.find((entry) => entry.k === 'field' && entry.items.some((item) => item.name === name)); if (!member) return `Klasa ${type} nie ma pola ${name}.`; return !member.modifiers.some((entry) => ['public', 'internal'].includes(entry)) || `Pole ${name} nie może być publiczne.` }

export const consoleCs = [
  cs({
    id: 'inf04-cs-kostka', category: 'inf04-console', level: 'ŚREDNI', title: 'Klasa Kostka',
    task: `Napisz klasę Kostka do gry w kości.
• Publiczne statyczne pole LiczbaKostek zwiększa się o 1 przy każdym utworzeniu obiektu.
• Konstruktor bez parametrów losuje Wartosc 1–6. Konstruktor Kostka(int wartosc) ustawia podaną liczbę, a liczbę spoza 1–6 zastępuje 1.
• Rzut() losuje nową wartość, ale tylko gdy pole Zablokowana ma wartość false.
• Slownie() zwraca wartość słownie: „jeden” … „sześć”. Obraz() zwraca nazwę pliku, np. „kostka3.png”.
Main tworzy pięć kostek, wypisuje wartość każdej słownie, a na końcu liczbę kostek.`,
    hint: 'Wspólny generator zapisz jako private static readonly Random losowe = new Random(); Next(1, 7) daje liczby 1–6.',
    strongHint: 'Słowa trzymaj w tablicy string[] i czytaj Slowa[Wartosc - 1]. Właściwość public int Wartosc { get; private set; } można odczytać, ale nie zmienić z zewnątrz.',
    code: `using System;

class Kostka
{
    public static int LiczbaKostek = 0;
    public bool Zablokowana = false;
    public int Wartosc { get; private set; }

}

class Program
{
    static void Main()
    {

    }
}
`,
    solution: `using System;

class Kostka
{
    private static readonly Random losowe = new Random();
    private static readonly string[] Slowa = { "jeden", "dwa", "trzy", "cztery", "pięć", "sześć" };

    public static int LiczbaKostek = 0;
    public bool Zablokowana = false;
    public int Wartosc { get; private set; }

    public Kostka()
    {
        Wartosc = losowe.Next(1, 7);
        LiczbaKostek++;
    }

    public Kostka(int wartosc)
    {
        Wartosc = wartosc >= 1 && wartosc <= 6 ? wartosc : 1;
        LiczbaKostek++;
    }

    public void Rzut()
    {
        if (!Zablokowana)
        {
            Wartosc = losowe.Next(1, 7);
        }
    }

    public string Slownie()
    {
        return Slowa[Wartosc - 1];
    }

    public string Obraz()
    {
        return $"kostka{Wartosc}.png";
    }
}

class Program
{
    static void Main()
    {
        for (int i = 0; i < 5; i++)
        {
            Kostka kostka = new Kostka();
            Console.WriteLine(kostka.Slownie());
        }
        Console.WriteLine($"Liczba kostek: {Kostka.LiczbaKostek}");
    }
}
`,
    appChecks: [
      ['Konstruktor ustawia wartość, a błędną zamienia na 1', (c) => [1, 5, 6, 0, 7, -3].map((value) => c.get(c.make('Kostka', value), 'Wartosc')).join() === '1,5,6,1,1,1'],
      ['Konstruktor bez parametrów losuje 1–6', (c) => list(new Set(range(1, 150).map(() => c.get(c.make('Kostka'), 'Wartosc')))) === '1,2,3,4,5,6'],
      ['Rzut() losuje, a zablokowana kostka się nie zmienia', (c) => { const die = c.make('Kostka', 4); c.set(die, 'Zablokowana', true); for (let i = 0; i < 30; i += 1) { c.call(die, 'Rzut'); if (c.get(die, 'Wartosc') !== 4) return 'Zablokowana kostka zmieniła wartość.' } c.set(die, 'Zablokowana', false); const seen = new Set(); for (let i = 0; i < 150; i += 1) { c.call(die, 'Rzut'); seen.add(c.get(die, 'Wartosc')) } return list(seen) === '1,2,3,4,5,6' }],
      ['Slownie() i Obraz() opisują wartość', (c) => range(1, 6).map((value) => c.call(c.make('Kostka', value), 'Slownie')).join() === 'jeden,dwa,trzy,cztery,pięć,sześć' && c.call(c.make('Kostka', 3), 'Obraz') === 'kostka3.png'],
      ['LiczbaKostek liczy obiekty', (c) => { const before = c.get('Kostka', 'LiczbaKostek'); c.make('Kostka'); c.make('Kostka', 2); return c.get('Kostka', 'LiczbaKostek') === before + 2 }],
      ['Program wypisuje pięć wartości i liczbę 5', (c) => { const text = c.run(); return (text.match(/jeden|dwa|trzy|cztery|pięć|sześć/g) || []).length === 5 && /5\s*$/.test(text) }],
    ],
  }),
  cs({
    id: 'inf04-cs-lotto', category: 'inf04-console', level: 'ŚREDNI', title: 'Losowania lotto',
    task: `Program wczytuje liczbę losowań i dla każdego losuje 6 różnych liczb z zakresu 1–49. Metody napisz jako publiczne statyczne w klasie Program.
• Losowanie() zwraca int[] z sześcioma różnymi liczbami.
• PoliczWystapienia(List<int[]> zestawy) zwraca int[] z 49 licznikami; indeks 0 odpowiada liczbie 1.
Wypisz każde losowanie w wierszu „Losowanie 1: …”, a potem 49 wierszy „Wystąpienia liczby 1: 2” i tak dalej.`,
    hint: 'Zbiór HashSet<int> nie przyjmuje powtórzeń: dodawaj liczby, dopóki Count jest mniejsze od 6.',
    strongHint: 'foreach (int[] zestaw in zestawy) foreach (int liczba in zestaw) liczniki[liczba - 1]++;',
    code: `using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    private static readonly Random losowe = new Random();

    static void Main()
    {
        Console.Write("Podaj liczbę losowań: ");
        int ile = int.Parse(Console.ReadLine());
    }
}
`,
    solution: `using System;
using System.Collections.Generic;
using System.Linq;

class Program
{
    private static readonly Random losowe = new Random();

    public static int[] Losowanie()
    {
        HashSet<int> liczby = new HashSet<int>();
        while (liczby.Count < 6)
        {
            liczby.Add(losowe.Next(1, 50));
        }
        return liczby.ToArray();
    }

    public static int[] PoliczWystapienia(List<int[]> zestawy)
    {
        int[] liczniki = new int[49];
        foreach (int[] zestaw in zestawy)
        {
            foreach (int liczba in zestaw)
            {
                liczniki[liczba - 1]++;
            }
        }
        return liczniki;
    }

    static void Main()
    {
        Console.Write("Podaj liczbę losowań: ");
        int ile = int.Parse(Console.ReadLine());
        List<int[]> zestawy = new List<int[]>();
        for (int i = 0; i < ile; i++)
        {
            zestawy.Add(Losowanie());
            Console.WriteLine($"Losowanie {i + 1}: {string.Join(" ", zestawy[i])}");
        }
        int[] liczniki = PoliczWystapienia(zestawy);
        for (int i = 0; i < liczniki.Length; i++)
        {
            Console.WriteLine($"Wystąpienia liczby {i + 1}: {liczniki[i]}");
        }
    }
}
`,
    appChecks: [
      ['Losowanie() zwraca 6 różnych liczb 1–49', (c) => { const seen = new Set(); for (let i = 0; i < 200; i += 1) { const set = c.call('Program', 'Losowanie'); if (set.length !== 6 || new Set(set).size !== 6) return `Wylosowano: ${set.join(' ')}`; set.forEach((value) => seen.add(value)) } return Math.min(...seen) === 1 && Math.max(...seen) === 49 }],
      ['Program wypisuje tyle losowań, ile podano', (c) => (c.run('4').match(/Losowanie \d+:/g) || []).length === 4],
      ['Program wypisuje 49 liczników', (c) => (c.run('3').match(/Wystąpienia liczby \d+: \d+/g) || []).length === 49],
      ['Liczniki zgadzają się z losowaniami', (c) => { const text = c.run('6'); const drawn = [...text.matchAll(/Losowanie \d+:([^\n]*)/g)].flatMap((match) => match[1].match(/\d+/g).map(Number)); return drawn.length === 36 && [...text.matchAll(/Wystąpienia liczby (\d+): (\d+)/g)].every((match) => drawn.filter((value) => value === Number(match[1])).length === Number(match[2])) }],
    ],
  }),
  cs({
    id: 'inf04-cs-tablica', category: 'inf04-console', level: 'ŚREDNI', title: 'Klasa z tablicą liczb',
    task: `Napisz klasę Tablica, która przechowuje liczby całkowite.
• Tablica(int rozmiar) wypełnia prywatną tablicę liczby losowymi wartościami 1–1000, a Tablica(int[] dane) przyjmuje gotowe dane.
• Wypisz() wypisuje wiersze „0: 125”, czyli indeks i wartość.
• Znajdz(int liczba) zwraca indeks pierwszego wystąpienia albo -1.
• WypiszNieparzyste() wypisuje liczby nieparzyste i zwraca ich ilość.
• Srednia() zwraca średnią jako double.
Main tworzy tablicę większą niż 20 elementów i prezentuje wszystkie metody.`,
    hint: 'Dzielenie int przez int obcina część ułamkową. Sumę zamień na double przed dzieleniem.',
    strongHint: 'W Znajdz() zwróć i od razu po trafieniu, a return -1 umieść po pętli.',
    code: `using System;

class Tablica
{
    private int[] liczby;

}

class Program
{
    static void Main()
    {

    }
}
`,
    solution: `using System;

class Tablica
{
    private static readonly Random losowe = new Random();
    private int[] liczby;

    public Tablica(int rozmiar)
    {
        liczby = new int[rozmiar];
        for (int i = 0; i < rozmiar; i++)
        {
            liczby[i] = losowe.Next(1, 1001);
        }
    }

    public Tablica(int[] dane)
    {
        liczby = dane;
    }

    public void Wypisz()
    {
        for (int i = 0; i < liczby.Length; i++)
        {
            Console.WriteLine($"{i}: {liczby[i]}");
        }
    }

    public int Znajdz(int liczba)
    {
        for (int i = 0; i < liczby.Length; i++)
        {
            if (liczby[i] == liczba)
            {
                return i;
            }
        }
        return -1;
    }

    public int WypiszNieparzyste()
    {
        int ile = 0;
        foreach (int liczba in liczby)
        {
            if (liczba % 2 != 0)
            {
                Console.WriteLine(liczba);
                ile++;
            }
        }
        return ile;
    }

    public double Srednia()
    {
        int suma = 0;
        foreach (int liczba in liczby)
        {
            suma += liczba;
        }
        return (double)suma / liczby.Length;
    }
}

class Program
{
    static void Main()
    {
        Tablica tablica = new Tablica(25);
        tablica.Wypisz();
        Console.WriteLine($"Indeks liczby 100: {tablica.Znajdz(100)}");
        Console.WriteLine("Liczby nieparzyste:");
        int ile = tablica.WypiszNieparzyste();
        Console.WriteLine($"Razem nieparzystych: {ile}");
        Console.WriteLine($"Średnia: {tablica.Srednia():F2}");
    }
}
`,
    appChecks: [
      ['Prywatna tablica losowych liczb 1–1000', (c) => { const open = isPrivate(c, 'Tablica', 'liczby'); if (open !== true) return open; const values = c.get(c.make('Tablica', 400), 'liczby'); return values.length === 400 && values.every((value) => value >= 1 && value <= 1000) && new Set(values).size > 150 }],
      ['Znajdz() zwraca pierwszy indeks albo -1', (c) => { const table = c.make('Tablica', [4, 9, 9, 2]); return [9, 4, 2, 50].map((value) => c.call(table, 'Znajdz', value)).join() === '1,0,3,-1' }],
      ['WypiszNieparzyste() zwraca ilość', (c) => c.call(c.make('Tablica', [4, 9, 7, 2, -3]), 'WypiszNieparzyste') === 3],
      ['Srednia() nie gubi części ułamkowej', (c) => Math.abs(c.call(c.make('Tablica', [1, 2, 2]), 'Srednia') - 5 / 3) < 1e-9],
      ['Program wypisuje ponad 20 wierszy „indeks: wartość”', (c) => (c.run().match(/^\d+: \d+$/gm) || []).length > 20],
    ],
  }),
  cs({
    id: 'inf04-cs-cezar', category: 'inf04-console', level: 'ŚREDNI', title: 'Szyfr Cezara',
    task: `W klasie Program napisz metodę public static string Szyfruj(string tekst, int klucz), która przesuwa małe litery alfabetu łacińskiego o klucz.
• Przesunięcie zawija się: „xyz” z kluczem 3 daje „abc”.
• Klucz może być ujemny albo większy niż 26.
• Spacje zostają bez zmian.
Program pyta o tekst i klucz, a potem wypisuje zaszyfrowany tekst.`,
    hint: 'znak - \'a\' daje numer litery 0–25. Po obliczeniach wróć do litery: (char)(\'a\' + numer).',
    strongHint: 'W C# (-1) % 26 to -1. Dlatego dodaj 26 i jeszcze raz weź resztę: ((numer + klucz) % 26 + 26) % 26.',
    code: `using System;

class Program
{
    public static string Szyfruj(string tekst, int klucz)
    {
        return tekst;
    }

    static void Main()
    {
        Console.Write("Podaj tekst: ");
        string tekst = Console.ReadLine();
    }
}
`,
    solution: `using System;

class Program
{
    public static string Szyfruj(string tekst, int klucz)
    {
        string wynik = "";
        foreach (char znak in tekst)
        {
            if (znak == ' ')
            {
                wynik += znak;
            }
            else
            {
                int numer = ((znak - 'a' + klucz) % 26 + 26) % 26;
                wynik += (char)('a' + numer);
            }
        }
        return wynik;
    }

    static void Main()
    {
        Console.Write("Podaj tekst: ");
        string tekst = Console.ReadLine();
        Console.Write("Podaj klucz: ");
        int klucz = int.Parse(Console.ReadLine());
        Console.WriteLine($"Zaszyfrowany tekst: {Szyfruj(tekst, klucz)}");
    }
}
`,
    appChecks: [
      ['Zwykłe przesunięcie: „kot” z kluczem 2', (c) => c.call('Program', 'Szyfruj', 'kot', 2) === 'mqv'],
      ['Zawijanie na końcu alfabetu', (c) => c.call('Program', 'Szyfruj', 'xyz', 3) === 'abc'],
      ['Klucz ujemny', (c) => c.call('Program', 'Szyfruj', 'abc', -1) === 'zab'],
      ['Klucz większy niż 26', (c) => c.call('Program', 'Szyfruj', 'abc', 29) === 'def' && c.call('Program', 'Szyfruj', 'abc', -55) === 'xyz'],
      ['Spacje zostają na swoim miejscu', (c) => c.call('Program', 'Szyfruj', 'ala ma kota', 1) === 'bmb nb lpub'],
      ['Program wypisuje zaszyfrowany tekst', (c) => c.run('kot', '2').includes('mqv')],
    ],
  }),
  cs({
    id: 'inf04-cs-sortowanie', category: 'inf04-console', level: 'ŚREDNI', title: 'Sortowanie przez wybieranie',
    task: `Program wczytuje 10 liczb całkowitych, sortuje je malejąco metodą przez wybieranie i wypisuje wynik w jednym wierszu, oddzielony spacjami. Napisz w klasie Program publiczne metody statyczne:
• IndeksNajwiekszej(int[] liczby, int od) zwraca indeks największej liczby, szukając od podanej pozycji.
• Sortuj(int[] liczby) zmienia kolejność w przekazanej tablicy i korzysta z poprzedniej metody.
Nie używaj Array.Sort ani OrderBy.`,
    hint: 'W kroku i znajdź największą liczbę od pozycji i, a potem zamień ją z elementem i.',
    strongHint: 'Zamiana wymaga zmiennej pomocniczej: int pomocnicza = liczby[i]; liczby[i] = liczby[najwieksza]; liczby[najwieksza] = pomocnicza;',
    code: `using System;

class Program
{
    static void Main()
    {
        int[] liczby = new int[10];
    }
}
`,
    solution: `using System;

class Program
{
    public static int IndeksNajwiekszej(int[] liczby, int od)
    {
        int najwieksza = od;
        for (int i = od + 1; i < liczby.Length; i++)
        {
            if (liczby[i] > liczby[najwieksza])
            {
                najwieksza = i;
            }
        }
        return najwieksza;
    }

    public static void Sortuj(int[] liczby)
    {
        for (int i = 0; i < liczby.Length - 1; i++)
        {
            int najwieksza = IndeksNajwiekszej(liczby, i);
            int pomocnicza = liczby[i];
            liczby[i] = liczby[najwieksza];
            liczby[najwieksza] = pomocnicza;
        }
    }

    static void Main()
    {
        int[] liczby = new int[10];
        for (int i = 0; i < liczby.Length; i++)
        {
            Console.Write($"Liczba {i + 1}: ");
            liczby[i] = int.Parse(Console.ReadLine());
        }
        Sortuj(liczby);
        Console.WriteLine($"Posortowane: {string.Join(" ", liczby)}");
    }
}
`,
    appChecks: [
      ['IndeksNajwiekszej() szuka od podanej pozycji', (c) => [[[9, 2, 5, 4], 0], [[9, 2, 5, 4], 1], [[-9, -2, -5], 0]].map((args) => c.call('Program', 'IndeksNajwiekszej', ...args)).join() === '0,2,1'],
      ['Sortuj() układa liczby malejąco', (c) => [[3, 1, 2], [1, 2, 3, 4], [5], [-1, -5, 0, 0]].every((values) => { const table = c.sharp(values); c.raw('Program', 'Sortuj', table); return table.a.join() === [...values].sort((a, b) => b - a).join() })],
      ['Program wczytuje 10 liczb i wypisuje je posortowane', (c) => c.run('5', '1', '9', '3', '3', '8', '2', '7', '0', '4').includes('9 8 7 5 4 3 3 2 1 0')],
      ['Bez gotowego sortowania', (_, files) => !/\.Sort\s*\(|OrderBy/.test(files[0].content)],
    ],
  }),
  cs({
    id: 'inf04-cs-wartownik', category: 'inf04-console', level: 'ŚREDNI', title: 'Wyszukiwanie z wartownikiem',
    task: `Program losuje 50 liczb z zakresu 1–100, pyta o szukaną liczbę i wyszukuje ją metodą z wartownikiem.
• public static int Szukaj(int[] liczby, int szukana) w klasie Program tworzy tablicę o jeden większą, na jej końcu umieszcza szukaną (wartownika) i przechodzi ją pętlą while z jednym warunkiem.
• Zwraca indeks pierwszego wystąpienia albo -1. Przekazana tablica się nie zmienia.
Wypisz liczby oddzielone przecinkami i wynik: „Liczba na pozycji: …” albo „Nie znaleziono liczby”.`,
    hint: 'Wartownik gwarantuje, że pętla się zatrzyma, więc nie trzeba sprawdzać końca tablicy.',
    strongHint: 'liczby.CopyTo(pomocnicza, 0); pomocnicza[liczby.Length] = szukana; while (pomocnicza[i] != szukana) i++;',
    code: `using System;

class Program
{
    static void Main()
    {
        Random losowe = new Random();
        int[] liczby = new int[50];
    }
}
`,
    solution: `using System;

class Program
{
    public static int Szukaj(int[] liczby, int szukana)
    {
        int[] pomocnicza = new int[liczby.Length + 1];
        for (int j = 0; j < liczby.Length; j++)
        {
            pomocnicza[j] = liczby[j];
        }
        pomocnicza[liczby.Length] = szukana;
        int i = 0;
        while (pomocnicza[i] != szukana)
        {
            i++;
        }
        return i == liczby.Length ? -1 : i;
    }

    static void Main()
    {
        Random losowe = new Random();
        int[] liczby = new int[50];
        for (int i = 0; i < liczby.Length; i++)
        {
            liczby[i] = losowe.Next(1, 101);
        }
        Console.Write("Szukana liczba: ");
        int szukana = int.Parse(Console.ReadLine());
        Console.WriteLine(string.Join(", ", liczby));
        int pozycja = Szukaj(liczby, szukana);
        if (pozycja == -1)
        {
            Console.WriteLine("Nie znaleziono liczby");
        }
        else
        {
            Console.WriteLine($"Liczba na pozycji: {pozycja}");
        }
    }
}
`,
    appChecks: [
      ['Szukaj() zwraca pierwszy indeks albo -1', (c) => [4, 7, 1, 9].map((value) => c.call('Program', 'Szukaj', [4, 7, 7, 1], value)).join() === '0,1,3,-1'],
      ['Działa dla jednego elementu i nie zmienia danych', (c) => { const table = c.sharp([4, 7, 1]); c.raw('Program', 'Szukaj', table, 1); return table.a.join() === '4,7,1' && c.call('Program', 'Szukaj', [3], 8) === -1 }],
      ['Pętla while ma jeden warunek', (_, files) => { const loops = files[0].content.match(/while\s*\(([^{;]*)\)/g) || []; return loops.length > 0 && loops.every((loop) => !/&&|\|\|/.test(loop)) || 'Dzięki wartownikowi drugi warunek jest zbędny.' }],
      ['Program wypisuje 50 liczb i wynik', (c) => { const text = c.run('500'); return (text.match(/,/g) || []).length === 49 && text.includes('Nie znaleziono liczby') }],
    ],
  }),
  cs({
    id: 'inf04-cs-nwd', category: 'inf04-console', level: 'ŁATWY', title: 'NWD i liczby pierwsze',
    task: `Program wczytuje dwie liczby naturalne a i b. W klasie Program napisz publiczne metody statyczne:
• Nwd(int a, int b) zwraca największy wspólny dzielnik obliczony algorytmem Euklidesa.
• CzyPierwsza(int n) sprawdza dzielniki tylko do pierwiastka z n.
Wypisz „NWD: …” oraz wszystkie liczby pierwsze nie większe niż a, oddzielone spacjami.`,
    hint: 'W algorytmie Euklidesa powtarzaj: reszta = a % b; a = b; b = reszta, aż b będzie równe 0.',
    strongHint: 'for (int dzielnik = 2; dzielnik * dzielnik <= n; dzielnik++). Liczby mniejsze od 2 nie są pierwsze.',
    code: `using System;

class Program
{
    static void Main()
    {
        Console.Write("a = ");
        int a = int.Parse(Console.ReadLine());
    }
}
`,
    solution: `using System;

class Program
{
    public static int Nwd(int a, int b)
    {
        while (b != 0)
        {
            int reszta = a % b;
            a = b;
            b = reszta;
        }
        return a;
    }

    public static bool CzyPierwsza(int n)
    {
        if (n < 2)
        {
            return false;
        }
        for (int dzielnik = 2; dzielnik * dzielnik <= n; dzielnik++)
        {
            if (n % dzielnik == 0)
            {
                return false;
            }
        }
        return true;
    }

    static void Main()
    {
        Console.Write("a = ");
        int a = int.Parse(Console.ReadLine());
        Console.Write("b = ");
        int b = int.Parse(Console.ReadLine());
        Console.WriteLine($"NWD: {Nwd(a, b)}");
        Console.Write("Liczby pierwsze:");
        for (int n = 2; n <= a; n++)
        {
            if (CzyPierwsza(n))
            {
                Console.Write($" {n}");
            }
        }
        Console.WriteLine();
    }
}
`,
    appChecks: [
      ['Nwd() działa dla różnych par liczb', (c) => [[48, 18], [18, 48], [7, 5], [9, 0], [12, 12]].map((pair) => c.call('Program', 'Nwd', ...pair)).join() === '6,6,1,9,12'],
      ['CzyPierwsza() rozpoznaje 0, 1 i kwadraty', (c) => range(0, 30).filter((n) => c.call('Program', 'CzyPierwsza', n)).join() === '2,3,5,7,11,13,17,19,23,29'],
      ['Program wypisuje NWD i liczby pierwsze', (c) => { const text = c.run('24', '36'); return /NWD:\s*12/.test(text) && text.includes('2 3 5 7 11 13 17 19 23') }],
    ],
  }),
  cs({
    id: 'inf04-cs-notatki', category: 'inf04-console', level: 'ŚREDNI', title: 'Klasa Notatka',
    task: `Napisz klasę Notatka.
• Prywatne statyczne pole licznik zwiększa się przy każdym utworzeniu obiektu; obiekt zapamiętuje swój numer w prywatnym polu id (pierwsza notatka ma 1).
• Chronione pola tytul i tresc ustawia konstruktor.
• Wypisz() wypisuje tytuł i treść.
• Diagnostyka() zwraca napis „id;tytul;tresc;licznik”, np. „1;Zakupy;Chleb;2”.
Main wczytuje tytuł i treść dwóch notatek, a potem dla każdej wywołuje Wypisz() i wypisuje wynik Diagnostyka().`,
    hint: 'Numer nadaj po zwiększeniu licznika: licznik++; id = licznik;',
    strongHint: 'return $"{id};{tytul};{tresc};{licznik}";',
    code: `using System;

class Notatka
{

}

class Program
{
    static void Main()
    {

    }
}
`,
    solution: `using System;

class Notatka
{
    private static int licznik = 0;
    private int id;
    protected string tytul;
    protected string tresc;

    public Notatka(string tytul, string tresc)
    {
        licznik++;
        id = licznik;
        this.tytul = tytul;
        this.tresc = tresc;
    }

    public void Wypisz()
    {
        Console.WriteLine($"Tytuł: {tytul}");
        Console.WriteLine($"Treść: {tresc}");
    }

    public string Diagnostyka()
    {
        return $"{id};{tytul};{tresc};{licznik}";
    }
}

class Program
{
    static void Main()
    {
        Notatka[] notatki = new Notatka[2];
        for (int i = 0; i < notatki.Length; i++)
        {
            Console.Write("Tytuł: ");
            string tytul = Console.ReadLine();
            Console.Write("Treść: ");
            string tresc = Console.ReadLine();
            notatki[i] = new Notatka(tytul, tresc);
        }
        foreach (Notatka notatka in notatki)
        {
            notatka.Wypisz();
            Console.WriteLine(notatka.Diagnostyka());
        }
    }
}
`,
    appChecks: [
      ['Pola nie są publiczne', (c) => { for (const name of ['licznik', 'id', 'tytul', 'tresc']) { const result = isPrivate(c, 'Notatka', name); if (result !== true) return result } return true }],
      ['Diagnostyka() zwraca dane rozdzielone średnikami', (c) => { const first = c.make('Notatka', 'A', 'B'); const second = c.make('Notatka', 'C', 'D'); return c.call(first, 'Diagnostyka') === '1;A;B;2' && c.call(second, 'Diagnostyka') === '2;C;D;2' }],
      ['Program wypisuje obie notatki i diagnostykę', (c) => { const text = c.run('Zakupy', 'Chleb', 'Szkoła', 'Egzamin'); return ['1;Zakupy;Chleb;2', '2;Szkoła;Egzamin;2'].every((line) => text.includes(line)) && /Egzamin\r?\n/.test(text) }],
    ],
  }),
]

const SZYFR = (body) => `public static class Szyfr
{
    public static string Szyfruj(string tekst, int klucz)
    {
${body}
    }
}
`
const loop = (number, space = 'wynik += znak;') => SZYFR(`        string wynik = "";
        foreach (char znak in tekst)
        {
            if (znak == ' ')
            {
                ${space}
            }
            else
            {
                int numer = ${number};
                wynik += (char)('a' + numer);
            }
        }
        return wynik;`)
const GOOD = loop("((znak - 'a' + klucz) % 26 + 26) % 26")
const MSTEST = `public class AssertFailedException : Exception { public AssertFailedException(string message) : base(message) { } }
public static class Assert
{
    public static void AreEqual(object expected, object actual) { if (!object.Equals(expected, actual)) throw new AssertFailedException($"Oczekiwano: {expected}. Otrzymano: {actual}."); }
    public static void AreNotEqual(object unexpected, object actual) { if (object.Equals(unexpected, actual)) throw new AssertFailedException($"Wartość nie powinna być równa {actual}."); }
    public static void IsTrue(bool condition) { if (!condition) throw new AssertFailedException("Warunek nie jest spełniony."); }
    public static void IsFalse(bool condition) { if (condition) throw new AssertFailedException("Warunek powinien być fałszywy."); }
}
`
const detects = (body) => (c) => { const normal = c.tests('SzyfrTests'); if (!normal.methods.length) return 'Klasa SzyfrTests nie ma metod testowych.'; return c.with({ 'Szyfr.cs': body }).tests('SzyfrTests').failed.length > 0 || 'Testy przeszły dla zepsutej metody.' }

export const docsCs = [
  cs({
    id: 'inf04-cs-komentarze', category: 'inf04-docs', level: 'ŁATWY', title: 'Nagłówek dokumentacyjny',
    task: `Egzaminator sprawdza komentarze nad klasą i metodami. Uzupełnij dokumentację programu.
Nad klasą Samochod wpisz komentarz z polami: nazwa klasy, pola, metody, informacje, autor.
Nad metodą Spalanie wpisz komentarz z polami: nazwa funkcji, opis funkcji, parametry, zwracany typ i opis, autor.
Przy parametrach wypisz każdy parametr z opisem. Jako autora podaj 11 cyfr zamiast nazwiska. Nie zmieniaj działania kodu.`,
    hint: 'Użyj komentarza /* … */. Pola oddziel dwukropkiem, każde w osobnym wierszu.',
    strongHint: 'Nad metodą opisz litry i kilometry, a jako zwracany typ wpisz double z krótkim opisem. Gdy czegoś nie ma, wpisuje się „brak”.',
    code: `using System;

/*
nazwa klasy:
*/
class Samochod
{
    private string marka = "Fiat";
    private int przebieg = 1000;

    public void Jedz(int kilometry)
    {
        przebieg += kilometry;
        Console.WriteLine($"{marka} {przebieg}");
    }
}

class Program
{
    /*
    nazwa funkcji:
    */
    static double Spalanie(double litry, double kilometry)
    {
        return litry / kilometry * 100;
    }

    static void Main()
    {
        new Samochod().Jedz(250);
        Console.WriteLine(Spalanie(15, 250));
    }
}
`,
    solution: `using System;

/*
nazwa klasy: Samochod
pola: marka - nazwa producenta, przebieg - liczba przejechanych kilometrów
metody: Jedz - zwiększa przebieg i wypisuje dane
informacje: Klasa opisuje samochód i jego przebieg.
autor: 00000000000
*/
class Samochod
{
    private string marka = "Fiat";
    private int przebieg = 1000;

    public void Jedz(int kilometry)
    {
        przebieg += kilometry;
        Console.WriteLine($"{marka} {przebieg}");
    }
}

class Program
{
    /*
    nazwa funkcji: Spalanie
    opis funkcji: Oblicza średnie zużycie paliwa na 100 km.
    parametry: litry - ilość zużytego paliwa, kilometry - długość trasy
    zwracany typ i opis: double - liczba litrów na 100 km
    autor: 00000000000
    */
    static double Spalanie(double litry, double kilometry)
    {
        return litry / kilometry * 100;
    }

    static void Main()
    {
        new Samochod().Jedz(250);
        Console.WriteLine(Spalanie(15, 250));
    }
}
`,
    appChecks: (() => {
      const header = (files, before) => { const source = files[0].content.split(before)[0]; const start = source.lastIndexOf('/*'); const end = source.lastIndexOf('*/'); if (start < 0 || source.slice(end + 2).trim()) throw new Error('Komentarz /* … */ umieść bezpośrednio nad opisywanym elementem.'); return source.slice(start + 2, end).split('\n').map((line) => line.replace(/^[\s*]+/, '').trim().toLowerCase()) }
      const field = (lines, name, ...words) => { const value = lines.find((line) => line.startsWith(name) && line.includes(':'))?.split(':').slice(1).join(':').trim(); if (!value) throw new Error(`Brakuje wypełnionego pola „${name}”.`); const missing = words.find((word) => !value.includes(word)); if (missing) throw new Error(`W polu „${name}” opisz też: ${missing}.`); return value }
      return [
        ['Komentarz klasy: nazwa, pola, metody i informacje', (_, files) => { const lines = header(files, 'class Samochod'); field(lines, 'nazwa klasy', 'samochod'); field(lines, 'pola', 'marka', 'przebieg'); field(lines, 'metody', 'jedz'); field(lines, 'informacje'); return true }],
        ['Komentarz metody: nazwa, opis, parametry i zwracany typ', (_, files) => { const lines = header(files, 'static double Spalanie'); field(lines, 'nazwa funkcji', 'spalanie'); field(lines, 'parametry', 'litry', 'kilometry'); field(lines, 'zwracany typ', 'double'); return field(lines, 'opis funkcji').length > 10 }],
        ['Autor to 11 cyfr, nie nazwisko', (_, files) => ['class Samochod', 'static double Spalanie'].every((place) => /^\d{11}$/.test(field(header(files, place), 'autor')))],
        ['Program działa tak samo jak wcześniej', (c) => /^Fiat 1250\r?\n6\r?\n$/.test(c.run())],
      ]
    })(),
  }),
  cs({
    id: 'inf04-cs-testy', category: 'inf04-docs', level: 'ŚREDNI', title: 'Testy jednostkowe w MSTest',
    task: `Metoda Szyfr.Szyfruj(tekst, klucz) jest gotowa w pliku Szyfr.cs. Napisz dla niej testy w klasie SzyfrTests. Każdy przypadek to osobna publiczna metoda z atrybutem [TestMethod] i nazwą, która mówi, co sprawdza:
• zwykłe przesunięcie małym kluczem,
• zawijanie na końcu alfabetu,
• klucz ujemny,
• klucz większy niż 26,
• tekst ze spacją.
Dobre testy przechodzą dla poprawnej metody i wykrywają każdą z czterech zepsutych wersji.`,
    hint: 'Porównuj przez Assert.AreEqual(oczekiwana, otrzymana). Na egzaminie testy powstają w osobnym projekcie MSTest z odwołaniem do projektu konsolowego.',
    strongHint: 'Oczekiwane wartości policz ręcznie: „xyz” z kluczem 3 to „abc”, a „abc” z kluczem 29 to „def”.',
    support: [{ name: 'Szyfr.cs', content: GOOD }, { name: 'MSTest.cs', content: MSTEST, hidden: true }],
    runTests: 'SzyfrTests',
    code: `[TestClass]
public class SzyfrTests
{
    [TestMethod]
    public void Szyfruj_MalyKlucz_PrzesuwaLitery()
    {

    }
}
`,
    solution: `[TestClass]
public class SzyfrTests
{
    [TestMethod]
    public void Szyfruj_MalyKlucz_PrzesuwaLitery()
    {
        Assert.AreEqual("mqv", Szyfr.Szyfruj("kot", 2));
    }

    [TestMethod]
    public void Szyfruj_KoniecAlfabetu_ZawijaLitery()
    {
        Assert.AreEqual("abc", Szyfr.Szyfruj("xyz", 3));
    }

    [TestMethod]
    public void Szyfruj_UjemnyKlucz_PrzesuwaWstecz()
    {
        Assert.AreEqual("abc", Szyfr.Szyfruj("def", -3));
    }

    [TestMethod]
    public void Szyfruj_KluczWiekszyNiz26_DzialaJakReszta()
    {
        Assert.AreEqual("def", Szyfr.Szyfruj("abc", 29));
    }

    [TestMethod]
    public void Szyfruj_TekstZeSpacja_ZachowujeSpacje()
    {
        Assert.AreEqual("cd ef", Szyfr.Szyfruj("ab cd", 2));
    }
}
`,
    appChecks: [
      ['Co najmniej pięć metod z atrybutem [TestMethod]', (c, files) => c.tests('SzyfrTests').methods.length >= 5 && (files[0].content.match(/\[TestMethod\]/g) || []).length >= 5],
      ['Wszystkie testy przechodzą dla poprawnej metody', (c) => { const result = c.tests('SzyfrTests'); return result.methods.length > 1 && !result.failed.length || (result.failed.length ? `Nie przechodzi: ${result.failed.join(', ')}` : 'Dopisz pozostałe testy.') }],
      ['Wykrywają metodę, która nie przesuwa liter', detects(SZYFR('        return tekst;'))],
      ['Wykrywają błąd przy kluczu ujemnym', detects(loop("((znak - 'a' + Math.Abs(klucz)) % 26 + 26) % 26"))],
      ['Wykrywają błąd przy kluczu większym niż 26', detects(loop("klucz > 26 ? znak - 'a' : ((znak - 'a' + klucz) % 26 + 26) % 26"))],
      ['Wykrywają zgubione spacje', detects(loop("((znak - 'a' + klucz) % 26 + 26) % 26", ''))],
    ],
  }),
]

const EMPTY = `using System;

class Program
{
    static void Main()
    {

    }
}
`
export const examCs = {
  film: cs({
    id: 'inf04-egz-cs-film', category: 'inf04-exam', level: 'EGZAMIN', title: 'Aplikacja konsolowa: klasa Film',
    task: `Napisz klasę Film.
• Chronione pola: tytul (początkowo pusty napis) i liczbaWypozyczen (początkowo 0).
• UstawTytul(string tytul), PobierzTytul() i PobierzLiczbeWypozyczen().
• Wypozycz() zwiększa liczbę wypożyczeń o 1.
W Main utwórz film, wypisz wartości początkowe, ustaw tytuł wczytany z klawiatury i wypisz go, a potem wywołaj Wypozycz() i wypisz liczbę wypożyczeń przed wywołaniem i po nim. Komunikaty mają być zrozumiałe.`,
    hint: 'Metody Pobierz… zwracają wartość pola, a Ustaw… ją zmienia.', strongHint: 'Pola protected są widoczne w klasie i klasach potomnych, ale nie w Main.',
    code: EMPTY, solution: `using System;

class Film
{
    protected string tytul = "";
    protected int liczbaWypozyczen = 0;

    public void UstawTytul(string nowyTytul)
    {
        tytul = nowyTytul;
    }

    public string PobierzTytul()
    {
        return tytul;
    }

    public int PobierzLiczbeWypozyczen()
    {
        return liczbaWypozyczen;
    }

    public void Wypozycz()
    {
        liczbaWypozyczen++;
    }
}

class Program
{
    static void Main()
    {
        Film film = new Film();
        Console.WriteLine($"Tytuł początkowy: {film.PobierzTytul()}");
        Console.WriteLine($"Wypożyczenia początkowe: {film.PobierzLiczbeWypozyczen()}");
        Console.Write("Podaj tytuł: ");
        film.UstawTytul(Console.ReadLine());
        Console.WriteLine($"Nowy tytuł: {film.PobierzTytul()}");
        Console.WriteLine($"Wypożyczenia przed: {film.PobierzLiczbeWypozyczen()}");
        film.Wypozycz();
        Console.WriteLine($"Wypożyczenia po: {film.PobierzLiczbeWypozyczen()}");
    }
}
`,
    appChecks: [
      ['Pola klasy nie są publiczne', (c) => { for (const name of ['tytul', 'liczbaWypozyczen']) { const result = isPrivate(c, 'Film', name); if (result !== true) return result } return true }],
      ['Wartości początkowe: pusty napis i 0', (c) => { const film = c.make('Film'); return c.call(film, 'PobierzTytul') === '' && c.call(film, 'PobierzLiczbeWypozyczen') === 0 }],
      ['Tytuł ustawia się i odczytuje metodami', (c) => { const film = c.make('Film'); c.call(film, 'UstawTytul', 'Rejs'); return c.call(film, 'PobierzTytul') === 'Rejs' }],
      ['Wypozycz() zwiększa liczbę tylko w swoim obiekcie', (c) => { const [a, b] = [c.make('Film'), c.make('Film')]; c.call(a, 'Wypozycz'); c.call(a, 'Wypozycz'); return c.call(a, 'PobierzLiczbeWypozyczen') === 2 && c.call(b, 'PobierzLiczbeWypozyczen') === 0 }],
      ['Program wczytuje tytuł i wypisuje go', (c) => c.run('Dziady').includes('Dziady')],
      ['Program pokazuje liczbę wypożyczeń przed i po', (c) => (c.run('Dziady').match(/\d+/g) || []).slice(-2).join() === '0,1'],
    ],
  }),
  szyfr: cs({
    id: 'inf04-egz-cs-szyfr', category: 'inf04-exam', level: 'EGZAMIN', title: 'Aplikacja konsolowa: szyfr podstawieniowy',
    task: `Szyfr harcerski zamienia litery w parach z klucza: GA-DE-RY-PO-LU-KI. G zamienia się na A, a A na G; D na E i tak dalej. Litery spoza klucza i inne znaki zostają bez zmian. Wielkość liter jest zachowana. W klasie Program napisz publiczne metody statyczne:
• Szyfruj(string tekst, string klucz) działa dla dowolnego klucza z wielkich liter o parzystej długości.
• CzyPoprawny(string klucz) zwraca true, gdy klucz ma parzystą, niezerową długość i żadna litera się nie powtarza (bez względu na wielkość).
Program wczytuje tekst i wypisuje go zaszyfrowanego kluczem „GADERYPOLUKI”, a potem odszyfrowanego tą samą metodą.`,
    hint: 'Pozycja parzysta w kluczu zamienia się na następną, a nieparzysta na poprzednią.', strongHint: 'int i = klucz.IndexOf(char.ToUpper(znak)); gdy i >= 0, szukany znak to klucz[i % 2 == 0 ? i + 1 : i - 1].',
    code: EMPTY, solution: `using System;

class Program
{
    public static bool CzyPoprawny(string klucz)
    {
        string litery = klucz.ToUpper();
        if (litery.Length == 0 || litery.Length % 2 != 0)
        {
            return false;
        }
        for (int i = 0; i < litery.Length; i++)
        {
            if (litery.IndexOf(litery[i]) != i)
            {
                return false;
            }
        }
        return true;
    }

    public static string Szyfruj(string tekst, string klucz)
    {
        string wynik = "";
        foreach (char znak in tekst)
        {
            int pozycja = klucz.IndexOf(char.ToUpper(znak));
            if (pozycja == -1)
            {
                wynik += znak;
                continue;
            }
            char zamieniony = klucz[pozycja % 2 == 0 ? pozycja + 1 : pozycja - 1];
            wynik += char.IsLower(znak) ? char.ToLower(zamieniony) : zamieniony;
        }
        return wynik;
    }

    static void Main()
    {
        const string klucz = "GADERYPOLUKI";
        Console.Write("Podaj tekst: ");
        string tekst = Console.ReadLine();
        string zaszyfrowany = Szyfruj(tekst, klucz);
        Console.WriteLine($"Zaszyfrowany: {zaszyfrowany}");
        Console.WriteLine($"Odszyfrowany: {Szyfruj(zaszyfrowany, klucz)}");
    }
}
`,
    appChecks: [
      ['Litery z klucza zamieniają się w obie strony', (c) => c.call('Program', 'Szyfruj', 'GADERYPOLUKI', 'GADERYPOLUKI') === 'AGEDYROPULIK'],
      ['Inne znaki i wielkość liter zostają', (c) => c.call('Program', 'Szyfruj', 'Ala ma kota, 3 psy!', 'GADERYPOLUKI') === 'Gug mg iptg, 3 osr!'],
      ['Drugie szyfrowanie odtwarza tekst', (c) => { const text = 'Zbiórka o 8.00 przy rzece'; const coded = c.call('Program', 'Szyfruj', text, 'GADERYPOLUKI'); return coded !== text && c.call('Program', 'Szyfruj', coded, 'GADERYPOLUKI') === text }],
      ['Działa z innym kluczem', (c) => c.call('Program', 'Szyfruj', 'kot', 'KOTE') === 'oke'],
      ['CzyPoprawny() sprawdza długość i powtórzenia', (c) => ['GADERYPOLUKI', 'ABC', '', 'ABAC', 'aA', 'xy'].map((key) => c.call('Program', 'CzyPoprawny', key)).join() === 'true,false,false,false,false,true'],
      ['Program wypisuje tekst zaszyfrowany i odszyfrowany', (c) => { const text = c.run('kogut'); return text.includes('ipalt') && text.includes('kogut') }],
    ],
  }),
  sito: cs({
    id: 'inf04-egz-cs-sito', category: 'inf04-exam', level: 'EGZAMIN', title: 'Aplikacja konsolowa: sito Eratostenesa',
    task: `Napisz program, który sitem Eratostenesa wyznacza liczby pierwsze z przedziału od 2 do n. W klasie Program napisz publiczne metody statyczne:
• UtworzTablice(int n) zwraca bool[] z n + 1 wartościami true.
• Sito(bool[] tablica) ustawia false pod indeksami 0, 1 i liczb złożonych. Wykreślanie kończy się na pierwiastku z n.
Program wczytuje n. Gdy n jest mniejsze niż 2, wypisuje „Liczba musi być większa od 1”; w przeciwnym razie wypisuje liczby pierwsze oddzielone przecinkami i spacją, a w następnym wierszu „Ilość: …”.`,
    hint: 'Zewnętrzna pętla przechodzi po i, dopóki i * i jest mniejsze od długości tablicy. Wewnętrzna wykreśla wielokrotności i.', strongHint: 'for (int j = i * i; j < tablica.Length; j += i) tablica[j] = false;',
    code: EMPTY, solution: `using System;
using System.Collections.Generic;

class Program
{
    public static bool[] UtworzTablice(int n)
    {
        bool[] tablica = new bool[n + 1];
        for (int i = 0; i < tablica.Length; i++)
        {
            tablica[i] = true;
        }
        return tablica;
    }

    public static void Sito(bool[] tablica)
    {
        tablica[0] = false;
        tablica[1] = false;
        for (int i = 2; i * i < tablica.Length; i++)
        {
            if (tablica[i])
            {
                for (int wielokrotnosc = i * i; wielokrotnosc < tablica.Length; wielokrotnosc += i)
                {
                    tablica[wielokrotnosc] = false;
                }
            }
        }
    }

    static void Main()
    {
        Console.Write("Podaj n: ");
        int n = int.Parse(Console.ReadLine());
        if (n < 2)
        {
            Console.WriteLine("Liczba musi być większa od 1");
            return;
        }
        bool[] tablica = UtworzTablice(n);
        Sito(tablica);
        List<int> liczby = new List<int>();
        for (int i = 0; i < tablica.Length; i++)
        {
            if (tablica[i])
            {
                liczby.Add(i);
            }
        }
        Console.WriteLine(string.Join(", ", liczby));
        Console.WriteLine($"Ilość: {liczby.Count}");
    }
}
`,
    appChecks: (() => {
      const sieve = (c, n) => { const table = c.raw('Program', 'UtworzTablice', n); c.raw('Program', 'Sito', table); return table.a }
      return [
        ['UtworzTablice(n) zwraca n + 1 wartości true', (c) => c.call('Program', 'UtworzTablice', 5).join() === Array(6).fill(true).join()],
        ['Sito() zostawia tylko liczby pierwsze', (c) => sieve(c, 30).flatMap((left, index) => left ? [index] : []).join() === '2,3,5,7,11,13,17,19,23,29'],
        ['Kwadraty liczb pierwszych są wykreślone', (c) => [4, 9, 25, 49].every((n) => sieve(c, n)[n] === false)],
        ['Działa dla n = 2', (c) => sieve(c, 2).join() === 'false,false,true'],
        ['Program wypisuje liczby i ich ilość', (c) => { const text = c.run('30'); return text.includes('2, 3, 5, 7, 11, 13, 17, 19, 23, 29') && /Ilość:\s*10/.test(text) }],
        ['Program odrzuca n mniejsze niż 2', (c) => c.run('1').includes('Liczba musi być większa od 1') && !c.run('2').includes('Liczba musi')],
      ]
    })(),
  }),
}
