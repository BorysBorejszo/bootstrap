// Lekcje wspólne dla wszystkich kursów: przebieg egzaminu oraz technologie, które mogą pojawić się w arkuszu.
const CATEGORY = 'inf04-lessons'
const lesson = (item) => ({ category: CATEGORY, level: 'INF.04', ...item })
const article = (item) => lesson({ workspace: 'article', code: '—', explanation: item.goal, ...item })
const python = (item) => lesson({ workspace: 'python', kind: 'python', main: 'przyklad.py', run: 'file', ...item })

const start = [
  article({
    id: 'inf04-lekcja-egzamin', title: 'Jak wygląda egzamin',
    goal: 'Poznaj obie części egzaminu INF.04, progi zaliczenia i typowy skład arkusza.',
    hint: 'Nie wybierasz rodzaju aplikacji. Przygotuj się na wariant mobilny, desktopowy i webowy.',
    sections: [
      { title: 'Dwie części', table: [['', 'Część pisemna', 'Część praktyczna'], ['Zadania', '40 pytań, 4 odpowiedzi, jedna poprawna', 'jeden arkusz wykonywany na komputerze'], ['Czas', '60 minut', '180 minut'], ['Próg zaliczenia', '50%, czyli 20 punktów', '75%']] },
      { title: 'Z czego składa się arkusz praktyczny', text: 'W zestawieniu 21 arkuszy z lat 2021–2026 aplikacja konsolowa była zawsze. Drugą częścią była aplikacja mobilna (11 razy), desktopowa (6) albo webowa (4). W pięciu arkuszach trzeba było też napisać testy jednostkowe.', list: ['Część I: aplikacja konsolowa — klasa, algorytm lub szyfr, w C++, C#, Javie albo Pythonie.', 'Część II: aplikacja z interfejsem — rodzaj narzuca arkusz.', 'Część III: dokumentacja — komentarze, zrzuty ekranu, czasem testy.'] },
      { title: 'Skąd pytania w części pisemnej', text: 'CKE losuje je z własnej bazy, której nie publikuje. Żadna baza w internecie nie jest więc kompletną listą pytań egzaminacyjnych. W tej aplikacji są pytania własne oraz zebrane z otwartych zbiorów. Bazę wybierasz przed próbnym egzaminem.' },
      { title: 'Co ocenia egzaminator', list: ['Czytelny kod: wcięcia, znaczące nazwy, właściwe typy danych.', 'Działanie programu zgodne z opisem i zrozumiałe komunikaty.', 'Wygląd i zachowanie aplikacji okienkowej, mobilnej lub webowej.', 'Komplet dokumentacji i poprawnie spakowane pliki.'] },
      { title: 'Jak korzystać z tej ścieżki', list: ['Przerób lekcje, a potem zadania z konsoli.', 'Zrób zadania webowe, desktopowe i mobilne — wszystkie trzy rodzaje.', 'Ćwicz teorię, aż w każdym zestawie masz co najmniej 80%.', 'Na koniec rozwiąż próbne egzaminy z włączonym czasem.'] },
      { title: 'Źródła', links: [['Centralna Komisja Egzaminacyjna: egzamin zawodowy', 'https://cke.gov.pl/egzamin-zawodowy/'], ['Arkusze i zasady oceniania', 'https://arkusze.pl/'], ['Ponad 1000 pytań INF.04 w serwisie zawodowe.edu.pl', 'https://zawodowe.edu.pl/technik-programista/INF.04/']] },
    ],
  }),
]

