"""Buduje src/features/django/studio/runtime/django-<wersja>.zip — odchudzone Django dla Pythona w przeglądarce.

Użycie (potrzebny internet):
    pip download "django>=5.2,<5.3" asgiref sqlparse tzdata pyflakes --no-deps -d wheels
    python tools/pack_django.py wheels src/features/django/studio/runtime/django-5.2.20.zip
Po zmianie nazwy pliku popraw import w src/features/django/studio/worker.js.
Archiwum zawiera pliki licencji wszystkich pakietów (BSD i MIT).
"""
import glob
import re
import sys
import zipfile

# Pomijamy GIS, tłumaczenia inne niż polskie i angielskie oraz większość stref czasowych.
SKIP = re.compile(
    r"/locale/(?!pl/|en/|__init__)[^/]+/|contrib/gis/|\.po$|/select2/i18n/(?!pl|en)"
    r"|^tzdata/zoneinfo/(?!Europe/(Warsaw|London)|UTC|__init__|Etc/__init__|Etc/UTC|Europe/__init__)"
    r"|django/bin/|/jinja2/|\.dist-info/(?!METADATA|licenses/|LICENSE)"
)

source, target = sys.argv[1:3]
count = 0
with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as output:
    for wheel in sorted(glob.glob(f"{source}/*.whl")):
        archive = zipfile.ZipFile(wheel)
        for info in archive.infolist():
            if info.is_dir() or SKIP.search(info.filename):
                continue
            entry = zipfile.ZipInfo(info.filename, (2025, 1, 1, 0, 0, 0))
            entry.compress_type = zipfile.ZIP_DEFLATED
            output.writestr(entry, archive.read(info))
            count += 1
print(f"{target}: {count} plików")
