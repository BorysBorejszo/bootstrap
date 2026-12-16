// Samoocena arkusza praktycznego: kryteria, których aplikacja sama nie sprawdzi. Treść jest własna, w układzie czterech rezultatów.
export const criteria = [
  { id: 'R1', title: 'Czysty kod', items: [
    ['nazwy', 'Nazwy zmiennych, funkcji i klas mówią, do czego służą', 'Otwórz kod i znajdź nazwy typu a, x1, zmienna. Dopuszczalne są krótkie liczniki pętli, np. i.'],
    ['wciecia', 'Wcięcia są równe, a kod nie ma zbędnych pustych bloków', 'Użyj formatowania: Ctrl+K, Ctrl+D w Visual Studio albo Ctrl+Alt+L w Android Studio i PyCharmie.'],
    ['typy', 'Typy pasują do danych, np. liczba sztuk to liczba całkowita', 'Sprawdź pola klas i parametry funkcji.'],
    ['angielski', 'Wszystkie nazwy są w jednym języku', 'Mieszanie polskich i angielskich nazw utrudnia czytanie.'],
  ] },
  { id: 'R2', title: 'Aplikacja konsolowa', items: [
    ['kompilacja', 'Program uruchamia się bez błędów po ponownym otwarciu projektu', 'Zamknij środowisko, otwórz projekt z folderu z pracą i uruchom go jeszcze raz.'],
    ['podzial', 'Każda czynność jest w osobnej funkcji lub metodzie', 'Wczytywanie, obliczenia i wypisywanie nie powinny być w jednym bloku.'],
    ['globalne', 'Funkcje dostają dane przez parametry i zwracają wynik', 'Poszukaj zmiennych globalnych. Zwykle odbierają punkt.'],
    ['komunikaty', 'Komunikaty mówią, co wpisać i co oznacza wynik', 'Sama liczba na ekranie to za mało.'],
    ['zle-dane', 'Program nie kończy się błędem po wpisaniu litery zamiast liczby', 'Sprawdź to, jeśli arkusz wymaga kontroli danych.'],
  ] },
  { id: 'R3', title: 'Aplikacja z interfejsem', items: [
    ['uklad', 'Wszystkie kontrolki z rysunku są na ekranie w tej samej kolejności', 'Porównaj okno z obrazem w arkuszu element po elemencie.'],
    ['napisy', 'Napisy są takie same jak w arkuszu, łącznie z wielkością liter', 'Literówka w etykiecie może kosztować punkt.'],
    ['kolory', 'Kolory są dokładnie takie, jakie podaje arkusz', 'Przepisz wartości szesnastkowe, nie dobieraj koloru na oko.'],
    ['zdarzenia', 'Każde zdarzenie z opisu działa, także drugie i trzecie kliknięcie', 'Przejdź opis punkt po punkcie i sprawdź każdy z nich.'],
  ] },
  { id: 'R4', title: 'Dokumentacja i pliki', items: [
    ['naglowek', 'Komentarz nagłówkowy ma wszystkie pola ze wzoru, a ich treść zgadza się z kodem', 'Sprawdź liczbę parametrów i typ zwracanej wartości.'],
    ['zrzuty', 'Zrzuty obejmują cały ekran z paskiem zadań i mają nazwy z arkusza', 'Przećwiczysz to w zadaniu „Oddanie pracy”.'],
    ['egzamin', 'Plik „egzamin” podaje system, środowiska i języki', 'W arkuszu mobilnym dopisz też nazwę emulatora.'],
    ['archiwa', 'Archiwa się otwierają i zawierają ostatnią wersję projektu', 'Rozpakuj je w innym folderze i uruchom projekt.'],
  ] },
].map((group) => ({ ...group, items: group.items.map(([id, label, how]) => ({ id: `${group.id}-${id}`, label, how })) }))
export const criteriaCount = criteria.reduce((sum, group) => sum + group.items.length, 0)

// Podział czasu na części arkusza w proporcjach pełnego egzaminu: 60, 80, 25 i 15 minut.
export function timePlan(minutes = 180, shares = [['I. Aplikacja konsolowa', 60], ['II. Aplikacja z interfejsem', 80], ['III. Dokumentacja i zrzuty', 25]]) {
  const sum = shares.reduce((all, [, share]) => all + share, 15)
  const parts = shares.map(([title, share]) => ({ title, minutes: Math.round((share / sum) * minutes) }))
  return [...parts, { title: 'Sprawdzenie i pakowanie', minutes: minutes - parts.reduce((all, part) => all + part.minutes, 0) }]
}
