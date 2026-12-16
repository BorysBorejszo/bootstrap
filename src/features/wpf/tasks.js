import { wpfExtraCategories, wpfExtraTasks } from './bugsAndProject.js'
import { moreWpfTasks } from './moreTasks.js'

export const wpfStudyCategories = [
  { id: 'xaml-basics', title: 'Podstawy XAML' },
  { id: 'layout', title: 'Układ okna' },
  { id: 'controls', title: 'Kontrolki i zdarzenia' },
  { id: 'apps', title: 'Małe aplikacje' },
  { id: 'data', title: 'Dane i style' },
]
export const wpfTaskCategories = [...wpfStudyCategories, ...wpfExtraCategories]

// Proste odczytywanie znaczników, żeby warunki nie zależały od kolejności atrybutów.
const tags = (code, name) => code.replace(/<!--[\s\S]*?-->/g, '').match(new RegExp(`<${name}(?=[\\s/>])[^>]*>`, 'g')) || []
const has = (code, name, pattern = /./) => tags(code, name).some((tag) => pattern.test(tag))
const count = (code, name) => tags(code, name).length

export const wpfTasks = [
  {
    id: 'wpf-hello-window', category: 'xaml-basics', level: 'ŁATWY', title: 'Pierwsze okno WPF',
    task: 'Ustaw tytuł okna na „Moja aplikacja”, zmień jego rozmiar i dodaj do siatki nagłówek TextBlock o nazwie ProjectTitle z tekstem „Witaj, WPF!”.',
    hint: 'Właściwości okna ustawiasz w tagu Window. Nazwę kontrolki nadajesz atrybutem x:Name.',
    code: `<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"\n        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"\n        Title="MainWindow" Width="480" Height="320">\n    <Grid>\n\n    </Grid>\n</Window>`,
    requirements: (code) => [
      ['Tytuł okna „Moja aplikacja”', has(code, 'Window', /\bTitle\s*=\s*"Moja aplikacja"/)],
      ['Inny rozmiar niż 480 × 320', has(code, 'Window', /\b(Width|Height)\s*=/) && !has(code, 'Window', /\bWidth\s*=\s*"480"[^>]*\bHeight\s*=\s*"320"/)],
      ['TextBlock z tekstem „Witaj, WPF!”', has(code, 'TextBlock', /\bText\s*=\s*"Witaj, WPF!"/)],
      ['TextBlock ma nazwę ProjectTitle', has(code, 'TextBlock', /\bx:Name\s*=\s*"ProjectTitle"/)],
    ],
    solution: `<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"\n        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"\n        Title="Moja aplikacja" Width="600" Height="360">\n    <Grid>\n        <TextBlock x:Name="ProjectTitle" Text="Witaj, WPF!" FontSize="28"\n                   HorizontalAlignment="Center" VerticalAlignment="Center" />\n    </Grid>\n</Window>`,
    codeBehind: `using System.Windows;\n\nnamespace WpfCourse;\n\npublic partial class MainWindow : Window\n{\n    public MainWindow()\n    {\n        InitializeComponent();\n    }\n}`,
  },
  {
    id: 'wpf-window-properties', category: 'xaml-basics', level: 'ŁATWY', title: 'Właściwości okna',
    task: 'Ustaw tytuł okna na „Notatnik”, szerokość 600, wysokość 400, zezwól na zmianę rozmiaru (ResizeMode) i wyśrodkuj je na ekranie. Dodaj TextBlock z krótką instrukcją.',
    hint: 'Właściwości Title, Width, Height, ResizeMode i WindowStartupLocation trafiają do atrybutów elementu Window.',
    code: `<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"\n        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"\n        Title="MainWindow" Width="300" Height="200">\n    <Grid>\n\n    </Grid>\n</Window>`,
    requirements: (code) => [
      ['Tytuł okna „Notatnik”', has(code, 'Window', /\bTitle\s*=\s*"Notatnik"/)],
      ['Szerokość 600 i wysokość 400', has(code, 'Window', /\bWidth\s*=\s*"600"/) && has(code, 'Window', /\bHeight\s*=\s*"400"/)],
      ['Okno otwiera się na środku ekranu', has(code, 'Window', /\bWindowStartupLocation\s*=\s*"CenterScreen"/)],
      ['Zmiana rozmiaru ustawiona przez ResizeMode', has(code, 'Window', /\bResizeMode\s*=\s*"CanResize(WithGrip)?"/)],
      ['TextBlock z instrukcją', has(code, 'TextBlock', /\bText\s*=\s*"[^"]{3,}"/)],
    ],
    solution: `<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"\n        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"\n        Title="Notatnik" Width="600" Height="400"\n        WindowStartupLocation="CenterScreen" ResizeMode="CanResize">\n    <Grid>\n        <TextBlock Text="Wpisz swoją notatkę" Margin="20" />\n    </Grid>\n</Window>`,
    codeBehind: `using System.Windows;\n\nnamespace WpfCourse;\n\npublic partial class MainWindow : Window\n{\n    public MainWindow() => InitializeComponent();\n}`,
  },
  {
    id: 'wpf-stackpanel', category: 'layout', level: 'ŁATWY', title: 'Układ StackPanel',
    task: 'Etykieta i pole tekstowe są już w StackPanel. Oddziel je odstępem 8 pikseli: ustaw Margin="0,0,0,8" na etykiecie. Szerokość pola ustaw na 240 pikseli.',
    hint: 'StackPanel z Orientation="Vertical" układa dzieci jedno pod drugim. Margin ustawia odstęp zewnętrzny w kolejności: lewy, górny, prawy, dolny.',
    code: `<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"\n        Title="Formularz" Width="420" Height="260">\n    <StackPanel Orientation="Vertical" Margin="24">\n        <TextBlock Text="Twoje imię" />\n        <TextBox />\n    </StackPanel>\n</Window>`,
    requirements: (code) => [
      ['Kontrolki są w pionowym StackPanel', has(code, 'StackPanel') && !has(code, 'StackPanel', /Orientation\s*=\s*"Horizontal"/)],
      ['Etykieta ma dolny margines 8', has(code, '(?:TextBlock|Label)', /\bMargin\s*=\s*"0,\s*0,\s*0,\s*8"/)],
      ['Pole tekstowe ma szerokość 240', has(code, 'TextBox', /\bWidth\s*=\s*"240"/)],
    ],
    solution: `<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"\n        Title="Formularz" Width="420" Height="260">\n    <StackPanel Orientation="Vertical" Margin="24">\n        <TextBlock Text="Twoje imię" Margin="0,0,0,8" />\n        <TextBox Width="240" HorizontalAlignment="Left" />\n    </StackPanel>\n</Window>`,
    codeBehind: `using System.Windows;\n\nnamespace WpfCourse;\n\npublic partial class MainWindow : Window\n{\n    public MainWindow() => InitializeComponent();\n}`,
  },
  {
    id: 'wpf-grid', category: 'layout', level: 'ŚREDNI', title: 'Siatka z wierszami i kolumnami',
    task: 'Zbuduj widok z nagłówkiem o nazwie PanelTitle oraz dwoma przyciskami. Grid ma mieć dwa wiersze i dwie kolumny; nagłówek zajmuje obie kolumny, a przyciski umieść w drugim wierszu.',
    hint: 'Zdefiniuj RowDefinitions i ColumnDefinitions. Do połączenia komórek użyj Grid.ColumnSpan="2".',
    code: `<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"\n        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"\n        Title="Panel" Width="500" Height="300">\n    <Grid Margin="20">\n        <TextBlock Text="Panel sterowania" FontSize="24" />\n        <Button Content="Zapisz" Margin="4" />\n        <Button Content="Anuluj" Margin="4" />\n    </Grid>\n</Window>`,
    requirements: (code) => [
      ['Siatka ma dwa wiersze i dwie kolumny', count(code, 'RowDefinition') === 2 && count(code, 'ColumnDefinition') === 2],
      ['Nagłówek PanelTitle zajmuje obie kolumny', has(code, 'TextBlock', /(?=.*\bx:Name\s*=\s*"PanelTitle")(?=.*\bGrid\.ColumnSpan\s*=\s*"2")/s)],
      ['Dwa przyciski w drugim wierszu', tags(code, 'Button').filter((tag) => /\bGrid\.Row\s*=\s*"1"/.test(tag)).length >= 2],
      ['Przyciski są w różnych kolumnach', tags(code, 'Button').some((tag) => /\bGrid\.Column\s*=\s*"1"/.test(tag)) && tags(code, 'Button').some((tag) => !/\bGrid\.Column\s*=\s*"1"/.test(tag))],
    ],
    solution: `<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"\n        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"\n        Title="Panel" Width="500" Height="300">\n    <Grid Margin="20">\n        <Grid.RowDefinitions>\n            <RowDefinition Height="Auto" />\n            <RowDefinition Height="*" />\n        </Grid.RowDefinitions>\n        <Grid.ColumnDefinitions>\n            <ColumnDefinition Width="*" />\n            <ColumnDefinition Width="*" />\n        </Grid.ColumnDefinitions>\n        <TextBlock x:Name="PanelTitle" Text="Panel sterowania" Grid.ColumnSpan="2" FontSize="24" />\n        <Button Content="Zapisz" Grid.Row="1" Grid.Column="0" Margin="4" />\n        <Button Content="Anuluj" Grid.Row="1" Grid.Column="1" Margin="4" />\n    </Grid>\n</Window>`,
    codeBehind: `using System.Windows;\n\nnamespace WpfCourse;\n\npublic partial class MainWindow : Window\n{\n    public MainWindow() => InitializeComponent();\n\n    private void Save_Click(object sender, RoutedEventArgs e)\n    {\n        MessageBox.Show("Zapisano");\n    }\n}`,
  },
  {
    id: 'wpf-button-event', category: 'controls', level: 'ŚREDNI', title: 'Przycisk i zdarzenie Click',
    task: 'Nazwij etykietę StatusText i dodaj pod nią przycisk „Kliknij mnie” z obsługą Click="ShowMessage_Click". W pliku MainWindow.xaml.cs uzupełnij metodę tak, by zmieniała tekst etykiety.',
    hint: 'W XAML nazwij etykietę x:Name="StatusText". W C# przypisz StatusText.Text = "Przycisk działa!".',
    code: `<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"\n        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"\n        Title="Zdarzenia" Width="420" Height="240">\n    <StackPanel Margin="24">\n        <TextBlock Text="Gotowy" Margin="0,0,0,12" />\n    </StackPanel>\n</Window>`,
    requirements: (code, csharp) => [
      ['Etykieta ma nazwę StatusText', has(code, 'TextBlock', /\bx:Name\s*=\s*"StatusText"/)],
      ['Przycisk „Kliknij mnie” wywołuje ShowMessage_Click', has(code, 'Button', /(?=.*\bContent\s*=\s*"Kliknij mnie")(?=.*\bClick\s*=\s*"ShowMessage_Click")/s)],
      ['Metoda w C# zmienia tekst etykiety', /\bShowMessage_Click\s*\([^)]*\)\s*(?:\{[^}]*|=>\s*)\bStatusText\s*\.\s*Text\s*=(?!=)/.test(csharp.replace(/\/\/.*$/gm, ''))],
    ],
    solution: `<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"\n        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"\n        Title="Zdarzenia" Width="420" Height="240">\n    <StackPanel Margin="24">\n        <TextBlock x:Name="StatusText" Text="Gotowy" Margin="0,0,0,12" />\n        <Button Content="Kliknij mnie" Click="ShowMessage_Click" />\n    </StackPanel>\n</Window>`,
    codeBehind: `using System.Windows;\n\nnamespace WpfCourse;\n\npublic partial class MainWindow : Window\n{\n    public MainWindow() => InitializeComponent();\n\n    private void ShowMessage_Click(object sender, RoutedEventArgs e)\n    {\n        // Zmień tekst etykiety StatusText\n    }\n}`,
    solutionCode: `using System.Windows;\n\nnamespace WpfCourse;\n\npublic partial class MainWindow : Window\n{\n    public MainWindow() => InitializeComponent();\n\n    private void ShowMessage_Click(object sender, RoutedEventArgs e)\n    {\n        StatusText.Text = "Przycisk działa!";\n    }\n}`,
  },
  {
    id: 'wpf-checkbox', category: 'controls', level: 'ŁATWY', title: 'Checkbox i opis opcji',
    task: 'Dodaj zaznaczony CheckBox z etykietą „Akceptuję regulamin” oraz TextBlock z instrukcją „Zaznacz pole, aby kontynuować”. Ułóż je pionowo w StackPanel.',
    hint: 'CheckBox używa właściwości Content. Tekst dodatkowy wyświetlisz kontrolką TextBlock.',
    code: `<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"\n        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"\n        Title="Ustawienia" Width="420" Height="240">\n    <Grid Margin="24">\n\n    </Grid>\n</Window>`,
    requirements: (code) => [
      ['CheckBox „Akceptuję regulamin”', has(code, 'CheckBox', /\bContent\s*=\s*"Akceptuję regulamin"/)],
      ['Pole jest zaznaczone', has(code, 'CheckBox', /\bIsChecked\s*=\s*"True"/i)],
      ['TextBlock z instrukcją „Zaznacz pole, aby kontynuować”', has(code, 'TextBlock', /\bText\s*=\s*"Zaznacz pole, aby kontynuować"/)],
      ['Kontrolki są w pionowym StackPanel', has(code, 'StackPanel') && !has(code, 'StackPanel', /Orientation\s*=\s*"Horizontal"/)],
    ],
    solution: `<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"\n        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"\n        Title="Ustawienia" Width="420" Height="240">\n    <StackPanel Margin="24">\n        <TextBlock Text="Zaznacz pole, aby kontynuować" Margin="0,0,0,12" />\n        <CheckBox Content="Akceptuję regulamin" IsChecked="True" />\n    </StackPanel>\n</Window>`,
    codeBehind: `using System.Windows;\n\nnamespace WpfCourse;\n\npublic partial class MainWindow : Window\n{\n    public MainWindow() => InitializeComponent();\n}`,
  },
  ...moreWpfTasks,
  ...wpfExtraTasks,
]
