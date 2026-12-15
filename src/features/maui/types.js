// Kontrolki .NET MAUI opisane w tym samym formacie co kontrolki WPF. Przedrostek „Maui” odróżnia je od kontrolek WPF o tych samych nazwach.
import { BRUSHES, registerTypes } from '../wpf/studio/controls.js'

const VIEW = 'WidthRequest:double HeightRequest:double MinimumWidthRequest:double MinimumHeightRequest:double MaximumWidthRequest:double MaximumHeightRequest:double Margin:Thickness HorizontalOptions:MauiLayoutOptions VerticalOptions:MauiLayoutOptions GestureRecognizers'
const TEXT = 'Text:string TextColor:Color FontSize:double FontFamily:string FontAttributes:MauiFontAttributes CharacterSpacing:double'
const INPUT = `${TEXT} Placeholder:string PlaceholderColor:Color MaxLength:int IsReadOnly:bool Keyboard:MauiKeyboard HorizontalTextAlignment:MauiTextAlignment CursorPosition:int`

registerTypes({
  MauiVisualElement: { visual: true, props: 'IsVisible:bool IsEnabled:bool Opacity:double BackgroundColor:Color Background:Brush Rotation:double Scale:double TranslationX:double TranslationY:double ZIndex:int Width:double Height:double StyleId:string AutomationId:string ClassId:string InputTransparent:bool IsFocused:bool Style BindingContext DataContext Resources', events: 'Focused Unfocused SizeChanged Loaded' },
  MauiView: { base: 'MauiVisualElement', props: VIEW },
  MauiContentPage: { base: 'MauiVisualElement', props: 'Title:string Padding:Thickness Content', events: 'Appearing Disappearing', content: 'Content' },
  MauiLayout: { base: 'MauiView', props: 'Padding:Thickness Children', content: 'Children', panel: true },
  MauiStackBase: { base: 'MauiLayout', props: 'Spacing:double' },
  MauiVerticalStackLayout: { base: 'MauiStackBase' }, MauiHorizontalStackLayout: { base: 'MauiStackBase' },
  MauiStackLayout: { base: 'MauiStackBase', props: 'Orientation:MauiStackOrientation' },
  MauiFlexLayout: { base: 'MauiLayout', props: 'Wrap:MauiFlexWrap Direction:MauiFlexDirection JustifyContent:MauiFlexJustify AlignItems:MauiFlexAlign' },
  MauiGrid: { base: 'MauiLayout', props: 'RowDefinitions ColumnDefinitions RowSpacing:double ColumnSpacing:double' },
  MauiAbsoluteLayout: { base: 'MauiLayout' },
  MauiScrollView: { base: 'MauiView', props: 'Content Padding:Thickness Orientation:MauiScrollOrientation', content: 'Content' },
  MauiContentView: { base: 'MauiView', props: 'Content Padding:Thickness', content: 'Content' },
  MauiBorder: { base: 'MauiView', props: 'Content Padding:Thickness Stroke:Brush StrokeThickness:double StrokeShape:string', content: 'Content' },
  MauiFrame: { base: 'MauiView', props: 'Content Padding:Thickness BorderColor:Color CornerRadius:double HasShadow:bool', content: 'Content' },
  MauiBoxView: { base: 'MauiView', props: 'Color:Color CornerRadius:CornerRadius' },
  MauiLabel: { base: 'MauiView', props: `${TEXT} Padding:Thickness HorizontalTextAlignment:MauiTextAlignment VerticalTextAlignment:MauiTextAlignment LineBreakMode:MauiLineBreakMode MaxLines:int TextDecorations:MauiTextDecorations LineHeight:double` },
  MauiButton: { base: 'MauiView', props: `${TEXT} Padding:Thickness CornerRadius:int BorderColor:Color BorderWidth:double ImageSource:string Command CommandParameter LineBreakMode:MauiLineBreakMode`, events: 'Clicked Pressed Released' },
  MauiImage: { base: 'MauiView', props: 'Source:string Aspect:MauiAspect' },
  MauiImageButton: { base: 'MauiView', props: 'Source:string Aspect:MauiAspect CornerRadius:int BorderColor:Color BorderWidth:double Padding:Thickness Command CommandParameter', events: 'Clicked Pressed Released' },
  MauiEntry: { base: 'MauiView', props: `${INPUT} IsPassword:bool ReturnType:string ClearButtonVisibility:string VerticalTextAlignment:MauiTextAlignment`, events: 'TextChanged Completed' },
  MauiEditor: { base: 'MauiView', props: `${INPUT} AutoSize:string`, events: 'TextChanged Completed' },
  MauiSearchBar: { base: 'MauiView', props: `${INPUT} SearchCommand`, events: 'TextChanged SearchButtonPressed' },
  MauiSwitch: { base: 'MauiView', props: 'IsToggled:bool OnColor:Color ThumbColor:Color', events: 'Toggled' },
  MauiCheckBox: { base: 'MauiView', props: 'IsChecked:bool Color:Color', events: 'CheckedChanged' },
  MauiRadioButton: { base: 'MauiView', props: 'Content:string IsChecked:bool GroupName:string Value TextColor:Color FontSize:double', events: 'CheckedChanged' },
  MauiSlider: { base: 'MauiView', range: true, props: 'Minimum:double Maximum:double Value:double MinimumTrackColor:Color MaximumTrackColor:Color ThumbColor:Color', events: 'ValueChanged DragStarted DragCompleted' },
  MauiStepper: { base: 'MauiView', range: true, props: 'Minimum:double Maximum:double Value:double Increment:double', events: 'ValueChanged' },
  MauiProgressBar: { base: 'MauiView', props: 'Progress:double ProgressColor:Color' },
  MauiActivityIndicator: { base: 'MauiView', props: 'IsRunning:bool Color:Color' },
  MauiDatePicker: { base: 'MauiView', props: 'Date:DateTime MinimumDate:DateTime MaximumDate:DateTime Format:string TextColor:Color FontSize:double', events: 'DateSelected' },
  MauiTimePicker: { base: 'MauiView', props: 'Time Format:string TextColor:Color FontSize:double' },
  MauiPicker: { base: 'MauiView', props: 'Title:string TitleColor:Color TextColor:Color FontSize:double Items ItemsSource SelectedIndex:int SelectedItem ItemDisplayBinding', events: 'SelectedIndexChanged', content: 'Items' },
  MauiListView: { base: 'MauiView', props: 'Items ItemsSource ItemTemplate SelectedItem SelectedIndex:int RowHeight:int HasUnevenRows:bool SeparatorVisibility:string SeparatorColor:Color SelectionMode:MauiListSelection Header:string Footer:string', events: 'ItemSelected ItemTapped' },
  MauiCollectionView: { base: 'MauiView', props: 'Items ItemsSource ItemTemplate SelectedItem SelectedItems SelectedIndex:int SelectionMode:SelectionMode EmptyView:string ItemsLayout:string Header:string Footer:string', events: 'SelectionChanged' },
  MauiViewCell: { base: 'MauiVisualElement', props: 'View', content: 'View', events: 'Tapped' },
  MauiTextCell: { base: 'MauiVisualElement', props: 'Text:string Detail:string TextColor:Color DetailColor:Color', events: 'Tapped' },
  MauiTapGestureRecognizer: { visual: true, props: 'NumberOfTapsRequired:int Command CommandParameter', events: 'Tapped' },
}, {
  MauiLayoutOptions: ['Fill', 'Start', 'Center', 'End', 'StartAndExpand', 'CenterAndExpand', 'EndAndExpand', 'FillAndExpand'], MauiFontAttributes: ['None', 'Bold', 'Italic'], MauiTextAlignment: ['Start', 'Center', 'End'],
  MauiStackOrientation: ['Vertical', 'Horizontal'], MauiScrollOrientation: ['Vertical', 'Horizontal', 'Both', 'Neither'], MauiAspect: ['AspectFit', 'AspectFill', 'Fill', 'Center'], MauiLineBreakMode: ['WordWrap', 'NoWrap', 'CharacterWrap', 'HeadTruncation', 'TailTruncation', 'MiddleTruncation'],
  MauiTextDecorations: ['None', 'Underline', 'Strikethrough'], MauiKeyboard: ['Default', 'Plain', 'Chat', 'Email', 'Numeric', 'Telephone', 'Text', 'Url'], MauiListSelection: ['Single', 'None'],
  MauiFlexWrap: ['NoWrap', 'Wrap', 'Reverse'], MauiFlexDirection: ['Row', 'Column', 'RowReverse', 'ColumnReverse'], MauiFlexJustify: ['Start', 'Center', 'End', 'SpaceBetween', 'SpaceAround', 'SpaceEvenly'], MauiFlexAlign: ['Stretch', 'Start', 'Center', 'End'],
})

