// Aplikacja mobilna na egzaminie INF.04: .NET MAUI. Warunki obsługują kontrolki uruchomionej strony.
const CS = (body, before = '', usings = '') => `${usings}namespace AplikacjaMobilna;

${before}public partial class MainPage : ContentPage
{
${body.trim().split('\n').map((line) => line ? `    ${line}` : '').join('\n')}
}
`
const START = 'public MainPage()\n{\n    InitializeComponent();\n}'
const page = (body, attributes = '') => `<?xml version="1.0" encoding="utf-8" ?>
<ContentPage xmlns="http://schemas.microsoft.com/dotnet/2021/maui"
             xmlns:x="http://schemas.microsoft.com/winfx/2009/xaml"
             x:Class="AplikacjaMobilna.MainPage"${attributes ? `\n             ${attributes}` : ''}>
${body.trim().split('\n').map((line) => line ? `    ${line}` : '').join('\n')}
</ContentPage>
`
const EMPTY = '<VerticalStackLayout Padding="20" Spacing="12">\n\n</VerticalStackLayout>'
const maui = (task) => ({ workspace: 'maui', ...task })
const pageColor = (app) => String(app.rt.page.value('BackgroundColor')?.f.css || '').toLowerCase()
const number = (text) => Number(/-?\d+/.exec(text)?.[0] ?? NaN)

