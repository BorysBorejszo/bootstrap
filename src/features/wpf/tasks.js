export const wpfTaskCategories = [
  { id: 'xaml-basics', title: 'Podstawy XAML' },
  { id: 'layout', title: 'Układ okna' },
  { id: 'controls', title: 'Kontrolki i zdarzenia' },
]

export const wpfTasks = [
  {
    id: 'wpf-hello-window', category: 'xaml-basics', level: 'ŁATWY', title: 'Pierwsze okno WPF',
    task: 'Ustaw tytuł okna na „Moja aplikacja”, zmień jego rozmiar i dodaj do siatki nagłówek TextBlock o nazwie ProjectTitle z tekstem „Witaj, WPF!”.',
    hint: 'Właściwości okna ustawiasz w tagu Window. Dodaj do niego xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml", aby użyć x:Name.',
    code: `<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"\n        Title="Moja aplikacja" Width="480" Height="320">\n    <Grid>\n        <TextBlock Text="Witaj, WPF!" FontSize="28"\n                   HorizontalAlignment="Center" VerticalAlignment="Center" />\n    </Grid>\n</Window>`,
    validate: (code) => /<Window\b/.test(code) && /Title\s*=\s*"Moja aplikacja"/.test(code) && /<TextBlock\b/.test(code) && /Text\s*=\s*"Witaj, WPF!"/.test(code) && /x:Name\s*=\s*"ProjectTitle"/.test(code),
    codeBehind: `using System.Windows;\n\nnamespace WpfCourse;\n\npublic partial class MainWindow : Window\n{\n    public MainWindow()\n    {\n        InitializeComponent();\n    }\n}`,
  },
  {
    id: 'wpf-window-properties', category: 'xaml-basics', level: 'ŁATWY', title: 'Właściwości okna',
    task: 'Ustaw tytuł okna na „Notatnik”, szerokość 600, wysokość 400, zezwól na zmianę rozmiaru i wyśrodkuj je na ekranie. Dodaj TextBlock z krótką instrukcją.',
    hint: 'Właściwości Title, Width, Height i WindowStartupLocation trafiają do atrybutów elementu Window.',
    code: `<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"\n        Title="Notatnik" Width="600" Height="400" WindowStartupLocation="CenterScreen">\n    <Grid>\n        <TextBlock Text="Wpisz swoją notatkę" Margin="20" />\n    </Grid>\n</Window>`,
    validate: (code) => /Title\s*=\s*"Notatnik"/.test(code) && /Width\s*=\s*"600"/.test(code) && /Height\s*=\s*"400"/.test(code) && /WindowStartupLocation\s*=\s*"CenterScreen"/.test(code) && /ResizeMode\s*=\s*"CanResize"/.test(code) && /<TextBlock\b/.test(code),
    codeBehind: `using System.Windows;\n\nnamespace WpfCourse;\n\npublic partial class MainWindow : Window\n{\n    public MainWindow() => InitializeComponent();\n}`,
  },
  {
    id: 'wpf-stackpanel', category: 'layout', level: 'ŁATWY', title: 'Układ StackPanel',
    task: 'Ułóż pionowo etykietę i pole tekstowe w StackPanel. Oddziel je odstępem 8 pikseli: ustaw Margin="0,0,0,8" na etykiecie. Szerokość pola ustaw na 240 pikseli.',
    hint: 'StackPanel z Orientation="Vertical" układa dzieci jedno pod drugim. Margin ustawia odstęp zewnętrzny w kolejności: lewy, górny, prawy, dolny.',
    code: `<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"\n        Title="Formularz" Width="420" Height="260">\n    <StackPanel Orientation="Vertical" Margin="24">\n        <TextBlock Text="Twoje imię" />\n        <TextBox />\n    </StackPanel>\n</Window>`,
    validate: (code) => /<StackPanel\b/.test(code) && /Orientation\s*=\s*"Vertical"/.test(code) && /(Spacing\s*=\s*"8"|Margin\s*=\s*"0,\s*0,\s*0,\s*8")/.test(code) && /<TextBlock\b/.test(code) && /<TextBox\b/.test(code) && /Width\s*=\s*"240"/.test(code),
    codeBehind: `using System.Windows;\n\nnamespace WpfCourse;\n\npublic partial class MainWindow : Window\n{\n    public MainWindow() => InitializeComponent();\n}`,
  },
  {
    id: 'wpf-grid', category: 'layout', level: 'ŚREDNI', title: 'Siatka z wierszami i kolumnami',
    task: 'Zbuduj widok z nagłówkiem o nazwie PanelTitle oraz dwoma przyciskami. Grid ma mieć dwa wiersze i dwie kolumny; nagłówek zajmuje obie kolumny, a przyciski umieść w drugim wierszu.',
    hint: 'Dodaj przestrzeń nazw x: w Window, zdefiniuj RowDefinitions i ColumnDefinitions. Do połączenia komórek użyj Grid.ColumnSpan="2".',
    code: `<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"\n        Title="Panel" Width="500" Height="300">\n    <Grid Margin="20">\n        <Grid.RowDefinitions>\n            <RowDefinition Height="Auto" />\n            <RowDefinition Height="*" />\n        </Grid.RowDefinitions>\n        <Grid.ColumnDefinitions>\n            <ColumnDefinition Width="*" />\n            <ColumnDefinition Width="*" />\n        </Grid.ColumnDefinitions>\n        <TextBlock Text="Panel sterowania" Grid.ColumnSpan="2" FontSize="24" />\n        <Button Content="Zapisz" Grid.Row="1" Grid.Column="0" Margin="4" />\n        <Button Content="Anuluj" Grid.Row="1" Grid.Column="1" Margin="4" />\n    </Grid>\n</Window>`,
    validate: (code) => /<Grid\.RowDefinitions>/.test(code) && /<Grid\.ColumnDefinitions>/.test(code) && /ColumnSpan\s*=\s*"2"/.test(code) && /x:Name\s*=\s*"PanelTitle"/.test(code) && (code.match(/<Button\b/g) || []).length >= 2 && /Grid\.Row\s*=\s*"1"/.test(code),
    codeBehind: `using System.Windows;\n\nnamespace WpfCourse;\n\npublic partial class MainWindow : Window\n{\n    public MainWindow() => InitializeComponent();\n\n    private void Save_Click(object sender, RoutedEventArgs e)\n    {\n        MessageBox.Show("Zapisano");\n    }\n}`,
  },
  {
    id: 'wpf-button-event', category: 'controls', level: 'ŚREDNI', title: 'Przycisk i zdarzenie Click',
    task: 'Dodaj przycisk „Kliknij mnie” z obsługą Click="ShowMessage_Click". W pliku code-behind uzupełnij metodę tak, by zmieniła tekst etykiety statusu.',
    hint: 'W XAML nazwij etykietę x:Name="StatusText". W C# przypisz StatusText.Text = "Przycisk działa!".',
    code: `<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"\n        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"\n        Title="Zdarzenia" Width="420" Height="240">\n    <StackPanel Margin="24">\n        <TextBlock x:Name="StatusText" Text="Gotowy" Margin="0,0,0,12" />\n        <Button Content="Kliknij mnie" Click="Button_Click" />\n    </StackPanel>\n</Window>`,
    validate: (code) => /x:Name\s*=\s*"StatusText"/.test(code) && /Click\s*=\s*"ShowMessage_Click"/.test(code) && /Content\s*=\s*"Kliknij mnie"/.test(code),
    codeBehind: `using System.Windows;\n\nnamespace WpfCourse;\n\npublic partial class MainWindow : Window\n{\n    public MainWindow() => InitializeComponent();\n\n    private void ShowMessage_Click(object sender, RoutedEventArgs e)\n    {\n        StatusText.Text = "Przycisk działa!";\n    }\n}`,
  },
  {
    id: 'wpf-checkbox', category: 'controls', level: 'ŁATWY', title: 'Checkbox i opis opcji',
    task: 'Dodaj zaznaczony CheckBox z etykietą „Akceptuję regulamin” oraz TextBlock z instrukcją „Zaznacz pole, aby kontynuować”. Ułóż je pionowo w StackPanel.',
    hint: 'CheckBox używa właściwości Content. Tekst dodatkowy wyświetlisz kontrolką TextBlock.',
    code: `<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"\n        Title="Ustawienia" Width="420" Height="240">\n    <StackPanel Margin="24">\n        <TextBlock Text="Zaznacz pole, aby kontynuować" Margin="0,0,0,12" />\n        <CheckBox Content="Akceptuję regulamin" />\n    </StackPanel>\n</Window>`,
    validate: (code) => /<CheckBox\b/.test(code) && /Content\s*=\s*"Akceptuję regulamin"/.test(code) && /IsChecked\s*=\s*"True"/.test(code) && /<TextBlock\b/.test(code) && /Text\s*=\s*"Zaznacz pole, aby kontynuować"/.test(code) && /<StackPanel\b/.test(code),
    codeBehind: `using System.Windows;\n\nnamespace WpfCourse;\n\npublic partial class MainWindow : Window\n{\n    public MainWindow() => InitializeComponent();\n}`,
  },
]
