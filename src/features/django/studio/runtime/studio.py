"""Część Django Studio działająca w Pythonie (Pyodide) w przeglądarce.

Katalog projektu to /mysite. Każda komenda i każda zmiana pliku ładuje Django od nowa,
tak jak robi to serwer deweloperski. Funkcje publiczne zwracają JSON.
"""
import ast
import base64
import builtins
import code as code_module
import getpass
import hashlib
import hmac
import importlib
import inspect
import io
import json
import os
import re
import runpy
import shutil
import sqlite3
import sys
import time
import traceback
import warnings

ROOT = "/mysite"
KEEP = {"__main__", __name__}
BASE_MODULES = set(sys.modules)
DB = f"{ROOT}/db.sqlite3"
emit = print  # podmieniane przez worker: emit(strumień, tekst)
tz_offset = 0


class NeedInput(BaseException):
    """Program czeka na odpowiedź użytkownika (input, getpass)."""

    def __init__(self, prompt, hidden=False):
        self.prompt = prompt
        self.hidden = hidden


class Stream(io.TextIOBase):
    skip = 0

    def __init__(self, name):
        self.name_ = name

    encoding = "utf-8"
    errors = "replace"

    def isatty(self):
        return True

    def writable(self):
        return True

    def write(self, text):
        # Po odpowiedzi na input() program rusza od początku, więc wcześniejszy wydruk pomijamy.
        size = len(text)
        if Stream.skip:
            cut = min(Stream.skip, size)
            Stream.skip -= cut
            text = text[cut:]
        Stream.total += size
        if text:
            emit(self.name_, text)
        return size

    total = 0


class Stdin(io.TextIOBase):
    def isatty(self):
        return True

    def readline(self, *_):
        return ask("") + "\n"

    def read(self, *_):
        return ask("") + "\n"


answers = []


def ask(prompt="", hidden=False):
    if answers:
        sys.stdout.write(str(prompt) + ("" if hidden else answers[0]) + "\n")
        return answers.pop(0)
    raise NeedInput(str(prompt), hidden)


def pbkdf2_hmac(name, password, salt, iterations, dklen=None):
    """Pyodide nie ma OpenSSL, a Django haszuje tak hasła."""
    size = hashlib.new(name).digest_size
    dklen = dklen or size
    base = hmac.new(password, None, name)
    output = b""
    block = 1
    while len(output) < dklen:
        mac = base.copy()
        mac.update(salt + block.to_bytes(4, "big"))
        part = mac.digest()
        total = int.from_bytes(part, "big")
        for _ in range(iterations - 1):
            mac = base.copy()
            mac.update(part)
            part = mac.digest()
            total ^= int.from_bytes(part, "big")
        output += total.to_bytes(size, "big")
        block += 1
    return output[:dklen]


def install():
    if not hasattr(hashlib, "pbkdf2_hmac"):
        hashlib.pbkdf2_hmac = pbkdf2_hmac
    sys.stdout = Stream("stdout")
    sys.stderr = Stream("stderr")
    sys.stdin = Stdin()
    builtins.input = ask
    getpass.getpass = lambda prompt="Password: ", stream=None: ask(prompt, True)
    os.environ["DJANGO_ALLOW_ASYNC_UNSAFE"] = "1"
    os.environ["DJANGO_SETTINGS_MODULE"] = "mysite.settings"
    os.environ["TERM"] = "xterm-256color"
    os.makedirs(ROOT, exist_ok=True)
    os.chdir(ROOT)
    if ROOT not in sys.path:
        sys.path.insert(0, ROOT)


# --- pliki projektu ---
TEXT = re.compile(r"\.(py|html|css|js|json|txt|md|csv|xml|svg|toml|cfg|ini|sql|yml|yaml|env|gitignore)$")


def project_files():
    for folder, folders, names in os.walk(ROOT):
        folders[:] = [name for name in folders if name != "__pycache__"]
        for name in names:
            yield os.path.join(folder, name)


def snapshot():
    files = {}
    for path in project_files():
        relative = path[len(ROOT) + 1:]
        if TEXT.search(relative) or relative == ".gitignore":
            with open(path, encoding="utf-8", errors="replace") as handle:
                files[relative] = handle.read()
    return files


def configure(plain):
    """Zwykły projekt Pythona (bez Django) działa w katalogu /projekt."""
    global ROOT, DB
    root = "/projekt" if plain else "/mysite"
    state["plain"] = plain
    if ROOT != root:
        close_database()
        purge()
        if ROOT in sys.path:
            sys.path.remove(ROOT)
        ROOT = root
        DB = f"{ROOT}/db.sqlite3"
        sys.path.insert(0, ROOT)


def open_project(files, database=None, plain=False):
    configure(plain)
    console["interpreter"] = None
    close_database()
    purge()
    os.chdir("/")
    shutil.rmtree(ROOT, ignore_errors=True)
    os.makedirs(ROOT)
    os.chdir(ROOT)
    write_files(files)
    state["good"] = {}
    if database:
        with open(DB, "wb") as handle:
            handle.write(bytes(database))


def write_files(files):
    for name, content in files.items():
        path = os.path.join(ROOT, name)
        if content is None:
            if os.path.exists(path):
                os.remove(path)
            # Puste katalogi znikają razem z ostatnim plikiem.
            folder = os.path.dirname(path)
            while folder != ROOT and os.path.isdir(folder) and not [entry for entry in os.listdir(folder) if entry != "__pycache__"]:
                shutil.rmtree(folder)
                folder = os.path.dirname(folder)
            continue
        os.makedirs(os.path.dirname(path), exist_ok=True)
        with open(path, "w", encoding="utf-8", newline="\n") as handle:
            handle.write(content)
    state["dirty"] = True


