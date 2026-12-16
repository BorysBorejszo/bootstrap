// Zadania Django: szukanie błędów i projekt w krokach. Testy uruchamia prawdziwe Django; docstring testu jest opisem warunku.
import { SETTINGS_LOGIN } from './starter.js'
import { change, projectSteps } from '../steps.js'

const VIEWS = 'biblioteka/views.py'
const URLS = 'biblioteka/urls.py'
const FORMS = 'biblioteka/forms.py'
const T = (name) => `biblioteka/templates/biblioteka/${name}.html`
const PAGE = (body) => `<!DOCTYPE html>\n<html lang="pl">\n<head>\n    <meta charset="utf-8">\n    <title>Biblioteka</title>\n</head>\n<body>\n${body}\n</body>\n</html>\n`
const HEAD = `from django.test import TestCase
from django.contrib.auth.models import User
from biblioteka.models import Autor, Ksiazka, Wypozyczenie
`
// Zadania z błędami mają tylko modele Autor i Ksiazka.
const HEAD_BOOKS = HEAD.replace(', Wypozyczenie', '')
const DATA = `
    def setUp(self):
        self.lem = Autor.objects.create(imie="Stanisław", nazwisko="Lem")
        self.prus = Autor.objects.create(imie="Bolesław", nazwisko="Prus")
        self.solaris = Ksiazka.objects.create(tytul="Solaris", autor=self.lem, rok=1961)
        self.cyberiada = Ksiazka.objects.create(tytul="Cyberiada", autor=self.lem, rok=1965, dostepna=False)
        self.lalka = Ksiazka.objects.create(tytul="Lalka", autor=self.prus, rok=1890)
        self.ola, self.jan = (User.objects.create_user(nazwa, password="x") for nazwa in ("ola1", "jan1"))
`
const urls = (...paths) => `from django.urls import path\n\nfrom . import views\n\nurlpatterns = [\n${paths.map((entry) => `    ${entry},\n`).join('')}]\n`

const LINKS = {
  [VIEWS]: 'from django.shortcuts import get_object_or_404, render\n\nfrom .models import Ksiazka\n\n\ndef lista(request):\n    return render(request, "biblioteka/lista.html", {"ksiazki": Ksiazka.objects.all()})\n\n\ndef szczegoly(request, id):\n    ksiazka = get_object_or_404(Ksiazka, pk=id)\n    return render(request, "biblioteka/szczegoly.html", {"ksiazki": ksiazka})\n',
  [URLS]: urls('path("", views.lista, name="lista")', 'path("ksiazka/<int:pk>/", views.szczegoly, name="szczegoly")'),
  [T('lista')]: PAGE('    <h1>Książki</h1>\n    <ul>\n        {% for ksiazka in ksiazki %}\n            <li><a href="{% url \'szczegol\' ksiazka.pk %}">{{ ksiazka.tytul }}</a></li>\n        {% endfor %}\n    </ul>'),
  [T('szczegoly')]: PAGE('    <h1>{{ ksiazka.tytul }}</h1>\n    <p>Rok wydania: {{ ksiazka.rok }}</p>\n    <a href="{% url \'lista\' %}">Wróć</a>'),
}
const SEARCH = {
  [VIEWS]: 'from django.shortcuts import render\n\nfrom .models import Ksiazka\n\n\ndef szukaj(request):\n    tekst = request.GET["q"]\n    ksiazki = Ksiazka.objects.get(tytul__contains=tekst)\n    return render(request, "biblioteka/szukaj.html", {"ksiazki": ksiazki, "tekst": tekst})\n',
  [URLS]: urls('path("szukaj/", views.szukaj, name="szukaj")'),
  [T('szukaj')]: PAGE('    <h1>Szukaj</h1>\n    <form>\n        <input name="q" value="{{ tekst }}">\n        <button>Szukaj</button>\n    </form>\n    <ul>\n        {% for ksiazka in ksiazki %}\n            <li>{{ ksiazka.tytul }}</li>\n        {% empty %}\n            <li>Brak wyników</li>\n        {% endfor %}\n    </ul>'),
}
const SAVE = {
  [VIEWS]: 'from django.shortcuts import redirect, render\n\nfrom .forms import KsiazkaForm\nfrom .models import Ksiazka\n\n\ndef lista(request):\n    return render(request, "biblioteka/lista.html", {"ksiazki": Ksiazka.objects.all()})\n\n\ndef dodaj(request):\n    if request.method == "POST":\n        form = KsiazkaForm()\n        if form.is_valid():\n            return redirect("lista")\n    else:\n        form = KsiazkaForm()\n    return render(request, "biblioteka/dodaj.html", {"form": form})\n',
  [URLS]: urls('path("", views.lista, name="lista")', 'path("dodaj/", views.dodaj, name="dodaj")'),
  [FORMS]: 'from django import forms\n\nfrom .models import Ksiazka\n\n\nclass KsiazkaForm(forms.ModelForm):\n    class Meta:\n        model = Ksiazka\n        fields = ["tytul", "autor", "rok"]\n',
  [T('lista')]: PAGE('    <h1>Książki</h1>\n    <p><a href="{% url \'dodaj\' %}">Dodaj</a></p>\n    <ul>\n        {% for ksiazka in ksiazki %}\n            <li>{{ ksiazka.tytul }}</li>\n        {% endfor %}\n    </ul>'),
  [T('dodaj')]: PAGE('    <h1>Nowa książka</h1>\n    <form method="post">\n        {{ form.as_p }}\n        <button>Zapisz</button>\n    </form>'),
}
const CLEAN = {
  ...SAVE,
  [VIEWS]: change(SAVE[VIEWS], [['    if request.method == "POST":\n        form = KsiazkaForm()\n', '    if request.method == "POST":\n        form = KsiazkaForm(request.POST)\n'], ['            return redirect("lista")\n', '            form.save()\n            return redirect("lista")\n']]),
  [FORMS]: 'from datetime import date\n\nfrom django import forms\n\nfrom .models import Ksiazka\n\n\nclass KsiazkaForm(forms.ModelForm):\n    class Meta:\n        model = Ksiazka\n        fields = ["tytul", "autor", "rok"]\n\n    def clean_rok(self):\n        rok = self.cleaned_data["rok"]\n        if rok < date.today().year:\n            raise forms.ValidationError("Rok nie może być z przyszłości")\n\n    def clean_tytul(self):\n        tytul = self.cleaned_data["tytul"]\n        tytul.strip().capitalize()\n        return tytul\n',
  [T('dodaj')]: change(SAVE[T('dodaj')], [['        {{ form.as_p }}', '        {% csrf_token %}\n        {{ form.as_p }}']]),
}
const bug = (files, main, changes) => { const { [main]: code, ...rest } = files; return { main, code, files: rest, solution: Object.fromEntries([[main, code], ...Object.entries(changes).map(([name, edits]) => [name, change(files[name], edits)])]) } }

