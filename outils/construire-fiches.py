"""Construit fiches.json (données de fiche.html) à partir de data.json et evolution.html.

Lancer depuis la racine du dépôt : python3 outils/construire-fiches.py
Les tableaux ci-dessous (équipements, disciplines, haut niveau) sont tenus à la main.
"""
import csv
import json
import os

# Équipements retenus par fédération (types du recensement Data ES).
DOJO = ["Dojo / Salle d'arts martiaux"]
GYM = "Salle multisports (gymnase)"
BASSIN = ["Bassin sportif de natation", "Bassin mixte de natation"]
AERO = ["Piste d’aérodrome / d'aéroport"]
ESCALADE = ["Structure Artificielle d'Escalade", "Blocs artificiels d'escalade", "Salle de blocs artificiels d'escalade", "Site de blocs d'escalade"]
MUSCU = ["Salle de musculation/cardiotraining", "Salle de culturisme"]
EQUIP = {
    101: ("Stades et pistes d’athlétisme", ["Stade d’athlétisme", "Piste d'athlétisme 2 à 4 couloirs", "Piste d'athlétisme isolée"]),
    102: ("Stades d’aviron", ["Stade d’aviron"]),
    103: ("Gymnases et salles de badminton", [GYM, "Salle ou terrain de badminton"]),
    105: ("Gymnases et salles de basket", [GYM, "Salle de basket"]),
    106: ("Salles de boxe", ["Salle de boxe"]),
    107: ("Sites de canoë-kayak et points d’embarquement", ["Stade de canoë-kayak de vitesse", "Point d'embarquement et de débarquement isolé"]),
    108: ("Pistes cyclables sportives, BMX et vélo freestyle", ["Anneau / piste de cyclisme", "Piste de bicross", "Pumptrack", "Espace de vélo-freestyle"]),
    109: ("Carrières et manèges", ["Carrière", "Carrière de dressage/rond de longe", "Manège"]),
    110: ("Salles d’escrime", ["Salle d'escrime"]),
    111: ("Terrains de football", ["Terrain de football", "Terrain de foot 5x5"]),
    112: ("Patinoires", ["Aire de sports de glace sportive"]),
    113: ("Salles de gymnastique", ["Salle de gymnastique sportive"]),
    114: ("Salles de musculation", MUSCU),
    115: ("Gymnases", [GYM]),
    116: ("Terrains de hockey sur gazon", ["Terrain de hockey sur gazon"]),
    117: ("Dojos et salles d’arts martiaux", DOJO),
    118: ("Dojos et salles d’arts martiaux", DOJO),
    119: ("Bassins de natation sportifs et mixtes", BASSIN),
    122: ("Dojos et salles d’arts martiaux", DOJO),
    123: ("Courts de tennis et pistes de padel", ["Court de tennis", "Piste de padel"]),
    124: ("Salles de tennis de table", ["Salle de tennis de table"]),
    125: ("Pas de tir à la cible", ["Pas de tir à la cible"]),
    126: ("Pas de tir à l’arc", ["Pas de tir à l'arc"]),
    128: ("Sites nautiques et ports de plaisance", ["Site d'activités aquatiques et nautiques", "Port de plaisance"]),
    129: ("Gymnases et salles de volley", [GYM, "Salle de volley-ball"]),
    131: ("Patinoires", ["Aire de sports de glace sportive"]),
    132: ("Parcours de golf", ["Parcours 18 trous", "Parcours 9 trous", "Parcours d'initiation"]),
    133: ("Terrains de rugby", ["Terrain de rugby"]),
    135: ("Murs et sites d’escalade", ESCALADE),
    136: ("Skateparks et anneaux de roller", ["Skatepark", "Anneau de Roller"]),
    138: ("Terrains de baseball et softball", ["Terrain de baseball /softball"]),
    141: ("Courts de squash", ["Salle ou terrain de squash"]),
    201: ("Sites d’aéromodélisme", ["Site d'aéromodélisme"]),
    202: ("Pistes d’aérodrome", AERO),
    204: ("Dojos et salles d’arts martiaux", DOJO),
    205: ("Dojos et salles d’arts martiaux", DOJO),
    206: ("Pistes de karting", ["Piste de kart"]),
    209: ("Pas de tir aux plateaux", ["Pas de tir aux plateaux"]),
    210: ("Salles de billard", ["Salle de billard"]),
    211: ("Terrains de boules", ["Terrain de boules traditionnelles", "Terrain de boules"]),
    212: ("Salles de boxe", ["Salle de boxe"]),
    213: ("Bowlings", ["Bowling"]),
    217: ("Parcours fixes de course d’orientation", ["Parcours fixe de course d’orientation"]),
    219: ("Salles de danse", ["Salle de danse"]),
    221: ("Bassins de natation et fosses à plongée", BASSIN + ["Fosse à plongée"]),
    229: ("Dojos et salles d’arts martiaux", DOJO),
    233: ("Circuits de motocross", ["Circuit de motocross"]),
    237: ("Pistes d’aérodrome", AERO),
    242: ("Terrains de pétanque et de boules", ["Terrain de pétanque", "Terrain de boules"]),
    243: ("Pistes ULM", ["Piste ULM"]),
    245: ("Boucles de randonnée", ["Boucle de randonnée"]),
    248: ("Terrains de rugby", ["Terrain de rugby"]),
    249: ("Bassins de natation sportifs et mixtes", BASSIN),
    250: ("Stades de ski nautique", ["Stade de ski nautique"]),
    251: ("Sites de spéléologie", ["Site de spéléologie sportive et/ou éducative"]),
    254: ("Dojos et salles d’arts martiaux", DOJO),
    257: ("Pistes d’aérodrome", AERO),
    261: ("Salles de boxe et dojos", ["Salle de boxe"] + DOJO),
    266: ("Salles de musculation", MUSCU),
    267: ("Sites de pêche", ["Site de pêche"]),
    269: ("Sites de modélisme automobile", ["Site de modélisme automobile"]),
    271: ("Murs et sites d’escalade", ESCALADE),
}
# Nombre d'équipements en service, hors installations fermées : France, 77, 91, 92, 95.
# Data.Sports, jeu data-es-territoires, consulté le 25 décembre 2026.
COMPTES = """Stade d’athlétisme|2374 46 45 38 51
Piste d'athlétisme 2 à 4 couloirs|180 6 0 3 3
Piste d'athlétisme isolée|4310 49 57 38 62
Stade d’aviron|131 3 4 2 3
Salle multisports (gymnase)|18681 310 302 367 281
Salle ou terrain de badminton|372 9 3 10 6
Salle de basket|261 5 1 5 1
Salle de boxe|932 20 18 32 16
Stade de canoë-kayak de vitesse|80 3 0 0 0
Point d'embarquement et de débarquement isolé|2261 7 2 2 0
Anneau / piste de cyclisme|112 0 0 0 1
Piste de bicross|1052 15 10 1 9
Pumptrack|452 1 0 1 0
Espace de vélo-freestyle|102 0 1 1 0
Carrière|7531 201 119 24 79
Carrière de dressage/rond de longe|1936 70 42 1 25
Manège|4353 169 87 18 68
Salle d'escrime|443 13 13 22 14
Terrain de football|36303 543 371 173 331
Terrain de foot 5x5|306 6 1 7 5
Aire de sports de glace sportive|123 2 2 3 5
Salle de gymnastique sportive|2694 56 61 68 43
Salle de musculation/cardiotraining|8007 146 169 189 160
Salle de culturisme|275 3 4 7 0
Terrain de hockey sur gazon|53 0 0 6 0
Dojo / Salle d'arts martiaux|6494 150 155 133 131
Bassin sportif de natation|2198 49 41 55 43
Bassin mixte de natation|1056 5 2 2 4
Court de tennis|38361 840 790 737 614
Piste de padel|868 4 4 11 6
Salle de tennis de table|1982 34 40 49 32
Pas de tir à la cible|2515 34 30 25 31
Pas de tir à l'arc|2162 43 37 33 30
Site d'activités aquatiques et nautiques|2491 20 14 5 5
Port de plaisance|714 1 1 2 1
Salle de volley-ball|57 2 0 0 0
Parcours 18 trous|444 10 11 2 10
Parcours 9 trous|324 8 12 3 8
Parcours d'initiation|289 2 6 1 3
Terrain de rugby|2583 33 49 42 26
Structure Artificielle d'Escalade|2904 40 56 46 36
Blocs artificiels d'escalade|34 0 0 2 1
Salle de blocs artificiels d'escalade|157 1 0 1 0
Site de blocs d'escalade|356 187 50 0 0
Skatepark|3351 52 60 23 31
Anneau de Roller|186 6 5 3 2
Terrain de baseball /softball|136 4 3 1 4
Salle ou terrain de squash|1377 21 23 43 33
Site d'aéromodélisme|374 1 5 0 9
Piste d’aérodrome / d'aéroport|494 21 2 0 8
Piste de kart|337 10 3 1 5
Pas de tir aux plateaux|603 3 10 0 5
Salle de billard|737 23 14 10 11
Terrain de boules traditionnelles|760 0 1 8 0
Terrain de boules|6780 24 23 16 3
Bowling|296 13 5 2 3
Parcours fixe de course d’orientation|740 10 0 7 3
Salle de danse|4020 90 103 150 100
Fosse à plongée|48 1 2 2 2
Circuit de motocross|742 5 3 0 1
Terrain de pétanque|21174 215 246 109 213
Piste ULM|263 7 2 0 1
Boucle de randonnée|29495 25 4 0 138
Stade de ski nautique|124 8 3 1 3
Site de spéléologie sportive et/ou éducative|1935 1 0 1 2
Site de pêche|2563 1 1 1 23
Site de modélisme automobile|196 3 0 0 1"""
# Disciplines de l'annuaire des clubs du CNOSF rattachées à chaque fédération.
DISC = {
    101: "Athlétisme|Course à pied|Course d'endurance|Marche nordique", 102: "Aviron", 103: "Badminton", 105: "Basketball", 106: "Boxe",
    107: "Kayak|Paddle|Stand up paddle", 108: "BMX|Cyclisme|Cyclisme sur piste|Cyclisme sur route|Cyclo-cross|Cyclo-Cross|VTT|Vtt", 109: "Équitation",
    110: "Escrime", 111: "Football|Foot À 7|Foot à 7|Futsal", 112: "Patinage artistique|Patinage sur glace|Sliding Sports Or Ice Sports",
    113: "Gymnastique|Baby Gym|Gymnastique Acrobatique|Gymnastique artistique féminine|Gymnastique artistique masculine|Gymnastique rythmique|Trampoline|Tumbling|Teamgym|TeamGym|Parkour|Aérobic",
    114: "Haltérophilie|Musculation", 115: "Handball|Beach handball", 116: "Hockey", 117: "Judo|Jujutsu", 118: "Lutte|Grappling|Pancrace|Sambo",
    119: "Natation|Natation synchronisée|Nage en eau libre|Water-polo", 120: "Pentathlon moderne", 121: "Ski alpin|Ski de fond|Snowboard|Biathlon|Ski acrobatique",
    122: "Taekwondo", 123: "Tennis", 124: "Tennis de table", 125: "Tir sportif", 126: "Tir à l'arc", 127: "Triathlon", 128: "Voile",
    129: "Volley-ball|Beach volley", 131: "Hockey sur glace", 132: "Golf", 133: "Rugby|Touch rugby", 135: "Escalade|Escalade sportive|Bloc (escalade)|Alpinisme",
    136: "Roller|Roller De Vitesse|Roller hockey|Skateboard|Trottinette", 138: "Baseball|Cricket", 141: "Squash", 201: "Aéromodélisme", 202: "Aéronautique",
    206: "Sport automobile|Karting|Course automobile|Rallye", 210: "Billard", 212: "Savate", 213: "Bowling", 217: "Course d'orientation", 218: "Cyclotourisme",
    219: "Danse", 220: "Jeux de cartes et de stratégie", 221: "Plongée sous-marine", 229: "Karaté", 233: "Motocross|Course de motos", 242: "Pétanque",
    245: "Randonnée|Marche", 249: "Rescue And First Aid|Secourisme", 251: "Spéléologie", 254: "Tai-chi-chuan|Qi Gong|Kung Fu", 256: "Twirling",
    258: "Sports de vol libre", 261: "Kick-Boxing|Kick-boxing|Muay Thaï", 264: "Disque volant", 266: "Powerlifting", 501: "Handisport|Sport pour personnes handicapées",
}
# Sportifs inscrits sur les listes ministérielles, par fédération : Yvelines 2016 à 2026 ;
# Yvelines 2026 par catégorie (Élite, Sénior, Relève, Reconversion, Espoirs, Collectifs nationaux) ;
# 77, 91, 92, 95 en 2026 ; France 2026 par catégorie. Nombres seulement, relevés le
# 25 décembre 2026 sur portail-sportif.fr (natation 2026 : 28 décembre). Ni arbitres ni partenaires d'entraînement.
HN = """114|0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0|2 0 3 0|4 5 24 2 52 11
202|5 5 3 1 1 2 1 2 4 6 4|0 0 2 0 0 2|0 0 1 0|3 0 12 0 0 7
201|0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0|0 0 0 0|0 7 3 0 0 0
203|0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0|0 1 0 0|0 0 8 0 3 4
101|8 7 7 13 14 12 13 13 11 12 14|0 2 5 0 7 0|16 17 14 26|27 86 205 11 301 111
103|4 2 2 1 1 1 1 1 0 1 0|0 0 0 0 0 0|7 0 4 6|11 19 34 3 57 25
138|10 17 21 21 22 21 21 5 10 7 6|0 2 0 0 1 3|7 12 1 8|0 46 13 2 16 107
105|1 1 3 1 0 2 2 3 3 4 6|0 0 0 0 6 0|14 6 13 3|24 22 73 6 670 0
210|0 0 0 0 0 0 0 3 3 3 3|2 0 0 0 1 0|0 0 0 1|11 6 1 0 20 17
106|2 3 8 10 7 9 6 4 2 5 5|1 0 1 0 2 1|0 4 1 4|9 11 18 3 42 28
107|0 1 5 2 2 2 2 3 3 2 3|0 0 0 0 2 1|11 1 4 0|22 49 54 7 225 56
217|0 0 0 4 3 3 4 3 2 3 2|0 0 2 0 0 0|2 0 0 0|0 7 15 0 22 8
108|13 6 10 7 10 14 9 6 5 7 4|2 0 2 0 0 0|3 7 2 2|35 57 134 14 269 49
219|1 1 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0|5 0 0 0|4 2 4 0 53 33
111|11 18 18 14 20 15 16 16 39 38 37|0 4 10 0 13 10|15 20 11 4|3 35 54 2 776 150
140|1 2 2 0 1 1 1 2 3 1 0|0 0 0 0 0 0|0 1 14 0|0 37 0 0 26 14
132|15 9 19 24 32 29 21 25 35 29 26|1 4 3 0 16 2|2 2 13 0|3 14 24 0 152 10
113|10 8 7 5 6 7 9 11 11 10 7|0 1 3 0 3 0|15 4 18 4|8 20 121 10 144 32
115|8 4 1 2 2 1 1 3 0 4 0|0 0 0 0 0 0|1 2 16 2|53 2 100 15 689 0
116|11 11 20 22 23 20 22 24 28 36 36|0 8 13 0 11 4|0 0 16 0|0 49 44 1 51 21
131|0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0|0 1 2 20|0 60 49 0 82 78
117|9 9 16 11 10 11 13 17 18 24 32|2 3 4 0 14 9|26 82 124 44|43 40 108 7 503 524
229|1 0 2 2 2 2 3 1 2 1 0|0 0 0 0 0 0|4 25 5 42|2 7 28 7 140 77
135|0 0 3 3 3 2 1 1 1 1 0|0 0 0 0 0 0|5 16 0 3|22 27 80 2 178 28
118|1 0 4 1 2 5 2 0 0 0 0|0 0 0 0 0 0|21 3 3 5|8 22 43 3 28 167
233|1 0 1 1 2 1 0 0 1 0 0|0 0 0 0 0 0|5 2 0 0|11 24 52 1 68 108
119|10 15 12 12 13 12 14 16 12 13 11|0 0 1 0 8 2|12 26 11 15|56 16 90 9 319 147
237|0 0 0 0 0 0 0 1 0 0 0|0 0 0 0 0 0|0 0 1 1|7 26 12 2 8 26
241|0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0|0 0 0 0|0 16 19 0 61 67
120|0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0|0 0 4 0|7 4 13 1 56 1
242|0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0|1 0 0 0|4 12 8 0 0 25
243|0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0|2 2 0 0|10 7 0 0 0 12
136|0 0 0 0 0 2 2 0 0 0 8|0 0 5 0 2 1|8 5 11 0|7 37 56 0 81 57
133|5 0 0 0 0 0 1 0 1 4 4|0 0 0 0 4 0|0 37 16 1|62 63 97 2 399 23
249|0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0|0 0 0 0|7 14 18 1 55 16
212|1 1 2 2 2 1 0 1 1 0 0|0 0 0 0 0 0|3 5 5 1|21 10 13 1 17 30
121|0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0|0 0 0 0|44 46 163 13 372 88
250|0 0 0 0 0 0 0 0 0 0 1|0 0 0 0 1 0|3 0 0 0|6 7 13 0 20 6
141|0 1 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0|1 0 0 7|4 6 14 1 26 28
137|0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0|1 0 0 0|11 22 33 1 58 69
122|2 2 0 2 2 6 11 12 17 12 7|0 0 3 0 3 1|2 4 40 11|9 5 67 0 48 62
123|8 8 2 9 9 12 8 13 12 11 12|0 1 2 0 1 8|9 7 11 6|6 16 61 2 47 184
124|0 0 3 5 4 4 2 0 1 2 2|0 0 0 0 2 0|2 1 13 1|12 2 33 5 61 45
125|6 4 7 3 4 3 2 2 3 3 2|0 0 0 0 1 1|3 0 0 2|25 12 21 1 95 82
126|1 1 2 1 1 1 2 1 2 2 2|0 0 1 0 1 0|0 2 2 2|8 5 19 2 56 9
127|9 8 13 8 8 12 12 12 10 9 10|1 1 5 0 3 0|2 5 12 0|32 6 25 3 30 7
256|0 0 0 0 0 0 0 0 0 0 1|0 0 0 0 1 0|2 1 0 0|2 23 15 0 86 5
128|1 2 1 3 1 0 0 0 0 1 0|0 0 0 0 0 0|0 0 0 1|33 63 96 0 180 0
257|0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0|1 2 0 1|1 10 7 0 14 6
258|1 1 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0|0 1 0 0|4 2 7 0 17 15
129|0 0 2 2 1 1 1 6 6 8 4|0 0 1 0 2 1|2 4 44 3|17 55 83 5 455 60
254|0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0|0 2 3 0|0 2 1 0 0 20
109|8 9 6 11 11 9 11 12 13 11 13|1 0 3 0 1 8|14 4 2 3|20 16 85 0 73 177
220|0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0|0 0 6 1|0 0 14 0 19 28
102|3 7 8 7 10 10 9 6 7 10 10|2 0 3 0 2 3|4 2 12 3|27 19 36 0 94 39
112|0 0 0 1 1 0 0 0 0 2 0|0 0 0 0 0 0|6 4 2 2|10 15 44 1 82 7
110|4 7 1 3 2 2 3 3 3 2 6|0 0 0 0 6 0|14 0 75 9|42 8 54 3 247 56
221|1 1 4 3 2 0 0 5 7 8 4|0 3 0 0 0 1|7 0 2 3|1 45 8 0 51 39
248|0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0|0 0 0 0|0 20 0 0 155 42
206|0 0 0 0 0 1 0 0 0 0 0|0 0 0 0 0 0|0 5 0 0|1 3 19 0 14 17
211|0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0|0 0 0 0|8 4 22 0 0 7
234|0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0|0 0 0 0|1 1 6 0 0 1
501|1 1 3 7 10 9 9 7 6 7 5|2 0 2 0 0 1|3 0 19 3|106 47 35 2 52 75
503|0 0 1 1 2 2 1 1 0 0 1|0 0 0 0 0 1|2 1 6 0|45 36 9 0 26 54
261|0 0 0 0 0 0 0 1 1 3 2|0 0 1 0 0 1|2 0 5 2|2 8 15 0 14 7
266|0 0 0 1 1 1 4 7 10 7 5|1 1 1 0 0 2|0 1 0 4|2 14 28 1 10 33
267|0 0 0 0 0 0 0 1 2 1 1|0 1 0 0 0 0|0 0 0 0|8 10 14 0 0 0
271|0 0 0 0 0 0 0 0 0 0 0|0 0 0 0 0 0|0 0 0 0|0 4 3 0 0 1"""