def read_database():
    if not os.path.exists(DB):
        return None
    with open(DB, "rb") as handle:
        return handle.read()


# --- ładowanie Django ---
state = {"dirty": True, "ready": False, "error": None, "good": {}, "plain": False}


def close_database():
    module = sys.modules.get("django.db")
    if module:
        try:
            module.connections.close_all()
        except Exception:
            pass


def purge():
    """Usuwa moduły projektu i Django, żeby następny import zobaczył nowe pliki."""
    close_database()
    removed = {}
    for name in [name for name in sys.modules if name not in BASE_MODULES and name not in KEEP]:
        module = sys.modules[name]
        origin = getattr(module, "__file__", None) or ""
        if name.split(".")[0] in {"django", "asgiref"} or origin.startswith(ROOT) or (not origin and ROOT in str(getattr(module, "__path__", ""))):
            removed[name] = sys.modules.pop(name)
    if state["ready"]:
        state["good"] = removed
    for folder, folders, _ in os.walk(ROOT):
        if "__pycache__" in folders:
            shutil.rmtree(os.path.join(folder, "__pycache__"), ignore_errors=True)
            folders.remove("__pycache__")
    importlib.invalidate_caches()
    state.update(ready=False, error=None)


def prepare():
    """Poprawki potrzebne w przeglądarce, wykonywane przed django.setup()."""
    if state["plain"]:
        return
    from django.contrib.auth import hashers

    # Bez OpenSSL pełna liczba iteracji trwałaby minuty. To tylko środowisko do nauki.
    hashers.PBKDF2PasswordHasher.iterations = 50
    hashers.PBKDF2PasswordHasher.must_update = lambda self, encoded: False


def boot():
    if state["ready"] and not state["dirty"]:
        return True
    purge()
    state["dirty"] = False
    if state["plain"]:
        state["ready"] = True
        return True
    try:
        import django

        prepare()
        django.setup()
        state["ready"] = True
        return True
    except BaseException:
        error = clean_traceback()
        # Podpowiedzi korzystają dalej z ostatniej działającej wersji, bo w trakcie pisania kod bywa chwilowo błędny.
        purge()
        sys.modules.update(state["good"])
        state.update(error=error, dirty=True)
        return False


def clean_traceback():
    """Traceback bez ramek samego studia."""
    kind, value, trace = sys.exc_info()
    frames = [frame for frame in traceback.extract_tb(trace) if "studio" not in frame.filename and "runpy" not in frame.filename and not frame.filename.startswith("<frozen")]
    lines = []
    if frames:
        lines.append("Traceback (most recent call last):\n")
        lines += traceback.format_list(frames)
    lines += traceback.format_exception_only(kind, value)
    return "".join(lines)


# --- polecenia ---
def run_command(argv, given=(), skip=0):
    """Wykonuje „python …”. Zwraca JSON z kodem wyjścia albo z pytaniem do użytkownika."""
    global answers
    answers = list(given)
    Stream.skip = skip
    Stream.total = 0
    purge()
    state["dirty"] = True
    saved = sys.argv
    exit_code = 0
    question = None
    warnings.resetwarnings()
    try:
        prepare()
        if argv[:1] == ["-c"]:
            sys.argv = ["-c", *argv[2:]]
            exec(compile(argv[1], "<string>", "exec"), {"__name__": "__main__"})
        elif argv[:1] == ["-m"]:
            sys.argv = argv[1:]
            runpy.run_module(argv[1], run_name="__main__", alter_sys=True)
        else:
            path = os.path.join(ROOT, argv[0])
            if not os.path.exists(path):
                sys.stderr.write(f"python: can't open file '{path}': [Errno 2] No such file or directory\n")
                return json.dumps({"code": 2})
            sys.argv = list(argv)
            runpy.run_path(path, run_name="__main__")
    except NeedInput as need:
        question = {"prompt": need.prompt, "hidden": need.hidden, "skip": Stream.total}
    except SystemExit as stop:
        exit_code = stop.code if isinstance(stop.code, int) else 0 if stop.code is None else 1
        if isinstance(stop.code, str):
            sys.stderr.write(stop.code + "\n")
    except BaseException:
        exit_code = 1
        sys.stderr.write(clean_traceback())
    finally:
        sys.argv = saved
        close_database()
        os.chdir(ROOT)
    return json.dumps({"code": exit_code, "input": question})


def now():
    return time.gmtime(time.time() - tz_offset * 60)


def start_server():
    """Komunikaty startowe takie jak w „manage.py runserver”."""
    write = sys.stdout.write
    write("Watching for file changes with StatReloader\nPerforming system checks...\n\n")
    if not boot():
        sys.stderr.write(state["error"])
        return json.dumps({"ok": False})
    import django
    from django.core.management.commands.runserver import Command

    command = Command()
    try:
        command.check(display_num_errors=True)
        command.check_migrations()
    except BaseException:
        sys.stderr.write(clean_traceback())
        return json.dumps({"ok": False})
    write(time.strftime("%B %d, %Y - %H:%M:%S\n", now()))
    write(f"Django version {django.get_version()}, using settings 'mysite.settings'\nStarting development server at http://127.0.0.1:8000/\nQuit the server with CTRL-BREAK.\n\n")
    return json.dumps({"ok": True})