const bugs = [
  {
    id: 'django-bug-links', level: 'PRAKTYKA', title: 'Strona główna nie działa', kind: 'books', open: '/',
    task: 'ZGŁOSZENIE: „Strona główna pokazuje NoReverseMatch. Kolega zmienił nazwę w szablonie i lista zadziałała, ale po kliknięciu tytułu był TypeError, a gdy i to poprawił, strona książki była pusta: bez tytułu i roku”.\nZnajdź trzy błędy. Są w różnych plikach: szablonie listy, adresach i widokach.',
    hint: 'Nazwa w znaczniku url musi być taka jak w urls.py. Nazwa w nawiasach adresu trafia do widoku jako argument.',
    strongHint: 'W lista.html wpisz \'szczegoly\'. Argument widoku nazwij pk, tak jak w adresie. Do szablonu przekaż zmienną o nazwie ksiazka.',
    ...bug(LINKS, VIEWS, { [VIEWS]: [['(request, id)', '(request, pk)'], ['pk=id', 'pk=pk'], ['{"ksiazki": ksiazka}', '{"ksiazka": ksiazka}']], [T('lista')]: [["'szczegol'", "'szczegoly'"]] }),
    tests: `${HEAD_BOOKS}

class Testy(TestCase):${DATA}
    def test_1(self):
        """Strona główna pokazuje tytuły z linkami"""
        self.assertContains(self.client.get("/"), f'href="/ksiazka/{self.solaris.pk}/"')

    def test_2(self):
        """Strona książki pokazuje tytuł i rok"""
        strona = self.client.get(f"/ksiazka/{self.solaris.pk}/")
        self.assertContains(strona, "Solaris")
        self.assertContains(strona, "1961")

    def test_3(self):
        """Nieznana książka daje 404"""
        self.assertEqual(self.client.get("/ksiazka/9999/").status_code, 404)
`,
  },
  {
    id: 'django-bug-search', level: 'PRAKTYKA', title: 'Wyszukiwarka działa tylko czasem', kind: 'books', open: '/szukaj/?q=Hobbit',
    task: 'ZGŁOSZENIE: „Sam adres /szukaj/ daje błąd. Wpisanie tytułu, którego nie ma, też. Dla litery »a« jest MultipleObjectsReturned, a dla »Hobbit« błąd, że obiektu nie da się przejrzeć w pętli”.\nPopraw widok szukaj. Bez wpisanego tekstu nie pokazuj żadnych książek. Wielkość liter nie ma mieć znaczenia.',
    hint: 'Metoda get() służy do pobrania dokładnie jednego obiektu. Brakującą wartość w request.GET odczytasz bezpiecznie inną metodą.',
    strongHint: 'tekst = request.GET.get("q", ""), a potem Ksiazka.objects.filter(tytul__icontains=tekst) if tekst else Ksiazka.objects.none()',
    ...bug(SEARCH, VIEWS, { [VIEWS]: [['request.GET["q"]', 'request.GET.get("q", "").strip()'], ['Ksiazka.objects.get(tytul__contains=tekst)', 'Ksiazka.objects.filter(tytul__icontains=tekst) if tekst else Ksiazka.objects.none()']] }),
    tests: `${HEAD_BOOKS}

class Testy(TestCase):${DATA}
    def test_1(self):
        """Pusty formularz działa i nie pokazuje książek"""
        for adres in ("/szukaj/", "/szukaj/?q="):
            self.assertNotContains(self.client.get(adres), "Solaris")

    def test_2(self):
        """Znajduje jedną książkę"""
        strona = self.client.get("/szukaj/?q=Solaris")
        self.assertContains(strona, "<li>Solaris</li>", html=True)
        self.assertNotContains(strona, "Lalka")

    def test_3(self):
        """Znajduje kilka książek bez względu na wielkość liter"""
        strona = self.client.get("/szukaj/?q=LA")
        self.assertContains(strona, "Solaris")
        self.assertContains(strona, "Lalka")

    def test_4(self):
        """Dla nieznanego tytułu widać „Brak wyników”"""
        self.assertContains(self.client.get("/szukaj/?q=xyz"), "Brak wyników")
`,
  },
  {
    id: 'django-bug-form', level: 'PRAKTYKA', title: 'Formularz niczego nie zapisuje', kind: 'books', open: '/dodaj/',
    task: 'ZGŁOSZENIE: „Po kliknięciu »Zapisz« widzę stronę 403 z napisem CSRF. Gdy kolega to poprawił, formularz tylko się czyścił, a potem wracałem na listę, ale nowej książki na niej nie było”.\nZnajdź trzy błędy w szablonie dodaj.html i w widoku dodaj.',
    hint: 'Prześledź drogę danych: formularz na stronie, żądanie POST, obiekt KsiazkaForm, baza danych.',
    strongHint: 'W formularzu dodaj {% csrf_token %}. W widoku utwórz KsiazkaForm(request.POST), a po is_valid() wywołaj form.save().',
    ...bug(SAVE, VIEWS, { [VIEWS]: [['    if request.method == "POST":\n        form = KsiazkaForm()\n', '    if request.method == "POST":\n        form = KsiazkaForm(request.POST)\n'], ['            return redirect("lista")\n', '            form.save()\n            return redirect("lista")\n']], [T('dodaj')]: [['        {{ form.as_p }}', '        {% csrf_token %}\n        {{ form.as_p }}']] }),
    tests: `${HEAD_BOOKS}

class Testy(TestCase):${DATA}
        self.dane = {"tytul": "Eden", "autor": self.lem.pk, "rok": 1959}

    def test_1(self):
        """Formularz ma znacznik CSRF"""
        self.assertContains(self.client.get("/dodaj/"), "csrfmiddlewaretoken")

    def test_2(self):
        """Poprawna książka trafia do bazy"""
        self.client.post("/dodaj/", self.dane)
        self.assertEqual(Ksiazka.objects.filter(tytul="Eden").count(), 1, "W bazie powinna być jedna nowa książka.")

    def test_3(self):
        """Po zapisie następuje powrót na listę"""
        self.assertRedirects(self.client.post("/dodaj/", self.dane), "/")

    def test_4(self):
        """Błędne dane pokazują formularz z komunikatem"""
        strona = self.client.post("/dodaj/", {**self.dane, "tytul": ""})
        self.assertContains(strona, "errorlist")
        self.assertEqual(Ksiazka.objects.count(), 3)
`,
  },
  {
    id: 'django-bug-clean', level: 'WYZWANIE', title: 'Formularz odrzuca dobre książki', kind: 'books', open: '/dodaj/',
    task: 'ZGŁOSZENIE: „Formularz odrzuca książki z dawnych lat z napisem, że rok jest z przyszłości. Rok 2050 za to przechodzi, ale wtedy strona pokazuje błąd bazy danych. Do tego tytuł »  solaris « miał zapisać się jako »Solaris«, a zapisuje się małą literą”.\nPopraw plik forms.py. Bieżący rok ma być dozwolony.',
    hint: 'Metoda clean_pole musi zwrócić wartość, która ma trafić do bazy. Metody napisów nie zmieniają napisu, tylko zwracają nowy.',
    strongHint: 'Odwróć porównanie na rok > date.today().year i dodaj na końcu return rok. W clean_tytul zwróć tytul.strip().capitalize().',
    ...bug(CLEAN, FORMS, { [FORMS]: [['rok < date.today().year', 'rok > date.today().year'], ['z przyszłości")\n', 'z przyszłości")\n        return rok\n'], ['        tytul.strip().capitalize()\n        return tytul\n', '        return tytul.strip().capitalize()\n']] }),
    tests: `from datetime import date
${HEAD_BOOKS}

class Testy(TestCase):${DATA}
        self.dane = {"tytul": "Eden", "autor": self.lem.pk, "rok": 1959}

    def test_1(self):
        """Książka z 1959 roku zapisuje się z poprawnym rokiem"""
        self.client.post("/dodaj/", self.dane)
        self.assertEqual(list(Ksiazka.objects.filter(tytul="Eden").values_list("rok", flat=True)), [1959])

    def test_2(self):
        """Bieżący rok jest dozwolony"""
        self.client.post("/dodaj/", {**self.dane, "rok": date.today().year})
        self.assertTrue(Ksiazka.objects.filter(tytul="Eden").exists(), "Książka z bieżącego roku nie zapisała się.")

    def test_3(self):
        """Rok z przyszłości pokazuje komunikat"""
        strona = self.client.post("/dodaj/", {**self.dane, "rok": date.today().year + 1})
        self.assertContains(strona, "Rok nie może być z przyszłości")
        self.assertEqual(Ksiazka.objects.count(), 3)

    def test_4(self):
        """Tytuł zapisuje się wielką literą"""
        self.client.post("/dodaj/", {**self.dane, "tytul": "eden"})
        self.assertTrue(Ksiazka.objects.filter(tytul="Eden").exists(), "W bazie nie ma tytułu „Eden”.")
`,
  },
]

