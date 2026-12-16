// Zadania WPF: szukanie błędów i projekt w krokach. Warunki obsługują uruchomione okno tak jak użytkownik.
import { CS, START, xaml } from '../inf04/desktop.js'
import { change, projectSteps } from '../steps.js'

const WPF = ['System.Windows', 'System.Windows.Controls']
const LINQ = ['System.Collections.Generic', 'System.Linq', ...WPF]
const has = (app, key, text) => app.text(key).toLowerCase().includes(text.toLowerCase())

const TEMPERATURE = {
  xaml: xaml('Title="Temperatura" Width="380" Height="260"', `<StackPanel Margin="16">
    <TextBlock Text="Stopnie Celsjusza" />
    <TextBox x:Name="Celsjusz" Margin="0,4,0,8" />
    <Button Content="Przelicz" Click="Przelicz_Click" />
    <TextBlock x:Name="Wynik" FontSize="22" Margin="0,12,0,0" />
</StackPanel>`),
  cs: CS(WPF, `${START}

private void Przelicz_Click(object sender, RoutedEventArgs e)
{
    int c = int.Parse(Celsjusz.Text);
    double f = c * (9 / 5) + 32;
    Wynik.Text = f.ToString("0.0") + " °F";
}`),
}
const TASKS = {
  xaml: xaml('Title="Zadania" Width="380" Height="340"', `<StackPanel Margin="16">
    <TextBox x:Name="Tekst" Margin="0,0,0,8" />
    <Button Content="Dodaj" Click="Dodaj_Click" />
    <ListBox x:Name="Lista" Height="120" Margin="0,8" />
    <Button Content="Usuń" Click="Usun_Click" />
    <TextBlock x:Name="Licznik" Text="Zadań: 0" Margin="0,8,0,0" />
</StackPanel>`),
  cs: CS(WPF, `${START}

private void Dodaj_Click(object sender, RoutedEventArgs e)
{
    Licznik.Text = "Zadań: " + Lista.Items.Count;
    Lista.Items.Add(Tekst.Text);
    Tekst.Text = "";
}

private void Usun_Click(object sender, RoutedEventArgs e)
{
    Lista.Items.RemoveAt(Lista.SelectedIndex);
}`),
}
const SEARCH = {
  xaml: xaml('Title="Miasta" Width="380" Height="340"', `<StackPanel Margin="16">
    <TextBox x:Name="Szukaj" TextChanged="Szukaj_TextChanged" />
    <ListBox x:Name="Lista" Height="160" Margin="0,8" />
</StackPanel>`),
  cs: CS(['System.Collections.Generic', ...WPF], `private List<string> miasta = new List<string> { "Gdańsk", "Gdynia", "Lublin", "Łódź" };

public MainWindow()
{
    InitializeComponent();
    Lista.ItemsSource = miasta;
}

private void Szukaj_TextChanged(object sender, TextChangedEventArgs e)
{
    for (int i = 0; i < miasta.Count; i++)
    {
        if (!miasta[i].Contains(Szukaj.Text))
        {
            miasta.RemoveAt(i);
        }
    }
    Lista.ItemsSource = null;
    Lista.ItemsSource = miasta;
}`),
}
const LAYOUT = {
  xaml: xaml('Title="Logowanie" Width="420" Height="260"', `<Grid Margin="16">
    <Grid.RowDefinitions>
        <RowDefinition Height="Auto" />
        <RowDefinition Height="Auto" />
        <RowDefinition Height="Auto" />
    </Grid.RowDefinitions>
    <Grid.ColumnDefinitions>
        <ColumnDefinition Width="Auto" />
        <ColumnDefinition Width="*" />
    </Grid.ColumnDefinitions>
    <TextBlock Text="Login:" />
    <TextBox x:Name="Login" Grid.Column="1" />
    <TextBlock Text="Hasło:" />
    <PasswordBox x:Name="Haslo" Grid.Column="1" />
    <Button x:Name="Zaloguj" Content="Zaloguj" Grid.Row="2" Grid.Column="1" IsEnabled="False" Click="Zaloguj_Click" />
</Grid>`),
  cs: CS(WPF, `${START}

private void Zaloguj_Click(object sender, RoutedEventArgs e)
{
    MessageBox.Show("Witaj, " + Login);
}`),
}