def request(method, path, headers, body):
    """Jedno żądanie HTTP przez prawdziwy WSGIHandler."""
    reloaded = state["dirty"]
    headers = {name.lower(): value for name, value in headers.items()}
    quiet = path.startswith("/static/") or path == "/favicon.ico"
    if not boot():
        sys.stderr.write(state["error"])
        return json.dumps({"status": 0, "error": state["error"]})
    from django.contrib.staticfiles.handlers import StaticFilesHandler
    from django.core.handlers.wsgi import WSGIHandler

    if reloaded or not state.get("handler") or state.get("handler_for") is not sys.modules["django"]:
        try:
            state["handler"] = StaticFilesHandler(WSGIHandler())
            state["handler_for"] = sys.modules["django"]
        except BaseException:
            state["error"] = clean_traceback()
            sys.stderr.write(state["error"])
            return json.dumps({"status": 0, "error": state["error"]})
    from urllib.parse import unquote_to_bytes

    data = bytes(body) if body is not None else b""
    route, _, query = path.partition("?")
    environ = {
        "REQUEST_METHOD": method, "SCRIPT_NAME": "", "PATH_INFO": unquote_to_bytes(route).decode("latin-1"), "QUERY_STRING": query,
        "SERVER_NAME": "127.0.0.1", "SERVER_PORT": "8000", "SERVER_PROTOCOL": "HTTP/1.1", "REMOTE_ADDR": "127.0.0.1", "HTTP_HOST": "127.0.0.1:8000",
        "CONTENT_TYPE": headers.pop("content-type", ""), "CONTENT_LENGTH": str(len(data)) if data else "",
        "wsgi.version": (1, 0), "wsgi.url_scheme": "http", "wsgi.input": io.BytesIO(data), "wsgi.errors": sys.stderr, "wsgi.multithread": False, "wsgi.multiprocess": False, "wsgi.run_once": False,
    }
    for name, value in headers.items():
        environ["HTTP_" + name.upper().replace("-", "_")] = value
    result = {}

    def start_response(status, response_headers, exc_info=None):
        result["status"] = int(status.split()[0])
        result["headers"] = response_headers

    try:
        response = state["handler"](environ, start_response)
        content = b"".join(response)
        if hasattr(response, "close"):
            response.close()
    except BaseException:
        error = clean_traceback()
        sys.stderr.write(error)
        return json.dumps({"status": 0, "error": error})
    if not quiet:
        stamp = time.strftime("%d/%b/%Y %H:%M:%S", now())
        line = f'[{stamp}] "{method} {path} HTTP/1.1" {result["status"]} {len(content)}\n'
        (sys.stdout if result["status"] < 400 else sys.stderr).write(line)
    return json.dumps({"status": result["status"], "headers": result["headers"], "body": base64.b64encode(content).decode()})


# --- konsola Pythona ---
console = {"interpreter": None, "module": None}


def console_push(line):
    if not boot():
        sys.stderr.write(state["error"])
        return json.dumps({"more": False})
    if console["interpreter"] is None or console["module"] is not sys.modules.get("django"):
        console["interpreter"] = code_module.InteractiveConsole({"__name__": "__console__"})
        console["module"] = sys.modules.get("django")
    Stream.skip = 0
    try:
        more = console["interpreter"].push(line)
    except NeedInput:
        sys.stderr.write("input() nie działa w konsoli. Uruchom kod jako plik.\n")
        console["interpreter"].resetbuffer()
        more = False
    except SystemExit:
        console["interpreter"] = None
        more = False
    return json.dumps({"more": bool(more)})


# --- sprawdzanie zadań prawdziwymi testami ---
class Program:
    """Jedno uruchomienie pliku ucznia: program.wydruk oraz program["nazwa"] z jego zmiennymi."""

    def __init__(self, answers_given=(), main="zadanie.py"):
        global answers
        answers = [str(answer) for answer in answers_given]
        output = io.StringIO()
        saved = sys.stdout
        sys.stdout = output
        self.nazwy = {"__name__": "zadanie", "__file__": f"{ROOT}/{main}"}
        try:
            with open(f"{ROOT}/{main}", encoding="utf-8") as handle:
                source = handle.read()
            self.kod = source
            exec(compile(source, f"{ROOT}/{main}", "exec"), self.nazwy)
        except NeedInput:
            raise AssertionError("Program pyta o dane więcej razy, niż przewiduje zadanie.") from None
        except SystemExit:
            pass
        finally:
            sys.stdout = saved
            answers = []
        self.wydruk = output.getvalue()

    def __getitem__(self, name):
        if name not in self.nazwy:
            raise AssertionError(f"W programie nie ma nazwy „{name}”.")
        return self.nazwy[name]

    def testy(self, **zamiany):
        """Uruchamia testy napisane przez ucznia, opcjonalnie na podmienionych definicjach."""
        import unittest

        saved = {name: self.nazwy.get(name) for name in zamiany}
        self.nazwy.update(zamiany)
        result = unittest.TestResult()
        try:
            for value in list(self.nazwy.values()):
                if isinstance(value, type) and issubclass(value, unittest.TestCase) and value.__module__ == "zadanie":
                    unittest.defaultTestLoader.loadTestsFromTestCase(value).run(result)
        finally:
            self.nazwy.update(saved)
        return result