const consolePython = [
  python({
    id: 'inf04-lekcja-konsola', title: 'Program konsolowy w Pythonie',
    goal: 'Wczytaj dane, podziel program na funkcje i wypisz czytelny wynik.',
    explanation: 'Funkcja input() zawsze zwraca napis, więc liczbę trzeba zamienić przez int() albo float(). Każde zadanie programu zapisuj w osobnej funkcji: wczytywanie, obliczenia i wypisywanie. Napisy z wartościami buduje f-string, np. f"Suma: {suma}". Na egzaminie komunikaty muszą mówić użytkownikowi, co wpisać i co oznacza wynik.',
    hint: 'Dopisz funkcję najmniejsza(liczby), która znajduje minimum pętlą, bez min().',
    code: `def wczytaj_liczby(ile):
    liczby = []
    for numer in range(1, ile + 1):
        liczby.append(int(input(f"Liczba {numer} z {ile}: ")))
    return liczby


def suma_parzystych(liczby):
    suma = 0
    for liczba in liczby:
        if liczba % 2 == 0:
            suma += liczba
    return suma


# Na egzaminie wpisz: liczby = wczytaj_liczby(5)
liczby = [4, 7, 10, 3, 6]
print("Liczby:", *liczby)
print(f"Suma parzystych: {suma_parzystych(liczby)}")
print(f"Średnia: {sum(liczby) / len(liczby):.2f}")
`,
  }),
  python({
    id: 'inf04-lekcja-klasa', title: 'Klasa z polem statycznym',
    goal: 'Zapisz klasę z licznikiem obiektów, chronionymi polami i metodami.',
    explanation: 'Pole zapisane bezpośrednio w klasie jest wspólne dla wszystkich obiektów, więc nadaje się na licznik. Zmieniaj je przez nazwę klasy: Pojazd._liczba. Pola obiektu powstają w konstruktorze przez self. Python nie blokuje dostępu do pól, ale podkreślenie na początku nazwy oznacza pole chronione i tego oczekuje egzaminator.',
    hint: 'Utwórz trzeci pojazd i sprawdź licznik. Potem dodaj klasę Rower, która dziedziczy po Pojazd.',
    code: `class Pojazd:
    _liczba = 0

    def __init__(self, nazwa):
        self._nazwa = nazwa
        self._przebieg = 0
        Pojazd._liczba += 1

    def jedz(self, kilometry):
        if kilometry > 0:
            self._przebieg += kilometry

    def opis(self):
        return f"{self._nazwa}: {self._przebieg} km"

    @staticmethod
    def liczba_pojazdow():
        return Pojazd._liczba


auto = Pojazd("Auto")
autobus = Pojazd("Autobus")
auto.jedz(120)
print(auto.opis())
print(autobus.opis())
print("Liczba pojazdów:", Pojazd.liczba_pojazdow())
`,
  }),
]

const consoleCs = [
  lesson({
    id: 'inf04-lekcja-cs-konsola', workspace: 'csharp', title: 'Program konsolowy w C#',
    goal: 'Wczytaj dane, podziel program na metody i wypisz czytelny wynik.',
    explanation: 'Program zaczyna działanie w metodzie Main. Console.ReadLine() zwraca napis, a liczbę daje int.Parse albo bezpieczniejsze int.TryParse, które zwraca false dla błędnych danych. Metody wywoływane bez obiektu muszą być statyczne. Napis z wartościami buduje się przez $"Suma: {suma}".',
    hint: 'Uruchom program i wpisz dane w konsoli. Potem dopisz metodę, która zwraca największą liczbę.',
    code: `using System;

class Program
{
    static int WczytajLiczbe(string komunikat)
    {
        int liczba;
        Console.Write(komunikat);
        while (!int.TryParse(Console.ReadLine(), out liczba))
        {
            Console.Write("To nie jest liczba całkowita. Spróbuj ponownie: ");
        }
        return liczba;
    }

    static double Srednia(int[] liczby)
    {
        double suma = 0;
        foreach (int liczba in liczby)
        {
            suma += liczba;
        }
        return suma / liczby.Length;
    }

    static void Main()
    {
        int[] liczby = new int[3];
        for (int i = 0; i < liczby.Length; i++)
        {
            liczby[i] = WczytajLiczbe($"Liczba {i + 1}: ");
        }
        Console.WriteLine($"Średnia: {Srednia(liczby):F2}");
    }
}
`,
  }),
  lesson({
    id: 'inf04-lekcja-cs-klasa', workspace: 'csharp', title: 'Klasa z polem statycznym',
    goal: 'Zapisz klasę z licznikiem obiektów, prywatnymi polami i metodami.',
    explanation: 'Pole static należy do klasy, więc wszystkie obiekty widzą tę samą wartość. Pola private są dostępne tylko w klasie, a protected także w klasach potomnych. Z zewnątrz korzysta się z metod albo właściwości. Klasa potomna wywołuje konstruktor rodzica przez base(...), a metodę virtual zmienia przez override.',
    hint: 'Dodaj drugą klasę potomną i utwórz jej obiekt w Main.',
    code: `using System;

class Pojazd
{
    private static int liczba = 0;
    protected string nazwa;
    private int przebieg = 0;

    public static int Liczba => liczba;

    public Pojazd(string nazwa)
    {
        this.nazwa = nazwa;
        liczba++;
    }

    public void Jedz(int kilometry)
    {
        if (kilometry > 0)
        {
            przebieg += kilometry;
        }
    }

    public virtual string Opis()
    {
        return $"{nazwa}: {przebieg} km";
    }
}

class Rower : Pojazd
{
    public Rower() : base("Rower") { }

    public override string Opis()
    {
        return base.Opis() + " (bez silnika)";
    }
}

class Program
{
    static void Main()
    {
        Pojazd auto = new Pojazd("Auto");
        Pojazd rower = new Rower();
        auto.Jedz(120);
        rower.Jedz(15);
        Console.WriteLine(auto.Opis());
        Console.WriteLine(rower.Opis());
        Console.WriteLine($"Liczba pojazdów: {Pojazd.Liczba}");
    }
}
`,
  }),
]

