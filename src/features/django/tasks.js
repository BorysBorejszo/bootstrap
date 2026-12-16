// Zadania kursu Django. `tests` to prawdziwe testy Django uruchamiane w przeglądarce; docstring testu jest opisem kryterium.
// `main` to plik zapisywany razem z postępem, `code` — jego treść startowa, `solution` — pliki wzorcowego rozwiązania.
import { djangoExtraCategories, djangoExtraTasks } from './bugsAndProject.js'
import { SETTINGS_LOGIN } from './starter.js'

const T = 'from django.test import TestCase\nfrom django.urls import reverse\n'
const BOOK = 'from biblioteka.models import Autor, Ksiazka\n'
const PAGE = (body) => `<!DOCTYPE html>
<html lang="pl">
<head>
    <meta charset="utf-8">
    <title>Biblioteka</title>
</head>
<body>
${body}
</body>
</html>
`

export const djangoTaskCategories = [
  { id: 'views', title: 'Widoki i adresy URL' },
  { id: 'templates', title: 'Szablony' },
  { id: 'models', title: 'Modele i baza danych' },
  { id: 'forms', title: 'Formularze i panel admina' },
  { id: 'users', title: 'Widoki klasowe i użytkownicy' },
  { id: 'api-tests', title: 'API i testy' },
]

const VIEW_LIST = `from django.shortcuts import render

KSIAZKI = [
    {"id": 1, "tytul": "Solaris", "autor": "Stanisław Lem", "cena": 39.9, "dostepna": True},
    {"id": 2, "tytul": "Hobbit", "autor": "J.R.R. Tolkien", "cena": 45, "dostepna": False},
    {"id": 3, "tytul": "Lalka", "autor": "Bolesław Prus", "cena": 29.5, "dostepna": True},
]


def lista(request):
    return render(request, "biblioteka/lista.html", {"ksiazki": KSIAZKI})


def szczegoly(request, id):
    ksiazka = next(k for k in KSIAZKI if k["id"] == id)
    return render(request, "biblioteka/szczegoly.html", {"ksiazka": ksiazka})
`
const URLS_LIST = `from django.urls import path

from . import views

urlpatterns = [
    path("", views.lista, name="lista"),
    path("ksiazka/<int:id>/", views.szczegoly, name="szczegoly"),
]
`
const DETAIL = PAGE('    <h1>{{ ksiazka.tytul }}</h1>\n    <p>{{ ksiazka.autor }}</p>')