def check_task(source):
    """Uruchamia ukryte testy zadania na bazie w pamięci. Opis kryterium to docstring testu."""
    import unittest

    state["dirty"] = True
    if not boot():
        return json.dumps({"error": state["error"], "results": []})
    plain = state["plain"]
    if not plain:
        from django.conf import settings
        from django.test.runner import DiscoverRunner

    output = io.StringIO()
    saved = sys.stdout, sys.stderr
    sys.stdout = sys.stderr = output
    results = []
    runner = None
    old_config = None
    try:
        if plain:
            # Pliki zapisywane przez program trafiają do katalogu tymczasowego, a nie do projektu ucznia.
            shutil.rmtree("/sprawdzanie", ignore_errors=True)
            shutil.copytree(ROOT, "/sprawdzanie")
            os.chdir("/sprawdzanie")
        else:
            # Tabele powstają wprost z modeli, więc kryteria nie zależą od tego, czy plik migracji jest już gotowy.
            apps = sys.modules["django.apps"].apps
            settings.MIGRATION_MODULES = {config.label: None for config in apps.get_app_configs() if config.path.startswith(ROOT)}
            runner = DiscoverRunner(verbosity=0, interactive=False)
            runner.setup_test_environment(debug=False)
            old_config = runner.setup_databases()
        namespace = {"__name__": "zadanie_testy", "ROOT": ROOT, "Program": Program}
        exec(compile(source, "<testy zadania>", "exec"), namespace)
        cases = [value for value in namespace.values() if isinstance(value, type) and issubclass(value, unittest.TestCase) and value.__module__ == "zadanie_testy"]
        suite = unittest.TestSuite(unittest.defaultTestLoader.loadTestsFromTestCase(case) for case in cases)
        outcome = unittest.TestResult()
        order = []
        original = outcome.startTest
        outcome.startTest = lambda test: (order.append(test), original(test))[1]
        suite.run(outcome)
        failures = {}
        for test, text in outcome.failures + outcome.errors:
            test = getattr(test, "test_case", test)  # subTest zgłasza błąd osobnym obiektem
            failures.setdefault(test.id(), (test, text))
        for test in order:
            entry = failures.pop(test.id(), None)
            results.append({"label": (test._testMethodDoc or test._testMethodName).strip(), "ok": entry is None, "message": explain(entry[1]) if entry else "", "line": source_line(test)})
        for test, text in failures.values():
            results.append({"label": "Przygotowanie testów", "ok": False, "message": explain(text), "line": 0})
        results.sort(key=lambda entry: entry["line"])
    except BaseException:
        return json.dumps({"error": clean_traceback(), "results": results})
    finally:
        try:
            if runner and old_config:
                runner.teardown_databases(old_config)
            if runner:
                runner.teardown_test_environment()
        except Exception:
            pass
        sys.stdout, sys.stderr = saved
        os.chdir(ROOT)
        state["dirty"] = True
    return json.dumps({"results": results, "error": None})


def source_line(test):
    return getattr(test, test._testMethodName).__code__.co_firstlineno


def explain(text):
    """Z raportu testu zostawia to, co pomaga uczniowi."""
    lines = text.strip().splitlines()
    start = max((index for index, line in enumerate(lines) if re.match(r"^[A-Za-z_][\w.]*(:|$)", line) and not line.startswith(" ")), default=len(lines) - 1)
    message = "\n".join(lines[start:])
    if state["plain"] and not message.startswith("AssertionError"):
        places = re.findall(r'File "/projekt/[^"]+", line (\d+)', text)
        message = f"Błąd w programie{f' w wierszu {places[-1]}' if places else ''}: {message}"
        for english, polish in SYNTAX:
            if english in message:
                return f"{message}\n{polish}."
        return message[:600]
    if message.startswith("AssertionError: "):
        message = message[16:]
        # Własny komunikat testu jest po dwukropku na końcu.
        if " : " in message:
            message = message.rsplit(" : ", 1)[1]
    own = re.match(r"((?!Couldn|Response|No temp)[^\n]+?): (?:Couldn't |No templates|'[^\n]*' (?:unexpectedly|was not)|Response )", message)
    if own:
        return own.group(1)
    for pattern, polish in MESSAGES:
        found = re.search(pattern, message)
        if found:
            return polish.format(*found.groups())[:600]
    return message[:600]


# Najczęstsze komunikaty testów po polsku; pozostałe zostają w oryginale.
MESSAGES = [
    (r"Response code was (\d+) \(expected (\d+)\)", "Strona odpowiada kodem {0}, a powinna {1}."),
    (r"Response didn't redirect as expected: Response code was (\d+) \(expected \d+\)", "Brakuje przekierowania: strona odpowiada kodem {0}."),
    (r"NoReverseMatch: Reverse for '([^']+)'", "Nie ma adresu o nazwie „{0}”. Sprawdź parametr name w urls.py."),
    (r"Couldn't find '([^']+)' in the following response", "Na stronie nie ma tekstu „{0}”."),
    (r"Couldn't find (.+?) in the following response", "Na stronie nie ma tekstu {0}."),
    (r"^(?:.*: )?(\S+ )?TemplateDoesNotExist: (.+)", "Nie znaleziono szablonu {1}."),
    (r"'([\w/.]+)' was not a template used to render the response", "Strona nie używa szablonu {0}."),
    (r"No templates used to render the response", "Widok nie użył żadnego szablonu."),
    (r"^'(.+)' unexpectedly found in", "Na stronie niepotrzebnie widać „{0}”."),
    (r"Items in the first set but not the second:\n((?:.+\n?)+?)(?:Items in|$)", "W wyniku są niepotrzebnie: {0}"),
    (r"Items in the second set but not the first:\n((?:.+\n?)+)", "W wyniku brakuje: {0}"),
    (r"^(?:\w+ differ: )?(.+) != (.+?)(?:\n|$)", "Otrzymano {0}, a oczekiwano {1}."),
]


# --- baza danych ---
def database_tables():
    if not os.path.exists(DB):
        return json.dumps([])
    connection = sqlite3.connect(DB)
    try:
        tables = []
        for (name,) in connection.execute("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"):
            quoted = name.replace('"', '""')
            columns = [{"name": row[1], "type": row[2], "pk": bool(row[5])} for row in connection.execute(f'PRAGMA table_info("{quoted}")')]
            keys = {row[3]: f"{row[2]}.{row[4]}" for row in connection.execute(f'PRAGMA foreign_key_list("{quoted}")')}
            for column in columns:
                column["fk"] = keys.get(column["name"])
            tables.append({"name": name, "columns": columns, "count": connection.execute(f'SELECT COUNT(*) FROM "{quoted}"').fetchone()[0]})
        return json.dumps(tables)
    finally:
        connection.close()


