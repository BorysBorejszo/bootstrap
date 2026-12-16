// Wspólne działy pytań. Bazy mają różne nazwy działów, a raport i własny egzamin potrzebują jednej listy.
export const TOPICS = [
  'Podstawy programowania', 'Programowanie obiektowe', 'Algorytmy i złożoność', 'Struktury danych', 'Systemy liczbowe i reprezentacja danych',
  'Aplikacje desktopowe i mobilne', 'Aplikacje webowe i frameworki', 'Bazy danych w aplikacjach', 'UX i dostępność (WCAG)',
  'Testowanie, debugowanie i dokumentacja', 'Inżynieria oprogramowania', 'Narzędzia programisty', 'Bezpieczeństwo, licencje i prawo',
]
const [BASICS, OOP, ALGO, DATA, NUMBERS, APPS, WEB, DB, UX, TESTS, PROJECT, TOOLS, LAW] = TOPICS
const SAME = {
  'Podstawy informatyki': NUMBERS, 'Algorytmy i struktury danych': ALGO, 'Projektowanie i cykl życia aplikacji': PROJECT, 'Aplikacje desktopowe': APPS, 'Aplikacje mobilne': APPS,
  'Zaawansowane aplikacje webowe': WEB, 'Testowanie i dokumentacja': TESTS, 'Git, zespół i BHP': PROJECT, 'Język angielski zawodowy': TOOLS,
}

// Kolejność ma znaczenie: najpierw reguły wąskie, potem ogólne.
const RULES = [
  [LAW, /licencj|copyleft|open source|freeware|shareware|prawo autorsk|praw autorsk|rodo|dan(e|ych) osobow|szyfr|kryptogr|phishing|atak|sql injection|xss|csrf|złośliw|wirus|hasł|bhp|ergonom|pierwsz\S+ pomoc|porażen|oparzen|poszkodowan|krwotok|resuscyt|stanowisk\S+ prac|higien|gaśnic|pożar|promieniowan|https|certyfikat/],
  [TESTS, /testow|testy|testu|testem|test\b|asercj|assert|debug|breakpoint|punkt\S* przerwania|dokumentacj|javadoc|doxygen|refaktor|walidator/],
  [TOOLS, /\bgit\b|github|commit|merge|branch|repozytori|kompilator|interpreter|linker|\bide\b|visual studio|intellij|pycharm|eclipse|xcode|android studio|npm|docker|środowisk\S+ program|system\S* kontroli wersji/],
  [PROJECT, /scrum|agile|sprint|kanban|kaskadow|waterfall|spiraln|cykl życia|wymaga\S+ (funkcjon|niefunkc)|\buml\b|diagram|harmonogram|gantt|menedżer projektu|zarządzani\S+ projekt|zesp[oó]ł|wzorz?e?c\S* projekt|singleton|\bmvc\b|\bmvvm\b|klient\S* zlec|etap\S* projekt|negocj|asertywn|komunikacj\S+ (niewerb|werb|interperson)|konflikt|mobbing/],
  [DB, /\bsql\b|select\b|baz\S* danych|\bselect |klucz\S* (obc|główn)|\borm\b|rekord\S* w tabeli|transakcj|mysql|sqlite/],
  [UX, /wcag|dostępnoś|użytecznoś|\bux\b|\bui\b|wireframe|makiet|prototyp|interfejs\S* użytkownika|responsyw|kontrast/],
  [APPS, /android|\bios\b|\bxaml\b|\bwpf\b|winforms|windows forms|windowsforms|maui|xamarin|swift|kotlin|flutter|react native|mobiln|desktopow|okienkow|aktywnoś|\bactivity\b|emulator|\bwidget|gtk|\bqt\b|uwp|modaln|kontrolk|javafx|swing/],
  [WEB, /angular|react|\bvue\b|\bnode|express|javascript|typescript|\bjs\b|\bhtml|\bcss\b|bootstrap|\bajax\b|\bapi\b|\bjson\b|\brest\b|http|przeglądar|serwer|django|asp\.net|laravel|blazor|\bdom\b|npm/],
  [NUMBERS, /binarn|dwójkow|szesnastkow|ósemkow|dziesiętn\S+ system|system\S* (liczb|poz)|\bu2\b|uzupełnie|\bbajt|\bbit\S*\b|\brgb\b|\bcmyk\b|kompresj|unicode|ascii|utf-?8|kodowani|konwersj|terabajt|megabajt|rozdzielczoś|dpi/],
  [DATA, /\bstos\b|\bstosu|kolejk|\bfifo|\blifo|list\S* (jednokier|dwukier|powiąz)|drzew|\bgraf|tablic\S* (miesz|asocj)|słownik|\bset\b|\bmap\b|hash|struktur\S* danych|wierzchoł/],
  [ALGO, /algorytm|złożonoś|sortow|rekuren|iteracj|schemat\S* blokow|pseudokod|wyszukiwani|euklides|eratosten|fibonacci|silni|hornera|palindrom|\bo\(n/],
  [OOP, /klas[aeyąę]|\bklas\b|obiekt|dziedzicz|polimorf|hermetyz|enkapsul|abstrakc|konstruktor|destruktor|\bpublic\b|\bprivate\b|\bprotected\b|metod\S* (wirtual|statycz|abstrak)|przeciąż|interfejs/],
]
const match = (text) => { const plain = String(text || '').toLowerCase(); return RULES.find(([, rule]) => rule.test(plain))?.[0] }
// Treść pytania mówi o dziale więcej niż odpowiedzi, więc odpowiedzi liczą się dopiero w drugiej kolejności.
export const classify = (question, answers = '') => match(question) || match(answers) || BASICS
export const topicOf = (entry) => TOPICS.includes(entry.topic) ? entry.topic : SAME[entry.topic] || classify(entry.question, entry.answers?.join(' '))