export const djangoTasks = [
  // --- Widoki i adresy URL ---
  {
    id: 'django-first-view', category: 'views', level: 'PODSTAWY', title: 'Pierwszy widok', main: 'biblioteka/views.py', open: '/',
    task: 'Pod adresem / widać teraz tylko stronę powitalną Django. Napisz w views.py funkcję powitanie, która zwraca tekst „Witaj w bibliotece!”, i podłącz ją w biblioteka/urls.py pod pusty adres z nazwą „powitanie”.',
    hint: 'Widok to funkcja z parametrem request. Zwróć HttpResponse z django.http.',
    strongHint: 'W urls.py dodaj do listy: path("", views.powitanie, name="powitanie"),',
    code: 'from django.http import HttpResponse\n\n# Napisz widok powitanie\n',
    solution: {
      'biblioteka/views.py': 'from django.http import HttpResponse\n\n\ndef powitanie(request):\n    return HttpResponse("Witaj w bibliotece!")\n',
      'biblioteka/urls.py': 'from django.urls import path\n\nfrom . import views\n\nurlpatterns = [\n    path("", views.powitanie, name="powitanie"),\n]\n',
    },
    tests: `${T}

class Testy(TestCase):
    def test_1(self):
        """Adres / odpowiada kodem 200"""
        self.assertEqual(self.client.get("/").status_code, 200, "Adres / nie działa. Sprawdź wpis path(\\"\\", …) w biblioteka/urls.py.")

    def test_2(self):
        """Strona zawiera tekst „Witaj w bibliotece!”"""
        self.assertContains(self.client.get("/"), "Witaj w bibliotece!")

    def test_3(self):
        """Adres ma nazwę „powitanie”"""
        self.assertEqual(reverse("powitanie"), "/")
`,
  },
  {
    id: 'django-url-params', category: 'views', level: 'PODSTAWY', title: 'Parametry w adresie', main: 'biblioteka/views.py', open: '/rok/1965/',
    task: 'Adres /rok/1965/ ma pokazywać tekst „Książki z roku 1965”. Dodaj wzorzec z konwerterem int i przekaż rok do widoku ksiazki_z_roku. Dla roku większego niż 2100 zgłoś błąd 404.',
    hint: 'Wartość z adresu trafia do widoku jako argument o tej samej nazwie, co w nawiasach ostrych.',
    strongHint: 'Wzorzec: path("rok/<int:rok>/", views.ksiazki_z_roku, name="rok"). Błąd 404 zgłosisz przez raise Http404.',
    code: 'from django.http import Http404, HttpResponse\n\n\ndef ksiazki_z_roku(request):\n    return HttpResponse("Książki z roku ...")\n',
    solution: {
      'biblioteka/views.py': 'from django.http import Http404, HttpResponse\n\n\ndef ksiazki_z_roku(request, rok):\n    if rok > 2100:\n        raise Http404("Nie ma takiego roku")\n    return HttpResponse(f"Książki z roku {rok}")\n',
      'biblioteka/urls.py': 'from django.urls import path\n\nfrom . import views\n\nurlpatterns = [\n    path("rok/<int:rok>/", views.ksiazki_z_roku, name="rok"),\n]\n',
    },
    tests: `${T}

class Testy(TestCase):
    def test_1(self):
        """/rok/1965/ pokazuje „Książki z roku 1965”"""
        self.assertContains(self.client.get("/rok/1965/"), "Książki z roku 1965")

    def test_2(self):
        """Inny rok w adresie zmienia treść strony"""
        self.assertContains(self.client.get("/rok/2001/"), "2001")

    def test_3(self):
        """Tekst zamiast liczby daje błąd 404, ale liczby działają"""
        self.assertEqual(self.client.get("/rok/2001/").status_code, 200, "Adres z liczbą powinien działać.")
        self.assertEqual(self.client.get("/rok/abc/").status_code, 404, "Użyj konwertera <int:rok>.")

    def test_4(self):
        """Rok większy niż 2100 daje błąd 404"""
        self.assertEqual(self.client.get("/rok/2100/").status_code, 200, "Rok 2100 jest jeszcze poprawny.")
        self.assertEqual(self.client.get("/rok/2101/").status_code, 404, "Dla roku 2101 zgłoś Http404.")
`,
  },
  {
    id: 'django-query', category: 'views', level: 'PRAKTYKA', title: 'Wyszukiwarka z GET', main: 'biblioteka/views.py', open: '/szukaj/?q=la',
    task: 'Uzupełnij widok szukaj. Pobierz frazę z parametru q i wypisz tytuły, które ją zawierają, po przecinku. Wielkość liter nie ma znaczenia. Gdy parametru nie ma albo jest pusty, wyświetl „Podaj frazę”, a gdy nic nie pasuje — „Brak wyników”.',
    hint: 'Parametry adresu są w request.GET, który działa jak słownik.',
    strongHint: 'Użyj request.GET.get("q", "").strip() i porównuj napisy po .lower().',
    files: { 'biblioteka/urls.py': 'from django.urls import path\n\nfrom . import views\n\nurlpatterns = [\n    path("szukaj/", views.szukaj, name="szukaj"),\n]\n' },
    code: 'from django.http import HttpResponse\n\nTYTULY = ["Solaris", "Lalka", "Hobbit", "Cyberiada", "Silmarillion"]\n\n\ndef szukaj(request):\n    # Pobierz frazę z adresu, np. /szukaj/?q=la\n    return HttpResponse(", ".join(TYTULY))\n',
    solution: { 'biblioteka/views.py': 'from django.http import HttpResponse\n\nTYTULY = ["Solaris", "Lalka", "Hobbit", "Cyberiada", "Silmarillion"]\n\n\ndef szukaj(request):\n    fraza = request.GET.get("q", "").strip().lower()\n    if not fraza:\n        return HttpResponse("Podaj frazę")\n    wyniki = [tytul for tytul in TYTULY if fraza in tytul.lower()]\n    return HttpResponse(", ".join(wyniki) or "Brak wyników")\n' },
    tests: `${T}

class Testy(TestCase):
    def tekst(self, adres):
        return self.client.get(adres).content.decode()

    def test_1(self):
        """?q=la pokazuje Solaris i Lalka"""
        self.assertEqual(self.tekst("/szukaj/?q=la"), "Solaris, Lalka")

    def test_2(self):
        """Wielkość liter nie ma znaczenia"""
        self.assertEqual(self.tekst("/szukaj/?q=HOB"), "Hobbit")

    def test_3(self):
        """Bez frazy pojawia się „Podaj frazę”"""
        self.assertEqual(self.tekst("/szukaj/"), "Podaj frazę")
        self.assertEqual(self.tekst("/szukaj/?q="), "Podaj frazę")

    def test_4(self):
        """Gdy nic nie pasuje, pojawia się „Brak wyników”"""
        self.assertEqual(self.tekst("/szukaj/?q=xyz"), "Brak wyników")
`,
  },
  // --- Szablony ---
  {
    id: 'django-template-list', category: 'templates', level: 'PODSTAWY', title: 'Lista w szablonie', main: 'biblioteka/templates/biblioteka/lista.html', open: '/',
    task: 'Widok przekazuje do szablonu listę ksiazki. Wyświetl każdą książkę jako element <li> z tytułem i autorem. Gdy lista jest pusta, pokaż tekst „Brak książek”.',
    hint: 'Pętla w szablonie to {% for %}, a wartości wypisujesz przez {{ }}. Do klucza słownika też dostaniesz się po kropce.',
    strongHint: 'Między {% for ksiazka in ksiazki %} a {% endfor %} możesz wstawić {% empty %} z treścią dla pustej listy.',
    files: { 'biblioteka/views.py': VIEW_LIST, 'biblioteka/urls.py': URLS_LIST, 'biblioteka/templates/biblioteka/szczegoly.html': DETAIL },
    code: PAGE('    <h1>Książki</h1>\n    <ul>\n        <li>Tytuł — autor</li>\n    </ul>'),
    solution: { 'biblioteka/templates/biblioteka/lista.html': PAGE('    <h1>Książki</h1>\n    <ul>\n        {% for ksiazka in ksiazki %}\n            <li>{{ ksiazka.tytul }} — {{ ksiazka.autor }}</li>\n        {% empty %}\n            <li>Brak książek</li>\n        {% endfor %}\n    </ul>') },
    tests: `${T}from django.template.loader import render_to_string


class Testy(TestCase):
    def szablon(self, ksiazki):
        return render_to_string("biblioteka/lista.html", {"ksiazki": ksiazki})

    def test_1(self):
        """Strona pokazuje wszystkie tytuły i autorów"""
        strona = self.client.get("/")
        for tekst in ["Solaris", "Hobbit", "Lalka", "Stanisław Lem", "Bolesław Prus"]:
            self.assertContains(strona, tekst, msg_prefix=f"Brakuje „{tekst}”")

    def test_2(self):
        """Każda książka jest w osobnym <li>"""
        html = self.szablon([{"tytul": f"T{n}", "autor": "A"} for n in range(5)])
        self.assertEqual(html.count("<li"), 5, "Dla 5 książek powinno powstać 5 elementów <li>.")

    def test_3(self):
        """Pusta lista pokazuje „Brak książek”"""
        self.assertIn("Brak książek", self.szablon([]), "Nie ma tekstu dla pustej listy.")

    def test_4(self):
        """Tekst „Brak książek” znika, gdy są książki"""
        html = self.szablon([{"tytul": "Testowa", "autor": "A"}])
        self.assertIn("Testowa", html, "Tytuł nie pochodzi ze zmiennej ksiazka.")
        self.assertNotIn("Brak książek", html, "Komunikat widać także przy niepustej liście.")
`,
  },
  {
    id: 'django-template-base', category: 'templates', level: 'PODSTAWY', title: 'Wspólny szablon bazowy', main: 'biblioteka/templates/biblioteka/lista.html', open: '/',
    task: 'Plik base.html zawiera nagłówek, stopkę i bloki tytul oraz tresc. Zmień lista.html tak, aby rozszerzał szablon bazowy zamiast powtarzać całą stronę. Ustaw tytuł karty na „Lista książek”.',
    hint: 'Szablon potomny zaczyna się od {% extends %}. Poza blokami nic nie zostanie wyświetlone.',
    strongHint: '{% extends "biblioteka/base.html" %}, a potem {% block tytul %}Lista książek{% endblock %} i blok tresc z nagłówkiem oraz listą.',
    files: {
      'biblioteka/views.py': VIEW_LIST, 'biblioteka/urls.py': URLS_LIST, 'biblioteka/templates/biblioteka/szczegoly.html': DETAIL,
      'biblioteka/templates/biblioteka/base.html': `<!DOCTYPE html>
<html lang="pl">
<head>
    <meta charset="utf-8">
    <title>{% block tytul %}Biblioteka{% endblock %}</title>
    <style>
        body { max-width: 42rem; margin: 0 auto; padding: 1rem; font-family: system-ui, sans-serif; }
        header { padding: 1rem; border-radius: .5rem; background: #092e20; color: white; }
        footer { margin-top: 2rem; color: #666; }
    </style>
</head>
<body>
    <header><strong>Biblioteka szkolna</strong></header>
    <main>
        {% block tresc %}{% endblock %}
    </main>
    <footer>Godziny otwarcia: 8:00–15:00</footer>
</body>
</html>
`,
    },
    code: PAGE('    <h1>Książki</h1>\n    <ul>\n        {% for ksiazka in ksiazki %}\n            <li>{{ ksiazka.tytul }}</li>\n        {% endfor %}\n    </ul>'),
    solution: { 'biblioteka/templates/biblioteka/lista.html': '{% extends "biblioteka/base.html" %}\n\n{% block tytul %}Lista książek{% endblock %}\n\n{% block tresc %}\n    <h1>Książki</h1>\n    <ul>\n        {% for ksiazka in ksiazki %}\n            <li>{{ ksiazka.tytul }}</li>\n        {% endfor %}\n    </ul>\n{% endblock %}\n' },
    tests: `${T}

class Testy(TestCase):
    def setUp(self):
        self.strona = self.client.get("/")

    def test_1(self):
        """lista.html rozszerza base.html"""
        self.assertTemplateUsed(self.strona, "biblioteka/base.html")

    def test_2(self):
        """Widać nagłówek „Biblioteka szkolna” i stopkę"""
        self.assertContains(self.strona, "Biblioteka szkolna")
        self.assertContains(self.strona, "Godziny otwarcia")

    def test_3(self):
        """Tytuł karty to „Lista książek”"""
        self.assertContains(self.strona, "<title>Lista książek</title>")

    def test_4(self):
        """Lista książek jest w bloku tresc, a strona nie ma podwójnego <html>"""
        html = self.strona.content.decode()
        self.assertEqual(html.count("<html"), 1, "Usuń z lista.html znaczniki <html>, <head> i <body>.")
        srodek = html.partition("<main>")[2].partition("</main>")[0]
        self.assertIn("Solaris", srodek, "Lista książek nie trafiła do bloku tresc.")
`,
  },
  {
    id: 'django-template-links', category: 'templates', level: 'PRAKTYKA', title: 'Linki, warunki i filtry', main: 'biblioteka/templates/biblioteka/lista.html', open: '/',
    task: 'Rozbuduj listę. Tytuł ma być linkiem do adresu o nazwie „szczegoly”. Cenę pokaż z dwoma miejscami po przecinku i „zł”. Obok wypisz „dostępna” albo „wypożyczona” zależnie od pola dostepna.',
    hint: 'Adres zbudujesz znacznikiem {% url %}, liczbę sformatujesz filtrem floatformat, a warunek zapiszesz przez {% if %}.',
    strongHint: '<a href="{% url "szczegoly" ksiazka.id %}">, {{ ksiazka.cena|floatformat:2 }} zł, {% if ksiazka.dostepna %}dostępna{% else %}wypożyczona{% endif %}',
    files: { 'biblioteka/views.py': VIEW_LIST, 'biblioteka/urls.py': URLS_LIST, 'biblioteka/templates/biblioteka/szczegoly.html': DETAIL },
    code: PAGE('    <h1>Książki</h1>\n    <ul>\n        {% for ksiazka in ksiazki %}\n            <li>{{ ksiazka.tytul }} {{ ksiazka.cena }}</li>\n        {% endfor %}\n    </ul>'),
    solution: { 'biblioteka/templates/biblioteka/lista.html': PAGE('    <h1>Książki</h1>\n    <ul>\n        {% for ksiazka in ksiazki %}\n            <li>\n                <a href="{% url \'szczegoly\' ksiazka.id %}">{{ ksiazka.tytul }}</a>,\n                {{ ksiazka.cena|floatformat:2 }} zł,\n                {% if ksiazka.dostepna %}dostępna{% else %}wypożyczona{% endif %}\n            </li>\n        {% endfor %}\n    </ul>') },
    tests: `${T}from django.template.loader import render_to_string


class Testy(TestCase):
    def szablon(self, **pola):
        ksiazka = {"id": 77, "tytul": "Próba", "autor": "A", "cena": 12.5, "dostepna": True, **pola}
        return render_to_string("biblioteka/lista.html", {"ksiazki": [ksiazka]})

    def test_1(self):
        """Tytuł jest linkiem do strony książki"""
        self.assertRegex(self.szablon(), r'<a[^>]*href=["\\']/ksiazka/77/["\\'][^>]*>\\s*Próba', "Nie znaleziono linku do /ksiazka/77/ wokół tytułu.")

    def test_2(self):
        """Link prowadzi do działającej strony"""
        self.assertContains(self.client.get("/"), "/ksiazka/1/")
        self.assertEqual(self.client.get("/ksiazka/1/").status_code, 200)

    def test_3(self):
        """Cena ma dwa miejsca po przecinku i „zł”"""
        self.assertRegex(self.szablon(), r"12,50\\s*zł", "Oczekiwano „12,50 zł”. Użyj filtra floatformat:2.")

    def test_4(self):
        """Widać „dostępna” albo „wypożyczona”"""
        wolna, zajeta = self.szablon(), self.szablon(dostepna=False)
        self.assertTrue("dostępna" in wolna and "wypożyczona" not in wolna, "Dostępna książka ma zły opis.")
        self.assertTrue("wypożyczona" in zajeta and "dostępna" not in zajeta, "Wypożyczona książka ma zły opis.")
`,
  },
  // --- Modele ---
  {
    id: 'django-model', category: 'models', level: 'PODSTAWY', title: 'Pierwszy model i migracja', main: 'biblioteka/models.py', panel: 'database',
    task: 'Utwórz model Ksiazka z polami: tytul (tekst do 200 znaków), autor (tekst do 100 znaków), rok (liczba dodatnia) i dostepna (domyślnie True). Książki mają być sortowane po tytule, a obiekt wypisywany jako „Solaris (Stanisław Lem)”. Na koniec utwórz migrację i wykonaj ją w terminalu.',
    hint: 'Użyj CharField, PositiveIntegerField i BooleanField. Sortowanie ustawisz w klasie Meta, a opis w metodzie __str__.',
    strongHint: 'W terminalu wpisz: python manage.py makemigrations, a potem python manage.py migrate. W Meta: ordering = ["tytul"].',
    code: 'from django.db import models\n\n\nclass Ksiazka(models.Model):\n    tytul = models.CharField(max_length=200)\n    # Dodaj pola autor, rok i dostepna\n',
    solution: { 'biblioteka/models.py': 'from django.db import models\n\n\nclass Ksiazka(models.Model):\n    tytul = models.CharField(max_length=200)\n    autor = models.CharField(max_length=100)\n    rok = models.PositiveIntegerField()\n    dostepna = models.BooleanField(default=True)\n\n    class Meta:\n        ordering = ["tytul"]\n\n    def __str__(self):\n        return f"{self.tytul} ({self.autor})"\n' },
    solutionCommands: [['manage.py', 'makemigrations']],
    tests: `${T}from pathlib import Path
from django.db import models
from biblioteka.models import Ksiazka


class Testy(TestCase):
    def pole(self, nazwa, typ):
        nazwy = {pole.name: pole for pole in Ksiazka._meta.get_fields()}
        self.assertIn(nazwa, nazwy, f"Brakuje pola {nazwa}.")
        self.assertIsInstance(nazwy[nazwa], typ, f"Pole {nazwa} ma zły typ.")
        return nazwy[nazwa]

    def test_1(self):
        """Pola tytul i autor są tekstem z limitem znaków"""
        self.assertEqual(self.pole("tytul", models.CharField).max_length, 200, "tytul: max_length powinno wynosić 200.")
        self.assertEqual(self.pole("autor", models.CharField).max_length, 100, "autor: max_length powinno wynosić 100.")

    def test_2(self):
        """Pole rok przyjmuje liczby dodatnie"""
        self.pole("rok", models.PositiveIntegerField)

    def test_3(self):
        """Nowa książka jest domyślnie dostępna"""
        self.pole("dostepna", models.BooleanField)
        self.assertTrue(Ksiazka.objects.create(tytul="A", autor="B", rok=2000).dostepna, "Ustaw default=True.")

    def test_4(self):
        """Opis obiektu to „Solaris (Stanisław Lem)”"""
        self.assertEqual(str(Ksiazka(tytul="Solaris", autor="Stanisław Lem", rok=1961)), "Solaris (Stanisław Lem)")

    def test_5(self):
        """Książki są sortowane po tytule"""
        self.assertEqual(list(Ksiazka._meta.ordering), ["tytul"], "Ustaw ordering w klasie Meta.")

    def test_6(self):
        """Migracja jest utworzona i aktualna"""
        from io import StringIO
        from django.core.management import call_command
        from django.test import override_settings
        self.assertTrue(list(Path(ROOT, "biblioteka/migrations").glob("0*.py")), "Uruchom: python manage.py makemigrations")
        with override_settings(MIGRATION_MODULES={}):
            try:
                call_command("makemigrations", check=True, dry_run=True, stdout=StringIO(), stderr=StringIO())
            except SystemExit:
                self.fail("Model zmienił się od ostatniej migracji. Uruchom ponownie makemigrations.")
`,
  },
  {
    id: 'django-relations', category: 'models', level: 'PRAKTYKA', title: 'Relacja między modelami', main: 'biblioteka/models.py', panel: 'database',
    task: 'Każda książka ma jednego autora, a autor może mieć wiele książek. Zastąp pole tekstowe autor w modelu Ksiazka kluczem obcym. Usunięcie autora ma usuwać jego książki, a książki autora mają być dostępne jako autor.ksiazki. Dodaj do modelu Autor metodę liczba_ksiazek().',
    hint: 'Klucz obcy to models.ForeignKey. Nazwę relacji zwrotnej ustawia related_name.',
    strongHint: 'autor = models.ForeignKey(Autor, on_delete=models.CASCADE, related_name="ksiazki"), a w metodzie: return self.ksiazki.count()',
    code: 'from django.db import models\n\n\nclass Autor(models.Model):\n    imie = models.CharField(max_length=50)\n    nazwisko = models.CharField(max_length=50)\n\n    def __str__(self):\n        return f"{self.imie} {self.nazwisko}"\n\n\nclass Ksiazka(models.Model):\n    tytul = models.CharField(max_length=200)\n    autor = models.CharField(max_length=100)\n\n    def __str__(self):\n        return self.tytul\n',
    solution: { 'biblioteka/models.py': 'from django.db import models\n\n\nclass Autor(models.Model):\n    imie = models.CharField(max_length=50)\n    nazwisko = models.CharField(max_length=50)\n\n    def __str__(self):\n        return f"{self.imie} {self.nazwisko}"\n\n    def liczba_ksiazek(self):\n        return self.ksiazki.count()\n\n\nclass Ksiazka(models.Model):\n    tytul = models.CharField(max_length=200)\n    autor = models.ForeignKey(Autor, on_delete=models.CASCADE, related_name="ksiazki")\n\n    def __str__(self):\n        return self.tytul\n' },
    tests: `${T}from django.db import models
${BOOK}

class Testy(TestCase):
    def dane(self):
        lem = Autor.objects.create(imie="Stanisław", nazwisko="Lem")
        prus = Autor.objects.create(imie="Bolesław", nazwisko="Prus")
        for tytul, autor in [("Solaris", lem), ("Cyberiada", lem), ("Lalka", prus)]:
            Ksiazka.objects.create(tytul=tytul, autor=autor)
        return lem, prus

    def test_1(self):
        """Ksiazka.autor jest kluczem obcym do modelu Autor"""
        pole = Ksiazka._meta.get_field("autor")
        self.assertIsInstance(pole, models.ForeignKey, "Pole autor nie jest kluczem obcym.")
        self.assertIs(pole.related_model, Autor)

    def test_2(self):
        """autor.ksiazki zwraca książki autora"""
        lem, prus = self.dane()
        self.assertTrue(hasattr(lem, "ksiazki"), "Ustaw related_name=\\"ksiazki\\".")
        self.assertEqual({k.tytul for k in lem.ksiazki.all()}, {"Solaris", "Cyberiada"})

    def test_3(self):
        """liczba_ksiazek() liczy książki autora"""
        lem, prus = self.dane()
        self.assertEqual((lem.liczba_ksiazek(), prus.liczba_ksiazek()), (2, 1))

    def test_4(self):
        """Usunięcie autora usuwa jego książki"""
        lem, prus = self.dane()
        lem.delete()
        self.assertEqual([k.tytul for k in Ksiazka.objects.all()], ["Lalka"], "Po usunięciu autora powinny zniknąć tylko jego książki.")
`,
  },
  {
    id: 'django-orm', category: 'models', level: 'PRAKTYKA', title: 'Zapytania ORM', main: 'biblioteka/zapytania.py', kind: 'books', panel: 'console',
    task: 'Uzupełnij cztery funkcje tak, aby korzystały z ORM: dostepne() — dostępne książki, wydane_po(rok) — książki wydane po podanym roku od najnowszej, ksiazki_autora(nazwisko) — bez względu na wielkość liter, autorzy_z_liczba() — autorzy z polem liczba, od największej liczby książek.',
    hint: 'Łącz filter(), order_by() i annotate(). Do pola powiązanego modelu dojdziesz przez dwa podkreślenia.',
    strongHint: 'rok__gt=rok, order_by("-rok"), autor__nazwisko__iexact=nazwisko, annotate(liczba=Count("ksiazki")).order_by("-liczba")',
    code: 'from django.db.models import Count\n\nfrom .models import Autor, Ksiazka\n\n\ndef dostepne():\n    return Ksiazka.objects.all()\n\n\ndef wydane_po(rok):\n    return Ksiazka.objects.all()\n\n\ndef ksiazki_autora(nazwisko):\n    return Ksiazka.objects.all()\n\n\ndef autorzy_z_liczba():\n    return Autor.objects.all()\n',
    solution: { 'biblioteka/zapytania.py': 'from django.db.models import Count\n\nfrom .models import Autor, Ksiazka\n\n\ndef dostepne():\n    return Ksiazka.objects.filter(dostepna=True)\n\n\ndef wydane_po(rok):\n    return Ksiazka.objects.filter(rok__gt=rok).order_by("-rok")\n\n\ndef ksiazki_autora(nazwisko):\n    return Ksiazka.objects.filter(autor__nazwisko__iexact=nazwisko)\n\n\ndef autorzy_z_liczba():\n    return Autor.objects.annotate(liczba=Count("ksiazki")).order_by("-liczba")\n' },
    tests: `${T}from biblioteka import zapytania
${BOOK}

class Testy(TestCase):
    def setUp(self):
        lem = Autor.objects.create(imie="Stanisław", nazwisko="Lem")
        prus = Autor.objects.create(imie="Bolesław", nazwisko="Prus")
        Autor.objects.create(imie="Jan", nazwisko="Nowy")
        for tytul, autor, rok, dostepna in [("Lalka", prus, 1890, True), ("Cyberiada", lem, 1965, False), ("Solaris", lem, 1961, True)]:
            Ksiazka.objects.create(tytul=tytul, autor=autor, rok=rok, dostepna=dostepna)

    def test_1(self):
        """dostepne() pomija wypożyczone książki"""
        self.assertEqual({k.tytul for k in zapytania.dostepne()}, {"Lalka", "Solaris"})

    def test_2(self):
        """wydane_po(rok) sortuje od najnowszej i nie zawiera podanego roku"""
        self.assertEqual([k.tytul for k in zapytania.wydane_po(1890)], ["Cyberiada", "Solaris"])

    def test_3(self):
        """ksiazki_autora() działa dla „Lem” i „lem”"""
        for nazwisko in ("Lem", "lem"):
            self.assertEqual({k.tytul for k in zapytania.ksiazki_autora(nazwisko)}, {"Cyberiada", "Solaris"})

    def test_4(self):
        """autorzy_z_liczba() podaje liczbę książek, także zero"""
        self.assertEqual([(a.nazwisko, a.liczba) for a in zapytania.autorzy_z_liczba()], [("Lem", 2), ("Prus", 1), ("Nowy", 0)])
`,
  },
  // --- Formularze i admin ---
  {
    id: 'django-modelform', category: 'forms', level: 'PRAKTYKA', title: 'Dodawanie przez formularz', main: 'biblioteka/views.py', kind: 'books', open: '/dodaj/',
    task: 'Widok dodaj tylko pokazuje formularz. Obsłuż wysłanie: przy żądaniu POST sprawdź dane, zapisz książkę i przekieruj na listę (adres o nazwie „lista”). Przy błędnych danych pokaż formularz ponownie z komunikatami.',
    hint: 'Przy POST utwórz formularz z request.POST, sprawdź is_valid(), a potem wywołaj save().',
    strongHint: 'if request.method == "POST": form = KsiazkaForm(request.POST); if form.is_valid(): form.save(); return redirect("lista")',
    files: {
      'biblioteka/forms.py': 'from django import forms\n\nfrom .models import Ksiazka\n\n\nclass KsiazkaForm(forms.ModelForm):\n    class Meta:\n        model = Ksiazka\n        fields = ["tytul", "autor", "rok", "dostepna"]\n',
      'biblioteka/urls.py': 'from django.urls import path\n\nfrom . import views\n\nurlpatterns = [\n    path("", views.lista, name="lista"),\n    path("dodaj/", views.dodaj, name="dodaj"),\n]\n',
      'biblioteka/templates/biblioteka/lista.html': PAGE('    <h1>Książki</h1>\n    <p><a href="{% url \'dodaj\' %}">Dodaj książkę</a></p>\n    <ul>\n        {% for ksiazka in ksiazki %}\n            <li>{{ ksiazka.tytul }} — {{ ksiazka.autor }} ({{ ksiazka.rok }})</li>\n        {% endfor %}\n    </ul>'),
      'biblioteka/templates/biblioteka/dodaj.html': PAGE('    <h1>Nowa książka</h1>\n    <form method="post">\n        {% csrf_token %}\n        {{ form.as_p }}\n        <button type="submit">Zapisz</button>\n    </form>'),
    },
    code: 'from django.shortcuts import redirect, render\n\nfrom .forms import KsiazkaForm\nfrom .models import Ksiazka\n\n\ndef lista(request):\n    return render(request, "biblioteka/lista.html", {"ksiazki": Ksiazka.objects.select_related("autor")})\n\n\ndef dodaj(request):\n    form = KsiazkaForm()\n    return render(request, "biblioteka/dodaj.html", {"form": form})\n',
    solution: { 'biblioteka/views.py': 'from django.shortcuts import redirect, render\n\nfrom .forms import KsiazkaForm\nfrom .models import Ksiazka\n\n\ndef lista(request):\n    return render(request, "biblioteka/lista.html", {"ksiazki": Ksiazka.objects.select_related("autor")})\n\n\ndef dodaj(request):\n    if request.method == "POST":\n        form = KsiazkaForm(request.POST)\n        if form.is_valid():\n            form.save()\n            return redirect("lista")\n    else:\n        form = KsiazkaForm()\n    return render(request, "biblioteka/dodaj.html", {"form": form})\n' },
    tests: `${T}${BOOK}

class Testy(TestCase):
    def setUp(self):
        self.autor = Autor.objects.create(imie="Stanisław", nazwisko="Lem")
        self.dane = {"tytul": "Eden", "autor": self.autor.pk, "rok": 1959, "dostepna": "on"}

    def test_1(self):
        """GET nadal pokazuje pusty formularz"""
        strona = self.client.get("/dodaj/")
        self.assertContains(strona, 'name="tytul"')
        self.assertNotContains(strona, "errorlist", msg_prefix="Pusty formularz nie powinien pokazywać błędów")

    def test_2(self):
        """Poprawny POST zapisuje książkę"""
        self.client.post("/dodaj/", self.dane)
        self.assertTrue(Ksiazka.objects.filter(tytul="Eden", rok=1959, autor=self.autor).exists(), "Książka nie trafiła do bazy.")

    def test_3(self):
        """Po zapisie następuje przekierowanie na listę"""
        self.assertRedirects(self.client.post("/dodaj/", self.dane), "/")

    def test_4(self):
        """Błędny POST niczego nie zapisuje i pokazuje błędy"""
        strona = self.client.post("/dodaj/", {**self.dane, "rok": "abc"})
        self.assertEqual(Ksiazka.objects.count(), 0)
        self.assertContains(strona, "errorlist", msg_prefix="Pokaż ponownie ten sam formularz z błędami")
        self.assertContains(strona, "Eden", msg_prefix="Wpisane dane powinny zostać w formularzu")
`,
  },
  {
    id: 'django-validation', category: 'forms', level: 'PRAKTYKA', title: 'Własna walidacja', main: 'biblioteka/forms.py', kind: 'books', open: '/dodaj/',
    task: 'Dodaj do formularza dwie reguły. Rok nie może być późniejszy niż bieżący — komunikat „Rok nie może być z przyszłości”. Ten sam autor nie może mieć dwóch książek o tym samym tytule (wielkość liter bez znaczenia) — komunikat „Ta książka jest już w bibliotece”.',
    hint: 'Jedno pole sprawdza metoda clean_<pole>(), a kilka pól naraz — clean(). Błąd zgłaszasz przez forms.ValidationError.',
    strongHint: 'clean_rok musi zwrócić wartość. W clean() pobierz dane = super().clean() i sprawdź Ksiazka.objects.filter(tytul__iexact=…, autor=…).exists()',
    files: {
      'biblioteka/views.py': 'from django.shortcuts import redirect, render\n\nfrom .forms import KsiazkaForm\nfrom .models import Ksiazka\n\n\ndef lista(request):\n    return render(request, "biblioteka/lista.html", {"ksiazki": Ksiazka.objects.select_related("autor")})\n\n\ndef dodaj(request):\n    form = KsiazkaForm(request.POST or None)\n    if form.is_valid():\n        form.save()\n        return redirect("lista")\n    return render(request, "biblioteka/dodaj.html", {"form": form})\n',
      'biblioteka/urls.py': 'from django.urls import path\n\nfrom . import views\n\nurlpatterns = [\n    path("", views.lista, name="lista"),\n    path("dodaj/", views.dodaj, name="dodaj"),\n]\n',
      'biblioteka/templates/biblioteka/lista.html': PAGE('    <h1>Książki</h1>\n    <p><a href="{% url \'dodaj\' %}">Dodaj książkę</a></p>\n    <ul>\n        {% for ksiazka in ksiazki %}\n            <li>{{ ksiazka.tytul }} — {{ ksiazka.autor }} ({{ ksiazka.rok }})</li>\n        {% endfor %}\n    </ul>'),
      'biblioteka/templates/biblioteka/dodaj.html': PAGE('    <h1>Nowa książka</h1>\n    <form method="post">\n        {% csrf_token %}\n        {{ form.as_p }}\n        <button type="submit">Zapisz</button>\n    </form>'),
    },
    code: 'from datetime import date\n\nfrom django import forms\n\nfrom .models import Ksiazka\n\n\nclass KsiazkaForm(forms.ModelForm):\n    class Meta:\n        model = Ksiazka\n        fields = ["tytul", "autor", "rok", "dostepna"]\n\n    # Dodaj metody clean_rok i clean\n',
    solution: { 'biblioteka/forms.py': 'from datetime import date\n\nfrom django import forms\n\nfrom .models import Ksiazka\n\n\nclass KsiazkaForm(forms.ModelForm):\n    class Meta:\n        model = Ksiazka\n        fields = ["tytul", "autor", "rok", "dostepna"]\n\n    def clean_rok(self):\n        rok = self.cleaned_data["rok"]\n        if rok > date.today().year:\n            raise forms.ValidationError("Rok nie może być z przyszłości")\n        return rok\n\n    def clean(self):\n        dane = super().clean()\n        if Ksiazka.objects.filter(tytul__iexact=dane.get("tytul", ""), autor=dane.get("autor")).exists():\n            raise forms.ValidationError("Ta książka jest już w bibliotece")\n        return dane\n' },
    tests: `${T}from datetime import date
from biblioteka.forms import KsiazkaForm
${BOOK}

class Testy(TestCase):
    def setUp(self):
        self.autor = Autor.objects.create(imie="Stanisław", nazwisko="Lem")
        self.inny = Autor.objects.create(imie="Bolesław", nazwisko="Prus")
        Ksiazka.objects.create(tytul="Solaris", autor=self.autor, rok=1961)

    def form(self, **pola):
        return KsiazkaForm({"tytul": "Eden", "autor": self.autor.pk, "rok": 1959, **pola})

    def test_1(self):
        """Poprawne dane przechodzą i zachowują rok"""
        form = self.form(rok=date.today().year)
        self.assertTrue(form.is_valid(), "Bieżący rok powinien być dozwolony.")
        self.assertEqual(form.cleaned_data["rok"], date.today().year, "clean_rok musi zwrócić rok.")

    def test_2(self):
        """Rok z przyszłości jest odrzucany z komunikatem"""
        self.assertIn("Rok nie może być z przyszłości", str(self.form(rok=date.today().year + 1).errors), "Brak komunikatu o roku z przyszłości.")

    def test_3(self):
        """Powtórzony tytuł autora jest odrzucany z komunikatem"""
        for tytul in ("Solaris", "solaris"):
            self.assertIn("Ta książka jest już w bibliotece", str(self.form(tytul=tytul).errors), f"Formularz przyjął powtórzony tytuł „{tytul}”.")

    def test_4(self):
        """Ten sam tytuł innego autora jest dozwolony"""
        self.assertIn("Ta książka jest już w bibliotece", str(self.form(tytul="Solaris").errors), "Najpierw dodaj regułę o powtórzonym tytule.")
        self.assertTrue(self.form(tytul="Solaris", autor=self.inny.pk).is_valid(), "Porównuj także autora.")
`,
  },
  {
    id: 'django-admin', category: 'forms', level: 'PODSTAWY', title: 'Panel administratora', main: 'biblioteka/admin.py', kind: 'books', open: '/admin/',
    task: 'Zarejestruj modele Autor i Ksiazka w panelu admina. Lista książek ma pokazywać kolumny tytul, autor, rok i dostepna, mieć filtr po polu dostepna i wyszukiwarkę po tytule oraz nazwisku autora. Zaloguj się jako admin z hasłem admin.',
    hint: 'Utwórz klasę dziedziczącą po admin.ModelAdmin i zarejestruj ją dekoratorem @admin.register.',
    strongHint: 'list_display, list_filter i search_fields to listy nazw pól. Nazwisko autora: "autor__nazwisko".',
    code: 'from django.contrib import admin\n\nfrom .models import Autor, Ksiazka\n\n# Zarejestruj modele Autor i Ksiazka\n',
    solution: { 'biblioteka/admin.py': 'from django.contrib import admin\n\nfrom .models import Autor, Ksiazka\n\nadmin.site.register(Autor)\n\n\n@admin.register(Ksiazka)\nclass KsiazkaAdmin(admin.ModelAdmin):\n    list_display = ["tytul", "autor", "rok", "dostepna"]\n    list_filter = ["dostepna"]\n    search_fields = ["tytul", "autor__nazwisko"]\n' },
    tests: `${T}from django.contrib import admin
from django.contrib.auth.models import User
${BOOK}

class Testy(TestCase):
    def setUp(self):
        self.client.force_login(User.objects.create_superuser("szef", password="x"))
        for imie, nazwisko, tytul in [("Stanisław", "Lem", "Solaris"), ("Bolesław", "Prus", "Lalka")]:
            Ksiazka.objects.create(tytul=tytul, rok=1900, autor=Autor.objects.create(imie=imie, nazwisko=nazwisko))

    def opcje(self):
        self.assertTrue(admin.site.is_registered(Ksiazka), "Model Ksiazka nie jest zarejestrowany.")
        return admin.site.get_model_admin(Ksiazka)

    def test_1(self):
        """Oba modele są w panelu"""
        self.assertTrue(admin.site.is_registered(Autor), "Model Autor nie jest zarejestrowany.")
        self.opcje()

    def test_2(self):
        """Lista książek pokazuje cztery kolumny"""
        self.assertEqual(set(self.opcje().list_display), {"tytul", "autor", "rok", "dostepna"})
        self.assertEqual(self.client.get("/admin/biblioteka/ksiazka/").status_code, 200)

    def test_3(self):
        """Można filtrować po dostępności"""
        self.assertIn("dostepna", self.opcje().list_filter, "Dodaj list_filter.")

    def test_4(self):
        """Wyszukiwarka znajduje po tytule i nazwisku autora"""
        self.assertTrue(self.opcje().search_fields, "Dodaj search_fields.")
        for fraza in ("Lal", "Prus"):
            strona = self.client.get("/admin/biblioteka/ksiazka/", {"q": fraza})
            tytuly = [k.tytul for k in strona.context["cl"].result_list]
            self.assertEqual(tytuly, ["Lalka"], f"Wyszukiwanie „{fraza}” dało zły wynik.")
`,
  },
  // --- Widoki klasowe i użytkownicy ---
  {
    id: 'django-cbv', category: 'users', level: 'PRAKTYKA', title: 'ListView i DetailView', main: 'biblioteka/views.py', kind: 'books', open: '/',
    task: 'Zastąp funkcje widokami klasowymi: KsiazkaListView (3 książki na stronę) i KsiazkaDetailView. Zaktualizuj biblioteka/urls.py, zachowując nazwy adresów „lista” i „szczegoly”. Szablony są gotowe i korzystają ze zmiennych ksiazki oraz ksiazka.',
    hint: 'Ustaw model, template_name, context_object_name i paginate_by. W urls.py użyj metody as_view().',
    strongHint: 'Adres szczegółów musi przekazywać parametr pk: path("ksiazka/<int:pk>/", views.KsiazkaDetailView.as_view(), name="szczegoly")',
    files: {
      'biblioteka/urls.py': 'from django.urls import path\n\nfrom . import views\n\nurlpatterns = [\n    path("", views.lista, name="lista"),\n    path("ksiazka/<int:pk>/", views.szczegoly, name="szczegoly"),\n]\n',
      'biblioteka/templates/biblioteka/lista.html': PAGE('    <h1>Książki</h1>\n    <ul>\n        {% for ksiazka in ksiazki %}\n            <li><a href="{% url \'szczegoly\' ksiazka.pk %}">{{ ksiazka.tytul }}</a></li>\n        {% endfor %}\n    </ul>\n    {% if is_paginated %}\n        <p>\n            {% if page_obj.has_previous %}<a href="?page={{ page_obj.previous_page_number }}">Poprzednia</a>{% endif %}\n            Strona {{ page_obj.number }} z {{ page_obj.paginator.num_pages }}\n            {% if page_obj.has_next %}<a href="?page={{ page_obj.next_page_number }}">Następna</a>{% endif %}\n        </p>\n    {% endif %}'),
      'biblioteka/templates/biblioteka/szczegoly.html': PAGE('    <h1>{{ ksiazka.tytul }}</h1>\n    <p>{{ ksiazka.autor }}, {{ ksiazka.rok }}</p>\n    <a href="{% url \'lista\' %}">Wróć do listy</a>'),
    },
    code: 'from django.shortcuts import get_object_or_404, render\nfrom django.views.generic import DetailView, ListView\n\nfrom .models import Ksiazka\n\n\ndef lista(request):\n    return render(request, "biblioteka/lista.html", {"ksiazki": Ksiazka.objects.all()})\n\n\ndef szczegoly(request, pk):\n    return render(request, "biblioteka/szczegoly.html", {"ksiazka": get_object_or_404(Ksiazka, pk=pk)})\n',
    solution: {
      'biblioteka/views.py': 'from django.views.generic import DetailView, ListView\n\nfrom .models import Ksiazka\n\n\nclass KsiazkaListView(ListView):\n    model = Ksiazka\n    template_name = "biblioteka/lista.html"\n    context_object_name = "ksiazki"\n    paginate_by = 3\n\n\nclass KsiazkaDetailView(DetailView):\n    model = Ksiazka\n    template_name = "biblioteka/szczegoly.html"\n    context_object_name = "ksiazka"\n',
      'biblioteka/urls.py': 'from django.urls import path\n\nfrom . import views\n\nurlpatterns = [\n    path("", views.KsiazkaListView.as_view(), name="lista"),\n    path("ksiazka/<int:pk>/", views.KsiazkaDetailView.as_view(), name="szczegoly"),\n]\n',
    },
    tests: `${T}from django.urls import resolve
from django.views.generic import DetailView, ListView
${BOOK}

class Testy(TestCase):
    def setUp(self):
        autor = Autor.objects.create(imie="Stanisław", nazwisko="Lem")
        self.ksiazki = [Ksiazka.objects.create(tytul=f"Tom {n}", autor=autor, rok=1960 + n) for n in range(1, 8)]

    def klasa(self, adres):
        return getattr(resolve(adres).func, "view_class", None)

    def test_1(self):
        """Lista jest widokiem ListView, a szczegóły DetailView"""
        for adres, baza in [("/", ListView), (f"/ksiazka/{self.ksiazki[0].pk}/", DetailView)]:
            klasa = self.klasa(adres)
            self.assertTrue(klasa and issubclass(klasa, baza), f"Adres {adres} nie używa {baza.__name__}.")

    def test_2(self):
        """Na stronie są 3 książki"""
        self.assertEqual(len(self.client.get("/").context["ksiazki"]), 3, "Ustaw paginate_by = 3.")

    def test_3(self):
        """Trzecia strona pokazuje ostatnią książkę"""
        strona = self.client.get("/?page=3")
        self.assertContains(strona, "Tom 7")
        self.assertNotContains(strona, "Tom 1<")

    def test_4(self):
        """Szczegóły pokazują właściwą książkę, a zły numer daje 404"""
        self.assertTrue(self.klasa(f"/ksiazka/{self.ksiazki[1].pk}/"), "Szczegóły nie są jeszcze widokiem klasowym.")
        self.assertContains(self.client.get(f"/ksiazka/{self.ksiazki[1].pk}/"), "Tom 2")
        self.assertEqual(self.client.get("/ksiazka/9999/").status_code, 404)
`,
  },
  {
    id: 'django-login', category: 'users', level: 'PRAKTYKA', title: 'Strona tylko dla zalogowanych', main: 'biblioteka/views.py', kind: 'loans', open: '/moje/',
    task: 'Widok moje pokazuje wypożyczenia wszystkich osób i działa bez logowania. Popraw go: ma wymagać zalogowania i pokazywać tylko niezwrócone wypożyczenia bieżącego użytkownika. Sprawdź na koncie ola z hasłem ola.',
    hint: 'Dostęp ograniczysz dekoratorem login_required. Zalogowany użytkownik to request.user.',
    strongHint: '@login_required nad funkcją oraz Wypozyczenie.objects.filter(uzytkownik=request.user, zwrocona=False)',
    files: {
      'mysite/urls.py': 'from django.contrib import admin\nfrom django.contrib.auth import views as auth_views\nfrom django.urls import include, path\n\nurlpatterns = [\n    path("admin/", admin.site.urls),\n    path("logowanie/", auth_views.LoginView.as_view(template_name="biblioteka/logowanie.html"), name="login"),\n    path("wyloguj/", auth_views.LogoutView.as_view(), name="logout"),\n    path("", include("biblioteka.urls")),\n]\n',
      'mysite/settings.py': SETTINGS_LOGIN,
      'biblioteka/urls.py': 'from django.urls import path\n\nfrom . import views\n\nurlpatterns = [\n    path("moje/", views.moje, name="moje"),\n]\n',
      'biblioteka/templates/biblioteka/logowanie.html': PAGE('    <h1>Logowanie</h1>\n    <form method="post">\n        {% csrf_token %}\n        {{ form.as_p }}\n        <button type="submit">Zaloguj</button>\n    </form>'),
      'biblioteka/templates/biblioteka/moje.html': PAGE('    <p>Użytkownik: {{ user.username|default:"niezalogowany" }}</p>\n    <h1>Moje wypożyczenia</h1>\n    <ul>\n        {% for wypozyczenie in wypozyczenia %}\n            <li>{{ wypozyczenie.ksiazka }}</li>\n        {% empty %}\n            <li>Nic nie wypożyczasz.</li>\n        {% endfor %}\n    </ul>\n    {% if user.is_authenticated %}\n        <form method="post" action="{% url \'logout\' %}">{% csrf_token %}<button>Wyloguj</button></form>\n    {% endif %}'),
    },
    code: 'from django.shortcuts import render\n\nfrom .models import Wypozyczenie\n\n\ndef moje(request):\n    wypozyczenia = Wypozyczenie.objects.all()\n    return render(request, "biblioteka/moje.html", {"wypozyczenia": wypozyczenia})\n',
    solution: { 'biblioteka/views.py': 'from django.contrib.auth.decorators import login_required\nfrom django.shortcuts import render\n\nfrom .models import Wypozyczenie\n\n\n@login_required\ndef moje(request):\n    wypozyczenia = Wypozyczenie.objects.filter(uzytkownik=request.user, zwrocona=False)\n    return render(request, "biblioteka/moje.html", {"wypozyczenia": wypozyczenia})\n' },
    tests: `${T}from django.contrib.auth.models import User
from biblioteka.models import Autor, Ksiazka, Wypozyczenie


class Testy(TestCase):
    def setUp(self):
        autor = Autor.objects.create(imie="Stanisław", nazwisko="Lem")
        self.ola, self.jan = (User.objects.create_user(nazwa, password="x") for nazwa in ("ola1", "jan1"))
        for uzytkownik, tytul, zwrocona in [(self.ola, "Solaris", False), (self.ola, "Eden", True), (self.jan, "Cyberiada", False)]:
            Wypozyczenie.objects.create(uzytkownik=uzytkownik, zwrocona=zwrocona, ksiazka=Ksiazka.objects.create(tytul=tytul, autor=autor, rok=1960))

    def test_1(self):
        """Niezalogowana osoba trafia na stronę logowania"""
        self.assertRedirects(self.client.get("/moje/"), "/logowanie/?next=/moje/")

    def test_2(self):
        """Zalogowana osoba widzi swoje wypożyczenia"""
        self.client.force_login(self.ola)
        self.assertContains(self.client.get("/moje/"), "Solaris")

    def test_3(self):
        """Nie widać wypożyczeń innych osób"""
        self.client.force_login(self.ola)
        self.assertNotContains(self.client.get("/moje/"), "Cyberiada", msg_prefix="Widać cudze wypożyczenie")

    def test_4(self):
        """Nie widać zwróconych książek"""
        self.client.force_login(self.ola)
        self.assertNotContains(self.client.get("/moje/"), "Eden", msg_prefix="Widać zwróconą książkę")
`,
  },
  {
    id: 'django-owner', category: 'users', level: 'WYZWANIE', title: 'Bezpieczny zwrot książki', main: 'biblioteka/views.py', kind: 'loans', open: '/moje/',
    task: 'Napisz widok zwroc, który oznacza wypożyczenie jako zwrócone, a książkę jako dostępną, i przekierowuje do „moje”. Widok ma wymagać logowania, przyjmować tylko POST i zwracać 404, gdy wypożyczenie należy do kogoś innego.',
    hint: 'Nie wystarczy ukryć przycisk — numer w adresie można zmienić ręcznie. Szukaj wypożyczenia od razu razem z właścicielem.',
    strongHint: '@login_required i @require_POST, a w środku get_object_or_404(Wypozyczenie, pk=pk, uzytkownik=request.user)',
    files: {
      'mysite/urls.py': 'from django.contrib import admin\nfrom django.contrib.auth import views as auth_views\nfrom django.urls import include, path\n\nurlpatterns = [\n    path("admin/", admin.site.urls),\n    path("logowanie/", auth_views.LoginView.as_view(template_name="biblioteka/logowanie.html"), name="login"),\n    path("wyloguj/", auth_views.LogoutView.as_view(), name="logout"),\n    path("", include("biblioteka.urls")),\n]\n',
      'mysite/settings.py': SETTINGS_LOGIN,
      'biblioteka/urls.py': 'from django.urls import path\n\nfrom . import views\n\nurlpatterns = [\n    path("moje/", views.moje, name="moje"),\n    path("zwroc/<int:pk>/", views.zwroc, name="zwroc"),\n]\n',
      'biblioteka/templates/biblioteka/logowanie.html': PAGE('    <h1>Logowanie</h1>\n    <form method="post">\n        {% csrf_token %}\n        {{ form.as_p }}\n        <button type="submit">Zaloguj</button>\n    </form>'),
      'biblioteka/templates/biblioteka/moje.html': PAGE('    <h1>Moje wypożyczenia</h1>\n    <ul>\n        {% for wypozyczenie in wypozyczenia %}\n            <li>\n                {{ wypozyczenie.ksiazka }}\n                <form method="post" action="{% url \'zwroc\' wypozyczenie.pk %}" style="display:inline">\n                    {% csrf_token %}\n                    <button>Zwróć</button>\n                </form>\n            </li>\n        {% empty %}\n            <li>Nic nie wypożyczasz.</li>\n        {% endfor %}\n    </ul>'),
    },
    code: 'from django.contrib.auth.decorators import login_required\nfrom django.shortcuts import get_object_or_404, redirect, render\nfrom django.views.decorators.http import require_POST\n\nfrom .models import Wypozyczenie\n\n\n@login_required\ndef moje(request):\n    wypozyczenia = Wypozyczenie.objects.filter(uzytkownik=request.user, zwrocona=False)\n    return render(request, "biblioteka/moje.html", {"wypozyczenia": wypozyczenia})\n\n\ndef zwroc(request, pk):\n    # Oznacz wypożyczenie jako zwrócone\n    return redirect("moje")\n',
    solution: { 'biblioteka/views.py': 'from django.contrib.auth.decorators import login_required\nfrom django.shortcuts import get_object_or_404, redirect, render\nfrom django.views.decorators.http import require_POST\n\nfrom .models import Wypozyczenie\n\n\n@login_required\ndef moje(request):\n    wypozyczenia = Wypozyczenie.objects.filter(uzytkownik=request.user, zwrocona=False)\n    return render(request, "biblioteka/moje.html", {"wypozyczenia": wypozyczenia})\n\n\n@login_required\n@require_POST\ndef zwroc(request, pk):\n    wypozyczenie = get_object_or_404(Wypozyczenie, pk=pk, uzytkownik=request.user)\n    wypozyczenie.zwrocona = True\n    wypozyczenie.save()\n    wypozyczenie.ksiazka.dostepna = True\n    wypozyczenie.ksiazka.save()\n    return redirect("moje")\n' },
    tests: `${T}from django.contrib.auth.models import User
from biblioteka.models import Autor, Ksiazka, Wypozyczenie


class Testy(TestCase):
    def setUp(self):
        autor = Autor.objects.create(imie="Stanisław", nazwisko="Lem")
        self.ola, self.jan = (User.objects.create_user(nazwa, password="x") for nazwa in ("ola1", "jan1"))
        ksiazka = Ksiazka.objects.create(tytul="Solaris", autor=autor, rok=1961, dostepna=False)
        self.wypozyczenie = Wypozyczenie.objects.create(uzytkownik=self.ola, ksiazka=ksiazka)
        self.adres = f"/zwroc/{self.wypozyczenie.pk}/"

    def zwrocona(self):
        self.wypozyczenie.refresh_from_db()
        return self.wypozyczenie.zwrocona

    def test_1(self):
        """POST właściciela zwraca książkę i przekierowuje do „moje”"""
        self.client.force_login(self.ola)
        self.assertRedirects(self.client.post(self.adres), "/moje/")
        self.assertTrue(self.zwrocona(), "Wypożyczenie nie jest oznaczone jako zwrócone.")

    def test_2(self):
        """Książka znów jest dostępna"""
        self.client.force_login(self.ola)
        self.client.post(self.adres)
        self.assertTrue(Ksiazka.objects.get().dostepna, "Ustaw dostepna = True i zapisz książkę.")

    def test_3(self):
        """Cudze wypożyczenie daje 404 i się nie zmienia"""
        self.client.force_login(self.jan)
        self.assertEqual(self.client.post(self.adres).status_code, 404, "Inna osoba nie może zwrócić tej książki.")
        self.assertFalse(self.zwrocona())

    def test_4(self):
        """GET jest odrzucany kodem 405"""
        self.client.force_login(self.ola)
        self.assertEqual(self.client.get(self.adres).status_code, 405, "Użyj dekoratora require_POST.")
        self.assertFalse(self.zwrocona())

    def test_5(self):
        """Bez logowania następuje przekierowanie na logowanie"""
        odpowiedz = self.client.post(self.adres)
        self.assertEqual(odpowiedz.status_code, 302)
        self.assertIn("/logowanie/", odpowiedz.url, "Dodaj login_required.")
`,
  },
  // --- API i testy ---
  {
    id: 'django-json-api', category: 'api-tests', level: 'PRAKTYKA', title: 'Proste API w JSON', main: 'biblioteka/views.py', kind: 'books', open: '/api/ksiazki/',
    task: 'Zbuduj dwa adresy API. /api/ksiazki/ zwraca {"ksiazki": […]}, gdzie każda książka ma id, tytul, autor (tekst) i rok. Parametr ?dostepna=1 zostawia tylko dostępne. /api/ksiazki/1/ zwraca jedną książkę, a dla nieznanego numeru {"blad": "Nie znaleziono"} z kodem 404.',
    hint: 'JsonResponse zamienia słownik na JSON. Kod odpowiedzi ustawisz parametrem status.',
    strongHint: 'Napisz pomocniczą funkcję zamieniającą książkę na słownik. Użyj .filter(pk=pk).first() i sprawdź, czy wynik to None.',
    files: { 'biblioteka/urls.py': 'from django.urls import path\n\nfrom . import views\n\nurlpatterns = [\n    path("api/ksiazki/", views.api_lista, name="api-lista"),\n    path("api/ksiazki/<int:pk>/", views.api_ksiazka, name="api-ksiazka"),\n]\n' },
    code: 'from django.http import JsonResponse\n\nfrom .models import Ksiazka\n\n\ndef api_lista(request):\n    return JsonResponse({"ksiazki": []})\n\n\ndef api_ksiazka(request, pk):\n    return JsonResponse({})\n',
    solution: { 'biblioteka/views.py': 'from django.http import JsonResponse\n\nfrom .models import Ksiazka\n\n\ndef na_slownik(ksiazka):\n    return {"id": ksiazka.pk, "tytul": ksiazka.tytul, "autor": str(ksiazka.autor), "rok": ksiazka.rok}\n\n\ndef api_lista(request):\n    ksiazki = Ksiazka.objects.select_related("autor")\n    if request.GET.get("dostepna") == "1":\n        ksiazki = ksiazki.filter(dostepna=True)\n    return JsonResponse({"ksiazki": [na_slownik(ksiazka) for ksiazka in ksiazki]})\n\n\ndef api_ksiazka(request, pk):\n    ksiazka = Ksiazka.objects.filter(pk=pk).first()\n    if ksiazka is None:\n        return JsonResponse({"blad": "Nie znaleziono"}, status=404)\n    return JsonResponse(na_slownik(ksiazka))\n' },
    tests: `${T}${BOOK}

class Testy(TestCase):
    def setUp(self):
        autor = Autor.objects.create(imie="Stanisław", nazwisko="Lem")
        self.solaris = Ksiazka.objects.create(tytul="Solaris", autor=autor, rok=1961)
        Ksiazka.objects.create(tytul="Cyberiada", autor=autor, rok=1965, dostepna=False)

    def test_1(self):
        """Lista zwraca wszystkie książki"""
        dane = self.client.get("/api/ksiazki/").json()
        self.assertEqual([k["tytul"] for k in dane["ksiazki"]], ["Cyberiada", "Solaris"])

    def test_2(self):
        """Książka ma pola id, tytul, autor i rok"""
        oczekiwane = {"id": self.solaris.pk, "tytul": "Solaris", "autor": "Stanisław Lem", "rok": 1961}
        self.assertEqual(self.client.get(f"/api/ksiazki/{self.solaris.pk}/").json(), oczekiwane)
        self.assertIn(oczekiwane, self.client.get("/api/ksiazki/").json()["ksiazki"])

    def test_3(self):
        """?dostepna=1 pomija wypożyczone"""
        dane = self.client.get("/api/ksiazki/?dostepna=1").json()
        self.assertEqual([k["tytul"] for k in dane["ksiazki"]], ["Solaris"])

    def test_4(self):
        """Nieznany numer daje kod 404 i opis błędu w JSON"""
        odpowiedz = self.client.get("/api/ksiazki/999/")
        self.assertEqual(odpowiedz.status_code, 404)
        self.assertEqual(odpowiedz.json(), {"blad": "Nie znaleziono"})
`,
  },
  {
    id: 'django-unit-tests', category: 'api-tests', level: 'PRAKTYKA', title: 'Testy funkcji', main: 'biblioteka/tests.py', run: 'tests',
    task: 'W pliku oplaty.py jest funkcja kara(dni): do 14 dni opłata wynosi 0, każdy kolejny dzień kosztuje 0,50 zł, a suma nie przekracza 20 zł. Dla liczby ujemnej funkcja zgłasza ValueError. Napisz testy, które wykryją błąd w każdej z tych reguł. Sprawdzimy je na celowo zepsutych wersjach funkcji.',
    hint: 'Testuj wartości graniczne: 14, 15 i bardzo dużą liczbę dni.',
    strongHint: 'assertEqual(kara(14), 0), assertEqual(kara(16), 1), assertEqual(kara(1000), 20) oraz with self.assertRaises(ValueError): kara(-1)',
    files: { 'biblioteka/oplaty.py': 'from decimal import Decimal\n\nDNI_BEZ_OPLATY = 14\nSTAWKA = Decimal("0.50")\nLIMIT = Decimal("20")\n\n\ndef kara(dni):\n    """Opłata za przetrzymanie książki."""\n    if dni < 0:\n        raise ValueError("Liczba dni nie może być ujemna")\n    return min(max(dni - DNI_BEZ_OPLATY, 0) * STAWKA, LIMIT)\n' },
    code: 'from django.test import SimpleTestCase\n\nfrom .oplaty import kara\n\n\nclass KaraTests(SimpleTestCase):\n    def test_krotkie_wypozyczenie(self):\n        self.assertEqual(kara(5), 0)\n',
    solution: { 'biblioteka/tests.py': 'from django.test import SimpleTestCase\n\nfrom .oplaty import kara\n\n\nclass KaraTests(SimpleTestCase):\n    def test_krotkie_wypozyczenie(self):\n        self.assertEqual(kara(5), 0)\n\n    def test_ostatni_darmowy_dzien(self):\n        self.assertEqual(kara(14), 0)\n        self.assertEqual(kara(15), 0.5)\n\n    def test_stawka_dzienna(self):\n        self.assertEqual(kara(24), 5)\n\n    def test_limit(self):\n        self.assertEqual(kara(1000), 20)\n\n    def test_ujemna_liczba_dni(self):\n        with self.assertRaises(ValueError):\n            kara(-1)\n' },
    tests: `${T}import unittest
from decimal import Decimal
from unittest import mock
from biblioteka import oplaty, tests as testy_ucznia


def uruchom(funkcja):
    podmiany = [mock.patch.object(oplaty, "kara", funkcja)]
    if hasattr(testy_ucznia, "kara"):
        podmiany.append(mock.patch.object(testy_ucznia, "kara", funkcja))
    for podmiana in podmiany:
        podmiana.start()
    try:
        wynik = unittest.TestResult()
        unittest.defaultTestLoader.loadTestsFromModule(testy_ucznia).run(wynik)
        return wynik
    finally:
        for podmiana in podmiany:
            podmiana.stop()


def zepsuta(granica=14, stawka="0.50", limit=20, sprawdzaj=True):
    def kara(dni):
        if sprawdzaj and dni < 0:
            raise ValueError
        kwota = max(dni - granica, 0) * Decimal(stawka)
        return kwota if limit is None else min(kwota, Decimal(limit))
    return kara


class Testy(TestCase):
    def wykrywa(self, funkcja, opis):
        wynik = uruchom(funkcja)
        self.assertFalse(wynik.wasSuccessful(), opis)

    def test_1(self):
        """Testy przechodzą dla poprawnej funkcji"""
        wynik = uruchom(oplaty.kara)
        self.assertGreater(wynik.testsRun, 1, "Dodaj własne testy.")
        self.assertTrue(wynik.wasSuccessful(), "Poprawna funkcja nie przechodzi Twoich testów.")

    def test_2(self):
        """Wykrywają przesuniętą granicę 14 dni"""
        self.wykrywa(zepsuta(granica=13), "Testy przeszły, gdy opłata zaczynała się o dzień za wcześnie.")
        self.wykrywa(zepsuta(granica=15), "Testy przeszły, gdy opłata zaczynała się o dzień za późno.")

    def test_3(self):
        """Wykrywają złą stawkę dzienną"""
        self.wykrywa(zepsuta(stawka="0.60"), "Testy przeszły przy stawce 0,60 zł.")

    def test_4(self):
        """Wykrywają brak limitu 20 zł"""
        self.wykrywa(zepsuta(limit=None), "Testy przeszły, choć funkcja nie miała limitu.")

    def test_5(self):
        """Wykrywają brak błędu dla liczby ujemnej"""
        self.wykrywa(zepsuta(sprawdzaj=False), "Testy przeszły, choć funkcja przyjmowała liczby ujemne.")
`,
  },
  {
    id: 'django-view-tests', category: 'api-tests', level: 'WYZWANIE', title: 'Testy widoku z bazą', main: 'biblioteka/tests.py', kind: 'books', open: '/', run: 'tests',
    task: 'Strona główna ma pokazywać tylko dostępne książki, posortowane po tytule. Napisz testy klasą TestCase: utwórz dane w setUp, pobierz stronę przez self.client i sprawdź, że widać dostępną książkę, nie widać wypożyczonej i kolejność jest poprawna.',
    hint: 'Każdy test ma własną, pustą bazę. Dane przekazane do szablonu są w odpowiedzi pod .context.',
    strongHint: 'assertContains, assertNotContains oraz porównanie [k.tytul for k in odpowiedz.context["ksiazki"]] z oczekiwaną listą.',
    files: {
      'biblioteka/views.py': 'from django.shortcuts import render\n\nfrom .models import Ksiazka\n\n\ndef ksiazki_na_strone():\n    return Ksiazka.objects.filter(dostepna=True).order_by("tytul")\n\n\ndef lista(request):\n    return render(request, "biblioteka/lista.html", {"ksiazki": ksiazki_na_strone()})\n',
      'biblioteka/urls.py': 'from django.urls import path\n\nfrom . import views\n\nurlpatterns = [\n    path("", views.lista, name="lista"),\n]\n',
      'biblioteka/templates/biblioteka/lista.html': PAGE('    <h1>Dostępne książki</h1>\n    <ul>\n        {% for ksiazka in ksiazki %}\n            <li>{{ ksiazka.tytul }}</li>\n        {% endfor %}\n    </ul>'),
    },
    code: 'from django.test import TestCase\nfrom django.urls import reverse\n\nfrom .models import Autor, Ksiazka\n\n\nclass ListaTests(TestCase):\n    def test_strona_dziala(self):\n        odpowiedz = self.client.get(reverse("lista"))\n        self.assertEqual(odpowiedz.status_code, 200)\n',
    solution: { 'biblioteka/tests.py': 'from django.test import TestCase\nfrom django.urls import reverse\n\nfrom .models import Autor, Ksiazka\n\n\nclass ListaTests(TestCase):\n    def setUp(self):\n        autor = Autor.objects.create(imie="Stanisław", nazwisko="Lem")\n        Ksiazka.objects.create(tytul="Solaris", autor=autor, rok=1961)\n        Ksiazka.objects.create(tytul="Eden", autor=autor, rok=1959)\n        Ksiazka.objects.create(tytul="Cyberiada", autor=autor, rok=1965, dostepna=False)\n\n    def test_pokazuje_dostepne(self):\n        self.assertContains(self.client.get(reverse("lista")), "Solaris")\n\n    def test_ukrywa_wypozyczone(self):\n        self.assertNotContains(self.client.get(reverse("lista")), "Cyberiada")\n\n    def test_sortuje_po_tytule(self):\n        odpowiedz = self.client.get(reverse("lista"))\n        self.assertEqual([k.tytul for k in odpowiedz.context["ksiazki"]], ["Eden", "Solaris"])\n' },
    tests: `${T}import unittest
from unittest import mock
from biblioteka import tests as testy_ucznia, views
${BOOK}

def uruchom(funkcja):
    with mock.patch.object(views, "ksiazki_na_strone", funkcja):
        wynik = unittest.TestResult()
        unittest.defaultTestLoader.loadTestsFromModule(testy_ucznia).run(wynik)
        return wynik


class Testy(TestCase):
    def wykrywa(self, funkcja, opis):
        self.assertFalse(uruchom(funkcja).wasSuccessful(), opis)

    def test_1(self):
        """Testy przechodzą dla poprawnego widoku"""
        wynik = uruchom(views.ksiazki_na_strone)
        self.assertGreater(wynik.testsRun, 1, "Dodaj własne testy.")
        self.assertTrue(wynik.wasSuccessful(), "Poprawny widok nie przechodzi Twoich testów.")

    def test_2(self):
        """Wykrywają pustą stronę"""
        self.wykrywa(lambda: Ksiazka.objects.none(), "Testy przeszły, choć strona nie pokazywała żadnej książki.")

    def test_3(self):
        """Wykrywają pokazywanie wypożyczonych"""
        self.wykrywa(lambda: Ksiazka.objects.order_by("tytul"), "Testy przeszły, choć widać było wypożyczone książki.")

    def test_4(self):
        """Wykrywają złą kolejność"""
        self.wykrywa(lambda: Ksiazka.objects.filter(dostepna=True).order_by("-tytul"), "Testy przeszły przy odwrotnej kolejności. Utwórz co najmniej dwie dostępne książki.")
`,
  },
]
djangoTasks.push(...djangoExtraTasks)
djangoTaskCategories.push(...djangoExtraCategories)
