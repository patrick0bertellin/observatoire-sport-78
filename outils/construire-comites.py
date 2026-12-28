"""Construit comites.json (données propres à comites.html) à partir de data.json et de Data.Sports.

Lancer depuis la racine du dépôt : python3 outils/construire-comites.py
À relancer après toute mise à jour de data.json. Interroge data.sports.gouv.fr (sans clé).
"""
import json
import urllib.parse
import urllib.request

API = "https://data.sports.gouv.fr/api/explore/v2.1/catalog/datasets/"
# Familles du dossier équipements : nom, types du recensement Data ES, fédérations dont on rapporte les licences.
FAMILLES = [
    ("Gymnases", ["Salle multisports (gymnase)"], [103, 105, 115, 129]),
    ("Dojos et salles d’arts martiaux", ["Dojo / Salle d'arts martiaux"], [117, 122, 204, 205, 229]),
    ("Salles de gymnastique", ["Salle de gymnastique sportive"], [113]),
    ("Salles de danse", ["Salle de danse"], [219]),
    ("Salles de tennis de table", ["Salle de tennis de table"], [124]),
    ("Murs et sites d’escalade", ["Structure Artificielle d'Escalade", "Blocs artificiels d'escalade", "Salle de blocs artificiels d'escalade", "Site de blocs d'escalade"], [135, 271]),
    ("Bassins sportifs et mixtes", ["Bassin sportif de natation", "Bassin mixte de natation"], [119]),
    ("Courts de tennis et padel", ["Court de tennis", "Piste de padel"], [123]),
    ("Terrains de football", ["Terrain de football", "Terrain de foot 5x5"], [111]),
    ("Terrains de rugby", ["Terrain de rugby"], [133]),
    ("Stades et pistes d’athlétisme", ["Stade d’athlétisme", "Piste d'athlétisme 2 à 4 couloirs", "Piste d'athlétisme isolée"], [101]),
]


def lire(jeu, ou, champs):
    q = urllib.parse.urlencode({"where": ou, "select": champs})
    with urllib.request.urlopen(f"{API}{jeu}/exports/json?{q}", timeout=120) as r:
        return json.load(r)


def main():
    d = json.load(open("data.json", encoding="utf-8"))
    inconnus = {t for _, types, _ in FAMILLES for t in types} - set(d["typ"])
    assert not inconnus, f"types absents de data.json : {inconnus}"

    # année de mise en service et derniers gros travaux (année, sinon période) par équipement
    retenus = {t for _, types, _ in FAMILLES for t in types}
    ids = {e[13] for e in d["eq"] if d["typ"][e[3]] in retenus}
    eq = {}
    for r in lire("data-es-territoires", "departement_code='78'",
                  "numero_de_l_equipement_sportif as id,annee_de_mise_en_service as an,date_des_derniers_gros_travaux as tr,periode_des_derniers_gros_travaux as pt"):
        if r["id"] in ids and (r["an"] or r["tr"] or r["pt"]):
            eq[r["id"]] = [r["an"] or "", r["tr"] or r["pt"] or ""]

    # établissements professionnels affiliés (équitation surtout), absents du fichier des clubs : {fédération: {commune: nombre}}
    rang = {c["c"]: i for i, c in enumerate(d["communes"])}
    pro = {}
    for r in lire("clubs_cc", "startswith(cc_2024,'78') and n_actifs_epa>0", "cc_2024 as c,code_fede_ref as f,n_actifs_epa as n"):
        f = "219" if r["f"] == 139 else str(r["f"])  # la danse change de code en 2025
        pro.setdefault(f, {})[rang[r["c"]]] = r["n"]

    with open("comites.json", "w", encoding="utf-8") as s:
        json.dump({"fam": [list(x) for x in FAMILLES], "eq": eq, "pro": pro}, s, ensure_ascii=False, separators=(",", ":"))
    print(len(eq), "équipements datés sur", len(ids), ";", sum(sum(x.values()) for x in pro.values()), "établissements professionnels")


if __name__ == "__main__":
    main()
