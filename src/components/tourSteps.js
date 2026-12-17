// Kroki przewodnika po stronie. Pole view mówi, który ekran ma być widoczny, a target, co podświetlić. Krok bez target jest na środku.
export const STEPS = [
  { view: 'home', title: 'Witaj w Programming Study Studio', text: 'Nauczysz się tu programować i przygotujesz do egzaminu INF.04. Pokazać Ci, gdzie co jest? Możesz przerwać w każdej chwili.' },
  { view: 'home', target: '.home-exam', title: 'Egzamin pisemny', text: 'Rozwiąż próbny egzamin z losowych pytań. Pod spodem masz powtórki, szybki test i sprawdzanie swojej pracy. Resztę narzędzi znajdziesz niżej na stronie.' },
  { view: 'home', target: '.home-course-grid', title: 'Kursy', text: 'Każdy kurs ma lekcje i zadania, a także przygotowanie do INF.04. Pasek na karcie pokazuje Twój postęp.' },
  { view: 'home', target: '.home-classic .home-settings', title: 'Szukaj i Ustawienia', text: 'Wyszukiwarka znajdzie zadanie, lekcję, ściągę albo pojęcie. Otworzysz ją też skrótem Ctrl+K. W Ustawieniach zmienisz motyw i pobierzesz kopię postępu.' },
  { view: 'home', target: '.home-start', title: 'Powrót do nauki', text: 'Po przewinięciu strony znajdziesz ostatnie zadanie, a obok dzisiejsze punkty, serię dni i powtórki.' },
  { view: 'home', target: '.home-browser', title: 'Mapa kursów', text: 'Wybierz kurs, a zobaczysz wszystkie jego kategorie. Numer otwiera konkretne zadanie lub lekcję. Zrobione numery mają kolor kursu.' },
  { view: 'home', target: '.home-tools', title: 'Przygotowanie do egzaminu', text: 'Tu jest wszystko do INF.04, podzielone na trzy części. Niżej są ściągi i szablony dokumentów.' },
  { view: 'home', target: '.home-tool-groups > :nth-child(1)', title: 'Część pisemna', text: 'Rozwiąż pełny egzamin albo ułóż własny z wybranych działów. Błędne pytania wracają w powtórkach, a raport pokaże, czego jeszcze się pouczyć.' },
  { view: 'home', target: '.home-tool-groups > :nth-child(2)', title: 'Szybka nauka', text: 'Gdy masz tylko chwilę: krótki test z wyjaśnieniami, gra na czas albo fiszki. Nieznane słowo sprawdzisz w słowniku pojęć.' },
  { view: 'home', target: '.home-tool-groups > :nth-child(3)', title: 'Część praktyczna', text: 'Wybierz gotowy arkusz na 180 minut albo złóż własny z wybranych zadań. Przećwiczysz też oddanie pracy i rozłożysz naukę na dni.' },
  { view: 'home', target: '.home-tool-groups > :nth-child(3) li:nth-last-child(2)', title: 'Sprawdź swoją pracę', text: 'Masz rozwiązanie zrobione w innym programie? Wczytaj je z dysku, a strona sprawdzi, które wymagania spełnia.' },
  { view: 'task', target: '.lesson-brief', title: 'Tak wygląda zadanie', text: 'Na górze jest treść. Możesz ją zwinąć, gdy potrzebujesz więcej miejsca na kod.' },
  { view: 'task', target: '.lab-panels', title: 'Kod i podgląd', text: 'Piszesz kod i od razu widzisz wynik. Inne kursy mają w tym miejscu środowiska podobne do Visual Studio, Android Studio i PyCharma.' },
  { view: 'task', target: '.requirements', title: 'Wymagania', text: 'Lista sprawdza się sama podczas pisania. Gdy wszystko jest spełnione, zadanie się zalicza. W Pythonie i Django służy do tego przycisk „Sprawdź”.' },
  { view: 'task', target: '.bottom-bar', title: 'Pomoc i następne zadanie', text: 'Najpierw weź podpowiedź, potem dokładniejszą, a na końcu rozwiązanie. Stąd przejdziesz też do następnego zadania.' },
  { view: 'task', target: '.sidebar-trigger', title: 'Panel boczny', text: 'Tu zmienisz kurs, kategorię albo przejdziesz z zadań do lekcji. Jest tu też nauka do egzaminu.' },
  { view: 'home', title: 'To wszystko', text: 'Przewodnik włączysz ponownie w Ustawieniach. Powodzenia!' },
]

const GAP = 14
const EDGE = 12
export const clamp = (value, min, max) => Math.max(min, Math.min(value, Math.max(min, max)))

// Dymek staje pod elementem, nad nim albo z boku, a gdy nigdzie się nie mieści, w dolnym rogu.
export function placeCard(box, card, screen) {
  if (!box) return { left: (screen.width - card.width) / 2, top: (screen.height - card.height) / 2 }
  const left = clamp(box.left + box.width / 2 - card.width / 2, EDGE, screen.width - card.width - EDGE)
  const top = clamp(box.top, EDGE, screen.height - card.height - EDGE)
  const bottom = box.top + box.height
  const right = box.left + box.width
  if (bottom + GAP + card.height <= screen.height - EDGE) return { left, top: bottom + GAP }
  if (box.top - GAP - card.height >= EDGE) return { left, top: box.top - GAP - card.height }
  if (right + GAP + card.width <= screen.width - EDGE) return { left: right + GAP, top }
  if (box.left - GAP - card.width >= EDGE) return { left: box.left - GAP - card.width, top }
  return { left: screen.width - card.width - EDGE, top: screen.height - card.height - EDGE }
}