const bug = (files, xamlChanges, csChanges) => ({ code: files.xaml, codeBehind: files.cs, solution: change(files.xaml, xamlChanges), solutionCode: change(files.cs, csChanges) })
const bugs = [
  {
    id: 'wpf-bug-temperature', level: 'ŁATWY', title: 'Przelicznik temperatury się myli',
    task: 'ZGŁOSZENIE: „Dla 100 stopni Celsjusza program pokazuje 132 °F, a powinno być 212 °F. Gdy wpiszę 36,6 albo zostawię puste pole, program się wyłącza”.\nPopraw metodę Przelicz_Click. Dla tekstu, który nie jest liczbą, pokaż „Podaj liczbę”.',
    hint: 'Sprawdź, ile wynosi 9 / 5, gdy obie liczby są całkowite. Wyjątek przy złym tekście zgłasza Parse.',
    strongHint: 'Napisz 9.0 / 5. Zamiast int.Parse użyj if (!double.TryParse(Celsjusz.Text, out double c)).',
    ...bug(TEMPERATURE, [], [['    int c = int.Parse(Celsjusz.Text);\n', '    if (!double.TryParse(Celsjusz.Text, out double c))\n        {\n            Wynik.Text = "Podaj liczbę";\n            return;\n        }\n'], ['(9 / 5)', '(9.0 / 5)']]),
    appChecks: [
      ['100 °C to 212 °F', (app) => has(app.write('Celsjusz', '100').click('Przelicz'), 'Wynik', '212')],
      ['Ułamki działają: 36,6 °C to 97,9 °F', (app) => /97[,.]9/.test(app.write('Celsjusz', '36,6').click('Przelicz').text('Wynik'))],
      ['Dla tekstu i pustego pola widać „Podaj liczbę”', (app) => has(app.write('Celsjusz', 'abc').click('Przelicz'), 'Wynik', 'Podaj liczbę') && has(app.write('Celsjusz', '').click('Przelicz'), 'Wynik', 'Podaj liczbę')],
      ['0 °C to 32 °F', (app) => has(app.write('Celsjusz', '0').click('Przelicz'), 'Wynik', '32')],
    ],
  },
  {
    id: 'wpf-bug-list', level: 'ŚREDNI', title: 'Licznik się spóźnia',
    task: 'ZGŁOSZENIE: „Po dodaniu pierwszego zadania licznik pokazuje 0, po drugim 1. Usuwanie w ogóle go nie zmienia. A gdy kliknę »Usuń« bez wybrania zadania, program się wyłącza”.\nPopraw obie metody. Kliknięcie „Usuń” bez wyboru ma nic nie robić.',
    hint: 'Zwróć uwagę na kolejność instrukcji. Sprawdź też, jaką wartość ma SelectedIndex, gdy nic nie wybrano.',
    strongHint: 'Licznik ustaw po zmianie listy, w obu metodach. Na początku Usun_Click: if (Lista.SelectedIndex < 0) return;',
    ...bug(TASKS, [], [['    Licznik.Text = "Zadań: " + Lista.Items.Count;\n        Lista.Items.Add(Tekst.Text);\n', '    Lista.Items.Add(Tekst.Text);\n        Licznik.Text = "Zadań: " + Lista.Items.Count;\n'], ['    Lista.Items.RemoveAt(Lista.SelectedIndex);\n', '    if (Lista.SelectedIndex < 0) return;\n        Lista.Items.RemoveAt(Lista.SelectedIndex);\n        Licznik.Text = "Zadań: " + Lista.Items.Count;\n']]),
    appChecks: [
      ['Po dodaniu dwóch zadań licznik pokazuje 2', (app) => app.write('Tekst', 'A').click('Dodaj').write('Tekst', 'B').click('Dodaj').text('Licznik') === 'Zadań: 2' && app.items('Lista').length === 2],
      ['Usunięcie zmniejsza licznik', (app) => app.write('Tekst', 'A').click('Dodaj').write('Tekst', 'B').click('Dodaj').pick('Lista', 0).click('Usuń').text('Licznik') === 'Zadań: 1' && app.items('Lista').join() === 'B'],
      ['„Usuń” bez wyboru nic nie robi', (app) => app.write('Tekst', 'A').click('Dodaj').click('Usuń').items('Lista').length === 1],
    ],
  },
  {
    id: 'wpf-bug-search', level: 'TRUDNY', title: 'Wyszukiwarka gubi miasta',
    task: 'ZGŁOSZENIE: „Wpisuję »Gd«, potem kasuję tekst, a miasta nie wracają. Czasem na liście zostaje miasto, które nie pasuje. Gdy wpiszę »gd« małą literą, lista jest pusta”.\nPopraw metodę Szukaj_TextChanged:\n• lista miasta ma się nigdy nie zmieniać,\n• na ekranie pokazuj tylko pasujące, bez względu na wielkość liter.',
    hint: 'Wyszukiwanie nie powinno niczego usuwać z danych. Zbuduj nową listę z pasującymi miastami i to ją pokaż.',
    strongHint: 'List<string> wyniki = new List<string>(); foreach (string miasto in miasta) if (miasto.ToLower().Contains(Szukaj.Text.ToLower())) wyniki.Add(miasto); Lista.ItemsSource = wyniki;',
    ...bug(SEARCH, [], [[`    for (int i = 0; i < miasta.Count; i++)
        {
            if (!miasta[i].Contains(Szukaj.Text))
            {
                miasta.RemoveAt(i);
            }
        }
        Lista.ItemsSource = null;
        Lista.ItemsSource = miasta;
`, `    List<string> wyniki = new List<string>();
        foreach (string miasto in miasta)
        {
            if (miasto.ToLower().Contains(Szukaj.Text.ToLower()))
            {
                wyniki.Add(miasto);
            }
        }
        Lista.ItemsSource = wyniki;
`]]),
    appChecks: [
      ['„Gd” zostawia Gdańsk i Gdynię', (app) => app.write('Szukaj', 'Gd').items('Lista').join() === 'Gdańsk,Gdynia'],
      ['Sąsiednie niepasujące miasta znikają razem', (app) => app.write('Szukaj', 'Łó').items('Lista').join() === 'Łódź'],
      ['Po skasowaniu tekstu wracają wszystkie', (app) => app.write('Szukaj', 'Gd').write('Szukaj', '').items('Lista').length === 4],
      ['Wielkość liter nie ma znaczenia', (app) => app.write('Szukaj', 'gd').items('Lista').join() === 'Gdańsk,Gdynia'],
    ],
  },
  {
    id: 'wpf-bug-login', level: 'ŚREDNI', title: 'Okno logowania',
    task: 'ZGŁOSZENIE: „Napisy »Login« i »Hasło« nachodzą na siebie, pola też. Przycisku nie da się kliknąć. Kolega go odblokował i zobaczył komunikat »Witaj, System.Windows.Controls.TextBox«”.\nPopraw trzy błędy, w XAML i w C#. Po zalogowaniu ma się pojawić np. „Witaj, Ola”.',
    hint: 'Kontrolka bez Grid.Row trafia do pierwszego wiersza. Sprawdź też właściwości przycisku i to, co dokładnie łączysz z napisem.',
    strongHint: 'Dodaj Grid.Row="1" do napisu i pola hasła, usuń IsEnabled="False", a w C# użyj Login.Text.',
    ...bug(LAYOUT, [['<TextBlock Text="Hasło:" />', '<TextBlock Text="Hasło:" Grid.Row="1" />'], ['<PasswordBox x:Name="Haslo" Grid.Column="1" />', '<PasswordBox x:Name="Haslo" Grid.Row="1" Grid.Column="1" />'], [' IsEnabled="False"', '']], [['+ Login)', '+ Login.Text)']]),
    appChecks: [
      ['Napisy i pola są w osobnych wierszach', (app) => app.get('Login', 'Grid.Row') === 0 && app.get('Haslo', 'Grid.Row') === 1 && app.get('Hasło:', 'Grid.Row') === 1 && app.get('Login:', 'Grid.Row') === 0],
      ['Przycisk „Zaloguj” jest aktywny', (app) => app.get('Zaloguj', 'IsEnabled') === true],
      ['Komunikat zawiera wpisany login', (app) => app.write('Login', 'Ola').click('Zaloguj').dialog()?.text === 'Witaj, Ola'],
    ],
  },
]

