// Lekcje Django. Każda otwiera działający projekt; `steps` to rzeczy do wypróbowania w środowisku.
import { MODELS, SETTINGS_LOGIN } from './starter.js'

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
const URLS = (...lines) => `from django.urls import path\n\nfrom . import views\n\nurlpatterns = [\n${lines.map((line) => `    ${line},`).join('\n')}\n]\n`

export const djangoStudyCategories = [
  { id: 'django-basics', title: 'Podstawy Django' },
  { id: 'django-data', title: 'Dane i formularze' },
  { id: 'django-app', title: 'Gotowa aplikacja' },
]

export const djangoLessons = [
  {
    id: 'django-lesson-project', category: 'django-basics', level: 'PODSTAWY', title: 'Projekt, aplikacja i MVT', main: 'biblioteka/views.py', open: '/',
    goal: 'Poznaj pliki projektu i drogę żądania: adres URL, widok, odpowiedź.',
    explanation: 'Projekt (mysite) trzyma ustawienia, a aplikacja (biblioteka) konkretną funkcję strony. Django działa według wzorca MVT: model opisuje dane, szablon wygląd, a widok łączy jedno z drugim. Żądanie trafia najpierw do mysite/urls.py, potem do biblioteka/urls.py, a na końcu do funkcji w views.py, która zwraca odpowiedź.',
    hint: 'Otwórz settings.py i znajdź aplikację „biblioteka” na liście INSTALLED_APPS.',
    steps: ['Uruchom serwer zielonym przyciskiem ▶ i obejrzyj stronę w panelu Przeglądarka.', 'Zmień tekst w widoku. Serwer sam zauważy zmianę.', 'Usuń nawias w views.py i zobacz stronę błędu oraz okno Problemy.', 'Wpisz w terminalu: python manage.py check'],
    files: { 'biblioteka/urls.py': URLS('path("", views.start, name="start")') },
    code: 'from django.http import HttpResponse\n\n\ndef start(request):\n    return HttpResponse(f"<h1>Biblioteka</h1><p>Adres: {request.path}, metoda: {request.method}</p>")\n',
  },
  {
    id: 'django-lesson-urls', category: 'django-basics', level: 'PODSTAWY', title: 'Adresy URL i parametry', main: 'biblioteka/urls.py', open: '/autor/lem/',
    goal: 'Twórz adresy z parametrami i nazwami.',
    explanation: 'Funkcja path() łączy wzorzec z widokiem. Fragment <slug:nazwa> wycina część adresu i przekazuje ją do widoku jako argument. Konwertery to między innymi int, str i slug. Parametr name pozwala budować adresy funkcją reverse() albo znacznikiem {% url %}, dzięki czemu zmiana wzorca nie psuje linków.',
    hint: 'Kolejność ma znaczenie: Django wybiera pierwszy pasujący wzorzec.',
    steps: ['Wejdź w przeglądarce na /autor/tolkien/ oraz /strona/7/.', 'Wejdź na /strona/abc/ i przeczytaj, jakie wzorce sprawdziło Django.', 'Dodaj adres /kontakt/ z własnym widokiem.', 'W konsoli Pythona wpisz: from django.urls import reverse, a potem reverse("autor", args=["lem"])'],
    files: { 'biblioteka/views.py': 'from django.http import HttpResponse\nfrom django.urls import reverse\n\n\ndef autor(request, nazwa):\n    link = reverse("strona", args=[2])\n    return HttpResponse(f"Autor: {nazwa}. <a href=\'{link}\'>Strona 2</a>")\n\n\ndef strona(request, numer):\n    return HttpResponse(f"Strona {numer}, następna: {numer + 1}")\n' },
    code: URLS('path("autor/<slug:nazwa>/", views.autor, name="autor")', 'path("strona/<int:numer>/", views.strona, name="strona")'),
  },
  {
    id: 'django-lesson-templates', category: 'django-basics', level: 'PODSTAWY', title: 'Szablony HTML', main: 'biblioteka/templates/biblioteka/lista.html', open: '/',
    goal: 'Wyświetl dane z widoku w HTML, używając pętli, warunków i filtrów.',
    explanation: 'Funkcja render() łączy szablon ze słownikiem danych. {{ zmienna }} wypisuje wartość, a {% znacznik %} steruje szablonem. Filtry po znaku | zmieniają sposób wyświetlania, na przykład {{ tekst|upper }}. Django samo zamienia znaki < i > na bezpieczne odpowiedniki, więc tekst od użytkownika nie stanie się kodem HTML.',
    hint: 'W pętli for masz też zmienną forloop.counter z numerem obrotu.',
    steps: ['Zmień filtr upper na title.', 'Dodaj przed tytułem numer {{ forloop.counter }}.', 'Wyczyść listę KSIAZKI w views.py i sprawdź działanie {% empty %}.', 'Wpisz {% endif %} bez {% if %} i zobacz, jak Django pokazuje błąd szablonu.'],
    files: {
      'biblioteka/urls.py': URLS('path("", views.lista, name="lista")'),
      'biblioteka/views.py': 'from django.shortcuts import render\n\nKSIAZKI = [\n    {"tytul": "Solaris", "rok": 1961},\n    {"tytul": "Hobbit", "rok": 1937},\n    {"tytul": "<b>Test</b>", "rok": 2024},\n]\n\n\ndef lista(request):\n    return render(request, "biblioteka/lista.html", {"ksiazki": KSIAZKI, "osoba": "Ola"})\n',
    },
    code: PAGE('    <h1>Cześć, {{ osoba|upper }}!</h1>\n    <p>Liczba książek: {{ ksiazki|length }}</p>\n    <ul>\n        {% for ksiazka in ksiazki %}\n            <li>\n                {{ ksiazka.tytul }}\n                {% if ksiazka.rok < 1950 %}(klasyka){% endif %}\n            </li>\n        {% empty %}\n            <li>Brak książek</li>\n        {% endfor %}\n    </ul>'),
  },
  {
    id: 'django-lesson-models', category: 'django-data', level: 'PODSTAWY', title: 'Modele i migracje', main: 'biblioteka/models.py', kind: 'books', panel: 'database',
    goal: 'Opisz dane klasą Pythona i zamień ją na tabelę w bazie.',
    explanation: 'Model to klasa, której pola odpowiadają kolumnom tabeli. Po zmianie modelu polecenie makemigrations zapisuje różnicę w pliku migracji, a migrate wykonuje ją na bazie. Pliki migracji trafiają do repozytorium, więc każdy w zespole może odtworzyć tę samą bazę.',
    hint: 'Nowe pole w istniejącej tabeli potrzebuje wartości domyślnej: default=… albo blank=True dla tekstu.',
    steps: ['Otwórz panel Baza danych i zobacz tabelę biblioteka_ksiazka.', 'Dodaj do modelu Ksiazka: opis = models.TextField(blank=True, default="")', 'Wpisz w terminalu: python manage.py makemigrations, a potem python manage.py migrate', 'Podejrzyj SQL: python manage.py sqlmigrate biblioteka 0001'],
    files: {}, code: MODELS,
  },
  {
    id: 'django-lesson-orm', category: 'django-data', level: 'PRAKTYKA', title: 'Zapytania ORM', main: 'zapytania.py', kind: 'books', run: 'file',
    goal: 'Pobieraj, filtruj i zliczaj dane bez pisania SQL.',
    explanation: 'Każdy model ma menedżera objects. Metody filter(), exclude() i order_by() zwracają QuerySet, który można dalej łączyć; baza jest pytana dopiero wtedy, gdy potrzebne są wyniki. Dwa podkreślenia oznaczają warunek (rok__gte) albo przejście do powiązanego modelu (autor__nazwisko). get() zwraca jeden obiekt i zgłasza błąd, gdy go nie ma.',
    hint: 'Właściwość .query pokazuje SQL, który wygeneruje Django.',
    steps: ['Uruchom plik: prawym przyciskiem wybierz Uruchom albo wpisz python zapytania.py.', 'Dopisz zapytanie o książki z lat 60.: rok__range=(1960, 1969)', 'Wypisz print(nowe.query).', 'Te same zapytania wpisuj na żywo w konsoli Pythona.'],
    files: { 'biblioteka/urls.py': 'urlpatterns = []\n' },
    code: 'import os\n\nimport django\n\nos.environ.setdefault("DJANGO_SETTINGS_MODULE", "mysite.settings")\ndjango.setup()\n\nfrom django.db.models import Avg, Count  # noqa: E402\n\nfrom biblioteka.models import Autor, Ksiazka  # noqa: E402\n\nnowe = Ksiazka.objects.filter(rok__gte=1960).order_by("-rok")\nfor ksiazka in nowe:\n    print(ksiazka.rok, ksiazka.tytul, "—", ksiazka.autor)\n\nprint("Książki Lema:", Ksiazka.objects.filter(autor__nazwisko="Lem").count())\nprint("Średni rok:", Ksiazka.objects.aggregate(srednia=Avg("rok"))["srednia"])\n\nfor autor in Autor.objects.annotate(liczba=Count("ksiazki")):\n    print(autor, autor.liczba)\n',
  },
  {
    id: 'django-lesson-admin', category: 'django-data', level: 'PODSTAWY', title: 'Panel administratora', main: 'biblioteka/admin.py', kind: 'books', open: '/admin/',
    goal: 'Włącz gotowy panel do zarządzania danymi i dopasuj go do modelu.',
    explanation: 'Django tworzy panel admina na podstawie modeli. Wystarczy je zarejestrować w admin.py. Klasa ModelAdmin ustala kolumny listy, filtry, wyszukiwarkę i układ formularza. Panel jest dla zaufanych osób obsługujących stronę, a nie dla jej zwykłych użytkowników.',
    hint: 'Nowe konto administratora utworzysz poleceniem python manage.py createsuperuser.',
    steps: ['Zaloguj się: admin, hasło admin.', 'Dodaj książkę i sprawdź ją w panelu Baza danych.', 'Dopisz list_editable = ["dostepna"] i odśwież listę książek.', 'Dopisz autocomplete_fields = ["autor"] i search_fields w AutorAdmin.'],
    code: 'from django.contrib import admin\n\nfrom .models import Autor, Ksiazka\n\n\n@admin.register(Autor)\nclass AutorAdmin(admin.ModelAdmin):\n    search_fields = ["nazwisko"]\n\n\n@admin.register(Ksiazka)\nclass KsiazkaAdmin(admin.ModelAdmin):\n    list_display = ["tytul", "autor", "rok", "dostepna"]\n    list_filter = ["dostepna", "autor"]\n    search_fields = ["tytul"]\n',
    files: { 'biblioteka/urls.py': 'urlpatterns = []\n' },
  },
  {
    id: 'django-lesson-forms', category: 'django-data', level: 'PRAKTYKA', title: 'Formularze i walidacja', main: 'biblioteka/forms.py', kind: 'books', open: '/dodaj/',
    goal: 'Przyjmij dane od użytkownika, sprawdź je i zapisz.',
    explanation: 'ModelForm buduje formularz z modelu. Metoda is_valid() sprawdza dane, a cleaned_data zawiera wartości po konwersji. Po udanym POST zawsze przekierowuj, aby odświeżenie strony nie wysłało formularza drugi raz. Znacznik {% csrf_token %} chroni przed wysłaniem formularza z obcej strony.',
    hint: 'Własną regułę dla pola dodasz metodą clean_<nazwa pola>.',
    steps: ['Wyślij pusty formularz i przeczytaj komunikaty.', 'Wpisz tytuł krótszy niż 2 znaki.', 'Usuń {% csrf_token %} z szablonu i spróbuj wysłać formularz.', 'Dodaj do widgets własny placeholder dla pola tytul.'],
    files: {
      'biblioteka/urls.py': URLS('path("", views.lista, name="lista")', 'path("dodaj/", views.dodaj, name="dodaj")'),
      'biblioteka/views.py': 'from django.contrib import messages\nfrom django.shortcuts import redirect, render\n\nfrom .forms import KsiazkaForm\nfrom .models import Ksiazka\n\n\ndef lista(request):\n    return render(request, "biblioteka/lista.html", {"ksiazki": Ksiazka.objects.select_related("autor")})\n\n\ndef dodaj(request):\n    form = KsiazkaForm(request.POST or None)\n    if form.is_valid():\n        ksiazka = form.save()\n        messages.success(request, f"Dodano: {ksiazka}")\n        return redirect("lista")\n    return render(request, "biblioteka/dodaj.html", {"form": form})\n',
      'biblioteka/templates/biblioteka/lista.html': PAGE('    {% for message in messages %}<p><strong>{{ message }}</strong></p>{% endfor %}\n    <h1>Książki</h1>\n    <a href="{% url \'dodaj\' %}">Dodaj</a>\n    <ul>{% for ksiazka in ksiazki %}<li>{{ ksiazka }} — {{ ksiazka.autor }}</li>{% endfor %}</ul>'),
      'biblioteka/templates/biblioteka/dodaj.html': PAGE('    <h1>Nowa książka</h1>\n    <form method="post" novalidate>\n        {% csrf_token %}\n        {{ form.as_p }}\n        <button>Zapisz</button>\n    </form>'),
    },
    code: 'from django import forms\n\nfrom .models import Ksiazka\n\n\nclass KsiazkaForm(forms.ModelForm):\n    class Meta:\n        model = Ksiazka\n        fields = ["tytul", "autor", "rok", "dostepna"]\n        widgets = {"rok": forms.NumberInput(attrs={"min": 1400})}\n\n    def clean_tytul(self):\n        tytul = self.cleaned_data["tytul"].strip()\n        if len(tytul) < 2:\n            raise forms.ValidationError("Tytuł musi mieć co najmniej 2 znaki.")\n        return tytul\n',
  },
  {
    id: 'django-lesson-cbv', category: 'django-app', level: 'PRAKTYKA', title: 'Widoki klasowe', main: 'biblioteka/views.py', kind: 'books', open: '/',
    goal: 'Zbuduj listę, szczegóły i formularze z gotowych widoków klasowych.',
    explanation: 'Typowe strony powtarzają ten sam schemat, więc Django ma dla nich klasy: ListView, DetailView, CreateView, UpdateView i DeleteView. Ustawiasz model i szablon, a resztę robi klasa. Zachowanie zmieniasz przez nadpisanie metod, na przykład get_queryset(). Adres po zapisaniu podajesz w success_url przez reverse_lazy().',
    hint: 'W urls.py klasę zamieniasz na widok metodą as_view().',
    steps: ['Przejdź między stronami listy i dodaj książkę.', 'Zmień paginate_by na 2.', 'Dopisz do /?q=la obsługę wyszukiwania — metoda get_queryset już ją zawiera.', 'Dodaj UpdateView pod adresem /ksiazka/<int:pk>/edytuj/.'],
    files: {
      'biblioteka/urls.py': URLS('path("", views.Lista.as_view(), name="lista")', 'path("ksiazka/<int:pk>/", views.Szczegoly.as_view(), name="szczegoly")', 'path("dodaj/", views.Dodaj.as_view(), name="dodaj")'),
      'biblioteka/templates/biblioteka/ksiazka_list.html': PAGE('    <h1>Książki</h1>\n    <form><input name="q" value="{{ request.GET.q }}"> <button>Szukaj</button></form>\n    <ul>{% for ksiazka in object_list %}<li><a href="{% url \'szczegoly\' ksiazka.pk %}">{{ ksiazka }}</a></li>{% endfor %}</ul>\n    {% if page_obj.has_previous %}<a href="?page={{ page_obj.previous_page_number }}">Wstecz</a>{% endif %}\n    {{ page_obj }}\n    {% if page_obj.has_next %}<a href="?page={{ page_obj.next_page_number }}">Dalej</a>{% endif %}\n    <p><a href="{% url \'dodaj\' %}">Dodaj książkę</a></p>'),
      'biblioteka/templates/biblioteka/ksiazka_detail.html': PAGE('    <h1>{{ object.tytul }}</h1>\n    <p>{{ object.autor }}, {{ object.rok }}</p>\n    <a href="{% url \'lista\' %}">Lista</a>'),
      'biblioteka/templates/biblioteka/ksiazka_form.html': PAGE('    <h1>Książka</h1>\n    <form method="post">{% csrf_token %}{{ form.as_p }}<button>Zapisz</button></form>'),
    },
    code: 'from django.urls import reverse_lazy\nfrom django.views.generic import CreateView, DetailView, ListView\n\nfrom .models import Ksiazka\n\n\nclass Lista(ListView):\n    model = Ksiazka\n    paginate_by = 4\n\n    def get_queryset(self):\n        fraza = self.request.GET.get("q", "")\n        return super().get_queryset().filter(tytul__icontains=fraza)\n\n\nclass Szczegoly(DetailView):\n    model = Ksiazka\n\n\nclass Dodaj(CreateView):\n    model = Ksiazka\n    fields = ["tytul", "autor", "rok"]\n    success_url = reverse_lazy("lista")\n',
  },
  {
    id: 'django-lesson-auth', category: 'django-app', level: 'PRAKTYKA', title: 'Logowanie i uprawnienia', main: 'biblioteka/views.py', kind: 'loans', open: '/moje/',
    goal: 'Rozpoznaj użytkownika i pokaż mu tylko jego dane.',
    explanation: 'Aplikacja django.contrib.auth obsługuje konta, hasła i sesje. request.user to bieżący użytkownik, a login_required odsyła niezalogowanych na stronę logowania. Samo zalogowanie nie wystarcza: filtruj dane po właścicielu, bo numer w adresie każdy może zmienić. Hasła są zapisywane tylko jako skróty.',
    hint: 'W szablonie sprawdzisz logowanie przez {% if user.is_authenticated %}.',
    steps: ['Wejdź na /moje/ i zaloguj się jako ola z hasłem ola.', 'Wyloguj się i zaloguj jako admin (hasło admin) — lista jest inna.', 'Obejrzyj kolumnę password w tabeli auth_user.', 'Zmień filter na all() i zobacz, jaki błąd bezpieczeństwa powstaje.'],
    files: {
      'mysite/settings.py': SETTINGS_LOGIN,
      'mysite/urls.py': 'from django.contrib import admin\nfrom django.contrib.auth import views as auth_views\nfrom django.urls import include, path\n\nurlpatterns = [\n    path("admin/", admin.site.urls),\n    path("logowanie/", auth_views.LoginView.as_view(template_name="biblioteka/logowanie.html"), name="login"),\n    path("wyloguj/", auth_views.LogoutView.as_view(), name="logout"),\n    path("", include("biblioteka.urls")),\n]\n',
      'biblioteka/urls.py': URLS('path("moje/", views.moje, name="moje")'),
      'biblioteka/templates/biblioteka/logowanie.html': PAGE('    <h1>Logowanie</h1>\n    <form method="post">{% csrf_token %}{{ form.as_p }}<button>Zaloguj</button></form>'),
      'biblioteka/templates/biblioteka/moje.html': PAGE('    <h1>Wypożyczenia: {{ user.username }}</h1>\n    <ul>{% for w in wypozyczenia %}<li>{{ w.ksiazka }} od {{ w.data }}</li>{% empty %}<li>Brak</li>{% endfor %}</ul>\n    <form method="post" action="{% url \'logout\' %}">{% csrf_token %}<button>Wyloguj</button></form>'),
    },
    code: 'from django.contrib.auth.decorators import login_required\nfrom django.shortcuts import render\n\nfrom .models import Wypozyczenie\n\n\n@login_required\ndef moje(request):\n    wypozyczenia = Wypozyczenie.objects.filter(uzytkownik=request.user, zwrocona=False)\n    return render(request, "biblioteka/moje.html", {"wypozyczenia": wypozyczenia})\n',
  },
  {
    id: 'django-lesson-tests', category: 'django-app', level: 'PRAKTYKA', title: 'Testowanie aplikacji', main: 'biblioteka/tests.py', kind: 'books', open: '/', run: 'tests',
    goal: 'Sprawdzaj stronę automatycznie, zanim zobaczą ją użytkownicy.',
    explanation: 'Testy dziedziczą po django.test.TestCase. Każdy test dostaje pustą bazę w pamięci, więc nie psuje prawdziwych danych. self.client wysyła żądania bez przeglądarki, a assertContains, assertRedirects i assertTemplateUsed sprawdzają odpowiedź. Przed wdrożeniem uruchom też python manage.py check --deploy, który wypisze niebezpieczne ustawienia.',
    hint: 'Nazwa metody testowej musi zaczynać się od test_.',
    steps: ['Wpisz w terminalu: python manage.py test', 'Zepsuj widok, usuwając filter, i uruchom testy ponownie.', 'Dodaj test sprawdzający, że /nie-ma/ zwraca kod 404.', 'Uruchom: python manage.py check --deploy'],
    files: {
      'biblioteka/urls.py': URLS('path("", views.lista, name="lista")'),
      'biblioteka/views.py': 'from django.shortcuts import render\n\nfrom .models import Ksiazka\n\n\ndef lista(request):\n    ksiazki = Ksiazka.objects.filter(dostepna=True)\n    return render(request, "biblioteka/lista.html", {"ksiazki": ksiazki})\n',
      'biblioteka/templates/biblioteka/lista.html': PAGE('    <h1>Dostępne książki</h1>\n    <ul>{% for ksiazka in ksiazki %}<li>{{ ksiazka }}</li>{% endfor %}</ul>'),
    },
    code: 'from django.test import TestCase\nfrom django.urls import reverse\n\nfrom .models import Autor, Ksiazka\n\n\nclass ListaTests(TestCase):\n    def setUp(self):\n        autor = Autor.objects.create(imie="Stanisław", nazwisko="Lem")\n        Ksiazka.objects.create(tytul="Solaris", autor=autor, rok=1961)\n        Ksiazka.objects.create(tytul="Cyberiada", autor=autor, rok=1965, dostepna=False)\n\n    def test_pokazuje_dostepne(self):\n        odpowiedz = self.client.get(reverse("lista"))\n        self.assertContains(odpowiedz, "Solaris")\n\n    def test_ukrywa_wypozyczone(self):\n        odpowiedz = self.client.get(reverse("lista"))\n        self.assertNotContains(odpowiedz, "Cyberiada")\n',
  },
]