def run_sql(sql):
    if not os.path.exists(DB):
        return json.dumps({"error": "Baza jeszcze nie istnieje. Uruchom: python manage.py migrate"})
    close_database()
    connection = sqlite3.connect(DB)
    try:
        cursor = connection.execute(sql)
        rows = cursor.fetchmany(500) if cursor.description else []
        connection.commit()
        return json.dumps({"columns": [entry[0] for entry in cursor.description or []], "rows": [[value if isinstance(value, (int, float, str, type(None))) else repr(value) for value in row] for row in rows], "changed": cursor.rowcount})
    except sqlite3.Error as error:
        return json.dumps({"error": str(error)})
    finally:
        connection.close()


# --- inspekcje ---
LINT = {
    "UndefinedName": ("error", "Nierozwiązane odwołanie „{0}”"), "UnusedImport": ("weak", "Nieużywany import „{0}”"), "UnusedVariable": ("weak", "Zmienna lokalna „{0}” nie jest używana"),
    "RedefinedWhileUnused": ("warning", "„{0}” jest zdefiniowane ponownie bez użycia"), "ImportStarUsed": ("weak", "Import z gwiazdką utrudnia wykrywanie błędów"), "DuplicateArgument": ("error", "Powtórzony parametr „{0}”"),
    "ReturnOutsideFunction": ("error", "return poza funkcją"), "FStringMissingPlaceholders": ("weak", "f-string bez pól { }"), "IsLiteral": ("warning", "Do porównania z literałem użyj ==, a nie is"),
}
SYNTAX = [("expected ':'", "Brakuje dwukropka „:”"), ("was never closed", "Niezamknięty nawias"), ("expected an indented block", "Oczekiwano wciętego bloku kodu"), ("unexpected indent", "Nieoczekiwane wcięcie"), ("unindent does not match", "Wcięcie nie pasuje do żadnego wcześniejszego poziomu"), ("unterminated string", "Niezakończony napis — brakuje cudzysłowu"), ("unmatched", "Nadmiarowy nawias zamykający"), ("Maybe you meant '=='", "Do porównania służy ==, a nie ="), ("inconsistent use of tabs", "Pomieszane tabulatory i spacje")]


def lint(path, source):
    if path.endswith(".html"):
        return json.dumps(lint_template(source))
    if not path.endswith(".py"):
        return json.dumps([])
    try:
        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            tree = ast.parse(source)
    except SyntaxError as error:
        text = next((polish for english, polish in SYNTAX if english in (error.msg or "")), "Błąd składni")
        line = error.lineno or 1
        column = max(1, error.offset or 1)
        return json.dumps([{"line": line, "column": column, "endLine": max(line, error.end_lineno or line), "endColumn": max(column + 1, error.end_offset or 0) if (error.end_lineno or line) == line else column + 1, "severity": "error", "message": f"{text} ({error.msg})"}])
    from pyflakes import checker

    problems = []
    for entry in checker.Checker(tree, path).messages:
        kind = type(entry).__name__
        if kind == "UnusedImport" and path.endswith("__init__.py"):
            continue
        # startapp tworzy pliki z importem na zapas; PyCharm też pokazuje go tylko na szaro.
        severity, template = LINT.get(kind, ("warning", entry.message % entry.message_args))
        argument = str(entry.message_args[0]) if entry.message_args else ""
        length = len(argument.split(".")[-1]) or 1
        lines = source.splitlines()
        row = lines[entry.lineno - 1] if entry.lineno <= len(lines) else ""
        column = entry.col + 1
        if kind == "UnusedImport":
            found = row.rfind(argument.split(" as ")[-1].split(".")[-1])
            column = found + 1 if found >= 0 else column
            length = len(argument.split(" as ")[-1].split(".")[-1]) if found >= 0 else len(row)
        problems.append({"line": entry.lineno, "column": column, "endLine": entry.lineno, "endColumn": column + length, "severity": severity, "message": template.format(argument) if kind in LINT else template})
    return json.dumps(problems)


def lint_template(source):
    if not state["ready"]:
        return []
    try:
        from django.template import TemplateSyntaxError, engines

        engine = engines["django"].engine
        debug = engine.debug
        engine.debug = True
        try:
            engine.from_string(source)
        except TemplateSyntaxError as error:
            token = getattr(error, "token", None)
            line = token.lineno if token else 1
            row = (source.splitlines() or [""])[min(line, len(source.splitlines() or [""])) - 1]
            start = max(0, row.find(token.contents.split()[0]) - 3) if token and token.contents else 0
            return [{"line": line, "column": start + 1, "endLine": line, "endColumn": len(row) + 1, "severity": "error", "message": str(error)}]
        finally:
            engine.debug = debug
    except Exception:
        pass
    return []


# --- podpowiedzi oparte na prawdziwych obiektach ---
QUERYSETS = {"all", "filter", "exclude", "order_by", "annotate", "select_related", "prefetch_related", "distinct", "reverse", "none", "only", "defer", "using"}
INSTANCES = {"get", "first", "last", "create", "latest", "earliest"}


def parse_tolerant(source, line):
    lines = source.split("\n")
    for attempt in (None, line - 1):
        if attempt is not None and attempt < len(lines):
            indent = lines[attempt][:len(lines[attempt]) - len(lines[attempt].lstrip())]
            lines[attempt] = indent + "pass"
        try:
            with warnings.catch_warnings():
                warnings.simplefilter("ignore")
                return ast.parse("\n".join(lines))
        except SyntaxError:
            continue
    return None


def load(name):
    """Moduły projektu tylko wtedy, gdy Django już je wczytało; pozostałe można zaimportować."""
    if name in sys.modules:
        return sys.modules[name]
    spec = importlib.util.find_spec(name)
    if spec is None or (spec.origin or "").startswith(ROOT):
        return None
    return importlib.import_module(name)