export const mobileTasks = [
  maui({
    id: 'inf04-maui-sprzet', category: 'inf04-mobile', level: 'ŁATWY', title: 'Domowe urządzenia',
    task: `Aplikacja steruje pralką i odkurzaczem.
• Pole Entry o nazwie Numer z tekstem zastępczym „Podaj nr prania 1..12” i klawiaturą numeryczną, przycisk „Zatwierdź”, pod nim Label NumerPrania z tekstem „Numer prania: nie podano”.
• „Zatwierdź” wpisuje numer, np. „Numer prania: 5”. Gdy wpisano coś innego niż liczba 1–12, tekst się nie zmienia.
• Przycisk Odkurzacz z tekstem „Włącz” i Label Stan z tekstem „Odkurzacz wyłączony”. Kliknięcie zmienia teksty na „Wyłącz” i „Odkurzacz włączony”, a kolejne je przywraca.`,
    hint: 'W MAUI tekst mają właściwości Text i Placeholder, a kliknięcie zgłasza zdarzenie Clicked.',
    strongHint: 'if (int.TryParse(Numer.Text, out int numer) && numer >= 1 && numer <= 12) ustawia Label. Stan odkurzacza trzymaj w polu bool.',
    code: page(EMPTY, 'Title="Urządzenia"'), codeBehind: CS(START),
    solution: page(`<VerticalStackLayout Padding="20" Spacing="12">
    <Label Text="Pralka" FontSize="24" />
    <Entry x:Name="Numer" Placeholder="Podaj nr prania 1..12" Keyboard="Numeric" />
    <Button Text="Zatwierdź" Clicked="Zatwierdz_Clicked" />
    <Label x:Name="NumerPrania" Text="Numer prania: nie podano" />
    <Label Text="Odkurzacz" FontSize="24" />
    <Button x:Name="Odkurzacz" Text="Włącz" Clicked="Odkurzacz_Clicked" />
    <Label x:Name="Stan" Text="Odkurzacz wyłączony" />
</VerticalStackLayout>`, 'Title="Urządzenia"'),
    solutionCode: CS(`private bool wlaczony = false;

${START}

private void Zatwierdz_Clicked(object sender, EventArgs e)
{
    if (int.TryParse(Numer.Text, out int numer) && numer >= 1 && numer <= 12)
    {
        NumerPrania.Text = $"Numer prania: {numer}";
    }
}

private void Odkurzacz_Clicked(object sender, EventArgs e)
{
    wlaczony = !wlaczony;
    Odkurzacz.Text = wlaczony ? "Wyłącz" : "Włącz";
    Stan.Text = wlaczony ? "Odkurzacz włączony" : "Odkurzacz wyłączony";
}`),
    appChecks: [
      ['Pole z tekstem zastępczym i klawiaturą numeryczną', (app) => app.type('Numer') === 'Entry' && app.get('Numer', 'Placeholder') === 'Podaj nr prania 1..12' && app.get('Numer', 'Keyboard') === 'Numeric'],
      ['Teksty początkowe', (app) => app.text('NumerPrania') === 'Numer prania: nie podano' && app.text('Stan') === 'Odkurzacz wyłączony' && app.text('Odkurzacz') === 'Włącz'],
      ['„Zatwierdź” wpisuje numer od 1 do 12', (app) => ['1', '5', '12'].every((value) => { app.write('Numer', value).click('Zatwierdź'); return app.text('NumerPrania') === `Numer prania: ${value}` })],
      ['Błędny numer niczego nie zmienia', (app) => { app.write('Numer', '7').click('Zatwierdź'); return ['0', '13', 'abc', ''].every((value) => { app.write('Numer', value).click('Zatwierdź'); return app.text('NumerPrania') === 'Numer prania: 7' }) }],
      ['Przycisk odkurzacza przełącza stan', (app) => { app.click('Odkurzacz'); const on = app.text('Stan') === 'Odkurzacz włączony' && app.text('Odkurzacz') === 'Wyłącz'; app.click('Odkurzacz'); return on && app.text('Stan') === 'Odkurzacz wyłączony' && app.text('Odkurzacz') === 'Włącz' }],
    ],
  }),
  maui({
    id: 'inf04-maui-kosci', category: 'inf04-mobile', level: 'ŚREDNI', title: 'Gra w kości',
    task: `Aplikacja rzuca pięcioma kośćmi.
• Pięć obrazów Image o nazwach K1–K5. Na początku każdy pokazuje pytanie.png.
• Przycisk „RZUĆ KOŚĆMI” losuje pięć liczb 1–6 i ustawia obrazy kostka1.png … kostka6.png.
• Label Wynik pokazuje „Wynik tego losowania: …” (suma oczek), a Label Suma „Wynik gry: …” (suma ze wszystkich rzutów). Na początku oba mają 0.
• Przycisk „RESETUJ WYNIK” przywraca pytajniki i zera.
Obrazy są już w projekcie.`,
    hint: 'Obrazy zbierz w konstruktorze do tablicy Image[], żeby ustawiać je w pętli.',
    strongHint: 'private Image[] kosci; w konstruktorze po InitializeComponent(): kosci = new Image[] { K1, K2, K3, K4, K5 };',
    code: page(EMPTY, 'Title="Gra w kości"'), codeBehind: CS(START),
    solution: page(`<VerticalStackLayout Padding="20" Spacing="14">
    <HorizontalStackLayout Spacing="6" HorizontalOptions="Center">
        <Image x:Name="K1" Source="pytanie.png" WidthRequest="48" HeightRequest="48" />
        <Image x:Name="K2" Source="pytanie.png" WidthRequest="48" HeightRequest="48" />
        <Image x:Name="K3" Source="pytanie.png" WidthRequest="48" HeightRequest="48" />
        <Image x:Name="K4" Source="pytanie.png" WidthRequest="48" HeightRequest="48" />
        <Image x:Name="K5" Source="pytanie.png" WidthRequest="48" HeightRequest="48" />
    </HorizontalStackLayout>
    <Button Text="RZUĆ KOŚĆMI" Clicked="Rzuc_Clicked" />
    <Label x:Name="Wynik" Text="Wynik tego losowania: 0" />
    <Label x:Name="Suma" Text="Wynik gry: 0" />
    <Button Text="RESETUJ WYNIK" Clicked="Resetuj_Clicked" />
</VerticalStackLayout>`, 'Title="Gra w kości"'),
    solutionCode: CS(`private readonly Random losowe = new Random();
private readonly Image[] kosci;
private int wynikGry = 0;

public MainPage()
{
    InitializeComponent();
    kosci = new Image[] { K1, K2, K3, K4, K5 };
}

private void Rzuc_Clicked(object sender, EventArgs e)
{
    int wynik = 0;
    foreach (Image kosc in kosci)
    {
        int oczka = losowe.Next(1, 7);
        kosc.Source = $"kostka{oczka}.png";
        wynik += oczka;
    }
    wynikGry += wynik;
    PokazWyniki(wynik);
}

private void Resetuj_Clicked(object sender, EventArgs e)
{
    foreach (Image kosc in kosci)
    {
        kosc.Source = "pytanie.png";
    }
    wynikGry = 0;
    PokazWyniki(0);
}

private void PokazWyniki(int wynik)
{
    Wynik.Text = $"Wynik tego losowania: {wynik}";
    Suma.Text = $"Wynik gry: {wynikGry}";
}`),
    appChecks: (() => {
      const names = ['K1', 'K2', 'K3', 'K4', 'K5']
      const values = (app) => names.map((name) => number(app.get(name, 'Source').replace(/^.*kostka/, '')))
      return [
        ['Pięć pytajników i zera na początku', (app) => names.every((name) => app.type(name) === 'Image' && app.get(name, 'Source') === 'pytanie.png') && app.text('Wynik') === 'Wynik tego losowania: 0' && app.text('Suma') === 'Wynik gry: 0'],
        ['Rzut pokazuje kości 1–6', (app) => { const seen = new Set(); for (let i = 0; i < 40; i += 1) { app.click('RZUĆ KOŚĆMI'); if (!names.every((name) => /^kostka[1-6]\.png$/.test(app.get(name, 'Source')))) return `Obraz: ${app.get('K1', 'Source')}`; values(app).forEach((value) => seen.add(value)) } return seen.size === 6 }],
        ['Wynik losowania to suma oczek', (app) => { app.click('RZUĆ KOŚĆMI'); return number(app.text('Wynik')) === values(app).reduce((a, b) => a + b, 0) }],
        ['Wynik gry sumuje kolejne rzuty', (app) => { let total = 0; for (let i = 0; i < 3; i += 1) { app.click('RZUĆ KOŚĆMI'); total += values(app).reduce((a, b) => a + b, 0) } return number(app.text('Suma')) === total }],
        ['„RESETUJ WYNIK” przywraca stan początkowy', (app) => { app.click('RZUĆ KOŚĆMI').click('RESETUJ WYNIK'); return names.every((name) => app.get(name, 'Source') === 'pytanie.png') && number(app.text('Wynik')) === 0 && number(app.text('Suma')) === 0 }],
      ]
    })(),
  }),
  maui({
    id: 'inf04-maui-notatki', category: 'inf04-mobile', level: 'ŚREDNI', title: 'Lista notatek',
    task: `Aplikacja „MojeNotatki” przechowuje notatki na liście.
• ListView o nazwie Lista pokazuje początkowo: „Zakupy: chleb, masło, ser”, „Do zrobienia: obiad, umyć podłogi”, „Weekend: kino, spacer z psem”.
• Pole Entry o nazwie Nowa i przycisk „DODAJ”. Przycisk dopisuje notatkę na koniec listy i czyści pole. Pustej notatki nie dodawaj.
• Dotknięcie elementu listy pokazuje okno DisplayAlert z tytułem „Notatka” i jej treścią.`,
    hint: 'Lista odświeża się sama, gdy jej źródłem jest ObservableCollection<string>.',
    strongHint: 'W konstruktorze: Lista.ItemsSource = notatki; Zdarzenie ItemTapped przekazuje wybrany element w e.Item.',
    code: page(EMPTY, 'Title="MojeNotatki"'), codeBehind: CS(START, '', 'using System.Collections.ObjectModel;\n\n'),
    solution: page(`<VerticalStackLayout Padding="20" Spacing="12">
    <ListView x:Name="Lista" ItemTapped="Lista_ItemTapped" />
    <Entry x:Name="Nowa" Placeholder="Treść notatki" />
    <Button Text="DODAJ" Clicked="Dodaj_Clicked" />
</VerticalStackLayout>`, 'Title="MojeNotatki"'),
    solutionCode: CS(`private readonly ObservableCollection<string> notatki = new ObservableCollection<string>
{
    "Zakupy: chleb, masło, ser",
    "Do zrobienia: obiad, umyć podłogi",
    "Weekend: kino, spacer z psem"
};

public MainPage()
{
    InitializeComponent();
    Lista.ItemsSource = notatki;
}

private void Dodaj_Clicked(object sender, EventArgs e)
{
    if (string.IsNullOrWhiteSpace(Nowa.Text))
    {
        return;
    }
    notatki.Add(Nowa.Text);
    Nowa.Text = "";
}

private async void Lista_ItemTapped(object sender, ItemTappedEventArgs e)
{
    await DisplayAlert("Notatka", e.Item.ToString(), "OK");
}`, '', 'using System.Collections.ObjectModel;\n\n'),
    appChecks: [
      ['Trzy notatki na początku', (app) => app.items('Lista').join('|') === 'Zakupy: chleb, masło, ser|Do zrobienia: obiad, umyć podłogi|Weekend: kino, spacer z psem'],
      ['„DODAJ” dopisuje notatkę na końcu', (app) => { app.write('Nowa', 'Egzamin: INF.04').click('DODAJ'); return app.items('Lista').length === 4 && app.items('Lista')[3] === 'Egzamin: INF.04' }],
      ['Po dodaniu pole jest puste', (app) => { app.write('Nowa', 'Abc').click('DODAJ'); return app.text('Nowa') === '' }],
      ['Pusta notatka nie trafia na listę', (app) => { app.click('DODAJ').write('Nowa', '   ').click('DODAJ'); return app.items('Lista').length === 3 }],
      ['Dotknięcie pokazuje treść w oknie', (app) => { app.pick('Lista', 2); const box = app.dialog(); return box?.title === 'Notatka' && box.text === 'Weekend: kino, spacer z psem' }],
    ],
  }),
  maui({
    id: 'inf04-maui-galeria', category: 'inf04-mobile', level: 'ŚREDNI', title: 'Galeria kotów',
    task: `Aplikacja „Galeria” pokazuje zdjęcia kot1.jpg … kot4.jpg.
• Image o nazwie Zdjecie, na początku kot1.jpg.
• Przyciski „Poprzedni” i „Następny” zmieniają zdjęcie. Za ostatnim jest pierwsze, a przed pierwszym ostatnie.
• Pole Entry o nazwie Numer, na początku 1, zawsze pokazuje numer zdjęcia. Wpisanie liczby 1–4 od razu zmienia zdjęcie; inne wartości niczego nie zmieniają.
• Przełącznik Switch o nazwie Tlo z opisem „Niebieskie tło” zmienia tło strony na #1565C0, a wyłączony przywraca kolor #2E7D32, który obowiązuje na początku.`,
    hint: 'Numer bieżącego zdjęcia trzymaj w polu klasy, a zmianę ekranu wykonuj w jednej metodzie Pokaz(numer).',
    strongHint: 'Następny: Pokaz(numer % 4 + 1). Poprzedni: Pokaz(numer == 1 ? 4 : numer - 1). Kolor: Color.FromArgb("#1565C0").',
    code: page(EMPTY, 'Title="Galeria"'), codeBehind: CS(START),
    solution: page(`<VerticalStackLayout Padding="20" Spacing="12">
    <Image x:Name="Zdjecie" Source="kot1.jpg" HeightRequest="200" />
    <Grid ColumnDefinitions="*,*" ColumnSpacing="10">
        <Button Text="Poprzedni" Clicked="Poprzedni_Clicked" />
        <Button Text="Następny" Grid.Column="1" Clicked="Nastepny_Clicked" />
    </Grid>
    <Entry x:Name="Numer" Text="1" Keyboard="Numeric" TextColor="White" TextChanged="Numer_TextChanged" />
    <HorizontalStackLayout Spacing="10">
        <Switch x:Name="Tlo" Toggled="Tlo_Toggled" />
        <Label Text="Niebieskie tło" TextColor="White" VerticalOptions="Center" />
    </HorizontalStackLayout>
</VerticalStackLayout>`, 'Title="Galeria" BackgroundColor="#2E7D32"'),
    solutionCode: CS(`private const int LiczbaZdjec = 4;
private int numer = 1;

${START}

private void Pokaz(int nowyNumer)
{
    numer = nowyNumer;
    Zdjecie.Source = $"kot{numer}.jpg";
    Numer.Text = numer.ToString();
}

private void Poprzedni_Clicked(object sender, EventArgs e)
{
    Pokaz(numer == 1 ? LiczbaZdjec : numer - 1);
}

private void Nastepny_Clicked(object sender, EventArgs e)
{
    Pokaz(numer % LiczbaZdjec + 1);
}

private void Numer_TextChanged(object sender, TextChangedEventArgs e)
{
    if (int.TryParse(e.NewTextValue, out int wpisany) && wpisany >= 1 && wpisany <= LiczbaZdjec)
    {
        Pokaz(wpisany);
    }
}

private void Tlo_Toggled(object sender, ToggledEventArgs e)
{
    BackgroundColor = Color.FromArgb(e.Value ? "#1565C0" : "#2E7D32");
}`),
    appChecks: [
      ['Na początku widać pierwsze zdjęcie i numer 1', (app) => app.get('Zdjecie', 'Source') === 'kot1.jpg' && app.text('Numer') === '1'],
      ['„Następny” przechodzi przez wszystkie zdjęcia w kółko', (app) => ['kot2.jpg', 'kot3.jpg', 'kot4.jpg', 'kot1.jpg'].every((name) => { app.click('Następny'); return app.get('Zdjecie', 'Source') === name })],
      ['„Poprzedni” z pierwszego prowadzi do ostatniego', (app) => { app.click('Poprzedni'); const last = app.get('Zdjecie', 'Source'); app.click('Poprzedni'); return last === 'kot4.jpg' && app.get('Zdjecie', 'Source') === 'kot3.jpg' }],
      ['Pole Numer pokazuje numer zdjęcia', (app) => { app.click('Następny').click('Następny'); return app.text('Numer') === '3' }],
      ['Wpisany numer zmienia zdjęcie, a błędny nie', (app) => { app.write('Numer', '4'); const good = app.get('Zdjecie', 'Source') === 'kot4.jpg'; for (const value of ['9', '0', 'x', '']) app.write('Numer', value); return good && app.get('Zdjecie', 'Source') === 'kot4.jpg' }],
      ['Przełącznik zmienia tło strony', (app) => { const start = pageColor(app); app.toggle('Tlo', true); const blue = pageColor(app); app.toggle('Tlo', false); return start === '#2e7d32' && blue === '#1565c0' && pageColor(app) === '#2e7d32' }],
    ],
  }),
  maui({
    id: 'inf04-maui-czcionka', category: 'inf04-mobile', level: 'ŁATWY', title: 'Właściwości czcionki',
    task: `Aplikacja zmienia wygląd cytatu.
• Label o nazwie Cytat, na początku „Dzień dobry”, rozmiar czcionki 20.
• Slider o nazwie Rozmiar, zakres 10–40, wartość początkowa 20. Przesuwanie zmienia rozmiar czcionki cytatu, a Label OpisRozmiaru pokazuje „Rozmiar: 20” (liczba całkowita).
• Przycisk „Następny” pokazuje kolejno „Dzień dobry”, „Good morning”, „Buenos dias” i wraca do pierwszego.
• Dotknięcie cytatu (TapGestureRecognizer) przełącza pogrubienie.`,
    hint: 'W XAML ustaw Maximum przed Minimum i Value, bo domyślny zakres suwaka to 0–1.',
    strongHint: '<Label.GestureRecognizers><TapGestureRecognizer Tapped="Cytat_Tapped" /></Label.GestureRecognizers>, a w C# Cytat.FontAttributes = FontAttributes.Bold.',
    code: page(EMPTY, 'Title="Czcionka"'), codeBehind: CS(START),
    solution: page(`<VerticalStackLayout Padding="20" Spacing="14">
    <Label x:Name="OpisRozmiaru" Text="Rozmiar: 20" />
    <Slider x:Name="Rozmiar" Maximum="40" Minimum="10" Value="20" ValueChanged="Rozmiar_ValueChanged" />
    <Label x:Name="Cytat" Text="Dzień dobry" FontSize="20" HorizontalOptions="Center">
        <Label.GestureRecognizers>
            <TapGestureRecognizer Tapped="Cytat_Tapped" />
        </Label.GestureRecognizers>
    </Label>
    <Button Text="Następny" Clicked="Nastepny_Clicked" />
</VerticalStackLayout>`, 'Title="Czcionka"'),
    solutionCode: CS(`private readonly string[] cytaty = { "Dzień dobry", "Good morning", "Buenos dias" };
private int indeks = 0;

${START}

private void Rozmiar_ValueChanged(object sender, ValueChangedEventArgs e)
{
    Cytat.FontSize = e.NewValue;
    OpisRozmiaru.Text = $"Rozmiar: {(int)e.NewValue}";
}

private void Nastepny_Clicked(object sender, EventArgs e)
{
    indeks = (indeks + 1) % cytaty.Length;
    Cytat.Text = cytaty[indeks];
}

private void Cytat_Tapped(object sender, TappedEventArgs e)
{
    Cytat.FontAttributes = Cytat.FontAttributes == FontAttributes.Bold ? FontAttributes.None : FontAttributes.Bold;
}`),
    appChecks: [
      ['Ustawienia początkowe', (app) => app.text('Cytat') === 'Dzień dobry' && app.get('Cytat', 'FontSize') === 20 && app.get('Rozmiar', 'Minimum') === 10 && app.get('Rozmiar', 'Maximum') === 40 && app.get('Rozmiar', 'Value') === 20 && app.text('OpisRozmiaru') === 'Rozmiar: 20'],
      ['Suwak zmienia rozmiar czcionki', (app) => { app.slide('Rozmiar', 33); return Math.round(app.get('Cytat', 'FontSize')) === 33 }],
      ['Opis pokazuje liczbę całkowitą', (app) => { app.slide('Rozmiar', 25.2); return app.text('OpisRozmiaru') === 'Rozmiar: 25' }],
      ['„Następny” zmienia cytaty w kółko', (app) => ['Good morning', 'Buenos dias', 'Dzień dobry'].every((text) => { app.click('Następny'); return app.text('Cytat') === text })],
      ['Dotknięcie przełącza pogrubienie', (app) => { app.click('Cytat'); const bold = app.get('Cytat', 'FontAttributes') === 'Bold'; app.click('Cytat'); return bold && app.get('Cytat', 'FontAttributes') === 'None' }],
    ],
  }),
]

