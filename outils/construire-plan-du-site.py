#!/usr/bin/env python3
"""Construit sitemap.xml, la liste des adresses donnée à Google, à partir de data.json et fiches.json.
À relancer après outils/construire-pages.py, une mise à jour de ces fichiers ou l'ajout d'une page : python3 outils/construire-plan-du-site.py"""
import json
from pathlib import Path
from urllib.parse import quote
from xml.sax.saxutils import escape

RACINE = Path(__file__).resolve().parent.parent
SITE = 'https://atlas-yvelines.cdos78.fr/'
PAGES = ['', 'trouver.html', 'club.html', 'fiche.html', 'territoire.html', 'comites.html', 'evolution.html',
         'adherents.html', 'avis.html', 'mentions-legales.html', 'confidentialite.html']

lire = lambda nom: json.loads((RACINE / nom).read_text(encoding='utf-8'))
T, F = lire('data.json'), lire('fiches.json')
adresses = (PAGES
            + [d.parent.relative_to(RACINE).as_posix() + '/' for t in ('communes', 'sports') for d in sorted((RACINE / t).rglob('index.html'))]
            + ['fiche.html?f=' + quote(c) for c, q in F['f'].items() if not q.get('cs')]  # les autres ont une page dans sports/
            + ['territoire.html?e=' + quote(e['c']) for e in T['epci']]
            + ['club.html?c=' + quote(k[6]) for k in T['clubsC']])
assert len(adresses) == len(set(adresses)), 'adresse en double'
lignes = ''.join(f'<url><loc>{escape(SITE + a)}</loc></url>\n' for a in adresses)
(RACINE / 'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n'
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + lignes + '</urlset>\n', encoding='utf-8')
print(len(adresses), 'adresses')
