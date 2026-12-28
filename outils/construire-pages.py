#!/usr/bin/env python3
"""Construit les pages que Google lit sans JavaScript : communes/<nom>/ et sports/<nom>/, avec leurs deux listes.

À relancer après toute mise à jour de data.json, fiches.json ou adherents.json, puis relancer
construire-plan-du-site.py :  python3 outils/construire-pages.py && python3 outils/construire-plan-du-site.py
Les dossiers communes/ et sports/ sont entièrement refaits : ne rien y modifier à la main.
Ne pas y écrire l'adresse des clubs (parfois un domicile), ni le nom ou l'e-mail des présidents de comité :
ils restent sur les fiches de l'atlas.
"""
import json
import math
import re
import shutil
import unicodedata
from html import escape
from pathlib import Path
from urllib.parse import quote

RACINE = Path(__file__).resolve().parent.parent
SITE = 'https://atlas-yvelines.cdos78.fr/'
lire = lambda nom: json.loads((RACINE / nom).read_text(encoding='utf-8'))
T, D, ADH = lire('data.json'), lire('fiches.json'), lire('adherents.json')
C, CLUBS, FED = T['communes'], T['clubsC'], D['f']
INSECABLE = '\u00a0'

esc = lambda s: escape(str(s), quote=True)
n = lambda x: f'{x:,}'.replace(',', INSECABLE)
n1 = lambda x: f'{x:.1f}'.replace('.', ',')
pl = lambda k, un, des: f'{n(k)}{INSECABLE}{des if k > 1 else un}'
sans_accent = lambda s: unicodedata.normalize('NFD', s.replace('œ', 'oe').replace('Œ', 'Oe')).encode('ascii', 'ignore').decode().lower()
tri = lambda s: re.sub(r'[^a-z0-9]+', ' ', sans_accent(s)).strip()
# Même règle que la fonction « adresse » de commun.js.
adresse = lambda s: re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFD', s.replace('œ', 'oe').replace('Œ', 'Oe').replace('’', "'")).translate({i: None for i in range(0x300, 0x370)}).lower()).strip('-')
def lieu(v):
    return 'aux ' + v[4:] if v.startswith('Les ') else 'au ' + v[3:] if v.startswith('Le ') else 'à ' + v
def de(v):
    return 'des ' + v[4:] if v.startswith('Les ') else 'du ' + v[3:] if v.startswith('Le ') else ("d’" if tri(v)[0] in 'aeiouy' else 'de ') + v
propre = lambda x: re.sub(r' \((CAVGP|CCPH)\)', '', x).replace('Coeur', 'Cœur')

# fédérations qui ont une page : celles dont l'annuaire du CNOSF permet de trouver des clubs
SPORTS = {c: q for c, q in FED.items() if q.get('cs')}
lien_commune = lambda i, r: f'<a href="{r}communes/{adresse(C[i]["n"])}/">{esc(C[i]["n"])}</a>'
lien_club = lambda k, r: f'<a href="{r}club.html?c={quote(k[6])}">{esc(k[4])}</a>'
def lien_sport(c, nom, r):
    if c in SPORTS:
        return f'<a href="{r}sports/{adresse(FED[c]["n"])}/">{esc(FED[c]["n"])}</a>'
    return f'<a href="{r}fiche.html?f={c}">{esc(FED[c]["n"])}</a>' if c in FED else esc(nom)

CSS = {f: re.search(re.escape(f) + r'\?v=\d+', (RACINE / 'territoire.html').read_text(encoding='utf-8'))[0] for f in ('fiche.css', 'bandeau.css')}
def tableau(entetes, lignes):
    t = ''.join(f'<th scope="col">{h}</th>' for h in entetes)
    return f'<div class="tw"><table><tr>{t}</tr>\n' + '\n'.join('<tr>' + ''.join(f'<td>{x}</td>' for x in l) + '</tr>' for l in lignes) + '\n</table></div>'
