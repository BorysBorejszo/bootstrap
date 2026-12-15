export const wpfLessons = [
  {
    id: 'wpf-xaml-intro', category: 'xaml-basics', title: 'XAML i struktura okna', level: 'PODSTAWY',
    goal: 'Poznaj pliki projektu WPF i podstawową składnię XAML.',
    explanation: 'XAML opisuje drzewo interfejsu jako zagnieżdżone elementy XML. MainWindow.xaml przechowuje widok, a MainWindow.xaml.cs zawiera kod C# związany z oknem. Atrybuty ustawiają właściwości kontrolek, np. Title, Width, Text lub Content.',
    hint: 'Każde okno ma jeden element główny, najczęściej Grid. Umieszczaj w nim kontrolki interfejsu.',
    code: `<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"\n        Title="Moje okno" Width="480" Height="320">\n    <Grid>\n        <TextBlock Text="Witaj w WPF" FontSize="26"\n                   HorizontalAlignment="Center" VerticalAlignment="Center" />\n    </Grid>\n</Window>`,
  },
  {
    id: 'wpf-layout-panels', category: 'layout', title: 'Panele układu', level: 'PRAKTYKA',
    goal: 'Dobierz panel do rozmieszczenia kontrolek.',
    explanation: 'Grid dzieli przestrzeń na wiersze i kolumny. StackPanel układa dzieci pionowo lub poziomo. DockPanel przykleja kontrolki do krawędzi, a Canvas pozycjonuje je współrzędnymi. Panele mogą być zagnieżdżane.',
    hint: 'Zacznij od Grid dla głównego układu, a następnie zagnieźdź StackPanel w odpowiednim wierszu.',
    code: `<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"\n        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"\n        Title="Panele układu" Width="480" Height="320">\n    <Grid Margin="16">\n        <Grid.RowDefinitions>\n            <RowDefinition Height="Auto" />\n            <RowDefinition Height="*" />\n        </Grid.RowDefinitions>\n        <TextBlock Text="Nagłówek" FontSize="24" />\n        <StackPanel Grid.Row="1" Orientation="Horizontal" Margin="0,12,0,0">\n            <Button Content="OK" Margin="0,0,8,0" />\n            <Button Content="Anuluj" />\n        </StackPanel>\n    </Grid>\n</Window>`,
  },
  {
    id: 'wpf-controls-events', category: 'controls', title: 'Kontrolki i zdarzenia', level: 'PRAKTYKA',
    goal: 'Połącz kontrolki XAML z obsługą zdarzeń w C#.',
    explanation: 'Kontrolki takie jak Button, TextBox, CheckBox i ListBox mają właściwości i zdarzenia. Atrybut x:Name udostępnia kontrolkę w code-behind, a Click wskazuje metodę wywoływaną po kliknięciu.',
    hint: 'Nazwa metody zdarzenia w XAML musi pasować do metody w pliku .xaml.cs.',
    code: `<Window xmlns="http://schemas.microsoft.com/winfx/2006/xaml/presentation"\n        xmlns:x="http://schemas.microsoft.com/winfx/2006/xaml"\n        Title="Kontrolki i zdarzenia" Width="480" Height="320">\n    <StackPanel Margin="20">\n        <TextBox x:Name="NameInput" />\n        <Button Content="Przywitaj" Click="Greet_Click" Margin="0,8,0,0" />\n        <TextBlock x:Name="MessageText" />\n    </StackPanel>\n</Window>`,
    codeBehind: `using System.Windows;\n\nnamespace WpfCourse;\n\npublic partial class MainWindow : Window\n{\n    public MainWindow() => InitializeComponent();\n\n    private void Greet_Click(object sender, RoutedEventArgs e)\n    {\n        MessageText.Text = $"Cześć, {NameInput.Text}!";\n    }\n}`,
  },
]
