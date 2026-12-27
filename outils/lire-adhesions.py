"""Fabrique adherents.json à partir du fichier Excel des adhésions du CDOS 78, qui ne doit jamais entrer dans le dépôt.
Seules les colonnes organisme, clubs, licences et féminines de la feuille « Adhésion » sont lues : ni noms, ni e-mails, ni règlements, ni voix.
Usage : python3 outils/lire-adhesions.py chemin/vers/le-fichier.xlsx"""
import json, re, sys
from pathlib import Path
import openpyxl

RACINE = Path(__file__).resolve().parent.parent
# Organisme tel qu'écrit dans le fichier => code de la fédération dans l'Atlas. None : pas une fédération sportive.
CODES = {
    'AVIRON': '102', 'BASEBALL': '138', 'BASKET BALL': '105', 'CLUBS OMNISPORTS (FFCO)': '422', 'COURSE ORIENTATION': '217',
    'CYCLOTOURISME': '218', 'DANSE': '219', 'EQUITATION': '109', 'FOOTBALL': '111', 'GOLF': '132', 'GYMNASTIQUE (CDY)': '113',
    'GYMNASTIQUE VOLONTAIRE (CODEP EPGV)': '402', 'JUDO / KENDO': '117', 'MEDAILLES (CODYM)': None, 'MONTAGNE ESCALADE': '135',
    'RUGBY': '133', 'SAVATE BOXE FRANCAISE': '212', 'SPORT MILLIEU RURAL': '407', 'SPORTS SOUS MARINS': '221', 'TENNIS': '123',
    'TENNIS DE TABLE': '124', "TIR A L'ARC": '126', 'TWIRLING BATON': '256', 'UGSEL': '602', 'UNSS': '604', 'USEP': '605', 'VOILE': '128',
}

ws = openpyxl.load_workbook(sys.argv[1], data_only=True)['Adhésion']
titres = [str(c.value or '') for c in ws[1]]
col = lambda mot: next(i for i, t in enumerate(titres) if mot in t.lower())
iC, iL, iF = col('clubs'), col('licences'), col('féminines')
j, m, a = re.search(r'(\d\d)/(\d\d)/(\d{4})', titres[0]).groups()
F = json.loads((RACINE / 'fiches.json').read_text(encoding='utf-8'))['f']

comites = {}
for r in ws.iter_rows(min_row=2, values_only=True):
    if r[0] == 'Total': break
    if not r[0]: continue
    if r[0].strip() not in CODES: sys.exit(f'Organisme inconnu, à ajouter dans CODES : {r[0]}')
    code = CODES[r[0].strip()]
    if not code: continue
    clubs, lic, fem = (x if isinstance(x, int) and x > 0 else None for x in (r[iC], r[iL], r[iF]))
    # Un nombre écarté n'est pas publié : la page indique « à vérifier ».
    verifier = []
    ref = F[code]['p'][-1]
    if lic and not ref / 2 <= lic <= ref * 2: verifier.append('l'); print(f'{r[0]} : {lic} licences, contre {ref} au recensement')
    elif lic and fem and fem > lic: verifier.append('f'); print(f'{r[0]} : {fem} féminines pour {lic} licences')
    if 'l' in verifier: lic = fem = None
    if 'f' in verifier: fem = None
    comites[code] = {'c': clubs, 'l': lic, 'f': fem, **({'v': ''.join(verifier)} if verifier else {})}

lignes = ',\n'.join(f'  {json.dumps(k)}: {json.dumps(v)}' for k, v in comites.items())
(RACINE / 'adherents.json').write_text(f'{{"annee": {a}, "maj": "{a}-{m}-{j}", "comites": {{\n{lignes}\n}}}}\n', encoding='utf-8')
print(len(comites), 'comités')