def scope(source, line, path):
    tree = parse_tolerant(source, line)
    names = {}
    module = sys.modules.get(path[:-3].replace("/", ".").removesuffix(".__init__"))
    package = path[:-3].replace("/", ".").rpartition(".")[0]
    if tree is None:
        return names, module, None
    for node in ast.walk(tree):
        try:
            if isinstance(node, ast.Import):
                for alias in node.names:
                    target = load(alias.name)
                    names[alias.asname or alias.name.split(".")[0]] = target if alias.asname else sys.modules.get(alias.name.split(".")[0])
            elif isinstance(node, ast.ImportFrom):
                base = node.module or ""
                if node.level:
                    parts = package.split(".")
                    base = ".".join([*parts[:len(parts) - node.level + 1], *([node.module] if node.module else [])])
                target = load(base)
                for alias in node.names:
                    value = getattr(target, alias.name, None)
                    names[alias.asname or alias.name] = value if value is not None else load(f"{base}.{alias.name}")
        except Exception:
            continue
    for node in tree.body:
        if isinstance(node, (ast.ClassDef, ast.FunctionDef)):
            if module is not None and hasattr(module, node.name):
                names[node.name] = getattr(module, node.name)
            elif state["plain"]:
                define(node, names)
        elif state["plain"] and isinstance(node, ast.Assign) and len(node.targets) == 1 and isinstance(node.targets[0], ast.Name) and node.lineno < line:
            value = evaluate(node.value, names)
            if value is not None:
                names[node.targets[0].id] = value
    inner = None
    for node in ast.walk(tree):
        if isinstance(node, (ast.ClassDef, ast.FunctionDef)) and node.lineno <= line <= (node.end_lineno or line) + 1:
            if isinstance(node, ast.ClassDef):
                inner = names.get(node.name)
            else:
                for argument in node.args.args:
                    if argument.arg == "request" and not state["plain"]:
                        names["request"] = instance_of(load("django.http").HttpRequest)
                    if argument.arg == "self" and inner is not None:
                        names["self"] = instance_of(inner)
                for statement in ast.walk(node):
                    if isinstance(statement, ast.Assign) and len(statement.targets) == 1 and isinstance(statement.targets[0], ast.Name) and statement.lineno < line:
                        value = evaluate(statement.value, names)
                        if value is not None:
                            names[statement.targets[0].id] = value
                    if isinstance(statement, ast.For) and isinstance(statement.target, ast.Name) and statement.lineno < line:
                        value = evaluate(statement.iter, names)
                        if model_of(value):
                            names[statement.target.id] = instance_of(model_of(value))
    return names, module, inner


def define(node, names):
    """Definicje z edytowanego pliku bez uruchamiania całego programu."""
    try:
        space = dict(names)
        exec(compile(ast.Module([node], []), "<definicja>", "exec"), space)
        value = space[node.name]
        if isinstance(node, ast.ClassDef):
            fields = [target.attr for part in ast.walk(node) if isinstance(part, (ast.Assign, ast.AnnAssign)) for target in (part.targets if isinstance(part, ast.Assign) else [part.target]) if isinstance(target, ast.Attribute) and isinstance(target.value, ast.Name) and target.value.id == "self"]
            value._pola = {**getattr(value, "_pola", {}), **dict.fromkeys(fields)}
        names[node.name] = value
    except Exception:
        pass


class Instance:
    """Obiekt klasy znanej bez jej tworzenia."""

    def __init__(self, cls, model=None):
        self.cls = cls
        self.model = model


def instance_of(cls, model=None):
    return Instance(cls, model)


def model_of(value):
    if isinstance(value, Instance):
        return value.model
    return getattr(value, "model", None) if not isinstance(value, type) else None


def evaluate(node, names):
    try:
        if isinstance(node, ast.Name):
            return names.get(node.id, getattr(builtins, node.id, None))
        if isinstance(node, ast.Constant):
            return instance_of(type(node.value))
        if isinstance(node, ast.JoinedStr):
            return instance_of(str)
        if isinstance(node, (ast.List, ast.ListComp)):
            return instance_of(list)
        if isinstance(node, (ast.Dict, ast.DictComp)):
            return instance_of(dict)
        if isinstance(node, ast.Attribute):
            owner = evaluate(node.value, names)
            if owner is None:
                return None
            if isinstance(owner, Instance):
                if hasattr(owner.cls, "_meta"):
                    field = next((field for field in owner.cls._meta.get_fields() if field.name == node.attr or getattr(field, "get_accessor_name", lambda: "")() == node.attr), None)
                    if field is not None and field.is_relation and field.related_model:
                        if field.one_to_many or field.many_to_many:
                            return instance_of(load("django.db.models").Manager, field.related_model)
                        return instance_of(field.related_model)
                    if field is not None:
                        return instance_of({"CharField": str, "TextField": str, "IntegerField": int, "BooleanField": bool}.get(field.get_internal_type(), object))
                if not state["plain"] and issubclass(owner.cls, load("django.http").HttpRequest):
                    if node.attr in {"GET", "POST", "FILES"}:
                        return instance_of(load("django.http").QueryDict)
                    if node.attr == "user":
                        return instance_of(load("django.contrib.auth").get_user_model())
                found = getattr(owner.cls, node.attr, None)
                return (found, owner.model) if callable(found) and owner.model else found
            return getattr(owner, node.attr, None)
        if isinstance(node, ast.Call):
            target = evaluate(node.func, names)
            if isinstance(node.func, ast.Attribute):
                owner = evaluate(node.func.value, names)
                model = model_of(owner)
                if model and node.func.attr in QUERYSETS:
                    return instance_of(load("django.db.models").QuerySet, model)
                if model and node.func.attr in INSTANCES:
                    return instance_of(model)
                if isinstance(owner, Instance) and owner.cls is str:
                    return instance_of(list if node.func.attr == "split" else str)
            if getattr(target, "__name__", "") == "get_object_or_404" and node.args:
                model = evaluate(node.args[0], names)
                return instance_of(model) if isinstance(model, type) else instance_of(model_of(model))
            if isinstance(target, type):
                return instance_of(target)
    except Exception:
        return None
    return None