const BASE = {
  'mysite/urls.py': 'from django.contrib import admin\nfrom django.contrib.auth import views as auth_views\nfrom django.urls import include, path\n\nurlpatterns = [\n    path("admin/", admin.site.urls),\n    path("logowanie/", auth_views.LoginView.as_view(template_name="biblioteka/logowanie.html"), name="login"),\n    path("wyloguj/", auth_views.LogoutView.as_view(), name="logout"),\n    path("", include("biblioteka.urls")),\n]\n',
  'mysite/settings.py': change(SETTINGS_LOGIN, [['LOGIN_REDIRECT_URL = "moje"', 'LOGIN_REDIRECT_URL = "lista"']]),
  [T('baza')]: PAGE('    <nav>\n        <a href="{% url \'lista\' %}">Książki</a>\n        {% if user.is_authenticated %}\n            <form method="post" action="{% url \'logout\' %}" style="display:inline">{% csrf_token %}<button>Wyloguj ({{ user.username }})</button></form>\n        {% else %}\n            <a href="{% url \'login\' %}">Zaloguj</a>\n        {% endif %}\n    </nav>\n    {% for message in messages %}\n        <p><strong>{{ message }}</strong></p>\n    {% endfor %}\n    {% block tresc %}{% endblock %}'),
  [T('logowanie')]: '{% extends "biblioteka/baza.html" %}\n\n{% block tresc %}\n    <h1>Logowanie</h1>\n    <form method="post">\n        {% csrf_token %}\n        {{ form.as_p }}\n        <button>Zaloguj</button>\n    </form>\n{% endblock %}\n',
  [T('lista')]: '{% extends "biblioteka/baza.html" %}\n\n{% block tresc %}\n    <h1>Książki</h1>\n{% endblock %}\n',
  [URLS]: urls('path("", views.lista, name="lista")'),
  [VIEWS]: 'from django.shortcuts import render\n\n\ndef lista(request):\n    return render(request, "biblioteka/lista.html")\n',
}
const ONE = '                <a href="{% url \'szczegoly\' ksiazka.pk %}">{{ ksiazka.tytul }}</a>'
const project = projectSteps(BASE, [
  {
    id: 'django-project-list', title: 'Lista książek',
    task: 'Budujesz stronę biblioteki z prawdziwą bazą. Modele, logowanie i szablon bazowy są gotowe. Na stronie głównej:\n• Pokaż wszystkie książki: tytuł, autora i rok.\n• Przy każdej napisz „dostępna” albo „wypożyczona”.\n• Pod listą pokaż „Dostępne: 4 z 7”.\n• Gdy w bazie nie ma książek, pokaż „Biblioteka jest pusta”.\nDane przygotuj w views.py, a wygląd w szablonie lista.html.',
    hint: 'Książki przekaż do szablonu w słowniku. W szablonie użyj for razem z empty.',
    strongHint: 'ksiazki = Ksiazka.objects.select_related("autor"). Liczbę dostępnych daje ksiazki.filter(dostepna=True).count().',
    edits: {
      [VIEWS]: [['from django.shortcuts import render\n', 'from django.shortcuts import render\n\nfrom .models import Ksiazka\n'], ['    return render(request, "biblioteka/lista.html")\n', '    ksiazki = Ksiazka.objects.select_related("autor")\n    return render(request, "biblioteka/lista.html", {\n        "ksiazki": ksiazki,\n        "dostepne": ksiazki.filter(dostepna=True).count(),\n    })\n']],
      [T('lista')]: [['    <h1>Książki</h1>\n', '    <h1>Książki</h1>\n    <ul>\n        {% for ksiazka in ksiazki %}\n            <li>\n                {{ ksiazka.tytul }}, {{ ksiazka.autor }} ({{ ksiazka.rok }}):\n                {% if ksiazka.dostepna %}dostępna{% else %}wypożyczona{% endif %}\n            </li>\n        {% empty %}\n            <li>Biblioteka jest pusta</li>\n        {% endfor %}\n    </ul>\n    <p>Dostępne: {{ dostepne }} z {{ ksiazki|length }}</p>\n']],
    },
    tests: `${HEAD}

class Testy(TestCase):${DATA}
    def test_1(self):
        """Lista pokazuje tytuły, autorów i lata"""
        strona = self.client.get("/")
        for tekst in ("Solaris", "Lalka", "Bolesław Prus", "1961"):
            self.assertContains(strona, tekst)

    def test_2(self):
        """Widać, które książki są wypożyczone"""
        strona = self.client.get("/")
        self.assertContains(strona, "wypożyczona", count=1)
        self.assertContains(strona, "dostępna", count=2)

    def test_3(self):
        """Pod listą jest „Dostępne: 2 z 3”"""
        self.assertContains(self.client.get("/"), "Dostępne: 2 z 3")

    def test_4(self):
        """Pusta baza pokazuje „Biblioteka jest pusta”"""
        Ksiazka.objects.all().delete()
        self.assertContains(self.client.get("/"), "Biblioteka jest pusta")
`,
  },
  {
    id: 'django-project-search', title: 'Wyszukiwanie',
    task: 'Dodaj nad listą formularz GET:\n• Pole q szuka w tytule i w nazwisku autora, bez względu na wielkość liter.\n• Pole wyboru dostepne (wartość 1) zostawia tylko dostępne książki.\n• Oba warunki działają razem, a po wysłaniu formularza wpisany tekst i zaznaczenie zostają na stronie.\n• Podsumowanie „Dostępne: …” ma dotyczyć znalezionych książek.',
    hint: 'Warunek „lub” w zapytaniu zapisuje się obiektami Q połączonymi znakiem |. Adres wygląda tak: /?q=lem&dostepne=1.',
    strongHint: 'ksiazki.filter(Q(tytul__icontains=q) | Q(autor__nazwisko__icontains=q)). W szablonie: value="{{ q }}" oraz {% if tylko_dostepne %}checked{% endif %}.',
    edits: {
      [VIEWS]: [['from django.shortcuts import render\n', 'from django.db.models import Q\nfrom django.shortcuts import render\n'], ['    ksiazki = Ksiazka.objects.select_related("autor")\n', '    q = request.GET.get("q", "").strip()\n    tylko_dostepne = request.GET.get("dostepne") == "1"\n    ksiazki = Ksiazka.objects.select_related("autor")\n    if q:\n        ksiazki = ksiazki.filter(Q(tytul__icontains=q) | Q(autor__nazwisko__icontains=q))\n    if tylko_dostepne:\n        ksiazki = ksiazki.filter(dostepna=True)\n'], ['        "ksiazki": ksiazki,\n', '        "ksiazki": ksiazki,\n        "q": q,\n        "tylko_dostepne": tylko_dostepne,\n']],
      [T('lista')]: [['    <h1>Książki</h1>\n', '    <h1>Książki</h1>\n    <form>\n        <input name="q" value="{{ q }}" placeholder="Tytuł lub autor">\n        <label><input type="checkbox" name="dostepne" value="1" {% if tylko_dostepne %}checked{% endif %}> tylko dostępne</label>\n        <button>Szukaj</button>\n    </form>\n']],
    },
    tests: `${HEAD}

class Testy(TestCase):${DATA}
    def test_1(self):
        """Szuka w tytule bez względu na wielkość liter"""
        strona = self.client.get("/?q=SOL")
        self.assertContains(strona, "Solaris")
        self.assertNotContains(strona, "Lalka")

    def test_2(self):
        """Szuka w nazwisku autora"""
        strona = self.client.get("/?q=lem")
        self.assertContains(strona, "Cyberiada")
        self.assertNotContains(strona, "Lalka")

    def test_3(self):
        """Filtr dostępnych działa razem z wyszukiwaniem"""
        strona = self.client.get("/?q=lem&dostepne=1")
        self.assertContains(strona, "Solaris")
        self.assertNotContains(strona, "Cyberiada")
        self.assertContains(strona, "Dostępne: 1 z 1")

    def test_4(self):
        """Wpisany tekst i zaznaczenie zostają"""
        self.assertContains(self.client.get("/?q=Sol%26"), 'value="Sol&amp;"')
        self.assertContains(self.client.get("/?dostepne=1"), "checked")
        self.assertNotContains(self.client.get("/"), "checked")
`,
  },
  {
    id: 'django-project-detail', title: 'Strona książki',
    task: 'Dodaj stronę pojedynczej książki:\n• Adres /ksiazka/numer/ o nazwie szczegoly. Nieznany numer daje 404.\n• Strona pokazuje tytuł w h1, autora, rok i tekst „Wypożyczono razy: 2” (liczą się wszystkie wypożyczenia, także zwrócone).\n• Poniżej pokaż „Inne książki tego autora” z linkami. Gdy innych nie ma, nie pokazuj tego nagłówka.\n• Tytuły na liście głównej zamień na linki do tych stron.',
    hint: 'Do wypożyczeń książki dojdziesz przez related_name: ksiazka.wypozyczenia. Bieżącą książkę z listy autora usuniesz przez exclude.',
    strongHint: 'inne = ksiazka.autor.ksiazki.exclude(pk=ksiazka.pk). W szablonie: {{ ksiazka.wypozyczenia.count }}.',
    edits: {
      [VIEWS]: [['from django.shortcuts import render\n', 'from django.shortcuts import get_object_or_404, render\n'], ['        "dostepne": ksiazki.filter(dostepna=True).count(),\n    })\n', '        "dostepne": ksiazki.filter(dostepna=True).count(),\n    })\n\n\ndef szczegoly(request, pk):\n    ksiazka = get_object_or_404(Ksiazka, pk=pk)\n    inne = ksiazka.autor.ksiazki.exclude(pk=ksiazka.pk)\n    return render(request, "biblioteka/szczegoly.html", {"ksiazka": ksiazka, "inne": inne})\n']],
      [URLS]: [['name="lista"),\n', 'name="lista"),\n    path("ksiazka/<int:pk>/", views.szczegoly, name="szczegoly"),\n']],
      [T('lista')]: [['                {{ ksiazka.tytul }},', `${ONE},`]],
      [T('szczegoly')]: '{% extends "biblioteka/baza.html" %}\n\n{% block tresc %}\n    <h1>{{ ksiazka.tytul }}</h1>\n    <p>{{ ksiazka.autor }}, {{ ksiazka.rok }}</p>\n    <p>Wypożyczono razy: {{ ksiazka.wypozyczenia.count }}</p>\n    {% if inne %}\n        <h2>Inne książki tego autora</h2>\n        <ul>\n            {% for inna in inne %}\n                <li><a href="{% url \'szczegoly\' inna.pk %}">{{ inna.tytul }}</a></li>\n            {% endfor %}\n        </ul>\n    {% endif %}\n{% endblock %}\n',
    },
    tests: `${HEAD}

class Testy(TestCase):${DATA}
    def test_1(self):
        """Strona książki pokazuje tytuł, autora i rok"""
        strona = self.client.get(f"/ksiazka/{self.solaris.pk}/")
        self.assertContains(strona, "<h1>Solaris</h1>", html=True)
        self.assertContains(strona, "Stanisław Lem")
        self.assertContains(strona, "1961")

    def test_2(self):
        """Liczba wypożyczeń obejmuje zwrócone"""
        for zwrocona in (True, False):
            Wypozyczenie.objects.create(ksiazka=self.solaris, uzytkownik=self.ola, zwrocona=zwrocona)
        self.assertContains(self.client.get(f"/ksiazka/{self.solaris.pk}/"), "Wypożyczono razy: 2")

    def test_3(self):
        """Widać inne książki tego samego autora"""
        strona = self.client.get(f"/ksiazka/{self.solaris.pk}/")
        self.assertContains(strona, f'href="/ksiazka/{self.cyberiada.pk}/"')
        self.assertNotContains(strona, "Lalka")
        self.assertNotContains(self.client.get(f"/ksiazka/{self.lalka.pk}/"), "Inne książki")

    def test_4(self):
        """Lista prowadzi do stron książek, a nieznany numer daje 404"""
        self.assertContains(self.client.get("/"), f'href="/ksiazka/{self.lalka.pk}/"')
        self.assertEqual(self.client.get("/ksiazka/9999/").status_code, 404)
`,
  },
  {
    id: 'django-project-add', title: 'Dodawanie książek', open: '/',
    task: 'Zalogowana osoba może dodać książkę:\n• Adres /dodaj/ o nazwie dodaj, dostępny tylko po zalogowaniu.\n• Formularz KsiazkaForm w pliku forms.py ma pola tytul, autor i rok. Rok późniejszy niż bieżący odrzuć z komunikatem „Rok nie może być z przyszłości”.\n• Po zapisie przejdź na stronę nowej książki i pokaż komunikat „Dodano książkę”. Szablon bazowy wyświetla już komunikaty.\n• Link „Dodaj książkę” pokaż na liście tylko zalogowanym.\nMożesz testować na koncie ola z hasłem ola.',
    hint: 'Przyda się login_required, ModelForm z metodą clean_rok oraz moduł messages.',
    strongHint: 'ksiazka = form.save(); messages.success(request, "Dodano książkę"); return redirect("szczegoly", pk=ksiazka.pk)',
    edits: {
      [FORMS]: 'from datetime import date\n\nfrom django import forms\n\nfrom .models import Ksiazka\n\n\nclass KsiazkaForm(forms.ModelForm):\n    class Meta:\n        model = Ksiazka\n        fields = ["tytul", "autor", "rok"]\n\n    def clean_rok(self):\n        rok = self.cleaned_data["rok"]\n        if rok > date.today().year:\n            raise forms.ValidationError("Rok nie może być z przyszłości")\n        return rok\n',
      [VIEWS]: [['from django.db.models import Q\nfrom django.shortcuts import get_object_or_404, render\n\nfrom .models import Ksiazka\n', 'from django.contrib import messages\nfrom django.contrib.auth.decorators import login_required\nfrom django.db.models import Q\nfrom django.shortcuts import get_object_or_404, redirect, render\n\nfrom .forms import KsiazkaForm\nfrom .models import Ksiazka\n'], ['{"ksiazka": ksiazka, "inne": inne})\n', '{"ksiazka": ksiazka, "inne": inne})\n\n\n@login_required\ndef dodaj(request):\n    form = KsiazkaForm(request.POST or None)\n    if form.is_valid():\n        ksiazka = form.save()\n        messages.success(request, "Dodano książkę")\n        return redirect("szczegoly", pk=ksiazka.pk)\n    return render(request, "biblioteka/dodaj.html", {"form": form})\n']],
      [URLS]: [['name="szczegoly"),\n', 'name="szczegoly"),\n    path("dodaj/", views.dodaj, name="dodaj"),\n']],
      [T('dodaj')]: '{% extends "biblioteka/baza.html" %}\n\n{% block tresc %}\n    <h1>Nowa książka</h1>\n    <form method="post">\n        {% csrf_token %}\n        {{ form.as_p }}\n        <button>Zapisz</button>\n    </form>\n{% endblock %}\n',
      [T('lista')]: [['    <h1>Książki</h1>\n', '    <h1>Książki</h1>\n    {% if user.is_authenticated %}<p><a href="{% url \'dodaj\' %}">Dodaj książkę</a></p>{% endif %}\n']],
    },
    tests: `from datetime import date
${HEAD}

class Testy(TestCase):${DATA}
        self.dane = {"tytul": "Eden", "autor": self.lem.pk, "rok": 1959}

    def test_1(self):
        """Niezalogowana osoba trafia na logowanie i nie widzi linku"""
        self.assertRedirects(self.client.get("/dodaj/"), "/logowanie/?next=/dodaj/")
        self.assertNotContains(self.client.get("/"), "Dodaj książkę")
        self.client.force_login(self.ola)
        self.assertContains(self.client.get("/"), "Dodaj książkę")

    def test_2(self):
        """Poprawny formularz zapisuje książkę i otwiera jej stronę z komunikatem"""
        self.client.force_login(self.ola)
        strona = self.client.post("/dodaj/", self.dane, follow=True)
        self.assertRedirects(strona, f"/ksiazka/{Ksiazka.objects.get(tytul='Eden').pk}/")
        self.assertContains(strona, "Dodano książkę")

    def test_3(self):
        """Rok z przyszłości jest odrzucany z komunikatem"""
        self.client.force_login(self.ola)
        strona = self.client.post("/dodaj/", {**self.dane, "rok": date.today().year + 1})
        self.assertContains(strona, "Rok nie może być z przyszłości")
        self.assertFalse(Ksiazka.objects.filter(tytul="Eden").exists())

    def test_4(self):
        """Pusty formularz jest bez błędów i ma znacznik CSRF"""
        self.client.force_login(self.ola)
        strona = self.client.get("/dodaj/")
        self.assertContains(strona, "csrfmiddlewaretoken")
        self.assertNotContains(strona, "errorlist")
`,
  },
  {
    id: 'django-project-borrow', title: 'Wypożyczanie',
    task: 'Dodaj wypożyczanie książek:\n• Adres /wypozycz/numer/ o nazwie wypozycz przyjmuje tylko POST i wymaga zalogowania.\n• Dla dostępnej książki utwórz Wypozyczenie dla bieżącego użytkownika, ustaw dostepna na False i pokaż komunikat „Wypożyczono: Solaris”.\n• Dla wypożyczonej nie twórz niczego i pokaż „Książka jest już wypożyczona”.\n• W obu przypadkach wróć na stronę książki.\n• Na stronie książki pokaż przycisk „Wypożycz” tylko wtedy, gdy książka jest dostępna, a użytkownik zalogowany.',
    hint: 'Przycisk musi być w formularzu z method="post" i znacznikiem CSRF. Samo ukrycie przycisku nie wystarczy, dlatego dostępność sprawdza też widok.',
    strongHint: '@login_required i @require_POST nad funkcją. Wypozyczenie.objects.create(ksiazka=ksiazka, uzytkownik=request.user); ksiazka.dostepna = False; ksiazka.save().',
    edits: {
      [VIEWS]: [['from django.shortcuts import get_object_or_404, redirect, render\n', 'from django.shortcuts import get_object_or_404, redirect, render\nfrom django.views.decorators.http import require_POST\n'], ['from .models import Ksiazka\n', 'from .models import Ksiazka, Wypozyczenie\n'], ['    return render(request, "biblioteka/dodaj.html", {"form": form})\n', '    return render(request, "biblioteka/dodaj.html", {"form": form})\n\n\n@login_required\n@require_POST\ndef wypozycz(request, pk):\n    ksiazka = get_object_or_404(Ksiazka, pk=pk)\n    if ksiazka.dostepna:\n        Wypozyczenie.objects.create(ksiazka=ksiazka, uzytkownik=request.user)\n        ksiazka.dostepna = False\n        ksiazka.save()\n        messages.success(request, f"Wypożyczono: {ksiazka}")\n    else:\n        messages.error(request, "Książka jest już wypożyczona")\n    return redirect("szczegoly", pk=pk)\n']],
      [URLS]: [['name="dodaj"),\n', 'name="dodaj"),\n    path("wypozycz/<int:pk>/", views.wypozycz, name="wypozycz"),\n']],
      [T('szczegoly')]: [['    {% if inne %}\n', '    {% if ksiazka.dostepna and user.is_authenticated %}\n        <form method="post" action="{% url \'wypozycz\' ksiazka.pk %}">\n            {% csrf_token %}\n            <button>Wypożycz</button>\n        </form>\n    {% endif %}\n    {% if inne %}\n']],
    },
    tests: `${HEAD}

class Testy(TestCase):${DATA}
    def test_1(self):
        """Wypożyczenie zapisuje się na bieżącego użytkownika"""
        self.client.force_login(self.ola)
        strona = self.client.post(f"/wypozycz/{self.solaris.pk}/", follow=True)
        self.assertRedirects(strona, f"/ksiazka/{self.solaris.pk}/")
        self.assertContains(strona, "Wypożyczono: Solaris")
        self.assertEqual(Wypozyczenie.objects.get().uzytkownik, self.ola)
        self.solaris.refresh_from_db()
        self.assertFalse(self.solaris.dostepna, "Książka powinna być już niedostępna.")

    def test_2(self):
        """Wypożyczonej książki nie można wziąć drugi raz"""
        self.client.force_login(self.ola)
        strona = self.client.post(f"/wypozycz/{self.cyberiada.pk}/", follow=True)
        self.assertContains(strona, "Książka jest już wypożyczona")
        self.assertEqual(Wypozyczenie.objects.count(), 0)

    def test_3(self):
        """Adres wymaga zalogowania i metody POST"""
        adres = f"/wypozycz/{self.solaris.pk}/"
        self.assertRedirects(self.client.post(adres), f"/logowanie/?next={adres}")
        self.client.force_login(self.ola)
        self.assertEqual(self.client.get(adres).status_code, 405)

    def test_4(self):
        """Przycisk widzi tylko zalogowany i tylko przy dostępnej książce"""
        self.assertNotContains(self.client.get(f"/ksiazka/{self.solaris.pk}/"), "<button>Wypożycz</button>", html=True)
        self.client.force_login(self.ola)
        self.assertContains(self.client.get(f"/ksiazka/{self.solaris.pk}/"), f'action="/wypozycz/{self.solaris.pk}/"')
        self.assertNotContains(self.client.get(f"/ksiazka/{self.cyberiada.pk}/"), f'action="/wypozycz/{self.cyberiada.pk}/"')
`,
  },
  {
    id: 'django-project-mine', title: 'Moje wypożyczenia i zwrot',
    task: 'Ostatni krok to konto czytelnika:\n• Adres /moje/ o nazwie moje pokazuje zalogowanej osobie jej niezwrócone książki, a niżej „Historia: 3” z liczbą już zwróconych.\n• Przy każdej książce jest przycisk „Zwróć”. Wysyła POST na /zwroc/numer/ (nazwa zwroc), gdzie numer to id wypożyczenia.\n• Zwrot ustawia zwrocona i dostepna na True i wraca do /moje/. Cudze albo już zwrócone wypożyczenie daje 404.\n• W szablonie bazowym dodaj link „Moje wypożyczenia” widoczny po zalogowaniu.',
    hint: 'Szukaj wypożyczenia od razu razem z właścicielem i polem zwrocona. Wtedy cudze po prostu się nie znajdzie.',
    strongHint: 'get_object_or_404(Wypozyczenie, pk=pk, uzytkownik=request.user, zwrocona=False)',
    edits: {
      [VIEWS]: [['    return redirect("szczegoly", pk=pk)\n', '    return redirect("szczegoly", pk=pk)\n\n\n@login_required\ndef moje(request):\n    wszystkie = request.user.wypozyczenia.select_related("ksiazka")\n    return render(request, "biblioteka/moje.html", {\n        "wypozyczenia": wszystkie.filter(zwrocona=False),\n        "historia": wszystkie.filter(zwrocona=True).count(),\n    })\n\n\n@login_required\n@require_POST\ndef zwroc(request, pk):\n    wypozyczenie = get_object_or_404(Wypozyczenie, pk=pk, uzytkownik=request.user, zwrocona=False)\n    wypozyczenie.zwrocona = True\n    wypozyczenie.save()\n    wypozyczenie.ksiazka.dostepna = True\n    wypozyczenie.ksiazka.save()\n    return redirect("moje")\n']],
      [URLS]: [['name="wypozycz"),\n', 'name="wypozycz"),\n    path("moje/", views.moje, name="moje"),\n    path("zwroc/<int:pk>/", views.zwroc, name="zwroc"),\n']],
      [T('baza')]: [['        {% if user.is_authenticated %}\n', '        {% if user.is_authenticated %}\n            <a href="{% url \'moje\' %}">Moje wypożyczenia</a>\n']],
      [T('moje')]: '{% extends "biblioteka/baza.html" %}\n\n{% block tresc %}\n    <h1>Moje książki</h1>\n    <ul>\n        {% for wypozyczenie in wypozyczenia %}\n            <li>\n                {{ wypozyczenie.ksiazka }}\n                <form method="post" action="{% url \'zwroc\' wypozyczenie.pk %}" style="display:inline">\n                    {% csrf_token %}\n                    <button>Zwróć</button>\n                </form>\n            </li>\n        {% empty %}\n            <li>Nic nie wypożyczasz</li>\n        {% endfor %}\n    </ul>\n    <p>Historia: {{ historia }}</p>\n{% endblock %}\n',
    },
    tests: `${HEAD}

class Testy(TestCase):${DATA}
        self.moje = Wypozyczenie.objects.create(ksiazka=self.cyberiada, uzytkownik=self.ola)
        Wypozyczenie.objects.create(ksiazka=self.lalka, uzytkownik=self.ola, zwrocona=True)
        Wypozyczenie.objects.create(ksiazka=self.solaris, uzytkownik=self.jan)

    def test_1(self):
        """Strona /moje/ pokazuje tylko własne, niezwrócone książki i historię"""
        self.client.force_login(self.ola)
        strona = self.client.get("/moje/")
        self.assertContains(strona, "Cyberiada")
        self.assertContains(strona, "Historia: 1")
        self.assertNotContains(strona, "Solaris", msg_prefix="Widać cudzą książkę")
        self.assertNotContains(strona, "Lalka", msg_prefix="Widać zwróconą książkę")

    def test_2(self):
        """Zwrot zmienia wypożyczenie i dostępność książki"""
        self.client.force_login(self.ola)
        self.assertRedirects(self.client.post(f"/zwroc/{self.moje.pk}/"), "/moje/")
        self.moje.refresh_from_db()
        self.cyberiada.refresh_from_db()
        self.assertTrue(self.moje.zwrocona and self.cyberiada.dostepna, "Zmień i zapisz oba obiekty.")

    def test_3(self):
        """Cudze i już zwrócone wypożyczenie daje 404, a GET kod 405"""
        self.client.force_login(self.jan)
        self.assertEqual(self.client.post(f"/zwroc/{self.moje.pk}/").status_code, 404)
        self.client.force_login(self.ola)
        self.assertEqual(self.client.get(f"/zwroc/{self.moje.pk}/").status_code, 405)
        self.client.post(f"/zwroc/{self.moje.pk}/")
        self.assertEqual(self.client.post(f"/zwroc/{self.moje.pk}/").status_code, 404)

    def test_4(self):
        """Link „Moje wypożyczenia” widać po zalogowaniu, a /moje/ wymaga konta"""
        self.assertNotContains(self.client.get("/"), "Moje wypożyczenia")
        self.assertRedirects(self.client.get("/moje/"), "/logowanie/?next=/moje/")
        self.client.force_login(self.ola)
        self.assertContains(self.client.get("/"), "Moje wypożyczenia")
`,
  },
], (step, before, after) => {
  const { [VIEWS]: code, ...files } = before
  return { main: VIEWS, kind: 'loans', open: '/', ...step, code, files, solution: Object.fromEntries(Object.entries(after).filter(([name, text]) => name === VIEWS || before[name] !== text)) }
})

const group = (category, tasks) => tasks.map((task) => ({ ...task, category }))
export const djangoExtraCategories = [
  { id: 'django-bugs', title: 'Znajdź błąd' },
  { id: 'django-project', title: 'Projekt: biblioteka online' },
]
export const djangoExtraTasks = [...group('django-bugs', bugs), ...group('django-project', project)]