const apps = [
  lesson({
    id: 'inf04-lekcja-react', workspace: 'react', title: 'React: stan i zdarzenia',
    goal: 'Zbuduj komponent, który zapamiętuje dane i reaguje na kliknięcia.',
    explanation: 'Arkusz webowy wymaga jednego komponentu. Dane, które zmieniają ekran, trzymaj w useState: const [wartosc, ustawWartosc] = useState(0). Nie zmieniaj ich bezpośrednio — wywołaj funkcję ustawiającą, a React narysuje komponent od nowa. Atrybut class zapisuje się jako className, a for jako htmlFor. Wygląd nadają klasy Bootstrapa, np. btn btn-success.',
    hint: 'Dodaj przycisk „Zeruj”. Pamiętaj, że onClick przyjmuje funkcję, a nie jej wynik.',
    code: `import { useState } from 'react'

export default function App() {
  const [polubienia, ustawPolubienia] = useState(0)
  const [widoczne, ustawWidoczne] = useState(true)

  return (
    <main className="container py-3">
      <h1>Galeria</h1>
      <div className="form-check form-switch">
        <input id="pokaz" type="checkbox" className="form-check-input" checked={widoczne} onChange={(event) => ustawWidoczne(event.target.checked)} />
        <label htmlFor="pokaz" className="form-check-label">Pokaż zdjęcie</label>
      </div>
      {widoczne && <img src="/inf04/zwierze3.svg" alt="Lis" className="rounded my-3 d-block" width="240" />}
      <button type="button" className="btn btn-success" onClick={() => ustawPolubienia(polubienia + 1)}>Lubię to: {polubienia}</button>
    </main>
  )
}
`,
  }),
  lesson({
    id: 'inf04-lekcja-react-formularz', workspace: 'react', title: 'React: lista i formularz',
    goal: 'Wyświetl tablicę przez map i dodawaj elementy z formularza.',
    explanation: 'Metoda map zamienia każdy element tablicy na znacznik, a key pozwala Reactowi je rozróżnić. Pole formularza jest kontrolowane: value czyta stan, a onChange go zmienia. Zatwierdzenie obsługuje onSubmit na elemencie form; event.preventDefault() zatrzymuje przeładowanie strony. Nową tablicę tworzy zapis [...zadania, nowe].',
    hint: 'Dodaj przy każdym elemencie przycisk „Usuń”, który korzysta z filter.',
    code: `import { useState } from 'react'

export default function App() {
  const [zadania, ustawZadania] = useState([{ id: 1, nazwa: "Powtórzyć szyfr Cezara" }])
  const [nazwa, ustawNazwe] = useState("")

  const dodaj = (event) => {
    event.preventDefault()
    if (!nazwa.trim()) return
    ustawZadania([...zadania, { id: Date.now(), nazwa }])
    ustawNazwe("")
    console.log("Dodano:", nazwa)
  }

  return (
    <main className="container py-3">
      <form onSubmit={dodaj} className="mb-3">
        <label htmlFor="nazwa" className="form-label">Nowe zadanie</label>
        <input id="nazwa" type="text" className="form-control mb-2" value={nazwa} onChange={(event) => ustawNazwe(event.target.value)} />
        <button type="submit" className="btn btn-primary">Dodaj</button>
      </form>
      <ul className="list-group">
        {zadania.map((zadanie) => <li key={zadanie.id} className="list-group-item">{zadanie.nazwa}</li>)}
      </ul>
    </main>
  )
}
`,
  }),
  lesson({
    id: 'inf04-lekcja-csharp', workspace: 'csharp', title: 'C# w pigułce',
    goal: 'Poznaj składnię C# potrzebną w aplikacjach desktopowych i mobilnych.',
    explanation: 'Aplikacje WPF i .NET MAUI obsługuje się w C#. Każda zmienna ma typ: int, double, bool, string. Instrukcje kończy średnik, a bloki obejmują klamry. Operator warunkowy a ? b : c wybiera jedną z dwóch wartości. int.TryParse sprawdza, czy napis jest liczbą, i zapisuje ją do zmiennej po słowie out.',
    hint: 'Zmień dane w tablicy i dopisz metodę, która zwraca liczbę elementów parzystych.',
    code: `using System;
using System.Collections.Generic;

class Program
{
    static string Ocena(int punkty)
    {
        return punkty >= 75 ? "zdany" : "niezdany";
    }

    static void Main()
    {
        List<int> wyniki = new List<int> { 60, 75, 92 };
        wyniki.Add(48);
        foreach (int wynik in wyniki)
        {
            Console.WriteLine($"{wynik} punktów: {Ocena(wynik)}");
        }

        string wpisane = "12a";
        if (int.TryParse(wpisane, out int liczba))
        {
            Console.WriteLine($"Liczba: {liczba}");
        }
        else
        {
            Console.WriteLine($"„{wpisane}” to nie liczba");
        }

        Random losowe = new Random();
        Console.WriteLine($"Rzut kostką: {losowe.Next(1, 7)}");
    }
}
`,
  }),
  lesson({
    id: 'inf04-lekcja-wpf', workspace: 'wpf', title: 'WPF: okno i zdarzenia',
    goal: 'Połącz układ okna w XAML z metodami w C#.',
    explanation: 'Plik XAML opisuje kontrolki, a plik .xaml.cs ich zachowanie. x:Name nadaje kontrolce nazwę widoczną w C#, a Click wskazuje metodę. Tekst pola jest w Text, tekst przycisku w Content. CheckBox i RadioButton mają IsChecked, Slider — Value, a ComboBox — SelectedItem. Komunikat pokazuje MessageBox.Show.',
    hint: 'Uruchom aplikację zielonym przyciskiem. Potem dodaj CheckBox, który włącza wielkie litery.',
    code: `<Window x:Class="WpfCourse.MainWindow"
        xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        Title="Powitanie" Width="420" Height="260" Background="Honeydew">
    <StackPanel Margin="20">
        <Label Content="Imię" />
        <TextBox x:Name="Imie" />
        <Label Content="Rozmiar napisu" />
        <Slider x:Name="Rozmiar" Minimum="12" Maximum="40" Value="18" />
        <Button Content="Przywitaj" Width="120" Margin="0,10" Click="Przywitaj_Click" />
        <TextBlock x:Name="Powitanie" />
    </StackPanel>
</Window>
`,
    codeBehind: `using System;
using System.Windows;
using System.Windows.Controls;

namespace WpfCourse;

public partial class MainWindow : Window
{
    public MainWindow()
    {
        InitializeComponent();
    }

    private void Przywitaj_Click(object sender, RoutedEventArgs e)
    {
        if (string.IsNullOrWhiteSpace(Imie.Text))
        {
            MessageBox.Show("Wpisz imię");
            return;
        }
        Powitanie.Text = $"Cześć, {Imie.Text}!";
        Powitanie.FontSize = Rozmiar.Value;
    }
}
`,
  }),
  lesson({
    id: 'inf04-lekcja-maui', workspace: 'maui', title: 'Aplikacja mobilna: pierwszy ekran',
    goal: 'Zbuduj ekran .NET MAUI i obsłuż przycisk.',
    explanation: 'Ekran to ContentPage z jednym elementem w środku, zwykle VerticalStackLayout. Spacing ustala odstęp między kontrolkami, a Padding margines wewnętrzny. Label i Button mają tekst w Text, a pole Entry ma też Placeholder. Kliknięcie zgłasza Clicked. W porównaniu z WPF zmieniają się nazwy: Entry zamiast TextBox, Clicked zamiast Click, TextColor i BackgroundColor zamiast Foreground i Background.',
    hint: 'Dodaj drugi przycisk, który zeruje licznik i czyści pole.',
    code: `<?xml version="1.0" encoding="utf-8" ?>
<ContentPage xmlns="http://schemas.microsoft.com/dotnet/2021/maui"
             xmlns:x="http://schemas.microsoft.com/winfx/2009/xaml"
             x:Class="AplikacjaMobilna.MainPage"
             Title="Licznik wody">
    <VerticalStackLayout Padding="24" Spacing="16">
        <Label Text="Ile szklanek wody dziś wypijesz?" FontSize="18" />
        <Entry x:Name="Cel" Placeholder="np. 8" Keyboard="Numeric" />
        <Button Text="Wypita szklanka" Clicked="Wypita_Clicked" />
        <Label x:Name="Stan" Text="Wypito: 0" FontSize="24" HorizontalOptions="Center" />
    </VerticalStackLayout>
</ContentPage>
`,
    codeBehind: `namespace AplikacjaMobilna;

public partial class MainPage : ContentPage
{
    private int wypite = 0;

    public MainPage()
    {
        InitializeComponent();
    }

    private async void Wypita_Clicked(object sender, EventArgs e)
    {
        wypite++;
        Stan.Text = $"Wypito: {wypite}";
        if (int.TryParse(Cel.Text, out int cel) && wypite == cel)
        {
            await DisplayAlert("Brawo", "Cel na dziś osiągnięty", "OK");
        }
    }
}
`,
  }),
  lesson({
    id: 'inf04-lekcja-maui-kontrolki', workspace: 'maui', title: 'Aplikacja mobilna: obraz, przełącznik, lista',
    goal: 'Użyj kontrolek, które najczęściej pojawiają się w arkuszach mobilnych.',
    explanation: 'Switch zgłasza Toggled, a stan przekazuje w e.Value. Slider zgłasza ValueChanged z liczbą w e.NewValue. Zdjęcie ustawia się przez Source z nazwą pliku. Image nie ma zdarzenia Clicked, dlatego dotknięcie obsługuje TapGestureRecognizer. ListView pokazuje kolekcję z ItemsSource; ObservableCollection sama odświeża listę po dodaniu elementu.',
    hint: 'Dotknij kota i przesuń suwak. Potem dodaj przycisk, który zmienia zdjęcie na kot2.jpg.',
    code: `<?xml version="1.0" encoding="utf-8" ?>
<ContentPage xmlns="http://schemas.microsoft.com/dotnet/2021/maui"
             xmlns:x="http://schemas.microsoft.com/winfx/2009/xaml"
             x:Class="AplikacjaMobilna.MainPage"
             Title="Mój kot" BackgroundColor="Honeydew">
    <VerticalStackLayout Padding="20" Spacing="12">
        <Image x:Name="Kot" Source="kot1.jpg" HeightRequest="140">
            <Image.GestureRecognizers>
                <TapGestureRecognizer Tapped="Kot_Tapped" />
            </Image.GestureRecognizers>
        </Image>
        <HorizontalStackLayout Spacing="10">
            <Switch x:Name="Tlo" Toggled="Tlo_Toggled" />
            <Label Text="Ciemniejsze tło" VerticalOptions="Center" />
        </HorizontalStackLayout>
        <Label x:Name="OpisWagi" Text="Waga: 4 kg" />
        <Slider x:Name="Waga" Maximum="10" Minimum="1" Value="4" ValueChanged="Waga_ValueChanged" />
        <ListView x:Name="Dziennik" />
    </VerticalStackLayout>
</ContentPage>
`,
    codeBehind: `using System.Collections.ObjectModel;

namespace AplikacjaMobilna;

public partial class MainPage : ContentPage
{
    private readonly ObservableCollection<string> wpisy = new ObservableCollection<string> { "Śniadanie" };

    public MainPage()
    {
        InitializeComponent();
        Dziennik.ItemsSource = wpisy;
    }

    private void Kot_Tapped(object sender, TappedEventArgs e)
    {
        wpisy.Add($"Głaskanie nr {wpisy.Count}");
    }

    private void Tlo_Toggled(object sender, ToggledEventArgs e)
    {
        BackgroundColor = e.Value ? Colors.DarkSeaGreen : Colors.Honeydew;
    }

    private void Waga_ValueChanged(object sender, ValueChangedEventArgs e)
    {
        OpisWagi.Text = $"Waga: {(int)e.NewValue} kg";
    }
}
`,
  }),
]