const X = 'MainWindow.xaml'
const C = 'MainWindow.xaml.cs'
const add = (app, title, price) => app.write('Tytul', title).write('Cena', price).click('Dodaj')
const FILMS = [['Nocny pociąg', '12'], ['Kot w kosmosie', '8'], ['Zagadka latarni', '10']]
const fill = (app) => { FILMS.forEach(([title, price]) => add(app, title, price)); return app }
const FILM = `
// Klasa Film jest w tym samym pliku, pod klasą okna.
public class Film
{
    public string Tytul { get; set; }
    public decimal Cena { get; set; }
    public string Klient { get; set; } = "";

    public override string ToString()
    {
        return Tytul + ", " + Cena + " zł";
    }
}
`
const project = projectSteps({ [X]: xaml('Title="Wypożyczalnia" Width="520" Height="520"', '<StackPanel Margin="16">\n\n</StackPanel>'), [C]: CS(LINQ, START) }, [
  {
    id: 'wpf-project-window', title: 'Okno z listą filmów',
    task: 'Budujesz program dla wypożyczalni filmów. Przygotuj okno i dodawanie:\n• Pola TextBox o nazwach Tytul i Cena, przycisk „Dodaj” i ListBox o nazwie Lista.\n• „Dodaj” dopisuje film do listy jako np. „Nocny pociąg, 12 zł” i czyści oba pola.\n• Przed polami umieść napisy, żeby było wiadomo, co wpisać.',
    hint: 'Na razie wystarczy dodać do listy zwykły napis: Lista.Items.Add(…).',
    strongHint: 'Lista.Items.Add(Tytul.Text + ", " + Cena.Text + " zł"); a potem Tytul.Text = ""; Cena.Text = "";',
    edits: {
      [X]: [['    <StackPanel Margin="16">\n\n    </StackPanel>', `    <StackPanel Margin="16">
        <TextBlock Text="Tytuł" />
        <TextBox x:Name="Tytul" Margin="0,2,0,8" />
        <TextBlock Text="Cena" />
        <TextBox x:Name="Cena" Margin="0,2,0,8" />
        <Button Content="Dodaj" Click="Dodaj_Click" />
        <ListBox x:Name="Lista" Height="160" Margin="0,8" />
    </StackPanel>`]],
      [C]: [['        InitializeComponent();\n    }\n', `        InitializeComponent();
    }

    private void Dodaj_Click(object sender, RoutedEventArgs e)
    {
        Lista.Items.Add(Tytul.Text + ", " + Cena.Text + " zł");
        Tytul.Text = "";
        Cena.Text = "";
    }
`]],
    },
    appChecks: [
      ['„Dodaj” dopisuje film z ceną', (app) => add(app, 'Nocny pociąg', '12').items('Lista').join() === 'Nocny pociąg, 12 zł'],
      ['Kolejne filmy trafiają pod spód', (app) => { const list = fill(app).items('Lista'); return list.length === 3 && list[2] === 'Zagadka latarni, 10 zł' }],
      ['Po dodaniu pola są puste', (app) => add(app, 'Nocny pociąg', '12').text('Tytul') === '' && app.text('Cena') === ''],
      ['Pola mają opisy', (app) => app.all('TextBlock').length + app.all('Label').length >= 2],
    ],
  },
  {
    id: 'wpf-project-class', title: 'Klasa Film i sprawdzanie danych',
    task: 'Napis na liście to za mało, żeby liczyć ceny. Wprowadź klasę:\n• Na końcu pliku MainWindow.xaml.cs jest już klasa Film z polami Tytul, Cena i Klient. W klasie okna utwórz listę List<Film> o nazwie filmy i metodę Odswiez(), która pokazuje tę listę w kontrolce Lista.\n• „Dodaj” tworzy obiekt Film i wywołuje Odswiez().\n• Pod przyciskiem dodaj TextBlock o nazwie Komunikat. Przy pustym tytule pokaż w nim „Podaj tytuł”, a przy cenie, która nie jest liczbą większą od zera, „Podaj poprawną cenę”. Filmu wtedy nie dodawaj.\n• Po poprawnym dodaniu wyczyść komunikat.',
    hint: 'Kontrolka Lista pokaże obiekt za pomocą jego metody ToString(). Żeby odświeżyć ItemsSource, ustaw najpierw null.',
    strongHint: 'private List<Film> filmy = new List<Film>(); private void Odswiez() { Lista.ItemsSource = null; Lista.ItemsSource = filmy; }. Cenę sprawdź przez decimal.TryParse.',
    given: { [C]: [['        Cena.Text = "";\n    }\n}\n', `        Cena.Text = "";\n    }\n}\n${FILM}`]] },
    edits: {
      [X]: [['Click="Dodaj_Click" />\n', 'Click="Dodaj_Click" />\n        <TextBlock x:Name="Komunikat" Foreground="Red" />\n']],
      [C]: [['    public MainWindow()', '    private List<Film> filmy = new List<Film>();\n\n    public MainWindow()'], ['        Lista.Items.Add(Tytul.Text + ", " + Cena.Text + " zł");\n        Tytul.Text = "";\n        Cena.Text = "";\n    }\n', `        if (string.IsNullOrWhiteSpace(Tytul.Text))
        {
            Komunikat.Text = "Podaj tytuł";
            return;
        }
        if (!decimal.TryParse(Cena.Text, out decimal cena) || cena <= 0)
        {
            Komunikat.Text = "Podaj poprawną cenę";
            return;
        }
        filmy.Add(new Film { Tytul = Tytul.Text.Trim(), Cena = cena });
        Tytul.Text = "";
        Cena.Text = "";
        Komunikat.Text = "";
        Odswiez();
    }

    private void Odswiez()
    {
        Lista.ItemsSource = null;
        Lista.ItemsSource = filmy;
    }
`]],
    },
    appChecks: [
      ['Poprawny film trafia na listę', (app) => fill(app).items('Lista').join('|') === 'Nocny pociąg, 12 zł|Kot w kosmosie, 8 zł|Zagadka latarni, 10 zł'],
      ['Pusty tytuł pokazuje „Podaj tytuł”', (app) => has(add(app, '  ', '12'), 'Komunikat', 'Podaj tytuł') && app.items('Lista').length === 0],
      ['Zła cena pokazuje „Podaj poprawną cenę”', (app) => ['abc', '0', '-5', ''].every((price) => has(add(app, 'Film', price), 'Komunikat', 'Podaj poprawną cenę')) && app.items('Lista').length === 0],
      ['Poprawne dodanie czyści komunikat', (app) => { add(app, '', '12'); const before = app.text('Komunikat'); return before !== '' && add(app, 'Nocny pociąg', '12').text('Komunikat') === '' && app.items('Lista').length === 1 }],
    ],
  },
  {
    id: 'wpf-project-remove', title: 'Usuwanie z potwierdzeniem',
    task: 'Dodaj pod listą przycisk „Usuń”:\n• Przycisk o nazwie Usun jest nieaktywny, dopóki nic nie wybrano na liście.\n• Kliknięcie pyta w oknie MessageBox „Usunąć film Nocny pociąg?” z przyciskami Tak i Nie.\n• Tylko odpowiedź Tak usuwa film.',
    hint: 'Aktywność przycisku zmieniaj w zdarzeniu SelectionChanged listy. MessageBox.Show zwraca odpowiedź użytkownika.',
    strongHint: 'if (Lista.SelectedItem is Film film && MessageBox.Show("Usunąć film " + film.Tytul + "?", "Usuwanie", MessageBoxButton.YesNo) == MessageBoxResult.Yes) { filmy.Remove(film); Odswiez(); }',
    edits: {
      [X]: [['<ListBox x:Name="Lista" Height="160" Margin="0,8" />\n', '<ListBox x:Name="Lista" Height="160" Margin="0,8" SelectionChanged="Lista_SelectionChanged" />\n        <Button x:Name="Usun" Content="Usuń" IsEnabled="False" Click="Usun_Click" />\n']],
      [C]: [['    private void Odswiez()\n', `    private void Lista_SelectionChanged(object sender, SelectionChangedEventArgs e)
    {
        Usun.IsEnabled = Lista.SelectedItem != null;
    }

    private void Usun_Click(object sender, RoutedEventArgs e)
    {
        if (Lista.SelectedItem is Film film && MessageBox.Show("Usunąć film " + film.Tytul + "?", "Usuwanie", MessageBoxButton.YesNo) == MessageBoxResult.Yes)
        {
            filmy.Remove(film);
            Odswiez();
        }
    }

    private void Odswiez()
`]],
    },
    appChecks: [
      ['Przycisk jest aktywny dopiero po wybraniu filmu', (app) => { const before = fill(app).get('Usun', 'IsEnabled'); return before === false && app.pick('Lista', 1).get('Usun', 'IsEnabled') === true }],
      ['Pytanie zawiera tytuł filmu', (app) => /Usunąć film Nocny pociąg\?/.test(fill(app).pick('Lista', 0).click('Usun').dialog()?.text)],
      ['„Tak” usuwa wybrany film', (app) => fill(app).pick('Lista', 0).click('Usun').answer('Yes').items('Lista').join('|') === 'Kot w kosmosie, 8 zł|Zagadka latarni, 10 zł'],
      ['„Nie” zostawia listę bez zmian', (app) => { const asked = Boolean(fill(app).pick('Lista', 0).click('Usun').dialog()); return asked && app.answer('No').items('Lista').length === 3 }],
    ],
  },
  {
    id: 'wpf-project-search', title: 'Wyszukiwarka i sortowanie',
    task: 'Ułatw przeglądanie listy:\n• Nad listą dodaj pole Szukaj. Po każdej zmianie tekstu lista pokazuje filmy, które mają go w tytule (wielkość liter bez znaczenia).\n• Dodaj ComboBox o nazwie Sortuj z pozycjami „Tytuł” i „Cena”, na początku wybrany jest „Tytuł”.\n• Filtrowanie i sortowanie wykonuj w metodzie Odswiez(), bez zmieniania listy filmy.',
    hint: 'Pomogą metody LINQ: Where, OrderBy i ToList. Zdarzenie SelectionChanged może wystąpić, zanim okno zbuduje pozostałe kontrolki.',
    strongHint: 'var wynik = filmy.Where(f => f.Tytul.ToLower().Contains(Szukaj.Text.ToLower())); wynik = Sortuj.SelectedIndex == 1 ? wynik.OrderBy(f => f.Cena) : wynik.OrderBy(f => f.Tytul). Na początku Odswiez: if (Lista == null) return;',
    edits: {
      [X]: [['        <ListBox x:Name="Lista"', `        <TextBox x:Name="Szukaj" Margin="0,8,0,0" TextChanged="Filtr_Changed" />
        <ComboBox x:Name="Sortuj" SelectedIndex="0" Margin="0,8,0,0" SelectionChanged="Sortuj_Changed">
            <ComboBoxItem Content="Tytuł" />
            <ComboBoxItem Content="Cena" />
        </ComboBox>
        <ListBox x:Name="Lista"`]],
      [C]: [['        Lista.ItemsSource = null;\n        Lista.ItemsSource = filmy;\n    }\n', `        if (Lista == null) return;
        var pasujace = filmy.Where(f => f.Tytul.ToLower().Contains(Szukaj.Text.ToLower()));
        if (Sortuj.SelectedIndex == 1)
        {
            Lista.ItemsSource = pasujace.OrderBy(f => f.Cena).ToList();
        }
        else
        {
            Lista.ItemsSource = pasujace.OrderBy(f => f.Tytul).ToList();
        }
    }

    private void Filtr_Changed(object sender, TextChangedEventArgs e)
    {
        Odswiez();
    }

    private void Sortuj_Changed(object sender, SelectionChangedEventArgs e)
    {
        Odswiez();
    }
`]],
    },
    appChecks: [
      ['Na początku filmy są ułożone według tytułu', (app) => fill(app).items('Lista').map((entry) => entry.split(',')[0]).join() === 'Kot w kosmosie,Nocny pociąg,Zagadka latarni'],
      ['„Cena” układa od najtańszego', (app) => fill(app).pick('Sortuj', 1).items('Lista').map((entry) => entry.split(',')[0]).join() === 'Kot w kosmosie,Zagadka latarni,Nocny pociąg'],
      ['Szukanie działa bez względu na wielkość liter', (app) => fill(app).write('Szukaj', 'NOC').items('Lista').join() === 'Nocny pociąg, 12 zł'],
      ['Po skasowaniu tekstu wracają wszystkie filmy', (app) => { const one = fill(app).write('Szukaj', 'kot').items('Lista').length; return one === 1 && app.write('Szukaj', '').items('Lista').length === 3 }],
    ],
  },
  {
    id: 'wpf-project-rent', title: 'Wypożyczanie',
    task: 'Dodaj wypożyczanie filmów:\n• Pod listą umieść pole Klient oraz przyciski „Wypożycz” i „Zwróć”.\n• „Wypożycz” zapisuje klienta w polu Klient wybranego filmu. Wypożyczony film widać na liście jako „Nocny pociąg, 12 zł (Ola)”.\n• Gdy nie wybrano filmu, pokaż w Komunikat „Wybierz film”, gdy pole klienta jest puste: „Podaj klienta”, a gdy film jest zajęty: „Film jest już wypożyczony”.\n• „Zwróć” zwalnia film, a dla wolnego pokazuje „Film nie jest wypożyczony”.',
    hint: 'Dopisek z klientem dodaj w metodzie ToString() klasy Film. Pole Klient obiektu jest puste, gdy film jest wolny.',
    strongHint: 'if (!(Lista.SelectedItem is Film film)) { Komunikat.Text = "Wybierz film"; return; }. Pole okna i pole filmu mają tę samą nazwę: Klient.Text to tekst z okna, a film.Klient to dane filmu.',
    edits: {
      [X]: [['IsEnabled="False" Click="Usun_Click" />\n', `IsEnabled="False" Click="Usun_Click" />
        <TextBlock Text="Klient" Margin="0,8,0,0" />
        <TextBox x:Name="Klient" Margin="0,2,0,8" />
        <StackPanel Orientation="Horizontal">
            <Button Content="Wypożycz" Width="100" Margin="0,0,8,0" Click="Wypozycz_Click" />
            <Button Content="Zwróć" Width="100" Click="Zwroc_Click" />
        </StackPanel>
`]],
      [C]: [['    private void Odswiez()\n', `    private void Wypozycz_Click(object sender, RoutedEventArgs e)
    {
        if (!(Lista.SelectedItem is Film film))
        {
            Komunikat.Text = "Wybierz film";
            return;
        }
        if (string.IsNullOrWhiteSpace(Klient.Text))
        {
            Komunikat.Text = "Podaj klienta";
            return;
        }
        if (film.Klient != "")
        {
            Komunikat.Text = "Film jest już wypożyczony";
            return;
        }
        film.Klient = Klient.Text.Trim();
        Komunikat.Text = "";
        Odswiez();
    }

    private void Zwroc_Click(object sender, RoutedEventArgs e)
    {
        if (!(Lista.SelectedItem is Film film))
        {
            Komunikat.Text = "Wybierz film";
            return;
        }
        if (film.Klient == "")
        {
            Komunikat.Text = "Film nie jest wypożyczony";
            return;
        }
        film.Klient = "";
        Komunikat.Text = "";
        Odswiez();
    }

    private void Odswiez()
`], ['        return Tytul + ", " + Cena + " zł";\n', '        string opis = Tytul + ", " + Cena + " zł";\n        return Klient == "" ? opis : opis + " (" + Klient + ")";\n']],
    },
    appChecks: [
      ['Wypożyczony film ma dopisanego klienta', (app) => fill(app).pick('Lista', 1).write('Klient', 'Ola').click('Wypożycz').items('Lista').join('|') === 'Kot w kosmosie, 8 zł|Nocny pociąg, 12 zł (Ola)|Zagadka latarni, 10 zł'],
      ['Brak filmu i brak klienta dają komunikaty', (app) => { const first = has(fill(app).write('Klient', 'Ola').click('Wypożycz'), 'Komunikat', 'Wybierz film'); return first && has(app.write('Klient', '').pick('Lista', 0).click('Wypożycz'), 'Komunikat', 'Podaj klienta') }],
      ['Zajętego filmu nie można wypożyczyć drugi raz', (app) => has(fill(app).pick('Lista', 1).write('Klient', 'Ola').click('Wypożycz').pick('Lista', 1).write('Klient', 'Jan').click('Wypożycz'), 'Komunikat', 'Film jest już wypożyczony') && app.says('(Ola)') && !app.says('(Jan)')],
      ['„Zwróć” zwalnia film, a dla wolnego pokazuje komunikat', (app) => { const free = fill(app).pick('Lista', 1).write('Klient', 'Ola').click('Wypożycz').pick('Lista', 1).click('Zwróć').items('Lista')[1] === 'Nocny pociąg, 12 zł'; return free && has(app.pick('Lista', 1).click('Zwróć'), 'Komunikat', 'Film nie jest wypożyczony') }],
    ],
  },
  {
    id: 'wpf-project-file', title: 'Podsumowanie i zapis do pliku',
    task: 'Dokończ program:\n• Na dole okna dodaj TextBlock o nazwie Podsumowanie. Pokazuje zawsze aktualny tekst, np. „Filmy: 3, wypożyczone: 1, do zapłaty: 12 zł”. Kwota to suma cen wypożyczonych filmów.\n• Filtr nie wpływa na podsumowanie.\n• Przycisk „Zapisz” zapisuje filmy do pliku filmy.txt, każdy w osobnym wierszu: tytuł;cena;klient.\n• Przycisk „Wczytaj” zastępuje listę danymi z pliku. Gdy pliku nie ma, pokaż w Komunikat „Nie ma zapisanych danych”.',
    hint: 'Podsumowanie ustawiaj w Odswiez(), bo tę metodę wywołuje każda zmiana. Do plików służy klasa File z przestrzeni System.IO.',
    strongHint: 'File.WriteAllLines("filmy.txt", filmy.Select(f => f.Tytul + ";" + f.Cena + ";" + f.Klient)). Przy odczycie podziel wiersz przez Split(\';\').',
    edits: {
      [X]: [['Click="Zwroc_Click" />\n        </StackPanel>\n', `Click="Zwroc_Click" />
        </StackPanel>
        <TextBlock x:Name="Podsumowanie" Text="Filmy: 0, wypożyczone: 0, do zapłaty: 0 zł" Margin="0,8" />
        <StackPanel Orientation="Horizontal">
            <Button Content="Zapisz" Width="100" Margin="0,0,8,0" Click="Zapisz_Click" />
            <Button Content="Wczytaj" Width="100" Click="Wczytaj_Click" />
        </StackPanel>
`]],
      [C]: [['using System.Linq;\n', 'using System.IO;\nusing System.Linq;\n'], ['    private void Odswiez()\n    {\n        if (Lista == null) return;\n', `    private void Zapisz_Click(object sender, RoutedEventArgs e)
    {
        File.WriteAllLines("filmy.txt", filmy.Select(f => f.Tytul + ";" + f.Cena + ";" + f.Klient));
    }

    private void Wczytaj_Click(object sender, RoutedEventArgs e)
    {
        if (!File.Exists("filmy.txt"))
        {
            Komunikat.Text = "Nie ma zapisanych danych";
            return;
        }
        filmy.Clear();
        foreach (string wiersz in File.ReadAllLines("filmy.txt"))
        {
            string[] pola = wiersz.Split(';');
            filmy.Add(new Film { Tytul = pola[0], Cena = decimal.Parse(pola[1]), Klient = pola[2] });
        }
        Komunikat.Text = "";
        Odswiez();
    }

    private void Odswiez()
    {
        if (Lista == null) return;
        var wypozyczone = filmy.Where(f => f.Klient != "").ToList();
        if (Podsumowanie != null)
        {
            Podsumowanie.Text = "Filmy: " + filmy.Count + ", wypożyczone: " + wypozyczone.Count + ", do zapłaty: " + wypozyczone.Sum(f => f.Cena) + " zł";
        }
`]],
    },
    appChecks: [
      ['Podsumowanie liczy filmy i kwotę', (app) => fill(app).pick('Lista', 1).write('Klient', 'Ola').click('Wypożycz').text('Podsumowanie') === 'Filmy: 3, wypożyczone: 1, do zapłaty: 12 zł'],
      ['Filtr nie zmienia podsumowania', (app) => has(fill(app).write('Szukaj', 'kot'), 'Podsumowanie', 'Filmy: 3')],
      ['„Wczytaj” przywraca zapisane filmy razem z klientem', (app) => fill(app).pick('Lista', 1).write('Klient', 'Ola').click('Wypożycz').click('Zapisz').pick('Lista', 0).click('Usun').answer('Yes').click('Wczytaj').items('Lista').join('|') === 'Kot w kosmosie, 8 zł|Nocny pociąg, 12 zł (Ola)|Zagadka latarni, 10 zł'],
      ['Brak pliku pokazuje komunikat', (app) => has(app.click('Wczytaj'), 'Komunikat', 'Nie ma zapisanych danych')],
    ],
  },
], (step, before, after) => ({ ...step, code: before[X], codeBehind: before[C], solution: after[X], solutionCode: after[C] }))

const group = (category, tasks) => tasks.map((task) => ({ ...task, category }))
export const wpfExtraCategories = [
  { id: 'wpf-bugs', title: 'Znajdź błąd' },
  { id: 'wpf-project', title: 'Projekt: wypożyczalnia filmów' },
]
export const wpfExtraTasks = [...group('wpf-bugs', bugs), ...group('wpf-project', project)]
