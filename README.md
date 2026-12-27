# Atlas du sport en Yvelines

Application en ligne : https://atlas-yvelines.cdos78.fr/

Application web statique (HTML + Leaflet) qui cartographie, pour les 259 communes et 11 EPCI des Yvelines :

- les 4 713 équipements sportifs du Recensement des équipements sportifs (RES, ministère des Sports), listés par commune ;
- les licences et clubs 2023 (INJEP – MEDES), par commune, EPCI et fédération ;
- des indicateurs (licences pour 100 habitants, part de femmes, équipements et clubs pour 10 000 habitants…).

La page `evolution.html` retrace les licences annuelles du département de 2016 à 2025, par fédération, et la pyramide des âges 2025 (INJEP – MEDES, Data.Sports ; années 2016 à 2021 en partie estimées, méthode en bas de page).

La page `fiche.html` donne une fiche téléchargeable en PDF par fédération (`fiche.html?f=117` pour le judo) : licences, âges, clubs, communes, équipements et haut niveau. La page « Les clubs » donne des moyennes et le détail par commune (aucune source publique ne donne l’effectif de chaque club) ; la liste des clubs vient de l’annuaire du CNOSF, classé par discipline. Elle lit `fiches.json`, construit à partir de `data.json` et `evolution.html` par `python3 outils/construire-fiches.py`, et interroge en direct l'API publique data.sports.gouv.fr pour les comparaisons nationales et les clubs. Relancer le script après toute mise à jour de ces deux fichiers. Les relevés du haut niveau et des équipements hors Yvelines sont dans le script.

Les logos des fédérations sont dans `federations/<code>.webp` (98 sur 109, relevés dans l’annuaire du CNOSF le 26 décembre 2026, propriété de chaque fédération). Pour en ajouter ou en retirer un, modifier ce dossier puis relancer le script. Sans fichier, la fiche n’affiche pas de logo.

`adherents.json` liste les codes des fédérations dont le comité adhère au CDOS 78 : leur fiche porte la mention « Comité adhérent au CDOS 78 ». À mettre à jour à la main chaque année ; ne jamais y mettre de noms, d’adresses e-mail ni de règlements.

La page `territoire.html` donne une fiche téléchargeable en PDF par commune (`?c=78646`) ou par EPCI (`?e=200059889`) : licences, comparaisons, fédérations, âges, clubs et équipements. La page `club.html` donne une fiche par club de l’annuaire du CNOSF (`?c=127599`) : adresse, site web, disciplines, fédérations correspondantes, clubs et équipements à moins de 5 km. Les deux lisent `data.json` et `fiches.json`. Le nombre de licenciés par club n’est pas public et n’est pas estimé.

La page `trouver.html` (« Trouver mon sport ») aide les pratiquants : clubs les plus proches d’une commune par discipline (`?c=78498&s=Judo`), Maisons Sport-Santé (`?q=sante`), clubs handisport ou adapté (`?q=handi`) et équipements déclarés accessibles (`?q=acces`). Elle lit `data.json`, `fiches.json` et `pratiquants.json`, ce dernier construit par `python3 outils/construire-pratiquants.py`, à relancer après une mise à jour de `data.json`. Un équipement est retenu si l’aire de jeu et les cheminements sont tous deux déclarés accessibles ; la mention générale de l’installation, trop large (83 % des équipements), n’est pas utilisée.

Les sites web des clubs sont tenus à la main dans `outils/sites-clubs.csv` (identifiant de l’annuaire, adresse, source) : l’annuaire du CNOSF ne les donne pas. Ils viennent du Journal officiel des associations, du répertoire national des associations (seulement si l’association autorise la publication) et d’OpenStreetMap (© contributeurs OpenStreetMap, ODbL), et ont été ouverts un par un le 26 décembre 2026. Pour en ajouter un, compléter le fichier puis relancer `python3 outils/construire-fiches.py`.

## Informations transmises par les clubs

`completer.html?c=<identifiant>` (sans identifiant : club absent de l’atlas) prépare un e-mail que le club envoie au CDOS 78. Le site n’envoie et n’enregistre rien. L’adresse qui reçoit les demandes est la constante `CDOS` de cette page.

Rien ne paraît sans l’accord du CDOS 78. Pour publier une demande : vérifier que l’expéditeur représente bien le club et que le site web s’ouvre, puis ajouter une entrée à `complements.json`, sans jamais y mettre le nom de l’expéditeur ni sa remarque (le dépôt est public). `complements.js` l’applique à la carte et aux fiches, sans relancer de script.

```json
{
  "127599": {
    "date": "2026-12-28",
    "site": "https://exemple.fr/",
    "email": "contact@exemple.fr",
    "tel": "01 00 00 00 00",
    "creneaux": ["Mardi 18 h à 19 h 30, enfants, dojo municipal"],
    "handicap": "Oui, handicap moteur, salle accessible"
  }
}
```

Champs possibles, tous facultatifs : `date` (vérification par le CDOS 78), `nom`, `adresse`, `commune` (nom exact), `lat` et `lon` (à changer avec l’adresse), `disciplines` (liste complète, qui remplace l’ancienne), `site`, `email`, `tel`, `creneaux`, `handicap`. Pour un club absent de l’annuaire, choisir un identifiant `cdos-1`, `cdos-2`… et remplir au moins `nom`, `adresse`, `commune`, `lat`, `lon` et `disciplines`. Une entrée incorrecte est ignorée et signalée dans la console du navigateur. Pour retirer un site web venu de `outils/sites-clubs.csv`, modifier ce fichier.

`kit-club.html?c=<identifiant>` donne le QR code, le lien et une affichette PDF. Ces QR codes seront imprimés : ne changer ni l’adresse `club.html?c=…`, ni l’identifiant d’un club. Bibliothèque : `qr/qrcode.js`, qrcode-generator 2.0.4 de Kazuhiko Arase (licence MIT).

## Fichiers communs

Les styles et fonctions communs aux trois fiches sont dans `fiche.css` et `commun.js`. Le bandeau de toutes les pages est défini dans `bandeau.css`. `version.js` recharge une page restée ouverte quand une version plus récente est en ligne.

Le bas de page (© CDOS 78, `mentions-legales.html`, `confidentialite.html`) est repris sur toutes les pages, avec son style dans `bandeau.css`. Mettre la politique de confidentialité à jour si le site appelle un nouveau service extérieur, enregistre autre chose dans le navigateur ou ajoute un formulaire.

Fichiers : `index.html` (l'application) et `data.json` (les données préparées). Aucune base ni serveur : hébergement possible sur GitHub Pages.

## Sources

- RES : API equipements.sports.gouv.fr, jeu `data-es`, département 78 (extraction du 14/12/2026)
- INJEP : données géocodées licences et clubs 2023 (data.gouv.fr)
- Maisons Sport-Santé : data.sports.gouv.fr, jeu `maisons-sport-sante-mss-2026-nettoye` (publié en août 2026)
- Accessibilité des équipements : `data-es`, relevé du 27 décembre 2026
- Population municipale et EPCI au 1er janvier 2026 : `@etalab/decoupage-administratif` 6.1
- Contours communaux : gregoiredavid/france-geojson (simplifiés)
- Fond de carte (carte et fiches commune, EPCI et club) : OpenStreetMap

## PDF des fiches

« Télécharger la fiche » fabrique le PDF dans le navigateur (`pdf/pdf.js`), sans service extérieur, à partir des règles d’impression de `fiche.css`. Le dossier `pdf/` contient aussi jsPDF 4.2.1 (licence MIT) et la police Montserrat (licence OFL), réduite aux caractères latins.
