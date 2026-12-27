#!/usr/bin/env python3
"""Construit pratiquants.json, lu par trouver.html : Maisons Sport-Santé et équipements accessibles.

    python3 outils/construire-pratiquants.py [equipements.json] [maisons.json]

Sans argument, les deux relevés sont téléchargés. Les fichiers facultatifs sont les exports
JSON des mêmes jeux de données, si l'un des sites n'est pas joignable.
À relancer après toute mise à jour de data.json (mêmes numéros d'équipement).
"""
import json, pathlib, re, sys, urllib.parse, urllib.request

ICI = pathlib.Path(__file__).resolve().parent.parent
EQ = ("https://equipements.sports.gouv.fr/api/explore/v2.1/catalog/datasets/data-es/exports/json?"
      + urllib.parse.urlencode({"where": 'dep_code="78"', "select": "equip_numero,equip_acces_handi_mobilite,"
                                "equip_acces_handi_sensoriel,equip_ouv_public_bool"}))
MSS = ("https://data.sports.gouv.fr/api/explore/v2.1/catalog/datasets/maisons-sport-sante-mss-2026-nettoye/exports/json?"
       + urllib.parse.urlencode({"where": 'code_departement="78"'}))
# Ordre des bits, repris dans trouver.html (constante LIEUX).
LIEUX = ["Aire de jeu", "Cheminements", "Accueil", "Sanitaires", "Vestiaires", "Douches", "Tribunes", "Signalétique"]
# Noms corrigés à la main : casse, coquilles.
NOMS = {
    "maison sport santé Rambouillet": "Maison Sport-Santé de Rambouillet",
    "Maison Sport-Santé Versailles (MSSV)": "Maison Sport-Santé de Versailles",
    "MAISON SPORT SANTE itinérante - CDOS 78": "Maison Sport-Santé itinérante du CDOS 78",
    "Maison Sport-Sport Les Mureaux": "Maison Sport-Santé des Mureaux",
    "Maison Sport Santé de la Fédération Française de Cyclisme": "Maison Sport-Santé de la Fédération française de cyclisme",
    "MAISON SPORT SANTE UFOLEP": "Maison Sport-Santé UFOLEP",
    "MAISON SPORT SANTE POISSY/ST GERMAIN": "Maison Sport-Santé Poissy / Saint-Germain",
}


def lire(i, url):
    if len(sys.argv) > i:
        return json.loads(pathlib.Path(sys.argv[i]).read_text())
    with urllib.request.urlopen(url, timeout=120) as r:
        return json.load(r)


def bits(texte):
    mots = [m.strip() for m in (texte or "").split(",") if m.strip()]
    inconnus = set(mots) - set(LIEUX)
    assert not inconnus, f"valeurs nouvelles dans Data ES : {inconnus}"
    return sum(1 << LIEUX.index(m) for m in set(mots))


connus = {e[13] for e in json.loads((ICI / "data.json").read_text())["eq"]}
acces = {}
for r in lire(1, EQ):
    m, s = bits(r["equip_acces_handi_mobilite"]), bits(r["equip_acces_handi_sensoriel"])
    # Retenu si l'aire de jeu ET les cheminements sont déclarés accessibles.
    if r["equip_numero"] in connus and (m & 3 == 3 or s & 3 == 3):
        acces[r["equip_numero"]] = [m, s, int(r["equip_ouv_public_bool"] == "true")]

maisons = []
for r in lire(2, MSS):
    if r["code_departement"] != "78":
        continue
    g = r["geo_point"]
    maisons.append({
        "n": NOMS.get(r["denomination"], r["denomination"]),
        "a": f'{r["adresse"]}, {r["code_postal"]} {r["commune"]}', "c": r["code_insee"],
        "t": r["telephone"], "m": r["adresse_mail"], "s": r["site_internet"],
        "z": r["perimetre_d_intervention"], "p": int(r["accueil_physique"] == "Oui"),
        "h": int(r["accessibilite_psh"] == "Oui"), "g": [g["lat"], g["lon"]] if g else None,
    })
maisons.sort(key=lambda x: re.sub("Maison Sport-Santé (de la |des |de |du )?", "", x["n"]).lower())
(ICI / "pratiquants.json").write_text(json.dumps({"mss": maisons, "acces": dict(sorted(acces.items()))},
                                                 ensure_ascii=False, separators=(",", ":")))
print(len(maisons), "maisons,", len(acces), "équipements accessibles")