# Libellés de l'annuaire du CNOSF à corriger (doublons de casse, anglais).
LIBELLES = {
    "Foot À 7": "Foot à 7", "Teamgym": "TeamGym", "Vtt": "VTT", "Cyclo-Cross": "Cyclo-cross", "Kick-boxing": "Kick-Boxing",
    "Roller De Vitesse": "Roller de vitesse", "Rescue And First Aid": "Secourisme", "Cross-Country Skiing": "Ski de fond",
    "Sliding Sports Or Ice Sports": "Sports de glace", "Outdoor And Nature Sports": "Sports de plein air et de nature",
}


def main():
    d = json.load(open("data.json", encoding="utf-8"))
    page = open("evolution.html", encoding="utf-8").read()
    evo, _ = json.JSONDecoder().raw_decode(page[page.index("D={") + 2:])
    comptes = {l.split("|")[0]: [int(x) for x in l.split("|")[1].split()] for l in COMPTES.splitlines()}
    sp = {n: i for i, n in enumerate(d["sp"])}
    typ = {n: i for i, n in enumerate(d["typ"])}
    alias = {139: 219}  # la danse change de code en 2025
    code = {i: alias.get(int(f[0]), int(f[0])) for i, f in enumerate(d["feds"])}
    hn = {int(l.split("|")[0]): [[int(x) for x in p.split()] for p in l.split("|")[1:]] for l in HN.splitlines()}
    assert all(sum(h[1]) == h[0][-1] for h in hn.values()), "haut niveau : catégories et total 2026 différents"
    ancien = {i for i, p in enumerate(d["per"]) if p in ("Avant 1945", "1945-1964", "1965-1974", "1975-1984")}
    inconnu = d["per"].index("Non renseigné")
    commune = d["prop"].index("Commune")

    communes = [{"n": c["n"], "p": c["p"], "e": c["e"]} for c in d["communes"]]
    noms = sorted({LIBELLES.get(n, n) for n in d["sp"]})
    lib = [noms.index(LIBELLES.get(n, n)) for n in d["sp"]]
    # sites web vérifiés un par un, tenus à la main dans outils/sites-clubs.csv
    sites = {r["identifiant"]: r["site"] for r in csv.DictReader(open("outils/sites-clubs.csv", encoding="utf-8"), delimiter=";")}
    inconnus = set(sites) - {k[6] for k in d["clubsC"]}
    assert not inconnus, f"sites-clubs.csv : identifiants absents de l'annuaire {inconnus}"
    # inscrits 2026 par club : [[club, inscrits, rang dans l'annuaire ou -1, [[discipline, catégorie, inscrits], ...]], ...]
    rang = {k[6]: i for i, k in enumerate(d["clubsC"])}
    cat = ["Élite", "Sénior", "Relève", "Reconversion", "Espoirs", "Collectifs nationaux"]  # même ordre que CAT (commun.js)
    hc = {}
    for r in csv.DictReader(open("outils/haut-niveau-clubs.csv", encoding="utf-8"), delimiter=";"):
        k = hc.setdefault(int(r["federation"]), {}).setdefault(r["club"], [r["club"], 0, rang[r["identifiant"]] if r["identifiant"] else -1, []])
        k[1] += int(r["inscrits"])
        k[3].append([r["discipline"], cat.index(r["categorie"]), int(r["inscrits"])])
    for c, clubs in hc.items():
        for i, x in enumerate(cat):
            assert sum(v[2] for k in clubs.values() for v in k[3] if v[1] == i) == hn[c][1][i], f"haut niveau : clubs et catégories différents, fédération {c}, {x}"
        for k in clubs.values():
            k[3].sort(key=lambda v: (v[1], v[0]))
        hc[c] = sorted(clubs.values(), key=lambda k: (-k[1], k[0]))
    # annuaire du CNOSF : [nom, commune, [disciplines], identifiant, site web éventuel], dans l'ordre de clubsC (data.json)
    annuaire = [[k[4].strip(), k[3], sorted({lib[i] for i in k[2]}), k[6], *([sites[k[6]]] if k[6] in sites else [])] for k in d["clubsC"]]
    feds = {}
    for f in evo["f"]:
        if not f["p"][-1]:
            continue
        c = int(f["c"])
        o = {"n": f["n"], "g": f["g"], "p": f["p"], "e": f["e"], "a": f["a"]}
        # licences et clubs 2023 par commune : [commune, femmes, hommes] et [commune, clubs]
        o["l"] = [[k, r[1], r[2]] for k, v in enumerate(d["lic"]) for r in v if code[r[0]] == c]
        o["c"] = [[k, r[1]] for k, v in enumerate(d["clubs"]) for r in v if code[r[0]] == c and r[1]]
        if c in DISC:
            ids = {sp[x] for x in DISC[c].split("|") if x in sp}
            # ds : disciplines de la fédération ; cs : rangs des clubs de l'annuaire qui en proposent une
            o["ds"] = sorted({lib[i] for i in ids})
            o["cs"] = [i for i, k in enumerate(d["clubsC"]) if ids & set(k[2])]
        if c in EQUIP:
            nom, types = EQUIP[c]
            ids = {typ[t] for t in types}
            par = {}
            for e in d["eq"]:
                if e[3] in ids:
                    x = par.setdefault(e[4], [0, 0, 0, 0])
                    x[0] += 1
                    x[1] += e[9] in ancien
                    x[2] += e[9] == inconnu
                    x[3] += e[7] == commune
            # q : [commune, nombre, avant 1985, date inconnue, propriété communale]
            o["q"] = {"n": nom, "t": types, "r": [sum(comptes[t][i] for t in types) for i in range(5)],
                      "k": [[k, *v] for k, v in sorted(par.items())]}
        if c in hn:
            o["h"] = hn[c]
        if c in hc:
            o["hc"] = hc[c]
        # logo fourni dans federations/<code>.webp ; sans fichier, la fiche n'affiche rien
        if os.path.exists(f"federations/{c}.webp"):
            o["i"] = 1
        feds[c] = o
    out = {"y": evo["y"], "pop": evo["pop"], "pa": evo["pa"], "communes": communes,
           "epci": [[e["n"], e["part"]] for e in d["epci"]], "sp": noms, "cl": annuaire, "f": feds}
    with open("fiches.json", "w", encoding="utf-8") as s:
        json.dump(out, s, ensure_ascii=False, separators=(",", ":"))
    print(len(feds), "fédérations")


if __name__ == "__main__":
    main()