def tuiles(K):
    return '<div class="k">' + ''.join(f'<div><b>{a}</b><span>{b}</span><small>{c}</small></div>' for a, b, c in K) + '</div>'
def boutons(L):
    return '<p class="liens-page">' + ''.join(f'<a class="btn alt" href="{u}">{t}</a>' for u, t in L) + '</p>'

def page(chemin, titre, resume, h1, intro, corps, fil):
    r = '../' * chemin.count('/')
    url = SITE + chemin
    fil = [('Atlas du sport en Yvelines', SITE)] + fil + [(h1, url)]
    ld = {'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [{'@type': 'ListItem', 'position': i + 1, 'name': a, 'item': b} for i, (a, b) in enumerate(fil)]}
    html = f'''<!DOCTYPE html>
<!-- Page fabriquée par outils/construire-pages.py : ne pas modifier à la main. -->
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{esc(titre)}</title>
<meta name="description" content="{esc(resume)}">
<link rel="icon" type="image/png" sizes="96x96" href="{r}icone.png">
<link rel="canonical" href="{url}">
<meta property="og:url" content="{url}">
<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="Atlas du sport en Yvelines">
<meta property="og:title" content="{esc(titre)}">
<meta property="og:description" content="{esc(resume)}">
<meta property="og:image" content="{SITE}partage.png">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False).replace('<', chr(92) + 'u003c')}</script>
<link href="https://fonts.googleapis.com/css2?family=Montserrat:wght@400;500;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{r}{CSS['fiche.css']}">
<link rel="stylesheet" href="{r}{CSS['bandeau.css']}">
<style>.liens-page{{display:flex;flex-wrap:wrap;gap:12px;margin:0 0 1.9em}}.pg .liens-page a{{color:var(--ink)}}.pg table{{font-size:.93em}}.pg td{{vertical-align:top}}.pg td:first-child{{min-width:9em}}.liste{{columns:3 15em;padding:0;list-style:none}}.liste li{{break-inside:avoid;padding:.3em 0;margin:0}}.liste small{{color:var(--mut)}}</style>
<script src="{r}version.js" defer></script>
<script src="https://outils.cdos78.fr/suivi/?mesure" defer></script>
</head><body>
<nav class="bandeau"><a class="tile" href="{r}" tabindex="-1" aria-hidden="true"><img src="{r}logo-cdos78.svg" alt=""></a><b class="titre"><a href="{r}">Atlas du sport en Yvelines</a></b><div class="liens"><a href="{r}trouver.html">Trouver mon sport</a><a href="{r}club.html">Trouver mon club</a><a href="{r}fiche.html">Trouver mon comité sportif</a><a href="{r}">L'atlas</a></div></nav>
<div class="tete"><h1>{esc(h1)}</h1><a class="baide" href="{r}#aide">Aide</a></div>
<div class="pg"><main>
<p class="lead">{intro}</p>
{corps}
</main></div>
<footer class="pied">© CDOS 78 <a href="{r}avis.html">Votre avis</a> <a href="{r}mentions-legales.html">Mentions légales</a> <a href="{r}confidentialite.html">Politique de confidentialité</a></footer>
</body></html>
'''
    f = RACINE / chemin / 'index.html'
    f.parent.mkdir(parents=True, exist_ok=True)
    f.write_text(html, encoding='utf-8')

# Centre d'une commune (milieu de son contour) et distances en kilomètres, comme dans commun.js.
def centre(c):
    P = [p for poly in ([c['g']['coordinates']] if c['g']['type'] == 'Polygon' else c['g']['coordinates']) for p in poly[0]]
    x, y = [p[0] for p in P], [p[1] for p in P]
    return (min(y) + max(y)) / 2, (min(x) + max(x)) / 2
KX, KY = math.cos(math.radians(48.8)) * 111.32, 111.2
dist = lambda a, b: math.hypot((a[0] - b[0]) * KY, (a[1] - b[1]) * KX)
CENTRE = [centre(c) for c in C]
code = lambda c: '219' if c == '139' else c  # la danse change de code en 2025
discipline = lambda i: [D['sp'][s] for s in D['cl'][i][2]]

SOURCES = {
    'commune': 'annuaire « Mon club près de chez moi » du CNOSF et recensement des équipements sportifs (Data ES), décembre 2026 ; licences 2023 (INJEP – MEDES) ; population municipale (Insee). Tous les clubs ne sont pas inscrits à l’annuaire. Une licence est comptée là où habite le licencié.',
    'sport': 'licences 2025 par fédération et 2023 par commune (INJEP – MEDES) ; annuaire « Mon club près de chez moi » du CNOSF et recensement des équipements sportifs (Data ES), décembre 2026. L’annuaire classe les clubs par discipline : un club cité ici n’est pas forcément affilié à la fédération, et tous les clubs n’y sont pas inscrits.'}
note = lambda k: f'<p class="note"><b>Sources :</b> {SOURCES[k]}</p>'

def page_commune(i):
    c, r = C[i], '../../'
    nom, ou = c['n'], lieu(c['n'])
    K = sorted((j for j, k in enumerate(CLUBS) if k[3] == i), key=lambda j: tri(CLUBS[j][4]))
    Q = [e for e in T['eq'] if e[4] == i]
    lic = sum(f + h for _, f, h in T['lic'][i])
    parts = [pl(len(K), 'club inscrit à l’annuaire du CNOSF', 'clubs inscrits à l’annuaire du CNOSF')] if K else []
    if Q: parts.append(pl(len(Q), 'équipement sportif', 'équipements sportifs'))
    if lic: parts.append(pl(lic, 'licence sportive', 'licences sportives'))
    ens = ', '.join(parts[:-1]) + ' et ' + parts[-1] if len(parts) > 1 else (parts or ['aucun équipement recensé'])[0]
    intro = f'{esc(nom)} compte {ens}, pour {pl(c["p"], "habitant", "habitants")}.' + ('' if K else ' Aucun club de la commune n’est inscrit à l’annuaire du CNOSF : voici les plus proches.')
    x = boutons([(f'{r}trouver.html?c={c["c"]}', f'Trouver un club autour {esc(de(nom))}'), (f'{r}territoire.html?c={c["c"]}', 'Fiche complète, avec carte et PDF')])
    par = {}
    for j in K:
        for s in discipline(j): par.setdefault(s, []).append(j)
    if par:
        x += f'<section><h2>Quel sport pratiquer {esc(ou)}&nbsp;?</h2>' + tableau(['Sport', 'Clubs'], [[f'<b>{esc(s)}</b>', ', '.join(lien_club(CLUBS[j], r) for j in par[s])] for s in sorted(par, key=tri)]) + '</section>\n'
    muets = [j for j in K if not discipline(j)]
    if muets:
        x += f'<section><h2>{"Autres clubs" if par else "Clubs"}, sans sport précisé dans l’annuaire</h2><p>' + ', '.join(lien_club(CLUBS[j], r) for j in muets) + '</p></section>\n'
    if not K:
        P = sorted(range(len(CLUBS)), key=lambda j: dist(CENTRE[i], CLUBS[j]))[:12]
        x += f'<section><h2>Les clubs les plus proches {esc(de(nom))}</h2>' + tableau(['Club', 'Sports', 'Commune', 'Distance'], [[lien_club(CLUBS[j], r), esc(', '.join(discipline(j)[:4])), lien_commune(CLUBS[j][3], r), n1(dist(CENTRE[i], CLUBS[j])) + '&nbsp;km'] for j in P]) + '<p class="note">Distances à vol d’oiseau depuis le centre de la commune.</p></section>\n'
    if Q:
        g = {}
        for e in Q:
            l = g.setdefault(T['typ'][e[3]], {}); l[e[5]] = l.get(e[5], 0) + 1
        x += f'<section><h2>Les équipements sportifs {esc(ou)}</h2>' + tableau(['Équipement', 'Nombre', 'Lieux'], [[f'<b>{esc(t)}</b>', n(sum(l.values())), ', '.join(esc(p) + (f' ({m})' if m > 1 else '') for p, m in sorted(l.items(), key=lambda z: tri(z[0])))] for t, l in sorted(g.items(), key=lambda z: (-sum(z[1].values()), tri(z[0])))]) + '</section>\n'
    L = sorted(((f + h, f, k) for k, f, h in T['lic'][i] if f + h and FED.get(code(T['feds'][k][0]), {}).get('g') != 'Scolaire'), key=lambda z: -z[0])[:10]
    if L:
        x += '<section><h2>Les sports qui comptent le plus de licenciés</h2>' + tableau(['Fédération', 'Licences en 2023'], [[lien_sport(code(T['feds'][k][0]), T['feds'][k][1], r), n(t)] for t, f, k in L]) + '<p class="note">Hors sport scolaire. Licences des habitants, même si leur club est dans une autre commune.</p></section>\n'
    V = sorted((j for j in range(len(C)) if j != i), key=lambda j: dist(CENTRE[i], CENTRE[j]))[:8]
    e = T['epci'][c['e']]
    x += f'<section><h2>Autour {esc(de(nom))}</h2><p>{", ".join(lien_commune(j, r) for j in V)}. Intercommunalité : <a href="{r}territoire.html?e={e["c"]}">{esc(propre(e["n"]))}</a>. <a href="{r}communes/">Toutes les communes des Yvelines</a>.</p></section>\n' + note('commune')
    freq = sorted(par, key=lambda s: (-len(par[s]), tri(s)))[:4]
    resume = f'Le sport {ou} (Yvelines) : ' + (f'{pl(len(K), "club", "clubs")}{" (" + ", ".join(freq) + ")" if freq else ""}, ' if K else 'les clubs les plus proches, ') + (f'{pl(len(Q), "équipement sportif", "équipements sportifs")} et ' if Q else '') + 'licences par fédération.'
    page(f'communes/{adresse(nom)}/', f'Sport {ou} (78) : clubs et équipements sportifs', resume, f'Sport {ou}', intro, x, [('Communes', SITE + 'communes/')])
    return len(K)

def page_sport(c):
    q, r = SPORTS[c], '../../'
    nom, lic = q['n'], q['p'][9]
    par = {}
    for i in q['cs']: par.setdefault(CLUBS[i][3], []).append(i)
    for i in q['cs']: assert CLUBS[i][6] == D['cl'][i][3]
    k, m = len(q['cs']), len(par)
    intro = f'{esc(nom)} : {pl(lic, "licence", "licences")} dans les Yvelines en 2025, et {pl(k, "club", "clubs")} de l’annuaire du CNOSF {"dans " + pl(m, "commune", "communes") if m > 1 else esc(lieu(C[next(iter(par))]["n"]))}.'
    x = boutons([(f'{r}fiche.html?f={c}', 'Fiche du comité, avec PDF'), (f'{r}trouver.html', 'Trouver un club près de chez moi')])
    x += f'<section><h2>Les clubs, commune par commune</h2>' + tableau(['Commune', 'Clubs'], [[f'<b>{lien_commune(i, r)}</b>', ', '.join(lien_club(CLUBS[j], r) for j in sorted(par[i], key=lambda j: tri(CLUBS[j][4])))] for i in sorted(par, key=lambda i: tri(C[i]['n']))]) + '</section>\n'
    com = ADH['comites'].get(c, {}).get('k') or ADH['contacts'].get(c)
    if com:
        tel = com.get('telephone')
        if tel and tel[:2] in ('06', '07'): tel = None  # portable : sur la fiche seulement
        L = [f'Téléphone : <a href="tel:{esc(tel)}">{INSECABLE.join(re.findall("..", tel))}</a>'] if tel else []
        if com.get('site'): L.append(f'Site : <a href="{esc(com["site"])}" target="_blank" rel="noopener">{esc(re.sub(r"^https?://(www[.])?|/$", "", com["site"]))}</a>')
        x += f'<section class="a"><h2>Le comité départemental</h2><p style="margin:0"><b>{esc(com["nom"])}</b>. {" · ".join(L) + ". " if L else ""}<a href="{r}fiche.html?f={c}">Toutes les coordonnées sur la fiche du comité</a>.</p></section>\n'
    top = sorted(((f + h, i) for i, f, h in q['l'] if f + h), key=lambda z: -z[0])[:10]
    if top:
        x += '<section><h2>Les communes qui comptent le plus de licenciés</h2>' + tableau(['Commune', 'Licences en 2023'], [[lien_commune(i, r), n(t)] for t, i in top]) + '<p class="note">Licences des habitants, même si leur club est dans une autre commune.</p></section>\n'
    if q.get('q') and q['q']['k']:
        E = q['q']; tot = sum(z[1] for z in E['k'])
        x += f'<section><h2>Les équipements</h2><p>{esc(E["n"])} : {n(tot)} dans les Yvelines, dont ' + ', '.join(f'{lien_commune(z[0], r)} ({n(z[1])})' for z in sorted(E['k'], key=lambda z: -z[1])[:8]) + '.</p></section>\n'
    x += f'<p><a href="{r}sports/">Tous les sports dans les Yvelines</a></p>\n' + note('sport')
    page(f'sports/{adresse(nom)}/', f'{nom} dans les Yvelines (78) : clubs et comité', f'{nom} dans les Yvelines : {pl(k, "club", "clubs")}{f" dans {n(m)} communes" if m > 1 else ""}, comité départemental, {pl(lic, "licence", "licences")} en 2025 et équipements.', f'{nom} dans les Yvelines', intro, x, [('Sports', SITE + 'sports/')])
    return k

for d in ('communes', 'sports'):
    shutil.rmtree(RACINE / d, ignore_errors=True)
assert len({adresse(c['n']) for c in C}) == len(C) and len({adresse(q['n']) for q in SPORTS.values()}) == len(SPORTS), 'deux pages à la même adresse'
nc = {i: page_commune(i) for i in range(len(C))}
ns = {c: page_sport(c) for c in SPORTS}
clubs = lambda k: pl(k, 'club', 'clubs') if k else 'aucun club inscrit'
liste = lambda L: '<ul class="liste">' + ''.join(f'<li>{a} <small>{clubs(k)}</small></li>\n' for a, k in L) + '</ul>'
page('communes/', 'Le sport dans les communes des Yvelines (78) : clubs et équipements', f'Clubs de sport et équipements sportifs dans les {len(C)} communes des Yvelines : choisissez votre commune.', 'Le sport dans les communes des Yvelines', f'Choisissez une commune pour voir ses clubs de sport, ses équipements et les sports qui y comptent le plus de licenciés.', liste([(lien_commune(i, '../'), nc[i]) for i in sorted(nc, key=lambda i: tri(C[i]['n']))]) + '<p><a href="../sports/">Voir la liste par sport</a></p>' + note('commune'), [])
page('sports/', 'Tous les sports dans les Yvelines (78) : clubs et comités', f'{len(SPORTS)} sports à pratiquer dans les Yvelines : clubs par commune, comité départemental, licences et équipements.', 'Tous les sports dans les Yvelines', 'Choisissez un sport pour voir ses clubs commune par commune et son comité départemental.', liste([(lien_sport(c, '', '../'), ns[c]) for c in sorted(ns, key=lambda c: tri(FED[c]['n']))]) + '<p><a href="../communes/">Voir la liste par commune</a></p>' + note('sport'), [])
print(len(nc), 'communes,', len(ns), 'sports')