const finish = [
  python({
    id: 'inf04-lekcja-testy', title: 'Testy jednostkowe',
    goal: 'Napisz testy, które sprawdzają jedną rzecz i mają mówiące nazwy.',
    explanation: 'Każdy przypadek to osobna metoda, której nazwa zaczyna się od test_ i opisuje sprawdzane zachowanie. assertEqual porównuje wynik z wartością policzoną ręcznie, a assertRaises sprawdza wyjątek. Testuj zwykły przypadek, granice zakresu i nietypowe dane. Na egzaminie testy umieszcza się w osobnym pliku; w C# służy do tego projekt MSTest z atrybutami [TestClass] i [TestMethod].',
    hint: 'Zmień w rabat() >= na > i uruchom plik. Który test wykryje błąd?',
    code: `import unittest


def rabat(kwota):
    """Od 100 zł przysługuje 10% rabatu."""
    if kwota < 0:
        raise ValueError("Kwota nie może być ujemna")
    if kwota >= 100:
        return kwota * 0.9
    return kwota


class TestRabatu(unittest.TestCase):
    def test_ponizej_progu_bez_rabatu(self):
        self.assertEqual(rabat(99), 99)

    def test_rabat_od_dokladnie_100_zl(self):
        self.assertAlmostEqual(rabat(100), 90)

    def test_zero_jest_poprawne(self):
        self.assertEqual(rabat(0), 0)

    def test_ujemna_kwota_zglasza_wyjatek(self):
        with self.assertRaises(ValueError):
            rabat(-1)


if __name__ == "__main__":
    print("Wynik testów:")
    unittest.main()
`,
  }),
  article({
    id: 'inf04-lekcja-dokumentacja', title: 'Dokumentacja i oddanie pracy',
    goal: 'Przygotuj komentarze, zrzuty ekranu i pliki tak, żeby nie stracić łatwych punktów.',
    hint: 'Zostaw na dokumentację co najmniej 15 minut. Zrzuty rób od razu, gdy część programu działa.',
    sections: [
      { title: 'Komentarz nagłówkowy', text: 'Arkusz podaje wzór komentarza nad klasą albo funkcją. Najczęściej wygląda tak:', code: '/*\nnazwa funkcji: Szyfruj\nopis funkcji: Przesuwa małe litery o klucz.\nparametry: tekst - tekst jawny, klucz - przesunięcie\nzwracany typ i opis: string - zaszyfrowany tekst\nautor: 00000000000\n*/', after: 'Jako autora wpisuje się numer zdającego, a nie nazwisko. Gdy funkcja nie ma parametrów albo nic nie zwraca, wpisz „brak”.' },
      { title: 'Zrzuty ekranu', list: ['Pokaż działający program, a nie sam kod.', 'Na zrzucie powinno być widać środowisko programistyczne i pasek zadań z godziną.', 'Użyj nazw z arkusza, np. konsola1, desktop1, web1, test1.', 'Zrób osobny zrzut dla każdego stanu opisanego w zadaniu.'] },
      { title: 'Plik z opisem środowiska', text: 'Arkusz zwykle wymaga dokumentu o nazwie egzamin z informacjami o użytych narzędziach:', list: ['system operacyjny,', 'środowiska programistyczne,', 'języki programowania,', 'emulator lub telefon, jeśli powstała aplikacja mobilna.'] },
      { title: 'Przed zakończeniem', list: ['Folder nazwany numerem zdającego zawiera podfoldery z arkusza, np. konsolowa, mobilna, dokumentacja.', 'Cały projekt jest spakowany, a pliki z kodem leżą też poza archiwum, jeśli arkusz tego wymaga.', 'Archiwum się otwiera i zawiera aktualną wersję.', 'W kodzie nie ma nieużywanych fragmentów ani nazw typu a, x1, test2.'] },
      { title: 'Przećwicz na prawdziwych narzędziach', text: 'Ta aplikacja sprawdza kod i pokazuje działanie programu, ale nie zastąpi pracy w środowisku egzaminacyjnym. Przed egzaminem kilka razy:', list: ['utwórz od zera projekt konsolowy, WPF, .NET MAUI (lub Android Studio) i React,', 'uruchom aplikację mobilną w emulatorze i dodaj do niej pliki graficzne,', 'zrób zrzuty ekranu i spakuj projekt,', 'zmierz czas całej pracy.'] },
    ],
  }),
  article({
    id: 'inf04-lekcja-algorytmy', title: 'Teoria: algorytmy i struktury danych',
    goal: 'Powtórz algorytmy, złożoność i systemy liczbowe na część pisemną.',
    hint: 'Naucz się rozpoznawać algorytm po opisie słownym i po kodzie.',
    sections: [
      { title: 'Algorytmy, które wracają w arkuszach', table: [['Algorytm', 'Na czym polega', 'Złożoność'], ['Wyszukiwanie liniowe', 'sprawdza elementy po kolei; wartownik usuwa jeden warunek pętli', 'O(n)'], ['Wyszukiwanie binarne', 'dzieli posortowany zbiór na pół', 'O(log n)'], ['Sortowanie bąbelkowe', 'zamienia sąsiednie elementy', 'O(n²)'], ['Sortowanie przez wybieranie', 'wstawia najmniejszy lub największy na właściwe miejsce', 'O(n²)'], ['Sortowanie szybkie', 'dzieli zbiór względem elementu osiowego', 'średnio O(n log n)'], ['Algorytm Euklidesa', 'powtarza a % b, aż reszta wyniesie 0', 'O(log n)'], ['Sito Eratostenesa', 'wykreśla wielokrotności kolejnych liczb', 'O(n log log n)']] },
      { title: 'Struktury danych', list: ['Tablica: elementy jednego typu pod kolejnymi indeksami.', 'Stos: ostatni wchodzi, pierwszy wychodzi (LIFO).', 'Kolejka: pierwszy wchodzi, pierwszy wychodzi (FIFO).', 'Lista jednokierunkowa: każdy element wskazuje następny.', 'Słownik (mapa): pary klucz–wartość.'] },
      { title: 'Systemy liczbowe', text: 'Każda pozycja w liczbie szesnastkowej jest warta 16 razy więcej niż sąsiednia po prawej. Litery A–F oznaczają 10–15. Kolor #3C80FF to trzy liczby: 3C = 60, 80 = 128, FF = 255.' },
      { title: 'Schemat blokowy', list: ['Owal: początek i koniec.', 'Równoległobok: wejście lub wyjście danych.', 'Prostokąt: operacja.', 'Romb: warunek z dwoma wyjściami.'] },
    ],
  }),
  article({
    id: 'inf04-lekcja-projekt', title: 'Teoria: obiekty, projekt i testy',
    goal: 'Uporządkuj pojęcia z programowania obiektowego, cyklu życia aplikacji i testowania.',
    hint: 'Przy każdym pojęciu podaj sobie własny przykład.',
    sections: [
      { title: 'Programowanie obiektowe', table: [['Pojęcie', 'Znaczenie'], ['Hermetyzacja', 'ukrycie pól i dostęp przez metody'], ['Dziedziczenie', 'klasa potomna przejmuje pola i metody'], ['Polimorfizm', 'to samo wywołanie działa inaczej dla różnych klas'], ['Abstrakcja', 'opis wspólnych cech bez szczegółów'], ['Przeciążanie', 'ta sama nazwa metody, inne parametry'], ['Nadpisywanie', 'nowa wersja metody odziedziczonej']] },
      { title: 'Dostęp do składowych', list: ['public: z każdego miejsca.', 'protected: z klasy i klas potomnych.', 'private: tylko z tej klasy.', 'static: należy do klasy, a nie do obiektu.'] },
      { title: 'Modele tworzenia oprogramowania', list: ['Kaskadowy: etapy po kolei, bez powrotów.', 'Spiralny: cykle z analizą ryzyka.', 'Przyrostowy: kolejne działające fragmenty.', 'Scrum: sprinty, Product Owner, Scrum Master i zespół.'] },
      { title: 'Rodzaje testów', list: ['Jednostkowe: pojedyncza metoda.', 'Integracyjne: współpraca modułów.', 'Systemowe: cała aplikacja.', 'Akceptacyjne: ocena klienta.', 'Regresji: czy zmiana nie zepsuła starych funkcji.', 'Wydajnościowe: zachowanie pod obciążeniem.'] },
      { title: 'Wzorce', list: ['MVC: model, widok, kontroler.', 'Singleton: jeden egzemplarz klasy.', 'Obserwator: powiadamianie o zmianach.', 'Fabryka: tworzenie obiektów w jednym miejscu.'] },
    ],
  }),
]

export const inf04Lessons = (language) => [...start, ...(language === 'csharp' ? consoleCs : consolePython), ...apps.filter((item) => language !== 'csharp' || item.id !== 'inf04-lekcja-csharp'), ...finish]
