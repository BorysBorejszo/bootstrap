// Małe aplikacje WPF. Warunki uruchamiają okno ucznia i obsługują jego kontrolki tak jak użytkownik.
import { CS, START, xaml } from '../inf04/desktop.js'

const WPF = ['System.Windows', 'System.Windows.Controls']
const near = (text, value) => { const found = /-?\d+(?:[.,]\d+)?/.exec(String(text)); return Boolean(found) && Math.abs(Number(found[0].replace(',', '.')) - value) < 0.006 }
const empty = (title, width = 420, height = 320) => xaml(`Title="${title}" Width="${width}" Height="${height}"`, '<StackPanel Margin="16">\n\n</StackPanel>')

export const moreWpfTasks = [
  {
    id: 'wpf-calculator', category: 'apps', level: 'ŚREDNI', title: 'Kalkulator',
    task: 'Zbuduj kalkulator z dwoma polami TextBox o nazwach Liczba1 i Liczba2, czterema przyciskami „+”, „-”, „*” i „/” oraz blokiem tekstu Wynik. Po kliknięciu przycisku pokaż wynik działania. Przy dzieleniu przez zero pokaż „Nie dziel przez zero”, a gdy w polu nie ma liczby: „Podaj liczby”.',
    hint: 'Wszystkie przyciski mogą wywoływać jedną metodę. Napis z klikniętego przycisku odczytasz z ((Button)sender).Content.',
    strongHint: 'Zacznij od double.TryParse dla obu pól. Jeśli któreś zwróci false, wpisz komunikat i zakończ metodę przez return. Potem użyj switch na napisie przycisku.',
    code: empty('Kalkulator'), codeBehind: CS(WPF, START),
    solution: xaml('Title="Kalkulator" Width="420" Height="260"', `<StackPanel Margin="16">
    <TextBox x:Name="Liczba1" Margin="0,0,0,8" />
    <TextBox x:Name="Liczba2" Margin="0,0,0,8" />
    <StackPanel Orientation="Horizontal">
        <Button Content="+" Width="50" Margin="0,0,6,0" Click="Dzialanie_Click" />
        <Button Content="-" Width="50" Margin="0,0,6,0" Click="Dzialanie_Click" />
        <Button Content="*" Width="50" Margin="0,0,6,0" Click="Dzialanie_Click" />
        <Button Content="/" Width="50" Click="Dzialanie_Click" />
    </StackPanel>
    <TextBlock x:Name="Wynik" FontSize="22" Margin="0,12,0,0" />
</StackPanel>`),
    solutionCode: CS(WPF, `${START}

private void Dzialanie_Click(object sender, RoutedEventArgs e)
{
    if (!double.TryParse(Liczba1.Text, out double a) || !double.TryParse(Liczba2.Text, out double b))
    {
        Wynik.Text = "Podaj liczby";
        return;
    }
    string znak = ((Button)sender).Content.ToString();
    if (znak == "/" && b == 0)
    {
        Wynik.Text = "Nie dziel przez zero";
        return;
    }
    double wynik = 0;
    switch (znak)
    {
        case "+": wynik = a + b; break;
        case "-": wynik = a - b; break;
        case "*": wynik = a * b; break;
        case "/": wynik = a / b; break;
    }
    Wynik.Text = wynik.ToString();
}`),
    appChecks: [
      ['Przycisk „+” dodaje: 12 i 5 dają 17', (app) => near(app.write('Liczba1', '12').write('Liczba2', '5').click('+').text('Wynik'), 17)],
      ['Przyciski „-” i „*” działają', (app) => near(app.write('Liczba1', '12').write('Liczba2', '5').click('-').text('Wynik'), 7) && near(app.click('*').text('Wynik'), 60)],
      ['Dzielenie daje wynik z ułamkiem: 9 i 2 dają 4,5', (app) => near(app.write('Liczba1', '9').write('Liczba2', '2').click('/').text('Wynik'), 4.5)],
      ['Dzielenie przez zero pokazuje komunikat', (app) => app.write('Liczba1', '9').write('Liczba2', '0').click('/').text('Wynik').includes('Nie dziel przez zero')],
      ['Tekst zamiast liczby pokazuje „Podaj liczby”', (app) => app.write('Liczba1', 'abc').write('Liczba2', '2').click('+').text('Wynik').includes('Podaj liczby')],
    ],
  },
  {
    id: 'wpf-shopping-list', category: 'apps', level: 'ŚREDNI', title: 'Lista zakupów',
    task: 'Pole tekstowe Produkt i przycisk „Dodaj” dopisują produkt do listy ListBox o nazwie Zakupy, a pole się czyści. Puste pole niczego nie dodaje. Przycisk „Usuń” kasuje zaznaczony produkt. Blok tekstu Licznik pokazuje na bieżąco „Produkty: 2”, a na początku „Produkty: 0”.',
    hint: 'Elementy dodasz przez Zakupy.Items.Add, a ich liczbę podaje Zakupy.Items.Count.',
    strongHint: 'Przy usuwaniu sprawdź najpierw, czy Zakupy.SelectedItem nie jest null. Licznik aktualizuj w osobnej metodzie i wywołuj ją po dodaniu i po usunięciu.',
    code: empty('Lista zakupów'), codeBehind: CS(WPF, START),
    solution: xaml('Title="Lista zakupów" Width="420" Height="380"', `<StackPanel Margin="16">
    <TextBox x:Name="Produkt" Margin="0,0,0,8" />
    <Button Content="Dodaj" Click="Dodaj_Click" Margin="0,0,0,8" />
    <ListBox x:Name="Zakupy" Height="160" Margin="0,0,0,8" />
    <Button Content="Usuń" Click="Usun_Click" Margin="0,0,0,8" />
    <TextBlock x:Name="Licznik" Text="Produkty: 0" />
</StackPanel>`),
    solutionCode: CS(WPF, `${START}

private void Dodaj_Click(object sender, RoutedEventArgs e)
{
    if (string.IsNullOrWhiteSpace(Produkt.Text)) return;
    Zakupy.Items.Add(Produkt.Text.Trim());
    Produkt.Clear();
    PokazLicznik();
}

private void Usun_Click(object sender, RoutedEventArgs e)
{
    if (Zakupy.SelectedItem == null) return;
    Zakupy.Items.Remove(Zakupy.SelectedItem);
    PokazLicznik();
}

private void PokazLicznik()
{
    Licznik.Text = $"Produkty: {Zakupy.Items.Count}";
}`),
    appChecks: [
      ['Na początku lista jest pusta, a licznik pokazuje 0', (app) => app.items('Zakupy').length === 0 && /:\s*0$/.test(app.text('Licznik'))],
      ['„Dodaj” dopisuje produkt i czyści pole', (app) => { app.write('Produkt', 'chleb').click('Dodaj').write('Produkt', 'mleko').click('Dodaj'); return app.items('Zakupy').join() === 'chleb,mleko' && app.text('Produkt') === '' }],
      ['Puste pole niczego nie dodaje', (app) => app.write('Produkt', '  ').click('Dodaj').items('Zakupy').length === 0],
      ['„Usuń” kasuje zaznaczony produkt', (app) => app.write('Produkt', 'chleb').click('Dodaj').write('Produkt', 'mleko').click('Dodaj').pick('Zakupy', 0).click('Usuń').items('Zakupy').join() === 'mleko'],
      ['„Usuń” bez zaznaczenia nie powoduje błędu', (app) => app.write('Produkt', 'chleb').click('Dodaj').click('Usuń').items('Zakupy').length === 1],
      ['Licznik zmienia się po dodaniu i usunięciu', (app) => { const added = app.write('Produkt', 'a').click('Dodaj').write('Produkt', 'b').click('Dodaj').text('Licznik'); return /:\s*2$/.test(added) && /:\s*1$/.test(app.pick('Zakupy', 1).click('Usuń').text('Licznik')) }],
    ],
  },
  {
    id: 'wpf-combobox', category: 'apps', level: 'ŚREDNI', title: 'Zamówienie pizzy',
    task: 'Lista rozwijana ComboBox o nazwie Rozmiar zawiera pozycje „Mała”, „Średnia” i „Duża”, a pierwsza jest wybrana. Pola CheckBox „Ser” i „Pieczarki” mają nazwy Ser i Pieczarki. Blok tekstu Cena pokazuje koszt i zmienia się po każdym wyborze: 25, 32 albo 40 zł za rozmiar i 4 zł za każdy dodatek, np. „Cena: 36 zł”.',
    hint: 'Numer wybranej pozycji odczytasz z Rozmiar.SelectedIndex. Zdarzenia to SelectionChanged, Checked i Unchecked.',
    strongHint: 'Wszystkie zdarzenia mogą wywoływać jedną metodę. SelectionChanged zgłasza się już podczas wczytywania okna, dlatego zacznij ją od if (!IsLoaded) return; i ustaw cenę początkową w XAML.',
    code: empty('Pizza'), codeBehind: CS(WPF, START),
    solution: xaml('Title="Pizza" Width="420" Height="260"', `<StackPanel Margin="16">
    <ComboBox x:Name="Rozmiar" SelectedIndex="0" SelectionChanged="Wybor_Changed" Margin="0,0,0,10">
        <ComboBoxItem Content="Mała" />
        <ComboBoxItem Content="Średnia" />
        <ComboBoxItem Content="Duża" />
    </ComboBox>
    <CheckBox x:Name="Ser" Content="Ser" Checked="Dodatek_Changed" Unchecked="Dodatek_Changed" />
    <CheckBox x:Name="Pieczarki" Content="Pieczarki" Checked="Dodatek_Changed" Unchecked="Dodatek_Changed" />
    <TextBlock x:Name="Cena" Text="Cena: 25 zł" FontSize="20" Margin="0,12,0,0" />
</StackPanel>`),
    solutionCode: CS(WPF, `${START}

private void Wybor_Changed(object sender, SelectionChangedEventArgs e)
{
    Policz();
}

private void Dodatek_Changed(object sender, RoutedEventArgs e)
{
    Policz();
}

private void Policz()
{
    if (!IsLoaded) return;
    int[] ceny = { 25, 32, 40 };
    int cena = ceny[Rozmiar.SelectedIndex];
    if (Ser.IsChecked == true) cena += 4;
    if (Pieczarki.IsChecked == true) cena += 4;
    Cena.Text = $"Cena: {cena} zł";
}`),
    appChecks: [
      ['Lista ma trzy rozmiary, a pierwszy jest wybrany', (app) => app.items('Rozmiar').join() === 'Mała,Średnia,Duża' && app.find('Rozmiar').csGet('SelectedIndex') === 0],
      ['Na początku cena wynosi 25 zł', (app) => near(app.text('Cena'), 25)],
      ['Zmiana rozmiaru zmienia cenę', (app) => near(app.pick('Rozmiar', 1).text('Cena'), 32) && near(app.pick('Rozmiar', 2).text('Cena'), 40)],
      ['Każdy dodatek kosztuje 4 zł', (app) => near(app.toggle('Ser', true).text('Cena'), 29) && near(app.toggle('Pieczarki', true).text('Cena'), 33)],
      ['Odznaczenie dodatku obniża cenę', (app) => near(app.pick('Rozmiar', 1).toggle('Ser', true).toggle('Ser', false).text('Cena'), 32)],
    ],
  },
  {
    id: 'wpf-progress', category: 'apps', level: 'ŁATWY', title: 'Licznik wody',
    task: 'Pasek ProgressBar o nazwie Pasek ma zakres 0–8. Przycisk „Wypiłem szklankę” zwiększa jego wartość o 1, a blok tekstu Opis pokazuje np. „3 z 8”. Na początku jest „0 z 8”. Po ósmej szklance Opis pokazuje „Cel osiągnięty”, a przycisk przestaje być aktywny.',
    hint: 'Wartość paska zmienisz przez Pasek.Value, a przycisk wyłączysz przez IsEnabled = false.',
    strongHint: 'Nadaj przyciskowi nazwę przez x:Name. Po zwiększeniu sprawdź warunek Pasek.Value >= Pasek.Maximum.',
    code: empty('Woda'), codeBehind: CS(WPF, START),
    solution: xaml('Title="Woda" Width="380" Height="200"', `<StackPanel Margin="16">
    <ProgressBar x:Name="Pasek" Maximum="8" Height="22" Margin="0,0,0,10" />
    <TextBlock x:Name="Opis" Text="0 z 8" Margin="0,0,0,10" />
    <Button x:Name="Dodaj" Content="Wypiłem szklankę" Click="Dodaj_Click" />
</StackPanel>`),
    solutionCode: CS(WPF, `${START}

private void Dodaj_Click(object sender, RoutedEventArgs e)
{
    Pasek.Value += 1;
    Opis.Text = $"{Pasek.Value} z {Pasek.Maximum}";
    if (Pasek.Value >= Pasek.Maximum)
    {
        Opis.Text = "Cel osiągnięty";
        Dodaj.IsEnabled = false;
    }
}`),
    appChecks: [
      ['Pasek ma zakres 0–8 i zaczyna od zera', (app) => app.type('Pasek') === 'ProgressBar' && app.get('Pasek', 'Maximum') === 8 && app.get('Pasek', 'Value') === 0],
      ['Opis na początku to „0 z 8”', (app) => app.text('Opis') === '0 z 8'],
      ['Trzy kliknięcia dają „3 z 8”', (app) => { for (let i = 0; i < 3; i += 1) app.click('Wypiłem szklankę'); return app.get('Pasek', 'Value') === 3 && app.text('Opis') === '3 z 8' }],
      ['Po ósmym kliknięciu cel jest osiągnięty, a przycisk nieaktywny', (app) => { for (let i = 0; i < 8; i += 1) app.click('Wypiłem szklankę'); return app.text('Opis').includes('Cel osiągnięty') && app.get('Wypiłem szklankę', 'IsEnabled') === false }],
    ],
  },
  {
    id: 'wpf-menu', category: 'apps', level: 'ŚREDNI', title: 'Notatnik z menu',
    task: 'Okno ma menu „Plik” z pozycjami „Wyczyść” i „O programie” oraz duże pole tekstowe Notatka, które przyjmuje klawisz Enter. „O programie” pokazuje MessageBox z tekstem „Notatnik 1.0”. „Wyczyść” pyta „Usunąć notatkę?” z przyciskami Tak i Nie i czyści pole tylko po wybraniu Tak. Blok tekstu Znaki pokazuje na bieżąco liczbę znaków, np. „Znaki: 12”.',
    hint: 'Menu to element Menu z pozycjami MenuItem. Pytanie pokażesz przez MessageBox.Show(tekst, tytuł, MessageBoxButton.YesNo).',
    strongHint: 'Porównaj wynik okna z MessageBoxResult.Yes. Liczbę znaków aktualizuj w zdarzeniu TextChanged, a wartość początkową „Znaki: 0” wpisz w XAML.',
    code: xaml('Title="Notatnik" Width="520" Height="380"', '<DockPanel>\n\n</DockPanel>'), codeBehind: CS(WPF, START),
    solution: xaml('Title="Notatnik" Width="520" Height="380"', `<DockPanel>
    <Menu DockPanel.Dock="Top">
        <MenuItem Header="Plik">
            <MenuItem Header="Wyczyść" Click="Wyczysc_Click" />
            <MenuItem Header="O programie" Click="OProgramie_Click" />
        </MenuItem>
    </Menu>
    <TextBlock x:Name="Znaki" DockPanel.Dock="Bottom" Text="Znaki: 0" Margin="8" />
    <TextBox x:Name="Notatka" AcceptsReturn="True" TextWrapping="Wrap" TextChanged="Notatka_TextChanged" />
</DockPanel>`),
    solutionCode: CS(WPF, `${START}

private void Notatka_TextChanged(object sender, TextChangedEventArgs e)
{
    Znaki.Text = $"Znaki: {Notatka.Text.Length}";
}

private void Wyczysc_Click(object sender, RoutedEventArgs e)
{
    MessageBoxResult odpowiedz = MessageBox.Show("Usunąć notatkę?", "Notatnik", MessageBoxButton.YesNo);
    if (odpowiedz == MessageBoxResult.Yes) Notatka.Clear();
}

private void OProgramie_Click(object sender, RoutedEventArgs e)
{
    MessageBox.Show("Notatnik 1.0");
}`),
    appChecks: [
      ['Menu „Plik” ma pozycje „Wyczyść” i „O programie”', (app) => ['Plik', 'Wyczyść', 'O programie'].every((name) => app.exists(name) && app.type(name) === 'MenuItem')],
      ['Notatka przyjmuje klawisz Enter', (app) => app.get('Notatka', 'AcceptsReturn') === true],
      ['Znaki liczą się podczas pisania', (app) => near(app.write('Notatka', 'Ala ma kota').text('Znaki'), 11)],
      ['„O programie” pokazuje okno z tekstem „Notatnik 1.0”', (app) => String(app.click('O programie').dialog()?.text).includes('Notatnik 1.0')],
      ['„Wyczyść” pyta, zanim usunie tekst', (app) => { app.write('Notatka', 'abc').click('Wyczyść'); return String(app.dialog()?.text).includes('Usunąć notatkę?') && app.text('Notatka') === 'abc' }],
      ['Odpowiedź Nie zostawia tekst, a Tak go usuwa', (app) => { app.write('Notatka', 'abc').click('Wyczyść').answer('No'); if (app.text('Notatka') !== 'abc') return false; return app.click('Wyczyść').answer('Yes').text('Notatka') === '' }],
    ],
  },
  {
    id: 'wpf-validation', category: 'apps', level: 'TRUDNY', title: 'Formularz rejestracji',
    task: 'Formularz ma pola Email (TextBox), Haslo i Powtorz (PasswordBox), zgodę Regulamin (CheckBox) i przycisk „Zarejestruj”. W bloku tekstu Komunikat pokaż pierwszy pasujący komunikat: „Nieprawidłowy e-mail”, gdy brakuje znaku @, „Hasło ma mniej niż 8 znaków”, „Hasła są różne”, „Zaakceptuj regulamin”. Gdy wszystko się zgadza, pokaż „Witaj,” i adres e-mail. Błędy są czerwone, a powitanie zielone.',
    hint: 'Hasło odczytasz z właściwości Password. Kolor tekstu zmienia Foreground, np. Brushes.Red.',
    strongHint: 'Napisz metodę, która zwraca komunikat błędu albo pusty napis. W obsłudze kliknięcia sprawdź jej wynik i ustaw tekst oraz kolor w jednym miejscu.',
    code: empty('Rejestracja', 420, 340), codeBehind: CS([...WPF, 'System.Windows.Media'], START),
    solution: xaml('Title="Rejestracja" Width="420" Height="380"', `<StackPanel Margin="16">
    <Label Content="E-mail" />
    <TextBox x:Name="Email" />
    <Label Content="Hasło" />
    <PasswordBox x:Name="Haslo" />
    <Label Content="Powtórz hasło" />
    <PasswordBox x:Name="Powtorz" />
    <CheckBox x:Name="Regulamin" Content="Akceptuję regulamin" Margin="0,10" />
    <Button Content="Zarejestruj" Click="Zarejestruj_Click" />
    <TextBlock x:Name="Komunikat" Margin="0,10,0,0" />
</StackPanel>`),
    solutionCode: CS([...WPF, 'System.Windows.Media'], `${START}

private string Sprawdz()
{
    if (!Email.Text.Contains("@")) return "Nieprawidłowy e-mail";
    if (Haslo.Password.Length < 8) return "Hasło ma mniej niż 8 znaków";
    if (Haslo.Password != Powtorz.Password) return "Hasła są różne";
    if (Regulamin.IsChecked != true) return "Zaakceptuj regulamin";
    return "";
}

private void Zarejestruj_Click(object sender, RoutedEventArgs e)
{
    string blad = Sprawdz();
    Komunikat.Text = blad == "" ? $"Witaj, {Email.Text}" : blad;
    Komunikat.Foreground = blad == "" ? Brushes.Green : Brushes.Red;
}`),
    appChecks: (() => {
      const fill = (app, email, first, second, terms) => app.write('Email', email).write('Haslo', first).write('Powtorz', second).toggle('Regulamin', terms).click('Zarejestruj').text('Komunikat')
      return [
        ['E-mail bez znaku @', (app) => fill(app, 'ola.pl', 'tajne1234', 'tajne1234', true).includes('Nieprawidłowy e-mail')],
        ['Hasło krótsze niż 8 znaków', (app) => fill(app, 'ola@x.pl', 'abc1234', 'abc1234', true).includes('mniej niż 8')],
        ['Hasło z 8 znakami jest dobre', (app) => fill(app, 'ola@x.pl', 'abcd1234', 'abcd1234', true).startsWith('Witaj')],
        ['Dwa różne hasła', (app) => fill(app, 'ola@x.pl', 'tajne1234', 'tajne9999', true).includes('Hasła są różne')],
        ['Brak zgody na regulamin', (app) => fill(app, 'ola@x.pl', 'tajne1234', 'tajne1234', false).includes('Zaakceptuj regulamin')],
        ['Powitanie zawiera adres e-mail', (app) => /^Witaj, ola@x\.pl/.test(fill(app, 'ola@x.pl', 'tajne1234', 'tajne1234', true))],
        ['Błąd jest czerwony, a powitanie zielone', (app) => { fill(app, 'ola', '', '', false); const bad = app.get('Komunikat', 'Foreground'); fill(app, 'ola@x.pl', 'tajne1234', 'tajne1234', true); const good = app.get('Komunikat', 'Foreground'); const rgb = (color) => [1, 3, 5].map((at) => Number.parseInt(String(color).replace(/^#(..)(......)$/, '#$2').slice(at, at + 2), 16)); const [r, g] = rgb(bad); const [r2, g2] = rgb(good); return r > g * 1.5 && g2 > r2 * 1.5 }],
      ]
    })(),
  },
  {
    id: 'wpf-binding', category: 'data', level: 'ŁATWY', title: 'Wiązanie bez kodu C#',
    task: 'Suwak Slider o nazwie Rozmiar ma zakres 10–60 i wartość 20. Blok tekstu Probka z tekstem „Próbka” ma zawsze wielkość czcionki równą wartości suwaka. Pole tekstowe Tekst zmienia treść bloku Kopia podczas pisania. Użyj samych wiązań w XAML, bez zdarzeń.',
    hint: 'Wiązanie z inną kontrolką zapisuje się tak: {Binding Value, ElementName=Rozmiar}.',
    strongHint: 'FontSize="{Binding Value, ElementName=Rozmiar}" oraz Text="{Binding Text, ElementName=Tekst}".',
    code: empty('Wiązania'), codeBehind: CS(WPF, START),
    solution: xaml('Title="Wiązania" Width="420" Height="300"', `<StackPanel Margin="16">
    <Slider x:Name="Rozmiar" Minimum="10" Maximum="60" Value="20" />
    <TextBlock x:Name="Probka" Text="Próbka" FontSize="{Binding Value, ElementName=Rozmiar}" />
    <TextBox x:Name="Tekst" Margin="0,12" />
    <TextBlock x:Name="Kopia" Text="{Binding Text, ElementName=Tekst}" />
</StackPanel>`),
    solutionCode: CS(WPF, START),
    appChecks: [
      ['Suwak ma zakres 10–60 i wartość 20', (app) => app.get('Rozmiar', 'Minimum') === 10 && app.get('Rozmiar', 'Maximum') === 60 && app.get('Rozmiar', 'Value') === 20],
      ['Próbka ma na początku czcionkę 20', (app) => app.text('Probka') === 'Próbka' && app.get('Probka', 'FontSize') === 20],
      ['Ruch suwaka zmienia wielkość próbki', (app) => app.slide('Rozmiar', 44).get('Probka', 'FontSize') === 44],
      ['Kopia pokazuje wpisany tekst', (app) => app.write('Tekst', 'Cześć').text('Kopia') === 'Cześć'],
      ['W XAML nie ma zdarzeń', (app, files) => !/\b(ValueChanged|TextChanged)\s*=/.test(files[0].content)],
    ],
  },
  {
    id: 'wpf-datagrid', category: 'data', level: 'TRUDNY', title: 'Dziennik ocen',
    task: 'Napisz klasę Uczen z właściwościami Imie (string) i Ocena (int). Tabela DataGrid o nazwie Uczniowie pokazuje na początku trzy osoby: Ola 5, Jan 3 i Ewa 4. Pola Imie i Ocena oraz przycisk „Dodaj” dopisują ucznia, ale tylko z niepustym imieniem i oceną od 1 do 6. Blok tekstu Srednia pokazuje średnią z dwoma miejscami po przecinku, na początku „Średnia: 4,00”.',
    hint: 'Podłącz do tabeli ObservableCollection<Uczen> przez ItemsSource. Dzięki niej nowe wiersze pojawiają się same.',
    strongHint: 'Kolekcję zapisz w polu klasy okna. Średnią policzysz przez lista.Average(u => u.Ocena), a sformatujesz przez ToString("F2").',
    code: empty('Dziennik', 480, 420), codeBehind: CS([...WPF, 'System.Collections.ObjectModel', 'System.Linq'], START),
    solution: xaml('Title="Dziennik" Width="480" Height="420"', `<StackPanel Margin="16">
    <DataGrid x:Name="Uczniowie" Height="180" IsReadOnly="True" Margin="0,0,0,10" />
    <TextBlock Text="Imię" />
    <TextBox x:Name="Imie" />
    <TextBlock Text="Ocena" />
    <TextBox x:Name="Ocena" />
    <Button Content="Dodaj" Click="Dodaj_Click" Margin="0,10" />
    <TextBlock x:Name="Srednia" />
</StackPanel>`),
    solutionCode: `using System;
using System.Collections.ObjectModel;
using System.Linq;
using System.Windows;
using System.Windows.Controls;

namespace WpfCourse;

public class Uczen
{
    public string Imie { get; set; }
    public int Ocena { get; set; }
}

public partial class MainWindow : Window
{
    private ObservableCollection<Uczen> lista = new ObservableCollection<Uczen>
    {
        new Uczen { Imie = "Ola", Ocena = 5 },
        new Uczen { Imie = "Jan", Ocena = 3 },
        new Uczen { Imie = "Ewa", Ocena = 4 }
    };

    public MainWindow()
    {
        InitializeComponent();
        Uczniowie.ItemsSource = lista;
        PokazSrednia();
    }

    private void Dodaj_Click(object sender, RoutedEventArgs e)
    {
        if (string.IsNullOrWhiteSpace(Imie.Text)) return;
        if (!int.TryParse(Ocena.Text, out int ocena) || ocena < 1 || ocena > 6) return;
        lista.Add(new Uczen { Imie = Imie.Text, Ocena = ocena });
        PokazSrednia();
    }

    private void PokazSrednia()
    {
        Srednia.Text = $"Średnia: {lista.Average(u => u.Ocena).ToString("F2")}";
    }
}
`,
    appChecks: (() => {
      const size = (app) => app.rt.itemsOf(app.find('Uczniowie')).length
      const add = (app, name, mark) => app.write('Imie', name).write('Ocena', mark).click('Dodaj')
      return [
        ['Tabela pokazuje trzech uczniów', (app) => app.type('Uczniowie') === 'DataGrid' && size(app) === 3],
        ['Na początku średnia to 4,00', (app) => /4,00/.test(app.text('Srednia'))],
        ['„Dodaj” dopisuje wiersz i przelicza średnią', (app) => { add(app, 'Iga', '6'); return size(app) === 4 && /4,50/.test(app.text('Srednia')) }],
        ['Ocena 0, 7 albo tekst niczego nie dodaje', (app) => { add(app, 'Iga', '0'); add(app, 'Iga', '7'); add(app, 'Iga', 'x'); return size(app) === 3 }],
        ['Puste imię niczego nie dodaje', (app) => { add(app, '', '5'); return size(app) === 3 }],
      ]
    })(),
  },
  {
    id: 'wpf-styles', category: 'data', level: 'ŚREDNI', title: 'Zasoby i style',
    task: 'W zasobach okna zapisz pędzel SolidColorBrush o kluczu Glowny i kolorze #2E7D32 oraz styl dla wszystkich przycisków: tło z tego zasobu, biały tekst i wysokość 40. Dodaj przyciski Zapisz, Anuluj i Usuń o nazwach BtnZapisz, BtnAnuluj i BtnUsun. Usuń ma własne tło #C62828, a resztę bierze ze stylu. Kolor #2E7D32 wpisz w pliku tylko raz.',
    hint: 'Zasoby zapisuje się w Window.Resources. Styl z samym TargetType="Button" działa na wszystkie przyciski w oknie.',
    strongHint: '<Setter Property="Background" Value="{StaticResource Glowny}" /> wewnątrz <Style TargetType="Button">. Wartość wpisana przy kontrolce jest ważniejsza niż styl.',
    code: empty('Style'), codeBehind: CS(WPF, START),
    solution: xaml('Title="Style" Width="420" Height="260"', `<Window.Resources>
    <SolidColorBrush x:Key="Glowny" Color="#2E7D32" />
    <Style TargetType="Button">
        <Setter Property="Background" Value="{StaticResource Glowny}" />
        <Setter Property="Foreground" Value="White" />
        <Setter Property="Height" Value="40" />
        <Setter Property="Margin" Value="0,0,0,8" />
    </Style>
</Window.Resources>
<StackPanel Margin="16">
    <Button x:Name="BtnZapisz" Content="Zapisz" />
    <Button x:Name="BtnAnuluj" Content="Anuluj" />
    <Button x:Name="BtnUsun" Content="Usuń" Background="#C62828" />
</StackPanel>`),
    solutionCode: CS(WPF, START),
    appChecks: (() => {
      const all = ['BtnZapisz', 'BtnAnuluj', 'BtnUsun']
      return [
        ['Są trzy przyciski', (app) => all.every((name) => app.exists(name) && app.type(name) === 'Button')],
        ['Zapisz i Anuluj mają tło #2E7D32', (app) => all.slice(0, 2).every((name) => /2e7d32$/.test(app.get(name, 'Background')))],
        ['Usuń ma tło #C62828', (app) => /c62828$/.test(app.get('BtnUsun', 'Background'))],
        ['Wszystkie mają wysokość 40 i biały tekst', (app) => all.every((name) => app.get(name, 'Height') === 40 && /^#(ff)?ffffff$|white/.test(app.get(name, 'Foreground')))],
        ['Wygląd pochodzi ze stylu, a kolor jest wpisany raz', (app, files) => (files[0].content.match(/#(FF)?2E7D32/gi) || []).length === 1 && /<Style\b[^>]*TargetType\s*=\s*"(\{x:Type )?Button/.test(files[0].content)],
      ]
    })(),
  },
  {
    id: 'wpf-viewmodel', category: 'data', level: 'TRUDNY', title: 'Odświeżanie widoku (INotifyPropertyChanged)',
    task: 'Klasa Licznik ma właściwość Wartosc i zgłasza jej zmianę przez INotifyPropertyChanged. Okno ustawia obiekt tej klasy jako DataContext. Blok tekstu Ekran pokazuje Wartosc przez wiązanie. Przyciski „+1” i „Zeruj” zmieniają tylko obiekt: w kodzie nie ma przypisania Ekran.Text.',
    hint: 'Klasa musi mieć zdarzenie PropertyChanged i wywołać je w set, po zmianie pola.',
    strongHint: 'PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(nameof(Wartosc))); umieść na końcu set. W XAML wystarczy Text="{Binding Wartosc}".',
    code: empty('Licznik'), codeBehind: CS([...WPF, 'System.ComponentModel'], START),
    solution: xaml('Title="Licznik" Width="360" Height="220"', `<StackPanel Margin="16">
    <TextBlock x:Name="Ekran" Text="{Binding Wartosc}" FontSize="40" HorizontalAlignment="Center" />
    <Button Content="+1" Click="Dodaj_Click" Margin="0,10,0,6" />
    <Button Content="Zeruj" Click="Zeruj_Click" />
</StackPanel>`),
    solutionCode: `using System;
using System.ComponentModel;
using System.Windows;
using System.Windows.Controls;

namespace WpfCourse;

public class Licznik : INotifyPropertyChanged
{
    private int wartosc;

    public event PropertyChangedEventHandler PropertyChanged;

    public int Wartosc
    {
        get { return wartosc; }
        set
        {
            wartosc = value;
            PropertyChanged?.Invoke(this, new PropertyChangedEventArgs(nameof(Wartosc)));
        }
    }
}

public partial class MainWindow : Window
{
    private Licznik licznik = new Licznik();

    public MainWindow()
    {
        InitializeComponent();
        DataContext = licznik;
    }

    private void Dodaj_Click(object sender, RoutedEventArgs e)
    {
        licznik.Wartosc++;
    }

    private void Zeruj_Click(object sender, RoutedEventArgs e)
    {
        licznik.Wartosc = 0;
    }
}
`,
    appChecks: [
      ['Na początku ekran pokazuje 0', (app) => app.text('Ekran') === '0'],
      ['Trzy kliknięcia „+1” dają 3', (app) => app.click('+1').click('+1').click('+1').text('Ekran') === '3'],
      ['„Zeruj” wraca do 0', (app) => app.click('+1').click('Zeruj').text('Ekran') === '0'],
      ['Klasa Licznik używa INotifyPropertyChanged', (app, files) => /class\s+Licznik\s*:\s*[^{]*INotifyPropertyChanged/.test(files[1].content)],
      ['Ekran korzysta z wiązania, bez przypisania w kodzie', (app, files) => /\{Binding\s+(Path=)?Wartosc/.test(files[0].content) && !/Ekran\s*\.\s*Text\s*=/.test(files[1].content)],
    ],
  },
]