def kind_of(value):
    if inspect.isclass(value):
        return "class"
    if inspect.ismodule(value):
        return "module"
    if callable(value):
        return "function"
    return "property" if isinstance(value, property) or value is not None else "variable"


def signature(value):
    try:
        return str(inspect.signature(value))
    except (ValueError, TypeError):
        return ""


def summary(value):
    text = inspect.getdoc(value) if not isinstance(value, Instance) else ""
    return (text or "").split("\n\n")[0][:400]


def members(value):
    cls = value.cls if isinstance(value, Instance) else value
    result = []
    if isinstance(value, Instance) and hasattr(cls, "_meta"):
        for field in cls._meta.get_fields():
            name = field.get_accessor_name() if field.auto_created and not field.concrete else field.name
            if name:
                result.append({"label": name, "kind": "field", "detail": type(field).__name__, "first": True})
                if getattr(field, "choices", None):
                    result.append({"label": f"get_{name}_display", "kind": "function", "detail": "()", "first": True})
    if isinstance(value, Instance):
        result += [{"label": name, "kind": "field", "detail": "atrybut", "first": True} for name in getattr(cls, "_pola", {})]
    if isinstance(value, Instance) and cls.__name__ == "HttpRequest":
        for name, detail in {"GET": "QueryDict", "POST": "QueryDict", "FILES": "MultiValueDict", "user": "User", "session": "SessionStore", "method": "str", "path": "str", "headers": "HttpHeaders", "COOKIES": "dict", "META": "dict"}.items():
            result.append({"label": name, "kind": "field", "detail": detail, "first": True})
    if not isinstance(value, Instance) and hasattr(cls, "_meta") and isinstance(value, type):
        result.append({"label": "objects", "kind": "field", "detail": "Manager", "first": True})
    seen = {entry["label"] for entry in result}
    favourite = {"filter", "get", "all", "create", "exclude", "order_by", "count", "exists", "first", "save", "delete", "is_valid", "cleaned_data", "annotate", "values", "values_list"}
    for name in dir(cls):
        if name.startswith("_") or name in seen:
            continue
        try:
            member = inspect.getattr_static(cls, name)
            member = member.__func__ if isinstance(member, (staticmethod, classmethod)) else member
        except AttributeError:
            member = None
        kind = kind_of(member)
        result.append({"label": name, "kind": kind, "detail": signature(member)[:90] if kind == "function" else "", "doc": summary(member) if kind == "function" else "", "first": name in favourite})
    return result


def before_cursor(source, line, column):
    """Wyrażenie przed kropką oraz wywołanie, w którego nawiasach stoi kursor."""
    text = "\n".join(source.split("\n")[:line - 1] + [source.split("\n")[line - 1][:column - 1]])
    word = re.search(r"\w*$", text).group()
    head = text[:len(text) - len(word)]

    def expression(end):
        index = end - 1
        while index >= 0:
            char = text[index]
            if char.isalnum() or char in "_.":
                index -= 1
            elif char in ")]'\"":
                if char in "'\"":
                    index = text.rfind(char, 0, index) - 1
                    continue
                depth = 0
                while index >= 0:
                    if text[index] in ")]":
                        depth += 1
                    elif text[index] in "([":
                        depth -= 1
                        if depth == 0:
                            break
                    index -= 1
                index -= 1
            else:
                break
        return text[index + 1:end]

    attribute = expression(len(head) - 1) if head.endswith(".") else None
    depth = 0
    call = None
    active = 0
    for index in range(len(head) - 1, max(-1, len(head) - 1500), -1):
        char = head[index]
        if char in ")]}":
            depth += 1
        elif char in "([{":
            if depth == 0:
                if char == "(":
                    call = expression(index)
                break
            depth -= 1
        elif char == "," and depth == 0:
            active += 1
    return word, attribute, call, active, text


def resolve(expression, names):
    try:
        return evaluate(ast.parse(expression.strip(), mode="eval").body, names)
    except SyntaxError:
        return None