export const examMobile = maui({
  id: 'inf04-egz-maui', category: 'inf04-exam', level: 'EGZAMIN', title: 'Aplikacja mobilna: warsztat rowerowy',
  task: `Wykonaj aplikację „Warsztat rowerowy”. Kontrolki nazwij tak jak w opisie.
• Wlasciciel — pole Entry z tekstem zastępczym „Imię i nazwisko”.
• Rodzaj — lista Picker z pozycjami: Miejski, Górski, Szosowy; tytuł „Rodzaj roweru”.
• Wiek — Slider od 0 do 20; obok Label OpisWieku, na początku „Wiek roweru: 0”. Wybór „Górski” zmienia maksimum suwaka na 15, „Szosowy” na 10, a „Miejski” na 20.
• Pilne — przełącznik Switch z opisem „Naprawa pilna (+50 zł)”.
• Koszt — Label, na początku „Koszt: 80 zł”. Włączenie przełącznika zmienia go na „Koszt: 130 zł”, wyłączenie przywraca 80 zł.
• Przycisk „Zapisz zgłoszenie” pokazuje DisplayAlert z tytułem „Zgłoszenie” i tekstem, np. „Jan Kos, Górski, wiek: 4, koszt: 130 zł”.
• Gdy brakuje właściciela albo rodzaju, okno ma tytuł „Błąd” i tekst „Uzupełnij dane”.
• Tło strony: Honeydew; przycisk: tło SeaGreen, biały tekst.`,
  hint: 'Picker bez wyboru ma SelectedIndex równy -1.', strongHint: 'Maksimum suwaka ustaw w SelectedIndexChanged. Gdy nowe maksimum jest mniejsze od wartości, suwak sam ją zmniejszy.',
  code: page('<VerticalStackLayout>\n\n</VerticalStackLayout>'), codeBehind: CS(START),
  solution: page(`<VerticalStackLayout Padding="20" Spacing="12">
    <Entry x:Name="Wlasciciel" Placeholder="Imię i nazwisko" />
    <Picker x:Name="Rodzaj" Title="Rodzaj roweru" SelectedIndexChanged="Rodzaj_SelectedIndexChanged">
        <Picker.Items>
            <x:String>Miejski</x:String>
            <x:String>Górski</x:String>
            <x:String>Szosowy</x:String>
        </Picker.Items>
    </Picker>
    <Label x:Name="OpisWieku" Text="Wiek roweru: 0" />
    <Slider x:Name="Wiek" Maximum="20" ValueChanged="Wiek_ValueChanged" />
    <HorizontalStackLayout Spacing="10">
        <Switch x:Name="Pilne" Toggled="Pilne_Toggled" />
        <Label Text="Naprawa pilna (+50 zł)" VerticalOptions="Center" />
    </HorizontalStackLayout>
    <Label x:Name="Koszt" Text="Koszt: 80 zł" FontSize="22" />
    <Button Text="Zapisz zgłoszenie" BackgroundColor="SeaGreen" TextColor="White" Clicked="Zapisz_Clicked" />
</VerticalStackLayout>`, 'Title="Warsztat rowerowy" BackgroundColor="Honeydew"'),
  solutionCode: CS(`private const int CenaPodstawowa = 80;
private const int DoplataPilne = 50;
private int koszt = CenaPodstawowa;

${START}

private void Rodzaj_SelectedIndexChanged(object sender, EventArgs e)
{
    switch (Rodzaj.SelectedItem)
    {
        case "Górski":
            Wiek.Maximum = 15;
            break;
        case "Szosowy":
            Wiek.Maximum = 10;
            break;
        default:
            Wiek.Maximum = 20;
            break;
    }
}

private void Wiek_ValueChanged(object sender, ValueChangedEventArgs e)
{
    OpisWieku.Text = $"Wiek roweru: {(int)e.NewValue}";
}

private void Pilne_Toggled(object sender, ToggledEventArgs e)
{
    koszt = e.Value ? CenaPodstawowa + DoplataPilne : CenaPodstawowa;
    Koszt.Text = $"Koszt: {koszt} zł";
}

private async void Zapisz_Clicked(object sender, EventArgs e)
{
    if (string.IsNullOrWhiteSpace(Wlasciciel.Text) || Rodzaj.SelectedIndex == -1)
    {
        await DisplayAlert("Błąd", "Uzupełnij dane", "OK");
        return;
    }
    await DisplayAlert("Zgłoszenie", $"{Wlasciciel.Text}, {Rodzaj.SelectedItem}, wiek: {(int)Wiek.Value}, koszt: {koszt} zł", "OK");
}`),
  appChecks: [
    ['Tytuł lub nagłówek „Warsztat rowerowy” i kolory', (app) => (/Warsztat rowerowy/.test(app.rt.page.value('Title')) || app.says('Warsztat rowerowy')) && /#f0fff0/.test(pageColor(app)) && /#2e8b57/.test(app.get('Zapisz zgłoszenie', 'BackgroundColor')) && /#ffffff/.test(app.get('Zapisz zgłoszenie', 'TextColor'))],
    ['Pole, lista i teksty początkowe', (app) => app.get('Wlasciciel', 'Placeholder') === 'Imię i nazwisko' && app.items('Rodzaj').join() === 'Miejski,Górski,Szosowy' && app.text('OpisWieku') === 'Wiek roweru: 0' && app.text('Koszt') === 'Koszt: 80 zł'],
    ['Suwak pokazuje wiek liczbą całkowitą', (app) => { app.slide('Wiek', 7.4); return app.text('OpisWieku') === 'Wiek roweru: 7' }],
    ['Rodzaj roweru zmienia maksimum suwaka', (app) => [[1, 15], [2, 10], [0, 20]].every(([index, limit]) => { app.pick('Rodzaj', index); return app.get('Wiek', 'Maximum') === limit })],
    ['Przełącznik zmienia koszt', (app) => { app.toggle('Pilne', true); const extra = app.text('Koszt'); app.toggle('Pilne', false); return extra === 'Koszt: 130 zł' && app.text('Koszt') === 'Koszt: 80 zł' }],
    ['Zgłoszenie pokazuje komplet danych', (app) => { app.write('Wlasciciel', 'Jan Kos').pick('Rodzaj', 1).slide('Wiek', 4).toggle('Pilne', true).click('Zapisz zgłoszenie'); const box = app.dialog(); return (box?.title === 'Zgłoszenie' && box.text === 'Jan Kos, Górski, wiek: 4, koszt: 130 zł') || `Okno: ${box ? `${box.title} — ${box.text}` : 'brak'}` }],
    ['Brak właściciela daje błąd', (app) => { app.pick('Rodzaj', 0).click('Zapisz zgłoszenie'); const box = app.dialog(); return box?.title === 'Błąd' && box.text === 'Uzupełnij dane' }],
    ['Brak rodzaju daje błąd', (app) => { app.write('Wlasciciel', 'Jan Kos').click('Zapisz zgłoszenie'); return app.dialog()?.title === 'Błąd' }],
  ],
})