const ENUM_NAMES = 'LayoutOptions FontAttributes TextAlignment StackOrientation Aspect LineBreakMode TextDecorations Keyboard FlexWrap FlexDirection FlexJustify FlexAlign'.split(' ')
export const MAUI_ENUMS = new Set(ENUM_NAMES)
const HOST = 'Colors Color Brush SolidColorBrush Thickness CornerRadius GridLength GridUnitType Point Size ImageSource FileImageSource Application DataTemplate Binding TapGestureRecognizer View VisualElement Element BindableObject IView IDispatcherTimer Dispatcher Device DeviceInfo Shell NavigationPage MainThread Style Setter RowDefinition ColumnDefinition EventArgs ToggledEventArgs CheckedChangedEventArgs ValueChangedEventArgs TextChangedEventArgs SelectedItemChangedEventArgs SelectionChangedEventArgs ItemTappedEventArgs TappedEventArgs DateChangedEventArgs EventHandler'
export const MAUI_HOST = new Set([...HOST.split(' '), ...ENUM_NAMES])
const NAMESPACES = { ObservableCollection: 'System.Collections.ObjectModel', INotifyPropertyChanged: 'System.ComponentModel', PropertyChangedEventArgs: 'System.ComponentModel', PropertyChangedEventHandler: 'System.ComponentModel', StringBuilder: 'System.Text', Regex: 'System.Text.RegularExpressions', CultureInfo: 'System.Globalization', Debug: 'System.Diagnostics', Stopwatch: 'System.Diagnostics', ICommand: 'System.Windows.Input' }

// Opis zestawu dla wspólnej analizy błędów XAML i C#. Szablon MAUI ma włączone ImplicitUsings, więc kontrolki nie wymagają using.
export const mauiDialect = {
  name: '.NET MAUI', prefix: 'Maui', hostTypes: MAUI_HOST, namespaceOf: (name) => NAMESPACES[name] || null,
  members: new Set('InitializeComponent DisplayAlert DisplayAlertAsync DisplayActionSheet DisplayPromptAsync Navigation Dispatcher GetType ToString Equals GetHashCode Focus Unfocus SetValue GetValue SetBinding FindByName Add Remove Clear Insert RemoveAt Children Count Parent OnAppearing OnDisappearing FadeTo RotateTo ScaleTo TranslateTo FadeToAsync RotateToAsync ScaleToAsync TranslateToAsync Window'.split(' ')),
}
export const COLOR_NAMES = Object.keys(BRUSHES)