def complete(path, source, line, column):
    word, attribute, call, _, text = before_cursor(source, line, column)
    row = text.rsplit("\n", 1)[-1]
    names, _, inner = scope(source, line, path)
    found = re.match(r"\s*from\s+([\w.]*)\s+import\s+(.*)$", row)
    if found:
        target = found.group(1)
        if target.startswith("."):
            level = len(target) - len(target.lstrip("."))
            parts = path[:-3].split("/")[:-1]
            target = ".".join(filter(None, [*parts[:len(parts) - level + 1], target.lstrip(".")]))
        module = load(target) if target else None
        entries = [{"label": name, "kind": kind_of(getattr(module, name, None)), "detail": target} for name in dir(module) if not name.startswith("_")] if module else []
        if module is not None and hasattr(module, "__path__"):
            import pkgutil

            entries += [{"label": entry.name, "kind": "module", "detail": target} for entry in pkgutil.iter_modules(module.__path__)]
        return json.dumps(unique(entries))
    if re.match(r"\s*(from|import)\s+[\w.]*$", row):
        prefix = re.search(r"[\w.]*$", row).group()
        package = prefix.rpartition(".")[0]
        import pkgutil

        search = load(package).__path__ if package else [ROOT, "/lib/python3.14/site-packages"]
        entries = [{"label": entry.name, "kind": "module", "detail": package} for entry in pkgutil.iter_modules(search) if not entry.name.startswith("_")]
        return json.dumps(entries + ([] if package else [{"label": name, "kind": "module"} for name in sorted(sys.stdlib_module_names) if not name.startswith("_")]))
    if attribute is not None:
        value = resolve(attribute, names)
        if isinstance(value, tuple):
            value = value[0]
        return json.dumps(members(value) if value is not None else [])
    entries = []
    if call:
        target = resolve(call, names)
        owner = resolve(call.rpartition(".")[0], names) if "." in call else None
        model = model_of(owner) or (target if isinstance(target, type) and hasattr(target, "_meta") else None)
        if model is not None and hasattr(model, "_meta"):
            entries += [{"label": f"{field.name}=", "kind": "field", "detail": type(field).__name__, "first": True} for field in model._meta.get_fields() if field.concrete or field.is_relation]
        else:
            function = target[0] if isinstance(target, tuple) else target
            try:
                entries += [{"label": f"{name}=", "kind": "field", "detail": "parametr", "first": True} for name, parameter in inspect.signature(function).parameters.items() if parameter.kind in (parameter.POSITIONAL_OR_KEYWORD, parameter.KEYWORD_ONLY) and name != "self"]
            except (ValueError, TypeError):
                pass
    entries += [{"label": name, "kind": "variable" if isinstance(value, Instance) else kind_of(value), "detail": getattr(value, "__module__", "") or "" if not isinstance(value, Instance) else value.cls.__name__, "first": True} for name, value in names.items()]
    # Zmienne z poziomu modułu i z bieżącej funkcji.
    functions = [found.start() for found in re.finditer(r"^\s*def ", text, re.M)]
    local = re.findall(r"^\s+(\w+)\s*=[^=]", text[functions[-1]:], re.M) if functions else []
    known = {*re.findall(r"^(\w+)\s*=", text, re.M), *local, *re.findall(r"\b(?:def|class)\s+(\w+)", source)}
    entries += [{"label": name, "kind": "variable", "first": True} for name in sorted(known)]
    if inner is not None and isinstance(inner, type) and re.match(r"\s+\w*$", row):
        entries += [{"label": name, "kind": "field", "detail": "nadpisz"} for name in dir(inner) if not name.startswith("_")]
    entries += [{"label": name, "kind": "keyword"} for name in __import__("keyword").kwlist]
    entries += [{"label": name, "kind": kind_of(getattr(builtins, name)), "detail": "builtins"} for name in dir(builtins) if not name.startswith("_")]
    return json.dumps(unique(entries))


def unique(entries):
    seen = set()
    return [entry for entry in entries if not (entry["label"] in seen or seen.add(entry["label"]))]


def describe(path, source, line, column):
    """Dokumentacja symbolu pod kursorem i parametry otaczającego wywołania."""
    row = source.split("\n")[line - 1]
    end = column - 1
    while end < len(row) and (row[end].isalnum() or row[end] == "_"):
        end += 1
    word, attribute, call, active, _ = before_cursor(source, line, end + 1)
    names, _, _ = scope(source, line, path)
    result = {"hover": None, "call": None}
    value = resolve(f"{attribute}.{word}" if attribute is not None else word, names) if word else None
    value = value[0] if isinstance(value, tuple) else value
    if value is not None:
        if isinstance(value, Instance):
            result["hover"] = {"title": f"{word}: {value.cls.__name__}", "doc": ""}
        else:
            prefix = "class " if isinstance(value, type) else "module " if inspect.ismodule(value) else "def " if callable(value) else ""
            result["hover"] = {"title": f"{prefix}{word}{signature(value) if callable(value) else ''}", "doc": summary(value), "from": getattr(value, "__module__", "") or ""}
    _, _, call, active, _ = before_cursor(source, line, column)
    if call:
        target = resolve(call, names)
        target = target[0] if isinstance(target, tuple) else target
        if callable(target):
            try:
                parameters = [str(parameter) for name, parameter in inspect.signature(target).parameters.items() if name != "self"]
                result["call"] = {"label": call.split(".")[-1], "params": parameters, "active": active, "doc": summary(target)}
            except (ValueError, TypeError):
                pass
    return json.dumps(result)


def definition(path, source, line, column):
    """Plik i wiersz definicji symbolu — tylko w plikach projektu."""
    row = source.split("\n")[line - 1]
    end = column - 1
    while end < len(row) and (row[end].isalnum() or row[end] == "_"):
        end += 1
    word, attribute, _, _, _ = before_cursor(source, line, end + 1)
    names, _, _ = scope(source, line, path)
    value = resolve(f"{attribute}.{word}" if attribute else word, names) if word else None
    value = value[0] if isinstance(value, tuple) else value.cls if isinstance(value, Instance) else value
    try:
        file = inspect.getsourcefile(inspect.unwrap(value))
        if file and file.startswith(ROOT):
            return json.dumps({"file": file[len(ROOT) + 1:], "line": 1 if inspect.ismodule(value) else inspect.getsourcelines(inspect.unwrap(value))[1]})
    except (TypeError, OSError):
        pass
    return json.dumps(None)


def project_info():
    """Nazwy adresów i szablonów do podpowiedzi w plikach HTML."""
    if not state["ready"]:
        return json.dumps({"urls": [], "templates": []})
    urls = []
    try:
        from django.urls import get_resolver

        def walk(resolver, namespace=""):
            for pattern in resolver.url_patterns:
                if hasattr(pattern, "url_patterns"):
                    if pattern.namespace != "admin":
                        walk(pattern, f"{namespace}{pattern.namespace}:" if pattern.namespace else namespace)
                elif pattern.name:
                    urls.append(namespace + pattern.name)

        walk(get_resolver())
    except Exception:
        pass
    templates = sorted({path.split("/templates/", 1)[1] for path in project_files() if "/templates/" in path})
    return json.dumps({"urls": urls, "templates": templates})
