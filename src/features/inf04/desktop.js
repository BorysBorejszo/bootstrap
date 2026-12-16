// Aplikacja desktopowa na egzaminie INF.04: WPF. Warunki uruchamiają okno ucznia i obsługują jego kontrolki.
export const CS = (usings, body) => `using System;\n${usings.map((name) => `using ${name};\n`).join('')}
namespace WpfCourse;

public partial class MainWindow : Window
{
${body.trim().split('\n').map((line) => line ? `    ${line}` : '').join('\n')}
}
`
export const START = 'public MainWindow()\n{\n    InitializeComponent();\n}'
export const xaml = (attributes, body) => `<Window x:Class="WpfCourse.MainWindow"
        xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"
        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"
        ${attributes}>
${body.trim().split('\n').map((line) => line ? `    ${line}` : '').join('\n')}
</Window>
`
const wpf = (task) => ({ workspace: 'wpf', ...task })
const color = (app, name, property = 'Background') => String(app.get(name, property) || '').toLowerCase()
const rgb = (r, g, b) => `#${[r, g, b].map((value) => value.toString(16).padStart(2, '0')).join('')}`

export const desktopTasks = [
  wpf({
    id: 'inf04-wpf-rgb', category: 'inf04-desktop', level: 'ŚREDNI', title: 'Paleta RGB',
    task: `Zbuduj okno „Paleta barw”.
• Trzy suwaki Slider o nazwach Czerwony, Zielony i Niebieski, zakres 0–255, z etykietami R, G i B. Obok każdego blok tekstu z bieżącą wartością: WartoscR, WartoscG, WartoscB.
• Duży prostokąt Podglad (Rectangle) na bieżąco pokazuje wybrany kolor. Na początku jest czarny.
• Przycisk „Pobierz” kopiuje kolor do małej etykiety Pobrany (Label) jako tło i wpisuje do niej wartości w postaci „120, 40, 255”.`,
    hint: 'Jedna metoda może obsługiwać ValueChanged wszystkich trzech suwaków. Kolor złożysz przez Color.FromRgb.',
    strongHint: 'ValueChanged zgłasza się też podczas wczytywania okna, gdy część kontrolek jeszcze nie istnieje. Zacznij metodę od if (!IsLoaded) return; i ustaw wartości początkowe w XAML.',
    code: xaml('Title="Paleta barw" Width="520" Height="360"', `<StackPanel Margin="16">

</StackPanel>`),
    codeBehind: CS(['System.Windows', 'System.Windows.Controls', 'System.Windows.Media'], START),
    solution: xaml('Title="Paleta barw" Width="520" Height="360"', `<StackPanel Margin="16">
    <Grid>
        <Grid.ColumnDefinitions>
            <ColumnDefinition Width="30" />
            <ColumnDefinition Width="*" />
            <ColumnDefinition Width="40" />
        </Grid.ColumnDefinitions>
        <Grid.RowDefinitions>
            <RowDefinition Height="32" />
            <RowDefinition Height="32" />
            <RowDefinition Height="32" />
        </Grid.RowDefinitions>
        <TextBlock Text="R" />
        <Slider x:Name="Czerwony" Grid.Column="1" Maximum="255" ValueChanged="Suwak_ValueChanged" />
        <TextBlock x:Name="WartoscR" Grid.Column="2" Text="0" />
        <TextBlock Text="G" Grid.Row="1" />
        <Slider x:Name="Zielony" Grid.Row="1" Grid.Column="1" Maximum="255" ValueChanged="Suwak_ValueChanged" />
        <TextBlock x:Name="WartoscG" Grid.Row="1" Grid.Column="2" Text="0" />
        <TextBlock Text="B" Grid.Row="2" />
        <Slider x:Name="Niebieski" Grid.Row="2" Grid.Column="1" Maximum="255" ValueChanged="Suwak_ValueChanged" />
        <TextBlock x:Name="WartoscB" Grid.Row="2" Grid.Column="2" Text="0" />
    </Grid>
    <Rectangle x:Name="Podglad" Height="110" Fill="Black" Margin="0,10" />
    <StackPanel Orientation="Horizontal">
        <Button Content="Pobierz" Width="100" Click="Pobierz_Click" />
        <Label x:Name="Pobrany" Width="140" Margin="10,0,0,0" Background="Black" Foreground="White" />
    </StackPanel>
</StackPanel>`),
    solutionCode: CS(['System.Windows', 'System.Windows.Controls', 'System.Windows.Media'], `${START}

private void Suwak_ValueChanged(object sender, RoutedPropertyChangedEventArgs<double> e)
{
    if (Podglad == null)
    {
        return;
    }
    byte r = (byte)Czerwony.Value;
    byte g = (byte)Zielony.Value;
    byte b = (byte)Niebieski.Value;
    WartoscR.Text = r.ToString();
    WartoscG.Text = g.ToString();
    WartoscB.Text = b.ToString();
    Podglad.Fill = new SolidColorBrush(Color.FromRgb(r, g, b));
}

private void Pobierz_Click(object sender, RoutedEventArgs e)
{
    Pobrany.Background = Podglad.Fill;
    Pobrany.Content = $"{WartoscR.Text}, {WartoscG.Text}, {WartoscB.Text}";
}`),
    appChecks: [
      ['Trzy suwaki z zakresem 0–255', (app) => ['Czerwony', 'Zielony', 'Niebieski'].every((name) => app.type(name) === 'Slider' && app.get(name, 'Minimum') === 0 && app.get(name, 'Maximum') === 255)],
      ['Podgląd na początku jest czarny', (app) => /^(#000000|black)$/.test(color(app, 'Podglad', 'Fill'))],
      ['Suwaki na bieżąco zmieniają kolor prostokąta', (app) => { app.slide('Czerwony', 120).slide('Zielony', 40).slide('Niebieski', 255); return color(app, 'Podglad', 'Fill') === rgb(120, 40, 255) }],
      ['Obok suwaków widać wartości całkowite', (app) => { app.slide('Czerwony', 120.6).slide('Niebieski', 7); return /^12[01]$/.test(app.text('WartoscR')) && app.text('WartoscG') === '0' && app.text('WartoscB') === '7' }],
      ['„Pobierz” zapisuje kolor i opis', (app) => { app.slide('Czerwony', 120).slide('Zielony', 40).slide('Niebieski', 255).click('Pobierz'); app.slide('Czerwony', 10); return color(app, 'Pobrany') === rgb(120, 40, 255) && app.text('Pobrany').replace(/\s/g, '') === '120,40,255' }],
    ],
  }),
  wpf({
    id: 'inf04-wpf-cezar', category: 'inf04-desktop', level: 'ŚREDNI', title: 'Okno szyfru Cezara',
    task: `Zbuduj okno „Szyfrowanie”.
• Tło okna CadetBlue, etykiety (Label) z tekstem w kolorze AntiqueWhite, przyciski LightBlue.
• Pole Tekst (wieloliniowe) na tekst jawny, pole Klucz i pole tylko do odczytu Wynik.
• „Szyfruj” przesuwa małe litery o klucz. Alfabet się zawija, spacje zostają, a klucz może być ujemny. Gdy w polu Klucz nie ma liczby całkowitej, przyjmij 0.
• „Wyczyść” opróżnia wszystkie trzy pola.`,
    hint: 'int.TryParse zwraca false dla błędnej liczby i wtedy wpisuje do zmiennej 0.',
    strongHint: 'W C# reszta z dzielenia liczby ujemnej jest ujemna. Użyj ((litera - \'a\' + klucz) % 26 + 26) % 26.',
    code: xaml('Title="Szyfrowanie" Width="480" Height="420"', `<StackPanel Margin="16">

</StackPanel>`),
    codeBehind: CS(['System.Windows', 'System.Windows.Controls'], START),
    solution: xaml('Title="Szyfrowanie" Width="480" Height="420" Background="CadetBlue"', `<StackPanel Margin="16">
    <Label Content="Tekst jawny" Foreground="AntiqueWhite" />
    <TextBox x:Name="Tekst" Height="80" AcceptsReturn="True" TextWrapping="Wrap" />
    <Label Content="Klucz" Foreground="AntiqueWhite" />
    <TextBox x:Name="Klucz" />
    <StackPanel Orientation="Horizontal" Margin="0,12">
        <Button Content="Szyfruj" Background="LightBlue" Width="100" Click="Szyfruj_Click" />
        <Button Content="Wyczyść" Background="LightBlue" Width="100" Margin="10,0,0,0" Click="Wyczysc_Click" />
    </StackPanel>
    <Label Content="Wynik" Foreground="AntiqueWhite" />
    <TextBox x:Name="Wynik" Height="80" IsReadOnly="True" TextWrapping="Wrap" />
</StackPanel>`),
    solutionCode: CS(['System.Windows', 'System.Windows.Controls'], `${START}

private string Szyfruj(string tekst, int klucz)
{
    string wynik = "";
    foreach (char znak in tekst)
    {
        if (znak >= 'a' && znak <= 'z')
        {
            int numer = ((znak - 'a' + klucz) % 26 + 26) % 26;
            wynik += (char)('a' + numer);
        }
        else
        {
            wynik += znak;
        }
    }
    return wynik;
}

private void Szyfruj_Click(object sender, RoutedEventArgs e)
{
    int.TryParse(Klucz.Text, out int klucz);
    Wynik.Text = Szyfruj(Tekst.Text, klucz);
}

private void Wyczysc_Click(object sender, RoutedEventArgs e)
{
    Tekst.Clear();
    Klucz.Clear();
    Wynik.Clear();
}`),
    appChecks: [
      ['Kolory okna, etykiet i przycisków', (app) => /cadetblue|#5f9ea0/.test(String(app.rt.mainWindow.value('Background')?.f.css).toLowerCase()) && app.all('Label').length >= 3 && app.all('Label').every((ui) => /#faebd7|antiquewhite/i.test(ui.value('Foreground')?.f.css)) && ['Szyfruj', 'Wyczyść'].every((name) => /#add8e6|lightblue/.test(color(app, name)))],
      ['Pole Wynik jest tylko do odczytu', (app) => app.get('Wynik', 'IsReadOnly') === true],
      ['Szyfruje i zawija alfabet', (app) => { app.write('Tekst', 'xyz abc').write('Klucz', '3').click('Szyfruj'); return app.text('Wynik') === 'abc def' }],
      ['Działa klucz ujemny i większy niż 26', (app) => { app.write('Tekst', 'abc').write('Klucz', '-1').click('Szyfruj'); const first = app.text('Wynik'); app.write('Klucz', '29').click('Szyfruj'); return first === 'zab' && app.text('Wynik') === 'def' }],
      ['Błędny klucz działa jak 0', (app) => { app.write('Tekst', 'abc').write('Klucz', 'trzy').click('Szyfruj'); return app.text('Wynik') === 'abc' }],
      ['„Wyczyść” opróżnia pola', (app) => { app.write('Tekst', 'abc').write('Klucz', '1').click('Szyfruj').click('Wyczyść'); return ['Tekst', 'Klucz', 'Wynik'].every((name) => app.text(name) === '') }],
    ],
  }),
  wpf({
    id: 'inf04-wpf-paszport', category: 'inf04-desktop', level: 'ŁATWY', title: 'Dane do legitymacji',
    task: `Zbuduj okno „Wprowadzenie danych do legitymacji”.
• Pola Numer, Imie i Nazwisko z etykietami.
• Grupa przycisków opcji „Kolor oczu”: niebieskie (zaznaczone na początku), zielone, piwne.
• Przycisk OK pokazuje MessageBox z imieniem, nazwiskiem i kolorem, np. „Ola Lis kolor oczu niebieskie”.
• Gdy imię lub nazwisko jest puste, komunikat brzmi „Wprowadź dane”.
• Gdy kursor opuszcza pole Numer, blok tekstu Zdjecie pokazuje nazwę pliku, np. „123-zdjecie.jpg”.`,
    hint: 'Opuszczenie pola zgłasza zdarzenie LostFocus. Zaznaczoną opcję znajdziesz przez IsChecked == true.',
    strongHint: 'string.IsNullOrWhiteSpace(Imie.Text) || string.IsNullOrWhiteSpace(Nazwisko.Text) sprawdza oba pola naraz.',
    code: xaml('Title="MainWindow" Width="460" Height="360"', `<Grid Margin="16">

</Grid>`),
    codeBehind: CS(['System.Windows', 'System.Windows.Controls'], START),
    solution: xaml('Title="Wprowadzenie danych do legitymacji" Width="460" Height="400"', `<StackPanel Margin="16">
    <Label Content="Numer" />
    <TextBox x:Name="Numer" LostFocus="Numer_LostFocus" />
    <Label Content="Imię" />
    <TextBox x:Name="Imie" />
    <Label Content="Nazwisko" />
    <TextBox x:Name="Nazwisko" />
    <GroupBox Header="Kolor oczu" Margin="0,10">
        <StackPanel>
            <RadioButton x:Name="Niebieskie" Content="niebieskie" IsChecked="True" />
            <RadioButton x:Name="Zielone" Content="zielone" />
            <RadioButton x:Name="Piwne" Content="piwne" />
        </StackPanel>
    </GroupBox>
    <TextBlock x:Name="Zdjecie" />
    <Button Content="OK" Width="90" Click="Ok_Click" />
</StackPanel>`),
    solutionCode: CS(['System.Windows', 'System.Windows.Controls'], `${START}

private void Numer_LostFocus(object sender, RoutedEventArgs e)
{
    Zdjecie.Text = $"{Numer.Text}-zdjecie.jpg";
}

private void Ok_Click(object sender, RoutedEventArgs e)
{
    if (string.IsNullOrWhiteSpace(Imie.Text) || string.IsNullOrWhiteSpace(Nazwisko.Text))
    {
        MessageBox.Show("Wprowadź dane");
        return;
    }
    string kolor = "niebieskie";
    if (Zielone.IsChecked == true)
    {
        kolor = "zielone";
    }
    else if (Piwne.IsChecked == true)
    {
        kolor = "piwne";
    }
    MessageBox.Show($"{Imie.Text} {Nazwisko.Text} kolor oczu {kolor}");
}`),
    appChecks: [
      ['Tytuł okna i trzy pola tekstowe', (app) => /Wprowadzenie danych do legitymacji/.test(app.rt.mainWindow.value('Title')) && ['Numer', 'Imie', 'Nazwisko'].every((name) => app.type(name) === 'TextBox')],
      ['Trzy opcje, zaznaczone „niebieskie”', (app) => ['niebieskie', 'zielone', 'piwne'].every((name) => app.type(name) === 'RadioButton') && app.get('niebieskie', 'IsChecked') === true],
      ['OK pokazuje dane z wybranym kolorem', (app) => { app.write('Imie', 'Ola').write('Nazwisko', 'Lis').toggle('zielone', true).click('OK'); return app.dialog()?.text.trim() === 'Ola Lis kolor oczu zielone' || `Komunikat: ${app.dialog()?.text ?? 'brak'}` }],
      ['Domyślny kolor to „niebieskie”', (app) => { app.write('Imie', 'Jan').write('Nazwisko', 'Kos').click('OK'); return app.dialog()?.text.trim() === 'Jan Kos kolor oczu niebieskie' }],
      ['Puste pole daje „Wprowadź dane”', (app) => { app.write('Imie', 'Ola').click('OK'); return app.dialog()?.text.trim() === 'Wprowadź dane' }],
      ['Po opuszczeniu pola Numer widać nazwę pliku', (app) => { app.write('Numer', '123'); return app.text('Zdjecie') === '123-zdjecie.jpg' }],
    ],
  }),
  wpf({
    id: 'inf04-wpf-pracownik', category: 'inf04-desktop', level: 'TRUDNY', title: 'Dodaj pracownika',
    task: `Zbuduj okno „Dodaj pracownika”.
• Pola Imie i Nazwisko oraz lista Stanowisko (ComboBox): Kierownik, Starszy programista, Młodszy programista, Tester. Na początku wybrany jest Kierownik.
• Pole Ile na liczbę znaków hasła oraz pola wyboru Litery („Małe i wielkie litery”, zaznaczone), Cyfry („Cyfry”) i Specjalne („Znaki specjalne”).
• „Generuj hasło” tworzy hasło o podanej długości i pokazuje je w MessageBox. Hasło zawsze ma małe litery, a dla zaznaczonych opcji co najmniej jeden znak z danej grupy: wielką literę, cyfrę, znak z !@#$%^&*()_+-=
• „Zatwierdź” pokazuje MessageBox: „Dane pracownika: Ola Lis Tester Hasło: …” z ostatnio wygenerowanym hasłem.`,
    hint: 'Ostatnie hasło zapamiętaj w prywatnym polu klasy okna, żeby druga metoda miała do niego dostęp.',
    strongHint: 'Wylosuj po jednym znaku z każdej zaznaczonej grupy, dopełnij małymi literami i pomieszaj. Tekst wybranej pozycji da Stanowisko.Text.',
    code: xaml('Title="Dodaj pracownika" Width="560" Height="380"', `<Grid Margin="16">

</Grid>`),
    codeBehind: CS(['System.Linq', 'System.Windows', 'System.Windows.Controls'], `private string haslo = "";\n\n${START}`),
    solution: xaml('Title="Dodaj pracownika" Width="560" Height="420"', `<StackPanel Margin="16">
    <GroupBox Header="Dane pracownika">
        <StackPanel Margin="8">
            <Label Content="Imię" />
            <TextBox x:Name="Imie" />
            <Label Content="Nazwisko" />
            <TextBox x:Name="Nazwisko" />
            <Label Content="Stanowisko" />
            <ComboBox x:Name="Stanowisko" SelectedIndex="0">
                <ComboBoxItem Content="Kierownik" />
                <ComboBoxItem Content="Starszy programista" />
                <ComboBoxItem Content="Młodszy programista" />
                <ComboBoxItem Content="Tester" />
            </ComboBox>
        </StackPanel>
    </GroupBox>
    <GroupBox Header="Generowanie hasła" Margin="0,8">
        <StackPanel Margin="8">
            <Label Content="Ile znaków?" />
            <TextBox x:Name="Ile" />
            <CheckBox x:Name="Litery" Content="Małe i wielkie litery" IsChecked="True" />
            <CheckBox x:Name="Cyfry" Content="Cyfry" />
            <CheckBox x:Name="Specjalne" Content="Znaki specjalne" />
            <Button Content="Generuj hasło" Click="Generuj_Click" />
        </StackPanel>
    </GroupBox>
    <Button Content="Zatwierdź" Click="Zatwierdz_Click" />
</StackPanel>`),
    solutionCode: CS(['System.Linq', 'System.Windows', 'System.Windows.Controls'], `private string haslo = "";
private readonly Random losowe = new Random();

${START}

private char LosujZnak(string znaki)
{
    return znaki[losowe.Next(znaki.Length)];
}

private void Generuj_Click(object sender, RoutedEventArgs e)
{
    const string male = "abcdefghijklmnopqrstuvwxyz";
    if (!int.TryParse(Ile.Text, out int dlugosc))
    {
        MessageBox.Show("Podaj liczbę znaków");
        return;
    }
    string znaki = "";
    if (Litery.IsChecked == true)
    {
        znaki += LosujZnak("ABCDEFGHIJKLMNOPQRSTUVWXYZ");
    }
    if (Cyfry.IsChecked == true)
    {
        znaki += LosujZnak("0123456789");
    }
    if (Specjalne.IsChecked == true)
    {
        znaki += LosujZnak("!@#$%^&*()_+-=");
    }
    while (znaki.Length < dlugosc)
    {
        znaki += LosujZnak(male);
    }
    haslo = new string(znaki.OrderBy(znak => losowe.Next()).ToArray());
    MessageBox.Show(haslo);
}

private void Zatwierdz_Click(object sender, RoutedEventArgs e)
{
    MessageBox.Show($"Dane pracownika: {Imie.Text} {Nazwisko.Text} {Stanowisko.Text} Hasło: {haslo}");
}`),
    appChecks: (() => {
      const password = (app, length, ...options) => { app.write('Ile', String(length)); for (const [name, on] of options) app.toggle(name, on); app.click('Generuj hasło'); const text = app.dialog()?.text ?? ''; app.answer(); return text }
      return [
        ['Lista czterech stanowisk z wybranym kierownikiem', (app) => app.items('Stanowisko').join() === 'Kierownik,Starszy programista,Młodszy programista,Tester' && app.text('Stanowisko') === 'Kierownik'],
        ['Na początku zaznaczone są tylko litery', (app) => app.get('Litery', 'IsChecked') === true && ![app.get('Cyfry', 'IsChecked'), app.get('Specjalne', 'IsChecked')].includes(true)],
        ['Hasło ma podaną długość i wszystkie wybrane grupy', (app) => { for (let i = 0; i < 12; i += 1) { const text = password(app, 9, ['Cyfry', true], ['Specjalne', true]); if (text.length !== 9 || !/[a-z]/.test(text) || !/[A-Z]/.test(text) || !/\d/.test(text) || !/[!@#$%^&*()_+\-=]/.test(text)) return `Wygenerowano: ${text || 'nic'}` } return true }],
        ['Bez opcji hasło ma tylko małe litery', (app) => { for (let i = 0; i < 8; i += 1) { const text = password(app, 7, ['Litery', false]); if (!/^[a-z]{7}$/.test(text)) return `Wygenerowano: ${text || 'nic'}` } return true }],
        ['„Zatwierdź” pokazuje dane i ostatnie hasło', (app) => { app.write('Imie', 'Ola').write('Nazwisko', 'Lis').pick('Stanowisko', 3); const text = password(app, 8); app.click('Zatwierdź'); return app.dialog()?.text.replace(/\s+/g, ' ').trim() === `Dane pracownika: Ola Lis Tester Hasło: ${text}` || `Komunikat: ${app.dialog()?.text ?? 'brak'}` }],
      ]
    })(),
  }),
]

export const examDesktop = wpf({
  id: 'inf04-egz-wpf', category: 'inf04-exam', level: 'EGZAMIN', title: 'Aplikacja desktopowa: bilety do kina',
  task: `Wykonaj okno „Rezerwacja biletów”. Kontrolki nazwij tak jak w opisie.
• Film — lista ComboBox: Rejs, Dziady, Znachor (pierwszy wybrany na początku).
• Liczba — pole tekstowe z początkową wartością 1.
• Normalny (zaznaczony, 24 zł) i Ulgowy (16 zł) — przyciski opcji z tekstami „Normalny” i „Ulgowy”.
• Okulary — pole wyboru „Okulary 3D (+3 zł za bilet)”.
• Cena — etykieta Label, która po każdej zmianie pokazuje np. „Do zapłaty: 24 zł”.
• Gdy w polu Liczba nie ma liczby całkowitej od 1 do 10, Cena pokazuje „Błędna liczba biletów”, a przycisk Rezerwuj jest nieaktywny.
• Przycisk „Rezerwuj” (nazwa Rezerwuj) pokazuje MessageBox, np. „Dziady, bilety: 2, do zapłaty: 38 zł”.
• Tło okna: LightSteelBlue; przycisk: tło SteelBlue, biały tekst.`,
  hint: 'Napisz jedną metodę Przelicz() i wywołuj ją z obsługi każdego zdarzenia.', strongHint: 'Zdarzenia zgłaszają się już przy wczytywaniu okna. W metodzie Przelicz() sprawdź, czy ostatnia kontrolka istnieje: if (Rezerwuj == null) return;',
  code: xaml('Title="MainWindow" Width="480" Height="380"', '<Grid>\n\n</Grid>'),
  codeBehind: CS(['System.Windows', 'System.Windows.Controls'], START),
  solution: xaml('Title="Rezerwacja biletów" Width="480" Height="400" Background="LightSteelBlue"', `<StackPanel Margin="16">
    <Label Content="Film" />
    <ComboBox x:Name="Film" SelectedIndex="0">
        <ComboBoxItem Content="Rejs" />
        <ComboBoxItem Content="Dziady" />
        <ComboBoxItem Content="Znachor" />
    </ComboBox>
    <Label Content="Liczba biletów" />
    <TextBox x:Name="Liczba" Text="1" TextChanged="Liczba_TextChanged" />
    <RadioButton x:Name="Normalny" Content="Normalny" IsChecked="True" Checked="Opcja_Zmieniona" Margin="0,10,0,0" />
    <RadioButton x:Name="Ulgowy" Content="Ulgowy" Checked="Opcja_Zmieniona" />
    <CheckBox x:Name="Okulary" Content="Okulary 3D (+3 zł za bilet)" Checked="Opcja_Zmieniona" Unchecked="Opcja_Zmieniona" Margin="0,10" />
    <Label x:Name="Cena" Content="Do zapłaty: 24 zł" FontSize="18" />
    <Button x:Name="Rezerwuj" Content="Rezerwuj" Background="SteelBlue" Foreground="White" Click="Rezerwuj_Click" />
</StackPanel>`),
  solutionCode: CS(['System.Windows', 'System.Windows.Controls'], `private int suma = 24;

${START}

private void Przelicz()
{
    if (Rezerwuj == null)
    {
        return;
    }
    bool poprawna = int.TryParse(Liczba.Text, out int liczba) && liczba >= 1 && liczba <= 10;
    Rezerwuj.IsEnabled = poprawna;
    if (!poprawna)
    {
        Cena.Content = "Błędna liczba biletów";
        return;
    }
    int cenaBiletu = Ulgowy.IsChecked == true ? 16 : 24;
    if (Okulary.IsChecked == true)
    {
        cenaBiletu += 3;
    }
    suma = liczba * cenaBiletu;
    Cena.Content = $"Do zapłaty: {suma} zł";
}

private void Liczba_TextChanged(object sender, TextChangedEventArgs e)
{
    Przelicz();
}

private void Opcja_Zmieniona(object sender, RoutedEventArgs e)
{
    Przelicz();
}

private void Rezerwuj_Click(object sender, RoutedEventArgs e)
{
    MessageBox.Show($"{Film.Text}, bilety: {Liczba.Text}, do zapłaty: {suma} zł");
}`),
  appChecks: [
    ['Tytuł i kolory okna oraz przycisku', (app) => /Rezerwacja biletów/.test(app.rt.mainWindow.value('Title')) && /#b0c4de|lightsteelblue/i.test(app.rt.mainWindow.value('Background')?.f.css) && /#4682b4|steelblue/.test(color(app, 'Rezerwuj')) && /#ffffff|white/.test(color(app, 'Rezerwuj', 'Foreground'))],
    ['Lista filmów z wybraną pierwszą pozycją', (app) => app.items('Film').join() === 'Rejs,Dziady,Znachor' && app.text('Film') === 'Rejs'],
    ['Wartości początkowe i cena 24 zł', (app) => app.text('Liczba') === '1' && app.get('Normalny', 'IsChecked') === true && app.text('Cena').trim() === 'Do zapłaty: 24 zł'],
    ['Cena zależy od liczby i rodzaju biletu', (app) => { app.write('Liczba', '3'); const first = app.text('Cena'); app.toggle('Ulgowy', true); return /72 zł/.test(first) && /48 zł/.test(app.text('Cena')) }],
    ['Okulary dodają 3 zł do każdego biletu', (app) => { app.write('Liczba', '2').toggle('Okulary', true); const first = app.text('Cena'); app.toggle('Okulary', false); return /54 zł/.test(first) && /48 zł/.test(app.text('Cena')) }],
    ['Błędna liczba blokuje rezerwację', (app) => ['0', '11', 'dwa', ''].every((value) => { app.write('Liczba', value); return app.text('Cena').trim() === 'Błędna liczba biletów' && app.get('Rezerwuj', 'IsEnabled') === false })],
    ['Poprawna liczba ją przywraca', (app) => { app.write('Liczba', '0').write('Liczba', '10'); return app.get('Rezerwuj', 'IsEnabled') === true && /240 zł/.test(app.text('Cena')) }],
    ['Komunikat po rezerwacji', (app) => { app.pick('Film', 1).write('Liczba', '2').toggle('Ulgowy', true).toggle('Okulary', true).click('Rezerwuj'); return app.dialog()?.text.trim() === 'Dziady, bilety: 2, do zapłaty: 38 zł' || `Komunikat: ${app.dialog()?.text ?? 'brak'}` }],
  ],
})
